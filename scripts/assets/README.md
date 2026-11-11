# scripts/assets · imágenes de una pieza con IA

Genera, recorta y vectoriza los assets de una pieza manteniendo un solo estilo. Corre en **servidor-casa**
(GPU); el PC solo revisa. No instala nada: usa lo que ya está en el servidor (inventario abajo).

| Script | Qué hace | Necesita |
|---|---|---|
| `generar.py` | Ilustraciones, objetos y texturas con ComfyUI a partir de un `style.json` | ComfyUI en `:8188` (solo stdlib) |
| `recortar.py` | Quita el fondo en CUDA, recorta al contenido y, si se pide, pone borde de papel | ComfyUI + Pillow, numpy, scipy |
| `vectorizar.py` | PNG → SVG con un grupo con `id` por región de color | Pillow, numpy, scipy |
| `texturas.py` | Papeles y bordes de escáner procedurales en `studio/public/texturas/` | Pillow, numpy, scipy |
| `hoja.py` | Hoja de contactos de la pieza para juzgar el estilo | Pillow |

Todo con el `python3` del sistema del servidor (3.12, con Pillow 10.2, numpy 1.26 y scipy 1.11).

## Flujo

```bash
cd /srv/data/repos/master-motion
python3 scripts/assets/generar.py --style scripts/assets/ejemplos/style.json --assets scripts/assets/ejemplos/assets.json
python3 scripts/assets/recortar.py --pieza prueba-f3                    # <id>-recorte.png
python3 scripts/assets/recortar.py --pieza prueba-f3 --borde-papel 16   # <id>-papel.png
python3 scripts/assets/vectorizar.py studio/public/assets/prueba-f3/lupa-recorte.png --colores 6 --preview
python3 scripts/assets/hoja.py --pieza prueba-f3                        # hoja-contactos.jpg
```

Desde el PC, sin entrar al servidor: `ssh servidor-casa 'cd /srv/data/repos/master-motion && python3 …'` y traer
la carpeta con `scp -r`. `COMFY_URL` cambia la dirección de ComfyUI (por defecto `http://127.0.0.1:8188`).
La cola de ComfyUI comparte la GPU con Ollama: si hay un modelo de lenguaje cargado, el coordinador lo descarga
antes de generar, y la primera imagen tarda más.

Antes de gastar GPU: `generar.py … --dry-run` imprime el prompt, el negativo y la semilla de cada asset.

## `style.json` (una por pieza)

```json
{
  "pieza": "prueba-f3",
  "prompt_estilo": "Hand-painted gouache illustration made of cut paper shapes, bold simple flat forms, …",
  "paleta": [{ "nombre": "charcoal black", "hex": "#1B1D19" }, { "nombre": "lime green", "hex": "#A3E635" }],
  "fondo_recorte": "mid gray",
  "negativo": "photo, 3d render, glossy, neon, purple, blue gradient",
  "modelo": "auto",
  "referencia": null
}
```

- `prompt_estilo`: técnica, material, luz y lo que no lleva. Va idéntico en todos los assets.
- `paleta`: el `nombre` (en inglés) entra al prompt; el `hex` lo usa `vectorizar.py --paleta` para ajustar las
  regiones a los colores de la pieza.
- `negativo`: se suma a un negativo fijo que siempre excluye texto, letras, cifras, logos y marcas de agua. Además
  la exclusión va escrita en el prompt positivo.
- `modelo`: `zimage` (Z-Image Turbo), `klein` (FLUX.2 klein 4B) o `auto` (klein si hay referencia; si no, zimage).
- `referencia`: imagen opcional (ruta relativa al `style.json`). Solo con `klein`.
- Opcionales: `pasos`, `cfg`.

Lista de assets (archivo aparte o clave `assets` del mismo JSON):

```json
[{ "id": "lupa", "tipo": "objeto", "descripcion": "A magnifying glass with a round lens…", "tamano": [1024, 1024] }]
```

`tipo`: `objeto` (aislado sobre fondo liso, para recortar), `fondo` (cuadro completo sin sujeto), `textura`
(superficie plana) o `boceto` (viñeta de storyboard con la composición completa; ver
`skills/master-motion/references/storyboard.md`). `semilla` es opcional: si falta, sale del nombre de la pieza y del `id`, así que el mismo asset da
siempre la misma imagen.

## Salida

`studio/public/assets/<pieza>/` con `<id>.png` y `manifest.json`: por asset guarda prompt completo, negativo,
semilla, modelo (archivos exactos), pasos, cfg, tamaño, versión de ComfyUI y fecha. Con eso se regenera igual.
Si el archivo ya existe con el mismo prompt, semilla y ajustes, no se rehace (`--forzar` sí; `--solo a,b` filtra).

En Remotion: `<CutoutObject src={staticFile("assets/prueba-f3/lupa-recorte.png")} />`, o la ruta
`assets/prueba-f3/lupa-recorte.png` en cualquier prop `zMedia` de una plantilla.

## `recortar.py`

