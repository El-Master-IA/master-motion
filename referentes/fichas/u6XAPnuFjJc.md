# RSA ANIMATE: Drive: The surprising truth about what motivates us

| Campo | Valor |
|---|---|
| Canal | Royal Society of Arts (dibujo de Cognitive Media) |
| URL | https://youtu.be/u6XAPnuFjJc |
| Duración · idioma · fecha | 648 s · inglés · 2010-04-01 |
| Tipo | explainer profesional de referencia (pizarra: mano que dibuja en time-lapse sobre un lienzo continuo); estándar medido de la Fase 0, 2026-11-11 |
| Formato · fuente | 16:9 · 520×294 (única calidad disponible) |

## En una frase
Pizarra en lienzo continuo: nada se borra, la cámara está quieta el 87 % del tiempo y se mueve en golpes de medio segundo, y el énfasis es una palabra en rojo, no un subrayado.

## Tramo medido: 204–276 s del original (72 s, 25 fps)
Tiempos relativos al inicio del tramo. Enlace al tramo: https://www.youtube.com/watch?v=u6XAPnuFjJc&t=204s

### Valores para el kit
- **circulo f30:** no hay círculos de énfasis; contorno de bocadillo/elipse 7-12 f30 (n=3), 1.0 vuelta
- **flecha f30:** línea simple 10-11 (24-35 % del ancho); flecha-caja 6; flecha curva pequeña 3; flecha gruesa rellena 38 (n=4). Punta 0-2 cuadros después del cuerpo
- **subrayado f30:** no hay subrayados ni tachados en el tramo; el énfasis se hace escribiendo la palabra en rojo (18-27 f30 por palabra, n=4)
- **resalte permanece s:** nada se borra: cada elemento queda 5-47 s hasta que la cámara lo saca (mediana ≈9 s)
- **desfase voz s:** mediana -0.1, rango -2.55 a +0.95 (n=20, ±0.3 por subtítulos automáticos); 12 de 20 dentro de ±0.5
- **camara:** 15 movimientos en 72 s, quieta 87 %; duración mediana 0.56 s (0.12-1.64); recorrido mediano 16 % del ancho (4.5-72); pico mediano 100 px/f a 1080 (19-282); ease-out con arranque en el pico en los largos
- **blur:** ninguno visible en el lienzo (hasta 282 px/f); solo la mano al entrar (≈30-45 px a 1080)
- **elementos por beat:** mediana 1.5, rango 0-12 (n=14 beats); 0.8 eventos/s de mediana, 0-2.2
- **escritura pct ancho s:** titulares 51 de mediana (34-97, n=6); líneas y flechas 75-275 (n=3); contorno de diagrama 52 (n=1)
- **paso cuadros:** 1 (n=29)
- **rojo sobre tinta pct:** 8.8 de media, 0-21 por cuadro
- **vacio pct:** mediana 53.5 (17-90)

### Densidad
- Conteo propio (elemento, rótulo, anotación, corte o movimiento de cámara nuevo): mediana 0,8 eventos/s (mín. 0, máx. 2,2, ventanas de 5 s); hueco máximo 9,9 s.
- Medidor de flujo óptico (`medir_pieza.py`): 37,1 movimientos por 10 s. el medidor da 37.1 eventos/10 s porque cuenta cada desplazamiento de la mano; contando solo elementos nuevos y movimientos de cámara son 8.1/10 s. Hueco 60.76-70.7 s coincide con el medidor (9.92). En 10-25 s hay 1 evento por ventana pero la mano escribe sin parar: no es cuadro quieto.

