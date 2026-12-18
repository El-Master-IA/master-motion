# Clips CDC · "Claude desde cero" para redes

Plantilla: `Plantilla-ClipClase-vertical` (`studio/src/plantillas/clip-clase/ClipClase.tsx`).
Datos: `remaster-clases/clips_redes.json` → `remaster/p10_redes.py preparar` → `studio/out/props-cdc/<nn>.json`.

## 1 · Brief

- **Qué comunica:** 15 ideas sueltas de la clase en vivo del 27 nov 2026, cada una completa en 30 a 70 s: gancho en
  los primeros 2 s, una idea y cierre en frase terminada. Lista aprobada por Alexander el 2026-11-28.
- **Datos con fuente:** todo lo que se dice sale de la voz de la clase (transcripción por palabra con Whisper
  large-v3 sobre la fuente congelada, escritura del `.vtt` corregido). Las cifras de los insertos son las que dice
  Alexander en ese momento (25 a 40 USD, 5 USD, 1.000 conversaciones, 25 personas, 1 o 2).
- **Movimiento:** la pantalla compartida se reencuadra en un panel de 1080x818 con tomas que viajan con curva
  `move` (22 f) y empujan 4,5 % con `glide` mientras están quietas (AI-08). Gancho con `MaskTitle`, insertos de
  cifra que entran 5 f antes de la palabra, subtítulos `KaraokeCaption` por páginas de hasta 7 palabras, salida
  escalonada (subtítulos, pantalla, gancho) y cierre con el wordmark.
- **Estilo y género:** talking/tutorial vertical. Fondo `#050705`, texto `#F7FEE7`, acento lima solo en palabras
  clave y en la palabra activa del subtítulo, Space Grotesk para títulos, Inter y JetBrains Mono para rótulos.
  Sin glow, sin degradados, grano 0,05.
- **Texto literal:** ganchos e insertos de `clips_redes.json`; cierre "El Máster IA" (wordmark de marca) +
  "@elmaster.ia".
- **Umbral del crítico (fijado antes de ver puntajes):** promedio ≥ 4,0 y ningún criterio por debajo de 3.

## Reglas de pantalla

- La lista de chats de WhatsApp (nombres y números reales) nunca entra en el recorte: `x_min` por clip.
- Correos, claves y enlaces privados en pantalla se congelan con la diapositiva anterior (`congelar`): Tailscale
  en el 01, placa "Ya volvemos" en el 03, kit privado de la clase en el 15.
- El PiP nativo de la transmisión (con su rótulo y borde lima) se tapa con el color de fondo de la pantalla; la
  cara se muestra recortada del interior del PiP, con radio 16 y sombra neutra, sin halo.

## 2 · Beats (iguales para los 15 clips)

| # | Tiempo | Voz | Texto en pantalla | Acción | Cámara | Sonido | Transición |
|---|---|---|---|---|---|---|---|
| 1 | 0–0,8 s | primera frase (gancho dicho) | gancho de 2 líneas | máscara por línea, stagger no lineal | toma 1 sobre la acción | voz + cama a ~-30 LUFS | corte de entrada |
| 2 | 0,8 s – fin de voz | la idea completa | subtítulos por palabra; insertos de cifra cuando se dicen | tomas manuales por cambio de pantalla | move 22 f + push 4,5 % | ducking sidechain | — |
| 3 | fin de voz −10 f | última palabra + 0,4 s | — | salen subtítulos, luego pantalla, luego gancho | — | cama sube sin voz | salida escalonada leaveSoft 14 f |
| 4 | últimos 2,2 s | — | "El Máster IA" + "@elmaster.ia" | entra por partes 2/6/10 f, hold ≥ 1,5 s | fija | cama con fade de 0,9 s | — |

## 3 · Entrega

`remaster-clases/work/09_redes/render.sh <nn>`: render → `scripts/master.sh --audio mezcla.wav` (-14 LUFS,
-1,5 dBTP) → `scripts/critica/medir-pieza.sh --genre talking` → `p10_redes.py verificar` (Whisper sobre el clip
final, negros, congelados, peso). Salida en `remaster-clases/salida/redes/<nn-slug>.mp4`.