- Motor por defecto `comfy`: BiRefNet (MIT) con el nodo `RemoveBackground` del núcleo de ComfyUI, en CUDA.
  Motor `rembg`: listo pero sin ejecutar, le falta el modelo (ver `PENDIENTE-INSTALAR.md`).
- Recorta al contenido con `--margen` px, quita motas sueltas (`--islas`) y muerde 1 px del borde (`--contraer`)
  para que no quede halo del fondo.
- **Rescate de huecos** (`--huecos`, activo): si el modelo borra una zona interior que no tiene el color del
  fondo, se devuelve al objeto. En la prueba BiRefNet vació la esfera del reloj; con esto vuelve, y el asa (que
  sí deja ver el fondo) queda transparente.
- `--borde-papel N`: borde de papel de N px con ancho irregular y cortes rectos de tijera. Tapa los huecos
  interiores, como un recorte real. `--irregular 0–1`, `--color-borde`.

No usar el nodo `RMBG` con el modelo `RMBG-2.0` que también está en el servidor: es CC BY-NC (no comercial).

## `vectorizar.py`

Trazador propio (no hay potrace ni vtracer instalados). Cuantiza en OKLab, absorbe motas, traza contornos
exactos, simplifica con Douglas-Peucker y suaviza con curvas dejando duras las esquinas.

```xml
<g id="capa-03-lime-green" fill="#A3E635" fill-rule="evenodd" data-color="#A3E635" data-pivote="312.4,301.7">
  <path id="capa-03-lime-green-p01" d="M…"/>
</g>
```

- Un `<g>` por tinta, de atrás hacia adelante; un `<path>` por mancha suelta, de mayor a menor.
- `<nombre>.capas.json` lista id, color, caja, pivote (centroide) y paths de cada capa, para el rig.
- `--colores N` o `--paleta style.json` (ajusta a la paleta y nombra los grupos); `--tolerancia` (más = menos
  nodos); `--min-area`; `--modo plano`; `--rectas`; `--preview` (PNG con la misma geometría).
- Límite: las regiones son **por color**, no por significado. Dos piezas del mismo color que se tocan salen
  como un solo path, y un objeto con sombreado pintado da manchas con borde irregular. Para animar por partes,
  pedir en la descripción colores distintos para las partes que se van a mover.

## Texturas

`python3 scripts/assets/texturas.py` escribe en `studio/public/texturas/`: `papel-blanco`, `papel-crema`,
`papel-kraft`, `papel-grafito` (JPG de 1024 px que se repiten sin costura) y `borde-escaner-16x9`, `-9x16`,
`-1x1` (PNG con alfa: sombra irregular del canto, polvo y pelos). Son procedurales, con semilla fija; los
escaneos propios de kb/13 §5 siguen pendientes.

## Qué hay en servidor-casa (inventario 2026-11-10)

- ComfyUI 0.37.0 en `127.0.0.1:8188` (contenedor `comfyui`, PyTorch 2.11 cu130, RTX 4060 Ti 16 GB), con cola
  compartida con Ollama (`gpu-coordinator`).
- Modelos de imagen: Z-Image Turbo int8, FLUX.2 klein 4B fp8, Qwen-Image 2.1 int8, Krea 2 turbo, HiDream O1,
  OmniGen2, Qwen-Image-Edit 2511 (GGUF y nunchaku) con su LoRA Lightning. LoRAs de estilo de imagen: ninguno.
  IP-Adapter y ControlNet: carpetas vacías.
- Quitar fondo: `background_removal/birefnet.safetensors` (núcleo), `RMBG/RMBG-2.0` (no comercial), y la
  librería `rembg 2.0.86` + `onnxruntime 1.31.1` con CUDA en `/srv/data/video-editor/.venv` (solo tiene el
  modelo `u2net_human_seg`, de personas).
- Vectorizado: no hay `potrace`, `vtracer`, `inkscape` ni `autotrace`.
- Python del sistema 3.12.3 con Pillow, numpy y scipy; sin `cv2`, `skimage`, `torch` ni `matplotlib`.

## Prueba real (2026-11-10)

`studio/public/assets/prueba-f3/`: despertador, lupa y megáfono con Z-Image Turbo, 8 pasos, cfg 2, 1024 px.
Unos 30 s por imagen con la GPU compartida; recorte ~7 s por imagen; vectorizado ~2 s. Lo que se midió:

- Con **cfg 1** (el ajuste de fábrica del modelo turbo) el negativo no actúa: el reloj salió con las doce cifras
  en la esfera, y con otra semilla el estilo se fue a fotorrealista. Con **cfg 2** el negativo actúa: sin
  cifras y los tres en gouache plano. Con cfg 3 aparecen marcos y sobresaturación. Por eso `zimage` usa cfg 2.
- La imagen de referencia con `klein` funciona, pero copia el estilo peor que repetir prompt y modelo: unas
  tijeras con el reloj de referencia salieron más oscuras y granuladas que el resto del juego.
- El verde lima `#A3E635` de la paleta salió como verde pastel: el modelo entiende nombres, no hex.
  `vectorizar.py --paleta` lo corrige en el SVG; en el PNG hay que corregirlo en color o aceptar el matiz.
