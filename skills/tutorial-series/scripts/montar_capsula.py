"""Monta un video de la serie (16:9, 1920x1080, 30 fps) con ffmpeg:

  intro    fondo = primer cuadro de la grabación, desenfocado; título y ruta del menú (subs.ass);
           mascota «talk» a la derecha (si existe) mientras suenan atención + interés
  pasos    la grabación de cada paso (cortada con marks.json) ajustada a lo que dura su narración:
           si sobra grabación se acelera hasta 1,8x y luego se corta; si falta, se congela el último
           cuadro. Grabación a la izquierda, franja de marca a la derecha con la mascota «present».
           Entre pasos, deslizamiento suave de 0,3 s
  cierre   hf/out/reel-outro.mp4 (logo, llamado y web) con la mascota «hop»
  encima   subs.ass (título, PASO N, subtítulos palabra a palabra)
  audio    voz + music120.wav de fondo con ducking, −14 LUFS

Uso (desde la raíz del repo, después de grabar y de `subs.py sync`):
  python -I <skill>/scripts/montar_capsula.py tools/video/tutoriales/<id> [--video tools/video]
Salida: <carpeta>/out/<id>.mp4 y <carpeta>/out/sheet.jpg
"""
import json
import subprocess
import sys
from pathlib import Path

carpeta = Path(sys.argv[1])
V = Path(sys.argv[sys.argv.index("--video") + 1]) if "--video" in sys.argv else Path("tools/video")
ID = carpeta.name
G = json.loads((carpeta / "guion.json").read_text(encoding="utf-8"))
T = json.loads((carpeta / "timing.json").read_text(encoding="utf-8"))
REC = V / "rec" / "laptop" / ID
marks = json.loads((REC / "marks.json").read_text(encoding="utf-8"))
taps = json.loads((REC / "taps.json").read_text(encoding="utf-8")) if (REC / "taps.json").exists() else []
ZOOM = 1.3         # acercamiento al elemento que se toca: suave para no perder el contexto
X = 0.3            # transición entre bloques
BG = "0x" + G.get("color_franja", "#0b1830").lstrip("#")   # color de marca de la franja
REC_W = 1663       # 3024x1964 -> alto 1080
MAX_VEL = 1.8

ini, D = T["inicios"], T["duracion"]
pasos = [p["n"] for p in G["pasos"]]
cortes = [ini.get(f"paso{pasos[0]}", ini["accion"])] + [ini[f"paso{n}"] for n in pasos[1:]] + [ini["accion"], D]
mk = {m["n"]: m["t"] for m in marks}
fuente = [mk[n] for n in pasos] + [mk["fin"]]


def r(x):
    return f"{x:.3f}"


inputs = ["-i", str(REC / f"{ID}.mp4")]                                  # 0 grabación
inputs += ["-i", str(V / "hf/out/reel-outro.mp4")]                 # 1 cierre
inputs += ["-i", str(carpeta / "vo/completo.wav")]                      # 2 voz
inputs += ["-stream_loop", "-1", "-ss", "11.81", "-i", str(V / "audio/music120.wav")]  # 3 música
# 4, 5, 6 mascota con alfa, opcional: sin los tres archivos el video se monta sin ella
LOOPS = [V / f"loops/mascota-{c}.mov" for c in ("talk", "present", "hop")]
MASCOTA = all(p.exists() for p in LOOPS)
for p in LOOPS if MASCOTA else []:
    inputs += ["-stream_loop", "-1", "-i", str(p)]

norm = "fps=30,setsar=1,format=yuv420p,settb=AVTB"
f = [f"[0:v]split={len(pasos) + 1}" + "".join(f"[s{i}]" for i in range(len(pasos) + 1)) + ";"]

# intro: primer cuadro del paso 1, desenfocado y oscurecido, con acercamiento lento
d0 = cortes[0]
f.append(f"[s0]trim=start={r(fuente[0])}:end={r(fuente[0] + 0.04)},setpts=PTS-STARTPTS,"
         f"tpad=stop_mode=clone:stop_duration={r(d0 + 1)},trim=0:{r(d0)},scale=1920:-2,crop=1920:1080,"
         f"boxblur=18:2,eq=brightness=-0.28:saturation=0.7,{norm}[b0];")

