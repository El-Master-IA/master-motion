# Claude Made These Animated Videos (No Remotion, $0)

| Campo | Valor |
|---|---|
| Canal | AI Madame (presentadora: avatar «Nova») |
| URL | https://youtu.be/bQ_8Eu-hWCs |
| Duración · idioma · fecha | ~6:50 · inglés · 2026-11-02 |
| Tipo | tutorial con IA (regala la skill «Explainer Card Director») |
| Stack | Claude desktop (pestaña Cowork en la nube o Code local), Opus 5.5 · skill «Explainer Card Director» · HyperFrames + GSAP 3.14.2 local · Chrome headless · Python: faster-whisper (tiempos por palabra), Piper TTS (voces gratis), librosa (tempo y drop), **earshot** de Leonxlnx (banco de 252 SFX hechos en código + modelo de mezcla + crítica) · FFmpeg (motion blur por `tmix`, loudnorm) |

## En una frase
Un explainer de 20–45 s dibujado 100 % en SVG/GSAP sobre un **layout fijo** (título, ilustración ancla, tarjeta que se voltea por paso, tracker de pasos y un personaje opcional), cronometrado por la voz palabra a palabra y con un diseño de sonido «de contención» medido sobre films de lanzamiento profesionales; sin modelos de imagen ni de video, por eso cuesta solo tokens (100–200 k por pieza de 30 s).

## Proceso paso a paso
1. **[0:00–0:42] Muestra: «Your phone's GPS secretly needs Einstein».** Título grueso naranja que cae letra a letra, subtítulo manuscrito, globo terráqueo con satélite a la izquierda (el ancla), tarjeta a la derecha («THAT'S WHY / EINSTEIN / GIVES DIRECTIONS») con la cabeza «Dex» asomando, tracker de cuatro nodos con ✓ (SPEED, GRAVITY, TOTAL, DRIFT).
2. **[0:42] Sus reglas de costo.** «Keep it cheap» [0:42]: nada de modelos de video (queman créditos por clip), solo voces gratis monetizables, y Claude **no dibuja desde cero**: el motor ya está escrito y Claude solo escribe la historia.
3. **[1:03–1:47] Más muestras** (microondas de Percy Spencer; «por qué el cielo es azul»). El del cielo usa el **segundo estilo** de la skill (kinetic typography): fondo negro, antetítulo «STEP 1 · THE LIGHT», «SUNLIGHT» en grotesca condensada, «EVERY COLOUR» con letras de colores que rebotan y un sol con rayos que se abre en un prisma (cuadro t_004).
4. **[1:26] Costo:** 100 000–200 000 tokens por video de 30 s; en el plan Pro, «docenas por semana».
5. **[2:05–2:38] Instalación.** App de escritorio de Claude → web ai-madame.academy → Skill Manager → descarga del zip.
6. **[3:03] Qué trae el zip:** `SKILL.md` (instrucciones: hechos, guion, tiempos, sonido), `README` (qué instalar, pasos para Windows), `lib/` (el motor, «por eso es barato»), `template/` (video de arranque), `scripts/` (chequeo del equipo, tiempos de cada palabra, drop de la música, mezcla, copiar un estilo, render), `fonts/`, `examples/`.
7. **[3:41] Instalar en Cowork:** subir el zip y escribir «instala esta skill». Claude pregunta dónde (aquí, en tu equipo o ambos), instala Node, FFmpeg, HyperFrames, Chrome, paquetes Python, earshot, una voz Piper y GSAP local, y renderiza un video de prueba. En pantalla (cuadros t_009–t_010) Claude reporta dos arreglos: la descarga del zip de earshot desde GitHub estaba bloqueada (lo clonó) y HyperFrames no pudo bajar su Chrome (usó `HYPERFRAMES_BROWSER_PATH`); borrador «Sun to Earth» de 17 s, 1080p, 30 fps, ~−15,9 LUFS. Consejo: Cowork corre en la nube y se reinicia cada sesión; subir el zip en Ajustes → Skills o usar la pestaña Code para dejarla instalada.
8. **[4:50] Demo completa: Krakatoa.** Le pide historias reales y elige una; Claude **verifica los hechos y muestra fuentes**, escribe guion y **plan de beats** (qué se oye y qué se ve), voz gratuita «Fenrir», construye la animación sobre la voz, agrega música y SFX y «escucha» el resultado con earshot. El resumen en pantalla (cuadro t_011) describe cada beat con su sonido (riser → flash → hit en «exploded», anillo de onda, contador de vueltas, final con un solo golpe y una campana en la tonalidad de la música) y la crítica: «launch-grade», 20 de 22 métricas en rango, sonido casi mono y algo áspero en medios.
9. **[5:58] «Match my style».** Subir una foto o video de referencia y pedir «haz algo así»: lee colores, líneas y movimiento y construye la historia en ese look.
10. **[6:12] Cierre.** Desde ~6:45 la transcripción repite una frase en bucle: alucinación de Whisper sobre la cola en silencio (útil como aviso para nuestro pipeline).

