# Plantilla-TalkingHeadAcento

Talking head con el formato de edición de tres reels de referencia (recetas medidas con `scripts/referentes/`; el
material no se versiona), traducido a la marca activa: fondo y tarjetas oscuros, texto
y acento de `marca.json`. Se replica la técnica; no se copió
footage, voz, textos, paleta crema/granate, fuentes comerciales ni memes del referente.

- **Archivo:** `TalkingHeadAcento.tsx` · export `talkingHeadAcento` · id `Plantilla-TalkingHeadAcento`
- **Formato:** `vertical` (9:16, 1080×1920, 30 fps). **Duración:** fin de la voz o del último beat + `segundosCola`.
- **Puro (testeable con Node):** `esquema.ts` (props y reglas), `eventos.ts` (línea de tiempo), `ejemplo.ts` (defaults).

## Qué hace

| Capa | Preset | Detalle |
| --- | --- | --- |
| Subtítulo | `SerifAccentCaption` (nuevo) | 1–4 palabras en Inter 700 minúscula blanca, centrado, línea base al 74,5 % (y ≈ 1430); una palabra clave por frase en Instrument Serif itálica ×1,15 de acento; cada palabra entra en su sitio con blur→nítido + escala 0,96→1 en 6 f |
| Texto detrás | `TextoDetras` (nuevo) | palabra gigante en mayúscula, de acento, con extrusión y sombra, sobre el video y recortada con la máscara PNG de la persona (la persona que se ve es el MISMO video base: el color nunca cambia). Sin máscara: fantasma al 42 % con un hueco sobre el rostro |
| Sticker | `StickerTroquel` (nuevo) | PNG de marca con troquel de acento irregular de 7 px, sombra, ±3°, `springs.pop` comprimido a 13 f; siempre a un lado, máx. 6 y 1 cada ~4 s |
| Emoji | `StickerTroquel` | emoji 3D (Fluent, `public/assets/emojis/<id>.png`) o tu mascota con la emoción, mismo troquel de acento: para humor, frustración, sorpresa, duda o éxito en el momento exacto de la frase |
| Meme | `MemeTroquel` (nuevo) | GIF/mp4 de `biblioteca/gifs` (solo aptos) en recuadro cuadrado con troquel de acento, sombra y ±3°; se repite si dura menos que su ventana |
| Teléfono | `VideoToPhone` (nuevo, sobre `CardMorph`) | el video se encoge a un teléfono arriba (borde superior en 270 px) y vuelve; la voz no se corta |
| Chat | `ChatMock` + `ChatInputTyping` (nuevos) | tarjeta oscura que se escribe sola: tecleo con curva, cursor, burbujas |
| Zoom | `PunchIn` | zoom in seco ≈1,12 en palabras clave (uno cada 4–7 s) y zoom out solo |
| Insertos | `ScreenFrame`, `CountUp`, `Pill`, wipe de `maskWipe` | captura de pantalla con zoom a regiones, contador, pill fija |
| Sonido | `SfxLayer` (nuevo) | un efecto por CADA evento, colocado solo (ver abajo) |

Zonas seguras 9:16 (`lib/zonas.ts`, helper reutilizable `zonasSeguras` / `useZonasSeguras`): nada en los 250 px de
arriba, nada desde y = 1500 salvo el subtítulo (1380–1440), columna derecha de 120 px libre. `validarAcento` rechaza
adornos (stickers + emojis + memes, contados juntos) fuera de zona, sobre el rostro, sobre un inserto o un texto detrás, a
menos de 3,9 s uno de otro, a la vez, o más de 1 cada ~9 s de voz (mínimo 6). La **pill** fija se oculta sola mientras hay un
texto detrás o un teléfono (ocupan la misma franja) y vuelve después; un tramo de pill menor de 2 s no se muestra.

## Sonido automático

