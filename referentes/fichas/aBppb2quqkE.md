# The International Date Line, Explained

| Campo | Valor |
|---|---|
| Canal | Johnny Harris |
| URL | https://youtu.be/aBppb2quqkE |
| Duración · idioma · fecha | 966 s · inglés · 2020-05-26 |
| Tipo | explainer profesional de referencia (documental con mapas + diagrama que se construye); estándar medido de la Fase 0, 2026-11-11 |
| Formato · fuente | 16:9 · 3840×2160, medido a 720p |

## En una frase
Mapas escaneados y un diagrama plano que crece durante más de un minuto sin limpiarse: la marca roja a mano se queda pegada al objeto 42 s, la cámara hace zooms con ease-in-out y las rutas se dibujan a velocidad constante.

## Tramo medido: 18–62 s del original (44 s, 23,976 fps)
Tiempos relativos al inicio del tramo. Enlace al tramo: https://www.youtube.com/watch?v=aBppb2quqkE&t=18s

### Valores para el kit
- **circulo f30:** 18 (n=1; 64×50 % del ancho, ~1.8 vueltas, constante)
- **flecha f30:** no hay flecha animada
- **subrayado f30:** no hay
- **linea ruta f30:** 22–26 (n=3) para 8.6–14.3 % del ancho: duración casi fija, velocidad 10–17 % ancho/s
- **caja f30:** 14 (n=1, barrido que acelera)
- **resalte permanece s:** círculo 0.87 hasta el corte; línea naranja 33 (toda la escena); etiquetas 2.0–15.8
- **desfase voz s:** mediana −0.71, rango −1.31…+0.08 (n=10, ±0.3 por subtítulos automáticos)
- **camara:** zoom ×1.6 en 1.46 s (pico 46 px/f) y ×4.05 en 1.37 s (pico 129 px/f), ease-in-out; deriva +3.6 %/s
- **blur:** no visible en ningún movimiento (n=5)
- **elementos por beat:** mediana 4, rango 3–6 (n=6)

### Densidad
- Conteo propio (elemento, rótulo, anotación, corte o movimiento de cámara nuevo): mediana 0,8 eventos/s (mín. 0,2, máx. 1,6, ventanas de 5 s); hueco máximo 8 s.
- Medidor de flujo óptico (`medir_pieza.py`): 23,2 movimientos por 10 s. Ventanas de 5 s: 1.4, 1.6, 0.8, 0.2, 1.6, 0.4, 0.4, 0.8, 0.5. Hueco a ojo 10.64–18.65 (8.0 s, solo deriva lenta); el medidor cuenta la deriva como movimiento y da 4.84 s (26.5–31.4).

