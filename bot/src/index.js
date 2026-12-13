// Receptor del bot de Telegram (Cloudflare Worker).
// Telegram -> este Worker -> GitHub (repository_dispatch "telegram") -> Actions hace el trabajo y responde.
// Seguridad: solo acepta llamadas de Telegram con el secreto del webhook y solo mensajes de TU chat.

const api = (env, metodo, datos) =>
  fetch(`https://api.telegram.org/bot${env.TELEGRAM_BOT_TOKEN}/${metodo}`, {
    method: "POST",
    headers: { "content-type": "application/json" },
    body: JSON.stringify(datos),
  });

// Solo lo necesario para GitHub (el payload tiene limite de tamano)
function resumir(u) {
  const m = u.message ?? u.callback_query?.message;
  return {
    update_id: u.update_id,
    tipo: u.callback_query ? "boton" : u.message?.voice || u.message?.audio ? "voz" : u.message?.text ? "texto" : "otro",
    texto: u.message?.text ?? u.message?.caption ?? null,
    boton: u.callback_query?.data ?? null,
    voz: u.message?.voice
      ? { file_id: u.message.voice.file_id, segundos: u.message.voice.duration }
      : u.message?.audio
        ? { file_id: u.message.audio.file_id, segundos: u.message.audio.duration }
        : null,
    message_id: m?.message_id ?? null,
    fecha: m?.date ?? null,
  };
}

async function despertarGitHub(env, datos) {
  const r = await fetch(`https://api.github.com/repos/${env.GITHUB_REPO}/dispatches`, {
    method: "POST",
    headers: {
      authorization: `Bearer ${env.GITHUB_TOKEN}`,
      accept: "application/vnd.github+json",
      "x-github-api-version": "2022-11-28",
      "user-agent": "fabrica-videos-bot",
    },
    body: JSON.stringify({ event_type: "telegram", client_payload: datos }),
  });
  return r.status === 204;
}

async function procesar(u, env) {
  const chat = env.TELEGRAM_CHAT_ID;
  if (u.callback_query) await api(env, "answerCallbackQuery", { callback_query_id: u.callback_query.id, text: "Recibido" });
  const datos = resumir(u);
  if (datos.tipo === "otro") {
    await api(env, "sendMessage", { chat_id: chat, text: "Por ahora entiendo texto, notas de voz y botones." });
    return;
  }
  if (datos.texto === "/start" || datos.texto === "/ping") {
    await api(env, "sendMessage", { chat_id: chat, text: "Estoy activo. Mándame un tema (texto o nota de voz) y empiezo." });
    return;
  }
  await api(env, "sendChatAction", { chat_id: chat, action: "typing" });
  const ok = await despertarGitHub(env, datos);
  if (!ok) await api(env, "sendMessage", { chat_id: chat, text: "No pude despertar a GitHub. Revisa el token del Worker." });
}

export default {
  async fetch(req, env, ctx) {
    const url = new URL(req.url);
    if (req.method !== "POST" || url.pathname !== "/telegram") return new Response("fabrica-videos: ok");
    if (req.headers.get("x-telegram-bot-api-secret-token") !== env.WEBHOOK_SECRET) return new Response("no autorizado", { status: 401 });
    const u = await req.json();
    const chat = u.message?.chat?.id ?? u.callback_query?.message?.chat?.id;
    if (String(chat) !== String(env.TELEGRAM_CHAT_ID)) return new Response("ignorado"); // cualquier otro chat se ignora
    ctx.waitUntil(procesar(u, env));
    return new Response("ok");
  },
};
