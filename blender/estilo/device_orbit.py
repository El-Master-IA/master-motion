"""DeviceOrbit (kb/13 estilo 16, producto premium / "UI como objeto"): un teléfono de grafito con una grabación
REAL en pantalla, órbita lenta de cámara con ease in-out y acercamiento final al detalle.

  blender -b -P blender/estilo/device_orbit.py -- --pantalla /ruta/frames/ --salida /ruta/orbit/ \
      [--cuadros 105] [--muestras 48] [--lado 1080] [--test 1,50,105]

--pantalla es una carpeta con PNG numerados (0001.png…) de la grabación, en 9:16: la pantalla mide exactamente
esa proporción y lleva UV plano, así la grabación no se estira. Fondo transparente: el teléfono se compone en
Remotion con BlenderLayer sobre la marca. Sin "giro 360° sobre degradado" (gastado, kb/13 §3).
"""
import math
import sys
from pathlib import Path

import bpy

sys.path.insert(0, str(Path(__file__).parent))
from comun import args, camara, escena_vacia, gpu, hex_rgb, luz_area, material, salida  # noqa: E402

a = args()
cuadros = int(a.get("cuadros", 105))
lado = int(a.get("lado", 1080))
sc = escena_vacia()
gpu(sc, int(a.get("muestras", 48)))
sc.render.fps = 30
sc.frame_start, sc.frame_end = 1, cuadros
sc.world = bpy.data.worlds.new("mundo")
sc.world.use_nodes = True
sc.world.node_tree.nodes["Background"].inputs["Color"].default_value = hex_rgb("#0A0D09")
sc.world.node_tree.nodes["Background"].inputs["Strength"].default_value = 0.4

# Cuerpo: caja con bisel ancho (esquinas redondeadas) en grafito anodizado. 1 unidad = 100 mm.
W, H, D = 0.70, 1.22, 0.075
bpy.ops.mesh.primitive_cube_add(size=1)
cuerpo = bpy.context.object
cuerpo.scale = (W, H, D)
bpy.ops.object.transform_apply(scale=True)
bev = cuerpo.modifiers.new("bisel", "BEVEL")
bev.width, bev.segments, bev.limit_method = 0.08, 10, "ANGLE"
bpy.ops.object.shade_smooth()
cuerpo.data.materials.append(material("grafito", "#1A1F17", metal=0.85, rugosidad=0.32, aniso=0.3))

# Pantalla: plano 9:16 exacto apenas por encima de la cara frontal, emisiva con la grabación y con reflejo propio.
SW = 0.64
SH = SW * 16 / 9
bpy.ops.mesh.primitive_plane_add(size=1, location=(0, 0, D / 2 + 0.002))
pantalla = bpy.context.object
pantalla.scale = (SW, SH, 1)
bpy.ops.object.transform_apply(scale=True)
m = bpy.data.materials.new("pantalla")
m.use_nodes = True
nt = m.node_tree
b = nt.nodes["Principled BSDF"]
b.inputs["Base Color"].default_value = (0, 0, 0, 1)
b.inputs["Roughness"].default_value = 0.08
b.inputs["Emission Strength"].default_value = 1.0
tex = nt.nodes.new("ShaderNodeTexImage")
carpeta = Path(a["pantalla"])
pngs = sorted(carpeta.glob("*.png"))
img = bpy.data.images.load(str(pngs[0]))
img.source = "SEQUENCE"
tex.image = img
tex.image_user.frame_duration = len(pngs)
tex.image_user.frame_start = 1
tex.image_user.use_auto_refresh = True
nt.links.new(tex.outputs["Color"], b.inputs["Emission Color"])
pantalla.data.materials.append(m)

# Raíz del dispositivo: inclinación leve y una deriva mínima (el objeto respira, la cámara hace el trabajo).
raiz = bpy.data.objects.new("dispositivo", None)
sc.collection.objects.link(raiz)
for o in (cuerpo, pantalla):
    o.parent = raiz
# De pie: X 90° deja la pantalla mirando a −Y (hacia la cámara) y el lado largo vertical (+Z); leve inclinación.
raiz.rotation_euler = (math.radians(84), math.radians(-4), math.radians(-12))

# Luces: llave grande y suave arriba a la izquierda, filo de acento fino atrás a la derecha, relleno bajo.
centro = bpy.data.objects.new("centro", None)
sc.collection.objects.link(centro)
for nombre, loc, e, color, tam in (
    ("llave", (-2.6, -2.4, 2.6), 650, "#F4F1EA", (2.5, 2.5)),
    ("filo", (2.1, 1.6, 0.9), 520, "#FFB020", (0.15, 3.0)),
    ("filo2", (-2.2, 1.4, -0.4), 160, "#C9D1C0", (0.15, 2.5)),
    ("relleno", (0.6, -3.0, -1.2), 90, "#C9D1C0", (3, 1)),
):
    luz = luz_area(nombre, loc, (0, 0, 0), e, color, tam)
    c = luz.constraints.new("TRACK_TO")
    c.target, c.track_axis, c.up_axis = centro, "TRACK_NEGATIVE_Z", "UP_Y"

# Cámara en órbita: un pivote gira de −32° a +22° (ease in-out de Bézier, 2–5 s) y la cámara se acerca al
# final hacia la mitad superior de la pantalla (el detalle). DOF f/2.8 sobre la pantalla.
pivote = bpy.data.objects.new("pivote", None)
sc.collection.objects.link(pivote)
cam = camara((0, -4.4, 0.45), (0, 0, 0), lente=70, foco=pantalla, f_stop=2.8)
mira = bpy.data.objects["mira"]
cam.parent = pivote
# El teléfono está de pie (eje largo en Z): orbitar es girar el pivote en Z. Bézier por defecto = ease in-out.
pivote.rotation_euler = (0, 0, math.radians(-32))
pivote.keyframe_insert("rotation_euler", index=2, frame=1)
pivote.rotation_euler = (0, 0, math.radians(22))
pivote.keyframe_insert("rotation_euler", index=2, frame=cuadros)
cam.keyframe_insert("location", frame=int(cuadros * 0.45))
cam.location = (0, -2.35, 0.32)
cam.keyframe_insert("location", frame=cuadros)
mira.keyframe_insert("location", frame=int(cuadros * 0.45))
mira.location = (0, 0, 0.28)
mira.keyframe_insert("location", frame=cuadros)

sc.render.use_motion_blur = True
sc.render.motion_blur_shutter = 0.5
salida(sc, str(Path(a["salida"]) / "####"), lado, lado, transparente=True)

test = a.get("test")
if test:
    for f in [int(x) for x in test.split(",")]:
        sc.frame_set(f)
        sc.render.filepath = str(Path(a["salida"]) / f"test_{f:04d}")
        bpy.ops.render.render(write_still=True)
else:
    bpy.ops.render.render(animation=True)
