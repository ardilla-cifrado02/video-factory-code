// Hilos conductores: objetos que se conservan entre escenas y cambian de estado para contar la historia.
// Cada uno tiene estados con valores continuos; un paso { en, estado } mezcla hacia el nuevo estado (se ve la transformacion).
import { interpolateColors } from "remotion";
import { TINTA, T } from "./comun";
import { RosaViva, VALORES_ROSA, type ValoresRosa } from "./rosa";

export type Valores = Record<string, number>;
type Ctx = { f: number; acento: string; noche: boolean; texto?: string; variante?: string };
type Def = { inicial: string; estados: Record<string, Valores>; dibujar: (v: Valores, c: Ctx) => React.ReactNode; sobreMesa?: boolean };

export const mezclarValores = (a: Valores, b: Valores, s: number): Valores => {
  const r = { ...a };
  for (const k of Object.keys(b)) r[k] = (a[k] ?? b[k]) + (b[k] - (a[k] ?? b[k])) * s;
  return r;
};
export const minutosDe = (t?: string) => { const m = String(t ?? "").match(/(\d{1,2}):(\d{2})/); return m ? Number(m[1]) * 60 + Number(m[2]) : 180; };
const clamp = (v: number) => Math.max(0, Math.min(1, v));

// --- reloj: el tiempo avanza (texto "3:00" -> paso { texto: "3:47" }) ---
const Reloj = (v: Valores, c: Ctx) => {
  const min = v.min ?? 180;
  if (c.variante === "digital") {
    const h = Math.floor(min / 60) % 24, m = Math.floor(min % 60);
    return <g>
      <rect x={-95} y={-110} width={190} height={110} rx={22} fill="#1B1B22" stroke={TINTA} strokeWidth={T} />
      <rect x={-78} y={-94} width={156} height={70} rx={10} fill="#0B0B10" />
      <text x={0} y={-42} textAnchor="middle" fontFamily="Montserrat, Arial" fontWeight={800} fontSize={52} fill="#FF3B3B" style={{ filter: "drop-shadow(0 0 8px #FF3B3B)" }}>
        {h}{Math.floor(c.f / 15) % 2 ? ":" : " "}{String(m).padStart(2, "0")}
      </text>
      {c.noche && <ellipse cx={0} cy={-60} rx={180} ry={110} fill="#FF3B3B" opacity={0.08} />}
    </g>;
  }
  const am = ((min % 60) / 60) * 360, ah = (((min / 60) % 12) / 12) * 360, as = Math.floor(c.f / 30) * 6;
  const brazo = (a: number, l: number, w: number, col = TINTA) => <path d={`M 0 0 L ${Math.sin((a * Math.PI) / 180) * l} ${-Math.cos((a * Math.PI) / 180) * l}`} stroke={col} strokeWidth={w} strokeLinecap="round" />;
  return <g transform="translate(0 -95)">
    <circle r={88} fill="#F7F3EA" stroke={TINTA} strokeWidth={T + 2} />
    {Array.from({ length: 12 }, (_, i) => { const a = (i / 12) * Math.PI * 2; return <path key={i} d={`M ${Math.sin(a) * 70} ${-Math.cos(a) * 70} L ${Math.sin(a) * (i % 3 ? 78 : 62)} ${-Math.cos(a) * (i % 3 ? 78 : 62)}`} stroke={TINTA} strokeWidth={i % 3 ? 3 : 6} />; })}
    {brazo(ah, 42, 9)}{brazo(am, 62, 6)}{brazo(as, 66, 2.5, c.acento)}
    <circle r={7} fill={TINTA} />
  </g>;
};

