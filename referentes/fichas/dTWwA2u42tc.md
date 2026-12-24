# Motion Graphics con IA Desde 0 (Claude Opus 5.5)

| Campo | Valor |
|---|---|
| Canal | Tobías Simonetti \| IA y Tecnología |
| URL | https://youtu.be/dTWwA2u42tc |
| Duración · idioma · fecha | 5:24 · español (rioplatense) · 2026-10-08 |
| Tipo | tutorial con IA (método en 5 pasos; prompts en el comentario fijado) |
| Stack | Claude Code (Opus 5.5, plan Max según el cuadro t_003) · HyperFrames (instalado como plugin) · FFmpeg · ElevenLabs (voz) · HeyGen (música y efectos) · subagentes en paralelo |

## En una frase
Explica por qué a casi todos les sale el mismo video «hecho por IA» (texto centrado con degradé) y propone cinco pasos para evitarlo, con el principio de que el prompt es solo el 10 % y el 90 % son reglas, marca, referencias y revisión.

## Proceso paso a paso
1. **[0:00] Muestra del resultado:** anuncio vertical 1080×1920 de 1:24 para su marca, enseñado dentro de una ventana de macOS con la ficha de información del archivo («Hecho por: ~~una agencia~~ ~~un editor~~», tachado al ritmo de la voz). Compara con lo que una agencia cobraría (US$ 1000 o más) y tardaría (dos semanas).
2. **[0:13] El «antes»:** pedirle a Claude «hazme un video animado profesional para mi marca» da un video que lleva la etiqueta de IA encima. En pantalla (cuadro sc_006): «La IA» centrado, orbe dorado brillante con anillos orbitando, fondo oscuro con viñeta.
3. **[0:39] Cómo funciona:** Claude no hace videos; escribe una página web animada y HyperFrames (HeyGen, gratis, open source) la graba cuadro por cuadro.
4. **[1:06] Por qué sale «texto centrado con degradé»:** con «hazme un video», Claude no tiene reglas: no sabe que la cámara debe moverse, no conoce la marca ni qué hace que un video se sienta caro. En pantalla, un `REGLAS.md` vacío («0 REGLAS») y la lista «Claude no sabe… la cámara se mueve ✗».
5. **[1:21] Tesis:** «el prompt es el 10% del resultado» [1:21]; el otro 90 %: reglas, marca, referencias y revisión.
6. **[1:33] Qué hace falta:** Claude Code + HyperFrames como plugin (dos líneas) y FFmpeg. Un primer prompt (en el comentario fijado) hace que Claude revise qué falta y avise antes de bajar algo pesado.
7. **[2:12] Paso 1, guion:** nada se anima hasta que el texto esté cerrado. Pedir dos versiones con la forma gancho concreto → problema → giro → solución → qué debe hacer quien mira. **Truco:** usar las frases de los clientes palabra por palabra (lo que escriben por WhatsApp, lo que preguntan siempre). Cada frase debe poder leerse en pantalla porque casi todo se ve sin sonido.
8. **[2:45] Paso 2, voz antes que imagen:** ElevenLabs; se suelta el audio en la carpeta y Claude anota el instante de cada palabra: «el reloj» del video. Cada animación cae en una palabra.
9. **[3:06] Paso 3, storyboard (el que todos se saltan):** el video plano por plano, con a dónde va la cámara y qué pasa en cada palabra. **Tres reglas de los videos que se ven caros:** (1) la cámara nunca está quieta y avanza hacia lo que va a pasar; (2) algo nuevo cada medio segundo (una palabra, un objeto, un movimiento; no hace falta un fondo nuevo); (3) las transiciones pasan a través de un objeto (un círculo que crece y se vuelve la escena siguiente). Con un video de referencia: «le copias la gramática, nunca el contenido» [3:37] (ritmo, colores, cómo entran los textos; jamás logos ni personajes). Claude devuelve el storyboard como **imagen plano por plano** y se corrige ahí: corregir una imagen es 10 veces más rápido que una animación (cuadro t_007: 8 planos con iconos y flechas «a dónde va la cámara»).
10. **[3:57] Paso 4, animación con agentes en paralelo:** 15 escenas, un agente por escena trabajando al mismo tiempo (cuadro t_009: «15/15 listas»). **Formato de corrección:** el segundo exacto, qué está mal y qué propones (ejemplo: en el segundo 15 la cámara avanza y luego retrocede; quiere lo contrario).
11. **[4:28] Truco final:** que Claude se ponga nota del 1 al 10 en ritmo, legibilidad, movimiento y marca; lo que saque menos de 8 lo arregla solo y vuelve a revisar.
12. **[4:38] Paso 5, sonido al final:** como la voz ya no cambia, se prueban 3 o 4 temas sin tocar una imagen (cuadro t_010: pistas de video y voz con candado, música «tema 4»). Efectos: un clic en cada botón, un golpe en el logo; cada sonido cae en un movimiento.
13. **[4:51] Cierre:** el resultado mostrado lo hizo «sin esmero», solo corrigiendo y guiando. Prometió al inicio decir cuánto tardan de verdad esos videos y no lo dice.

