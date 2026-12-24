#!/usr/bin/env python3
"""Quita el fondo en la GPU y deja un PNG RGBA recortado al contenido, listo para <CutoutObject src=…>.

    python3 scripts/assets/recortar.py --pieza prueba-f3                 # todos los objetos del manifest
    python3 scripts/assets/recortar.py foto.png otra.png --borde-papel 14

Motores (los dos en CUDA):
  comfy   (por defecto) BiRefNet con el nodo de núcleo RemoveBackground de ComfyUI. Ya está en la máquina con GPU.
  rembg   la librería rembg con onnxruntime-gpu. Existe en ~/estudio-motion-datos/venv, pero su modelo para
          objetos no está descargado (ver PENDIENTE-INSTALAR.md). Se usa con ese intérprete y --motor rembg.

Con --borde-papel N agrega un borde de papel blanco de N px de la imagen, con ancho irregular y cortes rectos
de tijera, como un recorte de revista. Sin esa opción el PNG sale limpio y el borde parejo lo puede poner
CutoutObject con `sticker`.
"""
from __future__ import annotations

import argparse
import io
import sys
from pathlib import Path

import numpy as np
from PIL import Image, ImageDraw, ImageFilter
from scipy import ndimage

sys.path.insert(0, str(Path(__file__).resolve().parent))
from _comun import (  # noqa: E402
    PUBLIC,
    comfy_ejecutar,
    comfy_opciones,
    comfy_subir,
    contornos,
    escribir_json,
    hex_a_rgb,
    leer_json,
    oklab,
    semilla_de,
    simplificar,
)


def alfa_comfy(ruta: Path, modelo: str) -> np.ndarray:
    disponibles = comfy_opciones("LoadBackgroundRemovalModel", "bg_removal_name")
    if modelo not in disponibles:
        raise SystemExit(f"ComfyUI no tiene el modelo de recorte '{modelo}'. Disponibles: {disponibles or 'ninguno'}")
    g = {
        "img": {"class_type": "LoadImage", "inputs": {"image": comfy_subir(ruta)}},
        "mod": {"class_type": "LoadBackgroundRemovalModel", "inputs": {"bg_removal_name": modelo}},
        "rm": {"class_type": "RemoveBackground", "inputs": {"bg_removal_model": ["mod", 0], "image": ["img", 0]}},
        "m2i": {"class_type": "MaskToImage", "inputs": {"mask": ["rm", 0]}},
        "out": {"class_type": "SaveImage", "inputs": {"images": ["m2i", 0], "filename_prefix": "master-motion/mascara"}},
    }
    mascara = Image.open(io.BytesIO(comfy_ejecutar(g)[0])).convert("L")
    return np.asarray(mascara, dtype=np.float32) / 255.0


_sesiones: dict = {}


def alfa_rembg(ruta: Path, modelo: str) -> np.ndarray:
    try:
        from rembg import new_session, remove
    except ImportError:
        raise SystemExit("rembg no está en este intérprete. En la máquina con GPU: ~/estudio-motion-datos/venv/bin/python (ver PENDIENTE-INSTALAR.md)")
    if modelo not in _sesiones:
        _sesiones[modelo] = new_session(modelo, providers=["CUDAExecutionProvider", "CPUExecutionProvider"])
    mascara = remove(Image.open(ruta).convert("RGB"), session=_sesiones[modelo], only_mask=True)
    return np.asarray(mascara.convert("L"), dtype=np.float32) / 255.0


def limpiar(alfa: np.ndarray, contraer: float, islas: float) -> np.ndarray:
    """Quita motas sueltas y muerde el borde para que no quede halo del fondo."""
    solido = alfa > 0.5
    etiquetas, n = ndimage.label(solido)
    if n > 1:
        tam = np.bincount(etiquetas.ravel())[1:]
        quedan = np.flatnonzero(tam >= tam.max() * islas) + 1
        # Las motas fuera de las islas que quedan se apagan; lo semitransparente pegado a ellas se conserva.
        cerca = ndimage.binary_dilation(np.isin(etiquetas, quedan), iterations=3)
        alfa = np.where(cerca, alfa, 0.0)
    if contraer > 0:
        alfa = ndimage.minimum_filter(alfa, footprint=_disco(contraer))
        alfa = ndimage.gaussian_filter(alfa, 0.6)
    return np.clip(alfa, 0, 1)


