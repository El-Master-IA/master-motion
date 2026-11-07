"""MacBook Pro 14" procedural en Blender 5.x (EEVEE) que llega cerrada, abre la tapa,
enciende la pantalla con las capturas reales de la app y la cámara vuela por la UI.
Hermano de blender-phone-3d/phone_scene.py: mismo estudio, mismas curvas y mismo
horneado por fotograma. Todo lo propio de la app sale de video.config.json
(brand.primary/soft para las luces, laptop.* para pantallas, acabado y grabado).

Uso (headless, desde la raíz del repo de la app; ruta de Blender en Windows):
  "C:/Program Files/Blender Foundation/Blender 5.2/blender.exe" -b --factory-startup \
      --python <skill>/scripts/laptop_scene.py -- --test 1,60,100,150,200 --pct 50 --samples 16
  ... -- --render

  --config FILE     video.config.json (por defecto en el directorio actual)
  --aspect 16x9|9x16  formato (por defecto 16x9, 1920x1080)
  --test LIST       renderiza solo esos fotogramas en tests/l8_<frame>.png
  --render          renderiza la animación completa en outL8/####.png
  --samples N       muestras EEVEE (por defecto 64)
  --pct N           porcentaje de resolución (por defecto 100)
  --save            guarda el .blend en laptop8.blend

Unidades: 1 unidad = 100 mm. Cuerpo 3.126 x 2.212 (MacBook Pro 14"). El panel es
exactamente 3024:1964 (3.02 x 1.961) con UV planar sobre esa caja: la captura nunca
se estira. Timeline: 30 fps, golpe musical cada 0.5 s (frame = 1 + 30*t).
"""
import bpy
import bmesh
import json
import math
import os
import sys
import time
from mathutils import Vector, Matrix

FPS = 30

# ---------------------------------------------------------------- args
argv = sys.argv[sys.argv.index("--") + 1:] if "--" in sys.argv else []


def arg(name, default=None, flag=False):
    if name in argv:
        if flag:
            return True
        return argv[argv.index(name) + 1]
    return default


TEST = arg("--test")
DO_RENDER = arg("--render", flag=True)
SAMPLES = int(arg("--samples", "64"))
PCT = int(arg("--pct", "100"))
SAVE = arg("--save", flag=True)
VERTICAL = arg("--aspect", "16x9") == "9x16"
VERSION = 8

CFG = json.load(open(arg("--config", "video.config.json"), encoding="utf-8"))
HERE = os.path.abspath(os.path.join(CFG.get("out", "tools/video"), "blender"))
TEX = os.path.join(HERE, "tex")
BRAND = CFG["brand"]
LAP = CFG["laptop"]
SCREEN_IDS = list(dict.fromkeys(LAP["screens"]))
S = (SCREEN_IDS + [SCREEN_IDS[-1]] * 3)[:3]
MB_PX = float(LAP.get("menuBar", 74))
ENGRAVE = LAP.get("engrave", "")
SILVER = LAP.get("finish", "silver") == "silver"

# ---------------------------------------------------------------- dims
W, D, BT = 3.126, 2.212, 0.105    # base
BR = 0.11                          # radio de esquina
LH, LT = 2.17, 0.05                # tapa (alto, grosor)
SW = 3.02                          # panel 3024x1964
SH = SW * 1964 / 3024
TOPB = 0.055                       # bisel superior
YS_TOP = -LH + TOPB                # en coords de la tapa: la bisagra está en y=0
YS_BOT = YS_TOP + SH               # (la barbilla queda junto a la bisagra)
YS_MID = (YS_TOP + YS_BOT) / 2
HY = D / 2 - 0.005                 # bisagra (y en la base, z = 0 = cara superior)
OPEN = float(LAP.get("openAngle", 112))


def hex2rgb(h):
    h = h.lstrip("#")
    return tuple(int(h[i:i + 2], 16) / 255 for i in (0, 2, 4))


def srgb2lin(c):
    return tuple(((x + 0.055) / 1.055) ** 2.4 if x > 0.04045 else x / 12.92 for x in c)


LAV_LIN = srgb2lin(hex2rgb(BRAND.get("primary", "#726e8d")))
LAVL_LIN = srgb2lin(hex2rgb(BRAND.get("soft", "#aca9bf")))


# ================================================================ helpers
def reset():
    bpy.ops.wm.read_factory_settings(use_empty=True)


def rrect(w, h, r, seg=24, cx=0.0, cy=0.0):
    pts = []
    corners = [(w / 2 - r, h / 2 - r, 0), (-w / 2 + r, h / 2 - r, 90),
               (-w / 2 + r, -h / 2 + r, 180), (w / 2 - r, -h / 2 + r, 270)]
    for x0, y0, a0 in corners:
        for i in range(seg + 1):
            a = math.radians(a0 + 90 * i / seg)
            pts.append((cx + x0 + r * math.cos(a), cy + y0 + r * math.sin(a)))
    return pts


def circle_pts(r, seg=64, cx=0.0, cy=0.0):
    return [(cx + r * math.cos(2 * math.pi * i / seg), cy + r * math.sin(2 * math.pi * i / seg)) for i in range(seg)]


def link(obj, parent=None):
    bpy.context.scene.collection.objects.link(obj)
    if parent:
        obj.parent = parent
    return obj


