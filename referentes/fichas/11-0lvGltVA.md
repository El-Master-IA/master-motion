# Cómo hacer Motion Graphics con IA sin After Effects | Claude + Google Flow

| Campo | Valor |
|---|---|
| Canal | Vive de lo tuyo (Raúl Padilla) |
| URL | https://youtu.be/11-0lvGltVA |
| Duración · idioma · fecha | 10:12 · español (España) · 2026-11-03 |
| Tipo | tutorial con IA (regala skill + guía PDF de 27 páginas) |
| Stack | Pinterest (referencias) · Claude (chat para guía/escenas; app de escritorio, plan de pago, Opus 5.5, para animar) · skill «Director de Collage» · Google Flow con Nano Banana 2.1 (imágenes, 0 puntos) y Omni 1.1 Flash (clips de personas, ~10 puntos) · Remotion 4 + Node + ffmpeg + uv · rembg + OpenCV (recorte con croma) |

## En una frase
Enseña a convertir un guion en una «película de collage» vertical: imágenes fijas generadas por capas sobre croma, recortadas y colocadas en un espacio 3D de Remotion donde una cámara con foco, desenfoque de movimiento, grano y texto palabra a palabra hace todo el movimiento; el vídeo de IA queda solo para personas que deben moverse.

## Proceso paso a paso
1. **[0:00–1:28] Demostración y promesa.** Abre con un kinetic type sobre fondos de papel/luz ("luz", "papel", "ritmo", "acción") y el inicio de la película de Mary Anderson (1902). Afirma que Claude puso la cámara, la profundidad, el movimiento y las letras.
2. **[1:40] Por qué imágenes y no vídeo de IA.** Un clip de IA por plano gasta puntos, obliga a regenerar para cambiar una palabra y escribe mal las letras. Imágenes por capas (gratis en Flow) + animación en código: texto perfecto y cambios sin coste.
3. **[2:10] Paso 1, estilo.** Busca en Pinterest «collage motion vintage» (mejor en inglés) y extrae tres claves: capas a distintas distancias «como un decorado de teatro», cámara siempre en movimiento que se mete por huecos, textura (grano, papel, luz cálida). «Copia el estilo, nunca el vídeo» [2:46]. Si no hay referencia, usa el estilo «Archivo» de serie.
4. **[2:50] Paso 2, skill y guía de estilo.** Sube el .zip de la skill en Personalización → Skills. Prompt: usar la skill, tema (inventores reales), estilo Archivo, «hazla mía» con sus colores y la palabra importante en cursiva. Devuelve una guía de 14 apartados (paleta con hex, luz, textura, imágenes, tipografía, cámara, transiciones, ritmo, animación secundaria, sonido, **prefijo de estilo en inglés**, lo que nunca sale). Se hace una vez y vale para toda la serie.
5. **[3:32] Paso 3, guion → escenas → capas.** Reglas de guion: frases cortas, una idea visible por escena («Si se puede ver, se puede animar», [3:53]). La skill devuelve tabla (#, segundos, qué se ve, texto en pantalla, cámara y paso a la siguiente) y, por escena, capas con su prompt traducido: fondo con centro libre, figura sobre verde #00B140 (azul #0047BB si lleva verde), objetos de primer término, «materia que cambia». Personas reales: nunca la cara (de espaldas, silueta, manos) y rótulo «Recreación con IA».
6. **[4:41] Paso 4, imágenes en Flow.** Imagen · 9:16 · Nano Banana 2.1 · x2 (0 puntos). Trucos: mismo prefijo en todos los prompts; lo que se mueve sobre verde, entero y con margen; todo lo que se ve es una foto real, también los fondos (un degradado de relleno «quedaba pobre», [5:10]). Descarga en 2K, nombres `01_calle`, `02_tranvia`…
7. **[5:28] Paso 5, personas que se mueven.** Clic derecho → Animar (la imagen queda como primer fotograma) · Omni 1.1 Flash · 720p · 6 s · x1 (~10 puntos). Prompt: cámara bloqueada, mismo fondo verde, micro‑gestos (respira, parpadea, levanta la mirada, escribe). Solo dos clips en toda la película.
8. **[6:13] Paso 6, Claude anima (app de escritorio).** Primera vez: «prepara el estudio» (copia un proyecto Remotion, comprueba Node/ffmpeg/uv pidiendo permiso, `npm install`, vista previa «Listo para animar»). Después: carpeta con imágenes, clips, voz y tabla → «anímalo con mi guía de estilo, vertical, 60 fps». Claude recorta (rembg + croma), coloca cada capa en Z (nieve a tres distancias, farola delante, tranvía en medio, ciudad al fondo), anima cámara/transiciones/textura/letras, saca **fotogramas de control**, abre la vista previa y **solo exporta con el sí** del usuario.
9. **[7:03] Los 4 recursos que más se notan**, cada uno con una frase para pedirlo: profundidad (capa a su distancia + desenfoque de lo lejano), transición con sentido (entrar por un hueco, algo tapa la lente, un objeto lleva a la siguiente), algo que siempre se mueve (nieve, polvo, luz que cruza la cara), letras palabra a palabra al ritmo de la voz con la palabra clave destacada.
10. **[7:30] Iteración «como a un editor».** Pide detalles con intención (el dibujo de la patente aparece barrido en arco, como un limpiaparabrisas) y correcciones verbales («el empujón al cristal es tímido: métete en el cristal»); se rehace sin generar imágenes nuevas.
11. **[7:46] Película completa (43 s, 8 escenas)** y **[8:34] anuncio «Horno Lola» (20 s, 6 escenas)** con la misma skill: «es un sistema».
12. **[9:15] Lo que salió mal** (ver Limitaciones) y **[9:46]** entrega de skill + guía.

## Cómo lo hace (técnica)

**Contexto que da a la IA**
- La skill es un director con tres trabajos separados (guía de estilo → escenas/capas/prompts → animar), pide en un solo mensaje lo que falte (historia, formato, estilo) y siempre termina diciendo el paso siguiente.
- Estructura del prompt de imagen: `[prefijo de estilo fijo] [qué es] [materiales, luz, gesto] [encuadre] [fondo: lugar con centro libre | croma verde plano con margen] + cierre negativo sin texto/letras/marca de agua`. El prefijo solo cambia lugar y año. Los textos, logos y datos los pone siempre el motor.
- Prompt de vídeo: cámara bloqueada + misma posición + un gesto pequeño + fondo croma intacto + sin partículas/texto/música. Fuego, velas y nieve van quietos en la imagen; el motor añade parpadeo y partículas.
- Reglas de ritmo: escenas de 2,5–4 s; ~2,5 palabras/s con voz; 2–6 palabras de texto en pantalla por escena (lugar, fecha, frase a recordar), nunca la locución entera.

**Motor de cámara 3D por capas (`assets/estudio/src/motor/collage.tsx`, revisado)**
- Lienzo 1080×1920, `perspective` 1500 px. Cada escena es un «mundo» CSS 3D (`preserve-3d`); la cámara es una **función pura del tiempo** que devuelve `{x, y, z, giro, fd, ap}` (posición, roll, distancia de foco y apertura). Todo se calcula desde el segundo `t`, así el render es determinista.
- Cada capa `L` va en `[x, y, z]` (z grande = lejos) y calcula su **círculo de confusión** según lo lejos que quede del plano de foco (proporcional a la diferencia de inversas de distancia, con tope ~40 px) + un desenfoque fijo opcional. Esto da DOF físico y rack focus gratis al animar `fd`.
- Regla de geometría documentada: el ojo está 1500 px detrás del plano; para «meterse» en algo situado en z la cámara debe llegar a z + 1200 o más. Es la causa del fallo del «empujón tímido».
- `proyecta(punto, cam)` devuelve dónde cae un punto 3D en pantalla: sirve para centrar un iris en un objeto en movimiento o pegar elementos a él.
- Curvas con nombre: SALE `(0.16, 1, 0.3, 1)` llega rápido y frena; ENTRA `(0.7, 0, 0.84, 0)` para salir lanzado; VAIVÉN `(0.65, 0, 0.35, 1)`. Péndulo amortiguado (exponencial × coseno) para que giros y golpes «se asienten»; temblor de mano como suma de senos de 1–2 px.
- **Transiciones**: Iris (clip‑path circular que crece desde el punto proyectado, curva acelerada, con un pequeño pre‑crecimiento) y Barrido (un panel oscuro en primer término cruza la lente; su blur horizontal es proporcional a su velocidad medida entre frames). Regla: el cambio de escena va en el pico del movimiento, nunca con la cámara parada.
- **Desenfoque de movimiento de cámara**: compara la cámara en `t` y `t − 1/30 s`, convierte Δx, Δy, Δz y Δgiro en un `feGaussianBlur` direccional (tope 30 px) aplicado a la escena. Barato frente a muestreo múltiple.
- **Partículas** a tres profundidades con semilla (`random()`), que se vuelven discos de bokeh cuando caen lejos del foco; viento y caída lineal con ondulación.
- **Texto fuera de la cámara** (siempre legible): cada palabra en su máscara (`overflow: hidden`) sube desde ~140 % con rotación de 4° y blur de 7 px → 0 en 0,62 s con SALE, stagger 0,075 s; la salida es más corta (0,32 s, curva ENTRA, stagger 0,03 s). La palabra queda `visibility: hidden` mientras espera (arreglo del bug de letras asomando). Antetítulo en mayúsculas espaciadas con una raya ámbar que se dibuja.
- **Tipografía**: grotesca variable estrecha (Bricolage, ancho 82 %, peso 560, tracking −2,5 %) + palabra clave en serif cursiva (Instrument Serif, ×1,14 de tamaño); antetítulo Plus Jakarta. Roles de color: crema texto, ámbar fechas/lugares, lima solo en la palabra clave final, una vez. Colocación: tercio superior, alineado a la izquierda a 92 px, sin tapar caras.
- **Textura** (no viaja con la cámara): grano PNG en `overlay` que cambia 15 veces/s con desplazamiento aleatorio (opacidad 0,42), trama horizontal fina en `soft-light`, viñeta radial; filtro global contraste 1,05, saturación 0,9 y **parpadeo de exposición** ±4 % a 12 Hz.
- **Sonido**: efectos colocados por su golpe: se indica el segundo del golpe en el vídeo y el segundo del pico dentro del archivo, y se adelanta el inicio. Golpes cortos y oscuros en los cambios, papel al caer, piano/cuerdas bajos.
- **Gotcha documentado**: un `mix-blend-mode` suelto dentro del mundo 3D aplana todo el `preserve-3d`; los brillos con fusión van dentro de la capa de su foto.
- Recorte (`herramientas/recortar_croma.py`, solo leído el uso): rembg da la máscara gruesa, el croma limpia el borde (pelo, huecos) y quita el derrame verde; detecta verde o azul. Variantes por color y GrabCut para fotos reales. Clips: recorte fotograma a fotograma a PNG + `info.json`, reproducidos a 24 fps dentro de un render a 60 fps.

**Control de calidad**
- `npm run fotogramas -- 0.5 2 3.5 5 7 9` → stills en momentos elegidos antes de cualquier vista previa. Checklist: ningún texto sobre otro ni sobre una cara; ninguna letra asoma antes de entrar; nada flota (pies en el suelo, horizonte del fondo en y = 0); bordes de recorte limpios; la cámara se mueve en todas las escenas; cada transición se entiende. Arreglar los tres peores puntos, repetir, y solo entonces vista previa y exportar con aprobación.
- Cambios localizados: se toca solo ese tramo, se sacan fotogramas de ese tramo, se vuelve a la vista previa.

## Resultados
- Cuadros finales (vídeo y PDF): tranvía nevado con farola en primer término y ciudad desenfocada; iris circular que abre la cara de ella dentro del cristal limpio; retrato con luz de farola que cruza; patente sobre mesa de nogal con «Una *palanca.* / Una *escobilla.*»; sello de lacre y sello de goma «SIN VALOR COMERCIAL»; avenida de los años veinte; parabrisas con lluvia y bokeh y cierre «Acuérdate de su *nombre.*» en lima. Anuncio Horno Lola con fachada, horno, manos amasando (clip), pala, panadera (clip) y hogaza.
- Coste reportado: película de 43 s = 13 imágenes (0 puntos) + 2 clips (~20 puntos) + plan de pago de Claude (dice que el básico «puede ir justo»). Anuncio de 20 s = 13 imágenes + 2 clips. No da tiempo total de trabajo.
- Nivel: el mejor de los cuatro en acabado de motion: DOF coherente, desenfoque de movimiento, transiciones motivadas por la historia, tipografía con jerarquía y textura de película. Se percibe «hecho por un editor».
- Lo que se nota IA: las caras recreadas (piel lisa, gesto de retrato de estudio) y sobre todo los clips Omni (panadera sobre fondo liso verde azulado, look de banco de imágenes); figuras recortadas con la misma sombra blanda y el mismo «aire» de foto de producto (pan sobre fondo crema, coche sobre gris); el look de archivo es pastiche uniforme (todas las fotos con la misma gradación teal/ámbar); algunas transiciones del intro son flashes de luz blanca genéricos.

## Limitaciones y errores que muestra
- **[9:15]** El recorte automático se comió el papel claro de la patente (lo confundió con el fondo gris). Arreglo: piezas sobre verde; en fotos reales, recorte por color.
- **[9:21]** El primer empujón hacia el cristal no se notaba: la cámara se quedaba corta por la geometría de la perspectiva (regla z + 1200).
- **[9:28]** Asomaban trozos de letras antes de entrar → revisar siempre fotogramas de control.
- **[9:36]** Vídeo de IA para todo = puntos que vuelan.
- Otros: la IA de vídeo mueve la cámara o el fondo (repetir con cámara bloqueada); una mano que escribe genera letras raras (pedir solo líneas o quedarse con el gesto).
- La animación exige app de escritorio con acceso a archivos y plan de pago; 60 fps en vertical es caro de renderizar. El estilo es uno solo (Archivo); otros estilos requieren rehacer la guía. Grano al 42 % en overlay es fuerte para piezas comerciales.

## Recursos citados
- Skill «Director de Collage» (Claude) — **revisado** en `_raw/fuentes/collage/director-de-collage/` (SKILL.md, references/animar.md, escenas-y-prompts.md, estilo-archivo.md, assets/estudio/src/motor/collage.tsx). No se ejecutó nada.
- Versión para ChatGPT (Drive) — no aplica (no descargada).
- Guía PDF «Animaciones de collage con IA» — **revisado** (27 páginas).
- Comunidad Vive de lo Tuyo (de pago) — no aplica.
- Google Flow (labs.google/fx/es/tools/flow), Claude — herramientas.

## Qué adopta Estudio Motion
1. **Preset nuevo `CollageWorld`** (`studio/src/components/presets/CollageWorld.tsx`): mundo CSS 3D con cámara como función del frame `{x, y, z, roll, focus, aperture}`, capas con `z` y blur por círculo de confusión calculado desde la distancia de foco (tope 40 px) en lugar del blur fijo por capa de `Parallax`. Exportar `project(point, cam)`. Escena de muestra `Preset-CollageWorld-portrait` con 4 capas (fondo, figura, primer término, partículas).
2. **`kb/05-camara-y-profundidad.md`**: añadir (a) fórmula de DOF por distancia focal y rack focus animando `focus`; (b) la regla «para atravesar una capa en z la cámara llega a z + 0,8·perspective»; (c) motion blur barato por diferencia de cámara entre frames → `feGaussianBlur` direccional con tope 30 px (sirve igual en HyperFrames, donde no hay blur nativo); (d) gotcha: `mix-blend-mode` dentro de `preserve-3d` aplana el 3D.
3. **Transiciones (`kb/04-transiciones.md` + kit de transiciones junto a `maskWipe`)**: `irisFrom(point3D)` (clip‑path circular centrado en un punto proyectado del mundo, curva acelerada) y `occluderWipe` (panel en primer término que cruza la lente con blur proporcional a su velocidad). Regla nueva: «la transición sale de un objeto de la historia (hueco, marco, cajón)» y «el corte cae en el pico de velocidad de la cámara».
4. **`MaskTitle` modo `perWord`** (`studio/src/components/presets/MaskTitle.tsx` y `kb/03-tipografia-cinetica.md`): palabra en máscara, `y 140 %→0`, rotación 4°→0, blur 7→0, 0,62 s `arrive`, stagger 0,075 s; salida 0,32 s con curva `-in` y stagger 0,03 s; `visibility: hidden` hasta que arranca (evita letras asomando). Pareja tipográfica grotesca estrecha + serif cursiva para la palabra clave (×1,14) y roles de color (palabra clave, fechas, acento final único).
5. **`Look` (`studio/src/components/presets/Look.tsx`, `kb/06-color-y-textura.md`)**: prop `flicker` (±3–4 % de brillo a ~12 Hz con `random(seed)`), prop `scanlines` (trama fina en soft-light) y opción de grano por PNG con offset aleatorio a 15 fps como alternativa a `feTurbulence`. Mantener la opacidad del grano según la tabla de `kb/06` (8–14 % film) y no copiar el 42 %.
6. **Linter (`scripts/lint-motion.mjs`, `kb/10-anti-look-ia.md`)**: nueva regla «texto visible antes de su inicio» (opacidad > 0 o fuera de máscara antes de `start`) y matizar AI-30: partículas permitidas si viven en ≥ 2 profundidades del mundo y tienen motivación (nieve, polvo, chispas). Añadir a revisión humana: texto sobre caras, figuras flotando (pies vs horizonte), bordes de recorte.
7. **Script de recorte en servidor-casa** (`scripts/cutout.py`, GPU): rembg para la máscara + croma para el borde + despill; modos imagen y clip (PNG por fotograma + `info.json`). Convención de generación: figuras sobre `#00B140` (o `#0047BB` si llevan verde), enteras y con margen; fondos con centro libre; nunca texto dentro de la imagen.
8. **`scripts/stills.mjs`**: aceptar lista de segundos (`--at 0.5,2,3.5`) para fotogramas de control por escena antes de la vista previa; flujo «stills → arreglar 3 peores → preview → export con aprobación» en la skill `skills/motion-architect`.
9. **Skill `skills/motion-architect`**: plantilla de guía de estilo de 14 campos (incluye «prefijo de estilo» y «lo que nunca sale») y la regla de guion «una idea visible por escena, 2,5–4 s, 2–6 palabras en pantalla».
10. **`kb/07-sonido-y-sync.md`**: helper `sfxAt(file, hitSec, peakInFile)` que alinea el pico del SFX con el evento, no el inicio del archivo.

Descartamos: el look «Archivo» tal cual (paleta y prefijo son de su marca), el grano al 42 %, depender de Omni para personas (es lo que más delata IA; preferir siluetas, manos o metraje real), y la escena de 60 fps por defecto (30 fps + motion blur basta salvo cámaras muy rápidas).
