# AgenteIA · style card

**Idea visual:** dos soportes en un solo mundo. Arriba, una hoja de papel crema: lo que el chatbot hace cabe en
una línea recta y se anota con marcador. Abajo, la pizarra del taller: lo que el agente hace es una rueda dibujada
con tiza. La cámara baja de un soporte al otro una sola vez y al final los muestra juntos.

| | Papel (chatbot) | Pizarra (agente) |
|---|---|---|
| Fondo | `texturas/papel-crema.jpg` · `#EFE9DC` | `texturas/papel-grafito.jpg` · `#23262A` |
| Piel de anotación | `marcador` | `tiza` |
| Tinta del diagrama | `#2A2722` | `#F1EEE4` |
| Tinta de énfasis | rojo `#C4311C` | de acento de la marca `#FFB020` |

- **Objeto que persiste:** la nota amarilla `#E9C84A` con la esquina doblada y una casilla. Es el único amarillo
  de la pieza.
- **Recortes:** fotos en blanco y negro con trama de imprenta y borde de papel de 14 px (monitor, llave,
  calendario, sobre, lupa), generadas con `scripts/assets/generar.py` desde `AgenteIA.style.json` y recortadas con
  BiRefNet. Sin texto dentro de la imagen: todo rótulo lo pone el código.
- **Tipografía:** Caveat (manuscrita del kit) para todo lo anotado. No hay titulares de imprenta.
- **Luz:** una sola dirección para todas las sombras (`<Capa sombra>` y `Look`).
- **Blur:** solo en los viajes de cámara y en las vueltas de la nota (`BlurCamara` con muestras por velocidad).
  Los trazos de marcador van a doses y sin blur, como en los referentes.
- **Lo que no lleva:** degradados, glow, texto centrado sobre fondo, iconos de interfaz, logos de productos.

Styleframes: `studio/out/stills/AgenteIA-vertical/` (t7s, t15s, t27.5s y t37s).
