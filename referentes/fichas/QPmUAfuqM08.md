# What is net-zero?

| Campo | Valor |
|---|---|
| Canal | TED (animación de Giant Ant, voz de Kristen Bell) |
| URL | https://youtu.be/QPmUAfuqM08 |
| Duración · idioma · fecha | 70 s · inglés · 2020-10-13 |
| Tipo | explainer profesional de referencia (diagrama de ilustración plana, pieza completa); estándar medido de la Fase 0, 2026-11-11 |
| Formato · fuente | 16:9 · 1920×1080, medido a 720p |

## En una frase
Pieza completa de 70 s en una sola toma: un mundo ilustrado que se transforma en globo y el globo en un cero; una mano recurrente ejecuta el verbo de cada frase y casi no hay texto en pantalla.

## Tramo medido: 0–69,7 s del original (69,7 s, 24 fps)
Tiempos relativos al inicio del tramo. Enlace al tramo: https://www.youtube.com/watch?v=QPmUAfuqM08&t=0s

### Valores para el kit
- **circulo f30:** no hay círculo a mano; agujero del cero abre en 10 f30 (n=1), sostiene 0.92 s, cierra en 9 f30
- **flecha f30:** no hay flechas
- **subrayado f30:** no hay subrayados; única línea que se traza: estela del avión 49 f30, constante (n=1)
- **resalte permanece s:** no hay resaltes; título completo 1.45 s; mano en pantalla 0.6–4.6 s (n=7, mediana 1.4)
- **desfase voz s:** mediana −0.12, rango −0.79 a +0.43 (n=14, ASR ±0.15)
- **camara:** 2 paneos: 2.25 anchos en 9.8 s (pico 27 px/f) y 5.25 anchos en 16.8 s (pico 36 px/f); zoom-out 1→0.46 en 36 cuadros; zoom-in ×2.1 en 13 cuadros
- **blur:** ninguno (0 px) en paneos, zooms y cortinas (n=3 cuadros revisados a resolución nativa)
- **elementos por beat:** mediana 5.5, rango 2–12 (n=14)
- **transformaciones f30:** 16, 19, 42 y 88 f30 según alcance (zoom-in, cortina radial, cortina de entrada, mundo→globo)
- **densidad eventos s:** mediana 1.6, rango 0.4–2.4 por ventana de 5 s; hueco máximo 2.1 s

### Densidad
- Conteo propio (elemento, rótulo, anotación, corte o movimiento de cámara nuevo): mediana 1,6 eventos/s (mín. 0,4, máx. 2,4, ventanas de 5 s); hueco máximo 2,1 s.
- Medidor de flujo óptico (`medir_pieza.py`): 20,4 movimientos por 10 s. Conteo propio en tiras a 2–6 fps: elemento nuevo, gesto de mano, transformación o cambio de cámara. Equivale a 15.6 eventos/10 s frente a 20.4 del medidor (que cuenta movimientos, no elementos). Simultáneos típicos: cámara + 2–4 vehículos + 1 mano.

