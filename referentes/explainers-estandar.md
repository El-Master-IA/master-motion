# Estándar medido para explainers (Fase 0, 2026-11-11)

Qué puntaje saca un trabajo profesional con las herramientas del estudio, y qué umbral se le pide al piloto
("Qué es un agente de IA y por qué no es un chatbot", 35–40 s, 9:16). Los valores de anotación, cámara, ritmo y
composición están en `kb/15-narrativa-explainer.md`, `kb/16-composicion-y-mirada.md` y `kb/17-anotacion.md`.

## 1. Referentes

Elegidos por el estudio (Alexander delegó la elección). Seis videos, siete tramos, 540 s medidos. Todos 16:9.

| Sigla | Ficha | Estilo | Tramo | Por qué este |
|---|---|---|---|---|
| VOX | [Vox Darkroom](fichas/kXByOrRrO7c.md) | documental con recortes y tinta a mano | 114–192 s | 17 anotaciones en 78 s sobre fotos, carteles y prensa |
| JH | [Johnny Harris](fichas/aBppb2quqkE.md) | mapas escaneados + diagrama que crece | 18–62 s y 150–228 s | marca a mano que persiste, rutas que se dibujan, 19 movimientos de cámara |
| KZ | [Kurzgesagt](fichas/_lNF3_30lUE.md) | ilustración plana | 63–135 s | 72 s sin cortes, etiquetas, único referente con motion blur |
| GA | [Giant Ant para TED](fichas/QPmUAfuqM08.md) | ilustración plana, pieza completa | 0–70 s | arco completo en una toma; transformaciones entre ideas |
| RSA | [RSA Animate](fichas/u6XAPnuFjJc.md) | pizarra en lienzo continuo | 204–276 s | cámara sobre lienzo, palabra en rojo como énfasis |
| MP | [minutephysics](fichas/p_o4aY7xkXg.md) | marcador sobre papel, pieza completa | 0–86 s | arco completo; holds decididos por la voz |

Se bajó y no se midió un segundo video de Vox Darkroom (`GD1d8wKIrps`) y otro de minutephysics (`S9dqJRyk0YM`):
quedaron en el servidor por si hace falta ampliar la muestra.

## 2. Qué dice el medidor (`scripts/critica/medir_pieza.py`, género `explainer`)

| Tramo | Movimientos | Eventos/10 s | Lineal % | Duración mediana (f a 30) | Pico mediano (px/f) | Quieto % | Hueco máx. (s) | Arranques simultáneos | Salidas en seco | Frenazos | Warnings | Info |
|---|---|---|---|---|---|---|---|---|---|---|---|---|
| VOX 114–192 | 161 | 34,3 | 0 | 6,3 | 14,4 | 43 | 2,71 | 8 | 4 | 26 | 34 | 15 |
| JH 18–62 | 35 | 23,2 | 0 | 18,8 | 31,3 | 54 | 4,84 | 0 | 2 | 3 | 20 | 10 |
| JH 150–228 | 19 | 9,2 | 0 | 16,3 | 35,3 | 53 | 8,93 | 0 | 0 | 1 | 22 | 2 |
| KZ 63–135 | 102 | 26,7 | 9 | 10,8 | 24,6 | 31 | 7,68 | 1 | 7 | 12 | 20 | 16 |
| GA completo | 47 | 20,4 | 3 | 7,5 | 11,7 | 5 | 4,83 | 0 | 0 | 8 | 5 | 11 |
| RSA 204–276 | 104 | 37,1 | 0 | 16,8 | 141,1 | 21 | 9,92 | 2 | 0 | 29 | 17 | 16 |
| MP completo | 112 | 29,4 | 0 | 15,0 | 150,6 | 21 | 1,92 | 4 | 15 | 26 | 28 | 15 |

Lecturas:

- **Un trabajo profesional saca entre 5 y 34 warnings.** El número de warnings no sirve como puerta: mide cuánto se
  aparta la pieza de un estilo (animación a unos, sin cortes, con blur), no su calidad.
