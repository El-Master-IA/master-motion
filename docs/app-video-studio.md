# app-video-studio

Plugin de Claude Code para producir videos de una app (reel 3D de 15/30 s y tutorial narrado), sacado del reel y el tutorial de la app Feria Effix 2026 (`D:\Github\app_feria_effix\tools\reel` y `tools\tutorial`, octubre 2026).

| Skill | Para qué |
|---|---|
| `video-director` | Punto de entrada: preguntas, guion con tiempos musicales, `video.config.json`, reglas de veracidad, orden de trabajo |
| `app-screenshots` | Capturas de todas las pantallas en celular (1179×2556) o computador (3024×1964, `--device laptop`), con sesión, datos de ejemplo y página completa |
| `app-flow-recorder` | Grabación nítida de recorridos (screencast CDP) con toques registrados, en celular o computador |
| `blender-phone-3d` | iPhone 15 Pro procedural en Blender 5 con las capturas en pantalla, vuelo de cámara y holograma |
| `blender-macbook-3d` | MacBook Pro 14" procedural en Blender 5: llega cerrada, abre la tapa, enciende con la app web y vuela por la UI (16:9 o 9:16) |
| `blender-effibot-3d` | EffiBot (mascota de Effi) en 3D con fondo transparente: modelo fiel generado con Magnific o versión articulada que saluda |
| `kinetic-type` | Tipografía cinética y cierre con logo en HyperFrames + GSAP |
| `tutorial-voice-captions` | Voz (ElevenLabs), subtítulos palabra a palabra y escenas del tutorial |
| `video-assembly` | Montaje ffmpeg: música + efectos en los golpes, ducking, -14 LUFS, cápsulas |

## Instalar

En una terminal `claude` interactiva:

```
/plugin marketplace add C:/Users/avata/claude-plugins
/plugin install app-video-studio@alexander-local
```

## Usar

En el repo de la app: «Hazme un reel 3D de la app» o `/app-video-studio:video-director`.

Celular o computador: «hazlo en el celular», «en el computador» o «en los dos»; por comando, `--device phone|laptop` en capturas y grabaciones.

Requisitos: Node 20+, `@playwright/test` + Chrome, Python 3 + Pillow, Blender 5.x, ffmpeg, `hyperframes` (npm).