### Anotaciones y trazos medidos
| Tipo | t (s) | Dibujo (f a 30 fps) | Tamaño (% del ancho) | Curva | Paso | Vueltas | Punta después (f) | Grosor (% ancho) | Permanece (s) | Sale | Desfase voz (s) | Método |
|---|---|---|---|---|---|---|---|---|---|---|---|---|
| caja (cinta detrás del título, barrido izq→der) | 7,05 | 14 | 48×15 | acelera | 1 | — | — | — | 2,1 | corte | — | trazo.py + tira |
| rótulo (EXPLAINED, máscara desde arriba) | 7,8 | 6 | 27×3,2 | constante | 1 | — | — | — | 1,6 | corte | — | trazo.py |
| círculo a mano (carboncillo, textura de trazo seco) | 8,17 | 18 | 64×50 | constante | 1 | 1,8 | — | 2,3 | 0,87 | corte (9.635) tras destello de 5 cuadros | — | tira |
| flecha | 0 | 0 | — | — | — | — | — | — | — | — | — | tira |
| línea larga (línea de fecha naranja) | 10,47 | 2 | largo 56 | no se dibuja: aparece completa con la escena (fundido de 2–3 cuadros) | 1 | — | — | 0,39 | 33 | corte de escena | — | tira + seguidor de color |
| etiqueta (MONDAY junto a la ruta) | 18,65 | 6 | 3,5×1,2 | sale-rápido-y-frena (fundido) | 1 | — | — | — | 12,8 | viaja con la ruta, cambia de palabra, se funde en el zoom 3… | -0,46 | trazo.py |
| etiqueta (HAWAII) | 20,5 | 6 | — | fundido durante el zoom | — | — | — | — | 15,8 | fundido en el zoom 36.2 | -0,59 | tira |
| etiqueta (NEW ZEALAND) | 21,83 | 4 | — | sale-rápido-y-frena | — | — | — | — | 14,5 | fundido en el zoom 36.2 | 0,08 | trazo.py |
| línea/conector (ruta punteada, tramo 1) | 22,27 | 26 | largo 8,6 | constante | 2 | — | — | 0,2 | 13,9 | fundido en el zoom 36.2 | -0,83 | trazo.py + tira |
| línea/conector (ruta punteada, tramo 2) | 24,07 | 22 | largo 10,2 | lento-rápido-lento | 1 | — | — | 0,2 | 12,1 | fundido en el zoom | -1,16 | trazo.py + medidor |
| línea/conector (ruta punteada, tramo 3) | 25,69 | 25 | largo 14,3 | lento-rápido-lento | 1 | — | — | 0,2 | 10,5 | fundido en el zoom | -1,31 | medidor + tira |
| rótulo gigante (cambio de palabra a ambos lados, giro vertical) | 31,37 | 19 | 11×56 | ease-in-out | 1 | — | — | — | 4,4 | salen de cuadro con el zoom 35.8 | -0,67 | tira + medidor |
| etiqueta (TUESDAY en el detalle) | 37,6 | 8 | 9,5×2,6 | fundido | — | — | — | — | 5,9 | corte | -0,47 | tira |
| objeto en movimiento (barco + 3 ondas) | 38,25 | 40 | largo 12,2 | ease-in-out | 1 | — | — | — | 5,2 | corte | -0,75 | medidor + tira |
| etiqueta (MONDAY en el detalle) | 41,5 | 8 | 10×2,6 | fundido | — | — | — | — | 2 | corte | -1,22 | tira |

### Cámara
| t (s) | Dur (s) | Tipo | Recorrido (% ancho) | Escala | Pico (px/f a 1080) | Curva | Blur | Estela (px a 1080) |
|---|---|---|---|---|---|---|---|---|
| 1,46 | 2,79 | paneo que frena sobre mapa (con corte dentro) | 100 | — | 172,6 | ease-out | no | 0 |
| 5,63 | 1,38 | recorrido sobre el mapa oscuro hasta el rótulo | 123 | — | 161,6 | ease-in según medidor; en la tira frena en los últimos 4 cuadros | no | 0 |
| 10,64 | 6,4 | deriva lenta (push) | — | 1 → 1,24 | 4,3 | constante | no | — |
| 20,27 | 1,46 | zoom a región (Pacífico) | — | 1 → 1,6 | 45,6 | ease-in-out | no | 0 |
| 35,77 | 1,37 | zoom a detalle | — | 1 → 4,05 | 128,7 | ease-in-out, pico al 60–65 % (máx. +6 %/cuadro) | no | 0 |

### Beats: qué entra, qué persiste y cómo se pasa
| t0–t1 (s) | Idea | Nuevos | Persiste | Paso al siguiente | Foco | Salto de foco (% ancho) | Vacío (%) |
|---|---|---|---|---|---|---|---|
| 0–5,42 | Montaje de mapas antiguos y titular de prensa | 6 | nada (cada plano es otro mapa) | corte | centro | 0 | 5 |
| 5,42–9,63 | Título dentro de caja, palabra extra, círculo | 3 | mapa oscuro; caja y palabra bajo el círculo | corte con destellos | centro | 5 | 40 |
| 10,64–18,1 | La línea divide dos días | 4 | nada del título | se añade sobre el mismo mapa | centro (línea en x≈48 %) | 2 | 55 |
| 18,1–28,2 | Un vuelo cruza la línea tres veces | 6 | mapa, línea naranja, rótulos gigantes | mismo encuadre; cambian los rótulos | centro-derecha x 50–58 % | 8 | 55 |
| 28,2–35,8 | Al llegar ya es miércoles | 3 | todo lo anterior (mapa, línea, ruta, etiquetas) | la cámara hace zoom | bordes (rótulos) → centro | 45 | 55 |
| 35,8–43,5 | Un barco cambia de día en pocos kilómetros | 4 | mapa y línea naranja (más gruesa); ruta y etiquetas se funden | corte a metraje | tercio derecho-inferior x 60–70 % | 12 | 75 |

