// cerebro-openai.mjs - Cerebro de respaldo con cualquier modelo compatible con la API de OpenAI
// (NVIDIA, OpenRouter, etc.). Hace lo mismo que Claude: lee CLAUDE.md y la memoria, usa herramientas
// para leer/escribir archivos (solo estado/, videos/ y _tmp/respuesta.json) y para leer paginas web.
// Uso: CEREBRO_API_KEY=... node pipeline/cerebro-openai.mjs "<instruccion>"
//   La clave se reconoce sola: nvapi-... = NVIDIA; sk-or-... = OpenRouter. CEREBRO_URL / CEREBRO_MODELO las cambian.
import fs from "node:fs";
import path from "node:path";
import { frasesCopiadas } from "./herramientas/copia-letra.mjs";

const CLAVE = (process.env.CEREBRO_API_KEY ?? "").trim();
const PROVEEDORES = {
  nvidia: { url: "https://integrate.api.nvidia.com/v1", modelo: "nvidia/nemotron-3-ultra-550b-a55b" },
  openrouter: { url: "https://openrouter.ai/api/v1", modelo: "openrouter/auto" },
};
const prov = CLAVE.startsWith("nvapi-") ? "nvidia" : CLAVE.startsWith("sk-or-") ? "openrouter" : null;
const URL_API = process.env.CEREBRO_URL || PROVEEDORES[prov]?.url;
const MODELO = process.env.CEREBRO_MODELO || PROVEEDORES[prov]?.modelo;
if (!CLAVE || !URL_API || !MODELO) { console.error("Falta la clave o no reconozco el proveedor (usa CEREBRO_URL y CEREBRO_MODELO)."); process.exit(2); }

const RAIZ = process.cwd();
const MAX_VUELTAS = Number(process.env.CEREBRO_VUELTAS ?? 45);
const dentro = (r) => { const p = path.resolve(RAIZ, r); if (!p.startsWith(RAIZ + path.sep)) throw new Error("ruta fuera del proyecto"); return p; };
const rel = (p) => path.relative(RAIZ, p).replace(/\\/g, "/");
const PUEDE_ESCRIBIR = (r) => /^(estado|videos)\//.test(r) || r === "_tmp/respuesta.json";
const PROHIBIDO_LEER = (r) => /^\.git\//.test(r) || /node_modules/.test(r) || /\.env/.test(r);

function listar(dir, prof = 0, out = []) {
  for (const e of fs.readdirSync(dir, { withFileTypes: true })) {
    const p = path.join(dir, e.name), r = rel(p);
    if (PROHIBIDO_LEER(r + (e.isDirectory() ? "/" : ""))) continue;
    if (e.isDirectory()) { if (prof < 4) listar(p, prof + 1, out); } else out.push(r);
    if (out.length > 400) break;
  }
  return out;
}
const comprobarJSON = (r, txt) => { if (r.endsWith(".json")) JSON.parse(txt); };

