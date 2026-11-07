# Motion Graphics Masterclass in Adobe After Effects (Stream 34)

| Campo | Valor |
|---|---|
| Canal | Ag Motion Designs |
| URL | https://youtu.be/7O2_OV4tLj4 |
| Duración · idioma · fecha | 125.9 min · inglés (directo) · subido 2026-11-03 |
| Tipo | masterclass de After Effects (directo, construcción en vivo de una pieza abstracta con formas) |
| Stack | Adobe After Effects 2026 sin plugins de terceros: shape layers, null objects, graph editor, trim paths, track mattes, layer styles, adjustment layers, efectos nativos (Tint, Fast Box Blur, Shift Channels, Fill, CC Composite, Gaussian Blur, Grid, CC Grid Wipe), preset Wiggle-position, Keyframe Assistant › Sequence Layers. OBS para el directo |

> **Nota sobre los datos.** La transcripción de Whisper solo es útil en tres tramos: [8:02–8:48], [18:48–47:45] y [68:08–86:03]. El resto son alucinaciones por silencio o música ("Okay", "Hold up", "To." repetidos). Lo que pasa en [48–68] y [86–126] se reconstruye con los cuadros `t_*.jpg` (uno cada ~3 min; `t_n` ≈ minuto `3·(n−1)`), así que esas marcas son aproximadas (±1.5 min). No hay cuadros `sc_*` para este video.

## En una frase
Construye en vivo una pieza de motion abstracto (esferas, anillos, trazos y tipografía) con un método repetible: cada movimiento con Easy Ease y las asas del graph editor estiradas al extremo, transformaciones separadas en nulls, motion blur en todo lo rápido y una escala global lenta que mantiene viva la cámara.

