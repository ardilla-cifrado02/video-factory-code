// enlace.mjs - Si el mensaje trae un enlace de YouTube, YouTube Music o Spotify, saca los datos de la cancion
// (titulo, artista, descripcion) sin descargar audio. Escribe _tmp/enlace.json e imprime un resumen.
// Uso: node pipeline/enlace.mjs _tmp/entrada.json _tmp/enlace.json
import fs from "node:fs";
import { execFileSync } from "node:child_process";

const [entrada, salida] = process.argv.slice(2);
const texto = JSON.parse(fs.readFileSync(entrada, "utf8")).texto ?? "";
const url = (texto.match(/https?:\/\/(?:www\.|m\.|music\.)?(?:youtube\.com|youtu\.be|open\.spotify\.com)\/\S+/i) ?? [])[0];
if (!url) process.exit(0);
const plataforma = /spotify/i.test(url) ? "spotify" : "youtube";

let datos = null;
if (plataforma === "youtube") {
  try {
    const j = JSON.parse(execFileSync("yt-dlp", ["--dump-single-json", "--skip-download", "--no-playlist", "--no-warnings", url], { timeout: 60000, maxBuffer: 64 * 1024 * 1024 }).toString());
    datos = { titulo: j.track ?? j.title, artista: j.artist ?? j.creator ?? j.uploader, video: j.title, canal: j.channel ?? j.uploader,
      album: j.album, anio: j.release_year ?? (j.upload_date ? Number(String(j.upload_date).slice(0, 4)) : undefined),
      duracion: j.duration, descripcion: String(j.description ?? "").slice(0, 6000), fuente: "yt-dlp" };
  } catch (err) {
    console.error(`yt-dlp no pudo leer el enlace (${String(err.message).split("\n")[0]}); uso oEmbed`);
  }
}
if (!datos) {
  const api = plataforma === "spotify" ? "https://open.spotify.com/oembed?url=" : "https://www.youtube.com/oembed?format=json&url=";
  try {
    const r = await fetch(api + encodeURIComponent(url));
    if (r.ok) { const j = await r.json(); datos = { titulo: j.title, canal: j.author_name, descripcion: "", fuente: "oembed" }; }
  } catch {}
}
// "Artista - Cancion (Video Oficial)" -> artista y cancion por separado (si yt-dlp no los dio)
if (datos && !datos.artista && / - /.test(datos.titulo ?? "")) {
  const [a, ...resto] = datos.titulo.split(" - ");
  datos.artista = a.trim();
  datos.cancion = resto.join(" - ").replace(/\s*[\(\[][^\)\]]*(video|oficial|official|audio|lyric|letra|visualizer)[^\)\]]*[\)\]]/gi, "").trim();
}
// Spotify: el titulo de la pagina dice "Cancion - song and lyrics by Artista | Spotify"
if (plataforma === "spotify") {
  try {
    const html = await (await fetch(url, { headers: { "user-agent": "Mozilla/5.0", "accept-language": "es" } })).text();
    const meta = (p) => ((html.match(new RegExp(`(?:property|name)="${p}" content="([^"]*)"`, "i")) ?? [])[1] ?? "").replace(/&amp;/g, "&").replace(/&#x27;|&#39;/g, "\x27").replace(/&quot;/g, "\"");
    const titulo = meta("og:title"), artista = meta("music:musician_description"), og = meta("og:description");
    const partes = og.split(" · ");
    if (titulo) datos = { ...(datos ?? {}), titulo, cancion: titulo, artista: artista || partes[0], album: partes.length > 3 ? partes[1] : undefined, fuente: datos?.fuente ?? "spotify" };
    const anio = og.match(/\b(19|20)\d{2}\b/);
    if (datos && anio) datos.anio = Number(anio[0]);
  } catch {}
}
// YouTube Music: canales "Artista - Topic"
if (datos && !datos.artista && / - Topic$/.test(datos.canal ?? "")) { datos.artista = datos.canal.replace(/ - Topic$/, ""); datos.cancion = datos.cancion ?? datos.titulo; }
const resultado = { url, plataforma, ...(datos ?? { error: "no se pudieron leer los datos del enlace" }) };
fs.writeFileSync(salida, JSON.stringify(resultado, null, 1));
console.log(datos ? `🔗 Encontré: ${datos.cancion ?? datos.titulo}${datos.artista ? ` — ${datos.artista}` : datos.canal ? ` (${datos.canal})` : ""}` : "🔗 No pude leer ese enlace");
