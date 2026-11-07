# Cómo Crear Motion Graphics con IA Desde 0

| Campo | Valor |
|---|---|
| Canal | Mirko Vigna |
| URL | https://youtu.be/2juhN4ckhrc |
| Duración · idioma · fecha | 11:54 · español (España) · 2026-08-30 |
| Tipo | tutorial con IA (prueba de 6 gráficos, con patrocinio de Artlist) |
| Stack | Claude (redactor de prompts) · Artlist como plataforma (Nano Banana Pro para imagen base; Seedance 2.5 y «Gemini Omni Flash» para animar imagen a vídeo; SFX y música de la librería) · editor de vídeo para componer su propio clip dentro de la animación |

## En una frase
Flujo «imagen base → imagen a vídeo»: Claude escribe el prompt, Nano Banana Pro genera un fotograma clave con el texto ya diseñado y un modelo de vídeo (Omni Flash) lo anima; útil para intros, rótulos de sección, logos y gráficos sueltos, con varios reintentos por pieza.

## Proceso paso a paso
1. **[0:00] Intro.** Montaje de los resultados y promesa honesta: enseñará ejemplos buenos y malos tras «más de una semana quemando créditos».
2. **[0:37] Gráfico 1, intro «Las 5 formas de crecer en YouTube».** Pide a Claude un prompt de imagen: fondo oscuro azul, título y cinco tarjetas numeradas del mismo color que el fondo. Nano Banana Pro da la imagen base. La anima con Seedance 2.5 usando la imagen como referencia y un prompt de entrada de texto de abajo arriba con desenfoque y tarjetas que se revelan una a una. Resultado lento y desincronizado.
3. **[2:04] Diagnóstico de duración.** Había fijado 7 s: si la duración es más larga de lo que pide la animación, el modelo la estira y desincroniza. Cambia a Omni Flash con **duración automática** y tarjetas en abanico de izquierda a derecha: primer resultado bueno.
4. **[3:00]** Prompts en un PDF tras su comunidad de WhatsApp (bloqueado).
5. **[3:23] Gráfico 2, rótulo de sección «1 · Constancia».** Sube la imagen anterior como referencia para conservar el estilo; ajusta el prompt porque al fondo «le faltaba color». Anima con Omni Flash (número entra de izquierda a derecha, texto de abajo al centro). El primer intento metió un destello y movimientos extraños; vale el segundo.
6. **[5:44] Gráfico 3, logo de podcast ficticio («The Mirko Show»).** Prompt maestro: todos los elementos (micro, textos) entran suaves, ~5 s. Sale a la primera: sin caras y con poco texto.
7. **[6:21] Gráfico 4, timeline de edición con vídeo encima.** Prompt: zoom in del vídeo y timeline animada de izquierda a derecha con desenfoque de movimiento. Luego, en el editor, incrusta su propio vídeo hablando donde estaba el vídeo genérico: «combinad IA con edición» [7:10].
8. **[7:14] Gráfico 5, producto (iPhone 17 naranja).** Primero fotos del producto desde todas las perspectivas y una **hoja de producto** en Nano Banana Pro (fondo blanco, todas las vistas) para que la IA no invente lados. Imagen estilo anuncio Apple (móvil levitando sobre fondo naranja, specs arriba, nombre detrás). Animación: rotación 360° lenta + specs animadas. El primer intento cambió la cámara tres veces e inventó el teléfono; repite insistiendo en no inventar lados ni cámaras.
9. **[9:02] Gráfico 6, gráfica de Bitcoin.** Le pasa a Claude la gráfica y el precio reales para que no invente datos; imagen limpia, fondo oscuro con dorado. La animación falló 3–4 veces (dibujaba una gráfica sobre otra) antes de una aceptable.
10. **[10:17] Precios.** Plan base de Artlist < 20 USD/mes ≈ 16.500 créditos; un vídeo con Omni Flash ≈ 750 créditos (≈ 22 vídeos/mes); una imagen Nano Banana Pro en 4K ≈ 280 créditos. Para un vídeo largo totalmente animado puede salir más rentable aprender o contratar a un animador.

