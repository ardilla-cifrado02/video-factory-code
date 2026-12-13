// 8 escenarios en capas (cielo / lejos / medio / suelo) x 3 horas (dia / atardecer / noche).
import { interpolateColors, random } from "remotion";
import type { EscenarioTipo, Hora } from "./tipos";
import { H, SUELO, TINTA, W } from "./comun";

// Colores segun la hora: de noche todo se enfria y oscurece, al atardecer se calienta
export const tono = (c: string, hora: Hora) =>
  hora === "noche" ? interpolateColors(0.6, [0, 1], [c, "#0B1433"]) : hora === "atardecer" ? interpolateColors(0.22, [0, 1], [c, "#F08A3C"]) : c;

const CIELO: Record<Hora, [string, string]> = { dia: ["#5DB7EC", "#CFEFFF"], atardecer: ["#E58E3E", "#FCE3A0"], noche: ["#0A1230", "#22315F"] };

const Pino: React.FC<{ x: number; base: number; alto: number; color: string }> = ({ x, base, alto, color }) => {
  const a = alto * 0.42, n = (y: number, w: number) => `M ${x - w} ${y} L ${x} ${y - alto * 0.42} L ${x + w} ${y} Z`;
  return <g fill={color}><path d={n(base, a)} /><path d={n(base - alto * 0.28, a * 0.8)} /><path d={n(base - alto * 0.55, a * 0.58)} /><rect x={x - 8} y={base - 4} width={16} height={30} /></g>;
};
const Arbolito: React.FC<{ x: number; base: number; r: number; color: string; tronco: string }> = ({ x, base, r, color, tronco }) => (
  <g><rect x={x - r * 0.12} y={base - r * 0.9} width={r * 0.24} height={r * 0.9} fill={tronco} /><circle cx={x} cy={base - r * 1.3} r={r} fill={color} /><circle cx={x - r * 0.6} cy={base - r} r={r * 0.65} fill={color} /><circle cx={x + r * 0.6} cy={base - r} r={r * 0.65} fill={color} /></g>
);
const Cipres: React.FC<{ x: number; base: number; alto: number; color: string }> = ({ x, base, alto, color }) => (
  <path d={`M ${x} ${base - alto} Q ${x + alto * 0.14} ${base - alto * 0.5} ${x + alto * 0.08} ${base} L ${x - alto * 0.08} ${base} Q ${x - alto * 0.14} ${base - alto * 0.5} ${x} ${base - alto} Z`} fill={color} />
);
const fila = (n: number, semilla: string, f: (x: number, k: number, i: number) => React.ReactNode) =>
  Array.from({ length: n }, (_, i) => f((i / Math.max(1, n - 1)) * (W + 300) - 150 + (random(`${semilla}${i}`) - 0.5) * 80, random(`${semilla}k${i}`), i));
const colinas = (y: number, amp: number, fase: number, color: string) => {
  let d = `M -300 ${H} L -300 ${y}`;
  for (let x = -300; x <= W + 300; x += 60) d += ` L ${x} ${y - Math.sin(x / 260 + fase) * amp - Math.sin(x / 110 + fase * 2) * amp * 0.25}`;
  return <path d={`${d} L ${W + 300} ${H} Z`} fill={color} />;
};

export type Capas = { cielo: React.ReactNode; lejos: React.ReactNode; medio: React.ReactNode; suelo: React.ReactNode };