def _prism_bm(bm, pts, z0, z1):
    bot = [bm.verts.new((x, y, z0)) for x, y in pts]
    top = [bm.verts.new((x, y, z1)) for x, y in pts]
    bm.faces.new(top).material_index = 0
    bm.faces.new(list(reversed(bot))).material_index = 1
    n = len(pts)
    for i in range(n):
        bm.faces.new((bot[i], bot[(i + 1) % n], top[(i + 1) % n], top[i])).material_index = 2


def prism(name, pts, z0, z1, mats, parent=None, smooth=True, many=False):
    """Extruye un contorno 2D (o una lista de contornos si many). Materiales:
    0 = tapa z1, 1 = tapa z0, 2 = lados."""
    me = bpy.data.meshes.new(name)
    bm = bmesh.new()
    for p in (pts if many else [pts]):
        _prism_bm(bm, p, z0, z1)
    bm.normal_update()
    bm.to_mesh(me)
    bm.free()
    for p in me.polygons:
        p.use_smooth = smooth
    for m in mats:
        me.materials.append(m)
    return link(bpy.data.objects.new(name, me), parent)


def flat(name, pts, z, mat, parent=None, uv_box=None, flip=False, many=False):
    me = bpy.data.meshes.new(name)
    bm = bmesh.new()
    for p in (pts if many else [pts]):
        if flip:
            p = list(reversed(p))
        bm.faces.new([bm.verts.new((x, y, z)) for x, y in p])
    if uv_box:
        x0, y0, x1, y1 = uv_box
        uvl = bm.loops.layers.uv.new("UVMap")
        for f in bm.faces:
            for lp in f.loops:
                co = lp.vert.co
                lp[uvl].uv = ((co.x - x0) / (x1 - x0), (co.y - y0) / (y1 - y0))
    bm.to_mesh(me)
    bm.free()
    me.materials.append(mat)
    return link(bpy.data.objects.new(name, me), parent)


def bevel(ob, width, seg, angle=40):
    m = ob.modifiers.new("Bevel", "BEVEL")
    m.width = width
    m.segments = seg
    m.limit_method = "ANGLE"
    m.angle_limit = math.radians(angle)
    m.harden_normals = True
    m.miter_outer = "MITER_ARC"
    return m


# ================================================================ materials
def node_mat(name):
    m = bpy.data.materials.new(name)
    m.use_nodes = True
    nt = m.node_tree
    for n in list(nt.nodes):
        nt.nodes.remove(n)
    out = nt.nodes.new("ShaderNodeOutputMaterial")
    return m, nt, out


def principled(name, color, metallic=0.0, rough=0.4, spec=0.5, coat=0.0, emit=None, emit_s=0.0, aniso=0.0):
    m, nt, out = node_mat(name)
    b = nt.nodes.new("ShaderNodeBsdfPrincipled")
    b.inputs["Base Color"].default_value = (*color, 1)
    b.inputs["Metallic"].default_value = metallic
    b.inputs["Roughness"].default_value = rough
    b.inputs["Specular IOR Level"].default_value = spec
    b.inputs["Coat Weight"].default_value = coat
    b.inputs["Anisotropic"].default_value = aniso
    if emit:
        b.inputs["Emission Color"].default_value = (*emit, 1)
        b.inputs["Emission Strength"].default_value = emit_s
    nt.links.new(b.outputs[0], out.inputs[0])
    return m


def img(path):
    im = bpy.data.images.load(path, check_existing=True)
    im.colorspace_settings.name = "sRGB"
    return im


def screen_material(sid):
    """[barra de menú fija] / página con scroll. y medido en px desde arriba sobre 1964.
    Nodo 'power' (0..1) multiplica la emisión: encendido de la pantalla."""
    m, nt, out = node_mat(f"Screen_{sid}")
    N, L = nt.nodes, nt.links

    def math_node(op, a=None, b=None):
        n = N.new("ShaderNodeMath")
        n.operation = op
        for i, v in enumerate((a, b)):
            if v is None:
                continue
            if isinstance(v, (int, float)):
                n.inputs[i].default_value = v
            else:
                L.new(v, n.inputs[i])
        return n.outputs[0]

    uv = N.new("ShaderNodeUVMap")
    uv.uv_map = "UVMap"
    sep = N.new("ShaderNodeSeparateXYZ")
    L.new(uv.outputs[0], sep.inputs[0])
    u, v = sep.outputs[0], sep.outputs[1]
    y = math_node("MULTIPLY", math_node("SUBTRACT", 1.0, v), 1964.0)

    def value(name):
        n = N.new("ShaderNodeValue")
        n.name = n.label = name
        n.outputs[0].default_value = 0.0
        return n

    scroll, power = value("scroll"), value("power")

    def tex(path, vcoord):
        comb = N.new("ShaderNodeCombineXYZ")
        L.new(u, comb.inputs[0])
        L.new(vcoord, comb.inputs[1])
        t = N.new("ShaderNodeTexImage")
        t.image = img(path)
        t.extension = "EXTEND"
        t.interpolation = "Cubic"
        L.new(comb.outputs[0], t.inputs[0])
        return t.outputs[0]

    page_img = img(os.path.join(TEX, f"lpage_{sid}.png"))
    ph = float(page_img.size[1])
    row = math_node("ADD", math_node("SUBTRACT", y, MB_PX), scroll.outputs[0])
    col = tex(page_img.filepath, math_node("SUBTRACT", 1.0, math_node("DIVIDE", row, ph)))
    if MB_PX > 0:
        top_col = tex(os.path.join(TEX, "menubar.png"), math_node("SUBTRACT", 1.0, math_node("DIVIDE", y, MB_PX)))
        mix = N.new("ShaderNodeMix")
        mix.data_type = "RGBA"
        L.new(math_node("LESS_THAN", y, MB_PX), mix.inputs["Factor"])
        L.new(col, mix.inputs[6])
        L.new(top_col, mix.inputs[7])
        col = mix.outputs[2]

    bsdf = N.new("ShaderNodeBsdfPrincipled")
    bsdf.inputs["Base Color"].default_value = (0, 0, 0, 1)
    bsdf.inputs["Roughness"].default_value = 0.08
    bsdf.inputs["Specular IOR Level"].default_value = 0.1
    L.new(col, bsdf.inputs["Emission Color"])
    L.new(math_node("MULTIPLY", power.outputs[0], 1.0), bsdf.inputs["Emission Strength"])
    L.new(bsdf.outputs[0], out.inputs[0])
    return m, scroll, power