## Proceso paso a paso
1. **[0:00–7:40] Arranque y referencia.** Abre un proyecto vacío y pasa a importar `Main Animation.mp4`, el resultado final que va a reconstruir (cuadros `t_002`–`t_005`: fondo rojo plano, luego fondo azul con círculos blancos). Trabaja contra una referencia de su propia pieza terminada, no improvisa.
2. **[8:02] Ideación.** Responde cómo saca ideas: junta imágenes de inspiración (Pinterest, Behance, Freepik, Instagram), define un estilo visual (paleta y formas) y después anima. En [71:14] precisa que esta pieza mezcla unas 10–15 referencias.
3. **[~15:00] Repaso del objetivo** (cuadro `t_006`): esfera negra central con haces (morado y naranja) que salen como agujas de reloj, anillo azul y fondo de cuadrícula clara.
4. **[18:48] Cuadrícula de fondo.** Capa de líneas con trazo de 1 px (0.5 px si se quiere más fina), ancla recentrada; la llama `grid`. Más adelante usa además el efecto Grid sobre un sólido (`t_039`, ~114 min).
5. **[19:30] Primera esfera.** Elipse con keyframes de posición (P) y escala (S); escala inicial 0; Ctrl+D para duplicar y separar la copia. Selecciona keyframes, F9 (Easy Ease), abre el graph editor y, con Shift, arrastra las asas hacia afuera ("move this handle over here"). Las esferas tienen relleno con degradado y estilos de capa que les dan volumen (`t_008`, ~21 min).
6. **[20:34] Rebote por expresión.** Señala que la animación "no tiene bounciness" y pega en Position una expresión de rebote (promete el código en la descripción). Después junta los keyframes para controlar la distancia del rebote.
7. **[28:36] Null de rotación.** Crea un null, emparenta las capas y le da una rotación de pocos cuadros (a −1 vuelta o −180°) con F9 y asas extremas. Duplica el sistema para el otro par de esferas y emparenta también las adjustment layers para que giren juntas.
8. **[30:06] Salidas.** Dos elipses salen del cuadro con un keyframe de posición y la misma curva; activa motion blur en todas las capas.
9. **[31:26] Null de escala global.** Un null `scale` padre de los dos nulls de rotación: escala 100 → 90 en 3 s. Es un pull-out lento de toda la escena. La cuadrícula va a escala 115 con un drift de posición.
10. **[32:48] Onda de choque.** Elipse sin relleno con trazo rojo: escala de 0 a ~60 mientras el ancho del trazo baja a 0; F9 y asas extremas; motion blur.
11. **[34:16] Trazo que sigue la rotación.** Elipse con Trim Paths: Start 100 → 0 y End animado con un desfase, recorrido solo hasta el 50 %, trazo de 10 px. Duplica con otro color y valores −100 para el sentido contrario. Lo manda detrás de las esferas, bajo las adjustment layers.
12. **[37:12] Estilos de capa.** Copia los layer styles a las capas que se habían quedado sin ellos.
13. **[38:17] Transición de cobertura.** Paleta neón: elipse sólida de escala 0 a cubrir todo el cuadro (F9 y asas extremas), un duplicado blanco más pequeño y otro duplicado solo con trazo blanco grueso: tres capas que se persiguen. Duplica la cuadrícula y la pone como track matte de la forma, así la textura solo aparece dentro del círculo (`t_016`, ~45 min).
14. **[40:09] Trazos "absorbidos por el agujero".** Con la pluma dibuja trayectorias hacia el centro; Trim Paths con End 0 → 100 y luego Start; **Taper** (End Length) y **Round Cap**; motion blur. Duplica y rota cada copia con otro color para formar un abanico radial. En [46:08] escala a ~10 al final para que parezca succionado.
15. **[47:04] Arreglo radial.** Null de rotación, duplicados que se desemparentan uno a uno y se reacomodan.
16. **[~48–68] (solo cuadros).** Línea de tiempo con cascadas de keyframes escalonados en unas ocho elipses (`t_018`). Nueva comp `Bouncing animation`: un rectángulo con **Repeater** (Copies, Offset) forma una escalera y una esfera rebota escalón por escalón (`t_020`, `t_021`). La esfera cae dentro del agujero del círculo amarillo (`t_022`).
17. **[68:08] Nueva escena.** Grid y guías en title-safe; sólido de color (Ctrl+Shift+Y); elipse blanca de escala 0; posición en arco con 3 keyframes y asas ajustadas una por una; un rectángulo como track matte de la forma.
18. **[72:20] Giro completo y cambio de color.** Null con 360° de rotación. Keyframe del Fill de la forma y del color del sólido en el mismo cuadro: el cambio de color va sincronizado con el giro (`t_026`: semicírculo amarillo y blanco sobre rojo).
19. **[73:26] Bump.** Posición con un keyframe intermedio más alto: la forma sube en el medio del recorrido, ajustada en el graph editor.
20. **[76:49] Reemplazo de capa** (Alt+arrastrar) y un null de escala a 90 sobre el grupo.
21. **[78:17] Texto "THINK"** (`t_027`): posición sincronizada con la caída de la esfera; F9 y asas; escala 115 → 100 en [82:03].
22. **[80:03] Parpadeo de paleta.** Adjustment layer con **Tint**; colores tomados de la paleta; corta la capa (Ctrl+Shift+D) cada cuadro (Page Down) e intercambia los colores; como queda demasiado rápido, alarga la duración de cada tramo (`t_028`: adjustment layers en escalera).
23. **[82:23] Comp "FAST".** Texto en una fuente bold, y un glow casero: Fast Box Blur 3 + Shift Channels + Fill verde neón + CC Composite (que devuelve el texto original encima). Duplica varias veces, Distribute vertically y Keyframe Assistant › **Sequence Layers** con solapamiento: un eco de la palabra apilado (`t_029`).
24. **[~86–126] (solo cuadros).** Tipografía cinética "can you as[k]" en bold negro sobre amarillo, palabras superpuestas (`t_030`, ~87); barrido morado con una estela amarilla (`t_032`, ~93); campo de esferas rosas, algunas con Gaussian Blur para dar profundidad (`t_034`, ~99); Trim Paths sobre un rectángulo (`t_036`, ~105); retícula de esferas rojas, azules y blancas con el preset **Wiggle-position** (`t_038`, ~111); textura grunge superpuesta con un modo de fusión (`t_040`, ~117); vista final a pantalla completa (`t_041`, ~120); y al cierre reproduce otro clip (logo Nike, `t_042`).

