# Master Motion

Estudio de motion graphics de Alexander Cast (El Master IA): Remotion (`studio/`), Blender (`skills/blender-*`),
HyperFrames (`skills/kinetic-type`, `examples/hyperframes-vsl/`), After Effects por MCP y la base de conocimiento en `kb/`.

- Toda pieza pasa por la skill `master-motion`: preflight → brief (puerta 1) → referencias medidas → storyboard
  (puerta 2) → build → control → entrega (puerta 3).
- Antes de animar, `kb/10-anti-look-ia.md`. El objetivo es acabado de motion designer: nada de easing lineal, todo
  entrando a la vez, glow neón, degradado morado-azul ni texto centrado por defecto.
- Marca en `studio/src/marca/`, kit en `studio/src/lib/motion.ts`, presets en `studio/src/components/presets/`,
  piezas en `studio/src/compositions/` registradas en `compositions/index.ts`.
- Antes de mostrar o entregar: `node scripts/verify.mjs` en verde.
- Renders, Blender, Whisper, música (ACE-Step) y lotes de stills corren en servidor-casa (GPU); las salidas van a
  `studio/out/` (fuera de git).
- El repo es MIT a nombre de Alexander Cast. Lo de terceros que se agregue va con su licencia en `CREDITOS.md`.
