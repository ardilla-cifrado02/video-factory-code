# Biblioteca de recursos

Todo lo que los videos usan sin salir a buscar a internet. **Antes de buscar algo afuera, consultar
`catalogo.json`** (tipo, categoría, etiquetas, licencia, duración y tamaño de cada archivo).

```bash
node recursos/herramientas/catalogar.mjs        # regenera catalogo.json después de agregar archivos
```

## Categorías

| Carpeta | Qué va | Formato |
|---|---|---|
| `emojis/3d/<grupo>/` | Emojis 3D de Microsoft Fluent (caras, personas, animales, comida, viajes, actividades, objetos, símbolos, banderas) | PNG 256 px transparente |
| `audio/efectos/transiciones` | whoosh, swoosh, barridos | OGG/MP3 |
| `audio/efectos/interfaz` | clics, pops, toques, deslizamientos | OGG/MP3 |
| `audio/efectos/impactos` | golpes, caídas, sellos de texto | OGG/MP3 |
| `audio/efectos/notificaciones` | campanas, logros, alertas, monedas | OGG/MP3 |
| `audio/efectos/tecnologia` | bips, glitch, escritura, datos | OGG/MP3 |
| `audio/efectos/ambiente` | fondos: ciudad, naturaleza, oficina | OGG/MP3 |
| `audio/efectos/reacciones` | risas, aplausos, sorpresa | OGG/MP3 |
| `imagenes/fondos`, `fotos`, `ilustraciones`, `texturas` | imágenes de stock libres | JPG/PNG/WebP |
| `imagenes/flow/` | imágenes generadas con Google Flow para videos anteriores (reutilizables) | PNG/WebP |
| `video/overlays`, `video/fondos-animados` | partículas, polvo, luces, fondos en bucle | MP4/WebM |
| `lottie/` | animaciones vectoriales (stickers, íconos animados) | JSON |

**No se guardan aquí** porque vienen como paquetes de código y se actualizan solos:
fuentes (`@remotion/google-fonts`), íconos (Lucide, Tabler), logos de marcas (`simple-icons`).

**Sin música:** los videos salen con voz y efectos. La música la agrega el usuario dentro de TikTok,
Instagram o YouTube al publicar, con la licencia de cada plataforma (así no hay reclamos de derechos).

## Reglas

1. Cada carpeta de origen lleva un `_fuente.json` con `fuente`, `url`, `licencia` y `atribucion_obligatoria`.
2. Solo licencias seguras para redes sociales: CC0, MIT, Apache, OFL o licencias de stock libres de regalías.
   Si un recurso exige atribución, el video debe incluir el crédito.
3. Nombres en minúsculas, con guiones y descriptivos (`whoosh-corto-01.ogg`): el nombre también es etiqueta.
4. Un `_indice.json` opcional agrega etiquetas por archivo: `[{ "archivo": "x.ogg", "etiquetas": ["..."] }]`.
