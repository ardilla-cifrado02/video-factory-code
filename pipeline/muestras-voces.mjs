// muestras-voces.mjs - Manda a Telegram la misma frase con varias voces (Gemini y Edge) para elegir de oido.
// Uso: node pipeline/muestras-voces.mjs <carpeta-video|-> "texto" "Algieba,Charon,Achird,Sulafat"
import fs from "node:fs";
import path from "node:path";
import { execFileSync } from "node:child_process";
import { crearVoz, vozDe } from "./herramientas/voz.mjs";
import { textoParaVoz } from "./herramientas/pronunciacion.mjs";

const [carpeta, texto, lista = "Algieba,Charon,Achird,Sulafat"] = process.argv.slice(2);
const g = carpeta && carpeta !== "-" && fs.existsSync(path.join(carpeta, "guion.json")) ? JSON.parse(fs.readFileSync(path.join(carpeta, "guion.json"), "utf8")) : {};
const frase = textoParaVoz(texto, g.pronunciacion ?? {});
fs.mkdirSync("_tmp/muestras", { recursive: true });
const enviar = (archivo, titulo) => execFileSync("node", ["pipeline/telegram.mjs", "audio", archivo, titulo], { stdio: "inherit" });
for (const v of lista.split(",").map((s) => s.trim()).filter(Boolean)) {
  const archivo = `_tmp/muestras/${v}.mp3`;
  const motor = await crearVoz({ ...g, voz: { ...(g.voz ?? {}), gemini: v, motor: undefined } })(frase, archivo);
  console.log(`${v}: ${motor}`);
  enviar(archivo, motor.startsWith("gemini") ? `🎙️ Gemini · ${v} (${motor.split(":")[1]})` : `🎙️ ${v}: Gemini no respondió, salió con Edge`);
}
const edge = "_tmp/muestras/edge.mp3";
await crearVoz({ ...g, voz: { ...(g.voz ?? {}), motor: "edge" } })(frase, edge);
enviar(edge, `🎙️ Edge · ${vozDe(g)} (respaldo gratis)`);
