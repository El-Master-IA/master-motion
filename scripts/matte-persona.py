#!/usr/bin/env python3
"""Máscaras de persona para el "texto detrás" (la máquina con GPU, GPU).

  python3 scripts/matte-persona.py crudo.mp4 \
      -o studio/public/clientes/acme/matte [--props props.json | --ventanas 1.6-4.0,67.5-70.1] \
      [--modelo u2net_human_seg] [--ancho 540] [--suavizado 0.35] [--margen 0.2]

Escribe un PNG por cuadro, `NNNNNN.png` (NNNNNN = número de cuadro del video = número de cuadro de la pieza), con
alfa = 1 donde NO hay persona y 0 sobre la persona. `Plantilla-TalkingHeadAcento` los usa como `mask-image` de la palabra
gigante: el texto se pinta sobre el video base y la máscara lo borra donde está la persona. La persona que se ve es el
mismo video base, nunca una segunda copia recodificada encima (la versión anterior pintaba un webm RGBA encima y la
persona cambiaba de color en cada texto: otra matriz YUV, rango y compresión).

- `--ventanas`: tramos en segundos "a-b,c-d" donde hay texto detrás (solo se calculan esos cuadros: segundos, no minutos).
- `--props`: JSON de props de la plantilla; de `textosDetras` salen las ventanas [at − margen, at + duración + margen] y,
  al terminar, se le escribe `matte` con la ruta de la carpeta relativa a studio/public.
- Sin `--ventanas` ni `--props` se hace el video entero (poco práctico: son miles de PNG).
- `--modelo`: u2net_human_seg (personas, por defecto) · isnet-general-use (cualquier sujeto: mascotas, objetos).
- `--ancho`: ancho de la máscara (0 = el del crudo). 540 basta: se estira a 1080 con borde suave.
- `--suavizado`: mezcla temporal con el cuadro anterior de la ventana (0 = nada, 0,35 quita el parpadeo del borde).
- Solo hace falta el venv de video-editor (rembg + onnxruntime) y ffmpeg. No descarga nada: usa los pesos que ya están
  en ~/.rembg/models/<modelo>/.
"""
import argparse
import json
import os
import subprocess
import sys
from pathlib import Path

try:
    import numpy as np
    from PIL import Image
    from rembg import new_session, remove
except ImportError:
    sys.exit("Falta rembg/numpy/Pillow: instala rembg numpy Pillow en tu entorno de Python")

p = argparse.ArgumentParser()
p.add_argument("entrada")
p.add_argument("-o", "--salida", required=True, help="carpeta donde se escriben los PNG")
p.add_argument("--modelo", default="u2net_human_seg")
p.add_argument("--ancho", type=int, default=540)
p.add_argument("--suavizado", type=float, default=0.35)
p.add_argument("--margen", type=float, default=0.2, help="segundos extra antes y después de cada texto")
p.add_argument("--ventanas", help='tramos en segundos "a-b,c-d"')
p.add_argument("--props")
a = p.parse_args()

info = json.loads(
    subprocess.check_output(
        ["ffprobe", "-v", "error", "-select_streams", "v:0", "-show_entries", "stream=width,height,r_frame_rate,nb_frames", "-of", "json", a.entrada]
    )
)["streams"][0]
W0, H0 = info["width"], info["height"]
num, den = (int(x) for x in info["r_frame_rate"].split("/"))
fps = num / den
W = a.ancho if a.ancho > 0 else W0
W -= W % 2
H = int(round(H0 * W / W0))
H -= H % 2

ventanas: list[tuple[float, float]] = []
if a.ventanas:
    for tramo in a.ventanas.split(","):
        d, h = tramo.split("-")
        ventanas.append((float(d), float(h)))
elif a.props:
    for t in json.loads(Path(a.props).read_text()).get("textosDetras", []):
        ventanas.append((max(0.0, t["at"] - a.margen), t["at"] + t["duracion"] + a.margen))
