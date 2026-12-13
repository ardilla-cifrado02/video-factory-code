import { interpolate, random, spring, useCurrentFrame, useVideoConfig } from "remotion";
import type { Escena } from "../tipos";
import { Emoji3D } from "../comun/Emoji3D";
import { FUENTE } from "../comun/estilo";
import { TextoCinetico } from "../comun/Texto";

const POR_DEFECTO = ["¿Qué dirán?", "Qué vergüenza", "Jajaja", "¿En serio?", "Todos te vieron", "Uff", "¿Viste eso?"];

// Burbujas: muchas opiniones aparecen y se desvanecen una a una hasta que queda una sola, pequeña
export const Burbujas: React.FC<{ e: Escena }> = ({ e }) => {
  const f = useCurrentFrame();
  const { fps, durationInFrames: d } = useVideoConfig();
  const lista = e.items?.length ? e.items : POR_DEFECTO;
  const pos = [[300, 560], [770, 520], [250, 820], [800, 800], [540, 420], [330, 1060], [760, 1060]];
  return (
    <>
      <TextoCinetico texto={e.texto} y={260} tam={92} />
      {e.emojis[0] && <Emoji3D src={e.emojis[0]} x={540} y={760} tam={260} desde={6} />}
      {lista.slice(0, pos.length).map((txt, i) => {
        const entra = spring({ frame: f - 4 - i * 3, fps, config: { damping: 12 } });
        const ultima = i === lista.slice(0, pos.length).length - 1;
        const sale = ultima ? 1 : interpolate(f, [d * (0.25 + i * 0.08), d * (0.25 + i * 0.08) + 8], [1, 0], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
        const encoge = ultima ? interpolate(f, [d * 0.6, d * 0.85], [1, 0.6], { extrapolateLeft: "clamp", extrapolateRight: "clamp" }) : 1;
        const [x, y] = pos[i];
        return (
          <div key={i} style={{
            position: "absolute", left: x, top: y + Math.sin((f + i * 20) / 18) * 10,
            transform: `translate(-50%,-50%) scale(${entra * encoge * (0.85 + 0.15 * sale)}) rotate(${(random(`r${i}`) - 0.5) * 14}deg)`,
            opacity: sale, background: "#fff", color: "#111", borderRadius: 36, padding: "16px 28px",
            fontFamily: FUENTE, fontWeight: 800, fontSize: 44, whiteSpace: "nowrap", boxShadow: "0 16px 36px rgba(0,0,0,.4)",
          }}>{txt}</div>
        );
      })}
    </>
  );
};
