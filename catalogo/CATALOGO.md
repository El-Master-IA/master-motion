# Catálogo de Master Motion

Generado por `node scripts/catalogo.mjs`. No lo edites a mano: cambia la plantilla o el manifiesto y vuelve a generarlo.

## Plantillas (24)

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
| `Plantilla-ClipClase` | Recortes de 30 a 90 s de una clase o transmisión con pantalla compartida, para Reels, TikTok, Shorts y LinkedIn. | 9:16 | 12.6 s |
| `Plantilla-ClipClaseB` | Prueba A/B de motion de los clips de clase: mismos props que Plantilla-ClipClase. | 9:16 | 12.5 s |
| `Plantilla-ClipClaseC` | Prueba A/B de motion de los clips de clase: mismos props que Plantilla-ClipClase. | 9:16 | 12.5 s |
| `Plantilla-ClipClaseD` | Prueba A/B de motion de los clips de clase: mismos props que Plantilla-ClipClase. | 9:16 | 12.5 s |
| `Plantilla-Pizarra` | Recortes de 20 a 90 s de una clase o charla donde la pantalla compartida no aporta y conviene explicar con diagramas, metáforas dibujadas, tachados y cifras. | 9:16 | 12.6 s |
| `Plantilla-Pizarra3D` | Recortes de 20 a 90 s de una clase donde la idea es física o espacial (construir, cambiar, comparar dos versiones, ordenar una estructura) y conviene verla armarse y romperse en 3D, sincronizada a la palabra. | 9:16 | 12.6 s |
| `Plantilla-Personajes` | Recortes de 20 a 90 s de una clase que cuentan una historia o una metáfora con personas (cliente y proveedor, antes y después, error y arreglo) y conviene actuarla en vez de diagramarla. | 9:16 | 12.6 s |
| `Plantilla-Portada` | Siempre que se publique un reel de Pizarra, Personajes o Pizarra3D: se renderiza con `remotion still` y se sube como portada. | 9:16 | 13.4 s |
| `Plantilla-Terminal` | Recortes de 20 a 90 s donde el profesor le dicta o le explica algo a Claude Code (prompts, flujos, divisiones en pasos) y conviene mostrar la conversación en vez de la pantalla compartida. | 9:16 | 12.6 s |
| `Plantilla-RecapEvento` | Resumir un evento, charla o lanzamiento en 9:16 a partir de clips propios y una voz en off ya grabada. | 9:16 | 8 s |
| `Plantilla-PresentacionBambu` | Presentar una mascota o personaje de marca en Instagram con tomas con alfa (o imágenes fijas de plan B). | 9:16 | 18 s |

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
- `panel` · texto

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

### Plantilla-ClipClase

Clip vertical de una clase en vivo: gancho arriba, pantalla reencuadrada con la cara en PiP, subtítulos por palabra y cierre de marca.

- **Cuándo usarla:** Recortes de 30 a 90 s de una clase o transmisión con pantalla compartida, para Reels, TikTok, Shorts y LinkedIn.
- **Formatos:** 9:16 (`Plantilla-ClipClase-vertical`)
- **Ejemplo de props:** `catalogo/ejemplos/Plantilla-ClipClase.json`
- **Origen:** remaster-clases/clips_redes.json (clips para redes de clases en vivo)

Campos:

- `video` · texto · por defecto ""
- `voz_f` · número · por defecto 300
- `gancho` · lista de texto · por defecto ["Gancho del clip","en dos líneas"]
- `resaltar` · lista de texto · por defecto []
- `palabras` · lista de objetos · por defecto []
  - `text` · texto · obligatorio
  - `start` · número · obligatorio
  - `end` · número · obligatorio
- `tomas` · lista de objetos · por defecto [{"f":0,"x":760,"y":520,"w":1000}]
  - `f` · número · obligatorio
  - `x` · número · obligatorio
  - `y` · número · obligatorio
  - `w` · número · obligatorio
  - `tapa` · texto
- `pip` · lista de lista de cualquiera · por defecto []
- `congelar` · lista de lista de cualquiera · por defecto []
- `congelar_cara` · lista de lista de cualquiera · por defecto []
- `insertos` · lista de objetos · por defecto []
  - `f` · número · obligatorio
  - `hasta` · número · obligatorio
  - `arriba` · texto · obligatorio
  - `abajo` · texto · obligatorio
  - `resaltar` · lista de texto · por defecto []
  - `cuerpo` · lista de texto · por defecto []
- `fondo_panel` · texto · por defecto "#0B0D0C"
- `cara` · "abajo" | "arriba" · por defecto "abajo"
- `tapa_rect` · lista de cualquiera
- `insertos_lugar` · "abajo" | "arriba" · por defecto "arriba"
- `presentador` · sí/no · por defecto false
- `handle` · texto · por defecto "@elmaster.ia"
- `serie` · texto · por defecto ""

### Plantilla-ClipClaseB

Clip de clase inmersivo: la pantalla llena el cuadro, cara en placa y subtítulos grandes en placa.

- **Cuándo usarla:** Prueba A/B de motion de los clips de clase: mismos props que Plantilla-ClipClase.
- **Formatos:** 9:16 (`Plantilla-ClipClaseB-vertical`)
- **Ejemplo de props:** `catalogo/ejemplos/Plantilla-ClipClaseB.json`
- **Origen:** storyboards/ClipsCDC-AB.md (prueba A/B de motion sobre Plantilla-ClipClase)

Campos:

