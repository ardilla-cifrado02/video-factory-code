import { CalculateMetadataFunction, Composition } from "remotion";
import { Video } from "./Video";
import { Still } from "remotion";
import { CatalogoAnimales, CatalogoEscenarios, CatalogoHilos, CatalogoPersonajes } from "./ilustrado/Catalogo";
import type { Plan } from "./tipos";

const calcular: CalculateMetadataFunction<{ plan: Plan }> = ({ props }) => {
  const { escenas, transicion } = props.plan;
  const total = escenas.reduce((a, e) => a + e.frames, 0) - transicion * Math.max(0, escenas.length - 1);
  return { durationInFrames: Math.max(30, total) };
};

// El plan real llega con --props (lo arma pipeline/producir.mjs). Estos valores son solo una demo para el Studio.
export const RemotionRoot: React.FC = () => (
  <>
  <Still id="CatalogoPersonajes" component={CatalogoPersonajes} width={1080} height={1920} />
  <Still id="CatalogoAnimales" component={CatalogoAnimales} width={1080} height={1920} />
  <Still id="CatalogoEscenarios" component={CatalogoEscenarios} width={1080} height={1920} />
  <Still id="CatalogoHilos" component={CatalogoHilos} width={1080} height={1920} />
  <Composition
    id="Video"
    component={Video}
    durationInFrames={300}
    fps={30}
    width={1080}
    height={1920}
    calculateMetadata={calcular}
    defaultProps={{
      plan: {
        titulo: "Demo",
        transicion: 10,
        swoosh: null,
        subtitulos: true,
        escenas: [
          { n: 1, plantilla: "gancho", texto: "¿Qué pensarán?", narracion: "Durante años viví pendiente de lo que pensaban todos.", palabras: [], audio: null, emojis: [], sfx: [], frames: 100 },
          { n: 2, plantilla: "lista", texto: "Más vida", items: ["Hablo", "Pruebo", "Río"], narracion: "Hablo más. Pruebo más. Me río más.", palabras: [], audio: null, emojis: [], sfx: [], frames: 100, tono: "vibrante" },
          { n: 3, plantilla: "cierre", texto: "¿Qué harías si no importara?", narracion: "Cuéntamelo en comentarios y sígueme para más.", palabras: [], audio: null, emojis: [], sfx: [], frames: 120 },
        ],
      },
    }}
  />
  </>
);
