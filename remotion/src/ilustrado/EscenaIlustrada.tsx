// Compone una escena ilustrada: escenario + personajes + animales + objetos + metaforas + celular + camara.
// Todo lo que ocurre en un momento clave se sincroniza con una palabra de la narracion (ver momento.ts).
import { interpolate, random, spring } from "remotion";
import type { Ilustracion, Fila, Lado, PersonajeSpec, Reaccion } from "./tipos";
import type { Palabra } from "../tipos";
import { estadoDe } from "./acciones";
import { dibujarMuneco } from "./Muneco";
import { dibujarAnimal } from "./animales";
import { Objeto } from "./objetos";
import { escenario } from "./escenarios";
import { Globo, ReaccionIcono } from "./efectos";
import { Celular } from "./celular";
import { HILOS, Mesita, mezclarValores, minutosDe, type Valores } from "./hilos";
import { ambiente } from "./ambiente";
import { dibujarMetafora, type PosPj } from "./metaforas";
import { crearReloj } from "./momento";
import { FILAS, flick, H, ORDEN_FILA, pX, W } from "./comun";

const ANCLA = 1450;
function camara(tipo: Ilustracion["camara"], p: number, f: number) {
  switch (tipo) {
    case "acercar": return { z: interpolate(p, [0, 1], [1.0, 1.16]), pan: 0, sx: 0, sy: 0 };
    case "alejar": return { z: interpolate(p, [0, 1], [1.16, 1.0]), pan: 0, sx: 0, sy: 0 };
    case "paneo_izq": return { z: 1.12, pan: interpolate(p, [0, 1], [-70, 70]), sx: 0, sy: 0 };
    case "paneo_der": return { z: 1.12, pan: interpolate(p, [0, 1], [70, -70]), sx: 0, sy: 0 };
    case "temblor": return { z: 1.08, pan: 0, sx: (random(`tx${f}`) - 0.5) * 18, sy: (random(`ty${f}`) - 0.5) * 18 };
    default: return { z: interpolate(p, [0, 1], [1.02, 1.06]), pan: 0, sx: 0, sy: 0 };
  }
}
const capa = (c: ReturnType<typeof camara>, prof: number, hijos: React.ReactNode) => (
  <g transform={`translate(${c.sx * prof} ${c.sy * prof}) translate(${W / 2} ${ANCLA}) scale(${1 + (c.z - 1) * prof}) translate(${-W / 2 - c.pan * prof} ${-ANCLA})`}>{hijos}</g>
);
const ladoPor = (lado: Lado | undefined, x: number, hasta?: number): Lado =>
  lado ?? (hasta !== undefined ? (hasta >= x ? "der" : "izq") : x < 50 ? "der" : "izq");
const suave = (v: number) => { const c = Math.max(0, Math.min(1, v)); return c * c * (3 - 2 * c); };
const girar = ([px, py]: [number, number], [cx, cy]: [number, number], grados: number): [number, number] => {
  const a = (grados * Math.PI) / 180, dx = px - cx, dy = py - cy;
  return [cx + dx * Math.cos(a) - dy * Math.sin(a), cy + dx * Math.sin(a) + dy * Math.cos(a)];
};
const EN_PANTALLA = new Set(["mente", "contador", "multiplicar", "preguntas"]);
const TINTE: Record<string, { color: string; op: number; filtro?: string }> = {
  enamoramiento: { color: "#FF5E9A", op: 0.13 },
  duda: { color: "#4D6BFF", op: 0.15 },
  ruptura: { color: "#1E3A8A", op: 0.2, filtro: "saturate(0.3) brightness(0.85)" },
  recaida: { color: "#FF8F5E", op: 0.12, filtro: "saturate(0.65)" },
};

type Props = { ilus: Ilustracion; f: number; frames: number; boca?: number[]; palabras?: Palabra[]; narracion?: string; acento?: string; velocidad?: number };

