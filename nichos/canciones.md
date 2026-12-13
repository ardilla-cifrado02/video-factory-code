# Nicho: "explicando canciones"

**Cuándo se aplica:** el usuario manda una canción (nombre y artista, o un enlace de YouTube, YouTube Music o Spotify).
Un **narrador en off** (nunca aparece) explica de qué trata la canción mientras escenas ilustradas la **dramatizan** con
personajes propios. El video sale **sin la canción**: quien publica pone los fragmentos y el final musical en su editor o
en la app, siguiendo la guía de minutos que le llega con el video.

### Investigar la canción
- **Letra con minutos:** si existe `_tmp/letra.json`, el sistema ya buscó la letra (lrclib) con el minuto de cada línea.
  Léela completa para entender la canción y usa esos minutos en `verso.minuto`. Si no coincide la canción, ignórala.
- **Puedes leer la letra completa** en una página de letras para entender la historia: leerla está permitido y es
  necesario; lo prohibido es copiarla en el guion, la pantalla o los mensajes. Complementa con anotaciones (Genius),
  entrevistas o artículos. Verifica que la fuente hable de esa canción y ese artista. Luego sigue el modo automático,
  sin preguntarle al usuario.
- **Di cuánto sabes:** en el resumen indica tu confianza: "🎧 Confianza alta: leí la letra completa" o
  "🎧 Confianza baja: encontré poco, es interpretación desde el título".
- **Artistas:** en `cancion.artista` pon a todos los que aparecen en el enlace (p. ej. "Artista A, Artista B").

### Modo automático: el usuario solo manda la canción

Con una canción (nombre y artista, o enlace) **haces todo en una sola respuesta, sin pedir aprobaciones**: investigas,
sacas la esencia, escribes la narración, armas todas las escenas ilustradas (el storyboard completo dentro de `guion.json`)
y revisas las pruebas de calidad. Lo único que el usuario confirma es **cómo suenan los nombres**, y luego se produce.

Respuesta (fase `inicio` → `voz`), un solo mensaje más la muestra de voz:
```
🎵 Canción — Artista
💡 Esencia: una frase.
🎭 Tono: nostalgia y consuelo
🧵 Hilo: la vela que se consume
⏱️ 64 s · 13 escenas · 2 versos
🎧 Confianza: alta (leí la letra completa)
🔊 Escucha cómo suenan los nombres. Si algo cambia, escríbelo; si está bien, produzco.
```
- `muestra_voz` = la frase de la narración que nombra la canción y al artista (siempre, haya o no `pronunciacion`).
- Botón `voz:ok` (✅ Suena bien, producir).
- Guarda el análisis en `estado/conversacion.json` → `esencia` (`esencia`, `emocion`, `arco`, `imagenes_clave`, `tono`,
  `hilo_conductor`, `confianza`).
- Si la confianza es baja, dilo en el resumen ("🎧 Confianza baja: …, si la entiendes distinto, dímelo"), pero igual
  deja todo listo.

### Esencia primero: una canción = una sola historia

El objetivo es sacar **la esencia** de la canción (lo que transmite) y contarla en **una sola historia** que haga
entender de qué trata. Nunca partas la canción en ideas o ángulos separados.
Lee la letra completa y fuentes confiables. Define (para ti): esencia en una frase, emoción dominante, arco (cómo empieza →
qué cambia → cómo termina), 2–3 imágenes clave de la letra (contadas con tus palabras), el hilo conductor y el **tono**.

**Tono** (elige uno según la canción; marca la voz de toda la narración):
| Tono | Cómo suena | Para canciones de… |
|---|---|---|
| confesión y lección | solemne, de quien aprendió algo duro; cierra con una enseñanza | culpa, arrepentimiento, errores propios |
| nostalgia y consuelo | cercano, como un amigo; valida lo que sientes ("está bien extrañar") | extrañar, fechas, recuerdos, duelo |
| espejo | describe lo que te pasa como un diagnóstico, en segunda persona | relaciones tóxicas, perderse por alguien, obsesión |
| misterio del título | abre una pregunta sobre el nombre o un detalle y la resuelve al final | títulos raros, siglas, frases enigmáticas |

