#!/usr/bin/env bash
# Voz TEMPORAL para la animática: lee el guion con el TTS que ya trae el contenedor speaches de la máquina con GPU
# (Kokoro-82M, Apache-2.0). Sirve para medir el ritmo antes de que exista la locución real; no es la voz de
# entrega (esa la graba la persona o sale de ElevenLabs con su voz, y se vuelve a transcribir).
#
#   scripts/voz/temporal.sh <guion.txt> --pieza <slug> [--voz em_alex] [--velocidad 1.0] [--out ruta.wav]
#        [--host usuario@tu-servidor]
#
# Deja studio/public/voz/<slug>.wav. Sigue con: scripts/voz/transcribir.sh studio/public/voz/<slug>.wav --pieza <slug>
# Voces en español de Kokoro: em_alex, em_santa (hombre) y ef_dora (mujer). El guion va sin marcas ni
# acotaciones: solo lo que se dice. Con --host (o VOZ_HOST) se llama por ssh; sin él se usa TTS_URL.
set -euo pipefail
aqui=$(cd "$(dirname "$0")" && pwd)
raiz=$(cd "$aqui/../.." && pwd)
host="${VOZ_HOST:-${MASTER_MOTION_HOST:-}}"
url="${TTS_URL:-http://localhost:8000/v1/audio/speech}"
modelo="${TTS_MODEL:-speaches-ai/Kokoro-82M-v1.0-ONNX}"
guion="" pieza="" voz="em_alex" vel="1.0" out=""
while [ $# -gt 0 ]; do
  case "$1" in
    --host) host="$2"; shift 2 ;;
    --pieza) pieza="$2"; shift 2 ;;
    --voz) voz="$2"; shift 2 ;;
    --velocidad) vel="$2"; shift 2 ;;
    --out) out="$2"; shift 2 ;;
    -h | --help) sed -n '2,11p' "$0" | sed 's/^# \{0,1\}//'; exit 0 ;;
    -*) echo "opción desconocida: $1" >&2; exit 2 ;;
    *) guion="$1"; shift ;;
  esac
done
[ -f "$guion" ] && [ -n "$pieza" ] || { echo "uso: temporal.sh <guion.txt> --pieza <slug> [--voz em_alex] [--velocidad 1.0] [--host usuario@tu-servidor]" >&2; exit 2; }
pieza=${pieza//[^A-Za-z0-9._-]/-}
out=${out:-$raiz/studio/public/voz/$pieza.wav}
mkdir -p "$(dirname "$out")"

tmp=$(mktemp -d)
trap 'rm -rf "$tmp"' EXIT
# Una petición por línea del guion: Kokoro corta los textos largos (se comía la última frase).
pedir="curl -sS --fail-with-body --max-time 600 '$url' -H 'Content-Type: application/json' --data-binary @-"
n=0
: >"$tmp/lista.txt"
while IFS= read -r linea || [ -n "$linea" ]; do
  linea=$(printf '%s' "$linea" | tr -s '[:space:]' ' ' | sed 's/^ //; s/ $//')
  [ -n "$linea" ] || continue
  n=$((n + 1))
  printf '%s' "$linea" >"$tmp/linea.txt"
  node -e '
    const [, archivo, model, voice, speed] = process.argv;
    const input = require("node:fs").readFileSync(archivo, "utf8");
    process.stdout.write(JSON.stringify({ model, voice, input, response_format: "wav", speed: Number(speed) }));
  ' "$tmp/linea.txt" "$modelo" "$voz" "$vel" >"$tmp/pedido.json"
  if [ -n "$host" ]; then
    ssh "$host" "$pedir" <"$tmp/pedido.json" >"$tmp/parte-$n.wav"
  else
    curl -sS --fail-with-body --max-time 600 "$url" -H 'Content-Type: application/json' --data-binary @- <"$tmp/pedido.json" >"$tmp/parte-$n.wav"
  fi
  # Cada frase a 48 kHz mono con 0,3 s de aire al final, para que el empalme respire.
  ffmpeg -loglevel error -y -i "$tmp/parte-$n.wav" -af "apad=pad_dur=0.3" -ac 1 -ar 48000 "$tmp/p-$n.wav"
  echo "file 'p-$n.wav'" >>"$tmp/lista.txt"
done <"$guion"
[ "$n" -gt 0 ] || { echo "el guion está vacío" >&2; exit 2; }
(cd "$tmp" && ffmpeg -loglevel error -y -f concat -safe 0 -i lista.txt -c:a pcm_s16le voz.wav)
# Queda a 48 kHz mono, que es con lo que trabaja el resto del sonido del estudio.
ffmpeg -loglevel error -y -i "$tmp/voz.wav" -ac 1 -ar 48000 "$out"
dur=$(ffprobe -v error -show_entries format=duration -of csv=p=0 "$out")
echo "voz temporal ($voz) → $out · ${dur} s"