- `video` · texto · por defecto ""
- `voz_f` · número · por defecto 300
- `gancho` · lista de texto · por defecto ["Gancho del clip","en dos líneas"]
- `resaltar` · lista de texto · por defecto []
- `palabras` · lista de objetos · por defecto []
  - `text` · texto · obligatorio
  - `start` · número · obligatorio
  - `end` · número · obligatorio
- `tomas` · lista de objetos · por defecto [{"f":0,"x":760,"y":520,"w":1000}]
  - `f` · número · obligatorio
  - `x` · número · obligatorio
  - `y` · número · obligatorio
  - `w` · número · obligatorio
  - `tapa` · texto
- `pip` · lista de lista de cualquiera · por defecto []
- `congelar` · lista de lista de cualquiera · por defecto []
- `congelar_cara` · lista de lista de cualquiera · por defecto []
- `insertos` · lista de objetos · por defecto []
  - `f` · número · obligatorio
  - `hasta` · número · obligatorio
  - `arriba` · texto · obligatorio
  - `abajo` · texto · obligatorio
  - `resaltar` · lista de texto · por defecto []
  - `cuerpo` · lista de texto · por defecto []
- `fondo_panel` · texto · por defecto "#0B0D0C"
- `cara` · "abajo" | "arriba" · por defecto "abajo"
- `tapa_rect` · lista de cualquiera
- `insertos_lugar` · "abajo" | "arriba" · por defecto "arriba"
- `presentador` · sí/no · por defecto false
- `handle` · texto · por defecto "@elmaster.ia"
- `serie` · texto · por defecto ""

### Plantilla-ClipClaseC

Clip de clase kinético: punch-in en las cifras, reencuadre cada 3 s y palabra activa gigante.

- **Cuándo usarla:** Prueba A/B de motion de los clips de clase: mismos props que Plantilla-ClipClase.
- **Formatos:** 9:16 (`Plantilla-ClipClaseC-vertical`)
- **Ejemplo de props:** `catalogo/ejemplos/Plantilla-ClipClaseC.json`
- **Origen:** storyboards/ClipsCDC-AB.md (prueba A/B de motion sobre Plantilla-ClipClase)

Campos:

- `video` · texto · por defecto ""
- `voz_f` · número · por defecto 300
- `gancho` · lista de texto · por defecto ["Gancho del clip","en dos líneas"]
- `resaltar` · lista de texto · por defecto []
- `palabras` · lista de objetos · por defecto []
  - `text` · texto · obligatorio
  - `start` · número · obligatorio
  - `end` · número · obligatorio
- `tomas` · lista de objetos · por defecto [{"f":0,"x":760,"y":520,"w":1000}]
  - `f` · número · obligatorio
  - `x` · número · obligatorio
  - `y` · número · obligatorio
  - `w` · número · obligatorio
  - `tapa` · texto
- `pip` · lista de lista de cualquiera · por defecto []
- `congelar` · lista de lista de cualquiera · por defecto []
- `congelar_cara` · lista de lista de cualquiera · por defecto []
- `insertos` · lista de objetos · por defecto []
  - `f` · número · obligatorio
  - `hasta` · número · obligatorio
  - `arriba` · texto · obligatorio
  - `abajo` · texto · obligatorio
  - `resaltar` · lista de texto · por defecto []
  - `cuerpo` · lista de texto · por defecto []
- `fondo_panel` · texto · por defecto "#0B0D0C"
- `cara` · "abajo" | "arriba" · por defecto "abajo"
- `tapa_rect` · lista de cualquiera
- `insertos_lugar` · "abajo" | "arriba" · por defecto "arriba"
- `presentador` · sí/no · por defecto false
- `handle` · texto · por defecto "@elmaster.ia"
- `serie` · texto · por defecto ""

### Plantilla-ClipClaseD

Clip de clase editorial: pantalla en tarjeta, cara con subtítulos al lado y rótulo de serie.

- **Cuándo usarla:** Prueba A/B de motion de los clips de clase: mismos props que Plantilla-ClipClase.
- **Formatos:** 9:16 (`Plantilla-ClipClaseD-vertical`)
- **Ejemplo de props:** `catalogo/ejemplos/Plantilla-ClipClaseD.json`
- **Origen:** storyboards/ClipsCDC-AB.md (prueba A/B de motion sobre Plantilla-ClipClase)

Campos:

- `video` · texto · por defecto ""
- `voz_f` · número · por defecto 300
- `gancho` · lista de texto · por defecto ["Gancho del clip","en dos líneas"]
- `resaltar` · lista de texto · por defecto []
- `palabras` · lista de objetos · por defecto []
  - `text` · texto · obligatorio
  - `start` · número · obligatorio
  - `end` · número · obligatorio
- `tomas` · lista de objetos · por defecto [{"f":0,"x":760,"y":520,"w":1000}]
  - `f` · número · obligatorio
  - `x` · número · obligatorio
  - `y` · número · obligatorio
  - `w` · número · obligatorio
  - `tapa` · texto
- `pip` · lista de lista de cualquiera · por defecto []
- `congelar` · lista de lista de cualquiera · por defecto []
- `congelar_cara` · lista de lista de cualquiera · por defecto []
- `insertos` · lista de objetos · por defecto []
  - `f` · número · obligatorio
  - `hasta` · número · obligatorio
  - `arriba` · texto · obligatorio
  - `abajo` · texto · obligatorio
  - `resaltar` · lista de texto · por defecto []
  - `cuerpo` · lista de texto · por defecto []
