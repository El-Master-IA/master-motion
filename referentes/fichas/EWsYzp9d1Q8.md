# Cómo crear Motion Graphics virales con IA GRATIS

| Campo | Valor |
|---|---|
| Canal | Alejavi Rivera (Academia Artificial) |
| URL | https://youtu.be/EWsYzp9d1Q8 |
| Duración · idioma · fecha | 27:06 · español (España) · 2026-10-29 |
| Tipo | tutorial con IA (panorama de herramientas; patrocinio de Ego Lite) |
| Stack | Claude chat (artefacto en código con botón de exportar MP4) · «Claude Motion» (artefacto Motion, solo Teams/Enterprise) · Codex con una skill de motion comprada + API de ElevenLabs (voz diseñada / clonada por ID) · HyperFrames Studio (app de escritorio Mac; también como skill/plugin) usando agentes locales (Claude Code, Codex, OpenCode con DeepSeek 4.1 Flash gratis) · Open Design (modo Motion Design, agentes locales o cualquier API compatible) · ChatGPT con plugins HyperFrames, Remotion y ElevenLabs · Ego Lite (navegador para agentes, patrocinador) |

## En una frase
Recorre cuatro vías para generar motion graphics «en código» con agentes (Claude chat, una skill comprada en Codex, HyperFrames Studio y Open Design, y plugins en ChatGPT) y concluye que lo que marca la diferencia no es la herramienta sino el contexto: guion con información real, voz propia, storyboard antes de renderizar y referencias concretas.

## Proceso paso a paso
1. **[0:00–1:04] Ejemplos virales** del formato «pregunta curiosa + explicación visual con voz» (antepasados, Uber, pantalla táctil, gancho del metro).
2. **[1:00] Claude Motion vs chat.** La función Motion vive en Artefactos y solo está en Teams/Enterprise. Alternativa: en el chat pedir el motion «en código»; añade un botón de descarga MP4 y efectos de sonido, y el artefacto lo renderiza a vídeo.
3. **[3:54] Skill comprada en Codex.** Da a Codex acceso a una carpeta con una skill de motion que compró a un creador viral y su clave de ElevenLabs. Pide «por qué el gancho del metro está suelto»; ~10 min después el resultado es casi igual al del autor de la skill (3D del metro, cámara que entra, texto por palabras). Luego cambia de tema (¿piensa la IA como un humano?) con un modelo más barato: el vídeo «se queda más abstracto».
4. **[6:16] Iteración y personalización.** Crea una voz propia en ElevenLabs (diseño de voz por descripción en plan gratis, o clonación de pago) y pega el **ID de voz** en el prompt; pide que aparezca en pantalla lo que se nombra (logo de Claude cuando se habla de Claude) y que evite visuales abstractos. El segundo render es claramente más concreto.
5. **[9:11] Patrocinio Ego Lite**: navegador para que el agente investigue con tus sesiones; su argumento es que la información de calidad es la base de un buen motion.
6. **[10:23] HyperFrames Studio.** App de escritorio (Mac primero; Windows/Linux «en próximos días»; el mismo flujo existe como skill). Modos: desde storyboard, recrear un vídeo viral con otra temática, o diálogo a vídeo. Biblioteca de cortes organizada en la estructura vertical **hook → proof → turn → call to action** (más de 90 hooks, ~155, ~70 y ~50 en el resto), inspirados en lanzamientos de empresas (ElevenLabs, Wonder, Flux…).
7. **[13:11]** Elige un corte por fase, pega la URL de su academia: extrae colores, fuentes y contenido de marca y reescribe los textos. Render ~15 min.
8. **[15:21] Coste cero.** En ajustes → permisos, la app usa los agentes ya instalados (Claude, Codex, OpenCode). OpenCode ofrecía DeepSeek 4.1 Flash gratis; dice llevar horas sin límite.
9. **[16:22] Material propio.** Sube un reel suyo para sustituir a la persona de una plantilla. Los renders tardan de 10 a 30–40 min, por eso pide antes un **storyboard de 6 fotogramas** para validar y solo después el render.
10. **[17:53] Open Design.** Alternativa abierta que unifica «Claude Design» y «Claude Motion»: modo local con cualquier CLI de agentes o cualquier API (usa un agregador de APIs gratuitas, ~140 M de tokens/mes). Elige un ejemplo de Motion Design, reutiliza el prompt de la plantilla y pide la versión en español; el resultado calca la plantilla. Exporta código y MP4 desde el chat.
11. **[22:19] Motion en chats.** En ChatGPT instala plugins (HyperFrames, Remotion, ElevenLabs). Con `@` y un prompt pide ~20 s presentando un producto de Apple: ~8 min, extrae colores corporativos, propone **storyboard de 5 piezas** y entrega el vídeo. Otros ejemplos: funnel 1000 → 100 → 10 clientes, tipografía animada.
12. **[24:48] Ingeniería inversa.** Da un vídeo viral (antepasados) y pide mantener estructura (y, solo para la demo, la voz) pero cambiar todo lo visual. Sale una versión nueva con la misma progresión.
13. **[26:08] Bloque pendiente**: vía «imagen generativa → animar cada imagen», sin código; lo deja para otro vídeo.

