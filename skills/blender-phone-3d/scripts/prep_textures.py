"""Prepara las texturas de pantalla para phone_scene.py (Python del sistema + Pillow).

Uso (desde la raíz del repo de la app):
  python -I <skill>/scripts/prep_textures.py [video.config.json]

Lee <out>/screens/<id>.png y <id>-full.png (capturas 393x852 @3x de app-screenshots)
para cada id de phone.screens y escribe en <out>/blender/tex/:
  top.png          barra de estado iOS (statusBar px) + header fijo de la app (header px)
  nav_<id>.png     barra de navegación inferior (filas navTop..2556 de la captura de viewport)
  page_<id>.png    página completa "limpia": la captura full-page trae el nav horneado en
                   las filas navTop..2556; se recortan y se empalma el resto. Máximo 4096 px.
Todas mantienen 1179 px de ancho: la pantalla del modelo usa exactamente 1179x2556.
Medir header y navTop sobre inicio.png (en px de la captura @3x). Sin header fijo: 0.
Sin barra inferior: navTop = 2556.
"""
import json
import sys
from pathlib import Path
from PIL import Image, ImageDraw, ImageFont

Image.MAX_IMAGE_PIXELS = None
CFG = json.loads(Path(sys.argv[1] if len(sys.argv) > 1 else "video.config.json").read_text(encoding="utf-8"))
WORK = Path(CFG.get("out", "tools/video"))
SCREENS = WORK / "screens"
OUT = WORK / "blender" / "tex"
OUT.mkdir(parents=True, exist_ok=True)

LAYOUT = CFG["phone"].get("layout", {})
W, H = 1179, 2556
SB = int(LAYOUT.get("statusBar", 162))    # barra de estado (54 pt @3x)
HEADER = int(LAYOUT.get("header", 0))     # header fijo de la app
NAV_TOP = int(LAYOUT.get("navTop", H))    # inicio de la barra inferior (H = no hay)
MAX_PAGE = 4096

IDS = CFG["phone"]["screens"]


def status_bar(header_rgb):
    im = Image.new("RGB", (W, SB), header_rgb)
    d = ImageDraw.Draw(im)
    try:
        f = ImageFont.truetype("C:/Windows/Fonts/seguisb.ttf", 52)
    except OSError:
        f = ImageFont.load_default()
    # hora (zona izquierda, centrada verticalmente con la isla)
    d.text((150, 88), "9:41", font=f, fill=(255, 255, 255), anchor="mm")
    # señal: 4 barras
    x0, base = 830, 108
    for i in range(4):
        h = 14 + i * 9
        d.rounded_rectangle((x0 + i * 17, base - h, x0 + i * 17 + 11, base), 3, fill=(255, 255, 255))
    # wifi: 3 arcos
    cx, cy = 937, 112
    for r, wdt in ((40, 9), (26, 9), (11, 11)):
        d.arc((cx - r, cy - r, cx + r, cy + r), 225, 315, fill=(255, 255, 255), width=wdt)
    d.pieslice((cx - 9, cy - 9, cx + 9, cy + 9), 225, 315, fill=(255, 255, 255))
    # batería
    bx, by = 985, 68
    d.rounded_rectangle((bx, by, bx + 72, by + 36), 10, outline=(150, 150, 155), width=3)
    d.rounded_rectangle((bx + 6, by + 6, bx + 60, by + 30), 6, fill=(255, 255, 255))
    d.rounded_rectangle((bx + 76, by + 12, bx + 81, by + 24), 2, fill=(150, 150, 155))
    return im


def main():
    base = Image.open(SCREENS / f"{IDS[0]}.png").convert("RGB")
    top = Image.new("RGB", (W, SB + HEADER))
    top.paste(status_bar(base.getpixel((5, 5))), (0, 0))
    if HEADER:
        top.paste(base.crop((0, 0, W, HEADER)), (0, SB))
    top.save(OUT / "top.png")

    for sid in IDS:
        vp = Image.open(SCREENS / f"{sid}.png").convert("RGB")
        assert vp.size == (W, H), (sid, vp.size, "captura 393x852 @3x esperada")
        # sin barra inferior: una fila de relleno (phone_scene nunca la muestra)
        vp.crop((0, min(NAV_TOP, H - 1), W, H)).save(OUT / f"nav_{sid}.png")
        full = Image.open(SCREENS / f"{sid}-full.png").convert("RGB")
        a = full.crop((0, 0, W, NAV_TOP))
        rest_h = min(full.height - H, MAX_PAGE - NAV_TOP)
        page = Image.new("RGB", (W, NAV_TOP + max(rest_h, 0)), base.getpixel((30, min(NAV_TOP + 17, H - 1))))
        page.paste(a, (0, 0))
        if rest_h > 0:
            page.paste(full.crop((0, H, W, H + rest_h)), (0, NAV_TOP))
        page.save(OUT / f"page_{sid}.png")
        print(sid, "page", page.size)


if __name__ == "__main__":
    main()