def rescatar_huecos(alfa: np.ndarray, rgb: np.ndarray, umbral: float) -> np.ndarray:
    """Devuelve al objeto las zonas interiores que el modelo borró por error.

    Visto en la prueba del 2026-11-10: BiRefNet vació la esfera crema de un reloj. Un hueco encerrado por el
    objeto solo es fondo de verdad si tiene el color del fondo (que se mide en el marco de la imagen); si su
    color es otro, es parte del objeto. El asa del mismo reloj, que sí deja ver el fondo, queda transparente.
    """
    solido = alfa > 0.5
    hueco = ndimage.binary_fill_holes(solido) & ~solido
    if not hueco.any():
        return alfa
    m = max(4, min(alfa.shape) // 40)
    marco = np.concatenate([rgb[:m].reshape(-1, 3), rgb[-m:].reshape(-1, 3), rgb[:, :m].reshape(-1, 3), rgb[:, -m:].reshape(-1, 3)])
    fondo = oklab(np.median(marco, 0)[None] * 255.0)[0]
    lejos = np.sqrt(((oklab(rgb * 255.0) - fondo) ** 2).sum(-1)) > umbral
    rescate = ndimage.binary_opening(hueco & lejos, iterations=2)
    etiquetas, n = ndimage.label(rescate)
    if n == 0:
        return alfa
    tam = np.bincount(etiquetas.ravel())
    rescate = (tam >= max(64, 0.002 * solido.sum()))[etiquetas] & (etiquetas > 0)
    # Se cierra la rendija entre lo rescatado y el borde del objeto.
    rescate = ndimage.binary_dilation(rescate, iterations=3) & (hueco | solido)
    return np.maximum(alfa, ndimage.gaussian_filter(rescate.astype(np.float32), 0.8))


def _disco(r: float) -> np.ndarray:
    n = int(np.ceil(r))
    y, x = np.mgrid[-n : n + 1, -n : n + 1]
    return x * x + y * y <= r * r + 0.25


def borde_papel(rgba: np.ndarray, grosor: float, irregular: float, color: str, semilla: int) -> np.ndarray:
    """Borde blanco de recorte a tijera: ancho que varía despacio y cortes rectos en vez de un contorno perfecto."""
    margen = int(np.ceil(grosor * (1 + irregular) + 4))
    rgba = np.pad(rgba, ((margen, margen), (margen, margen), (0, 0)))
    alto, ancho = rgba.shape[:2]
    solido = ndimage.binary_fill_holes(rgba[..., 3] > 0.35)
    dist = ndimage.distance_transform_edt(~solido)
    rng = np.random.default_rng(semilla)
    # Ruido de baja frecuencia: la tijera se acerca y se aleja del objeto a lo largo del contorno.
    ruido = ndimage.gaussian_filter(rng.standard_normal((alto, ancho)), grosor * 2.2)
    ruido /= max(float(np.abs(ruido).max()), 1e-9)
    zona = ndimage.binary_fill_holes(dist <= grosor * (1 + irregular * ruido))
    # Cortes rectos: se simplifica fuerte el contorno y se rasteriza con supermuestreo.
    ss = 3
    lienzo = Image.new("L", (ancho * ss, alto * ss), 0)
    pincel = ImageDraw.Draw(lienzo)
    for lazo in contornos(zona):
        if len(lazo) < 12:
            continue
        pts = simplificar(lazo, max(1.0, grosor * 0.22))
        pincel.polygon([(float(x) * ss, float(y) * ss) for x, y in pts], fill=255)
    papel = np.asarray(lienzo.resize((ancho, alto), Image.LANCZOS), dtype=np.float32) / 255.0
    papel = np.maximum(papel, (rgba[..., 3] > 0.5).astype(np.float32))
    # Fibra apenas visible para que el blanco no sea un plano digital.
    tono = np.array(hex_a_rgb(color), dtype=np.float32) / 255.0
    grano = ndimage.gaussian_filter(rng.standard_normal((alto, ancho)), 0.7) * 0.012
    capa = np.clip(tono[None, None, :] + grano[..., None], 0, 1)
    a = rgba[..., 3:4]
    salida = np.empty_like(rgba)
    salida[..., :3] = rgba[..., :3] * a + capa * (1 - a)
    salida[..., 3] = np.maximum(papel, rgba[..., 3])
    return salida


def recortar(ruta: Path, destino: Path, a) -> dict:
    alfa = alfa_comfy(ruta, a.modelo) if a.motor == "comfy" else alfa_rembg(ruta, a.modelo_rembg)
    rgb = np.asarray(Image.open(ruta).convert("RGB"), dtype=np.float32) / 255.0
    if alfa.shape != rgb.shape[:2]:
        alfa = np.asarray(Image.fromarray((alfa * 255).astype(np.uint8)).resize(rgb.shape[1::-1], Image.LANCZOS), dtype=np.float32) / 255.0
    if a.huecos > 0:
        antes = float((alfa > 0.5).sum())
        alfa = rescatar_huecos(alfa, rgb, a.huecos)
        ganado = float((alfa > 0.5).sum()) / max(antes, 1) - 1
        if ganado > 0.01:
            print(f"  huecos rescatados: +{ganado:.0%} de área (zonas interiores que no eran fondo)")
    alfa = limpiar(alfa, a.contraer, a.islas)
    cobertura = float((alfa > 0.5).mean())
    if cobertura < 0.01 or cobertura > 0.97:
        print(f"  ! {ruta.name}: el recorte cubre {cobertura:.0%} del cuadro; revisa si el modelo encontró el objeto", file=sys.stderr)
    ys, xs = np.nonzero(alfa > 0.02)
    if len(ys) == 0:
        raise SystemExit(f"{ruta.name}: no quedó nada después de quitar el fondo")
    m = a.margen
    y0, y1 = max(0, ys.min() - m), min(alfa.shape[0], ys.max() + 1 + m)
    x0, x1 = max(0, xs.min() - m), min(alfa.shape[1], xs.max() + 1 + m)
    rgba = np.dstack([rgb[y0:y1, x0:x1], alfa[y0:y1, x0:x1]])
    if a.borde_papel > 0:
        rgba = borde_papel(rgba, a.borde_papel, a.irregular, a.color_borde, semilla_de("borde", ruta.stem))
    # Los píxeles totalmente transparentes guardan el color del borde vecino: sin halo oscuro al escalar en el navegador.
    vacio = rgba[..., 3] <= 0
    if vacio.any() and not vacio.all():
        idx = ndimage.distance_transform_edt(vacio, return_distances=False, return_indices=True)
        rgba[..., :3] = rgba[..., :3][idx[0], idx[1]]
    Image.fromarray((np.clip(rgba, 0, 1) * 255 + 0.5).astype(np.uint8), "RGBA").save(destino, optimize=True)
    return {"archivo": destino.name, "tamano": [rgba.shape[1], rgba.shape[0]], "caja_origen": [int(x0), int(y0), int(x1), int(y1)],
            "motor": a.motor, "modelo": a.modelo if a.motor == "comfy" else a.modelo_rembg, "borde_papel": a.borde_papel}


def main() -> None:
    ap = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter)
    ap.add_argument("entradas", nargs="*", type=Path, help="imágenes sueltas")
    ap.add_argument("--pieza", help="recorta los assets tipo objeto de studio/public/assets/<pieza>/manifest.json")
    ap.add_argument("--carpeta", type=Path, help="carpeta de la pieza si no es la estándar")
    ap.add_argument("--solo", help="ids separados por coma (con --pieza)")
    ap.add_argument("--motor", choices=["comfy", "rembg"], default="comfy")
    ap.add_argument("--modelo", default="birefnet.safetensors", help="modelo de ComfyUI (models/background_removal)")
    ap.add_argument("--modelo-rembg", default="isnet-general-use")
    ap.add_argument("--sufijo", help="por defecto -recorte, o -papel si hay --borde-papel (con guion inicial: --sufijo=-x)")
    ap.add_argument("--margen", type=int, default=6, help="px transparentes alrededor del contenido")
    ap.add_argument("--contraer", type=float, default=1.0, help="px que se muerden del borde para quitar el halo del fondo")
    ap.add_argument("--islas", type=float, default=0.02, help="se descartan trozos sueltos menores a esta fracción del mayor")
    ap.add_argument("--huecos", type=float, default=0.07,
                    help="distancia de color (OKLab) al fondo para rescatar zonas interiores borradas por error; 0 = no rescatar")
    ap.add_argument("--borde-papel", type=float, default=0, help="grosor en px del borde de papel (0 = sin borde)")
    ap.add_argument("--irregular", type=float, default=0.45, help="0 = borde parejo, 1 = muy irregular")
    ap.add_argument("--color-borde", default="#F6F3EA", help="blanco de papel, nunca #FFFFFF (kb/06 §7)")
    a = ap.parse_args()
    a.sufijo = a.sufijo or ("-papel" if a.borde_papel > 0 else "-recorte")

    trabajos: list[tuple[Path, Path, dict | None]] = []
    manifest = ruta_manifest = None
    if a.pieza or a.carpeta:
        carpeta = a.carpeta or PUBLIC / "assets" / a.pieza
        ruta_manifest = carpeta / "manifest.json"
        manifest = leer_json(ruta_manifest)
        solo = set(a.solo.split(",")) if a.solo else None
        for e in manifest["assets"]:
            if e.get("tipo", "objeto") == "objeto" and (not solo or e["id"] in solo):
                trabajos.append((carpeta / e["archivo"], carpeta / f"{e['id']}{a.sufijo}.png", e))
    trabajos += [(p, p.with_name(p.stem + a.sufijo + ".png"), None) for p in a.entradas]
    if not trabajos:
        ap.error("pasa imágenes o --pieza")
    for origen, destino, entrada in trabajos:
        print(f"> {origen.name} → {destino.name}", flush=True)
        info = recortar(origen, destino, a)
        if entrada is not None:
            clave = "recorte_papel" if a.borde_papel > 0 else "recorte"
            entrada[clave] = info
            escribir_json(ruta_manifest, manifest)
        print(f"  {info['tamano'][0]}x{info['tamano'][1]} px")


if __name__ == "__main__":
    main()