export function escenario(tipo: EscenarioTipo, hora: Hora, f: number): Capas {
  const t = (c: string) => tono(c, hora);
  const [c1, c2] = CIELO[hora];
  const astros = hora === "noche"
    ? <>{Array.from({ length: 50 }, (_, i) => <circle key={i} cx={random(`e${i}`) * W} cy={random(`ey${i}`) * 900} r={1.5 + random(`er${i}`) * 2.5} fill="#fff" opacity={0.35 + 0.5 * Math.abs(Math.sin(f / 12 + i))} />)}
        <circle cx={820} cy={330} r={62} fill="#F4F1DE" /><circle cx={845} cy={318} r={56} fill={c1} opacity={0.0} /></>
    : hora === "atardecer"
      ? <><circle cx={300} cy={980} r={260} fill="#FFE7A3" opacity={0.35} /><circle cx={300} cy={980} r={130} fill="#FFF3C4" /></>
      : <><circle cx={830} cy={300} r={140} fill="#FFF6C9" opacity={0.35} /><circle cx={830} cy={300} r={78} fill="#FFE45C" /></>;
  const nubes = hora === "noche" ? null : <>{[[200, 420, 1], [700, 560, 0.8], [980, 380, 1.1]].map(([x, y, s], i) => {
    const xx = ((x + f * (0.4 + i * 0.15)) % (W + 400)) - 200;
    return <g key={i} transform={`translate(${xx} ${y}) scale(${s})`} fill="#fff" opacity={hora === "atardecer" ? 0.55 : 0.85}><ellipse cx={0} cy={0} rx={110} ry={34} /><circle cx={-40} cy={-20} r={42} /><circle cx={30} cy={-30} r={52} /></g>;
  })}</>;
  const cielo = <><defs><linearGradient id={`cielo-${hora}`} x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor={c1} /><stop offset="1" stopColor={c2} /></linearGradient></defs>
    <rect x={-300} y={-300} width={W + 600} height={H + 600} fill={`url(#cielo-${hora})`} />{astros}{nubes}</>;
  const pasto = (a: string, b: string) => <><defs><linearGradient id={`suelo-${tipo}-${hora}`} x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor={t(a)} /><stop offset="1" stopColor={t(b)} /></linearGradient></defs>
    <rect x={-300} y={SUELO} width={W + 600} height={H} fill={`url(#suelo-${tipo}-${hora})`} /></>;

  switch (tipo) {
    case "bosque": return {
      cielo,
      lejos: <>{fila(13, "bl", (x, k) => <Pino key={x} x={x} base={1080 + k * 30} alto={300 + k * 120} color={t("#3B6E47")} />)}</>,
      medio: <>{fila(9, "bm", (x, k) => <Pino key={x} x={x} base={1160 + k * 30} alto={420 + k * 140} color={t("#2C5637")} />)}</>,
      suelo: <>{pasto("#4F7A3C", "#33522A")}{fila(5, "bc", (x, k) => <Pino key={x} x={x < W / 2 ? x - 120 : x + 120} base={1230 + k * 20} alto={640 + k * 80} color={t("#1F3F28")} />)}</>,
    };
    case "campo": return {
      cielo,
      lejos: <>{colinas(1080, 40, 0.5, t("#A5C46A"))}{fila(6, "cc", (x, k) => <Cipres key={x} x={x} base={1080 + k * 20} alto={150 + k * 90} color={t("#3E5E2E")} />)}</>,
      medio: <>{colinas(1160, 50, 2, t("#86AE52"))}{fila(4, "ca", (x, k) => <Arbolito key={x} x={x} base={1150 + k * 20} r={60 + k * 30} color={t("#4E7A35")} tronco={t("#6B4A2E")} />)}</>,
      suelo: <>{pasto("#7FAE4E", "#5E8A38")}<path d="M 380 1920 C 420 1600 700 1450 600 1300 C 540 1230 640 1200 700 1180 L 760 1180 C 700 1210 620 1240 680 1300 C 800 1460 560 1620 720 1920 Z" fill={t("#D9C08F")} stroke={t("#B89F6E")} strokeWidth={4} /></>,
    };
    case "desierto": return {
      cielo,
      lejos: <>{colinas(1100, 30, 1, t("#E9BE7C"))}{[[260, 1110, 230], [520, 1120, 300], [760, 1110, 180]].map(([x, b, h]) => <g key={x}><path d={`M ${x - h} ${b} L ${x} ${b - h} L ${x + h} ${b} Z`} fill={t("#DDAA60")} /><path d={`M ${x} ${b - h} L ${x + h} ${b} L ${x + h * 0.3} ${b} Z`} fill={t("#B9874A")} /></g>)}</>,
      medio: <>{colinas(1170, 45, 3, t("#E2AE62"))}</>,
      suelo: <>{pasto("#EBC27E", "#D9A866")}<g transform="translate(120 1260)"><path d="M 0 0 Q 20 -200 60 -330" stroke={t("#7A5230")} strokeWidth={26} fill="none" strokeLinecap="round" />{[-40, 10, 60, 110, 160].map((a) => <path key={a} d={`M 60 -330 q ${Math.cos((a * Math.PI) / 180) * 80} ${-40 + Math.sin(f / 20 + a) * 6} ${Math.cos((a * Math.PI) / 180) * 160} 40`} stroke={t("#3F8F3A")} strokeWidth={30} fill="none" strokeLinecap="round" />)}</g></>,
    };
    case "ciudad": {
      const ventana = hora === "noche" ? "#FFD86B" : t("#CFE3F5");
      const edificios = (semilla: string, n: number, base: number, alto: [number, number], color: string) => fila(n, semilla, (x, k, i) => {
        const h = alto[0] + k * (alto[1] - alto[0]), w = 150 + random(`${semilla}w${i}`) * 80;
        return <g key={i}><rect x={x - w / 2} y={base - h} width={w} height={h + 40} fill={color} stroke={t("#2C3440")} strokeWidth={4} />
          {Array.from({ length: Math.floor(h / 70) }, (_, r) => [0, 1, 2].map((c) => <rect key={`${r}${c}`} x={x - w / 2 + 18 + c * (w - 36) / 3} y={base - h + 24 + r * 70} width={(w - 36) / 3 - 14} height={36} fill={random(`${semilla}${i}${r}${c}`) > 0.35 ? ventana : t("#5C6B7A")} />))}</g>;
      });
      return { cielo, lejos: <>{edificios("cl", 8, 1110, [300, 620], t("#8FA3B8"))}</>, medio: <>{edificios("cm", 6, 1190, [380, 700], t("#6D7F94"))}</>,
        suelo: <><rect x={-300} y={SUELO} width={W + 600} height={110} fill={t("#B9B9B9")} /><rect x={-300} y={SUELO + 110} width={W + 600} height={H} fill={t("#4F545B")} />{Array.from({ length: 8 }, (_, i) => <rect key={i} x={i * 180 - 60} y={1600} width={100} height={16} fill={t("#F4F4F4")} />)}</> };
    }
    case "castillo": return {
      cielo,
      lejos: <>{colinas(1060, 70, 0.2, t("#8FB35A"))}<g transform="translate(560 1010)" fill={t("#A9AEB5")} stroke={t("#5E646C")} strokeWidth={5}>
        <rect x={-160} y={-170} width={320} height={190} />{[-160, -100, -40, 20, 80, 140].map((x) => <rect key={x} x={x} y={-200} width={30} height={34} />)}
        {[-200, 160].map((x) => <g key={x}><rect x={x} y={-300} width={70} height={320} /><path d={`M ${x - 12} -300 L ${x + 35} -390 L ${x + 82} -300 Z`} fill={t("#B5403A")} /><path d={`M ${x + 35} -390 L ${x + 35} -440 L ${x + 75} ${-428 + Math.sin(f / 6) * 5} L ${x + 35} -416`} fill={t("#F2C230")} /></g>)}
        <path d="M -40 20 L -40 -60 Q 0 -100 40 -60 L 40 20 Z" fill={t("#4A3426")} /></g></>,
      medio: <>{colinas(1160, 40, 2.4, t("#78A04A"))}{fila(3, "ka", (x, k) => <Arbolito key={x} x={x < W / 2 ? x - 100 : x + 100} base={1160} r={70 + k * 30} color={t("#4E7A35")} tronco={t("#6B4A2E")} />)}</>,
      suelo: pasto("#79A84B", "#5A8237"),
    };
    case "playa": return {
      cielo,
      lejos: <><rect x={-300} y={1000} width={W + 600} height={260} fill={t("#2E9BD6")} />{Array.from({ length: 6 }, (_, i) => <path key={i} d={`M ${-100 + ((i * 220 + f * 2) % (W + 200))} ${1040 + i * 32} q 30 -10 60 0`} stroke={t("#A8DDF7")} strokeWidth={6} fill="none" strokeLinecap="round" />)}</>,
      medio: <g transform="translate(140 1300)"><path d="M 0 0 Q -10 -260 60 -480" stroke={t("#8A6038")} strokeWidth={30} fill="none" strokeLinecap="round" />{[-60, -10, 40, 100, 150, 200].map((a) => <path key={a} d={`M 60 -480 q ${Math.cos((a * Math.PI) / 180) * 110} ${-50 + Math.sin(f / 18 + a) * 8} ${Math.cos((a * Math.PI) / 180) * 220} 60`} stroke={t("#3F9A45")} strokeWidth={34} fill="none" strokeLinecap="round" />)}</g>,
      suelo: <><rect x={-300} y={1220} width={W + 600} height={H} fill={t("#F0D9A0")} /><path d={`M -300 1225 ${Array.from({ length: 30 }, (_, i) => `Q ${-300 + i * 60 + 30} ${1240 + Math.sin(f / 10 + i) * 8} ${-240 + i * 60} 1225`).join(" ")}`} stroke="#FFFFFF" strokeWidth={10} fill="none" opacity={0.85} /></>,
    };
    case "interior": return {
      cielo: <><rect x={-300} y={-300} width={W + 600} height={1600} fill={t("#E8D9B5")} />
        <g transform="translate(540 560)"><rect x={-210} y={-230} width={420} height={460} fill={`url(#cielo-${hora})`} stroke={TINTA} strokeWidth={10} /><defs><linearGradient id={`cielo-${hora}`} x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor={c1} /><stop offset="1" stopColor={c2} /></linearGradient></defs><path d="M 0 -230 L 0 230 M -210 0 L 210 0" stroke={t("#7A5230")} strokeWidth={14} /><rect x={-230} y={226} width={460} height={24} fill={t("#7A5230")} stroke={TINTA} strokeWidth={5} /></g>
        <rect x={-300} y={1050} width={W + 600} height={250} fill={t("#A0764B")} stroke={TINTA} strokeWidth={5} /></>,
      lejos: null, medio: null,
      suelo: <><rect x={-300} y={1300} width={W + 600} height={H} fill={t("#8A5A35")} />{Array.from({ length: 10 }, (_, i) => <path key={i} d={`M -300 ${1360 + i * 70} L ${W + 300} ${1360 + i * 70}`} stroke={t("#6E4527")} strokeWidth={5} />)}</>,
    };
case "azotea": {
      const luces = (y0: number, curva: number, fase: number) => Array.from({ length: 16 }, (_, i) => {
        const x = -40 + i * 75, y = y0 + Math.sin((i / 15) * Math.PI) * curva + Math.sin(f / 18 + i + fase) * 3;
        const col = i % 2 ? "#FFC46B" : "#FFDDA0";
        return <g key={i}><circle cx={x} cy={y + 14} r={22} fill={col} opacity={0.25 * (0.8 + 0.2 * Math.sin(f / 5 + i))} /><circle cx={x} cy={y + 14} r={9} fill={col} /></g>;
      });
      return {
        cielo,
        lejos: <>{fila(10, "az", (x, k, i) => { const h = 260 + k * 380, w = 120 + random(`azw${i}`) * 70; return <g key={i}><rect x={x - w / 2} y={1150 - h} width={w} height={h} fill={t("#3A3A66")} />{Array.from({ length: Math.floor(h / 60) }, (_, r) => [0, 1].map((c) => <rect key={`${r}${c}`} x={x - w / 2 + 16 + c * (w / 2)} y={1170 - h + r * 60} width={w / 2 - 30} height={26} fill={random(`az${i}${r}${c}`) > 0.45 ? (hora === "noche" ? "#FFD86B" : t("#CFE3F5")) : t("#2C2C50")} />))}</g>; })}</>,
        medio: <><path d="M -60 600 Q 540 760 1140 600" stroke="#222" strokeWidth={3} fill="none" />{luces(600, 140, 0)}</>,
        suelo: <><rect x={-300} y={SUELO} width={W + 600} height={H} fill={t("#4A4458")} /><rect x={-300} y={SUELO - 60} width={W + 600} height={70} fill={t("#6B6580")} stroke={TINTA} strokeWidth={5} />{Array.from({ length: 12 }, (_, i) => <rect key={i} x={i * 100 - 40} y={SUELO - 150} width={10} height={95} fill={t("#2B2838")} />)}<rect x={-300} y={SUELO - 158} width={W + 600} height={12} fill={t("#2B2838")} /></>,
      };
    }
    case "cuarto": return {
      cielo: <><rect x={-300} y={-300} width={W + 600} height={1600} fill={t("#5D6B99")} />
        <g transform="translate(300 700)"><defs><linearGradient id={`cielo-v-${hora}`} x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor={c1} /><stop offset="1" stopColor={c2} /></linearGradient></defs><rect x={-170} y={-210} width={340} height={400} fill={`url(#cielo-v-${hora})`} stroke={TINTA} strokeWidth={10} />{hora === "noche" && <circle cx={70} cy={-120} r={34} fill="#F4F1DE" />}<path d="M 0 -210 L 0 190 M -170 -10 L 170 -10" stroke={t("#3B3F5C")} strokeWidth={12} /></g>
        <g transform="translate(800 520)"><rect x={-110} y={-140} width={220} height={280} fill={t("#E9C46A")} stroke={TINTA} strokeWidth={8} /><circle cx={0} cy={-20} r={60} fill={t("#C8283C")} /><path d="M 0 40 L 0 110" stroke={t("#3F8F3A")} strokeWidth={10} /></g></>,
      lejos: null, medio: null,
      suelo: <><rect x={-300} y={1250} width={W + 600} height={H} fill={t("#6E4A35")} />{Array.from({ length: 10 }, (_, i) => <path key={i} d={`M -300 ${1310 + i * 70} L ${W + 300} ${1310 + i * 70}`} stroke={t("#57392A")} strokeWidth={5} />)}<rect x={-300} y={1230} width={W + 600} height={24} fill={t("#3B3F5C")} /></>,
    };
    case "fiesta": { // paleta: morado profundo + magenta neon + luces calidas desenfocadas
      const bokeh = Array.from({ length: 26 }, (_, i) => { const x = random(`bk${i}`) * W, y = 250 + random(`by${i}`) * 750, r = 30 + random(`br${i}`) * 70; const col = i % 3 ? "#FFB45C" : "#FF3FA4"; return <circle key={i} cx={x + Math.sin(f / 40 + i) * 10} cy={y} r={r} fill={col} opacity={0.1 + 0.08 * Math.sin(f / 18 + i)} />; });
      return {
        cielo: <><defs><linearGradient id="fiesta-fondo" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#12062B" /><stop offset="1" stopColor="#3A1060" /></linearGradient></defs><rect x={-300} y={-300} width={W + 600} height={1700} fill="url(#fiesta-fondo)" /></>,
        lejos: <>{bokeh}<path d="M 200 520 Q 540 440 880 520" stroke="#FF3FA4" strokeWidth={10} fill="none" opacity={0.9} style={{ filter: "drop-shadow(0 0 16px #FF3FA4)" }} /><path d="M 540 470 C 430 400 450 300 540 350 C 630 300 650 400 540 470 Z" fill="none" stroke="#FF3FA4" strokeWidth={8} opacity={0.75 + 0.25 * Math.sin(f / 6)} style={{ filter: "drop-shadow(0 0 14px #FF3FA4)" }} /></>,
        medio: <>{Array.from({ length: 15 }, (_, i) => { const x = -40 + i * 82, y = 640 + Math.sin((i / 14) * Math.PI) * 90; return <g key={i}><circle cx={x} cy={y} r={26} fill="#FFC46B" opacity={0.22} /><circle cx={x} cy={y} r={9} fill="#FFD48A" /></g>; })}<path d="M -60 640 Q 540 830 1140 640" stroke="#1A0B30" strokeWidth={3} fill="none" /></>,
        suelo: <><rect x={-300} y={SUELO} width={W + 600} height={H} fill="#2A0F45" /><ellipse cx={540} cy={SUELO + 260} rx={620} ry={120} fill="#FF3FA4" opacity={0.12} /></>,
      };
    }
    case "calle": return {
      cielo,
      lejos: <>{fila(8, "ca2", (x, k, i) => { const h = 380 + k * 420, w = 170; return <g key={i}><rect x={x - w / 2} y={1150 - h} width={w} height={h} fill={t("#4B4F63")} />{Array.from({ length: Math.floor(h / 80) }, (_, r) => <rect key={r} x={x - 50} y={1180 - h + r * 80} width={100} height={36} fill={random(`c2${i}${r}`) > 0.5 ? (hora === "noche" ? "#FFD86B" : t("#CFE3F5")) : t("#33364A")} />)}</g>; })}</>,
      medio: null,
      suelo: <><rect x={-300} y={SUELO} width={W + 600} height={90} fill={t("#8D8F98")} /><rect x={-300} y={SUELO + 90} width={W + 600} height={H} fill={t("#3C3F48")} />{Array.from({ length: 8 }, (_, i) => <rect key={i} x={i * 180 - 60} y={1560} width={100} height={14} fill={t("#E8E8E8")} />)}{[[260, 1700, 140], [780, 1480, 110]].map(([x, y, r], i) => <ellipse key={i} cx={x} cy={y} rx={r} ry={r * 0.18} fill={hora === "noche" ? "#FFD86B" : "#9FC6E8"} opacity={0.25} />)}</>,
    };
    case "montana": return {
      cielo,
      lejos: <>{[[200, 1100, 420], [620, 1110, 560], [980, 1100, 400]].map(([x, b, h]) => <g key={x}><path d={`M ${x - h} ${b} L ${x} ${b - h} L ${x + h} ${b} Z`} fill={t("#7D8FA6")} /><path d={`M ${x - h * 0.28} ${b - h * 0.72} L ${x} ${b - h} L ${x + h * 0.28} ${b - h * 0.72} L ${x + h * 0.1} ${b - h * 0.65} L ${x - h * 0.05} ${b - h * 0.74} Z`} fill="#F7FAFC" /></g>)}</>,
      medio: <>{colinas(1170, 60, 1.3, t("#5E7189"))}{fila(8, "mp", (x, k) => <Pino key={x} x={x} base={1190 + k * 20} alto={200 + k * 110} color={t("#2F4F3A")} />)}</>,
      suelo: pasto("#EEF3F8", "#C9D6E3"),
    };
  }
}