- **Movimiento lineal: 0 % en cinco de siete**, 3 % en GA y 9 % en KZ. Es el único indicador del medidor en el que
  todos los referentes coinciden.
- **Hueco máximo: 1,9 a 9,9 s.** Los siete incumplen D-01 (1,2 s).
- En RSA y MP el pico mediano de 141–151 px/f y los 26–29 frenazos son la mano real del dibujante. En VOX, 118 de
  161 movimientos tienen curva "x, 0, y, 0": es animación a doses, y por eso salen 26 frenazos y una duración
  mediana de 6,3 f.
- El conteo de eventos del medidor es de 2 a 5 veces el conteo a mano de elementos nuevos (`kb/15` §4): mide
  tramos de flujo, no ideas.

## 3. Puntaje del crítico (`agents/critico-motion.md`, rúbrica y umbral por defecto)

Tres referentes, uno por estilo. Cada crítico corrió como agente aparte, sin brief, sin leer `_raw/` y con la
instrucción de aplicar las anclas y los topes tal como están escritos.

| Referente | Historia | Mirada | Oficio | Acabado | Dirección de arte | Promedio | Veredicto (umbral 4,0) |
|---|---|---|---|---|---|---|---|
| VOX 114–192 (tramo) | 4 | 4,5 | 4 | 4 | 5 | **4,3** | pasa |
| GA (pieza completa) | 3,5 | 4 | 4 | 3 | 4 | **3,7** | no pasa |
| MP (pieza completa) | 4 | 4 | 3 | 3 | 5 | **3,8** | no pasa |
| Media | 3,8 | 4,2 | 3,7 | 3,3 | 4,7 | **3,9** | |

Dos de tres trabajos profesionales no pasan el umbral por defecto. En ambos lo que decide es una regla de estilo,
no una falla de oficio:

- **GA, 3,7.** Acabado queda en 3 por el tope "ningún movimiento rápido lleva blur" y dirección de arte pierde un
  punto por AI-50 ("sin material real": 9 de 9 escenas son ilustración). Sin esos dos, el crítico estima acabado 4
  y dirección de arte 5: promedio 4,1.
- **MP, 3,8.** Acabado queda en 3 por el mismo tope de blur. Sin él, acabado 4 y promedio 4,0. Oficio 3 es una
  falla real: cuatro textos se van antes de su hold de lectura y hay papel en blanco muerto en 8,83 s y 80,75 s.
- **VOX, 4,3.** No aplicó ningún tope. Fallas reales: dos recortes de prensa congelados 2,0 y 2,25 s, una cartela
  quieta 2,71 s, una mano que tapa el titular que hay que leer.

Peores momentos que el crítico sí confirmó, y que por tanto son fallas que también tienen los profesionales:
título fino legible 1,3 s para 8 palabras (GA), hold final de 0,92 s (MP) y 1,42 s (GA), remates de 3 palabras en
pantalla 0,4–0,75 s (MP), un zoom que frena en un cuadro de 77 a 20 px/f (GA).

### Hallazgos del medidor: confirmados y descartados por el crítico

| Id | VOX (conf. / desc. / sin tira) | GA (conf. / desc.) | MP (conf. / desc.) | Qué pasa |
|---|---|---|---|---|
| V-02 salida en seco | 0 / 4 / 0 | — | 11 / 4 | Todos son cortes de montaje. En MP solo 2 de 11 dejan aire muerto |
| AI-02 arranque simultáneo | 0 / 8 / 0 | — | 0 / 4 | Un resaltador, un óvalo, cámara a doses, mano más trazo |
| V-01 frenazo | 0 / 2 / 3 | 1 / 4 | 0 / 5 | Fin de máscara, formas que crecen, la mano a 12 fps |
| D-01 hueco | 6 / 3 / 2 | 0 / 5 | 5 / 2 | Casi todos son holds narrados de 1,25–2,71 s o caen dentro de un travelling |
| L-01 lectura | 2 / 8 / 3 | 0 detectados (el título real no lo vio) | 4 / 2 | El OCR cuenta cuerpo de periódico, cirílico y manuscrita |
| AI-09 rápido sin blur | 0 / 1 / 4 | 4 / 1 | 5 / 0 | Cierto que no hay blur; es decisión de estilo |
| AI-44 hold final | no aplica (tramo) | 1 / 0 | 1 / 0 | Regla válida, falla real |
| AI-08 congelado | 1 / 0 / 1 | — | — | Acierta |

