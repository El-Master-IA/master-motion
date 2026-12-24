---
name: tutorial-series
description: Fábrica de series de tutoriales en video (16:9, computador) para un software con muchos módulos, como un ERP o un SaaS. Lleva cada video del catálogo de guion.json a MP4 terminado: grabación guiada por los pasos del guion (app-flow-recorder), una sola toma de voz, subtítulos palabra a palabra, rótulos PASO N, mascota en loop (opcional) y cierre AIDA con CTA. Úsala para "tutoriales de cada módulo", "videos de configuración y funcionamiento", "cápsulas por pantalla", "academia" o producir muchos videos con el mismo formato.
---

# Serie de tutoriales (fábrica)

Para un video suelto o un reel usa `video-director`. Esta skill es para **decenas o cientos** de videos con el mismo formato.

## Piezas

| Archivo | Qué hace |
|---|---|
| `<serie>/catalogo.csv` | Lista maestra: id, nivel, módulo, pantalla, título, tipo, prioridad, estado. Se puede generar desde las fichas técnicas del software |
| `<serie>/_plantilla/guion.json` | Formato del guion: `aida` (atención, interés, acción), `pasos` (rótulo, narración, acciones para grabar, fuente, verificado), `palabras_clave`, `tts_reemplazos` |
| `scripts/flows_tutoriales.mjs` | Convierte los pasos en recorridos de `app-flow-recorder`; deja `marks.json` (inicio de cada paso) y `fallos.json` |
| `scripts/subs.py` | `tts`: texto para la voz. `sync`: transcribe la voz y escribe `timing.json` y `subs.ass` |
| `scripts/montar_capsula.py` | Monta el MP4: intro con título, pasos ajustados a la voz, mascota si existe (`talk`, `present`, `hop`), cierre con CTA, −14 LUFS |

Necesita en `<out>` (tools/video): `hf/out/reel-outro.mp4` (cierre con tu logo, skill `kinetic-type`) y `audio/music120.wav`.
Opcional: tu mascota con alfa en `loops/mascota-{talk,present,hop}.mov`. En el guion, `marca_mal_escrita` lista las formas en que
la transcripción suele equivocar tu nombre, y `color_franja` el hex de la franja lateral.

## Cadena por video

```bash
# 1. guion: agentes en paralelo, uno por módulo (leen README + ficha técnica) -> <serie>/<id>/guion.json
# 2. grabar (una sesión de navegador; tú inicias sesión una vez)
SERIE=tools/video/tutoriales node <app-flow-recorder>/scripts/record.mjs <skill>/scripts/flows_tutoriales.mjs <id>,<id> --device laptop --manual-login
bash <app-flow-recorder>/scripts/frames2mp4.sh tools/video/rec/laptop <id> <id>
# 3. voz: texto con  python -I <skill>/scripts/subs.py tts <serie>/<id>  -> ElevenLabs o la voz que uses -> <serie>/<id>/vo/completo.wav
# 4. tiempos y textos
python -I <skill>/scripts/subs.py sync <serie>/<id>
# 5. montaje
DESTINO_VIDEOS="$HOME/Videos/tutoriales" python -I <skill>/scripts/montar_capsula.py <serie>/<id>   # copia ahí solo si pasa el QA
```

Revisar siempre `fallos.json` (acciones que no encontraron su elemento: se corrigen en el guion y se regraba) y `out/sheet.jpg`.

## Agentes

- **Guionistas** (general-purpose, Sonnet): uno por módulo o bloque, en paralelo. Solo escriben `<serie>/<id>/guion.json`; nunca el catálogo (lo actualiza el orquestador).
- **Revisor de hechos**: contrasta cada paso con la ficha técnica y marca `[VERIFICAR]`.
- **QA**: transcripción contra guion, hoja de contactos, volumen.
- La grabación, la voz y el montaje los hace el orquestador en serie (una sola sesión de navegador y una sola máquina).

## Reglas

- AIDA en todos: dolor → resultado → pasos → «Ahora hazlo tú en… / pruébalo gratis…».
- Solo lo que existe hoy en producción; lo deducido va en `pendientes` y lo valida soporte antes de publicar.
- Datos de personas reemplazados en vivo (`replaceText` del config).
