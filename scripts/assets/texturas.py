#!/usr/bin/env python3
"""Texturas base procedurales para studio/public/texturas/: papeles que se repiten sin costura y bordes de escáner.

    python3 scripts/assets/texturas.py            # las escribe todas
    python3 scripts/assets/texturas.py --solo papel-crema

Son procedurales (numpy + scipy, semilla fija): cubren el pendiente de kb/13 §5 mientras no haya escaneos
propios. Los papeles son mosaico de 1024 px (JPG); los bordes son PNG con alfa para poner encima del cuadro
con `mix-blend-mode: multiply` o tal cual.
"""
from __future__ import annotations

import argparse
import sys
from pathlib import Path

import numpy as np
from PIL import Image
from scipy import ndimage

sys.path.insert(0, str(Path(__file__).resolve().parent))
from _comun import PUBLIC, hex_a_rgb, semilla_de  # noqa: E402

LADO = 1024


def ruido(rng, forma, escala: float) -> np.ndarray:
    """Ruido suave que cierra en los bordes (filtro gaussiano con `wrap`), normalizado a ±1."""
    r = ndimage.gaussian_filter(rng.standard_normal(forma), escala, mode="wrap")
    return r / max(float(np.abs(r).max()), 1e-9)


def fibras(rng, forma, cuantas: int, largo: float, grosor: float) -> np.ndarray:
    """Fibras cortas y curvas, dibujadas con envoltura para que el mosaico no tenga costura."""
    alto, ancho = forma
    capa = np.zeros(forma, np.float32)
    for _ in range(cuantas):
        n = int(rng.uniform(0.4, 1.0) * largo)
        ang = rng.uniform(0, np.pi) + np.cumsum(rng.normal(0, 0.06, n))
        x = (rng.uniform(0, ancho) + np.cumsum(np.cos(ang))).astype(int) % ancho
        y = (rng.uniform(0, alto) + np.cumsum(np.sin(ang))).astype(int) % alto
        capa[y, x] += rng.uniform(0.4, 1.0) * rng.choice([-1.0, 1.0], p=[0.7, 0.3])
    return ndimage.gaussian_filter(capa, grosor, mode="wrap")


def papel(nombre: str, color: str, fibra: float, mancha: float, grano: float, kraft: bool = False) -> Image.Image:
    rng = np.random.default_rng(semilla_de("textura", nombre))
    forma = (LADO, LADO)
    luz = mancha * (0.6 * ruido(rng, forma, 90) + 0.4 * ruido(rng, forma, 24))  # nubes del pliego
    luz += grano * ruido(rng, forma, 0.8)  # diente del papel
    luz += fibra * np.clip(fibras(rng, forma, 2600 if kraft else 1400, 46, 0.7), -1, 1)
    if kraft:
        # Vetas horizontales de la pulpa sin blanquear.
        luz += 0.018 * ndimage.gaussian_filter(rng.standard_normal(forma), (0.6, 28), mode="wrap") * 12
    base = np.array(hex_a_rgb(color), np.float32) / 255.0
    # El tono cálido baja un poco más en azul que en rojo cuando oscurece: papel, no gris.
    rgb = base[None, None, :] * (1 + luz[..., None] * np.array([1.0, 1.04, 1.12], np.float32))
    return Image.fromarray((np.clip(rgb, 0, 1) * 255 + 0.5).astype(np.uint8), "RGB")


