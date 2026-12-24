---
name: app-flow-recorder
description: Graba recorridos de una app web en formato iPhone o computador (--device phone|laptop; screencast de Chrome nítido) con toques, escritura y scroll guionados, y registra dónde se tocó para dibujar el indicador de toque en el video. Úsala para tutoriales, demos de funciones, cápsulas por módulo o cualquier video que muestre "cómo se usa" la app.
---

# Grabación de flujos de la app

Motor: [record.mjs](scripts/record.mjs). Flujos de ejemplo: [flows.example.mjs](assets/flows.example.mjs). Conversión a MP4: [frames2mp4.sh](scripts/frames2mp4.sh). Usa el mismo `video.config.json` y las mismas utilidades de `app-screenshots` (login, cerrar avisos, datos de ejemplo).

## Por qué screencast y no `recordVideo` de Playwright

`recordVideo` sale borroso (comprime a 1x). El screencast de CDP entrega JPEG a 1179×2556 con su marca de tiempo real; `frames2mp4.sh` respeta esas duraciones y saca 30 fps constantes.

## Pasos

1. Copiar `flows.example.mjs` a `<out>/flows.mjs`. Una función por sección del guion del tutorial; el nombre de la función = nombre del clip.
2. En cada flujo: `newPage(true|false)` (con o sin sesión) → `go(page, ruta)` → `r = recorder(page, nombre)` → `r.start()` → acciones → `r.stop()` → `page.close()` (solo la pestaña).
3. Grabar (desde la raíz del repo, app corriendo):
   ```bash
   node <ruta-skill>/scripts/record.mjs tools/video/flows.mjs            # todas
   node <ruta-skill>/scripts/record.mjs tools/video/flows.mjs agenda,mapa # algunas
   bash <ruta-skill>/scripts/frames2mp4.sh tools/video/rec               # MP4 + sheet.jpg
   ```
4. Revisar `rec/<sección>/sheet.jpg` (Read) y la duración que imprime. Si sale "FALLO <sección>", corregir el selector y regrabar solo esa.

## Acciones del recorder

| Acción | Uso |
|---|---|
| `r.tap(locator, etiqueta)` | Toca y guarda la posición (0..1) en `taps.json` |
| `r.type(locator, texto)` | Toca el campo y escribe a 55 ms por tecla |
| `r.scroll(px)` | Scroll suave sobre el contenedor que de verdad hace scroll |
| `r.reveal(locator)` | Centra un elemento con scroll suave |
| `r.hold(ms)` | Pausa (deja respirar cada pantalla 0,9–2,5 s) |
| `r.polish()` | Reaplica datos de ejemplo tras navegar a otra página |

## Reglas que salieron de la práctica

- Grabar **de más** (pausas largas): la velocidad se ajusta después por tramo en `spec.json` (`rate`) para calzar con la voz. Es más fácil acelerar que inventar tiempo.
- Pantallas de detalle: visitarlas una vez **antes** de `r.start()` para que la segunda carga salga sin spinner.
- Selectores por texto, rol o `aria-label`; las clases CSS cambian.
- Nunca enviar formularios reales (registro, pagos, mensajes, publicar). Llenar, mostrar y cerrar.
- Mapas 3D/WebGL: `--use-angle=d3d11` y GPU ya van en los flags; esperar 4 s extra antes de grabar.
- Geolocalización y notificaciones se conceden en el contexto (`app.geolocation`) para que no salgan diálogos del navegador.

## Celular o computador

`--device laptop` graba la versión de escritorio a 3024×1964 en `rec/laptop/<sección>/` (por defecto `phone`, 1179×2556 en `rec/<sección>/`). Los toques se guardan igual (x, y de 0 a 1). La escena del tutorial (`tutorial-voice-captions`) hoy enmarca la grabación en un iPhone: para tutoriales de escritorio, usar la grabación a pantalla completa o dentro de la MacBook 3D.

Con `--manual-login` usa la misma sesión manual de `app-screenshots` (`<out>/.chrome-profile`): todas las secciones se graban como pestañas de ese navegador ya autenticado.

## Lecciones de grabar software de gestión

- Esperar la respuesta del servidor antes de cerrar la pestaña: cerrar con «Procesando…» en pantalla corta la creación.
- Si un botón no tiene nombre accesible, `getByRole` no lo encuentra: usar su id.
- Selectores Chosen (jQuery): `r.tap('#<id>_chosen .chosen-single')`, escribir para filtrar y Enter.
- Chats con IA: esperar a que el texto de la zona de mensajes deje de cambiar unos segundos (las clases de «cargando» no son fiables) y preferir preguntas cuya respuesta no traiga nombres de personas.