### Rótulos
- **familia:** grotesca condensada bold (tipo Bebas Neue)
- **peso:** bold
- **mayusculas:** sí
- **tamano pct alto:** 3,9
- **tamano gigantes pct alto:** 20
- **color:** #3A3A3C
- **soporte:** sin caja (directo sobre el mapa); solo el título va sobre cinta clara
- **entrada:** fundido (0.13–0.25 s) o cambio seco de palabra en 1 cuadro
- **entrada f30:** 6
- **permanece s:** 12,8
- **palabras:** 1
- **nota:** Entrada n=5: 4, 6, 6, 8, 8 f30. Permanencia de etiquetas 2.0–15.8 s (se quedan hasta el siguiente cambio de escala).

### Textura y acabado
- **grano:** Solo en el montaje y el título: grano/trama propios del papel escaneado + parpadeo de color amarillo-rosa (8.76–9.6). En el diagrama (10.64–43.5) no se ve grano.
- **papel:** Mapas reales escaneados (0–10.6). El diagrama es vector plano con rejilla de líneas grises de ~1 px; sin textura de papel.
- **sombras:** ninguna
- **vineta:** no se ve
- **otros:** Contorno de costas gris de 1 px; el trazo del círculo tiene textura de carboncillo (bordes rotos, doble pasada). Sin aberración. Sin motion blur en ningún movimiento.

### Paleta, ritmo y sonido
- **Paleta:** hex: #E1EAF3, rol: fondo mar (diagrama); hex: #FBE3BC, rol: tierra; hex: #F28A12, rol: acento único: línea de fecha; hex: #3A3A3C, rol: texto y rótulos; hex: #9A9A9A, rol: meridiano 180° y contornos; hex: #4A4E48, rol: mapa oscuro del título; hex: #DCD3D6, rol: caja del título
- **Ritmo:** cortes_10s: 2,7, plano_medio_s: 3,38, plano_mediana_s: 0,5, min_s: 0,04, max_s: 32,87, cortes_en_golpe_pct: 42, bpm: 125, nota: Dos regímenes: 0–10.6 s montaje con 10 cortes (planos 0.25–2.4 s, destellos de 1–8 cuadros); 10.64–43.5 s un solo plano de 32.9 s donde todo cambia por capas y cámara.
- **Transiciones:** t: 0,79, tipo: corte seco, dur_frames: 0; t: 1,83, tipo: corte seco dentro de paneo, dur_frames: 0; t: 4,25, tipo: corte seco, dur_frames: 0; t: 9,43, tipo: destello: otro mapa superpuesto 5 cuadros antes del corte, dur_frames: 5; t: 10,05, tipo: cortes de 1–8 cuadros (flash a negro/rojo oscuro), dur_frames: 14; t: 10,47, tipo: entrada de la escena-diagrama con fundido de color, dur_frames: 3; t: 43,5, tipo: corte seco a metraje, dur_frames: 0
- **Easing percibido:** elemento: zoom a detalle (35.77 s), forma: ease-in-out, pico al 60–65 % del tiempo, frames: 41, curva_kit: easeInOut; elemento: cambio de rótulos gigantes, forma: ease-in-out, frames: 19, curva_kit: easeInOut; elemento: caja del título (barrido), forma: acelera (ease-in), frames: 14, curva_kit: easeIn; elemento: tramos de ruta punteada, forma: ease-in-out / constante a doses, frames: 24, curva_kit: easeInOut; elemento: barco, forma: ease-in-out, frames: 40, curva_kit: easeInOut
- **Sonido:** musica: 0–12 s solo música (125 bpm est.), 42 % de cortes en golpe; luego cama bajo la voz, sfx: no medido, voz: entra en 12.1 s

