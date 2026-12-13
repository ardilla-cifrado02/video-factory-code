// producir.mjs - Convierte videos/<v>/guion.json en un plan listo para Remotion.
//   voz de corrido por tramos (Edge TTS) -> tiempos por palabra (Whisper) -> recursos de la biblioteca -> plan.json
// Uso: node pipeline/producir.mjs videos/<carpeta> [--sin-whisper] [--sin-voz]
import fs from "node:fs";
import path from "node:path";
import { execFileSync } from "node:child_process";
import { crearVoz, vozDe } from "./herramientas/voz.mjs";
import { alinear, textoParaVoz, tokens } from "./herramientas/pronunciacion.mjs";
import { bocaDe } from "./herramientas/boca.mjs";

const RAIZ = path.resolve(path.dirname(new URL(import.meta.url).pathname.replace(/^\/([A-Za-z]:)/, "$1")), "..");
const args = process.argv.slice(2);
const carpeta = path.resolve(RAIZ, args.find((a) => !a.startsWith("--")));
const SIN_WHISPER = args.includes("--sin-whisper");
const SIN_VOZ = args.includes("--sin-voz");
const FPS = 30, TRANSICION = 10, COLA = 0.45;

const guion = JSON.parse(fs.readFileSync(path.join(carpeta, "guion.json"), "utf8"));
const slug = guion.slug ?? path.basename(carpeta);
const pub = `v/${slug}`;
const destino = path.join(RAIZ, "remotion", "public", pub);
fs.mkdirSync(destino, { recursive: true });

const catalogo = JSON.parse(fs.readFileSync(path.join(RAIZ, "recursos", "catalogo.json"), "utf8")).recursos;
const porId = new Map(catalogo.map((r) => [r.id, r]));
function recurso(id) {
  const r = porId.get(id) ?? catalogo.find((x) => x.id.endsWith(":" + id.split(":").pop()));
  if (!r) { console.warn(`  ! recurso no encontrado: ${id}`); return null; }
  const nombre = r.archivo.replace(/[\\/]/g, "_");
  fs.copyFileSync(path.join(RAIZ, "recursos", r.archivo), path.join(destino, nombre));
  return `${pub}/${nombre}`;
}

const segundos = (f) => Number(execFileSync("ffprobe", ["-v", "error", "-show_entries", "format=duration", "-of", "csv=p=0", f]).toString().trim());

const voz = vozDe(guion);
const hablar = crearVoz(guion);
const motores = new Set();
const pron = guion.pronunciacion ?? {};