## Cómo lo hace (técnica)
- **Curva única.** Casi todo se resuelve con F9 y Shift + arrastrar las dos asas del graph editor hacia afuera (influencia muy alta en ambos lados). Resultado: arranque y frenada largos con un pico de velocidad corto en el medio. Es la curva "pro" de AE (≈ `snap` 85/85 del estudio o más agresiva). No dice valores de influencia: los ajusta a ojo.
- **Duraciones.** Habla en "few frames" para casi todo (rotaciones, coberturas, onda de choque). El único valor explícito largo es la escala global 100 → 90 en 3 s. Patrón: acciones muy cortas sobre un movimiento global lento.
- **Jerarquía de nulls.** Cada tipo de transformación va en su null: rotación, escala global, posición. Las adjustment layers también se emparentan. Así ajusta la curva de cada eje por separado y no mezcla keyframes en una sola capa.
- **Shape layers como sistema.** Elipses y rectángulos con Trim Paths (Start/End/Offset, recorrido parcial al 50 %, sentido invertido con −100), Taper + Round Cap en los trazos, Repeater para la escalera y Fill animado para los cambios de color.
- **Track mattes** para meter texturas (la cuadrícula) dentro de las formas y para recortar formas con rectángulos.
- **Motion blur** activado capa por capa en todo lo rápido; las salidas fuera del cuadro siempre llevan blur.
- **Expresión de rebote** en Position (inertial bounce) en lugar de keyframes de rebote a mano.
- **Color.** Paleta neón copiada de un sitio de paletas; cambios de color con hold keyframes sincronizados al movimiento; Tint en una adjustment layer para un parpadeo de 1 cuadro.
- **Textura.** Cuadrícula de 1 px, Gaussian Blur en esferas lejanas (falso DOF), textura grunge con modo de fusión al final.
- **Organización.** Una comp por escena (`Scene 01`, `Bouncing animation`, `Fast`, `Ellipse 01`…), anidadas en `Comp 1`. Las capas internas casi siempre conservan nombres por defecto (`Ellipse 01`, `Shape Layer 3`, `Null 5`); solo nombra lo clave (`grid`, `scale`).
- **Control de calidad.** Reproduce cada pocos pasos ("first we got this, then we got this"), corrige el timing moviendo keyframes con `[`/`]` y Page Down, y alarga lo que se ve "very fast".

## Resultados
- Pieza abstracta de formas 2D con bastante densidad: esferas con volumen falso (degradado y estilos de capa), anillos de onda de choque, trazos con taper, coberturas circulares, un rebote en escalera, tipografía bold y un eco de texto (`t_010`, `t_013`, `t_026`, `t_030`, `t_041`).
- El acabado de **movimiento** es profesional: curvas con mucho ease, motion blur, superposición de acciones y una escala global que evita la cámara muerta.
- El acabado **visual** es más flojo: esferas con degradado "glossy", paleta neón saturada, rojo y azul primarios, y en varias escenas un fondo blanco plano sin grano. La textura grunge solo aparece al final.
- No reporta tiempos de render ni costos. Al minuto 126 la pieza sigue sin terminar: es una sesión de práctica.

## Limitaciones y errores que muestra
- Sin valores numéricos de easing: todo es "move this handle over here". Hay que deducir la curva por el gesto (asas al extremo).
- La expresión de rebote no se ve completa y la descripción del video (truncada en `meta.txt`) no la incluye.
- El directo tiene pausas largas (charla con el chat, problemas de OBS en `t_015`, interrupciones), y eso deja ~60 % de la transcripción inservible.
- Organización floja: nombres por defecto y decenas de capas sueltas en la timeline (`t_018`); solo es legible porque usa nulls.
- El parpadeo de Tint a 1 cuadro es un riesgo de fotosensibilidad (más de 3 destellos por segundo) y él mismo tuvo que alargarlo.
- Wiggle-position sobre una retícula de esferas cae en el "todo levita" (AI-12).
- No muestra sonido ni sincronía con música.

## Recursos citados
- Expresión de rebote ("I'll provide this in the description", [20:54]): **no aplica / no encontrada**. La descripción guardada no la incluye.
- 15 enlaces `bit.ly` en la descripción: **no revisados** (son acortadores; el destino no consta en `meta.txt`).
- Sitio de paletas neón usado en [38:17]: sin nombre en el audio, **no aplica**.
- Inspiración declarada: Pinterest, Behance, Freepik, Instagram (genérico).

