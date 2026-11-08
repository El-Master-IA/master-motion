"""Fondo físico de satén grafito con luz lima rasante (style card v2, referencia Raycast).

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

# Tela: plano subdividido con pliegues amplios (dos desplazamientos de nubes a escalas distintas).
bpy.ops.mesh.primitive_plane_add(size=12)
tela = bpy.context.object
sub = tela.modifiers.new("sub", "SUBSURF")
sub.levels = sub.render_levels = 6
sub.subdivision_type = "SIMPLE"
for nombre, escala, fuerza in (("grandes", 2.6, 0.55), ("finos", 0.7, 0.08)):
    t = bpy.data.textures.new(nombre, "CLOUDS")
    t.noise_scale = escala
    t.noise_depth = 1
    d = tela.modifiers.new(nombre, "DISPLACE")
    d.texture, d.strength, d.texture_coords = t, fuerza, "GLOBAL"
tela.modifiers.new("suave", "SMOOTH").iterations = 6
bpy.ops.object.shade_smooth()
tela.data.materials.append(material("saten", "#0B0F09", metal=0.55, rugosidad=0.26, aniso=0.6, sheen=0.4, coat=0.2))

# Luz: una franja lima rasante (el reflejo largo del satén) y un relleno frío muy bajo.
franja = luz_area("franja", (-4.5, 1.0, 1.1), (math.radians(80), 0, math.radians(-70)), 900, "#A3E635", (9, 0.35))
luz_area("relleno", (0, -3, 6), (math.radians(25), 0, 0), 60, "#DDE7D0", (6, 6))
luz_area("contra", (4, 4, 2), (math.radians(70), 0, math.radians(140)), 140, "#F7FEE7", (5, 0.6))

camara((0, -3.2, 3.6) if vertical else (0, -4.2, 3.0), (0, 0.4, 0), lente=42 if vertical else 35)
sc.frame_start, sc.frame_end = 1, cuadros
if cuadros > 1:  # deriva lenta de la franja: entra y sale en loop
    for f, x in ((1, -4.5), (cuadros // 2, -3.2), (cuadros, -4.5)):
        franja.location.x = x
        franja.keyframe_insert("location", index=0, frame=f)

ancho, alto = (2160, 3840) if vertical else (3840, 2160)
salida(sc, a.get("salida", "//saten") + ("_" if cuadros > 1 else ""), ancho, alto)
if cuadros > 1:
    bpy.ops.render.render(animation=True)
else:
    bpy.ops.render.render(write_still=True)
print("SATEN LISTO")
