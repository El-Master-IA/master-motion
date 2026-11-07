"""Limpia los PNG RGBA de effibot_scene.py: EEVEE deja color basura donde alfa = 0 y los
editores que interpretan el PNG como premultiplicado lo muestran como manchas blancas.
Pone RGB = 0 donde alfa = 0 (no toca el borde suave del robot).

Uso: python -I <skill>/scripts/clean_alpha.py <carpeta o archivos .png>...
"""
import sys
from pathlib import Path
import numpy as np
from PIL import Image

files = []
for a in sys.argv[1:]:
    p = Path(a)
    files += sorted(p.glob("*.png")) if p.is_dir() else [p]
for f in files:
    im = np.array(Image.open(f))
    if im.ndim != 3 or im.shape[2] != 4:
        continue
    im[im[..., 3] == 0, :3] = 0
    Image.fromarray(im).save(f)
print(f"{len(files)} PNG limpios")
