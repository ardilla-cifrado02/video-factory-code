// Objetos que el muneco sostiene en la mano (dibujados hacia arriba desde la mano).
import type { EnMano } from "./tipos";
import { flick, TINTA, T } from "./comun";

const Llamita: React.FC<{ f: number; w: number; h: number; color: string; fase: number }> = ({ f, w, h, color, fase }) => {
  const alto = h * (0.88 + 0.14 * Math.sin(f * 0.55 + fase));
  const v = Math.sin(f * 0.42 + fase) * w * 0.35;
  return <path d={`M ${-w} 0 C ${-w * 1.1} ${-alto * 0.45} ${-w * 0.2 + v * 0.5} ${-alto * 0.6} ${v} ${-alto} C ${w * 0.2 + v * 0.5} ${-alto * 0.6} ${w * 1.1} ${-alto * 0.45} ${w} 0 Q 0 ${w * 0.45} ${-w} 0 Z`} fill={color} />;
};
export { Llamita };

export const ObjetoEnMano: React.FC<{ tipo: EnMano; f: number }> = ({ tipo, f }) => {
  switch (tipo) {
    case "antorcha": return <g><rect x={-7} y={-90} width={14} height={110} rx={5} fill="#6B4226" stroke={TINTA} strokeWidth={5} /><g transform="translate(0 -96)"><circle r={70} fill="#FFB347" opacity={0.18 * flick(f, 5)} /><Llamita f={f * 1.3} w={20} h={70} color="#F7931E" fase={2} /><Llamita f={f * 1.3} w={11} h={42} color="#FFE07A" fase={3} /></g></g>;
    case "espada": return <g><path d="M -6 -150 L 0 -170 L 6 -150 L 6 -20 L -6 -20 Z" fill="#D8DEE6" stroke={TINTA} strokeWidth={5} /><rect x={-26} y={-24} width={52} height={12} rx={4} fill="#C9A64A" stroke={TINTA} strokeWidth={4} /><rect x={-6} y={-12} width={12} height={30} fill="#5A3A22" stroke={TINTA} strokeWidth={4} /></g>;
    case "lanza": return <g><rect x={-5} y={-230} width={10} height={260} fill="#7A5230" stroke={TINTA} strokeWidth={4} /><path d="M -14 -226 L 0 -270 L 14 -226 Z" fill="#C8CED6" stroke={TINTA} strokeWidth={4} /></g>;
    case "bandera": return <g><rect x={-5} y={-230} width={10} height={260} fill="#7A5230" stroke={TINTA} strokeWidth={4} /><path d={`M 5 -226 Q 50 ${-236 + Math.sin(f / 5) * 10} 100 -226 L 100 -160 Q 50 ${-170 + Math.sin(f / 5 + 1) * 10} 5 -160 Z`} fill="#D2342B" stroke={TINTA} strokeWidth={5} /></g>;
    case "libro": return <g transform="translate(0 -30)"><rect x={-36} y={-26} width={72} height={52} rx={4} fill="#8E3B2E" stroke={TINTA} strokeWidth={T} /><path d="M 0 -26 L 0 26" stroke={TINTA} strokeWidth={4} /></g>;
    case "mapa": return <g transform="translate(0 -40)"><path d="M -50 -34 L -16 -26 L 16 -34 L 50 -26 L 50 34 L 16 26 L -16 34 L -50 26 Z" fill="#EAD9A8" stroke={TINTA} strokeWidth={5} strokeLinejoin="round" /><path d="M -30 10 Q 0 -20 26 4" stroke="#C0392B" strokeWidth={4} strokeDasharray="6 6" fill="none" /><path d="M 20 -6 L 32 6 M 32 -6 L 20 6" stroke="#C0392B" strokeWidth={4} /></g>;
    case "telefono": return <g transform="translate(0 -36)"><rect x={-20} y={-36} width={40} height={72} rx={8} fill="#222" stroke={TINTA} strokeWidth={4} /><rect x={-14} y={-28} width={28} height={52} rx={3} fill="#6EC1FF" /></g>;
    case "taza": return <g transform="translate(0 -22)"><path d="M -22 -24 L 22 -24 L 18 22 L -18 22 Z" fill="#F4F4F4" stroke={TINTA} strokeWidth={5} /><path d="M 22 -12 Q 38 -4 20 10" fill="none" stroke={TINTA} strokeWidth={5} /><path d={`M -6 -36 Q ${-12 + Math.sin(f / 6) * 4} -50 -4 -64`} stroke="#ccc" strokeWidth={4} fill="none" /></g>;
    case "pergamino": return <g transform="translate(0 -40)"><rect x={-34} y={-44} width={68} height={88} fill="#F1E2B6" stroke={TINTA} strokeWidth={5} /><rect x={-42} y={-52} width={84} height={14} rx={7} fill="#D8C08A" stroke={TINTA} strokeWidth={4} /><rect x={-42} y={38} width={84} height={14} rx={7} fill="#D8C08A" stroke={TINTA} strokeWidth={4} />{[-24, -10, 4, 18].map((y) => <path key={y} d={`M -22 ${y} L 22 ${y}`} stroke="#8B7B55" strokeWidth={3} />)}</g>;
    default: return null;
  }
};