## Cómo lo hace (técnica)

**Contexto y flujo que impone la skill (descrito, no copiado)**
- **Chequeo previo obligatorio** (`check.py`): no avanza hasta «READY»; muestra los comandos de instalación y pide permiso antes de instalar.
- **Una sola ronda de preguntas con valores por defecto** («responde go»): tema, duración (20/30/45 s) y formato (16:9 o 1:1), voz (propia / Piper / ninguna), música (muy recomendada), personaje sí/no y color de acento, estilo propio o «match my style».
- **Investigación + guion + tabla de beats y aprobación antes de construir.** Estructura gancho → 2–4 pasos → veredicto → bonus opcional → remate; un paso = una línea de voz = una tarjeta; ~2,2 palabras/s; números escritos como se dicen. La tabla de beats tiene columnas: línea, contenido de tarjeta, qué hace el ancla, reacción del personaje, rol de sonido, acción del tracker.
- **Rama «tu propia voz»:** entrega solo el guion de locución (un párrafo por beat, números en letras, conteo de palabras), **espera el audio real**, lo transcribe y usa las palabras que de verdad se dijeron; la animación sigue a la voz y nunca se re-cronometra, acelera ni corta la voz. Duración = inicio + largo medido con ffprobe + 1,5–2 s.
- **Todo cuelga de palabras:** cada acción se ubica con `cue("palabra", n)` sobre los tiempos de Whisper, nunca con segundos tecleados. Primera línea a ~0,6 s; cada línea siguiente tras la anterior + 0,3–1,0 s; con música, los pasos se ajustan a inicios de compás y el gran reveal cae en el **drop** (que `beats.py` detecta).

