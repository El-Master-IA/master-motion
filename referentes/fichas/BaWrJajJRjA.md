# Apple Christmas Ad | 3D Motion Graphics

| Campo | Valor |
|---|---|
| Canal | Kram.Visuals |
| URL | https://youtu.be/BaWrJajJRjA |
| Duración · idioma · fecha | 17 s · sin voz (solo música/efectos) · subido 2025-12-26 |
| Tipo | pieza de muestra (anuncio no oficial, estilo Apple, para portafolio) |
| Stack | Según la descripción: **solo After Effects, sin plugins**. Por los cuadros, deducimos el renderizador 3D nativo de AE (Advanced 3D, con modelos 3D importados y cámara 3D), capas 2D en espacio 3D, profundidad de campo y motion blur de AE. No es verificable |

> **Nota sobre los datos.** La transcripción solo contiene una frase alucinada por Whisper ("Welcome to the podcast"): el video no tiene voz. Todo el análisis sale de los 9 cuadros `t_001`–`t_009` (uno cada ~2 s; `t_n` ≈ segundo `2·(n−1)`), así que las marcas son aproximadas y la técnica es **deducida**, no declarada.

## En una frase
Un anuncio navideño de 17 s en el lenguaje visual de Apple (fondo claro sin horizonte, productos 3D realistas, esferas de tela, burbujas de vidrio y tarjetas de UI translúcidas). Sirve de referencia de **materiales, luz high-key, ritmo de 6 planos y transiciones por cámara** para hacer piezas de producto con Blender + Remotion.

## Proceso paso a paso
Reconstruido por planos (no hay narración):
1. **[0:00] Gancho en mano** (`t_001`). Un iPhone en una mano real, en contrapicado, con la pantalla de bloqueo (9:41). Encima, la palabra "hey S…" se arma con letras sueltas en fichas cuadradas translúcidas rosadas, mezcladas con emojis (regalo, pino, balón, risa) que orbitan alrededor del teléfono. Es el arranque de "hey Siri": la tipografía se desarma en objetos.
2. **[0:02] Túnel de tarjetas** (`t_002`). La cámara entra en un túnel cilíndrico cuyas paredes son tarjetas de producto ("New Sofa", "Headphones", "Soccer Ball", "Clothes"…) con bordes de color en el grosor (verde, amarillo, magenta, cian). Al centro, el icono de micrófono y la pastilla "Describe your change". Alrededor hay regalos 3D, un bastón de caramelo, bokeh de colores y rayas de luz de velocidad: un fly-through rápido.
3. **[0:04] Roll y prompt** (`t_003`). La cámara rota (roll de ~15–20°) y una pastilla de vidrio esmerilado escribe "Christmas present ideas…" en negro semibold. Las tarjetas del fondo van muy desenfocadas y con motion blur.
4. **[0:06] Producto 1: AirPods Pro** (`t_004`). Dos estuches abiertos flotando, esferas de **tela tejida** (azul, verde, gris), un cubo de tela rosa y burbujas de jabón transparentes. Una tarjeta de UI de vidrio dice "iPad Pro / Ultimate iPad experience / Learn more" (no coincide con el producto). Las esferas del primer plano y del fondo van desenfocadas.
5. **[0:08] Producto 2: iPhone 17 Pro** (`t_005`). Tres teléfonos en abanico (plata, naranja, azul oscuro) vistos por detrás, con esferas de tela y burbujas. Tarjeta "iPhone 17 Pro / Innovative designfor ultimate life" (con errata: "designfor").
6. **[0:10] Producto 3: MacBook** (`t_006`). Un MacBook abriéndose o girando en el aire, con reflejo y casi sin contraste: el plano se funde a blanco con las esferas desaturadas. Es una transición por sobreexposición.
7. **[0:12] Bolsa de Apple** (`t_007`). La bolsa blanca aparece desde abajo. Arriba se funde un texto ("We, … gotchu") a medio entrar: copy en tono coloquial.
8. **[0:14] Bodegón final** (`t_008`). iPad mini lila, Apple Watch, bolsa, iPhone y AirPods sobre un piso gris claro continuo, con sombras de contacto suaves y la cámara a la altura de los objetos.
9. **[0:16] Cierre de marca** (`t_009`). El logo de Apple con moño de regalo, en degradado azul cielo → naranja, pequeño y centrado sobre gris claro, con mucho aire.

