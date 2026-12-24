# How Small Is An Atom? Spoiler: Very Small.

| Campo | Valor |
|---|---|
| Canal | Kurzgesagt – In a Nutshell |
| URL | https://youtu.be/_lNF3_30lUE |
| Duración · idioma · fecha | 297 s · inglés · 2015-01-20 |
| Tipo | explainer profesional de referencia (diagrama de ilustración plana); estándar medido de la Fase 0, 2026-11-11 |
| Formato · fuente | 16:9 · 1920×1080, medido a 720p |

## En una frase
Ilustración plana en una sola toma de 72 s sin cortes: cada objeto contiene el diagrama siguiente, las etiquetas abren en 6 cuadros después del objeto que nombran y el motion blur solo aparece en lo que se mueve rápido.

## Tramo medido: 63–135 s del original (72 s, 25 fps)
Tiempos relativos al inicio del tramo. Enlace al tramo: https://www.youtube.com/watch?v=_lNF3_30lUE&t=63s

### Valores para el kit
- **circulo f30:** no hay circulo a mano; orbita vectorial completa (largo 131 % del ancho): 97 f30, ease-in y luego constante, 1.0 vuelta (n=1)
- **flecha f30:** 10-19 f30 (n=4): ejes de 18 % del ancho 19 f30 (n=2), eje z 10, flecha doble de 36 % 10; punta 0 cuadros despues
- **subrayado f30:** no hay; equivalente: etiqueta en caja abre en 5-7 f30, mediana 6 (n=9); barrido de rectangulo de 73 % del ancho 18-22 f30 (n=2)
- **resalte permanece s:** etiquetas 2.3-5.1 s, mediana 3.3 (n=9); globos 2.4-2.8 (n=2); lineas y flechas 1.7-5.8 (n=4)
- **desfase voz s:** a nivel de frase (sin whisper): transiciones y zooms -0.42 a +0.14, mediana -0.13 (n=16); etiquetas +0.08 a +1.28 tras el inicio de su frase (n=8) y 1.3-3.6 s antes de la palabra que nombran (n=2, aprox.)
- **camara:** zoom a detalle 6-8 cuadros a 25 fps con exceso 10-18 % (n=2), zoom out 15 cuadros + rebote hasta 32 (n=1), paneo vertical 9-11 cuadros (n=2); pico 93-430 px/f a 1080; sin deriva
- **blur:** visible en los 5 movimientos; estela 38-150 px a 1080 (38, 80, 100, 150; n=4), 22-35 % del recorrido por cuadro (n=3); en objetos que se mueven rapido, no en el centrado
- **elementos por beat:** mediana 3, rango 0-10 (n=17); al menos un objeto persiste en 12 de 16 pasos

### Densidad
- Conteo propio (elemento, rótulo, anotación, corte o movimiento de cámara nuevo): mediana 1,2 eventos/s (mín. 0,4, máx. 2,8, ventanas de 5 s); hueco máximo 7,3 s.
- Medidor de flujo óptico (`medir_pieza.py`): 26,7 movimientos por 10 s. Conteo propio de elementos, etiquetas, transiciones y movimientos de camara por ventanas de 5 s (cada caracter escrito y cada particula que llega cuenta 1). El medidor da 2.67/s porque cuenta movimientos de flujo optico (102). Hueco maximo sin elemento nuevo: 50.9-58.2 (hay movimiento continuo de orbita; el medidor da 7.68 s). Hueco con cuadro quieto: 10.96-14.88 (3.9 s).

