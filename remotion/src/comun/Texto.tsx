import { interpolate, spring, useCurrentFrame, useVideoConfig } from "remotion";
import { ANCHO, contorno, FUENTE, ZONA } from "./estilo";

// Titular cinético: cada palabra entra con un salto, una tras otra
export const TextoCinetico: React.FC<{
  texto: string; y: number; tam?: number; desde?: number; paso?: number; color?: string; resaltar?: string; colorResalte?: string;
}> = ({ texto, y, tam = 110, desde = 0, paso = 4, color = "#fff", resaltar, colorResalte = "#FFD84D" }) => {
  const f = useCurrentFrame();
  const { fps } = useVideoConfig();
  const palabras = texto.split(/\s+/).filter(Boolean);
  return (
    <div style={{
      position: "absolute", left: ZONA.izq, width: ANCHO - ZONA.izq * 2, top: y, display: "flex", flexWrap: "wrap",
      justifyContent: "center", gap: `0 ${tam * 0.28}px`, transform: "translateY(-50%)",
    }}>
      {palabras.map((p, i) => {
        const s = spring({ frame: f - desde - i * paso, fps, config: { damping: 11, stiffness: 170 } });
        const marcada = resaltar && p.toLowerCase().includes(resaltar.toLowerCase());
        return (
          <span key={i} style={{
            fontFamily: FUENTE, fontWeight: 900, fontSize: tam, lineHeight: 1.08, color: marcada ? colorResalte : color,
            display: "inline-block", opacity: Math.min(1, s * 1.5),
            transform: `translateY(${interpolate(s, [0, 1], [tam * 0.6, 0])}px) scale(${interpolate(s, [0, 1], [0.6, 1])})`,
            ...contorno(Math.round(tam / 9)),
          }}>{p}</span>
        );
      })}
    </div>
  );
};
