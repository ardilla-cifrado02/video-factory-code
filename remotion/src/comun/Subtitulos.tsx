import { AbsoluteFill, interpolate, spring, useCurrentFrame, useVideoConfig } from "remotion";
import type { Escena } from "../tipos";
import { AMARILLO, ANCHO, contorno, FUENTE, ZONA } from "./estilo";
import { palabrasDe } from "./tiempo";

// Subtitulos tipo karaoke: grupos de hasta 3 palabras, la palabra que suena se resalta y salta
export const Subtitulos: React.FC<{ escena: Escena; arriba?: number; estilo?: "karaoke" | "cursiva" }> = ({ escena, arriba = ZONA.subtitulos, estilo = "karaoke" }) => {
  const cursiva = estilo === "cursiva";
  const f = useCurrentFrame();
  const { fps } = useVideoConfig();
  const t = f / fps;
  const ps = palabrasDe(escena);
  const grupos: (typeof ps)[] = [];
  for (const p of ps) {
    const g = grupos[grupos.length - 1];
    const corta = g && (g.length >= (cursiva ? 2 : 3) || /[.,!?;:]$/.test(g[g.length - 1].p) || p.ini - g[g.length - 1].fin > 0.45);
    if (!g || corta) grupos.push([p]); else g.push(p);
  }
  const actual = grupos.find((g, i) => t >= g[0].ini - 0.05 && t < (grupos[i + 1]?.[0].ini ?? g[g.length - 1].fin + 0.6) - 0.05);
  if (!actual) return null;
  const entra = spring({ frame: f - Math.round(actual[0].ini * fps), fps, config: { damping: 14, stiffness: 220 } });
  return (
    <AbsoluteFill style={{ top: arriba, height: 260, justifyContent: "center", alignItems: "center", padding: `0 ${ZONA.izq}px` }}>
      <div style={{
        display: "flex", flexWrap: "wrap", justifyContent: "center", gap: "6px 30px", maxWidth: ANCHO - ZONA.izq * 2,
        transform: `scale(${interpolate(entra, [0, 1], [0.85, 1])})`, opacity: entra,
      }}>
        {actual.map((p, i) => {
          const activa = t >= p.ini - 0.03 && t < p.fin + 0.08;
          return (
            <span key={i} style={{
              ...(cursiva
                ? { fontFamily: FUENTE, fontWeight: 700, fontStyle: "italic" as const, fontSize: 66, lineHeight: 1.1, color: "#fff", display: "inline-block", opacity: activa ? 1 : 0.85, textShadow: "0 3px 10px rgba(0,0,0,.85), 0 0 2px #000" }
                : { fontFamily: FUENTE, fontWeight: 900, fontSize: 80, lineHeight: 1.1, textTransform: "uppercase" as const, color: activa ? AMARILLO : "#fff", transform: `translateY(${activa ? -8 : 0}px)`, display: "inline-block", ...contorno(12) }),
            }}>{p.p.replace(/[.,;:]$/, "")}</span>
          );
        })}
      </div>
    </AbsoluteFill>
  );
};
