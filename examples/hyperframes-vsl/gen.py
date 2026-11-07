"""Genera index.html (HyperFrames) del VSL Ecomm X Travel Punta Cana.

Uso: python -I gen.py [--vertical]
Lee words.json (tiempos de la voz ya limpia y acelerada 1.3x) y testimonios.json (opcional).
"""
import html
import json
import sys
from pathlib import Path

ROOT = Path(__file__).parent
VERTICAL = "--vertical" in sys.argv
W, H = (1080, 1920) if VERTICAL else (1920, 1080)

SPLIT = 58.36          # corte de la voz: antes de "Y esta vez, solo 30 personas"
VOZ_LEN = 70.042
TAIL = 2.4             # cierre con logo después de la voz

# ---------- testimonios (se insertan entre la parte A y la B) ----------
testis = []
tp = ROOT / "testimonios.json"
if tp.exists():
    testis = json.loads(tp.read_text(encoding="utf-8"))
T_INTRO = 0.9 if testis else 0.0   # tarjeta "Lo que dicen los que ya fueron"
T = T_INTRO + sum(t["dur"] for t in testis)

def B(t):  # tiempo local de la parte B -> tiempo global
    return SPLIT + T + t

TOTAL = round(VOZ_LEN + T + TAIL, 2)

# ---------- palabras / subtítulos ----------
words = json.loads((ROOT / "words.json").read_text(encoding="utf-8"))
fix = {"abrierte": "abrirte", "Escribe": "Escríbeme"}
clean = []
skip_next = False
for i, w in enumerate(words):
    if skip_next:
        skip_next = False
        continue
    t = w["w"]
    if t == "estas":
        continue
    if t == "e" and i + 1 < len(words) and words[i + 1]["w"].startswith("-commerce"):
        nxt = words[i + 1]
        clean.append({"w": "e" + nxt["w"], "s": w["s"], "e": nxt["e"]})
        skip_next = True
        continue
    if t.startswith("Econtrover"):
        clean.append({"w": "Ecomm X Travel", "s": w["s"], "e": w["e"]})
        continue
    t = fix.get(t, t)
    clean.append({"w": t, "s": w["s"], "e": w["e"]})
for w in clean:
    if w["s"] >= SPLIT - 0.02:
        w["s"] = B(w["s"] - SPLIT)
        w["e"] = B(w["e"] - SPLIT)

pages, cur = [], []
for w in clean:
    cur.append(w)
    end_punct = w["w"][-1] in ".,?!:"
    if len(cur) >= 3 or end_punct:
        pages.append(cur)
        cur = []
if cur:
    pages.append(cur)

# ---------- planos de fondo (tiempo de la parte A) ----------
# (inicio, media, transición)  media .mp4 = video (offset opcional con @)
SHOTS_A = [
    (0.00, "ed-guatemala", "flash"), (0.71, "eventos-6", "flash"), (1.28, "ed-costarica", "flash"),
    (1.89, "eventos-5", "zoom"), (2.81, "ed-costarica-v", "whip"), (3.75, "eventos-11", "whip"),
    (5.20, "eventos-6", "zoom"), (6.21, "eventos-9", "whip"),
    (7.38, "hero", "whip"), (9.35, "villa-8", "flash"), (10.15, "villa-1", "whip"),
    (10.96, "yate-1", "whip"), (11.48, "yate-loop.mp4@0", "zoom"),
    (13.59, "eventos-7", "whip"), (15.75, "eventos-8", "flash"),
    (17.43, "eventos-6", "whip"), (18.55, "eventos-9", "whip"), (20.14, "eventos-5", "whip"),
    (21.29, "villa-5", "zoom"), (22.10, "libreros", "flash"), (24.96, "eventos-7", "whip"),
    (27.16, "eventos-10", "whip"), (29.78, "villa-6", "zoom"),
    (32.38, "@amber", "flash"),
    (35.02, "villa-7", "flash"), (37.45, "villa-3", "whip"), (39.79, "villa-2", "zoom"),
    (42.72, "villa-4", "whip"), (43.95, "eventos-11", "whip"), (45.55, "eventos-4", "whip"),
    (46.95, "eventos-5", "whip"), (47.85, "eventos-2", "zoom"),
    (50.60, "yate-loop.mp4@4", "flash"), (51.86, "yate-2", "whip"), (53.84, "yate-5", "zoom"),
    (55.36, "yate-3", "whip"), (56.65, "yate-4", "whip"),
]
SHOTS_B = [  # tiempo local de la parte B
    (0.00, "villa-1", "flash"), (0.82, "villa-2", "flash"), (3.14, "ed-costarica", "whip"),
    (4.15, "villa-5", "whip"), (5.00, "yate-5", "zoom"), (6.99, "@amber", "flash"),
    (9.95, "@navy", "flash"),
]

shots = [(s, m, tr) for s, m, tr in SHOTS_A]
if testis:
    shots.append((SPLIT, "@navy", "flash"))
    t0 = SPLIT + T_INTRO
    for i, te in enumerate(testis):
        shots.append((t0, f"@testi{i}", "whip"))
        t0 += te["dur"]
shots += [(B(s), m, tr) for s, m, tr in SHOTS_B]
shots.sort(key=lambda x: x[0])