`eventos.ts` lista **todos** los eventos visuales (una sola lista); `lib/sfxAuto.ts` (`planSfx`) les asigna un sonido del
kit earshot de `studio/public/sfx-db` y `SfxLayer` lo pone con el PICO en el cuadro del evento. Cada preset declara su sonido
por defecto (`sfxSerifAccentCaption`, `sfxTextoDetras`, …).

| Evento | Sonido (rol) | Nivel pico |
| --- | --- | --- |
| frase de subtítulo | tick suave `hover_tick/*` (tick) | −19 dBFS |
| texto detrás cae | impacto `cut_hit/*` (hit) | −11 |
| sticker entra | pop `pro_pop_in/*` (pop) | −14 |
| emoji entra | `ui_pop/boop`, `wide`, `soft`, `step` (pop) | −15 |
| meme entra | `pro_sub_drop/quick`, `soft`, `pro_impact/short` (hit) | −14 |
| sale sticker, emoji, meme o texto detrás | soplo `swish/*` (whoosh.short) | −21 |
| zoom in | `shutter/snap`, `shutter/quick`, `knock/snap` (snap) | −15 |
| zoom out | `whoosh_fast/tight`, `swish/bright`, `swish/zing` | −18 |
| tarjeta entra (captura, contador, chat) | `swipe/*` (whoosh.short) | −15 |
| tarjeta sale | `swish/stick`, `swish/cane`, `bamboo_swish` | −20 |
| video → teléfono | `whoosh_fast/heavy`, `pro_zip/down*` | −14 |
| teléfono → video | `pro_zip/up*`, `whoosh_fast/reverse` | −15 |
| tecla de chat (una por palabra) | `pro_typing_key/*` (tick) | −25 |
| enviar / recibir mensaje | `notify/mid_wood`… / `pro_notify/ding_*` | −17 / −19 |
| contador llega | `mallet/glock`… (bell) | −17 |
| pill entra | `pro_pop/boop`… (pop) | −17 |

Cada tipo rota entre ≥ 3 archivos y el plan nunca repite el mismo archivo dos veces seguidas. Los efectos quedan 8–22 dB
bajo la voz (que llega a ~−3 dBFS) y −3 dB más si caen sobre una palabra. `sfx.nivelDb` los sube o baja en bloque;
`sfx.activo: false` apaga el audio de la plantilla si se prefiere armar la pista aparte con `scripts/sfx-db/cama.py`
(la auditoría sigue anotando los cues en `sfx-cues.json`). Master: `scripts/master.sh pieza.mp4` (−14 LUFS).

## Cómo se usa con un crudo

Etapa por etapa (transcripción, plan creativo, validación, máscaras, render, master a −14 LUFS y QA):

```bash
# 1) transcribir (Whisper de la máquina con GPU) → studio/src/data/<pieza>.voz.json
scripts/voz/transcribir.sh crudo.mp4 --pieza mi-pieza
# 2) plan creativo: prompt con la transcripción y los catálogos (stickers, emojis, memes) → el modelo devuelve un JSON
node scripts/acento-plan.mjs prompt --voz studio/src/data/mi-pieza.voz.json --out prompt.txt
#    claude -p --model sonnet < prompt.txt > plan.json
# 3) validar el plan con las reglas del render, traducir ids de emoji/meme a rutas y armar los props
node scripts/acento-plan.mjs validar --voz studio/src/data/mi-pieza.voz.json --plan plan.json --pieza mi-pieza \
     --media clientes/mi-pieza/crudo.mp4 --matte clientes/mi-pieza/matte --out props.json
node scripts/acento-plan.mjs assets --props props.json --pieza mi-pieza        # copia stickers y memes a studio/public
# 4) máscaras de la persona SOLO en los textos detrás (GPU recomendada; Python con rembg, numpy y Pillow)
python3 scripts/matte-persona.py studio/public/clientes/mi-pieza/crudo.mp4 \
  -o studio/public/clientes/mi-pieza/matte --props props.json
# 5) render (bt709/yuv420p = las etiquetas del crudo) y master
cd studio && npx remotion render src/index.ts Plantilla-TalkingHeadAcento-vertical out/pieza.mp4 --props=../props.json \
  --crf 18 --color-space=bt709 --pixel-format=yuv420p
# 6) QA con números: color, solape, sonido por evento, LUFS, canal, zumbido
python3 scripts/acento-qa.py --final entrega.mp4 --pre crudo.mp4 --props props.json --out qa
```