Otros límites que los tres críticos reportaron: `audio.golpes_s` no discrimina con voz en off continua (la
coincidencia con cortes o movimientos queda al nivel del azar), solo los primeros 24 hallazgos traen tira (12 en
disco en MP), y el resumen cuenta más frenazos que hallazgos V-01 emite.

## 4. Calibración que se propone antes de criticar el piloto

No se editó `agents/critico-motion.md`, `medir_pieza.py` ni `kb/10`: son de otra sesión. Lista de cambios:

| Regla | Hoy | Propuesta | Sustento |
|---|---|---|---|
| Tope "acabado ≤ 3 si ningún movimiento rápido lleva blur" | siempre | solo si la style card de la pieza declara blur (ilustración suave a unos). Con piel `marcador` a doses o `tiza`, no aplica | 5 de 6 referentes no llevan blur en lo digital (`kb/16` §5); decidió el veredicto de GA y MP |
| AI-09 | info sobre 30 px/f | igual, pero el crítico lo cuenta solo si la style card pide blur | misma medición |
| AI-50 en la rúbrica | "escenas sin material real" | "todo abstracto: ni figura, ni objeto, ni textura" como dice `kb/10` §5b | GA es figurativa y perdió 1 punto |
| D-01 para `explainer` | 1,2 s | 2,5 s con el cuadro quieto; sin límite fijo si hay voz y algo vivo en cuadro (cámara, deriva, trazo en curso) | huecos de 1,9–9,9 s en los siete tramos; cuadro quieto máximo 2,7 s (VOX) y 3,9 s (KZ) |
| V-02 | cualquier vaciado de media pantalla en un cuadro | no cuenta si coincide con un corte de plano; sí cuenta si deja 3 o más cuadros vacíos | 15 de 15 en VOX y MP eran cortes; los 2 reales dejaban 8 y 13 cuadros vacíos |
| AI-02 | 3 grupos en el mismo cuadro | el crítico lo confirma solo si los tres son elementos con contenido propio | 0 confirmados de 12 |
| V-01 y `frenazos` del resumen | cuentan todo | ignorar en movimientos con curva a doses (x, 0, y, 0) | 118 de 161 movimientos de VOX |
| Dirección de arte | empieza en 5 y baja por tell | igual, pero se anota "no discrimina" cuando ningún tell aplica al estilo | MP sacó 5 sin que se juzgara nada |
| Tiras de hallazgo | las primeras 24 | todas, o las de mayor severidad repartidas en toda la duración | 13 hallazgos de VOX quedaron sin tira |

Con esa calibración los tres referentes quedan en 4,3 · 4,1 · 4,0 (los dos últimos, estimados por el propio
crítico al quitar los topes; no se volvió a correr la crítica).

## 5. Umbral propuesto para el piloto

**Pasa si, con la rúbrica calibrada del §4:**

1. **Promedio ≥ 4,0.** Es el piso de los tres referentes calibrados (4,0–4,3) y deja al piloto en el rango de un
   trabajo profesional, no por encima.
2. **Mirada ≥ 4** (referentes: 4 · 4 · 4,5) e **historia ≥ 3,5** (3,5 · 4 · 4). Son los dos criterios que la demo
   del estudio falló (3 y 3) y los que ninguna herramienta de código ve.
3. **Ningún otro criterio por debajo de 3.**
4. **Del medidor, solo lo que los referentes cumplen todos:**
   - movimiento lineal ≤ 3 % (referentes: 0 % en cinco, 3 % y 9 %);
   - ningún AI-01 ni AI-02 confirmado en tira;
   - ningún cuadro quieto de más de 2,5 s fuera del hold final;
   - hold final ≥ 1,5 s (lo fallan GA y MP; se mantiene la regla del estudio);
   - cada rótulo que la voz no lee cumple su `readingHold`.