# ---------- títulos animados ----------
# tipo, inicio, duración, datos
A = lambda t: t
TITLES = [
    ("country", 0.00, 0.71, "GUATEMALA"), ("country", 0.71, 0.57, "ECUADOR"), ("country", 1.28, 0.61, "COSTA RICA"),
    ("counter", 1.89, 1.7, {"to": 100, "label": "EMPRESARIOS"}),
    ("logo", 3.25, 2.0, None),
    ("slam", 7.45, 1.85, {"eyebrow": "Y AHORA", "lines": [["REPÚBLICA", 0], ["DOMINICANA", 1]]}),
    ("slam", 9.35, 0.82, {"eyebrow": "SIGUIENTE EDICIÓN", "lines": [["PUNTA CANA", 1]]}),
    ("chips", 10.15, 3.4, {"items": [("VILLA DE LUJO", 10.15), ("YATE", 10.96), ("EXPERIENCIA", 11.48)]}),
    ("strike", 13.80, 3.2, {"top": "VENDER MÁS", "bottom": "NO BASTA", "at": 15.75}),
    ("list", 17.02, 5.0, {"title": "NECESITAS", "items": [("MEJORES PROVEEDORES", 17.43), ("ESTRATEGIAS QUE FUNCIONAN", 18.55), ("NUEVOS MERCADOS", 21.29)]}),
    ("slam", 22.95, 2.0, {"eyebrow": "MI RED PRIVADA DE", "lines": [["PROVEEDORES", 1]]}),
    ("chips", 24.96, 6.9, {"items": [("PRECIOS", 24.96), ("CONDICIONES", 25.47), ("BENEFICIOS", 27.16), ("FINANCIACIÓN", 27.81), ("CONTACTOS", 28.55), ("→ REP. DOMINICANA", 31.09)]}),
    ("noconf", 32.38, 2.64, None),
    ("chart", 37.45, 5.2, {"labels": [("TUS NÚMEROS", 37.91), ("QUÉ TE FRENA", 39.30), ("RESULTADOS", 41.88)]}),
    ("stack", 45.40, 5.1, {"items": [("ALIANZAS", 45.55), ("SOCIOS", 46.95), ("RELACIONES", 47.85)]}),
    ("slam", 51.40, 2.3, {"eyebrow": "PARA CERRAR", "lines": [["UN DÍA DE ", 0], ["YATE", 1]]}),
    ("slam", 55.70, 2.6, {"eyebrow": "SE TRATA DE", "lines": [["DISFRUTAR ", 0], ["LA VIDA", 1]]}),
    ("thirty", B(0.75), 2.4, None),
    ("chips", B(3.14), 3.8, {"items": [("30 EMPRESARIOS", B(3.14)), ("1 VILLA DE LUJO", B(4.15)), ("OPORTUNIDADES ÚNICAS", B(5.0))]}),
    ("cta", B(6.99), 2.96, None),
    ("end", B(9.95), VOZ_LEN - SPLIT - 9.95 + TAIL, None),
]
if testis:
    TITLES.append(("testi_intro", SPLIT, T_INTRO, None))

# ---------- SFX ----------
SFX = []
def sfx(t, f, v=0.6):
    SFX.append((round(t, 3), f, v))
for t in (0.0, 0.71, 1.28):
    sfx(t, "shutter.mp3", 0.55)
sfx(1.89, "hit-1.mp3", 0.6)
sfx(3.25, "whoosh-2.mp3", 0.5)
sfx(6.0, "riser.mp3", 0.35)
sfx(7.38, "whoosh-1.mp3", 0.6)
sfx(9.35, "hit-2.mp3", 0.75)
for t in (10.15, 10.96, 11.48):
    sfx(t, "pop-1.mp3", 0.45)
sfx(13.59, "whoosh-3.mp3", 0.5)
sfx(15.75, "hit-1.mp3", 0.7)
for t in (17.43, 18.55, 21.29):
    sfx(t, "pop-2.mp3", 0.5)
sfx(22.10, "shutter.mp3", 0.45)
sfx(22.95, "hit-2.mp3", 0.6)
for t in (24.96, 25.47, 27.16, 27.81, 28.55, 31.09):
    sfx(t, "pop-1.mp3", 0.4)
sfx(32.38, "whoosh-1.mp3", 0.6)
sfx(33.57, "hit-1.mp3", 0.8)
sfx(35.02, "whoosh-2.mp3", 0.5)
for t in (37.91, 39.30, 41.88):
    sfx(t, "pop-2.mp3", 0.45)
sfx(42.72, "whoosh-3.mp3", 0.45)
for t in (45.55, 46.95, 47.85):
    sfx(t, "hit-2.mp3", 0.4)
sfx(49.2, "riser.mp3", 0.35)
sfx(50.60, "whoosh-1.mp3", 0.6)
sfx(51.48, "hit-1.mp3", 0.6)
sfx(55.70, "whoosh-2.mp3", 0.45)
if testis:
    sfx(SPLIT, "whoosh-3.mp3", 0.6)
    t0 = SPLIT + T_INTRO
    for te in testis:
        sfx(t0, "shutter.mp3", 0.4)
        t0 += te["dur"]
sfx(B(0.0) - 2.6, "riser.mp3", 0.45)
sfx(B(0.82), "hit-2.mp3", 0.9)
for t in (B(3.14), B(4.15), B(5.0)):
    sfx(t, "pop-1.mp3", 0.45)
sfx(B(6.99), "whoosh-1.mp3", 0.6)
sfx(B(7.2), "hit-1.mp3", 0.6)
sfx(B(9.95), "whoosh-3.mp3", 0.5)
sfx(B(10.4), "hit-2.mp3", 0.7)

# ---------- mezcla de música ----------
duck = 0.16
music_pts = [{"t": 0, "v": 0.0}, {"t": 0.3, "v": duck}]
if testis:
    music_pts += [{"t": SPLIT, "v": duck}, {"t": SPLIT + 0.2, "v": 0.45}, {"t": SPLIT + T_INTRO, "v": 0.08}, {"t": SPLIT + T - 0.3, "v": 0.08}, {"t": SPLIT + T, "v": duck}]
music_pts += [{"t": B(9.9), "v": duck}, {"t": B(10.3), "v": 0.5}, {"t": TOTAL - 0.8, "v": 0.5}, {"t": TOTAL, "v": 0.0}]
MUSIC_LEN = 75.0

# ---------- HTML ----------
def e(s):
    return html.escape(str(s))

def full_testi(te):
    return (te.get("orient") == "h") != VERTICAL

