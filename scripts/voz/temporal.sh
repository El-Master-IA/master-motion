#!/usr/bin/env bash
# Voz TEMPORAL para la animática: lee el guion con el TTS que ya trae el contenedor speaches de servidor-casa
# (Kokoro-82M, Apache-2.0). Sirve para medir el ritmo antes de que exista la locución real; no es la voz de
# entrega (esa la graba la persona o sale de ElevenLabs con su voz, y se vuelve a transcribir).
#
#   scripts/voz/temporal.sh <guion.txt> --pieza <slug> [--voz em_alex] [--velocidad 1.0] [--out ruta.wav]
#        [--host servidor-casa]
#
# Deja studio/public/voz/<slug>.wav. Sigue con: scripts/voz/transcribir.sh studio/public/voz/<slug>.wav --pieza <slug>
# Voces en español de Kokoro: em_alex, em_santa (hombre) y ef_dora (mujer). El guion va sin marcas ni
# acotaciones: solo lo que se dice. Con --host (o VOZ_HOST) se llama por ssh; sin él se usa TTS_URL.
set -euo pipefail
aqui=$(cd "$(dirname "$0")" && pwd)
raiz=$(cd "$aqui/../.." && pwd)
host="${VOZ_HOST:-}"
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
[ -f "$guion" ] && [ -n "$pieza" ] || { echo "uso: temporal.sh <guion.txt> --pieza <slug> [--voz em_alex] [--velocidad 1.0] [--host servidor-casa]" >&2; exit 2; }
pieza=${pieza//[^A-Za-z0-9._-]/-}
out=${out:-$raiz/studio/public/voz/$pieza.wav}
mkdir -p "$(dirname "$out")"

tmp=$(mktemp -d)
trap 'rm -rf "$tmp"' EXIT
node -e '
  const [, guion, model, voice, speed] = process.argv;
  const input = require("node:fs").readFileSync(guion, "utf8").replace(/\s+/g, " ").trim();
  process.stdout.write(JSON.stringify({ model, voice, input, response_format: "wav", speed: Number(speed) }));
' "$guion" "$modelo" "$voz" "$vel" >"$tmp/pedido.json"

pedir="curl -sS --fail-with-body --max-time 600 '$url' -H 'Content-Type: application/json' --data-binary @-"
if [ -n "$host" ]; then
  ssh "$host" "$pedir" <"$tmp/pedido.json" >"$tmp/voz.wav"
else
  curl -sS --fail-with-body --max-time 600 "$url" -H 'Content-Type: application/json' --data-binary @- <"$tmp/pedido.json" >"$tmp/voz.wav"
fi
# Se pasa a 48 kHz mono, que es con lo que trabaja el resto del sonido del estudio.
ffmpeg -loglevel error -y -i "$tmp/voz.wav" -ac 1 -ar 48000 "$out"
dur=$(ffprobe -v error -show_entries format=duration -of csv=p=0 "$out")
echo "voz temporal ($voz) → $out · ${dur} s"
