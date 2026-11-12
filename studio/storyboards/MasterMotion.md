# Demo v0.1.0 · Master Motion

Estado: **brief para aprobar (puerta 1)**. Después de aprobarlo va la tabla de beats con la hoja de storyboard (puerta 2).

## Preflight

| Insumo | Estado |
|---|---|
| Reglas | `kb/` (14 archivos) + linter + auditoría |
| Marca | `studio/src/marca/marca.json` (El Master): fondo `#050705`, texto `#F7FEE7`, acento lima `#A3E635`, Space Grotesk + Inter |
| Referencias | Fichas `11-0lvGltVA` (cámara y collage), `7O2_OV4tLj4` (curvas snap, trazos), `BaWrJajJRjA` (ritmo rápido → calmo → quieto) |
| Plan de revisión | Puerta 1 (este brief) → puerta 2 (hoja de storyboard) → puerta 3 (render en el servidor y master) |

## Brief en 5 bloques

1. **Qué comunica:** el motion hecho con IA se nota; Master Motion es el que no se nota, porque trabaja con el criterio de un motion designer. Tipo: anuncio de tipografía cinética con producto (el propio estudio).
2. **Elementos y datos** (reales, en `studio/src/data/master-motion.json`): 16 referentes analizados, 14 archivos de KB, 20 presets, 13 reglas en el linter más 7 en la auditoría, Blender en GPU a 3,1 s por cuadro (contra 105 s en CPU). El teléfono 3D es el render real de Blender del servidor.
3. **Movimiento:**
   - Arranque rápido: el primer cambio visual antes de 0,5 s.
   - Cámara viva toda la pieza: push lento y deriva.
   - Ritmo rápido → calmo → quieto, como el anuncio de Apple.
   - Dos tipos de transición, nada más: whip y wipe con máscara.
   - Cierre con hold del logo de 2 s.
4. **Estilo:** marca del estudio El Master (casi negro, un solo acento lima, grano y viñeta). Género: anuncio, así que nunca más de 0,5 s sin un evento nuevo (`motion-audit --genre anuncio`).
5. **Texto literal en pantalla:**
   1. "Todos hacen motion con IA."
   2. "Y se nota."
   3. "Estudiamos 16 referentes que no se notan."
   4. "Curvas de autor."
   5. "Cámara con intención."
   6. "3D real, no mockup."
   7. "Un linter que no deja pasar el look de IA."
   8. Logo: "Master Motion", con la tagline "Motion con criterio".

## Formato y duración

20 s a 30 fps. **9:16 vertical** (Reels, TikTok y Shorts) y **16:9**, con el mismo guion y layout adaptado con `useScale`.

## Audio

Sin voz: el texto lleva la pieza. SFX de la DB del estudio (paleta `studio/src/marca/sonido.json`) marcados con `sfx()` y contención de anuncio: pop o land en las entradas clave, un whoosh corto por whip, un hit en el logo y nada más. Música: 3 opciones generadas con ACE-Step 1.5 en el servidor (MIT, uso comercial), elegidas al final.

## Presets que usa (7)

`CharCascade` o `MaskTitle` (1), `GlitchHit` + `MarkerHighlight` (2), `CountUp` (3), `LineDraw` (4), `Parallax` / `CameraRig` (5), `BlenderLayer` (6), `WordRotator` con los IDs de las reglas (7), `LogoSting` (8), `whip` y `maskWipe`, y `Look` en toda la pieza.
