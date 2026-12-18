# Catálogo de Master Motion

Generado por `node scripts/catalogo.mjs`. No lo edites a mano: cambia la plantilla o el manifiesto y vuelve a generarlo.

## Plantillas (13)

Una plantilla es una pieza completa a la que se le cambia el contenido por props. Se invoca con
`/mm-plantilla <id>` o con `node scripts/plantilla.mjs <id> --props archivo.json`.

| Plantilla | Para qué | Formatos | Duración de muestra |
|---|---|---|---|
| `Plantilla-Molde` | Un reel corto de frases sobre video o fotos, o como punto de partida para una plantilla nueva. | 9:16, 4:5, 1:1 | 6.2 s |
| `Plantilla-EditorialRecorte` | Explicar una idea en 3 a 6 pasos con objetos o productos recortados: consejos, listas y cifras con look editorial. | 9:16, 4:5 | 16.6 s |
| `Plantilla-CollageImpacto` | Un mensaje fuerte y corto: manifiesto, apertura de campaña o gancho que tiene que frenar el scroll. | 9:16, 4:5 | 17.2 s |
| `Plantilla-ExplicadorObjetos` | Explicar un concepto abstracto con objetos como metáfora, sin persona en cámara. | 9:16, 4:5 | 18.2 s |
| `Plantilla-SaasUiCristal` | Presentar un software o una función: anuncio de producto, lanzamiento o demo de interfaz. | 9:16, 4:5, 1:1 | 21.1 s |
| `Plantilla-AntesDespues` | Mostrar transformaciones: rediseños, ediciones de foto, estilos generados con IA o resultados de un servicio. | 9:16, 4:5 | 11.7 s |
| `Plantilla-ShowcaseDispositivo` | Mostrar una app o una web dentro del dispositivo: recorrido de pantallas o anuncio de app. | 9:16, 4:5, 1:1 | 14 s |
| `Plantilla-TalkingHeadInsertos` | Editar una grabación tuya hablando a cámara, con su transcripción por palabras, sin montarla a mano. | 9:16 | 33.4 s |
| `Plantilla-TalkingHeadAcento` | Editar un crudo tuyo hablando a cámara (con su transcripción por palabras) al estilo de los reels con acento serif: subtítulo de 1–4 palabras, texto detrás, stickers de herramientas y de Bambú, insertos y zooms, con el sonido puesto solo. | 9:16 | 27.8 s |
| `Plantilla-SplitStack` | Una grabación a cámara que necesita datos, titulares o B-roll visibles todo el tiempo. | 9:16 | 27.7 s |
| `Plantilla-TutorialPasos` | Enseñar un proceso en pantalla a partir de una grabación de pantalla y una locución. | 9:16, 16:9 | 34.3 s |
| `Plantilla-GlosarioHibrido` | Las piezas de glosario de El Master IA (formato A): un término, su definición y un ejemplo. | 9:16 | 11.1 s |
| `NotaVertical` | Videos noticiosos verticales de los medios (EcomNoticias y demás) que se arman desde un storyboard con scripts/render-brief.mjs. | 9:16 | 22.4 s |

### Plantilla-Molde

Texto con gancho letra a letra, cortes secos y punch-in sobre tu material, con rótulo abajo a la izquierda.

- **Cuándo usarla:** Un reel corto de frases sobre video o fotos, o como punto de partida para una plantilla nueva.
- **Formatos:** 9:16, 4:5, 1:1 (`Plantilla-Molde-vertical`, `Plantilla-Molde-retrato`, `Plantilla-Molde-cuadrado`)
- **Ejemplo de props:** `catalogo/ejemplos/Plantilla-Molde.json`
- **Origen:** ninguna (molde base)

Campos:

- `beats` · lista de objetos · obligatorio
  - `texto` · texto · obligatorio · 2–5 palabras; la primera línea del beat
  - `segundos` · número · obligatorio
  - `media` · texto · por defecto "" · ruta en public/ o URL; vacío = panel liso
  - `punch` · sí/no · por defecto true · punch-in rápido (3 f, snap) a mitad del plano
- `cierre` · texto · obligatorio · texto del último plano
- `segundosCierre` · número · por defecto 2
- `colores` · objeto · por defecto {}
  - `fondo` · color (hex)
  - `texto` · color (hex)
  - `acento` · color (hex)

### Plantilla-EditorialRecorte

Un objeto recortado por idea sobre cartulina, con titular grotesco y una palabra de acento en serif itálica.

- **Cuándo usarla:** Explicar una idea en 3 a 6 pasos con objetos o productos recortados: consejos, listas y cifras con look editorial.
- **Formatos:** 9:16, 4:5 (`Plantilla-EditorialRecorte-vertical`, `Plantilla-EditorialRecorte-retrato`)
- **Ejemplo de props:** `catalogo/ejemplos/Plantilla-EditorialRecorte.json`
- **Origen:** tiktok-7581551601349954824, tiktok-7622319703679110421, tiktok-7671829994292776200, tiktok-7545813836503289144

Campos:

