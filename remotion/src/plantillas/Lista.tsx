import { interpolate, spring, useCurrentFrame, useVideoConfig } from "remotion";
import type { Escena } from "../tipos";
import { Emoji3D } from "../comun/Emoji3D";
import { AMARILLO, contorno, FUENTE } from "../comun/estilo";
import { frameDe } from "../comun/tiempo";

const Destello: React.FC<{ x: number; y: number; desde: number }> = ({ x, y, desde }) => {
  const f = useCurrentFrame();
  const t = interpolate(f - desde, [0, 16], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
  if (t <= 0 || t >= 1) return null;
  return <>{Array.from({ length: 8 }, (_, i) => {
    const a = (i / 8) * Math.PI * 2;
    return <div key={i} style={{
      position: "absolute", left: x + Math.cos(a) * 140 * t, top: y + Math.sin(a) * 90 * t, width: 18, height: 18,
      background: AMARILLO, borderRadius: 4, transform: `translate(-50%,-50%) rotate(45deg) scale(${1 - t})`,
    }} />;
  })}</>;
};

// Lista: los puntos entran en cascada, cada uno justo cuando la voz lo dice, con un destello
export const Lista: React.FC<{ e: Escena }> = ({ e }) => {
  const f = useCurrentFrame();
  const { fps } = useVideoConfig();
  const items = e.items?.length ? e.items : e.texto.split(/[,.]/).map((s) => s.trim()).filter(Boolean);
  const titulo = e.items?.length ? e.texto : null;
  const base = titulo ? 520 : 420;
  return (
    <>
      {titulo && (
        <div style={{ position: "absolute", left: 90, right: 90, top: 300, textAlign: "center", fontFamily: FUENTE, fontWeight: 900, fontSize: 84, color: AMARILLO, ...contorno(9) }}>{titulo}</div>
      )}
      {items.slice(0, 4).map((it, i) => {
        const desde = Math.max(4 + i * 8, frameDe(e, it, Math.round((e.frames * (i + 0.5)) / (items.length + 1))) - 3);
        const s = spring({ frame: f - desde, fps, config: { damping: 12, stiffness: 160 } });
        const y = base + i * 180;
        return (
          <div key={i}>
            <Destello x={540} y={y + 60} desde={desde} />
            <div style={{
              position: "absolute", left: 140, right: 140, top: y, height: 130, borderRadius: 30, background: "rgba(255,255,255,.12)",
              border: "3px solid rgba(255,255,255,.35)", display: "flex", alignItems: "center", gap: 26, padding: "0 36px",
              transform: `translateX(${interpolate(s, [0, 1], [-900, 0])}px)`, opacity: s,
            }}>
              <div style={{ width: 70, height: 70, borderRadius: "50%", background: AMARILLO, color: "#111", fontFamily: FUENTE, fontWeight: 900, fontSize: 42, display: "flex", alignItems: "center", justifyContent: "center" }}>{i + 1}</div>
              <div style={{ fontFamily: FUENTE, fontWeight: 900, fontSize: 70, color: "#fff", ...contorno(7) }}>{it}</div>
            </div>
          </div>
        );
      })}
      {e.emojis.slice(0, 2).map((src, i) => <Emoji3D key={src} src={src} x={i ? 870 : 210} y={1120} tam={170} desde={10 + i * 10} />)}
    </>
  );
};