### Anotaciones y trazos medidos
| Tipo | t (s) | Dibujo (f a 30 fps) | Tamaño (% del ancho) | Curva | Paso | Vueltas | Punta después (f) | Grosor (% ancho) | Permanece (s) | Sale | Desfase voz (s) | Método |
|---|---|---|---|---|---|---|---|---|---|---|---|---|
| flecha gruesa rellena (roja, sobre mapa) | 0,84 | 38 | 9,6×24 | constante por fases: línea 8 cuadros (0.84-1.16), punta 3 cuadros, relleno de punta en 1… | 1 | — | 0 | 1,9 | 4,4 | se queda; la cámara la deja en el borde izquierdo y luego f… | -1,19 | tira |
| rótulo rojo (palabra clave) | 2,56 | 21 | 12,9×2,1 | constante | 1 | — | — | 0,57 | 23,5 | la cámara lo deja fuera (26.1) | 0,53 | trazo.py + tira |
| rótulo negro bajo el rojo | 3,2 | 16 | 17,9×3,7 | constante (50 % al 37 %) | 1 | — | — | 0,43 | 22,9 | la cámara lo deja fuera | 0,42 | tinta_t |
| garabato de relleno (rayitas del mapa) | 3,94 | 17 | 41,3×28,1 | constante | 1 | — | — | 0,47 | — | se queda | — | tinta_t |
| dibujo: contorno de escalera (diagrama de 3 niveles) | 6,84 | 76 | 34×30 | constante, tramo a tramo | 1 | — | — | 0,6 | 47 | se queda hasta que la cámara viaja (54.2) | -1,94 | tira |
| dibujo: profundidad 3D de la escalera (6 líneas) | 9,48 | 43 | 43×33 | constante | 1 | — | — | 0,6 | — | se queda | -0,65 | tira |
| rótulo dentro del diagrama (3 líneas, 13 letras) | 12,44 | 147 | 11,2×8,8 | lento con pausas (50 % al 75 %); tinta nueva en 71 de 119 cuadros, pausa máx. 12 cuadros | 1 | — | — | 0,5 | 36,9 | se queda | -1,14 | tinta_t + tira |
| rótulo dentro del diagrama (3 líneas, 13 letras) | 19,74 | 58 | 11,7×9,8 | constante (50 % al 47 %); tinta nueva en 38 de 47 cuadros | 1 | — | — | 0,45 | — | se queda | -1,46 | tinta_t |
| rótulo dentro del diagrama (3 líneas, 13 letras) | 22,55 | 93 | 14,6×11 | constante (50 % al 50 %); tinta nueva en 52 de 78 cuadros | 1 | — | — | 0,51 | — | se queda | -2,55 | tinta_t |
| dibujo: figura pequeña (niño) | 26,9 | 93 | 12×20,6 | acelera (50 % al 84 %): cabeza lenta, cuerpo rápido; tinta nueva en 54 de 79 cuadros | 1 | — | — | 0,68 | — | se queda | 0,03 | tinta_t |
| dibujo: figura grande (mujer) | 30,46 | 48 | 24,8×26,9 | constante (50 % al 65 %); tinta nueva en 34 de 40 cuadros | 1 | — | — | 0,62 | — | se queda | -0,61 | tinta_t |
| flecha de doble punta (roja, línea fina) | 34,4 | 11 | 35×2 | constante | 1 | — | 2 | 0,45 | 7,1 | la cámara baja y la saca por arriba (41.5) | 0,03 | tira |
| rótulo en bocadillo (texto primero) | 35,6 | 21 | 20×7 | constante | 1 | — | — | 0,56 | — | sale con la cámara (41.5) | 0,72 | tira |
| caja/elipse a mano (contorno del bocadillo) | 36,3 | 12 | 25×12,5 | constante | 1 | 1 | — | 0,56 | 5,2 | sale con la cámara (41.5) | — | tira + tinta_t |
| dibujo: figura (manos saliendo de la caja + trazos de impacto) | 37,56 | 69 | 21,3×23,1 | constante (50 % al 67 %); tinta nueva en 50 de 58 cuadros | 1 | — | — | 0,68 | — | se queda | -1,82 | tinta_t |
| onomatopeya roja | 40,64 | 12 | 18×9 | constante | 1 | — | — | 0,48 | 0,9 | la cámara baja y la saca por arriba (41.5-42.0) | -0,18 | tira |
| bloque de conclusión (6 palabras, 5 rojas + 1 negra, 6 líneas) | 41,7 | 63 | 23,5×24,6 | constante con una pausa de 9 cuadros (cambio de marcador rojo-negro-rojo) | 1 | — | — | 0,45 | 10,4 | se queda en el borde superior y sale con el paneo de 53.2 | 0,43 | tinta_t + tira |
| contorno punteado alrededor del bloque | 43,3 | 15 | 26×28 | constante | 1 | — | — | 0,5 | — | se queda | — | tira (hoja a 2 fps) |
| titular negro (3 palabras) | 44,3 | 24 | 43×5,2 | constante | 1 | — | — | 0,88 | 9 | sale con el paneo de 53.2 | -0,99 | tira |
| titular: palabra clave roja | 45,36 | 18 | 30,8×5 | constante (50 % al 35 %) | 1 | — | — | 0,84 | 8 | sale con el paneo de 53.2 | -0,65 | tira + tinta_t |
| segunda línea negra (3 palabras, 18 letras) | 46,88 | 14 | 46,5×3,7 | constante (50 % al 40 %) | 1 | — | — | 0,64 | — | sale con el paneo de 53.2 | -0,15 | tira + tinta_t |
| palabras rojas repetidas (OVER & / OVER & OVER) | 47,44 | 39 | 31,2×3,8 | en 3 golpes: 47.44, 48.32, 48.5 | 1 | — | — | 0,5 | — | sale con el paneo de 53.2 | -0,13 | tinta_t |
| rótulo de personaje + cabeza + mini diagrama + bocadillo (psicólogos) | 49,3 | 26 | 45×12 | cabeza 0.38 s, mini escalera 2-3 cuadros, rótulo ≤3 cuadros, bocadillo 0.24 s | 1 | — | — | 0,5 | — | sale con el paneo de 53.2 | 0,4 | tira |
| rótulo de personaje (sociólogos) | 51,36 | 7 | 28,5×3,3 | constante | 1 | — | — | 0,5 | — | sale con el paneo de 53.2 | -0,95 | tira |
| titular negro (4 palabras + coma, 26 letras) | 56,04 | 35 | 53,1×4,4 | constante (50 % al 48 %), tinta nueva en 27 de 27 cuadros | 1 | — | — | 0,54 | 14,8 | se queda hasta el final del tramo | -0,08 | tinta_t |
| dibujo: figura gateando con zanahoria | 57,94 | 53 | 27,7×15,4 | sale rápido y frena (50 % al 28 %): contorno del cuerpo rápido, detalles de la cara lentos | 1 | — | — | 0,41 | — | se queda | 0,08 | tinta_t + tira |
| flecha-caja (contorno rojo de flecha ancha con texto dentro) | 59,92 | 6 | 23,5×6,7 | constante | 1 | — | 0 | 0,42 | 12 | se queda hasta el final del tramo | 0,71 | tira |
| flecha curva pequeña + rótulo de 3 palabras | 60,44 | 7 | 8,7×15 | flecha en 2-3 cuadros con punta incluida, rótulo en 4 cuadros | 1 | — | 0 | 0,41 | 11,3 | se queda | 0,41 | tira |
| palabra clave roja (remate) | 70,8 | 27 | 26,5×3,8 | constante | 1 | — | — | 0,45 | — | el tramo termina con la palabra a medio escribir (72.0) | 0,38 | tinta_t |