def zoom(i, vel, dur):
    """Acerca la cámara al primer toque del paso (taps.json, coordenadas 0..1): entra en 0,8 s justo antes
    del toque, se queda centrada en el elemento y vuelve al plano completo 1 s antes de que acabe el paso,
    para que se vea el resultado. El encuadre nunca se sale de la pantalla (x, y limitados a 0..iw-ow).
    Sin toques, un empuje lento al centro."""
    t = [x for x in taps if fuente[i] <= x["t"] < fuente[i + 1]]
    if not t or dur < 3:
        return f"scale=w='2*trunc({REC_W // 2}*(1+0.03*t/{r(dur)}))':h=-2:eval=frame,crop={REC_W}:1080"
    cx, cy = min(max(t[0]["x"], 0.0), 1.0), min(max(t[0]["y"], 0.0), 1.0)
    t0 = max(0.0, (t[0]["t"] - fuente[i]) / vel - 0.6)
    t1 = max(t0 + 1.6, dur - 1.0)  # aquí empieza a abrirse
    # sube 0..1 entre t0 y t0+0,8; baja 1..0 entre t1 y t1+0,8  (\, = coma escapada para ffmpeg)
    k = f"min(1\\,max(0\\,(t-{r(t0)})/0.8))*(1-min(1\\,max(0\\,(t-{r(t1)})/0.8)))"
    z = f"(1+{ZOOM - 1}*{k})"
    return (f"scale=w='2*trunc({REC_W // 2}*{z})':h=-2:eval=frame,"
            f"crop={REC_W}:1080:x='max(0\\,min(iw-ow\\,{cx:.3f}*iw-ow/2))':y='max(0\\,min(ih-oh\\,{cy:.3f}*ih-oh/2))'")


# pasos: cada uno dura lo que su narración (+X al inicio para el solape de la transición)
qa = {"id": ID, "pasos": [], "problemas": []}
for i in range(len(pasos)):
    dur = cortes[i + 1] - cortes[i]
    src = max(0.5, fuente[i + 1] - fuente[i])
    vel = min(MAX_VEL, max(1.0, src / dur))
    # QA de sincronía: la grabación del paso debe durar lo que su narración (grabar con timing.json)
    ratio = src / dur
    qa["pasos"].append({"n": pasos[i], "voz_s": round(dur, 2), "pantalla_s": round(src, 2), "ratio": round(ratio, 2)})
    if not 0.85 <= ratio <= 1.25:
        qa["problemas"].append(f"paso {pasos[i]}: pantalla {src:.1f} s vs voz {dur:.1f} s "
                               f"({'se acelera/corta' if ratio > 1 else 'se congela'})")
    f.append(f"[s{i + 1}]trim=start={r(fuente[i])}:end={r(fuente[i + 1])},setpts=(PTS-STARTPTS)/{vel:.3f},"
             f"tpad=stop_mode=clone:stop_duration={r(dur + 1)},trim=0:{r(dur)},setpts=PTS-STARTPTS,"
             f"scale={REC_W}:1080,{zoom(i, vel, dur)},pad=1920:1080:0:0:color={BG},"
             f"tpad=start_mode=clone:start_duration={X},{norm}[b{i + 1}];")

# cierre: el outro de 4 s congelado hasta cubrir la acción
dc = D - cortes[-2]
f.append(f"[1:v]scale=1920:1080,tpad=stop_mode=clone:stop_duration={r(dc)},trim=0:{r(dc + X)},"
         f"tpad=start_mode=clone:start_duration={X},trim=0:{r(dc + X)},{norm}[bc];")

bloques = [f"b{i}" for i in range(len(pasos) + 1)] + ["bc"]
prev, t = "[b0]", cortes[0]
for k, b in enumerate(bloques[1:], 1):
    trans = "fade" if b in ("b1", "bc") else "smoothleft"
    f.append(f"{prev}[{b}]xfade=transition={trans}:duration={X}:offset={r(t - X)}[x{k}];")
    prev = f"[x{k}]"
    t = cortes[k] if k < len(cortes) - 1 else D


def bot(i, ini_s, dur, alto, x, y, tag):
    return (f"[{i}:v]trim=0:{r(dur)},setpts=PTS-STARTPTS,crop=920:1080:380:0,scale=-2:{alto},format=yuva420p,"
            f"fade=t=in:d=0.25:alpha=1,fade=t=out:st={r(dur - 0.25)}:d=0.25:alpha=1,"
            f"setpts=PTS+{r(ini_s)}/TB,pad=1920:1080:{x}:{y}:color=black@0[{tag}];")