### Narración: cómo se escribe (lo más importante del video)

No **resumas la trama** ("él la conoce, ella se va"): **interpreta**. La historia ilustrada muestra lo que pasa; la voz dice
**qué significa y por qué duele**. Estructura (en este orden, cada parte en 1–3 escenas):
1. **Herida del espectador** (gancho, ≤3 s): nombra lo que siente quien mira, sin presentar la canción. Pregunta
   ("¿Alguna vez…?"), identidad ("Esto es para los que…") o curiosidad ("Esta canción explica por qué…").
2. **La canción nace de eso**: preséntala como fruto de esa herida ("De ese vacío nace Canción, de Artista").
3. **Tesis que reencuadra**: una frase que cambia cómo se entiende ("No es una canción de amor, es una confesión de culpa").
4. **Historia con 2–3 detalles concretos y sensoriales** (objetos, horas, lugares, gestos: el suéter que guarda su perfume,
   el abrazo de las doce, el altar que imaginó). Nada de ideas generales ("lo extraña mucho"): muestra cómo se nota.
5. **El verso clave**: una frase de entrada ("y eso se siente cuando dice…", "por eso canta que…"), **pausa con `verso`**
   (ahí el usuario pone ese fragmento de la canción) y luego la explicación de lo que significa.
6. **Contraste o comportamientos reconocibles**: lo que muestra vs. lo que siente ("de día sonríe, de noche…"), o una lista
   de cosas que hace quien vive esto ("te callas cosas, aguantas más de lo que deberías…"), en segunda persona.
