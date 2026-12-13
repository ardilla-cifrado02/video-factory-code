// Reacciones sobre la cabeza (! ? zzz sudor corazon enojo idea) y globos de dialogo.
import { interpolate, spring } from "remotion";
import type { Reaccion } from "./tipos";
import { TINTA } from "./comun";

const pop = (f: number, desde: number) => spring({ frame: f - desde, fps: 30, config: { damping: 9, stiffness: 180 } });

export const ReaccionIcono: React.FC<{ tipo: Reaccion; x: number; y: number; f: number; desde: number; escala: number }> = ({ tipo, x, y, f, desde, escala }) => {
  if (f < desde) return null;
  const s = pop(f, desde) * escala;
  const t = f - desde;
  const texto = (txt: string, color: string, tam = 110) => (
    <text x={0} y={0} textAnchor="middle" fontFamily="Montserrat, Arial" fontWeight={900} fontSize={tam} fill={color} stroke={TINTA} strokeWidth={8} paintOrder="stroke">{txt}</text>
  );
  let dibujo: React.ReactNode = null;
  switch (tipo) {
    case "!": dibujo = texto("!", "#FFD84D"); break;
    case "?": dibujo = texto("?", "#FFFFFF"); break;
    case "zzz": dibujo = <>{[0, 1, 2].map((i) => { const k = ((t + i * 20) % 60) / 60; return <g key={i} transform={`translate(${20 + k * 60 + i * 6} ${-k * 120})`} opacity={Math.sin(k * Math.PI)}>{texto("z", "#FFFFFF", 44 + i * 12)}</g>; })}</>; break;
    case "sudor": { const k = (t % 40) / 40; dibujo = <path transform={`translate(70 ${-40 + k * 50})`} d="M 0 -26 Q 18 0 0 12 Q -18 0 0 -26 Z" fill="#7EC8F2" stroke={TINTA} strokeWidth={5} opacity={1 - k * 0.6} />; break; }
    case "corazon": dibujo = <path transform={`translate(0 ${-Math.sin(t / 8) * 8}) scale(${1 + Math.sin(t / 5) * 0.08})`} d="M 0 20 C -60 -20 -40 -70 0 -40 C 40 -70 60 -20 0 20 Z" fill="#E63946" stroke={TINTA} strokeWidth={6} />; break;
    case "enojo": dibujo = <g transform={`scale(${1 + Math.sin(t / 3) * 0.1})`} stroke="#E63946" strokeWidth={12} strokeLinecap="round" fill="none"><path d="M -30 -10 Q -12 -12 -10 -30" /><path d="M 30 -10 Q 12 -12 10 -30" /><path d="M -30 10 Q -12 12 -10 30" /><path d="M 30 10 Q 12 12 10 30" /></g>; break;
    case "idea": dibujo = <g><circle cy={-20} r={40} fill="#FFE66D" stroke={TINTA} strokeWidth={6} /><rect x={-18} y={16} width={36} height={22} rx={5} fill="#BDBDBD" stroke={TINTA} strokeWidth={5} />{[0, 1, 2, 3, 4].map((i) => { const a = -Math.PI / 2 + (i - 2) * 0.55; return <path key={i} d={`M ${Math.cos(a) * 56} ${-20 + Math.sin(a) * 56} L ${Math.cos(a) * 76} ${-20 + Math.sin(a) * 76}`} stroke="#FFE66D" strokeWidth={8} strokeLinecap="round" opacity={0.6 + 0.4 * Math.sin(t / 4)} />; })}</g>; break;
  }
  return <g transform={`translate(${x} ${y}) scale(${s})`}>{dibujo}</g>;
};

export const Globo: React.FC<{ texto: string; x: number; y: number; f: number; desde: number; lado: 1 | -1 }> = ({ texto, x, y, f, desde, lado }) => {
  if (f < desde) return null;
  const s = pop(f, desde);
  const ancho = Math.min(520, 60 + texto.length * 26);
  const bx = x + lado * 40 - ancho / 2 + lado * ancho * 0.25;
  return (
    <g transform={`translate(${x} ${y}) scale(${s}) translate(${-x} ${-y})`} opacity={interpolate(s, [0, 0.4], [0, 1], { extrapolateRight: "clamp" })}>
      <path d={`M ${x + lado * 10} ${y + 10} L ${x + lado * 40} ${y - 40} L ${x + lado * 90} ${y - 40} Z`} fill="#fff" stroke={TINTA} strokeWidth={6} strokeLinejoin="round" />
      <rect x={bx} y={y - 150} width={ancho} height={112} rx={46} fill="#fff" stroke={TINTA} strokeWidth={6} />
      <rect x={x + lado * 34 - 30} y={y - 46} width={60} height={12} fill="#fff" />
      <text x={bx + ancho / 2} y={y - 80} textAnchor="middle" fontFamily="Montserrat, Arial" fontWeight={800} fontSize={44} fill={TINTA}>{texto}</text>
    </g>
  );
};
