# How I Make Motion Graphics with Claude + After Effects (Full Setup)

| Campo | Valor |
|---|---|
| Canal | Artlist (canal oficial) |
| URL | https://youtu.be/3AIZ4FT61aw |
| Duración · idioma · fecha | 22.9 min · inglés · subido 2026-11-04 (ficha: 2026-11-07) |
| Tipo | tutorial con IA (Claude operando After Effects) |
| Stack | Claude Desktop (Opus 5.5, esfuerzo High, permisos Manual — visible en cuadro `sc_034`) · MCP de After Effects (servidor Node.js ≥ 24) · After Effects 2026 · MCP de Artlist (video generado, música, SFX, 3D; ElevenLabs v4 a través de Artlist) · Premiere Pro (pulido de audio vía XML) |

## En una frase
Cómo conectar Claude Desktop a After Effects por MCP para que construya composiciones reales y editables (capas, keyframes, expresiones, efectos, cámaras, render), con cinco ejemplos de dificultad creciente, sus costos en tokens y sus límites.

## Proceso paso a paso

**Arquitectura** — [1:02] Claude en el centro; a un lado el MCP de Artlist (genera imágenes, video, sonido, modelos 3D y descarga música/SFX de stock); al otro, un MCP de After Effects que manipula el proyecto igual que lo haría una persona: capas, shapes, keyframes, expresiones, efectos, cámaras y render. Todo lo que crea queda como capa normal de AE; se puede tomar el control a mitad de camino [1:26].

**Instalación (una sola vez)** — [1:47]–[3:38]
1. [1:47] Instalar **Node.js 24 o superior** (nodejs.org). El cuadro `t_001` muestra la descarga de `node-v26.x.pkg` (macOS).
2. [1:47] En AE: *Settings → Scripting & Expressions →* activar **"Allow Scripts to Write Files and Access Network"**.
3. [2:08] Usar **Claude Desktop** (no la versión web): el MCP local solo corre en la app.
4. [2:08] *Claude Desktop → Settings → Developer → Edit Config* abre la carpeta con `claude_desktop_config.json`. Copiar lo que ya tiene, pegarlo en un chat junto con el bloque de configuración del MCP de AE que viene en la descripción del video, y pedirle a Claude que **fusione los dos JSON** en uno. Pegar el resultado sobre el archivo, guardar y **reiniciar Claude** [2:51].
5. [2:59] Prueba: con AE abierto, preguntar si ve el proyecto de After Effects.
6. [3:05] **Conectar las carpetas del proyecto** en Claude Desktop para que pueda guardar y leer sus propios renders (base del autocontrol, ver ejemplo 4).
7. [3:13] Artlist: copiar la URL de MCP en artlist.io → *Settings → Connectors → Add Custom Connector* (nombre "Artlist", pegar URL) → *Authenticate* con la suscripción.
8. [3:27] *Settings → Capabilities →* agregar `*.artlist.io` a los dominios permitidos. Sin esto Claude genera assets en Artlist pero **no puede descargarlos** a la carpeta del proyecto.

**Ejemplo 1 · Rastro de puntos en loop infinito** — [3:50]–[5:33]
9. [4:02] Abrir AE con un proyecto vacío y **cerrar cualquier diálogo abierto**: un cuadro de diálogo modal bloquea la ejecución del script.
10. [4:24] Prompt de una línea describiendo el comportamiento, no las capas: un punto grande en recorrido de infinito y un rastro de puntos de colores que lo siguen, cada uno con su trayectoria levemente distinta.
11. [4:59] Claude no animó cada punto: escribió **una regla** (seguir al punto grande unos frames atrás) y le dio a cada punto su propio retardo, tamaño y color. Cero keyframes por punto (capítulo [3:50]).
12. [5:09] Editabilidad: al mover el trazado del punto líder, todo el rastro lo sigue. Cambios de fondo/color se piden de nuevo a Claude.

