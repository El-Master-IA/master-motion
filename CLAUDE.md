# Master Motion

Estudio de motion graphics: Remotion (`studio/`), Blender (`skills/blender-*`),
HyperFrames (`skills/kinetic-type`), After Effects por MCP y la base de conocimiento en `kb/`.

- Toda pieza pasa por la skill `master-motion`: preflight → brief (puerta 1) → referencias medidas → storyboard
  (puerta 2) → build → control → entrega (puerta 3).
- Antes de animar, `kb/10-anti-look-ia.md`. El objetivo es acabado de motion designer: nada de easing lineal, todo
  entrando a la vez, glow neón, degradado morado-azul ni texto centrado por defecto.
- Marca en `studio/src/marca/marca.json`: se cambia con `/mm-marca` o `node scripts/marca.mjs`, nunca en el código de una
  plantilla. Si dice «Tu Marca», la persona aún no puso la suya: ofrécele hacerlo.
- Kit en `studio/src/lib/motion.ts`, presets en `studio/src/components/presets/`,
  piezas en `studio/src/compositions/` registradas en `compositions/index.ts`.
- Antes de mostrar o entregar: `node scripts/verify.mjs` en verde.
- **«La máquina con GPU»** es este equipo, salvo que `MASTER_MOTION_HOST` apunte a otro: ahí `bash scripts/en-gpu.sh '<comando>'`
  lo manda por ssh. Renders cortos y stills funcionan sin GPU; Blender, Whisper y música (ACE-Step) son opcionales.
- Las salidas van a `studio/out/` (fuera de git).
- El repo es MIT (`LICENSE`). Lo de terceros que se agregue va con su licencia en `CREDITOS.md`.