## Cómo lo hace (técnica)
- **Contexto que da a la IA**: carpeta con la skill (instrucciones + ejemplos) y claves de servicios (ElevenLabs); en el prompt, tema + duración + voz por ID + reglas de contenido («muestra lo que se nombra», «evita lo abstracto»); URL de la marca para que el agente saque identidad; un vídeo de referencia cuando quiere copiar estructura.
- **Estructura narrativa**: el formato viral que muestra sigue gancho con pregunta → giro («no está roto») → explicación con un objeto 3D o diagrama → dato sorprendente; HyperFrames lo formaliza en hook/proof/turn/CTA.
- **Motion** (por lo que se ve): objetos 3D simples con cámara que se acerca y entra al detalle; texto por palabras con la clave resaltada; tarjetas y UI animadas tipo lanzamiento de producto; transiciones con destellos de luz (sobre todo en la edición del propio vídeo); marcos redondeados con glow alrededor de las piezas en el montaje.
- **Sonido**: voz de ElevenLabs integrada en el render (diseñada o clonada); SFX pedidos al agente.
- **Revisión**: storyboard de 5–6 fotogramas para aprobar antes del render largo; comparación lado a lado con el original; iteración por prompt.

## Resultados
- Cuadros: tarjeta del metro en 3D con el gancho resaltado; marco redondeado con texto «preparan una» y esferas doradas; HyperFrames Studio con la tira hook/proof/turn/CTA y campo de URL; comparación «Original» vs versión rehecha de los antepasados («Hay un problema / no cuadra», gráfica de barras, arco de líneas cian y rosa). Montaje del propio vídeo con flashes blancos y números «1» verdes con glow.
- Tiempo reportado: ~10 min (skill en Codex), ~15 min (HyperFrames con plantilla), 10–40 min según duración, ~8 min (ChatGPT con plugin). Coste: «gratis» usando agentes ya pagados o modelos gratuitos de OpenCode/agregadores; Claude Motion oficial exige Teams (≥ 40 USD por dos licencias).
- Nivel: las piezas basadas en plantillas de empresas se ven pulidas porque heredan el diseño de origen; las generadas desde cero con modelo barato son abstractas y genéricas. Lo que se nota IA: gradientes oscuros con glow cian/morado y rejillas (AI-20, AI-23), marcos redondeados idénticos, UI de producto flotando (AI-31), luces y bokeh decorativos, voz clonada plana en el primer render; la versión «calcada» de una plantilla es, literalmente, la plantilla de otro.

## Limitaciones y errores que muestra
- **[5:58]** Fuera del tema para el que se hizo la skill, el resultado se vuelve abstracto: la skill comprada no aporta el criterio de contenido.
- Renders largos (hasta 30–40 min) → hay que validar storyboard antes.
- HyperFrames Studio solo en Mac al grabar; Claude Motion oficial solo en planes de equipo.
- Dependencia de «gratis» temporales (DeepSeek en OpenCode, cuotas de agregadores) y de plantillas de terceros (riesgo de derechos y de que todo el mundo use las mismas).
- La ingeniería inversa con la misma voz del original no es recomendable (lo dice él).
- No muestra cómo revisar el código ni controlar curvas; todo el ajuste es por prompt.

