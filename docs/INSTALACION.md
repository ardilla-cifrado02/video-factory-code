# Instalación paso a paso

Tiempo estimado: 30–45 minutos. No hace falta instalar nada en tu computadora para usar la fábrica: todo corre en GitHub.
Solo necesitas una terminal para publicar el receptor de Telegram (paso 4) y para sacar el token de Claude (paso 3).

> **Nunca pegues una clave en un archivo del repositorio ni en un chat.** Todas van como *secretos*: de GitHub
> (Settings → Secrets and variables → Actions) o del Worker de Cloudflare (`wrangler secret put`).

## 1. Crea tu copia (privada)

1. Arriba en esta página: **Use this template → Create a new repository**.
2. Ponle un nombre y elige **Private**.
   **Importante:** el bot guarda en el repositorio la memoria de tus conversaciones (`estado/`) y tus guiones (`videos/`).
   En un repositorio público cualquiera podría leerlos.
3. Un repositorio privado tiene **2000 minutos gratis al mes** de GitHub Actions. Cada mensaje al bot gasta 1–3 minutos y
   cada video producido unos 5–6, así que alcanza para unos 150–250 videos al mes.

## 2. Crea tu bot de Telegram

1. En Telegram, abre **@BotFather** → `/newbot` → elige nombre y usuario. Te da el **token del bot** (`123456:ABC…`). Guárdalo.
2. **Tu chat ID:** escríbele cualquier cosa a tu bot nuevo y abre en el navegador
   `https://api.telegram.org/bot<TOKEN>/getUpdates`. Busca `"chat":{"id":123456789`: ese número es tu **chat ID**.
   Hazlo **antes** del paso 5, porque con el webhook activo `getUpdates` deja de responder.
   El bot **solo obedece a ese chat**: cualquier otra persona que le escriba será ignorada.

## 3. Token de Claude (el cerebro)

Necesitas una suscripción **Claude Pro o Max**.
1. Instala Claude Code en tu computadora (requiere Node.js 18 o superior): `npm install -g @anthropic-ai/claude-code`
2. Ejecuta `claude setup-token`, inicia sesión en el navegador y copia el token que empieza con `sk-ant-oat…`.

## 4. Publica el receptor (Cloudflare Worker)

Telegram no puede despertar a GitHub directamente. Un Worker gratuito de Cloudflare recibe tus mensajes, verifica que
vengan de tu chat y le avisa a GitHub.

1. Crea una cuenta gratis en **cloudflare.com**.
2. **Token de GitHub para el Worker:** en GitHub → Settings → Developer settings → Personal access tokens →
   **Fine-grained tokens** → *Generate new token*:
   - *Repository access:* **Only select repositories** → tu copia.
   - *Permissions → Repository permissions → **Contents: Read and write*** (lo necesita para lanzar los flujos).
   - Copia el token (`github_pat_…`).
3. En `bot/wrangler.jsonc` cambia `"GITHUB_REPO": "TU_USUARIO/video-factory-code"` por `tu-usuario/tu-repositorio`
   (esto no es secreto). Si quieres, cambia también `"name"`: es el nombre del Worker y aparece en su dirección.
4. En una terminal, dentro de la carpeta `bot/` de tu copia:
   ```bash
   npm install
   npx wrangler login                      # abre el navegador para entrar a Cloudflare
   npx wrangler secret put TELEGRAM_BOT_TOKEN
   npx wrangler secret put TELEGRAM_CHAT_ID
   npx wrangler secret put GITHUB_TOKEN    # el token del punto 2
   npx wrangler secret put WEBHOOK_SECRET  # invéntalo: 20–60 letras, números, _ o -
   npx wrangler deploy
   ```
   Al final aparece la dirección del Worker, por ejemplo `https://fabrica-videos-bot.TU-CUENTA.workers.dev`.

## 5. Conecta Telegram con el Worker

Ejecuta esto una vez (reemplaza los tres valores). Así Telegram le entrega cada mensaje al Worker con tu secreto:
```bash
curl -s "https://api.telegram.org/bot<TOKEN>/setWebhook" \
  -d "url=https://<TU-WORKER>.workers.dev/telegram" \
  -d "secret_token=<WEBHOOK_SECRET>"
```
Debe responder `"ok":true`. Escríbele `/start` a tu bot: si contesta **"Estoy activo"**, el Worker funciona.

