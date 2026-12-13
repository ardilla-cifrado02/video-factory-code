// boca.mjs - volumen de la voz por cuadro (0..1) para mover la boca de los personajes.
// Uso CLI: node pipeline/herramientas/boca.mjs <audio> <salida.json> [fps=30]
import fs from "node:fs";
import { execFileSync } from "node:child_process";

export function bocaDe(audio, fps = 30) {
  const sr = 16000;
  const pcm = execFileSync("ffmpeg", ["-v", "error", "-i", audio, "-f", "f32le", "-ac", "1", "-ar", String(sr), "-"], { maxBuffer: 1 << 28 });
  const m = new Float32Array(pcm.buffer, pcm.byteOffset, pcm.byteLength / 4);
  const porCuadro = sr / fps, rms = [];
  for (let i = 0; i * porCuadro < m.length; i++) {
    let s = 0; const a = Math.floor(i * porCuadro), b = Math.min(m.length, Math.floor((i + 1) * porCuadro));
    for (let j = a; j < b; j++) s += m[j] * m[j];
    rms.push(Math.sqrt(s / Math.max(1, b - a)));
  }
  const max = Math.max(...rms) || 1;
  return rms.map((v) => { const x = v / max; return x < 0.08 ? 0 : Math.round(Math.min(1, x * 1.3) * 100) / 100; });
}

if (process.argv[1] && process.argv[1].replace(/\\/g, "/").endsWith("herramientas/boca.mjs")) {
  const [audio, salida, fps = "30"] = process.argv.slice(2);
  const boca = bocaDe(audio, Number(fps));
  fs.writeFileSync(salida, JSON.stringify({ fps: Number(fps), boca }));
  console.log(`${boca.length} cuadros`);
}