- `variante` · "gris-script" | "acento-azul" | "noche-amarilla" | "crema-marco" · por defecto "gris-script" · tratamiento medido de cada video de la familia: paleta, ritmo y transición
- `beats` · lista de objetos · obligatorio
  - `tipo` · "objeto" | "tarjeta" | "lista" | "cifra" · por defecto "objeto" · objeto: recorte + titular · tarjeta: color pleno, texto por palabra · lista: viñetas · cifra: contador
  - `apoyo` · texto · por defecto "" · frase chica de apoyo, 3–6 palabras (entra por palabra con blur)
  - `titular` · texto · obligatorio · titular; *palabra* = acento en serif itálica; ' / ' parte la línea
  - `segundos` · número · obligatorio
  - `media` · texto · por defecto "" · recorte PNG con alfa, imagen o video; vacío = objeto de muestra
  - `items` · lista de texto · por defecto [] · solo tipo lista: 2–4 items
  - `cifra` · número · por defecto 0 · solo tipo cifra
  - `sufijo` · texto · por defecto "" · solo tipo cifra: %, x, ' de 10'…
- `cierre` · objeto · obligatorio
  - `texto` · texto · obligatorio · frase final; *palabra* = acento
  - `firma` · texto · por defecto "" · @usuario o marca, chica
  - `logo` · texto · por defecto "" · ruta en public/ o URL; vacío = panel liso
  - `segundos` · número · por defecto 2.2
- `colores` · objeto · por defecto {} · vacío = paleta de la variante
  - `fondo` · color (hex)
  - `texto` · color (hex)
  - `acento` · color (hex)

### Plantilla-CollageImpacto

Tipografía condensada gigante sobre papel, con recortes que tocan las letras y caídas a negro al golpe.

- **Cuándo usarla:** Un mensaje fuerte y corto: manifiesto, apertura de campaña o gancho que tiene que frenar el scroll.
- **Formatos:** 9:16, 4:5 (`Plantilla-CollageImpacto-vertical`, `Plantilla-CollageImpacto-retrato`)
- **Ejemplo de props:** `catalogo/ejemplos/Plantilla-CollageImpacto.json`
- **Origen:** tiktok-7600179656922385685, tiktok-7684823088906636562, C-yZlQXN3rQ

Campos:

- `variante` · "crema-rojo" | "papel-tinta" | "gris-objeto" · por defecto "crema-rojo" · tratamiento medido de cada video de la familia: paleta, ritmo y transición
- `beats` · lista de objetos · obligatorio
  - `tipo` · "impacto" | "frase" | "objeto" | "oscuro" · por defecto "frase" · impacto: palabra que llena el ancho · frase: 1–3 niveles · objeto: recorte protagonista · oscuro: foto de fondo
  - `texto` · texto · obligatorio · ' / ' parte la línea; *idea* = condensada grande; _énfasis_ = serif itálica; el resto, conector chico
  - `segundos` · número · obligatorio
  - `recorte` · texto · por defecto "" · PNG con alfa (objeto que toca las letras); vacío = sin objeto o pieza de muestra
  - `imagen` · texto · por defecto "" · foto o video: fondo de la escena oscura o tarjeta que se parte (gris-objeto)
  - `golpe` · sí/no · por defecto false · caída a negro (o flash de acento) de 4 f al entrar, sobre el golpe
- `cierre` · objeto · obligatorio
  - `texto` · texto · obligatorio · mismo formato que los beats
  - `firma` · texto · por defecto ""
  - `recorte` · texto · por defecto "" · ruta en public/ o URL; vacío = panel liso
  - `segundos` · número · por defecto 2.8
- `colores` · objeto · por defecto {} · fondo = papel, texto = tinta, acento = color de la idea; vacío = paleta de la variante
  - `fondo` · color (hex)
  - `texto` · color (hex)
  - `acento` · color (hex)

### Plantilla-ExplicadorObjetos

Texto cinético sans y serif itálica alternando fondo claro y oscuro, con objetos 3D flotando y pills.

- **Cuándo usarla:** Explicar un concepto abstracto con objetos como metáfora, sin persona en cámara.
- **Formatos:** 9:16, 4:5 (`Plantilla-ExplicadorObjetos-vertical`, `Plantilla-ExplicadorObjetos-retrato`)
- **Ejemplo de props:** `catalogo/ejemplos/Plantilla-ExplicadorObjetos.json`
- **Origen:** tiktok-7660733665353272583, tiktok-7560567761760505110

Campos:

- `variante` · "lavanda-contraste" | "calido-ventana" · por defecto "lavanda-contraste" · tratamiento medido de cada video de la familia: paleta, ritmo y transición
- `beats` · lista de objetos · obligatorio
  - `tipo` · "objeto" | "lista" | "cifra" · por defecto "objeto" · objeto: recorte 3D + texto · lista: pills numeradas · cifra: contador + pill
  - `fondo` · "claro" | "oscuro" · por defecto "claro" · alternar claro/oscuro marca el giro del argumento
  - `texto` · texto · obligatorio · 1–3 niveles separados por ' / '; *palabra* = serif itálica de acento
  - `nota` · texto · por defecto "" · línea chica bajo el objeto; *palabra* lleva el resaltador
  - `segundos` · número · obligatorio
  - `media` · texto · por defecto "" · objeto 3D (PNG con alfa), imagen o video; vacío = objeto de muestra
  - `items` · lista de texto · por defecto [] · solo lista: 2–5 items
  - `cifra` · número · por defecto 0 · solo cifra
  - `sufijo` · texto · por defecto "" · solo cifra: palabra en serif itálica bajo el número
  - `pill` · texto · por defecto "" · solo cifra: número + etiqueta, p. ej. '02 meses'
