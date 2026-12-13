// Celular animado (capa de interfaz, fuera de la camara): chat, historia, en linea, notificacion, llamada perdida.
import { interpolate, spring } from "remotion";
import type { CelularSpec } from "./tipos";
import type { Reloj } from "./momento";
import { TINTA, W } from "./comun";

const FUENTE = "Montserrat, Arial";
const envolver = (t: string, max = 17) => {
  const ps = t.split(/\s+/), lineas: string[] = [];
  for (const p of ps) { const u = lineas[lineas.length - 1]; if (u && (u + " " + p).length <= max) lineas[lineas.length - 1] = u + " " + p; else lineas.push(p); }
  return lineas;
};
const VERDE = "#2BD15F";

export const Celular: React.FC<{ c: CelularSpec; f: number; frames: number; reloj: Reloj }> = ({ c, f, frames, reloj }) => {
  const inicio = c.tipo === "notificacion" ? 4 : c.en !== undefined ? reloj.cuadro(c.en) : 4;
  const entra = spring({ frame: f - inicio, fps: 30, config: { damping: 13, stiffness: 150 } });
  if (f < inicio) return null;
  const llega = c.tipo === "notificacion" && c.en !== undefined ? reloj.cuadro(c.en) : frames * 0.25;
  const cx = ((c.x ?? 60) / 100) * W, cy = 1080;
  const ancho = 360, alto = 700, x0 = -ancho / 2, y0 = -alto / 2;
  const vibra = c.tipo === "notificacion" && f > llega && f < llega + 14 ? Math.sin(f * 3) * 6 : 0;
  const avatar = (x: number, y: number, r: number, anillo = false) => (
    <g>{anillo && <circle cx={x} cy={y} r={r + 9} fill="none" stroke={VERDE} strokeWidth={6} />}<circle cx={x} cy={y} r={r} fill="#F2C79B" stroke={TINTA} strokeWidth={3} /><path d={`M ${x - r * 0.9} ${y - r * 0.1} Q ${x} ${y - r * 1.5} ${x + r * 0.9} ${y - r * 0.1}`} fill="#5A2E1E" /></g>
  );
  let pantalla: React.ReactNode = null;
  if (c.tipo === "chat") {
    const ms = c.mensajes ?? [];
    const t0 = frames * 0.12, t1 = frames * (c.escribiendo ? 0.5 : 0.7);
    let y = y0 + 150;
    const burbujas = ms.map((m, i) => {
      const aparece = m.en !== undefined ? reloj.cuadro(m.en) : t0 + ((t1 - t0) * i) / Math.max(1, ms.length);
      if (f < aparece) return null;
      const s = spring({ frame: f - aparece, fps: 30, config: { damping: 14 } });
      const ls = envolver(m.texto), h = 26 + ls.length * 30, w = Math.min(ancho - 70, 40 + Math.max(...ls.map((l) => l.length)) * 15);
      const yo = m.de === "yo", bx = yo ? -x0 - 20 - w : x0 + 20;
      const nodo = <g key={i} opacity={s} transform={`translate(0 ${(1 - s) * 20})`}>
        <rect x={bx} y={y} width={w} height={h} rx={20} fill={yo ? "#3D8BFD" : "#E9E9EE"} />
        {ls.map((l, k) => <text key={k} x={bx + 18} y={y + 36 + k * 30} fontFamily={FUENTE} fontWeight={600} fontSize={25} fill={yo ? "#fff" : "#111"}>{l}</text>)}
      </g>;
      y += h + 14;
      return nodo;
    });
    const ultimoYo = ms.length && ms[ms.length - 1].de === "yo";
    const vistoEn = c.vistoEn !== undefined ? reloj.cuadro(c.vistoEn) : t1 + 10;
    let caja = "";
    if (c.escribiendo) {
      const a = c.escribirEn !== undefined ? reloj.cuadro(c.escribirEn) : frames * 0.55, b = Math.max(a + 24, frames * (c.borrar ? 0.78 : 0.92)), d = Math.max(b + 20, frames * 0.97);
      const n = c.escribiendo.length;
      caja = f < a ? "" : f < b ? c.escribiendo.slice(0, Math.floor(interpolate(f, [a, b], [0, n]))) : c.borrar ? c.escribiendo.slice(0, Math.max(0, Math.floor(interpolate(f, [b, d], [n, 0])))) : c.escribiendo;
    }
    pantalla = <>
      <rect x={x0} y={y0} width={ancho} height={110} fill="#F7F7FA" />
      {avatar(x0 + 50, y0 + 62, 26)}
      <text x={x0 + 92} y={y0 + 58} fontFamily={FUENTE} fontWeight={800} fontSize={26} fill="#111">{c.nombre}</text>
      <text x={x0 + 92} y={y0 + 88} fontFamily={FUENTE} fontWeight={600} fontSize={20} fill={VERDE}>en línea</text>
      {burbujas}
      {c.visto && ultimoYo && f > vistoEn && <text x={-x0 - 24} y={y + 8} textAnchor="end" fontFamily={FUENTE} fontWeight={600} fontSize={20} fill="#8A8A99">Visto</text>}
      <rect x={x0 + 16} y={-y0 - 86} width={ancho - 32} height={62} rx={31} fill="#F0F0F4" stroke="#D0D0DA" strokeWidth={3} />
      <text x={x0 + 40} y={-y0 - 46} fontFamily={FUENTE} fontWeight={600} fontSize={24} fill={caja ? "#111" : "#9A9AA8"}>{caja ? envolver(caja, 20).slice(-1)[0] : "Mensaje…"}{caja && Math.floor(f / 8) % 2 ? "|" : ""}</text>
    </>;
  } else if (c.tipo === "historia") {
    const prog = interpolate(f, [8, frames], [0, 1], { extrapolateRight: "clamp" });
    pantalla = <>
      <defs><linearGradient id="hist" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stopColor="#FF8A5B" /><stop offset="1" stopColor="#8E44AD" /></linearGradient></defs>
      <rect x={x0} y={y0} width={ancho} height={alto} fill="url(#hist)" />
      <rect x={x0 + 16} y={y0 + 22} width={ancho - 32} height={6} rx={3} fill="#ffffff55" /><rect x={x0 + 16} y={y0 + 22} width={(ancho - 32) * prog} height={6} rx={3} fill="#fff" />
      {avatar(x0 + 48, y0 + 72, 22, true)}
      <text x={x0 + 86} y={y0 + 80} fontFamily={FUENTE} fontWeight={800} fontSize={24} fill="#fff">{c.nombre}</text>
      <circle cx={0} cy={-20} r={90} fill="#FFD86B" opacity={0.9} /><path d="M -120 120 Q 0 20 120 120 Z" fill="#5B2A86" opacity={0.7} />
      {c.texto && envolver(c.texto, 16).map((l, k) => <text key={k} x={0} y={170 + k * 34} textAnchor="middle" fontFamily={FUENTE} fontWeight={800} fontSize={28} fill="#fff" stroke="#000" strokeWidth={4} paintOrder="stroke">{l}</text>)}
    </>;
  } else if (c.tipo === "en_linea") {
    const pulso = 1 + Math.sin(f / 5) * 0.12;
    pantalla = <>
      <rect x={x0} y={y0} width={ancho} height={alto} fill="#FFFFFF" />
      {avatar(0, -90, 90)}
      <circle cx={64} cy={-24} r={22 * pulso} fill={VERDE} stroke="#fff" strokeWidth={6} />
      <text x={0} y={50} textAnchor="middle" fontFamily={FUENTE} fontWeight={800} fontSize={34} fill="#111">{c.nombre}</text>
      <text x={0} y={92} textAnchor="middle" fontFamily={FUENTE} fontWeight={800} fontSize={28} fill={VERDE} opacity={0.6 + 0.4 * Math.sin(f / 4)}>● En línea</text>
    </>;
  } else if (c.tipo === "notificacion") {
    const baja = spring({ frame: f - llega, fps: 30, config: { damping: 12 } });
    pantalla = <>
      <rect x={x0} y={y0} width={ancho} height={alto} fill="#1C2340" />
      <text x={0} y={y0 + 150} textAnchor="middle" fontFamily={FUENTE} fontWeight={300} fontSize={84} fill="#fff">2:47</text>
      <text x={0} y={y0 + 190} textAnchor="middle" fontFamily={FUENTE} fontWeight={600} fontSize={22} fill="#C9CCE0">madrugada</text>
      <g transform={`translate(0 ${interpolate(baja, [0, 1], [-260, 0])})`} opacity={baja}>
        <rect x={x0 + 16} y={y0 + 230} width={ancho - 32} height={120} rx={22} fill="#F7F7FA" />
        {avatar(x0 + 58, y0 + 290, 24)}
        <text x={x0 + 96} y={y0 + 276} fontFamily={FUENTE} fontWeight={800} fontSize={23} fill="#111">{c.nombre}</text>
        {envolver(c.texto ?? "", 17).slice(0, 2).map((l, k) => <text key={k} x={x0 + 96} y={y0 + 306 + k * 26} fontFamily={FUENTE} fontWeight={500} fontSize={21} fill="#333">{l}</text>)}
      </g>
    </>;
  } else {
    pantalla = <>
      <rect x={x0} y={y0} width={ancho} height={alto} fill="#FFFFFF" />
      <circle cx={0} cy={-110} r={70} fill="#FF3B30" /><path d="M -34 -120 q 34 -30 68 0 l -10 12 q -24 -16 -48 0 Z" fill="#fff" transform="rotate(135 0 -110)" />
      <text x={0} y={10} textAnchor="middle" fontFamily={FUENTE} fontWeight={800} fontSize={32} fill="#FF3B30">Llamada perdida</text>
      <text x={0} y={56} textAnchor="middle" fontFamily={FUENTE} fontWeight={700} fontSize={30} fill="#111">{c.nombre} (3)</text>
    </>;
  }
  return (
    <g transform={`translate(${cx + vibra} ${cy}) scale(${entra}) rotate(${interpolate(entra, [0, 1], [8, 3])})`}>
      <rect x={x0 - 18} y={y0 - 18} width={ancho + 36} height={alto + 36} rx={52} fill="#15151A" stroke={TINTA} strokeWidth={6} />
      <clipPath id="pantalla-cel"><rect x={x0} y={y0} width={ancho} height={alto} rx={38} /></clipPath>
      <g clipPath="url(#pantalla-cel)">{pantalla}</g>
      <rect x={-50} y={y0 - 6} width={100} height={22} rx={11} fill="#15151A" />
    </g>
  );
};
