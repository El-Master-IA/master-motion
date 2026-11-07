# Motion graphics con IA: Cómo crearlos con un prompt maestro (gratis)

| Campo | Valor |
|---|---|
| Canal | David Zamora |
| URL | https://youtu.be/3rb-Wg4MjRk |
| Duración · idioma · fecha | 13:30 · español (España) · 2026-11-05 |
| Tipo | tutorial con IA |
| Stack | Pinterest + descargador web · Claude (plan gratuito según él; en pantalla Opus 5.5 «Extra») para analizar el vídeo y escribir el prompt maestro · Google Flow (Omni Flash, 9:16, x1; modo agente para encolar clips) · Google AI Studio (TTS de Gemini Flash, voz preset) · CapCut o similar para montar |

## En una frase
Convierte un motion graphic de referencia en un «prompt maestro»: Claude disecciona el vídeo (ritmo, paleta, tipografía, cámara, transiciones, audio) plano a plano y lo generaliza en una plantilla que trocea cualquier guion en clips de 8 s con el mismo estilo, que luego genera Omni Flash y se montan con una voz TTS.

## Proceso paso a paso
1. **[0:00–1:44] Promesa.** No es una plantilla: la IA analiza el lenguaje visual de una referencia y lo convierte en un prompt reutilizable para cualquier guion. Casos: motivacionales, educativos, shorts, anuncios, vídeos sin mostrar la cara.
2. **[1:44] Referencia.** Busca «motion graphics» en Pinterest y elige uno acorde a la temática del guion (eligió un reel editorial de fondo crema con objetos 3D: bombilla, reloj, cerebro, código de barras, palabra clave en rojo). Lo descarga con un descargador web.
3. **[2:45] Análisis del estilo en Claude.** Sube el MP4 con un prompt de análisis (bloqueado). Tarda «un buen rato» y más cuanto más largo es el vídeo. En pantalla se ve lo que devuelve: resumen técnico (17,87 s, 720×1280, 25 fps), estilo en una línea, **ritmo medido** (13 beats, media ~1,37 s por beat, el más corto ~0,73 s), motivos recurrentes, paleta global con hex por rol (fondo crema, texto negro, rojo para palabras clave, gris), notas de audio, y un **desglose plano a plano** con tiempos, composición, elementos, textos (peso, color, tamaño en px, posición en % de la altura) y transición de salida.
4. **[4:09] Réplica directa.** Copia el prompt de réplica que Claude deja al final y lo pega en Google Flow: Vídeo · 9:16 · x1 · Omni Flash. El resultado se parece mucho a la referencia.
5. **[5:51] Prompt maestro.** En la misma conversación pega un segundo prompt (bloqueado) que transforma el análisis en una plantilla para cualquier texto. En pantalla se ve su estructura: rol (director de motion graphics y prompt engineer), parámetros con valores por defecto (modelo destino, duración de clip 8 s, formato 9:16 720×1280 24 fps, idioma de prompts inglés, idioma del texto en pantalla, modo de audio solo SFX / completo / mudo, voz, música, modo de texto frase clave o subtítulo completo, marca opcional) y salida: mapa de secuencias + un prompt independiente por clip.
6. **[6:54] Guion de prueba.** Pide a Claude un guion de ~1 min sobre aplicar IA en el trabajo; Claude lo segmenta con marcas de tiempo por bloques (gancho, problema, cómo aplicarla, cierre) y el texto en pantalla de cada bloque.
7. **[7:15] Aplicación del maestro.** Pasa el guion; sale el mapa de secuencias y los prompts por clip. Ventaja: generar y rehacer clip a clip con control de lo que se ve y se dice. En pantalla los prompts incluyen tokens de color hex, tipografía de referencia, «push-in lento 100→108 % en cada plano», un whoosh en un instante concreto y negativos (sin logos, sin personas reales, sin texto extra).
8. **[7:55] Generación clip a clip** en Flow con la misma configuración.
9. **[8:38] Modo agente de Flow.** Con el modo vídeo y Omni seleccionados, le pega varios clips a la vez «sin voz y sin sonido» y los encola. Aviso: consume los puntos diarios gratuitos mucho antes.
10. **[10:02] Voz en off** en Google AI Studio: filtro de modelos de audio, Gemini Flash TTS, una voz preset, estilo narración; borrar anotaciones de Claude del texto. Él mismo se equivoca con el género de la voz elegida.
11. **[11:35] Montaje** en CapCut (o FilmCraft) y vídeo final (~1 min) a partir de [12:04].

## Cómo lo hace (técnica)
- **Análisis como especificación**: la clave es pedir a Claude una ficha técnica del vídeo con números (duración, fps, resolución, ritmo medio y extremo, hex por rol, tamaños y posiciones en %) y un desglose plano a plano. Es casi el mismo «motion spec» que produce nuestro `reference-analyst`, pero en texto libre.
- **Separación análisis → plantilla → instancias**: tres prompts encadenados en una misma conversación; la plantilla tiene parámetros con valores por defecto y produce prompts autónomos (cada clip lleva todo el estilo dentro, no depende del anterior).
- **Motion pedido**: lo que describe el análisis de la referencia: alternancia de planos crema y negros, objetos 3D grandes y aislados, palabras que entran una a una con la clave en rojo, giros de cámara con desenfoque de movimiento como transición, push-in lento constante, sellos y códigos de barras como acentos gráficos, golpe de sonido en cada cambio.
- **Sonido**: el clip se genera sin voz; la voz va aparte (TTS) y los SFX los pide al modelo en el prompt o se añaden en el montaje.
- **Revisión**: visual, clip a clip; si uno falla se regenera solo ese.

