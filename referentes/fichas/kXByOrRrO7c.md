# This photo triggered China's Cultural Revolution

| Campo | Valor |
|---|---|
| Canal | Vox (serie Darkroom) |
| URL | https://youtu.be/kXByOrRrO7c |
| Duración · idioma · fecha | 385 s · inglés · 2020-02-14 |
| Tipo | explainer profesional de referencia (documental con anotación a mano); estándar medido de la Fase 0, 2026-11-11 |
| Formato · fuente | 16:9 · 1920×1080, medido a 720p |

## En una frase
Documental de archivo donde una sola tinta roja (elipses, flechas, tachados y resaltador) marca fotos, carteles y recortes de prensa al ritmo de la voz; lo digital va a doses y sin motion blur.

## Tramo medido: 114–192,078 s del original (78,078 s, 23,976 fps)
Tiempos relativos al inicio del tramo. Enlace al tramo: https://www.youtube.com/watch?v=kXByOrRrO7c&t=114s

### Valores para el kit
- **circulo f30:** 6.3–11.3 (mediana 8.8, n=3 digitales; 20 el físico con mano, n=1; 2 más ya puestos en el corte); 1.05–1.6 vueltas; a doses
- **flecha f30:** 6.3–12.5 (mediana 9.4, n=4); punta 1.3–2.5 f30 después del cuerpo; 2 más aparecen de golpe
- **subrayado f30:** no hay subrayados; resaltador digital 6.3 (26 % de ancho, n=1), físico 1 (n=1); línea de mapa 60 (58 % de ancho, n=1); máscara 13.8 (n=1)
- **resalte permanece s:** resaltador 2.3–5.3 (n=2); círculos y flechas 1.5–2.75 (mediana 1.8, n=9); todos salen por corte menos 1 rótulo (fundido)
- **desfase voz s:** −1.67 a +0.61, mediana −0.08 (n=16); 10 de 16 dentro de ±0.25 s respecto a la palabra o al inicio de su frase
- **camara:** deriva 0.5–1.0 %/s (mediana abs. 0.85, n=6, uno a 3.4); recorrido de mapa 1.42 s, 24 % del ancho, pico 119 px por paso a doses; todo movimiento digital a doses
- **blur:** ninguno en movimientos digitales (n=7); solo desenfoque óptico en metraje de proyector (≈ 140 px)
- **elementos por beat:** 1–8, mediana 3.5 (n=14)

### Densidad
- Conteo propio (elemento, rótulo, anotación, corte o movimiento de cámara nuevo): mediana 0,8 eventos/s (mín. 0,4, máx. 1,6, ventanas de 5 s); hueco máximo 3,25 s.
- Medidor de flujo óptico (`medir_pieza.py`): 34,3 movimientos por 10 s. conteo propio = anotación, rótulo, elemento, corte o movimiento de cámara nuevo. El medidor da 3.4 eventos/s porque cuenta cada tramo de flujo, incluido el movimiento interno del metraje de archivo; no son comparables. Hueco propio más largo: 24.61–27.86 (un solo plano de metraje). Hueco del medidor: 2.71 s (46.34–49.05, tarjeta de capítulo quieta).

