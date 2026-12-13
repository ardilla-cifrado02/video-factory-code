// entrega.mjs - Textos que acompañan al video en Telegram.
//   node pipeline/entrega.mjs <carpeta-video> <slug> caption <duracion>  -> leyenda del video
//   node pipeline/entrega.mjs <carpeta-video> <slug> publicacion           -> descripción lista para copiar
import fs from "node:fs";
import path from "node:path";

const [carpeta, slug, que, dur] = process.argv.slice(2);
const guion = JSON.parse(fs.readFileSync(path.join(carpeta, "guion.json"), "utf8"));
const props = path.join("remotion", "public", "v", slug, "props.json");
const plan = fs.existsSync(props) ? JSON.parse(fs.readFileSync(props, "utf8")).plan : {};
const mmss = (s) => `${Math.floor(s / 60)}:${String(Math.floor(s % 60)).padStart(2, "0")}`;

if (que === "caption") {
  let t = `✅ ${guion.titulo} (${dur} s, sin música)`;
  for (const [i, v] of (plan.versos ?? []).entries())
    t += `\n⏸️ ${mmss(v.inicio)}–${mmss(v.fin)} → verso ${i + 1}: ${v.donde}${v.minuto ? ` (aprox. ${v.minuto} de la canción)` : ""}`;
  if (plan.musical) t += `\n🎵 La parte musical empieza en ${mmss(plan.musical.inicio)} y dura ${Math.round(plan.musical.dura)} s: pon ahí la parte de la canción que quieras.`;
  console.log(t);
} else if (que === "publicacion") {
  const p = guion.publicacion;
  if (!p) process.exit(0);
  const tags = (p.hashtags ?? []).map((h) => (h.startsWith("#") ? h : `#${h}`)).join(" ");
  console.log(`📋 Para la publicación (copia y pega):\n\n${[p.descripcion, p.pregunta, tags].filter(Boolean).join("\n\n")}`);
}