## Recursos citados
- Skill de motion comprada al creador viral — no aplica (de pago, no identificada).
- HyperFrames Studio y guía de plugins (hyperframes.heygen.com) — no aplica aquí (ya integrado en el repo vía skills `hyperframes-*`).
- Open Design (open-design.ai) — no aplica (no revisado).
- ElevenLabs, Ego Lite, OpenCode, ChatGPT, Claude — herramientas; enlaces de afiliado/patrocinio.
- Cursos de Academia Artificial — no aplica.

## Qué adopta Estudio Motion
1. **Storyboard de 5–6 stills antes del render completo** como puerta obligatoria en la skill `skills/motion-architect` (y en `skills/video-director`): render de un fotograma clave por escena con `scripts/stills.mjs`, aprobación, y solo entonces render en servidor-casa. Coincide con los fotogramas de control del Director de Collage.
2. **Estructura hook → proof → turn → CTA** como esqueleto de guion por defecto para verticales de producto en `skills/video-director` y como mapa de escenas en `kb/02-tiempos.md` (duración objetivo por fase). Para explicativos virales: pregunta → giro → objeto que lo demuestra → dato.
3. **Regla de contenido «muestra lo que se nombra»**: cada sustantivo clave de la locución tiene un visual concreto (logo, objeto, dato) en su timestamp; prohibido el fondo abstracto como relleno. Añadir a `kb/10-anti-look-ia.md` §3 como AI-45 (revisión humana) y, si hay timestamps de Whisper, un chequeo de cobertura en `scripts/lint-motion.mjs` (palabras clave sin escena asociada → info).
4. **Extracción de marca desde URL** (colores, fuentes, logo) para alimentar `studio/src/lib/formats.ts`/`style.json` de cada cliente; reutilizable para Kreoon/UGC. Destino: script `scripts/brand-from-url.mjs` (Firecrawl branding o lectura de CSS).
5. **Voz por ID en el pipeline** (`kb/07-sonido-y-sync.md`): la composición recibe `voiceId` de ElevenLabs y genera la locución + timestamps para `KaraokeCaption`/`MaskTitle`; voz diseñada para borradores, clonada para entregas.
6. **Biblioteca de cortes por fase**: organizar `examples/` y las escenas `Preset-*` por función narrativa (hook, proof, turn, CTA) además de por técnica, para que el agente elija «un corte por fase» como en HyperFrames Studio, pero con nuestros presets y nuestro look.
7. **Ingeniería inversa de estructura, no de visuales**: añadir a `kb/11-referentes.md` §5 el campo `estructura` (progresión de ideas y tiempos) separado de `no_tomar`.

Descartamos: comprar o calcar plantillas de terceros (todo el mundo acaba con el mismo look, lo contrario de nuestro objetivo), depender de modelos gratis temporales para producción, los flashes blancos de luz como transición universal (AI-14/AI-15) y los marcos redondeados con glow.

---

## Patrones comunes entre los 4 videos (11-0lvGltVA, 2juhN4ckhrc, 3rb-Wg4MjRk, EWsYzp9d1Q8)
- **Referencia → guía/ADN → prefijo o prompt maestro reutilizable**: Pinterest como fuente (1, 3), imagen previa como referencia de estilo (2), URL de marca o vídeo viral (4). El estilo se fija una vez y se reaplica a cada guion.
- **Claude como director/redactor, no como renderizador de píxeles**: escribe guías, escenas y prompts (1, 2, 3); cuando renderiza, lo hace en código (Remotion en 1; HyperFrames/artefactos en 4).
- **Trocear en escenas cortas** (2,5–4 s en 1; clips de 8 s en 3; storyboard de 5–6 en 4; una pieza por gráfico en 2) para rehacer solo lo que falla.
- **El texto no debe salir de un modelo de vídeo**: 1 lo prohíbe en las imágenes y lo pone el motor; 2 y 3 sufren erratas y reintentos; 4 lo resuelve en código.
- **Revisar antes de exportar**: fotogramas de control (1), storyboard (4), tomas descartadas (2, 3).
- **Lo que delata IA en los cuatro**: caras y personas generadas, glow/neón y cristal, objetos flotando en el vacío, movimiento «flotante» sin curvas de autor, plantillas compartidas. El único que se acerca a acabado de motion designer es el que controla cámara, foco, blur, tipografía y textura en código (1).
