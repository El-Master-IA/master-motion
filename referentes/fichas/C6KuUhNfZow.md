# Crea MOTION GRAPHICS con Claude (2 skills GRATIS) · Tutorial desde cero

| Campo | Valor |
|---|---|
| Canal | Viegas Estudio (Diego Viegas) |
| URL | https://youtu.be/C6KuUhNfZow |
| Duración · idioma · fecha | 36.7 min · español · subido 2026-11-03 (ficha: 2026-11-07) |
| Tipo | tutorial con IA (skills de Claude Code para editar reels con motion graphics) |
| Stack | Claude Desktop en modo Code (Opus 5.5; el cuadro `t_004` muestra esfuerzo "Bajo" y permisos omitidos) · 2 skills propias: `editar-reels-claude` v2 y `motion-graphics-claude` · Node · FFmpeg · Python con Whisper y torch (transcripción, recorte del sujeto) · render HTML → secuencia JPG → MP4 · sintetizador de música propio (lo-fi / synthwave) · referencias de Pinterest |

## En una frase
Cómo instalar dos skills de Claude Code que convierten un talking head en un reel 9:16 con cortes, subtítulos en dos niveles, recorte del sujeto para poner gráficos detrás y delante de la persona, y escenas de motion graphics elegidas de un catálogo de ~30 estilos con prompts copiables.

## Proceso paso a paso

**Requisitos e instalación** — [1:04]–[9:58]
1. [1:22] Dos guías web: instalación + catálogo de "más de 30 estilos de animaciones" con prompts.
2. [2:25] Las skills y las guías están en su comunidad gratuita de Skool (requiere registro) y en un grupo de WhatsApp.
3. [3:26] Requiere **Claude Code**: la versión gratis no sirve porque hay que leer y escribir archivos del equipo; mínimo plan **Pro** (17–20 USD/mes). Solo en computador (Windows/Mac/Linux), no en teléfono ni iPad [4:27].
4. [6:51] Claude Desktop → pasar de modo chat a **modo Code**; arrastrar los dos `.zip` al chat y pedir "instala estas dos skills". Quedan en `~/.claude/skills` (cuadro `t_003`: `editar-reels-claude` v2 reemplaza a la v1 con respaldo; `motion-graphics-claude` convive con un `motion-graphics-viegas` previo).
5. [7:53] En el primer uso la skill **escanea el equipo** e instala lo que falte (Node para montar animaciones, Whisper para transcribir y subtitular, herramientas para quitar el fondo). Unos 5 min la primera vez.
6. [9:16] Elegir carpeta de trabajo; él cambia los permisos a "omitir permisos" para que no pregunte nada [9:38].

**Preparación del material** — [10:10]–[12:20]
7. [10:10] Video de ejemplo ya cortado en un editor tradicional (para centrarse en el motion; la skill también corta silencios y errores desde crudo).
8. [10:40] La skill crea una carpeta **"Mi estilo"**: logos (para no depender de logos inventados), tipografías descargadas, referencias.
9. [11:40] Dos guías de estilos: una básica (palabras clave, escena a pantalla completa) y otra avanzada con animaciones con nombre y prompt (p. ej. "mascota que salta y saluda", "tarjeta de producto 3D", "gráfico 3D", "columnas de cristal", "gráfico de donut", "globo 3D con logos conectados", "flujo de nodos", "túnel de texto 3D", "abanico de pantallas 3D").

