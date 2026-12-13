import { loadFont } from "@remotion/google-fonts/Montserrat";
import type { Tono } from "../tipos";

export const { fontFamily: FUENTE } = loadFont("normal", { weights: ["700", "800", "900"], subsets: ["latin", "latin-ext"] });
export const FPS = 30;
export const ANCHO = 1080;
export const ALTO = 1920;

// Zonas seguras para TikTok / Reels / Shorts (los botones de la app tapan la derecha y abajo)
export const ZONA = { izq: 90, der: 150, arriba: 170, subtitulos: 1210 };

export const AMARILLO = "#FFD84D";
export const TONOS: Record<Tono, { a: string; b: string; luz: string; acento: string }> = {
  oscuro: { a: "#0B0F1A", b: "#1B2140", luz: "#4B5BD7", acento: "#FFD84D" },
  calido: { a: "#2A0F12", b: "#E8613C", luz: "#FFB347", acento: "#FFF1C1" },
  frio: { a: "#03141F", b: "#0E4D6E", luz: "#29C5F6", acento: "#B8F3FF" },
  vibrante: { a: "#1A0533", b: "#6A11CB", luz: "#FF3CAC", acento: "#FFE66D" },
  verde: { a: "#04140D", b: "#0F5132", luz: "#3DDC97", acento: "#E9FFB0" },
};

// Texto con borde negro legible sobre cualquier fondo
export const contorno = (px = 10) => ({
  WebkitTextStroke: `${px}px #000`,
  paintOrder: "stroke fill" as const,
  textShadow: "0 12px 30px rgba(0,0,0,.45)",
});

export const sinAcentos = (s: string) =>
  s.normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLowerCase().replace(/[^a-z0-9ñ ]/g, "");