- `cierre` · objeto · obligatorio
  - `texto` · texto · obligatorio
  - `firma` · texto · por defecto ""
  - `media` · texto · por defecto "" · ruta en public/ o URL; vacío = panel liso
  - `segundos` · número · por defecto 2.8
- `colores` · objeto · por defecto {} · fondo = escena clara, texto = tinta, acento = resaltador/acento; vacío = paleta de la variante
  - `fondo` · color (hex)
  - `texto` · color (hex)
  - `acento` · color (hex)

### Plantilla-SaasUiCristal

Una toma continua donde cada idea sale de la anterior: tarjetas de cristal, contador, bento, morph y captura con cursor.

- **Cuándo usarla:** Presentar un software o una función: anuncio de producto, lanzamiento o demo de interfaz.
- **Formatos:** 9:16, 4:5, 1:1 (`Plantilla-SaasUiCristal-vertical`, `Plantilla-SaasUiCristal-retrato`, `Plantilla-SaasUiCristal-cuadrado`)
- **Ejemplo de props:** `catalogo/ejemplos/Plantilla-SaasUiCristal.json`
- **Origen:** saas-ui-cristal: lpFv-bB-RuM, tiktok-7521798862521060630, tiktok-7613879612723957012, tiktok-7698861538307788033, DryieyoUmLc

Campos:

- `variante` · "noche-cristal" | "bento-inclinado" | "morph-claro" | "pasos-carbon" | "hoja-cursor" · por defecto "noche-cristal" · una por video de origen: paleta, tratamiento de tarjetas y tipo de transición
- `escenas` · lista de objetos · obligatorio
  - `tipo` · "gancho" | "tarjetas" | "contador" | "bento" | "morph" | "captura" | "lista" · obligatorio
  - `titulo` · texto · obligatorio · rótulo de la escena (en contador: etiqueta de la cifra)
  - `items` · lista de texto · por defecto [] · gancho: palabras · tarjetas/bento: «etiqueta|valor» · morph: pasos · captura: textos del cursor · lista: «acción|hora» · contador: [palabra clave]
  - `desde` · número · por defecto 0 · contador: valor inicial
  - `hasta` · número · por defecto 0 · contador: valor final
  - `media` · texto · por defecto "" · captura: pantalla o video del producto; vacío = interfaz de muestra
  - `segundos` · número · obligatorio
- `marca` · texto · obligatorio · wordmark del cierre
- `frase` · texto · obligatorio · frase bajo el wordmark
- `cta` · texto · por defecto "" · CTA que el cursor señala en el cierre; vacío = sin CTA
- `segundosCierre` · número · por defecto 3
- `colores` · objeto · por defecto {}
  - `fondo` · color (hex)
  - `texto` · color (hex)
  - `acento` · color (hex)

### Plantilla-AntesDespues

El antes chico y el después grande en perspectiva, recorriendo varios resultados con cortina, rasgado o barrido.

- **Cuándo usarla:** Mostrar transformaciones: rediseños, ediciones de foto, estilos generados con IA o resultados de un servicio.
- **Formatos:** 9:16, 4:5 (`Plantilla-AntesDespues-vertical`, `Plantilla-AntesDespues-retrato`)
- **Ejemplo de props:** `catalogo/ejemplos/Plantilla-AntesDespues.json`
- **Origen:** antes-despues: MoVlt-ptxIk, tiktok-7519674033076571397

Campos:

- `variante` · "tarjetas-perspectiva" | "escenario-timeline" · por defecto "tarjetas-perspectiva" · layout, paleta y ritmo de cada video de origen
- `antes` · texto · por defecto "" · clip crudo del cliente (panel chico)
- `etiquetaAntes` · texto · por defecto "Antes"
- `etiquetaDespues` · texto · por defecto "Después"
- `estados` · lista de objetos · obligatorio
  - `estilo` · "video" | "papel" | "color" | "reticula" | "periodico" | "crema" | "dato" · obligatorio · tratamiento del panel grande; usar 2–3 por pieza (AI-14)
  - `texto` · texto · obligatorio · frase; en escenario-timeline, varias frases separadas por « / »
  - `clave` · texto · por defecto "" · palabra resaltada (acento); vacío = ninguna
  - `media` · texto · por defecto "" · clip o imagen de este estado; vacío = el clip de «antes»
  - `segundos` · número · obligatorio
  - `entrada` · "corte" | "cortina" | "rasgado" | "barrido" · por defecto "corte"
- `timeline` · objeto · por defecto {"etiqueta":"Línea de tiempo","media":""} · solo escenario-timeline: captura propia del timeline; vacío = pistas de muestra
  - `etiqueta` · texto · por defecto "Línea de tiempo"
  - `media` · texto · por defecto "" · ruta en public/ o URL; vacío = panel liso
- `colores` · objeto · por defecto {}
  - `fondo` · color (hex)
  - `texto` · color (hex)
  - `acento` · color (hex)

### Plantilla-ShowcaseDispositivo

Pantallas que se suceden al golpe dentro de un teléfono o una laptop, con render 3D opcional.

- **Cuándo usarla:** Mostrar una app o una web dentro del dispositivo: recorrido de pantallas o anuncio de app.
- **Formatos:** 9:16, 4:5, 1:1 (`Plantilla-ShowcaseDispositivo-vertical`, `Plantilla-ShowcaseDispositivo-retrato`, `Plantilla-ShowcaseDispositivo-cuadrado`)
- **Ejemplo de props:** `catalogo/ejemplos/Plantilla-ShowcaseDispositivo.json`
- **Origen:** showcase-dispositivo: DiH9Pek312c, tiktok-7693603336481803542

