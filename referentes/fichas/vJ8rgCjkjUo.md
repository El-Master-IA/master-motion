# Hyperframes: ¡la IA crea motion graphics por ti! ¿Se merece el hype?

| Campo | Valor |
|---|---|
| Canal | Creatubers (Pedro) |
| URL | https://youtu.be/vJ8rgCjkjUo |
| Duración · idioma · fecha | 12:24 · español (España) · 2026-04-28 |
| Tipo | tutorial con IA + prueba comparativa (Claude vs DeepSeek) |
| Stack | Windows · winget (Node.js LTS, FFmpeg) · HyperFrames (`npx hyperframes init/doctor/preview/render`) · Claude Code con la skill de HyperFrames · Claude Sonnet 4.6 (plan Pro de 20 €) · DeepSeek V4 Pro por API dentro de Claude Code · Whisper (lo instala Claude) · GSAP |

## En una frase
Prueba honesta de HyperFrames para poner motion graphics sobre un video de cámara a partir de su transcripción: instalación y comandos, cómo funciona por dentro, el mismo prompt con Claude y con DeepSeek, cuánto tardan y gastan, y por qué el resultado aún «no tiene alma».

## Proceso paso a paso
1. **[0:00] Promesa:** los gráficos que se ven en pantalla los hizo Claude Code con HyperFrames; habrá comparativa Claude vs DeepSeek.
2. **[0:21] Qué es HyperFrames:** framework open source de HeyGen que compone video con HTML. Flujo: tu video de fondo + motion graphics, títulos, transiciones y subtítulos encima → MP4. Gratis; el límite es tu plan de IA.
3. **[1:21] Aviso:** hace falta soltura con la consola, aunque la instalación se hace una vez.
4. **[1:42] Instalación (Windows):** `winget install OpenJS.NodeJS.LTS` y `winget install Gyan.FFmpeg` (Mac: `brew install node ffmpeg`; Linux: suele traerlos).
5. **[2:42] Proyecto:** `npx hyperframes init mi-proyecto --human-friendly` y elegir un ejemplo base (recomienda el que trae video, texto animado y música). `npx hyperframes doctor` para comprobar dependencias. Consejo: si hay error, pegar el texto en un chatbot.
6. **[3:45] Vista previa:** `npx hyperframes preview` abre el Studio en localhost (timeline tipo editor; cuadro t_008: plantilla «HYPERFRAMES / THE SURVEY FINDINGS»).
7. **[4:06] Por dentro:** HTML con atributos especiales → Chrome headless captura cada cuadro → FFmpeg ensambla. Todo lo que se haga en HTML/CSS y se anime con GSAP sirve (transiciones, partículas, gráficos de datos, karaoke).
8. **[5:08] Claude Code:** en Windows `npm install -g @anthropic-ai/claude-code` (Mac/Linux, script `curl`); entrar en el proyecto, `claude`, y añadir la skill con `npx skills add heygen-com/hyperframes`; se invoca con `/hyperframes`.
9. **[5:51] Clip de prueba:** curiosidad de 30 s («¿más estrellas en la Vía Láctea o árboles en la Tierra?»).
10. **[6:11] El prompt (parafraseado):** «tengo `curiosidad.mp4` en este directorio; primero transcríbelo; luego crea una composición con el video de fondo y motion graphics que reflejen lo que digo; quiero animaciones vistosas, sincronizadas, relacionadas con la narración y fondo oscuro». Claude instala y ejecuta Whisper, crea `mi-video/`, escribe el código, choca con errores y los arregla; el usuario solo aprueba ediciones. En pantalla: `hyperframes lint` con 0 errores y 0 avisos, arreglo de un aviso de contraste WCAG, y un resumen que lista partículas decorativas (estrellas doradas y puntos verdes) con PRNG con semilla, 16 grupos de captions con palabras clave en dorado/verde y un «cierre cinematográfico».
11. **[7:14] Resultado con Claude Sonnet 4.6:** 27 min 6 s y 76 600 tokens; 89 % de la sesión del plan Pro (cuadro t_017). **Rompió el audio:** chisporroteo y volumen subido, inutilizable respecto al original. Además el usuario tuvo que pedir otra fuente porque subtítulos y textos salieron en **Times New Roman** (cuadro t_021).
12. **[8:15] Mismo proceso con DeepSeek V4** (API conectada a Claude Code, esfuerzo máximo): 24 min 11 s y 35 600 tokens (casi la mitad), 0,06 USD. Resultado «incluso más discreto».
13. **[9:40] Tres formas de editar:** el timeline del Studio (escribe en el HTML), editar el HTML a mano, o pedírselo a Claude Code (lo más práctico en composiciones complejas).
14. **[10:21] Tres inconvenientes:** lento (más de 20 min para < 30 s), muchos tokens con Claude, y gráficos que «les falta alma y son bastante esquemáticos» [11:02]; los compara con las presentaciones de Apple (inserta metraje de producto de Apple) y concluye que sirve para aligerar trabajo, no para igualar a Cavalry, After Effects, Fusion o Autograph.
15. **[11:43] Conclusión:** herramienta prometedora que cambia casi a diario; el video quedará obsoleto pronto.

