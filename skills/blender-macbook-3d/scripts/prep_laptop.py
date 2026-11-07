"""Prepara las texturas de pantalla para laptop_scene.py (Python del sistema + Pillow).

Uso (desde la raíz del repo de la app):
  python -I <skill>/scripts/prep_laptop.py [video.config.json]

Lee <out>/screens/laptop/<id>.png (o <out>/screens/<id>.png) (viewport 1512x982 @2x = 3024x1964, el panel de una
MacBook Pro 14") y, si existe, <id>-full.png (página completa al mismo ancho) para cada
id de laptop.screens, y escribe en <out>/blender/tex/:
  menubar.png      barra de menú de macOS (laptop.menuBar px; 0 = sin barra)
  lpage_<id>.png   página que se ve debajo de la barra, con scroll. Máximo 4096 px.
Todo sale a 3024 px de ancho: la pantalla del modelo mide exactamente 3024x1964.
Si la captura trae otro ancho se escala (nunca se estira: se conserva la proporción).
"""
import json
import sys
from datetime import datetime
from pathlib import Path
from PIL import Image, ImageDraw, ImageFont

Image.MAX_IMAGE_PIXELS = None
CFG = json.loads(Path(sys.argv[1] if len(sys.argv) > 1 else "video.config.json").read_text(encoding="utf-8"))
WORK = Path(CFG.get("out", "tools/video"))
SCREENS = WORK / "screens"
OUT = WORK / "blender" / "tex"
OUT.mkdir(parents=True, exist_ok=True)

LAP = CFG["laptop"]
W, H = 3024, 1964
MB = int(LAP.get("menuBar", 74))          # 37 pt @2x, la altura real con notch
MAX_PAGE = 4096
IDS = LAP["screens"]


def font(size, bold=False):
    for f in (("C:/Windows/Fonts/seguisb.ttf" if bold else "C:/Windows/Fonts/segoeui.ttf"),
              "/System/Library/Fonts/SFNS.ttf"):
        try:
            return ImageFont.truetype(f, size)
        except OSError:
            continue
    return ImageFont.load_default()


def menu_bar():
    """Barra de menú oscura y translúcida de macOS, sin logos de marcas ajenas."""
    im = Image.new("RGB", (W, MB), (18, 20, 26))
    d = ImageDraw.Draw(im)
    cy = MB // 2
    f, fb = font(27), font(27, bold=True)
    x = 60
    d.text((x, cy), LAP.get("appName", CFG.get("app", {}).get("name", "")), font=fb, fill=(240, 240, 245), anchor="lm")
    x += int(d.textlength(LAP.get("appName", ""), font=fb)) + 46
    for item in LAP.get("menus", ["Archivo", "Editar", "Ver", "Ventana", "Ayuda"]):
        d.text((x, cy), item, font=f, fill=(225, 225, 232), anchor="lm")
        x += int(d.textlength(item, font=f)) + 40
    # derecha: wifi, batería y hora (fija, como en los anuncios)
    hora = LAP.get("clock", "Jue 22 oct  9:41")
    d.text((W - 60, cy), hora, font=f, fill=(240, 240, 245), anchor="rm")
    xr = W - 60 - int(d.textlength(hora, font=f)) - 44
    d.rounded_rectangle((xr - 50, cy - 11, xr, cy + 11), 5, outline=(220, 220, 228), width=2)
    d.rounded_rectangle((xr - 46, cy - 7, xr - 12, cy + 7), 3, fill=(235, 235, 240))
    cx = xr - 92
    for r, wdt in ((20, 4), (13, 4), (5, 5)):
        d.arc((cx - r, cy + 6 - r, cx + r, cy + 6 + r), 225, 315, fill=(235, 235, 240), width=wdt)
    return im


def fit_width(im):
    if im.width == W:
        return im
    return im.resize((W, round(im.height * W / im.width)), Image.LANCZOS)


def main():
    if MB:
        menu_bar().save(OUT / "menubar.png")
    for sid in IDS:
        # app-screenshots --device laptop guarda en screens/laptop/; capturas a mano en screens/
        src = SCREENS / "laptop" if (SCREENS / "laptop" / f"{sid}.png").exists() else SCREENS
        vp = fit_width(Image.open(src / f"{sid}.png").convert("RGB"))
        full_p = src / f"{sid}-full.png"
        page = fit_width(Image.open(full_p).convert("RGB")) if full_p.exists() else vp
        # la ventana empieza debajo de la barra de menú: el contenido arranca en y=0 de la página
        page = page.crop((0, 0, W, min(page.height, MAX_PAGE)))
        if page.height < H - MB:
            pad = Image.new("RGB", (W, H - MB), page.getpixel((W // 2, page.height - 1)))
            pad.paste(page, (0, 0))
            page = pad
        page.save(OUT / f"lpage_{sid}.png")
        print(sid, "page", page.size, "scroll max", page.height - (H - MB))


if __name__ == "__main__":
    main()
