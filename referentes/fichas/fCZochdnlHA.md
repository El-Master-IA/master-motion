# Product Animation Video with After Effects | Motion Graphics

| Campo | Valor |
|---|---|
| Canal | Never Still FX |
| URL | https://youtu.be/fCZochdnlHA |
| Duración · idioma · fecha | 13 s · sin voz (la transcripción solo tiene ruido) · subido 2026-11-02 (ficha: 2026-11-07) |
| Tipo | pieza de muestra (Short horizontal 16:9) |
| Stack | After Effects según la descripción; lo demás se deduce de los cuadros (mockup de lata con condensación, fotos de fruta recortadas) |

## En una frase
Spot de producto de 13 s para una línea de sodas de sabores: la lata gira sobre su eje para cambiar de sabor (fresa → papaya → guayaba → "lemon") mientras cambian el color de fondo, la palabra gigante detrás y las frutas de las esquinas. Sirve como patrón de **ciclo de variantes de producto** y como ejemplo de lo que hace que un spot se vea "de plantilla".

## Proceso paso a paso
Sin voz: el paso a paso se reconstruye de los 7 cuadros (`t_001`–`t_007`, muestreo regular de ≈ 1.9 s; los tiempos son aproximados).

1. **≈ 0:00–0:02 · Fresa, lata girando** (`t_001`): fondo rosa con degradado radial, palabra "STRAWBERRY" en rojo detrás de la lata, solo la versión sólida. La lata está inclinada ≈ 12° y en pleno giro: la etiqueta se ve desplazada ("SOD…", "STRAWBERR…" cortados por el borde del cilindro). Fresas en las cuatro esquinas, una hoja desenfocada abajo a la izquierda.
2. **≈ 0:02–0:04 · Fresa, aterrizaje** (`t_002`): la lata queda de frente y aparecen **copias de la palabra solo en contorno** apiladas arriba y abajo (3 + 3) detrás de la palabra sólida. Ese eco solo aparece cuando la lata está quieta.
3. **≈ 0:04–0:06 · Papaya** (`t_003`): mismo esquema con fondo durazno, tipografía naranja y papayas en las esquinas; el eco ya está desplegado.
4. **≈ 0:06–0:08 · Guayaba, girando** (`t_004`): fondo crema, palabra verde. Lata más inclinada y más blanda (desenfoque de movimiento), sin eco: estado de transición.
5. **≈ 0:08–0:10 · "Lemon", dorso** (`t_005`): fondo verde claro; el giro deja ver la **cara trasera de la etiqueta** (tabla nutricional y código de barras), así que la etiqueta envuelve los 360°. Sin eco.
6. **≈ 0:10–0:13 · "Lemon", hold final** (`t_006`, `t_007`): lata recta y centrada, eco desplegado, frutas con deriva leve entre un cuadro y otro (las rodajas cambian unos píxeles de posición). Termina sin logo de marca ni llamado a la acción.

Patrón de cada sabor: **girar (palabra sola) → aterrizar → desplegar el eco → hold corto → girar al siguiente**. Unos 2.5–3 s por sabor; el último se sostiene más (≈ 3–4 s).

## Cómo lo hace (técnica)
Deducción por cuadros, con el grado de certeza indicado.

- **Lata (probable 2.5D)**: la vista superior de la tapa no cambia y los brillos verticales se quedan en el mismo lugar mientras la etiqueta se desliza; eso apunta a un mockup de lata (render o PSD con condensación) con la **etiqueta envuelta en un cilindro** (CC Cylinder o Element 3D en AE) y luces "pintadas", no a un 3D con luz real. El cambio de sabor ocurre durante el giro, cuando la etiqueta está de perfil o de espaldas, y ahí se intercambia la textura.
- **Cámara**: fija, frontal, levemente por encima de la tapa (se ve el óvalo superior); lente "larga" (poca distorsión). Sin push-in ni parallax real: la vida la ponen la lata y la deriva de las frutas.
- **Materiales**: aluminio impreso con gotas de condensación (textura del mockup), tapa metálica; sombra de contacto suave debajo de la lata.
- **Luz**: alta y difusa, sin dirección marcada; las sombras de las frutas son *drop shadows* iguales hacia abajo a la derecha, que no coinciden con la sombra de contacto de la lata (rompe "solid drawing", `kb/00` §1).
- **Tipografía**: sans condensada muy pesada en mayúsculas (familia tipo Anton/Bebas), del color del sabor; la palabra pasa **por detrás** de la lata (orden de capas). El eco son 6 duplicados con solo contorno fino del mismo color, desplazados en vertical ≈ 0.8 de la altura de mayúscula.
- **Color**: un fondo radial claro por sabor derivado del color de la fruta, con texto saturado del mismo tono; todo el cuadro es monocromo por sabor.
- **Profundidad**: frutas recortadas en las esquinas como capa de primer plano; una hoja desenfocada fuerte (DOF simulado) abajo a la izquierda que se repite en todos los sabores.
- **Ritmo y transiciones**: la transición es el giro de la propia lata (match sobre el mismo objeto centrado) + cambio de fondo + cambio de palabra. Hay desenfoque de movimiento en el giro (`t_004`). Una sola transición en toda la pieza: coherente.
- **Sonido**: no se puede evaluar (la transcripción solo detecta ruido; probablemente música de librería).