// --- vela: se consume y se apaga ---
const Vela = (v: Valores, c: Ctx) => {
  const h = 170 * (v.h ?? 1), l = clamp(v.l ?? 1), fl = 1 + Math.sin(c.f * 0.9) * 0.08 + Math.sin(c.f * 0.37) * 0.06;
  const humo = l < 0.95 ? (1 - l) * clamp(l * 6 + 0.4) : 0;
  return <g>
    {c.noche && l > 0.05 && <circle cx={0} cy={-h - 40} r={300} fill="url(#luz-ambar)" opacity={l} />}
    <ellipse cx={0} cy={-4} rx={70} ry={16} fill="#B9A27C" stroke={TINTA} strokeWidth={5} />
    <rect x={-26} y={-h} width={52} height={h - 4} rx={8} fill="#FFF4DC" stroke={TINTA} strokeWidth={5} />
    <path d={`M -26 ${-h + 18} q 8 22 14 0 q 6 34 14 6 q 8 18 24 -4`} fill="#FFF4DC" stroke={TINTA} strokeWidth={3} />
    <path d={`M 0 ${-h} L 0 ${-h - 14}`} stroke={TINTA} strokeWidth={4} />
    {l > 0.02 && <g transform={`translate(0 ${-h - 14}) scale(${l * fl})`}><path d="M 0 -56 C 22 -24 18 0 0 2 C -18 0 -22 -24 0 -56 Z" fill="#FFB22E" /><path d="M 0 -32 C 10 -16 8 0 0 0 C -8 0 -10 -16 0 -32 Z" fill="#FFF2A8" /></g>}
    {humo > 0.02 && [0, 1, 2].map((i) => { const y = ((c.f * 2 + i * 40) % 120); return <path key={i} d={`M 0 ${-h - 14 - y} q 14 -20 0 -40 q -14 -20 0 -40`} stroke="#C9CCD6" strokeWidth={5} fill="none" opacity={humo * (1 - y / 120)} />; })}
  </g>;
};

// --- foto: juntos -> rota -> sola -> boca abajo ---
const Foto = (v: Valores, c: Ctx) => {
  const boca = clamp(v.boca ?? 0), roto = clamp(v.roto ?? 0), sola = clamp(v.sola ?? 0);
  const sy = Math.cos(boca * Math.PI / 2 * 1.0) || 0.001;
  const frente = boca < 0.5;
  return <g transform={`scale(1 ${frente ? Math.max(0.08, Math.abs(sy)) : 0.3})`}>
    {frente ? <g>
      <rect x={-82} y={-210} width={164} height={210} rx={8} fill="#6B4A35" stroke={TINTA} strokeWidth={T} />
      <rect x={-64} y={-192} width={128} height={174} fill={interpolateColors(0.5, [0, 1], [c.acento, "#FFE7D6"])} />
      <g><circle cx={-26} cy={-120} r={22} fill="#F2C79B" stroke={TINTA} strokeWidth={4} /><path d="M -46 -24 Q -26 -90 -6 -24 Z" fill="#2B2B2E" /></g>
      <g opacity={1 - sola}><circle cx={26} cy={-120} r={22} fill="#F2C79B" stroke={TINTA} strokeWidth={4} /><path d="M 4 -142 q 22 -16 44 0 l 0 30 l -6 0 z" fill="#5A2E1E" /><path d="M 6 -24 Q 26 -90 46 -24 Z" fill={c.acento} /></g>
      <path d="M 0 -170 C -16 -184 -26 -168 0 -152 C 26 -168 16 -184 0 -170 Z" fill={c.acento} opacity={1 - sola} />
      {roto > 0.02 && <g stroke="#FFFFFF" strokeWidth={3} fill="none" opacity={roto}><path d="M -10 -192 L 6 -140 L -14 -104 L 10 -60 L -4 -18" /><path d="M 6 -140 L 50 -150 M -14 -104 L -60 -96 M 10 -60 L 60 -40" /></g>}
    </g> : <g><rect x={-82} y={-210} width={164} height={210} rx={8} fill="#5E3E24" stroke={TINTA} strokeWidth={T} /><path d="M 0 -160 L 40 0" stroke="#3B2A20" strokeWidth={10} /></g>}
  </g>;
};

