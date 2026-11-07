---
name: app-screenshots
description: Saca capturas limpias de todas las pantallas de una app web en formato iPhone (393×852 @3x = 1179×2556) o computador (MacBook 1512×982 @2x = 3024×1964), con sesión iniciada, avisos cerrados, nombres de ejemplo y sin tarjetas vacías, más la versión de página completa para scroll. Úsala para texturas del iPhone 3D, mockups, carruseles, tutoriales en imagen o documentación ("saca pantallazos de la app", "capturas de todas las pantallas").
---

# Capturas de la app

Script: [capture.mjs](scripts/capture.mjs) (+ utilidades en [lib.mjs](scripts/lib.mjs), que también usa `app-flow-recorder`). Lee `video.config.json` (ver skill `video-director`).

## Requisitos

- App corriendo (`npm run dev`) o URL de staging en `app.baseUrl`.
- Playwright va instalado en la raíz del plugin (`npm install` en `plugins/app-video-studio/`, una sola vez): los scripts lo buscan junto a ellos, no en el repo de la app. Usa el Chrome instalado (`app.chrome`); si no existe, el Chromium de Playwright (`npx playwright install chromium`).
- Sesión, dos formas:
  - **Manual (recomendada, `--manual-login`)**: se abre Chrome visible en `app.login.path`, la persona inicia sesión a mano y la captura sigue sola. La sesión queda en `<out>/.chrome-profile` (no subirla a git) y las siguientes corridas entran directo si `app.homePath` responde. Claude nunca escribe la contraseña.
  - Automática: `app.login.email` en el config y la contraseña en `.env.local` bajo `app.login.passwordEnv`, solo para apps propias en desarrollo. Nunca escribir la contraseña en el config, en el chat ni en logs.

## Uso

Desde la raíz del repo de la app:

```bash
node <ruta-skill>/scripts/capture.mjs                       # rutas de cfg.routes
node <ruta-skill>/scripts/capture.mjs --routes inicio,perfil # solo esas
node <ruta-skill>/scripts/capture.mjs --no-login --routes registro,ingresar
```

Salida en `<out>/screens/`: `<ruta>.png` (lo que se ve en el teléfono) y `<ruta>-full.png` (página completa, para el scroll dentro del iPhone 3D).

### Celular o computador

`--device phone|laptop` (o `"device"` en el config; por defecto `phone`):

| Dispositivo | Viewport | Captura | Carpeta | La usa |
|---|---|---|---|---|
| `phone` | 393×852 @3x, móvil táctil | 1179×2556 | `screens/` | blender-phone-3d |
| `laptop` | 1512×982 @2x, escritorio | 3024×1964 | `screens/laptop/` | blender-macbook-3d |

```bash
node <ruta-skill>/scripts/capture.mjs --device laptop --routes dashboard,facturacion
```
Las medidas se cambian en `app.viewports` (el antiguo `app.viewport` sigue valiendo para phone). Para el computador la app se ve en su versión de escritorio: revisar que no salga la vista móvil.

## Qué hace para que se vean "de catálogo"

- Viewport móvil real (`isMobile`, `hasTouch`, escala 3, tema oscuro/claro según `colorScheme`).
- Cierra cookies con la opción más privada y avisos (`dismissText`, `dismissButtons`).
- Reemplaza textos de la cuenta dev por datos de ejemplo (`replaceText`, sin mayúsculas/minúsculas) y valores de inputs (`replaceInputs`).
- Oculta tarjetas sin imagen cargada o con menos de `minLines` líneas en las rutas de `hideEmptyCards` (grillas de expositores, speakers…).
- Espera 2,5 s por ruta para que carguen imágenes y animaciones.

## Limpieza de la pantalla (config `app`)

- `hideSelectors`: elementos que no deben salir (banners de la cuenta, tooltips que tapan campos, contadores de prueba gratuita). Ej. Effi: `[".alert-verificacion", ".tooltip", "#usoMes", "#avisoUso"]`.
- `replaceText`: datos reales → datos de ejemplo. Se aplica también a lo que llega después (respuestas de un chat, tablas que cargan solas) en el mismo instante en que aparece, para que ningún fotograma muestre el dato real. Cuidado con tildes y mayúsculas: «Andrea Gómez» y «ANDREA GOMEZ» son dos entradas.
- `setup`: preferencias de la cuenta que se ponen tras iniciar sesión, p. ej. el tema oscuro: `[{"unless": "body.tema-dark", "click": "#tema_light_dark"}]`.
- `hideScrollbars` (por defecto true).

Al cambiar de usuario: borrar `<out>/.chrome-profile` y volver a correr con `--manual-login`.

## Revisión obligatoria

Abrir cada PNG (Read) antes de usarlo: sin spinners, sin "Cargando…", sin datos personales reales, sin funciones que no estén activas en producción, sin avisos encima. Si algo falla, ajustar el config (más espera, otro texto a cerrar, otro reemplazo) y repetir solo esa ruta.

## Medidas para el iPhone 3D

Sobre `<pantalla-principal>.png` medir en px (de la captura de 1179×2556):
- `phone.layout.header`: alto del header fijo de la app (0 si no hay).
- `phone.layout.navTop`: fila donde empieza la barra de navegación inferior (2556 si no hay).
`statusBar` (162) es la barra de estado de iOS que se dibuja encima; no se mide.
Truco: `python -I -c "from PIL import Image; im=Image.open('tools/video/screens/inicio.png'); print([im.getpixel((30,y)) for y in range(2280,2340,4)])"` para ver dónde cambia el color.