## Resultados
- Pieza limpia, legible y con un sistema claro (un solo tipo de transición, una plantilla por sabor). Funciona como anuncio corto de catálogo.
- Nivel de acabado: **plantilla de producto de stock**, no motion de autor. Lo que la delata (como plantilla, no como IA):
  - Composición simétrica y centrada en todos los cuadros (AI-21).
  - Frutas recortadas con la misma sombra en las cuatro esquinas (AI-30 en versión "frutas"; sombras sin dirección única, AI-27).
  - Eco de contorno, un recurso muy visto en plantillas de tipografía.
  - Cámara inmóvil durante 13 s (AI-08 a nivel de cámara).
  - Final sin hold de marca (AI-44).
  - Fondos lisos sin grano (AI-25, AI-32).
- Error de contenido: la lata dice **"LEMON" con un limón verde tipo lima** en la etiqueta y en las esquinas (`t_006`): incoherencia de producto que un cliente no aceptaría.

## Limitaciones y errores que muestra
- Solo 7 cuadros para 13 s: la curva exacta del giro, la duración del despliegue del eco y la mezcla de audio no se pueden medir.
- La lata 2.5D no tiene luz que acompañe el giro; en un 3D real los reflejos se moverían con la rotación.
- Sin marca ni CTA: no se sabe qué vende ni dónde comprarlo.

## Recursos citados
- Ninguno (la descripción solo dice que está hecho en After Effects y lista hashtags).

## Qué adopta Master Motion
Cómo replicarlo **mejor** con Blender + Remotion:

1. **Script de Blender nuevo para lata/envase cilíndrico** → `skills/blender-product-3d/scripts/can_scene.py` (patrón de `skills/blender-phone-3d/scripts/phone_scene.py`), corre en la máquina con GPU:
   - Lata paramétrica (radio, alto, bisel de tapa por perfil revolucionado) o modelo CC0; etiqueta como textura UV cilíndrica, **una PNG por sabor** pasada por `--config job.json`.
   - Material: Principled BSDF metálico (metallic 1, roughness 0.2–0.3) en tapa y fondo; etiqueta impresa sobre aluminio (metallic 0.6–0.8, coat 0.3).
   - **Condensación con Geometry Nodes** (Distribute Points on Faces + Instance on Points de esferas aplastadas, escala aleatoria, **semilla fija**, shader de agua con IOR 1.33), con densidad menor cerca de la tapa.
   - Luz de producto: dos *strip lights* verticales a los lados (los reflejos largos típicos de lata) + luz clave suave arriba; HDRI de estudio tenue.
   - Cámara 85–100 mm un poco por encima de la lata (ligero picado: se ve la tapa), lata inclinada 10–15° en Z.
   - Giro de 180° por sabor con curva `snap` (lento-rápido-lento) y **cambio de textura en el cuadro en que la etiqueta está de perfil** (interpolación constante de un nodo Mix keyed), o un render por sabor cortado en la misma pose (match cut).
   - `film_transparent`, sombra de contacto con shadow catcher, Cycles OptiX, motion blur 180°, AgX, PNG 16 bits → WebM con alfa (`kb/09-blender.md` §2 y §5).
2. **Composición Remotion `FlavorCycle`** → `studio/src/compositions/FlavorCycle.tsx`: `BlenderLayer` (la lata) sobre un fondo radial por sabor con interpolación de color en OKLCH durante el giro y grano de `Look`; palabra gigante detrás con `WordRotator` (el cambio cae en el pico de velocidad del giro); frutas como capas de `Parallax` a distintas Z, con una hoja de primer plano desenfocada como *foreground occluder* (`kb/05-camara-y-profundidad.md` §3); `CameraRig` con push-in 3–5 % por sabor para que la cámara no esté muerta.
3. **Preset nuevo `EchoStack`** → `studio/src/components/presets/EchoStack.tsx`: palabra sólida + N copias en contorno (`-webkit-text-stroke` 2 px) desplazadas en vertical 0.8× la altura de mayúscula, opacidad decreciente 0.6 → 0.15, que se despliegan con stagger 2–3 f **después** de que el héroe aterriza (overlap, `kb/00` §1) y se recogen antes del siguiente giro. Usar con criterio: máximo una vez por pieza.
4. **Transición "giro de producto"** → `kb/04-transiciones.md` §1, fila nueva: el contenido (etiqueta, palabra, color) cambia en el cuadro de máxima velocidad u oclusión del objeto, con motion blur obligatorio y whoosh corto; equivale a un match cut sobre el objeto que permanece en cuadro (regla 7 de §2).
5. **Tells nuevos** → `kb/10-anti-look-ia.md` §2: "AI-33 · Ingredientes recortados en las 4 esquinas con la misma sombra" (alternativa: fruta 3D en la misma escena de Blender con la misma luz, o foto real con sombra coherente) y en §3 "AI-45 · Incoherencia producto/etiqueta" (revisión humana: el texto de la etiqueta y la imagen coinciden con el producto real).
6. **Cierre de marca** → en `FlavorCycle`: hold final de 1.5–2.5 s con la familia de latas juntas y `LogoSting` (AI-44); SFX de lata abriéndose al inicio y whoosh por giro (`kb/07-sonido-y-sync.md`).

**Descartamos:**
- La lata 2.5D con brillos fijos: con el servidor y Blender, el giro con luz real cuesta poco y es lo que separa el acabado.
- La simetría total y la sans condensada genérica: componer con el producto un poco fuera del centro en algún sabor y elegir una display con carácter (`kb/03-tipografia-cinetica.md` §1).
- El eco de contorno en cada sabor: repetido cuatro veces se vuelve plantilla; reservarlo para el sabor héroe o el cierre.