if not ventanas:
    ventanas = [(0.0, 1e9)]
ventanas.sort()

# rembg busca los pesos en U2NET_HOME y, si no están, intenta DESCARGARLOS. Aquí no se descarga nada: se enlazan los
# pesos que ya hay en ~/.rembg/models/<modelo>/ (o ~/.u2net) y, si faltan, se avisa.
pesos = next((c for c in [Path.home() / ".rembg/models" / a.modelo / f"{a.modelo}.onnx", Path.home() / ".u2net" / f"{a.modelo}.onnx"] if c.exists()), None)
if pesos is None:
    sys.exit(f"No están los pesos de {a.modelo} (~/.rembg/models/{a.modelo}/). Este script no descarga modelos: pide instalarlos.")
casa = Path.home() / ".cache/master-motion-rembg"
casa.mkdir(parents=True, exist_ok=True)
enlace = casa / f"{a.modelo}.onnx"
if not enlace.exists():
    enlace.symlink_to(pesos)
os.environ["U2NET_HOME"] = str(casa)

sesion = new_session(a.modelo, providers=["CUDAExecutionProvider", "CPUExecutionProvider"])
out = Path(a.salida)
out.mkdir(parents=True, exist_ok=True)

tam = W * H * 3
hechos = 0
for d, h in ventanas:
    f0 = int(round(d * fps))
    f1 = int(round(h * fps)) if h < 1e8 else None
    # Decodifica solo la ventana: -ss antes de -i busca el cuadro clave y descarta hasta el cuadro exacto. Se pide un
    # cuarto de cuadro ANTES del f0 para que el redondeo de los tiempos no se coma el primer cuadro.
    cmd = ["ffmpeg", "-v", "error", "-ss", f"{max(0.0, (f0 - 0.25) / fps):.4f}", "-i", a.entrada]
    if f1 is not None:
        cmd += ["-frames:v", str(f1 - f0)]
    cmd += ["-vf", f"scale={W}:{H}", "-f", "rawvideo", "-pix_fmt", "rgb24", "-"]
    dec = subprocess.Popen(cmd, stdout=subprocess.PIPE)
    prev = None
    n = f0
    while True:
        buf = dec.stdout.read(tam)
        if len(buf) < tam:
            break
        rgb = np.frombuffer(buf, np.uint8).reshape(H, W, 3)
        m = np.asarray(remove(Image.fromarray(rgb), session=sesion, only_mask=True), dtype=np.float32) / 255.0
        # Endurece el borde (la máscara de 320 px llega blanda) y quita el parpadeo con el cuadro anterior de la ventana.
        m = np.clip((m - 0.2) / 0.6, 0, 1)
        if prev is not None and a.suavizado > 0:
            m = a.suavizado * prev + (1 - a.suavizado) * m
        prev = m
        # alfa 1 donde NO hay persona: el texto se ve ahí y se borra sobre la persona.
        alfa = ((1.0 - m) * 255).astype(np.uint8)
        rgba = np.zeros((H, W, 4), np.uint8)
        rgba[..., 3] = alfa
        Image.fromarray(rgba, "RGBA").save(out / f"{n:06d}.png", optimize=False, compress_level=3)
        n += 1
        hechos += 1
        if hechos % 60 == 0:
            print(f"  {hechos} cuadros", flush=True)
    dec.stdout.close()
    dec.wait()

print(f"mascaras: {hechos} cuadros ({len(ventanas)} ventana(s)), {W}x{H} a {fps:.2f} fps → {out}")

if a.props:
    pj = Path(a.props)
    datos = json.loads(pj.read_text())
    ruta = out.resolve()
    pub = (Path(__file__).resolve().parents[1] / "studio/public").resolve()
    datos["matte"] = str(ruta.relative_to(pub)) if pub in ruta.parents else str(ruta)
    pj.write_text(json.dumps(datos, ensure_ascii=False, indent=2))
    print(f"props: matte = {datos['matte']}")
