import { interpolate, spring, useCurrentFrame, useVideoConfig } from "remotion";
import type { Escena } from "../tipos";
import { FUENTE } from "../comun/estilo";
import { Ecualizador, Vinilo } from "../comun/Disco";

// Cierre: tarjeta con la cancion, de que trata y la pregunta para comentarios
export const TarjetaCancion: React.FC<{ e: Escena }> = ({ e }) => {
  const f = useCurrentFrame();
  const { fps } = useVideoConfig();
  const c = e.cancion ?? { titulo: e.texto, artista: "" };
  const color = c.color ?? "#39FF88";
  const s = (d: number) => spring({ frame: f - d, fps, config: { damping: 14 } });
  const aparece = (d: number) => ({ opacity: s(d), transform: `translateY(${interpolate(s(d), [0, 1], [30, 0])}px)` });
  return (
    <>
      <Vinilo x={540} y={470} r={200 * (1 + Math.sin(f / 10) * 0.02)} color={color} />
      <div style={{ position: "absolute", left: 0, right: 0, top: 720, textAlign: "center", fontFamily: FUENTE, fontWeight: 600, fontSize: 40, color: "#C9CCE0", ...aparece(4) }}>Esta historia es</div>
      <div style={{ position: "absolute", left: 60, right: 60, top: 780, textAlign: "center", fontFamily: FUENTE, fontWeight: 900, fontSize: c.titulo.length > 14 ? 96 : 120, lineHeight: 1.05, color: "#fff", ...aparece(8) }}>{c.titulo}</div>
      <div style={{ position: "absolute", left: 0, right: 0, top: c.titulo.length > 14 ? 1010 : 920, textAlign: "center", fontFamily: FUENTE, fontWeight: 800, fontSize: 52, color, textShadow: `0 0 20px ${color}88`, ...aparece(12) }}>{c.artista}</div>
      {c.resumen && (
        <div style={{ position: "absolute", left: 110, right: 110, top: 1110, padding: "30px 40px", borderRadius: 30, background: "rgba(255,255,255,.08)", border: "2px solid rgba(255,255,255,.18)", textAlign: "center", fontFamily: FUENTE, ...aparece(18) }}>
          <div style={{ fontWeight: 800, fontSize: 40, color, marginBottom: 12 }}>¿De qué trata?</div>
          <div style={{ fontWeight: 600, fontSize: 38, color: "#fff", lineHeight: 1.3 }}>{c.resumen}</div>
        </div>
      )}
      {c.pregunta && <div style={{ position: "absolute", left: 80, right: 80, top: 1480, textAlign: "center", fontFamily: FUENTE, fontWeight: 900, fontSize: 62, color: "#fff", ...aparece(Math.round(e.frames * 0.3)) }}>{c.pregunta}</div>}
      <Ecualizador y={1640} boca={e.boca} color={color} barras={20} />
    </>
  );
};
