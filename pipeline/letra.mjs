// letra.mjs - Busca la letra sincronizada de la cancion en lrclib.net (base abierta) para que el cerebro la ENTIENDA
// y ubique los versos por minuto. Solo se guarda en _tmp/letra.json (nunca se sube ni se copia al guion).
// Uso: node pipeline/letra.mjs "<texto del usuario>"   (usa _tmp/enlace.json si existe)
import fs from "node:fs";

const texto = (process.argv[2] ?? "").trim();
const enlace = fs.existsSync("_tmp/enlace.json") ? JSON.parse(fs.readFileSync("_tmp/enlace.json", "utf8")) : null;
const UA = { "User-Agent": "video-factory-code/1.0" };
const norm = (s) => String(s ?? "").toLowerCase().normalize("NFD").replace(/[̀-ͯ]/g, "").replace(/[^a-z0-9 ]/g, " ").replace(/\s+/g, " ").trim();
const mmss = (s) => `${Math.floor(s / 60)}:${String(Math.floor(s % 60)).padStart(2, "0")}`;

async function buscar(params) {
  const r = await fetch(`https://lrclib.net/api/search?${new URLSearchParams(params)}`, { headers: UA, signal: AbortSignal.timeout(15000) });
  return r.ok ? r.json() : [];
}

let res = [];
try {
  if (enlace?.cancion) res = await buscar({ track_name: enlace.cancion, ...(enlace.artista ? { artist_name: enlace.artista.split(/,| & | y | feat\.? /i)[0].trim() } : {}) });
  if (!res.length && texto && !/^https?:\/\//.test(texto)) {
    // quita el relleno de la nota de voz ("la siguiente cancion ahora sera ...") y prueba varias busquedas
    const limpio = norm(texto).replace(/^(.*\b(sera|es|seria|va a ser|quiero|haz|hazme|explicame|explica|toca|sigue|ahora|sobre|acerca de)\b\s+)/, "")
      .replace(/\b(la cancion|cancion|el tema|tema|por favor|porfa)\b/g, " ").replace(/\s+/g, " ").trim();
    // el artista va despues del ULTIMO "de" ("romanticos de lunes de feid")
    const m = limpio.match(/^(.+)\s+(?:de|del|by|feat|ft)\s+(\S+(?:\s+\S+){0,2})$/);
    const cancion = m ? m[1] : limpio, artista = m ? m[2] : "";
    const intentos = [];
    if (artista) intentos.push({ track_name: cancion, artist_name: artista });
    intentos.push({ q: limpio.replace(/\b(de|del)\b/g, " ").replace(/\s+/g, " ").trim() }, { track_name: cancion });
    const w = cancion.split(" ");
    for (let k = w.length - 1; k >= 2; k--) intentos.push({ track_name: w.slice(0, k).join(" ") });
    for (const p of intentos) { res = await buscar(p); if (res.length) { console.log(`(buscado como ${JSON.stringify(p)})`); break; } }
    // si hay pista del artista, prefiere el que mas se le parezca (la voz puede oir "fate" por "Feid")
    if (artista && res.length > 1) {
      const pare = (a) => { const x = norm(a).replace(/ /g, ""), y = artista.replace(/ /g, ""); let n = 0; for (let i = 0; i < Math.min(x.length, y.length); i++) if (x[i] === y[i]) n++; return n / Math.max(x.length, y.length); };
      res.sort((a, b) => pare(b.artistName) - pare(a.artistName));
    }
  }
} catch (e) { console.error("lrclib:", e.message); }

const buena = res.find((r) => r.syncedLyrics) ?? res.find((r) => r.plainLyrics);
if (!buena) { console.log("(sin letra en lrclib)"); process.exit(0); }
const lineas = buena.syncedLyrics
  ? buena.syncedLyrics.split("\n").map((l) => l.match(/^\[(\d+):(\d+(?:\.\d+)?)\]\s*(.*)$/)).filter(Boolean).map((m) => ({ t: mmss(Number(m[1]) * 60 + Number(m[2])), texto: m[3] })).filter((l) => l.texto)
  : buena.plainLyrics.split("\n").filter(Boolean).map((texto) => ({ t: "", texto }));
fs.writeFileSync("_tmp/letra.json", JSON.stringify({
  aviso: "Letra solo para ENTENDER la canción y ubicar los versos por minuto. Prohibido copiarla en el guion, la pantalla o los mensajes.",
  titulo: buena.trackName, artista: buena.artistName, album: buena.albumName, duracion: mmss(buena.duration ?? 0), lineas,
}, null, 1));
console.log(`📝 Letra encontrada: ${buena.trackName} — ${buena.artistName} (${lineas.length} líneas${buena.syncedLyrics ? ", con minutos" : ""})`);