### Narrativa
- **problema:** 12–18 s: la línea no es una frontera pero divide algo
- **tension:** 18–35 s: un vuelo salta lunes→martes→lunes→martes→miércoles
- **revelacion:** 36–43 s: en barco, unos kilómetros cambian el día
- **cierre:** fuera del tramo
- **metafora:** El día como territorio a cada lado de una línea (rótulos gigantes = el día de cada lado)
- **vuelve:** la línea naranja y las palabras MONDAY/TUESDAY

### Qué adopta Master Motion
- Un solo acento de color (naranja) en toda la escena; lo demás gris/crema/azul pálido
- Ruta 'fantasma': el recorrido completo se ve en punteado gris claro y el avance lo oscurece; la etiqueta del día viaja con la cabeza y cambia de palabra en 1 cuadro al cruzar la línea
- Tramos de ruta de duración casi fija (0.75–0.85 s) aunque el largo varíe 8.6–14.3 % del ancho
- Rótulos gigantes rotados en los bordes como estado global (qué día es a cada lado) que se cambian con un giro vertical de 19 f30
- Zoom a detalle ×4.05 en 1.37 s sin motion blur, con las etiquetas viejas fundiéndose durante el zoom
- Deriva lenta +3.6 %/s mientras solo habla la voz
- Destino: `kb/15-narrativa-explainer.md`, `kb/16-composicion-y-mirada.md`, `kb/17-anotacion.md` y `referentes/explainers-estandar.md`.

### Qué no se toma
- Material de mapas escaneados, titular de prensa y metraje (de terceros)
- Destellos de 1 cuadro del montaje inicial (0.04 s): ilegibles
- 8 s con solo deriva (10.64–18.65 s) supera el hueco máximo del medidor para explainer
- El material: fotos, metraje, dibujos, música, voz y textos son de sus autores; solo se toman parámetros.

### Tells de IA (kb/10)
- Ninguno.

### No se pudo medir
- Desfase voz con whisper.json: el archivo está vacío. whisper.json vacío (Whisper no respondió: docker inactivo en la máquina con GPU). Tiempos de palabra tomados de los subtítulos automáticos de YouTube (json3, por palabra); contrastados con silencedetect: error ≤0.2 s dentro de frase, hasta 0.8 s en la primera palabra tras una pausa. Precisión del desfase: ±0.3 s.
- Trazado progresivo de la línea naranja: no existe en este tramo (aparece completa).
- SFX por gesto: no aislados de la música.
- Entrada exacta de HAWAII y de la ruta fantasma: ocurren durante el zoom, tiempos de tira (±0.08 s).
- Escala intermedia del zoom de 20.27 s: el seguidor de color pierde la línea de 2 px a mitad de movimiento.

## Tramo medido: 150–228 s del original (78 s, 23,976 fps)
Tiempos relativos al inicio del tramo. Enlace al tramo: https://www.youtube.com/watch?v=aBppb2quqkE&t=150s

### Valores para el kit
- **circulo f30:** 36 con cola (24 hasta cerrar), n=1; 6.4×9.3 % del ancho; 1.15 vueltas; constante
- **flecha f30:** 16 (n=1, 7 % del ancho; punta desde el inicio)
- **subrayado f30:** no hay
- **caja f30:** 22 (n=1; 6.9 % de lado; trazo.py 16)
- **linea larga f30:** 19 para 13.6 % del ancho (línea al sol); 61 para ~37 % (arco, con el relleno grueso en 18)
- **borrado reversa f30:** 24 (n=1)
- **resalte permanece s:** círculo 41.7; cuadrado ≥31.9; flecha 8.6; línea al sol 8.2; marca 12PM 0.9
- **desfase voz s:** mediana −0.33, rango −0.77…+0.82 (n=14, ±0.3 por subtítulos automáticos)
- **camara:** 14 movimientos + 1 deriva; duración 0.54–3.0 s (mediana 1.0); escala por movimiento ×0.29…×4.32; pico 27–234 px/f a 1080; ease-in-out en 10 de 14
- **blur:** no visible en 13 de 14; un zoom (13.45 s) con fantasma ~68 px a 1080
- **elementos por beat:** mediana 2, rango 0–4 (n=12)