# ================================================================ build laptop
KEY_ROWS = [  # anchos en unidades de tecla; cada fila suma 14.6. Fila de funciones = media altura
    (0.5, [1.6] + [1.0] * 13),
    (1.0, [1.0] * 13 + [1.6]),
    (1.0, [1.6] + [1.0] * 13),
    (1.0, [1.85] + [1.0] * 11 + [1.75]),
    (1.0, [2.35] + [1.0] * 10 + [2.25]),
    (1.0, [1.0, 1.0, 1.0, 1.25, 5.1, 1.25, 1.0, "arrows"]),
]
KU = 0.18      # paso de tecla
KGAP = 0.024
KB_TOP = 0.93  # borde trasero del teclado (y en la base)


def key_outlines():
    out = []
    y = KB_TOP
    x_left = -14.6 * KU / 2
    for h, row in KEY_ROWS:
        rh = h * KU
        x = x_left
        for wdt in row:
            if wdt == "arrows":
                hh = rh / 2
                for col, halves in enumerate(((1,), (0, 1), (1,))):
                    for half in halves:
                        cx = x + (col + 0.5) * KU
                        cy = y - hh * half - hh / 2
                        out.append(rrect(KU - KGAP, hh - KGAP * 0.6, 0.008, 4, cx, cy))
                x += 3 * KU
                continue
            kw = wdt * KU
            out.append(rrect(kw - KGAP, rh - KGAP, 0.012, 4, x + kw / 2, y - rh / 2))
            x += kw
        y -= rh
    return out, y


def build_laptop():
    rig = link(bpy.data.objects.new("LaptopRig", None))
    rig.rotation_mode = "QUATERNION"

    if SILVER:
        alu = principled("Aluminium", (0.70, 0.70, 0.72), metallic=1.0, rough=0.32)
        alu_pad = principled("TrackpadGlass", (0.72, 0.72, 0.74), metallic=0.9, rough=0.18, coat=0.4)
    else:
        alu = principled("Aluminium", (0.05, 0.05, 0.055), metallic=1.0, rough=0.34)
        alu_pad = principled("TrackpadGlass", (0.06, 0.06, 0.066), metallic=0.9, rough=0.2, coat=0.4)
    keycap = principled("Keycap", (0.012, 0.012, 0.014), rough=0.62, spec=0.18)
    well = principled("KeyWell", (0.02, 0.02, 0.024), metallic=0.5, rough=0.5)
    dark = principled("Dark", (0.0, 0.0, 0.0), rough=0.4, spec=0.1)
    glass = principled("DisplayGlass", (0.003, 0.003, 0.004), rough=0.03, spec=0.5, coat=1.0)
    hinge_m = principled("Hinge", (0.015, 0.015, 0.017), metallic=0.7, rough=0.35)
    engr = principled("Engrave", (0.55, 0.55, 0.58) if SILVER else (0.02, 0.02, 0.025), metallic=1.0, rough=0.12)

    # ---- base: cara superior en z = 0
    base = prism("Base", rrect(W, D, BR, 32), -BT, 0.0, [alu, alu, alu], rig)
    bevel(base, 0.014, 6)
    keys, kb_bottom = key_outlines()
    kb_cy = (KB_TOP + kb_bottom) / 2
    flat("KeyWell", rrect(14.6 * KU + 0.05, KB_TOP - kb_bottom + 0.05, 0.03, 8, 0, kb_cy), 0.0006, well, rig)
    prism("Keys", keys, 0.0006, 0.0075, [keycap, keycap, keycap], rig, many=True)
    flat("Trackpad", rrect(1.45, 0.84, 0.035, 12, 0, -0.62), 0.0005, alu_pad, rig)
    # parlantes: rejillas de puntos a los lados del teclado
    dots = []
    for side in (-1, 1):
        for c in range(5):
            for r in range(int((KB_TOP - kb_bottom) / 0.022)):
                dots.append(circle_pts(0.0055, 8, side * (1.40 + c * 0.022), KB_TOP - 0.01 - r * 0.022))
    flat("Speakers", dots, 0.0004, dark, rig, many=True)
    for fx, fy in ((-1.3, 0.85), (1.3, 0.85), (-1.3, -0.85), (1.3, -0.85)):
        flat(f"Foot{fx}{fy}", circle_pts(0.07, 24, fx, fy), -BT - 0.0006, dark, rig, flip=True)

    # ---- bisagra y tapa (la tapa gira alrededor de X en y = HY)
    bpy.ops.mesh.primitive_cylinder_add(vertices=32, radius=0.032, depth=2.5, location=(0, HY - 0.035, -0.02),
                                        rotation=(0, math.radians(90), 0))
    hinge = bpy.context.active_object
    hinge.name = "Hinge"
    hinge.data.materials.append(hinge_m)
    hinge.parent = rig

    pivot = link(bpy.data.objects.new("LidPivot", None), rig)
    pivot.location = (0, HY, 0.0015)
    pivot.rotation_mode = "XYZ"
    lid = prism("Lid", rrect(W, LH, BR, 32, 0, -LH / 2), 0.0, LT, [alu, alu, alu], pivot)
    bevel(lid, 0.01, 5)
    # cara interior (z<0, mira hacia -Z): vidrio negro, panel y notch
    flat("Glass", rrect(W - 0.03, LH - 0.03, BR - 0.015, 32, 0, -LH / 2), -0.0004, glass, pivot, flip=True)
    screens = {}
    for sid in SCREEN_IDS:
        mat, scroll, power = screen_material(sid)
        ob = flat(f"Screen_{sid}", rrect(SW, SH, 0.045, 16, 0, YS_MID), -0.0008, mat, pivot,
                  uv_box=(-SW / 2, YS_BOT, SW / 2, YS_TOP), flip=True)
        ob.visible_shadow = False
        screens[sid] = (ob, scroll, power)
    nh = SH * MB_PX / 1964 if MB_PX else 0.072
    flat("Notch", rrect(0.27, nh + 0.02, 0.02, 8, 0, YS_TOP + (nh - 0.02) / 2), -0.0012, dark, pivot, flip=True)
    flat("NotchCam", circle_pts(0.009, 24, 0, YS_TOP + nh * 0.45), -0.0014,
         principled("CamLens", (0.02, 0.02, 0.05), rough=0.05, coat=1.0), pivot, flip=True)

    # grabado en la espalda (z = LT, mira hacia +Z; girado 180° para leerse desde atrás)
    if ENGRAVE:
        cu = bpy.data.curves.new("EngraveTxt", "FONT")
        cu.body = ENGRAVE
        try:
            cu.font = bpy.data.fonts.load("C:/Windows/Fonts/seguisb.ttf")
        except Exception:
            pass
        cu.size = 0.22
        cu.align_x = cu.align_y = "CENTER"
        cu.extrude = 0.0008
        txt = link(bpy.data.objects.new("Engrave", cu), pivot)
        txt.data.materials.append(engr)
        txt.location = (0, -LH / 2, LT + 0.0006)
        txt.rotation_euler = (0, 0, math.radians(180))
    return rig, pivot, screens