// --- taza: caliente -> fria -> vacia ---
const Taza = (v: Valores, c: Ctx) => {
  const lleno = clamp(v.lleno ?? 1), humo = clamp(v.humo ?? 1);
  return <g>
    <path d="M 60 -100 q 52 6 40 46 q -10 30 -48 22" fill="none" stroke={TINTA} strokeWidth={18} />
    <path d="M 60 -100 q 52 6 40 46 q -10 30 -48 22" fill="none" stroke="#F4EFE6" strokeWidth={9} />
    <path d="M -70 -130 L 70 -130 L 60 -8 Q 0 8 -60 -8 Z" fill="#F4EFE6" stroke={TINTA} strokeWidth={T} strokeLinejoin="round" />
    <ellipse cx={0} cy={-130} rx={70} ry={16} fill="#E2DACB" stroke={TINTA} strokeWidth={5} />
    {lleno > 0.05 && <ellipse cx={0} cy={-130 + (1 - lleno) * 10} rx={60 * (0.7 + 0.3 * lleno)} ry={11} fill="#5A3A22" />}
    <path d="M -40 -70 C -40 -86 -22 -86 -20 -72 C -18 -86 0 -86 0 -70 C 0 -56 -20 -48 -20 -48 C -20 -48 -40 -56 -40 -70 Z" transform="translate(10 0)" fill={c.acento} />
    {humo > 0.02 && [-24, 6, 34].map((x, i) => { const k = ((c.f + i * 22) % 66) / 66; return <path key={i} d={`M ${x} ${-150 - k * 90} q 16 -24 0 -48 q -16 -24 0 -48`} stroke="#FFFFFF" strokeWidth={7} fill="none" strokeLinecap="round" opacity={humo * Math.sin(k * Math.PI) * 0.8} />; })}
  </g>;
};

// --- planta: brote -> viva -> florecida / mustia -> seca -> renace ---
const Planta = (v: Valores, c: Ctx) => {
  const vida = clamp(v.vida ?? 1), alt = v.alt ?? 1, hojas = clamp(v.hojas ?? 1), flor = clamp(v.flor ?? 0);
  const verde = interpolateColors(vida, [0, 0.5, 1], ["#8A6A3C", "#9AA04A", "#3F9A45"]);
  const caida = (1 - vida) * 50;
  const tallos = [-0.9, -0.45, 0, 0.45, 0.9];
  return <g>
    <path d="M -70 -120 L 70 -120 L 54 0 L -54 0 Z" fill="#C0643C" stroke={TINTA} strokeWidth={T} strokeLinejoin="round" />
    <rect x={-78} y={-136} width={156} height={24} rx={6} fill="#A9532F" stroke={TINTA} strokeWidth={5} />
    {tallos.map((d, i) => {
      if (i / tallos.length >= hojas + 0.01 && i !== 2) return null;
      const largo = (130 + (i === 2 ? 90 : 40)) * alt, tx = d * 80 + Math.sign(d) * caida, ty = -136 - largo + caida * Math.abs(d) * 1.6 + caida * 0.6;
      return <g key={i}>
        <path d={`M 0 -136 Q ${d * 30} ${-136 - largo * 0.6} ${tx} ${ty}`} stroke={verde} strokeWidth={8} fill="none" strokeLinecap="round" />
        <ellipse cx={tx} cy={ty} rx={30} ry={14} fill={verde} stroke={TINTA} strokeWidth={3} transform={`rotate(${d * 40 + (1 - vida) * 50 * Math.sign(d || 1)} ${tx} ${ty})`} />
        {i === 2 && flor > 0.05 && <g transform={`translate(${tx} ${ty - 12}) scale(${flor})`}>{[0, 1, 2, 3, 4].map((p) => <ellipse key={p} cx={0} cy={-18} rx={12} ry={20} fill={c.acento} stroke={TINTA} strokeWidth={3} transform={`rotate(${p * 72})`} />)}<circle r={10} fill="#FFD23F" stroke={TINTA} strokeWidth={3} /></g>}
      </g>;
    })}
  </g>;
};

