"""Genera opciones de música con ACE-Step 1.5 (código MIT) en la máquina con GPU: instrumental por defecto, o cantada
con --letra letra.txt [--idioma es].

La licencia de los PESOS se declara con --licencia-pesos, copiada de la ficha del modelo que se descargó (no se asume).
banco.py --agregar deja fuera todo lo que no sea de uso comercial.

  ~/ace-step/ACE-Step-1.5/.venv/bin/python scripts/musica/generar.py \
      --descripcion "minimal electronic, warm analog synths, confident, tight drums" --bpm 112 --duracion 22 \
      --opciones 3 --licencia-pesos <licencia de la ficha del modelo> --salida studio/out/musica/<pieza>

Deja `opcion-1.flac`, `opcion-2.flac`... y `musica.json` con la descripción, BPM, tonalidad y semilla de cada una.
Ojo: ACE-Step compone un final y la pista se apaga unos 6–8 s antes de la duración pedida. Pide la duración de la
pieza más 12 s, o empalma un tramo del medio a un número entero de compases (ffmpeg `acrossfade`) y cierra con
`afade` sobre el hold final.
En un explainer la música se elige en la animática; en una pieza corta, al final, sin tocar la imagen (kb/07). Antes de una corrida grande conviene
que ollama libere la GPU (`ollama stop <modelo>`): ACE-Step 2B turbo usa ~5 GB y el LM 1.7B unos 4 GB más.
"""
import argparse
import datetime
import json
import os
import shutil
import sys
from pathlib import Path

ACE = Path(os.environ.get("ACE_STEP", Path.home() / "ace-step/ACE-Step-1.5"))
sys.path.insert(0, str(ACE))

from acestep.handler import AceStepHandler  # noqa: E402
from acestep.inference import GenerationConfig, GenerationParams, generate_music  # noqa: E402
from acestep.llm_inference import LLMHandler  # noqa: E402

p = argparse.ArgumentParser()
p.add_argument("--descripcion", required=True, help="género, ánimo, instrumentos (en inglés rinde mejor, máx. 512)")
p.add_argument("--bpm", type=int)
p.add_argument("--duracion", type=float, required=True, help="segundos")
p.add_argument("--opciones", type=int, default=3)
p.add_argument("--salida", required=True)
p.add_argument("--lm", default="acestep-5Hz-lm-1.7B", help="o acestep-5Hz-lm-0.6B si falta VRAM")
p.add_argument("--semilla", type=int)
p.add_argument("--licencia-pesos", required=True, help="licencia de los pesos según la ficha del modelo (MIT, Apache-2.0, CC-BY-NC-4.0...)")
p.add_argument("--licencia-codigo", default="MIT")
p.add_argument("--letra", help="archivo .txt con la letra para cantar ([Verse], [Chorus]...); sin él, instrumental")
p.add_argument("--idioma", default="es", help="idioma de la voz cantada (con --letra)")
a = p.parse_args()
letra = Path(a.letra).read_text(encoding="utf-8").strip() if a.letra else None

salida = Path(a.salida)
salida.mkdir(parents=True, exist_ok=True)

dit = AceStepHandler()
dit.initialize_service(project_root=str(ACE), config_path="acestep-v15-turbo", device="cuda")
lm = LLMHandler()
lm.initialize(checkpoint_dir=str(ACE / "checkpoints"), lm_model_path=a.lm, backend="pt", device="cuda")

if letra:
    params = GenerationParams(caption=a.descripcion, lyrics=letra, instrumental=False, vocal_language=a.idioma,
                              bpm=a.bpm, duration=a.duracion)
else:
    params = GenerationParams(caption=a.descripcion, lyrics="[Instrumental]", instrumental=True, bpm=a.bpm,
                              duration=a.duracion)
if a.semilla is not None:
    params.seed = a.semilla
config = GenerationConfig(batch_size=a.opciones, audio_format="flac")
res = generate_music(dit, lm, params, config, save_dir=str(salida / "_crudo"))
if not res.success:
    sys.exit(f"ACE-Step falló: {res.error}")

resumen = []
for i, audio in enumerate(res.audios, 1):
    destino = salida / f"opcion-{i}.flac"
    shutil.copy(audio["path"], destino)
    prm = audio.get("params", {})
    resumen.append({"archivo": destino.name, "tonalidad": prm.get("keyscale") or prm.get("key_scale"), "bpm": prm.get("bpm"),
                    "semilla": prm.get("seed"), "id": audio.get("key"),
                    "fecha": datetime.date.today().isoformat()})
(salida / "musica.json").write_text(json.dumps({"descripcion": a.descripcion, "bpm": a.bpm, "duracion": a.duracion,
                                                 "modelo": "ACE-Step 1.5 turbo + " + a.lm, "licencia": a.licencia_codigo,
                                                 "licencia_codigo": a.licencia_codigo, "licencia_pesos": a.licencia_pesos,
                                                 "fecha": datetime.date.today().isoformat(),
                                                 "voz": {"idioma": a.idioma, "letra": letra} if letra else None,
                                                 "opciones": resumen}, ensure_ascii=False, indent=1))
print(json.dumps(resumen, ensure_ascii=False))