def build_env(cam):
    """Estudio negro con luces de marca (igual que phone_scene, escalado al tamaño de la laptop)."""
    sc = bpy.context.scene
    world = bpy.data.worlds.new("Studio")
    sc.world = world
    world.use_nodes = True
    nt = world.node_tree
    N, L = nt.nodes, nt.links
    for n in list(N):
        N.remove(n)
    out = N.new("ShaderNodeOutputWorld")
    tc = N.new("ShaderNodeTexCoord")
    sep = N.new("ShaderNodeSeparateXYZ")
    L.new(tc.outputs["Generated"], sep.inputs[0])

    def band(axis_out, center, width, other_out=None, lo=-2):
        d = N.new("ShaderNodeMath"); d.operation = "SUBTRACT"
        L.new(axis_out, d.inputs[0]); d.inputs[1].default_value = center
        a = N.new("ShaderNodeMath"); a.operation = "ABSOLUTE"; L.new(d.outputs[0], a.inputs[0])
        mr = N.new("ShaderNodeMapRange"); mr.interpolation_type = "SMOOTHSTEP"
        L.new(a.outputs[0], mr.inputs["Value"])
        mr.inputs["From Min"].default_value = width
        mr.inputs["From Max"].default_value = width * 0.55
        res = mr.outputs[0]
        if other_out is not None:
            m2 = N.new("ShaderNodeMapRange"); m2.interpolation_type = "SMOOTHSTEP"
            L.new(other_out, m2.inputs["Value"])
            m2.inputs["From Min"].default_value = lo
            m2.inputs["From Max"].default_value = lo + 0.15
            mul = N.new("ShaderNodeMath"); mul.operation = "MULTIPLY"
            L.new(res, mul.inputs[0]); L.new(m2.outputs[0], mul.inputs[1])
            res = mul.outputs[0]
        return res

    def add_light(fac, color, strength, acc):
        e = N.new("ShaderNodeEmission")
        e.inputs[0].default_value = (*color, 1)
        mul = N.new("ShaderNodeMath"); mul.operation = "MULTIPLY"
        L.new(fac, mul.inputs[0]); mul.inputs[1].default_value = strength
        L.new(mul.outputs[0], e.inputs[1])
        if acc is None:
            return e.outputs[0]
        a = N.new("ShaderNodeAddShader")
        L.new(acc, a.inputs[0]); L.new(e.outputs[0], a.inputs[1])
        return a.outputs[0]

    X, Y, Z = sep.outputs[0], sep.outputs[1], sep.outputs[2]
    acc = None
    acc = add_light(band(X, 0.78, 0.13, Z, -0.35), (1, 1, 1), 9.0, acc)
    acc = add_light(band(X, -0.80, 0.10, Z, -0.2), LAVL_LIN, 7.0, acc)
    acc = add_light(band(Z, 0.92, 0.08), (1, 1, 1), 2.0, acc)
    acc = add_light(band(Y, 0.85, 0.07, Z, 0.1), LAV_LIN, 4.0, acc)
    base = N.new("ShaderNodeBackground")
    base.inputs[0].default_value = (0.004, 0.004, 0.006, 1)
    a = N.new("ShaderNodeAddShader")
    L.new(acc, a.inputs[0]); L.new(base.outputs[0], a.inputs[1])
    lp = N.new("ShaderNodeLightPath")
    black = N.new("ShaderNodeBackground"); black.inputs[0].default_value = (0, 0, 0, 1)
    mix = N.new("ShaderNodeMixShader")
    L.new(lp.outputs["Is Camera Ray"], mix.inputs[0])
    L.new(a.outputs[0], mix.inputs[1]); L.new(black.outputs[0], mix.inputs[2])
    L.new(mix.outputs[0], out.inputs[0])

    # telón: halo de marca detrás, pegado a la cámara
    m, nt2, o2 = node_mat("Backdrop")
    N2, L2 = nt2.nodes, nt2.links
    tc2 = N2.new("ShaderNodeTexCoord")
    mp = N2.new("ShaderNodeMapping")
    mp.inputs["Location"].default_value = (0, -0.1, 0)
    mp.inputs["Scale"].default_value = (3.6, 5.2, 1) if not VERTICAL else (5.5, 4.4, 1)
    L2.new(tc2.outputs["Object"], mp.inputs[0])
    ln = N2.new("ShaderNodeVectorMath"); ln.operation = "LENGTH"
    L2.new(mp.outputs[0], ln.inputs[0])
    ramp = N2.new("ShaderNodeValToRGB")
    L2.new(ln.outputs["Value"], ramp.inputs[0])
    cr = ramp.color_ramp
    cr.interpolation = "B_SPLINE"
    halo = tuple(c * 0.09 for c in LAV_LIN)
    cr.elements[0].position = 0.0
    cr.elements[0].color = (*halo, 1)
    cr.elements[1].position = 0.95
    cr.elements[1].color = (0, 0, 0, 1)
    mid = cr.elements.new(0.4)
    mid.color = (*(c * 0.3 for c in halo), 1)
    em = N2.new("ShaderNodeEmission")
    L2.new(ramp.outputs[0], em.inputs[0])
    L2.new(em.outputs[0], o2.inputs[0])
    bd = flat("Backdrop", [(-1, -1), (1, -1), (1, 1), (-1, 1)], 0, m, cam)
    bd.location = (0, 0, -60)
    bd.scale = (110, 110, 1)
    bd.visible_glossy = False
    bd.visible_diffuse = False
    bd.visible_shadow = False

    def area(name, loc, size, energy, color, target=(0, 0.3, 0.5), sy=None):
        ld = bpy.data.lights.new(name, "AREA")
        ld.energy = energy
        ld.color = color
        ld.shape = "RECTANGLE"
        ld.size = size
        if sy:
            ld.size_y = sy
        ob = link(bpy.data.objects.new(name, ld))
        ob.location = loc
        ob.rotation_euler = (Vector(target) - Vector(loc)).to_track_quat("-Z", "Y").to_euler()
        return ob

    # luz principal grande: una de 5 dejaba un punto quemado en el bisel izquierdo de la tapa
    area("Key", (-5.5, -6.0, 5.5), 10.0, 1700, (1, 0.98, 0.96))
    area("Fill", (6.0, -4.5, 0.5), 6.0, 380, (0.85, 0.85, 1.0))
    # la tira izquierda va más atrás y más grande: con 1x8 dejaba un punto quemado en el bisel
    area("RimL", (-6.0, 7.0, 2.0), 2.0, 3000, LAVL_LIN, sy=8)
    area("RimR", (5.5, 5.0, 1.2), 1.0, 4300, LAV_LIN, sy=8)
    area("Top", (0, 0.8, 7.5), 3.5, 380, (0.9, 0.88, 1.0))


