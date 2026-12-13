import type { Fila } from "./tipos";
export const W = 1080, H = 1920;
export const TINTA = "#111";
export const T = 6; // grosor del contorno
export const SUELO = 1180; // donde empieza el piso
// Profundidad: fila -> altura de los pies y escala
export const FILAS: Record<Fila, { pies: number; escala: number }> = {
  fondo: { pies: 1330, escala: 0.62 },
  medio: { pies: 1520, escala: 0.9 },
  frente: { pies: 1760, escala: 1.15 },
};
export const ORDEN_FILA: Record<Fila, number> = { fondo: 0, medio: 1, frente: 2 };
export const rad = (a: number) => (a * Math.PI) / 180;
export const pX = (x: number) => (x / 100) * W;
export const flick = (f: number, s: number) => 0.82 + 0.18 * Math.sin(f * 0.9 + s) * Math.sin(f * 0.37 + s * 2.3);
export const parpadea = (f: number, cada: number, desfase: number) => (f + desfase) % cada < 4;
// Ojo saltón con blanco (para animales y sustos)
export const OjoSalton: React.FC<{ x: number; y: number; r?: number; mirada?: number; cerrado?: boolean }> = ({ x, y, r = 14, mirada = 0, cerrado }) =>
  cerrado
    ? <path d={`M ${x - r} ${y} Q ${x} ${y + r * 0.5} ${x + r} ${y}`} stroke={TINTA} strokeWidth={5} fill="none" strokeLinecap="round" />
    : <g><circle cx={x} cy={y} r={r} fill="#fff" stroke={TINTA} strokeWidth={5} /><circle cx={x + mirada - r * 0.15} cy={y} r={r * 0.45} fill={TINTA} /></g>;
