// Voz con Edge TTS (gratis, sin clave). crearHablante(voz, velocidad) -> async (texto, archivo) con 3 reintentos.
// Configuración (variables del repositorio en GitHub, todas opcionales):
//   VOZ_EDGE_HOMBRE / VOZ_EDGE_MUJER     voces de Edge (por defecto es-MX-JorgeNeural / es-MX-DaliaNeural)
//   VOZ_GEMINI_HOMBRE / VOZ_GEMINI_MUJER voces de Gemini TTS (por defecto Achird / Sulafat)
//   VOZ_ACENTO                           cómo debe hablar la voz de Gemini (por defecto español latinoamericano neutro)
//   VOZ_PERFIL                           quién habla (por defecto un narrador de videos cortos)
import fs from "node:fs";
import path from "node:path";
import { MsEdgeTTS, OUTPUT_FORMAT } from "msedge-tts";

const env = (k, d) => (process.env[k] || "").trim() || d;
export const VOCES = { masculino: env("VOZ_EDGE_HOMBRE", "es-MX-JorgeNeural"), femenino: env("VOZ_EDGE_MUJER", "es-MX-DaliaNeural") };
export const vozDe = (guion) => guion?.voz?.id ?? VOCES[guion?.voz?.genero] ?? VOCES.masculino;

export function crearHablante(voz, velocidad = "+8%") {
  let tts = null;
  const conectar = async () => { tts = new MsEdgeTTS(); await tts.setMetadata(voz, OUTPUT_FORMAT.AUDIO_24KHZ_96KBITRATE_MONO_MP3); };
  return async function hablar(texto, archivo) {
    if (!tts) await conectar();
    for (let intento = 1; intento <= 3; intento++) {
      try {
        const tmp = fs.mkdtempSync(path.join(path.dirname(archivo), "tts-"));
        const { audioFilePath } = await tts.toFile(tmp, texto, { rate: velocidad });
        fs.renameSync(audioFilePath, archivo);
        fs.rmSync(tmp, { recursive: true, force: true });
        return;
      } catch (err) {
        console.warn(`  ! TTS intento ${intento}: ${err.message}`);
        await new Promise((r) => setTimeout(r, 1500 * intento));
        await conectar();
      }
    }
    throw new Error("No se pudo generar la voz");
  };
}

// --- Voz de Gemini (mejor entonacion) con respaldo automatico a Edge ---
// Usa GEMINI_API_KEY_VOZ. Prueba los modelos TTS en orden; si no hay cuota o fallan, usa Edge.
// guion.voz: { genero, estilo, gemini: "Achird" (otra voz de Gemini para ese video), motor: "edge" para forzar Edge }
import { execFileSync } from "node:child_process";
export const VOCES_GEMINI = { masculino: env("VOZ_GEMINI_HOMBRE", "Achird"), femenino: env("VOZ_GEMINI_MUJER", "Sulafat") };
const MODELOS_TTS = [process.env.GEMINI_TTS_MODELO, "gemini-3.8-flash-tts", "gemini-3.1-flash-tts-preview", "gemini-2.5-flash-preview-tts"].filter(Boolean);
const modelosAgotados = new Set();

export function promptVoz(texto, estilo) {
  return [
    "# PERFIL DE AUDIO",
    `${env("VOZ_PERFIL", "Narrador de videos cortos para redes sociales")}. Habla en ${env("VOZ_ACENTO", "español latinoamericano neutro, claro y natural")}.`,
    "# NOTAS DE DIRECCION",
    `Estilo: ${estilo || "cercano y cálido, como quien le cuenta a un amigo algo que le importa"}.`,
    "Ritmo: fluido y de corrido, como una persona real; pausas cortas solo en comas y puntos; nunca pausas largas.",
    "Entonación: viva y expresiva, con más emoción en las frases clave y en la frase final; las preguntas suben al final.",
    "Lee exactamente la transcripción, sin agregar ni quitar palabras.",
    "# TRANSCRIPCION",
    texto,
  ].join("\n");
}

async function geminiTTS(texto, archivo, { voz, estilo, clave }) {
  for (const modelo of MODELOS_TTS) {
    if (modelosAgotados.has(modelo)) continue;
    for (let intento = 1; intento <= 2; intento++) {
      let r, j;
      try {
        r = await fetch(`https://generativelanguage.googleapis.com/v1beta/models/${modelo}:generateContent`, {
          method: "POST", headers: { "Content-Type": "application/json", "x-goog-api-key": clave }, signal: AbortSignal.timeout(180000),
          body: JSON.stringify({ contents: [{ parts: [{ text: promptVoz(texto, estilo) }] }],
            generationConfig: { responseModalities: ["AUDIO"], speechConfig: { voiceConfig: { prebuiltVoiceConfig: { voiceName: voz } } } } }),
        });
        j = await r.json().catch(() => ({}));
      } catch (e) { console.warn(`  ! Gemini ${modelo}: ${e.message}`); continue; }
      const audio = j.candidates?.[0]?.content?.parts?.find((p) => p.inlineData)?.inlineData;
      if (r.ok && audio?.data) {
        const pcm = archivo + ".pcm", rate = String(audio.mimeType).match(/rate=(\d+)/)?.[1] ?? "24000";
        fs.writeFileSync(pcm, Buffer.from(audio.data, "base64"));
        try {
          execFileSync("ffmpeg", ["-v", "error", "-y", "-f", "s16le", "-ar", rate, "-ac", "1", "-i", pcm, ...(archivo.endsWith(".mp3") ? ["-c:a", "libmp3lame", "-b:a", "128k"] : []), archivo]);
        } catch (e) { console.warn(`  ! no pude convertir el audio de Gemini (${e.message})`); return null; } finally { fs.rmSync(pcm, { force: true }); }
        return modelo;
      }
      const msg = String(j.error?.message ?? r.status).slice(0, 160);
      console.warn(`  ! Gemini ${modelo} (HTTP ${r.status}): ${msg}`);
      if (r.status === 429 || r.status === 404 || r.status === 403 || r.status === 400) { modelosAgotados.add(modelo); break; }
      await new Promise((res) => setTimeout(res, 3000 * intento));
    }
  }
  return null;
}

// -> async hablar(texto, archivo, { soloEdge }) que devuelve el motor usado ("gemini:<modelo>" o "edge:<voz>")
export function crearVoz(guion = {}) {
  const genero = guion.voz?.genero === "femenino" ? "femenino" : "masculino";
  const clave = process.env.GEMINI_API_KEY_VOZ?.trim();
  const usarGemini = clave && guion.voz?.motor !== "edge";
  const edgeVoz = vozDe(guion), edge = crearHablante(edgeVoz, guion.voz?.velocidad ?? "+8%");
  const voz = guion.voz?.gemini ?? VOCES_GEMINI[genero];
  return async function hablar(texto, archivo, { soloEdge = false } = {}) {
    if (usarGemini && !soloEdge) {
      const modelo = await geminiTTS(texto, archivo, { voz, estilo: guion.voz?.estilo, clave });
      if (modelo) return `gemini:${modelo}:${voz}`;
      console.warn("  ! Gemini sin cuota o con error: uso la voz de Edge");
    }
    await edge(texto, archivo);
    return `edge:${edgeVoz}`;
  };
}
