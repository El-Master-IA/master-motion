#!/usr/bin/env python3
"""Pasa una ilustración a SVG con un grupo por región de color, para animarla por partes.

    python3 scripts/assets/vectorizar.py lupa-recorte.png --colores 6 --paleta style.json --preview

Sale un SVG con `<g id="capa-01-acento" data-color="#FFB020" data-pivote="x,y">` por color y un `<path>` con id
por cada mancha suelta de ese color, más un `.capas.json` con ids, colores, cajas y pivotes para el rig.
Los paths van simplificados (Douglas-Peucker) y suavizados con curvas; las esquinas marcadas quedan duras.

Trazador propio en Python (Pillow + numpy + scipy), sin potrace ni vtracer: no hay ninguno instalado en
la máquina con GPU. Sirve para ilustración plana de pocas tintas; para foto o degradados no es la herramienta.

Modos:
  apilado (por defecto)  cada capa tapa sus huecos y se mete 1 px debajo de las que van encima: no quedan
                         rendijas y, si una parte se mueve, debajo hay color y no un agujero.
  plano                  cada región exacta, sin solaparse (para exportar a otra herramienta).
"""
from __future__ import annotations

import argparse
import sys
from pathlib import Path

import numpy as np
from PIL import Image, ImageDraw, ImageFilter
from scipy import ndimage

sys.path.insert(0, str(Path(__file__).resolve().parent))
from _comun import oklab, area, camino_svg, contornos, escribir_json, hex_a_rgb, leer_json, poligono_plano, rgb_a_hex, simplificar  # noqa: E402


def _mas_cercano(pix: np.ndarray, colores: np.ndarray) -> np.ndarray:
    lp, lc = oklab(pix), oklab(colores)
    salida = np.empty(len(pix), np.int32)
    for i in range(0, len(pix), 400_000):
        salida[i : i + 400_000] = ((lp[i : i + 400_000, None, :] - lc[None]) ** 2).sum(2).argmin(1)
    return salida


def cuantizar(rgb: np.ndarray, visible: np.ndarray, n: int, paleta: list[dict] | None):
    """Devuelve (etiquetas HxW con -1 en lo transparente, colores Nx3, nombres)."""
    pix = rgb[visible]
    if paleta:
        colores = np.array([hex_a_rgb(c["hex"]) for c in paleta], dtype=np.float64)
        nombres = [c.get("nombre", "") for c in paleta]
    else:
        # Paleta inicial de Pillow (corte de mediana + k-means) sobre los píxeles visibles.
        tira = Image.fromarray(pix[None].astype(np.uint8), "RGB")
        q = tira.quantize(colors=n, method=Image.Quantize.MEDIANCUT, kmeans=4)
        colores = np.array(q.getpalette()[: 3 * n], dtype=np.float64).reshape(-1, 3)
        colores = colores[np.unique(np.asarray(q))]
        nombres = [""] * len(colores)
    idx = _mas_cercano(pix, colores)
    usados = np.unique(idx)
    if not paleta:
        # Cada tinta queda como el color medio real de su región.
        colores = np.array([pix[idx == k].mean(0) for k in usados])
    else:
        colores = colores[usados]
    nombres = [nombres[k] for k in usados]
    etiquetas = np.full(visible.shape, -1, np.int32)
    etiquetas[visible] = np.searchsorted(usados, idx)
    return etiquetas, colores, nombres


def limpiar_motas(etiquetas: np.ndarray, min_area: int) -> np.ndarray:
    """Las manchas menores a min_area toman el color de la región vecina más cercana."""
    for _ in range(2):
        chico = np.zeros(etiquetas.shape, bool)
        for k in range(etiquetas.max() + 1):
            comp, n = ndimage.label(etiquetas == k)
            if n:
                tam = np.bincount(comp.ravel())
                chico |= (tam < min_area)[comp] & (comp > 0)
        if not chico.any():
            break
        fuera = etiquetas < 0
        idx = ndimage.distance_transform_edt(chico | fuera, return_distances=False, return_indices=True)
        relleno = etiquetas[idx[0], idx[1]]
        etiquetas = np.where(chico, relleno, etiquetas)
    return etiquetas