Campos:

- `variante` · "telefono-3d" | "laptop-catalogo" · por defecto "telefono-3d" · dispositivo, paleta, cámara y golpes de cada video de origen
- `dispositivo` · "auto" | "telefono" | "laptop" · por defecto "auto" · auto = el de la variante
- `pantallas` · lista de objetos · obligatorio
  - `tipo` · "inicio" | "bloqueo" | "media" | "mapa" | "titular" | "rejilla" | "eco" | "datos" · obligatorio
  - `texto` · texto · por defecto "" · titular, hora del bloqueo, rótulo del mapa o de los datos
  - `subtexto` · texto · por defecto ""
  - `items` · lista de texto · por defecto [] · bloqueo: notificaciones · datos: etiquetas de barras
  - `numero` · número · por defecto 0 · datos: cifra final (se muestra con signo y %)
  - `media` · texto · por defecto "" · captura o video de la app del cliente; si hay, ocupa la pantalla
  - `segundos` · número · obligatorio
  - `encuadre` · "dispositivo" | "pantalla" | "inclinado" · por defecto "dispositivo" · cámara: dispositivo entero, pegada a la pantalla o inclinada
  - `cambio` · "fundido" | "empuje" | "flash" | "tinta" | "bloques" · por defecto "fundido" · cómo entra esta pantalla sobre la anterior
- `marca` · texto · obligatorio · wordmark del splash final
- `frase` · texto · por defecto ""
- `render3d` · texto · por defecto "" · video con alfa del dispositivo entrando (Blender); vacío = vuelo del dispositivo dibujado
- `segundosCierre` · número · por defecto 2.6
- `colores` · objeto · por defecto {}
  - `fondo` · color (hex)
  - `texto` · color (hex)
  - `acento` · color (hex)

### Plantilla-TalkingHeadInsertos

Presentador a cámara con punch-in en los golpes, subtítulo con chip de acento, pill fija y capturas insertadas.

- **Cuándo usarla:** Editar una grabación tuya hablando a cámara, con su transcripción por palabras, sin montarla a mano.
- **Formatos:** 9:16 (`Plantilla-TalkingHeadInsertos-vertical`)
- **Ejemplo de props:** `catalogo/ejemplos/Plantilla-TalkingHeadInsertos.json`
- **Origen:** referentes/lote-2026-11-08.md · talking-head-insertos (tiktok-7701672067120368948, tiktok-7702620779518643478, tiktok-7698456660611796231, tiktok-7690371798784871701)

Campos:

- `variante` · "pantalla-pasos" | "insertos-pecho" | "pill-fija" | "cortes-rapidos" · obligatorio · pantalla-pasos=7701672067120368948 · insertos-pecho=7702620779518643478 · pill-fija=7698456660611796231 · cortes-rapidos=7690371798784871701
- `media` · texto · por defecto "" · video del presentador, con su voz; vacío = silueta
- `palabras` · lista de objetos · obligatorio · palabras de Whisper en segundos: [{word, start, end}]
  - `word` · texto · obligatorio
  - `start` · número · obligatorio
  - `end` · número · obligatorio
- `claves` · lista de texto · por defecto [] · palabras que van en chip (sin tildes da igual)
- `pill` · texto · por defecto "" · promesa fija arriba (3–4 palabras); vacío = sin pill
- `golpes` · lista de número · por defecto [] · segundos de los punch-in; alternan cerrado/abierto
- `insertos` · lista de objetos · por defecto []
  - `tipo` · "captura" | "carrusel" · obligatorio
  - `at` · número · obligatorio · segundo en que entra
  - `duracion` · número · obligatorio
  - `media` · texto · por defecto "" · captura o grabación de pantalla (solo tipo captura)
  - `titulo` · texto · por defecto "" · captura: texto del chip de paso · carrusel: cabecera de la sección
  - `paso` · número · por defecto 0 · número del chip de paso; 0 = sin chip
  - `zonas` · lista de objetos · por defecto []
  - `tarjetas` · lista de texto · por defecto [] · solo carrusel: título de cada tarjeta
- `segundosCola` · número · por defecto 1.2
- `colores` · objeto · por defecto {}
  - `fondo` · color (hex)
  - `texto` · color (hex)
  - `acento` · color (hex)

### Plantilla-TalkingHeadAcento

Alexander a cámara con subtítulo de acento serif lima, palabra gigante detrás de la persona, stickers troquelados, video que se encoge a teléfono con chat y zooms secos, con un efecto de sonido en cada evento.

- **Cuándo usarla:** Editar un crudo tuyo hablando a cámara (con su transcripción por palabras) al estilo de los reels con acento serif: subtítulo de 1–4 palabras, texto detrás, stickers de herramientas y de Bambú, insertos y zooms, con el sonido puesto solo.
- **Formatos:** 9:16 (`Plantilla-TalkingHeadAcento-vertical`)
- **Ejemplo de props:** `catalogo/ejemplos/Plantilla-TalkingHeadAcento.json`
- **Origen:** referentes/fichas/Plantilla-TalkingHeadAcento.md · 3 reels de referencia medidos (R1, R2, R3)

Campos:

