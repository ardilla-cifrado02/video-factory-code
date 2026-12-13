// Vestuarios del muneco. Coordenadas: torso con la cadera en (0,0) y el cuello en (0,-150);
// cabeza con centro en (0,0), radio 58, mirando a la derecha (la cara se corre +16 en x).
import type { ReactNode } from "react";
import type { Vestuario } from "./tipos";
import { TINTA, T } from "./comun";

type Pieza = {
  ropa: ReactNode; sombrero?: ReactNode; detras?: ReactNode; cara?: ReactNode;
  pelo?: "corto" | "largo" | "alborotado" | "calvo" | "moño" | "coletas"; peloColor?: string; barba?: string; cubrePelo?: boolean; piernas?: string; piel?: string;
};
const tunica = (color: string, largo = 34, ancho = 38) => (
  <path d={`M -28 -136 L 28 -136 L ${ancho} ${largo} L ${-ancho} ${largo} Z`} fill={color} stroke={TINTA} strokeWidth={T} strokeLinejoin="round" />
);
const cinturon = (color: string, y = -8) => <path d={`M -34 ${y} L 34 ${y}`} stroke={color} strokeWidth={9} />;
const bata = (color: string) => (
  <g>
    <path d="M -30 -136 L 30 -136 L 44 70 L -44 70 Z" fill={color} stroke={TINTA} strokeWidth={T} strokeLinejoin="round" />
    <path d="M 0 -134 L 0 70" stroke="#c9c9c9" strokeWidth={4} />
    <path d="M -14 -136 L 0 -100 L 14 -136" fill="none" stroke={TINTA} strokeWidth={4} />
  </g>
);
const corona = (
  <g transform="translate(0 -52)">
    <path d="M -40 0 L -46 -46 L -22 -22 L 0 -56 L 22 -22 L 46 -46 L 40 0 Z" fill="#F2C230" stroke={TINTA} strokeWidth={T} strokeLinejoin="round" />
    <circle cx={0} cy={-14} r={7} fill="#D2342B" stroke={TINTA} strokeWidth={3} />
  </g>
);