### Cámara
| t (s) | Dur (s) | Tipo | Recorrido (% ancho) | Escala | Pico (px/f a 1080) | Curva | Blur | Estela (px a 1080) |
|---|---|---|---|---|---|---|---|---|
| 1,92 | 0,56 | reencuadre vertical | 5,9 | 1 → 1 | 19 | lento-rápido-lento (50 % al 54 %) | no | 0 |
| 4,64 | 0,68 | paneo horizontal + zoom out | 43,7 | 1 → 0,86 | 281 | arranca en el pico (primer cuadro = 14.6 % del ancho) y frena; 50 % a… | no | 0 |
| 5,52 | 0,68 | asentamiento diagonal | 4,9 | 1 → 1 | 29 | acelera (50 % al 70 %) | no | 0 |
| 8,2 | 1,64 | push lento mientras se dibuja + vertical 4.6 % | 4,6 | 1 → 1,25 | 55 | en dos empujes (9.12 y 9.52) | no | 0 |
| 26,08 | 0,64 | push a detalle + paneo diagonal | 20,7 | 1 → 1,5 | 139 | sale rápido y frena (50 % al 34 %) | no | 0 |
| 32,2 | 0,64 | reencuadre vertical | 10,9 | 1 → 1 | 33 | lento-rápido-lento (50 % al 57 %) | no | 0 |
| 34,92 | 0,72 | reencuadre vertical (abre espacio arriba para el bocadillo) | 17,9 | 1 → 1 | 100 | sale rápido y frena (pico al 16 %, 50 % al 24 %) | no | 0 |
| 40,36 | 0,24 | reencuadre vertical | 6,3 | 1 → 1 | 52 | golpe de 2 cuadros | no | 0 |
| 41,48 | 0,56 | paneo vertical (53 % del alto) | 30,2 | 1 → 1 | 70 | casi constante (37-70 px/f) con parada en 1 cuadro | no | 0 |
| 44 | 0,52 | zoom out + vertical | 16,4 | 1 → 0,82 | 138 | lento-rápido-lento (50 % al 62 %) | no | 0 |
| 47,6 | 0,44 | reencuadre vertical | 4,5 | 1 → 1 | 19 | acelera | no | 0 |
| 49,2 | 0,24 | vertical + zoom out | 26,7 | 1 → 0,88 | 258 | golpe de 4 cuadros útiles | no | 0 |
| 49,84 | 0,12 | salto horizontal | 12,3 | 1 → 1 | 188 | golpe (3 cuadros) | no | 0 |
| 53,24 | 0,44 | paneo horizontal largo (la mano dibuja durante el paneo) | 71,8 | 1 → 1 | 244 | rampa de 3 cuadros, meseta 170-244 px/f, rampa de 2 (50 % al 54 %) | no | 0 |
| 54,2 | 1,3 | viaje a zona en blanco del lienzo | 60 | 1 → 0,84 | 282 | no fiable | no | 0 |

