"""Utilidades comunes de las escenas de estilo de Master Motion (Blender 5.x, Cycles en GPU)."""
import sys

import bpy


def args() -> dict:
    """Argumentos después de `--`: --clave valor."""
    a = sys.argv[sys.argv.index("--") + 1:] if "--" in sys.argv else []
    return {a[i].lstrip("-"): a[i + 1] for i in range(0, len(a) - 1, 2)}


def escena_vacia():
    bpy.ops.wm.read_factory_settings(use_empty=True)
    return bpy.context.scene


def gpu(sc, muestras: int = 128):
    sc.render.engine = "CYCLES"
    prefs = bpy.context.preferences.addons["cycles"].preferences
    for tipo in ("OPTIX", "CUDA"):
        try:
            prefs.compute_device_type = tipo
            prefs.get_devices()
            if any(d.type == tipo for d in prefs.devices):
                for d in prefs.devices:
                    d.use = d.type == tipo
                sc.cycles.device = "GPU"
                break
        except TypeError:
            continue
    sc.cycles.samples = muestras
    sc.cycles.use_denoising = True
    sc.view_settings.view_transform = "AgX"
    sc.view_settings.look = "AgX - Base Contrast"


def hex_rgb(h: str, a: float = 1.0):
    h = h.lstrip("#")
    lin = lambda c: (c / 12.92) if c <= 0.04045 else ((c + 0.055) / 1.055) ** 2.4
    return (*[lin(int(h[i:i + 2], 16) / 255) for i in (0, 2, 4)], a)


def material(nombre: str, color: str, metal=0.0, rugosidad=0.4, aniso=0.0, sheen=0.0, coat=0.0):
    m = bpy.data.materials.new(nombre)
    m.use_nodes = True
    b = m.node_tree.nodes["Principled BSDF"]
    b.inputs["Base Color"].default_value = hex_rgb(color)
    b.inputs["Metallic"].default_value = metal
    b.inputs["Roughness"].default_value = rugosidad
    b.inputs["Anisotropic"].default_value = aniso
    b.inputs["Sheen Weight"].default_value = sheen
    b.inputs["Coat Weight"].default_value = coat
    return m


def luz_area(nombre, loc, rot, energia, color="#FFFFFF", tam=(2, 2), forma="RECTANGLE"):
    d = bpy.data.lights.new(nombre, "AREA")
    d.energy = energia
    d.color = hex_rgb(color)[:3]
    d.shape = forma
    d.size, d.size_y = tam
    o = bpy.data.objects.new(nombre, d)
    o.location, o.rotation_euler = loc, rot
    o.visible_camera = False  # la luz ilumina, pero no aparece en cuadro
    bpy.context.scene.collection.objects.link(o)
    return o


def camara(loc, mirar, lente=50, foco=None, f_stop=2.8):
    d = bpy.data.cameras.new("cam")
    d.lens = lente
    o = bpy.data.objects.new("cam", d)
    bpy.context.scene.collection.objects.link(o)
    o.location = loc
    obj = bpy.data.objects.new("mira", None)
    bpy.context.scene.collection.objects.link(obj)
    obj.location = mirar
    c = o.constraints.new("TRACK_TO")
    c.target, c.track_axis, c.up_axis = obj, "TRACK_NEGATIVE_Z", "UP_Y"
    if foco:
        d.dof.use_dof = True
        d.dof.focus_object = foco
        d.dof.aperture_fstop = f_stop
    bpy.context.scene.camera = o
    return o


def salida(sc, ruta, ancho, alto, transparente=False, pct=100):
    sc.render.resolution_x, sc.render.resolution_y = ancho, alto
    sc.render.resolution_percentage = pct
    sc.render.film_transparent = transparente
    sc.render.image_settings.file_format = "PNG"
    sc.render.image_settings.color_mode = "RGBA" if transparente else "RGB"
    sc.render.image_settings.color_depth = "16"
    sc.render.filepath = ruta