- `media` · texto · por defecto "" · video del presentador CON su voz (suena); vacío = silueta de maqueta
- `matte` · texto · por defecto "" · carpeta en public/ con las máscaras PNG de la persona (scripts/matte-persona.py): un PNG por cuadro, NNNNNN.png (número de cuadro de la pieza), con alfa 1 donde NO hay persona. El texto detrás se recorta con ellas y la persona sale del MISMO video base, así el color no cambia. Vacío = sin recorte: el texto detrás va fantasma y esquiva el rostro
- `palabras` · lista de objetos · obligatorio · palabras de Whisper en segundos: [{word, start, end}]
  - `word` · texto · obligatorio
  - `start` · número · obligatorio
  - `end` · número · obligatorio
- `claves` · lista de texto · por defecto [] · palabra de acento serif de cada frase (una por frase). Si la frase no tiene ninguna, se usa la más larga de 6+ letras
- `maxPalabrasFrase` · número · por defecto 4 · palabras por golpe de subtítulo (1–4)
- `pill` · texto · por defecto "" · promesa fija arriba (3–4 palabras); vacío = sin pill
- `golpes` · lista de número · por defecto [] · segundos de cada zoom in seco; vacío = automático sobre las claves, uno cada 4–7 s. Cada zoom vuelve solo (zoomSostener)
- `zoomEscala` · número · por defecto 1.12 · escala del zoom in (≈1,12 en el género)
- `zoomSostener` · número · por defecto 2.2 · segundos que dura cada zoom antes de volver al plano abierto
- `textosDetras` · lista de objetos · por defecto []
  - `texto` · texto · obligatorio · UNA palabra clave de la frase, se pone en mayúsculas
  - `at` · número · obligatorio · segundo en que cae
  - `duracion` · número · por defecto 2.4
  - `y` · número · por defecto 0.27 · centro vertical en fracción del alto: entre la barra de la app y la cabeza
- `stickers` · lista de objetos · por defecto [] · máx. 6 por video, 1 cada ~4 s, siempre a un lado y fuera del rostro y de la columna de iconos de IG
  - `src` · texto · obligatorio · PNG con alfa en public/ o URL: logo 3D, Bambú o panda (assets/stickers/…)
  - `at` · número · obligatorio · segundo en que entra
  - `duracion` · número · por defecto 2.4 · segundos en pantalla
  - `lado` · "izq" | "der" · por defecto "izq" · siempre a un lado: nunca centro, nunca sobre el rostro
  - `y` · número · por defecto 0.6 · centro vertical en fracción del alto (0,3–0,8)
  - `ancho` · número · por defecto 250 · px sobre 1080
  - `giro` · número · grados; vacío = −3° a la izquierda, +3° a la derecha
- `emojis` · lista de objetos · por defecto [] · emojis estilo sticker (troquel lima) en momentos de humor, frustración o sorpresa; mismas reglas que los stickers
  - `at` · número · obligatorio · segundo en que entra
  - `duracion` · número · por defecto 2.4 · segundos en pantalla
  - `lado` · "izq" | "der" · por defecto "izq" · siempre a un lado: nunca centro, nunca sobre el rostro
  - `y` · número · por defecto 0.6 · centro vertical en fracción del alto (0,3–0,8)
  - `ancho` · número · por defecto 250 · px sobre 1080
  - `giro` · número · grados; vacío = −3° a la izquierda, +3° a la derecha
  - `src` · texto · obligatorio · PNG con alfa del emoji 3D (assets/emojis/<id>.png) o de Bambú con la emoción
  - `emocion` · texto · por defecto "" · humor, sorpresa, frustracion… (documenta por qué está aquí)
- `memes` · lista de objetos · por defecto [] · memes de la biblioteca (sin descartados) en un recuadro con troquel lima; mismas reglas que los stickers
  - `at` · número · obligatorio · segundo en que entra
  - `duracion` · número · por defecto 2.4 · segundos en pantalla
  - `lado` · "izq" | "der" · por defecto "izq" · siempre a un lado: nunca centro, nunca sobre el rostro
  - `y` · número · por defecto 0.6 · centro vertical en fracción del alto (0,3–0,8)
  - `ancho` · número · por defecto 300 · px sobre 1080 (el meme va cuadrado)
  - `giro` · número · grados; vacío = −3° a la izquierda, +3° a la derecha
  - `src` · texto · obligatorio · mp4/webm de la biblioteca de memes (assets/memes/<id>.mp4 o clientes/<pieza>/memes/<id>.mp4)
  - `clip` · número · segundos que dura el archivo; si es menor que `duracion` el meme se repite. Vacío = se reproduce una vez
  - `emocion` · texto · por defecto "" · humor, frustracion, sorpresa…
- `insertos` · lista de objetos · por defecto [] · beats de inserto: captura, contador o teléfono con chat
  - `tipo` · "captura" | "contador" | "telefono-chat" · obligatorio · captura = grabación de pantalla a cuadro completo con zoom · contador = cifra que cuenta · telefono-chat = el video se encoge a un teléfono y debajo se escribe un chat
  - `at` · número · obligatorio · segundo en que entra
  - `duracion` · número · obligatorio
  - `titulo` · texto · por defecto "" · captura: texto de la nota inicial · contador: etiqueta bajo la cifra
  - `media` · texto · por defecto "" · solo captura: grabación o captura de pantalla
  - `zonas` · lista de objetos · por defecto [] · solo captura: zonas a las que se acerca la cámara
  - `valor` · número · por defecto 0 · solo contador: cifra final
  - `prefijo` · texto · por defecto "" · solo contador: antes de la cifra, p. ej. US$
  - `sufijo` · texto · por defecto "" · solo contador: después de la cifra, p. ej. % o x
  - `chat` · objeto · por defecto {"titulo":"Asistente","mensajes":[]} · solo telefono-chat