### Anotaciones y trazos medidos
| Tipo | t (s) | Dibujo (f a 30 fps) | Tamaño (% del ancho) | Curva | Paso | Vueltas | Punta después (f) | Grosor (% ancho) | Permanece (s) | Sale | Desfase voz (s) | Método |
|---|---|---|---|---|---|---|---|---|---|---|---|---|
| linea/orbita vectorial (circulo completo, el electron va de punta) | 4,62 | 97 | 41,6×41,6 | ease-in 1.8 s (1 a 5.2 grados/cuadro) y luego constante 130 grados/s; sin freno: el elect… | 1 | 1 | 0 | 0,63 | 5,8 | fundido en 6 cuadros (10.20-10.44) mientras el diagrama se… | 0,5 | mascara de color por cuadro + tira |
| flecha (ejes x e y, crecen desde el origen) | 31,98 | 19 | largo 17,5 | constante ~14 px/f a 1280 y freno en los ultimos 4 cuadros | 1 | — | 0 | 1,2 | 3,3 | anticipacion: crece +9 % durante 6-8 cuadros y se retrae al… | -0,34 | mascara + tira |
| flecha (eje z, gris, diagonal) | 32,24 | 10 | largo 9 | no medida | 1 | — | 0 | 1,2 | 1,7 | se retrae 33.60-33.92 a la vez que el cubo se aplana | — | tira |
| flecha doble (cota de diametro, crece desde el centro a ambos lados) | 29,22 | 10 | largo 36 | crece durante el zoom, se pasa 5 % (480 px vs 458) y asienta en 4 cuadros | 1 | — | 0 | 1 | 2,3 | se retrae al centro en 10 cuadros a 25 fps (12 f30), ease-i… | -0,02 | mascara + tira |
| etiqueta en caja (ELECTRON) | 10,56 | 6 | 16,6×4,4 | aparece como linea al ancho completo y abre en vertical: 5,15,30,43,53,56 px (ease-out) | 1 | — | — | — | 5,1 | se hincha 2 cuadros (48 a 56 px) y cierra a linea en 4 cuad… | 1,1 | mascara + tira |
| etiqueta en caja (NEUTRON) | 10,66 | 6 | 15,9×4,4 | linea que abre en vertical, ease-out | 1 | — | — | — | 5,1 | cierra a linea en 4 cuadros | 1,2 | mascara |
| etiqueta en caja (PROTON) | 10,74 | 7 | 13,8×4,4 | linea que abre en vertical, ease-out | 1 | — | — | — | 5,06 | cierra a linea en 4 cuadros, 15.64-15.80 (4 cuadros despues… | 1,28 | mascara |
| etiqueta en caja (GRAVITY) | 22,76 | 6 | 11,6×3,6 | linea que abre en vertical | 1 | — | — | — | 2,5 | escala a cero con el zoom al nucleon (25.12-25.36) | 0,56 | mascara |
| etiqueta en caja (ELECTROMAGNETISM) | 22,9 | 5 | 26,4×3,4 | linea que abre en vertical | 1 | — | — | — | 2,4 | escala a cero con el zoom | 0,7 | mascara |
| etiqueta en caja (WEAK INTERACTION) | 23,04 | 5 | 25×2,9 | linea que abre en vertical | 1 | — | — | — | 2,3 | escala a cero con el zoom | 0,84 | mascara |
| etiqueta en caja (QUARK) | 25,74 | 6 | 11,3×4,1 | linea que abre en vertical | 1 | — | — | — | 3,3 | se hincha 2 cuadros y cierra a linea en 4 cuadros, 28.90-29… | 0,08 | mascara + tira |
| etiqueta en caja pequena (CORE & ELECTRONS) | 65,14 | 5 | 16,9×2,1 | linea que abre en vertical | 1 | — | — | — | 5 | cierra a linea ~70.1-70.2 (tira) | — | mascara + tira |
| globo de texto del personaje (callout) | 8,08 | 7 | 17,3×10,5 | escala desde la cola; se pasa 17 % (261 px vs 222) y asienta en 5 cuadros con un rebote | 1 | — | — | — | 2,4 | escala a cero en 4 cuadros (10.36-10.52) | 0,76 | mascara + tira |
| caja/rectangulo de relleno (barrido izquierda a derecha, salmon sobre… | 67,82 | 22 | 72,8×39,4 | ease-in-out simetrico: pico 148 px/f a 1280 (2.9 veces la media); borde de avance difumin… | 1 | — | — | — | 2,5 | se borra en reversa con la misma curva, 18 cuadros (69.58-7… | -0,22 | mascara |
| contador escrito caracter a caracter (cifra de porcentaje) | 58,92 | 154 | 64×— | un caracter cada 0.32-0.36 s (8-9 cuadros), cada uno entra por corte en 1 cuadro | 1 | — | — | — | 6,1 | lo tapa el barrido del rectangulo blanco | 0,24 | mascara |

### Cámara
| t (s) | Dur (s) | Tipo | Recorrido (% ancho) | Escala | Pico (px/f a 1080) | Curva | Blur | Estela (px a 1080) |
|---|---|---|---|---|---|---|---|---|
| 20,06 | 0,4 | cambio de escala (el cumulo encoge a un punto en 4 cuadros y el icono… | — | 0,05 → 1 | 74 | subida casi lineal 7 cuadros, se pasa 16 % (290 px vs 250), baja a 23… | no | 0 |
| 25,12 | 0,72 | zoom a detalle (los iconos escalan a cero y el nucleon crece desde el… | — | 0,07 → 1 | 121 | 8 cuadros de subida (42 a 676 px), se pasa 18 %, rebote a 564 y asien… | sí | 0 |
| 29,2 | 0,24 | zoom a detalle (entra en un quark; el circulo teal pasa a ser el fond… | 9 | 1 → 1,97 | 319 | 6 cuadros hasta el pico (se pasa 10 %: 518 px vs 470), asienta hacia… | sí | 100 |
| 39,42 | 0,6 | zoom out (del punto al nucleon) | — | 4,8 → 1 | 430 | ease-in (lento 7 cuadros, maximo en 39.90-39.98), se pasa a 0.49x en… | sí | 150 |
| 44,02 | 0,36 | paneo vertical (el nucleon sale por abajo, el atomo entra por arriba) | 56 | — | 170 | 9 cuadros; llega pasado 11 % del alto y oscila como resorte (periodo… | sí | 38 |
| 58,2 | 0,44 | paneo vertical (la escena cae y queda el fondo vacio) | 28 | — | 93 | ease-in, 11 cuadros, termina en vacio | sí | 80 |
| 0 | 72 | deriva lenta | — | 1 → 1 | 0 | no hay | no | 0 |

### Beats: qué entra, qué persiste y cómo se pasa
| t0–t1 (s) | Idea | Nuevos | Persiste | Paso al siguiente | Foco | Salto de foco (% ancho) | Vacío (%) |
|---|---|---|---|---|---|---|---|
| 1,62–3,62 | Tarjeta de titulo con la pregunta | 5 | nada (la ola tapa la escena anterior) | las palabras salen a la vez y una ola barre el fondo (9 cuadros) | centro, texto centrado en 4 renglones | 0 | 55 |
| 3,62–9,4 | Modelo simple: nucleo, electron y orbita | 6 | fondo gris | el diagrama se transforma: la orbita se funde, las tres bolas crecen y se separan | centro; luego globo abajo a la derecha | 35 | 90 |
| 9,4–15,4 | Tres particulas con su nombre | 3 | las tres bolas (mismo color, escala x3 a x6) y el fondo | en reversa: etiquetas cierran, el electron sale por arriba, las otras dos vuelven al cent… | tres puntos: tercio izquierdo, centro arriba, ter… | 30 | 80 |
| 15,4–20,06 | Protones y neutrones se juntan en el nucleo | 10 | el par central y el fondo | el cumulo encoge a un punto y de ahi salta un icono | centro | 0 | 97 |
| 20,06–22,2 | Los une la fuerza fuerte | 1 | fondo; misma posicion central | el icono se corre a la izquierda con resorte y aparecen los otros | centro | 0 | 96 |
| 22,2–25,12 | Es una de cuatro fuerzas | 7 | el icono de la fuerza fuerte (desplazado 25 % a la izquierda) | anticipacion del icono de origen, todo escala a cero y entra el nucleon por zoom | cuatro iconos en rombo alrededor del centro | 25 | 82 |
| 25,12–29,1 | Dentro hay quarks unidos por gluones | 5 | fondo gris | las etiquetas cierran y la camara entra en un quark | centro; etiquetas a 20-30 % del centro | 0 | 70 |
| 29,1–31,6 | Nadie sabe el tamano de un quark | 2 | el quark (escala x2); el teal del nucleon pasa a ser fondo | la cota y el signo se retraen y el circulo se transforma en cuadrado | centro | 0 | 81 |
| 31,6–35,4 | Quiza son puntos: se quitan dimensiones | 3 | la figura rosa (circulo a cuadrado a cubo) y el fondo teal | se transforma: cubo a cuadrado (12 cuadros), cuadrado a linea (14 cuadros); cada eje se r… | centro-derecha (figura) y esquina inferior izquie… | 40 | 75 |
| 35,4–39,4 | Sin dimensiones: queda un punto | 0 | la linea que encoge a punto (15 cuadros, 36.40-37.00) y el fondo | zoom out: el punto resulta ser el quark dentro del nucleon | centro-derecha, un punto | 10 | 99 |
| 39,4–44,02 | Quarks y electrones: lo mas fundamental | 1 | nada en pantalla; vuelve el nucleon del beat 7 | paneo vertical rapido al atomo | centro | 10 | 92 |
| 44,02–46,3 | Los electrones orbitan el nucleo | 1 | fondo gris; vuelve el cumulo del beat 4 | ola que barre a fondo teal (11 cuadros) | centro (grupo de 13 piezas) | 0 | 85 |
| 46,3–50,54 | Viajan a 2.200 km/s | 5 | un electron (punto magenta) | ola de vuelta a fondo gris (9 cuadros) | centro (electron) y luego cifra abajo a la izquie… | 20 | 75 |
| 50,54–58,2 | Rodea la Tierra en 18 segundos | 2 | el electron magenta | paneo vertical: la escena cae y queda el fondo vacio | centro | 15 | 88 |
| 58,2–64,68 | La cifra del 99,9... por ciento | 1 | fondo gris | un rectangulo blanco barre y tapa la cifra | banda central, avanza de izquierda a derecha con… | 30 | 93 |
| 64,68–67,82 | Ese volumen es espacio vacio | 4 | fondo gris | un rectangulo salmon barre encima del blanco | centro (rectangulo 73 x 70 % del cuadro) | 0 | 45 |
| 67,82–70,3 | Salvo que no esta vacio | 2 | la composicion y las etiquetas; cambia el color del rectangulo | el rectangulo se borra en reversa y dos cortinas cierran desde arriba y abajo (14 cuadros) | centro | 0 | 45 |

### Rótulos
- **familia:** sans geometrica redondeada
- **peso:** medium (etiquetas), heavy (titulo y cifras)
- **mayusculas:** sí
- **tamano pct alto:** 3,1
- **color:** #FFFFFF
- **soporte:** caja rectangular de color plano sin radio ni sombra (alto 7.8 % del alto del cuadro; 3.8-6.5 % en las pequenas); el color de la caja es el del objeto que nombra
- **entrada:** linea al ancho completo que abre en vertical, ease-out
- **entrada f30:** 6
- **permanece s:** 3,3
- **palabras:** 1
- **nota:** Etiquetas de 1-2 palabras (n=13). Permanencia 2.3-5.1 s. Titulo: 6 palabras, 12.5 % del alto, en pantalla 1.7 s (0.56 s completo). Cifras: 7-14 % del alto.

### Textura y acabado
- **grano:** no hay en fondos planos (desviacion 0 en el centro; 1.3-2.2 en la zona del vinetado, por compresion)
- **papel:** no
- **sombras:** solo en titulo y cifras: sombra solida magenta abajo-derecha, dura, ~9 px a 1080 (6 px a 720); etiquetas, bolas e iconos sin sombra
- **vineta:** eliptica suave en todos los fondos: gris 227 en el centro, 211 en los bordes, 202 en la esquina (-11 %); en teal de #47FADF a #3AF7C7
- **otros:** borde blanco en los discos oscuros; textura de mosaico de triangulos solo en la escena final (70.9+); sin aberracion ni lineas de trama

### Paleta, ritmo y sonido
- **Paleta:** hex: #DDDDDD, rol: fondo gris (centro #E3E3E3, esquinas #CACACA); hex: #47FADF, rol: fondo alterno y neutron / nucleon; hex: #FBFD1B, rol: proton; hex: #F83383, rol: electron, etiquetas, sombra del texto; hex: #00131F, rol: discos de icono; hex: #FC676A, rol: quarks, textura final; hex: #F0BBB3, rol: quark claro, cubo; hex: #FFFFFF, rol: lineas, flechas, texto
- **Ritmo:** cortes: 0, cortes_10s: 0, plano_medio_s: 72, bpm: 162, cortes_en_golpe_pct: 0, nota: Ningun corte seco en 72 s: 13 cambios de escena o de diagrama, todos por ola, zoom, paneo, barrido, transformacion o cambio de escala. Uno cada 5.4 s de media.
- **Transiciones:** t: 1,62, tipo: ola (borde ondulado, de arriba abajo), dur_frames: 14; t: 3,62, tipo: ola, dur_frames: 9; t: 10, tipo: transformacion del diagrama, dur_frames: 20; t: 15,44, tipo: transformacion en reversa, dur_frames: 11; t: 20,06, tipo: cambio de escala por un punto, dur_frames: 11; t: 25,12, tipo: zoom a detalle, dur_frames: 18; t: 29,2, tipo: zoom a traves (el objeto pasa a ser el fondo), dur_frames: 6; t: 39,42, tipo: zoom out, dur_frames: 15; t: 44,02, tipo: paneo vertical, dur_frames: 9; t: 46,28, tipo: ola, dur_frames: 11; t: 50,54, tipo: ola, dur_frames: 9; t: 58,2, tipo: paneo vertical a vacio, dur_frames: 11; t: 70,32, tipo: cortinas arriba y abajo que cierran al centro, dur_frames: 14
- **Easing percibido:** elemento: pop de elemento (bolas, iconos, globo), forma: subida casi lineal + se pasa 6-33 % + asienta, frames: 6, curva_kit: spring con rebote, nota: 5-8 cuadros a 25 fps de subida, 4-8 de asentado; exceso medido n=8: 17, 33, 17, 6, 8, 16, 18, 10 %; elemento: etiqueta en caja, forma: ease-out, frames: 5, curva_kit: , nota: 4-6 cuadros a 25 fps (5-7 f30), n=9; elemento: barrido de rectangulo, forma: ease-in-out simetrico, frames: 18, curva_kit: , nota: 15-18 cuadros a 25 fps; elemento: salidas, forma: anticipacion (2-8 cuadros, +4 a +9 %) y luego ease-in, frames: 5, curva_kit: , nota: 4-9 cuadros; n=6; elemento: trazo de linea, forma: constante con ease-in al arrancar o freno al final, frames: 16, curva_kit: , nota: 1.1-2.2 % del ancho por cuadro; elemento: desplazamiento con resorte (icono, paneo), forma: llega pasado 11-14 % y oscila 2 veces, periodo 8 cuadros, frames: 7, curva_kit: spring
- **Sonido:** musica: continua, bpm estimado 162, voz: continua, 28 tramos de voz por envolvente, sfx: , nota: SFX por gesto no analizados

### Narrativa
- **problema:** 1.6-3.6: la pregunta en tarjeta de titulo
- **tension:** 29-39: no se sabe el tamano del quark; se quitan dimensiones hasta un punto y pantalla casi vacia
- **revelacion:** 58-65: la cifra del 99,9...% escrita caracter a caracter
- **cierre:** 67.8-70.3: el rectangulo cambia de color (no esta vacio) y da paso a la escena siguiente
- **metafora:** zoom por escalas: cada objeto contiene el diagrama siguiente (atomo, nucleo, nucleon, quark, punto)
- **vuelve:** el electron magenta (4, 10, 44, 46, 51 s), el cumulo del nucleo (17 y 44 s), el nucleon con quarks (25 y 40 s), el personaje con globo (8 y 47 s), la ola de transicion (4 veces)

### Qué adopta Master Motion
- Etiqueta = linea al ancho final que abre en vertical en 5-7 f30, 3-6 cuadros despues del pico de su objeto
- Varias etiquetas escalonadas 2-4 cuadros (0.08-0.16 s)
- Pop con exceso 10-18 % y asentado en 4-8 cuadros
- El diagrama siguiente nace del anterior: el objeto persiste y cambia de escala o forma
- Zoom a detalle en 6-8 cuadros con blur de 100-150 px y rebote
- Salida con anticipacion y en reversa de la entrada
- Flecha: la punta viaja con el trazo; 18 % del ancho en 19 f30
- Destino: `kb/15-narrativa-explainer.md`, `kb/16-composicion-y-mirada.md`, `kb/17-anotacion.md` y `referentes/explainers-estandar.md`.

### Qué no se toma
- Hueco de 7.3 s sin elemento nuevo (50.9-58.2) y pausa congelada de 3.9 s
- Globo de ~25 palabras durante 2.8 s
- Salida de las 4 lineas del titulo en el mismo cuadro
- El material: fotos, metraje, dibujos, música, voz y textos son de sus autores; solo se toman parámetros.

### Tells de IA (kb/10)
- medidor: 7 salidas en seco (V-02), p. ej. 3.72 las 4 lineas del titulo salen a la vez
- medidor: cuadro congelado 3.8 s en 10.96-14.88 (AI-08) mientras la voz enumera
- medidor: 3 grupos arrancan en el mismo cuadro en 20.08 (AI-02)
- medidor: tramo lineal 2.04-2.32 (AI-01) en el deslizamiento del titulo; en la mascara frena al final (deltas 120, 57, 26, 6 px)

### No se pudo medir
- Desfase voz-anotacion a nivel de palabra: whisper.json esta vacio (0 bytes) y el servicio de Whisper no respondio (localhost:8000). Se uso el inicio de cada frase por envolvente de audio (250-3500 Hz, umbral percentil 35), contrastado con los subtitulos .vtt del video original; precision estimada +-0.1 s en el inicio de frase.
- Trazos a mano (circulo, subrayado, resaltador, tachado, garabato): no hay en el tramo.
- Duracion de entrada de la etiqueta de la fuerza fuerte (22.66) y de GLUON/NEUTRON (25.76-25.92): la mascara de color no las aisla; solo tira.
- Largo de la estela en el zoom de 25.12 y forma de curva del eje z.
- SFX por gesto y si los caracteres del contador caen en golpe (los golpes detectados 58.7-64.9 no coinciden de forma regular con los 16 caracteres).
- Grosor de la flecha doble y desplazamiento de la sombra del texto: estimados en recorte, no por mascara.
- Estela del paneo de 58.2: aproximada en tira de celda 200.
- trazo.py no se uso: no hay tinta a mano; las duraciones salen de mascaras de color por cuadro (analisis/mask2.py en la carpeta del tramo del servidor) confirmadas en tira.

## Cómo se midió
`scripts/referentes/procesar.sh` (descarga a 720p), `tramo.sh` (recorte, `medir.py` y `scripts/critica/medir_pieza.py`), `tira.sh` (tiras a fps completo) y `trazo.py` (curva de tinta por zona), en la máquina con GPU; agente `analista-referencias` sobre las tiras. Los valores con método "tira" se leyeron cuadro a cuadro; los demás salen de un medidor y se confirmaron en tira. Lo crudo está en `referentes/_raw/explainers-f0/` (fuera de git).
