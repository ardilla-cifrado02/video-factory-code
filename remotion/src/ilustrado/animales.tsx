// 12 animales en SVG, mirando a la izquierda, con los pies en (0,0).
// Acciones comunes: quieto (respira y parpadea), saltar, correr, susto, comer.
import type { AccionAnimal, Animal } from "./tipos";
import { OjoSalton, parpadea, TINTA, T } from "./comun";

type Partes = { pata: number; cabeza: number; ojo: { mirada: number; cerrado: boolean; r: number }; f: number };
const Pata: React.FC<{ x: number; y: number; largo: number; ancho?: number; color: string; a?: number; casco?: string }> = ({ x, y, largo, ancho = 22, color, a = 0, casco }) => (
  <g transform={`rotate(${a} ${x} ${y})`}>
    <rect x={x - ancho / 2} y={y} width={ancho} height={largo} rx={ancho / 2} fill={color} stroke={TINTA} strokeWidth={T} />
    {casco && <rect x={x - ancho / 2} y={y + largo - 16} width={ancho} height={16} rx={4} fill={casco} stroke={TINTA} strokeWidth={4} />}
  </g>
);
const Ojo = (x: number, y: number, o: Partes["ojo"]) => <OjoSalton x={x} y={y} r={o.r} mirada={o.mirada} cerrado={o.cerrado} />;

