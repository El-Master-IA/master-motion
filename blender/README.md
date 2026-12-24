# Pipeline 3D con Blender

Los scripts están dentro de cada skill:

| Skill | Scripts |
|---|---|
| `skills/blender-phone-3d` | `phone_scene.py`, `prep_textures.py`, `frames2mp4.sh` |
| `skills/blender-macbook-3d` | `laptop_scene.py`, `prep_laptop.py` |

Flujo: Blender headless en la máquina con GPU (Cycles en GPU) → PNG RGBA o ProRes 4444 con alfa → capa en Remotion con `<OffthreadVideo>`.
