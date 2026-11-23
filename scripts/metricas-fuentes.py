"""Mide el ancho de cada carácter de las fuentes del noticiero y escribe studio/src/compositions/noticiero/metricas-fuentes.ts.

  python3 scripts/metricas-fuentes.py            (en casa-dev, con fontTools y brotli: pip install fonttools brotli)

Con esas medidas `medida.ts` calcula, sin navegador, cuánto ocupa un texto: la composición lo usa para elegir el tamaño de
letra que cabe y el control (P-02) para rechazar el texto que no cabe ni en el tamaño mínimo. Se baja cada peso de Google
Fonts (la misma fuente que carga @remotion/google-fonts) y se leen los avances horizontales de la tabla hmtx. No guarda el
interletrado par a par (kerning): `medida.ts` deja un margen por eso.
"""
import io
import json
import re
import sys
import urllib.request
from pathlib import Path

from fontTools.ttLib import TTFont

FAMILIAS = {
    "Archivo": [400, 500, 600, 700, 800],
    "Space Grotesk": [400, 500, 600, 700],
    "Inter": [400, 500, 600, 700, 800],
}
CARACTERES = "".join(chr(c) for c in range(32, 127)) + "¡¿«»áéíóúÁÉÍÓÚàèìòùñÑüÜçÇ€£°·–—…“”‘’•×÷±"
# Un navegador viejo: Google Fonts responde con TTF en vez de WOFF2.
UA = "Mozilla/5.0 (Windows NT 6.1) AppleWebKit/534.30 (KHTML, like Gecko) Chrome/12.0.742.112 Safari/534.30"

raiz = Path(__file__).resolve().parents[1]
destino = raiz / "studio/src/compositions/noticiero/metricas-fuentes.ts"


def bajar(url: str, ua: str = UA) -> bytes:
    req = urllib.request.Request(url, headers={"User-Agent": ua})
    with urllib.request.urlopen(req, timeout=60) as r:
        return r.read()


salida = {}
for familia, pesos in FAMILIAS.items():
    anchos = {}
    for peso in pesos:
        css = bajar(f"https://fonts.googleapis.com/css2?family={familia.replace(' ', '+')}:wght@{peso}").decode()
        urls = re.findall(r"url\((https://[^)]+)\)", css)
        if not urls:
            sys.exit(f"sin URL para {familia} {peso}:\n{css[:400]}")
        fuente = TTFont(io.BytesIO(bajar(urls[-1])))
        upm = fuente["head"].unitsPerEm
        cmap = fuente.getBestCmap()
        hmtx = fuente["hmtx"]
        fila = []
        for ch in CARACTERES:
            glifo = cmap.get(ord(ch))
            fila.append(round(hmtx[glifo][0] * 1000 / upm) if glifo else -1)
        anchos[str(peso)] = fila
        print(f"{familia} {peso}: upm {upm}, {sum(1 for a in fila if a < 0)} caracteres sin glifo")
    salida[familia] = anchos

cuerpo = json.dumps({"caracteres": CARACTERES, "familias": salida}, ensure_ascii=False, separators=(",", ":"))
destino.write_text(
    "// Generado por scripts/metricas-fuentes.py: no editar a mano.\n"
    "// Ancho de avance de cada carácter, en milésimas de em, por familia y peso (-1: la fuente no tiene ese glifo).\n"
    f"export const METRICAS: {{ caracteres: string; familias: Record<string, Record<string, number[]>> }} = {cuerpo};\n",
    encoding="utf-8",
)
print(f"escrito {destino.relative_to(raiz)}")
