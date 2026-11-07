# How i make motion graphics just by typing to Claude

| Campo | Valor |
|---|---|
| Canal | The Tech Girl (Sanjana / anjanagowtham) |
| URL | https://youtu.be/QZQqxNepbzs |
| Duración · idioma · fecha | 10:36 · inglés · 2026-11-02 |
| Tipo | tutorial con IA (prompts en la descripción) |
| Stack | Claude desktop, pestaña **Code**, entorno Local, Opus 5.5 (esfuerzo High), modo de permisos Manual → Accept edits · Remotion (`create-video --blank`) + **skills oficiales de Remotion** (`npx remotion skills add`) · Remotion Studio en el panel de vista previa · Node LTS (brew/winget) |

## En una frase
Cómo dejar Remotion listo con un solo prompt de instalación y luego hacer piezas tipo keynote (una línea de tiempo de iPhones) escribiendo prompts muy específicos, iterando en lenguaje natural y separando los datos del código de animación.

## Proceso paso a paso
1. **[0:00–0:44] Ejemplos** (con la etiqueta «CREATED USING CLAUDE AND REMOTION»): línea de tiempo del iPhone (cuadro t_001: fondo casi negro, «• Every iPhone, 2007–2026», año enorme «2017», «Home button out, Face ID in» en rojo anaranjado, lista de modelos con el activo resaltado, contorno del iPhone X con pantalla en degradado magenta y «5.8"», perfil lateral «7.7 mm», regla de años abajo con punto activo); taza de café 3D con vapor y bokeh (cuadro sc_004); maqueta de navegador minimalista con producto blanco (sc_015).
2. **[1:11–2:52] Qué es Remotion:** videos con código en vez de timeline; «flipbook» de 30 imágenes por segundo → MP4 que entra en cualquier editor. Por qué código: preciso y reutilizable; los años y modelos viven en un archivo pequeño y cambiar una línea actualiza toda la pieza.
3. **[3:06] Qué hace falta:** Remotion es gratis para individuos y equipos de hasta 3 personas, también comercial; Claude Code requiere plan de pago (Pro 20 USD/mes o 17 anual); Mac o Windows.
4. **[4:04] Configurar Claude desktop:** pestaña Code (no Chat), selector de entorno en **Local**, abrir una carpeta (`Documents/Motion Graphics`), permisos en **Manual** para ver y aprobar cada paso al principio; luego **Accept edits**.
5. **[5:11] Prompt de instalación** (PDF): Claude comprueba sistema (en Mac, versión mínima), instala Node LTS (Homebrew o instalador; winget en Windows) sin saltarse pedidos de contraseña, crea el proyecto con `npx create-video@latest --yes --blank my-motion-graphics` (pregunta si la carpeta ya existe), comprueba que estén las **skills oficiales de Remotion** (`.agents/skills` o `.claude/skills`) o las instala con `npx remotion skills add`, hace una prueba de 3 s («Setup complete ✓» con fundido y escala sobre fondo oscuro), la renderiza a `out/test.mp4`, abre Studio en el panel de vista previa y termina con un resumen (ruta del proyecto, dónde salen los renders, qué falló).
6. **[5:55] Paso importante:** abrir una **sesión nueva** con la carpeta del proyecto para que Claude cargue las skills de Remotion; sin ellas, a veces inventa APIs que no existen y la animación se rompe.
7. **[6:11] Prompt del iPhone:** composición `IPhoneTimeline` 1920×1080, 30 fps, ~40 s; contenido: todos los iPhone insignia desde 2007, **verificando años y nombres con búsqueda web**; movimiento: la cámara recorre la línea de tiempo, cada marcador de año entra con spring, el nombre y una característica suben con fundido, los teléfonos son contornos simples que evolucionan (botón de inicio → notch → Dynamic Island); estilo: fondo oscuro, texto blanco y azul de acento, sans limpia, «feel de keynote»; final: zoom out a la línea completa y cartela de título; **datos en un archivo aparte editable**. La versión que pega en pantalla (cuadro t_013) es más larga: hex de cada color (fondo #0A0A0A, línea #3A3A3A, puntos blancos con brillo azul #4DA3FF, nombre de modelo #A0A0A0), Inter vía `@remotion/google-fonts`, años en negrita, y reglas técnicas: todo con `useCurrentFrame()`, `interpolate()` y `spring()`, nada de transiciones CSS, nada de logo ni marcas de Apple, abrir Studio al terminar.
8. **[6:40] Vista previa:** «open Remotion Studio in the preview pane» (cuadro t_014: Studio en localhost:3001, composición de 1920×1080 a 30 fps con duración de 15 s, no los 40 pedidos).
9. **[6:51] Iteración:** «slow down from 2007 to 2012 part, it feels rushed».
10. **[7:10] Vertical y sonido:** «make a 9x16 vertical version» (cuadro t_015: Claude hace el layout sensible a la orientación, registra una composición 1080×1920 con la cámara bajando, lint y revisa cuadros verticales); para SFX, soltar un archivo de whoosh y pedir que suene en cada transición.
11. **[7:27] Render:** «render this as an MP4 and open the folder»; tarda porque fotografía cada cuadro.
12. **[7:48] Cinco consejos:** (1) ser específico: «be specific» [7:48] con fondo, acento, fuente, ritmo y final; (2) meter la marca en `public/` (logo, colores, fuentes, música) y pedir que la use; (3) datos en archivo aparte (años, cifras de gráficos); (4) quedarse en la misma sesión mientras se itera; (5) verificar datos antes de publicar.
13. **[9:08] Lo que no le gusta:** render local lento; la primera versión sale «plana» sin dirección; solo gráficos (no edita metraje); límites de uso del plan Pro; no usar logos de otras marcas sin permiso (por eso dibujó contornos genéricos).
14. **[9:57] ¿Reemplaza a After Effects?** No para profesionales; sí para creadores que necesitan cartelas, timelines, gráficos y tercios inferiores.

## Cómo lo hace (técnica)
- **Estructura del prompt de pieza:** nombre de la composición + dimensiones + fps + duración → contenido con verificación web → movimiento en viñetas (cámara, entradas, evolución del objeto) → estilo (fondo, colores con hex, familia y pesos) → final → datos fuera del código → reglas técnicas de Remotion (animar por frame, sin CSS transitions) y legales (sin marcas ajenas).
- **Contexto:** las skills oficiales de Remotion cargadas al abrir la sesión en la carpeta del proyecto; la marca en `public/`; la memoria del proyecto (cuadro t_018: Claude guarda la preferencia «datos en archivos aparte» en la memoria y corre `tsc --noEmit` + `eslint` antes de terminar; el panel marca ~12 min de sesión, lectura aproximada).
- **Iteración:** cambios en lenguaje natural con el tramo concreto («2007–2012 se siente apurado»), misma sesión, verificación en Studio.
- **Motion del resultado:** paneo de cámara a lo largo de la regla de años, marcadores con spring, año activo enorme, lista con el modelo activo en blanco y el resto en gris, contorno del teléfono que cambia de forma; final con zoom out.

## Resultados
- **Lo que se ve:** pieza limpia, legible y bien jerarquizada (año gigante → titular de característica en color → lista → objeto a la derecha → regla de años abajo). Correcta para un canal de tecnología.
- **Tiempo y costo:** no da tiempo de producción; el costo es el plan de Claude (20 USD/mes) y Remotion gratis para individuos.
- **Se nota IA / plantilla:** es el «keynote por defecto»: negro + Inter + azul de acento (AI-21), pantalla del teléfono con degradado magenta-morado (cerca de AI-20), composición centrada en caja con márgenes negros, springs genéricos. La taza 3D tiene el look de CG plástico con orbes de bokeh flotando (AI-30). Ella misma admite que la primera versión sale plana.

## Limitaciones y errores que muestra
- **[9:14] Primera versión plana** hasta que se dirige con precisión.
- **[9:08] Render local lento**; **[9:30] límites de uso** del plan Pro al iterar mucho.
- Solo grafismo; no corta ni edita metraje.
- Desfase entre lo pedido y lo hecho: se pidieron ~40 s y la composición en Studio dura 15 s; el texto del prompt publicado es más corto que el que pega en pantalla (sin hex ni reglas técnicas).
- Sonido ingenuo: un whoosh en cada transición (delator barato según la ficha bQ_8Eu-hWCs).

## Recursos citados
- Prompts del video (Google Drive) y prompt del iPhone (Google Docs) — **revisado** a partir de las copias locales `_raw/fuentes/tech-girl-iphone-prompt.txt` y `_raw/fuentes/Claude Remotion Setup Prompt.pdf`; la versión ampliada solo se vio en el cuadro t_013.
- Remotion (remotion.dev) y `npx create-video@latest` — herramienta.
- Skills oficiales de Remotion (`npx remotion skills add`) — no revisado en este análisis.
- Claude desktop (claude.com/download) — herramienta.

## Qué adopta Estudio Motion
1. **Plantilla de brief de pieza en la skill `skills/motion-architect` (intake):** composición (id, tamaño, fps, duración) → contenido + verificación web de datos → movimiento por viñetas (cámara, entradas, evolución del objeto, final) → estilo con tokens de marca (hex, fuentes del estudio, nunca Inter por defecto) → datos en archivo aparte → reglas técnicas (kit de `motion.ts`, sin CSS transitions, sin marcas ajenas). Es el antídoto práctico al «brief de adjetivos» (AI-45/46 de las fichas dTWwA2u42tc y vJ8rgCjkjUo).
2. **Datos fuera de la animación (`kb/00-principios.md` + `studio/src/data/`):** cada composición con datos (timelines, cifras, listas) los lee de un JSON validado con zod; los presets reciben los datos por props. Así un cambio de fecha es una línea y no un re-prompt.
3. **Preset nuevo `TimelineScroller` (`studio/src/components/presets/`):** regla de años con paneo de cámara (usa `CameraRig`), marcador activo con `springs` del kit, año activo grande con `CharCascade`/`MaskTitle`, lista con el ítem activo resaltado, y un slot para un objeto que evoluciona (morph de contorno con `@remotion/paths`). Variantes horizontal y vertical (la cámara baja en 9:16).
4. **Orientación en todos los presets:** cada preset con escena `-landscape` y `-portrait` y layout que lee `useVideoConfig()`; `scripts/stills.mjs` renderiza ambas para revisar.
5. **Skills oficiales de Remotion en el estudio:** comprobar que `studio/` tenga las skills de Remotion (`.claude/skills` o `.agents/skills`) en el `/bootstrap` y anotar en `README.md` (Comandos) que después de instalarlas hay que abrir una sesión nueva en la carpeta del estudio.
6. **Checklist de cierre de tarea (skill):** `tsc --noEmit` + `eslint` + `scripts/lint-motion.mjs` + stills antes de dar por terminada una composición, como hace Claude en su sesión.
7. **`kb/07-sonido-y-sync.md`:** dejar como contraejemplo explícito «un whoosh en cada transición» (ver contención en la ficha bQ_8Eu-hWCs).
8. **Verificación de datos con fuentes** antes de animar cualquier pieza con fechas o cifras (regla compartida con la ficha bQ_8Eu-hWCs).

**Descartamos:** el look keynote por defecto (negro + Inter + azul), las pantallas con degradado magenta-morado, la escena 3D de taza con bokeh, y el whoosh en cada corte.