const HERRAMIENTAS = {
  leer: {
    desc: "Lee un archivo de texto del proyecto. Para archivos grandes usa desde/lineas.",
    params: { ruta: "string", desde: "integer (linea inicial, 1 por defecto)", lineas: "integer (cuantas, 400 por defecto)" },
    run: ({ ruta, desde = 1, lineas = 400 }) => {
      const r = rel(dentro(ruta)); if (PROHIBIDO_LEER(r)) throw new Error("no permitido");
      const L = fs.readFileSync(dentro(ruta), "utf8").split("\n");
      return `(${L.length} lineas)\n` + L.slice(desde - 1, desde - 1 + lineas).join("\n");
    },
  },
  escribir: {
    desc: "Crea o reemplaza un archivo completo. Solo en estado/, videos/ o _tmp/respuesta.json. Los .json deben ser validos.",
    params: { ruta: "string", contenido: "string" },
    run: ({ ruta, contenido }) => {
      const r = rel(dentro(ruta)); if (!PUEDE_ESCRIBIR(r)) throw new Error("solo puedes escribir en estado/, videos/ y _tmp/respuesta.json");
      comprobarJSON(r, contenido);
      fs.mkdirSync(path.dirname(dentro(ruta)), { recursive: true });
      fs.writeFileSync(dentro(ruta), contenido);
      return `escrito ${r} (${contenido.length} caracteres)`;
    },
  },
  reemplazar: {
    desc: "Reemplaza un texto exacto (que aparezca una sola vez) dentro de un archivo de estado/ o videos/.",
    params: { ruta: "string", viejo: "string", nuevo: "string" },
    run: ({ ruta, viejo, nuevo }) => {
      const r = rel(dentro(ruta)); if (!PUEDE_ESCRIBIR(r)) throw new Error("solo puedes escribir en estado/, videos/ y _tmp/respuesta.json");
      const c = fs.readFileSync(dentro(ruta), "utf8"), n = c.split(viejo).length - 1;
      if (n !== 1) throw new Error(`el texto aparece ${n} veces; debe aparecer exactamente 1`);
      const nc = c.replace(viejo, () => nuevo); comprobarJSON(r, nc);
      fs.writeFileSync(dentro(ruta), nc);
      return `reemplazado en ${r}`;
    },
  },
  listar: {
    desc: "Lista los archivos de una carpeta del proyecto (recursivo).",
    params: { carpeta: "string" },
    run: ({ carpeta = "." }) => listar(dentro(carpeta)).join("\n") || "(vacia)",
  },
  buscar: {
    desc: "Busca una expresion regular en los archivos de una carpeta o archivo; devuelve hasta 60 lineas que coinciden.",
    params: { patron: "string", ruta: "string" },
    run: ({ patron, ruta = "." }) => {
      const re = new RegExp(patron, "i"), out = [], p = dentro(ruta);
      const archivos = fs.statSync(p).isDirectory() ? listar(p) : [rel(p)];
      for (const a of archivos) {
        if (!/\.(json|md|txt|mjs|ts|tsx|yml)$/.test(a)) continue;
        fs.readFileSync(dentro(a), "utf8").split("\n").forEach((l, i) => { if (out.length < 60 && re.test(l)) out.push(`${a}:${i + 1}: ${l.slice(0, 300)}`); });
      }
      return out.join("\n") || "(sin coincidencias)";
    },
  },
  web: {
    desc: "Descarga una pagina web y devuelve su texto (sin HTML), hasta 15000 caracteres.",
    params: { url: "string" },
    run: async ({ url }) => {
      const r = await fetch(url, { headers: { "User-Agent": "Mozilla/5.0" }, signal: AbortSignal.timeout(20000) });
      const t = (await r.text()).replace(/<script[\s\S]*?<\/script>|<style[\s\S]*?<\/style>/gi, " ").replace(/<[^>]+>/g, " ").replace(/&nbsp;/g, " ").replace(/\s+/g, " ");
      return `HTTP ${r.status}\n${t.slice(0, 15000)}`;
    },
  },
};
const REQ = { leer: ["ruta"], escribir: ["ruta", "contenido"], reemplazar: ["ruta", "viejo", "nuevo"], listar: [], buscar: ["patron"], web: ["url"] };
const tools = Object.entries(HERRAMIENTAS).map(([name, h]) => ({
  type: "function",
  function: { name, description: h.desc, parameters: { type: "object", properties: Object.fromEntries(Object.entries(h.params).map(([k, v]) => [k, { type: v.split(" ")[0], description: v }])), required: REQ[name] } },
}));

const nichos = (process.env.NICHOS_ARCHIVOS || "").split(/\s+/).filter((a) => a && fs.existsSync(a));
const sistema = `${fs.readFileSync("CLAUDE.md", "utf8")}
${nichos.map((a) => `\n---\n<!-- ${a} -->\n${fs.readFileSync(a, "utf8")}`).join("")}

---
## Cómo trabajas aquí (cerebro de respaldo)
No tienes terminal. Usa SOLO estas herramientas: leer, escribir, reemplazar, listar, buscar, web.
Trabaja paso a paso con herramientas y, al terminar, asegúrate de haber escrito _tmp/respuesta.json y estado/conversacion.json.
Cuando todo esté escrito, responde con un mensaje corto sin llamar herramientas: eso termina tu turno.`;