const DIBUJOS: Record<Animal, { escala: number; dibujar: (p: Partes) => React.ReactNode }> = {
  capibara: { escala: 1, dibujar: ({ pata, cabeza, ojo, f }) => {
    const m = Math.abs(Math.sin(f / 3)) * 6;
    return <g>
      {[[-70, 1], [-30, -1], [55, 1], [90, -1]].map(([x, s], i) => <Pata key={i} x={x} y={-44} largo={46} ancho={30} color="#7E5434" a={pata * s} />)}
      <ellipse cx={10} cy={-82} rx={130} ry={78} fill="#9B6B45" stroke={TINTA} strokeWidth={T} />
      <g transform={`translate(0 ${cabeza})`}>
        <ellipse cx={-92} cy={-158} rx={15} ry={11} fill="#7E5434" stroke={TINTA} strokeWidth={5} />
        <path d={`M -60 -150 Q -120 -172 -175 -140 Q -206 -120 -200 ${-88 + m} Q -190 ${-62 + m} -150 ${-64 + m} L -70 -70 Z`} fill="#A87650" stroke={TINTA} strokeWidth={T} strokeLinejoin="round" />
        {ojo.r > 12 ? Ojo(-134, -128, ojo) : ojo.cerrado ? <path d="M -142 -128 L -126 -128" stroke={TINTA} strokeWidth={5} strokeLinecap="round" /> : <circle cx={-134 + ojo.mirada} cy={-128} r={7} fill={TINTA} />}
        <ellipse cx={-190} cy={-112} rx={4} ry={6} fill={TINTA} />
      </g>
    </g>;
  } },
  conejo: { escala: 0.9, dibujar: ({ pata, cabeza, ojo }) => <g>
    <circle cx={88} cy={-62} r={18} fill="#FFF" stroke={TINTA} strokeWidth={T} />
    <ellipse cx={40} cy={-8} rx={42} ry={13} fill="#B9B9C0" stroke={TINTA} strokeWidth={T} transform={`rotate(${pata * 0.5} 40 -8)`} />
    <ellipse cx={20} cy={-56} rx={72} ry={50} fill="#C9C9CF" stroke={TINTA} strokeWidth={T} />
    <Pata x={-22} y={-40} largo={40} ancho={20} color="#C9C9CF" a={-pata} />
    <g transform={`translate(0 ${cabeza})`}>
      <ellipse cx={-30} cy={-160} rx={14} ry={52} fill="#C9C9CF" stroke={TINTA} strokeWidth={T} transform="rotate(-12 -30 -130)" />
      <ellipse cx={-56} cy={-158} rx={14} ry={52} fill="#C9C9CF" stroke={TINTA} strokeWidth={T} transform="rotate(-24 -56 -128)" />
      <circle cx={-48} cy={-98} r={42} fill="#D6D6DB" stroke={TINTA} strokeWidth={T} />
      {Ojo(-62, -104, ojo)}
      <circle cx={-88} cy={-92} r={7} fill="#F28FA6" stroke={TINTA} strokeWidth={3} />
    </g>
  </g> },
  perro: { escala: 1, dibujar: ({ pata, cabeza, ojo, f }) => <g>
    <path d={`M 105 -110 Q ${140 + Math.sin(f / 2.5) * 20} -160 ${130 + Math.sin(f / 2.5) * 30} -190`} stroke={TINTA} strokeWidth={22} fill="none" strokeLinecap="round" />
    <path d={`M 105 -110 Q ${140 + Math.sin(f / 2.5) * 20} -160 ${130 + Math.sin(f / 2.5) * 30} -190`} stroke="#C68A4E" strokeWidth={12} fill="none" strokeLinecap="round" />
    {[[-50, 1], [-22, -1], [55, -1], [82, 1]].map(([x, s], i) => <Pata key={i} x={x} y={-80} largo={80} ancho={24} color="#B87B42" a={pata * s} />)}
    <ellipse cx={20} cy={-100} rx={100} ry={48} fill="#C68A4E" stroke={TINTA} strokeWidth={T} />
    <g transform={`translate(0 ${cabeza})`}>
      <circle cx={-82} cy={-150} r={50} fill="#C68A4E" stroke={TINTA} strokeWidth={T} />
      <ellipse cx={-128} cy={-134} rx={34} ry={24} fill="#E2B27C" stroke={TINTA} strokeWidth={T} />
      <circle cx={-158} cy={-142} r={10} fill={TINTA} />
      <ellipse cx={-58} cy={-150} rx={18} ry={38} fill="#7A4A26" stroke={TINTA} strokeWidth={5} transform="rotate(18 -58 -170)" />
      {Ojo(-96, -160, ojo)}
    </g>
  </g> },
  gato: { escala: 0.9, dibujar: ({ pata, cabeza, ojo, f }) => <g>
    <path d={`M 95 -90 C 150 -110 ${120 + Math.sin(f / 9) * 30} -200 ${150 + Math.sin(f / 9) * 30} -230`} stroke={TINTA} strokeWidth={22} fill="none" strokeLinecap="round" />
    <path d={`M 95 -90 C 150 -110 ${120 + Math.sin(f / 9) * 30} -200 ${150 + Math.sin(f / 9) * 30} -230`} stroke="#E8913A" strokeWidth={12} fill="none" strokeLinecap="round" />
    {[[-44, 1], [-20, -1], [50, -1], [72, 1]].map(([x, s], i) => <Pata key={i} x={x} y={-70} largo={70} ancho={18} color="#E8913A" a={pata * s} />)}
    <ellipse cx={15} cy={-90} rx={88} ry={42} fill="#E8913A" stroke={TINTA} strokeWidth={T} />
    {[-10, 20, 50].map((x) => <path key={x} d={`M ${x} -130 L ${x + 6} -100`} stroke="#B5651D" strokeWidth={8} strokeLinecap="round" />)}
    <g transform={`translate(0 ${cabeza})`}>
      <path d="M -112 -150 L -104 -205 L -78 -168 Z M -60 -168 L -40 -205 L -34 -152 Z" fill="#E8913A" stroke={TINTA} strokeWidth={T} strokeLinejoin="round" />
      <circle cx={-76} cy={-138} r={46} fill="#E8913A" stroke={TINTA} strokeWidth={T} />
      {Ojo(-96, -146, ojo)}
      <path d="M -116 -124 l -40 -6 M -116 -118 l -40 6" stroke={TINTA} strokeWidth={3} />
      <path d="M -114 -128 l 6 6 l 6 -6" fill="#F28FA6" stroke={TINTA} strokeWidth={3} />
    </g>
  </g> },
  caballo: { escala: 1.35, dibujar: ({ pata, cabeza, ojo, f }) => <g>
    <path d={`M 150 -190 Q ${200 + Math.sin(f / 6) * 10} -150 ${180 + Math.sin(f / 6) * 14} -80`} stroke="#3B2416" strokeWidth={26} fill="none" strokeLinecap="round" />
    {[[-70, 1], [-40, -1], [90, -1], [120, 1]].map(([x, s], i) => <Pata key={i} x={x} y={-160} largo={160} ancho={26} color="#8A4F2B" a={pata * s} casco="#3B2416" />)}
    <ellipse cx={30} cy={-190} rx={140} ry={64} fill="#9A5B32" stroke={TINTA} strokeWidth={T} />
    <g transform={`translate(0 ${cabeza})`}>
      <path d="M -84 -215 L -128 -325 L -66 -356 L 4 -228 Z" fill="#9A5B32" stroke={TINTA} strokeWidth={T} strokeLinejoin="round" />
      <path d="M -60 -345 Q -30 -300 -5 -230 L 10 -240 Q -10 -310 -40 -360 Z" fill="#3B2416" stroke={TINTA} strokeWidth={5} />
      <ellipse cx={-130} cy={-320} rx={76} ry={38} fill="#9A5B32" stroke={TINTA} strokeWidth={T} transform="rotate(-35 -130 -320)" />
      <path d="M -88 -372 L -80 -410 L -66 -366 Z" fill="#9A5B32" stroke={TINTA} strokeWidth={5} strokeLinejoin="round" />
      {Ojo(-112, -350, { ...ojo, r: ojo.r + 4 })}
      <ellipse cx={-184} cy={-282} rx={7} ry={5} fill={TINTA} /><path d="M -186 -262 Q -172 -256 -160 -262" stroke={TINTA} strokeWidth={4} fill="none" />
    </g>
  </g> },
  loro: { escala: 0.8, dibujar: ({ pata, cabeza, ojo }) => <g>
    <path d="M 20 -40 L 60 30 L 30 30 L 0 -30 Z" fill="#2E7D32" stroke={TINTA} strokeWidth={T} strokeLinejoin="round" />
    <path d="M -14 -4 L -14 0 M 10 -4 L 10 0" stroke="#F2A23A" strokeWidth={8} />
    <ellipse cx={0} cy={-74} rx={42} ry={64} fill="#3BAA4A" stroke={TINTA} strokeWidth={T} transform={`rotate(${pata * 0.2} 0 -10)`} />
    <ellipse cx={18} cy={-74} rx={22} ry={46} fill="#2E7D32" stroke={TINTA} strokeWidth={5} />
    <g transform={`translate(0 ${cabeza})`}>
      <circle cx={-8} cy={-146} r={36} fill="#3BAA4A" stroke={TINTA} strokeWidth={T} />
      <path d="M -30 -164 Q -96 -170 -104 -128 Q -70 -140 -34 -128 Z" fill="#F2A23A" stroke={TINTA} strokeWidth={T} strokeLinejoin="round" />
      {Ojo(-14, -156, ojo)}
    </g>
  </g> },
  pato: { escala: 0.8, dibujar: ({ pata, cabeza, ojo }) => <g>
    <path d={`M -10 -20 L ${-20 + pata} 0 L ${-50 + pata} 0 Z M 30 -20 L ${20 - pata} 0 L ${-10 - pata} 0 Z`} fill="#F28C28" stroke={TINTA} strokeWidth={5} strokeLinejoin="round" />
    <ellipse cx={14} cy={-56} rx={74} ry={42} fill="#F7D046" stroke={TINTA} strokeWidth={T} />
    <path d="M 70 -70 L 106 -96 L 90 -50 Z" fill="#F7D046" stroke={TINTA} strokeWidth={5} />
    <g transform={`translate(0 ${cabeza})`}>
      <circle cx={-48} cy={-116} r={36} fill="#F7D046" stroke={TINTA} strokeWidth={T} />
      <ellipse cx={-92} cy={-106} rx={26} ry={11} fill="#F28C28" stroke={TINTA} strokeWidth={5} />
      {Ojo(-56, -124, ojo)}
    </g>
  </g> },
  mono: { escala: 0.85, dibujar: ({ pata, cabeza, ojo, f }) => <g>
    <path d={`M 40 -30 Q 120 -20 110 -100 Q ${100 + Math.sin(f / 10) * 10} -150 70 -130`} stroke={TINTA} strokeWidth={18} fill="none" strokeLinecap="round" />
    <path d={`M 40 -30 Q 120 -20 110 -100 Q ${100 + Math.sin(f / 10) * 10} -150 70 -130`} stroke="#8B5A2B" strokeWidth={9} fill="none" strokeLinecap="round" />
    <ellipse cx={0} cy={-70} rx={52} ry={64} fill="#8B5A2B" stroke={TINTA} strokeWidth={T} />
    <ellipse cx={-6} cy={-60} rx={28} ry={38} fill="#E8C39E" stroke={TINTA} strokeWidth={4} />
    <Pata x={-30} y={-110} largo={86} ancho={18} color="#8B5A2B" a={30 + pata} />
    <g transform={`translate(0 ${cabeza})`}>
      <circle cx={22} cy={-156} r={18} fill="#E8C39E" stroke={TINTA} strokeWidth={5} />
      <circle cx={-10} cy={-156} r={46} fill="#8B5A2B" stroke={TINTA} strokeWidth={T} />
      <ellipse cx={-26} cy={-148} rx={32} ry={30} fill="#E8C39E" stroke={TINTA} strokeWidth={4} />
      {Ojo(-34, -162, ojo)}
      <path d="M -50 -132 Q -38 -124 -26 -132" stroke={TINTA} strokeWidth={4} fill="none" />
    </g>
  </g> },
  oveja: { escala: 0.95, dibujar: ({ pata, cabeza, ojo }) => <g>
    {[[-40, 1], [-15, -1], [45, -1], [70, 1]].map(([x, s], i) => <Pata key={i} x={x} y={-60} largo={60} ancho={16} color="#2B2B2B" a={pata * s} />)}
    {[[-40, -100], [0, -120], [40, -116], [70, -96], [30, -78], [-20, -76], [-50, -96]].map(([x, y], i) => <circle key={i} cx={x + 10} cy={y} r={42} fill="#F5F5F0" stroke={TINTA} strokeWidth={T} />)}
    {[[-40, -100], [0, -120], [40, -116], [70, -96], [30, -78], [-20, -76], [-50, -96]].map(([x, y], i) => <circle key={`b${i}`} cx={x + 10} cy={y} r={36} fill="#F5F5F0" />)}
    <g transform={`translate(0 ${cabeza})`}>
      <ellipse cx={-48} cy={-130} rx={16} ry={9} fill="#2B2B2B" transform="rotate(-30 -48 -130)" />
      <ellipse cx={-80} cy={-112} rx={32} ry={40} fill="#2B2B2B" stroke={TINTA} strokeWidth={T} />
      {Ojo(-88, -122, { ...ojo, r: ojo.r - 2 })}
    </g>
  </g> },
  vaca: { escala: 1.2, dibujar: ({ pata, cabeza, ojo, f }) => <g>
    <path d={`M 140 -140 Q ${160 + Math.sin(f / 7) * 8} -100 ${150 + Math.sin(f / 7) * 12} -70`} stroke={TINTA} strokeWidth={8} fill="none" />
    {[[-60, 1], [-30, -1], [80, -1], [110, 1]].map(([x, s], i) => <Pata key={i} x={x} y={-100} largo={100} ancho={26} color="#F7F7F2" a={pata * s} casco="#3A3A3A" />)}
    <ellipse cx={30} cy={-140} rx={130} ry={62} fill="#F7F7F2" stroke={TINTA} strokeWidth={T} />
    <path d="M -10 -190 Q 30 -170 20 -130 Q -20 -120 -30 -160 Z M 70 -120 Q 110 -140 120 -100 Q 90 -90 70 -120 Z" fill="#2B2B2B" />
    <g transform={`translate(0 ${cabeza})`}>
      <path d="M -112 -212 Q -130 -250 -110 -258 M -66 -212 Q -50 -250 -70 -258" stroke="#E9DFC6" strokeWidth={12} strokeLinecap="round" fill="none" />
      <rect x={-150} y={-220} width={100} height={110} rx={40} fill="#F7F7F2" stroke={TINTA} strokeWidth={T} />
      <ellipse cx={-110} cy={-118} rx={46} ry={28} fill="#F4B6C2" stroke={TINTA} strokeWidth={T} />
      <circle cx={-126} cy={-118} r={5} fill={TINTA} /><circle cx={-96} cy={-118} r={5} fill={TINTA} />
      {Ojo(-118, -180, ojo)}
    </g>
  </g> },
  cerdo: { escala: 0.95, dibujar: ({ pata, cabeza, ojo, f }) => <g>
    <path d={`M 108 -80 q 20 -10 14 -26 q -10 -10 -16 4 q ${6 + Math.sin(f / 4) * 3} 14 22 4`} stroke={TINTA} strokeWidth={5} fill="none" />
    {[[-40, 1], [-15, -1], [50, -1], [72, 1]].map(([x, s], i) => <Pata key={i} x={x} y={-50} largo={50} ancho={24} color="#E98FA5" a={pata * s} />)}
    <ellipse cx={20} cy={-80} rx={94} ry={54} fill="#F4A7B9" stroke={TINTA} strokeWidth={T} />
    <g transform={`translate(0 ${cabeza})`}>
      <circle cx={-70} cy={-96} r={46} fill="#F4A7B9" stroke={TINTA} strokeWidth={T} />
      <path d="M -66 -138 L -50 -170 L -40 -134 Z" fill="#E98FA5" stroke={TINTA} strokeWidth={5} strokeLinejoin="round" />
      <ellipse cx={-116} cy={-90} rx={18} ry={22} fill="#E98FA5" stroke={TINTA} strokeWidth={T} />
      <circle cx={-118} cy={-98} r={4} fill={TINTA} /><circle cx={-118} cy={-82} r={4} fill={TINTA} />
      {Ojo(-82, -110, ojo)}
    </g>
  </g> },
  gallina: { escala: 0.75, dibujar: ({ pata, cabeza, ojo }) => <g>
    <path d={`M -10 -30 L ${-12 + pata * 0.5} 0 M 16 -30 L ${18 - pata * 0.5} 0`} stroke="#F2A23A" strokeWidth={8} strokeLinecap="round" />
    <path d="M 40 -80 Q 90 -150 70 -60 Z" fill="#FFFFFF" stroke={TINTA} strokeWidth={T} />
    <ellipse cx={4} cy={-64} rx={54} ry={46} fill="#FFFFFF" stroke={TINTA} strokeWidth={T} />
    <g transform={`translate(0 ${cabeza})`}>
      <path d="M -54 -140 q 6 -22 18 -6 q 8 -20 18 0 q 10 -14 12 8 Z" fill="#E63946" stroke={TINTA} strokeWidth={4} />
      <circle cx={-40} cy={-112} r={28} fill="#FFFFFF" stroke={TINTA} strokeWidth={T} />
      <path d="M -66 -116 L -88 -108 L -66 -100 Z" fill="#F2A23A" stroke={TINTA} strokeWidth={4} strokeLinejoin="round" />
      <path d="M -64 -98 q 4 18 12 2" fill="#E63946" stroke={TINTA} strokeWidth={3} />
      {Ojo(-46, -118, { ...ojo, r: ojo.r - 3 })}
    </g>
  </g> },
};

