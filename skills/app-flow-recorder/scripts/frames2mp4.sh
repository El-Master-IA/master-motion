#!/usr/bin/env bash
# Convierte los fotogramas del screencast (tiempo variable) en MP4 a 30 fps constantes
# y saca una hoja de contactos por sección para revisar sin abrir el video.
# Uso (desde la raíz del repo): bash <skill>/scripts/frames2mp4.sh <out>/rec [seccion ...]
#   (laptop: bash <skill>/scripts/frames2mp4.sh <out>/rec/laptop)
# El tamaño sale del primer fotograma: 1179x2556 (iPhone @3x) o 3024x1964 (laptop @2x).
# El pad a ancho y alto pares es porque libx264 lo exige.
set -euo pipefail
REC="${1:?carpeta rec, p. ej. tools/video/rec}"; shift
cd "$REC"
for s in ${@:-*}; do
  [ -f "$s/list.txt" ] || continue
  WH=$(ffprobe -v error -select_streams v:0 -show_entries stream=width,height -of csv=p=0:s=x "$s/frames/00000.jpg")
  W=${WH%x*}; H=${WH#*x}
  (cd "$s" && ffmpeg -v error -y -f concat -safe 0 -i list.txt \
    -vf "scale=$W:$H:flags=lanczos,pad=ceil(iw/2)*2:ceil(ih/2)*2,fps=30,tpad=stop_mode=clone:stop_duration=4,format=yuv420p" -fps_mode cfr \
    -c:v libx264 -crf 14 -preset slow "$s.mp4" && \
   ffmpeg -v error -y -i "$s.mp4" -vf "fps=1.5,scale=160:-1,tile=16x1" -frames:v 1 sheet.jpg)
  echo "$s $(ffprobe -v error -show_entries format=duration -of csv=p=0 "$s/$s.mp4")"
done