export const VESTUARIO: Record<Vestuario, Pieza> = {
  urbano: {
    ropa: <g><path d="M -32 -138 L 32 -138 L 40 26 L -40 26 Z" fill="#F2F2F2" stroke={TINTA} strokeWidth={T} strokeLinejoin="round" /><path d="M -18 -138 Q 0 -112 18 -138" fill="none" stroke="#E0B341" strokeWidth={7} /><circle cx={0} cy={-112} r={8} fill="#E0B341" stroke={TINTA} strokeWidth={3} /><rect x={-22} y={-60} width={44} height={26} rx={8} fill="#E6E6E6" stroke={TINTA} strokeWidth={4} /></g>,
    sombrero: <g><path d="M -58 -22 Q -58 -82 0 -84 Q 56 -82 58 -22 Z" fill="#F7F7F7" stroke={TINTA} strokeWidth={T} /><path d="M -50 -26 Q -96 -24 -108 -10 Q -80 -6 -52 -12 Z" fill="#F7F7F7" stroke={TINTA} strokeWidth={T} strokeLinejoin="round" /></g>,
    cubrePelo: true, piernas: "#EDEDED",
  },
  chica: { ropa: tunica("#B79CE6", 4, 36), pelo: "coletas", piernas: "#5B84C4" },
  chamarra: {
    ropa: <g>{tunica("#2B2B2E", 12, 40)}<path d="M 0 -136 L 0 12" stroke="#555" strokeWidth={4} /><path d="M -14 -136 L 0 -110 L 14 -136" fill="#E8E8E8" stroke={TINTA} strokeWidth={4} /></g>,
    pelo: "corto", piernas: "#3B4A66",
  },
  vestido: { ropa: <path d="M -24 -136 L 24 -136 L 62 70 L -62 70 Z" fill="#C8283C" stroke={TINTA} strokeWidth={T} strokeLinejoin="round" />, pelo: "largo", peloColor: "#5A2E1E" },
  casual: { ropa: tunica("#3E7CB1", 14), pelo: "corto", piernas: "#2A3B55" },
  explorador: {
    ropa: <g>{tunica("#6E6B3A")}{cinturon("#4A4826")}</g>, cubrePelo: true,
    sombrero: <g><path d="M -60 -18 Q -58 -84 0 -86 Q 58 -84 60 -18 Z" fill="#6E6B3A" stroke={TINTA} strokeWidth={T} /><ellipse cx={6} cy={-18} rx={84} ry={15} fill="#5C5A30" stroke={TINTA} strokeWidth={T} /></g>,
  },
  caballero: {
    ropa: <g><rect x={-40} y={-142} width={80} height={172} rx={18} fill="#8A929C" stroke={TINTA} strokeWidth={T} /><path d="M -40 -40 L 40 -40" stroke="#5E6772" strokeWidth={6} /><circle cx={-36} cy={-128} r={22} fill="#9AA3AD" stroke={TINTA} strokeWidth={T} /><circle cx={36} cy={-128} r={22} fill="#9AA3AD" stroke={TINTA} strokeWidth={T} /></g>,
    sombrero: <g><path d="M -40 -84 C -70 -150 -150 -150 -165 -90 C -130 -125 -95 -110 -75 -78 Z" fill="#C0392B" stroke={TINTA} strokeWidth={5} /><path d="M -64 -4 Q -64 -82 0 -84 Q 64 -82 64 -4 L 64 44 L 44 44 L 44 -10 L -44 -10 L -44 44 L -64 44 Z" fill="#7B8591" stroke={TINTA} strokeWidth={T} strokeLinejoin="round" /><path d="M 10 -10 L 10 22 L 22 22 L 22 -10 Z" fill="#7B8591" stroke={TINTA} strokeWidth={5} /></g>,
    cubrePelo: true, barba: "#3B2A20",
  },
  soldado: {
    ropa: <g>{tunica("#2F4E8C", 20)}<path d="M -26 -130 L 30 10 M 26 -130 L -30 10" stroke="#F4F4F4" strokeWidth={12} /><path d="M -26 -130 L 30 10 M 26 -130 L -30 10" stroke={TINTA} strokeWidth={2} opacity={0.3} /></g>,
    sombrero: <g><rect x={-44} y={-150} width={88} height={110} rx={8} fill="#1B1B1B" stroke={TINTA} strokeWidth={T} /><ellipse cx={4} cy={-40} rx={60} ry={11} fill="#1B1B1B" stroke={TINTA} strokeWidth={T} /><circle cx={0} cy={-112} r={12} fill="#E7C75B" stroke={TINTA} strokeWidth={4} /></g>,
    cubrePelo: true, piernas: "#EDEDED",
  },
  general: {
    ropa: <g><path d="M -30 -136 L 30 -136 L 44 64 L -44 64 Z" fill="#22356B" stroke={TINTA} strokeWidth={T} strokeLinejoin="round" />{[-110, -80, -50, -20].map((y) => <circle key={y} cx={10} cy={y} r={5} fill="#F2C230" />)}<path d="M -46 -138 L -16 -138" stroke="#F2C230" strokeWidth={12} strokeLinecap="round" /><path d="M 16 -138 L 46 -138" stroke="#F2C230" strokeWidth={12} strokeLinecap="round" /><path d="M 30 -60 L 30 -10" stroke="#FFFFFF" strokeWidth={10} opacity={0.9} /></g>,
    sombrero: <path d="M -96 -40 Q -60 -110 0 -112 Q 60 -110 96 -40 Q 50 -60 0 -58 Q -50 -60 -96 -40 Z" fill="#141414" stroke={TINTA} strokeWidth={T} strokeLinejoin="round" />,
    pelo: "corto",
  },
  romano: {
    ropa: <g>{tunica("#B23A2E", 40, 42)}<path d="M -30 -136 L 30 -136 L 34 -40 L -34 -40 Z" fill="#D4A537" stroke={TINTA} strokeWidth={T} strokeLinejoin="round" />{[-34, -12, 10, 32].map((x) => <rect key={x} x={x - 6} y={-36} width={12} height={46} fill="#8E5B2E" stroke={TINTA} strokeWidth={3} />)}</g>,
    sombrero: <g><path d="M -110 -70 Q -60 -150 60 -110 Q 0 -120 -30 -80 Z" fill="#C0392B" stroke={TINTA} strokeWidth={5} /><path d="M -62 0 Q -62 -82 0 -84 Q 62 -82 62 0 L 46 0 L 46 -14 L -46 -14 L -46 30 L -62 30 Z" fill="#D4A537" stroke={TINTA} strokeWidth={T} strokeLinejoin="round" /></g>,
    cubrePelo: true,
  },
  vikingo: {
    ropa: <g>{tunica("#7A5230", 36, 42)}{cinturon("#3A2716", -4)}<circle cx={0} cy={-4} r={9} fill="#C9A64A" stroke={TINTA} strokeWidth={3} /></g>,
    sombrero: <g><path d="M -56 -36 Q -100 -60 -96 -120 Q -78 -80 -50 -66 Z" fill="#F1E7CF" stroke={TINTA} strokeWidth={5} /><path d="M 56 -36 Q 100 -60 96 -120 Q 78 -80 50 -66 Z" fill="#F1E7CF" stroke={TINTA} strokeWidth={5} /><path d="M -60 -16 Q -58 -84 0 -86 Q 58 -84 60 -16 Z" fill="#8B939C" stroke={TINTA} strokeWidth={T} /><path d="M -60 -20 L 60 -20" stroke="#6B737C" strokeWidth={10} /></g>,
    cubrePelo: true, barba: "#C8612A",
  },
  pirata: {
    ropa: <g>{tunica("#F1EEE6", 20)}{[-110, -80, -50, -20].map((y) => <path key={y} d={`M -30 ${y} L 32 ${y}`} stroke="#C0392B" strokeWidth={8} />)}{cinturon("#2A1B12", 6)}</g>,
    sombrero: <g><path d="M -92 -30 Q -70 -110 0 -104 Q 70 -110 92 -30 Q 40 -54 0 -50 Q -40 -54 -92 -30 Z" fill="#1A1A1A" stroke={TINTA} strokeWidth={T} strokeLinejoin="round" /><circle cx={0} cy={-74} r={10} fill="#F4F4F4" /></g>,
    cara: <g><path d="M -50 -26 L 56 -6" stroke={TINTA} strokeWidth={4} /><ellipse cx={30} cy={-2} rx={13} ry={11} fill="#111" /></g>,
    cubrePelo: true, barba: "#1E1E1E",
  },
  rey: {
    ropa: <g>{tunica("#5B2C83", 50, 44)}<path d="M -30 -136 L 30 -136 L 22 -110 L -22 -110 Z" fill="#F4F0E6" stroke={TINTA} strokeWidth={4} /></g>,
    detras: <path d="M -36 -136 L 36 -136 L 70 60 L -70 60 Z" fill="#C0392B" stroke={TINTA} strokeWidth={T} strokeLinejoin="round" />,
    sombrero: corona, pelo: "corto", barba: "#8A6A4A",
  },
  reina: {
    ropa: <path d="M -26 -136 L 26 -136 L 70 120 L -70 120 Z" fill="#C2457A" stroke={TINTA} strokeWidth={T} strokeLinejoin="round" />,
    sombrero: corona, pelo: "largo", piernas: "none",
  },
  campesino: {
    ropa: <g>{tunica("#C9B48A", 26)}{cinturon("#6B4E2E", 0)}</g>,
    sombrero: <g><ellipse cx={4} cy={-34} rx={96} ry={18} fill="#E9C46A" stroke={TINTA} strokeWidth={T} /><path d="M -46 -36 Q -44 -88 0 -90 Q 44 -88 46 -36 Z" fill="#E9C46A" stroke={TINTA} strokeWidth={T} /><path d="M -45 -46 L 45 -46" stroke="#B5523B" strokeWidth={8} /></g>,
    cubrePelo: true,
  },
  cientifico: {
    ropa: bata("#FAFAFA"), pelo: "alborotado",
    cara: <g fill="none" stroke={TINTA} strokeWidth={4}><circle cx={4} cy={-2} r={13} /><circle cx={32} cy={-2} r={13} /><path d="M 17 -2 L 19 -2" /></g>,
  },
  egipcio: {
    ropa: <g><path d="M -30 -10 L 30 -10 L 40 40 L -40 40 Z" fill="#F6F1E1" stroke={TINTA} strokeWidth={T} strokeLinejoin="round" /><path d="M -30 -146 Q 0 -110 30 -146 L 34 -126 Q 0 -90 -34 -126 Z" fill="#2E6FB5" stroke={TINTA} strokeWidth={4} /></g>,
    sombrero: <g><path d="M -64 50 L -60 -30 Q -58 -86 0 -88 Q 58 -86 60 -30 L 40 -10 L -20 -14 L -30 60 Z" fill="#E7C14C" stroke={TINTA} strokeWidth={T} strokeLinejoin="round" />{[-70, -50, -30].map((y) => <path key={y} d={`M -58 ${y} Q 0 ${y - 12} 58 ${y}`} stroke="#2E6FB5" strokeWidth={8} fill="none" />)}</g>,
    cubrePelo: true, piel: "#D9A273",
  },
  astronauta: {
    ropa: <g><rect x={-46} y={-146} width={92} height={190} rx={30} fill="#F2F2F2" stroke={TINTA} strokeWidth={T} /><rect x={-20} y={-110} width={40} height={30} rx={6} fill="#4A90D9" stroke={TINTA} strokeWidth={4} /></g>,
    detras: <rect x={-60} y={-140} width={40} height={120} rx={12} fill="#D9D9D9" stroke={TINTA} strokeWidth={T} />,
    cara: <g><circle r={80} fill="#9FD3FF" opacity={0.25} stroke={TINTA} strokeWidth={T} /><path d="M -46 -46 Q -30 -64 -6 -68" stroke="#fff" strokeWidth={10} strokeLinecap="round" fill="none" /></g>,
    pelo: "corto", piernas: "#F2F2F2",
  },
  chef: {
    ropa: <g>{bata("#FFFFFF")}{[-110, -80, -50].map((y) => <circle key={y} cx={14} cy={y} r={5} fill={TINTA} />)}</g>,
    sombrero: <g><rect x={-38} y={-100} width={76} height={56} fill="#FFF" stroke={TINTA} strokeWidth={T} /><circle cx={-30} cy={-110} r={28} fill="#FFF" stroke={TINTA} strokeWidth={T} /><circle cx={0} cy={-124} r={32} fill="#FFF" stroke={TINTA} strokeWidth={T} /><circle cx={30} cy={-110} r={28} fill="#FFF" stroke={TINTA} strokeWidth={T} /><rect x={-36} y={-100} width={72} height={20} fill="#FFF" /></g>,
    cubrePelo: true,
  },
  medico: {
    ropa: <g>{bata("#F7FBFF")}<path d="M -14 -130 Q -30 -60 4 -50 Q 34 -60 14 -130" fill="none" stroke="#333" strokeWidth={5} /><circle cx={4} cy={-46} r={9} fill="#9AA3AD" stroke={TINTA} strokeWidth={3} /></g>,
    pelo: "corto",
  },
};