### Densidad
- Conteo propio (elemento, rótulo, anotación, corte o movimiento de cámara nuevo): mediana 0,4 eventos/s (mín. 0, máx. 1, ventanas de 5 s); hueco máximo 9,05 s.
- Medidor de flujo óptico (`medir_pieza.py`): 9,2 movimientos por 10 s. Ventanas de 5 s: 0.4, 0.8, 0.6, 0.4, 0.8, 1.0, 0, 0.2, 0.2, 0.6, 0.4, 0.6, 0.2, 0.2, 1.0, 0. Huecos: 31.05–37.71 (6.66 s) y 60.5–69.55 (9.05 s; medidor 8.93). Conteo a ojo 4.6 eventos/10 s frente a 9.2 del medidor (cuenta sub-movimientos).

### Anotaciones y trazos medidos
| Tipo | t (s) | Dibujo (f a 30 fps) | Tamaño (% del ancho) | Curva | Paso | Vueltas | Punta después (f) | Grosor (% ancho) | Permanece (s) | Sale | Desfase voz (s) | Método |
|---|---|---|---|---|---|---|---|---|---|---|---|---|
| círculo a mano (elipse sobre Gran Bretaña) | 3,41 | 36 | 6,4×9,3 | constante | 1 | 1,15 | — | 0,2 | 41,7 | se borra en reversa 45.13–45.92 (0.79 s, 24 f30) | -0,39 | trazo.py (--tinta) + tira |
| rótulo (DAY / NIGHT sobre el globo) | 10,26 | 10 | — | fundido | — | — | — | — | 67,7 | se queda hasta el final | 0,82 | tira |
| rótulo (SUNRISE) | 14,14 | 8 | 10×2 | fundido | — | — | — | — | 3,4 | sale de cuadro con el paneo; sigue en el diagrama | -0,55 | tira |
| rótulo (SUNSET) | 18,27 | 8 | 10×2 | fundido | — | — | — | — | 59,7 | se queda en el diagrama | -0,59 | tira |
| garabato/gancho a mano (marca sobre 12PM) | 23,9 | 35 | 5×5 | acelera | 1 | — | — | 0,3 | 0,9 | fundido ~25.7–26.0 | -0,45 | tira + trazo.py |
| rótulo junto a anotación (nota de 3 líneas, serif) | 28,8 | 9 | 12×6 | fundido durante el zoom | — | — | — | — | 9,1 | fundido en el zoom 37.75–38.0 | -0,77 | tira |
| flecha a mano (de la nota al punto) | 28,89 | 16 | largo 7 | lento-rápido-lento | 1 | — | 0 | 0,4 | 8,6 | fundido en el zoom 37.75–38.0 | -0,68 | trazo.py + tira |
| línea/conector (del globo al sol, amarilla) | 29,85 | 19 | largo 13,6 | crece desde el globo hacia el sol, constante | 1 | — | — | 0,23 | 8,2 | sale de cuadro con el zoom 37.7 | -0,5 | tira |
| borrado en reversa del círculo | 45,13 | 24 | — | constante | 1 | — | — | — | — | — | -0,1 | tira |
| caja de trazo recto (cuadrado) | 46,13 | 22 | 6,9×6,9 | lento-rápido-lento | 1 | 1 | — | 0,25 | 31,9 | se queda hasta el final del tramo | -0,18 | trazo.py + tira |
| rótulo sobre foto (GREENWICH) | 54,68 | 9 | 50×10 | fundido; el fondo se desenfoca a la vez | — | — | — | — | 1,4 | corte | -0,15 | tira + trazo.py |
| resaltador/barra (bloque naranja junto a MONDAY) | 59,85 | 8 | 7,8×2,2 | crece de izq a der | 1 | — | — | — | 10,3 | se transforma en el arco (70.2) | -0,26 | tira |
| línea larga curva (arco MONDAY alrededor del globo) | 70,18 | 61 | largo 37 | acelera: 2 trazos finos 70.0–71.3, relleno grueso 71.3–71.9 (0.6 s, 18 f30), gancho-flech… | 1 | — | 12 | 1,7 | 5,8 | se queda hasta el final del tramo | 0,38 | trazo.py (--tinta) + tira |
| rótulo (RUSSIA sobre el terminador) | 72,47 | 13 | — | constante (fundido) | — | — | — | — | 5,5 | se queda | 0,57 | trazo.py |

