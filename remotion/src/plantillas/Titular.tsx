import type { Escena } from "../tipos";
import { Emoji3D } from "../comun/Emoji3D";
import { TextoCinetico } from "../comun/Texto";

// Generica: titular cinetico + emoji
export const Titular: React.FC<{ e: Escena }> = ({ e }) => (
  <>
    <TextoCinetico texto={e.texto} y={600} tam={112} />
    {e.emojis.map((src, i) => <Emoji3D key={src} src={src} x={540 + (i - (e.emojis.length - 1) / 2) * 330} y={960} tam={e.emojis.length > 1 ? 280 : 380} desde={8 + i * 6} />)}
  </>
);
