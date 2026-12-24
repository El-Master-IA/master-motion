#!/usr/bin/env bash
# Voz primero: transcribe una locución con el Whisper de la máquina con GPU (contenedor speaches, GPU) y deja las
# palabras con sus tiempos en el formato que consume loadWords() de studio/src/lib/cues.ts.
#
#   scripts/voz/transcribir.sh <audio> [--pieza <slug>] [--out ruta.json] [--idioma es]
#        [--guion guion.txt] [--host usuario@tu-servidor] [--sin-copia]
#
# Deja:
#   studio/src/data/<slug>.voz.json   { audio, idioma, duracion, texto, words: [{ word, start, end }] } en segundos
#   studio/public/voz/<slug>.<ext>    copia del audio para <Audio src={staticFile("voz/<slug>.<ext>")} />
#                                     (--sin-copia no la hace; con --out el JSON va a esa ruta)
#
# En la composición:
#   import voz from "../data/<slug>.voz.json";
#   const words = loadWords(voz);
#   const t = cue(words, "palabra", 1, fps);
#
# --guion compara contra el texto del guion y lista las palabras que Whisper escribió distinto (cifras, siglas,
# nombres): esas son las que harían fallar a cue(). Se corrige la palabra del cue, no el JSON.
#
# Dónde corre: el audio se prepara aquí (ffmpeg: mono, 16 kHz y sin el silencio final, porque Whisper alucina
# frases sobre el silencio, kb/07 §7) y se manda al Whisper. Con --host usuario@tu-servidor (o MASTER_MOTION_HOST) viaja por
# ssh y se transcribe allá; sin --host se usa WHISPER_URL (por defecto http://localhost:8000, un servicio
# compatible en este equipo, por ejemplo speaches). Necesita ffmpeg, curl y node. No instala nada.
set -euo pipefail
aqui=$(cd "$(dirname "$0")" && pwd)
raiz=$(cd "$aqui/../.." && pwd)
host="${VOZ_HOST:-${MASTER_MOTION_HOST:-}}"
url="${WHISPER_URL:-http://localhost:8000/v1/audio/transcriptions}"
modelo="${WHISPER_MODEL:-deepdml/faster-whisper-large-v3-turbo-ct2}"
audio="" pieza="" out="" idioma="es" guion="" copia=1
while [ $# -gt 0 ]; do
  case "$1" in
    --host) host="$2"; shift 2 ;;
    --pieza) pieza="$2"; shift 2 ;;
    --out) out="$2"; shift 2 ;;
    --idioma) idioma="$2"; shift 2 ;;
    --guion) guion="$2"; shift 2 ;;
    --sin-copia) copia=0; shift ;;
    -h | --help) sed -n '2,24p' "$0" | sed 's/^# \{0,1\}//'; exit 0 ;;
    -*) echo "opción desconocida: $1" >&2; exit 2 ;;
    *) audio="$1"; shift ;;
  esac
done
[ -f "$audio" ] || { echo "uso: transcribir.sh <audio> [--pieza slug] [--out ruta.json] [--idioma es] [--guion guion.txt] [--host usuario@tu-servidor]" >&2; exit 2; }
[ -z "$guion" ] || [ -f "$guion" ] || { echo "no existe el guion: $guion" >&2; exit 2; }
for c in ffmpeg ffprobe curl node; do
  command -v "$c" >/dev/null 2>&1 || { echo "falta $c" >&2; exit 2; }
done
ext="${audio##*.}"
pieza=${pieza:-$(basename "${audio%.*}")}
pieza=${pieza//[^A-Za-z0-9._-]/-}
out=${out:-$raiz/studio/src/data/$pieza.voz.json}
mkdir -p "$(dirname "$out")"

tmp=$(mktemp -d)
trap 'rm -rf "$tmp"' EXIT
dur=$(ffprobe -v error -show_entries format=duration -of csv=p=0 "$audio")
# Mono, 16 kHz y sin el silencio final. Quitar solo la cola no mueve ningún tiempo.
ffmpeg -loglevel error -y -i "$audio" -vn -ac 1 -ar 16000 \
  -af "areverse,silenceremove=start_periods=1:start_threshold=-50dB:start_silence=0.25,areverse" "$tmp/voz.flac"

campos=(-F "file=@-;filename=voz.flac" -F "model=$modelo" -F "response_format=verbose_json" -F "timestamp_granularities[]=word" -F "language=$idioma")
remoto="curl -sS --fail-with-body --max-time 1800 '$url'"
for c in "${campos[@]}"; do
  [ "$c" = "-F" ] && remoto+=" -F" || remoto+=" '$c'"
done
pedir() {
  if [ -n "$host" ]; then
    ssh "$host" "$remoto" <"$tmp/voz.flac" >"$tmp/whisper.json"
  else
    curl -sS --fail-with-body --max-time 1800 "$url" "${campos[@]}" <"$tmp/voz.flac" >"$tmp/whisper.json"
  fi
}
# La GPU del servidor se comparte con Ollama y ComfyUI: si Whisper no puede cargar, se espera y se reintenta.
intentos="${VOZ_REINTENTOS:-4}"
n=1
until pedir; do
  echo "Whisper respondió con error (intento $n de $intentos): $(head -c 300 "$tmp/whisper.json")" >&2
  if [ "$n" -ge "$intentos" ]; then
    echo "No se pudo transcribir. Si el contenedor dice 'CUDA out of memory', la GPU está ocupada: mira 'ollama ps' y la cola de ComfyUI en el servidor y vuelve a correr." >&2
    exit 1
  fi
  n=$((n + 1))
  sleep "${VOZ_ESPERA:-60}"
done

rel="voz/$pieza.$ext"
[ "$copia" = 1 ] || rel=$(basename "$audio")
args=("$tmp/whisper.json" "$out" --audio "$rel" --idioma "$idioma" --duracion "$dur")
[ -z "$guion" ] || args+=(--guion "$guion")
node "$aqui/palabras.mjs" "${args[@]}"

if [ "$copia" = 1 ]; then
  mkdir -p "$raiz/studio/public/voz"
  cp "$audio" "$raiz/studio/public/voz/$pieza.$ext"
  echo "audio   → studio/public/voz/$pieza.$ext"
fi
