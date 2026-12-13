// Biblioteca de metaforas visuales: dibujan literalmente las analogias del guion.
// Cada una empieza en "en" (palabra) y algunas cambian en "fin" (cortar, apartar, romper).
import { interpolate, random, spring } from "remotion";
import type { MetaforaSpec, PersonajeSpec } from "./tipos";
import type { Reloj } from "./momento";
import { estadoDe } from "./acciones";
import { dibujarMuneco } from "./Muneco";
import { H, TINTA, W } from "./comun";

export type PosPj = { x: number; pies: number; esc: number; cabeza: [number, number]; lado: 1 | -1; spec: PersonajeSpec };
type Ctx = { f: number; reloj: Reloj; pjs: PosPj[]; acento: string };

const resorte = (f: number, desde: number, damping = 12, stiffness = 140) => spring({ frame: f - desde, fps: 30, config: { damping, stiffness } });
const clamp = (v: number) => Math.max(0, Math.min(1, v));
const FUENTE = "Montserrat, Arial";

const Corazon: React.FC<{ color: string; r?: number }> = ({ color, r = 1 }) => (
  <path transform={`scale(${r})`} d="M 0 60 C -150 -30 -100 -170 0 -90 C 100 -170 150 -30 0 60 Z" fill={color} stroke={TINTA} strokeWidth={8 / r} strokeLinejoin="round" />
);
const Telefono: React.FC = () => (
  <g><rect x={-46} y={-84} width={92} height={168} rx={16} fill="#15151A" stroke={TINTA} strokeWidth={5} /><rect x={-38} y={-72} width={76} height={136} rx={8} fill="#3D8BFD" /><rect x={-26} y={-50} width={52} height={20} rx={10} fill="#fff" /><rect x={-26} y={-20} width={36} height={20} rx={10} fill="#E9E9EE" /></g>
);
const Mensaje: React.FC = () => (
  <g><rect x={-80} y={-50} width={160} height={90} rx={36} fill="#3D8BFD" stroke={TINTA} strokeWidth={5} /><path d="M 40 36 L 70 70 L 10 40 Z" fill="#3D8BFD" stroke={TINTA} strokeWidth={5} strokeLinejoin="round" /><text x={0} y={10} textAnchor="middle" fontFamily={FUENTE} fontWeight={900} fontSize={44} fill="#fff">…</text></g>
);
const Espina: React.FC<{ acento: string }> = ({ acento }) => (
  <g>
    <path d="M -40 380 Q -10 0 20 -300" stroke="#3F8F3A" strokeWidth={34} fill="none" strokeLinecap="round" />
    <path d="M -22 120 L -150 40 L -14 30 Z" fill="#3F8F3A" stroke={TINTA} strokeWidth={8} strokeLinejoin="round" />
    <path d="M 4 -120 L 110 -210 L 14 -200 Z" fill="#3F8F3A" stroke={TINTA} strokeWidth={8} strokeLinejoin="round" />
    <circle cx={22} cy={-330} r={70} fill={acento} stroke={TINTA} strokeWidth={8} />
    <path d="M -10 -340 Q 22 -380 54 -340 Q 30 -310 6 -330" stroke="#7E1020" strokeWidth={8} fill="none" />
  </g>
);
const Ella: React.FC<{ acento: string }> = ({ acento }) => (
  <g><path d="M -40 -150 Q -70 -90 -60 -40 L 60 -40 Q 70 -90 40 -150 Z" fill="#5A2E1E" /><circle cx={0} cy={-150} r={48} fill="#F2C79B" stroke={TINTA} strokeWidth={6} /><path d="M -30 -100 L 30 -100 L 70 90 L -70 90 Z" fill={acento} stroke={TINTA} strokeWidth={6} strokeLinejoin="round" /></g>
);
const Mini: React.FC = () => (
  <g stroke={TINTA} strokeWidth={6} strokeLinecap="round" fill="none"><circle cx={0} cy={-100} r={18} fill="#F2C79B" /><path d="M 0 -82 L 0 -30 M 0 -30 L -14 0 M 0 -30 L 14 0 M 0 -66 L -16 -44 M 0 -66 L 16 -44" /></g>
);
export const Icono: React.FC<{ tipo?: string; acento: string }> = ({ tipo, acento }) =>
  tipo === "telefono" ? <Telefono /> : tipo === "mensaje" ? <Mensaje /> : tipo === "rosa" ? <g transform="scale(0.35)"><Espina acento={acento} /></g> : tipo === "ella" ? <Ella acento={acento} /> : <Corazon color={acento} r={0.6} />;

