import { interpolate, spring, useCurrentFrame, useVideoConfig } from "remotion";
import type { Escena } from "../tipos";
import { FUENTE } from "../comun/estilo";
import { Ecualizador, Vinilo } from "../comun/Disco";

// Gancho del nicho "explicando canciones": hoy te explico + titulo en neon + artista
export const HoyTeExplico: React.FC<{ e: Escena }> = ({ e }) => {
  const f = useCurrentFrame();
  const { fps } = useVideoConfig();
  const c = e.cancion ?? { titulo: e.texto, artista: "" };
  const color = c.color ?? "#39FF88";
  const t1 = spring({ frame: f - 2, fps, config: { damping: 14 } });
  const inicioTitulo = Math.round(e.frames * 0.32);
  const letras = c.titulo.split("");
  const art = spring({ frame: f - inicioTitulo - letras.length * 2 - 4, fps, config: { damping: 14 } });
  return (
    <>
      <Vinilo x={540} y={1720} r={300} color={color} />
      <div style={{ position: "absolute", left: 0, right: 0, top: 560, textAlign: "center", fontFamily: FUENTE, fontStyle: "italic", fontWeight: 800, fontSize: 84, color: "#fff", opacity: t1, transform: `translateY(${interpolate(t1, [0, 1], [40, 0])}px)`, textShadow: "0 8px 24px rgba(0,0,0,.6)" }}>
        {e.texto || "hoy te explico"}
      </div>
      <div style={{ position: "absolute", left: 60, right: 60, top: 690, textAlign: "center", fontFamily: FUENTE, fontWeight: 900, fontSize: c.titulo.length > 14 ? 120 : 160, lineHeight: 1, color, textShadow: `0 0 30px ${color}, 0 0 60px ${color}88, 0 10px 30px rgba(0,0,0,.6)` }}>
        {c.titulo.split(" ").map((palabra, w, todas) => {
          const antes = todas.slice(0, w).join(" ").length + (w ? 1 : 0);
          return <span key={w} style={{ display: "inline-block", whiteSpace: "nowrap", margin: "0 0.18em" }}>{palabra.split("").map((l, i) => {
            const s = spring({ frame: f - inicioTitulo - (antes + i) * 2, fps, config: { damping: 9, stiffness: 180 } });
            return <span key={i} style={{ display: "inline-block", opacity: s, transform: `scale(${interpolate(s, [0, 1], [2.2, 1])})` }}>{l}</span>;
          })}</span>;
        })}
      </div>
      <div style={{ position: "absolute", left: 0, right: 0, top: c.titulo.length > 14 ? 970 : 900, textAlign: "center", fontFamily: FUENTE, fontWeight: 800, fontSize: 60, color: "#fff", opacity: art, transform: `translateY(${interpolate(art, [0, 1], [30, 0])}px)` }}>{c.artista}</div>
      <Ecualizador y={1080} boca={e.boca} color={color} />
    </>
  );
};