### Cámara
| t (s) | Dur (s) | Tipo | Recorrido (% ancho) | Escala | Pico (px/f a 1080) | Curva | Blur | Estela (px a 1080) |
|---|---|---|---|---|---|---|---|---|
| 0,08 | 3 | giro + zoom-out | — | 1 → 0,73 | 27,2 | ease-out | no | 0 |
| 6,8 | 1,7 | zoom-out | — | 1 → 0,29 | 35 | ease-in (acelera hasta que entra el sol) | no | 0 |
| 9,9 | 1 | push | — | 1 → 1,7 | 30 | ease-out | no | 0 |
| 13,45 | 1,12 | zoom + paneo | — | 1 → 2,89 | 68 | ease-in-out, pico al 55 % (+12 %/cuadro) | sí | 68 |
| 17,28 | 0,92 | paneo horizontal | 56 | 1 → 0,9 | 91 | ease-in-out con cola larga | no | 0 |
| 20,97 | 1,13 | zoom-out + paneo | — | 1 → 0,59 | 50 | ease-in-out | no | 0 |
| 24,58 | 0,92 | zoom + tilt | — | 1 → 1,34 | 28 | ease-in-out | no | 0 |
| 28,58 | 0,63 | zoom | — | 1 → 1,51 | 55 | ease-in-out, pico al 45 % | no | 0 |
| 29,8 | 1,25 | zoom-out | — | 1 → 0,29 | 125,4 | ease-in-out, pico al 48 % (−10 %/cuadro) | no | 0 |
| 37,71 | 0,54 | zoom | — | 1 → 4,32 | 233,7 | ease-in-out, pico al 45 % (×1.41 en un cuadro) | no | 0 |
| 43,61 | 0,54 | push corto | — | 1 → 1,1 | 52,8 | ease-in-out | no | 0 |
| 47,9 | 0,8 | zoom-out | — | 1 → 0,8 | 69,3 | ease-in-out | no | 0 |
| 52,93 | 3,17 | deriva lenta bajo foto | — | — | 7,4 | constante | no | — |
| 59,65 | 0,54 | tilt (baja el globo para abrir sitio arriba) | 5,6 | — | 67 | ease-out | no | 0 |
| 69,55 | 1,85 | zoom-out + paneo diagonal | — | 1 → 0,72 | 56,7 | ease-in-out con cola larga (medidor: ease-in) | no | 0 |

### Beats: qué entra, qué persiste y cómo se pasa
| t0–t1 (s) | Idea | Nuevos | Persiste | Paso al siguiente | Foco | Salto de foco (% ancho) | Vacío (%) |
|---|---|---|---|---|---|---|---|
| 0–5,6 | Tierra vista desde arriba; un país marcado | 2 | — | la cámara se aleja | centro-arriba | 0 | 45 |
| 5,6–11 | El sol da día y noche | 4 | globo, círculo rojo | zoom al globo | centro (eje vertical sol–globo) | 3 | 75 |
| 11–15,4 | Entrar en la luz es amanecer | 1 | globo, DAY/NIGHT, haz | paneo al otro lado | derecha x≈78 % | 28 | 45 |
| 15,4–19,8 | Salir de la luz es atardecer | 1 | globo, DAY/NIGHT | zoom-out | izquierda x≈12 % | 66 | 45 |
| 19,8–29,1 | La hora se mide contra la luz; mediodía | 2 | globo, DAY/NIGHT, SUNRISE, SUNSET | zoom al tope | centro-arriba (12PM) | 38 | 55 |
| 29,1–31,7 | Ahora es mediodía en un punto concreto | 3 | globo, anillo de horas | zoom-out al sol | centro-arriba | 5 | 35 |
| 31,7–36,4 | Pausa: por qué se explica esto | 0 | diagrama completo (sol, línea, globo, anillo, rótulos) | zoom ×4.3 | centro | 0 | 70 |
| 36,4–43,6 | De vuelta al país marcado, al revés | 0 | globo, círculo rojo, horas | push corto | centro x≈47 %, tercio superior | 3 | 35 |
| 43,6–48,9 | El círculo se limpia y pasa a cuadrado | 1 | globo, horas | zoom-out | centro | 2 | 35 |
| 48,9–55,3 | El tiempo se mide desde un observatorio | 2 | cuadrado, globo (hasta el corte) | corte a foto y corte de vuelta | centro | 0 | 30 |
| 55,3–65,5 | Allí es mediodía del lunes | 2 | mismo encuadre de antes del corte: globo, cuadrado, horas | hold; luego la cámara se abre | centro-arriba | 3 | 40 |
| 65,5–78 | Al este atardece el mismo lunes | 4 | globo, cuadrado, horas, DAY, SUNSET | fuera del tramo | izquierda x≈18–40 % | 25 | 40 |