## Cómo lo hace (técnica)
- **Contexto que da:** ninguno más allá del prompt de una línea con adjetivos («vistosas», «sincronizadas», «fondo oscuro») y la skill oficial de HyperFrames. No hay referencias, marca, paleta, tipografía ni storyboard.
- **Trabajo del agente:** transcribe con Whisper local, planifica bloques por tiempo (el resumen lista tramos como «15,6–21,0 s Reveal: 8× más árboles que estrellas» y «21,0–26,5 s cierre cinematográfico»), escribe una composición con el video como clip de fondo y overlays, usa PRNG con semilla para partículas (determinismo correcto) y corre `lint` hasta 0 avisos.
- **Motion del resultado Claude (cuadro t_016):** columna izquierda sobre el video oscurecido: antetítulo en versalitas «VÍA LÁCTEA», cifra enorme «400.000» en grotesca condensada amarilla, «MILLONES» en blanco, nota pequeña gris; subtítulos abajo centrados con la palabra clave en amarillo; partículas tipo brasas flotando.
- **Resultado DeepSeek (cuadro t_019):** video oscurecido con un titular grande centrado «¿QUÉ CREES QUE HAY MÁS?» con contorno, más subtítulo plano.
- **Control de calidad:** solo el linter de HyperFrames y verlo en el Studio; nadie revisa el audio ni las fuentes antes del render.

## Resultados
- **Claude:** jerarquía tipográfica correcta (antetítulo → cifra → unidad → nota) y alineada a la izquierda; legible. Pero redundante (titular y subtítulo dicen lo mismo), partículas doradas decorativas (AI-30), «cierre cinematográfico» genérico, y fallo de fuente (Times New Roman por defecto).
- **DeepSeek:** texto centrado sobre video oscurecido (AI-21), sin sistema visual.
- **Tiempo y costo:** Claude 27 min / 76,6 k tokens / 89 % de una sesión Pro; DeepSeek 24 min / 35,6 k tokens / 0,06 USD.
- **Se nota IA:** ambos. El propio autor lo dice y lo contrasta con el metraje de Apple (cuadros sc_017–sc_022): pantalla partida con máscara en forma de píldora que pasa de gráfico a producto real, icono de oreja junto a un plano real del oído, match cuts de producto. Ahí está la diferencia: el gráfico dialoga con imagen real y con un objeto, no flota encima.

## Limitaciones y errores que muestra
- **[7:28] Audio roto:** el render re-procesó la pista del video original (chisporroteo + ganancia). Lección: el audio del metraje no se toca; se pasa tal cual y se mezcla al final.
- **Fuentes que caen a Times New Roman:** la fuente no estaba cargada al renderizar (en el código se ve una familia de Google Fonts referida desde la web, cuadros sc_014–sc_015).
- **Lento y caro en tokens:** buena parte del tiempo es instalar y ejecutar Whisper dentro de la sesión.
- **Prompt de adjetivos:** sin reglas ni referencias, ambos modelos dan el promedio.
- **Versión vieja:** el video es de abril de 2026; HyperFrames cambió mucho (ver «Qué adopta», punto 1).

