import type { Escena, Palabra } from "../tipos";
import { FPS, sinAcentos } from "./estilo";

// Palabras con tiempo: las de Whisper o, si faltan, la narración repartida en la duración de la escena
export function palabrasDe(e: Escena): Palabra[] {
  if (e.palabras?.length) return e.palabras;
  const ps = e.narracion.split(/\s+/).filter(Boolean);
  const total = Math.max(1, e.frames / FPS - 0.6);
  const peso = ps.map((p) => p.length + 3);
  const suma = peso.reduce((a, b) => a + b, 0);
  let t = 0.15;
  return ps.map((p, i) => {
    const d = (peso[i] / suma) * total;
    const r = { p, ini: t, fin: t + d * 0.92 };
    t += d;
    return r;
  });
}

// Frame en que la voz dice un término (para sincronizar animaciones con la narración)
export function frameDe(e: Escena, termino: string, respaldo: number): number {
  const objetivo = sinAcentos(termino).split(" ")[0];
  if (!objetivo) return respaldo;
  const w = palabrasDe(e).find((x) => sinAcentos(x.p).startsWith(objetivo.slice(0, Math.max(3, objetivo.length - 2))));
  return w ? Math.round(w.ini * FPS) : respaldo;
}
