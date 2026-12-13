import { useCurrentFrame } from "remotion";
import type { Escena } from "../tipos";
import { EscenaIlustrada } from "../ilustrado/EscenaIlustrada";

// Escena ilustrada: munecos, animales, objetos y escenario descritos en escena.ilustracion
export const Ilustrada: React.FC<{ e: Escena }> = ({ e }) => {
  const f = useCurrentFrame();
  if (!e.ilustracion) return null;
  return <EscenaIlustrada ilus={e.ilustracion} f={f} frames={e.frames} boca={e.boca} palabras={e.palabras} narracion={e.narracion} acento={e.acento} velocidad={e.musical ? 0.5 : 1} />;
};