## Cómo lo hace (técnica)
Todo deducido de los cuadros.
- **Fondo y luz.** Fondo infinito gris claro (≈ `#E6E6E8`–`#EDEDEF`), con un degradado suave de arriba a abajo y sin horizonte. La luz es high-key: una fuente grande y difusa arriba-frente, relleno alto y sombras de contacto muy suaves (`t_008`). No hay negro puro: los oscuros más profundos son los lentes de las cámaras del iPhone.
- **Materiales.** Cuatro familias que contrastan entre sí:
  1. **Producto** con PBR realista: metal anodizado, vidrio de pantalla, plástico blanco satinado de los AirPods.
  2. **Tela tejida** (knit) en esferas y en un cubo, con textura de punto visible y bordes suaves.
  3. **Burbujas de jabón**: esferas transparentes con reflejos especulares e iridiscencia leve.
  4. **Vidrio esmerilado de UI**: tarjetas y pastillas con desenfoque de fondo, borde claro y sombra suave.
  La mezcla de algo blando (tela), algo frágil (burbuja) y algo técnico (producto) es lo que le da tacto.
- **Cámara.** Dos regímenes: (a) un fly-through rápido con roll en el túnel ([0:02]–[0:04]), con motion blur fuerte y rayas de luz; (b) planos casi quietos con un drift lento y profundidad de campo marcada en los productos ([0:06]–[0:16]). Primero y último plano a la altura del objeto; el gancho en contrapicado.
- **Profundidad.** Tres capas por plano: un objeto desenfocado en primer plano (esfera de tela), el producto nítido y esferas o tarjetas desenfocadas atrás. El DOF es lo que vende el "3D caro".
- **Composición.** Los productos van en tríadas o en abanico, centrados con peso ligeramente abajo. Las tarjetas de UI van en una esquina, en diagonal al producto. El logo final ocupa menos del 10 % del cuadro.
- **Ritmo.** Unos 7 planos en 17 s (~2–2.5 s cada uno): arranca rápido (gancho + túnel en 4 s), se calma en los productos y termina con dos planos quietos (bodegón y logo de ~2 s). Las transiciones van por movimiento de cámara (entrar al túnel), roll y fundido a blanco: no hay cortes duros visibles.
- **Tipografía.** Sans geométrica tipo SF Pro: semibold negro para el prompt, regular pequeño para las tarjetas, botón azul "Learn more" pill. La tipografía es parte de la UI, no texto suelto en pantalla.
- **Color.** Neutros claros fríos + acentos pastel (azul, verde, rosa, lila) que vienen de los propios objetos. El único degradado saturado es el del logo final (azul → naranja), que funciona como clímax de color.

## Resultados
- Acabado alto en luz y materiales: los planos de producto (`t_004`, `t_005`, `t_008`) pasan por render comercial, y el DOF y las sombras de contacto están bien resueltos.
- El gancho y el túnel son más "efectistas": bokeh de colores, rayas de luz, emojis y tarjetas genéricas.
- Lo que delata que no es oficial (y roza el look IA): la errata "designfor"; una tarjeta de iPad Pro sobre AirPods; muchos objetos levitando sin motivo (AI-30/AI-31); glassmorphism en todas las tarjetas (AI-22); y emojis como protagonistas en el gancho (AI-28).
- 95.7 k vistas; vende el archivo de proyecto. No reporta tiempo ni costo de producción.

## Limitaciones y errores que muestra
- La técnica no está explicada: todo lo de esta ficha sobre herramientas es deducción a partir de 9 cuadros.
- Errores de copy (errata y producto equivocado en la tarjeta) que en una pieza para un cliente serían inaceptables.
- Con 9 cuadros no se pueden medir curvas, duraciones de transición ni sincronía con la música.
- Exceso de elementos flotantes en los planos de producto; el bodegón final (todo apoyado en el piso) es el plano más creíble.

## Recursos citados
- Archivo de proyecto en payhip.com/kramvisuals: **no aplica** (de pago; no se compra).
- Portafolio kramvisuals.framer.website: **no revisado**.
- TikTok @kram.visuals: **no revisado**.

