# Configuración: secretos y variables

Todo se configura en GitHub, en **Settings → Secrets and variables → Actions**. No hace falta tocar código.
- **Secrets** (claves): se guardan cifradas y nadie las puede volver a leer, ni siquiera tú.
- **Variables** (ajustes): texto visible y fácil de cambiar.

## Secretos

| Nombre | Uso |
|---|---|
| `TELEGRAM_BOT_TOKEN` | Token del bot (@BotFather) |
| `TELEGRAM_CHAT_ID` | El único chat al que el bot obedece y responde |
| `CLAUDE_CODE_OAUTH_TOKEN` | Cerebro principal: `claude setup-token` (Claude Pro o Max) |
| `GEMINI_API_KEY_VOZ` | *(opcional)* Voz de Gemini TTS. Sin ella, todo se graba con Edge TTS |
| `CEREBRO_API_KEY` | *(opcional)* Cerebro de respaldo. Por el formato de la clave se elige el motor: `nvapi-…` → NVIDIA, `sk-or-…` → OpenRouter, cualquier otra → Google Gemini (Gemini CLI) |

El Worker de Cloudflare tiene sus propios secretos (`wrangler secret put`): `TELEGRAM_BOT_TOKEN`, `TELEGRAM_CHAT_ID`,
`GITHUB_TOKEN` y `WEBHOOK_SECRET`. Ver [INSTALACION.md](INSTALACION.md).

## Variables (todas opcionales)

### Cerebro y nichos
| Variable | Por defecto | Qué hace |
|---|---|---|
| `NICHOS` | `canciones` | Nichos activos, separados por comas (`canciones,recetas`). Cada uno es un archivo `nichos/<nombre>.md`. `ninguno` deja solo el flujo general |
| `CEREBRO` | `claude` | `respaldo` salta Claude y usa directamente `CEREBRO_API_KEY` |
| `CEREBRO_MODELO` | según el proveedor | Modelo del respaldo NVIDIA u OpenRouter (por ejemplo `nvidia/nemotron-3-ultra-550b-a55b`) |
| `GEMINI_MODELO` | el de Gemini CLI | Modelo del respaldo cuando la clave es de Google |

### Voz
| Variable | Por defecto | Qué hace |
|---|---|---|
| `VOZ_GEMINI_HOMBRE` | `Achird` | Voz de Gemini cuando el guion pide `voz.genero: masculino` |
| `VOZ_GEMINI_MUJER` | `Sulafat` | Voz de Gemini para `femenino` |
| `VOZ_EDGE_HOMBRE` | `es-MX-JorgeNeural` | Voz de Edge (respaldo, gratis) para `masculino` |
| `VOZ_EDGE_MUJER` | `es-MX-DaliaNeural` | Voz de Edge para `femenino` |
| `VOZ_ACENTO` | `español latinoamericano neutro, claro y natural` | Cómo habla la voz de Gemini, por ejemplo `español con acento peruano suave` o `español de España` |
| `VOZ_PERFIL` | `Narrador de videos cortos para redes sociales` | Quién habla (personaje de la voz de Gemini) |
| `WHISPER_IDIOMA` | `es` | Idioma de las notas de voz y de la narración, para Whisper (`en`, `pt`, `fr`…) |
| `GEMINI_TTS_MODELO` | — | Fuerza un modelo de Gemini TTS. Si no lo pones, prueba varios en orden y usa el primero con cuota |

**Elegir voces de oído:** Actions → **Muestras de voces** → *Run workflow*, con la frase y la lista de voces de Gemini
(por ejemplo `Achird,Charon,Algieba,Sulafat`). Te llegan a Telegram para comparar.
Voces de Edge en español: `es-MX-…`, `es-PE-…`, `es-CO-…`, `es-AR-…`, `es-ES-…` (la lista completa está en la página
"Language and voice support" de Azure AI Speech: las voces *Neural* de Edge son las mismas).

Un guion puede usar otra voz solo para ese video: `"voz": { "gemini": "Charon" }` o `"voz": { "motor": "edge" }`.

## Cuotas y límites

| Servicio | Límite | Qué pasa al llegar |
|---|---|---|
| Claude Pro / Max | Uso por ventana de horas, según tu plan | Responde el cerebro de respaldo (si configuraste `CEREBRO_API_KEY`) y te avisa |
| Gemini TTS (gratis) | Peticiones por día | Ese video se graba con Edge TTS, sin que hagas nada |
| GitHub Actions | 2000 min/mes en repositorios privados | Las ejecuciones esperan al mes siguiente (o pagas minutos extra) |
| Artifacts de GitHub | ~500 MB en el plan gratis | Los videos se guardan solo 7 días; igual te llegan por Telegram |
| Telegram | Archivos de hasta 50 MB por bot | Los videos de 60–90 s pesan 15–30 MB |
