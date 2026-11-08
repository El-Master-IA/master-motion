#!/usr/bin/env bash
# Sonido y entrega de MasterMotion-Catálogo (correr en servidor-casa, desde la raíz de un clon del repo).
#
#   scripts/catalogo-audio.sh <musica.flac> [video.mp4]
#
# <musica.flac>: la opción elegida de ACE-Step (la noche del 2026-11-08 quedaron en
#                /srv/data/tmp/mm-p3/out/musica/opcion-1.flac y opcion-2.flac, 120 BPM, 136 s).
# [video.mp4]:   render mudo de la pieza; si no se pasa, se renderiza aquí (GPU del servidor no aplica:
#                Remotion usa CPU, ~15–25 min en el servidor).
#
# Pasos: recorta la música a la duración de la pieza con salida de 2 s → copia de vista previa en
# studio/public/musica/catalogo.mp3 → audita la pieza para sacar los cues de SFX → cama.py mezcla SFX y música
# (con ducking) → master.sh reemplaza el audio del render y deja −14 LUFS / −1 dBTP.
set -euo pipefail

musica="${1:?uso: catalogo-audio.sh <musica.flac> [video.mp4]}"
video="${2:-}"
comp="MasterMotion-Catalogo-horizontal"
py="${PY:-/srv/data/ace-step/ACE-Step-1.5/.venv/bin/python}"  # cama.py solo necesita numpy + soundfile
out=studio/out/catalogo
mkdir -p "$out" studio/public/musica

# Duración de la pieza en segundos (CATALOGO_DURACION / 30: 66 compases de 2 s). Cambiarla si cambian los capítulos.
dur="${DUR:-132}"
# 1) Música a la duración de la pieza, con salida de 2 s.
ffmpeg -loglevel error -y -i "$musica" -t "$dur" -af "afade=t=out:st=$((dur - 2)):d=2" -ar 48000 -ac 2 "$out/musica.wav"
ffmpeg -loglevel error -y -i "$out/musica.wav" -b:a 192k studio/public/musica/catalogo.mp3

# 2) Cues de SFX de la pieza (la auditoría los escribe en studio/out/audit/). Sus warnings se muestran pero no
#    frenan el sonido: D-01 marca los clips de Blender y datamosh (2 compases de video sin eventos en código) aunque
#    se muevan todo el tiempo. El control que bloquea es `node scripts/verify.mjs`.
node scripts/motion-audit.mjs --comp "$comp" --genre explainer || echo "aviso: la auditoría marcó warnings (arriba); sigo con el sonido"
test -s "studio/out/audit/$comp.sfx-cues.json"

# 3) Cama: SFX en el cuadro de cada gesto + música con ducking. La pieza no tiene voz, así que la música va a
#    −4 dBFS de pico (no a −16, el nivel de cama bajo voz): así el master no tiene que subir 16 dB y reventar picos.
"$py" scripts/sfx-db/cama.py "studio/out/audit/$comp.sfx-cues.json" -o "$out/cama.wav" --musica "$out/musica.wav" --musica-db -4

# 4) Render mudo si no vino uno.
if [[ -z "$video" ]]; then
  video="$out/video.mp4"
  (cd studio && npx remotion render src/index.ts "$comp" "../$video" --muted --concurrency 6)
fi

# 5) Master de entrega.
bash scripts/master.sh "$video" "$out/MasterMotion-Catalogo.mp4" --audio "$out/cama.wav"
echo "listo: $out/MasterMotion-Catalogo.mp4"
