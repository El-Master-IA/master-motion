#!/usr/bin/env bash
# Ensambla los PNG renderizados por phone_scene.py en MP4 (H.264 yuv420p crf 16)
# y saca una hoja de contactos 5x3 para revisar el plano completo de un vistazo.
# Uso (desde la raíz del repo): bash <skill>/scripts/frames2mp4.sh <out>/blender 15|30
set -euo pipefail
cd "${1:?carpeta blender, p. ej. tools/video/blender}"
V="${2:?version 15|30}"
N=$(ls "out$V"/*.png | wc -l)
ffmpeg -v error -y -framerate 30 -start_number 1 -i "out$V/%04d.png" \
  -c:v libx264 -preset slow -crf 16 -pix_fmt yuv420p -movflags +faststart "act1_$V.mp4"
STEP=$(( N / 15 ))
ffmpeg -v error -y -framerate 30 -i "out$V/%04d.png" \
  -vf "select='not(mod(n\,$STEP))',scale=270:480,tile=5x3:padding=4:color=black" -frames:v 1 "sheet_$V.jpg"
echo "act1_$V.mp4 ($N frames) + sheet_$V.jpg (1 de cada $STEP)"
