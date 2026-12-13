import { AbsoluteFill, interpolate, interpolateColors, useCurrentFrame } from "remotion";
import type { Tono } from "../tipos";
import { TONOS } from "./estilo";

// Fondo degradado con manchas de luz que se mueven despacio (sin filtros caros: solo gradientes)
export const Fondo: React.FC<{ tono?: Tono; hacia?: Tono; progreso?: number }> = ({ tono = "oscuro", hacia, progreso = 0 }) => {
  const f = useCurrentFrame();
  const t1 = TONOS[tono];
  const t2 = TONOS[hacia ?? tono];
  const mez = (k: "a" | "b" | "luz") => interpolateColors(progreso, [0, 1], [t1[k], t2[k]]);
  const mancha = (x: number, y: number, r: number, color: string, op: number) => (
    <div style={{
      position: "absolute", left: x - r, top: y - r, width: r * 2, height: r * 2, borderRadius: "50%",
      background: `radial-gradient(circle, ${color} 0%, transparent 65%)`, opacity: op,
    }} />
  );
  return (
    <AbsoluteFill style={{ background: `linear-gradient(165deg, ${mez("a")} 0%, ${mez("b")} 120%)`, overflow: "hidden" }}>
      {mancha(250 + Math.sin(f / 45) * 120, 420 + Math.cos(f / 60) * 90, 520, mez("luz"), 0.35)}
      {mancha(850 + Math.cos(f / 50) * 110, 1250 + Math.sin(f / 40) * 140, 600, mez("b"), 0.45)}
      {mancha(540 + Math.sin(f / 70) * 200, 1750, 450, mez("luz"), 0.2)}
      <AbsoluteFill style={{
        background: "radial-gradient(ellipse at center, transparent 55%, rgba(0,0,0,.55) 100%)",
        opacity: interpolate(f, [0, 10], [0.6, 1], { extrapolateRight: "clamp" }),
      }} />
    </AbsoluteFill>
  );
};
