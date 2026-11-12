# Mockup 3D de teléfono que gira y empuja a pantalla completa mientras sus pantallas de app 

| Campo | Valor |
|---|---|
| Autor | — |
| URL | https://youtube.com/shorts/DiH9Pek312c |
| Duración · formato | 15.232 s · 9:16 |
| Tipo | pieza de motion de referencia (lote 2026-11-08) |
| Familia · plantilla | `showcase-dispositivo` · `Plantilla-ShowcaseDispositivo` |

## En una frase
Mockup 3D de teléfono que gira y empuja a pantalla completa mientras sus pantallas de app se suceden (inicio, bloqueo, cámara, mapa, splash), visto en un compositor.

## Medición (medir.py)
- Cortes: 0 · cortes/10 s: 0.0 · plano medio: 15.23 s · cortes en golpe: 0 % · bpm: 150
- Paleta: `#A9198A` franja superior, esquina izquierda (medido), `#56319D` franja superior, esquina derecha (medido), `#303338` interfaz del compositor (medido), `#1A5FA1` azul del fondo de pantalla del teléfono (medido), `#E5294B` rosa-rojo del fondo de pantalla del teléfono (estimado), `#F2F2F2` fondo claro del visor 3D
- Tipografía: familia: tipografía de sistema tipo SF en las pantallas; peso: 300-700; tamano_pct_alto: 2.5; posicion: dentro de las pantallas (reloj 9:42 arriba en pantalla de bloqueo); palabras_por_golpe: 0; entrada: no hay titulares; el relato lo lleva la voz (3 frases); salida: -
- Cámara: 0-1.2 el teléfono vuela hacia la cámara girando y asienta (medición: ease-out de 29 f), 1.2-2.1 plano medio estable con el teléfono centrado y pequeño; ventana izquierda muestra otra cámara de la misma escena, 2.1-2.9 los iconos salen despedidos de la pantalla (explosión 3D), 2.9-3.7 push-in hasta llenar con la pantalla de bloqueo, 7.6-9.7 el teléfono se inclina y la cámara se pega a la pantalla (blanca con flecha azul), 9.9-11.8 la cámara sigue la ruta en el mapa con giro, 12.1-13.4 retroceso: el teléfono cae y queda inclinado, 13.4-15.2 teléfono pequeño con splash, oscilando
- Transiciones: t: 2.3; tipo: estallido de iconos desde la pantalla (golpe de ~5 f); dur_frames: 12, t: 2.9; tipo: push-in a pantalla completa con swap de contenido (home a bloqueo); dur_frames: 20, t: 5.9; tipo: swap de pantalla por fundido de wallpaper (bloqueo a cámara); dur_frames: 10, t: 9.3; tipo: swap por flash blanco (cámara a mapa); dur_frames: 8, t: 13.0; tipo: swap de mapa a splash negro mientras el teléfono cae; dur_frames: 12
- Easing percibido: elemento: entrada del teléfono; forma: ease-out largo; frames: 29; curva_kit: arriveSoft, elemento: push-in a pantalla completa; forma: ease-in-out; frames: 19; curva_kit: move, elemento: estallido de iconos; forma: golpe (pico 9.9 en 5 f); frames: 5; curva_kit: snap, elemento: retroceso y balanceo final; forma: ease-out lento; frames: 24; curva_kit: glide
- Sonido: musica: música de fondo ~150 bpm (38 golpes medidos); 0 cortes, no aplica edición a golpe; sfx: no determinado; voz: en off en 3 frases (0-6 s, 8-11.2 s, 12.6-14.9 s); la última nombra la marca

## Desglose por beat
- t: 0.0-1.2; composicion: teléfono grande inclinado entrando hacia cámara; recuadro izquierdo con otro ángulo; elementos: teléfono 3D, wallpaper rojo-azul; tipografia: -; paleta_hex: #1A5FA1, #E5294B, #F2F2F2; movimiento: giro 3D con frenado, ease-out de 29 f; transicion: -
- t: 1.2-2.1; composicion: teléfono vertical centrado y pequeño con pantalla de inicio; elementos: pantalla de inicio con iconos; tipografia: sistema, minúscula; paleta_hex: #F2F2F2, #303338; movimiento: balanceo mínimo; transicion: -
- t: 2.1-2.9; composicion: iconos saliendo de la pantalla hacia cámara; elementos: iconos 3D; tipografia: -; paleta_hex: #4CD964, #FF3B30; movimiento: explosión radial, golpe de ~5 f; transicion: estallido
- t: 2.9-4.5; composicion: push-in; pantalla de bloqueo con reloj; elementos: reloj 9:42, notificación; tipografia: sistema, reloj ~6% del alto de pantalla; paleta_hex: #1A5FA1, #E5294B; movimiento: push-in ease-in-out; transicion: swap
- t: 4.5-5.8; composicion: widget de música aparece sobre el bloqueo; elementos: tarjeta de música rosa, controles; tipografia: sistema; paleta_hex: #FF2D55; movimiento: slide-up + fade; transicion: -
- t: 5.8-7.6; composicion: wallpaper cambia a paisaje alpino y aparece la interfaz de cámara con botón rojo de grabar; elementos: foto de paisaje, botón rojo; tipografia: -; paleta_hex: #8FB5D9, #E5294B; movimiento: fundido de wallpaper; transicion: swap
- t: 7.6-9.7; composicion: teléfono se inclina; pantalla blanca con flecha de navegación azul; elementos: icono de navegación, flecha azul; tipografia: -; paleta_hex: #FFFFFF, #1E78FF; movimiento: tilt 3D + acercamiento; transicion: flash blanco
- t: 9.9-11.8; composicion: mapa con parque verde y ruta azul que se traza; elementos: mapa, ruta; tipografia: -; paleta_hex: #A6E36A, #1E78FF, #F5F5F2; movimiento: pan y giro del mapa; transicion: -
- t: 12.1-13.4; composicion: el teléfono cae y queda de lado; la pantalla se apaga a splash; elementos: teléfono, splash negro con logo; tipografia: logotipo corto, minúscula; paleta_hex: #0B0B0D, #8B5CF6; movimiento: caída con inercia; transicion: swap
- t: 13.4-15.2; composicion: teléfono pequeño oscilando con splash; elementos: teléfono, logo; tipografia: -; paleta_hex: #0B0B0D; movimiento: balanceo lento; transicion: fin

## Recursos citados
- Posible DaVinci Resolve Fusion (visor 3D y grafo de nodos a la vista; sin texto que lo confirme)

## Qué adopta Master Motion
- Secuencia lógica de estados de la app como guion visual (inicio, bloqueo, cámara, mapa, splash)
- Empuje de cámara que cambia de plano a plano completo en vez de corte
- Golpe visual (explosión de iconos) alineado a un golpe de audio
- Cierre con el splash y el teléfono quieto con balanceo mínimo
- Destino: plantilla `Plantilla-ShowcaseDispositivo` (variante de este video) y presets del lote (`kb/14` §3).

## Qué no se toma
- El encuadre de la interfaz del compositor y su franja de degradado
- El nombre y logo de la app de la fuente, y sus wallpapers
- Teléfono flotando en el vacío (AI-31): ponerlo en una mano o superficie con sombra

## Tells de IA (kb/10)
- AI-20: degradado magenta a violeta en la franja superior
- AI-31: teléfono 3D girando en vacío sobre fondo neutro
- AI-28: iconos de app genéricos como protagonistas durante la explosión
- AI-40: copy de la voz genérico ("a world of possibilities")

Receta completa (fuera de git): `referentes/_raw/videos/DiH9Pek312c/receta.json`.