- `fondo_panel` · texto · por defecto "#0B0D0C"
- `cara` · "abajo" | "arriba" · por defecto "abajo"
- `tapa_rect` · lista de cualquiera
- `insertos_lugar` · "abajo" | "arriba" · por defecto "arriba"
- `presentador` · sí/no · por defecto false
- `handle` · texto · por defecto "@elmaster.ia"
- `serie` · texto · por defecto ""

### Plantilla-Pizarra

Clip vertical de una clase: pizarra blanca donde se dibuja a mano lo que se dice, sincronizado a la palabra, con la cara en un círculo, subtítulos en tinta y cierre de marca.

- **Cuándo usarla:** Recortes de 20 a 90 s de una clase o charla donde la pantalla compartida no aporta y conviene explicar con diagramas, metáforas dibujadas, tachados y cifras.
- **Formatos:** 9:16 (`Plantilla-Pizarra-vertical`)
- **Ejemplo de props:** `catalogo/ejemplos/Plantilla-Pizarra.json`
- **Origen:** pedido de El Máster IA (2026-12-17): clase en vivo explicada en pizarra blanca con marcador; kit de anotación (kb/17)

Campos:

- `video` · texto · por defecto "" · clip ya cortado en public/; de ahí sale la cara (se usa sin sonido)
- `cara` · objeto · por defecto {"x":1477,"y":798,"w":270,"h":203} · rectángulo de la cara en el video fuente (1920×1080)
  - `x` · número · obligatorio
  - `y` · número · obligatorio
  - `w` · número · obligatorio
  - `h` · número · obligatorio
- `cara_fuente` · objeto · por defecto {"w":1920,"h":1080}
  - `w` · número · obligatorio
  - `h` · número · obligatorio
- `cara_zoom` · número · por defecto 1 · >1 acerca la cara dentro del círculo
- `cara_tramos` · lista de lista de cualquiera · por defecto [] · tramos con cara buena; fuera de ellos se congela el último cuadro bueno. Vacío = siempre en vivo
- `cara_lugar` · "abajo" | "arriba" · por defecto "abajo"
- `voz_f` · número · por defecto 300
- `palabras` · lista de objetos · por defecto []
  - `text` · texto · obligatorio
  - `start` · número · obligatorio
  - `end` · número · obligatorio