### Beats: qué entra, qué persiste y cómo se pasa
| t0–t1 (s) | Idea | Nuevos | Persiste | Paso al siguiente | Foco | Salto de foco (% ancho) | Vacío (%) |
|---|---|---|---|---|---|---|---|
| 0–4,6 | llevamos el experimento a la India rural | 4 | todo el dibujo anterior (banco, bocadillos, contorno del mapa) | la cámara viaja a la derecha 44 % y abre a 0.86 | centro-derecha, tercio medio | 0 | 23 |
| 4,6–11,5 | se replica el experimento con tres niveles de premio | 1 | mapa, flecha roja y rótulo en el 30 % izquierdo del cuadro | el diagrama crece (push x1.25 mientras se dibuja), sin corte | centro-derecha | 35 | 55 |
| 11,5–19,3 | premio pequeño: dos semanas de sueldo | 1 | escalera completa + borde izquierdo anterior | se rotula el siguiente escalón | escalón inferior izquierdo | 20 | 54 |
| 19,3–22,3 | premio medio: un mes | 1 | todo | se rotula el siguiente escalón | escalón medio | 15 | 53 |
| 22,3–26 | premio alto: dos meses | 1 | todo | push a detalle x1.5 sobre la escalera | escalón superior | 15 | 51 |
| 26–30,5 | con buen incentivo se espera otro resultado | 1 | la escalera rotulada, ahora más grande y cortada por el borde | se añade otra figura al lado | centro | 10 | 60 |
| 30,5–37,2 | el premio medio no rindió mejor que el pequeño | 3 | escalera + niño | 2 reencuadres verticales (11 % y 18 %) para abrir sitio arriba | izquierda-centro, tercio superior | 25 | 50 |
| 37,2–41,4 | el premio mayor rindió peor que todos | 2 | escalera, dos figuras, flecha roja, bocadillo | paneo vertical 30 % del ancho hacia abajo | derecha, tercio superior | 35 | 45 |
| 41,4–44 | más incentivo llevó a peor desempeño | 2 | escalera y figuras en la mitad superior | zoom out a 0.82 y baja 16 % | derecha-centro, dentro del escalón alto | 10 | 31 |
| 44–49,2 | no es anómalo: se ha replicado muchas veces | 6 | escalera con la conclusión roja en el tercio superior | baja 27 % y abre a 0.88 | franja inferior, de izquierda a derecha | 45 | 40 |
| 49,2–55,5 | lo confirman psicólogos, sociólogos y economistas | 12 | los dos renglones de titular arriba | paneo de 72 % y viaje a zona en blanco | franja inferior; salta de izquierda a derecha por… | 30 | 30 |
| 55,5–61 | en tareas simples el si-entonces funciona | 7 | nada salvo un resto rojo en la esquina inferior izquierda (<1 % del cuadro) | ninguno: cámara y dibujo quietos | tercio izquierdo, mitad superior | 50 | 75 |
| 61–70,7 | sirven para tareas con reglas y una respuesta | 0 | todo el beat anterior, sin mano | vuelve la mano con marcador rojo | tercio izquierdo (sin cambio) | 0 | 75 |
| 70,7–72 | remate: funcionan muy bien | 1 | todo | fin del tramo | centro, a la derecha del titular | 30 | 70 |