7. **Frase final que retoma el título o el hilo** y deja la esencia dicha con fuerza ("el frío no viene del clima, viene de
   la ausencia"). Con tono nostalgia o misterio puedes cerrar con una **pregunta reflexiva** al espectador ("¿Y a ti, quién
   te sigue doliendo así?"); nunca pidas que comente, siga o dé like.

Háblale al espectador (**tú**) en las partes 1, 6 y 7; la historia (4) va en tercera persona (él/ella) o en tú, según el tono.

**Voz de corrido** (la narración se graba entera, como una persona hablando; las únicas pausas largas son los `verso`):
- Frases de 8–20 palabras unidas con comas y conectores ("y", "pero", "porque", "hasta que", "aunque"). Frases de 2–4
  palabras solo para el golpe final o un remate (máximo 2 por video).
- Sin puntos suspensivos, paréntesis, comillas ni guiones largos: la voz los convierte en pausas raras.
- Cada escena termina donde termina una idea (coma o punto): ahí cambia la imagen sin que la voz se detenga.
- Largo: **120–160 palabras** de narración (unos 45–60 s), más los versos y el final musical: **55–75 s en total**.
  Son **10–15 escenas con voz** de 3–6 s (10–16 palabras cada una).

**Versos (`verso`)**: 1 o 2 por video, donde tu interpretación lo pida (nunca al azar ni en el gancho). Va en la escena
cuya narración termina con la frase de entrada; después de su voz queda un silencio para el fragmento:
`"verso": { "segundos": 3, "donde": "primer coro, la parte donde dice que lo sigue esperando", "minuto": "1:05" }`
- `segundos`: lo que dura ese fragmento (2–5). `donde`: qué parte es, **descrita con tus palabras (nunca copies la letra)**.
  `minuto`: en qué minuto de la canción está (búscalo; si no lo sabes, déjalo vacío y sé preciso en `donde`).
- Esa escena debe tener una imagen fuerte y lenta para el verso (la imagen clave de ese fragmento, con `foco` o una metáfora)
  y su acción con `en` ocurre antes de la pausa. No lleva subtítulos durante el verso.
- La escena siguiente explica lo que significa ese verso.
Al entregar el video, el sistema le dice al usuario en qué segundo va cada verso y qué parte de la canción poner.

**Guion = una historia continua** que sigue el arco de la canción en su orden (estrofa → coro → giro → final):
- Los **mismos personajes** y el **mismo hilo conductor** de principio a fin; el escenario cambia solo si la historia lo pide.
- Cada escena **avanza la misma historia** (causa → consecuencia), nunca abre un tema nuevo ni es un dato suelto.
- Las imágenes clave del análisis aparecen dibujadas (metáforas literales).

**Prueba antes de responder** (revísala tú, en silencio, y corrige lo que falle):
- Leyendo solo las narraciones seguidas, en voz alta, suena como **una persona contando algo de corrido**, no como tarjetas.
- Tiene tesis, 2–3 detalles concretos, al menos un verso con su explicación y una frase final que retoma el título.
- Cada escena responde "¿de qué trata la canción?". Si se puede quitar sin que la historia pierda sentido, sobra.
- Ninguna frase copia la letra.

Estructura del video:
1. **Gancho (0–3 s), escena `ilustrada` ya en movimiento.** El `texto` de la escena 1 resume el gancho en ≤4 palabras.
2. **Narración** (pasos 2–7 de arriba) en escenas `ilustrada` siguiendo las reglas visuales.
3. **Cierre**: la frase final (o la pregunta reflexiva) y se corta. **Prohibido** pedir que sigan, comenten o den like.
4. **Final musical (8 s por defecto)**: 2–3 escenas con `"musical": true` y `"segundos": 2.7` (sin `narracion`), tomas lentas y
   emotivas del momento más fuerte (van en cámara lenta, sin subtítulos). Encima aparece sola la etiqueta "🎵 Canción — Artista".
   Ahí el usuario pone la canción al publicar; en Telegram le llega en qué segundo empieza.

En `guion.json` (raíz): `"nicho": "explicando canciones"`, `"estilo": "ilustrado"`, `"subtitulos_estilo": "cursiva"`,
`"cancion": { "titulo", "artista", "color" }` (color de acento) y
`"publicacion": { "descripcion": "1–2 frases", "pregunta": "la pregunta para comentarios", "hashtags": ["…"] }` —
la pregunta va en la descripción del post, nunca en el video. Las plantillas `hoy_te_explico` y `tarjeta_cancion` quedan
disponibles, pero ya no se usan como gancho ni cierre.

Reglas obligatorias:
- **Nunca uses la letra literal**, ni en la narración ni en pantalla ni en diálogos (derechos de autor). Explica con
  palabras propias; puedes nombrar imágenes de la canción ("como pétalos en la cama") sin copiar versos.
- **Nunca dibujes al artista** ni lo hagas reconocible: los personajes son genéricos (él/ella). Nombrar la canción y al
  artista sí está permitido.
- **Enlaces:** si el usuario manda un enlace de YouTube, YouTube Music o Spotify, el flujo ya leyó sus datos en
  `_tmp/enlace.json` (`titulo`, `cancion`, `artista`, `canal`, `anio`, `duracion`, `descripcion`; desde GitHub normalmente solo llegan título y artista, sin descripción). El título del video suele traer
  "Artista - Canción (Video Oficial)": sepáralos bien. Si la descripción trae la letra, léela **solo para entender** la
  historia; nunca copies versos. Si el enlace no se pudo leer (`error`), pídele el nombre de la canción.
- Si no encuentras la letra ni información suficiente, interpreta con lo que sí encontraste (título, artista, artículos,
  comentarios), marca la confianza como baja en el resumen y **sigue igual con el modo automático**: nunca te detengas a
  preguntar de qué trata. El usuario corregirá si hace falta. No inventes datos concretos que no estén en la letra.
- Presenta el significado como interpretación ("habla de…", "se siente como…").
- El video va **sin la canción**: el usuario la agrega desde la biblioteca de TikTok/Instagram al publicar.
