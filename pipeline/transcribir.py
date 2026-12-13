"""transcribir.py - Whisper (faster-whisper, CPU) para la nube.

Uso:  python pipeline/transcribir.py <audio> <salida.json> [--modelo small] [--idioma es]
Salida: {"texto", "idioma", "segundos", "palabras": [{"p", "ini", "fin"}], "segmentos": [...]}
Sirve para dos cosas: entender las notas de voz del usuario y obtener los tiempos de cada palabra
de la voz IA (para sincronizar escenas y subtitulos).
"""
import os
import json, subprocess, sys, time
import numpy as np
from faster_whisper import WhisperModel


def cargar(ruta):
    """Audio a 16 kHz mono con ffmpeg (evita depender de la version de PyAV)."""
    crudo = subprocess.run(["ffmpeg", "-v", "error", "-i", ruta, "-f", "f32le", "-ac", "1", "-ar", "16000", "-"],
                           capture_output=True, check=True).stdout
    return np.frombuffer(crudo, np.float32)

args = sys.argv[1:]
audio, salida = args[0], args[1]
opt = lambda k, d: args[args.index(k) + 1] if k in args else d
modelo, idioma = opt("--modelo", "small"), opt("--idioma", os.environ.get("WHISPER_IDIOMA") or "es")

t = time.time()
m = WhisperModel(modelo, device="cpu", compute_type="int8")
segs, info = m.transcribe(cargar(audio), language=idioma, word_timestamps=True, vad_filter=True, beam_size=5)
segmentos, palabras = [], []
for s in segs:
    segmentos.append({"ini": round(s.start, 2), "fin": round(s.end, 2), "texto": s.text.strip()})
    for w in s.words or []:
        palabras.append({"p": w.word.strip(), "ini": round(w.start, 2), "fin": round(w.end, 2)})
res = {
    "texto": " ".join(s["texto"] for s in segmentos).strip(),
    "idioma": info.language, "segundos": round(info.duration, 2), "modelo": modelo,
    "tiempo_proceso_s": round(time.time() - t, 1), "palabras": palabras, "segmentos": segmentos,
}
json.dump(res, open(salida, "w", encoding="utf-8"), ensure_ascii=False, indent=1)
print(f"[whisper] {res['segundos']} s de audio en {res['tiempo_proceso_s']} s: {res['texto'][:200]}")
