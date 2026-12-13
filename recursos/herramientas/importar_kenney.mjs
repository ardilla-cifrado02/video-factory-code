// Importa paquetes de sonido de Kenney (CC0) a recursos/audio/efectos/<categoria>, con nombres y etiquetas en espanol.
// Uso: node recursos/herramientas/importar_kenney.mjs <carpeta con los zip descomprimidos (kenney_*/)>
import fs from "node:fs";
import path from "node:path";
import { execFileSync } from "node:child_process";

const origen = process.argv[2];
const BASE = path.resolve(path.dirname(new URL(import.meta.url).pathname.replace(/^\/([A-Z]:)/, "$1")), "..", "audio", "efectos");
const ES = {
  impact: "impacto", wood: "madera", metal: "metal", glass: "vidrio", punch: "golpe", soft: "suave", heavy: "fuerte",
  light: "ligero", medium: "medio", plate: "placa", plank: "tablon", tin: "lata", bell: "campana", mining: "pico",
  generic: "generico", footstep: "paso", snow: "nieve", grass: "pasto", concrete: "concreto", carpet: "alfombra",
  click: "clic", select: "seleccion", switch: "interruptor", toggle: "alternar", tick: "tic", scroll: "desplazar",
  open: "abrir", close: "cerrar", back: "atras", minimize: "minimizar", maximize: "maximizar", drop: "soltar",
  pluck: "pulso", scratch: "rasgado", error: "error", confirmation: "confirmacion", question: "pregunta", bong: "bong",
  glitch: "glitch", power: "potencia", up: "sube", down: "baja", laser: "laser", phaser: "phaser", zap: "descarga",
  tone: "tono", two: "dos", three: "tres", low: "grave", high: "agudo", random: "aleatorio", rollover: "pasar",
  mouseclick: "clic-raton", mouserelease: "soltar-raton", pep: "animo", sound: "sonido", space: "espacio",
  trash: "basura", phase: "fase", jump: "salto", jingles: "cortina", steel: "tambor-acero", sax: "saxo",
  pizzi: "pizzicato", nes: "retro-8bit", hit: "golpe",
};
const EXTRA = {
  minimize: ["swoosh", "transicion", "barrido"], maximize: ["swoosh", "transicion", "barrido"],
  confirmation: ["exito", "correcto", "logro"], error: ["fallo", "incorrecto"], question: ["duda"],
  power: ["logro", "subir-nivel", "exito"], jingles: ["logro", "cierre", "final"], glitch: ["tecnologia", "falla"],
  click: ["boton", "toque"], select: ["boton", "elegir"], switch: ["boton"], punch: ["impacto-texto", "aparicion"],
  laser: ["ciencia-ficcion"], zap: ["electrico"], drop: ["caida", "aparicion"], tick: ["reloj", "conteo"],
};
function categoria(base, paquete) {
  if (paquete.includes("impact")) return "impactos";
  if (paquete.includes("jingles")) return "jingles";
  if (/^(minimize|maximize)/i.test(base)) return "transiciones";
  if (/^(confirmation|question|error|bong)/i.test(base) || /^(powerUp|twoTone|threeTone|zapTwoTone|zapThreeTone)/.test(base)) return "notificaciones";
  if (paquete.includes("digital") || /^glitch/i.test(base)) return "tecnologia";
  return "interfaz";
}
const tokens = (s) => s.replace(/([a-z])([A-Z])/g, "$1 $2").replace(/([a-zA-Z])(\d)/g, "$1 $2").replace(/[_\-]+/g, " ").toLowerCase().split(/\s+/).filter(Boolean);

const indices = {};
const usados = new Set();
let n = 0;
for (const paquete of fs.readdirSync(origen)) {
  const dir = path.join(origen, paquete);
  if (!fs.statSync(dir).isDirectory()) continue;
  const archivos = [];
  const visitar = (d) => { for (const e of fs.readdirSync(d, { withFileTypes: true })) {
    const r = path.join(d, e.name);
    if (e.isDirectory()) visitar(r); else if (/\.(ogg|wav|mp3)$/i.test(e.name) && !/preview/i.test(e.name)) archivos.push(r);
  } };
  visitar(dir);
  for (const ruta of archivos.sort()) {
    const base = path.basename(ruta).replace(/\.[^.]+$/, "");
    const cat = categoria(base, paquete);
    const tk = tokens(base);
    const num = (tk.filter((t) => /^\d+$/.test(t)).pop() ?? "").padStart(2, "0");
    const palabrasEs = tk.filter((t) => !/^\d+$/.test(t)).map((t) => ES[t] ?? t);
    let nombre = `${palabrasEs.join("-")}${num !== "00" && num ? "-" + num : ""}`.replace(/-+/g, "-");
    while (usados.has(`${cat}/${nombre}`)) nombre += "b";
    usados.add(`${cat}/${nombre}`);
    const destDir = path.join(BASE, cat);
    fs.mkdirSync(destDir, { recursive: true });
    const destino = path.join(destDir, `${nombre}.ogg`);
    if (/\.ogg$/i.test(ruta)) fs.copyFileSync(ruta, destino);
    else execFileSync("ffmpeg", ["-v", "error", "-y", "-i", ruta, "-c:a", "libvorbis", "-q:a", "4", destino]);
    const etiquetas = [...new Set([...palabrasEs, ...tk.filter((t) => !/^\d+$/.test(t)), ...tk.flatMap((t) => EXTRA[t] ?? []), "kenney"])];
    (indices[cat] ??= []).push({ archivo: `${nombre}.ogg`, etiquetas, original: path.basename(ruta), paquete });
    n++;
  }
}
for (const [cat, lista] of Object.entries(indices)) {
  const destDir = path.join(BASE, cat);
  const previo = fs.existsSync(path.join(destDir, "_indice.json")) ? JSON.parse(fs.readFileSync(path.join(destDir, "_indice.json"), "utf8")) : [];
  const mapa = new Map([...previo, ...lista].map((e) => [e.archivo, e]));
  fs.writeFileSync(path.join(destDir, "_indice.json"), JSON.stringify([...mapa.values()], null, 1));
  fs.writeFileSync(path.join(destDir, "_fuente.json"), JSON.stringify({
    fuente: "Kenney (kenney.nl): Interface Sounds, UI Audio, Impact Sounds, Digital Audio, Music Jingles",
    url: "https://kenney.nl/assets", licencia: "CC0", atribucion_obligatoria: false,
  }, null, 1));
  const gk = path.join(destDir, ".gitkeep"); if (fs.existsSync(gk)) fs.rmSync(gk);
}
console.log(`${n} sonidos importados:`, Object.fromEntries(Object.entries(indices).map(([k, v]) => [k, v.length])));
