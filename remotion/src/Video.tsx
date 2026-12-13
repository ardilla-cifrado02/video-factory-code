import { Audio } from "@remotion/media";
import { linearTiming, TransitionSeries, type TransitionPresentation } from "@remotion/transitions";
import { slide } from "@remotion/transitions/slide";
import { fade } from "@remotion/transitions/fade";
import { AbsoluteFill, interpolate, Sequence, staticFile, useCurrentFrame, useVideoConfig } from "remotion";
import { Fragment } from "react";
import type { Escena, Plan } from "./tipos";
import { Fondo } from "./comun/Fondo";
import { Subtitulos } from "./comun/Subtitulos";
import { AMARILLO } from "./comun/estilo";
import { corte, zoom } from "./comun/transiciones";
import { FUENTE } from "./comun/estilo";
import { PLANTILLA } from "./plantillas";

const EscenaVideo: React.FC<{ e: Escena; plan: Plan; primera: boolean }> = ({ e, plan, primera }) => {
  const f = useCurrentFrame();
  const Plantilla = PLANTILLA[e.plantilla] ?? PLANTILLA.titular;
  const revela = e.plantilla === "revelacion";
  const ilustrada = e.plantilla === "ilustrada";
  return (
    <AbsoluteFill>
      {!ilustrada && <Fondo tono={revela ? "oscuro" : e.tono} hacia={revela ? (e.tono && e.tono !== "oscuro" ? e.tono : "calido") : undefined}
        progreso={revela ? interpolate(f, [0, e.frames * 0.6], [0, 1], { extrapolateRight: "clamp" }) : 0} />}
      <Plantilla e={e} />
      {plan.subtitulos && e.plantilla !== "tarjeta_cancion" && !e.musical && <Subtitulos escena={e} arriba={ilustrada ? 190 : e.plantilla === "hoy_te_explico" ? 1240 : undefined} estilo={plan.subtitulosEstilo} />}
      {e.audio && <Audio src={staticFile(e.audio)} />}
      {e.sfx.map((s) => <Audio key={s} src={staticFile(s)} volume={0.55} />)}
      {!primera && plan.swoosh && (e.corte === "zoom" || e.corte === "deslizar") && <Audio src={staticFile(plan.swoosh)} volume={0.3} />}
    </AbsoluteFill>
  );
};

const Progreso: React.FC = () => {
  const f = useCurrentFrame();
  const { durationInFrames } = useVideoConfig();
  return <div style={{ position: "absolute", left: 0, top: 0, height: 10, width: `${(f / durationInFrames) * 100}%`, background: AMARILLO, opacity: 0.9 }} />;
};

// Etiqueta de la cancion durante el final musical (el usuario agrega el audio al publicar)
const EtiquetaCancion: React.FC<{ titulo: string; artista: string; color: string }> = ({ titulo, artista, color }) => {
  const f = useCurrentFrame();
  const o = interpolate(f, [6, 22], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
  return (
    <div style={{ position: "absolute", left: 0, right: 0, top: 250, display: "flex", justifyContent: "center", opacity: o, transform: `translateY(${(1 - o) * 20}px)` }}>
      <div style={{ padding: "18px 34px", borderRadius: 60, background: "rgba(10,10,20,.62)", border: `3px solid ${color}`, fontFamily: FUENTE, color: "#fff", fontSize: 40, fontWeight: 800, boxShadow: `0 0 30px ${color}66` }}>
        🎵 {titulo} <span style={{ fontWeight: 600, opacity: 0.85 }}>— {artista}</span>
      </div>
    </div>
  );
};
const presentacion = (tipo: Escena["corte"], i: number) =>
  (tipo === "directo" ? corte() : tipo === "fundido" ? fade() : tipo === "deslizar" ? slide({ direction: "from-bottom" }) : tipo === "zoom" ? zoom() : i % 2 ? zoom() : slide({ direction: "from-bottom" })) as TransitionPresentation<Record<string, unknown>>;

export const Video: React.FC<{ plan: Plan }> = ({ plan }) => {
  const iMus = plan.escenas.findIndex((e) => e.musical);
  const inicioMus = iMus < 0 ? -1 : plan.escenas.slice(0, iMus).reduce((a, e) => a + e.frames, 0) - plan.transicion * iMus;
  return (
  <AbsoluteFill style={{ background: "#000" }}>
    <TransitionSeries>
      {plan.escenas.map((e, i) => (
        <Fragment key={e.n}>
          {i > 0 && (
            <TransitionSeries.Transition
              presentation={presentacion(e.corte, i)}
              timing={linearTiming({ durationInFrames: plan.transicion })}
            />
          )}
          <TransitionSeries.Sequence name={`Escena ${e.n}: ${e.plantilla}`} durationInFrames={e.frames}>
            <EscenaVideo e={e} plan={plan} primera={i === 0} />
          </TransitionSeries.Sequence>
        </Fragment>
      ))}
    </TransitionSeries>
    {inicioMus >= 0 && plan.cancion && <Sequence from={inicioMus + Math.round(plan.transicion / 2)} name="Etiqueta cancion"><EtiquetaCancion titulo={plan.cancion.titulo} artista={plan.cancion.artista} color={plan.acento ?? "#E8344E"} /></Sequence>}
    {plan.narracion && <Audio src={staticFile(plan.narracion)} />}
    <Progreso />
  </AbsoluteFill>
  );
};
