// Importa los emojis 3D de Microsoft Fluent (licencia MIT) ordenados por grupo, con indice de etiquetas.
// Uso: node recursos/herramientas/importar_fluent.mjs <carpeta assets del repo fluentui-emoji>
import fs from "node:fs";
import path from "node:path";

const origen = process.argv[2];
const destino = path.join(path.dirname(new URL(import.meta.url).pathname.replace(/^\/([A-Z]:)/, "$1")), "..", "emojis", "3d");
const GRUPOS = {
  "Smileys & Emotion": "caras-emociones", "People & Body": "personas", "Animals & Nature": "animales-naturaleza",
  "Food & Drink": "comida-bebida", "Travel & Places": "viajes-lugares", "Activities": "actividades",
  "Objects": "objetos", "Symbols": "simbolos", "Flags": "banderas", "Component": "componentes",
};
const slug = (s) => s.toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g, "").replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "");
const indice = [];
for (const dir of fs.readdirSync(origen)) {
  const base = path.join(origen, dir);
  const metaRuta = path.join(base, "metadata.json");
  if (!fs.existsSync(metaRuta)) continue;
  const meta = JSON.parse(fs.readFileSync(metaRuta, "utf8"));
  const carpeta3d = [path.join(base, "3D"), path.join(base, "Default", "3D")].find((p) => fs.existsSync(p));
  if (!carpeta3d) continue;
  const png = fs.readdirSync(carpeta3d).find((f) => f.endsWith(".png"));
  if (!png) continue;
  const grupo = GRUPOS[meta.group] ?? slug(meta.group ?? "otros");
  const nombre = slug(meta.cldr ?? dir);
  fs.mkdirSync(path.join(destino, grupo), { recursive: true });
  fs.copyFileSync(path.join(carpeta3d, png), path.join(destino, grupo, `${nombre}.png`));
  indice.push({
    archivo: `${grupo}/${nombre}.png`, emoji: meta.glyph, unicode: meta.unicode, nombre: meta.cldr,
    etiquetas: [...new Set([...(meta.keywords ?? []), ...(meta.mappedToEmoticons ?? [])])],
  });
}
indice.sort((a, b) => a.archivo.localeCompare(b.archivo));
fs.writeFileSync(path.join(destino, "_indice.json"), JSON.stringify(indice, null, 1));
fs.writeFileSync(path.join(destino, "_fuente.json"), JSON.stringify({
  fuente: "Microsoft Fluent Emoji (3D)", url: "https://github.com/microsoft/fluentui-emoji",
  licencia: "MIT", atribucion_obligatoria: false, formato: "PNG 256x256 con transparencia",
}, null, 1));
console.log(`${indice.length} emojis importados en ${destino}`);