def borde_escaner(nombre: str, ancho: int, alto: int) -> Image.Image:
    """Sombra irregular de la tapa del escáner en los cuatro bordes, polvo y un par de pelos. Tinta, con alfa."""
    rng = np.random.default_rng(semilla_de("textura", nombre))
    y, x = np.mgrid[0:alto, 0:ancho].astype(np.float32)
    al_borde = np.minimum.reduce([x, y, ancho - 1 - x, alto - 1 - y])
    corto = min(ancho, alto)
    ondas = ndimage.gaussian_filter(rng.standard_normal((alto, ancho)), corto * 0.05)
    ondas /= np.abs(ondas).max()
    # Un lado siempre queda más cargado: el papel nunca se apoya parejo.
    lado = 1 + 0.5 * (x / ancho - 0.5) * rng.choice([-1, 1]) + 0.35 * (y / alto - 0.5) * rng.choice([-1, 1])
    alcance = corto * 0.045 * lado * (1 + 0.7 * ondas)
    sombra = np.clip(1 - al_borde / np.maximum(alcance, 1), 0, 1) ** 1.8 * 0.55
    filo = np.clip(1 - al_borde / (corto * 0.004 * (1 + 0.9 * ondas) + 0.5), 0, 1) * 0.9  # línea dura del canto
    alfa = np.maximum(sombra, filo)
    # Polvo: motas chicas y muy pocas grandes.
    motas = np.zeros((alto, ancho), np.float32)
    n = int(ancho * alto / 9000)
    motas[rng.integers(0, alto, n), rng.integers(0, ancho, n)] = rng.uniform(0.3, 1.0, n)
    polvo = ndimage.gaussian_filter(motas, 0.7) * 3.2
    gordas = np.zeros_like(motas)
    k = max(6, n // 40)
    gordas[rng.integers(0, alto, k), rng.integers(0, ancho, k)] = rng.uniform(0.5, 1.0, k)
    polvo += ndimage.gaussian_filter(gordas, 1.8) * 16
    pelos = np.zeros_like(motas)
    for _ in range(3):
        m = int(rng.uniform(0.08, 0.2) * corto)
        ang = rng.uniform(0, 2 * np.pi) + np.cumsum(rng.normal(0, 0.035, m))
        px = np.clip(rng.uniform(0.1, 0.9) * ancho + np.cumsum(np.cos(ang)), 0, ancho - 1).astype(int)
        py = np.clip(rng.uniform(0.1, 0.9) * alto + np.cumsum(np.sin(ang)), 0, alto - 1).astype(int)
        pelos[py, px] = 1
    polvo += ndimage.gaussian_filter(pelos, 0.8) * 1.6
    alfa = np.clip(np.maximum(alfa, np.clip(polvo, 0, 0.6)), 0, 1)
    tinta = np.array(hex_a_rgb("#14110D"), np.uint8)
    rgba = np.dstack([np.broadcast_to(tinta, (alto, ancho, 3)), (alfa * 255 + 0.5).astype(np.uint8)])
    return Image.fromarray(rgba, "RGBA")


TEXTURAS = {
    "papel-blanco": lambda n: papel(n, "#F4F1E8", fibra=0.030, mancha=0.022, grano=0.030),
    "papel-crema": lambda n: papel(n, "#E9E2CF", fibra=0.045, mancha=0.035, grano=0.038),
    "papel-kraft": lambda n: papel(n, "#B8946A", fibra=0.085, mancha=0.060, grano=0.055, kraft=True),
    "papel-grafito": lambda n: papel(n, "#1B1D19", fibra=0.110, mancha=0.090, grano=0.120),
    "borde-escaner-16x9": lambda n: borde_escaner(n, 1920, 1080),
    "borde-escaner-9x16": lambda n: borde_escaner(n, 1080, 1920),
    "borde-escaner-1x1": lambda n: borde_escaner(n, 1080, 1080),
}


def main() -> None:
    ap = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter)
    ap.add_argument("--salida", type=Path, default=PUBLIC / "texturas")
    ap.add_argument("--solo", help="nombres separados por coma: " + ", ".join(TEXTURAS))
    a = ap.parse_args()
    a.salida.mkdir(parents=True, exist_ok=True)
    for nombre in a.solo.split(",") if a.solo else TEXTURAS:
        img = TEXTURAS[nombre](nombre)
        if img.mode == "RGBA":
            destino = a.salida / f"{nombre}.png"
            img.save(destino, optimize=True)
        else:
            destino = a.salida / f"{nombre}.jpg"
            img.save(destino, quality=90, subsampling=0)
        print(f"{destino.name}: {img.width}x{img.height}, {destino.stat().st_size / 1024:.0f} KB")


if __name__ == "__main__":
    main()
