# Estudio Motion

Estudio de motion graphics: Remotion (`studio/`), Blender (`skills/blender-*`), HyperFrames (`examples/hyperframes-vsl/`, `skills/kinetic-type`) y la base de conocimiento en `kb/`.

- Antes de animar, lee `kb/` (sobre todo `kb/10-anti-look-ia.md` cuando exista). El objetivo es acabado de motion designer, no "hecho con IA": nada de easing lineal, fades uniformes, todo entrando a la vez, gradientes morado-azul ni Inter centrado por defecto.
- Para una animación o video, usa la skill `motion-architect` y su flujo: intake → referencias → marca → storyboard aprobado → build → stills → preview → render.
- Las composiciones viven en `studio/src/compositions/` y se registran en `studio/src/compositions/index.ts`. Marca en `studio/brand.json`, componentes en `studio/src/components/`, curvas y springs en `studio/src/lib/motion.ts`.
- Antes de renderizar: `cd studio && npx tsc --noEmit`.
- Renders largos y Blender corren en servidor-casa (GPU). Las salidas van a `studio/out/` (fuera de git).
- Para 3D: Blender renderiza PNG o ProRes 4444 con alfa y se compone en Remotion con `<OffthreadVideo>`.
