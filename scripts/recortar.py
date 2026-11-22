"""Quita el fondo de una imagen y deja un PNG con alfa, recortado a su contenido. Corre en CPU para no competir con la GPU del worker.

  /srv/data/video-editor/.venv/bin/python scripts/recortar.py entrada.jpg salida.png [--recorte x,y,ancho,alto] [--ancho-max 1400]

`--recorte` (en píxeles del original) aísla el objeto antes de quitar el fondo. El modelo se guarda en /srv/data, no en `/`.
"""
import argparse
import os
from pathlib import Path

os.environ.setdefault("U2NET_HOME", "/srv/data/news-factory/video/_modelos")
os.environ.setdefault("OMP_NUM_THREADS", "4")

from PIL import Image  # noqa: E402
from rembg import new_session, remove  # noqa: E402

p = argparse.ArgumentParser()
p.add_argument("entrada")
p.add_argument("salida")
p.add_argument("--recorte", help="x,y,ancho,alto")
p.add_argument("--ancho-max", type=int, default=1400)
p.add_argument("--modelo", default="isnet-general-use")
a = p.parse_args()

im = Image.open(a.entrada).convert("RGB")
if a.recorte:
    x, y, w, h = map(int, a.recorte.split(","))
    im = im.crop((x, y, x + w, y + h))
if im.width > a.ancho_max:
    im = im.resize((a.ancho_max, round(im.height * a.ancho_max / im.width)), Image.LANCZOS)

sesion = new_session(a.modelo, providers=["CPUExecutionProvider"])
sal = remove(im, session=sesion, post_process_mask=True)

# Se queda con la pieza más grande y rellena sus huecos: el modelo deja islas sueltas en fondos oscuros.
import numpy as np  # noqa: E402
from scipy import ndimage  # noqa: E402

alfa = np.array(sal.getchannel("A"))
etiquetas, n = ndimage.label(alfa > 40)
if n > 1:
    areas = ndimage.sum(np.ones_like(alfa), etiquetas, range(1, n + 1))
    pieza = ndimage.binary_fill_holes(etiquetas == 1 + int(np.argmax(areas)))
    alfa = np.where(pieza, np.maximum(alfa, (etiquetas > 0) * 0 + pieza * 0), 0).astype(np.uint8)
    alfa = np.where(pieza, np.maximum(np.array(sal.getchannel("A")), 0), 0).astype(np.uint8)
    alfa[ndimage.binary_erosion(pieza, iterations=2)] = 255
    sal.putalpha(Image.fromarray(alfa))
caja = sal.getchannel("A").point(lambda v: 255 if v > 12 else 0).getbbox()
if caja is None:
    raise SystemExit("recortar: el modelo no encontró ningún objeto")
Path(a.salida).parent.mkdir(parents=True, exist_ok=True)
sal.crop(caja).save(a.salida)
print(f"recortar: {a.salida} · {caja[2] - caja[0]}x{caja[3] - caja[1]}")
