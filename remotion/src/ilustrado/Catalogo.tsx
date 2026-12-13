// Catalogos visuales (stills) para revisar vestuarios, animales y escenarios.
import { AbsoluteFill } from "remotion";
import { ANIMALES, ESCENARIOS, VESTUARIOS, type Accion, type Hora } from "./tipos";
import { estadoDe } from "./acciones";
import { dibujarMuneco } from "./Muneco";
import { dibujarAnimal } from "./animales";
import { EscenaIlustrada } from "./EscenaIlustrada";

const Etiqueta: React.FC<{ x: number; y: number; t: string }> = ({ x, y, t }) => (
  <text x={x} y={y} textAnchor="middle" fontFamily="Montserrat, Arial" fontWeight={800} fontSize={34} fill="#fff" stroke="#111" strokeWidth={6} paintOrder="stroke">{t}</text>
);
const ACC: Accion[] = ["quieto", "saludar", "senalar", "hablar", "celebrar", "pensar", "brazos_cruzados", "caminar", "asustado", "quieto", "saludar", "senalar", "hablar", "celebrar", "pensar", "correr"];

export const CatalogoPersonajes: React.FC = () => (
  <AbsoluteFill style={{ background: "linear-gradient(#5DB7EC,#CFEFFF)" }}>
    <svg viewBox="0 0 1080 1920" width={1080} height={1920}>
      {VESTUARIOS.map((v, i) => {
        const col = i % 4, fila = Math.floor(i / 4), x = 135 + col * 270, pies = 400 + fila * 450;
        const e = estadoDe(ACC[i], 20, 0);
        return <g key={v}><ellipse cx={x} cy={pies} rx={90} ry={14} fill="#000" opacity={0.15} />{dibujarMuneco({ vestuario: v, accion: ACC[i], x: 0, lado: "der", enMano: v === "caballero" ? "espada" : v === "explorador" ? "antorcha" : v === "rey" ? "pergamino" : undefined }, e, 20, x, pies, 0.62).dibujo}<Etiqueta x={x} y={pies + 50} t={v} /></g>;
      })}
    </svg>
  </AbsoluteFill>
);

export const CatalogoAnimales: React.FC = () => (
  <AbsoluteFill style={{ background: "linear-gradient(#9fd28a,#5e8a38)" }}>
    <svg viewBox="0 0 1080 1920" width={1080} height={1920}>
      {ANIMALES.map((a, i) => {
        const col = i % 3, fila = Math.floor(i / 3), x = 190 + col * 350, pies = 420 + fila * 440;
        const r = dibujarAnimal(a, "quieto", 10, i, 0);
        const esc = 0.75 * r.escala * (a === "caballo" ? 0.62 : a === "vaca" ? 0.8 : 1);
        return <g key={a}><g transform={`translate(${x} ${pies}) scale(${esc})`}>{r.dibujo}</g><Etiqueta x={x} y={pies + 50} t={a} /></g>;
      })}
    </svg>
  </AbsoluteFill>
);

export const CatalogoEscenarios: React.FC = () => {
  const horas: Hora[] = ["dia", "atardecer", "noche", "dia", "noche", "atardecer", "dia", "noche", "noche", "noche", "noche", "atardecer"];
  return (
    <AbsoluteFill style={{ background: "#111" }}>
      {ESCENARIOS.map((esc, i) => (
        <div key={esc} style={{ width: 360, height: 480, position: "absolute", left: (i % 3) * 360, top: Math.floor(i / 3) * 480, overflow: "hidden" }}>
          <div style={{ width: 1080, height: 1920, transform: "translate(45px, 0) scale(0.25)", transformOrigin: "0 0", position: "absolute" }}>
            <EscenaIlustrada ilus={{ escenario: esc, hora: horas[i] }} f={30} frames={90} />
          </div>
          <div style={{ position: "absolute", bottom: 10, width: "100%", textAlign: "center", color: "#fff", fontFamily: "Montserrat, Arial", fontWeight: 800, fontSize: 26, textShadow: "0 2px 6px #000" }}>{esc} · {horas[i]}</div>
        </div>
      ))}
    </AbsoluteFill>
  );
};

// Hilos conductores en cada estado (para revisar que cada cambio se lea a simple vista)
import { HILOS, minutosDe } from "./hilos";
export const CatalogoHilos: React.FC = () => {
  const filas: [string, string[], string?][] = [
    ["rosa", ["capullo", "florecida", "espinas", "deshojada", "marchita", "renace"]],
    ["vela", ["nueva", "mitad", "consumida", "consumida+apagada"]],
    ["foto", ["juntos", "rota", "sola", "boca_abajo"]],
    ["taza", ["caliente", "fria", "vacia"]],
    ["planta", ["brote", "viva", "florecida", "mustia", "seca", "renace"]],
    ["globo", ["inflado", "desinflado"]],
    ["reloj", ["3:00", "3:47"], ""], ["reloj", ["3:00", "4:12"], "digital"],
  ];
  return (
    <AbsoluteFill style={{ background: "#2A2F45" }}>
      <svg viewBox="0 0 1080 1920" width={1080} height={1920}>
        <defs><radialGradient id="luz-ambar"><stop offset="0" stopColor="#FFC56B" stopOpacity="0.55" /><stop offset="1" stopColor="#FF9F43" stopOpacity="0" /></radialGradient></defs>
        {filas.map(([tipo, estados, variante], fi) => estados.map((e, i) => {
          const def = HILOS[tipo];
          let v = { ...def.estados[def.inicial] };
          if (tipo === "reloj") v = { min: minutosDe(e) }; else for (const p of e.split("+")) v = { ...v, ...def.estados[p] };
          const fila = fi < 6 ? fi : 6, col = fi === 7 ? i + 3 : i, x = 95 + col * 178, y = 250 + fila * 255;
          return <g key={`${fi}-${i}`}><g transform={`translate(${x} ${y}) scale(${tipo === "globo" ? 0.4 : tipo === "rosa" ? 0.42 : 0.6})`}>{def.dibujar(v, { f: 20, acento: "#E8344E", noche: true, variante })}</g>
            <text x={x} y={y + 36} textAnchor="middle" fontFamily="Montserrat, Arial" fontWeight={700} fontSize={22} fill="#fff">{tipo === "reloj" ? `${variante || "pared"} ${e}` : `${e}`}</text></g>;
        }))}
      </svg>
    </AbsoluteFill>
  );
};
