# How To Make Insane Video Editing With Opus 5.5 (Claude Motion)

| Campo | Valor |
|---|---|
| Canal | kaye.creatives (Karima) |
| URL | https://youtu.be/FJZkfjM8WhI |
| Duración · idioma · fecha | 15.3 min · inglés · subido 2026-11-07 (ficha: 2026-11-07) |
| Tipo | tutorial con IA + prueba a ciegas IA vs motion designer humano |
| Stack | Claude Desktop con carpeta de proyecto (Opus 5.5, esfuerzo "Extra", "Bypass permissions"; conectores Higgsfield y Notion — cuadros `sc_031`, `sc_037`) · MCP de Higgsfield (generación de imágenes y video para B-roll) · skills propias `claude-motion` (`talking-head-reels`, `voiceover-glass-reel`; el adjunto visible se llama `claude-motion-reels.skill`) · salida `reel.jsx` + MP4 |

## En una frase
Dos pruebas a ciegas: Claude edita un talking head vertical (cortes, captions, B-roll generado, motion, split screen) y luego arma un reel de motion design puro solo con la voz; se compara con un motion designer humano en calidad, tiempo y costo.

## Proceso paso a paso

**Prueba 1 · Talking head 9:16** — [2:00]–[8:05]
1. [1:42] Graba un talking head vertical crudo; el mismo clip va a su amigo motion designer y a Claude.
2. [2:05] Según ella no hace falta Claude Code ni AE/Premiere; Claude extrae cuadros para ver dónde está la cara, lee el guion para cortar silencios y tomas malas, y sincroniza animaciones con palabras. **Ojo:** la interfaz que muestra (carpeta "Experiment", "Bypass permissions", archivos `reel.jsx` y comandos ejecutados) es el modo de código de Claude Desktop, no el chat simple.
3. [2:47] Conecta el **MCP de Higgsfield** a Claude (en la página de Higgsfield: botón MCP → Claude → Connect) para que genere imágenes y clips de B-roll dentro de la conversación.
4. [3:09] Chat nuevo con **4 entradas** (cuadros `t_007`, `sc_037`): (1) clip crudo sin cortar; (2) guion en `.txt` para sincronizar cortes y captions; (3) **2–3 referencias visuales**: reels cuyo estilo le gusta (dos `.mp4`), captura de una fuente (Anton) y una paleta de Pinterest — "the more references you feed AI, the better" [3:55]; (4) el archivo de skill con reglas de layout, espaciado y curvas [3:55]–[4:17].
5. [4:17] Brief en lenguaje llano, sin términos técnicos, describiendo qué quiere en cada momento. Contenido del brief (según el post de Higgsfield y el cuadro `t_013`): editar en 9:16 dentro de Claude usando el MCP para buscar o generar footage; cortar pausas largas y errores; nivelar audio para redes; palabras clave grandes en **Anton** y frases secundarias en **serif fina**; captions abajo; paleta **rojo, blanco y B-roll en blanco y negro**; B-roll que coincida con lo dicho (clips de películas y del experimento); pantalla completa la mayoría del tiempo y **split screen** (footage arriba, persona abajo) al explicar cómo funcionó; abrir con los logos de los 4 modelos; cerrar con CTA por comentario; exportar MP4.
6. [5:01] Claude entrega `Experiment_reel_v1.mp4` (log visible en `t_013`: leyó 6 archivos, usó la skill, llamó a Higgsfield 6 veces, ejecutó 9 comandos, creó `reel.jsx`).
7. [5:46] Revisión de v1 con criterio de retención: los primeros 5 s lentos; el titular de la tarjeta superior chico; en el bloque central se queda **4 s en la cara sin movimiento en pantalla**.
8. [6:08] Corrección: agrega más referencias para el bloque central + nota **cuantificada** (cuadro `t_013`): ritmo **15 % más apretado** entre cortes, texto cinético **25 % más grande**, entradas más rápidas que **calcen en el beat de la voz**, **sombra sutil** para leer sobre la camisa. v2: editó `reel.jsx`, 2 llamadas a Higgsfield, 3 comandos (`t_019`).
9. [6:29] Prueba a ciegas A/B; [6:54] revelación: A = humano, B = Claude.
10. [7:43] Tiempo: ~50 min de ella (referencias + chat + iteraciones) vs ~5,5 h del humano.