## Qué adopta Master Motion
**Cómo replicarlo con Blender + Remotion**
- **Blender (en la máquina con GPU, GPU):**
  - Escena de estudio con un **ciclorama** (plano curvo) gris claro, una luz de área grande arriba-frente (softbox), un relleno de rebote, AgX con poco contraste y sombras de contacto.
  - Materiales: (a) productos PBR; (b) **tela tejida** con textura de punto como normal/displacement, o geometry nodes de punto sobre la esfera, con Sheen alto; (c) **burbuja** con Principled BSDF Transmission 1, IOR ~1.0–1.1 y **Thin Film** (Blender ≥ 4.2) para la iridiscencia; (d) nada de vidrio de UI en Blender.
  - Cámara con DOF real (f/2–2.8) y motion blur. Se renderiza en capas RGBA (producto, esferas del primer plano, fondo) para componer en Remotion. Se exporta la cámara a JSON para sincronizar la UI.
- **Remotion:**
  - `BlenderLayer` para las capas renderizadas.
  - Tarjetas de UI, prompt y logo en HTML con `CameraRig` sincronizado a la cámara exportada.
  - El túnel de tarjetas se hace 100 % en Remotion: `DepthCards` sobre un cilindro (cada tarjeta con `rotateY(θ)` + `translateZ(R)`), cámara que avanza en Z con `glide` + roll, y `CameraMotionBlur` 180°.
  - Transiciones con `zoomThrough` (entrada al túnel) y fundido a blanco por sobreexposición (`Look`).
  - Grano suave al final.

**Acciones concretas**
1. **Receta "estudio high-key de producto"** en `kb/09-blender.md`: ciclorama, softbox, AgX, sombras de contacto, DOF f/2–2.8, render por capas RGBA + cámara a JSON. Valor de fondo ≈ `#E8E8EA` (ni `#FFF` ni `#000`, AI-24).
2. **Biblioteca de materiales "táctiles"** en `kb/09-blender.md`: tela tejida (sheen + normal de punto), burbuja (thin film) y plástico satinado. Regla: cada plano de producto mezcla un material blando con uno técnico.
3. **Preset nuevo `CardTunnel`** (o un modo `cylinder` de `DepthCards`): N tarjetas en un cilindro, avance de cámara en Z durante 2–3 s con `glide`, roll de 10–20° con `move`, `CameraMotionBlur` 180° y rayas de luz como capas `screen` alargadas. Sus valores se documentan en `kb/05-camara-y-profundidad.md` §2 (fly-through).
4. **Regla de DOF en tres capas** en `kb/05-camara-y-profundidad.md` §4: un elemento de primer plano desenfocado, el héroe nítido y el fondo desenfocado. En Remotion se aproxima con `filter: blur()` por capa según su Z cuando no viene de Blender.
5. **Ritmo "rápido → calmo → quieto"** en `kb/02-tiempos.md` §4: gancho y movimiento en los primeros 4 s, planos de producto de 2–2.5 s con drift y cierre con dos holds (bodegón + logo de ≥ 2 s, AI-44).
6. **Transición por sobreexposición** (fundido a blanco con esferas desaturándose) como opción del preset `Look` o de `kb/04-transiciones.md`. Encaja con fondos claros, donde un fundido a negro rompe la paleta.
7. **Tipografía como UI**: en `kb/03-tipografia-cinetica.md`, el prompt que se escribe dentro de una pastilla es el único caso donde el typewriter es legítimo (AI-13: es un campo de chat).
8. **Clímax de color al final**: en `kb/06-color-y-textura.md` §1, paleta neutra con acentos pastel en todo el video y el único degradado saturado reservado para el logo.

**Descartamos:**
- Glassmorphism en todas las tarjetas (AI-22): máximo una superficie de vidrio por escena.
- Emojis como protagonistas (AI-28).
- Esferas y objetos levitando sin motivo (AI-30/AI-31): en el estudio cada objeto flotante entra con un arco y se asienta (spring `springHeavy`), o se apoya en el piso con sombra de contacto, como en el bodegón.
- Rayas de luz y bokeh de colores genéricos fuera del fly-through.
- Copy sin revisar: toda tarjeta de UI pasa por el chequeo de texto antes del render.
