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

## Comandos

```bash
cd studio && npm install
npx tsc --noEmit
npx remotion studio
npx remotion render src/index.ts Demo-landscape out/demo.mp4
```

## Estado

v0.0.1: scaffold. Lo que sigue (KB, presets, linter anti-look-IA, Blender headless) está en `masterplan/`.