## Qué adopta Estudio Motion
1. **"Easy Ease con asas al extremo" = curva por defecto de acciones cortas.** Documentar en `kb/01-easing-y-curvas.md` §1 que F9 + Shift-arrastrar las dos asas equivale a influencia ~85–95 % → `snap` (`0.85, 0, 0.15, 1`) o una variante más dura `snapHard` (`0.9, 0, 0.1, 1`) para coberturas y giros de pocos cuadros. Agregar `snapHard` a `studio/src/lib/motion.ts` solo si `snap` se queda corto al compararlo en un still.
2. **Jerarquía de nulls → wrappers anidados.** Nueva sección en `kb/08-after-effects.md` ("Nulls: una transformación por envoltorio"): en Remotion, `<NullStack>` con `<AbsoluteFill>` anidados (escala global › rotación › posición), cada uno con su propia curva y su propio `from`. Helper `nullStack()` en `studio/src/lib/motion.ts`. El linter puede avisar cuando un mismo `transform` combina más de dos propiedades animadas con curvas distintas.
3. **Escala global lenta como cámara mínima.** Agregar a `kb/05-camara-y-profundidad.md` §2 el valor "pull-out 100 → 90 % en 3 s (`glide`) sobre toda la escena mientras pasan acciones cortas". Ofrecerlo como opción `breath` de `CameraRig` (1.00 → 0.90 o 1.00 → 1.06) para cumplir AI-08 sin mover la cámara a mano.
4. **Preset nuevo `RingPulse` (onda de choque).** Círculo SVG: `r` de 0 a R con `arriveSoft` mientras `strokeWidth` va de W a 0 (ambos en 10–14 f a 30 fps), con `CameraMotionBlur` opcional. Va en la columna "Capas y transiciones" del README. Valores en `kb/02-tiempos.md` (icono/badge pop).
5. **`LineDraw` con segmento viajero, taper y cap redondo.** Ampliar el preset existente: animar `start` y `end` por separado (`end` adelanta a `start` 3–6 f), recorrido parcial (`to: 0.5`) y sentido invertido. Taper con `@remotion/paths` (`getPointAtLength` → polígono de ancho decreciente) y `strokeLinecap: 'round'`. Documentar en `kb/08-after-effects.md` §8 (Trim Paths y Taper).
6. **Cobertura circular de 3 capas con textura en matte.** Añadir a `maskWipe` (o un preset `CircleCover`) el patrón de color sólido, disco blanco más pequeño y anillo de trazo, desfasados 2–3 f, con la cuadrícula o el grano visibles solo dentro del disco (`mask`/`clipPath`). Documentarlo en `kb/04-transiciones.md`.
7. **Succión hacia un punto.** Variante de `zoomThrough`/`LineDraw`: trazos convergentes con taper y escala final a 0.1 hacia el centro. Sirve de transición hacia un logo. Va en `kb/04-transiciones.md`.
8. **Cambio de color sincronizado al giro** (hold keyframe de fill y fondo en el mismo cuadro que el pico de rotación): regla en `kb/06-color-y-textura.md` §1 ("el color cambia en un evento de movimiento, nunca solo").
9. **Eco tipográfico con Sequence Layers.** En `kb/03-tipografia-cinetica.md`: N copias de la palabra apiladas, stagger 1–2 f, opacidad o color decreciente. Puede ser una opción `echo` de `CharCascade` o un preset `EchoStack`.
10. **Glow con color propio** (blur + fill + composite): añadir a la fila "Deep Glow" de `kb/08-after-effects.md` §8 la variante "glow de otro color que el texto" (copia con `filter: blur()` y `color` de acento, debajo, en `screen`).
11. **Rebote en escalera con Repeater**: ejemplo de `kb/08-after-effects.md` §3 (bounce) + §8 (Repeater → `Array.from`). Muestra de preset opcional, no prioritaria.

**Descartamos:**
- Esferas glossy con degradado radial y paleta neón saturada (choca con AI-23/AI-20). Si hacen falta esferas con volumen, se renderizan en Blender (`BlenderLayer`).
- Wiggle-position en masa (AI-12).
- Parpadeo de Tint a 1 cuadro sin límite. Si se usa, va dentro de `GlitchHit` con un máximo de 4–6 f y ≤ 3 destellos/s.
- La organización con nombres por defecto: en el estudio cada capa tiene nombre semántico.