5. **No se usa como puerta:** número de warnings, eventos por 10 s del medidor, frenazos, pico mediano.

Y como comparación lado a lado (`medir-pieza.sh --referente`), el piloto se pone contra **VOX** en los beats de
documental y contra **GA** en los de diagrama; las carpetas medidas están en servidor-casa en
`/srv/data/master-motion-refs/_explainers-f0/<tramo>/`.

Valores de construcción que el piloto debería traer de entrada (detalle en la KB):

| Qué | Valor | Dónde |
|---|---|---|
| Gesto de énfasis (círculo, flecha, subrayado) | 6–12 f, sin escalar con el tamaño | `kb/17` §2 |
| Trazo de construcción | ≈ 9 px/f constante, freno en los últimos 4 cuadros | `kb/17` §2 |
| Permanencia de un resalte | ≥ 1,5 s; mediana 1,8 s | `kb/17` §4 |
| Anotación respecto a la palabra | 3–9 cuadros antes; la respuesta, 0,3–0,5 s después | `kb/17` §5 |
| Beat | 4–5 s, 2–6 elementos nuevos | `kb/15` §4 |
| Eventos nuevos por segundo | 0,8–1,8, con ventanas que bajan a 0,4 | `kb/15` §4 |
| Salto del foco entre beats | < 25 % del ancho; mayor solo con flecha, cámara o agente | `kb/16` §1–2 |
| Cuadro libre | ≈ 50 % en diagrama y pizarra | `kb/16` §4 |
| Deriva bajo foto | 0,5–1 %/s | `kb/16` §5 |
| Zoom | 0,5–1,5 s, ease-in-out con el pico al 55–65 % | `kb/16` §5 |

## 6. Lo que no se pudo medir

- **Ningún explainer vertical.** Los seis son 16:9; tamaños de rótulo y vacío en 9:16 quedan sin referencia medida.
- **Desfase voz → anotación por palabra** solo en VOX. Docker quedó detenido y enmascarado en servidor-casa a las
  16:12 del 2026-11-11 (no lo hizo esta sesión) y con él el contenedor de Whisper; los otros seis tramos usan
  subtítulos de YouTube, ± 0,15 a ± 0,5 s. Para repetirlo: `scripts/referentes/tramo.sh` con Whisper arriba.
- **Temblor del pulso, opacidad y borde roto del trazo**: por debajo de la resolución (720p, 480p y 294p).
- **Sonido**: ningún analista escuchó el audio; no hay medición de SFX por gesto ni de música.
- **Tiza sobre fondo oscuro**: no hay referente; RSA y MP son marcador negro sobre blanco.
- **Foco, salto de foco y vacío** son estimaciones sobre hojas de contacto (± 5 % del ancho).
- La crítica calibrada no se volvió a correr: 4,1 y 4,0 son estimaciones del crítico al quitar los topes.
- Una pieza de 35–40 s: las proporciones de `kb/15` §1 se trasladan desde piezas de 70 y 86 s.

## 7. Cómo repetir la medición

```
# en servidor-casa, con los scripts del repo
scripts/referentes/procesar.sh urls.txt <carpeta>                    # baja a 720p
scripts/referentes/tramo.sh <carpeta>/<id> <inicio_s> <dur_s>        # recorta, mide (medir.py + medir_pieza.py), contactos
scripts/referentes/tira.sh <mp4> <t0> <dur> salida.jpg 1 x,y,w,h     # tira a fps completo de una zona
python3 scripts/referentes/trazo.py <mp4> <t0> <t1> --roi x,y,w,h [--tinta #hex]   # cuánto tarda un trazo
```

Lo crudo (videos, tiras, `analisis.json` por tramo, `critica.json` de los tres referentes) está fuera de git: en
servidor-casa en `/srv/data/master-motion-refs/_explainers-f0/` y en el PC en `referentes/_raw/explainers-f0/` y
`studio/out/critica/ref-*/`.