# ================================================================ animation
def ease_io(u, p=3.0):
    return 0.5 * (2 * u) ** p if u < 0.5 else 1 - 0.5 * (2 * (1 - u)) ** p


class Channel:
    """Spline de Hermite por tramos (idéntica a phone_scene). keys: (t, valor, modo[, p]).
    'stop' = velocidad 0 (stop->stop usa easing de potencia p); 'auto' = Catmull-Rom."""

    def __init__(self, keys, p=4.0):
        self.k = sorted(keys, key=lambda x: x[0])
        self.p = p

    def _vec(self, v):
        return list(v) if isinstance(v, (tuple, list)) else [v]

    def tangent(self, i):
        t, v, mode = self.k[i][:3]
        if mode == "stop" or i == 0 or i == len(self.k) - 1:
            return [0.0] * len(self._vec(v))
        t0, v0 = self.k[i - 1][0], self._vec(self.k[i - 1][1])
        t1, v1 = self.k[i + 1][0], self._vec(self.k[i + 1][1])
        return [(b - a) / (t1 - t0) for a, b in zip(v0, v1)]

    def __call__(self, t):
        k = self.k
        if t <= k[0][0]:
            r = self._vec(k[0][1])
        elif t >= k[-1][0]:
            r = self._vec(k[-1][1])
        else:
            i = max(j for j in range(len(k) - 1) if k[j][0] <= t)
            t0, v0, m0 = k[i][:3]
            t1, v1, m1 = k[i + 1][:3]
            p = k[i + 1][3] if len(k[i + 1]) > 3 else self.p
            h = t1 - t0
            u = (t - t0) / h
            v0, v1 = self._vec(v0), self._vec(v1)
            if (m0 == "stop" or i == 0) and (m1 == "stop" or i + 1 == len(k) - 1):
                e = ease_io(u, p)
                r = [a + (b - a) * e for a, b in zip(v0, v1)]
            else:
                ta, tb = self.tangent(i), self.tangent(i + 1)
                h00 = 2 * u ** 3 - 3 * u ** 2 + 1
                h10 = u ** 3 - 2 * u ** 2 + u
                h01 = -2 * u ** 3 + 3 * u ** 2
                h11 = u ** 3 - u ** 2
                r = [h00 * a + h10 * h * ma + h01 * b + h11 * h * mb
                     for a, b, ma, mb in zip(v0, v1, ta, tb)]
        return r[0] if len(r) == 1 else r