const Bandera: React.FC<{ f: number; alto?: number }> = ({ f, alto = 260 }) => {
  const o = Math.sin(f / 4) * 14;
  return <g><rect x={-6} y={-alto} width={12} height={alto} fill="#5B4636" stroke={TINTA} strokeWidth={4} /><path d={`M 6 ${-alto} Q 60 ${-alto - 20 + o} 120 ${-alto + 10} Q 90 ${-alto + 45} 120 ${-alto + 90} Q 60 ${-alto + 70 - o} 6 ${-alto + 80} Z`} fill="#E5243B" stroke={TINTA} strokeWidth={5} strokeLinejoin="round" /></g>;
};

export function dibujarMetafora(m: MetaforaSpec, idx: number, c: Ctx): { dibujo: React.ReactNode; punto: [number, number] } {
  const { f, reloj, pjs, acento } = c;
  const t0 = reloj.cuadro(m.en, 0.2);
  const t1 = m.fin !== undefined ? reloj.cuadro(m.fin, 0.7) : Infinity;
  const pj = pjs[m.objetivo ?? 0] ?? pjs[0];
  const libre: [number, number] = [((m.x ?? 50) / 100) * W, ((m.y ?? 35) / 100) * H];
  const cab = pj ? pj.cabeza : libre, esc = pj ? pj.esc : 1, lado = pj ? pj.lado : 1;
  const k = `m${idx}`;
  if (f < t0 - 10 && m.tipo !== "flechazo") return { dibujo: null, punto: m.x !== undefined ? libre : cab };
  const s = resorte(f, t0);
  switch (m.tipo) {
    case "caer": { // polvo y estrellas al tocar el piso (el giro del cuerpo lo hace la escena)
      const t = f - (t0 + 12);
      if (!pj || t < 0) return { dibujo: null, punto: cab };
      const x = pj.x - lado * 120 * esc;
      return { punto: [x, pj.pies - 60], dibujo: <g key={k}>
        {Array.from({ length: 7 }, (_, i) => { const a = (i / 6) * Math.PI, r = 40 + t * 7; return <circle key={i} cx={x + Math.cos(a) * r * 1.8} cy={pj.pies - Math.sin(a) * r * 0.6} r={Math.max(0, 26 - t * 0.9)} fill="#D9D2C5" opacity={clamp(1 - t / 26)} />; })}
        {[0, 1, 2].map((i) => { const a = f / 9 + (i * Math.PI * 2) / 3; return <path key={`e${i}`} transform={`translate(${pj.x - lado * 180 * esc + Math.cos(a) * 70} ${pj.pies - 90 * esc + Math.sin(a) * 22}) scale(${clamp(t / 6)})`} d="M 0 -18 L 5 -5 L 18 0 L 5 5 L 0 18 L -5 5 L -18 0 L -5 -5 Z" fill="#FFE066" stroke={TINTA} strokeWidth={3} />; })}
      </g> };
    }
    case "flechazo": {
      const destino: [number, number] = pj ? [pj.x + lado * 10, cab[1] + 140 * esc] : libre;
      const p = clamp((f - (t0 - 8)) / 8);
      if (p <= 0) return { dibujo: null, punto: destino };
      const desdeX = destino[0] + lado * 700, x = desdeX + (destino[0] - desdeX) * p, y = destino[1] - 120 * (1 - p);
      const tras = f - t0;
      return { punto: destino, dibujo: <g key={k}>
        <g transform={`translate(${x} ${y}) rotate(${lado > 0 ? 180 : 0})`}><path d="M 0 0 L 190 0" stroke="#8B5A2B" strokeWidth={10} /><path d="M -6 0 L 26 -18 L 26 18 Z" fill="#C0C0C0" stroke={TINTA} strokeWidth={4} /><path d="M 160 0 L 200 -26 L 214 -26 L 184 0 L 214 26 L 200 26 Z" fill={acento} stroke={TINTA} strokeWidth={3} /></g>
        {tras > 0 && Array.from({ length: 8 }, (_, i) => { const a = (i / 8) * Math.PI * 2, r = 30 + tras * 9; return <g key={i} transform={`translate(${destino[0] + Math.cos(a) * r} ${destino[1] + Math.sin(a) * r}) scale(${0.18 * clamp(1 - tras / 30)})`}><Corazon color={acento} /></g>; })}
      </g> };
    }
    case "conciencia": { // un mini yo en el hombro con bandera roja; en "fin" sale volando
      if (!pj) return { dibujo: null, punto: cab };
      const vuela = f >= t1 ? (f - t1) / 18 : 0;
      const bx = cab[0] - lado * 95 * esc + lado * -vuela * 600, by = cab[1] + 70 * esc - vuela * 700;
      const mini = dibujarMuneco({ ...pj.spec, lado: lado > 0 ? "der" : "izq", enMano: undefined }, { ...estadoDe("saludar", f, 0.6), cejas: "enojo", boca: 0.5 }, f, 0, 0, 0.44);
      return { punto: [bx, by - 60], dibujo: <g key={k} transform={`translate(${bx} ${by}) scale(${s}) rotate(${vuela * 720})`} opacity={clamp(1.4 - vuela)}>
        <circle cx={0} cy={-80} r={100} fill="#FFFFFF" opacity={0.28} />
        <g transform="translate(24 -12) scale(0.55)"><Bandera f={f} /></g>
        {mini.dibujo}
      </g> };
    }
    case "bandera_roja": {
      const x = pj ? pj.x + lado * 170 * esc : libre[0], y = pj ? pj.pies : libre[1];
      return { punto: [x, y - 200], dibujo: <g key={k} transform={`translate(${x} ${y}) scale(${s * esc * 1.3})`}><Bandera f={f} /></g> };
    }
    case "hilos": { // marioneta: alguien mueve sus hilos; en "fin" unas tijeras los cortan
      if (!pj) return { dibujo: null, punto: cab };
      const cx = cab[0] + Math.sin(f / 14) * 16, cy = cab[1] - 300 * esc;
      const corte = f >= t1 ? f - t1 : -1;
      const caida = corte > 0 ? Math.min(1, corte / 20) : 0;
      const puntas: [number, number][] = [[cab[0], cab[1] - 55 * esc], [cab[0] - 80 * esc, cab[1] + 160 * esc], [cab[0] + 80 * esc, cab[1] + 160 * esc], [pj.x - 30 * esc, pj.pies - 20], [pj.x + 30 * esc, pj.pies - 20]];
      const ext: [number, number][] = [[cx, cy], [cx - 90, cy], [cx + 90, cy], [cx - 60, cy + 30], [cx + 60, cy + 30]];
      const quien = m.desde !== undefined ? pjs[m.desde] : undefined;
      const tij = clamp((f - (t1 - 10)) / 10);
      return { punto: [cx, cy + 150 * esc], dibujo: <g key={k} opacity={s}>
        {quien && corte < 0 && <path d={`M ${quien.cabeza[0] + quien.lado * 70 * quien.esc} ${quien.cabeza[1] + 40 * quien.esc} Q ${(quien.cabeza[0] + cx) / 2} ${cy - 160} ${cx} ${cy}`} stroke="#EDE6D6" strokeWidth={3} fill="none" strokeDasharray="10 8" />}
        <g transform={`translate(0 ${caida * 900}) rotate(${caida * 40} ${cx} ${cy})`} opacity={1 - caida * 0.8}>
          <path d={`M ${cx - 100} ${cy} L ${cx + 100} ${cy} M ${cx} ${cy - 50} L ${cx} ${cy + 40} M ${cx - 70} ${cy + 30} L ${cx + 70} ${cy + 30}`} stroke="#8B5A2B" strokeWidth={14} strokeLinecap="round" />
        </g>
        {puntas.map((p, i) => {
          const e = ext[i], cae = caida * (200 + i * 40);
          return <path key={i} d={corte < 0 ? `M ${e[0]} ${e[1]} L ${p[0]} ${p[1]}` : `M ${p[0]} ${p[1] - 40 - (1 - caida) * 160} Q ${p[0] + 20} ${p[1] - 20} ${p[0]} ${p[1] + cae * 0.1}`} stroke="#F3EEE2" strokeWidth={3} opacity={corte < 0 ? 0.95 : 1 - caida} />;
        })}
        {tij > 0 && corte < 14 && <g transform={`translate(${cx} ${cy + 120 * esc})`}>
          <g transform={`rotate(${-30 + tij * 30})`}><ellipse cx={-70} cy={0} rx={26} ry={18} fill="none" stroke="#E5243B" strokeWidth={10} /><path d="M -46 0 L 80 -6" stroke="#B9C2CC" strokeWidth={14} strokeLinecap="round" /></g>
          <g transform={`rotate(${30 - tij * 30})`}><ellipse cx={-70} cy={0} rx={26} ry={18} fill="none" stroke="#E5243B" strokeWidth={10} /><path d="M -46 0 L 80 6" stroke="#B9C2CC" strokeWidth={14} strokeLinecap="round" /></g>
        </g>}
      </g> };
    }
    case "mente": { // la camara entra a su cabeza: adentro esta lo que no lo deja en paz
      const centro: [number, number] = [W / 2, 860];
      const p = s;
      const x = cab[0] + (centro[0] - cab[0]) * p, y = cab[1] + (centro[1] - cab[1]) * p, r = 60 * esc + (380 - 60 * esc) * p;
      const crece = interpolate(f, [t0 + 12, t0 + 75], [0.3, 1.25], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
      return { punto: centro, dibujo: <g key={k}>
        <rect width={W} height={H} fill="#05070F" opacity={0.55 * p} />
        <clipPath id={`mente${idx}`}><circle cx={x} cy={y} r={r} /></clipPath>
        <circle cx={x} cy={y} r={r} fill="#F6D3D8" />
        <g clipPath={`url(#mente${idx})`}>
          {[0, 1, 2, 3].map((i) => <path key={i} d={`M ${x - r} ${y - r * 0.5 + i * r * 0.35} Q ${x - r * 0.4} ${y - r * 0.7 + i * r * 0.35} ${x} ${y - r * 0.45 + i * r * 0.35} T ${x + r} ${y - r * 0.5 + i * r * 0.35}`} stroke="#E9AFB9" strokeWidth={10} fill="none" />)}
          <g transform={`translate(${x + 40 * p} ${y + 40 * p}) scale(${crece * p})`}>{m.contenido === "espina" || !m.contenido ? <Espina acento={acento} /> : <g transform="scale(2.4)"><Icono tipo={m.contenido} acento={acento} /></g>}</g>
          <g transform={`translate(${x - 220 * p} ${y + r - 40}) scale(${0.9 * p})`}><Mini /></g>
        </g>
        <circle cx={x} cy={y} r={r} fill="none" stroke={TINTA} strokeWidth={12} />
        <path d={`M ${x + r * 0.97} ${y - r * 0.12} q ${r * 0.16} ${r * 0.12} 0 ${r * 0.3}`} fill="#F6D3D8" stroke={TINTA} strokeWidth={10} opacity={p} />
      </g> };
    }
    case "corazon": {
      const x = m.x !== undefined ? libre[0] : cab[0], y = m.y !== undefined ? libre[1] : cab[1] - 260 * esc;
      const late = 1 + Math.sin(f / 4) * 0.06;
      const roto = f >= t1 ? clamp((f - t1) / 16) : 0;
      const tam = interpolate(s, [0, 1], [0.1, 1.15]) * late;
      if (roto <= 0) return { punto: [x, y], dibujo: <g key={k} transform={`translate(${x} ${y}) scale(${tam})`}><Corazon color={acento} /></g> };
      return { punto: [x, y], dibujo: <g key={k} transform={`translate(${x} ${y}) scale(${tam})`}>
        <clipPath id={`izq${idx}`}><path d="M -200 -200 L 0 -200 L -20 -60 L 18 -10 L -10 60 L -200 200 Z" /></clipPath>
        <clipPath id={`der${idx}`}><path d="M 200 -200 L 0 -200 L -20 -60 L 18 -10 L -10 60 L 200 200 Z" /></clipPath>
        <g transform={`translate(${-roto * 60} ${roto * roto * 300}) rotate(${-roto * 25})`} clipPath={`url(#izq${idx})`}><Corazon color={acento} /></g>
        <g transform={`translate(${roto * 60} ${roto * roto * 300}) rotate(${roto * 25})`} clipPath={`url(#der${idx})`}><Corazon color={acento} /></g>
      </g> };
    }
    case "contador": {
      const [a, b] = m.valores ?? [1, 1000];
      const fin = Number.isFinite(t1) ? t1 : t0 + 45;
      const p = clamp((f - t0) / Math.max(1, fin - t0));
      const v = Math.round(a + (b - a) * (1 - Math.pow(1 - p, 3)));
      const x = libre[0], y = m.y !== undefined ? libre[1] : 700;
      const golpe = f >= fin ? 1 + 0.2 * Math.max(0, 1 - (f - fin) / 8) : 1;
      return { punto: [x, y], dibujo: <text key={k} x={x} y={y} textAnchor="middle" fontFamily={FUENTE} fontWeight={900} fontSize={260 * golpe} fill="#fff" stroke={acento} strokeWidth={14} paintOrder="stroke" opacity={s}>{v.toLocaleString("es")}</text> };
    }
    case "multiplicar": {
      const fin = Number.isFinite(t1) ? t1 : t0 + 50;
      const n = Math.max(1, Math.round(Math.pow(2, clamp((f - t0) / Math.max(1, fin - t0)) * 6.2)));
      return { punto: [W / 2, H / 2], dibujo: <g key={k}>{Array.from({ length: Math.min(n, 72) }, (_, i) => {
        const x = i === 0 ? W / 2 : 80 + random(`mx${idx}${i}`) * (W - 160), y = i === 0 ? H * 0.45 : 260 + random(`my${idx}${i}`) * (H - 700);
        const aparece = t0 + (Math.log2(i + 1) / 6.2) * (fin - t0);
        const e = resorte(f, aparece, 10, 200);
        return <g key={i} transform={`translate(${x} ${y}) rotate(${(random(`mr${idx}${i}`) - 0.5) * 40}) scale(${e * (i === 0 ? 1.3 : 0.8)})`}><Icono tipo={m.contenido ?? "telefono"} acento={acento} /></g>;
      })}</g> };
    }
    case "cadenas": {
      if (!pj) return { dibujo: null, punto: cab };
      const cuerpo = cab[1] + 150 * esc;
      return { punto: [pj.x, cuerpo], dibujo: <g key={k}>{[0, 1].map((fila) => Array.from({ length: 9 }, (_, i) => {
        const a = (i / 9) * Math.PI * 2 + fila, aparece = t0 + i * 2 + fila * 6, e = resorte(f, aparece, 10, 220);
        const x = pj.x + Math.cos(a) * 85 * esc, y = cuerpo + fila * 90 * esc + Math.sin(a) * 20 * esc;
        if (Math.sin(a) < -0.3) return null;
        return <ellipse key={`${fila}-${i}`} cx={x} cy={y} rx={22 * esc * e} ry={13 * esc * e} fill="none" stroke="#9AA3AE" strokeWidth={9} transform={`rotate(${i * 35} ${x} ${y})`} />;
      }))}</g> };
    }
    case "preguntas": {
      const textos = (m.textos?.length ? m.textos : ["?", "¿Y ella?", "¿Cuándo vuelve?"]).slice(0, 3);
      const sitios: [number, number][] = [[250, 690], [820, 600], [560, 860]];
      return { punto: [W / 2, 450], dibujo: <g key={k}>{textos.map((t, i) => {
        const e = resorte(f, t0 + i * 12, 9, 180), [x, y] = sitios[i], ancho = Math.max(120, t.length * 30 + 60);
        return <g key={i} transform={`translate(${x} ${y + Math.sin(f / 12 + i) * 8}) scale(${e})`}>
          <rect x={-ancho / 2} y={-55} width={ancho} height={100} rx={46} fill="#fff" stroke={TINTA} strokeWidth={6} />
          <path d="M -20 42 L -40 80 L 10 44 Z" fill="#fff" stroke={TINTA} strokeWidth={6} strokeLinejoin="round" />
          <text x={0} y={14} textAnchor="middle" fontFamily={FUENTE} fontWeight={900} fontSize={44} fill={TINTA}>{t}</text>
        </g>;
      })}</g> };
    }
    case "nube": {
      const x = cab[0], y = cab[1] - 210 * esc;
      return { punto: [x, y], dibujo: <g key={k} opacity={s}>
        {Array.from({ length: 14 }, (_, i) => { const yy = ((f * 14 + i * 37) % 170); return <path key={i} d={`M ${x - 80 + (i % 7) * 26} ${y + 40 + yy} l -4 22`} stroke="#9FC6E8" strokeWidth={5} strokeLinecap="round" opacity={0.85} />; })}
        <g transform={`translate(${x + Math.sin(f / 20) * 6} ${y}) scale(${s})`} fill="#7D8597" stroke={TINTA} strokeWidth={6}>
          <path d="M -120 40 Q -150 -10 -100 -30 Q -90 -90 -30 -80 Q 0 -120 50 -90 Q 120 -100 120 -30 Q 160 0 120 40 Z" />
        </g>
      </g> };
    }
  }
  return { dibujo: null, punto: cab };
}