- `gancho` · lista de texto · por defecto ["Gancho del clip","en dos líneas"]
- `resaltar` · lista de texto · por defecto [] · palabras del gancho con resaltador
- `gancho_f` · número · por defecto 60 · cuadro en que el gancho se achica a título
- `handle` · texto · por defecto "@elmaster.ia"
- `escenas` · lista de objetos · por defecto [{"desde":0,"elementos":[{"tipo":"icono","figura":"casa",…
  - `desde` · número · obligatorio · cuadro en que la pizarra anterior se borra y empieza esta
  - `elementos` · lista de cualquiera · por defecto []
- `camaras` · lista de objetos · por defecto [] · línea de tiempo de cámara (circulo, dividida, completa, lateral); vacía = la cara en círculo fijo como siempre
  - `f` · número · obligatorio · cuadro del golpe del discurso en que empieza el cambio
  - `modo` · "circulo" | "dividida" | "completa" | "lateral" · obligatorio
  - `lugar` · "abajo-der" | "abajo-izq" | "arriba-der" | "arriba-izq" · por defecto "abajo-der" · solo circulo
  - `lado` · "der" | "izq" · por defecto "der" · solo lateral
  - `zoom` · número · por defecto 1.08 · solo completa: punch-in sobre el encuadre (1 = sin acercar)
  - `pizarra` · "tarjeta" | "oculta" · por defecto "tarjeta" · solo completa: la pizarra como tarjeta flotante o fuera
  - `dur` · número · por defecto 10 · cuadros de la transición desde el modo anterior
- `encuadres` · objeto · por defecto {} · recorte del video por modo; sin valor sale de `cara`
  - `circulo` · objeto · qué parte del video fuente se ve en ese modo
  - `dividida` · objeto · qué parte del video fuente se ve en ese modo
  - `completa` · objeto · qué parte del video fuente se ve en ese modo
  - `lateral` · objeto · qué parte del video fuente se ve en ese modo
- `sonidos` · sí/no · por defecto false

### Plantilla-Pizarra3D

Clip vertical de una clase explicado en una maqueta 3D de papel: piezas que se construyen y se destruyen, cámara que orbita y sube a cenital, pantalla dividida, rótulos a mano anclados al mundo, karaoke, cara en círculo y cierre de marca.

- **Cuándo usarla:** Recortes de 20 a 90 s de una clase donde la idea es física o espacial (construir, cambiar, comparar dos versiones, ordenar una estructura) y conviene verla armarse y romperse en 3D, sincronizada a la palabra.
- **Formatos:** 9:16 (`Plantilla-Pizarra3D-vertical`)
- **Ejemplo de props:** `catalogo/ejemplos/Plantilla-Pizarra3D.json`
- **Origen:** pedido de El Máster IA (2026-12-17): pizarra explicativa en 3D, con cambios, pantalla dividida y las herramientas del estudio

Campos:

- `video` · texto · por defecto "" · clip ya cortado en public/; de ahí sale la cara (sin sonido)
- `cara` · objeto · por defecto {"x":1477,"y":798,"w":270,"h":203}
  - `x` · número · obligatorio
  - `y` · número · obligatorio
  - `w` · número · obligatorio
  - `h` · número · obligatorio
- `cara_fuente` · objeto · por defecto {"w":1920,"h":1080}
  - `w` · número · obligatorio
  - `h` · número · obligatorio
- `cara_zoom` · número · por defecto 1
- `voz_f` · número · por defecto 300
- `palabras` · lista de objetos · por defecto []
  - `text` · texto · obligatorio
  - `start` · número · obligatorio
  - `end` · número · obligatorio
- `gancho` · lista de texto · por defecto ["Gancho del clip","en dos líneas"]
- `resaltar` · lista de texto · por defecto []
- `gancho_f` · número · por defecto 60
- `handle` · texto · por defecto "@elmaster.ia"
- `grupos` · lista de texto · por defecto ["A"] · grupos que se ven en la vista principal
- `camara` · lista de objetos · por defecto [{"f":0,"x":0,"y":0,"z":40,"yaw":-45,"pitch":38,"zoom":1.…
  - `f` · número · obligatorio
  - `x` · número · obligatorio
  - `y` · número · obligatorio
  - `z` · número · por defecto 0
  - `yaw` · número · obligatorio · órbita, grados
  - `pitch` · número · obligatorio · inclinación: 90 = cenital
  - `zoom` · número · obligatorio
  - `curva` · "move" | "glide" | "arrive" | "arriveSoft" | "snap" | "aeEasy" · por defecto "move"
- `piezas` · lista de objetos · por defecto [{"grupo":"A","forma":"caja","x":0,"y":0,"z":0,"w":300,"d…
  - `id` · texto
  - `grupo` · texto · por defecto "A" · mundo al que pertenece; la vista dividida muestra un grupo por lado
  - `forma` · "caja" | "techo" | "peon" | "cilindro" · por defecto "caja" · cilindro: w y d son los diámetros
  - `x` · número · por defecto 0 · centro de la planta
  - `y` · número · por defecto 0
  - `z` · número · por defecto 0 · altura de la base
  - `w` · número · por defecto 100 · ancho en x
  - `d` · número · por defecto 100 · fondo en y
  - `h` · número · por defecto 100 · alto
  - `rot` · número · por defecto 0 · giro sobre el eje vertical, grados (torcido = 5 a 15)
  - `eje` · "x" | "y" · por defecto "x" · techo: dirección de la cumbrera
  - `color` · "papel" | "crema" | "gris" | "tinta" | "lima" | "verde" · por defecto "papel"
  - `casco` · "papel" | "crema" | "gris" | "tinta" | "lima" | "verde" · peón: color del casco (maestro de obra)
  - `estilo` · "solido" | "alambre" · por defecto "solido" · alambre = idea: aristas punteadas y relleno tenue
  - `capa` · número · por defecto 0 · -1 = losa o piso: se pinta debajo de todo y no hace sombra
  - `ventanas` · lista de objetos · por defecto []
  - `inclina` · objeto · vuelco fijo (pieza pegada torcida)
  - `entra` · objeto · por defecto {"f":0,"modo":"ya","dir":"+y","alto":420}
  - `sale` · objeto
  - `pulso` · objeto · late (crece y vuelve) desde f hasta `hasta`: botones con pulso, algo vivo
  - `fin` · número · cuadro en que se encoge hasta desaparecer (después de su salida, si tiene)
  - `mueve` · lista de objetos · por defecto [] · keyframes de posición; el primero fija cuándo arranca
- `suelo` · lista de objetos · por defecto []
  - `f` · número · obligatorio
  - `hasta` · número
  - `grupo` · texto · por defecto "A"
  - `z` · número · por defecto 0 · altura del plano donde se dibuja (10 = encima de una losa de 10)
  - `tipo` · "rect" | "linea" | "flecha" | "texto" | "arco" | "check" | "mancha" | "cota" · obligatorio
  - `x` · número · por defecto 0
  - `y` · número · por defecto 0
  - `w` · número · por defecto 100
  - `h` · número · por defecto 100
  - `de` · objeto
  - `a` · objeto
  - `r` · número · por defecto 60
  - `desde_ang` · número · por defecto 0
  - `hasta_ang` · número · por defecto 90
  - `curvatura` · número · por defecto 0.2
  - `texto` · texto · por defecto ""
  - `tam` · número · por defecto 56
  - `color` · "tinta" | "acento" | "lima" · por defecto "tinta"
  - `punteado` · sí/no · por defecto false
- `rotulos` · lista de objetos · por defecto []
  - `f` · número · obligatorio
  - `hasta` · número
  - `grupo` · texto · por defecto "A"
  - `texto` · texto · obligatorio
  - `ancla` · objeto · punto del mundo al que apunta la flecha (sigue a la cámara)
  - `pos` · objeto · sin ancla: lugar fijo en el cuadro de la vista
  - `dx` · número · por defecto 0 · dónde va el texto respecto del ancla, en px de pantalla
  - `dy` · número · por defecto -160
  - `tam` · número · por defecto 58
  - `color` · "tinta" | "acento" · por defecto "tinta"
  - `resaltar` · lista de texto · por defecto []
  - `tachar` · número · cuadro en que se tacha
- `dividida` · lista de objetos · por defecto []
  - `desde` · número · obligatorio
  - `hasta` · número · obligatorio
  - `izq` · objeto · obligatorio
  - `der` · objeto · obligatorio
  - `distinto` · número · cuadro en que se dibuja ≠ sobre la línea
- `sonidos` · sí/no · por defecto false

### Plantilla-Personajes

Clip vertical de una clase actuado por dos personajes vectoriales articulados (Bambú y El Máster) con biblioteca de poses, utilería que se arma y se derrumba, cámara 2D con paneos y cortes, cara en círculo, subtítulos karaoke y cierre de marca.

- **Cuándo usarla:** Recortes de 20 a 90 s de una clase que cuentan una historia o una metáfora con personas (cliente y proveedor, antes y después, error y arreglo) y conviene actuarla en vez de diagramarla.
- **Formatos:** 9:16 (`Plantilla-Personajes-vertical`)
- **Ejemplo de props:** `catalogo/ejemplos/Plantilla-Personajes.json`
- **Origen:** pedido de El Máster IA (2026-12-17): personajes hechos en código (Bambú y El Máster) que hacen la mímica de la clase

Campos:

- `video` · texto · por defecto "" · clip ya cortado en public/; de ahí sale la cara (se usa sin sonido)
- `cara` · objeto · por defecto {"x":1477,"y":798,"w":270,"h":203} · rectángulo de la cara en el video fuente (1920×1080)
  - `x` · número · obligatorio
  - `y` · número · obligatorio
  - `w` · número · obligatorio
  - `h` · número · obligatorio
- `cara_fuente` · objeto · por defecto {"w":1920,"h":1080}
  - `w` · número · obligatorio
  - `h` · número · obligatorio
- `cara_zoom` · número · por defecto 1
- `voz_f` · número · por defecto 300
- `palabras` · lista de objetos · por defecto []
  - `text` · texto · obligatorio
  - `start` · número · obligatorio
  - `end` · número · obligatorio
- `gancho` · lista de texto · por defecto ["Gancho del clip","en dos líneas"]
- `resaltar` · lista de texto · por defecto []
- `gancho_f` · número · por defecto 70
- `handle` · texto · por defecto "@elmaster.ia"
- `personajes` · lista de objetos · por defecto [{"id":"master","x":-300,"casco":false},{"id":"bambu","x"…
  - `id` · "master" | "bambu" · obligatorio
  - `x` · número · obligatorio · posición inicial en el mundo
  - `casco` · sí/no · por defecto false · casco de obra (Bambú)
- `acciones` · lista de objetos · por defecto [{"f":20,"personaje":"master","accion":"hablar","dur":60,…
  - `f` · número · obligatorio · cuadro en que arranca (el de la palabra)
  - `personaje` · "master" | "bambu" · obligatorio
  - `accion` · "idle" | "hablar" | "señalar" | "pensar" | "sorpresa" | "martillar" | "celebrar" | "negar" | "caminar" | "mirar" | "secarse" · obligatorio
  - `dur` · número · cuadros que dura; al terminar vuelve a idle. Sin valor, sigue hasta la próxima acción
  - `hacia` · texto o objeto · a quién o a dónde mira o señala
  - `x` · número · caminar: x de llegada. En otra acción: lo coloca ahí en ese cuadro (para un corte)
  - `nube` · "casa" | "casa_otra" | "persona" | "maestro" | "martillo" | "plano" | "pared" | "check" | "distinto" | "pregunta" | "lupa" | "candado" | "calendario" | "bandera" | "infinito" | "pantalla" | "cursor" | "bd" | "carrito" | "chat" | "bucle" | "boton" | "documento" | "embudo" | "imagen" | "estrella" · pensar: figura de la pizarra dentro de la nube
  - `objeto` · "ninguno" | "martillo" · lo que lleva en la mano; martillar pone el martillo
  - `sudor` · sí/no · por defecto false
- `objetos` · lista de objetos · por defecto []
  - `id` · texto · obligatorio
  - `tipo` · "casa_rara" | "ampliacion" | "plano" | "pantalla" | "bandera" | "caja" | "cartel" | "cable" · obligatorio
  - `x` · número · obligatorio
  - `y` · número · por defecto 0 · altura de la base (negativo = arriba del suelo)
  - `desde` · número · obligatorio · cuadro en que empieza a armarse
  - `hasta` · número · cuadro en que desaparece (corte de escena)
  - `derribar` · número · casa_rara: cuadro en que cae la pared de ladrillos
  - `grietas` · número · casa_rara: desde qué cuadro se raja la pared
  - `ancho` · número · por defecto 220
  - `alto` · número · por defecto 220
  - `rotulo` · texto
  - `marcar` · número · plano: cuadro del visto bueno; bandera: cuadro en que se enciende (llegaste)
  - `texto` · texto · por defecto "" · caja y cartel: lo que dice
  - `color` · "papel" | "lima" | "verde" | "gris" · por defecto "papel" · caja y cartel
  - `ui` · "pagina" | "codigo" | "chat" | "lista" | "botones" | "vacia" · por defecto "pagina" · pantalla: qué muestra
  - `items` · lista de objetos · por defecto [] · pantalla lista o chat: renglones, cada uno en su cuadro
  - `pulso` · número · pantalla: cuadro desde el que los botones laten
  - `tachar` · número · caja, cartel o pantalla: cuadro en que se tacha con una X
- `camara` · lista de objetos · por defecto [{"f":0,"x":0,"y":-430,"zoom":0.74,"corte":true,"dur":22}]
  - `f` · número · obligatorio
  - `x` · número · obligatorio
  - `y` · número · obligatorio
  - `zoom` · número · obligatorio
  - `corte` · sí/no · por defecto false · salta sin paneo (corte de escena)
  - `dur` · número · por defecto 22 · cuadros del paneo desde la toma anterior
- `rotulos` · lista de objetos · por defecto []
  - `f` · número · obligatorio
  - `hasta` · número · obligatorio
  - `texto` · texto · obligatorio
  - `sobre` · texto · obligatorio · id del personaje u objeto sobre el que va
- `voz` · lista de objetos · por defecto [{"f":0,"personaje":"master"}] · quién mueve la boca con la voz desde cada cuadro
  - `f` · número · obligatorio
  - `personaje` · "master" | "bambu" | "nadie" · obligatorio
- `sacudir` · lista de número · por defecto [] · cuadros con sacudida de cámara (golpes, derrumbes)
- `hoja` · sí/no · por defecto false · muestra la hoja de personajes (ambos en cuatro poses) en vez del clip

### Plantilla-Portada

Portada fija 1080×1920 de un reel: titular grande con la palabra clave resaltada en lima, visual del formato (viñeta de Pizarra, Bambú y El Máster en pose, o la maqueta de Pizarra3D) y firma chica, todo dentro del recorte 3:4 del perfil.

- **Cuándo usarla:** Siempre que se publique un reel de Pizarra, Personajes o Pizarra3D: se renderiza con `remotion still` y se sube como portada.
- **Formatos:** 9:16 (`Plantilla-Portada-vertical`)
- **Ejemplo de props:** `catalogo/ejemplos/Plantilla-Portada.json`
- **Origen:** regla de El Máster IA (2026-12-18): todo reel se sube con portada; recorte 3:4 de la cuadrícula de Instagram

Campos:

- `formato` · "pizarra" | "personajes" | "pizarra3d" · por defecto "pizarra"
- `gancho` · lista de texto · por defecto ["Gancho del reel","en dos o tres","líneas"] · titular, una línea por renglón
- `resaltar` · lista de texto · por defecto ["líneas"] · palabras del gancho con resaltador lima detrás
- `tam` · número · cuerpo del titular en px; sin valor se ajusta al renglón más largo
- `firma` · texto · por defecto "El Máster IA"
- `handle` · texto · por defecto "@elmaster.ia"
- `escena` · objeto · por defecto {"desde":0,"elementos":[]} · pizarra: elementos de la Pizarra (coordenadas de su tablero 1080×880)
  - `desde` · número · obligatorio · cuadro en que la pizarra anterior se borra y empieza esta
  - `elementos` · lista de cualquiera · por defecto []
- `cara` · objeto · cara real recortada del video, en un círculo
  - `video` · texto · obligatorio
  - `cuadro` · número · por defecto 0 · cuadro del video del que sale la cara
  - `x` · número · obligatorio · centro de la cara en el video fuente
  - `y` · número · obligatorio
  - `lado` · número · obligatorio · lado del cuadrado del video que entra en el círculo
  - `fuente` · objeto · por defecto {"w":1920,"h":1080}
  - `d` · número · por defecto 380 · diámetro del círculo en px
  - `en` · objeto · obligatorio · centro del círculo en la portada
- `master` · objeto
  - `accion` · "idle" | "hablar" | "señalar" | "pensar" | "sorpresa" | "martillar" | "celebrar" | "negar" | "caminar" | "mirar" | "secarse" · obligatorio
  - `t` · número · por defecto 10 · cuadro dentro de la acción (martillar: 9 = martillo arriba, 12 = golpe)
  - `x` · número · obligatorio · posición en el mundo (suelo y = 0, centro x = 0)
  - `hacia` · objeto · punto que mira, relativo al personaje
  - `sudor` · sí/no · por defecto false
  - `casco` · sí/no · por defecto false
  - `martillo` · sí/no · por defecto false
  - `boca` · número · por defecto 0 · 0–1, boca abierta
- `bambu` · objeto
  - `accion` · "idle" | "hablar" | "señalar" | "pensar" | "sorpresa" | "martillar" | "celebrar" | "negar" | "caminar" | "mirar" | "secarse" · obligatorio
  - `t` · número · por defecto 10 · cuadro dentro de la acción (martillar: 9 = martillo arriba, 12 = golpe)
  - `x` · número · obligatorio · posición en el mundo (suelo y = 0, centro x = 0)
  - `hacia` · objeto · punto que mira, relativo al personaje
  - `sudor` · sí/no · por defecto false
  - `casco` · sí/no · por defecto false
  - `martillo` · sí/no · por defecto false
  - `boca` · número · por defecto 0 · 0–1, boca abierta
- `utileria` · objeto
  - `tipo` · "casa_rara" · obligatorio
  - `x` · número · por defecto 0
  - `grietas` · sí/no · por defecto true
- `escala_personajes` · número · por defecto 0.86
- `suelo_y` · número · por defecto 720 · y del suelo dentro de la franja del visual
- `cuadro3d` · número · por defecto 400 · cuadro en que se congela la escena 3D
- `piezas` · lista de objetos · por defecto []
  - `id` · texto
  - `grupo` · texto · por defecto "A" · mundo al que pertenece; la vista dividida muestra un grupo por lado
  - `forma` · "caja" | "techo" | "peon" | "cilindro" · por defecto "caja" · cilindro: w y d son los diámetros
  - `x` · número · por defecto 0 · centro de la planta
  - `y` · número · por defecto 0
  - `z` · número · por defecto 0 · altura de la base
  - `w` · número · por defecto 100 · ancho en x
  - `d` · número · por defecto 100 · fondo en y
  - `h` · número · por defecto 100 · alto
  - `rot` · número · por defecto 0 · giro sobre el eje vertical, grados (torcido = 5 a 15)
  - `eje` · "x" | "y" · por defecto "x" · techo: dirección de la cumbrera
  - `color` · "papel" | "crema" | "gris" | "tinta" | "lima" | "verde" · por defecto "papel"
  - `casco` · "papel" | "crema" | "gris" | "tinta" | "lima" | "verde" · peón: color del casco (maestro de obra)
  - `estilo` · "solido" | "alambre" · por defecto "solido" · alambre = idea: aristas punteadas y relleno tenue
  - `capa` · número · por defecto 0 · -1 = losa o piso: se pinta debajo de todo y no hace sombra
  - `ventanas` · lista de objetos · por defecto []
  - `inclina` · objeto · vuelco fijo (pieza pegada torcida)
  - `entra` · objeto · por defecto {"f":0,"modo":"ya","dir":"+y","alto":420}
  - `sale` · objeto
  - `pulso` · objeto · late (crece y vuelve) desde f hasta `hasta`: botones con pulso, algo vivo
  - `fin` · número · cuadro en que se encoge hasta desaparecer (después de su salida, si tiene)
  - `mueve` · lista de objetos · por defecto [] · keyframes de posición; el primero fija cuándo arranca
- `suelo3d` · lista de objetos · por defecto []
  - `f` · número · obligatorio
  - `hasta` · número
  - `grupo` · texto · por defecto "A"
  - `z` · número · por defecto 0 · altura del plano donde se dibuja (10 = encima de una losa de 10)
  - `tipo` · "rect" | "linea" | "flecha" | "texto" | "arco" | "check" | "mancha" | "cota" · obligatorio
  - `x` · número · por defecto 0
  - `y` · número · por defecto 0
  - `w` · número · por defecto 100
  - `h` · número · por defecto 100
  - `de` · objeto
  - `a` · objeto
  - `r` · número · por defecto 60
  - `desde_ang` · número · por defecto 0
  - `hasta_ang` · número · por defecto 90
  - `curvatura` · número · por defecto 0.2
  - `texto` · texto · por defecto ""
  - `tam` · número · por defecto 56
  - `color` · "tinta" | "acento" | "lima" · por defecto "tinta"
  - `punteado` · sí/no · por defecto false
- `rotulos3d` · lista de objetos · por defecto []
  - `f` · número · obligatorio
  - `hasta` · número
  - `grupo` · texto · por defecto "A"
  - `texto` · texto · obligatorio
  - `ancla` · objeto · punto del mundo al que apunta la flecha (sigue a la cámara)
  - `pos` · objeto · sin ancla: lugar fijo en el cuadro de la vista
  - `dx` · número · por defecto 0 · dónde va el texto respecto del ancla, en px de pantalla
  - `dy` · número · por defecto -160
  - `tam` · número · por defecto 58
  - `color` · "tinta" | "acento" · por defecto "tinta"
  - `resaltar` · lista de texto · por defecto []
  - `tachar` · número · cuadro en que se tacha
- `camara3d` · objeto · por defecto {"f":0,"x":0,"y":0,"z":40,"yaw":-45,"pitch":38,"zoom":1.2…
  - `f` · número · obligatorio
  - `x` · número · obligatorio
  - `y` · número · obligatorio
  - `z` · número · por defecto 0
  - `yaw` · número · obligatorio · órbita, grados
  - `pitch` · número · obligatorio · inclinación: 90 = cenital
  - `zoom` · número · obligatorio
  - `curva` · "move" | "glide" | "arrive" | "arriveSoft" | "snap" | "aeEasy" · por defecto "move"
- `dividida` · objeto · dos mundos lado a lado con ≠ en la divisoria
  - `izq` · objeto · obligatorio
  - `der` · objeto · obligatorio

### Plantilla-Terminal

Clip vertical de una clase convertido en una sesión de terminal de marca: lo que se dice se teclea como prompt y Claude responde con pasos, checks, archivos y barras, con punch-in y pantalla partida en los golpes.

- **Cuándo usarla:** Recortes de 20 a 90 s donde el profesor le dicta o le explica algo a Claude Code (prompts, flujos, divisiones en pasos) y conviene mostrar la conversación en vez de la pantalla compartida.
- **Formatos:** 9:16 (`Plantilla-Terminal-vertical`)
- **Ejemplo de props:** `catalogo/ejemplos/Plantilla-Terminal.json`
- **Origen:** formato experimental de El Máster IA (2026-12-18): la clase como sesión de Claude Code estilizada, sincronizada a la voz

Campos:

- `video` · texto · por defecto "" · clip ya cortado en public/; de ahí sale la cara (se usa sin sonido)
- `cara` · objeto · por defecto {"x":1477,"y":798,"w":270,"h":203} · rectángulo de la cara en el video fuente (1920×1080)
  - `x` · número · obligatorio
  - `y` · número · obligatorio
  - `w` · número · obligatorio
  - `h` · número · obligatorio
- `cara_fuente` · objeto · por defecto {"w":1920,"h":1080}
  - `w` · número · obligatorio
  - `h` · número · obligatorio
- `cara_zoom` · número · por defecto 1
- `cara_tramos` · lista de lista de cualquiera · por defecto [] · tramos con cara buena; fuera se congela
- `voz_f` · número · por defecto 300
- `palabras` · lista de objetos · por defecto []
  - `text` · texto · obligatorio
  - `start` · número · obligatorio
  - `end` · número · obligatorio
- `gancho` · lista de texto · por defecto ["Gancho del clip","en dos líneas"]
- `resaltar` · lista de texto · por defecto []
- `gancho_f` · número · por defecto 60 · cuadro en que el gancho se achica a título
- `handle` · texto · por defecto "@elmaster.ia"
- `sesion` · objeto · por defecto {"titulo":"claude-code","ruta":"~/proyecto","bienvenida":…
  - `titulo` · texto · por defecto "claude-code"
  - `ruta` · texto · por defecto "~/proyecto"
  - `bienvenida` · texto · por defecto "sesión nueva"
- `eventos` · lista de cualquiera · por defecto [{"tipo":"prompt","f":20,"hasta":110,"texto":"Ayúdame a d…

### Plantilla-RecapEvento

Recap vertical de un evento con voz en off: clips y fotos a pantalla completa, subtítulos por palabra, título, rótulo, claves en placa y cierre de marca.

- **Cuándo usarla:** Resumir un evento, charla o lanzamiento en 9:16 a partir de clips propios y una voz en off ya grabada.
- **Formatos:** 9:16 (`Plantilla-RecapEvento-vertical`)
- **Ejemplo de props:** `catalogo/ejemplos/Plantilla-RecapEvento.json`
- **Origen:** masterplan/DESIGN.md de elmaster-contenido · Componentes base de video (recap de evento con voz en off)

Campos:

- `marca` · objeto · obligatorio
  - `fondo` · texto · obligatorio · fondo liso
  - `texto` · texto · obligatorio · texto y subtítulos de Alexander (blanco)
  - `acento` · texto · obligatorio · lima: lo que habla Bambú
  - `acentoClaro` · texto · obligatorio · placa de Bambú
  - `acentoProfundo` · texto · obligatorio · énfasis sobre claro
  - `sombraCalida` · texto · obligatorio · viñeta de dos verdes casi negros
  - `fuentes` · objeto · obligatorio
- `clips` · lista de objetos · obligatorio
  - `src` · texto · obligatorio · video o foto en public/ o URL
  - `desde` · número · obligatorio · segundos
  - `hasta` · número · obligatorio · segundos
  - `entrada` · número · por defecto 0 · segundo del clip donde arranca
  - `ritmo` · número · por defecto 1 · velocidad de reproducción
  - `foto` · sí/no · por defecto false
  - `transicion` · "corte" | "empuje" | "barrido" · por defecto "corte" · cómo entra
  - `zoom` · número · por defecto 0.05 · acercamiento lento a lo largo del clip
  - `foco` · texto · por defecto "50% 50%" · object-position del encuadre
- `palabras` · lista de objetos · obligatorio
  - `word` · texto · obligatorio
  - `start` · número · obligatorio
  - `end` · número · obligatorio
- `titulo` · objeto · obligatorio
  - `palabras` · lista de objetos · obligatorio
  - `hasta` · número · obligatorio
- `rotulo` · objeto · obligatorio
  - `nombre` · texto · obligatorio
  - `detalle` · texto · obligatorio
  - `desde` · número · obligatorio · segundos
  - `hasta` · número · obligatorio · segundos
- `claves` · objeto · obligatorio
  - `lineas` · lista de objetos · obligatorio
  - `hasta` · número · obligatorio
- `etiqueta` · objeto · obligatorio
  - `texto` · texto · obligatorio
  - `desde` · número · obligatorio · segundos
  - `hasta` · número · obligatorio · segundos
- `cierre` · objeto · obligatorio
  - `desde` · número · obligatorio
  - `antetitulo` · texto · obligatorio
  - `titular` · texto · obligatorio
  - `cuerpo` · texto · obligatorio
  - `cuenta` · texto · obligatorio
  - `bambu` · texto · por defecto "" · toma aprobada de Bambú con alfa (o imagen) para su caja de DESIGN.md; vacío = sin Bambú
- `duracionS` · número · obligatorio

### Plantilla-PresentacionBambu

Reel vertical donde el panda Bambú se presenta: caja héroe con sus tomas, planos de texto entre tomas, cuenta y cierre.

- **Cuándo usarla:** Presentar una mascota o personaje de marca en Instagram con tomas con alfa (o imágenes fijas de plan B).
- **Formatos:** 9:16 (`Plantilla-PresentacionBambu-vertical`)
- **Ejemplo de props:** `catalogo/ejemplos/Plantilla-PresentacionBambu.json`
- **Origen:** pedido de El Máster IA (2026-11-12): presentación de Bambú para Instagram, con caja héroe

Campos:

- `marca` · objeto · obligatorio
  - `fondo` · texto · obligatorio · fondo liso
  - `texto` · texto · obligatorio · texto y subtítulos de Alexander (blanco)
  - `acento` · texto · obligatorio · lima: lo que habla Bambú
  - `acentoClaro` · texto · obligatorio · placa de Bambú
  - `acentoProfundo` · texto · obligatorio · énfasis sobre claro
  - `sombraCalida` · texto · obligatorio · viñeta de dos verdes casi negros
  - `fuentes` · objeto · obligatorio
- `duracionS` · número · obligatorio · segundos totales de la pieza
- `palabras` · lista de objetos · obligatorio · palabras de Bambú con tiempos en segundos
  - `word` · texto · obligatorio
  - `start` · número · obligatorio
  - `end` · número · obligatorio
- `tomas` · lista de objetos · obligatorio
  - `gesto` · texto · obligatorio · gesto del catálogo (formato.md): entra-saluda, explica, remata…
  - `video` · texto · por defecto "" · clip con alfa (webm/mov) en public/ o URL
  - `imagen` · texto · por defecto "" · imagen fija del panda con alfa: plan B si no hay video
  - `inicio` · número · obligatorio · segundos
  - `fin` · número · obligatorio · segundos
- `textos` · objeto · obligatorio
  - `nombre` · texto · obligatorio · nombre que entra letra a letra con la primera toma
  - `planos` · lista de objetos · obligatorio · planos de solo texto entre tomas
  - `cuenta` · texto · obligatorio · cuenta de Instagram; llega por props
  - `cierre` · texto · obligatorio · cierre de marca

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

