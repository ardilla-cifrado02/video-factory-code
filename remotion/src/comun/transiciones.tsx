import type { TransitionPresentation, TransitionPresentationComponentProps } from "@remotion/transitions";
import { AbsoluteFill, interpolate } from "remotion";

// Zoom: la escena nueva entra creciendo con un leve desenfoque de movimiento
const Zoom: React.FC<TransitionPresentationComponentProps<Record<string, never>>> = ({ children, presentationDirection, presentationProgress: p }) => {
  const entra = presentationDirection === "entering";
  const escala = entra ? interpolate(p, [0, 1], [1.25, 1]) : interpolate(p, [0, 1], [1, 0.85]);
  const opacidad = entra ? interpolate(p, [0, 0.6], [0, 1], { extrapolateRight: "clamp" }) : 1;
  return <AbsoluteFill style={{ transform: `scale(${escala})`, opacity: opacidad }}>{children}</AbsoluteFill>;
};
// Corte seco a mitad del solape (continuidad: mismo lugar, la historia avanza)
const Corte: React.FC<TransitionPresentationComponentProps<Record<string, never>>> = ({ children, presentationDirection, presentationProgress: p }) => (
  <AbsoluteFill style={{ opacity: (presentationDirection === "entering") === (p >= 0.5) ? 1 : 0 }}>{children}</AbsoluteFill>
);
export const corte = (): TransitionPresentation<Record<string, never>> => ({ component: Corte, props: {} });
export const zoom = (): TransitionPresentation<Record<string, never>> => ({ component: Zoom, props: {} });
