# Minute Physics: What is Gravity?

| Campo | Valor |
|---|---|
| Canal | minutephysics |
| URL | https://youtu.be/p_o4aY7xkXg |
| Duración · idioma · fecha | 85 s · inglés · 2011-06-26 |
| Tipo | explainer profesional de referencia (pizarra: marcador sobre papel, time-lapse a 12 fps); estándar medido de la Fase 0, 2026-11-11 |
| Formato · fuente | 16:9 · 854×480 |

## En una frase
Pieza completa de 86 s dibujada con marcador a 12 fps: 18 hojas con corte seco a papel limpio, un dibujo literal por frase y holds que decide la voz, no la cantidad de texto.

## Tramo medido: 0–85,08 s del original (85,08 s, 12 fps)
Tiempos relativos al inicio del tramo. Enlace al tramo: https://www.youtube.com/watch?v=p_o4aY7xkXg&t=0s

### Valores para el kit
- **circulo f30:** 5 (2,5–5; n=5; diámetros 8–28 % del ancho); 1 vuelta, sin repasar
- **flecha f30:** simple 6,25 (2,5–10; n=4; largos 15–75 %); hueca 6,25 (5–10; n=9); punta en el mismo cuadro que el cuerpo en 3 de 4
- **subrayado f30:** línea recta 5 (n=2; 49 y 65 % del ancho); llave 5 (5–7,5; n=3); ondulada 17,5 (n=1)
- **resalte permanece s:** no hay resaltador ni salida propia: todo queda hasta el corte. Hold del dibujo terminado 0,96 s de mediana (0,25–2,25; n=18)
- **desfase voz s:** −0,1 de mediana (−2,1 a +2,7; n=35; ± 0,5 por método sin Whisper)
- **camara:** fija; 0 movimientos en 18 planos
- **blur:** ninguno en el dibujo; solo en la mano en saltos largos
- **elementos por beat:** 6,5 de mediana (2–13; n=18); 1,41 elementos/s; hoja de 4,04 s de mediana

### Densidad
- Conteo propio (elemento, rótulo, anotación, corte o movimiento de cámara nuevo): mediana 1,8 eventos/s (mín. 1, máx. 2,6, ventanas de 5 s); hueco máximo 2,25 s.
- Medidor de flujo óptico (`medir_pieza.py`): 29,4 movimientos por 10 s. El medidor da 2,94 eventos/s porque cuenta cada reposicionamiento de la mano; contando solo elementos nuevos son 1,8/s. 149 eventos en 83,67 s.

