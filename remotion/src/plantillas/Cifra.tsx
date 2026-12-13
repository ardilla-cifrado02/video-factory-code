import { Easing, interpolate, useCurrentFrame, useVideoConfig } from "remotion";
import type { Escena } from "../tipos";
import { Emoji3D } from "../comun/Emoji3D";
import { AMARILLO, contorno, FUENTE } from "../comun/estilo";
import { TextoCinetico } from "../comun/Texto";

// Cifra: un numero grande cuenta hasta su valor con un anillo de progreso
export const Cifra: React.FC<{ e: Escena }> = ({ e }) => {
  const f = useCurrentFrame();
  const { durationInFrames: d } = useVideoConfig();
  const c = e.cifra ?? { valor: 100, sufijo: "%" };
  const t = interpolate(f, [6, d * 0.55], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp", easing: Easing.out(Easing.cubic) });
  const valor = Math.round(c.valor * t).toLocaleString("es");
  const R = 300, L = 2 * Math.PI * R;
  return (
    <>
      <TextoCinetico texto={e.texto} y={270} tam={88} />
      <svg width={760} height={760} style={{ position: "absolute", left: 160, top: 400 }}>
        <circle cx={380} cy={380} r={R} stroke="rgba(255,255,255,.15)" strokeWidth={34} fill="none" />
        <circle cx={380} cy={380} r={R} stroke={AMARILLO} strokeWidth={34} fill="none" strokeLinecap="round"
          strokeDasharray={L} strokeDashoffset={L * (1 - t)} transform="rotate(-90 380 380)" />
      </svg>
      <div style={{ position: "absolute", left: 90, right: 90, top: 780, transform: "translateY(-50%)", textAlign: "center", fontFamily: FUENTE, fontWeight: 900, fontSize: 170, color: "#fff", ...contorno(14) }}>
        {c.prefijo ?? ""}{valor}{c.sufijo ?? ""}
        {c.etiqueta && <div style={{ fontSize: 50, color: AMARILLO, ...contorno(6) }}>{c.etiqueta}</div>}
      </div>
      {e.emojis[0] && <Emoji3D src={e.emojis[0]} x={850} y={470} tam={190} desde={Math.round(d * 0.55)} />}
    </>
  );
};
