import { interpolate, spring, useCurrentFrame, useVideoConfig } from "remotion";
import type { Escena } from "../tipos";
import { Emoji3D } from "../comun/Emoji3D";
import { contorno, FUENTE, TONOS } from "../comun/estilo";

// Revelacion: la frase crece al centro con un pulso suave y ondas de luz (el fondo pasa de oscuro a calido)
export const Revelacion: React.FC<{ e: Escena }> = ({ e }) => {
  const f = useCurrentFrame();
  const { fps } = useVideoConfig();
  const s = spring({ frame: f - 6, fps, config: { damping: 18, stiffness: 60 } });
  const pulso = 1 + Math.sin(f / 9) * 0.03;
  return (
    <>
      {[0, 1, 2].map((i) => {
        const t = ((f + i * 25) % 75) / 75;
        return <div key={i} style={{
          position: "absolute", left: 540, top: 700, width: 900, height: 900, borderRadius: "50%",
          border: `6px solid ${TONOS.calido.acento}`, opacity: (1 - t) * 0.5 * s, transform: `translate(-50%,-50%) scale(${0.2 + t})`,
        }} />;
      })}
      <div style={{
        position: "absolute", left: 90, right: 90, top: 700, textAlign: "center", fontFamily: FUENTE, fontWeight: 900,
        fontSize: 140, lineHeight: 1.05, color: "#fff", transform: `translateY(-50%) scale(${interpolate(s, [0, 1], [0.35, 1]) * pulso})`,
        opacity: s, ...contorno(14),
      }}>{e.texto}</div>
      {e.emojis[0] && <Emoji3D src={e.emojis[0]} x={540} y={1030} tam={260} desde={Math.round(e.frames * 0.35)} />}
    </>
  );
};
