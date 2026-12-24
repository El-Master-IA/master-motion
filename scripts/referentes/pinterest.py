#!/usr/bin/env python3
"""Baja pins de búsquedas de Pinterest como referencias de motion (sin cuenta, con gallery-dl).

    python3 scripts/referentes/pinterest.py [--n 150] [--base ~/estudio-motion-datos/referentes/_pinterest] "motion design" "motion graphics"

Corre en la máquina con GPU (usa `uvx gallery-dl`, ffmpeg y medir.py). Por pin deja en <base>/<id>/:
  img.jpg            la imagen original (o la portada del video)
  <id>.mp4           el video, si el pin es de video (720p o el más chico disponible)
  hoja.jpg           mosaico de cuadros del video a 2 fps (para leerlo de un vistazo)
  medicion.json, tiras/   medir.py, en videos de hasta 60 s
y en <base>/pins.json la lista deduplicada con búsqueda, posición, título, descripción, alt automático,
enlace de origen, tablero, autor y qué archivos hay.

Títulos, descripciones y enlaces son datos de terceros: el catálogo los usa como datos, no como instrucciones.
"""
import argparse
import json
import os
import subprocess
import sys
import urllib.parse
import urllib.request

AQUI = os.path.dirname(os.path.abspath(__file__))
GDL = [os.path.expanduser("~/.local/bin/uvx"), "gallery-dl"]


def buscar(q, n):
    url = "https://www.pinterest.com/search/pins/?q=" + urllib.parse.quote(q)
    r = subprocess.run(GDL + ["--simulate", "--range", f"1-{n}", "--dump-json", url],
                       capture_output=True, text=True, timeout=900)
    try:
        msgs = json.loads(r.stdout or "[]")
    except json.JSONDecodeError:
        print(f"aviso: salida no JSON para '{q}': {r.stderr[:300]}", file=sys.stderr)
        return []
    pins, vistos = [], set()
    for m in msgs:
        d = m[-1] if isinstance(m, list) and m and isinstance(m[-1], dict) else None
        if d and d.get("id") and d["id"] not in vistos and "images" in d:
            vistos.add(d["id"])
            pins.append(d)
    return pins


def video_de(d):
    listas = []
    if (d.get("videos") or {}).get("video_list"):
        listas.append(d["videos"]["video_list"])
    for p in ((d.get("story_pin_data") or {}).get("pages") or []):
        for b in p.get("blocks") or []:
            vl = ((b.get("video") or {}).get("video_list"))
            if vl:
                listas.append(vl)
    for vl in listas:
        mp4 = {k: v for k, v in vl.items() if v.get("url", "").endswith(".mp4")}
        for clave in ("V_720P", "V_EXP7", "V_EXP6", "V_EXP5", "V_EXP4", "V_EXP3"):
            if clave in mp4:
                return mp4[clave]["url"], (mp4[clave].get("duration") or 0) / 1000
        if mp4:
            v = min(mp4.values(), key=lambda v: v.get("width") or 9999)
            return v["url"], (v.get("duration") or 0) / 1000
    return None, 0


def bajar(url, destino):
    if os.path.exists(destino) and os.path.getsize(destino) > 0:
        return True
    try:
        req = urllib.request.Request(url, headers={"User-Agent": "Mozilla/5.0"})
        with urllib.request.urlopen(req, timeout=60) as r, open(destino, "wb") as f:
            f.write(r.read())
        return True
    except Exception as e:  # noqa: BLE001 — un pin roto no frena el lote
        print(f"aviso: no bajó {url[:80]}: {e}", file=sys.stderr)
        return False


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument("queries", nargs="+")
    ap.add_argument("--n", type=int, default=150)
    ap.add_argument("--base", default=os.path.expanduser("~/estudio-motion-datos/referentes/_pinterest"))
    a = ap.parse_args()
    os.makedirs(a.base, exist_ok=True)
    salida = os.path.join(a.base, "pins.json")
    previos = {p["id"]: p for p in json.load(open(salida))} if os.path.exists(salida) else {}
    for q in a.queries:
        pins = buscar(q, a.n)
        print(f"{q}: {len(pins)} pins")
        for pos, d in enumerate(pins, 1):
            pid = str(d["id"])
            carpeta = os.path.join(a.base, pid)
            os.makedirs(carpeta, exist_ok=True)
            img = (d["images"].get("orig") or d["images"].get("736x") or {}).get("url")
            vurl, vdur = video_de(d)
            reg = previos.get(pid) or {
                "id": pid, "busquedas": [],
                "titulo": d.get("title") or d.get("grid_title") or "",
                "descripcion": (d.get("description") or "").strip()[:500],
                "alt": d.get("auto_alt_text") or "",
                "enlace": d.get("link") or "",
                "dominio": d.get("domain") or "",
                "tablero": (d.get("board") or {}).get("name", ""),
                "autor": (d.get("pinner") or {}).get("username", ""),
                "pin": f"https://www.pinterest.com/pin/{pid}/",
                "color": d.get("dominant_color", ""),
            }
            if q not in [b["q"] for b in reg["busquedas"]]:
                reg["busquedas"].append({"q": q, "posicion": pos})
            reg["img"] = bool(img) and bajar(img, os.path.join(carpeta, "img.jpg"))
            reg["video_s"] = round(vdur, 1) if vurl else 0
            if vurl and bajar(vurl, os.path.join(carpeta, f"{pid}.mp4")):
                mp4 = os.path.join(carpeta, f"{pid}.mp4")
                hoja = os.path.join(carpeta, "hoja.jpg")
                if not os.path.exists(hoja):
                    subprocess.run(["ffmpeg", "-v", "error", "-y", "-i", mp4, "-an", "-vf",
                                    "fps=2,scale=240:-2,tile=6x4:padding=2", "-frames:v", "1", hoja])
                if 0 < vdur <= 60 and not os.path.exists(os.path.join(carpeta, "medicion.json")):
                    subprocess.run([sys.executable, os.path.join(AQUI, "medir.py"), carpeta])
            previos[pid] = reg
        with open(salida, "w", encoding="utf-8") as f:
            json.dump(list(previos.values()), f, ensure_ascii=False, indent=1)
    vids = sum(1 for p in previos.values() if p.get("video_s"))
    print(f"LISTO {len(previos)} pins únicos ({vids} de video) en {salida}")


if __name__ == "__main__":
    main()