def _slug(texto: str) -> str:
    import re
    import unicodedata

    t = unicodedata.normalize("NFKD", texto).encode("ascii", "ignore").decode().lower()
    return re.sub(r"[^a-z0-9]+", "-", t).strip("-")


def vectorizar(ruta: Path, a) -> dict:
    img = Image.open(ruta).convert("RGBA")
    if max(img.size) > a.max_lado:
        f = a.max_lado / max(img.size)
        img = img.resize((round(img.width * f), round(img.height * f)), Image.LANCZOS)
    ancho, alto = img.size
    visible = np.asarray(img.getchannel("A")) > 127
    if not visible.any():
        raise SystemExit(f"{ruta.name}: la imagen es transparente")
    # Mediana: borra grano y textura del papel sin mover los bordes de las formas.
    liso = img.convert("RGB")
    if a.suavizado > 1:
        liso = liso.filter(ImageFilter.MedianFilter(a.suavizado | 1))
    rgb = np.asarray(liso)

    paleta = None
    if a.paleta:
        paleta = leer_json(a.paleta).get("paleta")
        if not paleta:
            raise SystemExit(f"{a.paleta} no tiene la clave 'paleta'")
    etiquetas, colores, nombres = cuantizar(rgb, visible, a.colores, paleta)
    min_area = max(4, int(a.min_area * visible.sum()))
    etiquetas = limpiar_motas(etiquetas, min_area)

    presentes = [k for k in range(len(colores)) if (etiquetas == k).any()]
    mascaras = {k: etiquetas == k for k in presentes}
    if a.modo == "apilado":
        rellenas = {k: ndimage.binary_fill_holes(m) for k, m in mascaras.items()}
        orden = sorted(presentes, key=lambda k: -int(rellenas[k].sum()))
        formas = {}
        for i, k in enumerate(orden):
            encima = np.zeros(visible.shape, bool)
            for j in orden[i + 1 :]:
                encima |= mascaras[j]
            # Tapa sus huecos solo donde va a quedar cubierta, y se mete 1 px bajo las capas de arriba.
            formas[k] = mascaras[k] | (rellenas[k] & encima) | (ndimage.binary_dilation(mascaras[k]) & encima)
    else:
        orden = sorted(presentes, key=lambda k: -int(mascaras[k].sum()))
        formas = mascaras

    capas, grupos_svg, nodos = [], [], 0
    previa = Image.new("RGBA", (ancho * 2, alto * 2), (0, 0, 0, 0)) if a.preview else None
    for i, k in enumerate(orden, 1):
        color = rgb_a_hex(colores[k])
        gid = f"capa-{i:02d}-{_slug(nombres[k]) or color[1:].lower()}"
        comp, n = ndimage.label(formas[k], structure=np.ones((3, 3)))
        caminos = []
        for c, zona in enumerate(ndimage.find_objects(comp), 1):
            y0, x0 = max(0, zona[0].start - 1), max(0, zona[1].start - 1)
            sub = comp[y0 : zona[0].stop + 1, x0 : zona[1].stop + 1] == c
            lazos = [simplificar(l + (x0, y0), a.tolerancia) for l in contornos(sub)]
            lazos = [l for l in lazos if len(l) >= 3 and area(l) >= min_area * 0.5]
            if not lazos:
                continue
            caminos.append((sum(area(l) for l in lazos[:1]), lazos))
        caminos.sort(key=lambda t: -t[0])
        ys, xs = np.nonzero(formas[k])
        caja = [int(xs.min()), int(ys.min()), int(xs.max()) + 1, int(ys.max()) + 1]
        pivote = [round(float(xs.mean()), 1), round(float(ys.mean()), 1)]
        lineas = []
        for j, (_, lazos) in enumerate(caminos, 1):
            nodos += sum(len(l) for l in lazos)
            lineas.append(f'    <path id="{gid}-p{j:02d}" d="{camino_svg(lazos, a.curvas)}"/>')
            if previa is not None:
                planos = [poligono_plano(l, a.curvas) * 2 for l in lazos]
                todo = np.concatenate(planos)
                ox, oy = np.floor(todo.min(0)).astype(int) - 1
                tam = tuple((np.ceil(todo.max(0)).astype(int) + 2 - (ox, oy)).tolist())
                mascara = np.zeros(tam[::-1], bool)
                for p in planos:  # par-impar: cada lazo invierte lo que encierra
                    tmp = Image.new("1", tam, 0)
                    ImageDraw.Draw(tmp).polygon([(float(x - ox), float(y - oy)) for x, y in p], fill=1)
                    mascara ^= np.asarray(tmp)
                previa.paste(hex_a_rgb(color) + (255,), (int(ox), int(oy)), Image.fromarray(mascara))
        if not lineas:
            continue
        grupos_svg.append(
            f'  <g id="{gid}" fill="{color}" fill-rule="evenodd" data-color="{color}" data-pivote="{pivote[0]},{pivote[1]}">\n' + "\n".join(lineas) + "\n  </g>"
        )
        capas.append({"id": gid, "color": color, "nombre": nombres[k], "caja": caja, "pivote": pivote, "area": int(mascaras[k].sum()),
                      "paths": [f"{gid}-p{j:02d}" for j in range(1, len(lineas) + 1)]})

    destino = a.salida or ruta.with_suffix(".svg")
    svg = (
        f'<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 {ancho} {alto}" width="{ancho}" height="{alto}">\n'
        f"  <title>{ruta.stem}</title>\n" + "\n".join(grupos_svg) + "\n</svg>\n"
    )
    destino.write_text(svg, encoding="utf-8")
    info = {"svg": destino.name, "origen": ruta.name, "tamano": [ancho, alto], "modo": a.modo, "tolerancia": a.tolerancia,
            "nodos": nodos, "bytes": len(svg.encode()), "capas": capas}
    escribir_json(destino.with_suffix(".capas.json"), info)
    if previa is not None:
        previa.resize((ancho, alto), Image.LANCZOS).save(destino.with_name(destino.stem + "-vector.png"))
    return info