def step(keys, t):
    cur = keys[0][1]
    for kt, val in keys:
        if t >= kt - 1e-6:
            cur = val
    return cur


def rig_matrix(loc, yaw, pitch, roll):
    R = (Matrix.Rotation(math.radians(roll), 4, "Y")
         @ Matrix.Rotation(math.radians(pitch), 4, "X")
         @ Matrix.Rotation(math.radians(yaw), 4, "Z"))
    return Matrix.Translation(Vector(loc)) @ R


def lid_local(angle):
    return Matrix.Translation((0, HY, 0.0015)) @ Matrix.Rotation(math.radians(-angle), 4, "X")


# marco de la pantalla en coords de la tapa: X derecha, Y arriba de la UI, Z sale del panel
SCREEN_FRAME = Matrix.Translation((0, YS_MID, -0.0008)) @ Matrix.Rotation(math.radians(180), 4, "X")


def look_quat(pos, target, up):
    fwd = (Vector(target) - Vector(pos)).normalized()
    right = fwd.cross(Vector(up)).normalized()
    upv = right.cross(fwd)
    return Matrix((right, upv, -fwd)).transposed().to_quaternion()


def plan():
    """Guion de 8 s: llega cerrada girando, abre la tapa, enciende, vuelo por la UI, plano final."""
    T = {"end": 8.0}
    k = 1.75 if VERTICAL else 1.0   # el vertical necesita la cámara más lejos
    T["rig"] = dict(
        loc=Channel([(0, (0.6, 4.0, 0.9), "stop"), (1.6, (0.1, 0.8, 0.15), "auto"),
                     (2.4, (0, 0, 0), "stop"), (8.0, (0, 0, 0), "stop")], p=3),
        yaw=Channel([(0, 205, "stop"), (1.6, 300, "auto"), (2.4, 334, "stop", 3), (3.6, 344, "stop"),
                     (8.0, 350, "stop")]),
        pitch=Channel([(0, 38, "stop"), (1.6, 18, "auto"), (2.4, 4, "stop"), (8.0, 0, "stop")]),
        roll=Channel([(0, -16, "stop"), (1.6, -6, "auto"), (2.4, 0, "stop"), (8.0, 0, "stop")]),
    )
    T["lid"] = Channel([(0, 0, "stop"), (2.2, 0, "stop"), (3.4, OPEN, "stop", 3)])
    T["power"] = Channel([(0, 0, "stop"), (2.75, 0, "stop"), (3.15, 1.25, "stop", 2), (3.5, 1.0, "stop", 2)])
    T["cam_world"] = dict(
        pos=Channel([(0, (0.0, -12.0 * k, 3.0 * k), "stop"), (2.4, (0.2, -7.6 * k, 2.6 * k), "stop", 3),
                     (3.6, (0.0, -6.8 * k, 2.1 * k), "stop", 3), (4.2, (0.0, -6.6 * k, 2.0 * k), "stop")]),
        target=Channel([(0, (0, 0.3, 0.3), "stop"), (2.4, (0, 0.2, 0.55), "stop"),
                        (3.6, (0, 0.3, 0.85), "stop"), (4.2, (0, 0.3, 0.88), "stop")]),
        lens=Channel([(0, 50, "stop"), (4.2, 50, "stop")]),
    )
    T["switch"] = 4.2
    # coords del marco de la pantalla: (0,0,0) centro del panel, ±1.51 x ±0.98, Z hacia afuera
    T["cam_local"] = dict(
        pos=Channel([(4.2, None, "stop"),
                     (4.95, (0.95, 0.42, 1.55), "auto", 3),
                     (5.7, (-0.45, 0.05, 1.2), "auto"),
                     (6.4, (0.25, -0.40, 1.05), "stop"),
                     (7.4, (1.3 * k, -2.0 * k, 9.0 * k), "stop", 3.5),
                     (8.0, (1.34 * k, -2.05 * k, 9.2 * k), "stop", 2)]),
        target=Channel([(4.2, None, "stop"),
                        (4.95, (0.40, 0.25, 0.0), "auto", 3),
                        (5.7, (-0.20, -0.02, 0.0), "auto"),
                        (6.4, (0.10, -0.32, 0.0), "stop"),
                        (7.4, (0.0, -0.6, 0.0), "stop", 3.5),
                        (8.0, (0.0, -0.6, 0.0), "stop", 2)]),
        uang=Channel([(4.2, None, "stop"), (4.95, -7, "auto", 3), (5.7, 4, "auto"), (6.4, 0, "stop"),
                      (7.4, -3, "stop", 3.5), (8.0, -3, "stop")]),
        upz=Channel([(4.2, None, "stop"), (4.95, 0, "stop"), (8.0, 0, "stop")]),
        lens=Channel([(4.2, 50, "stop"), (4.95, 38, "stop"), (6.4, 38, "stop"), (7.4, 45, "stop")]),
    )
    T["screens"] = [(0, S[0])] + ([(5.3, S[1])] if len(SCREEN_IDS) > 1 else [])
    T["scroll"] = {S[0]: Channel([(4.6, 0, "stop"), (6.4, float(LAP.get("scroll", 1300)), "stop")], p=2.2)}
    if len(SCREEN_IDS) > 1:
        T["scroll"][S[1]] = Channel([(5.3, 0, "stop"), (7.0, 500, "stop")], p=2.2)
    return T


