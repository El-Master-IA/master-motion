"""Piezas compartidas de scripts/assets: cliente de ComfyUI (solo stdlib) y trazado de contornos (numpy).

Pensado para correr en la máquina con GPU con el python3 del sistema (Pillow, numpy y scipy ya instalados).
"""
from __future__ import annotations

import hashlib
import json
import os
import time
import urllib.error
import urllib.parse
import urllib.request
import uuid
from pathlib import Path

RAIZ = Path(__file__).resolve().parents[2]
PUBLIC = RAIZ / "studio" / "public"
COMFY_URL = os.environ.get("COMFY_URL", "http://127.0.0.1:8188").rstrip("/")


class ErrorComfy(RuntimeError):
    pass


# ---------------------------------------------------------------- ComfyUI


def _http(ruta: str, datos: bytes | None = None, cabeceras: dict | None = None, timeout: int = 120) -> bytes:
    req = urllib.request.Request(COMFY_URL + ruta, data=datos, headers=cabeceras or {})
    try:
        with urllib.request.urlopen(req, timeout=timeout) as r:
            return r.read()
    except urllib.error.HTTPError as e:
        raise ErrorComfy(f"ComfyUI {e.code} en {ruta}: {e.read().decode(errors='replace')[:600]}") from e
    except urllib.error.URLError as e:
        raise ErrorComfy(f"No hay ComfyUI en {COMFY_URL} ({e.reason}). Define COMFY_URL o corre esto en la máquina con GPU.") from e


def comfy_json(ruta: str, cuerpo: dict | None = None) -> dict:
    if cuerpo is None:
        return json.loads(_http(ruta))
    return json.loads(_http(ruta, json.dumps(cuerpo).encode(), {"Content-Type": "application/json"}))


def comfy_opciones(nodo: str, entrada: str) -> list[str]:
    """Valores que ComfyUI acepta en un combo (por ejemplo los modelos instalados)."""
    info = comfy_json(f"/object_info/{urllib.parse.quote(nodo)}").get(nodo)
    if not info:
        return []
    for grupo in info["input"].values():
        if entrada in grupo:
            v = grupo[entrada][0]
            if isinstance(v, list):
                return v
            return list(grupo[entrada][1].get("options", [])) if len(grupo[entrada]) > 1 else []
    return []


def comfy_tiene_entrada(nodo: str, entrada: str) -> bool:
    info = comfy_json(f"/object_info/{urllib.parse.quote(nodo)}").get(nodo)
    return bool(info) and any(entrada in g for g in info["input"].values())


def comfy_subir(ruta: Path) -> str:
    """Sube una imagen a input/ de ComfyUI y devuelve el nombre con el que quedó."""
    datos = Path(ruta).read_bytes()
    nombre = f"mm-{hashlib.sha1(datos).hexdigest()[:12]}{Path(ruta).suffix.lower() or '.png'}"
    borde = uuid.uuid4().hex
    cuerpo = b"".join(
        [
            f'--{borde}\r\nContent-Disposition: form-data; name="image"; filename="{nombre}"\r\n'.encode(),
            b"Content-Type: application/octet-stream\r\n\r\n",
            datos,
            f'\r\n--{borde}\r\nContent-Disposition: form-data; name="overwrite"\r\n\r\ntrue\r\n--{borde}--\r\n'.encode(),
        ]
    )
    r = json.loads(_http("/upload/image", cuerpo, {"Content-Type": f"multipart/form-data; boundary={borde}"}))
    return (r.get("subfolder") + "/" if r.get("subfolder") else "") + r["name"]


def comfy_ejecutar(grafo: dict, espera: int = 1800) -> list[bytes]:
    """Encola un grafo en formato API, espera a que termine y devuelve las imágenes de salida.

    La espera es larga a propósito: en la máquina con GPU la cola comparte GPU con Ollama y puede tener turno.
    """
    r = comfy_json("/prompt", {"prompt": grafo, "client_id": "master-motion-assets"})
    if "prompt_id" not in r:
        raise ErrorComfy(f"ComfyUI rechazó el grafo: {json.dumps(r)[:800]}")
    pid, t0 = r["prompt_id"], time.time()
    while True:
        h = comfy_json(f"/history/{pid}").get(pid)
        if h:
            estado = h.get("status", {})
            if estado.get("status_str") == "error":
                msg = next((m[1].get("exception_message") for m in estado.get("messages", []) if m[0] == "execution_error"), "")
                raise ErrorComfy(f"ComfyUI falló: {msg or estado}")
            if estado.get("completed"):
                salidas = []
                for o in h["outputs"].values():
                    for im in o.get("images", []):
                        q = urllib.parse.urlencode({k: im.get(k, "") for k in ("filename", "subfolder", "type")})
                        salidas.append(_http(f"/view?{q}"))
                if not salidas:
                    raise ErrorComfy("ComfyUI terminó sin imágenes de salida")
                return salidas
        if time.time() - t0 > espera:
            raise ErrorComfy(f"ComfyUI no terminó en {espera} s (prompt {pid})")
        time.sleep(1.5)


