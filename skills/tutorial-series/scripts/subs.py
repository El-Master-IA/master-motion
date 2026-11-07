"""Texto de la voz, tiempos y textos en pantalla de un video de la serie.

  python -I subs.py tts  <carpeta-del-video>   imprime el texto para ElevenLabs (con tts_reemplazos)
  python -I subs.py sync <carpeta-del-video>   lee vo/completo.wav, transcribe con faster-whisper y escribe:
      timing.json  inicio de cada parte (atencion, interes, paso N, accion) y duración total
      subs.ass     título del intro, rótulo PASO N y subtítulos palabra a palabra (clave en azul)

La voz se graba en una sola toma: atención + interés + narración de cada paso + acción.
"""
import difflib
import json
import re
import sys
import unicodedata
from pathlib import Path

modo, carpeta = sys.argv[1], Path(sys.argv[2])
G = json.loads((carpeta / "guion.json").read_text(encoding="utf-8"))
AZUL, AMARILLO = "&H00FFB85B&", "&H0000E1FF&"  # ASS = BGR: #5bb8ff, #ffe100


def partes():
    yield "atencion", G["aida"]["atencion"]
    yield "interes", G["aida"]["interes"]
    for p in G["pasos"]:
        yield f"paso{p['n']}", p["narracion"]
    yield "accion", G["aida"]["accion"]


def tts(s):
    for a, b in sorted(G.get("tts_reemplazos", {}).items(), key=lambda kv: -len(kv[0])):
        s = s.replace(a, b)
    return s


def norm(w):
    w = unicodedata.normalize("NFKD", w).encode("ascii", "ignore").decode().lower()
    return re.sub(r"[^a-z0-9]", "", w)


if modo == "tts":
    print("\n\n".join(tts(t) for _, t in partes()))
    sys.exit()

from faster_whisper import WhisperModel  # noqa: E402

wav = carpeta / "vo" / "completo.wav"
ws = [w for s in WhisperModel("medium", device="cpu", compute_type="int8")
      .transcribe(str(wav), language="es", word_timestamps=True)[0] for w in s.words]

(carpeta / "transcripcion.txt").write_text(" ".join(w.word.strip() for w in ws), encoding="utf-8")

# Los subtítulos salen del TEXTO DEL GUION, no de lo que transcribe Whisper (que escribe «EFI»,
# «al adan», «post»…). Whisper solo aporta los tiempos: cada palabra del guion se expande a su
# forma hablada (tts_reemplazos: «PDF» -> «pe de efe»), se alinea con lo oído y hereda sus tiempos.
class Palabra:
    def __init__(self, word, parte):
        self.word, self.parte, self.start, self.end = word, parte, None, None


items = list(partes())
multi = [k for k in G.get("tts_reemplazos", {}) if " " in k]
pantalla, habladas = [], []        # habladas: (token normalizado, índice de la palabra en pantalla)
# En pantalla va la forma escrita aunque el guion traiga la hablada («effi punto com punto co»)
ESCRITA = {**{v: k for k, v in G.get("tts_reemplazos", {}).items()},
           "pos": "POS", "cufe": "CUFE", "dian": "DIAN", "pdf": "PDF", "iva": "IVA", "nit": "NIT", "sku": "SKU", "trm": "TRM"}


def escrita(texto):
    for v, k in sorted(ESCRITA.items(), key=lambda kv: -len(kv[0])):
        texto = re.sub(rf"(?<![\w.]){re.escape(v)}(?![\w])", k, texto, flags=re.I)
    return texto


for nombre, texto in items:
    texto = escrita(texto)
    for k in multi:                # «Effi AI» es una sola palabra en pantalla
        texto = texto.replace(k, k.replace(" ", " "))
    for w in texto.split():
        pantalla.append(Palabra(w.replace(" ", " "), nombre))
        for t in tts(w.replace(" ", " ")).split():
            if norm(t):
                habladas.append((norm(t), len(pantalla) - 1))
oidas = [w for w in ws if norm(w.word)]
sm = difflib.SequenceMatcher(None, [h for h, _ in habladas], [norm(w.word) for w in oidas], autojunk=False)
tiempos = [None] * len(habladas)
for op, i1, i2, j1, j2 in sm.get_opcodes():
    if op == "equal":
        for k in range(i2 - i1):
            tiempos[i1 + k] = (oidas[j1 + k].start, oidas[j1 + k].end)
    elif op == "replace":          # «treinta» frente a «30»: el tramo oído se reparte entre lo dicho
        a, b = oidas[j1].start, oidas[j2 - 1].end
        n = i2 - i1
        for k in range(n):
            tiempos[i1 + k] = (a + (b - a) * k / n, a + (b - a) * (k + 1) / n)
