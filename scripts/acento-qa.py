#!/usr/bin/env python3
"""QA de entrega de Plantilla-TalkingHeadAcento (la máquina con GPU). Mide, no opina; sale con 1 si algo falla.

  python3 scripts/acento-qa.py --final final/X_v2.mp4 --pre work/pre.mp4 --props work/props_v2.json \
          --out final/qa_v2 [--sin-sfx]

Comprueba, con números:
  1. COLOR continuo: en cuadros limpios (sin zoom, teléfono, texto detrás ni adornos) la diferencia media del final contra
     el crudo editado (pre.mp4) en pared, cara y pecho, y que NINGÚN tramo de 20 s se aparte de los demás.
  2. COLOR bajo el texto detrás: un still por texto, sin zoom ni adornos, contra el crudo: diferencia absoluta media de la
     persona (la máscara recorta el texto; la persona sale del mismo video, así que debe ser ≈ 0).
  3. COLOR dentro del teléfono (video encogido) contra el crudo reescalado.
  4. SOLAPE: ningún tramo de la pill se cruza con un texto detrás (con el margen de la plantilla).
  5. SONIDO: cada evento visual tiene su efecto: se renderiza el audio con y sin efectos, se resta y se mide el pico del
     efecto en la ventana de cada evento.
  6. AUDIO: −14 LUFS (±1), pico real ≤ −1 dBTP, canales idénticos (voz del canal derecho, sin el zumbido de 606 Hz) y
     espectrograma 0–1,5 kHz en `<out>_espectro.png`.
Deja `<out>.txt` (informe), `<out>.json` y `<out>_hoja.jpg` (hoja de contactos con textos, adornos, teléfono y zooms).
"""
import json
import os
import re
import subprocess
import sys
import tempfile
from pathlib import Path

import numpy as np
from PIL import Image, ImageDraw

A = sys.argv
arg = lambda n, d=None: A[A.index(f"--{n}") + 1] if f"--{n}" in A else d
final, pre, props_p, out = arg("final"), arg("pre"), arg("props"), arg("out")
if not (final and pre and props_p and out):
    sys.exit(__doc__)
SIN_SFX = "--sin-sfx" in A
raiz = Path(__file__).resolve().parents[1]
studio = raiz / "studio"
props = json.loads(Path(props_p).read_text())
linea = json.loads(subprocess.check_output(["node", str(raiz / "scripts/acento-linea.mjs"), props_p], stderr=subprocess.DEVNULL))
duracion = linea["segundos"]
res: list[tuple[str, bool, str]] = []  # (nombre, ok, detalle)
datos: dict = {}


def chequeo(nombre, ok, detalle):
    res.append((nombre, bool(ok), detalle))
    print(("OK    " if ok else "FALLA ") + nombre + " · " + detalle, flush=True)


def cuadro(ruta, t, w, h, vf=""):
    cmd = ["ffmpeg", "-v", "error", "-ss", f"{t:.3f}", "-i", ruta, "-frames:v", "1", "-vf", f"scale={w}:{h}:flags=area{vf}", "-f", "rawvideo", "-pix_fmt", "rgb24", "-"]
    b = subprocess.check_output(cmd)
    return np.frombuffer(b, np.uint8).reshape(h, w, 3).astype(float)


W, H = 270, 480
REG = {"pared": (0.0, 0.12, 0.20, 0.60), "cara": (0.42, 0.62, 0.32, 0.46), "pecho": (0.30, 0.55, 0.58, 0.68)}  # x0,x1,y0,y1


def region(img, r):
    x0, x1, y0, y1 = r
    return img[int(y0 * H) : int(y1 * H), int(x0 * W) : int(x1 * W)]


# ── 1. color continuo ──────────────────────────────────────────────────────
def ocupado(t):
    m = 0.4
    if any(z["at"] - m <= t <= z["fin"] + m for z in linea["zooms"]):
        return True
    if any(a - m <= t <= b + m for a, b in linea["telefonos"]):
        return True
    if any(x["at"] - m <= t <= x["fin"] + m for x in linea["textos"] + linea["adornos"]):
        return True
    return False


