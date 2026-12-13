// copia-letra.mjs - Detecta frases del guion que copian la letra de la cancion (5+ palabras seguidas iguales)
// o que citan algo entre comillas. Uso como modulo: frasesCopiadas(guion, letraJson) -> [{ escena, campo, frase }]
// CLI: node pipeline/herramientas/copia-letra.mjs <guion.json> [_tmp/letra.json]
import fs from "node:fs";

const norm = (s) => String(s ?? "").toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g, "").replace(/[^a-z0-9ñ ]/g, " ").split(/\s+/).filter(Boolean);
const N = 5;

function textos(e) {
  const il = e.ilustracion ?? {}, out = [["narracion", e.narracion], ["texto_pantalla", e.texto_pantalla], ["texto", il.texto?.texto]];
  for (const p of il.personajes ?? []) { out.push(["dialogo", p.dialogo]); for (const s of p.pasos ?? []) out.push(["dialogo", s.dialogo]); }
  for (const m of il.celular?.mensajes ?? []) out.push(["celular", m.texto]);
  if (il.celular?.escribiendo) out.push(["celular", il.celular.escribiendo]);
  return out.filter(([, t]) => t);
}

export function frasesCopiadas(guion, letra) {
  const ngr = new Set();
  for (const l of letra?.lineas ?? []) {
    const w = norm(l.texto);
    for (let i = 0; i + N <= w.length; i++) ngr.add(w.slice(i, i + N).join(" "));
  }
  // tambien a traves de lineas seguidas
  const todo = norm((letra?.lineas ?? []).map((l) => l.texto).join(" "));
  for (let i = 0; i + N <= todo.length; i++) ngr.add(todo.slice(i, i + N).join(" "));
  // nombrar la cancion o al artista no es copiar: se quitan del texto antes de comparar
  const quitar = [guion.cancion?.titulo, guion.cancion?.artista, letra?.titulo].filter(Boolean).map(norm).filter((w) => w.length);
  const limpiar = (w) => { const s = " " + w.join(" ") + " "; return quitar.reduce((a, q) => a.split(" " + q.join(" ") + " ").join(" | "), s).split(" ").filter(Boolean); };
  const res = [];
  for (const e of guion.escenas ?? []) for (const [campo, t] of textos(e)) {
    const w = limpiar(norm(t));
    for (let i = 0; i + N <= w.length; i++) if (ngr.has(w.slice(i, i + N).join(" "))) { res.push({ escena: e.n, campo, frase: t }); break; }
    if (!res.some((r) => r.escena === e.n && r.campo === campo) && /["“”«»][^"“”«»]{12,}["“”«»]/.test(t)) res.push({ escena: e.n, campo, frase: t, comillas: true });
  }
  return res;
}

if (process.argv[1]?.replace(/\\/g, "/").endsWith("herramientas/copia-letra.mjs")) {
  const g = JSON.parse(fs.readFileSync(process.argv[2], "utf8"));
  const l = fs.existsSync(process.argv[3] ?? "_tmp/letra.json") ? JSON.parse(fs.readFileSync(process.argv[3] ?? "_tmp/letra.json", "utf8")) : null;
  const r = frasesCopiadas(g, l);
  for (const x of r) console.log(`escena ${x.escena} (${x.campo})${x.comillas ? " [comillas]" : ""}: ${x.frase}`);
  process.exit(r.length ? 1 : 0);
}
