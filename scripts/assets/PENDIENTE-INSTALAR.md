# Pendiente de instalar en la máquina con GPU (necesita el visto bueno de la persona)

Nada de esto es necesario para que el flujo funcione: `generar.py`, `recortar.py` (motor `comfy`) y
`vectorizar.py` corren hoy con lo que ya hay. Cada punto dice qué mejora y cuánto ocupa. Al aprobar uno, se
instala y se anota en `CREDITOS.md`.

Las licencias marcadas "sin verificar" se confirman en el repositorio de origen antes de instalar.

| # | Qué | Para qué sirve | Tamaño | Licencia | Estado de la parte que lo usa |
|---|---|---|---|---|---|
| 1 | Modelo `isnet-general-use` de rembg (lo descarga rembg la primera vez, a `~/.rembg/models/`) | Usar `recortar.py --motor rembg`: el rembg que ya existe en `~/estudio-motion-datos/venv` solo tiene `u2net_human_seg`, que es para personas | ~170 MB | Pesos de DIS/IS-Net: sin verificar (el código de rembg es MIT, pero cada modelo trae su licencia) | Escrita, sin ejecutar. Hoy el recorte sale con BiRefNet en ComfyUI |
| 2 | `vtracer` (paquete de Python, rueda con binario) | Trazador de referencia para comparar con el propio y para ilustraciones con muchas tintas o degradados, donde el trazador propio se queda corto | ~2 MB | MIT, sin verificar | No hay código que dependa de él; `vectorizar.py` usa el trazador propio |
| 3 | `potrace` (paquete apt) | Trazo de una tinta con curvas óptimas: útil para el estilo pizarra (línea negra sobre blanco) | <1 MB | GPL-2. Se usaría como programa, sin copiar código al repo | Igual que el 2 |
| 4 | Un mecanismo de estilo por imagen para el modelo de generación: un LoRA de estilo entrenado con 15–30 imágenes aprobadas de la pieza, o un adaptador de referencia compatible con Z-Image | Mantener el estilo por imagen y no solo por prompt. La prueba mostró que la referencia con FLUX.2 klein copia el estilo flojo | LoRA: 50–300 MB. Entrenarlo necesita además un entrenador (ai-toolkit o similar, varios GB con dependencias) | Depende del que se elija; se trae la licencia exacta antes de pedir el OK | No empezado. Es lo único que cambiaría el resultado visual |

Ya está en el servidor y **no** se debe usar en piezas comerciales: `RMBG/RMBG-2.0` (BRIA, CC BY-NC 4.0).
`recortar.py` no lo usa.