def main() -> None:
    ap = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter)
    ap.add_argument("entrada", type=Path, help="PNG (mejor ya recortado, con alfa)")
    ap.add_argument("--salida", type=Path, help="ruta del SVG (por defecto junto a la entrada)")
    ap.add_argument("--colores", type=int, default=6, help="tintas cuando no hay paleta")
    ap.add_argument("--paleta", type=Path, help="style.json de la pieza: las regiones se ajustan a su paleta y toman sus nombres")
    ap.add_argument("--modo", choices=["apilado", "plano"], default="apilado")
    ap.add_argument("--tolerancia", type=float, default=1.4, help="px de error al simplificar (más = menos nodos)")
    ap.add_argument("--min-area", type=float, default=0.0015, help="fracción del objeto bajo la cual una mancha se absorbe")
    ap.add_argument("--suavizado", type=int, default=5, help="tamaño de la mediana previa (1 = sin filtro)")
    ap.add_argument("--max-lado", type=int, default=1024)
    ap.add_argument("--rectas", dest="curvas", action="store_false", help="polígonos en vez de curvas")
    ap.add_argument("--preview", action="store_true", help="guarda <nombre>-vector.png con la misma geometría rasterizada")
    a = ap.parse_args()
    info = vectorizar(a.entrada, a)
    print(f"{info['svg']}: {len(info['capas'])} capas, {info['nodos']} nodos, {info['bytes'] / 1024:.0f} KB")
    for c in info["capas"]:
        print(f"  {c['id']:<28} {c['color']}  {len(c['paths'])} paths")


if __name__ == "__main__":
    main()