### Anotaciones y trazos medidos
| Tipo | t (s) | Dibujo (f a 30 fps) | Tamaño (% del ancho) | Curva | Paso | Vueltas | Punta después (f) | Grosor (% ancho) | Permanece (s) | Sale | Desfase voz (s) | Método |
|---|---|---|---|---|---|---|---|---|---|---|---|---|
| flecha | 4,25 | 2,5 | 5,2×14,9 | golpe: ausente en 4,167, completa en 4,25 | 1 | — | 0 | 0,94 | 4,5 | corte seco | -0,95 | tira |
| flecha | 10,25 | 5 | largo 24,2 | golpe en 2 pasos; cuerpo y las dos puntas quedan en el mismo cuadro | 1 | — | 0 | 0,59 | 2,5 | corte seco | 0,25 | tira (trazo.py coincide: 10,33 s, 1 cua… |
| flecha | 15,417 | 10 | 60,9×6,8 | 3 pasos de cuerpo + punta | 1 | — | 2,5 | 0,7 | 1 | corte seco | -0,1 | tira |
| flecha | 29,417 | 15 | largo 6–14 | 2 cuadros nativos por flecha | 1 | — | — | 0,7 | 2,83 | corte seco | -0,4 | tira |
| flecha | 51,333 | 37,5 | 8,5–14,2×8,1–13 | 2–3 cuadros nativos por flecha (contorno de 7 lados), una tras otra | 1 | — | — | 0,88 | 2,08 | corte seco | -1 | tira |
| flecha | 57,333 | 10 | 12,2×13,8 | 4 pasos | 1 | — | — | 0,82 | 2,75 | corte seco | 1,27 | tira |
| flecha | 76 | 7,5 | 69,2×17,3 | tramo recto en 1 paso, doblez y punta en 2 más | 1 | — | 0 | 0,7 | 1,83 | corte seco | -0,28 | tira |
| circulo | 10 | 2,5 | 8,4×8,3 | golpe | 1 | 1 | — | 0,7 | 2,83 | corte seco | -2 | tira |
| circulo | 15 | 5 | 24×19 | media vuelta por cuadro | 1 | 1,05 | — | 0,7 | 1,58 | corte seco | -1,2 | tira |
| circulo | 26,333 | 5 | 28×23,2 | 3/4 de vuelta en el primer cuadro, cierra en el segundo | 1 | 1 | — | 0,7 | 6,25 | corte seco | 0,26 | tira |
| circulo | 50,917 | 5 | 19×14,4 | media vuelta por cuadro | 1 | 1 | — | 0,82 | 3,58 | corte seco | 0,36 | tira |
| circulo | 60,75 | 5 | 15,7×12,9 | contorno en 2 cuadros; rayado interior en 3 más (60,92–61,08) | 1 | 1 | — | 0,59 | 4,08 | corte seco | 0,05 | tira |
| subrayado | 2 | 20 | largo 27,9 | contorno en 2 pasos, detalle en 6 | 1 | — | — | 0,35 | 0,25 | corte seco | — | tira |
| subrayado | 56,833 | 5 | largo 65,5 | 25 % en el primer cuadro, completa en el segundo | 1 | — | — | 0,94 | 3,42 | corte seco | 1 | tira |
| linea | 61,417 | 17,5 | largo 62 | constante: ~9 % del ancho por cuadro nativo | 1 | — | — | 0,82 | 3 | corte seco | -2,1 | tira |
| linea | 72,083 | 5 | largo 49 | golpe en 2 pasos | 1 | — | — | 0,94 | 3,08 | corte seco | — | tira (trazo.py: 72,08 s) |
| linea | 76,25 | 15 | largo 26,6 | punteada en 3 pasos, arco y θ en 3 | 1 | — | — | 0,47 | 1,33 | corte seco | -1 | tira |
| llave | 30,25 | 5 | largo 19,8 | golpe | 1 | — | — | 0,7 | 2,33 | corte seco | 1,56 | tira |
| llave | 42,083 | 5 | largo 36,3 | mitad izquierda en el primer cuadro, completa en el segundo; la 'r' llega 2 cuadros nativ… | 1 | — | — | 0,7 | 1 | corte seco | 2,4 | tira (trazo.py coincide: 42,08 s, 1 cua… |
| llave | 67 | 7,5 | largo 48,2 | 2–3 pasos; la etiqueta de 2 palabras llega al cuadro siguiente y toma 4 cuadros nativos (… | 1 | — | — | 0,59 | 0,75 | corte seco | 0,05 | tira + silencedetect |
| caja | 43,75 | 5 | largo 13 | golpe; 'r=1' llega al cuadro siguiente (43,92) y la fracción en 3 más | 1 | — | — | 0,53 | 2,67 | corte seco | — | tira |
| caja | 44,75 | 7,5 | largo 30 | 3 pasos; 'r=2' en 45,17 (2 cuadros) y fracción 1/4 en 45,33–45,5 (3 cuadros) | 1 | — | — | 0,53 | 1,58 | corte seco | 2,7 | tira |
| garabato | 5,917 | 37,5 | 90×28,6 | constante: ~1 signo por cuadro nativo, saltando por todo el cuadro | 1 | — | — | 1,05 | 1,67 | corte seco | -0,5 | tira |
| garabato | 19,333 | 22,5 | 28,1×24,8 | acelera: 50 % de la tinta en el último tercio | 1 | — | — | — | 1,08 | corte seco | 0,65 | tira |
| rotulo | 0,667 | 27,5 | 36,7×— | palabra 1 en 2 cuadros, palabra 2 en 3, palabra 3 en 5 | 1 | — | — | 0,82 | 1,33 | corte seco | — | tira |
| rotulo | 3 | 10 | 35,2×10,8 | escrito con la mano tapándolo; visible completo en 3,33 | 1 | — | — | 0,94 | 5,5 | corte seco | -1,1 | tira |
| rotulo | 10,583 | 12,5 | 31,5×6,3 | constante | 1 | — | — | 0,7 | 1,92 | corte seco | 0,58 | tira |
| etiqueta | 11,083 | 10 | 6,2 y 8,4×— | 2 cuadros nativos cada una, con 1 de salto entre ambas | 1 | — | — | 0,82 | 1,5 | corte seco | -0,96 | tira (trazo.py coincide: 11,08 y 11,33… |
| rotulo | 17,083 | 10 | 39,6×10,1 | constante | 1 | — | — | 1,29 | 3,75 | corte seco | -1,87 | tira |
| rotulo | 49,167 | 20 | 24,7×13 | constante: un símbolo o grupo por cuadro | 1 | — | — | 0,7 | 1 | corte seco | 0,47 | tira |
| globo | 22,5 | 25 | 36,2×16,9 | texto 5 cuadros nativos (22,5–22,83), 1 de pausa, contorno 4 (23,0–23,25) | 1 | — | — | 0,59 | 1,83 | corte seco | — | tira |
| globo | 34,417 | 42,5 | 33,8×11,8 | texto 13 cuadros nativos, contorno 4 | 1 | — | — | 0,47 | 7,42 | corte seco | — | tira |
| globo | 39,167 | 47,5 | 32,4×19,1 | texto 14 cuadros nativos (39,17–40,25), contorno 5 (40,33–40,67) | 1 | — | — | 0,59 | 2,5 | corte seco | — | tira |
| globo | 73,917 | 27,5 | 25,8×13,3 | texto 6 cuadros nativos, 1 de pausa, contorno 4 | 1 | — | — | 0,47 | 0,33 | corte seco | — | tira |

### Cámara
| t (s) | Dur (s) | Tipo | Recorrido (% ancho) | Escala | Pico (px/f a 1080) | Curva | Blur | Estela (px a 1080) |
|---|---|---|---|---|---|---|---|---|
| 0 | 83,67 | fija cenital | 0 | 1 → 1 | 0 | sin movimiento | no | 0 |

### Beats: qué entra, qué persiste y cómo se pasa
| t0–t1 (s) | Idea | Nuevos | Persiste | Paso al siguiente | Foco | Salto de foco (% ancho) | Vacío (%) |
|---|---|---|---|---|---|---|---|
| 0–2,917 | Cabecera: logo y nombre de la serie | 4 | nada | corte seco, 1 cuadro de papel vacío | centro | 0 | 96,7 |
| 2,917–8,833 | Lo conocido: las cosas caen; hay mucho más | 7 | nada | corte seco, 8 cuadros vacíos | tercio derecho arriba (cubo) y baja al centro aba… | 15 | 93,8 |
| 8,833–12,917 | Definición: fuerza de largo alcance entre masas | 6 | nada (el cubo se redibuja) | corte seco, 6 cuadros vacíos | franja horizontal al centro-arriba | 20 | 97,9 |
| 12,917–16,75 | Nos sostiene y mantiene la Tierra en órbita | 4 | nada | corte seco, 3 cuadros vacíos | izquierda arriba y viaja a la derecha con la flec… | 30 | 96,6 |
| 16,75–21,167 | Formó el Sol hace 4.500 millones de años | 4 | nada | corte seco, 2 cuadros vacíos | centro | 35 | 86,9 |
| 21,167–25,167 | Todo lo que tiene masa atrae a lo demás | 7 | nada | corte seco, 3 cuadros vacíos | derecha (ovni y globo) y luego izquierda (respues… | 45 | 95,9 |
| 25,167–32,75 | Perro, Tierra y agujero negro lejano te atraen | 9 | nada | corte seco, 1 cuadro vacío | centro arriba, baja, salta a la izquierda y vuelv… | 40 | 94 |
| 32,75–43,25 | Newton: la fuerza cae con el cuadrado de la distancia | 13 | nada | corte seco con la mano ya en cuadro | izquierda, centro, derecha arriba, abajo (4 globo… | 35 | 91,8 |
| 43,25–46,583 | Al doble de distancia, un cuarto de fuerza | 10 | nada | corte seco con la mano ya en cuadro | izquierda y luego derecha (dos casos lado a lado) | 45 | 98,1 |
| 46,583–50,833 | También es proporcional a la masa | 3 | nada | corte seco con la mano ya en cuadro | izquierda, derecha y cierra al centro con la fórm… | 30 | 96,9 |
| 50,833–54,667 | Más masa, más fuerza | 10 | nada | corte seco con la mano ya en cuadro | tercio izquierdo (círculo grande) y salta al dere… | 50 | 96,5 |
| 54,667–60,417 | Sentimos la Tierra, no la Luna: es menor y lejana | 10 | nada | corte seco, 2 cuadros vacíos | centro, baja con la flecha, salta arriba a la der… | 35 | 96,2 |
| 60,417–65 | Aparte: la Luna sí levanta las mareas | 7 | nada (la luna se redibuja grande) | corte seco, 1 cuadro vacío | centro arriba, baja a la línea, termina a la dere… | 40 | 96,5 |
| 65–68 | Giro: mentí al decir objetos con masa | 6 | nada (cubo y perro se redibujan) | corte seco con la mano ya en cuadro | izquierda, derecha, centro y baja a la etiqueta | 30 | 97,5 |
| 68–75,333 | Quise decir energía: también atrae lo sin masa | 9 | nada | corte seco, 1 cuadro vacío | izquierda abajo, derecha arriba, centro (balanza)… | 50 | 94,5 |
| 75,333–78,083 | La luz se desvía al pasar junto al Sol | 4 | nada | corte seco, 1 cuadro vacío | centro, recorre de izquierda a derecha con el rayo | 30 | 98,6 |
| 78,083–80,75 | O queda atrapada en un agujero negro | 3 | nada | corte seco a papel vacío sostenido 1,08 s | centro | 10 | 98,4 |
| 80,75–83,667 | Remate: juego de palabras y figura cayendo | 2 | nada | corte seco a negro con logo (1,42 s) | centro | 0 | 99,3 |

### Rótulos
- **familia:** manuscrita de marcador en imprenta
- **peso:** trazo único 0,7 % del ancho; 1,3 % cuando se repasa para énfasis
- **mayusculas:** no
- **tamano pct alto:** 10
- **tamano rango pct alto:** 5 (texto de globo) a 14 (palabra título de la hoja)
- **color:** #1a1d19
- **soporte:** ninguno; el diálogo va en globo dibujado a mano después del texto (7 globos en 3 hojas)
- **entrada:** escritura acelerada de izquierda a derecha con la mano en cuadro
- **entrada f30:** 5,8
- **entrada unidad:** por palabra (2,3 cuadros nativos); una etiqueta de 1–2 símbolos entra en 2,5–5
- **permanece s:** hasta el corte: 0,33–7,4 s según cuándo se escribió dentro de la hoja
- **palabras:** 1–6 por rótulo o globo (mediana 3); 49 palabras escritas en toda la pieza frente a ~281 habladas

### Textura y acabado
- **grano:** no hay grano añadido; ruido de compresión en bloques sobre el papel (desviación de luma 0,6–4,7 niveles en parches de 40 px)
- **papel:** blanco liso, sin trama visible a 480p; con contraste ×8 se ve fibra fina. Tono verde-gris frío: centro #e1e8e4
- **sombras:** luz difusa desde arriba-izquierda: el papel cae de #e6ede9 (esquina superior izquierda) a #bfc6c0 (inferior derecha), −16 % de luma. La mano deja una sombra de contacto blanda, sin borde, bajo y a la izquierda de los dedos; la tinta no proyecta sombra
- **vineta:** no hay viñeta óptica simétrica; solo la caída de luz en diagonal
- **otros:** trazo de borde irregular, grosor 0,7 % del ancho (mediana, n=78 zonas; rango 0,35–1,29 %; = 7,6 px a 1080 de ancho, 13,4 px a 1920). El grosor cambia entre hojas porque cambia la distancia de cámara. Tinta sin brillo ni translucidez. Sin aberración, sin bordes de recorte, sin líneas de trama. Los cuadros de hold son idénticos: el trazo no hierve.

### Paleta, ritmo y sonido
- **Paleta:** hex: #e1e8e4, rol: papel al centro (mediana de 17 dibujos; rango #dfe6e2–#f5fffd; el título va sobreexpuesto a #f7ffff); hex: #bfc6c0, rol: papel en la esquina inferior derecha (caída de luz, no viñeta); hex: #1a1d19, rol: tinta del marcador (mediana de 78 zonas; rango #0c0f0c–#2d302b); hex: #c98a6a, rol: piel de la mano: único color cálido del cuadro (aprox., a ojo en un cuadro); hex: #f2f2f2, rol: cuerpo blanco del marcador, con punta y capuchón negros; hex: #000000, rol: placa final del estudio (83,67–85,08 s), línea blanca sobre negro
- **Ritmo:** dibujos: 18, cortes_reales: 18, cortes_s: 2,917; 8,833; 12,917; 16,75; 21,167; 25,167; 32,75; 43,25; 46,583; 50,833; 54,667; 60,417; 65; 68; 75,333; 78,083; 80,75; 83,667, cortes_10s: 2,15, dibujo_dur_s: 2,92; 5,92; 4,08; 3,83; 4,42; 4; 7,58; 10,5; 3,33; 4,25; 3,83; 5,75; 4,58; 3; 7,33; 2,75; 2,67; 2,92, dibujo_mediana_s: 4,04, min_s: 2,67, max_s: 10,5, nota_medidor: medicion.json da 30 cortes (3,5 por 10 s, plano mediano 1,48 s): 12 son la mano entrando o tapando el cuadro, no cambios de hoja. Verificado en tira., cuadros_con_tinta_nueva_pct: 70, cortes_en_golpe_pct: 63, bpm: —
- **Transiciones:** tipo: corte seco a hoja en blanco, n: 17, dur_frames: 0, nota: tras el corte quedan 0–13 cuadros nativos de papel vacío antes de que entre la mano: 0,0,0,0,0,1,1,1,1,1,2,2,3,3,6,8,13 (mediana 1 = 0,08 s); t: 80,75, tipo: corte seco a papel vacío sostenido 1,08 s (13 cuadros nativos) antes del remate, dur_frames: 0; t: 83,667, tipo: corte seco a negro con logo del estudio, dur_frames: 0
- **Easing percibido:** elemento: trazo, forma: no hay curva: aparece completo en 1–3 cuadros nativos (golpe), frames: 2,5–7,5 a 30 fps, curva_kit: hold/step, sin interpolar; elemento: mano, forma: saltos de posición entre cuadros nativos; entra y sale por el borde inferior derecho, frames: 1 cuadro nativo por salto, curva_kit: step; elemento: dibujo completo, forma: quieto (cuadros de hold idénticos: diferencia media ≤ 0,02 niveles de 255), frames: 0, curva_kit: ninguna
- **Sonido:** musica: no se detecta: los 2,6 s del título, sin voz, están a −46,9 dB medios, voz: narración continua de 2,63 a 83,84 s, ~281 palabras = 3,5 palabras/s; solo 7 pausas ≥ 0,18 s (máxima 0,56 s en 45,24 s), sfx: , nota: el 'bpm 130' y el 63 % de cortes en golpe del medidor salen de las sílabas de la voz, no de música

### Narrativa
- **problema:** 2,9–8,8 s: lo que todos saben (las cosas caen) rodeado de 14 signos de interrogación
- **tension:** 8,8–65,0 s: se acumulan escalas y reglas (Tierra, Sol, galaxia a 2,5 millones de años luz; Newton, 1/r², masa; Tierra contra Luna). La hoja más larga (10,5 s) y la más densa (13 elementos) caen en 32,75–43,25 s
- **revelacion:** 65,0–80,75 s: el narrador declara que mintió; no es masa sino energía. La luz se dobla y cae al agujero negro
- **cierre:** 80,75–83,67 s: 1,08 s de papel vacío, juego de palabras y una figura que cae; logo en negro hasta 85,08 s
- **metafora:** no hay una metáfora central: cada frase tiene su propio dibujo literal con un chiste (ovni que pregunta por la masa, colono con bandera, pesistas, balanza con músicos). La más construida es la balanza de 68,0–75,33 s para 'masa frente a energía'
- **vuelve:** figura de palo (10 de 18 hojas), cubo (3), perro (2), Tierra (2), Sol (4), Luna (2), llave con etiqueta (3), globos de diálogo (3 hojas). El remate (figura cayendo con líneas de caída) responde al cubo que cae de la primera hoja. Ningún dibujo se reutiliza: se redibuja cada vez

### Qué adopta Master Motion
- Trazo que aparece a pasos de 2,5 cuadros a 30 fps (a 12 fps), completo en 1–3 pasos sea cual sea su tamaño
- El texto del globo se escribe primero y el contorno del globo se cierra después (7 de 7)
- Una hoja por idea; corte seco a papel vacío; nada persiste
- Hold del dibujo terminado corto: mediana 0,96 s, independiente de cuántas palabras trae
- Énfasis sin color: repasar el trazo, flecha hueca, garabato de relleno
- Pausa de papel vacío de ~1 s antes del remate
- Destino: `kb/15-narrativa-explainer.md`, `kb/16-composicion-y-mirada.md`, `kb/17-anotacion.md` y `referentes/explainers-estandar.md`.

### Qué no se toma
- Hold de 0,25–0,33 s con 3–4 palabras en pantalla (título, 'Can we play too?', '2,500,500 Light Years'): por debajo del mínimo de lectura del estudio
- Hoja de 10,5 s con 18 palabras en 4 globos mientras la voz sigue con otra frase (desfase +2,2 a +2,7 s)
- La mano tapa hasta 15 cuadros nativos seguidos lo que se está dibujando (33,0–34,17 s)
- El material: fotos, metraje, dibujos, música, voz y textos son de sus autores; solo se toman parámetros.

### Tells de IA (kb/10)
- Ninguno.

### No se pudo medir
- Tiempos por palabra de la voz: whisper.json vacío (servicio caído). Los desfases salen de subtítulos por línea interpolados, con error de ± 0,5 s; solo el ancla de 67,5 s está medido contra una pausa real
- Factor de aceleración del metraje (cuánto tardó la mano en tiempo real): no hay referencia de tiempo real en el archivo
- Sombra de la mano en píxeles (desplazamiento y dureza): a 480p y con compresión no se separa del gradiente del papel; descrita a ojo en un cuadro ampliado
- Forma de la curva dentro de un trazo: con 1–3 muestras por trazo a 12 fps no hay curva que medir
- Sobrepaso al cerrar los círculos: leído a ojo en el cuadro final a 854 px (≤ 5 % de la circunferencia), no medido
- Música y efectos: no se escuchó el audio; solo se midió el nivel en los tramos sin voz
- Salto de foco y % vacío de 'mirada': estimaciones sobre el cuadro final, no seguimiento de ojo
- trazo.py: corrido en 78 zonas, fiable solo en 5 (el marcador negro y la mano contaminan la máscara de tinta); el resto se leyó en tira

## Puntaje del crítico (calibración)
`agents/critico-motion.md`, rúbrica y umbral por defecto, sobre `p_o4aY7xkXg-t0`: historia 4 · mirada 4 · oficio 3 · acabado 3 · dirección de arte 5 → **promedio 3,8, no pasa**. Detalle y calibración en `referentes/explainers-estandar.md`.

## Cómo se midió
`scripts/referentes/procesar.sh` (descarga a 720p), `tramo.sh` (recorte, `medir.py` y `scripts/critica/medir_pieza.py`), `tira.sh` (tiras a fps completo) y `trazo.py` (curva de tinta por zona), en la máquina con GPU; agente `analista-referencias` sobre las tiras. Los valores con método "tira" se leyeron cuadro a cuadro; los demás salen de un medidor y se confirmaron en tira. Lo crudo está en `referentes/_raw/explainers-f0/` (fuera de git).
