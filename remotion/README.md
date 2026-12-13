# remotion/

Las escenas animadas de la fábrica (React + [Remotion](https://www.remotion.dev)).

```bash
npm ci
npx remotion studio     # vista previa: Video y los catálogos (personajes, animales, escenarios, hilos)
npx remotion render Video out/video.mp4 --props=public/v/<slug>/props.json
```

`public/v/<slug>/props.json` lo genera `node pipeline/producir.mjs videos/<carpeta>`. Guía completa en
[../docs/PERSONALIZAR.md](../docs/PERSONALIZAR.md).
