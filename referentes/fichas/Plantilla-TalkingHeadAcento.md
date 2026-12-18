# Plantilla-TalkingHeadAcento (ficha de plantilla)

| Campo | Valor |
|---|---|
| Plantilla | `Plantilla-TalkingHeadAcento` · `studio/src/plantillas/talking-head-acento/` |
| Origen | 3 reels medidos con `scripts/referentes/` (2026-11-24): la referencia R1 (78,6 s), la referencia R2 (83,3 s), la referencia R3 (43,3 s). El material de los referentes no se versiona |
| Pedido | 2026-11-24: subtítulo de acento serif, texto detrás, sticker troquelado, video a teléfono, chat, zooms y SFX en cada evento |
| Marca | El Máster IA: fondo #050705, tarjetas #10160C, texto #F7FEE7, acento lima #A3E635; sin dorado, sin logo AC, sin cortinilla |

## Qué se tomó (técnica medida)

- **Subtítulo:** sans bold minúscula, línea base al 73–77 % del alto, 1–4 palabras por golpe, entrada por palabra con
  desenfoque→nítido de 5–6 cuadros, y UNA palabra por golpe en serif itálica ~1,15× de color de acento.
- **Texto detrás:** palabra gigante (~14 % del alto, y 14–24 %) con sombra extruida, detrás de la persona.
- **Sticker:** recorte con troquel de 6–8 px, sombra suave, ±3°, entrada rápida por escala; ≤ 1 cada ~4 s.
- **Video a tarjeta/teléfono** con una tarjeta de chat que teclea debajo (42–58 s del primero; 37–52 s del segundo).
- **Punch-in seco ~1,12** en frases clave, ritmo con un evento visual nuevo cada 2–4 s.

## Qué NO se copió

Footage, rostro, voz, cuarto y textos de la creadora; sus memes y personajes de terceros; la paleta crema/granate; su
fuente comercial (aquí Inter + Instrument Serif, OFL); capturas y UI con nombres ajenos; sus cifras y su estructura de venta.

## Tells de la referencia que la plantilla corrige (kb/10)

- Overlays y palabras a la vez sin escalonar → entradas con stagger y tiempos distintos por elemento (AI-02, AI-04).
- Easing "constante" y misma entrada para todo → curvas del kit (`arriveGentle`, `arriveSoft`, `snap`, `leaveSoft`) y
  duraciones por jerarquía (AI-01, AI-03).
- Contador que cambia de golpe → `CountUp` con curva `arriveSoft` (AI-01).
- Sin sonido verificable en la referencia → aquí cada evento lleva su efecto (kb/07 §5), colocado por `planSfx`.

## Lo que no se pudo medir

El sonido de los reels (voz + ambiente, sin música): se marcó NO VERIFICADO en las recetas; la paleta de SFX es la del
estudio, no una copia. La oclusión real del texto detrás no es verificable en el reel de origen (la persona no lo tapa
en los cuadros medidos): se resolvió con matte (`scripts/matte-persona.py`).

## Cómo se controló

`node scripts/verify.mjs` (incluye `scripts/test-acento.mjs`: zonas, reglas de stickers, zooms, kit de sonido contra la
DB, cobertura de eventos) y stills lado a lado con la referencia (fuera de git).
