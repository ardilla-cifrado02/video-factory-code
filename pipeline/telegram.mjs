// Ayudante de Telegram para GitHub Actions. Usa TELEGRAM_BOT_TOKEN y TELEGRAM_CHAT_ID del entorno.
//   node pipeline/telegram.mjs escribiendo            -> "escribiendo..." en el chat
//   node pipeline/telegram.mjs texto "mensaje"        -> mensaje simple
//   node pipeline/telegram.mjs enviar _tmp/respuesta.json   -> mensajes con botones (formato de CLAUDE.md)
//   node pipeline/telegram.mjs voz <file_id> <destino> -> descarga una nota de voz
//   node pipeline/telegram.mjs video <mp4> "texto"     -> envia el video (vista previa + archivo original)
//   node pipeline/telegram.mjs audio <mp3> "texto"     -> envia un audio (muestra de voz)
// Cada llamada se reintenta hasta 4 veces si la red falla (ECONNRESET, 429, 5xx).
import fs from "node:fs";

const TOKEN = process.env.TELEGRAM_BOT_TOKEN;
const CHAT = process.env.TELEGRAM_CHAT_ID;
const espera = (ms) => new Promise((r) => setTimeout(r, ms));
async function conReintentos(nombre, fn) {
  for (let i = 1; ; i++) {
    try { return await fn(); } catch (err) {
      const temporal = err.temporal ?? true;
      if (!temporal || i >= 4) throw err;
      console.warn(`  ! ${nombre} intento ${i}: ${err.message}`);
      await espera((err.esperar ?? 2) * 1000 * i);
    }
  }
}
const llamar = (metodo, cuerpo, cabeceras) => conReintentos(metodo, async () => {
  const r = await fetch(`https://api.telegram.org/bot${TOKEN}/${metodo}`, { method: "POST", headers: cabeceras, body: cuerpo() });
  const j = await r.json().catch(() => ({ ok: false, description: `HTTP ${r.status}` }));
  if (!j.ok) { const e = new Error(`${metodo}: ${j.description}`); e.temporal = r.status === 429 || r.status >= 500; e.esperar = j.parameters?.retry_after; throw e; }
  return j.result;
});
const api = (metodo, datos) => llamar(metodo, () => JSON.stringify(datos), { "content-type": "application/json" });
const subirArchivo = (metodo, campo, archivo, tipo, extra = {}) => llamar(metodo, () => {
  const form = new FormData();
  form.append("chat_id", CHAT);
  for (const [k, v] of Object.entries(extra)) form.append(k, String(v));
  form.append(campo, new Blob([fs.readFileSync(archivo)], { type: tipo }), archivo.split(/[\\/]/).pop());
  return form;
});

const teclado = (botones) => botones?.length
  ? { inline_keyboard: botones.map((fila) => (Array.isArray(fila) ? fila : [fila]).map((b) => ({
      text: String(b.texto).slice(0, 64), callback_data: String(b.dato).replace(/\s+/g, "").slice(0, 64),
    }))) }
  : undefined;

const [cmd, a, b] = process.argv.slice(2);
if (cmd === "escribiendo") await api("sendChatAction", { chat_id: CHAT, action: "typing" });
else if (cmd === "texto") await api("sendMessage", { chat_id: CHAT, text: a });
else if (cmd === "enviar") {
  const { mensajes = [] } = JSON.parse(fs.readFileSync(a, "utf8"));
  for (const m of mensajes.slice(0, 3)) {
    const trozos = String(m.texto ?? "").match(/[\s\S]{1,3900}/g) ?? ["…"];
    for (let i = 0; i < trozos.length; i++) {
      const ultimo = i === trozos.length - 1;
      await api("sendMessage", { chat_id: CHAT, text: trozos[i], reply_markup: ultimo ? teclado(m.botones) : undefined });
    }
  }
} else if (cmd === "voz") {
  const f = await api("getFile", { file_id: a });
  const datos = await conReintentos("descarga", async () => { const r = await fetch(`https://api.telegram.org/file/bot${TOKEN}/${f.file_path}`); if (!r.ok) throw new Error(`HTTP ${r.status}`); return Buffer.from(await r.arrayBuffer()); });
  fs.writeFileSync(b, datos);
} else if (cmd === "video") {
  await subirArchivo("sendVideo", "video", a, "video/mp4", { caption: b ?? "", width: 1080, height: 1920, supports_streaming: true });
  await subirArchivo("sendDocument", "document", a, "video/mp4", { caption: "📎 Archivo original en calidad completa (súbelo desde aquí a TikTok, Reels o Shorts)", disable_content_type_detection: true });
} else if (cmd === "audio") {
  await subirArchivo("sendAudio", "audio", a, "audio/mpeg", { caption: b ?? "", title: "Muestra de voz" });
} else if (cmd === "foto") {
  await subirArchivo("sendPhoto", "photo", a, "image/jpeg", { caption: b ?? "" });
} else {
  console.error("uso: escribiendo | texto <msg> | enviar <archivo> | voz <file_id> <destino> | video <mp4> [texto] | audio <mp3> [texto] | foto <jpg> [texto]");
  process.exit(1);
}