**Primera pasada (automática)** — [12:20]–[20:30]
10. [12:40] Prompt por **nota de voz**: editar el video de forma muy visual, elementos detrás y delante de él, subtítulos, sin cortar (ya cortado), motion graphics de alto nivel con consistencia visual.
11. [13:40] La skill ejecuta una lista fija (cuadro `t_004`): comprobar equipo y carpeta → **entrevista corta** → preparar y transcribir la toma → **recortar al sujeto** → subtítulos y palabras clave → plan y motion graphics → sonido y entrega final.
12. [14:21] Entrevista: resolución de entrega (igual a la toma: 1080×1920 o 4K, este más lento), estilo (el suyo de la skill o uno nuevo desde cero), música (lo-fi, synthwave o solo voz) y volumen.
13. [15:23] Énfasis en contexto: si hay varias tomas, decir cuál es la cámara principal y cuáles son recursos, y dónde ponerlos; explicárselo como a otro editor humano [15:44].
14. [16:04] Modelo y esfuerzo (ver técnica).
15. [17:26] Claude propone un **mapa de palabras clave** para aprobar o cambiar.
16. [18:28] Plan de motion graphics: lee el video cuadro a cuadro, recorta el sujeto, propone escenas; aquí se pueden pedir estilos del catálogo por nombre.
17. [19:29] v1: el autor la muestra sin retoques. **Fallos de corte** en las separaciones y **rotoscopia desincronizada** entre la capa de adelante y la de atrás [25:24].

**Segunda pasada (con estilo y referencias)** — [20:30]–[32:39]
18. [20:31] Toma prompts de la guía: mascota, tarjeta de producto 3D.
19. [20:52] Usa el **"constructor de estilo"** de su web, que genera un prompt según parámetros: color de fondo, tamaño e intensidad de la cuadrícula, rejilla o líneas, radio de esquinas, tipografía, velocidad de animación, con o sin rebote, fondo degradado animado / aurora. Él baja la intensidad de la rejilla para que "sea fondo" [21:33].
20. [22:58] Presets de subtítulos: por palabra / letra / línea, "revelado con máscara", "caer con rebote", tipo de curva y de salida. También movimientos de cámara para copiar [23:40].
21. [24:00] Busca más referencias en Pinterest ("motion graphics web"), descarga el video con un descargador web y lo guarda en `Mi estilo/referencias` [24:42]; la baja calidad no importa porque es para análisis.
22. [25:03] Prompt v2 (dictado), en este orden: primero los **errores** (rotoscopia desincronizada: "analízalo y que no se repita"); luego los nombres de animaciones de la guía (cámara 3D, logo de Claude en 3D, tarjetas 3D con elementos del tema); el prompt del fondo; el globo con logos; ajustar al guion; la referencia de Pinterest para una escena a pantalla completa; formato 1080×1920 [27:30].
23. [27:50] Recomienda mandar una **captura del cuadro exacto** que se quiere recrear y decir qué debe pasar en él.
24. [29:15] Claude primero renderiza una **prueba de estilo** corta (`lista-escalonada-preview.mp4`) y escribe `plan-graficos-v2.md` para aprobar (cuadro `t_008`: "fondo oscuro, rejilla sutil, halo coral, tarjetas y títulos en Bricolage"). Diagnostica la desincronización del recorte antes de reconstruir [30:37].
25. [30:58] Explica el render: Claude escribe **páginas HTML animadas**, las convierte en **secuencia de JPG** y las une en **MP4** con las herramientas de la skill. Se pueden ver los cuadros mientras se generan [31:38].
26. [32:39] Resultado final: rotoscopia corregida, escenas con número de clave + título, tarjetas, mascota 3D, globo. Archivos del proyecto visibles: `FINAL - Como hablarle a la IA.mp4`, `sfx.json`, `build_reel.py`.
27. [34:43] El fondo se ve de baja calidad a 1080; la solución propuesta es pedir que monte todo en 4K y reexporte.

## Cómo lo hace (técnica)

**Skills (bloqueadas, método reconstruido desde el video)**
- `editar-reels-claude` v2: cortes, silencios, subtítulos, quitar fondo (sujeto recortado), motion graphics, SFX. Flujo de 7 etapas con dos **puntos de aprobación humana** (mapa de palabras clave y plan de gráficos) y una **entrevista** inicial.
- `motion-graphics-claude`: catálogo de ~30 escenas con nombre, cada una con su prompt; Claude las reconoce por nombre porque están cargadas en la skill [19:09].
- Estructura de proyecto: carpeta de estilo por marca (logos reales, fuentes, referencias, paleta), plan en Markdown versionado (`plan-graficos-v2.md`), `sfx.json` para efectos, un script Python que arma el reel (`build_reel.py`).
- Render: HTML/CSS/JS → captura cuadro a cuadro a JPG → ffmpeg a MP4. Es el mismo principio que HyperFrames o Remotion, hecho a mano.