## Cómo lo hace (técnica)
- **Contexto:** archivo de reglas (`REGLAS.md`) + marca + referencias en la carpeta antes de pedir nada; el guion y la voz se cierran antes de animar; los tiempos salen de la voz (timestamps por palabra).
- **Storyboard como puerta:** una imagen por plano con la dirección de la cámara y el evento de cada palabra; se aprueba antes de animar.
- **Paralelismo:** un subagente por escena una vez que el storyboard está aprobado; él no explica cómo mantiene la coherencia entre escenas.
- **Revisión:** corrección con marca de tiempo + diagnóstico + propuesta; autoevaluación 1–10 en cuatro ejes con umbral 8 y bucle de arreglo.
- **Motion visible en sus propios gráficos** (el B-roll del video parece hecho con el mismo método, inferido): fondo cálido oscuro desenfocado tipo bokeh, acento amarillo, ventanas de macOS flotando, cartelas «PASO N · …» con barra de progreso de pasos, máscaras circulares que crecen (cuadro sc_014: un círculo que recorta la página de ElevenLabs), timeline de clips de colores, tarjetas de «gramática vs contenido».
- En el anuncio: rejilla fina y marcas de esquina (estética HUD), texto con aberración cromática («INTELIGENCIA ARTIFICIAL»), formulario de papel «ORDEN DE VENTA», serif cursiva amarilla para la palabra clave («empezamos»), escáner con línea amarilla.

## Resultados
- **Lo que se ve:** el anuncio tiene más dirección que el «antes»: jerarquía tipográfica con serif cursiva en la palabra clave, metáforas de objeto (formulario de venta), cámara y capas. El B-roll explicativo es prolijo y consistente.
- **Tiempo y costo:** no los da (lo prometió). No muestra los prompts en pantalla.
- **Se nota IA:** el lenguaje visual completo cae en otros tells: fondo bokeh desenfocado oscuro + acento amarillo + ventanas de macOS con sombra (look «producto SaaS»), HUD con esquinas y rejillas (AI-23), glitch cromático, tarjetas oscuras iguales en grilla (AI-26), orbe brillante en el ejemplo malo. Es mejor que el «antes», pero sigue siendo un look reconocible de herramienta.

## Limitaciones y errores que muestra
- El método depende de prompts que no están en el video (comentario fijado, no disponible).
- Un agente por escena sin una style card compartida tiende a deriva visual entre escenas; no lo trata.
- La autoevaluación la hace el mismo modelo que generó (sesgo; puede «aprobarse» sin mejorar).
- «Algo nuevo cada medio segundo» sirve para anuncios cortos; aplicado a un VSL o a un tutorial cansa.
- Sonido: «un clic en cada botón» puede chocar con la contención (ver ficha bQ_8Eu-hWCs).

## Recursos citados
- Claude Code (claude.com/claude-code) — herramienta.
- HyperFrames (hyperframes.dev; repo heygen-com/hyperframes) — **revisado** (repo en la máquina con GPU, commit `841e90f`).
- ElevenLabs (voz) y HeyGen (música y efectos) — herramientas, no aplica.
- Primer prompt «preparar la carpeta» en el comentario fijado — **bloqueado** (los comentarios no se descargaron).
- prosperitymomentum.org (diagnóstico de negocio) — no aplica.

## Qué adopta Master Motion
1. **`kb/10-anti-look-ia.md` §3, entrada nueva «brief sin reglas»** (AI-45): la causa raíz del look IA es pedir una pieza sin reglas, marca, referencias ni revisión. Añadir un **preflight** de cuatro insumos obligatorios antes de animar (reglas del estudio = `kb/`, tokens de marca, 1–3 referencias con su motion spec, plan de revisión) y registrar el «antes» de este video (centrado + orbe brillante + degradé) como ejemplo de AI-20/21/23 juntos.
2. **Puerta de storyboard en la skill `skills/master-motion`:** antes de animar, un still por plano con flecha de dirección de cámara y el evento de cada palabra; hoja de contacto para aprobar. Destino técnico: `scripts/stills.mjs` con modo `--storyboard` (un still por escena en su cuadro clave) para que el storyboard salga del propio código y no de una imagen aparte.
3. **`kb/05-camara-y-profundidad.md`, regla «la cámara avanza hacia lo que va a pasar»:** el movimiento de cámara anticipa la posición del siguiente evento. Lint dinámico nuevo: inversión de dirección de cámara en < 1 s (avanza y retrocede) → warning (es el error que él corrige en el segundo 15).
4. **`kb/02-tiempos.md`, densidad de eventos por género:** intervalo máximo sin evento nuevo: anuncio 0,5 s, explainer 1 s, VSL 1,5–2 s. Extender AI-08 en el linter para medir «tiempo sin evento» (no solo cámara muerta) con el umbral del género declarado en la composición.
5. **`kb/04-transiciones.md`:** reforzar «la transición pasa a través de un objeto» (círculo que crece y se vuelve la escena) con el kit de máscaras ya propuesto en la ficha 11-0lvGltVA (`irisFrom`).
6. **Protocolo de revisión en la skill (y en `commands/`):** toda corrección con el formato `[m:ss] qué está mal → qué propongo`. Rúbrica 1–10 en ritmo, legibilidad, movimiento y marca con umbral 8, pero **cada nota debe citar evidencia** (still, regla del linter o medición) y no reemplaza al linter ni a la revisión humana.
7. **Animación en paralelo por escena (`agents/` + skill):** permitida solo después de aprobar style card y storyboard; todos los subagentes reciben el mismo `style.json` y el kit de presets; un pase final de integración revisa continuidad (paleta, curvas, tipografía, dirección de cámara entre cortes).
8. **Intake del guion (skill):** pedir 3–5 frases reales de clientes (WhatsApp, preguntas frecuentes) y usarlas tal cual en el gancho; cada frase debe leerse sin sonido.
9. **`kb/07-sonido-y-sync.md` §1:** dejar explícito que la música se elige al final y se prueban 3–4 temas sin tocar la imagen (con el `bed.wav` separado de la ficha bQ_8Eu-hWCs esto es un cambio de una línea).

**Descartamos:** el look de ventanas macOS sobre bokeh oscuro con acento amarillo, el HUD de esquinas y rejillas, el glitch cromático como recurso por defecto, «algo nuevo cada 0,5 s» como regla universal y la autoevaluación del modelo como único control de calidad.