def media_html(i, s, dur, m):
    if m.startswith("@amber") or m.startswith("@navy"):
        cls = "amber" if m == "@amber" else "navy"
        return f'<div id="s{i}" class="clip shot solid {cls}" data-start="{s:.3f}" data-duration="{dur:.3f}" data-track-index="1"><div class="inner"></div></div>'
    if m.startswith("@testi"):
        k = int(m[6:])
        te = testis[k]
        if full_testi(te):
            return (
                f'<div id="s{i}w" class="shot-wrap"><div class="inner">'
                f'<video id="s{i}v" class="clip" src="{e(te["src"])}" playsinline data-has-audio="true" data-volume="1" data-start="{s:.3f}" data-duration="{dur:.3f}" data-track-index="2"></video>'
                f'</div><div class="shade"></div></div>'
            )
        return (
            f'<div id="s{i}w" class="shot-wrap"><div class="inner">'
            f'<video id="s{i}bg" class="clip tbg" src="{e(te["src"])}" muted playsinline data-start="{s:.3f}" data-duration="{dur:.3f}" data-track-index="1"></video>'
            f'</div></div>'
            f'<div id="s{i}fw" class="testi-frame"><video id="s{i}v" class="clip tfg" src="{e(te["src"])}" playsinline data-has-audio="true" data-volume="1" data-start="{s:.3f}" data-duration="{dur:.3f}" data-track-index="2"></video></div>'
        )
    if m.endswith(".mp4") or ".mp4@" in m:
        src, _, off = m.partition("@")
        off = float(off or 0)
        return (
            f'<div id="s{i}w" class="shot-wrap"><div class="inner">'
            f'<video id="s{i}v" class="clip" src="assets/video/{src}" muted playsinline data-start="{s:.3f}" data-duration="{dur:.3f}" data-media-start="{off}" data-track-index="1"></video>'
            f'</div><div class="shade"></div></div>'
        )
    return (
        f'<div id="s{i}" class="clip shot" data-start="{s:.3f}" data-duration="{dur:.3f}" data-track-index="1">'
        f'<div class="inner"><img src="assets/img/{m}.webp" alt=""></div><div class="shade"></div></div>'
    )

shot_html, shot_js = [], []
for i, (s, m, tr) in enumerate(shots):
    end = shots[i + 1][0] if i + 1 < len(shots) else TOTAL
    dur = end - s
    shot_html.append(media_html(i, s, dur, m))
    if m.startswith("@testi") and full_testi(testis[int(m[6:])]):
        shot_js.append(f'tl.set("#s{i}w", {{opacity:0}}, 0); tl.set("#s{i}w", {{opacity:1}}, {s:.3f}); tl.set("#s{i}w", {{opacity:0}}, {end:.3f});')
        shot_js.append(f'tl.fromTo("#s{i}w .inner", {{scale:1.0}}, {{scale:1.06, duration:{dur:.3f}, ease:"none"}}, {s:.3f});')
        shot_js.append(f'tl.fromTo("#flash", {{opacity:0.85}}, {{opacity:0, duration:0.22, ease:"power2.out", immediateRender:false}}, {s:.3f});')
        continue
    if m.startswith("@testi"):
        tgt = f"#s{i}w .inner"
        shot_js.append(f'tl.fromTo("#s{i}fw", {{scale:0.92, opacity:0}}, {{scale:1, opacity:1, duration:0.35, ease:"power3.out"}}, {s:.3f});')
        shot_js.append(f'tl.set("#s{i}fw", {{opacity:0}}, {end:.3f});')
        shot_js.append(f'tl.set("#s{i}w .inner", {{opacity:0}}, {end:.3f});')
        shot_js.append(f'tl.fromTo("{tgt}", {{opacity:0}}, {{opacity:1, duration:0.2}}, {s:.3f});')
        continue
    is_vid = m.endswith(".mp4") or ".mp4@" in m
    tgt = f"#s{i}w .inner" if is_vid else f"#s{i} .inner"
    solid = m.startswith("@")
    if is_vid:  # el wrapper no tiene tiempo: se oculta fuera de su ventana
        shot_js.append(f'tl.set("#s{i}w", {{opacity:0}}, 0); tl.set("#s{i}w", {{opacity:1}}, {s:.3f}); tl.set("#s{i}w", {{opacity:0}}, {end:.3f});')
    if not solid:
        k = i % 4
        a, b = [(1.16, 1.02), (1.02, 1.14), (1.12, 1.0), (1.04, 1.16)][k]
        dx = [3, -3, -2, 2][k]
        shot_js.append(f'tl.fromTo("{tgt}", {{scale:{a}, xPercent:{-dx}}}, {{scale:{b}, xPercent:{dx}, duration:{dur:.3f}, ease:"none"}}, {s:.3f});')
    if tr == "whip" and not solid:
        shot_js.append(f'tl.fromTo("{tgt} img, {tgt} video", {{xPercent:14, filter:"blur(18px)"}}, {{xPercent:0, filter:"blur(0px)", duration:0.28, ease:"expo.out"}}, {s:.3f});')
    elif tr == "zoom" and not solid:
        shot_js.append(f'tl.fromTo("{tgt} img, {tgt} video", {{scale:1.3, filter:"blur(10px)"}}, {{scale:1, filter:"blur(0px)", duration:0.35, ease:"expo.out"}}, {s:.3f});')
    if tr == "flash":
        ir = "" if s == 0 else ", immediateRender:false"
        shot_js.append(f'tl.fromTo("#flash", {{opacity:0.85}}, {{opacity:0, duration:0.22, ease:"power2.out"{ir}}}, {s:.3f});')

