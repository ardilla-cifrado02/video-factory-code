// Muneco articulado: une vestuario + accion + expresion + voz + objeto en mano.
import type { PersonajeSpec } from "./tipos";
import type { Estado } from "./acciones";
import { VESTUARIO, PeloDetras, PeloEncima, Barba } from "./vestuarios";
import { ObjetoEnMano } from "./manos";
import { rad, TINTA } from "./comun";

const L = { torso: 150, muslo: 86, pierna: 86, brazo: 70, antebrazo: 66, R: 58, trazo: 9 };
const dir = (a: number, l: number): [number, number] => [Math.sin(rad(a)) * l, Math.cos(rad(a)) * l];
const up = (a: number, l: number): [number, number] => [Math.sin(rad(a)) * l, -Math.cos(rad(a)) * l];
const sum = (p: [number, number], q: [number, number]): [number, number] => [p[0] + q[0], p[1] + q[1]];
function ext(base: [number, number], [a1, a2]: [number, number], l1: number, l2: number) {
  const c = sum(base, dir(a1, l1)); const m = sum(c, dir(a1 + a2, l2));
  return { mano: m, d: `M ${base[0]} ${base[1]} L ${c[0]} ${c[1]} L ${m[0]} ${m[1]}` };
}
const Palito: React.FC<{ d: string; color?: string }> = ({ d, color = TINTA }) =>
  color === "none" ? null : <g><path d={d} stroke={TINTA} strokeWidth={L.trazo + (color === TINTA ? 0 : 5)} strokeLinecap="round" strokeLinejoin="round" fill="none" />{color !== TINTA && <path d={d} stroke={color} strokeWidth={L.trazo} strokeLinecap="round" strokeLinejoin="round" fill="none" />}</g>;

export const LARGO_PIERNA = L.muslo + L.pierna;

