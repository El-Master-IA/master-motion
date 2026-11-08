#!/usr/bin/env bash
# Procesa videos de referencia en servidor-casa: metadata, video 720p, transcripción y cuadros clave.
#
#   scripts/referentes/procesar.sh urls.txt [carpeta=/srv/data/master-motion-refs]
#
# Por video deja en <carpeta>/<id>/: <id>.info.json, <id>.mp4, subtítulos .vtt (si YouTube los da) o
# whisper.json (Whisper large-v3-turbo del contenedor speaches, GPU), y frames/ con cuadros por cambio de
# escena (sc_*.jpg) y un muestreo regular (t_*.jpg). Después: texto.py y meta.py.
set -u
urls="${1:?uso: procesar.sh urls.txt [carpeta]}"
base="${2:-/srv/data/master-motion-refs}"
mkdir -p "$base" && cd "$base"
whisper="${WHISPER_URL:-http://localhost:8000/v1/audio/transcriptions}"

# Metadata y subtítulos, con pausas para no gatillar el límite de YouTube (429).
yt-dlp -q --no-warnings --skip-download --write-info-json --write-auto-subs --write-subs \
  --sub-langs "es.*,en.*,-live_chat" --sub-format vtt --sleep-requests 2 --sleep-interval 3 \
  -o "%(id)s/%(id)s.%(ext)s" -a "$urls" || echo "aviso: parte de los subtítulos no bajó (se transcribe con Whisper)"

for d in $(ls -d */ | grep -v "^_"); do
  id=${d%/}
  echo "== $id $(date +%T)"
  dur=$(python3 -c "import json;print(int(json.load(open('$id/$id.info.json')).get('duration') or 0))" 2>/dev/null || echo 0)
  alto=$([ "$dur" -gt 3600 ] && echo 360 || echo 720)   # directos largos en 360p
  if ! ls "$id/$id.mp4" >/dev/null 2>&1; then
    yt-dlp -q --no-warnings --sleep-requests 2 -f "bv*[height<=$alto][ext=mp4]+ba[ext=m4a]/b[height<=$alto]" \
      --merge-output-format mp4 -o "$id/$id.%(ext)s" "https://www.youtube.com/watch?v=$id" || { echo "FALLO descarga $id"; continue; }
  fi
  if ! ls "$id"/*.vtt >/dev/null 2>&1 && [ ! -s "$id/whisper.json" ]; then
    # Sin el silencio final: Whisper alucina frases en bucle sobre el silencio (kb/07 §7).
    ffmpeg -loglevel error -y -i "$id/$id.mp4" -vn -ac 1 -ar 16000 -af "silenceremove=stop_periods=-1:stop_duration=2:stop_threshold=-45dB" -b:a 48k "$id/audio.mp3"
    curl -s --max-time 5400 "$whisper" -F file=@"$id/audio.mp3" \
      -F model=deepdml/faster-whisper-large-v3-turbo-ct2 -F response_format=verbose_json > "$id/whisper.json" && echo "transcrito $id"
  fi
  if [ ! -d "$id/frames" ]; then
    mkdir -p "$id/frames"
    paso=$(( dur > 1200 ? 240 : (dur > 120 ? 30 : 2) ))
    ffmpeg -loglevel error -i "$id/$id.mp4" -vf "select='gt(scene,0.35)',scale=640:-2" -vsync vfr -frames:v 40 "$id/frames/sc_%03d.jpg"
    ffmpeg -loglevel error -i "$id/$id.mp4" -vf "fps=1/$paso,scale=640:-2" -frames:v 40 "$id/frames/t_%03d.jpg"
    echo "cuadros $id: $(ls "$id"/frames/*.jpg | wc -l)"
  fi
done
echo "LISTO $(date +%T)"
