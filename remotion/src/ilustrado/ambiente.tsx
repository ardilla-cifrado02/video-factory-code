// Relleno automatico de cada escenario: muebles, decoracion y vida de fondo para que la escena no se vea vacia.
// Se dibuja solo (ilustracion.relleno = false lo apaga). Todo va en los bordes y al fondo para no tapar a los personajes.
import { random } from "remotion";
import type { EscenarioTipo, Hora, PersonajeSpec, Vestuario, Accion } from "./tipos";
import { tono } from "./escenarios";
import { estadoDe } from "./acciones";
import { dibujarMuneco } from "./Muneco";
import { SUELO, TINTA, W } from "./comun";

export type Ambiente = { pared?: React.ReactNode; fondo?: React.ReactNode; frente?: React.ReactNode };
type Opc = { clima?: string; acento: string };

// figuras de fondo en penumbra (gente que baila o camina)
function extra(v: Vestuario, accion: Accion, f: number, x: number, pies: number, esc: number, lado: "izq" | "der", fase: number, paraguas?: boolean) {
  const spec: PersonajeSpec = { vestuario: v, accion, x: 0, lado, enMano: undefined };
  const e = estadoDe(accion, f + fase, 0);
  const m = dibujarMuneco(spec, e, f + fase, x, pies, esc);
  return <g key={`x${fase}`}>
    {m.dibujo}
    {paraguas && <g transform={`translate(${m.cabeza[0]} ${m.cabeza[1] - 70 * esc}) scale(${esc})`}><path d="M -110 0 Q 0 -110 110 0 Z" fill="#2E3A55" stroke={TINTA} strokeWidth={5} /><path d="M 0 0 L 0 120" stroke={TINTA} strokeWidth={6} /></g>}
  </g>;
}
const penumbra = (hijos: React.ReactNode, brillo = 0.38) => <g style={{ filter: `brightness(${brillo}) saturate(0.6)` }}>{hijos}</g>;

const Libros: React.FC<{ x: number; y: number; t: (c: string) => string }> = ({ x, y, t }) => (
  <g>{["#C8553D", "#3E7CB1", "#E2B33B", "#5C946E", "#8E5A9B", "#D9D2C5", "#3E7CB1"].map((c, i) => { const h = 70 + (i * 37) % 40, w = 22 + (i % 3) * 6; const xx = x + [0, 26, 56, 86, 112, 142, 168][i]; return <rect key={i} x={xx} y={y - h} width={w} height={h} fill={t(c)} stroke={TINTA} strokeWidth={3} transform={i === 6 ? `rotate(-14 ${xx} ${y})` : undefined} />; })}</g>
);