**Ejemplo 2 · Callouts con tracking sobre footage generado** — [6:36]–[9:58]
13. [6:58] Un solo prompt encadena todo: con dos *character sheets* y una locación genera la escena (video Artlist); la importa a AE; agrega etiquetas tipo desfile de moda pegadas a abrigo, gafas y botas con nombre, descripción y precio con números rodando; en gafas y botas el precio cae a la mitad con badge "half price"; busca música y SFX en Artlist, los descarga a la carpeta, los importa y **hace caer las etiquetas en el beat** [7:22]–[7:43].
14. [8:05] No usó el tracker de AE: **escribió su propio tracking por visión por computador** cuadro a cuadro; para las botas buscó los tobillos detectando piel en la pierna, **suavizó el jitter** y convirtió el resultado en keyframes.
15. [8:28] Agregó por su cuenta corchetes de encuadre ("brackets") sobre las botas para indicar que el objeto está "bloqueado".
16. [8:52] Detectó los beats de cada pista, alineó las etiquetas y revisó el balance música/SFX; **la primera mezcla salió muy fuerte y la corrigió sola** antes de que el autor la oyera [9:14].
17. [9:14] Nota del autor: los "bubble pops" se sentían infantiles → cambiarlos por **clicks de UI limpios**. [9:37] Pidió además sus **3 mejores opciones de música** para comparar.

**Ejemplo 3 · Panel de vidrio líquido desde una referencia** — [9:59]–[11:22]
18. [10:19] El look de vidrio (refracción no uniforme, cambia según cercanía al borde, color no uniforme) es difícil de describir: se le pasa **un video de referencia** (cubo de vidrio girando, stock de Artlist).
19. [10:39] Resultado del primer intento: **AE se colgó**. Claude detectó el problema, y tras reiniciar AE propuso un método más eficiente que no colapsara el equipo. Ese es el resultado mostrado (cuadros `t_003`, `sc_014`).

**Ejemplo 4 · Historia de email (referencias visuales)** — [11:22]–[14:46]
20. [12:17] Prompt v1 genérico (notificación → clic → bandeja → respuesta) → resultado con aspecto de mock-up genérico. El autor lo asume como falta de contexto.
21. [12:37] v2: **capturas reales** de su escritorio y bandeja + todo lo que la captura no dice: fondo degradado lila-azul, orden de entrada pieza por pieza (notificación desliza, cursor hace clic, ventana abre, respuesta se escribe) y **el texto exacto entre comillas**.
22. [13:17] Antes de entregar, Claude **renderizó stills y los miró**: corrigió un glow recortado por el borde de una capa y la barra de menú cortada por un push de cámara.
23. [13:37] Al 95 %: notas chicas. La fuente estaba mal → "verifica cuál debería ser la fuente real": Claude revisó las fuentes instaladas en la máquina, eligió la más cercana y la cambió en todas las capas (cuadro `t_004`: lista Consolas/Georgia/Segoe UI/Tahoma con puntaje de coincidencia).
24. [14:17] Beat extra: acercamiento a la pantalla con textura de píxeles al estar muy cerca; el autor solo describe la idea.
25. [14:37] Sonido: **solo cuando el visual está aprobado** (para no sonorizar algo que se va a cortar), SFX de Artlist descargados y colocados en AE; luego pide un **XML** del trabajo para abrirlo alineado en **Premiere Pro** y hacer mezcla, reverb y pulido a mano [15:01].

**Ejemplo 5 · Tipografía cinética + voz IA desde un brief** — [15:36]–[18:14]
26. [15:49] El brief vive **dentro de una capa de texto en Premiere**: guion exacto de la locución, tipo de voz, estilo de tipografía cinética, nivel de energía, visuales por escena. Se manda a AE como composición con Dynamic Link y se le dice a Claude el nombre de la comp, indicando que las instrucciones están adentro [16:29].
27. [16:29] Claude manda el guion a Artlist, genera la voz con **ElevenLabs v4 con audio tags**, la importa, descompone el guion en escenas según el brief y construye todo.
28. [16:51] v1: timing perfecto pero demasiado texto. Notas: qué conservar, qué no y **por qué**, más lo que quiere distinto. v2 [17:12] simula una ventana de AE llenándose de keyframes. Cambio de idea: el cursor parpadeante no tiene sentido en AE → timeline vacía con viento y polvo → Claude agregó una planta rodadora.
29. [17:54] Escala: **375 capas y más de 2.500 keyframes**; a mano 2–3 días, con Claude menos de una hora.

