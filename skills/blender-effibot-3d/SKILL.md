---
name: blender-effibot-3d
description: Pone en video a EffiBot, la mascota de Effi (robot blanco con visor negro, ojos cian, audífonos azules y celular), en 3D con Blender y fondo transparente para montarlo sobre la MacBook, el iPhone o cualquier video. Dos versiones - la fiel (modelo GLB generado con Magnific desde la imagen oficial) y la articulada (procedural, saluda con el brazo y parpadea). Úsala cuando pidan "EffiBot", "la mascota", "el robot de Effi", "que el bot hable/presente" o un personaje que acompañe los videos de Effi.
---

# EffiBot 3D

Dos caminos, mismo estudio (luces, render y globo de chat):

| Versión | Script | Fidelidad | Qué se puede animar |
|---|---|---|---|
| **Fiel** (por defecto) | [effibot_glb.py](scripts/effibot_glb.py) | Igual a la imagen oficial | Todo el cuerpo: aparece con rebote, flota, gira, se inclina; ojos que laten al hablar; globo con puntos |
| Articulada | [effibot_scene.py](scripts/effibot_scene.py) | Parecido, no idéntico | Además: saluda con el brazo, parpadea, la boca se abre al hablar |

Usar la fiel siempre que el personaje sea protagonista. La articulada solo si el guion pide gestos de brazos o parpadeo y la diferencia de diseño no importa.

## Modelo fiel con Magnific (una sola vez por proyecto)

Ya generado para Effi: `tools/video/effibot/effibot.glb` (tripo-v31, textura detallada, 190 k caras, oct 2026). Para regenerarlo o hacer otra mascota:

1. Imagen oficial con fondo transparente en `_fuentes/` (la de Effi: `effibot.png`, de efficommerce).
2. **Quitar todo lo que no sea el personaje** (globo de chat, textos, sombras) y centrarlo en un lienzo cuadrado: si va en la imagen, Magnific lo funde con el cuerpo. Ver `_fuentes/effibot-solo.png`.
3. Subir: `creations_request_upload` (image/png) → PUT de los bytes con curl → `creations_finalize_upload`.
4. `models3d_generate` con `model: "tripo-v31"`, `textureQuality: "detailed"`, `faceLimit: 200000` (1.160 créditos; avisar al usuario el costo antes). Esperar con `creations_wait` (~3 min) y descargar el `.glb`.
5. Revisar 4 vistas antes de usarlo. Tripo entrega el frente mirando a **+X**: `--yaw -90` lo pone a cámara.

## Render

```bash
BL="C:/Program Files/Blender Foundation/Blender 5.2/blender.exe"
SK=<ruta-skill>/scripts
# pruebas sobre negro (revisar con Read)
"$BL" -b --factory-startup --python $SK/effibot_glb.py -- --glb tools/video/effibot/effibot.glb --test 15,90,150 --pct 50 --samples 16 --opaque
# animación con fondo transparente -> <out>/blender/outBotGLB/####.png (RGBA)
"$BL" -b --factory-startup --python $SK/effibot_glb.py -- --glb tools/video/effibot/effibot.glb --render
python -I $SK/clean_alpha.py tools/video/blender/outBotGLB          # obligatorio, ver abajo
ffmpeg -framerate 30 -i tools/video/blender/outBotGLB/%04d.png -c:v prores_ks -profile:v 4444 -pix_fmt yuva444p10le effibot_alpha.mov
```

Formatos: `--aspect 1x1` (1440², por defecto), `9x16`, `16x9`. Colores en `video.config.json` → `"bot": {"blue": "#1d9bf0", "eyes": "#25e8dc", "white": "#f2f4f7"}` (los usa la versión articulada y el globo).

## Guion "saludo" (6 s, golpe cada 0,5 s)

| t (s) | Fiel | Articulada |
|---|---|---|
| 0–0,7 | Aparece desde abajo con rebote, llega girado | Igual |
| 0,7–2,4 | Se planta de 3/4 y flota | Saluda con el brazo libre; parpadea a 1,7 s |
| 2,0–2,5 | Sale el globo de chat con rebote y gira la cabeza hacia él | Igual |
| 2,4–5,2 | "Habla": los ojos laten con las sílabas, asiente; los puntos saltan en secuencia | Además la boca se abre; parpadea a 4,3 s |
| 5,2–6 | Vuelve a reposo | Igual |

Otra animación = otra función `pose_*` (articulada: `ANIMS`) o `pose()` en la fiel.

## Montaje

- Sobre la MacBook (`blender-macbook-3d`): el plano final deja la laptop a la derecha y aire a la izquierda para EffiBot (ver `tests/combo_laptop_bot.jpg`).
- En Remotion/HyperFrames: usar el `.mov` ProRes 4444 o la secuencia PNG con alfa.

## Problemas ya resueltos (no repetir)

- **Manchas blancas alrededor del robot**: EEVEE deja color basura donde alfa = 0 y los editores que premultiplican lo muestran. `clean_alpha.py` pone RGB = 0 ahí; el bloom va solo con `--opaque`.
- **Globo fundido al cuerpo en el GLB**: quitarlo de la imagen antes de Magnific y hacerlo aparte (`build_bubble`).
- **El GLB llega mate**: `gloss()` sube el brillo y el barniz; los ojos y la sonrisa brillan por máscara de color sobre la textura (G alto frente a R y cercano a B: cian sí, azul del cuerpo y blanco no).
- **Reflejos cuadrados en el visor** (articulada): luces de disco y el visor excluido de la principal y el relleno.