### Anotaciones y trazos medidos
| Tipo | t (s) | Dibujo (f a 30 fps) | Tamaño (% del ancho) | Curva | Paso | Vueltas | Punta después (f) | Grosor (% ancho) | Permanece (s) | Sale | Desfase voz (s) | Método |
|---|---|---|---|---|---|---|---|---|---|---|---|---|
| resaltador (digital, amarillo sobre cifra del rótulo) | 0,834 | 6,3 | 26×3,4 | barrido constante izq→der | 2 | — | — | 3,4 | 5,26 | corte (6.298) | -1,67 | tira |
| círculo a mano (elipse) sobre retrato | 10,552 | 8,8 | 40,5×30,1 | tramo corto quieto 3 cuadros, salta a media vuelta, cierra; acelera | 2 | 1,1 | — | 0,4 | 1,63 | corte (12.471) | -0,89 | trazo.py |
| flecha a mano, casi recta | 12,554 | 7,5 | 5,9×12,7 | tramo corto quieto 3 cuadros, cuerpo completo de golpe, punta después | 2 | — | 2,5 | 0,4 | 1,75 | corte (14.556) | -0,21 | tira |
| elipse a mano sobre foto de periódico | 14,767 | 6,3 | 49×27 | lento-rápido-lento | 2 | 1,05 | — | 0,4 | 2 | corte (16.975) | 0,17 | trazo.py |
| rótulo en caja + flecha recta corta + 7 tachados de brocha sobre ojos | 16,975 | 0 | 39,1×3,3 | ya puestos en el primer cuadro del plano | 1 | — | 0 | 0,3 | 2,67 | corte (19.645) | 0,1 | tira |
| flecha curva blanca junto a título | 22,022 | 11,3 | 30×12 | avanza a pasos; a mitad del trazo el plano salta de escala (22.231) | 2 | — | 2,5 | 0,3 | 2,2 | corte (24.608) | -0,54 | tira |
| flecha curva blanca sobre cartel | 42,626 | 6,3 | 8×13 | sale rápido y frena | 1 | — | 1,3 | 0,3 | 2,75 | corte (45.587) | 0,17 | tira |
| garabato/máscara blanca que tapa una cara | 43,96 | 13,8 | 17×27 | relleno por pasadas, constante | 2 | — | — | 4 | 1,15 | corte (45.587) | -0,04 | tira |
| elipse a mano alrededor del antetítulo de capítulo | 45,587 | 0 | 25,6×4,1 | ya puesta en el corte | 1 | 1,1 | — | 0,3 | 3,46 | corte (49.049) | -1,29 | tira |
| elipse a mano sobre nadador | 49,675 | 11,3 | 27×18,8 | sale rápido y frena; tramo corto quieto al inicio | 2 | 1,6 | — | 0,4 | 1,79 | corte (51.843) | -0,07 | tira |
| círculo de rotulador físico sobre titular (mano en sombra, proyector) | 52,97 | 20 | 29,6×13,3 | irregular; la mano tapa parte del trazo | 2 | 1,5 | — | 0,8 | 1,5 | corte (55.180) | -0,23 | tira |
| línea roja sobre mapa (rotulador físico, mano en sombra) | 55,26 | 60 | 57,5×21,2 | a tirones: lenta 55.26–56.5, salto largo en 56.64, cierra en 57.27 | 2 | — | — | 0,8 | 1,5 | corte en eje a x2 (57.391) y luego 2 cuadros en negro (58.7… | -0,7 | tira |
| círculo de rotulador sobre '3 times' del recorte | 58,85 | 0 | 19,2×10,5 | ya puesto en el corte | 1 | 1,5 | — | 0,6 | 2,25 | corte (61.103) | -0,09 | tira |
| corchete de rotulador físico (apertura; el de cierre llega antes de 6… | 61,31 | 7,5 | 2,5×4,5 | aparece bajo la mano | 2 | — | — | 0,8 | 4,5 | corte (65.816) | -0,15 | tira |
| resaltador amarillo + flecha curva roja con punta (físicos, aparecen… | 63,522 | 1 | 42,6×4,4 | golpe: 1 cuadro (no hay en 63.480, completos en 63.522) | 1 | — | 0 | 4,4 | 2,29 | corte (65.816) | 0,42 | tira |
| rótulo de fecha en caja roja | 65,98 | 8,8 | 20,4×3,4 | fundido de la caja y luego el texto | 1 | — | — | — | 3,5 | fundido ≈ 69.6–69.8 (leído en hoja a 4 fps, ±0.25 s) | -0,06 | tira |
| flecha curva blanca hacia la cabeza en la foto final | 77,202 | 12,5 | 14,8×14 | arranca con un punto 2–3 cuadros, cuerpo acelera, punta al final | 1 | — | 2,5 | 0,3 | 0,45 | fin del tramo (no medible) | 0 | tira |

### Cámara
| t (s) | Dur (s) | Tipo | Recorrido (% ancho) | Escala | Pico (px/f a 1080) | Curva | Blur | Estela (px a 1080) |
|---|---|---|---|---|---|---|---|---|
| 0,417 | 5,88 | deriva: zoom-out lento sobre foto | — | 1,045 → 1 | 5,3 | constante (-0.75 %/s) | no | 0 |
| 7,424 | 1,42 | recorrido sobre mapa (paneo diagonal + zoom) de un país a otro | 24 | 1 → 1,145 | 118,8 | acelera y frena, pico al 55 %; a doses (el pico es por paso de 2 cuad… | no | 0 |
| 10,677 | 0,42 | zoom-out corto mientras se dibuja el círculo, luego deriva | — | 1,08 → 1 | 95,2 | ease-in-out, a doses | no | 0 |
| 14,681 | 1,92 | paneo lateral a pasos sobre recorte de prensa (3 tandas: 14.68, 15.06… | 11 | 1 → 1,019 | 30,4 | pasos a doses con pausas | no | 0 |
| 16,975 | 2,67 | push lento sobre foto con rótulo | — | 1 → 1,025 | 16,6 | asentamiento ease-out 17.18–17.39 y luego constante (1.0 %/s) | no | 0 |
| 19,937 | 0,21 | entrada de dos recortes de caricatura deslizando | — | — | 203 | ease-out, a doses | no | 0 |
| 22,231 | 0,04 | punch-in de 1 cuadro dentro del plano | — | 1 → 1,6 | — | golpe | no | 0 |
| 27,951 | 2,62 | push sobre foto de grupo | — | 1 → 1,088 | 38,2 | arranque a pasos 28.20–28.61 y luego constante (3.4 %/s) | no | 0 |
| 37,245 | 8,34 | deriva: push lento sobre cartel | — | 1 → 1,04 | 0 | constante (0.49 %/s medido en 6.74 s) | no | 0 |
| 45,587 | 3,46 | tarjeta de capítulo fija | — | 1 → 1 | — | quieta (0.00 %/s) | no | 0 |
| 49,049 | 2,79 | deriva: zoom-out con giro leve sobre foto | — | 1,025 → 1 | 13,4 | constante (-0.95 %/s) con giro de -1.0° en 2.6 s | no | 0 |
| 51,843 | 0,75 | metraje físico: recorte entra deslizado bajo luz de proyector | — | — | 268,8 | ease-out | sí | 140 |
| 57,391 | 0 | corte en eje sobre el mapa físico | — | 1 → 2,02 | — | corte | no | 0 |
| 61,103 | 4,7 | metraje físico: el recorte se desplaza bajo la cámara | 7,5 | 1 → 1,139 | — | irregular (mano) | sí | 0 |
| 76,994 | 1,08 | zoom-out sobre foto final | — | 1,096 → 1 | 47,6 | a pasos a doses (-9.7 %/s en 0.9 s) | no | 0 |

### Beats: qué entra, qué persiste y cómo se pasa
| t0–t1 (s) | Idea | Nuevos | Persiste | Paso al siguiente | Foco | Salto de foco (% ancho) | Vacío (%) |
|---|---|---|---|---|---|---|---|
| 0–6,3 | cifra de muertos de la hambruna | 3 | nada del anterior (rótulo previo sale en 0.33) | corte seco | tercio superior, centro-derecha | 0 | 25 |
| 6,3–10,34 | mientras tanto, otro país | 2 | el mapa: el primer país queda en cuadro mientras la cámara viaja | la cámara viaja dentro del beat; sale por corte | centro → tercio superior | 15 | 30 |
| 10,34–14,56 | el líder que Mao imitaba | 4 | tinta roja (mismo color y trazo en 2 planos) | corte seco | centro | 10 | 20 |
| 14,56–16,98 | ese líder murió | 2 | tinta roja | corte a otra foto del mismo impreso | centro-derecha, tercio inferior | 25 | 10 |
| 16,98–24,61 | el sucesor desmonta su legado | 6 | trama de impresión; rojo de rótulo pasa a fondo carmesí | corte; dentro del beat el fondo se atenúa y entra el título | izquierda-centro → centro | 40 | 15 |
| 24,61–27,2 | cae el culto a la personalidad | 1 | el retrato del beat 3 vuelve como metraje | corte seco | centro-izquierda | 10 | 42 |
| 27,2–30,66 | Mao teme el mismo destino | 1 | nada | corte seco | centro | 10 | 0 |
| 30,66–37,25 | su revolución quedó atrás tras el desastre | 4 | caja de metraje sobre fondo oscuro en los 4 planos | cortes secos | centro | 5 | 42 |
| 37,25–45,59 | su lugar entre las grandes figuras peligra | 5 | el cartel entero 8.3 s; cada figura, la flecha y la máscara se quedan | el diagrama crece por acumulación; sale por corte seco | derecha-arriba → izquierda (flecha) → centro-arri… | 45 | 25 |
| 45,59–49,05 | tarjeta de capítulo: el río | 3 | elipse roja como motivo; foto oscurecida de fondo | corte seco | centro | 10 | 90 |
| 49,05–54,7 | nadar era su símbolo | 4 | elipse roja; pasa de tinta digital a rotulador físico | corte a metraje de proyector | centro-izquierda → derecha-arriba | 35 | 35 |
| 54,7–65,82 | en 1956 cruzó el río tres veces | 8 | mesa de proyector, mano en sombra y rotulador rojo en 4 planos | corte en eje, 2 cuadros en negro, cortes | recorre de izquierda a derecha con la línea; lueg… | 20 | 45 |
| 65,82–74,2 | diez años después repite el cruce | 5 | el rótulo de fecha cruza un corte (3.5 s) | cortes secos | centro | 25 | 12 |
| 74,2–78,08 | el fotógrafo toma la foto | 3 | nada | 2 cuadros en negro y foto final con flecha | centro-derecha | 10 | 35 |

### Rótulos
- **familia:** sans geométrica/grotesca
- **peso:** bold
- **mayusculas:** sí
- **tamano pct alto:** 5,9
- **color:** #FFFFFF
- **soporte:** caja roja #D63951 ajustada al texto (alto 5.8–6.0 % del alto; ancho 20–39 % del ancho); el primer rótulo va sin caja, texto oscuro #161310 sobre cielo claro, alto de mayúscula 2.8 %
- **entrada:** fundido de opacidad sin desplazamiento (2 de 4) o ya puesto en el corte (2 de 4)
- **entrada f30:** 8
- **permanece s:** 3,5
- **palabras:** 3
- **detalle:** t: 0,542, entrada_f30: 7,5, permanece_s: 5,76, palabras: 4, nota: más línea de crédito pequeña debajo; t: 16,975, entrada_f30: 0, permanece_s: 2,67, palabras: 2; t: 20,6, entrada_f30: 12,5, permanece_s: 4, palabras: 1, nota: título blanco sin caja, alto ≈ 6 % del alto; el fondo se atenúa 20.94–21.02; t: 45,587, entrada_f30: 10, permanece_s: 3,46, palabras: 4, nota: tarjeta: antetítulo alto 2.4 % con tracking amplio, título alto 5.7 %, ancho 26 %; t: 65,98, entrada_f30: 8,8, permanece_s: 3,5, palabras: 3

### Textura y acabado
- **grano:** sí, el del material de archivo (película y trama de semitono de prensa); no hay grano añadido medible sobre rellenos planos del mapa
- **papel:** bordes de papel crema (#ABA396 en sombra, #EDECDB en luz) visibles en recortes; fondo #181818 con una imagen ampliada y oscurecida detrás de las cajas de metraje (desviación de luminancia 2.4)
- **sombras:** no se ve sombra proyectada bajo las cajas de metraje; en los planos de proyector la mano es silueta negra dura
- **vineta:** solo en los planos de proyector (caída de luz real con esquinas negras redondeadas)
- **otros:** caja de metraje ocupa 64 % × 90 % del cuadro; separadores de 2 cuadros en negro; marca del canal fija arriba a la derecha; sin aberración ni líneas de trama añadidas

### Paleta, ritmo y sonido
- **Paleta:** hex: #181818, rol: fondo oscuro detrás del metraje en caja y de la tarjeta de capítulo; hex: #D63951, rol: rojo de rótulos en caja y tachados (#D72F48 en el rótulo de fecha); hex: #C0575D, rol: tinta roja de círculos y flechas sobre foto B/N (muestras entre #B84A5D y #C75E6F por compresión); hex: #F8FF0E, rol: resaltador digital (el físico bajo proyector da #D2D70E); hex: #EDECDB, rol: crema del mapa y papel; hex: #CD3543, rol: relleno de país activo en el mapa; hex: #87B296, rol: relleno verde del segundo país en el mapa; hex: #AC183C, rol: carmesí de la caricatura (se atenúa a #621C2E cuando entra el título); hex: #FEFEFE, rol: texto y flechas blancas sobre fondos oscuros o rojos
- **Ritmo:** cortes_10s: 4,7, plano_medio_s: 2,05, plano_mediana_s: 2,085, min_s: 0,083, max_s: 6,924, cortes_en_golpe_pct: 54, bpm: 158, nota: medir.py cuenta 37 cortes; 3 de ellos (15.057, 15.182, 15.265) son pasos de un paneo a doses sobre el mismo recorte de prensa, y 0.334/58.767/76.910 son separadores de 2 cuadros en negro. Planos reales ≈ 30; el más largo es el cartel (37.25–45.59, 8.3 s) que crece por acumulación.
- **Transiciones:** t: 0,334, tipo: 2 cuadros en negro entre secciones, dur_frames: 2; t: 6,298, tipo: corte seco, dur_frames: 0; t: 22,231, tipo: salto de escala dentro del plano (punch-in de 1 cuadro, ≈ x1.6 a ojo) a mitad del trazo de la flecha, dur_frames: 1; t: 45,587, tipo: corte seco a tarjeta de capítulo, dur_frames: 0; t: 51,843, tipo: corte a metraje físico: el recorte entra deslizado bajo proyector con desenfoque óptico, dur_frames: 8; t: 57,391, tipo: corte en eje a x2.02 sobre la línea del mapa, dur_frames: 0; t: 58,767, tipo: 2 cuadros en negro, dur_frames: 2; t: 76,91, tipo: 2 cuadros en negro antes de la foto final, dur_frames: 2
- **Easing percibido:** elemento: paneo de mapa, forma: acelera y frena, pico al 55 % del recorrido, a doses, frames: 43, curva_kit: ; elemento: círculo/elipse a mano, forma: arranca con un tramo corto que se queda 2–3 cuadros, luego salta al 80–90 % y cierra, frames: 9, curva_kit: ; elemento: flecha, forma: cuerpo sale rápido y frena; punta 2 cuadros nativos después, frames: 9, curva_kit: ; elemento: resaltador digital, forma: barrido izquierda→derecha constante, a doses, frames: 8, curva_kit: ; elemento: rótulos y títulos, forma: fundido de opacidad, frames: 9, curva_kit: ; elemento: deriva bajo fotos, forma: constante, frames: 0, curva_kit: 
- **Sonido:** musica: presente; bpm estimado 158; 54 % de los cortes caen en golpe, sfx: , voz: narradora en off continua

### Narrativa
- **problema:** 0–6.3: el costo de la política anterior (cifra resaltada)
- **tension:** 6.3–45.6: el modelo extranjero cae y el protagonista ve en riesgo su legado; cierra tapando su cara en el cartel (43.96)
- **revelacion:** 45.6–65.8: capítulo nuevo; nadar como símbolo, probado con recortes de prensa anotados
- **cierre:** 65.8–78: diez años después repite el gesto y llega la foto del título (flecha blanca, 77.2)
- **metafora:** tinta roja de editor sobre material de archivo: marcar, señalar, tachar; la cara tapada en el cartel como pérdida de lugar
- **vuelve:** elipse roja a mano (5 veces), flecha curva (4 veces), retrato del líder extranjero (3 apariciones), rojo como único color de acento

### Qué adopta Master Motion
- anotación digital a doses (12 pasos/s) sobre foto quieta; ninguna hierve
- anotación completa en 6–13 cuadros a 30 fps y se queda quieta hasta el corte (1.5–2.8 s)
- punta de flecha 2 cuadros después del cuerpo
- círculo con 1.05–1.6 vueltas, sin cerrar exacto
- deriva de escala constante 0.5–1 %/s bajo fotos; push 3–4 %/s cuando la foto es el único contenido del beat
- movimientos de cámara a doses y sin motion blur sintético
- rótulo rojo en caja pegado al sujeto, ya puesto en el corte o con fundido de 7–9 cuadros
- un solo color de tinta por pieza (rojo) más blanco sobre fondos rojos/oscuros
- el cartel acumula: 2 figuras entran por fundido, luego flecha, luego máscara; nada sale hasta el corte
- Destino: `kb/15-narrativa-explainer.md`, `kb/16-composicion-y-mirada.md`, `kb/17-anotacion.md` y `referentes/explainers-estandar.md`.

### Qué no se toma
- fotos, metraje, recortes de prensa, mapa, caricatura, cartel, logotipo y textos de la pieza
- resaltador y flecha físicos que aparecen en 1 cuadro (stop-motion bajo proyector): solo como referencia de textura
- El material: fotos, metraje, dibujos, música, voz y textos son de sus autores; solo se toman parámetros.

### Tells de IA (kb/10)
- Ninguno.

### No se pudo medir
- desfase de la flecha final (77.2): whisper repite la última frase y no da tiempo fiable
- salida del rótulo de fecha: leída en hoja a 4 fps (±0.25 s); no se sacó tira a paso 1
- segundo corchete físico (≈ 62–63 s): la mano lo tapa
- grosor de trazo: 0.3–0.6 % según dirección del corte; el video es 720p y la tinta mide 3–8 px
- escala exacta del punch-in de 22.231 (estimada x1.6 en tira)
- SFX por gesto: no se escuchó el audio; solo bpm y cortes en golpe del medidor
- sombras en px: no se detectó sombra bajo las cajas de metraje a 720p
- foco, salto de foco y vacío por beat: estimados en hoja de contactos, no con medición por píxel
- la máquina con GPU dejó de responder ~8 min a mitad del trabajo; deriva, paleta y tamaños se midieron en local sobre cuadros extraídos (primer/último de cada plano), no sobre el mp4

## Puntaje del crítico (calibración)
`agents/critico-motion.md`, rúbrica y umbral por defecto, sobre `kXByOrRrO7c-t114`: historia 4 · mirada 4,5 · oficio 4 · acabado 4 · dirección de arte 5 → **promedio 4,3, pasa**. Detalle y calibración en `referentes/explainers-estandar.md`.

## Cómo se midió
`scripts/referentes/procesar.sh` (descarga a 720p), `tramo.sh` (recorte, `medir.py` y `scripts/critica/medir_pieza.py`), `tira.sh` (tiras a fps completo) y `trazo.py` (curva de tinta por zona), en la máquina con GPU; agente `analista-referencias` sobre las tiras. Los valores con método "tira" se leyeron cuadro a cuadro; los demás salen de un medidor y se confirmaron en tira. Lo crudo está en `referentes/_raw/explainers-f0/` (fuera de git).
