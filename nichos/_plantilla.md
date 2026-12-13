# Nicho: "<nombre del nicho>"

<!-- Copia este archivo como nichos/<nombre>.md (sin guion bajo al inicio), complétalo y agrega <nombre> a la variable
     NICHOS del repositorio (por ejemplo "canciones,<nombre>"). El cerebro lo lee en cada mensaje, junto con CLAUDE.md.
     Escribe en segunda persona, como instrucciones para el cerebro. Borra estos comentarios. -->

**Cuándo se aplica:** <qué tipo de mensaje activa este nicho; por ejemplo "el usuario manda una receta o un plato">.
Si el mensaje no encaja, se usa el flujo general de `CLAUDE.md`.

## Modo de trabajo

<!-- Elige uno y borra el otro. -->

**Opción A: flujo general con estilo propio.** Igual que siempre (4 opciones → guion → storyboard), pero con las reglas de
abajo para el ángulo, la narración y lo visual.

**Opción B: modo automático.** Con un solo mensaje, investiga, escribe el guion completo con todas las escenas (el
storyboard va dentro de `guion.json`) y manda un resumen más una `muestra_voz`, con el botón `voz:ok`. Pasa a la fase
`voz`. El usuario solo confirma cómo suena y se produce.

## Narración

- Estructura: <gancho → … → cierre>.
- Largo: <palabras y segundos>.
- Tono y persona: <tú / tercera persona; cercano, divertido, serio…>.
- `voz.estilo` sugerido: "<una frase que describa la entonación>".

## Visual

- Estilo: `ilustrado` (muñequitos) o plantillas tipográficas, o una mezcla.
- Escenarios, personajes, hilos conductores o metáforas típicos de este nicho.
- Qué debe quedar en pantalla (máx. 4 palabras clave por escena).

## En `guion.json`

- `"nicho": "<nombre>"` y los campos propios que use este nicho.
- `publicacion`: descripción, pregunta para comentarios y hashtags típicos.

## Reglas obligatorias

- <lo que nunca debe hacer: copiar textos protegidos, dar consejos médicos, mostrar marcas, etc.>
- Verifica los datos en fuentes confiables y preséntalos con honestidad.