// --- globo: inflado -> desinflado / suelto (se va volando) ---
const Globo = (v: Valores, c: Ctx) => {
  const inf = clamp(v.inflado ?? 1), suelto = clamp(v.suelto ?? 0);
  const alto = 260 + 160 * inf, sube = suelto * suelto * 1900, vaiven = Math.sin(c.f / 18) * 14 * (0.4 + inf);
  const by = -alto - sube, bx = vaiven + suelto * 120;
  return <g>
    <rect x={-22} y={-30} width={44} height={30} rx={6} fill="#7D8597" stroke={TINTA} strokeWidth={4} />
    <path d={suelto < 0.05 ? `M 0 -30 Q ${vaiven * 2} ${-alto / 2} ${bx} ${by + 10}` : `M ${bx} ${by + 10} q 20 60 -10 ${120 + 60 * (1 - suelto)}`} stroke="#EDE6D6" strokeWidth={3} fill="none" />
    <g transform={`translate(${bx} ${by}) scale(${0.45 + 0.55 * inf} ${0.3 + 0.7 * inf}) rotate(${(1 - inf) * 25})`}>
      <path d="M 0 30 C -150 -60 -100 -200 0 -120 C 100 -200 150 -60 0 30 Z" fill={c.acento} stroke={TINTA} strokeWidth={T} strokeLinejoin="round" />
      <ellipse cx={-50} cy={-110} rx={16} ry={26} fill="#fff" opacity={0.45 * inf} transform="rotate(-25 -50 -110)" />
      <path d="M -8 30 L 0 44 L 8 30 Z" fill={c.acento} stroke={TINTA} strokeWidth={3} />
    </g>
  </g>;
};

export const HILOS: Record<string, Def> = {
  rosa: { inicial: "florecida", estados: VALORES_ROSA as unknown as Record<string, Valores>, dibujar: (v, c) => <RosaViva v={v as unknown as ValoresRosa} f={c.f} acento={c.acento} /> },
  reloj: { inicial: "normal", estados: { normal: {} }, dibujar: Reloj },
  vela: { inicial: "nueva", estados: { nueva: { h: 1, l: 1 }, mitad: { h: 0.55 }, consumida: { h: 0.18 }, apagada: { l: 0 }, encendida: { l: 1 } }, dibujar: Vela },
  foto: { inicial: "juntos", estados: { juntos: { roto: 0, sola: 0, boca: 0 }, rota: { roto: 1 }, sola: { sola: 1 }, boca_abajo: { boca: 1 }, de_pie: { boca: 0 } }, dibujar: Foto },
  taza: { inicial: "caliente", estados: { caliente: { lleno: 1, humo: 1 }, fria: { humo: 0 }, vacia: { lleno: 0, humo: 0 } }, dibujar: Taza },
  planta: { inicial: "viva", estados: { brote: { alt: 0.35, vida: 1, hojas: 0.4, flor: 0 }, viva: { alt: 1, vida: 1, hojas: 1, flor: 0 }, florecida: { alt: 1, vida: 1, hojas: 1, flor: 1 }, mustia: { vida: 0.45, flor: 0 }, seca: { vida: 0, hojas: 0.3, flor: 0 }, renace: { alt: 1, vida: 1, hojas: 1, flor: 1 } }, dibujar: Planta },
  globo: { inicial: "inflado", estados: { inflado: { inflado: 1, suelto: 0 }, desinflado: { inflado: 0.3 }, suelto: { suelto: 1 } }, dibujar: Globo },
};

// Mesita para poner el objeto a la altura de la vista (variante "mesa")
export const Mesita: React.FC = () => <g><rect x={-120} y={-210} width={240} height={26} rx={8} fill="#7A5230" stroke={TINTA} strokeWidth={T} /><rect x={-95} y={-184} width={18} height={184} fill="#5E3E24" stroke={TINTA} strokeWidth={4} /><rect x={77} y={-184} width={18} height={184} fill="#5E3E24" stroke={TINTA} strokeWidth={4} /></g>;
