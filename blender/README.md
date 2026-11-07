# Pipeline 3D con Blender

Los scripts están dentro de cada skill:

| Skill | Scripts |
|---|---|
| `skills/blender-phone-3d` | `phone_scene.py`, `prep_textures.py`, `frames2mp4.sh` |
| `skills/blender-macbook-3d` | `laptop_scene.py`, `prep_laptop.py` |
| `skills/blender-effibot-3d` | `effibot_scene.py`, `effibot_glb.py`, `clean_alpha.py` |

Flujo: Blender headless en servidor-casa (Cycles en GPU) → PNG RGBA o ProRes 4444 con alfa → capa en Remotion con `<OffthreadVideo>`.

Pendiente: Blender 5.x instalado en el servidor y probado con OptiX.