### Rótulos
- **familia:** rotulación manual de marcador, palo seco en mayúsculas
- **peso:** medio; titulares con marcador más grueso (0.85 % del ancho frente a 0.45-0.55 %)
- **mayusculas:** sí
- **tamano pct alto:** 9,8
- **tamanos pct alto:** titular: 9,8, segunda_linea: 6,2, rotulo_en_diagrama: 4, bocadillo: 3
- **color:** #1C1C19
- **soporte:** sin caja ni cinta; los diálogos van en bocadillo dibujado después del texto
- **entrada:** se escribe letra a letra de izquierda a derecha
- **entrada f30:** 18
- **entrada f30 rango:** 7-35 por renglón (n=9); 58-147 en los 3 rótulos estirados a la voz
- **permanece s:** 9
- **permanece nota:** hasta que la cámara lo saca: 5-47 s
- **palabras:** 3
- **palabras rango:** 1-6 por rótulo

### Textura y acabado
- **grano:** no se ve; diferencia entre cuadros del papel 0.05 niveles (fuente 520x294 muy comprimida: no evaluable)
- **papel:** blanco plano #FBFBF8, sin fibra visible
- **sombras:** sin sombra en la tinta; la mano proyecta sombra suave hacia abajo-derecha de pocos px (no medible a esta resolución)
- **vineta:** no medible: esquinas a 1-5 niveles del centro
- **otros:** borde del trazo irregular de marcador; relleno rojo con rayado visible en la flecha gruesa; sin aberración ni líneas de trama

### Paleta, ritmo y sonido
- **Paleta:** hex: #FBFBF8, rol: papel (plano, sin viñeta medible: esquinas a 1-5 niveles del centro); hex: #1C1C19, rol: tinta principal: contornos, figuras, casi todo el texto; hex: #CD3829, rol: acento: flechas, palabra clave de la frase, onomatopeya, conclusión; hex: #AC7F48, rol: mano real (piel), presente ~73 % del tiempo
- **Ritmo:** cortes_detectados: 9, cortes_10s: 1,2, plano_medio_s: 7,2, plano_mediana_s: 4, nota: No hay cortes de montaje: es un plano continuo sobre un lienzo. Los 9 'cortes' de medir.py (4.64, 26.08, 30.08, 34.76, 34.96, 37.24, 40.12, 40.28, 43.08) son saltos del time-lapse (la mano aparece o cambia de sitio en 1 cuadro) o arranques de cámara., mano_en_cuadro_pct: 73, ritmo_de_dibujo: el time-lapse se estira o se comprime para seguir a la voz: el mismo tipo de rótulo (3 líneas, 13-14 letras) tarda 4.5 s, 1.7 s y 3.0 s según cuánto dure la frase; un renglón de 18 letras tarda 0.48 s cuando la voz va rápido
- **Transiciones:** t: 4,64, tipo: la cámara viaja sobre el lienzo (paneo + zoom out), dur_frames: 20; t: 26,08, tipo: push a detalle x1.5 sobre el mismo dibujo, dur_frames: 19; t: 53,24, tipo: paneo 72 % del ancho mientras la mano ya dibuja lo siguiente, dur_frames: 13; t: 54,2, tipo: viaje a zona en blanco del lienzo (limpia sin borrar), dur_frames: 40
- **Easing percibido:** elemento: cámara, paneo largo, forma: arranque brusco (el primer cuadro ya lleva el pico) y frena: 50 % del recorrido al 21-34 % del tiempo, frames: 20, curva_kit: ease-out fuerte; elemento: cámara, reencuadre corto (4-11 % del ancho), forma: lento-rápido-lento, 50 % al 44-57 %, frames: 17, curva_kit: ease-in-out; elemento: trazo de línea y escritura, forma: constante (50 % de la tinta al 35-58 % del tiempo); sin frenada al final, frames: 0, curva_kit: lineal en el trazo es lo propio de la mano; el easing va en la cámara; elemento: mano, forma: entra y sale en 1-2 cuadros con salto de time-lapse, frames: 2, curva_kit: corte
- **Sonido:** musica: no verificada por escucha; medir.py estima 118 bpm pero el audio es una conferencia hablada, sfx: , voz: locución continua (213 palabras en 72 s = 178 palabras/min), cortes_en_golpe_pct: 33

