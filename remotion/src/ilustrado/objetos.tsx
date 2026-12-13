// Objetos de escena, con la base en (0,0).
import { random } from "remotion";
import type { ObjetoTipo } from "./tipos";
import { Llamita } from "./manos";
import { TINTA, T } from "./comun";

export const Fogata: React.FC<{ f: number }> = ({ f }) => (
  <g>
    <ellipse cx={0} cy={18} rx={150} ry={26} fill="#0b0d14" opacity={0.4} />
    {[-14, 14].map((r) => <rect key={r} x={-105} y={-8} width={210} height={36} rx={18} fill="#6B4226" stroke={TINTA} strokeWidth={T} transform={`rotate(${r})`} />)}
    {[[-110, 20], [110, 20], [-60, 34], [70, 34]].map(([x, y], i) => <ellipse key={i} cx={x} cy={y} rx={26} ry={16} fill="#596070" stroke={TINTA} strokeWidth={5} />)}
    <g transform="translate(0 -6)">
      <Llamita f={f} w={70} h={230} color="#E8501F" fase={0} /><Llamita f={f} w={50} h={170} color="#F7931E" fase={1.7} />
      <Llamita f={f} w={30} h={110} color="#FFD45C" fase={3.1} /><Llamita f={f} w={14} h={55} color="#FFF4C2" fase={4.4} />
    </g>
    {Array.from({ length: 14 }, (_, i) => {
      const vida = 40 + random(`v${i}`) * 30, t = ((f + random(`d${i}`) * vida) % vida) / vida;
      return <circle key={i} cx={(random(`x${i}`) - 0.5) * 90 + Math.sin(t * 6 + i) * 30} cy={-60 - t * 400} r={4 + random(`r${i}`) * 4} fill="#FFC14D" opacity={(1 - t) * 0.9} />;
    })}
  </g>
);

const Rueda: React.FC<{ x: number; y: number; r: number; giro: number }> = ({ x, y, r, giro }) => (
  <g transform={`translate(${x} ${y}) rotate(${giro})`}>
    <circle r={r} fill="none" stroke="#3A2A1E" strokeWidth={12} /><circle r={r} fill="none" stroke={TINTA} strokeWidth={3} />
    {[0, 45, 90, 135].map((a) => <path key={a} d={`M ${-r} 0 L ${r} 0`} stroke="#3A2A1E" strokeWidth={6} transform={`rotate(${a})`} />)}
    <circle r={12} fill="#3A2A1E" stroke={TINTA} strokeWidth={4} />
  </g>
);

const Rosa: React.FC<{ x: number; y: number; r: number; giro?: number }> = ({ x, y, r, giro = 0 }) => (
  <g transform={`translate(${x} ${y}) rotate(${giro})`}>
    <path d={`M 0 0 Q ${r * 0.4} ${r * 1.6} ${-r * 0.2} ${r * 3}`} stroke="#3F8F3A" strokeWidth={6} fill="none" />
    <path d={`M ${r * 0.2} ${r * 1.2} l 10 -6 M ${-r * 0.05} ${r * 2.1} l -10 -6`} stroke="#3F8F3A" strokeWidth={5} />
    <circle r={r} fill="#C8283C" stroke={TINTA} strokeWidth={4} />
    <path d={`M ${-r * 0.5} 0 Q 0 ${-r * 0.7} ${r * 0.5} 0 Q 0 ${r * 0.5} ${-r * 0.3} ${-r * 0.1}`} stroke="#8E1426" strokeWidth={4} fill="none" />
  </g>
);