# títulos
title_html, title_js = [], []
for n, (kind, s, dur, data) in enumerate(TITLES):
    tid = f"t{n}"
    box = f'<div id="{tid}" class="clip title {kind}" data-start="{s:.3f}" data-duration="{dur:.3f}" data-track-index="3">'
    if kind == "country":
        title_html.append(box + f'<div class="country-name">{e(data)}</div><div class="country-bar"></div></div>')
        title_js.append(f'tl.fromTo("#{tid} .country-name", {{scale:1.6, opacity:0, filter:"blur(14px)"}}, {{scale:1, opacity:1, filter:"blur(0px)", duration:0.22, ease:"expo.out"}}, {s:.3f});')
        title_js.append(f'tl.fromTo("#{tid} .country-bar", {{scaleX:0}}, {{scaleX:1, duration:0.3, ease:"expo.out"}}, {s+0.05:.3f});')
    elif kind == "counter":
        title_html.append(box + f'<div class="big-num"><span class="plus">+</span><span id="{tid}n">0</span></div><div class="label">{e(data["label"])}</div></div>')
        title_js.append(f'(function(){{const o={{v:0}}; tl.fromTo(o,{{v:0}},{{v:{data["to"]}, duration:0.9, ease:"power3.out", onUpdate:()=>{{document.getElementById("{tid}n").textContent=Math.round(o.v);}}}}, {s:.3f});}})();')
        title_js.append(f'tl.fromTo("#{tid} .big-num", {{scale:0.6, opacity:0}}, {{scale:1, opacity:1, duration:0.3, ease:"back.out(2.5)"}}, {s:.3f});')
        title_js.append(f'tl.fromTo("#{tid} .label", {{yPercent:80, opacity:0}}, {{yPercent:0, opacity:1, duration:0.3, ease:"expo.out"}}, {s+0.15:.3f});')
    elif kind == "logo":
        title_html.append(box + '<div class="logo-lock"><span class="lw">ECOMM</span><span class="lx">X</span><span class="lw">TRAVEL</span></div></div>')
        title_js.append(f'tl.fromTo("#{tid} .logo-lock span", {{yPercent:110, opacity:0}}, {{yPercent:0, opacity:1, duration:0.35, ease:"expo.out", stagger:0.07}}, {s:.3f});')
        title_js.append(f'tl.fromTo("#{tid} .lx", {{rotation:-90}}, {{rotation:0, duration:0.45, ease:"back.out(2)"}}, {s+0.07:.3f});')
    elif kind == "slam":
        lines = "".join(f'<span class="sl-line{" acc" if a else ""}">{e(t)}</span>' for t, a in data["lines"])
        title_html.append(box + f'<div class="slam-box"><div class="eyebrow">{e(data["eyebrow"])}</div><div class="slam-text">{lines}</div><div class="u-bar"></div></div></div>')
        title_js.append(f'tl.fromTo("#{tid} .eyebrow", {{opacity:0, x:-40}}, {{opacity:1, x:0, duration:0.4, ease:"expo.out"}}, {s:.3f});')
        title_js.append(f'tl.fromTo("#{tid} .sl-line", {{scale:1.5, opacity:0, filter:"blur(16px)"}}, {{scale:1, opacity:1, filter:"blur(0px)", duration:0.28, ease:"expo.out", stagger:0.09}}, {s+0.06:.3f});')
        title_js.append(f'tl.fromTo("#{tid} .u-bar", {{scaleX:0}}, {{scaleX:1, duration:0.4, ease:"expo.out"}}, {s+0.25:.3f});')
        title_js.append(f'tl.to("#{tid} .slam-box", {{opacity:0, y:-30, duration:0.2, ease:"power2.in"}}, {s+dur-0.2:.3f});')
    elif kind in ("chips", "stack"):
        items = "".join(f'<div class="chip" id="{tid}c{k}">{e(t)}</div>' for k, (t, _) in enumerate(data["items"]))
        title_html.append(box + f'<div class="chip-box">{items}</div></div>')
        for k, (t, at) in enumerate(data["items"]):
            title_js.append(f'tl.fromTo("#{tid}c{k}", {{scale:0.4, opacity:0, rotation:{-6 if k % 2 else 6}}}, {{scale:1, opacity:1, rotation:0, duration:0.3, ease:"back.out(3)"}}, {at:.3f});')
        title_js.append(f'tl.to("#{tid} .chip-box", {{opacity:0, duration:0.18}}, {s+dur-0.18:.3f});')
    elif kind == "strike":
        title_html.append(box + f'<div class="strike-box"><div class="st-top">{e(data["top"])}<div class="st-line"></div></div><div class="st-bottom">{e(data["bottom"])}</div></div></div>')
        title_js.append(f'tl.fromTo("#{tid} .st-top", {{x:-80, opacity:0}}, {{x:0, opacity:1, duration:0.35, ease:"expo.out"}}, {s:.3f});')
        title_js.append(f'tl.fromTo("#{tid} .st-line", {{scaleX:0}}, {{scaleX:1, duration:0.25, ease:"expo.out"}}, {data["at"]-0.1:.3f});')
        title_js.append(f'tl.fromTo("#{tid} .st-bottom", {{scale:1.8, opacity:0}}, {{scale:1, opacity:1, duration:0.25, ease:"expo.out"}}, {data["at"]:.3f});')
    elif kind == "list":
        items = "".join(f'<div class="li" id="{tid}l{k}"><span class="li-n">0{k+1}</span>{e(t)}</div>' for k, (t, _) in enumerate(data["items"]))
        title_html.append(box + f'<div class="list-box"><div class="eyebrow">{e(data["title"])}</div>{items}</div></div>')
        title_js.append(f'tl.fromTo("#{tid} .eyebrow", {{opacity:0}}, {{opacity:1, duration:0.3}}, {s:.3f});')
        for k, (t, at) in enumerate(data["items"]):
            title_js.append(f'tl.fromTo("#{tid}l{k}", {{xPercent:-30, opacity:0}}, {{xPercent:0, opacity:1, duration:0.3, ease:"expo.out"}}, {at:.3f});')
        title_js.append(f'tl.to("#{tid} .list-box", {{opacity:0, duration:0.18}}, {s+dur-0.18:.3f});')
    elif kind == "noconf":
        title_html.append(box + '<div class="noconf-box"><div class="eyebrow ink">ESTA VEZ</div><div class="nc-word">CONFERENCIAS<div class="nc-x"></div></div><div class="nc-sub">REVISAMOS TU NEGOCIO, EN LA VILLA</div></div></div>')
        title_js.append(f'tl.fromTo("#{tid} .nc-word", {{scale:1.4, opacity:0}}, {{scale:1, opacity:1, duration:0.3, ease:"expo.out"}}, {s+0.1:.3f});')
        title_js.append(f'tl.fromTo("#{tid} .nc-x", {{scaleX:0}}, {{scaleX:1, duration:0.2, ease:"expo.out"}}, 33.57);')
        title_js.append(f'tl.fromTo("#{tid} .nc-word", {{x:-12}}, {{x:0, duration:0.25, ease:"elastic.out(1,0.3)"}}, 33.6);')
        title_js.append(f'tl.fromTo("#{tid} .nc-sub", {{yPercent:60, opacity:0}}, {{yPercent:0, opacity:1, duration:0.3, ease:"expo.out"}}, 34.0);')
    elif kind == "chart":
        bars = "".join(f'<div class="bar" id="{tid}b{k}"><div class="bar-fill" style="height:{h}%"></div></div>' for k, h in enumerate([28, 36, 31, 48, 57, 70, 92]))
        labels = "".join(f'<div class="cl" id="{tid}k{k}">{e(t)}</div>' for k, (t, _) in enumerate(data["labels"]))
        title_html.append(box + f'<div class="chart-box"><div class="bars">{bars}</div><div class="c-labels">{labels}</div></div></div>')
        title_js.append(f'tl.fromTo("#{tid} .bar-fill", {{scaleY:0}}, {{scaleY:1, duration:0.5, ease:"expo.out", stagger:0.08}}, {s+0.1:.3f});')
        for k, (t, at) in enumerate(data["labels"]):
            title_js.append(f'tl.fromTo("#{tid}k{k}", {{y:30, opacity:0}}, {{y:0, opacity:1, duration:0.25, ease:"expo.out"}}, {at:.3f});')
        title_js.append(f'tl.to("#{tid}b6 .bar-fill", {{backgroundColor:"#F2A93B", duration:0.2}}, 41.88);')
        title_js.append(f'tl.to("#{tid} .chart-box", {{opacity:0, duration:0.18}}, {s+dur-0.18:.3f});')
    elif kind == "thirty":
        title_html.append(box + '<div class="thirty-box"><div class="eyebrow">SOLO</div><div class="thirty">30</div><div class="label">CUPOS</div></div></div>')
        title_js.append(f'tl.fromTo("#{tid} .thirty", {{scale:2.4, opacity:0, filter:"blur(20px)"}}, {{scale:1, opacity:1, filter:"blur(0px)", duration:0.3, ease:"expo.out"}}, {s+0.07:.3f});')
        title_js.append(f'tl.fromTo("#{tid} .thirty", {{x:-14}}, {{x:0, duration:0.4, ease:"elastic.out(1,0.3)"}}, {s+0.37:.3f});')
        title_js.append(f'tl.fromTo("#{tid} .eyebrow, #{tid} .label", {{opacity:0}}, {{opacity:1, duration:0.3}}, {s:.3f});')
    elif kind == "cta":
        title_html.append(box + '<div class="cta-box"><div class="eyebrow ink">APLICA POR WHATSAPP</div><div class="cta-big"><span class="cta-l">ESCRÍBEME</span><span class="cta-l q">«PUNTA CANA»</span></div><div class="cta-pill"><svg viewBox="0 0 24 24" class="wa"><path d="M12.04 2C6.58 2 2.13 6.45 2.13 11.91c0 1.75.46 3.45 1.32 4.95L2.05 22l5.25-1.38a9.9 9.9 0 0 0 4.74 1.21c5.46 0 9.91-4.45 9.91-9.91S17.5 2 12.04 2Zm5.8 14.09c-.24.68-1.42 1.3-1.95 1.35-.5.05-.97.23-3.27-.68-2.77-1.09-4.52-3.92-4.66-4.1-.13-.18-1.1-1.47-1.1-2.8 0-1.33.7-1.99.95-2.26.24-.27.53-.34.71-.34l.51.01c.16 0 .38-.06.6.46.23.54.77 1.87.84 2.01.07.13.11.29.02.47-.09.18-.13.29-.27.45-.13.16-.28.35-.4.47-.13.13-.27.28-.12.55.16.27.7 1.15 1.5 1.86 1.03.92 1.9 1.2 2.17 1.34.27.13.43.11.58-.07.16-.18.67-.78.85-1.05.18-.27.36-.22.6-.13.25.09 1.57.74 1.84.88.27.13.45.2.51.31.07.11.07.65-.17 1.32Z"/></svg><span>30 CUPOS · POR APLICACIÓN</span></div></div></div>')
        title_js.append(f'tl.fromTo("#{tid} .cta-l", {{yPercent:100, opacity:0}}, {{yPercent:0, opacity:1, duration:0.35, ease:"expo.out", stagger:0.12}}, {s+0.05:.3f});')
        title_js.append(f'tl.fromTo("#{tid} .cta-pill", {{scale:0.6, opacity:0}}, {{scale:1, opacity:1, duration:0.35, ease:"back.out(2.5)"}}, {s+0.6:.3f});')
        title_js.append(f'tl.to("#{tid} .cta-pill", {{scale:1.05, duration:0.35, yoyo:true, repeat:3, ease:"sine.inOut"}}, {s+1.0:.3f});')
    elif kind == "end":
        title_html.append(box + '<div class="end-box"><div class="logo-lock big"><span class="lw">ECOMM</span><span class="lx">X</span><span class="lw">TRAVEL</span></div><div class="end-sub">PUNTA CANA · REPÚBLICA DOMINICANA</div></div></div>')
        title_js.append(f'tl.fromTo("#{tid} .logo-lock span", {{yPercent:110, opacity:0}}, {{yPercent:0, opacity:1, duration:0.4, ease:"expo.out", stagger:0.08}}, {s+0.4:.3f});')
        title_js.append(f'tl.fromTo("#{tid} .lx", {{scale:3, rotation:180}}, {{scale:1, rotation:0, duration:0.5, ease:"back.out(1.8)"}}, {s+0.45:.3f});')
        title_js.append(f'tl.fromTo("#{tid} .end-sub", {{opacity:0, y:20}}, {{opacity:1, y:0, duration:0.6, ease:"expo.out"}}, {s+0.8:.3f});')
    elif kind == "testi_intro":
        title_html.append(box + '<div class="slam-box"><div class="eyebrow">LO DICEN</div><div class="slam-text"><span class="sl-line">LOS QUE </span><span class="sl-line acc">YA FUERON</span></div></div></div>')
        title_js.append(f'tl.fromTo("#{tid} .sl-line", {{scale:1.5, opacity:0}}, {{scale:1, opacity:1, duration:0.25, ease:"expo.out", stagger:0.08}}, {s+0.05:.3f});')