**Prueba 2 · Motion design solo con la voz** — [8:05]–[12:10]
11. [9:09] Mismo chat con MCP; mismo video crudo pero indicando que **solo se usa el audio**; guion; una **carpeta de referencias de motion design puro**; una **segunda skill** distinta [9:35].
12. [9:35] Brief llano (post de Higgsfield): cortar pausas y errores, no mostrar a la persona, video de motion design que explique visualmente cada frase; abrir en **lienzo oscuro con textura** con reveal rápido de una **tarjeta de vidrio 3D** en colores de marca; **cambiar de layout cada 2–3 s**; mezclar tipografía cinética palabra por palabra, **diagramas de UI animados** y B-roll cinematográfico generado con Higgsfield; profundidad, **grano sutil** y acentos de brillo en todo el video.
13. [10:21] Revisión de v1: tipografía principal chica en el centro; las tarjetas de vidrio entran lento y la energía visual va detrás de la voz.
14. [10:45] Corrección (post de Higgsfield): cada clip generado dentro de un **marco de vidrio flotante** con borde fino brillante y **push-in suave**; en la sección de 3 puntos, **grilla en perspectiva moviéndose** al fondo y **cada palabra clave cambia de color justo cuando la dice**.
15. [11:08] Revelación: A = Claude, B = humano.

**Análisis y veredicto** — [12:10]–[15:03]
16. [12:19] Pros de Claude: velocidad y consistencia (un reel en ~45 min → 5 reels en el tiempo de 1), iterar sin culpa, B-roll a medida con Higgsfield.
17. [13:04] Contras: "it has zero creative intuition" [13:10] (referencias débiles → resultado genérico); sin control manual: si una palabra queda corrida no se arrastra, hay que volver a pedir y esperar otro archivo.
18. [13:29] Lo que aporta el humano: gusto, humor, timing emocional, transiciones a medida y micro detalles.
19. [13:53] Mercado: talking head editado 200–500 USD; motion completo desde cero 500 USD o más; con Claude, suscripción + créditos de Higgsfield ≈ un par de dólares por reel.
20. [14:17] Veredicto: la IA hace ~80 % del trabajo pesado y el humano pone el 20 % de gusto.

## Cómo lo hace (técnica)

**Estructura del prompt (las 4 entradas + brief)**
- Material crudo + guion literal + referencias (video de estilo, fuente, paleta) + skill con reglas de diseño + brief escrito como a un editor amigo, momento por momento.
- El brief fija: formato, qué cortar, nivel de audio, **jerarquía tipográfica de dos fuentes** (display condensada para keywords, serif fina para lo secundario), posición de captions, paleta cerrada (rojo, blanco, B-roll B/N), tipo de B-roll y su fuente, **cuándo usar split screen**, apertura y CTA, formato de salida.

**Modelo y esfuerzo**
- Opus 5.5 con esfuerzo **Extra** en las pruebas (cuadros `sc_031`, `t_013`); en una pantalla de apoyo aparece "Medium" (`t_005`). No da una recomendación explícita de esfuerzo.

**Iteración**
- Notas de revisión **con números** (15 %, 25 %) y con el **porqué** (retención en los primeros 5 s, legibilidad sobre la camisa).
- Si una sección queda pobre, **más referencias solo para esa sección** en vez de reescribir todo.
- Claude edita el mismo `reel.jsx` (código del video) y re-renderiza: iteraciones baratas.

**Edición de talking head**
- Cortes de pausas y tomas malas desde el guion; nivelación de audio.
- Captions abajo + palabras clave grandes en Anton + frases secundarias en serif fina (`t_014` B: "brutal" serif + "CHOICE" Anton en rojo sobre B-roll B/N).
- B-roll generado con Higgsfield según la frase; B/N para unificar.
- **Split screen** vertical: footage arriba, persona abajo, al explicar el mecanismo.
- No muestra recorte del sujeto ni elementos detrás de la persona (la segmentación aparece solo como gráfico en el cierre, `t_030`).

**Motion design desde la voz**
- Cambio de layout cada 2–3 s; tipografía palabra por palabra en sync; diagramas UI; marcos de vidrio con push-in; grilla en perspectiva; keyword que cambia de color al pronunciarse; grano y profundidad.

**Control de calidad**
- Revisión humana de v1 con criterios de retención (primeros 5 s, tiempo sin movimiento en pantalla, tamaño de titulares, energía visual vs voz).

## Resultados
- Cuadros del resultado de Claude: B-roll B/N con figuras en rojo/verde y título "brutal CHOICE" (`t_014`); frame vertical con un maniquí naranja generado y caption chico centrado (`t_012`); clip dentro de un marco de vidrio oscuro con borde turquesa brillante (`t_017`, prueba 2); polaroids con logos de modelos y texto "when you take Grok" sobre grilla clara (`t_021`, rotulado "Made by Claude"); "THE EXPERIMENT" sobre plano verde (`t_023`).
- Tabla comparativa (`t_029`): Claude 45 min / 5 reels / iteración libre / B-roll IA fresco / cero intuición / volver a pedir / ~20 USD por reel; diseñador: días / 1 reel / culpa de pedir cambios / búsqueda de stock / gusto, humor, timing / arrastrar a mano / 200–500 y 500+ USD. (En la tabla dice "20$ per reel" y en la voz "un par de dólares": cifra inconsistente.)
- Tiempo: 50 min (prueba 1) y "under an hour" [12:19] (prueba 2) vs 5,5 h del humano en la prueba 1.
- Veredicto de la autora: la brecha es menor de lo que la gente cree; para contenido diario está dividida.
- **Lo que se nota hecho con IA:** el humano gana justo en lo que nuestra KB llama oficio: push de cámara que sigue la voz, whooshes y hits orgánicos, transición 3D de cámara entre temas, micro rebotes en iconos [7:20], [11:55]. En la versión de Claude: marcos de vidrio con glow turquesa y grilla en perspectiva (AI-22/AI-23), B-roll generado con anatomía y textura de maniquí (AI-41), caption chico centrado.