### Narrativa
- **problema:** se lleva el experimento a otro contexto para probar si el resultado se sostiene (0-11 s)
- **tension:** tres niveles de premio rotulados uno a uno, con la expectativa de que más premio rinda más (11.5-30 s)
- **revelacion:** el premio mayor rinde peor: figura con YAAA y bloque rojo de conclusión (37-44 s)
- **cierre:** generalización (replicado por tres disciplinas) y matiz: para tareas simples sí funciona (44-72 s)
- **metafora:** la escalera de tres escalones como escala de premios; las figuras se suben a ella
- **vuelve:** la escalera: reaparece en miniatura 3 veces junto a cada disciplina (49.7, 51.7, 52.1)

### Qué adopta Master Motion
- cámara quieta mientras se dibuja y reencuadre corto (mediana 0.56 s) justo antes de necesitar espacio
- un solo acento de color y solo para flechas, palabra clave y conclusión (≈9 % de la tinta)
- la duración del trazo se ajusta a la frase, no a la longitud del texto
- lo anterior queda a la vista en el borde (17-30 % del cuadro) tras cada viaje de cámara
- texto primero y bocadillo/contorno después (el contorno en 10 cuadros)
- tras una ráfaga (4 elementos en 0.8 s) un hold largo sin nada nuevo mientras la voz explica
- Destino: `kb/15-narrativa-explainer.md`, `kb/16-composicion-y-mirada.md`, `kb/17-anotacion.md` y `referentes/explainers-estandar.md`.

### Qué no se toma
- la mano real (es metraje, no se copia)
- el hold de 9.9 s sin nada nuevo (el medidor propio lo marca como hueco)
- movimientos de cámara sin blur a 244-281 px/f: en el original son reencuadres de time-lapse; en una pieza propia irían con blur o más lentos
- El material: fotos, metraje, dibujos, música, voz y textos son de sus autores; solo se toman parámetros.

### Tells de IA (kb/10)
- Ninguno.

### No se pudo medir
- whisper.json vacío (servicio de Whisper caído, docker inactivo en la máquina con GPU): desfases con subtítulos automáticos de YouTube, ±0.3 s
- subrayado, tachado, resaltador y círculo de énfasis: no aparecen en este tramo
- vueltas y solape al cerrar los bocadillos: no se resuelven a 520x294
- grano, fibra del papel, viñeta, sombra de la mano y grosor fino: la fuente es 520x294; los grosores tienen ±0.2 % del ancho
- blur del lienzo por debajo de ~4 px a 1080
- música y efectos: no se escuchó el audio; el bpm de medir.py sale de la voz
- factor de aceleración del time-lapse (velocidad real de la mano): no hay referencia de tiempo real
- movimiento de cámara de 54.2 s y contorno punteado de 43.3 s: leídos en hoja a 2 fps, ±0.25 s y ±30 % de recorrido
- tamaños de las figuras del niño y de la mujer: la mano tapa parte en el cuadro de referencia, ±20 %
- economistas (53.4-54.2): cabeza 0.28 s medida en tira; bocadillo y rótulo solo en hoja a 2 fps (rótulo ≈54.0 s, desfase ≈+0.2 s)
- salto de foco entre beats: estimado a ojo en las hojas, ±10 % del ancho

## Cómo se midió
`scripts/referentes/procesar.sh` (descarga a 720p), `tramo.sh` (recorte, `medir.py` y `scripts/critica/medir_pieza.py`), `tira.sh` (tiras a fps completo) y `trazo.py` (curva de tinta por zona), en la máquina con GPU; agente `analista-referencias` sobre las tiras. Los valores con método "tira" se leyeron cuadro a cuadro; los demás salen de un medidor y se confirmaron en tira. Lo crudo está en `referentes/_raw/explainers-f0/` (fuera de git).