# lower thirds de testimonios
lt_html = []
if testis:
    t0 = SPLIT + T_INTRO
    for k, te in enumerate(testis):
        lt_html.append(f'<div id="lt{k}" class="clip lower" data-start="{t0+0.25:.3f}" data-duration="{te["dur"]-0.35:.3f}" data-track-index="4"><div class="lt-name">{e(te.get("nombre","Asistente"))}</div><div class="lt-sub">{e(te.get("edicion","Ecomm X Travel"))}</div></div>')
        title_js.append(f'tl.fromTo("#lt{k} .lt-name, #lt{k} .lt-sub", {{xPercent:-40, opacity:0}}, {{xPercent:0, opacity:1, duration:0.35, ease:"expo.out", stagger:0.08}}, {t0+0.3:.3f});')
        # subtítulos del testimonio
        tw = [{"w": w_["w"], "s": t0 + w_["s"], "e": t0 + w_["e"]} for w_ in te.get("words", [])]
        cur_ = []
        for w_ in tw:
            cur_.append(w_)
            if len(cur_) >= 3 or w_["w"][-1] in ".,":
                pages.append(cur_); cur_ = []
        if cur_:
            pages.append(cur_)
        t0 += te["dur"]

# subtítulos (sin subtítulos sobre las pantallas ámbar ni el cierre)
NO_CAP = [(32.38, 35.0), (B(6.99), TOTAL)]
pages = [pg for pg in pages if not any(a - 0.05 <= pg[0]["s"] < b for a, b in NO_CAP)]
pages.sort(key=lambda p: p[0]["s"])
cap_html, cap_js = [], []
for k, p in enumerate(pages):
    s = p[0]["s"]
    nxt = pages[k + 1][0]["s"] if k + 1 < len(pages) else TOTAL
    end = min(nxt, p[-1]["e"] + 0.35)
    for a, b in NO_CAP:
        if s < a < end:
            end = a
    if end - s < 0.12:
        end = s + 0.12
    spans = "".join(f'<span class="w" id="c{k}w{j}">{e(w["w"].upper())}</span> ' for j, w in enumerate(p))
    cap_html.append(f'<div id="c{k}" class="clip cap" data-start="{s:.3f}" data-duration="{end-s:.3f}" data-track-index="5"><div class="cap-line">{spans}</div></div>')
    for j, w in enumerate(p):
        cap_js.append(f'tl.fromTo("#c{k}w{j}", {{scale:0.55, opacity:0, y:18}}, {{scale:1, opacity:1, y:0, duration:0.12, ease:"back.out(3)"}}, {w["s"]:.3f});')
        cap_js.append(f'tl.fromTo("#c{k}w{j}", {{color:"#F2A93B"}}, {{color:"#F5F0E6", duration:0.05}}, {max(w["e"], w["s"]+0.12):.3f});')

