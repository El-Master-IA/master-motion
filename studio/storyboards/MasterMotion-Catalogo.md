# MasterMotion-Catálogo · explainer de la herramienta

> Pedido de Alexander (2026-11-08): "un video usando todos [los presets] y explicando la herramienta".
> Hecho de noche sin puertas de aprobación en vivo: brief, storyboard y build van juntos y quedan para revisión.

## 1. Qué comunica
Master Motion es un estudio de motion graphics en código con criterio de motion designer: cada preset resuelve una
técnica concreta, y nada sale sin control. Tipo: explainer / catálogo, 16:9 (YouTube, web, presentaciones).

## 2. Elementos y datos
- Cifra única: cantidad de presets que aparecen (`PRESETS_EN_VIDEO`, se calcula del código, no se teclea).
- Material real: salida real de `verify` (styleframe Trabajo), grabación real de la demo en el teléfono 3D,
  renders de Blender y datamosh hechos en servidor-casa.
- Los datos de las escenas de muestra (BarRace, UnitGrid, MapTrace) son **ilustrativos** del preset, no estadísticas.

## 3. Movimiento por viñetas
| Bloque | Compases (60 f) | Qué pasa | Sonido |
|---|---|---|---|
| Intro | 3 | "MASTER MOTION" se descifra (ScrambleResolve), golpe ImpactFrame en el compás 2, sube la frase | hit en el impacto |
| Capítulo ×6 | 1 c/u | Número en acento, título con máscara, línea explicativa | whoosh corto |
| Clips | 1–2 c/u | Cada preset en su mejor momento (el still de control cae en la segunda mitad), etiqueta arriba a la izquierda: capítulo · nombre · qué hace | música sola |
| Control | 3 | Terminal con `verify` real; placa "Nada sale sin verify en verde" | click |
| Cierre | 4 | LogoSting y créditos de stack; hold final quieto | — |

Cortes secos en compás (la variedad la ponen las escenas; las transiciones viven solo en su capítulo).

## 4. Estilo y género
Estilo base: **cinética suiza** (kb/13 estilo 1) para tarjetas y etiquetas, sobre la paleta de la marca; cada clip
conserva el estilo de su preset (riso, dither, editorial, anime, clay…). Género explainer: densidad media, un
cambio de estado por compás.

## 5. Texto literal
- Intro: "estudio-motion · MIT" / "MASTER MOTION" / "Un estudio de motion graphics hecho en código. N presets con criterio de motion designer."
- Capítulos: "Tipografía · Texto con curvas de autor, no presets de pack." / "Retención · Lo que sostiene a alguien mirando un reel." /
  "Datos · Un dato por plano, con escala real." / "Texturas · Estilos de impresión, papel y película." /
  "Forma y 3D · Morph, cámara y Blender en el servidor." / "Transiciones · Pocas por pieza, cada una con motivo."
- Control: "Nada sale sin verify en verde." / "Tipos, linter anti-look-IA y auditoría de cada cuadro."
- Cierre: "Master Motion" / "Motion con criterio" / "Remotion · Blender · ffmpeg · El Master IA"

## Música
ACE-Step 1.5 en servidor-casa, instrumental a 120 BPM (compás = 60 f), duración = la de la pieza.
