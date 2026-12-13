import { Img, interpolate, spring, staticFile, useCurrentFrame, useVideoConfig } from "remotion";

// Emoji 3D que entra con rebote y luego flota
export const Emoji3D: React.FC<{
  src: string; x: number; y: number; tam?: number; desde?: number; giro?: number; flotar?: boolean;
}> = ({ src, x, y, tam = 300, desde = 0, giro = -12, flotar = true }) => {
  const f = useCurrentFrame();
  const { fps } = useVideoConfig();
  const s = spring({ frame: f - desde, fps, config: { damping: 9, stiffness: 140, mass: 0.8 } });
  if (f < desde) return null;
  const flot = flotar ? Math.sin((f - desde) / 14) * 14 : 0;
  const rot = interpolate(s, [0, 1], [giro, 0]) + (flotar ? Math.sin((f - desde) / 22) * 4 : 0);
  return (
    <Img src={staticFile(src)} style={{
      position: "absolute", left: x - tam / 2, top: y - tam / 2 + flot, width: tam, height: tam,
      transform: `scale(${s}) rotate(${rot}deg)`, filter: "drop-shadow(0 25px 35px rgba(0,0,0,.45))",
    }} />
  );
};