const n = guion.escenas.length;
const acento = guion.cancion?.color ?? guion.acento ?? "#E8344E";
const nMusical = guion.escenas.filter((e) => e.musical).length;
// Reglas visuales: max. 4 palabras de texto clave por escena y mensajes de celular cortos
const palabrasDe = (t) => String(t ?? "").trim().split(/\s+/).filter(Boolean);
// Recorta a 4 palabras sin dejar frases cojas: quita primero el relleno ("solo", articulos, "de"...)
const RELLENO = new Set(["solo", "un", "una", "unos", "unas", "el", "la", "los", "las", "lo", "de", "del", "que", "y", "a", "al", "en", "muy", "tan", "su", "sus", "mi", "tu"]);
const llano = (w) => w.toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g, "").replace(/[^a-z0-9ñ]/g, "");
function recortar4(t) {
  let w = palabrasDe(t);
  while (w.length > 4 && RELLENO.has(llano(w[0]))) w.shift();
  for (let i = 1; w.length > 4 && i < w.length - 1;) RELLENO.has(llano(w[i])) ? w.splice(i, 1) : i++;
  if (w.length > 4) w = w.slice(0, 4);
  while (w.length > 1 && RELLENO.has(llano(w[w.length - 1]))) w.pop();
  return w.join(" ");
}
for (const e of guion.escenas) {
  const tx = e.ilustracion?.texto;
  if (tx && palabrasDe(tx.texto).length > 4) { console.warn(`  ! escena ${e.n}: texto clave con mas de 4 palabras, se recorta`); tx.texto = recortar4(tx.texto); console.warn(`    -> "${tx.texto}"`); }
  if (palabrasDe(e.texto_pantalla).length > 4 && e.plantilla === "ilustrada") console.warn(`  ! escena ${e.n}: texto_pantalla con mas de 4 palabras`);
  for (const m of e.ilustracion?.celular?.mensajes ?? []) if (palabrasDe(m.texto).length > 6) console.warn(`  ! escena ${e.n}: mensaje de celular largo: ${m.texto}`);
}
const corteDe = (e, previa) => {
  if (e.corte) return e.corte;
  if (!previa) return undefined;
  if (e.musical || previa.musical) return "fundido";
  if (e.ilustracion && previa.ilustracion) return e.ilustracion.escenario === previa.ilustracion.escenario ? "directo" : "fundido";
  return "zoom";
};
const plantillaPorDefecto = (i) => (i === 0 ? "gancho" : i === n - 1 ? "cierre" : "titular");
// --- Voz de corrido: una sola grabacion por tramo (sin cortes entre escenas) ---
// Un tramo junta las narraciones seguidas hasta una escena con `verso` (pausa para un fragmento de la cancion).
// Cada tramo se graba entero (entonacion continua), se recortan los silencios largos y Whisper da el tiempo de
// cada palabra; las escenas se cortan donde empieza su primera palabra.
const PAUSA_MAX = 0.32, LEAD = 0.12; // pausa maxima entre frases (s) y adelanto del corte de imagen
const voces = guion.escenas.map((e, i) => ({ e, i })).filter(({ e }) => !e.musical);
const tramos = [];
{
  let actual = [];
  for (const v of voces) {
    actual.push(v);
    if (v.e.verso) { tramos.push(actual); actual = []; }
  }
  if (actual.length) tramos.push(actual);
}
const inicioEscena = new Map(); // indice -> segundo absoluto donde empieza (su primera palabra)
const palabrasAbs = new Map();  // indice -> palabras con tiempos absolutos
const versos = [];
const piezas = []; // archivos de audio en orden (voz y silencios)
let reloj = 0;
const silencio = (seg, archivo) => execFileSync("ffmpeg", ["-v", "error", "-y", "-f", "lavfi", "-i", "anullsrc=r=24000:cl=mono", "-t", String(seg), "-c:a", "pcm_s16le", archivo]);
for (const [k, tramo] of tramos.entries()) {
  const conVoz = tramo.filter(({ e }) => e.narracion.trim());
  if (conVoz.length && !SIN_VOZ) {
    const toks = [], dueno = [];
    for (const { e, i } of conVoz) for (const t of tokens(e.narracion, pron)) { toks.push(t); dueno.push(i); }
    const crudo = path.join(destino, `tramo-${k}.mp3`), limpio = path.join(destino, `tramo-${k}.wav`);
    console.log(`Tramo ${k + 1}: escenas ${conVoz.map(({ e }) => e.n).join(", ")}`);
    const textoTramo = toks.map((t) => t.p).join(" ");
    let motor = await hablar(textoTramo, crudo);
    // recorta el silencio del inicio y deja cada pausa interna en PAUSA_MAX como maximo
    const recortar = () => execFileSync("ffmpeg", ["-v", "error", "-y", "-i", crudo, "-af",
      `silenceremove=start_periods=1:start_threshold=-45dB:stop_periods=-1:stop_duration=${PAUSA_MAX / 2}:stop_silence=${PAUSA_MAX / 2}:stop_threshold=-45dB:detection=peak`,
      "-ar", "24000", "-ac", "1", "-c:a", "pcm_s16le", limpio]);
    recortar();
    let dur = segundos(limpio);
    let ws;
    if (!SIN_WHISPER) {
      const json = path.join(destino, `tramo-${k}.json`);
      const transcribir = () => { execFileSync("python", [path.join(RAIZ, "pipeline", "transcribir.py"), limpio, json], { stdio: "inherit" }); return alinear(JSON.parse(fs.readFileSync(json, "utf8")).palabras, toks); };
      ws = transcribir();
      // Si la voz no leyo el guion (palabras de mas o sin ubicar), ese tramo se graba otra vez con Edge
      const sueltas = ws.filter((w) => !(w.t >= 0)).length;
      if (motor.startsWith("gemini") && (sueltas > Math.max(3, ws.length * 0.2) || ws.length > toks.length * 1.25 || ws.length < toks.length * 0.7)) {
        console.warn(`  ! La voz de Gemini no siguio el guion (${sueltas} palabras sueltas de ${ws.length}); grabo el tramo con Edge`);
        motor = await hablar(textoTramo, crudo, { soloEdge: true });
        recortar();
        dur = segundos(limpio);
        ws = transcribir();
      }
    } else { // sin Whisper: reparte el tiempo segun el largo de cada palabra
      const largo = toks.map((t) => t.p.length + 1), suma = largo.reduce((a, b) => a + b, 0);
      let t = 0;
      ws = toks.map((tk, j) => { const d = (largo[j] / suma) * dur, w = { p: tk.d, ini: +t.toFixed(2), fin: +(t + d * 0.92).toFixed(2), t: j }; t += d; return w; }).filter((w) => w.p !== "");
    }
    let ultimo = conVoz[0].i;
    for (const w of ws) {
      const i = w.t >= 0 && w.t !== undefined ? dueno[w.t] : ultimo;
      ultimo = i;
      if (!palabrasAbs.has(i)) { palabrasAbs.set(i, []); inicioEscena.set(i, reloj + w.ini); }
      palabrasAbs.get(i).push({ p: w.p, ini: +(reloj + w.ini).toFixed(2), fin: +(reloj + w.fin).toFixed(2) });
    }
    // escena con voz que Whisper no ubico: empieza justo despues de la anterior
    for (const { i } of conVoz) if (!inicioEscena.has(i)) inicioEscena.set(i, reloj);
    console.log(`  voz: ${motor}`);
    motores.add(motor);
    piezas.push(limpio);
    reloj += dur;
  } else if (conVoz.length) { // --sin-voz: estimacion
    for (const { e, i } of conVoz) { inicioEscena.set(i, reloj); reloj += Math.max(2.5, e.narracion.split(/\s+/).length / 2.6); }
  }
  for (const { e, i } of tramo) if (!inicioEscena.has(i)) inicioEscena.set(i, reloj); // escena solo de verso
  const ultima = tramo[tramo.length - 1].e;
  if (ultima.verso) {
    const seg = Math.min(6, Math.max(1.5, Number(ultima.verso.segundos ?? 3)));
    versos.push({ inicio: +reloj.toFixed(1), fin: +(reloj + seg).toFixed(1), donde: ultima.verso.donde ?? "", minuto: ultima.verso.minuto ?? "" });
    if (!SIN_VOZ) { const s = path.join(destino, `silencio-${k}.wav`); silencio(seg, s); piezas.push(s); }
    reloj += seg;
  }
}
const finVoz = reloj + 0.5; // pequeno respiro antes del final musical
let pistaVoz = null, bocaTotal = [];
if (piezas.length) {
  const lista = path.join(destino, "pista.txt");
  fs.writeFileSync(lista, piezas.map((p) => `file '${p.replace(/\\/g, "/")}'`).join("\n"));
  const mp3 = path.join(destino, "narracion.mp3");
  execFileSync("ffmpeg", ["-v", "error", "-y", "-f", "concat", "-safe", "0", "-i", lista, "-c:a", "libmp3lame", "-b:a", "128k", mp3]);
  pistaVoz = `${pub}/narracion.mp3`;
  bocaTotal = bocaDe(mp3, FPS);
}

