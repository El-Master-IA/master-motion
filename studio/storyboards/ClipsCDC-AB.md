# Clips CDC · prueba A/B de motion (Master Motion)

Base: `Plantilla-ClipClase-vertical` (control A). Clips de prueba: **01** (cara / presentador), **06** (explicación
corta con insertos) y **14** (pantalla de WhatsApp con chat). Cada clip sale en A, B, C y D: 12 piezas.
Las variantes viven en `studio/src/plantillas/clip-clase-ab/`, usan **los mismos props** (`props-cdc/<nn>.json`)
y no tocan `clip-clase/`. Styleframes: `out/storyboard/ClipsCDC-AB/` (cuadro real del 14 en «hojaldres»).

## 1 · Brief

- **Qué comunica:** lo mismo que el control (una idea de la clase por clip). Lo único que cambia es el motion:
  la hipótesis es que el control pierde retención por el ~55 % de cuadro vacío, subtítulos chicos y gancho fijo.
- **Datos:** sin datos nuevos; textos, cifras, tomas e insertos salen tal cual de `clips_redes.json`.
- **Qué mide el test:** retención a 3 s (gancho), % visto y reproducciones completas. Misma pauta, mismo copy,
  mismo horario; solo cambia la variante.
- **Estilo:** marca del Máster IA (`#050705`, `#F7FEE7`, lima solo en acento), Space Grotesk / Inter /
  JetBrains Mono, sin glow, sin degradados, sin vidrio, grano 0,05. Curvas del kit (`arrive`, `move`, `glide`).
- **Privacidad (igual que el control):** la lista de chats nunca entra al recorte (`x_min` ≥ 450 en el 14),
  `congelar` intacto, PiP de la transmisión tapado; la cara se recorta del interior del PiP sin el borde lima.
- **Límite técnico:** la cámara solo existe como PiP de ~490×270 px: ninguna variante la pone a pantalla completa
  (saldría borrosa). Máximo ~2× de escala.
- **Umbral del crítico:** promedio ≥ 4,0 y ningún criterio < 3 (igual que el lote).

## 2 · Variantes

| | Idea | Pantalla | Cara | Subtítulos | Gancho |
|---|---|---|---|---|---|
| **A · Control** | El render actual | Panel 1080×818 al centro | PiP chico | 60 px, páginas de 5 | Fijo arriba todo el clip |
| **B · Inmersivo** | La pantalla es el video | Ocupa el ancho y ~70 % del alto (escala 1,2–1,9), tomas con `move` 22 f | Placa 380 px abajo a la derecha, radio 16 | Placa oscura en tercio inferior, Space Grotesk 80 px, 2–4 palabras | Grande 0–3 s y queda como titular de una línea |
| **C · Kinético** | Ritmo de anuncio | Panel cuadrado 1080×1080 con punch-in 8–12 % en cada palabra de `resaltar` y cambio de encuadre cada 2,5–4 s | PiP 300 px | La palabra activa sola a 150 px en lima + la frase en gris debajo | Barra de progreso + gancho de una línea |
| **D · Editorial** | Revista, lectura tranquila | Tarjeta 936×900 radio 24, zoom guiado a la línea que se lee | Placa 330 px abajo a la izquierda, subtítulos a su lado | 58 px, 6 palabras, junto a la cara | Rótulo mono «CLAUDE DESDE CERO · nn / 15» + gancho 2 líneas |

## 3 · Beats (comunes; cambia la forma, no el orden)

| # | Tiempo | Voz | Texto en pantalla | B · Inmersivo | C · Kinético | D · Editorial | Transición |
|---|---|---|---|---|---|---|---|
| 1 | 0–3 s | frase gancho | gancho 2 líneas | gancho 96 px sobre la pantalla con máscara por línea; a los 3 s sube y se reduce a titular | gancho entra palabra por palabra con `arrive`, la pantalla hace punch-in 112 % → 100 % | rótulo mono entra, luego el gancho con `MaskTitle`; tarjeta sube 24 px con `arriveSoft` | corte de entrada |
| 2 | 3 s – fin de voz | la idea | subtítulos + insertos de cifra | tomas viajan con `move`, empuje `glide` 4,5 %; insertos como tarjeta sobre la pantalla | punch-in en cada palabra resaltada (`move` 14 f ida, `glide` vuelta); insertos ocupan el panel 0,8–3 s | zoom lento a la zona activa; inserto reemplaza los subtítulos junto a la cara | cortes de toma (2 tipos: viaje y punch) |
| 3 | fin −10 f | última palabra | — | sale subtítulo, luego pantalla, luego titular (`leaveSoft` 14 f) | igual, más rápido (10 f) | igual (18 f) | salida escalonada |
| 4 | últimos 2,2 s | — | «El Máster IA» + «@elmaster.ia» | cierre de marca igual al control, hold ≥ 1,5 s | igual | igual | — |

## 4 · Entrega

`render-ab.sh <nn> <A|B|C|D>` (copia de `work/09_redes/render.sh` con la composición como argumento) →
`salida/redes-ab/<nn>-<slug>-<variante>.mp4`, master −14 LUFS con la misma `mezcla.wav`, medición y crítico.
Se renderiza **cuando termine el lote de 15** para no competir por CPU.