### Anotaciones y trazos medidos
| Tipo | t (s) | Dibujo (f a 30 fps) | Tamaño (% del ancho) | Curva | Paso | Vueltas | Punta después (f) | Grosor (% ancho) | Permanece (s) | Sale | Desfase voz (s) | Método |
|---|---|---|---|---|---|---|---|---|---|---|---|---|
| rótulo de título (letra por letra) | 1,17 | 36 | 34×2,2 | acelera | 1 | — | — | 0,12 | 1,45 | se deshace en puntos en 10 cuadros mientras la cortina lo e… | -0,08 | trazo.py + tira |
| subtítulo (letras en orden aleatorio) | 2 | 17 | 31×1,6 | constante | 1 | — | — | 0,12 | 1,4 | sale por la derecha letra a letra bajo la cortina | — | tira |
| línea (estelas del avión, 2 líneas paralelas) | 22,84 | 49 | largo 40 | constante | 1 | — | — | 0,2 | 2,33 | se ensanchan en bandas onduladas y se van con la transforma… | 0,13 | trazo.py + tira |
| círculo que se abre (agujero del cero, forma llena, no trazo) | 39,58 | 10 | 18×18 | acelera con rebase aprox. 15 % | 1 | 0 | — | — | 0,92 | se cierra en 7 cuadros mientras arranca el zoom-in | 0,42 | tira (trazo.py da 3 cuadros para el 5–9… |
| brillo en arco del globo (gira y asienta) | 29,08 | 16 | largo 12 | sale rápido y frena | 1 | 0,8 | — | 1 | 11,3 | se va con el zoom-in | 0,04 | tira |
| logo de cierre (cortina de borde dentado) | 65,17 | 33 | 44×10 | constante | 1 | — | — | — | 3,3 | se queda hasta el final | — | trazo.py + tira |

### Cámara
| t (s) | Dur (s) | Tipo | Recorrido (% ancho) | Escala | Pico (px/f a 1080) | Curva | Blur | Estela (px a 1080) |
|---|---|---|---|---|---|---|---|---|
| 4,2 | 9,76 | paneo lateral sobre lienzo hacia la izquierda (el contenido entra por… | 225 | — | 27 | ease-in-out simétrico; arranca ya en movimiento a 6 px/f bajo la cort… | no | 0 |
| 21,67 | 1,45 | deslizamiento del lienzo durante y tras la cortina radial | 59 | — | 219 | golpe y ease-out largo (asienta hasta 23.1 s) | no | 0 |
| 22,7 | 4,3 | deriva lenta lateral | 12 | — | 2,3 | constante | no | 0 |
| 28,4 | 1,5 | zoom-out: el encuadre se vuelve un círculo sobre fondo plano | — | 1 → 0,46 | 57 | casi lineal con frenada en los últimos 6 cuadros | no | 0 |
| 40,88 | 0,54 | zoom-in al interior del círculo | — | 1 → 2,1 | 77 | ease-in, termina en seco | no | 0 |
| 43,04 | 16,79 | paneo lateral sobre lienzo hacia la derecha (recorrido largo del mund… | 525 | — | 36 | ease-in 5.5 s, meseta 33–36 px/f (48–52.5 s), 23 px/f constante (55–5… | no | 0 |

### Beats: qué entra, qué persiste y cómo se pasa
| t0–t1 (s) | Idea | Nuevos | Persiste | Paso al siguiente | Foco | Salto de foco (% ancho) | Vacío (%) |
|---|---|---|---|---|---|---|---|
| 0–3,2 | Pregunta del título | 2 | nada (arranca de negro) | cortina escalonada izquierda→derecha, 34 cuadros, acelera; el título se deshace | centro | 0 | 95 |
| 3,2–8,4 | Emitimos gases cada año | 9 | el amarillo del título queda como franja baja del cielo | la cámara sigue viajando | centro, luego tercio izquierdo (faro) | 25 | 45 |
| 8,4–13,9 | Hay que bajar emisiones a cero | 12 | sol, cielo, suelo, vehículos en marcha | la cámara frena sobre la fábrica y queda quieta | tercio izquierdo → centro (fábrica) | 20 | 35 |
| 13,9–21 | Apagar todo de golpe es difícil | 6 | toda la escena de la fábrica | cortina radial con pivote en la torre, 15 cuadros | tercio superior derecho (mano) | 25 | 30 |
| 21–25,9 | Algunos países llevan ventaja | 5 | sol (se desliza), silueta de la torre (se vuelve otro edificio en 7 cuadros), línea de suelo | se transforma: horizonte se curva y cielo cambia de tono | centro (edificio) y avión a la derecha | 15 | 65 |
| 26,3–30 | Alternativa: el enfoque net zero | 4 | sol, avión, edificio (vuelve a ser la fábrica en 8 cuadros), cielo | zoom-out de 36 cuadros: el mundo queda dentro de un círculo | centro | 5 | 70 |
| 30,6–37 | Por cada molécula que entra, sale una | 4 | globo con la fábrica dentro, fondo plano | nada cambia de lugar; el globo recupera su forma | borde derecho del globo, luego borde izquierdo | 24 | 68 |
| 37,5–40 | Emisiones netas igual a cero | 2 | globo | se transforma: al círculo se le abre un agujero (8 cuadros), se sostiene 22 y se cierra e… | centro del globo | 12 | 70 |
| 40,2–43 | Exige grandes cambios hoy | 3 | la misma fábrica (match exacto dentro/fuera del círculo), sol | zoom-in de 13 cuadros; luego arranca el paneo | centro-arriba (mano sobre fábrica) | 5 | 30 |
| 43,2–48,2 | Usar menos y con más eficiencia | 8 | sol, cielo, suelo; la fábrica sale por la izquierda | la cámara viaja | tercio derecho (lo que entra) | 25 | 40 |
| 48,2–52,3 | Reemplazar lo sucio por actividades limpias | 10 | sol; el cielo pasa de rosa a azul en horizontal | la cámara viaja | centro (mano) → derecha | 30 | 40 |
| 52,4–57 | Capturar gases y almacenarlos | 9 | sol, colinas verdes, curva del tren | la cámara viaja a velocidad constante (23 px/f) | tercio derecho | 20 | 50 |
| 57,7–62,6 | Mejor opción para futuro sostenible | 6 | playa, ciclistas, bus | la cámara frena (1.8 s), queda 2.8 s quieta y funde a negro en 48 cuadros | centro-derecha (ciudad) | 10 | 35 |
| 65,2–69,6 | Marca y llamada a la acción | 3 | nada | fin | centro | 15 | 88 |

### Rótulos
- **familia:** geométrica monolínea ancha, trazo capilar
- **peso:** hairline
- **mayusculas:** sí
- **tamano pct alto:** 3,9
- **tamano subtitulo pct alto:** 2,8
- **color:** #C8452F (a ojo); subtítulo #3A3F5A (a ojo)
- **soporte:** directo sobre fondo plano, sin caja
- **entrada:** letra por letra con interletrado que se abre y asienta
- **entrada f30:** 36
- **permanece s:** 1,45
- **palabras:** 4
- **nota:** Único rótulo dentro de la animación. No hay etiquetas, cifras ni texto sobre las escenas: la cifra de la voz no se escribe. Tarjeta final: condensada black, 2 colores, logo 10 % del alto.

### Textura y acabado
- **grano:** no se ve a 720p (solo bloques de compresión)
- **papel:** no
- **sombras:** sin sombra proyectada ni desplazada; volumen con facetas planas más oscuras y degradados lineales dentro de algunos rellenos
- **vineta:** no
- **otros:** contorno navy de grosor uniforme aprox. 0.15 % del ancho en todo; líneas crema finas (aprox. 0.12 %) para humo, aro dentado del sol y estelas; cielos con degradado vertical de 3 paradas; sin aberración ni trama

### Paleta, ritmo y sonido
- **Paleta:** hex: #FCDE51, rol: fondo del título y franja baja del cielo de atardecer; hex: #ED778D, rol: cielo arriba (degradado vertical a #F39E74 y #F6B965); hex: #F3F3EE, rol: sol, blancos de edificios, líneas finas (humo, aro del sol, estelas); hex: #061237, rol: contorno y base oscura (navy), no negro; hex: #B92F58, rol: carmesí: fábrica y segunda mano (la que retira); hex: #F97591, rol: mano principal (rosa plano con línea navy); hex: #9DA0C2, rol: fondo lavanda de la escena del globo (70 % del cuadro vacío); hex: #7191CB, rol: cielo azul del mundo limpio (degradado a verde agua); mar #4F66A9; hex: #9DD1B7, rol: verde menta de colinas; verde medio aprox. #23875F (a ojo, no muestreado); hex: #F2F93B, rol: logo de la tarjeta final sobre negro (a ojo, no muestreado)
- **Ritmo:** cortes: 0, cortes_10s: 0, plano_medio_s: 69,7, estructura_s: fundido_entrada: 0; 1, titulo: 1,08; 4,25, mundo: 3,21; 62,6, fundido_salida: 62,63; 64,63, tarjeta_final: 65,17; 69,6, quieto_camara_s: 13,96; 21,67; 22,7; 27; 29,92; 40,88; 41,42; 43,04; 59,83; 62,6, cortes_en_golpe_pct: 0, bpm: 150, bpm_nota: bpm_estimado del medidor; los golpes detectados coinciden en su mayoría con sílabas de la voz, no es fiable
- **Transiciones:** t: 0, tipo: fundido desde negro a amarillo plano, lineal, dur_frames: 24, dur_f30: 30; t: 3,21, tipo: cortina escalonada (columna de ladrillos) de izquierda a derecha que descubre el paisaje; acelera, dur_frames: 34, dur_f30: 42; t: 21,67, tipo: cortina radial que pivota en la punta de la torre + deslizamiento del lienzo; la torre se convierte en otro edificio, dur_frames: 15, dur_f30: 19; t: 27, tipo: transformación por capas: horizonte se curva, cielo cambia de tono, edificio vuelve a ser fábrica, zoom-out hasta que el mundo es un círculo, dur_frames: 70, dur_f30: 88; t: 39,58, tipo: al círculo se le abre un agujero (lectura de 0) y se cierra, dur_frames: 38, dur_f30: 48; t: 40,88, tipo: zoom-in al interior del círculo hasta llenar el cuadro (match de la misma fábrica), dur_frames: 13, dur_f30: 16; t: 62,63, tipo: fundido a negro lineal, dur_frames: 48, dur_f30: 60; t: 65,17, tipo: logo se revela con cortina de borde dentado de izquierda a derecha, velocidad constante, dur_frames: 26, dur_f30: 33
- **Easing percibido:** elemento: paneo 1 (4.2–13.96 s), forma: ease-in-out simétrico tipo seno: 6 px/f al arrancar, pico 27 px/f al 55 % del tiempo, 4 px/f al final, frames: 234, curva_kit: ease-in-out suave (sine); elemento: paneo 2 (43.04–59.83 s), forma: entrada muy larga (5.5 s hasta la meseta), meseta 33–36 px/f, baja a 23 px/f constante (55–56.5 s), repunte a 30, frenada de 1.8 s, frames: 403, curva_kit: ease-in-out con meseta; no es una sola curva; elemento: cortina de entrada, forma: acelera: 50 % del área a los 3/4 del tiempo, frames: 34, curva_kit: ease-in; elemento: zoom-out a globo, forma: casi lineal (−1.5 % del ancho por cuadro) con frenada en los últimos 6 cuadros, frames: 36, curva_kit: ease-out corto al final; elemento: zoom-in desde globo, forma: acelera y termina en seco al llenar el cuadro (0.40→0.84 del ancho en 13 cuadros), frames: 13, curva_kit: ease-in; elemento: asentamiento tras cortina radial, forma: ease-out: 81→52→25→15→10 px/f cada 0.25 s, frames: 26, curva_kit: ease-out largo; elemento: agujero del cero, forma: abre en 8 cuadros con rebase aprox. 15 % y asienta en 2–3 cuadros, frames: 8, curva_kit: spring con poco rebote; elemento: manos y membrana del globo, forma: animadas a doses (12 dibujos/s) sobre cámara y vehículos a unos, frames: 2, curva_kit: paso 2; elemento: fundidos de entrada y salida, forma: lineal (luma +8/cuadro y −2.6/cuadro), frames: 24, curva_kit: lineal
- **Sonido:** musica: no medida (sin escucha); bpm estimado 150 poco fiable, voz: narración continua 1.27–62.5 s, 177 palabras, pausas entre frases 0.5–1.1 s, sfx: 

### Narrativa
- **problema:** 3.3–13.9 s: paneo por un mundo que emite (pueblo, puerto, camiones, fábrica); la voz da la cifra y la meta de cero
- **tension:** 13.9–25.9 s: la mano intenta apagar la fábrica y no puede; cambio a la escena del edificio de lujo (ventaja de algunos países)
- **revelacion:** 26.3–40.0 s: el mundo se vuelve un globo; una mano mete una molécula, otra la saca; el círculo se convierte en cero
- **cierre:** 40.2–62.6 s: vuelta a la fábrica y paneo largo hasta la ciudad limpia; reposo de 2.8 s; fundido y tarjeta final
- **proporcion pct:** titulo: 5, problema: 15, tension: 17, revelacion: 20, cierre: 32, salida_y_tarjeta: 11
- **metafora:** El planeta como una burbuja cerrada a la que una mano gigante le pone y le quita cosas; net zero = lo que entra iguala lo que sale, y la burbuja misma dibuja el cero
- **vuelve:** el sol (en pantalla 4.4–58 s, casi fijo), la mano (7 entradas), la fábrica (10–21 s, dentro del globo 29–41 s, y de nuevo 41–46 s), el círculo (sol → globo → cero)

### Qué adopta Master Motion
- Una sola toma: el cambio de idea se hace transformando el lienzo, nunca cortando
- Un ancla visual fija en pantalla durante toda la pieza (el sol casi no se mueve con el paneo: paralaje aprox. 0.03–0.13 del fondo)
- Un mismo agente (la mano) entra 7 veces a ejecutar el verbo de la frase; 4–6 cuadros para llegar, se queda 1–4.6 s
- Personaje a doses sobre cámara a unos
- Paneos lentos (pico 27 y 36 px/f a 1080) sin motion blur; los elementos entran por el borde y además crecen desde el suelo
- La metáfora se dibuja con la propia forma: el mundo se vuelve círculo y al círculo se le abre el agujero del cero
- El color del cielo cuenta el arco: atardecer rosa-amarillo (problema) → azul-verde (solución), mezclado en horizontal durante el paneo
- Hueco máximo sin elemento nuevo aprox. 2 s, y solo en los momentos de explicación del concepto
- Destino: `kb/15-narrativa-explainer.md`, `kb/16-composicion-y-mirada.md`, `kb/17-anotacion.md` y `referentes/explainers-estandar.md`.

### Qué no se toma
- Ilustraciones, personaje-mano, paleta exacta y logo de la campaña
- Fundidos lineales de entrada y salida (regla anti-look-IA: usar curva)
- Zoom-in que termina en seco sin asentamiento
- El material: fotos, metraje, dibujos, música, voz y textos son de sus autores; solo se toman parámetros.

### Tells de IA (kb/10)
- Ninguno.

### No se pudo medir
- whisper.json vacío (servicio de Whisper caído en la máquina con GPU): desfase medido con ASR de YouTube por palabra, ±0.15 s
- Música, SFX y relación de gestos con golpes de sonido: no se escuchó el audio; el bpm del medidor (150) se apoya en sílabas de la voz
- Grano y textura fina: la fuente es 720p recomprimida; no se puede descartar grano sutil en el máster
- Colores del título, verde medio y logo final: estimados a ojo, no muestreados
- Paralaje del sol: estimado en tiras (aprox. 8 % del ancho en el paneo 1 y aprox. 70 % en el paneo 2), no con seguimiento cuadro a cuadro
- Anotaciones (círculo a mano, flecha, subrayado, resaltador, tachado, caja): la pieza no tiene ninguna
- movimientos[] de critica/medicion.json fusiona casi todo en 3 movimientos globales (ids 4, 20, 23); las curvas de cámara se midieron aparte con correlación de fase

## Puntaje del crítico (calibración)
`agents/critico-motion.md`, rúbrica y umbral por defecto, sobre `QPmUAfuqM08-t0`: historia 3,5 · mirada 4 · oficio 4 · acabado 3 · dirección de arte 4 → **promedio 3,7, no pasa**. Detalle y calibración en `referentes/explainers-estandar.md`.

## Cómo se midió
`scripts/referentes/procesar.sh` (descarga a 720p), `tramo.sh` (recorte, `medir.py` y `scripts/critica/medir_pieza.py`), `tira.sh` (tiras a fps completo) y `trazo.py` (curva de tinta por zona), en la máquina con GPU; agente `analista-referencias` sobre las tiras. Los valores con método "tira" se leyeron cuadro a cuadro; los demás salen de un medidor y se confirmaron en tira. Lo crudo está en `referentes/_raw/explainers-f0/` (fuera de git).