def bake(T, rig, pivot, cam, screens):
    sc = bpy.context.scene
    end_f = int(round(T["end"] * FPS))
    sc.frame_start, sc.frame_end = 1, end_f
    rg = T["rig"]

    def R(t):
        return rig_matrix(rg["loc"](t), rg["yaw"](t), rg["pitch"](t), rg["roll"](t))

    def F(t):
        return R(t) @ lid_local(T["lid"](t)) @ SCREEN_FRAME

    ts = T["switch"]
    cw, cl = T["cam_world"], T["cam_local"]
    Finv = F(ts).inverted()
    lpos, ltgt = Finv @ Vector(cw["pos"](ts)), Finv @ Vector(cw["target"](ts))
    lup = Finv.to_3x3() @ Vector((0, 0, 1))
    for name, val in (("pos", tuple(lpos)), ("target", tuple(ltgt)),
                      ("uang", math.degrees(math.atan2(lup.x, lup.y))),
                      ("upz", lup.z / max(1e-6, math.hypot(lup.x, lup.y)))):
        ch = cl[name]
        ch.k[0] = (ch.k[0][0], val, ch.k[0][2])

    prev_q = prev_cq = None
    cam.rotation_mode = "QUATERNION"
    hidden = {}
    for f in range(1, end_f + 1):
        t = (f - 1) / FPS
        loc, q, _ = R(t).decompose()
        if prev_q is not None and q.dot(prev_q) < 0:
            q.negate()
        prev_q = q
        rig.location, rig.rotation_quaternion = loc, q
        rig.keyframe_insert("location", frame=f)
        rig.keyframe_insert("rotation_quaternion", frame=f)
        pivot.rotation_euler = (math.radians(-T["lid"](t)), 0, 0)
        pivot.keyframe_insert("rotation_euler", frame=f)

        if t <= ts:
            pos, tgt = Vector(cw["pos"](t)), Vector(cw["target"](t))
            up, lens = Vector((0, 0, 1)), cw["lens"](t)
        else:
            M = F(t)
            a = math.radians(cl["uang"](t))
            pos, tgt = M @ Vector(cl["pos"](t)), M @ Vector(cl["target"](t))
            up = (M.to_3x3() @ Vector((math.sin(a), math.cos(a), cl["upz"](t)))).normalized()
            lens = cl["lens"](t)
        cq = look_quat(pos, tgt, up)
        if prev_cq is not None and cq.dot(prev_cq) < 0:
            cq.negate()
        prev_cq = cq
        cam.location, cam.rotation_quaternion = pos, cq
        cam.keyframe_insert("location", frame=f)
        cam.keyframe_insert("rotation_quaternion", frame=f)
        cam.data.lens = lens
        cam.data.keyframe_insert("lens", frame=f)
        dist = (tgt - pos).length
        cam.data.dof.focus_distance = dist
        cam.data.dof.keyframe_insert("focus_distance", frame=f)
        cam.data.dof.aperture_fstop = max(5.6, min(14.0, dist * 1.8))
        cam.data.dof.keyframe_insert("aperture_fstop", frame=f)

        cur = step(T["screens"], t)
        pw = T["power"](t)
        for sid, (ob, scroll, power) in screens.items():
            h = sid != cur
            if hidden.get(sid) != h or f == 1:
                ob.hide_render = ob.hide_viewport = h
                ob.keyframe_insert("hide_render", frame=f)
                ob.keyframe_insert("hide_viewport", frame=f)
                hidden[sid] = h
            if sid in T["scroll"]:
                # nunca bajar más allá del final real de la página: una captura más ancha que el
                # panel (p. ej. 1.85:1) se rellena abajo y el scroll mostraría ese relleno vacío
                page_h = bpy.data.images[f"lpage_{sid}.png"].size[1]
                max_scroll = max(0.0, page_h - (1964 - MB_PX))
                scroll.outputs[0].default_value = min(T["scroll"][sid](t), max_scroll)
                scroll.outputs[0].keyframe_insert("default_value", frame=f)
            power.outputs[0].default_value = pw
            power.outputs[0].keyframe_insert("default_value", frame=f)

    for ob in bpy.data.objects:
        _linearize(ob.animation_data)
        if ob.data is not None and hasattr(ob.data, "animation_data"):
            _linearize(ob.data.animation_data)
    for m in bpy.data.materials:
        if m.node_tree:
            _linearize(m.node_tree.animation_data)