**Edición de talking head**
- Cortes de silencios y errores desde la transcripción (Whisper).
- **Subtítulos en dos niveles** [17:47]: normales (blancos, animación sutil, para leer) y **palabras clave** (más grandes, otra tipografía y animación, a veces **detrás de la persona**).
- **Segmentación del sujeto** (rotoscopia por IA con torch) para componer fondo → gráficos → persona → gráficos delanteros. El fallo típico: **matte desfasado** respecto del video frontal; se corrige pidiéndole que lo diagnostique.
- Persona en tarjeta (picture-in-picture con borde redondeado) dentro de escenas de motion a pantalla completa (cuadro `t_009`).
- Varias tomas: declarar cámara principal y tomas de recurso, y cuándo insertarlas [15:44].

**Modelo y esfuerzo** [16:04]–[17:26]
- Usa **Opus 5.5** en cuenta Max 20x (ya al 80 % de uso). Recomienda esfuerzo **bajo a medio** con plan Pro; alto solo con planes de 100 USD o más. El modo máximo gasta hasta **3,5 veces** el uso del medio. Dice que lo deja en alto para el video, pero el cuadro `t_004` muestra "Bajo".

**Contexto y referencias**
- Nota de voz con el objetivo, el tema y el nivel deseado.
- Nombres de escenas del catálogo + prompt del fondo generado + video de Pinterest + captura del cuadro exacto.
- Errores primero en la nota de corrección, luego estilo.

**Reglas de diseño que el propio reel enseña** [33:02]–[34:02] (contenido de su pieza final)
1. Jerarquía visual: una idea por pantalla, lo demás chico y con aire.
2. Máximo dos tipografías: una con fuerza para titulares y una limpia.
3. Paleta en código: fondo, principal y acento.
4. Movimiento: "entren rápido y frenen lento" [33:42], rebotes, escalonado, nada de golpe.
5. Ritmo y referencia: cada cuánto cambia algo + un ejemplo.

**Control de calidad**
- Prueba de estilo corta antes del render completo; plan escrito para aprobar; revisión del MP4 final por el autor; reintento con diagnóstico explícito del error.

## Resultados
- Cuadro final (`t_009`, ~34:00): fondo casi negro con rejilla fina y halo coral; numeral "04" en naranja con título "Movimiento"; tarjeta con mascota 3D tipo vóxel sobre pedestal y píldoras "Rápido", "Lento", "Rebote natural"; la persona en una tarjeta vertical con borde naranja; subtítulo "natural." abajo. Prueba de estilo (`t_008`): grilla de tarjetas numeradas "05" de colores.
- Catálogo (`sc_021`, `t_007`): "Gráfico 3D", "Producto en 3D", "Tarjetas 3D", "Columnas de cristal", "Gráfico de donut" sobre fondos oscuros con glow.
- Tiempo: no lo reporta con precisión; dos pasadas con pausas de grabación. Costo: suscripción Pro (~20 USD/mes) como mínimo; él usa Max 20x.
- Veredicto del autor: con contexto el resultado es "resultados espectaculares" [34:22]; sin contexto, "bastante decente" [18:28] y con errores.
- **Lo que se nota hecho con IA:** la estética por defecto es exactamente AI-23 (fondo negro, rejilla y glow coral) y AI-26 (tarjetas iguales numeradas en grilla); la mascota con rebote cae en AI-10 si se usa en piezas serias; fondo con baja resolución; cortes con fallos en la v1. Lo bien resuelto: la composición de capas detrás/delante de la persona (cuando el matte está sincronizado) y la consistencia de marca en v2.

## Limitaciones y errores que muestra
- [19:49] Cortes con fallos en las separaciones en la v1 (posible error de render).
- [25:24] **Rotoscopia desincronizada**: los elementos de atrás no coinciden con la imagen de adelante; requiere segunda pasada.
- [34:43] Fondo pixelado a 1080 en monitor 4K; la "solución" es rehacer todo en 4K (más tiempo de export).
- Necesita Claude Code y computador; no funciona en la versión gratis ni en móvil.
- Permisos omitidos por comodidad: riesgo de que la skill instale o ejecute cosas sin revisión.
- Las referencias de Pinterest se descargan con un sitio de terceros sin revisar licencia.
- Uso intensivo del plan: el autor estaba al 80 % de un plan Max 20x.