# audio
audio = [
    f'<audio id="vozA" src="assets/audio/voz.wav" data-start="0" data-duration="{SPLIT:.3f}" data-volume="1" data-track-index="10"></audio>',
    f'<audio id="vozB" src="assets/audio/voz.wav" data-start="{SPLIT+T:.3f}" data-media-start="{SPLIT:.3f}" data-duration="{VOZ_LEN-SPLIT:.3f}" data-volume="1" data-track-index="10"></audio>',
]
# música: parte 1 hasta los testimonios; parte 2 retoma la pista donde quedó
def lane(pts):
    return json.dumps({"version": 1, "lanes": [{"target": "volume", "points": pts}]})
if testis:
    m1 = SPLIT + T_INTRO
    p1 = [{"t": 0, "v": 0.0}, {"t": 0.3, "v": duck}, {"t": SPLIT, "v": duck}, {"t": SPLIT + 0.15, "v": 0.45}, {"t": m1 - 0.25, "v": 0.45}, {"t": m1, "v": 0.0}]
    audio.append(f"<audio id=\"music\" src=\"assets/audio/musica.mp3\" data-start=\"0\" data-duration=\"{m1:.3f}\" data-volume=\"1\" data-track-index=\"11\" data-automation='{lane(p1)}'></audio>")
    s2 = SPLIT + T
    d2 = TOTAL - s2
    p2 = [{"t": 0, "v": 0.0}, {"t": 0.4, "v": duck}, {"t": B(9.9) - s2, "v": duck}, {"t": B(10.3) - s2, "v": 0.5}, {"t": d2 - 0.8, "v": 0.5}, {"t": d2, "v": 0.0}]
    audio.append(f"<audio id=\"music2\" src=\"assets/audio/musica.mp3\" data-start=\"{s2:.3f}\" data-media-start=\"{SPLIT:.3f}\" data-duration=\"{d2:.3f}\" data-volume=\"1\" data-track-index=\"11\" data-automation='{lane(p2)}'></audio>")
else:
    m1 = min(MUSIC_LEN, TOTAL)
    audio.append(f"<audio id=\"music\" src=\"assets/audio/musica.mp3\" data-start=\"0\" data-duration=\"{m1:.3f}\" data-volume=\"1\" data-track-index=\"11\" data-automation='{lane([q for q in music_pts if q['t'] <= m1])}'></audio>")
for k, (t, f, v) in enumerate(SFX):
    fl = {"riser.mp3": 3.0, "hit-1.mp3": 2.0, "hit-2.mp3": 2.0}.get(f, 1.0)
    fl = min(fl, TOTAL - t)
    audio.append(f'<audio id="fx{k}" src="assets/audio/{f}" data-start="{t:.3f}" data-duration="{fl:.3f}" data-volume="{v}" data-track-index="{12 + k % 6}"></audio>')

