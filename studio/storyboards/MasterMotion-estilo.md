# Style card · Master Motion v2 ("la herramienta trabajando")

Estado: **para aprobar (puerta de estilo)** junto con los styleframes de `studio/out/estilo/`.

## Por qué cambia
La v1 era una sucesión de titulares gigantes sobre fondo oscuro (AI-49 a AI-53): se veía igual que todo el motion
hecho con IA. Las tres referencias medidas hacen lo contrario.

## Referencias medidas (2026-11-07, `/srv/data/master-motion-refs/estilo-demo/`)

| Referencia | Duración | Qué se toma | Qué no se toma |
|---|---|---|---|
| Linear · Introducing Linear Agent (`mRql2VJ99gM`) | 55 s | La interfaz real como protagonista, inclinada en perspectiva (plano bajo, 20–35°), desenfoque de profundidad, cámara que se desliza por la UI, cero titulares, logo chico al final | Su interfaz y su marca |
| Raycast · New Raycast. Coming 2026 (`Mi173xGb0ZA`) | 39 s | Fondo físico: satén o metal negro con reflejos rasantes; primerísimo plano de la UI; textos de cierre diminutos en mono con mayúsculas espaciadas ("NEW · AI CHAT") | Los emojis y su producto |
| Teenage Engineering · introducing OP-1 field (`Fab7sp30pg0`) | 28 s | Macro del objeto real, mucho espacio negativo, frases cortas en minúscula y tamaño chico, ritmo calmo y seguro | El ciclorama claro (lo usamos solo en un contraste) |

## Idea visual
Master Motion trabajando de verdad: la terminal real con `verify` en verde, Remotion Studio con la línea de tiempo,
Blender renderizando, After Effects armando la composición por MCP, la DB de sonidos. Todo eso como **pantallas
físicas en un set**: inclinadas, con profundidad de campo, sobre un satén negro-verdoso con luz lima rasante. El panda
3D de El Master aparece al final, sobre un pedestal, con luz real.

## Sistema
- **Paleta:** satén grafito `#0B0F09` con reflejo lima `#A3E635` solo en la luz (no en bloques); la UI conserva sus
  colores reales. Un respiro claro (gris cálido `#E9E7E1`) en una escena para romper el oscuro.
- **Tipografía:** sin titulares. Textos de 2 a 5 palabras, Space Grotesk 500 en minúscula, 28–36 u, o JetBrains Mono en
  mayúsculas espaciadas 22–26 u para rótulos. Siempre chico y con aire.
- **Materiales reales:** capturas reales de la herramienta (o la salida real de sus comandos), renders de Blender con luz
  (satén, panda, teléfono), stills reales de las piezas.
- **Cámara:** planos inclinados que se deslizan (glide), rack focus de un elemento a otro, macro. Nada estático.
- **Layouts:** cada escena con un héroe distinto (terminal, timeline, render 3D, AE, sonido, panda); contraste de escala
  entre macro y plano general.
- **Sonido:** música 1 (ACE-Step) + paleta; teclado real en la terminal, un hit en el panda.

## Styleframes (los aprueba la persona)
1. **El trabajo:** la terminal con la salida real de `verify`, inclinada sobre el satén, foco en "todo en verde".
2. **El estudio:** stills reales (hoja de storyboard, cuadro de After Effects, render de Blender) flotando en
   profundidad, con rack focus.
3. **El cierre:** el panda 3D sobre un pedestal de grafito, con luz lima rasante y "master motion" en chico.