### Rótulos
- **familia:** condensada black (países, DAY/NIGHT, MONDAY) + serif (horas, nota) + serif itálica en mayúsculas (SUNRISE/SUNSET)
- **peso:** black / regular
- **mayusculas:** sí
- **tamano pct alto:** 2,8
- **color:** #F4F2D8 sobre oliva; #141414 sobre globo claro
- **soporte:** sin caja ni cinta; el arco/barra naranja hace de soporte de MONDAY
- **entrada:** fundido
- **entrada f30:** 8
- **permanece s:** 59,7
- **palabras:** 1
- **nota:** Entrada n=7: 8, 8, 8, 9, 9, 10, 13 f30. Tamaños en % del alto: horas 2.8, 12PM 4.2, SUNRISE/SUNSET 5.3 (en zoom), nota 3.6 por línea, GREENWICH 18, DAY/NIGHT 13 en zoom. Los rótulos del diagrama no salen: permanecen 5.5–67.7 s; solo la nota (9.1 s) y GREENWICH (1.4 s) se van.

### Textura y acabado
- **grano:** no se ve (ni en fondo ni en formas)
- **papel:** ninguno; colores planos
- **sombras:** sombra interior suave en el borde del globo (lado noche) y sombra proyectada del globo dentro del haz (cuña negra hacia abajo); sin desplazamiento medible
- **vineta:** no; el haz de luz funciona como forma (bordes difusos ~60 px a 1280)
- **otros:** Halo alrededor del sol (~25 px a 1280) y degradado amarillo-naranja de ~40 px en el terminador. Trazo rojo de ancho uniforme, sin textura. Sin aberración ni trama.

### Paleta, ritmo y sonido
- **Paleta:** hex: #0F0F0F, rol: fondo sin luz; hex: #3B3A0E, rol: fondo dentro del haz de luz (oliva); hex: #F7F6BF, rol: globo de día; hex: #B5B67E, rol: tierra de día; hex: #FFFF00, rol: sol y línea del sol; hex: #1C2E44, rol: lado noche; hex: #E0252B, rol: anotación a mano (único rojo); hex: #A9560B, rol: arco y barra MONDAY
- **Ritmo:** cortes_10s: 0,3, plano_medio_s: 26,03, min_s: 3,17, max_s: 52,93, cortes_en_golpe_pct: 0, bpm: 146, nota: 2 cortes en 78 s (ida y vuelta a una foto de 3.17 s). El ritmo lo ponen 14 movimientos de cámara y ~36 eventos de capa.
- **Transiciones:** t: 52,93, tipo: corte seco a foto, dur_frames: 0; t: 56,1, tipo: corte seco de vuelta al mismo encuadre del diagrama, dur_frames: 0
- **Easing percibido:** elemento: zooms de cámara, forma: ease-in-out en 10 de 14; pico entre 45 y 65 % del tiempo, frames: 29, curva_kit: easeInOut; elemento: círculo a mano, forma: constante, frames: 36, curva_kit: linear solo para trazo a mano; elemento: cuadrado, forma: lento-rápido-lento, frames: 22, curva_kit: easeInOut; elemento: rótulos, forma: fundido, frames: 8, curva_kit: easeOut
- **Sonido:** musica: cama bajo la voz (146 bpm est.), 0 % de cortes en golpe, sfx: no medido, voz: continua; pausas ≥0.25 s en 3.98, 5.58, 11.03, 15.40, 19.76, 31.74, 52.69