V = VERTICAL
css = f"""
@font-face {{ font-family: "Mont"; src: url("assets/fonts/Montserrat.ttf"); font-weight: 100 900; }}
@font-face {{ font-family: "Manr"; src: url("assets/fonts/Manrope.ttf"); font-weight: 200 800; }}
:root {{ --navy:#0F141F; --amber:#F2A93B; --cream:#F5F0E6; --ink:#14110C; }}
* {{ margin:0; padding:0; box-sizing:border-box; }}
html, body {{ width:{W}px; height:{H}px; overflow:hidden; background:var(--navy); }}
#root {{ position:relative; width:100%; height:100%; overflow:hidden; font-family:"Mont", sans-serif; color:var(--cream); }}
.shot, .shot-wrap {{ position:absolute; inset:0; overflow:hidden; }}
.inner {{ position:absolute; inset:0; }}
.inner img, .inner video {{ position:absolute; inset:0; width:100%; height:100%; object-fit:cover; }}
.shade {{ position:absolute; inset:0; background:
  linear-gradient(0deg, rgba(15,20,31,0.92) 0%, rgba(15,20,31,0.15) 45%, rgba(15,20,31,0.35) 100%); }}
#warm {{ position:absolute; inset:0; z-index:18; pointer-events:none; background:linear-gradient(135deg, transparent 55%, rgba(138,90,28,0.35) 100%); }}
.solid.amber .inner {{ background:var(--amber); }}
.solid.navy .inner {{ background:linear-gradient(0deg, #2a1f10 0%, var(--navy) 55%); }}
.tbg {{ filter:blur(40px) brightness(0.45); }}
.testi-frame {{ position:absolute; left:50%; top:{90 if not V else 260}px; width:{560 if not V else 860}px; height:{900 if not V else 1380}px; margin-left:-{280 if not V else 430}px; border-radius:28px; overflow:hidden; box-shadow:0 30px 80px rgba(0,0,0,0.6); border:4px solid var(--amber); opacity:0; }}
.testi-frame video {{ position:absolute; inset:0; width:100%; height:100%; object-fit:cover; }}
#flash {{ position:absolute; inset:0; background:#fff; opacity:0; pointer-events:none; z-index:40; }}
.title {{ position:absolute; inset:0; z-index:20; display:flex; align-items:{"flex-start" if V else "center"}; {"padding-top:330px !important;" if V else ""} justify-content:{"center" if V else "flex-start"}; padding:{"0 70px" if V else "0 150px"}; }}
.eyebrow {{ font-weight:800; font-size:{34 if V else 30}px; letter-spacing:0.24em; color:var(--amber); }}
.eyebrow.ink {{ color:var(--ink); }}
.country {{ justify-content:center; }}
.country-name {{ font-weight:900; font-size:{150 if V else 190}px; letter-spacing:-0.01em; text-shadow:0 10px 40px rgba(0,0,0,0.5); text-align:center; }}
.country-bar {{ position:absolute; left:50%; bottom:{560 if V else 300}px; width:220px; margin-left:-110px; height:12px; background:var(--amber); transform-origin:left center; }}
.counter {{ flex-direction:column; align-items:flex-start; justify-content:{"flex-start" if V else "center"}; }}
.big-num {{ font-weight:900; font-size:{300 if V else 330}px; line-height:0.9; color:var(--amber); display:flex; }}
.big-num .plus {{ color:var(--cream); }}
.label {{ font-weight:900; font-size:{90 if V else 96}px; line-height:1; }}
.logo {{ justify-content:center; }}
.logo-lock {{ display:flex; align-items:center; gap:{14 if V else 22}px; font-weight:900; font-size:{82 if V else 150}px; overflow:hidden; padding:10px 0; }}
.logo-lock .lx {{ color:var(--navy); background:var(--amber); padding:0 24px; border-radius:16px; display:inline-block; }}
.logo-lock.big {{ font-size:{86 if V else 170}px; }}
.slam-box {{ display:flex; flex-direction:column; gap:14px; }}
.slam-text {{ font-weight:900; font-size:{128 if V else 160}px; line-height:0.95; display:flex; flex-wrap:wrap; }}
.sl-line {{ display:inline-block; white-space:pre; }}
.sl-line.acc {{ color:var(--amber); }}
.u-bar {{ width:180px; height:12px; background:var(--amber); transform-origin:left center; margin-top:10px; }}
.chips {{ align-items:flex-start; padding-top:{330 if V else 200}px; }}
.stack {{ align-items:center; }}
.chip-box {{ display:flex; flex-wrap:wrap; gap:18px; max-width:{940 if V else 1300}px; {"justify-content:center;" if V else ""} }}
.stack .chip-box {{ flex-direction:column; align-items:flex-start; }}
.chip {{ font-weight:900; font-size:{52 if V else 56}px; background:var(--amber); color:var(--ink); padding:14px 30px; border-radius:999px; box-shadow:0 12px 30px rgba(0,0,0,0.35); }}
.stack .chip {{ font-size:{88 if V else 92}px; border-radius:18px; padding:4px 28px; }}
.strike-box {{ display:flex; flex-direction:column; gap:6px; }}
.st-top {{ position:relative; font-weight:900; font-size:{140 if V else 170}px; line-height:1; display:inline-block; align-self:flex-start; }}
.st-line {{ position:absolute; left:-10px; right:-10px; top:50%; height:18px; margin-top:-9px; background:var(--amber); transform-origin:left center; }}
.st-bottom {{ font-weight:900; font-size:{170 if V else 200}px; line-height:1; color:var(--amber); }}
.list-box {{ display:flex; flex-direction:column; gap:22px; margin-top:{-300 if V else -80}px; }}
.li {{ font-weight:900; font-size:{64 if V else 72}px; display:flex; align-items:center; gap:24px; text-shadow:0 6px 30px rgba(0,0,0,0.6); }}
.li-n {{ font-size:0.6em; color:var(--ink); background:var(--amber); padding:4px 14px; border-radius:10px; }}
.noconf {{ justify-content:center; text-align:center; }}
.noconf-box {{ display:flex; flex-direction:column; align-items:center; gap:24px; color:var(--ink); }}
.nc-word {{ position:relative; font-weight:900; font-size:{150 if V else 210}px; line-height:1; }}
.nc-x {{ position:absolute; left:-20px; right:-20px; top:50%; height:24px; margin-top:-12px; background:var(--ink); transform-origin:left center; }}
.nc-sub {{ font-weight:800; font-size:{40 if V else 46}px; letter-spacing:0.08em; }}
.chart {{ justify-content:center; }}
.chart-box {{ display:flex; {"flex-direction:column;" if V else ""} align-items:flex-end; gap:60px; margin-top:{-200 if V else -120}px; background:rgba(15,20,31,0.72); padding:50px 60px; border-radius:28px; border:2px solid rgba(242,169,59,0.5); }}
.bars {{ display:flex; align-items:flex-end; gap:22px; height:{420 if V else 380}px; }}
.bar {{ width:{70 if V else 64}px; height:100%; display:flex; align-items:flex-end; }}
.bar-fill {{ width:100%; background:var(--cream); border-radius:10px 10px 0 0; transform-origin:bottom center; }}
.c-labels {{ display:flex; flex-direction:column; gap:20px; }}
.cl {{ font-weight:900; font-size:{58 if V else 60}px; }}
.cl:last-child {{ color:var(--amber); }}
.thirty {{ font-weight:900; font-size:{400 if V else 520}px; line-height:0.82; color:var(--amber); text-shadow:0 20px 60px rgba(0,0,0,0.5); }}
.thirty-box {{ display:flex; flex-direction:column; align-items:{"center" if V else "flex-start"}; }}
.cta {{ justify-content:{"center" if V else "flex-start"}; }}
.cta-box {{ display:flex; flex-direction:column; gap:26px; color:var(--ink); align-items:{"center" if V else "flex-start"}; text-align:{"center" if V else "left"}; }}
.cta-big {{ display:flex; flex-direction:column; font-weight:900; font-size:{116 if V else 150}px; line-height:0.95; overflow:hidden; }}
.cta-pill {{ display:flex; align-items:center; gap:20px; background:var(--ink); color:var(--cream); font-family:"Manr"; font-weight:800; font-size:{40 if V else 42}px; padding:22px 40px; border-radius:999px; }}
.wa {{ width:52px; height:52px; fill:var(--amber); }}
.end {{ justify-content:center; }}
.end-box {{ display:flex; flex-direction:column; align-items:center; gap:30px; }}
.end-sub {{ font-weight:800; font-size:{30 if V else 34}px; letter-spacing:0.3em; color:var(--amber); text-align:center; }}
.lower {{ position:absolute; z-index:22; left:{70 if V else 1320}px; top:{1660 if V else 720}px; }}
.lt-name {{ display:inline-block; font-weight:900; font-size:52px; background:var(--amber); color:var(--ink); padding:6px 22px; }}
.lt-sub {{ font-family:"Manr"; font-weight:700; font-size:30px; margin-top:8px; }}
.title.cta, .title.end, .title.noconf, .title.testi_intro {{ align-items:center; {"padding-top:0 !important;" if V else ""} }}
.cap {{ position:absolute; z-index:30; left:0; right:0; {"top:1010px;" if V else "bottom:90px;"} display:flex; justify-content:center; }}
.cap-line {{ max-width:{940 if V else 1500}px; text-align:center; font-weight:900; font-size:{74 if V else 64}px; line-height:1.1; color:var(--cream);
  text-shadow: 0 4px 0 rgba(0,0,0,0.55), 0 0 30px rgba(0,0,0,0.6); }}
.cap-line .w {{ display:inline-block; margin:0 0.13em; }}
#bug {{ position:absolute; z-index:35; top:{150 if V else 50}px; left:{70 if V else 70}px; font-weight:900; font-size:30px; letter-spacing:0.04em; display:flex; gap:10px; align-items:center; }}
#bug .bx {{ background:var(--amber); color:var(--navy); padding:0 10px; border-radius:6px; }}
#prog {{ position:absolute; z-index:36; top:0; left:0; height:8px; width:100%; background:var(--amber); transform-origin:left center; }}
#vig {{ position:absolute; inset:0; z-index:19; pointer-events:none; background:radial-gradient(ellipse at center, transparent 55%, rgba(0,0,0,0.45) 100%); }}
"""

