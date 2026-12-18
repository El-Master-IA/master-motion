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

<!-- catalogo:plantillas -->
| Plantilla | Para qué | Formatos | Qué hace |
| --- | --- | --- | --- |
| `Plantilla-Molde` | Un reel corto de frases sobre video o fotos, o como punto de partida para una plantilla nueva. | 9:16, 4:5, 1:1 | Texto con gancho letra a letra, cortes secos y punch-in sobre tu material, con rótulo abajo a la izquierda. |
| `Plantilla-EditorialRecorte` | Explicar una idea en 3 a 6 pasos con objetos o productos recortados: consejos, listas y cifras con look editorial. | 9:16, 4:5 | Un objeto recortado por idea sobre cartulina, con titular grotesco y una palabra de acento en serif itálica. |
| `Plantilla-CollageImpacto` | Un mensaje fuerte y corto: manifiesto, apertura de campaña o gancho que tiene que frenar el scroll. | 9:16, 4:5 | Tipografía condensada gigante sobre papel, con recortes que tocan las letras y caídas a negro al golpe. |
| `Plantilla-ExplicadorObjetos` | Explicar un concepto abstracto con objetos como metáfora, sin persona en cámara. | 9:16, 4:5 | Texto cinético sans y serif itálica alternando fondo claro y oscuro, con objetos 3D flotando y pills. |
| `Plantilla-SaasUiCristal` | Presentar un software o una función: anuncio de producto, lanzamiento o demo de interfaz. | 9:16, 4:5, 1:1 | Una toma continua donde cada idea sale de la anterior: tarjetas de cristal, contador, bento, morph y captura con cursor. |
| `Plantilla-AntesDespues` | Mostrar transformaciones: rediseños, ediciones de foto, estilos generados con IA o resultados de un servicio. | 9:16, 4:5 | El antes chico y el después grande en perspectiva, recorriendo varios resultados con cortina, rasgado o barrido. |
| `Plantilla-ShowcaseDispositivo` | Mostrar una app o una web dentro del dispositivo: recorrido de pantallas o anuncio de app. | 9:16, 4:5, 1:1 | Pantallas que se suceden al golpe dentro de un teléfono o una laptop, con render 3D opcional. |
| `Plantilla-TalkingHeadInsertos` | Editar una grabación tuya hablando a cámara, con su transcripción por palabras, sin montarla a mano. | 9:16 | Presentador a cámara con punch-in en los golpes, subtítulo con chip de acento, pill fija y capturas insertadas. |
| `Plantilla-TalkingHeadAcento` | Editar un crudo tuyo hablando a cámara (con su transcripción por palabras) al estilo de los reels con acento serif: subtítulo de 1–4 palabras, texto detrás, stickers de herramientas y de Bambú, insertos y zooms, con el sonido puesto solo. | 9:16 | Alexander a cámara con subtítulo de acento serif lima, palabra gigante detrás de la persona, stickers troquelados, video que se encoge a teléfono con chat y zooms secos, con un efecto de sonido en cada evento. |
| `Plantilla-SplitStack` | Una grabación a cámara que necesita datos, titulares o B-roll visibles todo el tiempo. | 9:16 | Pantalla partida: gráficos o B-roll arriba, presentador abajo y el subtítulo en la costura con palabras clave en color. |
| `Plantilla-TutorialPasos` | Enseñar un proceso en pantalla a partir de una grabación de pantalla y una locución. | 9:16, 16:9 | Tutorial por pasos: tarjeta PASO N entre secciones, screencast con zoom a la región y cursor, y resultado final. |
| `Plantilla-GlosarioHibrido` | Las piezas de glosario de El Master IA (formato A): un término, su definición y un ejemplo. | 9:16 | Glosario de un término con Alexander a cámara y tomas de Bambú, sobre la marca del Máster IA. |
| `NotaVertical` | Videos noticiosos verticales de los medios (EcomNoticias y demás) que se arman desde un storyboard con scripts/render-brief.mjs. | 9:16 | Nota noticiosa vertical de un medio: titular, escenas con cifras y locución, sobre la marca del medio. |
| `Plantilla-ClipClase` | Recortes de 30 a 90 s de una clase o transmisión con pantalla compartida, para Reels, TikTok, Shorts y LinkedIn. | 9:16 | Clip vertical de una clase en vivo: gancho arriba, pantalla reencuadrada con la cara en PiP, subtítulos por palabra y cierre de marca. |
| `Plantilla-ClipClaseB` | Prueba A/B de motion de los clips de clase: mismos props que Plantilla-ClipClase. | 9:16 | Clip de clase inmersivo: la pantalla llena el cuadro, cara en placa y subtítulos grandes en placa. |
| `Plantilla-ClipClaseC` | Prueba A/B de motion de los clips de clase: mismos props que Plantilla-ClipClase. | 9:16 | Clip de clase kinético: punch-in en las cifras, reencuadre cada 3 s y palabra activa gigante. |
| `Plantilla-ClipClaseD` | Prueba A/B de motion de los clips de clase: mismos props que Plantilla-ClipClase. | 9:16 | Clip de clase editorial: pantalla en tarjeta, cara con subtítulos al lado y rótulo de serie. |
| `Plantilla-Pizarra` | Recortes de 20 a 90 s de una clase o charla donde la pantalla compartida no aporta y conviene explicar con diagramas, metáforas dibujadas, tachados y cifras. | 9:16 | Clip vertical de una clase: pizarra blanca donde se dibuja a mano lo que se dice, sincronizado a la palabra, con la cara en un círculo, subtítulos en tinta y cierre de marca. |
| `Plantilla-Pizarra3D` | Recortes de 20 a 90 s de una clase donde la idea es física o espacial (construir, cambiar, comparar dos versiones, ordenar una estructura) y conviene verla armarse y romperse en 3D, sincronizada a la palabra. | 9:16 | Clip vertical de una clase explicado en una maqueta 3D de papel: piezas que se construyen y se destruyen, cámara que orbita y sube a cenital, pantalla dividida, rótulos a mano anclados al mundo, karaoke, cara en círculo y cierre de marca. |
| `Plantilla-Personajes` | Recortes de 20 a 90 s de una clase que cuentan una historia o una metáfora con personas (cliente y proveedor, antes y después, error y arreglo) y conviene actuarla en vez de diagramarla. | 9:16 | Clip vertical de una clase actuado por dos personajes vectoriales articulados (Bambú y El Máster) con biblioteca de poses, utilería que se arma y se derrumba, cámara 2D con paneos y cortes, cara en círculo, subtítulos karaoke y cierre de marca. |
| `Plantilla-Portada` | Siempre que se publique un reel de Pizarra, Personajes o Pizarra3D: se renderiza con `remotion still` y se sube como portada. | 9:16 | Portada fija 1080×1920 de un reel: titular grande con la palabra clave resaltada en lima, visual del formato (viñeta de Pizarra, Bambú y El Máster en pose, o la maqueta de Pizarra3D) y firma chica, todo dentro del recorte 3:4 del perfil. |
| `Plantilla-Terminal` | Recortes de 20 a 90 s donde el profesor le dicta o le explica algo a Claude Code (prompts, flujos, divisiones en pasos) y conviene mostrar la conversación en vez de la pantalla compartida. | 9:16 | Clip vertical de una clase convertido en una sesión de terminal de marca: lo que se dice se teclea como prompt y Claude responde con pasos, checks, archivos y barras, con punch-in y pantalla partida en los golpes. |
| `Plantilla-RecapEvento` | Resumir un evento, charla o lanzamiento en 9:16 a partir de clips propios y una voz en off ya grabada. | 9:16 | Recap vertical de un evento con voz en off: clips y fotos a pantalla completa, subtítulos por palabra, título, rótulo, claves en placa y cierre de marca. |
| `Plantilla-PresentacionBambu` | Presentar una mascota o personaje de marca en Instagram con tomas con alfa (o imágenes fijas de plan B). | 9:16 | Reel vertical donde el panda Bambú se presenta: caja héroe con sus tomas, planos de texto entre tomas, cuenta y cierre. |
<!-- /catalogo:plantillas -->

El detalle de cada plantilla (campos, ejemplo de props y miniatura) está en `catalogo/CATALOGO.md` y en
`catalogo/index.html`; ambos, como esta tabla, los genera `node scripts/catalogo.mjs`.

Cada plantilla trae `README.md` en su carpeta (`studio/src/plantillas/<familia>/`) con props, variantes y un ejemplo
de props para render. Las fichas de los 27 videos de origen están en `referentes/fichas/` (índice en
`referentes/README.md`).

## Fuentes

- Remotion, "Defining a schema for your props": https://www.remotion.dev/docs/schemas (consultado 2026-11-07)
- Remotion, "@remotion/zod-types": https://www.remotion.dev/docs/zod-types (consultado 2026-11-07)
- Remotion, "calculateMetadata()": https://www.remotion.dev/docs/calculate-metadata (consultado 2026-11-07)
- yt-dlp, "Format selection" y "Sorting formats": https://github.com/yt-dlp/yt-dlp#format-selection (consultado 2026-11-07)
- FFmpeg filters, "select, aselect" (detección de escena): https://ffmpeg.org/ffmpeg-filters.html#select_002c-aselect (consultado 2026-11-07)
