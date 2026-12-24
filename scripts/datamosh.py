#!/usr/bin/env python3
"""Datamosh real (kb/13 estilo 12): el movimiento del plano B "pinta" sobre los píxeles del plano A porque se
borra el cuadro clave (I) de B. No es un filtro que lo imite: es el error de compresión de verdad.

  python3 -I scripts/datamosh.py A.mp4 B.mp4 salida.mp4 [--a 1.0] [--b 2.5] [--bloom 0] [--ancho 1080 --alto 1080]

Cómo funciona (implementación propia, sin código de terceros):
1. A y B se codifican por separado en MPEG-4 Part 2 elemental (.m4v), sin B-frames, con GOP infinito y sin
   detección de cambio de escena: cada uno queda como 1 cuadro I seguido solo de cuadros P.
2. Se arma un flujo nuevo: cabeceras + todos los VOP de A + los VOP de B SIN su cuadro I. Los vectores de
   movimiento de B se aplican sobre la última imagen de A.
3. --bloom N repite N veces el primer P de B: el "derretido" se estira antes de que la imagen se recomponga.
4. Se decodifica y se recodifica a H.264 (lo que corre en cualquier lado).

Regla de uso (kb/13 §1, estilo 12): datamosh solo en UNA transición por pieza. Correr en la máquina con GPU.
"""
import argparse
import subprocess
import tempfile
from pathlib import Path

ap = argparse.ArgumentParser()
ap.add_argument("a")
ap.add_argument("b")
ap.add_argument("salida")
ap.add_argument("--a", dest="dur_a", type=float, default=1.0, help="segundos de A")
ap.add_argument("--b", dest="dur_b", type=float, default=2.5, help="segundos de B")
ap.add_argument("--bloom", type=int, default=0)
ap.add_argument("--ancho", type=int, default=1080)
ap.add_argument("--alto", type=int, default=1080)
ap.add_argument("--fps", type=int, default=30)
o = ap.parse_args()

VOP = b"\x00\x00\x01\xb6"


def codificar(src: str, dur: float, dst: Path):
    vf = f"scale={o.ancho}:{o.alto}:force_original_aspect_ratio=increase,crop={o.ancho}:{o.alto},fps={o.fps},format=yuv420p"
    # Una imagen fija entra como un solo cuadro: con -loop 1 se sostiene la duración pedida.
    entrada = ["-loop", "1", "-i", src] if Path(src).suffix.lower() in (".jpg", ".jpeg", ".png", ".webp") else ["-i", src]
    subprocess.run(
        ["ffmpeg", "-loglevel", "error", "-y", *entrada, "-t", str(dur), "-vf", vf, "-an",
         "-c:v", "mpeg4", "-q:v", "2", "-g", "100000", "-bf", "0", "-sc_threshold", "1000000000", "-f", "m4v", str(dst)],
        check=True,
    )


def partir(datos: bytes):
    """Devuelve (cabecera, [VOP...]). Cada VOP empieza en 00 00 01 B6."""
    pos = []
    i = datos.find(VOP)
    while i != -1:
        pos.append(i)
        i = datos.find(VOP, i + 4)
    cab = datos[: pos[0]]
    vops = [datos[p: (pos[k + 1] if k + 1 < len(pos) else len(datos))] for k, p in enumerate(pos)]
    return cab, vops


def tipo(vop: bytes) -> str:
    return "IPBS"[vop[4] >> 6]


with tempfile.TemporaryDirectory() as t:
    t = Path(t)
    codificar(o.a, o.dur_a, t / "a.m4v")
    codificar(o.b, o.dur_b, t / "b.m4v")
    cab, va = partir((t / "a.m4v").read_bytes())
    _, vb = partir((t / "b.m4v").read_bytes())
    sin_i = [v for v in vb if tipo(v) != "I"]
    if not sin_i:
        raise SystemExit("B no tiene cuadros P: no hay movimiento que mezclar")
    flujo = va + [sin_i[0]] * o.bloom + sin_i
    (t / "mosh.m4v").write_bytes(cab + b"".join(flujo))
    subprocess.run(
        ["ffmpeg", "-loglevel", "error", "-y", "-fflags", "+genpts", "-r", str(o.fps), "-i", str(t / "mosh.m4v"),
         "-c:v", "libx264", "-pix_fmt", "yuv420p", "-crf", "18", "-movflags", "+faststart", o.salida],
        check=True,
    )
    ti = sum(1 for v in vb if tipo(v) == "I")
    print(f"datamosh: A {len(va)} cuadros + bloom {o.bloom} + B {len(sin_i)} cuadros (I borrados de B: {ti}) → {o.salida}")