## Recursos citados
- HyperFrames — github.com/heygen-com/hyperframes — **revisado** (clon en la máquina con GPU, commit `841e90f` del 2026-11-07: CLI con `init`, `doctor`, `preview`, `lint`, `check`, `snapshot`, `transcribe`, `render`, `diff`; skills `hyperframes`, `hyperframes-cli`, `style-sampling`, `reverse-any-video`, `remotion-to-hyperframes`; `--human-friendly` aparece en la doc de la skill de registry).
- Claude Code (`npm install -g @anthropic-ai/claude-code` / `claude.ai/install.sh`) — herramienta.
- DeepSeek V4 (API) — no aplica.
- Curso de DaVinci Resolve, enlaces de Amazon — no aplica.

## Qué adopta Master Motion
1. **`kb/traduccion-hyperframes.md`, actualización de la CLI y del ecosistema (fecha del commit revisado):** comandos vigentes (`init --human-friendly`, `doctor`, `preview`, `lint`, `check`, `snapshot --at`, `transcribe`, `render --quality draft|delivery`, `diff`), instalación de skills (`npx skills add heygen-com/hyperframes`), **motion blur nativo** (`data-motion-blur`, ver ficha bQ_8Eu-hWCs) y la skill `remotion-to-hyperframes` como vía oficial para portar composiciones nuestras con verificación cuadro a cuadro. Marcar la tabla §5 «Motion blur → no nativo» como obsoleta.
2. **Regla de audio de metraje (`kb/07-sonido-y-sync.md` + `scripts/master.sh`):** el overlay se renderiza sin audio y la pista original se remezcla al final con FFmpeg (`-map 0:v -map 1:a`, copiando o re-codificando sin cambiar ganancia); verificación automática: diferencia de loudness integrado entre fuente y salida ≤ 0,5 LU y sin clipping (true peak ≤ −1 dBTP). En Remotion, `<OffthreadVideo>` con volumen 1 y la misma verificación.
3. **Guardia de fuentes (`scripts/lint-motion.mjs` + `kb/03-tipografia-cinetica.md` §1):** fuentes siempre locales; en HyperFrames `document.fonts.load()`/`document.fonts.check()` antes de medir y antes de render; en Remotion `loadFont` esperado. Regla nueva: `fontFamily` sin `@font-face` local o sin `loadFont` → error; y en los stills, comparar la métrica de un texto de control contra la fuente esperada para detectar el fallback serif.
4. **Transcripción fuera de la sesión (skill `skills/master-motion`, intake):** el JSON de palabras llega hecho desde la máquina con GPU (Whisper con GPU), como ya dice `kb/07` §1; Claude no instala ni ejecuta Whisper durante la composición. Ahorra buena parte de los 24–27 min.
5. **`kb/10-anti-look-ia.md` §3, ejemplo de «brief de adjetivos»** (refuerza AI-45 de la ficha dTWwA2u42tc): «vistosas, sincronizadas, fondo oscuro» produce partículas doradas, texto centrado y subtítulos redundantes. Añadir AI-46 «titular repite el subtítulo»: el texto grande lleva el dato o la palabra clave; la locución completa va solo en captions.
6. **Preset nuevo `StatCallout` (`studio/src/components/presets/`):** para cabeza parlante: columna en el tercio libre (no sobre la cara), antetítulo en versalitas → cifra enorme con `CountUp` → unidad → nota; zona segura de cara configurable; entra por máscara y sale más rápido con curva `-in`. Escena de muestra `Preset-StatCallout-horizontal` sobre metraje de prueba.
7. **`kb/04-transiciones.md` y `kb/11-referentes.md`:** técnica de la referencia Apple que él muestra: pantalla partida con máscara en forma de píldora que pasa de gráfico a producto real, e icono gráfico emparejado con un plano real (match cut gráfico ↔ metraje). Regla: el gráfico dialoga con la imagen real o con un objeto; no flota encima del video.
8. **Ruteo de modelos (skill, nota de costo):** DeepSeek gastó la mitad de tokens con peor dirección. Usar el modelo barato solo para tareas mecánicas (arreglar avisos del linter, generar JSON de captions) y el modelo fuerte para dirección y storyboard.

**Descartamos:** el prompt de una línea con adjetivos, las partículas doradas decorativas, el texto centrado sobre video oscurecido, los subtítulos más titulares redundantes y dejar que el agente re-procese el audio del metraje.
