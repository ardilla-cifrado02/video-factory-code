import { AbsoluteFill, interpolate, random, spring, useCurrentFrame, useVideoConfig, Img, staticFile } from "remotion";
import type { Escena } from "../tipos";
import { contorno, FUENTE } from "../comun/estilo";
import { frameDe } from "../comun/tiempo";

// Impacto: algo cae y rebota; al tocar el suelo la pantalla se sacude y el texto golpea en grande
export const Impacto: React.FC<{ e: Escena }> = ({ e }) => {
  const f = useCurrentFrame();
  const { fps } = useVideoConfig();
  const caida = spring({ frame: f - 4, fps, config: { damping: 7, stiffness: 120, mass: 1.1 } });
  const y = Math.min(900, interpolate(caida, [0, 1], [-300, 900])); // el exceso del resorte se convierte en rebote hacia arriba
  const toque = 4 + Math.round(fps * 0.38);
  const sacude = f >= toque && f < toque + 10 ? (random(`s${f}`) - 0.5) * 34 : 0;
  const larga = e.texto.split(/\s+/).sort((a, b) => b.length - a.length)[0] ?? "";
  const golpe = frameDe(e, larga, Math.round(e.frames * 0.5)) - 4;
  const g = spring({ frame: f - golpe, fps, config: { damping: 10, stiffness: 200 } });
  const flash = f < golpe ? 0 : interpolate(f, [golpe, golpe + 6], [0.45, 0], { extrapolateRight: "clamp" });
  const aplasta = f >= toque && f < toque + 6 ? 0.82 : 1;
  return (
    <AbsoluteFill style={{ transform: `translate(${sacude}px, ${sacude * 0.6}px)` }}>
      <div style={{ position: "absolute", left: 540 - 170, top: 1080, width: 340, height: 50, borderRadius: "50%", background: "rgba(0,0,0,.35)", transform: `scale(${interpolate(y, [-300, 900], [0.3, 1])})` }} />
      <div style={{ position: "absolute", left: 540 - 150, top: y - 150 + 90, width: 300, height: 300, transform: `scaleY(${aplasta})`, transformOrigin: "bottom" }}>
        {e.emojis[0]
          ? <Img src={staticFile(e.emojis[0])} style={{ width: 300, height: 300 }} />
          : <div style={{ width: 300, height: 300, borderRadius: "50%", background: "radial-gradient(circle at 35% 30%, #FFE36E, #F59E0B)" }} />}
      </div>
      {f >= golpe && (
        <div style={{
          position: "absolute", left: 90, right: 90, top: 520, textAlign: "center", fontFamily: FUENTE, fontWeight: 900, fontSize: 130,
          lineHeight: 1.05, color: "#fff", transform: `translateY(-50%) scale(${interpolate(g, [0, 1], [2.6, 1])}) rotate(${interpolate(g, [0, 1], [-8, -2])}deg)`,
          opacity: Math.min(1, g * 2), ...contorno(14),
        }}>{e.texto}</div>
      )}
      <AbsoluteFill style={{ background: "#fff", opacity: flash }} />
    </AbsoluteFill>
  );
};