**Reglas fijas (parafraseadas)**
- Todo dibujado en código; un solo ancla que no se mueve de sitio y se transforma (color, partes, escala, cosas que orbitan) en vez de cortar a otras escenas; la tarjeta lleva los números, grandes y cortos, una idea por paso.
- **Sincronía física:** cuando algo se llena en el ancla (anillo, líquido, trayecto), la barra de progreso y el contador de la tarjeta se llenan en el mismo instante y a la misma velocidad.
- **Prohibido por «plantilla de IA»:** fundidos entre pasos (voltear la tarjeta o transformar el ancla en su lugar), glows por todas partes, ráfagas de partículas, lens flares, degradados, texto en las esquinas, pausas de más de ~1 s sin movimiento, `Math.random`, animaciones CSS o timers.
- Un color de acento (#ff7a45 por defecto) + tinta + papel; un segundo color solo dentro de la ilustración.
- Ahorro de tokens: revisar con `hyperframes snapshot` y `sound.py --dry` antes de renderizar; ediciones pequeñas; el final se renderiza una sola vez. «Sé honesto»: Claude no puede ver ni oír, así que reporta lo medido y pide al usuario verlo una vez.

**Gramática de movimiento del motor (`lib/explainer.js`, leído)**
- Una timeline GSAP pausada, ruido con semilla, sin animación CSS; todo es función de la timeline.
- Patrón que se repite en cada paso: la tarjeta se voltea → se activa el nodo del tracker → el ancla actúa → barra y contador se llenan juntos → ✓ con campana → reacción del personaje. «La repetición es claridad.»
- **Volteo de tarjeta:** `scaleY` a 0,02 en 0,16 s con `power2.in` y vuelta a 1 en 0,42 s con `back.out(2)`; el personaje salta a la vez (0,16 s arriba, 0,45 s `bounce.out`). Entradas con `back.out(1.7–2.4)`, salidas con curva de entrada; lineal solo en conteos y órbitas.
- Varias cosas pequeñas se mueven juntas (ancla + barra + contador + ojos del personaje), nunca una sola. Antes de un momento pesado, un beat de quietud y luego golpe (sello + sacudida corta) **en un tiempo fuerte**.
- Recursos narrativos: «lento» = el ancla se arrastra mientras el contador corre; «rápido» = repetición veloz (tres zips); comparación = una cosa sobrepasa literalmente a la otra (espiral que pasa un anillo, barra que cruza una línea).
- **Acabado dibujado a mano:** filtro SVG `feTurbulence` + desplazamiento sobre todos los trazos y **«boil» a 8 fps** (cambia la semilla del ruido cada 0,125 s, ciclando 4 semillas); grano de papel con otro `feTurbulence`; trazos de tinta de 5–7 px, rellenos pastel planos, brillo blanco.
- Personaje «Dex»: cabeza con manos sobre la tarjeta, expresiones (feliz, sorprendido, preocupado, sueño, sudor), asiente, salta, sigue con la mirada la acción del ancla y hace lip-sync con las palabras; balanceo continuo de ±2–3° con `sine.inOut`.

**Diseño de sonido (`scripts/sound.py` + earshot, leído)**
- La página solo **registra cues** (`EX.sound(rol, t, {gain, pan, keep, pri})`); `sound.py` abre la página en Chrome headless, lee los cues y la voz, aplica reglas y mezcla `audio/bed.wav` (música + SFX, 48 kHz estéreo), stems y un `sound_report.txt` con lo descartado y por qué.
- **Roles según lo que se ve:** pop al aterrizar una tarjeta/palabra (land en la última de una serie); campana al completar un paso (sube por una escala pentatónica en la tonalidad de la música); whoosh corto en el volteo; whoosh en los ~2 grandes movimientos de cámara del film; riser solo hacia el reveal (≤ 1); hit/drop en el remate, sobre el drop de la música; tick **solo cuando un contador fija su valor final**; snap/click en toggles. **Sin sonido:** cursores, barras de progreso, órbitas, hovers, cortes duros, conteos (la música carga el movimiento continuo).
- **Contención (la aplica el script):** un sonido por gesto; nada pequeño a menos de 0,25 s de un golpe grande; ≤ 1 riser y ≤ 1 swell por film, ≤ 2 whoosh largos; whoosh corto separado ≥ 1,8 s; presupuesto de ~10 gestos sonoros por 10 s (los ticks no cuentan); prioridad a los momentos grandes; `keep` para lo que debe sonar sí o sí.
- **Una sola paleta:** un kit (`launch`: suave, corto, registro medio; `calm`, `crisp`, `minimal`), tomas que rotan para no repetir dos veces seguidas.
- **Tiempos y niveles automáticos (medidos por earshot):** los golpes cortos adelantan la imagen ~60 ms, el pico del whoosh cae ~37 ms después; cada SFX queda 3–10 dB sobre la música justo antes; la música va −9 LU respecto a la voz, se agacha ~5 dB bajo la voz (ataque 80 ms, release 250 ms) y **baja 6–12 dB durante 0,3–0,5 s antes de un hit** y vuelve con él; fade de salida.
- **Delatores baratos (nunca):** whoosh en cada corte, sonido en cada palabra, destellos para «magia», pitch aleatorio, reverb en sonidos diminutos, mezclar librerías, beeps y pings senoidales, no tener música.

**Render y control de calidad**
- `hyperframes lint` + `hyperframes snapshot --at t1,t2,…` (un cuadro por beat) y revisar la hoja: nada se solapa (contadores vs barras, palabras vs borde), números legibles, personaje entero, subtítulos sin tapar el tracker, ancla en el mismo sitio en todos los cuadros.
- `render.py draft` → 30 fps rápido. `render.py final` → **render a 120 fps, `tmix` de 2 cuadros con pesos iguales y se queda con uno de cada dos → 60 fps con motion blur** (180 fps = 3 sub-cuadros, más suave), `loudnorm I=−14 TP=−1 LRA=11`, H.264 CRF 18 + AAC 192 k; imprime fps y loudness (ebur128). Costo: ~15 s de render por segundo de film en 2 núcleos a 120 fps; `final60` sin blur a mitad de tiempo.
- `render.py critique` → earshot puntúa el film contra 7 films de lanzamiento (o contra el perfil sonoro de la referencia del usuario). Verificación extra: `silencedetect` para comprobar que las entradas de voz coinciden con el plan.

**«Match my style» (`scripts/style.py`, leído)**
- Muestrea la referencia a 10 fps en 160 px; detecta cortes por diferencia entre cuadros con umbral robusto (mediana + 6·MAD, mínimo 18); calcula cortes por 10 s, plano mediano, energía de movimiento (calmo / medio / rápido), brillo, saturación; paleta por k-means de 7 colores + acento sacado solo de píxeles muy saturados; tinta por luminancia; del audio, tempo, onsets/s y LUFS.
- Sugiere ajustes: presupuesto de SFX = onsets/s × 3 (entre 6 y 16), preset de sonido según movimiento, layout de tipografía cinética si hay > 6 cortes/10 s. Hace hoja de contacto (un cuadro por plano) que Claude **mira**, y con earshot completo un perfil sonoro de la referencia.
- Con eso escribe una **STYLE CARD** (layout, colores, tipografía, movimiento, ritmo, sonido y «lo que no se copia») para aprobar antes de construir. Regla: la referencia fija el estilo, nunca el contenido.

## Resultados
- **Lo que se ve:** layout limpio y legible en 16:9: papel crema, tinta negra, acento naranja, display Luckiest Guy (gruesa, infantil) + Patrick Hand (manuscrita); ancla con trazo grueso y temblor de línea; tarjeta con sombra desplazada; tracker con ✓; Dex. Krakatoa: globo con volcán humeante, barco, isla, tarjeta «STEP 4 OF 4 / SILENT BUT MEASURED», subtítulo inferior. El estilo cinético (cielo azul) es más enérgico y menos plantilla.
- **Tiempo y costo:** 100–200 k tokens por 30 s, sin créditos de modelos; render final 7–15 min por 30 s en CPU (según README). No dice cuánto tarda la conversación completa.
- **Sale bien:** la sincronía (todo cae en palabras y en el drop), la jerarquía de la tarjeta (antetítulo → valor grande → etiqueta → nota), la contención sonora y el QA medible (LUFS, crítica, silencedetect).
- **Se nota IA / plantilla:** todos los videos tienen **la misma composición** (título arriba, ancla izquierda, tarjeta derecha, tracker abajo): a la tercera pieza se reconoce el molde. Rebotes `back.out` de 2–2,4 en casi todo (estética infantil). La presentadora es un avatar generado (pelo rosa, hoodie, estudio neón), lo más «IA» del video. Según la propia crítica, el sonido sale casi mono y áspero en medios.

## Limitaciones y errores que muestra
- **[3:56] Instalación frágil:** descarga de earshot bloqueada y Chrome de HyperFrames sin descargar; se resolvió clonando y apuntando a un Chrome existente.
- **[4:10] Cowork en la nube pierde la instalación** al cerrar la sesión.
- Solo 2D: la skill reconoce que no hace bien 3D, live action ni personajes de anime.
- Voces Piper en inglés de EE. UU. (dos con licencia comercial segura); para español no hay voz gratis equivalente.
- Render en CPU lento a 120 fps; con límite de 10 min por comando hay que bajar a 60 fps sin blur.
- Claude no ve ni oye: depende de stills, mediciones y de que el usuario lo mire una vez.
- Licencia de la skill: uso libre, pero **prohibido republicarla** (solo compartir el enlace).

## Recursos citados
- Skill «Explainer Card Director» (ai-madame.academy → Skill Manager) — **revisado** en `_raw/fuentes/explainer/explainer-card-director/` (SKILL.md, README, lib/explainer.js, scripts/render.py, sound.py, style.py). No se ejecutó nada.
- earshot (github.com/Leonxlnx/earshot, MIT, v0.4.1, commit `4ac3d2a` del 2026-11-06) — **revisado** (README y estructura) en `servidor-casa:/srv/data/estudio-motion-refs/_fuentes/repos/earshot`.
- HyperFrames (heygen-com/hyperframes) — **revisado** (repo en servidor-casa, commit `841e90f`).
- Música gratis y prompts del sitio de AI Madame — no aplica (no descargados).
- Piper TTS, faster-whisper, librosa, GSAP — herramientas, no aplica.

## Qué adopta Estudio Motion
1. **`kb/07-sonido-y-sync.md`, nueva sección «Contención y roles»:** tabla imagen → rol de SFX (pop, land, campana, whoosh corto/largo, riser, hit, tick solo al fijar el valor, snap) con lo que va **sin sonido** (barras, órbitas, conteos, hovers, cortes duros); reglas numéricas (un sonido por gesto, nada pequeño a < 0,25 s de un golpe, ≤ 1 riser, ≤ 2 whoosh largos, whoosh corto ≥ 1,8 s, ~10 gestos/10 s); offsets (golpe −60 ms, pico de whoosh +37 ms); niveles (SFX 3–10 dB sobre la música previa; música −9 LU vs voz; ducking ~5 dB; **bajada de 6–12 dB 0,3–0,5 s antes del hit**); y la lista de delatores baratos. Corrige la fila de la tabla actual «Texto que entra por palabras → ticks» a «nada».
2. **Integrar earshot al pipeline de sonido (en servidor-casa), por fases.** Ver la evaluación al final. Destino: `scripts/sound/` (script propio `sound-bed.py`, no copia del de AI Madame), entorno `uv` en el servidor, crédito en `third_party/`.
3. **Linter (`scripts/lint-motion.mjs` + `kb/10-anti-look-ia.md`), reglas de sonido nuevas** sobre un `sfx-cues.json`: whoosh en > 50 % de los cortes → warning; > 1 riser → warning; SFX a < 0,25 s de un hit → info; > 10 gestos en una ventana de 10 s → warning; mismo rol en cada palabra → warning. Para explainers, perfil de AI-08 más estricto: 30 f (1 s) sin movimiento → warning.
4. **Motion blur en HyperFrames: actualizar `kb/05-camara-y-profundidad.md` (línea de «no nativo») y `kb/traduccion-hyperframes.md` §5.** El repo actual de HyperFrames ya trae blur nativo opt-in (`data-motion-blur="on"`, `data-motion-blur-shutter` 240° por defecto, samples, tiers `filter`/`capture`, avisos en `hyperframes check`). Dejar la receta de AI Madame (render a 120 fps + `tmix=frames=2` + quedarse con 1 de cada 2 → 60 fps) como alternativa en post para lo que el blur nativo no cubre (giros y zooms con tier `filter`).
5. **`scripts/master.sh` (servidor): master y verificación:** `loudnorm I=-14:TP=-1:LRA=11`, lectura con `ebur128=peak=true`, `ffprobe` de fps y duración, y `silencedetect=n=-32dB:d=0.25` para comparar las entradas de voz con el plan. Alimenta la regla de loudness que ya está en `kb/07` §6.
6. **`scripts/ref-measure.py` (servidor), implementación propia:** mide una referencia (cortes/10 s, plano mediano, energía de movimiento, paleta k-means + acento por píxeles saturados, brillo, tempo, onsets/s, LUFS) y genera hoja de contacto de un cuadro por plano. Se le pasa al agente `reference-analyst` de motion-architect para que su motion spec lleve números medidos y no solo lo que «ve». Añadir a la skill `skills/motion-architect` la **style card** (layout, colores, tipografía, movimiento, ritmo, sonido, «lo que no se copia») como puerta de aprobación.
7. **Skill `skills/motion-architect`: tabla de beats y rama de voz propia.** Columnas: línea de voz · texto en pantalla · acción del elemento principal · rol de sonido · cambio de estado. Regla: con voz real, el guion se reescribe con lo que de verdad se dijo y la animación sigue a la voz (nunca se re-cronometra la voz).
8. **Helper `cue(palabra, n)` en `studio/src/lib/`** sobre el JSON de Whisper (palabra → frame), para que ninguna composición use segundos tecleados; documentarlo en `kb/07` §2.
9. **Presets nuevos (`studio/src/components/presets/`):** `FlipCard` (volteo `scaleY` 1 → 0,02 en 5 f con curva `-in`, vuelta en 13 f con `overshoot`; contenido antetítulo / valor / etiqueta / nota) y `StepTracker` (nodos que se encienden, segmento que se dibuja con `stroke-dashoffset`, ✓ al completar). En `CountUp`, prop `syncWith` para atar barra y contador a la misma curva y duración que la acción, y evento `onLock` para el tick final.
10. **`Look` (`kb/06-color-y-textura.md`):** prop `boil` (cambia la semilla del desplazamiento de línea cada 4 f a 30 fps ≈ 8 fps, ciclo de 3–4 semillas) para estilos dibujados a mano. Solo con estilo ilustrado, nunca en piezas corporativas.
11. **`kb/07` §1 (transcripción):** recortar o pasar VAD sobre la cola en silencio antes de Whisper y desactivar el condicionamiento al texto previo; esta misma transcripción muestra el bucle de alucinación al final.
12. **Regla de proceso (skill):** verificar hechos con fuentes y mostrar el guion + plan antes de animar; ahorrar tokens con stills y `--dry` antes de cualquier render; el final se renderiza una vez.

**Descartamos:** el layout fijo título/ancla/tarjeta/tracker como forma por defecto (es plantilla reconocible); Luckiest Guy + Patrick Hand; el personaje Dex y cualquier avatar generado; rebotes `back.out(2–2,4)` generalizados (choca con AI-10 en piezas de marca); voces Piper para español; renderizar a 120 fps en CPU del PC.

### Evaluación: ¿integrar earshot en el estudio?
**Qué es.** Herramienta MIT de Leon Lin (v0.4.1, «Alpha») que da «oídos» a un agente en dos capas:
- **Ligera, sin modelos:** banco de 252 SFX guardados como código (recetas de síntesis; 15 ajustados a grabaciones CC0 con créditos) que se renderizan por id en segundos con perillas `dur`, `apex` (pico del whoosh a ±5 ms del objetivo) y `pitch`; auditoría de cada toma (clics, colas cortadas, clipping, pitch que sube); **kits** por rol con presets `calm`, `crisp`, `minimal` y `launch` (este último trae `bed_db`, `offset_ms` y `min_gap_ms` medidos y helpers `bed_level`, `gain_db`, `place`, `space_run`). Dependencias: numpy, scipy, soundfile, soxr, librosa, pyloudnorm.
- **Completa:** CLAP + etiquetador AudioSet (~1,1 GB, CPU), con `describe`, `match`, `find`, `timeline --video --cues`, `sheet` (PNG anotado que un agente puede leer), `critique` (contra 7 films de lanzamiento) y `profile` (perfil propio a partir de films de referencia). También como servidor MCP. Cada llamada por CLI carga los modelos (20–40 s); para varias, MCP o un solo proceso Python.

**Por qué sí.** Cubre el hueco más grande del estudio: Claude no oye. Nos da (a) SFX deterministas y sin problemas de licencia para el 80 % de los gestos UI, (b) colocación y niveles medidos en lugar de «a ojo» y (c) una **puerta de QA sonora automática** (crítica, línea de tiempo, sincronía con los cortes) que hoy no existe. Encaja con `kb/07` (audio primero, −14 LUFS, SFX al final).

**Riesgos.** Alfa con API cambiante (fijar commit); los sonidos sintetizados pueden sonar «de código» en momentos héroe (la prueba ciega publicada es de un oyente y 15 ensayos: evidencia débil); la crítica optimiza contra 7 films de lanzamiento (Goodhart, sesgo a estética de launch: un VSL o un tutorial no deberían parecerse a eso); solo CPU, y la CPU del servidor es modesta (Ryzen 5 3400G), aceptable para films de < 2 min.

**Recomendación: sí, en tres fases en servidor-casa, sin instalar nada todavía:**
1. **Fase A (ligera):** entorno `uv` en el servidor con earshot fijado a commit; formato `sfx-cues.json` (`{rol, t, gain, pan, keep, pri}`) que exportan las composiciones (Remotion: helper `sfxCue(rol, frame)` que escribe un manifiesto en lugar de leer el DOM); `scripts/sound/sound-bed.py` propio que aplica las reglas del punto 1, renderiza el kit `launch`/`calm` y mezcla `bed.wav` + `sound_report.txt`; Remotion reproduce `bed.wav` como un solo `<Audio>`.
2. **Fase B (escuchar):** instalar el modo completo en el servidor y correr `earshot critique` + `earshot timeline --video --cues` después de cada render final (`out/qa/sound.json`), integrado al reporte del linter como info/warnings; construir con `earshot profile` un **perfil propio** con las 3–5 mejores piezas de Alexander y puntuar contra él en vez de contra los films de lanzamiento.
3. **Fase C (héroes):** mantener librerías con licencia (ElevenLabs SFX, Epidemic/Artlist) para logo stings, hits y ambientes; earshot para UI, pops, ticks, whooshes y para medir y colocar todo.
