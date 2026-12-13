# video-factory-code

**Una fábrica de videos cortos verticales (TikTok, Reels, Shorts) que se maneja desde Telegram y corre entera en la nube.**
Le mandas un tema por texto o nota de voz, una IA escribe el guion, el sistema graba la voz, sincroniza cada palabra,
anima las escenas con código y te devuelve el MP4 por el mismo chat. No hace falta tener la computadora prendida.

> 🇬🇧 *A Telegram-controlled factory for short vertical videos that runs entirely on GitHub Actions. Send a topic (text or
> voice note) and an AI brain (Claude Code) writes the script, an AI voice reads it, Whisper aligns every word and Remotion
> animates hand-drawn scenes in code; the MP4 comes back to your chat. Docs are in Spanish; see
> [docs/INSTALACION.md](docs/INSTALACION.md) for setup.*

## Cómo funciona

```mermaid
flowchart LR
  T[Tú en Telegram] -->|texto, nota de voz o botón| W[Cloudflare Worker]
  W -->|repository_dispatch| A[GitHub Actions]
  A --> C[Cerebro: Claude Code<br/>o modelo de respaldo]
  C -->|guion.json + memoria| R[(Tu repositorio)]
  C -->|respuesta y botones| T
  R -->|guion aprobado| P[Producción]
  P --> V[Voz: Gemini TTS / Edge TTS]
  V --> WH[Whisper: tiempo de cada palabra]
  WH --> RE[Remotion: escenas animadas]
  RE -->|MP4 + texto para publicar| T
```

1. **Le escribes al bot** un tema ("por qué los gatos ronronean") o, con el nicho de canciones, el nombre o el enlace de una canción.
2. **El cerebro** (Claude Code con tu suscripción, dentro de GitHub Actions) lee `CLAUDE.md` y los nichos activos, propone
   opciones, escribe el guion y el storyboard, y guarda la memoria de la conversación en el repositorio.
3. **Apruebas con botones.** La producción graba la voz, mide con Whisper cuándo se dice cada palabra y sincroniza ahí
   las acciones de las escenas.
4. **Remotion renderiza** el video vertical 1080×1920, y te llega a Telegram con la descripción y los hashtags listos.

Los videos salen **sin música**: la agregas al publicar, desde la biblioteca con licencia de cada app.

## Qué trae

- **Estilo ilustrado hecho 100 % con código:** muñequitos con vestuario, animales, 12 escenarios que se amueblan solos,
  clima, horas del día, metáforas visuales ("caer por alguien" → se cae de verdad), chats de celular animados y
  **hilos conductores** (una vela, una rosa o un reloj que cambian de estado entre escenas).
- **Plantillas tipográficas:** gancho, titular, lista, cifra, impacto, revelación, cierre…
- **Voz con IA y respaldo automático:** Gemini TTS (dirigida por un "estilo" por video) y, si falla o se acaba la cuota, Edge TTS, gratis.
- **Subtítulos karaoke** y acciones sincronizadas con la palabra exacta, gracias a Whisper.
- **Nichos enchufables:** el cerebro general sirve para cualquier tema, y cada nicho (`nichos/*.md`) agrega su propio modo.
  Incluye `canciones`: explica de qué trata una canción en modo automático, con una guía de en qué segundo poner cada
  fragmento de la canción, y nunca copia la letra.
- **Cerebro de respaldo:** si Claude llega a su límite, responde Gemini, NVIDIA u OpenRouter, según la clave que pongas.
- **Biblioteca de recursos libres:** emojis 3D de Microsoft Fluent (MIT) y efectos de sonido de Kenney (CC0).

## Qué necesitas

| | Para qué | Costo |
|---|---|---|
| Cuenta de **GitHub** | Guarda el proyecto y corre todo en Actions | Gratis (repositorio privado: 2000 min/mes) |
| Bot de **Telegram** | Tu control remoto | Gratis |
| Cuenta de **Cloudflare** | El Worker que despierta a GitHub cuando escribes | Gratis |
| **Claude Pro o Max** | El cerebro (Claude Code) | De pago (suscripción) |
| Clave de **Google AI Studio** *(opcional)* | Voz de Gemini | Gratis con cuota diaria |
| Clave de respaldo *(opcional)* | Cerebro si Claude llega a su límite | Gratis o de pago, según el proveedor |

👉 **Instalación paso a paso:** [docs/INSTALACION.md](docs/INSTALACION.md)
👉 **Secretos y variables:** [docs/CONFIGURACION.md](docs/CONFIGURACION.md)
👉 **Crear tu propio nicho, cambiar voces y estilo:** [docs/PERSONALIZAR.md](docs/PERSONALIZAR.md)

## Estructura

| Carpeta | Contenido |
|---|---|
| `CLAUDE.md` | El cerebro general: fases, guion, estilos, plantillas y reglas visuales |
| `nichos/` | Módulos de nicho (`canciones.md`) y una plantilla para crear el tuyo |
| `bot/` | Receptor de Telegram (Cloudflare Worker) |
| `pipeline/` | Scripts de la nube: voz, Whisper, producción, Telegram, cerebro de respaldo |
| `remotion/` | Las escenas animadas (React + Remotion) |
| `recursos/` | Emojis, efectos de sonido y su catálogo |
| `videos/` | Un guion por video (trae dos ejemplos) |
| `estado/` | La memoria de la conversación con el bot |
| `.github/workflows/` | Los trabajos de la nube y las pruebas de cada pieza |

## Uso responsable

- **Letras y música:** el nicho de canciones interpreta con palabras propias y tiene un detector que avisa si el guion
  copia la letra. La música la pones tú desde la biblioteca licenciada de cada red social.
- **Personas reales:** los personajes son genéricos; el sistema no dibuja a artistas ni a personas reconocibles.
- **Contenido generado con IA:** revisa lo que publicas y márcalo como contenido con IA si la plataforma lo pide.

## Licencias

El código está bajo licencia [MIT](LICENSE). Los recursos de terceros y sus licencias están en [CREDITOS.md](CREDITOS.md).
**Remotion** tiene su propia licencia: es gratis para personas y empresas pequeñas, y las empresas más grandes necesitan
una licencia de empresa ([remotion.dev/license](https://www.remotion.dev/license)).
