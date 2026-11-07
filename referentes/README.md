# Referentes de video

16 videos analizados el 2026-11-07 (transcripción, cuadros clave, descripción, enlaces, skills y repos citados).
Cada uno tiene su ficha completa en `fichas/<id>.md` con el proceso paso a paso y marcas de tiempo, la técnica,
los resultados, los límites y lo que adopta el estudio. La síntesis entre todos está en `kb/12-metodos-de-referentes.md`.

El material crudo (videos, transcripciones, cuadros, skills de terceros) vive en servidor-casa en
`/srv/data/estudio-motion-refs/` y en `referentes/_raw/` del PC, fuera de git.

## Los 16 videos

| # | Video (ficha) | Canal | Tipo | Cómo lo hace | Resultado |
|---|---|---|---|---|---|
| 1 | [Motion Graphics con IA sin After Effects](fichas/11-0lvGltVA.md) | Vive de lo tuyo | Tutorial IA, collage | Skill "Director de Collage": guía de estilo de 14 campos → escenas de 2,5–4 s por capas → imágenes en Google Flow (Nano Banana) sobre croma → Claude Desktop recorta y anima en Remotion con un motor de cámara 3D (foco, apertura, iris, motion blur por diferencia de cámara) → fotogramas de control → export con aprobación | El más cercano a acabado de motion designer: collage documental con profundidad real, textura de película y letras al ritmo de la voz |
| 2 | [Cómo crear Motion Graphics con IA desde 0](fichas/2juhN4ckhrc.md) | Mirko Vigna | Tutorial IA, imagen → video | Hoja de producto multivista → imagen de referencia → clips con modelos de video de Artlist → montaje y edición | Clips vistosos pero con glow y cristal genérico; el texto y los datos dentro del clip fallan |
| 3 | [How I Make Motion Graphics with Claude + After Effects](fichas/3AIZ4FT61aw.md) | Artlist | Tutorial IA, Claude dentro de AE | MCP `@kumoproductions/mcp-aftereffects` + MCP de Artlist en Claude Desktop; 5 ejemplos: rastro por expresiones, callouts con tracking propio por CV, vidrio desde referencia, historia de email desde capturas, tipografía cinética de 375 capas desde un brief | Proyectos .aep editables reales; 375 capas y 2.500 keyframes en menos de 1 h; ~13 USD los 5 ejemplos; no juzga el movimiento, 3D débil |
| 4 | [Motion graphics con un prompt maestro](fichas/3rb-Wg4MjRk.md) | David Zamora | Tutorial IA, estilo → prompt | Claude analiza un video de referencia (movimiento, transiciones, color, tipo, ritmo) → prompt maestro → divide el guion en clips de 8 s → Google Flow → voz → CapCut | Estilo consistente entre clips, pero sin continuidad entre cortes ni control de curvas |
| 5 | [Motion Graphics Masterclass, Stream 34](fichas/7O2_OV4tLj4.md) | Ag Motion Designs | Masterclass After Effects (2 h) | Shape layers, Easy Ease con asas al extremo, una transformación por null, trim paths con taper, ondas de choque, coberturas circulares de 3 capas, eco tipográfico, glow de color propio | Oficio puro de AE: curvas "snap", escala global lenta como cámara, coberturas y trazos con acabado |
| 6 | [Apple Christmas Ad · 3D Motion Graphics](fichas/BaWrJajJRjA.md) | Kram.Visuals | Pieza de muestra 3D (17 s) | Solo AE: estudio high-key de producto, DOF en 3 capas, materiales táctiles (tela, burbuja iridiscente), túnel de tarjetas con fly-through, fundido a blanco | Look premium de producto; pieza no oficial (tiene erratas) |
| 7 | [Crea Motion Graphics con Claude (2 skills gratis)](fichas/C6KuUhNfZow.md) | Viegas Estudio | Tutorial IA, reels con talking head | Skills `motion-graphics-claude` y `editar-reels-claude`: entrevista → mapa de palabras clave → plan de gráficos → prueba de estilo → render; recorte del sujeto para poner elementos detrás y delante | Reels con cortes, subtítulos en 2 niveles y gráficos; la capa recortada quedó desfasada del video |
| 8 | [Motion Graphics virales con IA gratis](fichas/EWsYzp9d1Q8.md) | Alejavi Rivera | Tutorial IA, HyperFrames Studio + Open Design | Marca extraída desde URL → storyboard de 5–6 stills → render; estructura gancho → prueba → giro → CTA; voz ElevenLabs por ID | Piezas rápidas y gratis; flashes blancos y marcos con glow repetidos |
| 9 | [Insane Video Editing with Opus 5.5 (Claude Motion)](fichas/FJZkfjM8WhI.md) | kaye.creatives | Tutorial IA, edición talking head | Claude Code + MCP de Higgsfield; 2 pruebas: editar un reel (cortes, B-roll, split screen 9:16, Anton + serif) y motion design puro desde la voz con layout nuevo cada 2–3 s; notas de iteración con porcentajes | Buena edición base; el humano sigue ganando en push de cámara al ritmo, whooshes y transiciones 3D |
| 10 | [How I make motion graphics by typing to Claude](fichas/QZQqxNepbzs.md) | The Tech Girl | Tutorial IA, Claude Desktop + Remotion | Prompt de setup de Remotion + prompt de pieza (composición, contenido verificado en web, movimiento por viñetas, estilo, final, datos en archivo aparte) | Timeline animada de iPhone con look keynote; whoosh en cada corte y estética por defecto |
| 11 | [Claude Made These Animated Videos (No Remotion, $0)](fichas/bQ_8Eu-hWCs.md) | AI Madame | Tutorial IA, skill Explainer Card Director | HyperFrames + GSAP con layout fijo (ancla, tarjeta que voltea, tracker), cues por palabra de Whisper, sonido con earshot (roles, contención, presupuesto), render a 120 fps → 60 fps con motion blur y −14 LUFS | Explainers de 20–45 s muy prolijos y baratos; layout reconocible como plantilla |
| 12 | [Qué es el Motion Graphics](fichas/bXUfCy9kF94.md) | Koncepto | Explicación de fundamentos | Definición, 4 tipos (tipografía cinética, títulos, HUD/UI, explainers), software y estudios de referencia | Base conceptual y lista de estudios para estudiar (Psyop, Onesize, Autofuss…) |
| 13 | [Motion Graphics con IA desde 0 (Opus 5.5)](fichas/dTWwA2u42tc.md) | Tobías Simonetti | Tutorial IA, anuncio con HyperFrames | Claude arma una web que HyperFrames graba; "el prompt es el 10 %": reglas, marca, referencias y revisión; storyboard con stills; correcciones con [m:ss] | Explica por qué a todos les sale texto centrado con degradé; la primera versión salió mal y se corrige con reglas |
| 14 | [Product Animation Video with After Effects](fichas/fCZochdnlHA.md) | Never Still FX | Pieza de muestra (13 s) | Lata en 2.5D que gira y cambia de sabor en el pico del giro; palabra gigante detrás con eco de contorno | Ritmo y transición muy limpios; errores de producto (lima rotulada como limón, misma sombra en las 4 frutas) |
| 15 | [Claude ahora crea animaciones Motion Graphics](fichas/tieCG_Rqrp4.md) | David Zamora | Tutorial IA, Claude Design | Prompt en 5 bloques (qué, elementos, movimiento, datos, estilo) en la plantilla Animation + 2–3 iteraciones de 3–4 cambios | Gráficos de barras, diagramas de nodos con cometa y bucle; look violeta y vidrio por defecto |
| 16 | [Hyperframes: ¿se merece el hype?](fichas/vJ8rgCjkjUo.md) | Creatubers | Prueba de HyperFrames | Instalación (`npx hyperframes init`, `npx skills add heygen-com/hyperframes`), Claude vs DeepSeek sobre un video propio | Claude 27 min y 76,6 k tokens, DeepSeek 24 min y 0,06 USD; ambos genéricos; el render rompió el audio y las fuentes cayeron a Times |