// Cortes: cada escena con voz empieza (en pantalla) un instante antes de su primera palabra
const escenas = [];
const T2 = TRANSICION / 2;
const ini = guion.escenas.map((e, i) => (e.musical ? null : i === voces[0]?.i ? 0 : Math.max(0, Math.round((inicioEscena.get(i) - LEAD) * FPS - T2))));
// los cortes siempre avanzan (si Whisper se confunde, cada escena dura al menos ~0.8 s)
{ let prev = ini.findIndex((x) => x !== null); for (let i = prev + 1; i < ini.length; i++) if (ini[i] !== null) { if (ini[i] < ini[prev] + TRANSICION + 15) ini[i] = ini[prev] + TRANSICION + 15; prev = i; } }
for (const [i, e] of guion.escenas.entries()) {
  console.log(`Escena ${e.n}: ${e.musical ? "(final musical)" : e.narracion.slice(0, 60)}${e.verso ? "  [+ verso]" : ""}`);
  let frames;
  if (e.musical) frames = Math.ceil((e.segundos ?? 8 / nMusical) * FPS) + (i < n - 1 ? TRANSICION : 0);
  else {
    const sig = ini.slice(i + 1).find((x) => x !== null);
    const hasta = sig !== undefined ? sig : Math.round(finVoz * FPS);
    frames = Math.max(TRANSICION + 15, hasta - ini[i] + (i < n - 1 ? TRANSICION : 0));
  }
  const desde = e.musical ? 0 : ini[i] / FPS;
  escenas.push({
    n: e.n,
    plantilla: e.plantilla ?? plantillaPorDefecto(i),
    texto: e.texto_pantalla ?? "",
    items: e.items,
    cifra: e.cifra,
    tono: e.tono,
    ilustracion: e.ilustracion,
    cancion: e.cancion ?? guion.cancion,
    musical: e.musical || undefined,
    corte: corteDe(e, guion.escenas[i - 1]),
    acento,
    boca: e.musical ? undefined : bocaTotal.slice(ini[i], ini[i] + frames),
    narracion: e.narracion,
    palabras: (palabrasAbs.get(i) ?? []).map((w) => ({ p: w.p, ini: +(w.ini - desde).toFixed(2), fin: +(w.fin - desde).toFixed(2) })),
    audio: null,
    emojis: (e.recursos ?? []).filter((r) => r.startsWith("emojis:")).map(recurso).filter(Boolean),
    sfx: (e.efectos ?? []).map(recurso).filter(Boolean),
    frames,
  });
}
const plan = {
  titulo: guion.titulo,
  transicion: TRANSICION,
  swoosh: recurso("audio:efectos:transiciones:maximizar-001"),
  subtitulos: guion.subtitulos ?? true,
  subtitulosEstilo: guion.subtitulos_estilo ?? "karaoke",
  acento,
  cancion: guion.cancion ? { titulo: guion.cancion.titulo, artista: guion.cancion.artista } : undefined,
  narracion: pistaVoz,
  versos,
  escenas,
};
const iMus = escenas.findIndex((e) => e.musical);
if (iMus >= 0) {
  const ini = escenas.slice(0, iMus).reduce((a, e) => a + e.frames, 0) - TRANSICION * iMus;
  const fin = escenas.reduce((a, e) => a + e.frames, 0) - TRANSICION * (n - 1);
  plan.musical = { inicio: +(ini / FPS).toFixed(1), dura: +((fin - ini) / FPS).toFixed(1) };
}
const salida = path.join(destino, "props.json");
fs.writeFileSync(salida, JSON.stringify({ plan }, null, 1));
const total = (escenas.reduce((a, e) => a + e.frames, 0) - TRANSICION * (n - 1)) / FPS;
console.log(`Plan listo: ${salida} (${n} escenas, ${total.toFixed(1)} s, voz ${[...motores].join(" + ") || voz})`);
