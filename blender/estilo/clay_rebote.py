"""Clay / 3D soft (kb/13 estilo 15): una bola de plastilina de acento cae, se aplasta con squash & stretch, se asienta,
y un bloque de grafito pega un salto de remate (un gag por plano). Mate, con huellas y asentamiento con peso.

  blender -b -P blender/estilo/clay_rebote.py -- --salida /ruta/clay/ [--formato horizontal|vertical|cuadrado] \
      [--muestras 64] [--test 1,22,30,60]

Tiempos (30 fps, kb/13 estilo 15): hold 12 f con anticipación → caída 8 f estirada → impacto 6 f aplastada
→ asiento 16 f con rebote amortiguado → hold → remate del bloque (salto 8 f, impacto 6 f, asiento 12 f).
Rugosidad 0,65 y subsurface leve: plastilina, no plástico brillante.
"""
import math
import sys
from pathlib import Path

import bpy

sys.path.insert(0, str(Path(__file__).parent))
from comun import args, camara, escena_vacia, gpu, hex_rgb, luz_area, salida  # noqa: E402

a = args()
formato = a.get("formato", "horizontal")
sc = escena_vacia()
gpu(sc, int(a.get("muestras", 64)))
sc.render.fps = 30
sc.frame_start, sc.frame_end = 1, 90
sc.world = bpy.data.worlds.new("mundo")
sc.world.use_nodes = True
sc.world.node_tree.nodes["Background"].inputs["Color"].default_value = hex_rgb("#E9E1D3")
sc.world.node_tree.nodes["Background"].inputs["Strength"].default_value = 0.35


def arcilla(nombre: str, color: str, escala_huella=38.0):
    """Plastilina: base mate con subsurface leve y relieve de huellas (ruido fino + voronoi de dedos)."""
    m = bpy.data.materials.new(nombre)
    m.use_nodes = True
    nt = m.node_tree
    b = nt.nodes["Principled BSDF"]
    b.inputs["Base Color"].default_value = hex_rgb(color)
    b.inputs["Roughness"].default_value = 0.65
    b.inputs["Subsurface Weight"].default_value = 0.12
    b.inputs["Subsurface Radius"].default_value = (0.4, 0.3, 0.2)
    ruido = nt.nodes.new("ShaderNodeTexNoise")
    ruido.inputs["Scale"].default_value = escala_huella
    ruido.inputs["Detail"].default_value = 6
    voro = nt.nodes.new("ShaderNodeTexVoronoi")
    voro.inputs["Scale"].default_value = 3.2
    suma = nt.nodes.new("ShaderNodeMath")
    suma.operation = "ADD"
    nt.links.new(ruido.outputs["Fac"], suma.inputs[0])
    nt.links.new(voro.outputs["Distance"], suma.inputs[1])
    bump = nt.nodes.new("ShaderNodeBump")
    bump.inputs["Strength"].default_value = 0.18
    nt.links.new(suma.outputs[0], bump.inputs["Height"])
    nt.links.new(bump.outputs["Normal"], b.inputs["Normal"])
    return m


# Ciclorama: piso que sube en curva hacia el fondo, mismo crema que el mundo.
bpy.ops.mesh.primitive_plane_add(size=20, location=(0, 4, 0))
ciclo = bpy.context.object
bpy.ops.object.mode_set(mode="EDIT")
bpy.ops.mesh.subdivide(number_cuts=40)
bpy.ops.object.mode_set(mode="OBJECT")
for v in ciclo.data.vertices:
    y = v.co.y + 4
    if y > 1.5:
        v.co.z = ((y - 1.5) ** 2) * 0.35
bpy.ops.object.shade_smooth()
ciclo.data.materials.append(arcilla("ciclo", "#E4DACA", 12))


def con_origen_abajo(obj, alto):
    """Mueve la malla para que el origen quede en la base: el squash conserva el contacto con el piso."""
    for v in obj.data.vertices:
        v.co.z += alto / 2


# Bola de acento (algo desaturada: plastilina, no neón) y bloque de grafito con bisel blando.
bpy.ops.mesh.primitive_uv_sphere_add(segments=64, ring_count=32, radius=0.55)
bola = bpy.context.object
con_origen_abajo(bola, 1.1)
bpy.ops.object.shade_smooth()
bola.data.materials.append(arcilla("resaltador", "#9BCB3C"))
bola.location = (-0.55, 0, 0)