doc = f"""<!doctype html>
<html lang="es" data-resolution="{"portrait" if V else "landscape"}">
<head>
<meta charset="UTF-8" />
<meta name="viewport" content="width={W}, height={H}" />
<script src="https://cdn.jsdelivr.net/npm/gsap@3.15.0/dist/gsap.min.js"></script>
<style>{css}</style>
</head>
<body>
<div id="root" data-composition-id="main" data-start="0" data-duration="{TOTAL}" data-width="{W}" data-height="{H}">
{chr(10).join(shot_html)}
<div id="warm"></div>
<div id="vig"></div>
{chr(10).join(title_html)}
{chr(10).join(lt_html)}
{chr(10).join(cap_html)}
<div id="bug"><span>ECOMM</span><span class="bx">X</span><span>TRAVEL</span></div>
<div id="prog"></div>
<div id="flash"></div>
{chr(10).join(audio)}
</div>
<script>
const tl = gsap.timeline({{ paused: true }});
tl.fromTo("#prog", {{scaleX:0}}, {{scaleX:1, duration:{TOTAL}, ease:"none"}}, 0);
{chr(10).join(shot_js)}
{chr(10).join(title_js)}
{chr(10).join(cap_js)}
window.__timelines["main"] = tl;
tl.seek(0);
</script>
</body>
</html>
"""
(ROOT / "index.html").write_text(doc, encoding="utf-8")
print(f"index.html {W}x{H} total={TOTAL}s shots={len(shots)} titles={len(TITLES)} captions={len(pages)} sfx={len(SFX)} testimonios={len(testis)}")
