import { interpolate, spring, useCurrentFrame, useVideoConfig } from "remotion";
import type { Escena } from "../tipos";
import { Emoji3D } from "../comun/Emoji3D";
import { FUENTE } from "../comun/estilo";
import { frameDe } from "../comun/tiempo";
import { TextoCinetico } from "../comun/Texto";

// Cierre: pregunta grande, emoji que flota y un boton de "Seguir" que se pulsa solo
export const Cierre: React.FC<{ e: Escena }> = ({ e }) => {
  const f = useCurrentFrame();
  const { fps } = useVideoConfig();
  const aparece = Math.min(frameDe(e, "sigueme", Math.round(e.frames * 0.55)) - 12, e.frames - 45);
  const b = spring({ frame: f - aparece, fps, config: { damping: 10, stiffness: 180 } });
  const toque = aparece + 18;
  const presion = f >= toque && f < toque + 6 ? 0.9 : 1;
  const seguido = f >= toque + 3;
  const onda = interpolate(f - toque, [0, 20], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
  return (
    <>
      <TextoCinetico texto={e.texto} y={480} tam={104} />
      {e.emojis[0] && <Emoji3D src={e.emojis[0]} x={540} y={830} tam={300} desde={6} />}
      {f >= aparece && (
        <div style={{ position: "absolute", left: 540, top: 1080, transform: `translate(-50%,-50%) scale(${b * presion})` }}>
          {onda > 0 && onda < 1 && <div style={{ position: "absolute", left: "50%", top: "50%", width: 420, height: 140, borderRadius: 80, border: "6px solid #fff", opacity: 1 - onda, transform: `translate(-50%,-50%) scale(${1 + onda * 0.5})` }} />}
          <div style={{
            background: seguido ? "#2b2b2b" : "#FE2C55", color: "#fff", borderRadius: 80, padding: "28px 70px", fontFamily: FUENTE,
            fontWeight: 900, fontSize: 58, whiteSpace: "nowrap", boxShadow: "0 20px 40px rgba(0,0,0,.4)",
          }}>{seguido ? "✓ Siguiendo" : "+ Seguir"}</div>
        </div>
      )}
    </>
  );
};
