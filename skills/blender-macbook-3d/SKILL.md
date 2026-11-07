---
name: blender-macbook-3d
description: Renderiza en Blender (EEVEE, headless, por script) una MacBook Pro 14" procedural que llega cerrada girando, abre la tapa, enciende la pantalla con las capturas reales de una app web y la cámara vuela por la UI hasta un plano final. Úsala para videos de software de escritorio/web (ERP, SaaS, dashboards), "video 3D de la app en un portátil/Mac/laptop", o como acto 1 horizontal de un reel. Hermana de blender-phone-3d (mismo estudio y mismas curvas).
---

# MacBook 3D con la app en Blender

Scripts: [prep_laptop.py](scripts/prep_laptop.py) → [laptop_scene.py](scripts/laptop_scene.py). Primer uso: Effi ERP (oct 2026), captura de prueba de effi.com.co.

Todo lo propio de la app sale de `video.config.json`: `brand.primary/soft` (luces de borde y halo del fondo) y el bloque `laptop`:

```json
"laptop": {
  "screens": ["dashboard", "facturacion"],   // ids en orden; usa hasta 2 en la versión de 8 s
  "appName": "Effi ERP",                     // texto de la barra de menú de macOS
  "menuBar": 74,                             // alto en px (37 pt @2x); 0 = sin barra
  "menus": ["Archivo", "Editar", "Ver", "Ventana", "Ayuda"],
  "clock": "Jue 22 oct  9:41",
  "finish": "silver",                        // o "space-black"
  "engrave": "Effi",                         // texto grabado en la tapa ("" = nada)
  "openAngle": 112,
  "scroll": 1300                             // px que baja la primera pantalla durante el vuelo
}
```

No poner logos de Apple ni "MacBook Pro" en el modelo ni en la barra: el aparato es genérico y la marca es la de la app.

## Pasos (desde la carpeta del proyecto)

```bash
BL="C:/Program Files/Blender Foundation/Blender 5.2/blender.exe"
SK=<ruta-skill>/scripts

# 0) Capturas a la medida del panel: viewport 1512x982 @2x = 3024x1964 (y opcional -full a 3024 de ancho)
#    Con app-screenshots (viewport 1512x982, scale 2) o, para páginas públicas, Chrome headless:
#    chrome --headless=new --hide-scrollbars --force-device-scale-factor=2 --window-size=1512,982 --screenshot=<out>/screens/<id>.png URL
#    (la -full con --window-size=1512,4000)
# 1) Texturas: barra de menú + página (máx. 4096 px de alto)
python -I $SK/prep_laptop.py
# 2) Pruebas rápidas -> <out>/blender/tests/l8_XXXX.png
"$BL" -b --factory-startup --python $SK/laptop_scene.py -- --test 1,60,110,175,240 --pct 50 --samples 16
# 3) Render final (~1 s/fotograma al 50 %, ~8 s al 100 % con 48-64 muestras)
"$BL" -b --factory-startup --python $SK/laptop_scene.py -- --render > <out>/blender/renderL8.log 2>&1
#    vertical para Reels: agregar --aspect 9x16 (sale en outL8V/)
```

Ver cada prueba con Read antes del render final. Fotogramas útiles (8 s): 1 (cerrada lejos), 60 (cerrada de cerca, grabado), 90 (tapa abriendo), 110 (plano héroe encendido), 140-175 (vuelo por la UI), 240 (plano final).

## Guion de 8 s (`plan()`)

| t (s) | Qué pasa |
|---|---|
| 0–2.4 | Llega cerrada girando (yaw 205→334) y se acerca |
| 2.2–3.4 | Abre la tapa a `openAngle`; la pantalla enciende a 2.75–3.5 con un leve sobrebrillo |
| 3.4–4.2 | Plano héroe 3/4 |
| 4.2–6.4 | La cámara pasa a coords **del panel** y vuela por la UI; la página baja `scroll` px; a 5.3 s cambia a la 2.ª pantalla si hay |
| 6.4–8.0 | Se aleja al plano final (laptop entera, un poco a la derecha: deja aire para texto) |

## Cómo está construido (para modificarlo)

- **Unidades**: 1 = 100 mm. Base 3.126 × 2.212 × 0.105, tapa 2.17 × 0.05. Panel exactamente 3024:1964 con UV planar: la captura nunca se estira.
- **Tapa**: hija de `LidPivot` (bisagra en y = `HY`, cara superior de la base). En coords de la tapa la bisagra está en y = 0, la barbilla junto a ella y el notch en y = −LH. Ángulo 0 = cerrada; se abre rotando −ángulo en X.
- **Marco del panel** (`SCREEN_FRAME`): X derecha, Y arriba de la UI, Z sale del panel; (0,0,0) es el centro, ±1.51 × ±0.98. Las llaves de `cam_local` van en ese marco, igual que en el teléfono.
- **Pantalla = menubar fija + página con scroll** en un solo material (`screen_material`); nodos `scroll` y `power` animables. Emisiva, excluida de las luces de estudio (light linking).
- **Teclado** procedural: `KEY_ROWS` (anchos en unidades de tecla, 14.6 por fila), una sola malla para todas las teclas y otra para las rejillas de parlantes.
- **Look**: el mismo de phone_scene (EEVEE raytracing por pantalla, motion blur 0.5, DOF por distancia, Khronos PBR Neutral, bloom umbral 1.5, leve aberración). Halo del fondo con el color de marca.

## Ajustes típicos

| Quiero… | Cambiar |
|---|---|
| Otro acabado | `laptop.finish` (`silver` / `space-black`); material `Aluminium` |
| Más tiempo en la UI | Llaves 4.95–6.4 de `cam_local` y `T["end"]` |
| Ver otra zona de la página | `laptop.scroll` y los `target` del vuelo (y en el marco del panel: + arriba, − abajo) |
| Más rápido para probar | `--pct 50 --samples 16` |
| Vertical | `--aspect 9x16` (las distancias de cámara se multiplican por 1.75) |

## Problemas ya resueltos (no repetir)

- **Punto blanco quemado en el bisel izquierdo y reflejo en la barbilla**: el vidrio negro (`Glass`, coat 1.0) reflejaba las luces de área. Se excluye de las luces junto con el panel y el notch (`exclude_screens_from_lights`); la luz principal es grande (10) para que el aluminio no haga puntos.
- **Plano final cortado**: con lente 45 la cámara necesita z ≈ 9 en el marco del panel y el objetivo en y ≈ −0.6 para que entren pantalla y teclado.
- **Blender 5 y las acciones con capas**, **cuaterniones que saltan** y **texturas > 4096 px**: igual que en blender-phone-3d (`_fcurves`, `q.dot(prev) < 0 → negate`, `MAX_PAGE`).