### Narrativa
- **problema:** 0–11 s: cómo se relaciona un punto del globo con la luz
- **tension:** 11–31 s: se construye el reloj (amanecer, atardecer, mediodía)
- **revelacion:** 56–78 s: mismo instante, mediodía en un punto y atardecer en otro, mismo lunes
- **cierre:** fuera del tramo
- **metafora:** El globo visto desde el polo como esfera de reloj: la luz fija, la tierra gira bajo las horas
- **vuelve:** la marca roja sobre el país (círculo → cuadrado) y el anillo de horas

### Qué adopta Master Motion
- Un solo objeto (globo) persiste 78 s; cada frase añade 0–4 capas y la cámara decide qué se lee
- La anotación a mano vive pegada al objeto: el círculo dura 41.7 s y escala con cada zoom; luego se borra en reversa (0.79 s) y se redibuja como cuadrado (0.75 s)
- Zooms cortos (0.54–1.85 s, mediana 1.0 s) ease-in-out sin motion blur, incluso a 234 px/f
- Rótulo y anotación llegan antes de la palabra (mediana −0.33 s)
- Tres tipografías con rol fijo (país/estado, hora/nota, fenómeno)
- Holds de 6.7 y 9.1 s con el diagrama completo mientras la voz explica
- Destino: `kb/15-narrativa-explainer.md`, `kb/16-composicion-y-mirada.md`, `kb/17-anotacion.md` y `referentes/explainers-estandar.md`.

### Qué no se toma
- Foto de Greenwich y mapas (de terceros)
- Amarillo puro #FFFF00 con halo sobre negro: es glow; el kit lo evita
- Holds de 6.7–9.1 s sin evento superan el máximo del medidor para explainer (1.2 s)
- El material: fotos, metraje, dibujos, música, voz y textos son de sus autores; solo se toman parámetros.

### Tells de IA (kb/10)
- Ninguno.

### No se pudo medir
- Desfase voz con whisper.json: vacío. whisper.json vacío (Whisper no respondió: docker inactivo en la máquina con GPU). Tiempos de palabra tomados de los subtítulos automáticos de YouTube (json3, por palabra); contrastados con silencedetect: error ≤0.2 s dentro de frase, hasta 0.8 s en la primera palabra tras una pausa. Precisión del desfase: ±0.3 s.
- SFX por gesto: no aislados.
- Deriva %/s bajo la foto (52.9–56.1): el medidor da 7.4 px/f de pico y 41 px de recorrido; no se midió escala.
- Picos px/f de 6 movimientos (6.8, 9.9, 17.28, 20.97, 24.58, 28.58 s): el medidor los fundió en un solo movimiento 6.05–29.24; se calcularon del radio y centro del globo por cuadro (ajuste de círculo, residuo 0.2 px a 640).
- Largo del arco MONDAY: estimado por geometría, no medido sobre el trazo.
- Naturaleza del suavizado en el zoom de 13.45 s (motion blur real o mezcla de cuadros): no distinguible con un cuadro.

## Cómo se midió
`scripts/referentes/procesar.sh` (descarga a 720p), `tramo.sh` (recorte, `medir.py` y `scripts/critica/medir_pieza.py`), `tira.sh` (tiras a fps completo) y `trazo.py` (curva de tinta por zona), en la máquina con GPU; agente `analista-referencias` sobre las tiras. Los valores con método "tira" se leyeron cuadro a cuadro; los demás salen de un medidor y se confirmaron en tira. Lo crudo está en `referentes/_raw/explainers-f0/` (fuera de git).
