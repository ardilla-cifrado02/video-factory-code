// Rosa "hilo conductor": cambia de estado entre escenas (capullo -> florecida -> espinas -> deshojada -> marchita -> renace).
// Los valores son continuos para que cada cambio se vea como una transformacion.
import { interpolateColors } from "remotion";
import type { EstadoRosa } from "./tipos";
import { TINTA, T } from "./comun";

export type ValoresRosa = { a: number; e: number; k: number; m: number }; // apertura, espinas, petalos que quedan, marchita
export const VALORES_ROSA: Record<EstadoRosa, ValoresRosa> = {
  capullo: { a: 0.12, e: 0.1, k: 1, m: 0 },
  florecida: { a: 1, e: 0.15, k: 1, m: 0 },
  espinas: { a: 1, e: 1, k: 1, m: 0 },
  deshojada: { a: 0.85, e: 1, k: 0.45, m: 0.3 },
  marchita: { a: 0.6, e: 1, k: 0.2, m: 1 },
  renace: { a: 1, e: 1.5, k: 1, m: 0 },
};
export const mezclar = (x: ValoresRosa, y: ValoresRosa, s: number): ValoresRosa => ({ a: x.a + (y.a - x.a) * s, e: x.e + (y.e - x.e) * s, k: x.k + (y.k - x.k) * s, m: x.m + (y.m - x.m) * s });

const N = 8; // petalos que pueden caer
export const RosaViva: React.FC<{ v: ValoresRosa; f: number; acento?: string; mesa?: boolean }> = ({ v, f, acento = "#E8344E", mesa }) => {
  const y0 = mesa ? -210 : 0;
  const tallo = 300;
  const top: [number, number] = [120 * v.m, y0 - 110 - tallo + 110 * v.m];
  const color = interpolateColors(v.m, [0, 1], [acento, "#7A4B3C"]);
  const oscuro = interpolateColors(0.45, [0, 1], [color, "#000"]);
  const verde = interpolateColors(v.m, [0, 1], ["#3F8F3A", "#6E6A3A"]);
  const giro = 105 * v.m + Math.sin(f / 30) * 2;
  const espinas = [0.22, 0.42, 0.6, 0.78].map((t, i) => {
    const px = top[0] * t * t, py = y0 - 110 - tallo * t + 110 * v.m * t * t, l = (i % 2 ? 1 : -1), s = 8 + 26 * v.e;
    return <path key={i} d={`M ${px} ${py - 8} L ${px + l * s} ${py - s * 0.6} L ${px} ${py + 8} Z`} fill={verde} stroke={TINTA} strokeWidth={3} strokeLinejoin="round" />;
  });
  const fuera = Array.from({ length: 5 }, (_, i) => i);
  const caidos = (1 - v.k) * N;
  return (
    <g>
      {mesa && <g><rect x={-120} y={y0} width={240} height={26} rx={8} fill="#7A5230" stroke={TINTA} strokeWidth={T} /><rect x={-95} y={y0 + 26} width={18} height={-y0 - 26} fill="#5E3E24" stroke={TINTA} strokeWidth={4} /><rect x={77} y={y0 + 26} width={18} height={-y0 - 26} fill="#5E3E24" stroke={TINTA} strokeWidth={4} /></g>}
      <path d={`M 0 ${y0 - 100} Q 0 ${y0 - 110 - tallo * 0.75} ${top[0]} ${top[1]}`} stroke={verde} strokeWidth={10} fill="none" strokeLinecap="round" />
      {espinas}
      <path d={`M 0 ${y0 - 250} q -50 -10 -70 -50 q 50 0 70 40 Z`} fill={verde} stroke={TINTA} strokeWidth={3} />
      <path d={`M -42 ${y0} L -50 ${y0 - 120} L 50 ${y0 - 120} L 42 ${y0} Z`} fill="#CFE8F5" fillOpacity={0.45} stroke={TINTA} strokeWidth={5} strokeLinejoin="round" />
      <rect x={-46} y={y0 - 70} width={92} height={66} fill="#8FC4E8" opacity={0.35} />
      <g transform={`translate(${top[0]} ${top[1]}) rotate(${giro})`}>
        <path d="M -26 10 L -8 -8 L 0 14 L 8 -8 L 26 10 L 0 24 Z" fill={verde} stroke={TINTA} strokeWidth={3} />
        {v.a > 0.3 && fuera.map((i) => (i < Math.ceil(5 * v.k) ? (
          <ellipse key={i} cx={0} cy={-30 * v.a} rx={22 + 12 * v.a} ry={32 + 8 * v.a} fill={color} stroke={TINTA} strokeWidth={4} transform={`rotate(${i * 72 - 144} 0 0) translate(0 ${-6 * v.a})`} opacity={Math.min(1, (v.a - 0.3) * 3)} />
        ) : null))}
        <path d={`M 0 ${-70 + 26 * v.a} C ${-30 - 10 * v.a} ${-46} ${-26 - 6 * v.a} 4 0 6 C ${26 + 6 * v.a} 4 ${30 + 10 * v.a} -46 0 ${-70 + 26 * v.a} Z`} fill={color} stroke={TINTA} strokeWidth={4} />
        <path d={`M -12 -22 Q 0 -40 12 -22 Q 4 -10 -6 -18`} stroke={oscuro} strokeWidth={4} fill="none" opacity={0.5 + v.a * 0.5} />
      </g>
      {Array.from({ length: N }, (_, j) => {
        const c = Math.max(0, Math.min(1, caidos - j));
        if (c <= 0) return null;
        const rx = (j % 2 ? 1 : -1) * (40 + j * 18), ry = y0 - 6;
        const x = top[0] + (rx - top[0]) * c + Math.sin(c * 9 + j) * 30 * (1 - c), y = top[1] + (ry - top[1]) * c;
        return <ellipse key={j} cx={x} cy={y} rx={13} ry={7} fill={color} stroke={TINTA} strokeWidth={2} transform={`rotate(${c * 280 + j * 40} ${x} ${y})`} />;
      })}
    </g>
  );
};
