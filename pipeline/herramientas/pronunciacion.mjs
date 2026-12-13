// Pronunciacion: la voz dice una cosa y la pantalla muestra otra (p. ej. "NSQK" se lee "Nescuik").
// guion.pronunciacion = { "NSQK": "Nescuik", "Dave Hurtts": "Deiv Jerts" }
// Tambien alinea las palabras de Whisper con el texto real de la narracion, para que los subtitulos
// muestren lo escrito en el guion (y no lo que Whisper creyo oir).
export const norm = (s) => String(s ?? "").toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g, "").replace(/[^a-z0-9ñ]/g, "");
const borde = (s) => [String(s).match(/^[^\p{L}\p{N}]*/u)[0], String(s).match(/[^\p{L}\p{N}]*$/u)[0]];

// -> [{ p: palabra que dice la voz, d: texto a mostrar ("" = se une a la anterior) }]
export function tokens(narracion, dic = {}) {
  const disp = String(narracion).split(/\s+/).filter(Boolean);
  const claves = Object.entries(dic).map(([k, v]) => ({ k: k.split(/\s+/).map(norm), v: String(v).split(/\s+/).filter(Boolean) }))
    .sort((a, b) => b.k.length - a.k.length);
  const out = [];
  for (let i = 0; i < disp.length;) {
    const c = claves.find((c) => c.k.every((w, j) => norm(disp[i + j]) === w));
    if (!c) { out.push({ p: disp[i], d: disp[i] }); i++; continue; }
    const tramo = disp.slice(i, i + c.k.length), [antes] = borde(tramo[0]), [, despues] = borde(tramo[tramo.length - 1]);
    c.v.forEach((w, j) => out.push({ p: (j === 0 ? antes : "") + w + (j === c.v.length - 1 ? despues : ""), d: j === 0 ? tramo.join(" ") : "" }));
    i += c.k.length;
  }
  return out;
}
export const textoParaVoz = (narracion, dic) => tokens(narracion, dic).map((t) => t.p).join(" ");

// Alinea palabras de Whisper [{p,ini,fin}] con los tokens (Needleman-Wunsch sobre texto normalizado)
export function alinear(palabras, toks) {
  const a = palabras.map((w) => norm(w.p)), b = toks.map((t) => norm(t.p));
  const n = a.length, m = b.length, D = Array.from({ length: n + 1 }, () => new Array(m + 1).fill(0));
  const costo = (x, y) => (x === y ? 0 : x.slice(0, 3) === y.slice(0, 3) ? 0.5 : 1);
  for (let i = 1; i <= n; i++) D[i][0] = i;
  for (let j = 1; j <= m; j++) D[0][j] = j;
  for (let i = 1; i <= n; i++) for (let j = 1; j <= m; j++) D[i][j] = Math.min(D[i - 1][j - 1] + costo(a[i - 1], b[j - 1]), D[i - 1][j] + 1, D[i][j - 1] + 1);
  const par = new Array(n).fill(-1);
  for (let i = n, j = m; i > 0 && j > 0;) {
    if (D[i][j] === D[i - 1][j - 1] + costo(a[i - 1], b[j - 1])) { par[i - 1] = j - 1; i--; j--; }
    else if (D[i][j] === D[i - 1][j] + 1) i--;
    else j--;
  }
  const res = [];
  palabras.forEach((w, i) => {
    const t = par[i] >= 0 ? toks[par[i]] : null;
    if (t && t.d === "" && res.length) { res[res.length - 1].fin = w.fin; return; }
    res.push({ ...w, p: t ? t.d : w.p, t: par[i] }); // t = indice del token (para saber de que escena es)
  });
  return res;
}
