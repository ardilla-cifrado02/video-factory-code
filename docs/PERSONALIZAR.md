# Personalizar la fábrica

## El cerebro: `CLAUDE.md` + nichos

- **`CLAUDE.md`** es el cerebro general: cómo conversa por Telegram (fases y botones), el formato de `guion.json`, las
  plantillas de escena, el estilo ilustrado y las reglas visuales. Vale para cualquier tema.
- **`nichos/*.md`** agrega reglas para un tipo de tema. El que viene incluido, `canciones.md`, trabaja en modo automático:
  con solo el nombre de una canción hace todo y entrega una guía de en qué segundo poner cada fragmento.
- La variable **`NICHOS`** decide cuáles se leen. En cada mensaje, el flujo le indica al cerebro qué archivos leer.

### Crear tu nicho

1. Copia `nichos/_plantilla.md` como `nichos/recetas.md` (por ejemplo) y complétalo.
2. En GitHub → Settings → Secrets and variables → Actions → **Variables**, pon `NICHOS` = `canciones,recetas`
   (o solo `recetas`).
3. Escríbele al bot un tema de ese nicho. Si algo no sale como quieres, ajusta el archivo: es texto, sin código.

Consejos:
- Sé concreto: "frases de 8–20 palabras", "máximo 4 palabras en pantalla", "cierra con una pregunta". Las reglas
  vagas dan resultados vagos.
- Incluye la **prueba antes de responder**: una lista corta que el cerebro revise antes de mandar el guion.
  Mira el final de `nichos/canciones.md` como ejemplo.
- Si tu nicho necesita datos del exterior (como la letra con minutos de las canciones), se agrega un paso en
  `.github/workflows/telegram.yml` que deja un archivo en `_tmp/`, y el nicho le dice al cerebro que lo lea.
  Busca el paso "Buscar la letra" como ejemplo.

### Lo que el cerebro puede y no puede tocar

El cerebro solo escribe en `estado/`, `videos/` y `_tmp/respuesta.json`. Si intenta cambiar código, el flujo descarta
esos cambios. Las mejoras del sistema las hace una persona; el cerebro las anota en `estado/conversacion.json` →
`pendientes_sistema`.

## Voces

Ver [CONFIGURACION.md](CONFIGURACION.md#voz): voces de Gemini y de Edge, acento y perfil, todo con variables.
Para nombres que la voz pronuncia mal, el guion tiene un diccionario `pronunciacion`
(`{ "NSQK": "Nescuik" }`): en pantalla se ve el original y la voz dice la versión escrita "como suena".

## Escenas y estilo visual (código)

Todo lo visual está en `remotion/src`:

| Carpeta / archivo | Qué es |
|---|---|
| `plantillas/` | Plantillas tipográficas (gancho, titular, lista, cifra…) |
| `ilustrado/` | El estilo de muñequitos: `personajes`, `animales`, `escenarios`, `ambiente.tsx` (muebles automáticos), `hilos.tsx` (objetos con estado), `metaforas.tsx`, `celular` |
| `ilustrado/tipos.ts` | Los valores permitidos (escenarios, acciones, objetos…): si agregas uno, súmalo aquí y documéntalo en `CLAUDE.md` |
| `Video.tsx` | Arma el video completo: transiciones, audio, subtítulos y barra de progreso |

Para ver los cambios: `cd remotion && npx remotion studio`. Las composiciones `CatalogoPersonajes`, `CatalogoAnimales`,
`CatalogoEscenarios` y `CatalogoHilos` muestran todo lo disponible en una sola imagen.

**Regla de oro:** si agregas algo nuevo al código (un escenario, una acción o una metáfora), descríbelo en la tabla
correspondiente de `CLAUDE.md`. El cerebro solo usa lo que está documentado ahí.

## Recursos (emojis, sonidos, imágenes)

`recursos/` tiene emojis 3D y efectos de sonido, con su catálogo en `recursos/catalogo.json`. Para agregar los tuyos,
sigue las reglas de `recursos/README.md`: solo licencias seguras (CC0, MIT…), un `_fuente.json` por carpeta y luego
`node recursos/herramientas/catalogar.mjs`.

## Idioma

El sistema está escrito en español, pero nada lo ata a ese idioma: traduce `CLAUDE.md` y tus nichos, cambia
`VOZ_ACENTO` y las voces de Edge, y pon `WHISPER_IDIOMA` (por ejemplo `en` o `pt`). El cerebro escribirá en el
idioma de sus instrucciones.
