// Genera recursos/catalogo.json: un indice de TODA la biblioteca para buscar sin abrir archivos.
// Cada carpeta puede tener:
//   _fuente.json  -> de donde viene y con que licencia (lo heredan las subcarpetas)
//   _indice.json  -> etiquetas por archivo (si no hay, las etiquetas salen del nombre y la carpeta)
// Uso: node recursos/herramientas/catalogar.mjs
import fs from "node:fs";
import path from "node:path";
import { execFileSync } from "node:child_process";

const RAIZ = path.resolve(path.dirname(new URL(import.meta.url).pathname.replace(/^\/([A-Z]:)/, "$1")), "..");
const EXT = {
  ".png": "imagen", ".jpg": "imagen", ".jpeg": "imagen", ".webp": "imagen", ".svg": "imagen",
  ".mp3": "audio", ".ogg": "audio", ".wav": "audio", ".m4a": "audio",
  ".mp4": "video", ".webm": "video", ".mov": "video", ".json": "lottie",
};
const TIPO_POR_CARPETA = { emojis: "emoji", lottie: "lottie", video: "video", imagenes: "imagen" };
const palabras = (s) => s.toLowerCase().split(/[^a-z0-9áéíóúñü]+/).filter((w) => w.length > 1 && !/^\d+$/.test(w));

let ffprobe = true;
const duracion = (f) => {
  if (!ffprobe) return undefined;
  try {
    const s = execFileSync("ffprobe", ["-v", "error", "-show_entries", "format=duration", "-of", "csv=p=0", f]).toString();
    return Math.round(parseFloat(s) * 100) / 100;
  } catch { ffprobe = false; return undefined; }
};
const tamPng = (f) => {
  const b = Buffer.alloc(24); const fd = fs.openSync(f, "r"); fs.readSync(fd, b, 0, 24, 0); fs.closeSync(fd);
  return b.toString("ascii", 1, 4) === "PNG" ? { ancho: b.readUInt32BE(16), alto: b.readUInt32BE(20) } : {};
};

const recursos = [];
function recorrer(dir, fuente) {
  const f = path.join(dir, "_fuente.json");
  if (fs.existsSync(f)) fuente = JSON.parse(fs.readFileSync(f, "utf8"));
  const idxRuta = path.join(dir, "_indice.json");
  const indice = fs.existsSync(idxRuta) ? new Map(JSON.parse(fs.readFileSync(idxRuta, "utf8")).map((e) => [e.archivo, e])) : null;
  const visitar = (d, rel) => {
    for (const e of fs.readdirSync(d, { withFileTypes: true })) {
      const ruta = path.join(d, e.name);
      if (e.isDirectory()) {
        if (e.name === "herramientas") continue;
        if (fs.existsSync(path.join(ruta, "_fuente.json")) || fs.existsSync(path.join(ruta, "_indice.json"))) recorrer(ruta, fuente);
        else visitar(ruta, rel ? `${rel}/${e.name}` : e.name);
        continue;
      }
      const ext = path.extname(e.name).toLowerCase();
      if (e.name.startsWith("_") || e.name === "catalogo.json" || !EXT[ext] || e.name.startsWith("LICENSE")) continue;
      const archivo = path.relative(RAIZ, ruta).split(path.sep).join("/");
      const partes = archivo.split("/");
      const tipo = partes[0] === "audio" ? (partes[1] === "musica" ? "musica" : "efecto") : (TIPO_POR_CARPETA[partes[0]] ?? EXT[ext]);
      const categoria = partes.slice(0, -1).join("/");
      const meta = indice?.get(rel ? `${rel}/${e.name}` : e.name) ?? indice?.get(path.relative(dir, ruta).split(path.sep).join("/"));
      const r = {
        id: archivo.replace(/\.[^.]+$/, "").replace(/\//g, ":"), tipo, categoria, archivo,
        etiquetas: [...new Set([...(meta?.etiquetas ?? []), ...palabras(path.basename(e.name, ext)), ...palabras(partes.slice(1, -1).join(" "))])],
        licencia: fuente?.licencia ?? "SIN DEFINIR", fuente: fuente?.fuente,
      };
      if (meta?.emoji) r.emoji = meta.emoji;
      if (ext === ".png") Object.assign(r, tamPng(ruta));
      if (EXT[ext] === "audio" || EXT[ext] === "video") { const d = duracion(ruta); if (d) r.segundos = d; }
      recursos.push(r);
    }
  };
  visitar(dir, "");
}
recorrer(RAIZ, undefined);
recursos.sort((a, b) => a.archivo.localeCompare(b.archivo));
const porTipo = {}, porCategoria = {};
for (const r of recursos) { porTipo[r.tipo] = (porTipo[r.tipo] ?? 0) + 1; porCategoria[r.categoria] = (porCategoria[r.categoria] ?? 0) + 1; }
const sinLicencia = recursos.filter((r) => r.licencia === "SIN DEFINIR").length;
fs.writeFileSync(path.join(RAIZ, "catalogo.json"), JSON.stringify({
  generado: new Date().toISOString(), total: recursos.length, por_tipo: porTipo, por_categoria: porCategoria, recursos,
}));
console.log(`catalogo.json: ${recursos.length} recursos`, porTipo, sinLicencia ? `(${sinLicencia} SIN LICENCIA: revisar)` : "");
