#!/usr/bin/env python3
"""Hoja de contactos de una pieza: cada asset generado junto a su recorte, su recorte con borde y su vector.

    python3 scripts/assets/hoja.py --pieza prueba-f3

Sirve para juzgar de un vistazo si el estilo se mantiene entre assets (misma luz, misma paleta, mismo trazo).
"""
from __future__ import annotations

import argparse
import sys
from pathlib import Path

from PIL import Image, ImageDraw, ImageFont

sys.path.insert(0, str(Path(__file__).resolve().parent))
from _comun import PUBLIC, hex_a_rgb, leer_json  # noqa: E402

CELDA, MARGEN, ROTULO = 420, 18, 34
PAPEL, OSCURO, TINTA = "#E9E2CF", "#1B1D19", "#14110D"


def _fuente(t: int):
    try:
        return ImageFont.load_default(t)
    except TypeError:
        return ImageFont.load_default()


def _fondo(color: str, textura: Path | None) -> Image.Image:
    if textura and textura.exists():
        t = Image.open(textura).convert("RGB")
        return t.resize((CELDA, CELDA), Image.LANCZOS) if t.width < CELDA else t.crop((0, 0, CELDA, CELDA))
    return Image.new("RGB", (CELDA, CELDA), hex_a_rgb(color))


def _celda(ruta: Path | None, fondo: Image.Image) -> Image.Image:
    celda = fondo.copy()
    if ruta is None or not ruta.exists():
        ImageDraw.Draw(celda).text((CELDA / 2, CELDA / 2), "sin archivo", fill=(128, 128, 128), anchor="mm", font=_fuente(18))
        return celda
    img = Image.open(ruta).convert("RGBA")
    img.thumbnail((CELDA - 36, CELDA - 36), Image.LANCZOS)
    celda.paste(img, ((CELDA - img.width) // 2, (CELDA - img.height) // 2), img)
    return celda


def main() -> None:
    ap = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter)
    ap.add_argument("--pieza")
    ap.add_argument("--carpeta", type=Path)
    ap.add_argument("--salida", type=Path, help="por defecto <carpeta>/hoja-contactos.jpg")
    a = ap.parse_args()
    carpeta = a.carpeta or PUBLIC / "assets" / a.pieza
    manifest = leer_json(carpeta / "manifest.json")
    texturas = PUBLIC / "texturas"
    columnas = [
        ("generado", lambda e: carpeta / e["archivo"], _fondo("#808080", None)),
        ("recorte sobre papel", lambda e: carpeta / e["recorte"]["archivo"] if e.get("recorte") else None, _fondo(PAPEL, texturas / "papel-crema.jpg")),
        ("borde de papel", lambda e: carpeta / e["recorte_papel"]["archivo"] if e.get("recorte_papel") else None, _fondo(OSCURO, texturas / "papel-grafito.jpg")),
        ("vector (SVG)", lambda e: next(iter(sorted(carpeta.glob(f"{e['id']}*-vector.png"))), None), _fondo(PAPEL, None)),
    ]
    filas = manifest["assets"]
    ancho = MARGEN + len(columnas) * (CELDA + MARGEN)
    alto = MARGEN + ROTULO + len(filas) * (CELDA + ROTULO + MARGEN)
    hoja = Image.new("RGB", (ancho, alto), hex_a_rgb("#F4F1E8"))
    d = ImageDraw.Draw(hoja)
    for c, (titulo, _, _) in enumerate(columnas):
        d.text((MARGEN + c * (CELDA + MARGEN), MARGEN), titulo, fill=hex_a_rgb(TINTA), font=_fuente(20))
    for f, e in enumerate(filas):
        y = MARGEN + ROTULO + f * (CELDA + ROTULO + MARGEN)
        for c, (_, ruta, fondo) in enumerate(columnas):
            hoja.paste(_celda(ruta(e), fondo), (MARGEN + c * (CELDA + MARGEN), y))
        d.text((MARGEN, y + CELDA + 6), f"{e['id']} · semilla {e['semilla']} · {e['modelo']['nombre']}", fill=hex_a_rgb(TINTA), font=_fuente(18))
    destino = a.salida or carpeta / "hoja-contactos.jpg"
    hoja.save(destino, quality=88)
    print(destino)


if __name__ == "__main__":
    main()
