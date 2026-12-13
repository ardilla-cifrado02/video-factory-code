// Convierte "en" (palabra de la narracion o fraccion 0..1) en el cuadro exacto donde ocurre.
// Con Whisper usa el tiempo real de la palabra; sin Whisper la estima por su posicion en el texto.
import type { Palabra } from "../tipos";

export type En = string | number | undefined;
const norm = (s: string) => s.toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g, "").replace(/[^a-z0-9ñ]/g, "");

export type Reloj = { cuadro: (en: En, porDefecto?: number) => number; frames: number; fin: number };

export function crearReloj(palabras: Palabra[], narracion: string, frames: number, fps = 30, hold = 24): Reloj {
  const fin = Math.max(1, frames - hold);
  const texto = narracion.split(/\s+/).filter(Boolean);
  const habla = palabras.length ? palabras[palabras.length - 1].fin * fps : fin * 0.92;
  return {
    frames,
    fin,
    cuadro(en, porDefecto = 0.3) {
      if (en === undefined || en === null) return Math.round(porDefecto * fin);
      if (typeof en === "number") return Math.round(en * fin);
      const [clave, nStr] = String(en).split("#");
      const objetivo = norm(clave), n = Math.max(1, Number(nStr) || 1);
      let vistas = 0;
      for (const w of palabras) if (norm(w.p).startsWith(objetivo) && ++vistas === n) return Math.round(w.ini * fps);
      vistas = 0;
      for (let i = 0; i < texto.length; i++)
        if (norm(texto[i]).startsWith(objetivo) && ++vistas === n) return Math.round((i / Math.max(1, texto.length)) * habla);
      return Math.round(porDefecto * fin);
    },
  };
}