bpy.ops.mesh.primitive_cube_add(size=0.7)
bloque = bpy.context.object
con_origen_abajo(bloque, 0.7)
bev = bloque.modifiers.new("bisel", "BEVEL")
bev.width, bev.segments = 0.16, 8
bpy.ops.object.shade_smooth()
bloque.data.materials.append(arcilla("grafito", "#2E3329"))
bloque.location = (0.85, 0.15, 0)
bloque.rotation_euler = (0, 0, math.radians(18))


def clave(obj, f, z=None, s=(1, 1, 1), interp="BEZIER", easing="AUTO"):
    obj.scale = s
    obj.keyframe_insert("scale", frame=f)
    if z is not None:
        obj.location.z = z
        obj.keyframe_insert("location", index=2, frame=f)
    for fc in _fcurves(obj):
        for k in fc.keyframe_points:
            if int(k.co.x) == f:
                k.interpolation = interp
                k.easing = easing


def _fcurves(obj):
    """Blender 5: las acciones tienen capas → strips → channelbags (ver skills/blender-phone-3d)."""
    act = obj.animation_data.action if obj.animation_data else None
    if act is None:
        return []
    if hasattr(act, "fcurves"):
        return list(act.fcurves)
    out = []
    for capa in act.layers:
        for strip in capa.strips:
            for cb in strip.channelbags:
                out.extend(cb.fcurves)
    return out


# Bola: anticipación (sube y se estira) → caída acelerada → aplasta → rebota chico → asienta.
clave(bola, 1, z=2.6, s=(1, 1, 1))
clave(bola, 12, z=2.75, s=(0.94, 0.94, 1.1))
clave(bola, 20, z=0.0, s=(0.86, 0.86, 1.28), interp="CUBIC", easing="EASE_IN")
clave(bola, 23, z=0.0, s=(1.3, 1.3, 0.62))
clave(bola, 29, z=0.18, s=(0.94, 0.94, 1.1))
clave(bola, 35, z=0.0, s=(1.08, 1.08, 0.9))
clave(bola, 44, z=0.0, s=(1, 1, 1))
# Bloque: hold, salta de golpe (remate), cae, aplasta y asienta.
clave(bloque, 1, z=0.0, s=(1, 1, 1))
clave(bloque, 52, z=0.0, s=(1, 1, 1))
clave(bloque, 55, z=0.0, s=(1.18, 1.18, 0.78))
clave(bloque, 62, z=0.75, s=(0.9, 0.9, 1.18))
clave(bloque, 68, z=0.0, s=(0.92, 0.92, 1.12), interp="CUBIC", easing="EASE_IN")
clave(bloque, 71, z=0.0, s=(1.2, 1.2, 0.74))
clave(bloque, 83, z=0.0, s=(1, 1, 1))

luz_area("llave", (-3.0, -2.5, 4.5), (math.radians(45), math.radians(-30), math.radians(-35)), 900, "#FFF4E2", (4, 4))
luz_area("relleno", (3.5, -3.0, 2.0), (math.radians(65), math.radians(35), math.radians(40)), 220, "#E8EEF7", (3, 3))
luz_area("filo", (1.5, 3.0, 3.0), (math.radians(-55), math.radians(20), 0), 300, "#FFFFFF", (2, 0.5))

cam = camara((0, -6.2, 2.1), (0.1, 0, 0.55), lente=55, foco=bola, f_stop=4.0)
ancho, alto = {"horizontal": (1920, 1080), "vertical": (1080, 1920), "cuadrado": (1080, 1080)}[formato]
if formato == "vertical":
    cam.location = (0, -8.4, 2.6)
salida(sc, str(Path(a["salida"]) / "####"), ancho, alto)
sc.render.use_motion_blur = True
sc.render.motion_blur_shutter = 0.5

test = a.get("test")
if test:
    for f in [int(x) for x in test.split(",")]:
        sc.frame_set(f)
        sc.render.filepath = str(Path(a["salida"]) / f"test_{f:04d}")
        bpy.ops.render.render(write_still=True)
else:
    bpy.ops.render.render(animation=True)