## 6. Secretos de GitHub

En tu repositorio: **Settings → Secrets and variables → Actions → New repository secret**.

| Secreto | Obligatorio | Valor |
|---|---|---|
| `TELEGRAM_BOT_TOKEN` | Sí | El token de @BotFather |
| `TELEGRAM_CHAT_ID` | Sí | Tu chat ID |
| `CLAUDE_CODE_OAUTH_TOKEN` | Sí | El token de `claude setup-token` |
| `GEMINI_API_KEY_VOZ` | No (recomendado) | Clave de [Google AI Studio](https://aistudio.google.com/apikey) para la voz de Gemini. Sin ella se usa Edge TTS |
| `CEREBRO_API_KEY` | No | Cerebro de respaldo si Claude llega a su límite: clave de Google AI Studio, de NVIDIA (`nvapi-…`, [build.nvidia.com](https://build.nvidia.com)) o de OpenRouter (`sk-or-…`). El tipo se detecta solo |

Las **variables** opcionales (nichos, voces, modelos) están en [CONFIGURACION.md](CONFIGURACION.md).

## 7. Prueba cada pieza

En la pestaña **Actions** de tu repositorio, cada prueba se lanza con *Run workflow*:

| Flujo | Qué comprueba |
|---|---|
| **Prueba de claves (cerebro y voz)** | Qué tipo de clave pusiste y si tiene cuota (sin mostrarla) |
| **Prueba de Claude en la nube** | Que el token de Claude funciona |
| **Prueba de Whisper** | La transcripción de notas de voz |
| **Muestras de voces** | Te manda a Telegram la misma frase con varias voces, para elegir de oído |
| **Prueba cerebro de respaldo** | El modelo de respaldo, sin tocar tu conversación real |

## 8. ¡Úsalo!

- Escríbele un tema al bot, por texto o nota de voz. Te propondrá 4 enfoques con botones.
- Con el nicho `canciones` activo (viene así por defecto), mándale el nombre o el enlace de una canción: hará todo solo y
  solo te pedirá confirmar cómo suenan los nombres.
- `/nuevo` empieza otro tema en cualquier momento.
- Los videos también quedan 7 días en Actions → la ejecución → *Artifacts*.

## Si algo falla

| Síntoma | Revisa |
|---|---|
| El bot no responde a `/start` | El webhook (paso 5): `https://api.telegram.org/bot<TOKEN>/getWebhookInfo` muestra el último error |
| Responde a `/start`, pero no a los temas | El `GITHUB_TOKEN` del Worker (permiso *Contents: Read and write* sobre tu repo) y `GITHUB_REPO` en `wrangler.jsonc` |
| "Algo falló procesando tu mensaje" | Actions → *Mensaje de Telegram* → la ejecución roja: el paso que falló lo dice |
| "Claude no respondió" | Llegaste al límite de uso de tu plan: espera unas horas o configura `CEREBRO_API_KEY` |
| La voz sale distinta a la de Gemini | Se acabó la cuota del día de Gemini y se usó Edge: se recupera solo al día siguiente |

## Uso local (opcional, para desarrollar)

Necesitas Node.js 22 y ffmpeg. Whisper local es opcional (en la nube se usa `faster-whisper`, con `pipeline/requirements.txt`).
```bash
cd pipeline && npm ci && cd ..
cd remotion && npm ci && cd ..
node pipeline/producir.mjs videos/ejemplo-historia-napoleon --sin-whisper   # voz + plan (sin Whisper, tiempos estimados)
cd remotion
npx remotion studio                       # vista previa: catálogos de personajes, escenarios, hilos y el video
npx remotion render Video out/prueba.mp4 --props=public/v/napoleon-y-los-conejos/props.json
```
Para la voz de Gemini en local, define `GEMINI_API_KEY_VOZ` en tu terminal (no en un archivo del repo); `.env.example`
lista todas las variables.