export const Objeto: React.FC<{ tipo: ObjetoTipo; f: number; texto?: string; movimiento?: number; variante?: string; noche?: boolean }> = ({ tipo, f, texto, movimiento = 0, variante, noche }) => {
  switch (tipo) {
    case "lampara": return <g>{noche && <circle cx={0} cy={-330} r={460} fill="url(#luz-ambar)" />}<rect x={-60} y={-200} width={120} height={200} rx={10} fill="#6B4A35" stroke={TINTA} strokeWidth={T} /><rect x={-8} y={-300} width={16} height={100} fill="#3B2A20" /><path d="M -70 -300 L 70 -300 L 45 -390 L -45 -390 Z" fill="#F2C46B" stroke={TINTA} strokeWidth={T} strokeLinejoin="round" /></g>;
    case "cama": return <g><rect x={-260} y={-240} width={40} height={250} rx={8} fill="#7A5230" stroke={TINTA} strokeWidth={T} /><rect x={-240} y={-120} width={500} height={110} rx={14} fill="#7A5230" stroke={TINTA} strokeWidth={T} /><rect x={-230} y={-170} width={480} height={70} rx={20} fill="#F4F1EA" stroke={TINTA} strokeWidth={T} /><ellipse cx={-160} cy={-178} rx={70} ry={30} fill="#FFFFFF" stroke={TINTA} strokeWidth={T} /><path d="M -80 -190 Q 80 -215 250 -180 L 250 -100 L -80 -100 Z" fill="#6C7BC4" stroke={TINTA} strokeWidth={T} strokeLinejoin="round" />{variante === "rosas" && [[-40, -196, 20], [40, -205, 16], [120, -200, 22], [190, -190, 15], [-110, -200, 14]].map(([x, y, r], i) => <Rosa key={i} x={x} y={y} r={r} giro={-90 + i * 40} />)}{variante === "rosas" && [[0, -150], [80, -130], [150, -160], [-30, -120], [200, -125]].map(([x, y], i) => <ellipse key={`p${i}`} cx={x} cy={y} rx={12} ry={7} fill="#D63A4F" transform={`rotate(${i * 50} ${x} ${y})`} />)}</g>;
    case "rosas": return <g>{[[-50, -20, 26, -60], [10, -36, 30, -100], [60, -14, 24, -130]].map(([x, y, r, g], i) => <Rosa key={i} x={x} y={y} r={r} giro={g} />)}</g>;
    case "farol": return <g><rect x={-10} y={-560} width={20} height={570} fill="#2B2B33" stroke={TINTA} strokeWidth={5} /><path d="M -10 -556 Q 60 -600 110 -560" stroke="#2B2B33" strokeWidth={14} fill="none" /><path d="M 80 -560 L 140 -560 L 128 -520 L 92 -520 Z" fill="#3A3A44" stroke={TINTA} strokeWidth={5} /><ellipse cx={110} cy={-516} rx={16} ry={8} fill="#FFC46B" />{noche && <path d="M 92 -516 L -60 0 L 280 0 L 128 -516 Z" fill="#FFB35C" opacity={0.16} />}</g>;
    case "maceta": return <g><path d="M -50 -90 L 50 -90 L 38 0 L -38 0 Z" fill="#C0643C" stroke={TINTA} strokeWidth={T} strokeLinejoin="round" />{[-50, -20, 10, 40].map((a, i) => <path key={i} d={`M 0 -90 Q ${a} -150 ${a * 1.6} ${-190 + Math.sin(f / 20 + i) * 4}`} stroke="#3F8F3A" strokeWidth={16} fill="none" strokeLinecap="round" />)}</g>;
    case "fogata": return <Fogata f={f} />;
    case "carpa": return <g><path d="M -230 0 L -10 -330 L 230 0 Z" fill="#B8A98A" stroke={TINTA} strokeWidth={7} strokeLinejoin="round" /><path d="M -60 0 L -10 -220 L 40 0 Z" fill="#6E634F" stroke={TINTA} strokeWidth={6} /></g>;
    case "roca": return <path d="M -130 10 Q -140 -90 -50 -110 Q 50 -120 110 -80 Q 150 -20 130 10 Z" fill="#7C8494" stroke={TINTA} strokeWidth={7} />;
    case "arbol": return <g><rect x={-22} y={-200} width={44} height={210} fill="#6B4A2E" stroke={TINTA} strokeWidth={T} /><circle cx={0} cy={-280} r={120} fill="#4E8A3A" stroke={TINTA} strokeWidth={T} /><circle cx={-90} cy={-220} r={80} fill="#4E8A3A" stroke={TINTA} strokeWidth={T} /><circle cx={90} cy={-220} r={80} fill="#4E8A3A" stroke={TINTA} strokeWidth={T} /><circle cx={0} cy={-240} r={100} fill="#4E8A3A" /></g>;
    case "pino": return <g fill="#2F5D3A" stroke={TINTA} strokeWidth={T} strokeLinejoin="round"><rect x={-16} y={-60} width={32} height={66} fill="#6B4A2E" /><path d="M -150 -50 L 0 -260 L 150 -50 Z" /><path d="M -120 -170 L 0 -360 L 120 -170 Z" /><path d="M -86 -280 L 0 -440 L 86 -280 Z" /></g>;
    case "cartel": return <g><rect x={-12} y={-200} width={24} height={210} fill="#7A5230" stroke={TINTA} strokeWidth={T} /><rect x={-170} y={-300} width={340} height={130} rx={12} fill="#C79A5E" stroke={TINTA} strokeWidth={T} /><text x={0} y={-220} textAnchor="middle" fontFamily="Montserrat, Arial" fontWeight={900} fontSize={texto && texto.length > 10 ? 38 : 52} fill="#3A2716">{texto ?? ""}</text></g>;
    case "cofre": return <g><rect x={-100} y={-110} width={200} height={110} rx={10} fill="#8A5A2B" stroke={TINTA} strokeWidth={T} /><path d="M -100 -110 Q 0 -190 100 -110 Z" fill="#9C6A36" stroke={TINTA} strokeWidth={T} /><rect x={-110} y={-120} width={220} height={18} fill="#E1B23C" stroke={TINTA} strokeWidth={4} /><rect x={-16} y={-100} width={32} height={40} rx={4} fill="#E1B23C" stroke={TINTA} strokeWidth={4} />{[-60, 0, 60].map((x) => <circle key={x} cx={x} cy={-160 + Math.sin(f / 6 + x) * 4} r={8} fill="#FFE07A" opacity={0.8} />)}</g>;
    case "mesa": return <g><rect x={-180} y={-150} width={360} height={30} rx={8} fill="#9C6A36" stroke={TINTA} strokeWidth={T} /><rect x={-160} y={-120} width={24} height={120} fill="#7A5230" stroke={TINTA} strokeWidth={T} /><rect x={136} y={-120} width={24} height={120} fill="#7A5230" stroke={TINTA} strokeWidth={T} /></g>;
    case "barril": return <g><rect x={-70} y={-170} width={140} height={170} rx={30} fill="#9C6A36" stroke={TINTA} strokeWidth={T} />{[-130, -40].map((y) => <rect key={y} x={-72} y={y} width={144} height={16} fill="#555" stroke={TINTA} strokeWidth={4} />)}</g>;
    case "bandera": return <g><rect x={-8} y={-460} width={16} height={470} fill="#7A5230" stroke={TINTA} strokeWidth={5} /><path d={`M 8 -450 Q 70 ${-466 + Math.sin(f / 5) * 14} 150 -450 L 150 -340 Q 70 ${-356 + Math.sin(f / 5 + 1) * 14} 8 -340 Z`} fill="#D2342B" stroke={TINTA} strokeWidth={T} /></g>;
    case "carruaje": {
      const giro = movimiento * 6;
      return <g>
        <path d="M 150 -120 L 260 -80" stroke="#5A3A22" strokeWidth={12} />
        <rect x={-160} y={-330} width={300} height={220} rx={24} fill="#3B2A1E" stroke={TINTA} strokeWidth={T} />
        <rect x={-120} y={-300} width={100} height={90} rx={8} fill="#E9D9A8" stroke={TINTA} strokeWidth={5} />
        <rect x={10} y={-300} width={100} height={90} rx={8} fill="#E9D9A8" stroke={TINTA} strokeWidth={5} />
        <path d="M -180 -330 L 160 -330 L 140 -360 L -160 -360 Z" fill="#2A1E15" stroke={TINTA} strokeWidth={5} />
        <Rueda x={-110} y={-70} r={70} giro={giro} /><Rueda x={90} y={-70} r={70} giro={giro} />
        {movimiento ? Array.from({ length: 6 }, (_, i) => { const k = ((f * 1.5 + i * 12) % 60) / 60; return <circle key={i} cx={-200 - k * 160} cy={-20 - k * 40} r={20 + k * 40} fill="#D9C7A0" opacity={(1 - k) * 0.5} />; }) : null}
      </g>;
    }
    default: return null;
  }
};
