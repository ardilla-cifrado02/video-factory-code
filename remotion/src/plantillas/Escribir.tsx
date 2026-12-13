import { useCurrentFrame } from "remotion";
import type { Escena } from "../tipos";
import { Emoji3D } from "../comun/Emoji3D";
import { FUENTE } from "../comun/estilo";
import { TextoCinetico } from "../comun/Texto";

// Escribir: un cuadro de texto escribe y borra frases en bucle (cursor parpadeante)
export const Escribir: React.FC<{ e: Escena }> = ({ e }) => {
  const f = useCurrentFrame();
  const frases = e.items?.length ? e.items : [e.texto];
  const ciclo = frases.map((p) => ({ p, escribe: Math.ceil(p.length / 1.3), queda: 12, borra: Math.ceil(p.length / 4) }));
  const largo = ciclo.reduce((a, c) => a + c.escribe + c.queda + c.borra, 0);
  let t = f % largo;
  let visible = "";
  for (const c of ciclo) {
    if (t < c.escribe) { visible = c.p.slice(0, Math.floor(t * 1.3)); break; }
    t -= c.escribe;
    if (t < c.queda) { visible = c.p; break; }
    t -= c.queda;
    if (t < c.borra) { visible = c.p.slice(0, Math.max(0, c.p.length - Math.floor(t * 4))); break; }
    t -= c.borra;
  }
  const cursor = Math.floor(f / 8) % 2 === 0;
  return (
    <>
      {e.items?.length ? <TextoCinetico texto={e.texto} y={420} tam={96} /> : null}
      <div style={{
        position: "absolute", left: 110, width: 860, top: 640, minHeight: 170, background: "rgba(255,255,255,.96)",
        borderRadius: 36, padding: "36px 40px", boxShadow: "0 30px 60px rgba(0,0,0,.45)", fontFamily: FUENTE,
        fontWeight: 700, fontSize: 54, color: "#111", lineHeight: 1.2,
      }}>
        {visible}<span style={{ opacity: cursor ? 1 : 0, color: "#4B5BD7" }}>|</span>
        <div style={{ position: "absolute", right: 28, bottom: -70, background: "#4B5BD7", color: "#fff", borderRadius: 30, padding: "10px 26px", fontSize: 34 }}>Enviar ➤</div>
      </div>
      {e.emojis[0] && <Emoji3D src={e.emojis[0]} x={760} y={1020} tam={240} desde={Math.round(e.frames * 0.4)} />}
    </>
  );
};