export function ambiente(tipo: EscenarioTipo, hora: Hora, f: number, o: Opc): Ambiente {
  const t = (c: string) => tono(c, hora);
  const noche = hora === "noche";
  switch (tipo) {
    case "cuarto": {
      const foco = (x: number, y: number, i: number) => { const col = i % 2 ? "#FFD08A" : "#FFE3B0"; return <g key={i}>{noche && <circle cx={x} cy={y + 10} r={20} fill={col} opacity={0.28 + 0.1 * Math.sin(f / 9 + i)} />}<circle cx={x} cy={y + 10} r={8} fill={noche ? col : t("#E9D9B0")} stroke={TINTA} strokeWidth={2} /></g>; };
      const vaiven = Math.sin(f / 40) * 6;
      return {
        pared: <g>
          {/* guirnalda de foquitos */}
          <path d="M -20 300 Q 540 420 1100 300" stroke="#2A2A33" strokeWidth={3} fill="none" />
          {Array.from({ length: 19 }, (_, i) => { const x = -20 + i * 62; const y = 300 + Math.sin((i / 18) * Math.PI) * 60; return foco(x, y, i); })}
          {/* cortinas */}
          <rect x={80} y={452} width={440} height={12} rx={6} fill={t("#3B2A20")} />
          <path d={`M 92 462 Q ${118 + vaiven} 700 ${100 + vaiven} 940 L 176 940 Q ${160 + vaiven} 700 172 462 Z`} fill={t("#7A4E8C")} stroke={TINTA} strokeWidth={4} />
          <path d={`M 428 462 Q ${442 - vaiven} 700 ${426 - vaiven} 940 L 502 940 Q ${494 - vaiven} 700 508 462 Z`} fill={t("#7A4E8C")} stroke={TINTA} strokeWidth={4} />
          {/* polaroids pegadas */}
          {[[596, 580, -8], [652, 640, 6], [600, 708, 4]].map(([x, y, g], i) => <g key={i} transform={`rotate(${g} ${x} ${y})`}><rect x={x - 34} y={y - 40} width={68} height={80} fill="#FBF8F1" stroke={TINTA} strokeWidth={3} /><rect x={x - 26} y={y - 32} width={52} height={50} fill={t(["#F2A65A", "#7FB7BE", "#E26D5C"][i])} /><rect x={x - 6} y={y - 46} width={14} height={12} fill="#E9D79A" opacity={0.8} /></g>)}
          {/* repisa con libros y planta */}
          <rect x={640} y={830} width={320} height={16} rx={4} fill={t("#7A5230")} stroke={TINTA} strokeWidth={4} />
          <Libros x={650} y={830} t={t} />
          <g transform="translate(880 830)"><path d="M -30 -50 L 30 -50 L 22 0 L -22 0 Z" fill={t("#C0643C")} stroke={TINTA} strokeWidth={4} /><path d="M 0 -50 q -40 -30 -50 -60 M 0 -50 q 10 -50 0 -80 M 0 -50 q 40 -30 54 -54" stroke={t("#3F9A45")} strokeWidth={10} fill="none" strokeLinecap="round" /></g>
          {/* enchufe */}
          <rect x={590} y={1130} width={36} height={50} rx={6} fill={t("#E8E3D8")} stroke={TINTA} strokeWidth={3} />
        </g>,
        fondo: <g>
          {/* alfombra */}
          <ellipse cx={560} cy={1640} rx={340} ry={74} fill={t("#8C3F52")} stroke={TINTA} strokeWidth={4} />
          <ellipse cx={560} cy={1640} rx={270} ry={52} fill="none" stroke={t("#C97A8C")} strokeWidth={8} strokeDasharray="20 14" />
          {/* escritorio con laptop y silla con sudadera */}
          <g transform="translate(900 1330)">
            <rect x={-170} y={-250} width={340} height={22} rx={6} fill={t("#7A5230")} stroke={TINTA} strokeWidth={5} />
            <rect x={-160} y={-228} width={16} height={228} fill={t("#5E3E24")} /><rect x={144} y={-228} width={16} height={228} fill={t("#5E3E24")} />
            <path d="M -90 -250 L -60 -340 L 70 -340 L 50 -250 Z" fill="#2B2B33" stroke={TINTA} strokeWidth={4} />
            <path d="M -78 -258 L -54 -330 L 62 -330 L 44 -258 Z" fill={noche ? "#7FB2FF" : "#3A4A66"} opacity={noche ? 0.9 : 1} />
            {noche && <ellipse cx={0} cy={-300} rx={200} ry={110} fill="#7FB2FF" opacity={0.1} />}
            <rect x={90} y={-290} width={40} height={40} rx={8} fill={t("#E8E3D8")} stroke={TINTA} strokeWidth={3} />
          </g>
          <g transform="translate(760 1360)"><rect x={-60} y={-150} width={20} height={150} fill={t("#2B2B33")} /><rect x={-70} y={-160} width={130} height={22} rx={8} fill={t("#2B2B33")} stroke={TINTA} strokeWidth={4} /><rect x={-66} y={-300} width={22} height={150} rx={8} fill={t("#2B2B33")} stroke={TINTA} strokeWidth={4} /><path d="M -70 -290 Q -20 -240 -30 -170 L -80 -170 Z" fill={t("#5B84C4")} stroke={TINTA} strokeWidth={3} /></g>
          {/* mochila y tenis */}
          <g transform="translate(640 1330)"><rect x={-40} y={-90} width={80} height={90} rx={22} fill={t("#3E5A7A")} stroke={TINTA} strokeWidth={4} /><rect x={-26} y={-50} width={52} height={30} rx={8} fill={t("#2E4560")} stroke={TINTA} strokeWidth={3} /></g>
        </g>,
      };
    }
    case "calle": {
      const lluvia = o.clima === "lluvia";
      const auto = (fase: number, carril: number, color: string, dir: 1 | -1) => {
        const ciclo = W + 1400, p = ((f * 11 + fase) % ciclo), x = dir > 0 ? p - 600 : W + 600 - p;
        return <g key={fase} transform={`translate(${x} ${carril}) scale(${dir} 1)`}>
          {noche && <path d="M 130 -30 L 560 -90 L 560 40 Z" fill="#FFE9A8" opacity={0.18} />}
          <rect x={-130} y={-70} width={260} height={56} rx={18} fill={color} stroke={TINTA} strokeWidth={5} />
          <path d="M -80 -70 L -50 -112 L 50 -112 L 86 -70 Z" fill={color} stroke={TINTA} strokeWidth={5} />
          <path d="M -66 -74 L -44 -104 L -4 -104 L -4 -74 Z M 6 -74 L 6 -104 L 44 -104 L 70 -74 Z" fill="#9FC6E8" opacity={0.85} />
          <circle cx={-76} cy={-12} r={24} fill="#222" stroke={TINTA} strokeWidth={4} /><circle cx={76} cy={-12} r={24} fill="#222" stroke={TINTA} strokeWidth={4} />
          <rect x={118} y={-60} width={14} height={14} rx={4} fill="#FFE9A8" /><rect x={-132} y={-60} width={12} height={14} rx={4} fill="#FF4B4B" />
        </g>;
      };
      return {
        fondo: <g>
          {/* tienda con toldo y letrero */}
          <g transform="translate(470 1180)">
            <rect x={-200} y={-300} width={400} height={300} fill={t("#3D4256")} stroke={TINTA} strokeWidth={5} />
            <rect x={-170} y={-200} width={220} height={170} fill={noche ? "#FFD08A" : t("#BFD7EA")} stroke={TINTA} strokeWidth={4} opacity={noche ? 0.85 : 1} />
            <rect x={80} y={-200} width={90} height={200} fill={t("#2A2E3D")} stroke={TINTA} strokeWidth={4} />
            {Array.from({ length: 8 }, (_, i) => <path key={i} d={`M ${-210 + i * 52.5} -250 L ${-157.5 + i * 52.5} -250 L ${-163 + i * 52.5} -212 L ${-204 + i * 52.5} -212 Z`} fill={i % 2 ? t("#E9E3D8") : t(o.acento)} stroke={TINTA} strokeWidth={3} />)}
            <rect x={-90} y={-292} width={180} height={36} rx={8} fill="#1B1B22" />
            <text x={0} y={-265} textAnchor="middle" fontFamily="Montserrat, Arial" fontWeight={900} fontSize={26} fill={noche ? "#FF5FA8" : t("#FF5FA8")} style={noche ? { filter: "drop-shadow(0 0 8px #FF5FA8)" } : undefined}>24 H</text>
          </g>
          {/* arbol en alcorque */}
          <g transform="translate(110 1250)"><rect x={-14} y={-260} width={28} height={260} fill={t("#5B4636")} /><circle cx={0} cy={-300} r={110} fill={t("#2F6B45")} /><circle cx={-70} cy={-250} r={70} fill={t("#2F6B45")} /><circle cx={70} cy={-260} r={76} fill={t("#357A4E")} /></g>
          {/* banca y basurero */}
          <g transform="translate(820 1265)"><rect x={-110} y={-70} width={220} height={18} rx={6} fill={t("#7A5230")} stroke={TINTA} strokeWidth={4} /><rect x={-110} y={-120} width={220} height={16} rx={6} fill={t("#7A5230")} stroke={TINTA} strokeWidth={4} /><rect x={-96} y={-52} width={12} height={52} fill="#2B2B33" /><rect x={84} y={-52} width={12} height={52} fill="#2B2B33" /></g>
          <g transform="translate(690 1265)"><path d="M -34 -110 L 34 -110 L 28 0 L -28 0 Z" fill={t("#3F6E5A")} stroke={TINTA} strokeWidth={4} /><rect x={-40} y={-122} width={80} height={14} rx={5} fill={t("#2F5546")} stroke={TINTA} strokeWidth={3} /></g>
          {/* semaforo */}
          <g transform="translate(1010 1265)"><rect x={-8} y={-520} width={16} height={520} fill="#2B2B33" /><rect x={-30} y={-600} width={60} height={150} rx={12} fill="#1B1B22" stroke={TINTA} strokeWidth={4} />{["#FF4B4B", "#FFC23F", "#3BD16F"].map((c, i) => <circle key={i} cx={0} cy={-572 + i * 46} r={16} fill={c} opacity={Math.floor(f / 90) % 3 === i ? 1 : 0.2} />)}</g>
          {/* gente que pasa al fondo */}
          {penumbra(<>{extra("chamarra", "caminar", f, ((f * 3 + 200) % (W + 300)) - 150, 1268, 0.42, "der", 0, lluvia)}{extra("chica", "caminar", f, W + 150 - ((f * 2.4 + 500) % (W + 300)), 1268, 0.4, "izq", 13, lluvia)}</>, noche ? 0.45 : 0.6)}
          {/* autos */}
          {auto(0, 1420, t("#C8553D"), -1)}{auto(900, 1420, t("#3E7CB1"), 1)}
        </g>,
      };
    }
    case "azotea": {
      const ropa = (x: number, y: number, c: string, i: number, forma: "camisa" | "toalla" | "calcetin") => {
        const g = Math.sin(f / 14 + i) * 6;
        return <g key={i} transform={`translate(${x} ${y}) rotate(${g})`}>
          {forma === "camisa" ? <path d="M -40 0 L 40 0 L 60 30 L 40 40 L 36 110 L -36 110 L -40 40 L -60 30 Z" fill={c} stroke={TINTA} strokeWidth={4} strokeLinejoin="round" />
            : forma === "toalla" ? <rect x={-36} y={0} width={72} height={130} fill={c} stroke={TINTA} strokeWidth={4} />
              : <path d="M -14 0 L 14 0 L 14 60 L 34 70 L 30 86 L -14 80 Z" fill={c} stroke={TINTA} strokeWidth={4} />}
          <rect x={-6} y={-8} width={12} height={14} fill="#D9D2C5" stroke={TINTA} strokeWidth={2} />
        </g>;
      };
      return {
        fondo: <g>
          {/* tinaco */}
          <g transform="translate(940 1120)"><rect x={-80} y={-40} width={10} height={60} fill="#555" /><rect x={70} y={-40} width={10} height={60} fill="#555" /><rect x={-90} y={-50} width={180} height={14} fill="#666" stroke={TINTA} strokeWidth={3} /><path d="M -80 -50 L -80 -230 Q 0 -260 80 -230 L 80 -50 Z" fill={t("#2B2B33")} stroke={TINTA} strokeWidth={5} /><path d="M -80 -170 Q 0 -190 80 -170" stroke="#444" strokeWidth={4} fill="none" /></g>
          {/* tendedero */}
          <rect x={455} y={880} width={10} height={300} fill="#666" /><rect x={775} y={880} width={10} height={300} fill="#666" />
          <path d="M 460 890 Q 620 930 780 890" stroke="#DDD" strokeWidth={3} fill="none" />
          {ropa(520, 905, t("#E26D5C"), 0, "camisa")}{ropa(620, 918, t("#7FB7BE"), 1, "toalla")}{ropa(712, 906, t("#F2C14E"), 2, "calcetin")}
          {/* antena y sillas */}
          <g transform="translate(80 1120)"><rect x={-4} y={-260} width={8} height={260} fill="#555" />{[0, 1, 2].map((i) => <rect key={i} x={-50 + i * 8} y={-240 + i * 50} width={100 - i * 16} height={6} fill="#555" />)}<circle cx={0} cy={-264} r={6} fill="#FF4B4B" opacity={Math.floor(f / 20) % 2 ? 1 : 0.2} /></g>
          {[[640, 1330], [760, 1350]].map(([x, y], i) => <g key={i} transform={`translate(${x} ${y})`}><rect x={-40} y={-120} width={80} height={60} rx={10} fill={t("#ECECEC")} stroke={TINTA} strokeWidth={4} /><rect x={-44} y={-64} width={88} height={16} rx={6} fill={t("#ECECEC")} stroke={TINTA} strokeWidth={4} /><path d="M -36 -48 L -44 0 M 36 -48 L 44 0" stroke={t("#CFCFCF")} strokeWidth={8} /></g>)}
          <g transform="translate(380 1250)"><path d="M -40 -70 L 40 -70 L 30 0 L -30 0 Z" fill={t("#C0643C")} stroke={TINTA} strokeWidth={4} /><path d="M 0 -70 q -50 -40 -60 -90 M 0 -70 q 0 -60 -10 -110 M 0 -70 q 50 -40 70 -80" stroke={t("#3F9A45")} strokeWidth={14} fill="none" strokeLinecap="round" /></g>
        </g>,
      };
    }
    case "fiesta": {
      const ACC: Accion[] = ["celebrar", "saludar", "quieto", "celebrar", "hablar", "saludar", "celebrar"];
      const VES: Vestuario[] = ["urbano", "chica", "casual", "chamarra", "vestido", "urbano", "chica"];
      const parlante = (x: number) => { const k = 1 + Math.abs(Math.sin(f / 4)) * 0.06; return <g transform={`translate(${x} 1250)`}><rect x={-70} y={-300} width={140} height={300} rx={12} fill="#1B1B22" stroke={TINTA} strokeWidth={5} /><circle cx={0} cy={-90} r={46 * k} fill="#333" stroke="#555" strokeWidth={6} /><circle cx={0} cy={-90} r={16} fill="#222" /><circle cx={0} cy={-220} r={26} fill="#333" stroke="#555" strokeWidth={5} /></g>; };
      return {
        fondo: <g>
          {parlante(70)}{parlante(1010)}
          {/* cabina del DJ */}
          <g transform="translate(540 1250)"><rect x={-150} y={-130} width={300} height={130} rx={10} fill="#22113A" stroke={TINTA} strokeWidth={5} /><rect x={-150} y={-130} width={300} height={10} fill="#FF3FA4" opacity={0.8} /><circle cx={-70} cy={-150} r={34} fill="#111" stroke="#444" strokeWidth={4} /><circle cx={70} cy={-150} r={34} fill="#111" stroke="#444" strokeWidth={4} /></g>
          {/* gente bailando */}
          {penumbra(<>{ACC.map((a, i) => { const x = 160 + i * 128 + (random(`gx${i}`) - 0.5) * 40; const dy = Math.abs(Math.sin(f / 7 + i)) * -10; return <g key={i} transform={`translate(0 ${dy})`}>{extra(VES[i], a, f, x, 1215, 0.42, i % 2 ? "izq" : "der", i * 11)}</g>; })}</>, 0.26)}
          {/* globos */}
          {[[60, 760, "#FF3FA4"], [120, 700, "#FFB45C"], [1000, 740, "#FF3FA4"], [950, 680, "#8A5CF6"]].map(([x, y, c], i) => <g key={i} transform={`translate(${x} ${Number(y) + Math.sin(f / 20 + i) * 10})`}><path d={`M 0 50 q 10 80 -6 200`} stroke="#ddd" strokeWidth={2} fill="none" /><ellipse cx={0} cy={0} rx={40} ry={50} fill={String(c)} stroke={TINTA} strokeWidth={4} opacity={0.9} /></g>)}
          {/* mesa con vasos */}
          <g transform="translate(860 1400)"><rect x={-110} y={-120} width={220} height={18} rx={6} fill="#3A1F5C" stroke={TINTA} strokeWidth={4} /><rect x={-100} y={-102} width={14} height={102} fill="#2A1745" /><rect x={86} y={-102} width={14} height={102} fill="#2A1745" />{[-70, -30, 10, 50].map((x, i) => <path key={i} d={`M ${x} -120 L ${x + 30} -120 L ${x + 26} -170 L ${x + 4} -170 Z`} fill="#E5243B" stroke={TINTA} strokeWidth={3} />)}</g>
        </g>,
        frente: <g>{Array.from({ length: 14 }, (_, i) => { const y = ((random(`cf${i}`) * 1920 + f * (3 + i % 3)) % 1920), x = random(`cx${i}`) * W; return <rect key={i} x={x} y={y} width={12} height={20} fill={["#FF3FA4", "#FFB45C", "#8A5CF6", "#3BCEAC"][i % 4]} transform={`rotate(${f * 6 + i * 40} ${x} ${y})`} opacity={0.8} />; })}</g>,
      };
    }
    case "bosque": case "campo": case "montana": case "playa": {
      if (noche) return { frente: <g>{Array.from({ length: 16 }, (_, i) => { const x = random(`lu${i}`) * W + Math.sin(f / 30 + i) * 40, y = 900 + random(`lv${i}`) * 700 + Math.cos(f / 25 + i) * 30; return <circle key={i} cx={x} cy={y} r={6} fill="#F7FF9C" opacity={0.3 + 0.7 * Math.abs(Math.sin(f / 10 + i))} style={{ filter: "drop-shadow(0 0 6px #F7FF9C)" }} />; })}</g> };
      return { fondo: <g>{[0, 1, 2].map((i) => { const x = ((f * (3 + i) + i * 400) % (W + 300)) - 150, y = 420 + i * 70 + Math.sin(f / 10 + i) * 10, a = Math.sin(f / 4 + i) * 12; return <path key={i} d={`M ${x - 26} ${y - a} Q ${x - 12} ${y - 10} ${x} ${y} Q ${x + 12} ${y - 10} ${x + 26} ${y - a}`} stroke="#333" strokeWidth={4} fill="none" />; })}</g> };
    }
    default:
      return {};
  }
}
export const SUELO_AMBIENTE = SUELO;
