import type { Ilustracion } from "./ilustrado/tipos";
// Plan de video que arma pipeline/producir.mjs a partir de videos/<v>/guion.json.
export type Palabra = { p: string; ini: number; fin: number }; // segundos desde el inicio de la escena

export const PLANTILLAS = [
  "titular", "ilustrada", "hoy_te_explico", "tarjeta_cancion", "gancho", "escribir", "impacto", "burbujas", "revelacion", "lista", "cifra", "cierre",
] as const;
export type Plantilla = (typeof PLANTILLAS)[number];
export type Tono = "oscuro" | "calido" | "frio" | "vibrante" | "verde";

export type Escena = {
  n: number;
  plantilla: Plantilla;
  texto: string; // texto grande en pantalla
  items?: string[]; // lista, burbujas, escribir
  cifra?: { valor: number; prefijo?: string; sufijo?: string; etiqueta?: string };
  narracion: string;
  palabras: Palabra[]; // tiempos de Whisper (vacío = se reparten solos)
  audio: string | null; // ruta dentro de public/
  emojis: string[]; // rutas dentro de public/
  sfx: string[]; // rutas dentro de public/
  frames: number;
  tono?: Tono;
  ilustracion?: Ilustracion; // solo plantilla ilustrada
  boca?: number[]; // volumen de la voz por cuadro (para mover bocas)
  cancion?: { titulo: string; artista: string; resumen?: string; pregunta?: string; color?: string };
  musical?: boolean; // sin voz: aqui suena la cancion que el usuario agrega al publicar
  corte?: "directo" | "fundido" | "zoom" | "deslizar"; // como entra esta escena
  acento?: string; // color de acento del video
};

export type Plan = {
  titulo: string;
  escenas: Escena[];
  transicion: number; // frames que se solapan entre escenas
  swoosh: string | null; // efecto automático en cada corte
  subtitulos: boolean;
  subtitulosEstilo?: "karaoke" | "cursiva";
  musical?: { inicio: number; dura: number }; // segundos
  narracion?: string | null; // pista de voz continua (ruta en public/), suena desde el cuadro 0
  versos?: { inicio: number; fin: number; donde: string; minuto: string }[]; // pausas para fragmentos de la cancion
  cancion?: { titulo: string; artista: string };
  acento?: string;
};