const mensajes = [{ role: "system", content: sistema }, { role: "user", content: process.argv[2] ?? "Llegó un mensaje del usuario en _tmp/entrada.json. Sigue CLAUDE.md." }];

async function llamar() {
  for (let intento = 1; intento <= 4; intento++) {
    const r = await fetch(`${URL_API}/chat/completions`, {
      method: "POST", headers: { Authorization: `Bearer ${CLAVE}`, "Content-Type": "application/json" }, signal: AbortSignal.timeout(300000),
      body: JSON.stringify({ model: MODELO, messages: mensajes, tools, tool_choice: "auto", temperature: 0.6, max_tokens: 32000 }),
    }).catch((e) => ({ ok: false, status: 0, text: async () => e.message }));
    if (r.ok) return r.json();
    const txt = (await r.text()).slice(0, 300);
    console.warn(`  ! API ${r.status}: ${txt}`);
    if (r.status && r.status < 500 && r.status !== 429) throw new Error(`API ${r.status}`);
    await new Promise((res) => setTimeout(res, 5000 * intento));
  }
  throw new Error("la API no respondio");
}

let correcciones = 0;
function revisarLetra() {
  try {
    const est = JSON.parse(fs.readFileSync("estado/conversacion.json", "utf8"));
    const g = est.video_actual && path.join(est.video_actual, "guion.json");
    if (!g || !fs.existsSync(g) || !fs.existsSync("_tmp/letra.json")) return [];
    return frasesCopiadas(JSON.parse(fs.readFileSync(g, "utf8")), JSON.parse(fs.readFileSync("_tmp/letra.json", "utf8")));
  } catch { return []; }
}
console.log(`Cerebro de respaldo: ${MODELO} (${prov ?? URL_API})`);
for (let vuelta = 1; vuelta <= MAX_VUELTAS; vuelta++) {
  const j = await llamar();
  const m = j.choices?.[0]?.message;
  if (!m) throw new Error("respuesta vacia");
  mensajes.push({ role: "assistant", content: m.content ?? "", ...(m.tool_calls?.length ? { tool_calls: m.tool_calls } : {}) });
  if (!m.tool_calls?.length) {
    // Control: el guion no puede copiar la letra. Si la copia, se le pide reescribir (hasta 2 veces).
    const copias = revisarLetra();
    if (copias.length && correcciones < 2) {
      correcciones++;
      console.log(`  ! copia la letra en ${copias.length} frases; le pido reescribirlas`);
      mensajes.push({ role: "user", content: `ALTO: estas frases del guion copian la letra o citan versos entre comillas, y eso está prohibido (derechos de autor). Reescríbelas con tus propias palabras, explicando lo que significan sin citarlas (para el verso usa solo el campo verso.donde descrito con tus palabras). Luego actualiza el guion con la herramienta reemplazar o escribir:\n${copias.map((x) => `- escena ${x.escena} (${x.campo}): ${x.frase}`).join("\n")}` });
      continue;
    }
    console.log(`Fin en ${vuelta} vueltas: ${(m.content ?? "").slice(0, 300)}`);
    break;
  }
  for (const tc of m.tool_calls) {
    let res;
    try {
      const h = HERRAMIENTAS[tc.function.name]; if (!h) throw new Error(`herramienta desconocida: ${tc.function.name}`);
      res = await h.run(JSON.parse(tc.function.arguments || "{}"));
    } catch (e) { res = `ERROR: ${e.message}`; }
    console.log(`  · ${tc.function.name} ${String(tc.function.arguments).slice(0, 120).replace(/\s+/g, " ")} -> ${String(res).slice(0, 100).replace(/\s+/g, " ")}`);
    mensajes.push({ role: "tool", tool_call_id: tc.id, content: String(res).slice(0, 60000) });
  }
}
process.exit(fs.existsSync("_tmp/respuesta.json") ? 0 : 1);