## Limitaciones y errores que muestra
- v1 lenta en el arranque y con 4 s "muertos" en cara (AI-08 de nuestra KB, cámara muerta).
- Tipografía principal chica en ambas pruebas; entradas lentas que van detrás de la voz.
- Sin control manual fino: cada ajuste es un re-prompt y un re-render.
- Calidad depende de las referencias: sin buenas referencias, genérico.
- Afirmación engañosa: dice que basta con el chatbot, pero usa carpeta de proyecto, permisos omitidos y ejecución de comandos.
- Los costos por reel son inconsistentes entre la voz y la tabla.

## Recursos citados
| Recurso | Estado |
|---|---|
| Post "Claude Motion 2" en Higgsfield (prompts completos) — https://higgsfield.ai/s/claude-motion-2-kaye-creatives-zJgoqE | revisado (resumen en `_raw/fuentes/higgsfield-kaye-claude-motion.md`) |
| Skill `talking-head-reels.zip` | bloqueado (requiere sesión en Higgsfield) |
| Skill `voiceover-glass-reel.zip` | bloqueado (requiere sesión en Higgsfield) |
| MCP de Higgsfield para Claude | no revisado aquí (tenemos higgsfield conectado en el estudio) |
| Fuente Anton | revisado (Google Fonts, licencia OFL) |

## Qué adopta Estudio Motion
1. **Notas de revisión cuantificadas** (porcentajes de ritmo y tamaño, snap a la voz) → `skills/motion-architect`, paso de revisión: cada nota se traduce a parámetros (`gapFrames × 0.85`, `fontSize × 1.25`, entrada alineada a la sílaba tónica ±2 f según `kb/07` §2) en vez de reescribir la escena.
2. **Regla de densidad de eventos en talking head**: máximo ~3 s (90 f a 30 fps) sin evento visual (corte, caption de keyword, B-roll, push) → `kb/02-tiempos.md` + regla nueva en `scripts/lint-motion.mjs` (extiende AI-08 para composiciones con talking head). Los primeros 5 s con un evento cada ≤ 1,5 s.
3. **Cambio de layout cada 2–3 s** en piezas de solo voz → `kb/02-tiempos.md` (ritmo de piezas explicativas), con la salvedad de AI-11: variar el intervalo, no metrónomo.
4. **Split screen 9:16** (footage arriba, persona abajo) → **preset nuevo `SplitStack`** en `studio/src/components/presets/` (o variante vertical de `SplitReveal`), con reglas de cuándo usarlo: explicación de mecanismo, comparación, demo.
5. **Par tipográfico display condensada + serif fina** y **paleta cerrada de 2 colores + B-roll en B/N** para unificar material heterogéneo → `kb/03-tipografia-cinetica.md` §1 (pares) y `kb/06-color-y-textura.md` (B/N como pegamento visual de B-roll mixto).
6. **Keyword que cambia de color al pronunciarse** → verificar que `KaraokeCaption` lo soporte con el acento de marca y timestamps de Whisper; si no, agregar prop `accentWords`.
7. **Referencias por sección**: cuando un tramo falla, agregar referencias solo para ese tramo → `kb/11-referentes.md` §5.
8. **B-roll generado por frase** con Higgsfield/Magnific como paso opcional de `skills/video-director`, siempre con revisión AI-41 (manos, anatomía, texto) y conversión a B/N o grade de marca antes de entrar al timeline.
9. **Lo que el humano hizo mejor como checklist del estudio** → `kb/10-anti-look-ia.md` (sección "oficio que la IA omite"): push de cámara sincronizado con la voz (`CameraRig`), whooshes y hits en transiciones (`kb/07` §5), transición 3D entre temas (`zoomThrough`/`DepthCards`), micro rebotes en iconos (overshoot ≤ 8–12 %).

**Descartamos:**
- **Marcos de vidrio con borde brillante y grilla en perspectiva** como estética base: AI-22/AI-23.
- La idea de que alcanza con el chat: en el estudio el flujo corre en Claude Code con repo, presets y linter.
- Los costos publicados como referencia de precio: son inconsistentes y no incluyen créditos de generación reales.
- Las skills de Higgsfield (bloqueadas); su contenido útil ya está en el post de prompts.