def _fcurves(ad):
    if ad is None or ad.action is None:
        return []
    try:
        return list(ad.action.fcurves)
    except AttributeError:
        out = []
        for layer in ad.action.layers:
            for strip in layer.strips:
                for cb in strip.channelbags:
                    out.extend(cb.fcurves)
        return out


def _linearize(ad):
    for fc in _fcurves(ad):
        for kp in fc.keyframe_points:
            kp.interpolation = "CONSTANT" if fc.data_path.endswith(("hide_render", "hide_viewport")) else "LINEAR"


# ================================================================ render setup
def setup_render():
    sc = bpy.context.scene
    r = sc.render
    r.engine = "BLENDER_EEVEE"
    r.resolution_x, r.resolution_y = (1080, 1920) if VERTICAL else (1920, 1080)
    r.resolution_percentage = PCT
    r.fps = FPS
    r.use_motion_blur = True
    r.motion_blur_shutter = 0.5
    r.image_settings.file_format = "PNG"
    r.image_settings.color_mode = "RGB"
    r.image_settings.color_depth = "8"
    e = sc.eevee
    e.taa_render_samples = SAMPLES
    e.use_raytracing = True
    e.ray_tracing_method = "SCREEN"
    try:
        e.ray_tracing_options.resolution_scale = "1"
        e.ray_tracing_options.screen_trace_quality = 0.5
    except Exception:
        pass
    e.use_fast_gi = True
    e.use_shadows = True
    e.motion_blur_steps = 1
    try:
        e.clamp_surface_indirect = 10.0
    except Exception:
        pass
    vs = sc.view_settings
    for name in ("Khronos PBR Neutral", "AgX", "Filmic"):
        try:
            vs.view_transform = name
            break
        except TypeError:
            continue
    try:
        vs.look = "None"
    except TypeError:
        pass

    ng = bpy.data.node_groups.new("Comp", "CompositorNodeTree")
    sc.compositing_node_group = ng
    ng.interface.new_socket("Image", in_out="OUTPUT", socket_type="NodeSocketColor")
    N, L = ng.nodes, ng.links
    rl = N.new("CompositorNodeRLayers")
    g = N.new("CompositorNodeGlare")
    g.inputs["Type"].default_value = "Bloom"
    g.inputs["Threshold"].default_value = 1.5
    g.inputs["Strength"].default_value = 0.45
    g.inputs["Size"].default_value = 0.6
    try:
        g.inputs["Quality"].default_value = "High"
    except Exception:
        pass
    L.new(rl.outputs["Image"], g.inputs["Image"])
    ld = N.new("CompositorNodeLensdist")
    try:
        ld.inputs["Dispersion"].default_value = 0.01
        ld.inputs["Distortion"].default_value = 0.0
    except Exception:
        pass
    L.new(g.outputs["Image"], ld.inputs["Image"])
    go = N.new("NodeGroupOutput")
    L.new(ld.outputs["Image"], go.inputs[0])


def exclude_screens_from_lights():
    """El panel es emisivo y el vidrio negro casi espejo: las luces de estudio solo dejaban
    rayas y puntos quemados sobre la UI y el bisel (el reflejo del mundo se mantiene)."""
    coll = bpy.data.collections.new("NoStudioLights")
    for o in bpy.data.objects:
        if o.name.startswith(("Screen_", "Notch", "Glass")):
            coll.objects.link(o)
    for lo in [o for o in bpy.data.objects if o.type == "LIGHT"]:
        lo.light_linking.receiver_collection = coll
    for co in coll.collection_objects:
        co.light_linking.link_state = "EXCLUDE"


def build():
    reset()
    sc = bpy.context.scene
    camd = bpy.data.cameras.new("Cam")
    camd.sensor_fit = "VERTICAL" if VERTICAL else "HORIZONTAL"
    camd.sensor_width = camd.sensor_height = 36
    camd.clip_start = 0.01
    camd.clip_end = 300
    camd.dof.use_dof = True
    camd.dof.aperture_blades = 7
    cam = link(bpy.data.objects.new("Cam", camd))
    sc.camera = cam
    rig, pivot, screens = build_laptop()
    build_env(cam)
    exclude_screens_from_lights()
    setup_render()
    bake(plan(), rig, pivot, cam, screens)


def main():
    t0 = time.time()
    build()
    sc = bpy.context.scene
    tag = f"l{VERSION}" + ("v" if VERTICAL else "")
    print(f"[scene] built in {time.time() - t0:.1f}s, frames 1..{sc.frame_end}")
    if SAVE:
        bpy.ops.wm.save_as_mainfile(filepath=os.path.join(HERE, f"laptop{VERSION}.blend"))
    if TEST:
        os.makedirs(os.path.join(HERE, "tests"), exist_ok=True)
        for fr in [int(x) for x in TEST.split(",")]:
            sc.frame_set(fr)
            sc.render.filepath = os.path.join(HERE, "tests", f"{tag}_{fr:04d}.png")
            t1 = time.time()
            bpy.ops.render.render(write_still=True)
            print(f"[render] frame {fr} {time.time() - t1:.1f}s")
    if DO_RENDER:
        outdir = os.path.join(HERE, f"out{tag.upper()}")
        os.makedirs(outdir, exist_ok=True)
        sc.render.filepath = os.path.join(outdir, "")
        sc.render.use_overwrite = False
        t1 = time.time()
        bpy.ops.render.render(animation=True)
        print(f"[render] {sc.frame_end} frames in {time.time() - t1:.1f}s")


main()
