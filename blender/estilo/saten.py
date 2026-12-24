"""Fondo físico de satén grafito con luz de acento rasante (style card v2, referencia Raycast).

  blender -b -P blender/estilo/saten.py -- --salida /ruta/saten --formato vertical|horizontal [--cuadros 1]

Con --cuadros N > 1 renderiza una deriva lenta de la luz (loop de fondo) en PNG numerados.
"""
import math
import sys
from pathlib import Path

import bpy

sys.path.insert(0, str(Path(__file__).parent))
from comun import args, camara, escena_vacia, gpu, hex_rgb, luz_area, material, salida  # noqa: E402

a = args()
vertical = a.get("formato", "vertical") == "vertical"
cuadros = int(a.get("cuadros", 1))
sc = escena_vacia()
gpu(sc, int(a.get("muestras", 160)))
sc.world = bpy.data.worlds.new("mundo")
sc.world.use_nodes = True
sc.world.node_tree.nodes["Background"].inputs["Color"].default_value = hex_rgb("#020302")

# Superficie: lámina curva y lisa (doblada con Simple Deform) con una ondulación amplia, como el material negro
# brillante de la referencia de Raycast. Los reflejos los dan luces largas y finas: líneas limpias, no manchas.
bpy.ops.mesh.primitive_plane_add(size=10)
tela = bpy.context.object
bpy.ops.object.mode_set(mode="EDIT")
bpy.ops.mesh.subdivide(number_cuts=60)
bpy.ops.object.mode_set(mode="OBJECT")
ola = tela.modifiers.new("ola", "WAVE")
ola.use_x, ola.use_y = True, False
ola.height, ola.width, ola.narrowness = float(a.get("onda", 0.22)), 1.8, 1.2
ola.speed = 0.0
ola2 = tela.modifiers.new("ola2", "WAVE")
ola2.use_x, ola2.use_y = False, True
ola2.height, ola2.width, ola2.narrowness = float(a.get("onda", 0.22)) * 0.5, 2.6, 1.0
ola2.start_position_x = 1.3
curva = tela.modifiers.new("curva", "SIMPLE_DEFORM")
curva.deform_method, curva.angle, curva.deform_axis = "BEND", math.radians(float(a.get("curva", 40))), "X"
sub = tela.modifiers.new("sub", "SUBSURF")
sub.levels = sub.render_levels = 2
bpy.ops.object.shade_smooth()
tela.data.materials.append(material("laca", "#060805", metal=0.0, rugosidad=float(a.get("rugosidad", 0.14)), coat=1.0))

# Luz: dos tubos largos y finos (reflejo de acento y reflejo blanco cálido) y un relleno casi nulo.
franja = luz_area("franja", (-1.2, 2.5, 3.2), (math.radians(35), 0, math.radians(-20)), float(a.get("resaltador", 140)), "#FFB020", (14, 0.06))
luz_area("contra", (2.0, 3.0, 2.6), (math.radians(45), 0, math.radians(25)), float(a.get("blanca", 70)), "#F7FEE7", (14, 0.04))
luz_area("relleno", (0, -3, 6), (math.radians(25), 0, 0), 4, "#DDE7D0", (6, 6))

camara((0, -3.2, 3.6) if vertical else (0, -4.2, 3.0), (0, 0.4, 0), lente=42 if vertical else 35)
sc.frame_start, sc.frame_end = 1, cuadros
if cuadros > 1:  # deriva lenta de la franja: entra y sale en loop
    for f, x in ((1, -4.5), (cuadros // 2, -3.2), (cuadros, -4.5)):
        franja.location.x = x
        franja.keyframe_insert("location", index=0, frame=f)

ancho, alto = (2160, 3840) if vertical else (3840, 2160)
salida(sc, a.get("salida", "//saten") + ("_" if cuadros > 1 else ""), ancho, alto, pct=int(a.get("pct", 100)))
if cuadros > 1:
    bpy.ops.render.render(animation=True)
else:
    bpy.ops.render.render(write_still=True)
print("SATEN LISTO")