## Recursos citados
| Recurso | Estado |
|---|---|
| Skill `motion-graphics-claude` | bloqueado (login en Skool) — método reconstruido arriba |
| Skill `editar-reels-claude` v2 | bloqueado (login en Skool) — método reconstruido arriba |
| Guías web (instalación + catálogo de ~30 estilos + constructor de estilo) en viegasstudio.com | bloqueado/no revisado (acceso desde Skool) |
| https://www.skool.com/viegas-academy-free-2786/about | bloqueado (registro) |
| https://grupo.viegasestudio.com/whatsapp | no aplica |
| https://youtu.be/cNsW8R8uHmA (video previo: editar reels desde crudo) | no revisado |
| Pinterest + descargador web de videos | no aplica (licencia dudosa) |

## Qué adopta Estudio Motion
1. **Recorte del sujeto para capas detrás/delante** → script `scripts/segment-subject.py` en servidor-casa (rembg/onnx CUDA o modelo de video matting), salida matte alfa con **el mismo número de cuadros, fps y PTS** que la fuente + **chequeo de sincronía** automático (IoU del matte contra la silueta del cuadro de origen en 5 puntos del clip; si falla, no se renderiza). **Preset nuevo `BehindSubject`** en `studio/src/components/presets/` con pila fondo → gráficos traseros → persona → gráficos delanteros. Documentar en `kb/05-camara-y-profundidad.md` como fuente real de profundidad (alternativa a AI-30).
2. **Subtítulos en dos niveles** → `kb/03-tipografia-cinetica.md` §2: nivel lectura (`KaraokeCaption`) + nivel palabra clave (`MaskTitle` grande, otra fuente, opcionalmente detrás del sujeto con `BehindSubject`). Regla: máximo 1 palabra clave por frase.
3. **Intake con entrevista y dos aprobaciones** → `skills/motion-architect`: entrevista corta (resolución, estilo de marca, música, volumen, cámara principal vs recursos) → mapa de palabras clave para aprobar → plan de gráficos en `plan-graficos.md` para aprobar → **prueba de estilo de 5–8 s** antes del render completo.
4. **Carpeta de marca** (logos reales, fuentes con licencia, referencias, paleta) → `studio/brands/<marca>/` con `brand.json` (fondo, principal, acento, sistema de radios, intensidad de textura, velocidad base, spring por defecto). Equivale a su "constructor de estilo", pero como tokens que lee `studio/src/lib/motion.ts`, no como prompt.
5. **Catálogo de escenas con nombre** → el índice de presets del `README.md` pasa a tener, por preset, una línea de "cuándo usarlo" y un prompt corto de una frase, para que Claude los pida por nombre igual que en su guía. Escenas suyas que nos faltan y valen como presets: "flujo de nodos" (diagrama que se construye con `LineDraw`) y "globo con logos conectados" (Blender o `@remotion/three`).
6. **Corrección: errores primero, estilo después** y **captura del cuadro exacto** como referencia → `kb/11-referentes.md` §5 (plantilla de brief y de nota de revisión).
7. **Esfuerzo por defecto**: medio para iteraciones, alto solo para el plan y la prueba de estilo → nota en `skills/motion-architect`.

**Descartamos:**
- Su **estética por defecto** (negro + rejilla + glow coral + tarjetas numeradas iguales): son AI-23 y AI-26; `lint-motion.mjs` ya las marca.
- **Mascota con rebote** en piezas de marca seria (AI-10); solo en piezas lúdicas con spring de ζ ≥ 0.35.
- **Omitir permisos** como modo por defecto, y skills que instalan dependencias sin revisión.
- **Descargar referencias de Pinterest** con sitios de terceros: guardar enlace + captura para análisis interno, sin redistribuir.
- El pipeline HTML → JPG → MP4 hecho a mano: ya lo cubren Remotion y HyperFrames con render determinista.