- `sfx` · objeto · por defecto {"activo":true,"nivelDb":0}
  - `activo` · sí/no · por defecto true · false si el sonido se mezcla aparte con scripts/sfx-db/cama.py
  - `nivelDb` · número · por defecto 0 · ajuste global de los efectos en dB (negativo = más bajo bajo la voz)
- `rostro` · objeto · por defecto {"x":0.28,"y":0.16,"w":0.44,"h":0.3} · rostro del presentador en fracciones del cuadro (para esquivarlo con stickers y texto detrás sin matte)
  - `x` · número · obligatorio
  - `y` · número · obligatorio
  - `w` · número · obligatorio
  - `h` · número · obligatorio
- `segundosCola` · número · por defecto 1.2
- `colores` · objeto · por defecto {} · vacío = marca activa (studio/src/marca): fondo #050705, texto #F7FEE7, acento lima #A3E635
  - `fondo` · texto · fondo de los insertos y de la pieza sin media
  - `texto` · texto · texto del subtítulo (blanco cálido de la marca)
  - `acento` · texto · palabra serif, texto detrás, troquel y chips (lima de la marca)

### Plantilla-SplitStack

Pantalla partida: gráficos o B-roll arriba, presentador abajo y el subtítulo en la costura con palabras clave en color.

- **Cuándo usarla:** Una grabación a cámara que necesita datos, titulares o B-roll visibles todo el tiempo.
- **Formatos:** 9:16 (`Plantilla-SplitStack-vertical`)
- **Ejemplo de props:** `catalogo/ejemplos/Plantilla-SplitStack.json`
- **Origen:** referentes/lote-2026-11-08.md · split-stack (7gMbZTdLlxs, tiktok-7697333991984221462, zlOCQxQYnYc)

Campos:

- `variante` · "infografia" | "ai-real" | "ugc-paneles" · obligatorio · infografia=7gMbZTdLlxs · ai-real=tiktok-7697333991984221462 · ugc-paneles=zlOCQxQYnYc
- `media` · texto · por defecto "" · video del presentador (panel de abajo), con su voz
- `palabras` · lista de objetos · obligatorio · palabras de Whisper en segundos: [{word, start, end}]
  - `word` · texto · obligatorio
  - `start` · número · obligatorio
  - `end` · número · obligatorio
- `claves` · lista de texto · por defecto []
- `beats` · lista de objetos · obligatorio
  - `tipo` · "dato" | "titular" | "ui" | "broll" · obligatorio · qué va arriba en este beat
  - `segundos` · número · obligatorio
  - `palabra` · texto · obligatorio · keyword grande en acento (1–3 palabras)
  - `detalle` · texto · por defecto "" · línea chica de apoyo; en titular va en serif itálica
  - `valor` · número · por defecto 0 · solo dato: cifra final
  - `desde` · número · por defecto 0 · solo dato: cifra de arranque
  - `prefijo` · texto · por defecto ""
  - `sufijo` · texto · por defecto ""
  - `media` · texto · por defecto "" · ui: captura · broll: clip o imagen
- `marcas` · lista de texto · por defecto [] · lockup de la barra superior (variante ai-real)
- `etiquetaArriba` · texto · por defecto "IA:"
- `etiquetaAbajo` · texto · por defecto "REAL:"
- `cta` · texto · por defecto "" · pill final (variante ugc-paneles); vacío = sin CTA
- `segundosCola` · número · por defecto 1
- `colores` · objeto · por defecto {}
  - `fondo` · color (hex)
  - `texto` · color (hex)
  - `acento` · color (hex)

### Plantilla-TutorialPasos

Tutorial por pasos: tarjeta PASO N entre secciones, screencast con zoom a la región y cursor, y resultado final.

- **Cuándo usarla:** Enseñar un proceso en pantalla a partir de una grabación de pantalla y una locución.
- **Formatos:** 9:16, 16:9 (`Plantilla-TutorialPasos-vertical`, `Plantilla-TutorialPasos-horizontal`)
- **Ejemplo de props:** `catalogo/ejemplos/Plantilla-TutorialPasos.json`
- **Origen:** referentes/lote-2026-11-08.md · tutorial-pasos (n50KkoucMpU, tHzfsCsWL6M)

Campos:

- `variante` · "pizarra" | "movil" · obligatorio · pizarra=n50KkoucMpU · movil=tHzfsCsWL6M
- `titulo` · lista de texto · obligatorio · líneas del titular de apertura; *palabra* va en serif itálica
- `etiqueta` · texto · por defecto "Tutorial"
- `segundosIntro` · número · por defecto 2.6
- `segundosTarjeta` · número · por defecto 2
- `pasos` · lista de objetos · obligatorio
  - `titulo` · texto · obligatorio · 2–5 palabras: va en la tarjeta y en el chip
  - `segundos` · número · obligatorio · largo del screencast del paso
  - `media` · texto · por defecto "" · grabación de pantalla del paso
  - `zonas` · lista de objetos · por defecto []