**Bonus 3D y cierre** — [18:14] Artlist genera modelos 3D que AE importa, pero requirió mucho forcejeo; conclusión: 3D es posible, pero donde brilla es en 2D. [18:49] Límites. [20:08] Ética de referencias. [20:45] Costos. [22:09] Consejo de tokens.

## Cómo lo hace (técnica)

### Conexión Claude ↔ After Effects (detalle)
- **Tipo de puente (confirmado en la descripción completa y en npm, 2026-11-07):** [`@kumoproductions/mcp-aftereffects`](https://github.com/kumoproductions/mcp-aftereffects) v0.3.2, MIT, ★168, Windows y macOS, AE 2024–2026, Node ≥ 24. Se registra en Claude Desktop con `"command": "npx", "args": ["-y", "@kumoproductions/mcp-aftereffects"]` o en Claude Code con `claude mcp add aftereffects -- npx -y @kumoproductions/mcp-aftereffects`. No pide plugin ni panel dentro de AE (salvo para manejar varias instancias). Tiene **modo solo lectura** con `AE_MCP_READONLY=1` para auditar un .aep sin tocarlo.
- **Cómo opera:** según su propia descripción, "atomic undo-grouped operations" y "single-frame rendering via file IPC": manda scripts a AE por intercambio de archivos, cada operación queda en un solo grupo de deshacer (por eso Ctrl+Z borra el build entero [19:19]) y renderiza cuadros sueltos para revisar. Eso explica el permiso "Allow Scripts to Write Files and Access Network" y que un diálogo abierto bloquee la ejecución [4:02]. Advierte que nombres de capas, expresiones y rutas del proyecto se envían al servicio de IA: cuidado con proyectos bajo NDA.
- **Alcance mostrado:** crear comps, capas sólidas/shape/texto, keyframes, expresiones (`valueAtTime`-style follow), efectos, cámaras, importar media, mezclar audio en la comp, renderizar stills para autoverificación y exportar XML para Premiere.
- **Lo que NO pasa por AE:** el tracking (CV propio en código, luego volcado como keyframes), el análisis de beats, la búsqueda de fuentes en el sistema. Claude usa el equipo como un entorno de código y AE como destino.
- **Requisitos de sesión:** AE abierto, sin diálogos modales; carpetas del proyecto conectadas a Claude Desktop; dominios del proveedor de assets permitidos.

### Prompts y contexto
- Describir **comportamiento** y no capas (ejemplo 1).
- Un prompt puede encadenar generación + import + motion + sonido + sync si la cadena está escrita en orden (ejemplo 2).
- Para looks difíciles de nombrar (vidrio), **referencia en video**; para UI, **capturas reales** + lo que la captura no dice (fondo, orden de entrada, texto literal entre comillas).
- Brief completo **antes** de abrir AE (ejemplo 5): voz, estilo, energía, visuales por escena. las decisiones creativas ya estaban en el brief y Claude solo ejecutó [16:29].
- Notas de iteración con estructura: conservar / cambiar / por qué / qué quiero distinto [16:51].
- Pedir **verificación de contexto** cuando el autor no sabe la respuesta (fuente real) [14:17].

### Motion
- Rastro con retardo por índice (regla única + offset temporal): patrón tipo `valueAtTime(time - i*delay)`.
- Tracked callouts: corchetes de bloqueo, precios con conteo rodante, badge de rebaja, entradas en beat.
- Email: entrada secuencial pieza por pieza, push de cámara al final con textura de píxel.
- Tipografía cinética: cada palabra cae en el frame exacto de la voz (solo es fiable si la voz está dentro de la comp, ver límites).

### Sonido
- SFX al final del proceso, música elegida entre 3 opciones, detección de beats, chequeo de balance música/SFX con autocorrección, reemplazo de SFX "caricaturescos" por clicks de UI. Pulido final (reverb, mezcla fina) en Premiere vía XML.

### Control de calidad
- Claude **renderiza stills y los inspecciona** (cortes por bordes de capa, encuadre de cámara) antes de entregar.
- El autor revisa el **movimiento** en el preview de AE: la IA no evalúa easing.
- Versiones guardadas manualmente porque el undo es por build entero.

## Resultados
- Cuadros vistos: rastro de puntos de colores siguiendo a un punto negro con halo sobre fondo gris claro (`sc_001`); callout circular sobre las gafas de un modelo generado (`sc_002`); título "LIQUID GLASS" con panel de vidrio, manchas azul/naranja desenfocadas y grilla blanca (`t_003`, `sc_014`); ventana de mail + panel de Claude buscando fuentes (`t_004`); túnel de marcos (`sc_005`); medidor "300M tokens" (`t_006`); ventana de AE vacía usada en la pieza de tipografía (`sc_004`).
- **Costos reportados** [20:45]–[22:09]: rastro infinito y vidrio ≈ 0,50 USD cada uno (los más baratos); el más caro fue la tipografía cinética, por las reconstrucciones tras notas, no por la complejidad. Semana completa de pruebas ≈ mil millones de tokens ≈ 27 USD en su plan Max 5x (suponiendo 80 % de uso mensual); solo los cinco ejemplos ≈ 13 USD; para seguir el tutorial, presupuestar ~300 M tokens ≈ 10 USD.
- **Tiempo:** tipografía cinética de 375 capas / 2.500+ keyframes en menos de 1 h (vs 2–3 días); todas las piezas del video en un par de horas frente a semanas a mano [0:20].
- **Veredicto del autor:** 2D es donde brilla; 3D todavía no. No reemplaza el gusto.
- **Lo que se nota hecho con IA:** el panel de vidrio es el look "glassmorphism + blobs de color + grilla" (AI-22/AI-25 de `kb/10`); el fondo degradado lila-azul del email cae justo en AI-20 (gradiente morado→azul); el rastro de puntos multicolor sobre gris es correcto pero genérico (orbes sin función narrativa, roza AI-30). Lo mejor logrado es lo **funcional**: tracking con corchetes y precios rodantes, y la UI de email calcada de capturas reales.

## Limitaciones y errores que muestra
- [18:49] "It checks still frames. Not motion." Si un ease se siente bien o mal sigue siendo decisión humana.
- [18:55] Sin la voz o el SFX **dentro** de la comp, Claude adivina dónde cae cada palabra.
- [19:10] El pegado a sujetos en movimiento a veces necesita segunda pasada.
- [19:19] **Ctrl+Z deshace el build entero**: guardar versiones al experimentar.
- [10:39] Una referencia pesada llevó a una solución que **colgó AE**; hubo que reiniciar y cambiar de método.
- [12:17] Prompts cortos → resultados genéricos: ante la ambigüedad elige una interpretación cualquiera.
- [18:14] 3D en AE vía modelos generados: mucho forcejeo.
- [22:09] Los chats largos encarecen: cada acción relee toda la conversación.

## Recursos citados
| Recurso | Estado |
|---|---|
| MCP de After Effects: `@kumoproductions/mcp-aftereffects` (github.com/kumoproductions/mcp-aftereffects) | revisado (README, npm v0.3.2, MIT) — no instalado: en este PC no hay After Effects, solo Creative Cloud |
| https://artlist.io/mcp (MCP de Artlist, conector remoto con login) | bloqueado (requiere suscripción Artlist) |
| https://nodejs.org (Node ≥ 24) | revisado (requisito estándar) |
| ElevenLabs v4 con audio tags (vía Artlist) | no aplica directo; tenemos ElevenLabs propio |
| Premiere Pro (XML de AE → Premiere) | no aplica al estudio (sin Premiere en el pipeline) |

## Qué adopta Estudio Motion
1. **Documentar el puente Claude ↔ AE** como opción de salida "proyecto .aep editable" para clientes que lo exijan → `kb/08-after-effects.md`, nueva sección "9. Puente MCP con After Effects": requisitos (Node ≥ 24, permiso de scripts, Claude Desktop, sin diálogos modales, carpetas conectadas), arquitectura inferida, límites (undo por build, stills ≠ movimiento, cuelgues con efectos pesados) y la tarea pendiente de identificar el paquete. Remotion/HyperFrames sigue siendo el camino por defecto.
2. **Preset nuevo `FollowTrail`**: N elementos que leen la posición de un líder con `f(frame - i*delay)` y tamaño/color por `random(seed+i)` → `studio/src/components/presets/FollowTrail.tsx`, base en `kb/08` §0 (`valueAtTime`). Regla para no caer en AI-30: el rastro debe dibujar una trayectoria con sentido (logo, flecha, ruta de producto), no orbes decorativos.
3. **Tracking por CV en el servidor** → script `scripts/track-points.py` (servidor-casa, GPU): puntos/cajas por cuadro, suavizado (One-Euro o Savitzky-Golay), salida `track.json` con `{frame, x, y, w, h}`. Consumido por un **preset nuevo `TrackedCallout`** (corchetes de bloqueo + `LowerThird` + `CountUp` para precio rodante + badge de rebaja). Entradas en downbeat según `kb/07` §2.
4. **Autoverificación por stills** en la skill `skills/motion-architect`: antes de entregar, `scripts/stills.mjs` en frames clave + chequeo de recortes (elemento que toca el borde del cuadro o de su contenedor, glow cortado). Complementar con lo que ellos no tienen: el linter dinámico (`kb/10` AI-02/04/11) para juzgar tiempos, porque los stills no juzgan easing.
5. **Verificación de fuentes** → script `scripts/check-fonts.mjs`: cada `fontFamily` usada debe estar cargada (`@remotion/fonts`/`@remotion/google-fonts`) y no caer a fallback; reporte de fuente faltante con la candidata más cercana. Evita el error que el autor tuvo que pedir corregir.
6. **Brief completo antes de construir** (voz, estilo cinético, energía, visuales por escena, texto literal entre comillas) → plantilla en `kb/11-referentes.md` §5 y paso obligatorio del intake de `skills/motion-architect`. Notas de revisión con formato conservar / cambiar / por qué / qué quiero.
7. **Sonido al final, con 3 opciones de música y sin SFX caricaturescos en piezas de UI** → `kb/07-sonido-y-sync.md` §5: "pop de burbuja" solo en piezas lúdicas; UI = clicks secos. Chequeo de mezcla automático (pico/LUFS) antes de mostrar → `skills/video-assembly`.
8. **Voz con ElevenLabs y audio tags** (pausas, énfasis) como respuesta a AI-42 → `kb/07` §1 paso 1.
9. **Higiene de costo**: un chat nuevo por proyecto y presupuesto de tokens por pieza → `skills/motion-architect` (nota de sesión) y `README.md` (sección de uso).

**Descartamos:**
- Depender del **MCP de Artlist** (suscripción y login): ya tenemos Magnific/Higgsfield/ElevenLabs y librería propia de SFX.
- El **look de vidrio con blobs y grilla** y el **degradado lila-azul** tal como salen: son tells AI-20/AI-22/AI-25. Si un cliente pide vidrio, hacerlo con refracción por desplazamiento motivada por una fuente de luz, no `backdrop-filter`.
- **3D dentro de AE** con modelos generados: el propio autor lo descarta; nuestro 3D va por Blender (`kb/09`).
- Exportar XML a Premiere: no usamos Premiere; el equivalente es `sfx.json` + mezcla por ffmpeg en el servidor.