## Cómo lo hace (técnica)
- **Contexto a la IA**: Claude actúa como «encargado de prompts»; el usuario describe en lenguaje llano la composición (fondo, título, número de tarjetas, colores) y luego la coreografía (qué entra, desde dónde, en qué orden, con o sin desenfoque). Los prompts exactos están bloqueados; por lo que dice, separa siempre **prompt de imagen** (composición y tipografía) y **prompt de movimiento** (orden de entrada, dirección, suavidad, duración).
- **Consistencia de estilo**: pasar la imagen anterior como referencia a Nano Banana Pro para cada nueva pieza de la serie.
- **Datos y producto reales como referencia**: hoja de producto multivista y gráfica real para limitar invenciones.
- **Motion**: el vocabulario que pide es básico: entradas de abajo arriba con blur, reveal en abanico/stagger de tarjetas, zoom in, rotación 360° lenta, desenfoque de movimiento. No controla curvas ni tiempos exactos: delega en el modelo y elige entre tomas.
- **Duración**: dejarla en automático o ajustada a lo que dura la coreografía; duraciones largas producen animaciones lentas y desincronizadas.
- **Sonido**: SFX y música de la librería de Artlist en el montaje (no lo detalla).
- **Revisión**: a ojo, por toma; regenerar con el prompt reforzado («no inventes lados ni cámaras»). Reconoce 2–4 intentos en las piezas con texto, datos o producto.

## Resultados
- Cuadros: tarjetas azules 1–5 en abanico con título «Las 5 formas de crecer en YouTube» y glow azul; rótulo «1 CONSTANCIA» con tarjeta de cristal azul y destellos; logo «The Mirko Show podcast» con micro en estilo ilustración; timeline con su vídeo incrustado; iPhone 17 rotando con specs; gráfica de Bitcoin oscura con dorado. El propio vídeo usa mucho motion de edición (líneas que conectan iconos, «Prompt → Gemini Omni Flash», luces de color).
- Tiempo: «en cuestión de minutos» por pieza una vez acertado el prompt, pero una semana de pruebas en total. Coste: ver paso 10.
- Lo que se nota IA: glow azul saturado y destellos tipo lens flare (AI-23), tarjetas de cristal brillante (AI-22), tipografía gruesa genérica centrada (AI-21), movimiento flotante y uniforme sin curvas con intención, reflejos y texturas «render perfecto» sin grano; la cámara puede cambiar sola dentro del clip. Funciona como gráfico de YouTube, no como pieza de motion designer.

## Limitaciones y errores que muestra
- **[2:04]** Duración fija demasiado larga → animación lenta y desincronizada.
- **[4:29]** Destellos y movimientos no pedidos («la IA me troleó»).
- **[8:26]** Cambios de cámara no pedidos (tres en un clip) e invención del producto.
- **[9:59]** Gráfica de datos duplicada sobre sí misma durante 3–4 intentos: los modelos de vídeo no son fiables con números ni con muchos textos.
- No hay control de tiempos, curvas ni sincronía con voz o beat; cambiar una palabra exige regenerar imagen y vídeo; cada reintento cuesta créditos. Él mismo concluye que para vídeos largos no compensa.

## Recursos citados
- Prompts del vídeo (PDF en la comunidad de WhatsApp / mirkovigna.com/comunidad) — **bloqueado (login)**.
- Artlist (enlace de afiliado), pack de efectos de sonido de pago — no aplica.
- Modelos: Nano Banana Pro, Seedance 2.5, Gemini Omni Flash (vía Artlist).

## Qué adopta Estudio Motion
1. **Hoja de producto multivista como insumo obligatorio** cuando un producto real entra en una pieza (aunque sea para Blender o para recortes): checklist en `kb/09-blender.md` y en la skill `skills/motion-architect` («fotos de todas las caras antes de generar o modelar; nunca dejar que un modelo invente lados»).
2. **Datos reales fuera del modelo de vídeo**: regla en `kb/10-anti-look-ia.md` (sección Contenido): gráficas, precios y números se dibujan en código con `LineDraw` y `CountUp` a partir de la serie real; nunca dentro de un clip generado. Refuerza AI-40/AI-41.
3. **Coreografías que pide y que ya tenemos en código** (abanico de tarjetas con stagger, número + título de sección, timeline que se dibuja con zoom del vídeo): escenas de muestra con `DepthCards` (abanico), `LowerThird`/`MaskTitle` (rótulo de sección «1 · palabra») y `LineDraw` + `CameraRig` (timeline), como plantillas de «rótulo de capítulo» para YouTube en `examples/`.
4. **Composición IA + edición**: patrón «placeholder de pantalla» en `DepthCards`/`CameraRig` para incrustar metraje real del creador dentro de un marco animado (su truco del timeline), documentado en `kb/05-camara-y-profundidad.md` como capa de vídeo en el mundo 2.5D.
5. **Regla de duración = coreografía** en `kb/02-tiempos.md`: la duración de un gráfico la fija la suma de entradas + lectura (`readingHold`) + hold final; no un número redondo. Útil también cuando el estudio pida B-roll a un modelo de vídeo: pedir duración mínima.

Descartamos: el flujo completo imagen→vídeo para gráficos con texto (sin control de curvas, tipografía ni sincronía; caro por reintentos) y su estética de glow azul y cristal, que choca con AI-22/AI-23. Solo usaríamos un modelo de vídeo para B-roll sin texto.
