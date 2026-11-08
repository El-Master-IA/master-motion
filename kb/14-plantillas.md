# 14 · Plantillas replicadas

> Reels, TikToks y Shorts ya editados que se midieron y se volvieron plantilla Remotion con props editables.
> Se replica la técnica (ritmo, transiciones, comportamiento del texto, encuadre), nunca el material del creador.
> Comando: `/replicar <url> [url...]` (`commands/replicar.md`).

## 0. Flujo

1. **Medir** en servidor-casa: `scripts/referentes/procesar.sh urls.txt` baja el video (YouTube, Shorts, Instagram,
   TikTok; Instagram suele pedir `YTDLP_COOKIES=/ruta/cookies.txt`) y, si dura hasta 3 min, corre
   `scripts/referentes/medir.py`: `medicion.json` (cortes exactos, planos, ráfagas de movimiento con forma estimada,
   golpes de audio, % de cortes sobre golpe, bpm) y `tiras/corte_NN.jpg` (±0,5 s a fps completo por corte).
2. **Analizar** con `agents/analista-referencias.md` en modo `receta`: beats mapeados a presets del estudio y la
   lista de props de la plantilla. La receta pasa por Alexander antes de construir.
3. **Construir**: copiar `studio/src/plantillas/molde/` a `plantillas/<id>/`, ajustarla a la receta y registrarla en
   `plantillas/index.ts`. Si un beat pide `nuevo:<Preset>`, ese preset se hace aparte con su still y manifest
   (regla de `kb/13` §5).
4. **Controlar**: `node scripts/verify.mjs` en verde y still lado a lado con la referencia en los mismos cortes.
5. **Catalogar**: ficha en `referentes/fichas/<id>.md` y fila en la tabla de abajo.

## 1. Cómo se usa una plantilla

- En Remotion Studio: carpeta **Plantillas**, cada una en sus formatos (`<id>-vertical`, `-retrato`, `-cuadrado`).
  El panel de props edita textos, segundos por beat, media y colores; la duración se recalcula sola.
- En render: `npx remotion render src/index.ts <id>-vertical out/x.mp4 --props=props.json` (en servidor-casa).
- Media: ruta dentro de `studio/public/` o URL. Vacío deja un panel liso para maquetar sin material.
- Colores vacíos = marca activa (`studio/src/marca/`). Para un cliente: `colores` en las props o su `marca.json`.

## 2. Reglas

- Los tiempos salen de `medicion.json`, no a ojo; la forma del easing se confirma en las tiras.
- Si la referencia rompe `kb/10-anti-look-ia.md` (easing lineal, todo a la vez, texto centrado sin razón), la plantilla
  no lo copia: queda anotado en la ficha.
- Sin footage, música, logos, textos ni fuentes sin licencia del creador. Lo de terceros que se use va a `CREDITOS.md`.

## 3. Catálogo

| Plantilla | Fuente | Formatos | Qué replica | Props |
| --- | --- | --- | --- | --- |
| `Plantilla-Molde` | ninguna (molde base) | 9:16, 4:5, 1:1 | gancho letra a letra, cortes secos, punch-in a mitad de plano, rótulo por máscara abajo a la izquierda | beats (texto, segundos, media, punch), cierre, colores |
| `Plantilla-EditorialRecorte` | 4 TikToks (familia `editorial-recorte`) | 9:16, 4:5 | un objeto recortado por idea sobre cartulina, titular grotesco con palabra de acento en serif itálica, tarjetas de color pleno | beats (objeto/tarjeta/lista/cifra, titular con `*acento*`, media), cierre, variante, colores |
| `Plantilla-CollageImpacto` | 2 TikToks + 1 Short | 9:16, 4:5 | condensada gigante sobre papel con recortes que tocan las letras, caídas a negro al golpe | beats (impacto/frase/objeto/oscuro, texto en tres voces), cierre, variante, colores |
| `Plantilla-ExplicadorObjetos` | 2 TikToks | 9:16, 4:5 | texto cinético sans + serif itálica alternando fondo claro/oscuro con objetos 3D flotando y pills | beats (objeto/lista/cifra, fondo, nota, pill), cierre, variante, colores |
| `Plantilla-SaasUiCristal` | 2 Shorts + 3 TikToks | 9:16, 4:5, 1:1 | una toma continua donde cada idea sale de la anterior: tarjetas de cristal, contador, bento, morph, captura con cursor | escenas (gancho/tarjetas/contador/bento/morph/captura/lista), marca, frase, cta, variante, colores |
| `Plantilla-AntesDespues` | 1 Short + 1 TikTok | 9:16, 4:5 | antes chico y después grande en perspectiva, recorriendo estilos con cortina, rasgado o barrido | antes, estados (estilo, texto, media, entrada), timeline, variante, colores |
| `Plantilla-ShowcaseDispositivo` | 1 Short + 1 TikTok | 9:16, 4:5, 1:1 | pantallas que se suceden al golpe dentro de un teléfono o laptop, render 3D opcional | dispositivo, pantallas (8 tipos, cambio), render3d, marca, frase, variante, colores |
| `Plantilla-TalkingHeadInsertos` | 4 TikToks | 9:16 | presentador con punch-in en golpes, subtítulo con chip de acento, pill fija, capturas y carrusel insertados | media, palabras (Whisper), claves, pill, golpes, insertos, variante, colores |
| `Plantilla-SplitStack` | 1 Short + 1 TikTok + 1 Short | 9:16 | gráficos o B-roll arriba, host abajo, caption en la costura con keywords en color | media, palabras, beats (dato/titular/ui/broll), marcas, cta, variante, colores |
| `Plantilla-TutorialPasos` | YouTube + 1 Short | 9:16, 16:9 | tarjeta PASO N entre secciones, screencast con zoom a región y cursor, resultado con zoom-out | título, pasos (zonas), resultado, voz, palabras, variante, colores |

Cada plantilla trae `README.md` en su carpeta (`studio/src/plantillas/<familia>/`) con props, variantes y un ejemplo
de props para render. Las fichas de los 27 videos de origen están en `referentes/fichas/` (índice en
`referentes/README.md`).

## Fuentes

- Remotion, "Defining a schema for your props": https://www.remotion.dev/docs/schemas (consultado 2026-11-07)
- Remotion, "@remotion/zod-types": https://www.remotion.dev/docs/zod-types (consultado 2026-11-07)
- Remotion, "calculateMetadata()": https://www.remotion.dev/docs/calculate-metadata (consultado 2026-11-07)
- yt-dlp, "Format selection" y "Sorting formats": https://github.com/yt-dlp/yt-dlp#format-selection (consultado 2026-11-07)
- FFmpeg filters, "select, aselect" (detección de escena): https://ffmpeg.org/ffmpeg-filters.html#select_002c-aselect (consultado 2026-11-07)