## Resultados
- Cuadros: referencia y réplica con fondo crema, rejilla fina, reloj despertador 3D, bombilla, «It rewards *strategy*» con la clave en rojo, círculo blanco con texto sobre un hombre trajeado en blanco y negro, código de barras. Los clips del guion nuevo mantienen paleta y objetos.
- Tiempo/coste: todo en capas gratuitas (Claude free, Flow con puntos diarios, AI Studio, CapCut). No da tiempos; el análisis «tarda un buen rato» y el modo agente agota los puntos del día.
- Nivel: estilo editorial consistente entre clips, mejor que un prompt suelto. Lo que se nota IA: objetos 3D de render genérico flotando en el vacío; texto pequeño con fallos (se ve una palabra suelta sin sentido en un plano del reloj); el movimiento es el «flotante» típico del modelo, sin curvas de autor; los cortes entre clips de 8 s no comparten velocidad ni dirección porque cada clip se genera aislado; voz TTS de preset; la propia referencia usa una grotesca tipo Inter/SF centrada (AI-21).

## Limitaciones y errores que muestra
- Prompts de análisis y maestro tras la comunidad de Skool: el vídeo muestra el resultado, no la instrucción.
- El análisis depende de que Claude «vea» el vídeo; con vídeos largos tarda más y puede perder detalle.
- Cada clip es una generación independiente: continuidad de transiciones y sincronía con la voz quedan al montaje manual.
- El texto en pantalla lo escribe el modelo de vídeo: riesgo de erratas (visible en un clip) y de cambiar la palabra exige regenerar.
- **[9:19]** Modo agente = puntos diarios agotados. **[11:20]** Error al elegir voz (creía femenina, era masculina). Licencia de la referencia: replica muy de cerca un vídeo ajeno; él no lo matiza.

## Recursos citados
- Prompt de análisis, prompt maestro y paso a paso (davidzamora.blog/recopilacion-de-prompts → comunidad «Inercia Base» en Skool) — **bloqueado (login)**.
- Comunidad privada (lista de espera) — no aplica.
- Pinterest, descargador de Pinterest, Claude, Google Flow, Google AI Studio, CapCut / FilmCraft — herramientas.

## Qué adopta Estudio Motion
1. **Ampliar el «motion spec» del agente `reference-analyst`** (plugin motion-architect; en el repo, `skills/motion-architect`): añadir campos que él obtiene y nosotros no fijamos: ritmo como lista de beats con media y extremos (s), motivos recurrentes, roles de color con hex, tamaños de texto en px y posiciones en % del alto, transición de salida por plano, y «lo que no tomar». Volcarlo en el YAML de `kb/11-referentes.md` §5.
2. **Plantilla parametrizada (prompt maestro → composición)**: en lugar de prompts para un modelo de vídeo, que el spec genere un **archivo de props** para nuestras composiciones (paleta, tipografía, duración por escena, modo de texto frase clave/subtítulo, modo de audio). Destino: `studio/src/lib/formats.ts` + un `style.json` por referente consumido por los presets. El guion se trocea en escenas con el mismo mapa (gancho → problema → desarrollo → cierre).
3. **Ritmo medido como objetivo**: en `kb/02-tiempos.md`, usar la media y la dispersión de beats de la referencia como meta, y comprobarlas con AI-11 del linter (desviación estándar mínima) en lugar de copiar los tiempos exactos.
4. **Estilo «editorial crema + palabra roja»** como preset de look/tipo para piezas educativas: fondo crema con grano y rejilla fina, objeto héroe (render de Blender, no IA genérica), `MaskTitle` por palabra con la clave en color de acento, sello/código de barras como acento gráfico (`LineDraw`). Destino: escena de ejemplo en `examples/` usando `Look`, `MaskTitle`, `BlenderLayer`. Corrige sus tells: display con carácter en vez de Inter centrado (AI-21) y objeto con sombra en superficie (AI-31).
5. **Transición «giro de cámara con blur» entre planos**: ya cubierta por `whip`; añadir a `kb/04-transiciones.md` la variante rotacional (roll 15–30° + blur de movimiento en el pico) que usa esta referencia.
6. **Voz**: si se usa TTS gratuito (Gemini Flash TTS) para borradores, limpiar el guion de anotaciones y dirigir pausas (AI-42); para entrega, voz dirigida o clonada (`kb/07-sonido-y-sync.md`).

Descartamos: generar el motion con Omni Flash por clips de 8 s (sin continuidad entre cortes, texto no fiable, sin control de curvas) y replicar una referencia casi plano a plano: tomamos parámetros, no el vídeo.