- `resultado` · objeto · obligatorio
  - `media` · texto · por defecto "" · ruta en public/ o URL; vacío = panel liso
  - `texto` · texto · obligatorio
  - `segundos` · número · obligatorio
- `voz` · texto · por defecto "" · voz en off (mp3/wav/m4a); vacío = sin audio
- `palabras` · lista de objetos · obligatorio · palabras de Whisper en segundos: [{word, start, end}]
  - `word` · texto · obligatorio
  - `start` · número · obligatorio
  - `end` · número · obligatorio
- `claves` · lista de texto · por defecto []
- `colores` · objeto · por defecto {}
  - `fondo` · color (hex)
  - `texto` · color (hex)
  - `acento` · color (hex)

### Plantilla-GlosarioHibrido

Glosario de un término con Alexander a cámara y tomas de Bambú, sobre la marca del Máster IA.

- **Cuándo usarla:** Las piezas de glosario de El Master IA (formato A): un término, su definición y un ejemplo.
- **Formatos:** 9:16 (`Plantilla-GlosarioHibrido-vertical`)
- **Ejemplo de props:** `catalogo/ejemplos/Plantilla-GlosarioHibrido.json`
- **Origen:** masterplan/formato.md (Formato A, D-014) y DESIGN.md · Componentes base de video

Campos:

- `marca` · objeto · obligatorio
  - `fondo` · texto · obligatorio · fondo liso
  - `texto` · texto · obligatorio · texto y subtítulos de Alexander (blanco)
  - `acento` · texto · obligatorio · lima: lo que habla Bambú
  - `acentoClaro` · texto · obligatorio · placa de Bambú
  - `acentoProfundo` · texto · obligatorio · énfasis sobre claro
  - `sombraCalida` · texto · obligatorio · viñeta de dos verdes casi negros
  - `fuentes` · objeto · obligatorio
- `alexander` · texto · por defecto "" · video de Alexander (9:16 ya recortado) en public/ o URL; vacío = fondo liso
- `palabras` · lista de objetos · obligatorio · palabras con tiempos en segundos y quién las dice
  - `word` · texto · obligatorio
  - `start` · número · obligatorio
  - `end` · número · obligatorio
  - `quien` · "alexander" | "bambu" · obligatorio
- `tomas` · lista de objetos · por defecto []
  - `gesto` · texto · obligatorio · gesto del catálogo (formato.md): entra-saluda, explica, remata…
  - `video` · texto · por defecto "" · clip con alfa (webm/mov) en public/ o URL
  - `imagen` · texto · por defecto "" · imagen fija del panda con alfa: plan B
  - `planB` · sí/no · por defecto false · fuerza la imagen fija aunque haya video
  - `inicio` · número · obligatorio · segundos
  - `fin` · número · obligatorio · segundos
- `duracionS` · número · por defecto 0 · 0 = hasta la última palabra o toma, más 0,4 s

### NotaVertical

Nota noticiosa vertical de un medio: titular, escenas con cifras y locución, sobre la marca del medio.

- **Cuándo usarla:** Videos noticiosos verticales de los medios (EcomNoticias y demás) que se arman desde un storyboard con scripts/render-brief.mjs.
- **Formatos:** 9:16 (`NotaVertical-vertical`)
- **Ejemplo de props:** `catalogo/ejemplos/NotaVertical.json`
- **Origen:** agents/audiovisual-noticias.md

Campos:

- `storyboard` · objeto · obligatorio
  - `version` · 1 · obligatorio
  - `id` · texto · obligatorio
  - `medio` · texto · obligatorio
  - `genero` · "anuncio" | "explainer" · obligatorio
  - `formato` · "datos-tipografico" | "foto-protagonista" | "recorte" | "collage" | "grafico-animado" · obligatorio
  - `alternativas` · lista de objetos · por defecto []
  - `fuente` · objeto · obligatorio
  - `medios` · lista de cualquiera · por defecto []
  - `voz` · objeto o null · por defecto null
  - `paleta_sfx` · "seca" | "cinetica" | "suave" · obligatorio
  - `variante` · texto · obligatorio
  - `musica` · texto o null · obligatorio
  - `escenas` · lista de cualquiera · obligatorio
- `sitio` · texto · por defecto ""
- `logo` · texto · por defecto ""
- `locucion` · lista de objetos · por defecto []
  - `escena` · número · obligatorio
  - `palabras` · lista de objetos · obligatorio
  - `enfasis` · texto · por defecto ""

## Presets (80)

Un preset es una pieza suelta (un titular, una transición, una anotación) para armar composiciones propias.
Cada uno tiene su escena de muestra `Preset-<Id>-horizontal`.

### Tipografía

| Preset | Qué hace |
|---|---|
| `MaskTitle` | Titular cuyas líneas salen de una máscara |
| `CharCascade` | Texto que entra letra por letra con spring |
| `WordRotator` | Una palabra de la frase que va cambiando |
| `MarkerHighlight` | Resaltador a mano sobre una palabra |
| `ScrambleResolve` | Texto que se descifra hasta quedar legible |
| `StretchRepeater` | Repetición suiza de una palabra estirada |
| `VariableAxisType` | Fuente variable con el peso en onda |
| `TextOnPath` | Texto que recorre un trayecto curvo |
| `TextWarp` | Texto deformado en arco u onda |
| `TextTunnel` | Túnel de texto en profundidad |
| `MarqueeRows` | Filas de texto que corren en sentidos opuestos |
| `BlurStack` | Pila de líneas donde solo una queda nítida |
| `TypeSandwich` | Un objeto metido entre dos capas de titular |
| `TextoDetras` | Palabra gigante entre el fondo y la persona recortada |

