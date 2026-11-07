# Estudio Motion

Estudio propio de motion graphics para hacer videos con acabado de After Effects o de un motion designer profesional, sin la cara de "esto lo hizo una IA".

Une tres cosas que ya existían:

| Origen | Qué trae | Dónde quedó |
|---|---|---|
| [motion-architect](https://github.com/Hainrixz/motion-architect) (MIT, Enrique Rocha) | Estudio Remotion 4, skill de flujo (intake → storyboard → render), análisis de videos de referencia, criterio de animación | `studio/`, `skills/motion-architect/`, `agents/`, `commands/` |
| app-video-studio 1.5.0 (Alexander Cast) | Blender 3D (iPhone, MacBook, Effibot), tipografía cinética con HyperFrames, voz y subtítulos, montaje con ffmpeg | `skills/blender-*`, `skills/kinetic-type`, `skills/video-*`, `skills/tutorial-*`, `skills/app-*` |
| VSL Ecom Travel (HyperFrames) | Composición HyperFrames real, de punta a punta | `examples/hyperframes-vsl/` |

## Estructura

```
kb/          base de conocimiento de motion (principios, curvas, tiempos, AE, Blender, anti-look-IA)
studio/      Remotion: composiciones, componentes y presets
skills/      skills de Claude Code (flujo, Blender, HyperFrames, montaje)
blender/     guía del pipeline 3D (los scripts viven en skills/blender-*/scripts)
examples/    proyectos de referencia
masterplan/  plan, relevos y evidencia de cada ola
```

## Dónde corre cada cosa

- **Renders y Blender:** en servidor-casa (`/srv/data/repos/estudio-motion`), con la RTX 4060 Ti.
- **Autoría y revisión:** en el PC, con un clon de este repo.

## Presets (studio/src/components/presets)

| Texto | Datos y UI | Cámara y espacio | Capas y transiciones |
|---|---|---|---|
| MaskTitle · CharCascade · WordRotator · MarkerHighlight · KaraokeCaption | CountUp · LowerThird · LineDraw · DepthCards | CameraRig · Parallax · SplitReveal | BlenderLayer · LottieLayer · GlitchHit · Look · whip · zoomThrough · maskWipe |

Cada preset tiene una escena de muestra (`Preset-<Id>-landscape`) y saca sus valores de `kb/`. Todos usan el kit de `studio/src/lib/motion.ts` (curvas con nombre, springs, stagger).

## Comandos

```bash
cd studio && npm install
cd .. && node scripts/verify.mjs          # checklist de cierre: tipos, linter, pruebas, KB y auditoría dinámica
node scripts/verify.mjs --fast            # lo mismo sin la auditoría que renderiza
node scripts/lint-motion.mjs              # linter estático anti-look-IA (incluye F-01, fuentes cargadas)
node scripts/motion-audit.mjs --comp <Id>-<formato> --genre explainer
                                          # auditoría dinámica: stagger, duraciones, ritmo, densidad y sonido
node scripts/stills.mjs                   # un still por preset (en servidor-casa)
node scripts/stills.mjs --storyboard <Id> # hoja de storyboard desde studio/storyboards/<Id>.json
node scripts/stills.mjs --comp <Id>-<formato> --at 0.5,2,3.5
node scripts/stills.mjs --loop <Id>       # el bucle cierra (primer y último cuadro iguales)
scripts/master.sh out/pieza.mp4 [--audio original.wav]   # −14 LUFS, −1 dBTP y reporte (en servidor-casa)
cd studio && npx remotion studio
```

En las composiciones: `cue(words, "palabra")` (studio/src/lib/cues.ts) para sincronizar con la voz y `sfx(frame, rol, cuadro)` para marcar sonidos.

## Estado

v0.0.1 scaffold · ramas `feat/presets-linter` (presets y linter), `feat/referentes` (16 referentes) y `feat/p1-flujo` (auditoría dinámica, stills, master, skill): KB (13 archivos), 20 presets, linter, Blender headless en el servidor. Falta: demo de 20 s y tag v0.1.0.
