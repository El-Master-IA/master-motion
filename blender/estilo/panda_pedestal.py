"""El panda 3D de El Master sobre un pedestal de grafito, con luz real (style card v2, cierre).

  blender -b -P blender/estilo/panda_pedestal.py -- --glb /ruta/panda-master.glb --salida /ruta/panda \
      --formato vertical|horizontal [--transparente 1]
"""
import math
import sys
from pathlib import Path

import bpy
from mathutils import Vector

sys.path.insert(0, str(Path(__file__).parent))
from comun import args, camara, escena_vacia, gpu, hex_rgb, luz_area, material, salida  # noqa: E402

a = args()
vertical = a.get("formato", "vertical") == "vertical"
sc = escena_vacia()
gpu(sc, int(a.get("muestras", 192)))
sc.world = bpy.data.worlds.new("mundo")
sc.world.use_nodes = True
sc.world.node_tree.nodes["Background"].inputs["Color"].default_value = hex_rgb("#030403")

# Panda: se importa, se normaliza a 1,6 de alto y se apoya sobre el pedestal.
bpy.ops.import_scene.gltf(filepath=a["glb"])
partes = [o for o in bpy.context.selected_objects if o.type == "MESH"]
pts = [o.matrix_world @ Vector(c) for o in partes for c in o.bound_box]
minz, maxz = min(p.z for p in pts), max(p.z for p in pts)
cx = (min(p.x for p in pts) + max(p.x for p in pts)) / 2
cy = (min(p.y for p in pts) + max(p.y for p in pts)) / 2
raiz = bpy.data.objects.new("panda", None)
sc.collection.objects.link(raiz)
for o in bpy.context.selected_objects:
    if o.parent is None:
        o.parent = raiz
escala = 1.6 / (maxz - minz)
raiz.scale = (escala,) * 3
raiz.location = (-cx * escala, -cy * escala, 0.5 - minz * escala - float(a.get("bajar", 0.045)))  # apoyado, sin flotar
raiz.rotation_euler = (0, 0, math.radians(-14))

# Pedestal y piso.
bpy.ops.mesh.primitive_cylinder_add(radius=0.95, depth=0.5, location=(0, 0, 0.25), vertices=128)
ped = bpy.context.object
bev = ped.modifiers.new("bisel", "BEVEL")
bev.width, bev.segments = 0.03, 6
bpy.ops.object.shade_smooth()
ped.data.materials.append(material("grafito", "#14190F", metal=0.4, rugosidad=0.32, coat=0.4))
bpy.ops.mesh.primitive_plane_add(size=30)
bpy.context.object.data.materials.append(material("piso", "#070906", rugosidad=0.5))

# Luz: clave suave arriba-izquierda, franja lima de contraluz que recorta el borde, relleno bajo.
luz_area("clave", (-2.2, -2.4, 3.6), (math.radians(45), 0, math.radians(-40)), 520, "#FFF8EE", (2.4, 2.4))
luz_area("franja", (2.4, 1.6, 2.2), (math.radians(70), 0, math.radians(125)), 700, "#A3E635", (0.3, 4))
luz_area("relleno", (0.5, -4, 0.8), (math.radians(85), 0, 0), 40, "#DDE7D0", (4, 1))

mira = bpy.data.objects.new("foco", None)
sc.collection.objects.link(mira)
mira.location = (0, 0, 1.25)
if vertical:
    camara((0.6, -5.4, 1.9), (0, 0, 1.15), lente=70, foco=mira, f_stop=2.0)
else:
    camara((1.2, -6.4, 1.8), (0.9, 0, 1.05), lente=60, foco=mira, f_stop=2.0)

ancho, alto = (2160, 3840) if vertical else (3840, 2160)
salida(sc, a.get("salida", "//panda"), ancho, alto, transparente=a.get("transparente") == "1")
bpy.ops.render.render(write_still=True)
print("PANDA LISTO")