### Datos

| Preset | Qué hace |
|---|---|
| `LineDraw` | Línea o forma que se dibuja |
| `CountUp` | Cifra que cuenta hasta su valor |
| `MapTrace` | Ruta que se traza sobre un mapa editorial |
| `BarRace` | Barras que compiten y se adelantan |
| `UnitGrid` | Proporción en una rejilla de unidades (37 de cada 100) |

### Retención y captions

| Preset | Qué hace |
|---|---|
| `LowerThird` | Rótulo de nombre y cargo |
| `KaraokeCaption` | Subtítulo que se ilumina palabra a palabra |
| `WordWindowCaption` | Subtítulo en ventanas de 1 a 3 palabras |
| `PunchIn` | Golpe de encuadre en cada evento |
| `SpeedLines` | Líneas de velocidad de anime |
| `ImpactFrame` | Cuadro de impacto: flash invertido y temblor |
| `ChipCaption` | Subtítulo con la palabra clave en un chip de color |
| `Pill` | Etiqueta fija en forma de pastilla |
| `SerifAccentCaption` | Subtítulo en sans bold con una palabra clave en serif itálica de acento |

### Forma, cámara y 3D

| Preset | Qué hace |
|---|---|
| `CameraRig` | Cámara viva: deriva, empuje y mano |
| `Parallax` | Planos que se mueven a distinta velocidad |
| `DepthCards` | Tarjetas apiladas con profundidad |
| `LogoSting` | Cierre de logo |
| `BlenderLayer` | Render 3D de Blender con alfa como capa |
| `ShapeMorph` | Una forma que se convierte en otra |
| `GooeyMerge` | Formas que se funden como gotas |
| `IsoScene` | Diagrama isométrico que se arma |
| `CutoutObject` | Objeto recortado que cae al papel con su sombra |
| `StickerTroquel` | Logo o mascota con troquel de color, sombra y giro leve que entra con pop |
| `MemeTroquel` | Meme o GIF en recuadro con troquel de color, sombra y giro leve que entra con pop |

### Transiciones

| Preset | Qué hace |
|---|---|
| `SplitReveal` | La escena se abre en dos y revela la siguiente |
| `Whip` | Barrido rápido de cámara |
| `ZoomThrough` | Zoom que atraviesa hacia la siguiente escena |
| `MaskWipe` | Barrido por máscara |
| `NoiseBlocks` | Bloques de ruido que tapan y destapan |
| `ClockWipe` | Barrido de reloj con spring |
| `LightLeak` | Fuga de luz entre escenas |

### Texturas y estilos

| Preset | Qué hace |
|---|---|
| `GlitchHit` | Glitch corto de acento |
| `LottieLayer` | Animación de After Effects exportada con Bodymovin |
| `Look` | Acabado de la pieza: grano, viñeta, temperatura y tonos |
| `BoilLine` | Trazo que hierve como dibujado a mano |
| `RisoLayer` | Risografía con fuera de registro |
| `BayerDither` | Trama de un bit (dither) |
| `PaperTear` | Papel que se arranca para revelar |
| `SliceDisplace` | Imagen cortada en franjas que se desplazan |
| `GradientFlow` | Fondo de color que fluye despacio |

### Renders de servidor

| Preset | Qué hace |
|---|---|
| `DeviceOrbit` | Grabación real dentro de un teléfono 3D que orbita |
| `ClayRebote` | Plastilina con squash & stretch |
| `Datamosh` | Datamosh real entre dos tomas |

### Interfaz y producto

| Preset | Qué hace |
|---|---|
| `Cursor` | Cursor que viaja y hace clic |
| `ScreenFrame` | Captura de pantalla con zoom a una región |
| `BentoGrid` | Rejilla bento que se arma por celdas |
| `CardMorph` | Tarjeta que se transforma en otra |
| `CardCarousel` | Carrusel de tarjetas |
| `BeforeAfter` | Comparación antes y después con cortina |
| `SplitStack` | Pantalla partida: gráfico arriba, presentador abajo |
| `VideoToPhone` | El video se encoge a un teléfono arriba y vuelve a cuadro completo |
| `ChatMock` | Tarjeta de chat que se escribe sola, con caja de tecleo y burbujas |

### Anotación

| Preset | Qué hace |
|---|---|
| `Trazo` | Línea que se dibuja como a mano, base del kit |
| `Circulo` | Círculo de resalte alrededor de algo |
| `Recuadro` | Recuadro dibujado alrededor de una zona |
| `Flecha` | Flecha curva entre dos puntos |
| `Subrayado` | Subrayado simple o doble |
| `Tachado` | Tachado de una palabra |
| `Callout` | Punto, línea guía y rótulo que nombra algo |
| `Nodo` | Cajas y conectores de un diagrama que se construye |
| `AnilloPunteado` | Anillo punteado que marca una zona |
| `Llave` | Llave que agrupa varios elementos con su rótulo |
| `DatoCallout` | Cifra grande que sale de un punto del objeto |
| `PasoTracker` | Lista de pasos que lleva la cuenta |
| `Lupa` | Lupa que amplía una zona en un recuadro |