subs = str(carpeta / "subs.ass").replace("\\", "/").replace(":", "\\:")
if MASCOTA:
    f.append(bot(4, 0.2, d0 - 0.2, 700, 1270, 380, "bt"))
    f.append(bot(5, d0 + 0.2, cortes[-2] - d0 - 0.4, 300, 1660, 780, "bp"))
    f.append(bot(6, cortes[-2] + 0.3, dc - 0.3, 480, 1500, 600, "bh"))
    f.append(f"{prev}[bt]overlay=eof_action=pass[o1];[o1][bp]overlay=eof_action=pass[o2];"
             f"[o2][bh]overlay=eof_action=pass[om];")
    prev = "[om]"
f.append(f"{prev}ass='{subs}',format=yuv420p[v];")

# audio: voz + música con ducking, −14 LUFS
f.append(f"[2:a]aresample=48000,apad,atrim=0:{r(D)},asplit=2[vo][key];"
         f"[3:a]atrim=0:{r(D)},asetpts=PTS-STARTPTS,volume=0.3[mus];"
         f"[mus][key]sidechaincompress=threshold=0.03:ratio=8:attack=15:release=350[duck];"
         f"[duck][vo]amix=inputs=2:normalize=0,afade=t=in:d=0.4,afade=t=out:st={r(D - 1)}:d=1,"
         f"loudnorm=I=-14:TP=-2:LRA=9,volume=1.1dB,alimiter=limit=0.84:level=disabled[a]")

out = carpeta / "out"
out.mkdir(exist_ok=True)
mp4 = out / f"{ID}.mp4"
subprocess.run(["ffmpeg", "-v", "error", "-y", *inputs, "-filter_complex", "".join(f), "-map", "[v]", "-map", "[a]",
                "-t", r(D), "-c:v", "libx264", "-preset", "medium", "-crf", "18", "-pix_fmt", "yuv420p",
                "-c:a", "aac", "-b:a", "192k", "-movflags", "+faststart", str(mp4)], check=True)
subprocess.run(["ffmpeg", "-v", "error", "-y", "-i", str(mp4), "-vf", "fps=1/3,scale=320:180,tile=6x4:padding=4",
                "-frames:v", "1", str(out / "sheet.jpg")], check=True)

# QA final: acciones que fallaron al grabar, marca bien escrita en subtítulos, volumen
fallos = json.loads((REC / "fallos.json").read_text(encoding="utf-8")) if (REC / "fallos.json").exists() else []
qa["problemas"] += [f"paso {x['paso']}: acción falló al grabar ({x['error'][:60]})" for x in fallos]
import re  # noqa: E402
subs_txt = (carpeta / "subs.ass").read_text(encoding="utf-8")
limpio = re.sub(r"\{[^}]*\}", "", subs_txt)
malas = sorted(m for m in set(G.get("marca_mal_escrita", [])) if re.search(rf"\b{re.escape(m)}\b", limpio))
if malas:
    qa["problemas"].append(f"subtítulos con la marca mal escrita: {malas}")
lufs = subprocess.run(["ffmpeg", "-hide_banner", "-i", str(mp4), "-af", "ebur128", "-f", "null", "-"],
                      capture_output=True, text=True).stderr
m = re.findall(r"I:\s+(-?[\d.]+) LUFS", lufs)
qa["lufs"] = float(m[-1]) if m else None
if qa["lufs"] is None or abs(qa["lufs"] + 14) > 1.5:
    qa["problemas"].append(f"volumen {qa['lufs']} LUFS (objetivo -14)")
qa["aprobado"] = not qa["problemas"]
(out / "qa.json").write_text(json.dumps(qa, ensure_ascii=False, indent=1), encoding="utf-8")
print(f"listo: {mp4} ({D:.1f} s) · QA {'APROBADO' if qa['aprobado'] else 'CON PROBLEMAS'}")
# Solo lo aprobado se entrega: copia a la carpeta de revisión (variable DESTINO_VIDEOS)
import os  # noqa: E402
import shutil  # noqa: E402
destino = os.environ.get("DESTINO_VIDEOS")
if qa["aprobado"] and destino:
    Path(destino).mkdir(parents=True, exist_ok=True)
    shutil.copy2(mp4, Path(destino) / f"{ID} - {G['titulo']}.mp4".replace("?", "").replace(":", " -"))
    print(f"  copiado a {destino}")
for p in qa["problemas"]:
    print("  -", p)