# ---------------------------------------------------------------- utilidades


def semilla_de(*partes: str) -> int:
    """Semilla estable de 32 bits a partir de texto: la misma pieza + id da siempre la misma imagen."""
    return int(hashlib.sha256(":".join(partes).encode()).hexdigest()[:8], 16)


def hex_a_rgb(h: str) -> tuple[int, int, int]:
    h = h.strip().lstrip("#")
    if len(h) == 3:
        h = "".join(c * 2 for c in h)
    return int(h[0:2], 16), int(h[2:4], 16), int(h[4:6], 16)


def rgb_a_hex(c) -> str:
    return "#%02X%02X%02X" % tuple(int(round(float(v))) for v in c[:3])


def oklab(rgb):
    """sRGB 0–255 → OKLab: las distancias se parecen a lo que ve el ojo (kb/06 §1)."""
    import numpy as np

    c = np.asarray(rgb).astype(np.float64) / 255.0
    c = np.where(c <= 0.04045, c / 12.92, ((c + 0.055) / 1.055) ** 2.4)
    lms = c @ np.array([[0.4122214708, 0.2119034982, 0.0883024619], [0.5363325363, 0.6806995451, 0.2817188376], [0.0514459929, 0.1073969566, 0.6299787005]])
    return np.cbrt(lms) @ np.array([[0.2104542553, 1.9779984951, 0.0259040371], [0.7936177850, -2.4285922050, 0.7827717662], [-0.0040720468, 0.4505937099, -0.8086757660]])


def leer_json(ruta: Path) -> dict:
    return json.loads(Path(ruta).read_text(encoding="utf-8"))


def escribir_json(ruta: Path, datos) -> None:
    Path(ruta).write_text(json.dumps(datos, ensure_ascii=False, indent=2) + "\n", encoding="utf-8")


# ---------------------------------------------------------------- contornos