export const EscenaIlustrada: React.FC<Props> = ({ ilus, f: fReal, frames: framesReal, boca = [], palabras = [], narracion = "", acento = "#E8344E", velocidad = 1 }) => {
  const f = Math.floor(fReal * velocidad), frames = Math.floor(framesReal * velocidad);
  const reloj = crearReloj(palabras, narracion, frames);
  const hora = ilus.hora ?? "dia";
  const p = Math.min(1, f / reloj.fin);
  const cam = camara(ilus.camara, p, f);
  const capas = escenario(ilus.escenario, hora, f);
  const amb = ilus.relleno === false ? {} : ambiente(ilus.escenario, hora, f, { clima: ilus.clima, acento });
  const voz = boca[Math.min(fReal, boca.length - 1)] ?? 0;
  const metas = ilus.metaforas ?? [];

  type Pieza = { fila: Fila; orden: number; dibujo: React.ReactNode; encima?: React.ReactNode };
  const piezas: Pieza[] = [];
  const luces: React.ReactNode[] = [];
  const puntosObj: [number, number][] = [];

  (ilus.objetos ?? []).forEach((o, i) => {
    const fila = o.fila ?? "medio", d = FILAS[fila], x = pX(o.x);
    let esc = d.escala * (o.escala ?? 1);
    // hilo conductor: estado inicial ("consumida+apagada" combina estados) y cambios sincronizados
    const def = HILOS[o.tipo];
    let valores: Valores = def ? { ...def.estados[def.inicial] } : {};
    if (def) for (const e of (o.estado ?? def.inicial).split("+")) valores = { ...valores, ...(def.estados[e.trim()] ?? {}) };
    if (o.tipo === "reloj") valores.min = minutosDe(o.texto);
    let texto = o.texto;
    for (const ps of (o.pasos ?? []).map((q) => ({ ...q, t: reloj.cuadro(q.en) })).sort((a, b) => a.t - b.t)) {
      if (f < ps.t) break;
      const k = spring({ frame: f - ps.t, fps: 30, config: { damping: 20, stiffness: 60 } });
      if (def && ps.estado) for (const e of ps.estado.split("+")) if (def.estados[e.trim()]) valores = mezclarValores(valores, def.estados[e.trim()], k);
      if (ps.texto !== undefined) { texto = ps.texto; if (o.tipo === "reloj") valores = mezclarValores(valores, { min: minutosDe(ps.texto) }, spring({ frame: f - ps.t, fps: 30, config: { damping: 26, stiffness: 30 } })); }
      if (ps.escala !== undefined) esc += (d.escala * ps.escala - esc) * suave((f - ps.t) / 14);
    }
    const pies = o.y !== undefined ? (o.y / 100) * H : d.pies;
    puntosObj.push([x, pies - 260 * esc]);
    const mov = o.tipo === "carruaje" && ilus.camara === "temblor" ? f : 0;
    const mesa = o.variante === "mesa";
    const dibujo = def
      ? <g>{mesa && <Mesita />}<g transform={mesa ? "translate(0 -210)" : undefined}>{def.dibujar(valores, { f, acento, noche: hora === "noche", texto, variante: o.variante })}</g></g>
      : <Objeto tipo={o.tipo} f={f} texto={texto} movimiento={mov} variante={o.variante} noche={hora === "noche"} />;
    piezas.push({ fila, orden: pies + i * 0.01, dibujo: <g key={`o${i}`} transform={`translate(${x} ${pies}) scale(${esc * (o.lado === "izq" ? -1 : 1)} ${esc})`}>{dibujo}</g> });
    if (o.tipo === "fogata") luces.push(<circle key={`l${i}`} cx={x} cy={pies - 100 * esc} r={760 * esc} fill="url(#luz-fuego)" opacity={(hora === "noche" ? 0.95 : 0.45) * flick(f, i)} />);
  });

  (ilus.animales ?? []).forEach((a, i) => {
    const fila = a.fila ?? "frente", d = FILAS[fila];
    const x = a.hastaX !== undefined ? interpolate(p, [0, 1], [pX(a.x), pX(a.hastaX)]) : pX(a.x);
    const lado = ladoPor(a.lado, a.x, a.hastaX);
    const r = dibujarAnimal(a.tipo, a.accion ?? (a.hastaX !== undefined ? "correr" : "quieto"), f, i * 1.7, 0);
    const esc = d.escala * r.escala * (a.escala ?? 1) * 0.8;
    piezas.push({ fila, orden: d.pies + 0.5 + i * 0.01, dibujo: <g key={`a${i}`} transform={`translate(${x + r.dx} ${d.pies + r.dy * esc}) scale(${esc * (lado === "izq" ? 1 : -1)} ${esc})`}>{r.dibujo}</g>,
      encima: a.reaccion ? <ReaccionIcono key={`ar${i}`} tipo={a.reaccion} x={x} y={d.pies - 260 * esc} f={f} desde={reloj.cuadro(a.reaccionEn, 0.3)} escala={esc * 1.2} /> : null });
  });

  const pjs: PosPj[] = [];
  (ilus.personajes ?? []).forEach((pj0, i) => {
    // aplica los pasos sincronizados (accion, expresion, posicion, tamano, reaccion, dialogo)
    const pj: PersonajeSpec = { ...pj0 };
    let xp = pj0.x, escP = pj0.escala ?? 1;
    let reac: { tipo?: Reaccion; desde: number } = { tipo: pj0.reaccion ?? (pj0.accion === "dormido" ? "zzz" : undefined), desde: reloj.cuadro(pj0.reaccionEn, pj0.accion === "dormido" ? 0 : 0.35) };
    let dlg = { texto: pj0.dialogo, desde: reloj.cuadro(pj0.dialogoEn, 0.12) };
    for (const ps of (pj0.pasos ?? []).map((q) => ({ ...q, t: reloj.cuadro(q.en) })).sort((a, b) => a.t - b.t)) {
      if (f < ps.t) break;
      const k = suave((f - ps.t) / 12);
      if (ps.x !== undefined) xp += (ps.x - xp) * k;
      if (ps.escala !== undefined) escP += (ps.escala - escP) * k;
      if (ps.accion) pj.accion = ps.accion;
      if (ps.expresion) pj.expresion = ps.expresion;
      if (ps.enMano !== undefined) pj.enMano = ps.enMano ?? undefined;
      if (ps.lado) pj.lado = ps.lado;
      if (ps.reaccion) reac = { tipo: ps.reaccion, desde: ps.t };
      if (ps.dialogo) dlg = { texto: ps.dialogo, desde: ps.t };
    }
    const fila = pj.fila ?? "medio", d = FILAS[fila], esc = d.escala * escP;
    const x = pj.hastaX !== undefined ? interpolate(p, [0, 1], [pX(xp), pX(pj.hastaX)]) : pX(xp);
    const habla = pj.habla ?? pj.accion === "hablar";
    const e = estadoDe(pj.accion, f + i * 7, habla ? voz : 0);
    if (pj.expresion) e.cejas = pj.expresion;
    if (!habla && pj.accion !== "dormido" && pj.accion !== "asustado" && pj.accion !== "celebrar") e.boca = 0;
    if (pj.accion !== "dormido" && (f + i * 17) % 64 < 4) e.ojos = "cerrados";
    const lado = ladoPor(pj.lado, pj.x, pj.hastaX);
    const m = dibujarMuneco({ ...pj, lado }, e, f, x, d.pies, esc);
    // caer / caido: el cuerpo gira hasta quedar tumbado en el piso
    const caer = metas.find((mt) => mt.tipo === "caer" && (mt.objetivo ?? 0) === i);
    const tumbado = pj.accion === "caido" ? 1 : caer ? spring({ frame: f - reloj.cuadro(caer.en, 0.3), fps: 30, config: { damping: 9, stiffness: 120 } }) : 0;
    const giro = -m.lado * 88 * tumbado;
    const cabeza = girar(m.cabeza, [x, d.pies], giro);
    const alza = 46 * esc * Math.min(1, tumbado);
    pjs.push({ x, pies: d.pies, esc, cabeza: [cabeza[0], cabeza[1] - alza], lado: m.lado, spec: pj });
    if (pj.accion === "sentado") piezas.push({ fila, orden: d.pies + i * 0.01 - 0.005, dibujo: <g key={`s${i}`} transform={`translate(${x} ${d.pies}) scale(${esc * 0.78})`}><Objeto tipo="roca" f={f} /></g> });
    piezas.push({ fila, orden: d.pies + i * 0.01, dibujo: <g key={`p${i}`} transform={`translate(0 ${-alza}) rotate(${giro} ${x} ${d.pies})`}>{m.dibujo}</g>, encima: <g key={`pe${i}`}>
      {reac.tipo && <ReaccionIcono tipo={reac.tipo} x={cabeza[0] + (reac.tipo === "zzz" ? 0 : m.lado * 20)} y={cabeza[1] - alza - 110 * esc} f={f} desde={reac.desde} escala={esc} />}
      {dlg.texto && <Globo texto={dlg.texto} x={cabeza[0]} y={cabeza[1] - alza - 80 * esc} f={f} desde={dlg.desde} lado={m.lado} />}
    </g> });
  });

  const ctx = { f, reloj, pjs, acento };
  const dibMetas = metas.map((mt, i) => ({ ...dibujarMetafora(mt, i, ctx), pantalla: EN_PANTALLA.has(mt.tipo) }));

  const tinte = ilus.emocion ? TINTE[ilus.emocion] : undefined;
  const filtro = ilus.animo === "triste" ? "saturate(0.22) brightness(0.82)" : tinte?.filtro;
  const clima = ilus.clima === "lluvia"
    ? <g>{Array.from({ length: 110 }, (_, i) => { const x = random(`lx${i}`) * (W + 300) - 150, v = 46 + random(`lv${i}`) * 20, y = ((random(`ly${i}`) * H + f * v) % (H + 200)) - 100; return <path key={i} d={`M ${x} ${y} l -14 46`} stroke="#BFD7F2" strokeWidth={3} opacity={0.55} />; })}<rect width={W} height={H} fill="#0B1433" opacity={0.18} /></g>
    : ilus.clima === "nieve" ? <g>{Array.from({ length: 80 }, (_, i) => { const y = ((random(`ny${i}`) * H + f * (3 + random(`nv${i}`) * 3)) % H); return <circle key={i} cx={random(`nx${i}`) * W + Math.sin(f / 20 + i) * 20} cy={y} r={4 + random(`nr${i}`) * 5} fill="#fff" opacity={0.85} />; })}</g> : null;
  const particulas = ilus.particulas ? <g>{Array.from({ length: 26 }, (_, i) => {
    const v = 2.5 + random(`pv${i}`) * 3, y = ((random(`py${i}`) * H + f * v) % (H + 100)) - 50, x = random(`px${i}`) * W + Math.sin(f / 25 + i) * 40, g = f * (2 + i % 5) + i * 40;
    return <g key={i} transform={`translate(${x} ${y}) rotate(${g})`}>{ilus.particulas === "petalos" ? <ellipse rx={16} ry={9} fill={acento} stroke="#5E0F1C" strokeWidth={2} /> : ilus.particulas === "corazones" ? <path d="M 0 10 C -24 -8 -16 -28 0 -16 C 16 -28 24 -8 0 10 Z" fill={acento} /> : <path d="M 0 -12 L 4 -4 L 12 0 L 4 4 L 0 12 L -4 4 L -12 0 L -4 -4 Z" fill="#FFE66D" />}</g>;
  })}</g> : null;
  piezas.sort((a, b) => ORDEN_FILA[a.fila] - ORDEN_FILA[b.fila] || a.orden - b.orden);

  // foco: la camara se acerca a lo importante y el resto se oscurece
  let focoT = "", focoS = 0, focoC: [number, number] = [W / 2, H / 2];
  const celX = ((ilus.celular?.x ?? 60) / 100) * W;
  if (ilus.foco) {
    const [tipo, n] = ilus.foco.objetivo.split(":"), idx = Number(n) || 0;
    const t: [number, number] = tipo === "personaje" && pjs[idx] ? [pjs[idx].x, pjs[idx].pies - 230 * pjs[idx].esc]
      : tipo === "objeto" && puntosObj[idx] ? puntosObj[idx] : tipo === "celular" ? [celX, 1080] : tipo === "metafora" && dibMetas[idx] ? dibMetas[idx].punto : [W / 2, H / 2];
    const t0 = reloj.cuadro(ilus.foco.en, 0.3), t1 = ilus.foco.fin !== undefined ? reloj.cuadro(ilus.foco.fin, 0.8) : Infinity;
    focoS = spring({ frame: f - t0, fps: 30, config: { damping: 18, stiffness: 90 } }) * (f >= t1 ? 1 - spring({ frame: f - t1, fps: 30, config: { damping: 18 } }) : 1);
    if (tipo === "celular") focoC = t; // el celular va fuera de la camara: solo se oscurece el resto
    else {
      // con celular en pantalla, lo enfocado se queda a la izquierda para no quedar tapado
      const k = ilus.foco.zoom ?? 1.35, C: [number, number] = [ilus.celular ? W * 0.3 : W / 2, H * 0.55];
      const esc = 1 - focoS + focoS * k;
      focoT = `translate(${focoS * (C[0] - k * t[0])} ${focoS * (C[1] - k * t[1])}) scale(${esc})`;
      focoC = [t[0] * esc + focoS * (C[0] - k * t[0]), t[1] * esc + focoS * (C[1] - k * t[1])];
    }
  }
  const tx = ilus.texto;
  const txT = tx ? reloj.cuadro(tx.en, 0.15) : 0, txS = tx ? spring({ frame: f - txT, fps: 30, config: { damping: 10, stiffness: 170 } }) : 0;
  const lineasTx = tx ? tx.texto.split(" ").reduce<string[]>((ls, w) => { const u = ls[ls.length - 1]; if (u && (u + " " + w).length <= 13) ls[ls.length - 1] = u + " " + w; else ls.push(w); return ls; }, []) : [];
  return (
    <svg viewBox={`0 0 ${W} ${H}`} width={W} height={H} style={{ position: "absolute", inset: 0 }}>
      <defs>
        <radialGradient id="luz-fuego"><stop offset="0" stopColor="#FF9A3C" stopOpacity="0.7" /><stop offset="0.45" stopColor="#E8501F" stopOpacity="0.2" /><stop offset="1" stopColor="#E8501F" stopOpacity="0" /></radialGradient>
        <radialGradient id="luz-ambar"><stop offset="0" stopColor="#FFC56B" stopOpacity="0.55" /><stop offset="0.5" stopColor="#FF9F43" stopOpacity="0.15" /><stop offset="1" stopColor="#FF9F43" stopOpacity="0" /></radialGradient>
        <radialGradient id="vineta" cx="0.5" cy="0.6" r="0.8"><stop offset="0.6" stopColor="#000" stopOpacity="0" /><stop offset="1" stopColor="#000" stopOpacity={hora === "noche" ? 0.6 : 0.3} /></radialGradient>
        <radialGradient id="foco" gradientUnits="userSpaceOnUse" cx={focoC[0]} cy={focoC[1]} r={620}><stop offset="0.35" stopColor="#000" stopOpacity="0" /><stop offset="1" stopColor="#000" stopOpacity="0.85" /></radialGradient>
      </defs>
      <g transform={focoT || undefined}>
        <g style={filtro ? { filter: filtro } : undefined}>
          {capa(cam, 0.1, <>{capas.cielo}{amb.pared}</>)}
          {capa(cam, 0.35, capas.lejos)}
          {capa(cam, 0.65, capas.medio)}
          {capa(cam, 1, <>{capas.suelo}{amb.fondo}{luces}{piezas.map((x) => x.dibujo)}{dibMetas.filter((d) => !d.pantalla).map((d) => d.dibujo)}{piezas.map((x) => x.encima)}</>)}
        </g>
        {amb.frente}
        {particulas}
        {clima}
      </g>
      {tinte && <rect width={W} height={H} fill={tinte.color} opacity={tinte.op} />}
      <rect width={W} height={H} fill="url(#vineta)" />
      {focoS > 0.01 && <rect width={W} height={H} fill="url(#foco)" opacity={focoS * 0.75} />}
      {ilus.celular && <Celular c={ilus.celular} f={f} frames={frames} reloj={reloj} />}
      {dibMetas.filter((d) => d.pantalla).map((d) => d.dibujo)}
      {tx && f >= txT && lineasTx.map((l, i) => { const tam = Math.min(116, 1500 / Math.max(...lineasTx.map((x) => x.length))), y = (tx.y ?? 480) + i * tam * 1.05; return (
        <text key={i} x={W / 2} y={y} textAnchor="middle" fontFamily="Montserrat, Arial" fontWeight={900} fontSize={tam}
          fill="#fff" stroke="#111" strokeWidth={tam * 0.15} paintOrder="stroke" transform={`translate(${W / 2} ${y}) scale(${txS}) translate(${-W / 2} ${-y})`}
          style={{ filter: `drop-shadow(0 0 18px ${acento})` }}>{l.toUpperCase()}</text>
      ); })}
    </svg>
  );
};
