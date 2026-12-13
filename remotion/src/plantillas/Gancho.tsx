import { AbsoluteFill, interpolate, random, spring, useCurrentFrame, useVideoConfig } from "remotion";
import type { Escena } from "../tipos";
import { Emoji3D } from "../comun/Emoji3D";
import { FUENTE } from "../comun/estilo";
import { TextoCinetico } from "../comun/Texto";

// Gancho: la frase tiembla y se multiplica en burbujas que se cierran sobre la pantalla
export const Gancho: React.FC<{ e: Escena }> = ({ e }) => {
  const f = useCurrentFrame();
  const { fps, durationInFrames } = useVideoConfig();
  const temblor = interpolate(f, [0, durationInFrames], [3, 12]);
  const dx = (random(`x${f}`) - 0.5) * temblor;
  const dy = (random(`y${f}`) - 0.5) * temblor;
  const cierre = interpolate(f, [0, durationInFrames], [0, 1]);
  const burbujas = Array.from({ length: 10 }, (_, i) => {
    const ang = random(`a${i}`) * Math.PI * 2;
    const r0 = 620 + random(`r${i}`) * 200;
    const r = interpolate(cierre, [0, 1], [r0, r0 * 0.55]);
    const s = spring({ frame: f - 6 - i * 3, fps, config: { damping: 12 } });
    return { x: 540 + Math.cos(ang) * r * 0.75, y: 640 + Math.sin(ang) * r * 0.7, s, rot: (random(`g${i}`) - 0.5) * 24, i };
  });
  return (
    <>
      {burbujas.map((b) => (
        <div key={b.i} style={{
          position: "absolute", left: b.x, top: b.y, transform: `translate(-50%,-50%) scale(${b.s * 0.9}) rotate(${b.rot}deg)`,
          background: "#fff", color: "#111", borderRadius: 40, padding: "18px 30px", fontFamily: FUENTE, fontWeight: 800,
          fontSize: 40, whiteSpace: "nowrap", boxShadow: "0 18px 40px rgba(0,0,0,.4)", opacity: 0.92,
        }}>{e.texto}</div>
      ))}
      <AbsoluteFill style={{ background: `rgba(0,0,0,${cierre * 0.35})` }} />
      <div style={{ position: "absolute", inset: 0, transform: `translate(${dx}px, ${dy}px)` }}>
        <TextoCinetico texto={e.texto} y={640} tam={130} paso={3} />
      </div>
      {e.emojis[0] && <Emoji3D src={e.emojis[0]} x={540} y={1000} tam={300} desde={4} />}
    </>
  );
};