// Pelo: una parte va detras de la cabeza y otra encima
export const PeloDetras: React.FC<{ tipo?: string; color: string }> = ({ tipo, color }) =>
  tipo === "coletas" ? <g fill={color} stroke={TINTA} strokeWidth={5}><path d="M -50 -30 Q -100 0 -84 80 Q -64 40 -44 0 Z" /><path d="M 50 -30 Q 100 0 84 80 Q 64 40 44 0 Z" /></g>
  : tipo === "largo" ? <path d="M -60 -10 Q -70 90 -40 110 L 30 110 Q 10 60 -10 30 Z" fill={color} stroke={TINTA} strokeWidth={5} />
    : tipo === "moño" ? <circle cx={-40} cy={-56} r={26} fill={color} stroke={TINTA} strokeWidth={5} /> : null;
export const PeloEncima: React.FC<{ tipo?: string; color: string }> = ({ tipo, color }) => {
  if (tipo === "corto" || tipo === "largo" || tipo === "moño" || tipo === "coletas") return <path d="M -57 -6 Q -58 -64 0 -63 Q 48 -62 56 -26 Q 24 -42 -6 -38 Q -38 -32 -57 -6 Z" fill={color} stroke={TINTA} strokeWidth={5} strokeLinejoin="round" />;
  if (tipo === "alborotado") return <path d="M -58 -4 L -74 -30 L -52 -40 L -66 -70 L -36 -62 L -30 -94 L -6 -70 L 10 -98 L 22 -68 L 48 -86 L 46 -54 L 74 -50 L 54 -24 Q 20 -40 -10 -36 Q -40 -30 -58 -4 Z" fill="#D9D9D9" stroke={TINTA} strokeWidth={5} strokeLinejoin="round" />;
  return null;
};
export const Barba: React.FC<{ color: string }> = ({ color }) => (
  <path d="M -46 6 Q -54 72 4 96 Q 58 72 50 6 Q 26 30 4 28 Q -20 30 -46 6 Z" fill={color} stroke={TINTA} strokeWidth={5} />
);