// Devuelve el dibujo y la posicion de la cabeza (para reacciones y globos)
export function dibujarMuneco(p: PersonajeSpec, e: Estado, f: number, x: number, pies: number, escala: number) {
  const v = VESTUARIO[p.vestuario] ?? VESTUARIO.casual;
  const lado = p.lado === "izq" ? -1 : 1;
  const frente = e.frente;
  const pose = e.pose;
  const piel = p.piel ?? v.piel ?? "#F2C79B";
  const barba = p.barba === true ? (v.barba ?? "#3B2A20") : typeof p.barba === "string" ? p.barba : v.barba;
  const pelo = p.pelo ?? v.pelo;
  const cadera: [number, number] = [x + e.dx, pies - LARGO_PIERNA * escala + e.dy * escala];
  const cuello = up(pose.torso, L.torso);
  const hombro = sum(cuello, up(pose.torso, -16));
  const cab = sum(cuello, up(pose.torso + pose.cabeza, L.R + 2));
  const an = frente ? 26 : 0;
  const bA = ext(sum(hombro, [-an, 0]), [pose.brazoAtras[0] + pose.torso, pose.brazoAtras[1]], L.brazo, L.antebrazo);
  const bF = ext(sum(hombro, [an, 0]), [pose.brazoFrente[0] + pose.torso, pose.brazoFrente[1]], L.brazo, L.antebrazo);
  const pA = ext([-an * 0.5, 0], pose.piernaAtras, L.muslo, L.pierna);
  const pF = ext([an * 0.5, 0], pose.piernaFrente, L.muslo, L.pierna);
  const ox = frente ? 0 : 16, sep = frente ? 20 : 12;
  const ojos = [ox - sep, ox + sep];
  const extra = e.cejas === "llorando" ? "llorando" : e.cejas === "enamorado" ? "enamorado" : null;
  const cejasBase = extra === "llorando" ? "triste" : extra === "enamorado" ? "alegre" : e.cejas;
  const forma = { neutral: [-21, -21], enojo: [-13, -24], aburrido: [-14, -14], susto: [-31, -27], triste: [-26, -17], alegre: [-24, -21] }[cejasBase as "neutral"];
  const ceja = (cx: number, l: -1 | 1) => <path d={`M ${l === -1 ? cx - 9 : cx + 9} ${forma[1]} L ${l === -1 ? cx + 8 : cx - 8} ${forma[0]}`} stroke={TINTA} strokeWidth={6} strokeLinecap="round" />;
  const bocaY = 24;
  const enMano = p.enMano ? <g transform={`translate(${bF.mano[0]} ${bF.mano[1]}) rotate(${-pose.torso * 0.5})`}><ObjetoEnMano tipo={p.enMano} f={f} /></g> : null;

  const dibujo = (
    <g transform={`translate(${cadera[0]} ${cadera[1]}) scale(${escala * lado} ${escala})`}>
      {v.detras && <g transform={`rotate(${pose.torso})`}>{v.detras}</g>}
      <Palito d={bA.d} />
      <Palito d={pA.d} color={v.piernas} />
      <g transform={`rotate(${pose.torso})`}>
        <path d={`M 0 0 L 0 ${-L.torso}`} stroke={TINTA} strokeWidth={L.trazo} strokeLinecap="round" />
        <g transform={frente ? "scale(1.2 1)" : undefined}>{v.ropa}</g>
      </g>
      <Palito d={pF.d} color={v.piernas} />
      <g transform={`translate(${cab[0]} ${cab[1]}) rotate(${pose.torso + pose.cabeza})`}>
        {!v.cubrePelo && <PeloDetras tipo={pelo} color={v.peloColor ?? "#2B1D14"} />}
        <circle r={L.R} fill={piel} stroke={TINTA} strokeWidth={6} />
        {barba && <Barba color={barba} />}
        {ojos.map((cx, i) => e.ojos === "cerrados"
          ? <path key={i} d={`M ${cx - 7} -2 Q ${cx} 4 ${cx + 7} -2`} stroke={TINTA} strokeWidth={4.5} fill="none" strokeLinecap="round" />
          : <circle key={i} cx={cx} cy={-2} r={6.5} fill={TINTA} />)}
        {ceja(ojos[0], -1)}{ceja(ojos[1], 1)}
        {e.boca > 0.06
          ? <ellipse cx={ox} cy={bocaY} rx={8 + e.boca * 4} ry={3 + e.boca * 11} fill="#5a1d1d" stroke={TINTA} strokeWidth={4} />
          : <path d={`M ${ox - 10} ${bocaY} Q ${ox} ${bocaY + (e.sonrisa + (extra === "enamorado" ? 0.8 : extra === "llorando" ? -0.6 : 0)) * 14 - (e.cejas === "enojo" || e.cejas === "aburrido" ? 5 : 0)} ${ox + 10} ${bocaY}`} stroke={TINTA} strokeWidth={4.5} fill="none" strokeLinecap="round" />}
        {!v.cubrePelo && <PeloEncima tipo={pelo} color={v.peloColor ?? "#2B1D14"} />}
        {extra === "enamorado" && <g fill="#F28FA6" opacity={0.75}><ellipse cx={ox - 26} cy={12} rx={13} ry={8} /><ellipse cx={ox + 30} cy={12} rx={13} ry={8} /></g>}
        {extra === "llorando" && ojos.map((cx, i) => { const k = ((f + i * 9) % 26) / 26; return <g key={`l${i}`}><path d={`M ${cx} 4 L ${cx} ${10 + 34}`} stroke="#7EC8F2" strokeWidth={6} strokeLinecap="round" opacity={0.8} /><path d={`M ${cx} ${16 + k * 40} q 6 8 0 14 q -6 -6 0 -14 Z`} fill="#7EC8F2" stroke={TINTA} strokeWidth={2} opacity={1 - k} /></g>; })}
        {v.cara}
        {v.sombrero}
      </g>
      <Palito d={bF.d} />
      {enMano}
    </g>
  );
  const cabeza: [number, number] = [cadera[0] + cab[0] * escala * lado, cadera[1] + cab[1] * escala];
  return { dibujo, cabeza, lado: lado as 1 | -1 };
}
