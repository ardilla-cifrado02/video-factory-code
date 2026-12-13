// muestra.mjs - Muestra de voz rapida (sin producir el video): aplica la pronunciacion y la voz del guion.
// Uso: node pipeline/muestra.mjs <carpeta-video|-> "texto" <salida.mp3>
import fs from "node:fs";
import path from "node:path";
import { crearVoz } from "./herramientas/voz.mjs";
import { textoParaVoz } from "./herramientas/pronunciacion.mjs";

const [carpeta, texto, salida] = process.argv.slice(2);
const g = carpeta && carpeta !== "-" && fs.existsSync(path.join(carpeta, "guion.json")) ? JSON.parse(fs.readFileSync(path.join(carpeta, "guion.json"), "utf8")) : {};
fs.mkdirSync(path.dirname(path.resolve(salida)), { recursive: true });
const motor = await crearVoz(g)(textoParaVoz(texto, g.pronunciacion ?? {}), path.resolve(salida));
console.log(`muestra lista: ${salida} (${motor})`);