## Recursos citados y su estado

| Recurso | Video | Estado |
|---|---|---|
| Skill "Director de Collage" + guía PDF (27 págs.) | 1 | Descargada y revisada (Drive público) |
| Skill "Explainer Card Director" v5 (AI Madame) | 11 | Descargada y revisada; licencia prohíbe republicarla: solo se usa el método |
| `Leonxlnx/earshot` (MIT, ★4.175) — banco de 252 SFX en código, mezcla y crítica de sonido | 11 | Clonado en el servidor y evaluado; integrar en 3 fases (ver `kb/12` §5) |
| `heygen-com/hyperframes` (Apache 2.0, ★80.550) | 8, 11, 13, 16 | Clonado; skills nuevas `style-sampling` y `reverse-any-video` son Pro (pagas) |
| `kumoproductions/mcp-aftereffects` (MIT, v0.3.2) | 3 | Revisado; documentado en `kb/08` §9; no instalado (no hay AE en el PC) |
| Prompts de kaye.creatives (Higgsfield) | 9 | Revisados; las 2 skills .zip piden sesión en Higgsfield |
| Prompts de The Tech Girl (setup + iPhone timeline) | 10 | Revisados |
| Biblioteca de skills de AI Madame (35 ítems) | 11 | Listada; no descargada salvo la citada |
| Prompts de David Zamora (Skool), Mirko Vigna (comunidad), skills de Viegas (Skool) | 4, 15, 2, 7 | Bloqueados por login: no se crean cuentas; método reconstruido desde el video |
| MCP de Artlist | 3 | Requiere suscripción; descartado |
