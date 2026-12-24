#!/usr/bin/env python3
"""Corta los silencios de un crudo y deja el filtro de ffmpeg que lo monta a 1,2x (la máquina con GPU).

  silencios.py der.wav work/ [--velocidad 1.2] [--umbral -39] [--min 0.2]

Lee la voz limpia (`der.wav`: UN solo canal, mono, 48 kHz; en las cámaras C29xx es el canal derecho porque el
izquierdo trae un zumbido de 606 Hz) y escribe en `work/`:
  - segs.json  tramos [inicio, fin] de voz que se conservan, en segundos del crudo
  - fc.txt     filter_complex listo para `ffmpeg -i crudo -i der.wav -filter_complex_script fc.txt -map [ov] -map [oa]`
               (video a 1080x1920, trim por tramo, concat, `setpts/1.2` y `atempo=1.2`; audio mono duplicado a estéreo)

Regla de corte (la validada con C2959): silencios de 0,2 s o más bajo `umbral` dB (ventana de 30 ms, suavizada) se
acortan a 0,10 s si duran menos de 0,5 s y a 0,14 s si duran más; el inicio se recorta a 0,12 s antes de la primera
palabra y el final a 0,25 s después de la última. Cada tramo lleva fundidos de 6 ms para no hacer clic.
"""
import json
import sys
import wave
from pathlib import Path

import numpy as np

args = [a for a in sys.argv[1:] if not a.startswith("--")]
op = {a.split("=")[0]: a for a in sys.argv[1:] if a.startswith("--")}


def opcion(nombre, defecto):
    if nombre in sys.argv:
        return float(sys.argv[sys.argv.index(nombre) + 1])
    return defecto


wav, work = Path(args[0]), Path(args[1])
vel = opcion("--velocidad", 1.2)
umbral = opcion("--umbral", -39)
minimo = opcion("--min", 0.2)

w = wave.open(str(wav))
sr = w.getframerate()
a = np.frombuffer(w.readframes(w.getnframes()), dtype=np.int16).astype(float) / 32768
hop = int(sr * 0.01)
r = np.sqrt(np.mean(a[: len(a) // hop * hop].reshape(-1, hop) ** 2, axis=1))
db = 20 * np.log10(r + 1e-9)
sm = np.convolve(db, np.ones(3) / 3, mode="same")
sil = sm < umbral

sils = []
i = 0
while i < len(sil):
    if sil[i]:
        j = i
        while j < len(sil) and sil[j]:
            j += 1
        if (j - i) * 0.01 >= minimo:
            sils.append((i * 0.01, j * 0.01))
        i = j
    else:
        i += 1

total = len(a) / sr
if not sils:
    sils = [(total, total)]
t0 = sils[0][1] - 0.12 if sils[0][0] < 0.05 else 0
t1 = sils[-1][0] + 0.25 if sils[-1][1] > total - 0.5 else total
pos = t0
segs = []
for s, e in sils:
    if s <= t0 or e >= t1:
        continue
    d = e - s
    keep = 0.10 if d < 0.5 else 0.14
    segs.append((round(pos, 3), round(s + keep / 2, 3)))
    pos = e - keep / 2
segs.append((round(pos, 3), round(t1, 3)))
segs = [(x, y) for x, y in segs if y - x > 0.05]
kept = sum(y - x for x, y in segs)
print(f"{len(segs)} tramos; se conservan {kept:.1f} s de {total:.1f} s; a {vel}x quedan {kept / vel:.1f} s")
work.mkdir(parents=True, exist_ok=True)
(work / "segs.json").write_text(json.dumps(segs))

n = len(segs)
L = ["[0:v]scale=1080:1920:flags=lanczos,format=yuv420p,split=%d%s" % (n, "".join(f"[S{k}]" for k in range(n)))]
L.append("[1:a]asplit=%d%s" % (n, "".join(f"[T{k}]" for k in range(n))))
for k, (x, y) in enumerate(segs):
    L.append(f"[S{k}]trim=start={x}:end={y},setpts=PTS-STARTPTS[VI{k}]")
    L.append(f"[T{k}]atrim=start={x}:end={y},asetpts=PTS-STARTPTS,afade=t=in:d=0.006,afade=t=out:st={max(0, y - x - 0.006):.3f}:d=0.006[AU{k}]")
L.append("".join(f"[VI{k}]" for k in range(n)) + f"concat=n={n}:v=1:a=0,setpts=PTS/{vel},fps=30[ov]")
L.append("".join(f"[AU{k}]" for k in range(n)) + f"concat=n={n}:v=0:a=1,atempo={vel},pan=stereo|c0=c0|c1=c0[oa]")
(work / "fc.txt").write_text(";\n".join(L))
print(f"{work / 'fc.txt'}")