Props mínimos reales: `{"media": "...", "palabras": [...]}`. **Los arreglos van explícitos** (`scripts/acento-props.mjs` los
escribe vacíos): Remotion mezcla `defaultProps` (el guion de ejemplo, con su emoji y su meme) con lo que falte en el JSON.
El matte es opcional: sin él, el texto detrás va fantasma.

**Por qué máscaras y no un video de la persona encima** (v1 de C2959): el webm RGBA recodificado desde RGB (otra matriz YUV,
sin etiquetas, VP9 con pérdida) cambiaba el color en cada texto detrás: piel con 20 % menos de azul (B 39,5 → 31,8) y negros
aplastados (9 → 4). Con la máscara PNG el texto se recorta sobre el MISMO video base y la diferencia contra el crudo es 0,00.
`acento-qa.py` lo mide en cada render.

## Props

| Prop | Qué hace |
| --- | --- |
| `media` | video del presentador con su voz; vacío = silueta de maqueta |
| `matte` | carpeta con las máscaras PNG de la persona (`matte-persona.py`, un `NNNNNN.png` por cuadro de texto detrás); vacío = texto detrás fantasma |
| `palabras` | `[{word, start, end}]` en segundos (Whisper) |
| `claves` | palabra de acento serif de cada frase; si no hay, la más larga de 6+ letras (frases de 2+ palabras) |
| `maxPalabrasFrase` | 1–4 palabras por golpe |
| `pill` | promesa fija arriba; se retira durante los insertos y los textos detrás |
| `golpes` · `zoomEscala` · `zoomSostener` | zooms: segundos de cada uno (vacío = automático), escala (1,12) y cuánto duran |
| `textosDetras[]` | `texto` (una palabra), `at`, `duracion`, `y` |
| `stickers[]` | `src` PNG con alfa, `at`, `duracion`, `lado` izq/der, `y`, `ancho`, `giro` |
| `emojis[]` | igual que `stickers[]` (`src` = `assets/emojis/<id>.png`) + `emocion` |
| `memes[]` | igual + `src` mp4 (`clientes/<pieza>/memes/<id>.mp4`), `clip` (segundos del archivo; si es menor que `duracion` se repite), `emocion`; `ancho` 220–340 |
| `insertos[]` | `tipo` `captura` / `contador` / `telefono-chat`, `at`, `duracion` y sus campos (`media`, `zonas`, `valor`, `chat.mensajes`) |
| `sfx` | `{activo, nivelDb}` |
| `rostro` | rostro en fracciones del cuadro: lo esquivan stickers y texto fantasma |
| `colores` | `{fondo, texto, acento}`; vacío = marca activa |

## Licencias

Inter (SIL OFL 1.1) e Instrument Serif (SIL OFL 1.1), Google Fonts, cargadas con `@remotion/google-fonts`. SFX: earshot (MIT).
Stickers: el ejemplo usa `public/assets/stickers/ejemplo/` (una estrella y un marcador, dibujados para el ejemplo). Los de cada pieza vienen de tu
biblioteca (`$BIBLIOTECA/stickers/<carpeta>/`, por defecto `./biblioteca`); si usas logos de terceros, que sea en uso
nominativo y con su permiso. Emojis de `public/assets/emojis/`: Fluent Emoji
3D de Microsoft (MIT, github.com/microsoft/fluentui-emoji; índice con emoción y cuándo usarlos en `indice.json`). Memes: de
`$BIBLIOTECA/gifs` (solo `estado: apto`, nunca `descartados`), copiados por pieza con `acento-plan.mjs assets`.