def contornos(mascara) -> list:
    """Contornos cerrados de una máscara binaria, en coordenadas de esquina de píxel.

    Sigue las "grietas" entre píxeles dentro/fuera (sentido horario con y hacia abajo), así cada lazo es exacto
    y los huecos salen como lazos propios: con fill-rule evenodd se pintan bien sin calcular jerarquías.
    Devuelve una lista de arrays (N, 2) con columnas x, y.
    """
    import numpy as np

    m = np.pad(np.asarray(mascara, dtype=bool), 1)
    alto, ancho = m.shape
    w = ancho + 1
    ini, fin = [], []
    y, x = np.nonzero(m & ~np.roll(m, 1, 0))  # arriba fuera: va a la derecha
    ini.append(y * w + x), fin.append(y * w + x + 1)
    y, x = np.nonzero(m & ~np.roll(m, -1, 0))  # abajo fuera: va a la izquierda
    ini.append((y + 1) * w + x + 1), fin.append((y + 1) * w + x)
    y, x = np.nonzero(m & ~np.roll(m, 1, 1))  # izquierda fuera: sube
    ini.append((y + 1) * w + x), fin.append(y * w + x)
    y, x = np.nonzero(m & ~np.roll(m, -1, 1))  # derecha fuera: baja
    ini.append(y * w + x + 1), fin.append((y + 1) * w + x + 1)
    ini, fin = np.concatenate(ini).tolist(), np.concatenate(fin).tolist()
    sig: dict[int, list[int]] = {}
    for a, b in zip(ini, fin):
        sig.setdefault(a, []).append(b)
    lazos = []
    for inicio in list(sig):
        while sig.get(inicio):
            lazo, v = [inicio], sig[inicio].pop()
            while v != inicio:
                lazo.append(v)
                v = sig[v].pop()
            a = np.array(lazo)
            lazos.append(np.stack([a % w - 1, a // w - 1], 1).astype(float))
    return lazos


def simplificar(pts, tolerancia: float):
    """Douglas-Peucker sobre un lazo cerrado. Quita la escalera de píxeles y deja pocos nodos."""
    import numpy as np

    n = len(pts)
    if n < 8 or tolerancia <= 0:
        return pts
    # Dos anclas alejadas para partir el lazo en dos polilíneas abiertas.
    a = int(np.argmin(pts[:, 0] + pts[:, 1]))
    b = int(np.argmax(((pts - pts[a]) ** 2).sum(1)))
    if a == b:
        return pts
    if a > b:
        a, b = b, a
    orden = np.concatenate([np.arange(a, n), np.arange(0, a + 1)])
    p = pts[orden]
    corte = b - a
    guarda = np.zeros(len(p), bool)
    guarda[[0, corte, len(p) - 1]] = True
    pila = [(0, corte), (corte, len(p) - 1)]
    while pila:
        i, j = pila.pop()
        if j - i < 2:
            continue
        d = p[j] - p[i]
        seg = p[i + 1 : j] - p[i]
        largo = float(np.hypot(*d))
        dist = np.abs(seg[:, 0] * d[1] - seg[:, 1] * d[0]) / largo if largo > 1e-9 else np.hypot(seg[:, 0], seg[:, 1])
        k = int(np.argmax(dist))
        if dist[k] > tolerancia:
            k += i + 1
            guarda[k] = True
            pila += [(i, k), (k, j)]
    return p[guarda][:-1]


def area(pts) -> float:
    import numpy as np

    x, y = pts[:, 0], pts[:, 1]
    return 0.5 * float(np.abs(np.dot(x, np.roll(y, -1)) - np.dot(y, np.roll(x, -1))))


def segmentos_bezier(pts, angulo_esquina: float = 55.0):
    """Lazo → lista de (c1, c2, p) de cúbicas tipo Catmull-Rom; las esquinas marcadas se quedan duras."""
    import numpy as np

    n = len(pts)
    ant, sig = np.roll(pts, 1, 0), np.roll(pts, -1, 0)
    v1, v2 = pts - ant, sig - pts
    ang = np.degrees(np.abs(np.arctan2(v1[:, 0] * v2[:, 1] - v1[:, 1] * v2[:, 0], (v1 * v2).sum(1))))
    tang = (sig - ant) / 6.0
    # El tirador nunca pasa de un tercio del tramo vecino más corto: evita lazos en tramos muy desiguales.
    lim = np.minimum(np.hypot(*v1.T), np.hypot(*v2.T)) / 3.0
    norma = np.hypot(*tang.T)
    tang *= np.where(norma > lim, lim / np.maximum(norma, 1e-9), 1.0)[:, None]
    tang[ang > angulo_esquina] = 0
    return [(pts[i] + tang[i], pts[(i + 1) % n] - tang[(i + 1) % n], pts[(i + 1) % n]) for i in range(n)]


def camino_svg(lazos, suavizar: bool = True, decimales: int = 1) -> str:
    def f(v):
        s = f"{v:.{decimales}f}".rstrip("0").rstrip(".")
        return s if s not in ("-0", "") else "0"

    partes = []
    for pts in lazos:
        if len(pts) < 3:
            continue
        partes.append(f"M{f(pts[0][0])} {f(pts[0][1])}")
        if suavizar:
            for c1, c2, p in segmentos_bezier(pts):
                partes.append(f"C{f(c1[0])} {f(c1[1])} {f(c2[0])} {f(c2[1])} {f(p[0])} {f(p[1])}")
        else:
            partes += [f"L{f(p[0])} {f(p[1])}" for p in pts[1:]]
        partes.append("Z")
    return "".join(partes)


def poligono_plano(pts, suavizar: bool = True, pasos: int = 6):
    """Puntos de un lazo ya suavizado, para rasterizar con Pillow la misma geometría que va al SVG."""
    import numpy as np

    if not suavizar:
        return pts
    t = np.linspace(0, 1, pasos, endpoint=False)[1:, None]
    salida, p0 = [pts[0][None]], pts[0]
    for c1, c2, p in segmentos_bezier(pts):
        salida.append((1 - t) ** 3 * p0 + 3 * (1 - t) ** 2 * t * c1 + 3 * (1 - t) * t**2 * c2 + t**3 * p)
        salida.append(p[None])
        p0 = p
    return np.concatenate(salida)