export function dibujarAnimal(tipo: Animal, accion: AccionAnimal, f: number, desfase: number, mirada = 0) {
  const d = DIBUJOS[tipo] ?? DIBUJOS.capibara;
  let dy = 0, dx = 0, pata = 0, cabeza = 0, r = 12;
  const s = Math.sin;
  if (accion === "correr") { pata = s(f * 0.6 + desfase) * 28; dy = -Math.abs(s(f * 0.6 + desfase)) * 14; }
  if (accion === "saltar") { const k = ((f + desfase * 10) % 24) / 24; dy = -Math.sin(k * Math.PI) * 70; pata = k < 0.5 ? -20 : 20; }
  if (accion === "susto") { const k = Math.min(1, f / 12); dy = -Math.sin(k * Math.PI) * 90; dx = f > 12 ? s(f * 2.4) * 4 : 0; r = 18; }
  if (accion === "comer") { cabeza = 24 + s(f / 4 + desfase) * 10; }
  if (accion === "quieto") { dy = s(f / 20 + desfase) * 2; }
  const ojo = { mirada, cerrado: accion !== "susto" && parpadea(f, 52, Math.round(desfase * 13)), r };
  return { escala: d.escala, dx, dy, dibujo: d.dibujar({ pata, cabeza, ojo, f }) };
}