limpios = [t for t in np.arange(1.0, duracion - 1.5, 1.0) if not ocupado(t)]
filas = []
for t in limpios:
    a, b = cuadro(pre, t, W, H), cuadro(final, t, W, H)
    filas.append((t, {k: (region(b, r).mean(axis=(0, 1)) - region(a, r).mean(axis=(0, 1))) for k, r in REG.items()}))
datos["color_limpio"] = [{"t": float(t), **{k: v.round(2).tolist() for k, v in f.items()}} for t, f in filas]
if filas:
    media = {k: np.mean([f[k] for _, f in filas], axis=0) for k in REG}
    peor = max(abs(v).max() for _, f in filas for v in f.values())
    chequeo("color: diferencia media del final contra el crudo (cuadros limpios)", max(abs(v).max() for v in media.values()) <= 2.5, f"{len(filas)} cuadros; " + "; ".join(f"{k} ΔRGB {np.round(v, 1).tolist()}" for k, v in media.items()))
    # Consistencia: media de ΔRGB (pared+cara+pecho) por tramo de 20 s; ninguno se aparta más de 1,5 niveles del promedio.
    tramos: dict[int, list] = {}
    for t, f in filas:
        tramos.setdefault(int(t // 20), []).append(np.mean([f[k] for k in REG], axis=0))
    med = {k: np.mean(v, axis=0) for k, v in tramos.items()}
    global_ = np.mean(list(med.values()), axis=0)
    desv = max(abs(v - global_).max() for v in med.values())
    datos["color_tramos"] = {f"{k * 20}-{k * 20 + 20}s": v.round(2).tolist() for k, v in med.items()}
    chequeo("color: ningún tramo de 20 s se aparta del resto", desv <= 1.5, f"desviación máxima {desv:.2f} niveles (de 255) entre tramos; peor cuadro {peor:.1f}; " + ", ".join(f"{k * 20}s {np.round(v, 1).tolist()}" for k, v in sorted(med.items())))
else:
    chequeo("color: cuadros limpios", False, "no hay cuadros sin zoom/teléfono/texto/adorno para medir")

# ── 2. color bajo el texto detrás ──────────────────────────────────────────
if linea["textos"]:
    p2 = dict(props)
    p2.update({"golpes": [9999.0], "stickers": [], "emojis": [], "memes": [], "insertos": [], "pill": ""})
    tmp = Path(tempfile.mkdtemp())
    pj = tmp / "p2.json"
    pj.write_text(json.dumps(p2))
    difs = []
    for x in linea["textos"]:
        t = (x["at"] + x["fin"]) / 2
        png = tmp / f"t{int(t * 100)}.png"
        subprocess.run(["npx", "remotion", "still", "src/index.ts", "Plantilla-TalkingHeadAcento-vertical", str(png), f"--frame={round(t * 30)}", f"--props={pj}"], cwd=studio, check=True, capture_output=True)
        r = np.asarray(Image.open(png).convert("RGB").resize((W, H), Image.Resampling.BOX), dtype=float)
        s = cuadro(pre, t, W, H)
        zona = (slice(int(0.40 * H), int(0.70 * H)), slice(int(0.25 * W), int(0.75 * W)))  # bajo el texto, sin subtítulo (y<0.72)
        d = np.abs(r[zona] - s[zona]).mean(axis=(0, 1))
        sig = (r[zona] - s[zona]).mean(axis=(0, 1))
        difs.append((x["texto"], d, sig))
    datos["color_texto"] = [{"texto": n, "absMedia": d.round(2).tolist(), "media": s.round(2).tolist()} for n, d, s in difs]
    chequeo("color bajo el texto detrás: la persona es idéntica al crudo", all(d.max() <= 2.0 for _, d, _ in difs), "; ".join(f"{n} |Δ| {np.round(d, 2).tolist()} Δ {np.round(s, 2).tolist()}" for n, d, s in difs))

# ── 3. color dentro del teléfono ───────────────────────────────────────────
if linea["telefonos"]:
    dif = []
    for a, b in linea["telefonos"]:
        for t in (a + 1.5, (a + b) / 2, b - 1.5):
            f = cuadro(final, t, 1080, 1920)
            s = cuadro(pre, t, 420, 747, ":force_original_aspect_ratio=increase,crop=420:747")
            x0, y0 = (1080 - 420) // 2, 270
            dentro = f[y0 + 60 : y0 + 747 - 20, x0 + 22 : x0 + 420 - 22]
            ref = s[60 : 747 - 20, 22 : 420 - 22]
            dif.append(dentro.mean(axis=(0, 1)) - ref.mean(axis=(0, 1)))
    m = np.mean(dif, axis=0)
    datos["color_telefono"] = m.round(2).tolist()
    chequeo("color dentro del teléfono contra el crudo", abs(m).max() <= 4.0, f"ΔRGB medio {np.round(m, 1).tolist()} en {len(dif)} cuadros")
else:
    chequeo("color dentro del teléfono", True, "la pieza no tiene teléfono")

# ── 4. solape pill / texto detrás ──────────────────────────────────────────
mg = linea["margenPill"]
choques = [(p, x["texto"]) for p in linea["pills"] for x in linea["textos"] if p[0] < x["fin"] + mg["despues"] / 30 and p[1] > x["at"] - mg["antes"] / 30]
chequeo("solape: la pill nunca coincide con el texto detrás", not choques, f"{len(linea['pills'])} tramos de pill, {len(linea['textos'])} textos" + (f"; choques {choques}" if choques else "; sin choques"))
adorno_texto = [(a["src"], x["texto"]) for a in linea["adornos"] for x in linea["textos"] if a["at"] < x["fin"] + 0.3 and a["fin"] > x["at"] - 0.3]
chequeo("solape: ningún adorno lateral coincide con un texto detrás", not adorno_texto, f"{len(linea['adornos'])} adornos")

# ── 5. sonido por evento ───────────────────────────────────────────────────
if not SIN_SFX:
    tmp = Path(tempfile.mkdtemp())
    wavs = {}
    for nombre, activo in (("con", True), ("sin", False)):
        p3 = dict(props)
        p3["sfx"] = {**props.get("sfx", {}), "activo": activo}
        pj = tmp / f"{nombre}.json"
        pj.write_text(json.dumps(p3))
        w = tmp / f"{nombre}.wav"
        subprocess.run(["npx", "remotion", "render", "src/index.ts", "Plantilla-TalkingHeadAcento-vertical", str(w), f"--props={pj}", "--codec=wav"], cwd=studio, check=True, capture_output=True)
        wavs[nombre] = w

    def leer(w):
        raw = subprocess.check_output(["ffmpeg", "-v", "error", "-i", str(w), "-f", "f32le", "-ac", "2", "-ar", "48000", "-"])
        return np.frombuffer(raw, np.float32).reshape(-1, 2)

    con, sin = leer(wavs["con"]), leer(wavs["sin"])
    n = min(len(con), len(sin))
    efectos = (con[:n] - sin[:n]).mean(axis=1)
    mudos, picos = [], []
    for e in linea["plan"]:
        i0 = max(0, int((e["f"] / 30 - 0.03) * 48000))
        i1 = int((e["f"] / 30 + 0.25) * 48000)
        pico = float(np.abs(efectos[i0:i1]).max()) if i1 > i0 else 0.0
        picos.append(pico)
        if pico < 0.01:  # −40 dBFS
            mudos.append((e["f"] / 30, e["tipo"]))
    por_tipo: dict = {}
    for e, p in zip(linea["plan"], picos):
        por_tipo.setdefault(e["tipo"], []).append(p)
    datos["sfx"] = {t: {"eventos": len(v), "picoMinDb": round(20 * np.log10(max(min(v), 1e-6)), 1)} for t, v in por_tipo.items()}
    chequeo("sonido: cada evento visual tiene su efecto", not mudos and len(linea["plan"]) == len(linea["eventos"]), f"{len(linea['eventos'])} eventos, {len(linea['plan'])} efectos, {len(mudos)} sin sonido" + (f": {mudos[:8]}" if mudos else ""))
    for t in ("emoji-entra", "meme-entra", "sticker-entra", "texto-detras", "telefono-entra"):
        if t in por_tipo:
            chequeo(f"sonido: {t}", min(por_tipo[t]) >= 0.01, f"{len(por_tipo[t])} efectos, el más bajo {20 * np.log10(max(min(por_tipo[t]), 1e-6)):.1f} dBFS")

# ── 6. audio ───────────────────────────────────────────────────────────────
ebu = subprocess.run(["ffmpeg", "-hide_banner", "-i", final, "-af", "ebur128=peak=true", "-f", "null", "-"], capture_output=True, text=True).stderr
resumen = ebu[ebu.rfind("Summary:") :]
lufs = float(re.search(r"I:\s+(-?[\d.]+) LUFS", resumen).group(1))
tp = float(re.search(r"Peak:\s+(-?[\d.]+) dBFS", resumen).group(1))
chequeo("audio: −14 LUFS (±1) y pico real ≤ −1 dBTP", abs(lufs + 14) <= 1 and tp <= -1, f"{lufs} LUFS, {tp} dBTP")
raw = subprocess.check_output(["ffmpeg", "-v", "error", "-i", final, "-f", "f32le", "-ac", "2", "-ar", "48000", "-"])
st = np.frombuffer(raw, np.float32).reshape(-1, 2)
resid = np.sqrt(np.mean((st[:, 0] - st[:, 1]) ** 2)) + 1e-12
ref = np.sqrt(np.mean(st[:, 0] ** 2)) + 1e-12
chequeo("audio: canales casi idénticos (voz mono del canal derecho; los SFX son estéreo y dejan ≈ −25 dB)", 20 * np.log10(resid / ref) < -20, f"residuo L−R {20 * np.log10(resid / ref):.0f} dB bajo la señal")
mono = st.mean(axis=1)
seg = 1 << 16
esp = np.zeros(seg // 2 + 1)
for i in range(0, len(mono) - seg, seg):
    esp += np.abs(np.fft.rfft(mono[i : i + seg] * np.hanning(seg))) ** 2
f = np.fft.rfftfreq(seg, 1 / 48000)
banda = esp[(f >= 603) & (f <= 609)].max()
vecinos = np.median(esp[((f >= 560) & (f <= 595)) | ((f >= 617) & (f <= 650))])
prom = 10 * np.log10(banda / vecinos)
chequeo("audio: sin zumbido de 606 Hz", prom < 6, f"el pico de 603–609 Hz sobresale {prom:.1f} dB sobre su entorno (límite 6 dB)")
esp_png = Path(f"{out}_espectro.png")
subprocess.run(["ffmpeg", "-v", "error", "-y", "-i", final, "-lavfi", "showspectrumpic=s=1400x500:legend=1:start=0:stop=1500:scale=log", str(esp_png)], check=False)

# ── hoja de contactos ──────────────────────────────────────────────────────
tiempos = []
for x in linea["textos"]:
    tiempos.append((x["texto"], (x["at"] + x["fin"]) / 2))
for a in linea["adornos"]:
    tiempos.append((a["tipo"] + " " + Path(a["src"]).stem[:10], a["at"] + 0.7))
for a, b in linea["telefonos"]:
    tiempos.append(("teléfono", (a + b) / 2))
for z in linea["zooms"][:3]:
    tiempos.append(("zoom", z["at"] + 0.6))
tiempos = sorted(tiempos, key=lambda x: x[1])[:24]
cols = 6
cw, ch = 270, 480
hoja = Image.new("RGB", (cols * cw, ((len(tiempos) + cols - 1) // cols) * ch), "black")
for i, (nombre, t) in enumerate(tiempos):
    im = Image.fromarray(cuadro(final, t, cw, ch).astype(np.uint8))
    ImageDraw.Draw(im).text((6, 6), f"{t:.1f}s {nombre}", fill=(255, 255, 255))
    hoja.paste(im, ((i % cols) * cw, (i // cols) * ch))
hoja.save(f"{out}_hoja.jpg", quality=88)

ok = all(o for _, o, _ in res)
informe = "\n".join(("OK    " if o else "FALLA ") + n + " · " + d for n, o, d in res) + f"\n\n{'TODO OK' if ok else 'HAY FALLAS'}\n"
Path(f"{out}.txt").write_text(informe)
Path(f"{out}.json").write_text(json.dumps({"checks": [{"nombre": n, "ok": o, "detalle": d} for n, o, d in res], **datos}, ensure_ascii=False, indent=1))
print(("\nTODO OK" if ok else "\nHAY FALLAS") + f" · informe {out}.txt · hoja {out}_hoja.jpg")
sys.exit(0 if ok else 1)