# lo que Whisper no oyó: se interpola entre vecinos
conocidos = [k for k, t in enumerate(tiempos) if t]
for k, t in enumerate(tiempos):
    if t is None:
        antes = max([c for c in conocidos if c < k], default=None)
        despues = min([c for c in conocidos if c > k], default=None)
        a = tiempos[antes][1] if antes is not None else 0.0
        b = tiempos[despues][0] if despues is not None else a + 0.4
        tiempos[k] = (a, max(a + 0.05, b))
for (h, i), (a, b) in zip(habladas, tiempos):
    w = pantalla[i]
    w.start = a if w.start is None else min(w.start, a)
    w.end = b if w.end is None else max(w.end, b)
ws = [w for w in pantalla if w.start is not None]
print(f"alineación guion-voz: {sm.ratio():.0%}", file=sys.stderr)

inicios = {}
for nombre, _ in items:
    primera = next(w for w in ws if w.parte == nombre)
    inicios[nombre] = 0.0 if nombre == "atencion" else round(max(0.0, primera.start - 0.12), 2)
dur = round(max(w.end for w in oidas) + 0.6, 2)
(carpeta / "timing.json").write_text(json.dumps({"inicios": inicios, "duracion": dur}, indent=1), encoding="utf-8")


def ts(t):
    return f"{int(t // 3600)}:{int(t % 3600 // 60):02d}:{t % 60:05.2f}"


ass = ["[Script Info]", "ScriptType: v4.00+", "PlayResX: 1920", "PlayResY: 1080", "",
       "[V4+ Styles]",
       "Format: Name, Fontname, Fontsize, PrimaryColour, SecondaryColour, OutlineColour, BackColour, Bold, Italic, "
       "Underline, StrikeOut, ScaleX, ScaleY, Spacing, Angle, BorderStyle, Outline, Shadow, Alignment, MarginL, MarginR, MarginV, Encoding",
       "Style: Titulo,Segoe UI,84,&H00FFFFFF,&H00FFFFFF,&H00301808,&H00000000,1,0,0,0,100,100,0,0,1,3,0,5,120,120,0,1",
       f"Style: Ruta,Segoe UI,44,{AZUL},&H00FFFFFF,&H00301808,&H00000000,1,0,0,0,100,100,2,0,1,2,0,5,120,120,0,1",
       "Style: Paso,Segoe UI,40,&H00FFFFFF,&H00FFFFFF,&H00DE6F2F,&H00DE6F2F,1,0,0,0,100,100,1,0,3,14,0,7,60,60,48,1",
       "Style: Sub,Segoe UI,52,&H00FFFFFF,&H00FFFFFF,&H00180B05,&H96000000,1,0,0,0,100,100,0,0,1,4,2,2,100,380,56,1",
       "", "[Events]", "Format: Layer, Start, End, Style, Name, MarginL, MarginR, MarginV, Effect, Text"]
fin_intro = inicios.get("paso1", inicios["accion"])
ass.append(f"Dialogue: 1,{ts(0.3)},{ts(fin_intro)},Titulo,,0,0,0,,{{\\fad(250,250)\\pos(700,470)}}{G['titulo']}")
if G.get("ruta_menu"):
    ass.append(f"Dialogue: 1,{ts(0.6)},{ts(fin_intro)},Ruta,,0,0,0,,{{\\fad(250,250)\\pos(700,580)}}{G['ruta_menu']}")
for i, p in enumerate(G["pasos"]):
    a = inicios[f"paso{p['n']}"]
    b = inicios[f"paso{G['pasos'][i + 1]['n']}"] if i + 1 < len(G["pasos"]) else inicios["accion"]
    ass.append(f"Dialogue: 2,{ts(a)},{ts(b)},Paso,,0,0,0,,{{\\fad(200,150)}}PASO {p['n']}  ·  {p['rotulo'].upper()}")

# subtítulos: frases de hasta 5 palabras; la palabra que suena en amarillo, las clave en azul
clave = {norm(k) for kw in G.get("palabras_clave", []) for k in kw.split()}
grupo = []
for i, w in enumerate(ws):
    grupo.append(w)
    corte = len(grupo) == 5 or re.search(r"[.?!,:]$", w.word.strip()) or i == len(ws) - 1 \
        or (i + 1 < len(ws) and ws[i + 1].start - w.end > 0.35)
    if not corte:
        continue
    for j, actual in enumerate(grupo):
        fin = grupo[j + 1].start if j + 1 < len(grupo) else actual.end + 0.15
        txt = []
        for x in grupo:
            col = AMARILLO if x is actual else AZUL if norm(x.word) in clave else None
            txt.append(f"{{\\c{col}}}{x.word.strip()}{{\\c&H00FFFFFF&}}" if col else x.word.strip())
        ass.append(f"Dialogue: 0,{ts(actual.start)},{ts(fin)},Sub,,0,0,0,,{' '.join(txt)}")
    grupo = []
(carpeta / "subs.ass").write_text("\n".join(ass) + "\n", encoding="utf-8")
print(json.dumps({"inicios": inicios, "duracion": dur}, ensure_ascii=False))
