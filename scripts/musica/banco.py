"""Pasa una pista generada con ACE-Step (scripts/musica/generar.py) al banco local de render-brief.

  /srv/data/master-motion-sfx/.venv/bin/python scripts/musica/banco.py <carpeta de generar.py> <id> [--raiz /srv/data/news-factory/video]

Mide cada opción, elige la de pulso más regular y la recorta para que el primer beat caiga en el cuadro 0: así los
cortes en múltiplos del beat coinciden de verdad con la música (kb/07 §2). Deja `_musica/<id>/pista.flac` y `musica.json`.
"""
import argparse
import json
from pathlib import Path

import librosa
import numpy as np
import soundfile as sf

p = argparse.ArgumentParser()
p.add_argument("carpeta")
p.add_argument("id")
p.add_argument("--raiz", default="/srv/data/news-factory/video")
p.add_argument("--energia", required=True, choices=["baja", "media", "alta"])
p.add_argument("--mood", required=True, help="sobrio, tenso, optimista...")
a = p.parse_args()

origen = Path(a.carpeta)
meta = json.loads((origen / "musica.json").read_text())
medidas = []
for op in meta["opciones"]:
    y, sr = librosa.load(origen / op["archivo"], sr=None, mono=True)
    tempo, beats = librosa.beat.beat_track(y=y, sr=sr, units="time")
    intervalos = np.diff(beats)
    rms = librosa.feature.rms(y=y)[0]
    medidas.append({
        "archivo": op["archivo"],
        "semilla": op["semilla"],
        "bpm_medido": round(float(np.atleast_1d(tempo)[0]), 1),
        "desvio_beat_ms": round(float(np.std(intervalos) * 1000), 1),
        "energia_variacion": round(float(np.std(rms) / (np.mean(rms) or 1)), 3),
        "primer_beat_s": round(float(beats[0]), 3),
    })
    print(medidas[-1])

objetivo = meta["bpm"]
validas = [m for m in medidas if abs(m["bpm_medido"] - objetivo) <= 2] or medidas
elegida = min(validas, key=lambda m: m["desvio_beat_ms"])
destino = Path(a.raiz) / "_musica" / a.id
destino.mkdir(parents=True, exist_ok=True)
y, sr = sf.read(origen / elegida["archivo"], always_2d=True)
sf.write(destino / "pista.flac", y[int(elegida["primer_beat_s"] * sr):], sr)
(destino / "musica.json").write_text(json.dumps({
    "archivo": "pista.flac",
    "energia": a.energia,
    "mood": a.mood,
    "descripcion": meta["descripcion"],
    "bpm": objetivo,
    "modelo": meta["modelo"],
    "licencia": meta["licencia"],
    "medicion": elegida,
}, ensure_ascii=False, indent=1))
print(f"banco: {destino} · {elegida['archivo']} · {elegida['bpm_medido']} BPM · desvío {elegida['desvio_beat_ms']} ms")
