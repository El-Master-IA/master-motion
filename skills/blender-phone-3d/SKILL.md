---
name: blender-phone-3d
description: Renderiza en Blender (EEVEE, headless, por script) un iPhone 15 Pro procedural de titanio que gira en un estudio negro con luz de borde de marca, muestra las capturas reales de la app como pantalla (con scroll), vuela la cámara por varias pantallas y termina sacando el ícono de la app sobre un anillo holográfico. Úsala para el acto 1 de un reel de app, intros 3D de producto digital o "video 3D de la app en un celular".
---

# iPhone 3D con la app en Blender

Scripts: [prep_textures.py](scripts/prep_textures.py) → [phone_scene.py](scripts/phone_scene.py) → [frames2mp4.sh](scripts/frames2mp4.sh). Resultado de referencia: [sheet_15.example.jpg](references/sheet_15.example.jpg) (hoja de contactos del reel Feria Effix).

Todo lo propio de la app sale de `video.config.json`: `brand.primary/soft` (luces de borde y estudio), `brand.glowLinear` (holograma), `brand.icon` (tarjeta que sale de la pantalla), `phone.engrave` (grabado en la espalda), `phone.screens` (5 ids en orden de aparición; la de 15 s usa las 3 primeras) y `phone.layout` (medidas de la UI, ver skill `app-screenshots`).

## Pasos (desde la raíz del repo de la app)

```bash
BL="C:/Program Files/Blender Foundation/Blender 5.2/blender.exe"
SK=<ruta-skill>/scripts

# 0) Capturas: app-screenshots con las rutas de phone.screens (necesita <id>.png y <id>-full.png)
# 1) Texturas: barra de estado iOS + header fijo, nav inferior y página completa sin el nav horneado
python -I $SK/prep_textures.py
# 2) Pruebas rápidas: fotogramas sueltos a media resolución -> <out>/blender/tests/v15_XXXX.png
"$BL" -b --factory-startup --python $SK/phone_scene.py -- --version 15 --test 1,46,91,121,166 --pct 50 --samples 16
# 3) Render final (en segundo plano: ~15 min la de 15 s, ~32 min la de 30 s)
"$BL" -b --factory-startup --python $SK/phone_scene.py -- --version 15 --render --save > tools/video/blender/render15.log 2>&1
# 4) MP4 + hoja de contactos
bash $SK/frames2mp4.sh tools/video/blender 15
```

Ver cada prueba con Read antes del render final. Fotogramas útiles para revisar (15 s): 1 (espalda), 46 (giro), 91 (pantalla de frente), 121 (vuelo), 166 (holograma). En la de 30 s: 1, 76, 151, 196, 241, 286, 331, 376.

## Cómo está construido (para modificarlo)

- **Unidades**: 1 = 100 mm. Teléfono 0,706 × 1,466 × 0,0825. Pantalla exactamente 1179:2556 con UV planar sobre su caja: la captura nunca se estira.
- **Pantalla = 3 texturas en un solo material** (`screen_material`): barra de estado + header fijos arriba, página con un nodo `scroll` animable en medio, nav fija abajo. Es emisiva (1,12), no recibe luces de estudio (light linking) para que no salgan rayas quemadas sobre la UI, pero sí refleja el mundo.
- **Animación por guion** (`plan()`): cada canal es una spline de Hermite con llaves `(t, valor, "stop"|"auto")`; "stop" frena, "auto" pasa de largo (Catmull-Rom). Fase 1: cámara en mundo y teléfono girando. A los `T["switch"]` s la cámara pasa a coordenadas **locales del teléfono** para volar rozando la pantalla. Todo se hornea fotograma a fotograma con interpolación lineal (y constante para `hide_render`).
- **Cambio de pantalla**: una malla por captura; se alternan con `hide_render` en los tiempos de `T["screens"]`. El scroll de cada pantalla está en `T["scroll"]` (px de la textura).
- **Holograma** (`build_holo`): 4 anillos toroidales emisivos, disco radial, haz que se desvanece y la tarjeta del ícono que sube girando; pulsan cada 0,5 s (el golpe de la música).
- **Look**: EEVEE con raytracing por pantalla, motion blur 0,5, DOF por distancia al objetivo, transformada Khronos PBR Neutral (o AgX), compositor con bloom (umbral 1,2) y leve aberración cromática. El fondo de cámara es negro puro con un halo de marca pegado a la cámara (telón).

## Ajustes típicos

| Quiero… | Cambiar |
|---|---|
| Otro BPM | Tiempos de `plan()` y el pulso `% 0.5` del holograma |
| Más/menos pantallas | `T["screens"]`, `T["scroll"]` y las llaves de `cam_local` de la versión 30 |
| Más rápido para probar | `--pct 50 --samples 16` (el final con 64) |
| Teléfono claro | Material `Titanium` (`principled(...)`) y luces `Rim*` |
| Horizontal 16:9 | `resolution_x/y` en `setup_render` y `sensor_fit` de la cámara |

## Problemas ya resueltos (no repetir)

- **Blender 5 cambió las acciones**: `action.fcurves` ya no existe en acciones con capas; `_fcurves()` recorre `layers → strips → channelbags`. Usar esa función si se agregan curvas.
- **Rayas blancas sobre la UI**: las luces de área reflejaban en la pantalla emisiva → `exclude_screens_from_lights()` (light linking).
- **Captura estirada**: la pantalla debe medir exactamente la proporción de la captura y llevar UV planar; no usar `smart_project`.
- **Saltos de giro**: los cuaterniones se fuerzan al mismo hemisferio fotograma a fotograma (`q.dot(prev) < 0 → negate`).
- **Texturas > 4096 px** se cortan (`MAX_PAGE`): el scroll máximo útil es ~1500 px.
- Fuente del grabado: `C:/Windows/Fonts/seguisb.ttf`; fuera de Windows cae a la fuente por defecto.
