"""Acto 1 del reel de una app - iPhone 15 Pro procedural en Blender 5.x (EEVEE).
Originalmente hecho para el reel de la app Feria Effix 2026; todo lo propio de la app
sale de video.config.json (colores, ícono, grabado, pantallas y medidas de la UI).

Uso (headless, desde la raíz del repo de la app; ruta de Blender en Windows):
  "C:/Program Files/Blender Foundation/Blender 5.2/blender.exe" -b --factory-startup       --python <skill>/scripts/phone_scene.py -- --version 15 --test 1,46,91 --pct 50 --samples 16
  ... -- --version 30 --render

  --config FILE     video.config.json (por defecto en el directorio actual)

  --version 15|30   duración del acto (15 s -> 180 f, 30 s -> 390 f)
  --test LIST       renderiza solo esos fotogramas en tests/v<ver>_<frame>.png
  --render          renderiza la animación completa en out<ver>/####.png
  --samples N       muestras EEVEE (por defecto 64)
  --pct N           porcentaje de resolución (por defecto 100)
  --save            guarda el .blend en scene<ver>.blend

Unidades: 1 unidad = 100 mm. El teléfono mide 0.706 x 1.466 x 0.0825 (iPhone 15 Pro).
La pantalla es exactamente 1179:2556 (0.651 x 1.411) y su UV es planar sobre esa caja,
así que la captura nunca se estira.
Timeline: 30 fps, golpe musical cada 0.5 s (frame = 1 + 30*t).
"""
import bpy
import bmesh
import math
import os
import sys
import time
from mathutils import Vector, Matrix, Quaternion

import json

FPS = 30

# ---------------------------------------------------------------- args
argv = sys.argv[sys.argv.index("--") + 1:] if "--" in sys.argv else []


def arg(name, default=None, flag=False):
    if name in argv:
        if flag:
            return True
        return argv[argv.index(name) + 1]
    return default


VERSION = int(arg("--version", "15"))
TEST = arg("--test")
DO_RENDER = arg("--render", flag=True)
SAMPLES = int(arg("--samples", "64"))
PCT = int(arg("--pct", "100"))
SAVE = arg("--save", flag=True)

CFG = json.load(open(arg("--config", "video.config.json"), encoding="utf-8"))
HERE = os.path.abspath(os.path.join(CFG.get("out", "tools/video"), "blender"))
TEX = os.path.join(HERE, "tex")
ICON = os.path.abspath(CFG["brand"]["icon"])
BRAND = CFG["brand"]
PHONE = CFG["phone"]
_LAYOUT = PHONE.get("layout", {})
UI_SB = float(_LAYOUT.get("statusBar", 162))
UI_TOP = UI_SB + float(_LAYOUT.get("header", 0))
UI_NAV = float(_LAYOUT.get("navTop", 2556))
# Las 5 pantallas del guion (15 s usa las 3 primeras). Si hay menos, se repite la última.
SCREEN_IDS = list(dict.fromkeys(PHONE["screens"]))
S = (SCREEN_IDS + [SCREEN_IDS[-1]] * 5)[:5]
ENGRAVE = (PHONE.get("engrave", []) + ["", ""])[:2]

# ---------------------------------------------------------------- dims
PW, PH, PD = 0.706, 1.466, 0.0825
PR = 0.118            # radio esquina del cuerpo
SW, SH = 0.651, 1.411  # pantalla activa 1179x2556
SR = 0.098
ZF = PD / 2           # cara frontal
def hex2rgb(h):
    h = h.lstrip("#")
    return tuple(int(h[i:i + 2], 16) / 255 for i in (0, 2, 4))


LAV = hex2rgb(BRAND.get("primary", "#726e8d"))     # color de marca (luz de borde)
LAV_L = hex2rgb(BRAND.get("soft", "#aca9bf"))      # variante clara


def srgb2lin(c):
    return tuple(((x + 0.055) / 1.055) ** 2.4 if x > 0.04045 else x / 12.92 for x in c)


LAV_LIN = srgb2lin(LAV)
LAVL_LIN = srgb2lin(LAV_L)
GLOW = tuple(BRAND.get("glowLinear", (0.55, 0.47, 1.0)))  # emisivos del holograma (lineal)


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


def prism(name, pts, z0, z1, mats, parent=None, smooth=True):
    """Extruye un contorno 2D. Materiales: 0 = tapa z1, 1 = tapa z0, 2 = lados."""
    me = bpy.data.meshes.new(name)
    bm = bmesh.new()
    bot = [bm.verts.new((x, y, z0)) for x, y in pts]
    top = [bm.verts.new((x, y, z1)) for x, y in pts]
    ft = bm.faces.new(top)
    ft.material_index = 0
    fb = bm.faces.new(list(reversed(bot)))
    fb.material_index = 1
    n = len(pts)
    for i in range(n):
        f = bm.faces.new((bot[i], bot[(i + 1) % n], top[(i + 1) % n], top[i]))
        f.material_index = 2
    bm.normal_update()
    bm.to_mesh(me)
    bm.free()
    for p in me.polygons:
        p.use_smooth = smooth
    for m in mats:
        me.materials.append(m)
    ob = bpy.data.objects.new(name, me)
    return link(ob, parent)


def flat(name, pts, z, mat, parent=None, uv_box=None, flip=False):
    if flip:
        pts = list(reversed(pts))
    me = bpy.data.meshes.new(name)
    bm = bmesh.new()
    vs = [bm.verts.new((x, y, z)) for x, y in pts]
    bm.faces.new(vs)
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


def img(path, extension="EXTEND"):
    im = bpy.data.images.load(path, check_existing=True)
    im.colorspace_settings.name = "sRGB"
    return im


def screen_material(sid):
    """Composición: [barra de estado+header fijos] / página con scroll / [nav fija].
    y medido en píxeles desde arriba sobre una pantalla de 2556."""
    m, nt, out = node_mat(f"Screen_{sid}")
    N, L = nt.nodes, nt.links

    def math_node(op, a=None, b=None, clamp=False):
        n = N.new("ShaderNodeMath")
        n.operation = op
        n.use_clamp = clamp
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
    y = math_node("MULTIPLY", math_node("SUBTRACT", 1.0, v), 2556.0)

    scroll = N.new("ShaderNodeValue")
    scroll.name = "scroll"
    scroll.label = "scroll"
    scroll.outputs[0].default_value = 0.0

    def tex(path, vcoord):
        comb = N.new("ShaderNodeCombineXYZ")
        L.new(u, comb.inputs[0])
        L.new(vcoord, comb.inputs[1])
        t = N.new("ShaderNodeTexImage")
        t.image = img(path)
        t.extension = "EXTEND"
        t.interpolation = "Cubic"
        L.new(comb.outputs[0], t.inputs[0])
        return t.outputs[0], t.image.size[1]

    TOP_H, NAV_TOP, SB = UI_TOP, UI_NAV, UI_SB
    # top: v = 1 - y/375
    top_col, _ = tex(os.path.join(TEX, "top.png"), math_node("SUBTRACT", 1.0, math_node("DIVIDE", y, TOP_H)))
    # nav: v = 1 - (y-2313)/243
    nav_col, _ = tex(os.path.join(TEX, f"nav_{sid}.png"),
                     math_node("SUBTRACT", 1.0, math_node("DIVIDE", math_node("SUBTRACT", y, NAV_TOP), max(1.0, 2556.0 - NAV_TOP))))
    page_img = img(os.path.join(TEX, f"page_{sid}.png"))
    ph = float(page_img.size[1])
    row = math_node("ADD", math_node("SUBTRACT", y, SB), scroll.outputs[0])
    page_col, _ = tex(os.path.join(TEX, f"page_{sid}.png"), math_node("SUBTRACT", 1.0, math_node("DIVIDE", row, ph)))

    is_top = math_node("LESS_THAN", y, TOP_H)
    is_nav = math_node("GREATER_THAN", y, NAV_TOP)
    mix1 = N.new("ShaderNodeMix")
    mix1.data_type = "RGBA"
    L.new(is_top, mix1.inputs["Factor"])
    L.new(page_col, mix1.inputs[6])
    L.new(top_col, mix1.inputs[7])
    mix2 = N.new("ShaderNodeMix")
    mix2.data_type = "RGBA"
    L.new(is_nav, mix2.inputs["Factor"])
    L.new(mix1.outputs[2], mix2.inputs[6])
    L.new(nav_col, mix2.inputs[7])

    bsdf = N.new("ShaderNodeBsdfPrincipled")
    bsdf.inputs["Base Color"].default_value = (0, 0, 0, 1)
    bsdf.inputs["Roughness"].default_value = 0.1
    bsdf.inputs["Specular IOR Level"].default_value = 0.08
    L.new(mix2.outputs[2], bsdf.inputs["Emission Color"])
    bsdf.inputs["Emission Strength"].default_value = 1.12
    L.new(bsdf.outputs[0], out.inputs[0])
    return m, scroll


def glow_material(name, color, strength, radial=False, fade_z=False):
    """Emisivo con transparencia (anillos, disco y haz holográfico)."""
    m, nt, out = node_mat(name)
    N, L = nt.nodes, nt.links
    em = N.new("ShaderNodeEmission")
    em.inputs[0].default_value = (*color, 1)
    em.inputs[1].default_value = strength
    em.name = "emit"
    tr = N.new("ShaderNodeBsdfTransparent")
    mix = N.new("ShaderNodeMixShader")
    if radial or fade_z:
        tc = N.new("ShaderNodeTexCoord")
        sep = N.new("ShaderNodeSeparateXYZ")
        L.new(tc.outputs["Object"], sep.inputs[0])
        if radial:
            vl = N.new("ShaderNodeVectorMath")
            vl.operation = "LENGTH"
            L.new(tc.outputs["Object"], vl.inputs[0])
            ramp = N.new("ShaderNodeValToRGB")
            L.new(vl.outputs["Value"], ramp.inputs[0])
            # el disco mide r=1 en coords objeto
            cr = ramp.color_ramp
            cr.elements[0].position = 0.0
            cr.elements[0].color = (0.55, 0.55, 0.55, 1)
            cr.elements[1].position = 1.0
            cr.elements[1].color = (0, 0, 0, 1)
            e = cr.elements.new(0.72)
            e.color = (0.12, 0.12, 0.12, 1)
            e2 = cr.elements.new(0.93)
            e2.color = (0.5, 0.5, 0.5, 1)
            fac = ramp.outputs[0]
        else:
            ramp = N.new("ShaderNodeValToRGB")
            L.new(sep.outputs[2], ramp.inputs[0])
            cr = ramp.color_ramp
            cr.elements[0].position = 0.0
            cr.elements[0].color = (0.5, 0.5, 0.5, 1)
            cr.elements[1].position = 0.75
            cr.elements[1].color = (0, 0, 0, 1)
            fac = ramp.outputs[0]
            lw = N.new("ShaderNodeLayerWeight")
            lw.inputs[0].default_value = 0.35
            mul = N.new("ShaderNodeMath"); mul.operation = "MULTIPLY"
            L.new(ramp.outputs[0], mul.inputs[0]); L.new(lw.outputs["Facing"], mul.inputs[1])
            fac = mul.outputs[0]
        L.new(fac, mix.inputs[0])
    else:
        mix.inputs[0].default_value = 1.0
    L.new(tr.outputs[0], mix.inputs[1])
    L.new(em.outputs[0], mix.inputs[2])
    L.new(mix.outputs[0], out.inputs[0])
    m.surface_render_method = "BLENDED"
    m.use_transparency_overlap = True
    try:
        m.use_backface_culling = False
    except AttributeError:
        pass
    return m, em


# ================================================================ build phone
def build_phone():
    rig = link(bpy.data.objects.new("PhoneRig", None))
    rig.rotation_mode = "QUATERNION"

    ti = principled("Titanium", (0.20, 0.195, 0.21), metallic=1.0, rough=0.26, aniso=0.0)
    ti_btn = principled("TitaniumBtn", (0.24, 0.235, 0.25), metallic=1.0, rough=0.3)
    front = principled("FrontGlass", (0.004, 0.004, 0.005), rough=0.04, spec=0.5, coat=1.0)
    back = principled("BackGlass", (0.008, 0.008, 0.011), rough=0.4, spec=0.25)
    plateau_m = principled("PlateauGlass", (0.012, 0.012, 0.015), rough=0.12, spec=0.5, coat=0.6)
    lens_glass = principled("LensGlass", (0.0, 0.0, 0.0), rough=0.03, spec=1.0, coat=1.0)
    lens_inner = principled("LensInner", (0.01, 0.008, 0.02), metallic=0.6, rough=0.15, emit=(0.18, 0.12, 0.35), emit_s=0.06)
    island_m = principled("Island", (0.0, 0.0, 0.0), rough=0.3, spec=0.12)
    flash_m = principled("Flash", (0.85, 0.8, 0.65), rough=0.5)
    engr = principled("Engrave", (0.05, 0.05, 0.058), metallic=0.6, rough=0.2)

    body = prism("Body", rrect(PW, PH, PR, 32), -PD / 2, PD / 2, [front, back, ti], rig)
    bevel(body, 0.016, 8)

    # pantallas (una por captura; se alternan con hide_render)
    screens = {}
    for sid in SCREEN_IDS:
        mat, scroll = screen_material(sid)
        ob = flat(f"Screen_{sid}", rrect(SW, SH, SR, 32), ZF + 0.0004, mat, rig,
                  uv_box=(-SW / 2, -SH / 2, SW / 2, SH / 2))
        ob.visible_shadow = False
        screens[sid] = (ob, scroll)

    k = SW / 393.0  # unidades por punto iOS
    iw, ih = 126 * k, 37 * k
    flat("Island", rrect(iw, ih, ih / 2 - 1e-4, 16, 0, SH / 2 - 11 * k - ih / 2), ZF + 0.0008, island_m, rig)

    # botones laterales
    def button(name, side, yc, length):
        me_pts = rrect(0.016, length, 0.0079, 8)
        x = side * (PW / 2 + 0.002)
        ob = prism(name, [(x + px * 0.6, yc + py) for px, py in me_pts], -0.016, 0.016, [ti_btn] * 3, rig)
        bevel(ob, 0.006, 4, 30)
        return ob

    button("BtnAction", -1, 0.43, 0.07)
    button("BtnVolUp", -1, 0.29, 0.115)
    button("BtnVolDn", -1, 0.15, 0.115)
    button("BtnPower", 1, 0.25, 0.18)

    # módulo de cámaras (espalda, z negativo). Vista desde atrás = espejo en X.
    cx, cy, cs = PW / 2 - 0.042 - 0.18, PH / 2 - 0.042 - 0.18, 0.36
    plat = prism("Plateau", rrect(cs, cs, 0.085, 16, cx, cy), -PD / 2 - 0.013, -PD / 2 + 0.001,
                 [plateau_m, plateau_m, plateau_m], rig)
    bevel(plat, 0.005, 4)
    zb = -PD / 2 - 0.013
    lens_pos = [(cx + 0.088, cy + 0.088), (cx + 0.088, cy - 0.088), (cx - 0.082, cy)]
    for i, (lx, ly) in enumerate(lens_pos):
        ring = prism(f"LensRing{i}", circle_pts(0.074, 64, lx, ly), zb - 0.022, zb + 0.001, [ti, ti, ti], rig)
        bevel(ring, 0.006, 4)
        flat(f"LensBlack{i}", circle_pts(0.064, 64, lx, ly), zb - 0.0225, island_m, rig, flip=True)
        g = prism(f"LensGlass{i}", circle_pts(0.05, 64, lx, ly), zb - 0.0245, zb - 0.02, [lens_glass] * 3, rig)
        bevel(g, 0.004, 3)
        flat(f"LensIn{i}", circle_pts(0.022, 48, lx, ly), zb - 0.0247, lens_inner, rig, flip=True)
    fx, fy = cx - 0.092, cy + 0.105
    f = prism("Flash", circle_pts(0.022, 32, fx, fy), zb - 0.002, zb + 0.001, [flash_m] * 3, rig)
    prism("Lidar", circle_pts(0.02, 32, cx - 0.092, cy - 0.105), zb - 0.002, zb + 0.001, [island_m] * 3, rig)

    # grabado sutil en la espalda
    cu = bpy.data.curves.new("EngraveTxt", "FONT")
    cu.body = ENGRAVE[0]
    try:
        cu.font = bpy.data.fonts.load("C:/Windows/Fonts/seguisb.ttf")
    except Exception:
        pass
    cu.size = 0.075
    cu.align_x = "CENTER"
    cu.align_y = "CENTER"
    cu.extrude = 0.0006
    txt = link(bpy.data.objects.new("Engrave", cu), rig)
    txt.data.materials.append(engr)
    txt.location = (0, -0.12, -PD / 2 - 0.0004)
    txt.rotation_euler = (0, math.radians(180), 0)
    cu2 = bpy.data.curves.new("EngraveTxt2", "FONT")
    cu2.body = ENGRAVE[1]
    cu2.font = cu.font
    cu2.size = 0.04
    cu2.align_x = "CENTER"
    cu2.align_y = "CENTER"
    cu2.extrude = 0.0006
    t2 = link(bpy.data.objects.new("Engrave2", cu2), rig)
    t2.data.materials.append(engr)
    t2.location = (0, -0.2, -PD / 2 - 0.0004)
    t2.rotation_euler = (0, math.radians(180), 0)

    return rig, screens


def build_holo(rig):
    root = link(bpy.data.objects.new("HoloRoot", None), rig)
    root.location = (0, -0.06, ZF + 0.001)
    rings = []
    ring_m, ring_em = glow_material("RingGlow", GLOW, 18.0)
    for i, r in enumerate([0.17, 0.215, 0.26, 0.30]):
        bpy.ops.mesh.primitive_torus_add(major_radius=r, minor_radius=0.0032 if i % 2 else 0.0022,
                                         major_segments=128, minor_segments=8, location=(0, 0, 0))
        t = bpy.context.active_object
        t.name = f"Ring{i}"
        t.data.materials.append(ring_m)
        t.parent = root
        t.location = (0, 0, 0.004 + i * 0.0025)
        rings.append(t)
    disc_m, disc_em = glow_material("DiscGlow", GLOW, 4.0, radial=True)
    disc = flat("HoloDisc", circle_pts(1.0, 96), 0.0, disc_m, root)
    disc.scale = (0.31, 0.31, 1)
    disc.location = (0, 0, 0.002)
    # haz cilíndrico que se desvanece hacia arriba
    beam_m, beam_em = glow_material("BeamGlow", GLOW, 2.2, fade_z=True)
    bpy.ops.mesh.primitive_cylinder_add(vertices=96, radius=1.0, depth=1.0, end_fill_type="NOTHING", location=(0, 0, 0.5))
    beam = bpy.context.active_object
    beam.name = "HoloBeam"
    bpy.ops.object.transform_apply(location=True)
    beam.data.materials.append(beam_m)
    beam.parent = root
    beam.scale = (0.30, 0.30, 0.28)
    for o in rings + [disc, beam]:
        o.visible_shadow = False

    # tarjeta del ícono
    icon_face = bpy.data.materials.new("IconFace")
    icon_face.use_nodes = True
    nt = icon_face.node_tree
    b = nt.nodes["Principled BSDF"]
    t = nt.nodes.new("ShaderNodeTexImage")
    t.image = img(ICON)
    t.extension = "EXTEND"
    nt.links.new(t.outputs[0], b.inputs["Base Color"])
    nt.links.new(t.outputs[0], b.inputs["Emission Color"])
    b.inputs["Emission Strength"].default_value = 0.9
    b.inputs["Roughness"].default_value = 0.18
    b.inputs["Coat Weight"].default_value = 1.0
    side = principled("IconSide", (0.55, 0.5, 0.8), metallic=1.0, rough=0.18, emit=GLOW, emit_s=0.6)
    cardp = link(bpy.data.objects.new("CardPivot", None), root)
    cardp.rotation_mode = "QUATERNION"
    cs, cr = 0.29, 0.068
    card = prism("IconCard", rrect(cs, cs, cr, 16), -0.018, 0.018, [icon_face, icon_face, side], cardp)
    # UV planar en la cara frontal
    me = card.data
    uvl = me.uv_layers.new(name="UVMap")
    for poly in me.polygons:
        for li in poly.loop_indices:
            co = me.vertices[me.loops[li].vertex_index].co
            uvl.data[li].uv = ((co.x + cs / 2) / cs, (co.y + cs / 2) / cs)
    bevel(card, 0.007, 5)
    card.location = (0, cs / 2, 0)  # pivote en el borde inferior de la tarjeta
    return dict(root=root, rings=rings, disc=disc, beam=beam, card=cardp,
                emits=[(ring_em, 18.0), (disc_em, 4.0), (beam_em, 2.2)], objs=rings + [disc, beam, card])


def build_env(cam):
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

    def band(axis_out, center, width, other_out=None, lo=-2, hi=2):
        # 1 - smoothstep(|a-center|) ...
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
        L.new(fac, e.inputs[1])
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
    acc = add_light(band(X, 0.78, 0.13, Z, -0.35), (1, 1, 1), 9.0, acc)          # softbox derecho
    acc = add_light(band(X, -0.80, 0.10, Z, -0.2), LAVL_LIN, 7.0, acc)            # tira lavanda izq
    acc = add_light(band(Z, 0.92, 0.08), (1, 1, 1), 2.0, acc)                     # cenital
    acc = add_light(band(Y, 0.85, 0.07, Z, 0.1), LAV_LIN, 4.0, acc)               # tira trasera
    base = N.new("ShaderNodeBackground")
    base.inputs[0].default_value = (0.004, 0.004, 0.006, 1)
    a = N.new("ShaderNodeAddShader")
    L.new(acc, a.inputs[0]); L.new(base.outputs[0], a.inputs[1])
    # la cámara ve negro puro (el fondo lo pone el telón)
    lp = N.new("ShaderNodeLightPath")
    black = N.new("ShaderNodeBackground"); black.inputs[0].default_value = (0, 0, 0, 1)
    mix = N.new("ShaderNodeMixShader")
    L.new(lp.outputs["Is Camera Ray"], mix.inputs[0])
    L.new(a.outputs[0], mix.inputs[1]); L.new(black.outputs[0], mix.inputs[2])
    L.new(mix.outputs[0], out.inputs[0])

    # telón: halo lavanda detrás, pegado a la cámara
    m, nt2, o2 = node_mat("Backdrop")
    N2, L2 = nt2.nodes, nt2.links
    tc2 = N2.new("ShaderNodeTexCoord")
    mp = N2.new("ShaderNodeMapping")
    mp.inputs["Location"].default_value = (0, -0.16, 0)
    mp.inputs["Scale"].default_value = (5.5, 4.4, 1)
    L2.new(tc2.outputs["Object"], mp.inputs[0])
    ln = N2.new("ShaderNodeVectorMath"); ln.operation = "LENGTH"
    L2.new(mp.outputs[0], ln.inputs[0])
    ramp = N2.new("ShaderNodeValToRGB")
    L2.new(ln.outputs["Value"], ramp.inputs[0])
    cr = ramp.color_ramp
    cr.interpolation = "B_SPLINE"
    cr.elements[0].position = 0.0
    cr.elements[0].color = (0.034, 0.028, 0.068, 1)
    cr.elements[1].position = 0.95
    cr.elements[1].color = (0, 0, 0, 1)
    mid = cr.elements.new(0.4)
    mid.color = (0.011, 0.009, 0.022, 1)
    em = N2.new("ShaderNodeEmission")
    em.name = "emit"
    L2.new(ramp.outputs[0], em.inputs[0])
    em.inputs[1].default_value = 1.0
    L2.new(em.outputs[0], o2.inputs[0])
    bd = flat("Backdrop", [(-1, -1), (1, -1), (1, 1), (-1, 1)], 0, m, cam)
    bd.location = (0, 0, -40)
    bd.scale = (70, 70, 1)
    bd.visible_glossy = False
    bd.visible_diffuse = False
    bd.visible_shadow = False

    # luces de estudio (espacio mundo; el teléfono vive alrededor del origen)
    def area(name, loc, size, energy, color, target=(0, 0, 0), shape="RECTANGLE", sy=None):
        ld = bpy.data.lights.new(name, "AREA")
        ld.energy = energy
        ld.color = color
        ld.shape = shape
        ld.size = size
        if sy:
            ld.size_y = sy
        ob = link(bpy.data.objects.new(name, ld))
        ob.location = loc
        d = Vector(target) - Vector(loc)
        ob.rotation_euler = d.to_track_quat("-Z", "Y").to_euler()
        return ob

    area("Key", (-3.2, -3.6, 3.0), 3.0, 900, (1, 0.98, 0.96))
    area("Fill", (3.5, -2.5, -0.5), 3.5, 160, (0.85, 0.85, 1.0))
    area("RimL", (-3.0, 3.2, 1.0), 0.6, 1300, LAVL_LIN, shape="RECTANGLE", sy=5)
    area("RimR", (3.0, 3.0, 0.4), 0.6, 1500, LAV_LIN, shape="RECTANGLE", sy=5)
    area("Top", (0, 0.5, 4.5), 2.0, 120, (0.9, 0.88, 1.0))


# ================================================================ animation
def ease_io(u, p=3.0):
    return 0.5 * (2 * u) ** p if u < 0.5 else 1 - 0.5 * (2 * (1 - u)) ** p


class Channel:
    """Spline de Hermite por tramos. keys: (t, valor, modo). modo 'stop' = velocidad 0
    (tramo stop->stop usa easing fuerte de potencia `p`), 'auto' = Catmull-Rom (pasa de largo)."""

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
            stop0 = m0 == "stop" or i == 0
            stop1 = m1 == "stop" or i + 1 == len(k) - 1
            if stop0 and stop1:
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


def phone_matrix(loc, yaw, pitch, roll):
    R = (Matrix.Rotation(math.radians(roll), 4, "Y")
         @ Matrix.Rotation(math.radians(pitch), 4, "X")
         @ Matrix.Rotation(math.radians(yaw), 4, "Z")
         @ Matrix.Rotation(math.radians(90), 4, "X"))
    return Matrix.Translation(Vector(loc)) @ R


def look_quat(pos, target, up):
    fwd = (Vector(target) - Vector(pos)).normalized()
    right = fwd.cross(Vector(up)).normalized()
    upv = right.cross(fwd)
    m = Matrix((right, upv, -fwd)).transposed()
    return m.to_quaternion()


def plan(version):
    """Devuelve el guion de animación en segundos."""
    T = {}
    if version == 15:
        T["end"] = 6.0
        T["phone"] = dict(
            loc=Channel([(0, (0.25, 1.8, 0.35), "stop"), (1.5, (0.05, 0.4, 0.05), "auto"),
                         (2.5, (0, 0, 0), "stop"), (3.0, (0, 0, 0), "stop")], p=3),
            yaw=Channel([(0, 128, "stop"), (1.5, 205, "stop", 3), (2.5, 352, "stop", 4.5),
                         (3.0, 356, "stop"), (6.0, 360, "stop")]),
            pitch=Channel([(0, 18, "stop"), (1.5, 6, "auto"), (2.5, -4, "stop"), (3.0, -4, "stop"),
                           (3.7, -48, "stop", 3), (6.0, -58, "stop", 2)]),
            roll=Channel([(0, -28, "stop"), (1.5, -10, "auto"), (2.5, 2, "stop"), (3.0, 0, "stop"),
                          (6.0, 0, "stop")]),
        )
        T["cam_world"] = dict(
            pos=Channel([(0, (0.0, -9.5, 0.35), "stop"), (1.5, (0.0, -5.2, 0.15), "auto"),
                         (2.5, (0.0, -3.15, 0.05), "stop"), (3.0, (0.0, -3.0, 0.05), "stop")], p=3),
            target=Channel([(0, (0, 0, 0.05), "stop"), (3.0, (0, 0, 0), "stop")]),
            lens=Channel([(0, 55, "stop"), (3.0, 55, "stop")]),
        )
        T["switch"] = 3.0
        # coords locales del teléfono: X ancho, Y alto, Z sale de la pantalla (cara en z=ZF)
        z = ZF
        T["cam_local"] = dict(
            pos=Channel([(3.0, None, "stop"),
                         (3.42, (0.42, 0.66, 0.85), "auto", 3),
                         (3.62, (-0.10, 0.32, 0.55), "auto"),
                         (3.92, (-0.30, -0.02, 0.50), "auto"),
                         (4.12, (0.20, -0.26, 0.48), "auto"),
                         (4.75, (0.30, -0.40, 0.62), "stop"),
                         (5.75, (0.42, -1.22, 0.55), "stop", 3.5),
                         (6.0, (0.40, -1.27, 0.55), "stop", 2)]),
            target=Channel([(3.0, None, "stop"),
                            (3.42, (0.12, 0.42, z), "auto", 3),
                            (3.62, (-0.02, 0.18, z), "auto"),
                            (3.92, (-0.10, -0.08, z), "auto"),
                            (4.12, (0.05, -0.22, z), "auto"),
                            (4.75, (0.0, -0.18, z), "stop"),
                            (5.75, (0.0, -0.06, 0.24), "stop", 3.5),
                            (6.0, (0.0, -0.06, 0.25), "stop", 2)]),
            uang=Channel([(3.0, None, "stop"), (3.42, -32, "auto", 3), (3.62, -18, "auto"),
                          (3.92, 8, "auto"), (4.12, 24, "auto"), (4.75, 14, "stop"),
                          (5.75, -12, "stop", 3.5), (6.0, -12, "stop")]),
            upz=Channel([(3.0, None, "stop"), (3.5, 0, "stop"), (4.75, 0, "stop"), (5.75, 5, "stop", 3.5)]),
            lens=Channel([(3.0, 55, "stop"), (3.6, 32, "stop"), (4.75, 32, "stop"), (5.6, 30, "stop")]),
        )
        T["screens"] = [(0, S[0]), (3.5, S[1]), (4.0, S[2])]
        T["scroll"] = {S[1]: Channel([(3.5, 120, "stop"), (4.0, 520, "stop")], p=2),
                       S[2]: Channel([(4.0, 260, "stop"), (5.0, 0, "stop")], p=3)}
        T["holo"] = 5.0
    else:
        T["end"] = 13.0
        T["phone"] = dict(
            loc=Channel([(0, (0.3, 2.2, 0.4), "stop"), (2.5, (0.05, 0.5, 0.05), "auto"),
                         (4.0, (0, 0, 0), "stop"), (5.0, (0, 0, 0), "stop")], p=3),
            yaw=Channel([(0, 110, "stop"), (2.5, 205, "stop", 3), (4.0, 352, "stop", 4.5),
                         (5.0, 357, "stop"), (13.0, 360, "stop")]),
            pitch=Channel([(0, 20, "stop"), (2.5, 6, "auto"), (4.0, -4, "stop"), (5.0, -6, "stop"),
                           (6.0, -40, "stop", 3), (13.0, -55, "stop", 2)]),
            roll=Channel([(0, -30, "stop"), (2.5, -10, "auto"), (4.0, 2, "stop"), (5.0, 0, "stop"),
                          (13.0, 0, "stop")]),
        )
        T["cam_world"] = dict(
            pos=Channel([(0, (0.0, -10.5, 0.4), "stop"), (2.5, (0.0, -5.5, 0.15), "auto"),
                         (4.0, (0.0, -3.15, 0.05), "stop"), (5.0, (0.0, -2.95, 0.05), "stop")], p=3),
            target=Channel([(0, (0, 0, 0.05), "stop"), (5.0, (0, 0, 0), "stop")]),
            lens=Channel([(0, 55, "stop"), (5.0, 55, "stop")]),
        )
        T["switch"] = 5.0
        z = ZF
        # 6-7.5 S[1]: barrido lateral | 7.5-9 S[2]: picado | 9-10.5 S[3]: giro | 10.5-12 S[4]: rasante
        T["cam_local"] = dict(
            pos=Channel([(5.0, None, "stop"),
                         (5.85, (0.0, 0.05, 1.25), "auto", 2.5),
                         (6.05, (-0.38, 0.35, 0.72), "auto"),
                         (7.2, (0.30, 0.18, 0.62), "auto"),
                         (7.62, (0.05, 0.10, 0.95), "auto"),
                         (8.75, (0.02, -0.05, 0.60), "auto"),
                         (9.12, (0.36, 0.20, 0.60), "auto"),
                         (10.2, (-0.30, 0.02, 0.60), "auto"),
                         (10.62, (0.0, 0.62, 0.32), "auto"),
                         (11.75, (0.05, -0.20, 0.34), "stop"),
                         (12.8, (0.42, -1.22, 0.55), "stop", 3.5),
                         (13.0, (0.40, -1.27, 0.55), "stop", 2)]),
            target=Channel([(5.0, None, "stop"),
                            (5.85, (0.0, 0.05, z), "auto", 2.5),
                            (6.05, (-0.12, 0.30, z), "auto"),
                            (7.2, (0.10, 0.18, z), "auto"),
                            (7.62, (0.03, 0.06, z), "auto"),
                            (8.75, (0.0, -0.02, z), "auto"),
                            (9.12, (0.06, 0.18, z), "auto"),
                            (10.2, (-0.05, 0.02, z), "auto"),
                            (10.62, (0.0, 0.25, z), "auto"),
                            (11.75, (0.0, -0.50, z), "stop"),
                            (12.8, (0.0, -0.06, 0.24), "stop", 3.5),
                            (13.0, (0.0, -0.06, 0.25), "stop", 2)]),
            uang=Channel([(5.0, None, "stop"), (5.85, 0, "auto", 2.5), (6.05, -20, "auto"),
                          (7.2, -8, "auto"), (7.62, 40, "auto"), (8.75, 95, "auto"),
                          (9.12, 25, "auto"), (10.2, -35, "auto"), (10.62, -10, "auto"),
                          (11.75, 0, "stop"), (12.8, -12, "stop"), (13.0, -12, "stop")]),
            upz=Channel([(5.0, None, "stop"), (5.85, 0, "stop"), (11.75, 0, "stop"), (12.8, 5, "stop", 3.5)]),
            lens=Channel([(5.0, 55, "stop"), (5.9, 40, "stop"), (6.1, 30, "stop"), (12.0, 30, "stop"),
                          (12.6, 30, "stop")]),
        )
        T["screens"] = [(0, S[0]), (6.0, S[1]), (7.5, S[2]), (9.0, S[3]), (10.5, S[4])]
        # Scroll en px de la textura de página (0 = arriba). Si una id se repite gana el último.
        T["scroll"] = {S[1]: Channel([(6.0, 0, "stop"), (7.5, 700, "stop")], p=2.2),
                       S[2]: Channel([(7.5, 300, "stop"), (9.0, 0, "stop")], p=2.2),
                       S[3]: Channel([(9.0, 0, "stop"), (10.5, 650, "stop")], p=2.2),
                       S[4]: Channel([(10.5, 0, "stop"), (12.0, 900, "stop")], p=2.2)}
        T["holo"] = 12.0
    return T


def bake(T, rig, cam, screens, holo):
    sc = bpy.context.scene
    end_f = int(round(T["end"] * FPS))
    sc.frame_start, sc.frame_end = 1, end_f
    ph = T["phone"]

    def P(t):
        return phone_matrix(ph["loc"](t), ph["yaw"](t), ph["pitch"](t), ph["roll"](t))

    # completar la primera llave local con la pose de mundo en el instante del cambio
    ts = T["switch"]
    cw = T["cam_world"]
    Pinv = P(ts).inverted()
    wpos, wtgt = Vector(cw["pos"](ts)), Vector(cw["target"](ts))
    lpos, ltgt = Pinv @ wpos, Pinv @ wtgt
    wup = Vector((0, 0, 1))
    lup = (Pinv.to_3x3() @ wup)
    uang0 = math.degrees(math.atan2(lup.x, lup.y))
    cl = T["cam_local"]
    upz0 = lup.z / max(1e-6, math.hypot(lup.x, lup.y))
    for name, val in (("pos", tuple(lpos)), ("target", tuple(ltgt)), ("uang", uang0), ("upz", upz0)):
        ch = cl[name]
        ch.k[0] = (ch.k[0][0], val, ch.k[0][2])

    prev_q = None
    prev_cq = None
    cam.rotation_mode = "QUATERNION"
    rig.rotation_mode = "QUATERNION"
    hidden_state = {}
    holo_t0 = T["holo"]
    for f in range(1, end_f + 1):
        t = (f - 1) / FPS
        M = P(t)
        loc, q, _ = M.decompose()
        if prev_q is not None and q.dot(prev_q) < 0:
            q.negate()
        prev_q = q
        rig.location = loc
        rig.rotation_quaternion = q
        rig.keyframe_insert("location", frame=f)
        rig.keyframe_insert("rotation_quaternion", frame=f)

        if t <= ts:
            pos, tgt = Vector(cw["pos"](t)), Vector(cw["target"](t))
            up = Vector((0, 0, 1))
            lens = cw["lens"](t)
        else:
            lp_, lt_ = Vector(cl["pos"](t)), Vector(cl["target"](t))
            a = math.radians(cl["uang"](t))
            lu = Vector((math.sin(a), math.cos(a), cl["upz"](t)))
            pos, tgt = M @ lp_, M @ lt_
            up = (M.to_3x3() @ lu).normalized()
            lens = cl["lens"](t)
        cq = look_quat(pos, tgt, up)
        if prev_cq is not None and cq.dot(prev_cq) < 0:
            cq.negate()
        prev_cq = cq
        cam.location = pos
        cam.rotation_quaternion = cq
        cam.keyframe_insert("location", frame=f)
        cam.keyframe_insert("rotation_quaternion", frame=f)
        cam.data.lens = lens
        cam.data.keyframe_insert("lens", frame=f)
        cam.data.dof.focus_distance = (tgt - pos).length
        cam.data.dof.keyframe_insert("focus_distance", frame=f)
        dist = (tgt - pos).length
        cam.data.dof.aperture_fstop = max(4.0, min(9.0, dist * 2.0))
        cam.data.dof.keyframe_insert("aperture_fstop", frame=f)

        cur = step(T["screens"], t)
        for sid, (ob, scroll) in screens.items():
            h = sid != cur
            if hidden_state.get(sid) != h or f == 1:
                ob.hide_render = h
                ob.hide_viewport = h
                ob.keyframe_insert("hide_render", frame=f)
                ob.keyframe_insert("hide_viewport", frame=f)
                hidden_state[sid] = h
            if sid in T["scroll"]:
                scroll.outputs[0].default_value = T["scroll"][sid](t)
                scroll.outputs[0].keyframe_insert("default_value", frame=f)

        # holograma
        ht = t - holo_t0
        vis = ht >= -1e-6
        for o in holo["objs"]:
            if hidden_state.get(o.name) != (not vis) or f == 1:
                o.hide_render = not vis
                o.keyframe_insert("hide_render", frame=f)
                hidden_state[o.name] = not vis
        hp = max(0.0, ht)
        ring_s = 1 - (1 - min(1.0, hp / 0.45)) ** 4 if vis else 0.001
        for i, r in enumerate(holo["rings"]):
            d = max(0.0, min(1.0, (hp - i * 0.06) / 0.45))
            s = 1 - (1 - d) ** 4
            # pulso en cada golpe (0.5 s)
            pulse = math.exp(-((hp % 0.5) / 0.12)) * 0.05 if hp > 0.4 else 0.0
            s = max(0.001, s * (1 + pulse))
            r.scale = (s, s, s)
            r.keyframe_insert("scale", frame=f)
        holo["disc"].scale = (0.31 * max(0.001, ring_s), 0.31 * max(0.001, ring_s), 1)
        holo["disc"].keyframe_insert("scale", frame=f)
        beam_h = 0.28 * (1 - (1 - min(1.0, hp / 0.6)) ** 3)
        holo["beam"].scale = (0.30 * max(0.001, ring_s), 0.30 * max(0.001, ring_s), max(0.001, beam_h))
        holo["beam"].keyframe_insert("scale", frame=f)
        pulse_e = 1.0 + 1.0 * math.exp(-((hp % 0.5) / 0.1)) if hp > 0 else 1.0
        flash = 1.0 + 1.5 * math.exp(-hp / 0.15) if vis else 1.0
        for em, base in holo["emits"]:
            em.inputs[1].default_value = base * pulse_e * flash
            em.inputs[1].keyframe_insert("default_value", frame=f)
        # tarjeta: sube de la pantalla girando y queda de frente a la cámara
        u = min(1.0, hp / 0.78)
        e = 1 - (1 - u) ** 4
        bob = 0.006 * math.sin(hp * 2 * math.pi * 1.0) if hp > 0.78 else 0.0
        cp = holo["card"]
        cp.location = (0, 0, 0.004 + 0.05 * e + bob)
        cp.rotation_quaternion = (Matrix.Rotation(math.radians(-150 * (1 - e) - 6), 4, "Z")
                                  @ Matrix.Rotation(math.radians(84 * e), 4, "X")).to_quaternion()
        sc_ = 0.55 + 0.45 * e
        cp.scale = (sc_, sc_, sc_)
        cp.keyframe_insert("location", frame=f)
        cp.keyframe_insert("rotation_quaternion", frame=f)
        cp.keyframe_insert("scale", frame=f)

    # interpolación lineal entre llaves por frame (las curvas ya vienen horneadas)
    for ob in bpy.data.objects:
        ad = ob.animation_data
        _linearize(ad)
        if ob.data is not None and hasattr(ob.data, "animation_data"):
            _linearize(ob.data.animation_data)
            if hasattr(ob.data, "dof"):
                pass
    for m in bpy.data.materials:
        if m.node_tree:
            _linearize(m.node_tree.animation_data)


def _fcurves(ad):
    if ad is None or ad.action is None:
        return []
    act = ad.action
    try:
        return list(act.fcurves)
    except AttributeError:
        out = []
        for layer in act.layers:
            for strip in layer.strips:
                for cb in strip.channelbags:
                    out.extend(cb.fcurves)
        return out


def _linearize(ad):
    for fc in _fcurves(ad):
        for kp in fc.keyframe_points:
            if fc.data_path.endswith("hide_render") or fc.data_path.endswith("hide_viewport"):
                kp.interpolation = "CONSTANT"
            else:
                kp.interpolation = "LINEAR"


# ================================================================ render setup
def setup_render(version):
    sc = bpy.context.scene
    r = sc.render
    r.engine = "BLENDER_EEVEE"
    r.resolution_x, r.resolution_y = 1080, 1920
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
    vs.exposure = 0.0
    try:
        vs.look = "None"
    except TypeError:
        pass

    # compositor: bloom + leve aberración
    ng = bpy.data.node_groups.new("Comp", "CompositorNodeTree")
    sc.compositing_node_group = ng
    ng.interface.new_socket("Image", in_out="OUTPUT", socket_type="NodeSocketColor")
    N, L = ng.nodes, ng.links
    rl = N.new("CompositorNodeRLayers")
    g = N.new("CompositorNodeGlare")
    g.inputs["Type"].default_value = "Bloom"
    g.inputs["Threshold"].default_value = 1.2
    g.inputs["Strength"].default_value = 0.55
    g.inputs["Size"].default_value = 0.6
    try:
        g.inputs["Quality"].default_value = "High"
    except Exception:
        pass
    L.new(rl.outputs["Image"], g.inputs["Image"])
    ld = N.new("CompositorNodeLensdist")
    try:
        ld.inputs["Dispersion"].default_value = 0.012
        ld.inputs["Distortion"].default_value = 0.0
    except Exception:
        pass
    L.new(g.outputs["Image"], ld.inputs["Image"])
    go = N.new("NodeGroupOutput")
    L.new(ld.outputs["Image"], go.inputs[0])


def exclude_screens_from_lights():
    """Las pantallas son emisivas: las luces de estudio solo generaban rayas de brillo
    quemadas sobre la UI. Light linking las excluye (el reflejo del mundo se mantiene)."""
    coll = bpy.data.collections.new("NoStudioLights")
    targets = [o for o in bpy.data.objects if o.name.startswith(("Screen_", "Island"))]
    for o in targets:
        coll.objects.link(o)
    for lo in [o for o in bpy.data.objects if o.type == "LIGHT"]:
        lo.light_linking.receiver_collection = coll
    for co in coll.collection_objects:
        co.light_linking.link_state = "EXCLUDE"


def build():
    reset()
    sc = bpy.context.scene
    camd = bpy.data.cameras.new("Cam")
    camd.sensor_fit = "VERTICAL"
    camd.sensor_height = 36
    camd.clip_start = 0.01
    camd.clip_end = 200
    camd.dof.use_dof = True
    camd.dof.aperture_blades = 7
    cam = link(bpy.data.objects.new("Cam", camd))
    sc.camera = cam
    rig, screens = build_phone()
    holo = build_holo(rig)
    build_env(cam)
    exclude_screens_from_lights()
    setup_render(VERSION)
    T = plan(VERSION)
    bake(T, rig, cam, screens, holo)
    return T


def main():
    t0 = time.time()
    build()
    sc = bpy.context.scene
    print(f"[scene] built in {time.time() - t0:.1f}s, frames 1..{sc.frame_end}")
    if SAVE:
        bpy.ops.wm.save_as_mainfile(filepath=os.path.join(HERE, f"scene{VERSION}.blend"))
    if TEST:
        os.makedirs(os.path.join(HERE, "tests"), exist_ok=True)
        for fr in [int(x) for x in TEST.split(",")]:
            sc.frame_set(fr)
            sc.render.filepath = os.path.join(HERE, "tests", f"v{VERSION}_{fr:04d}.png")
            t1 = time.time()
            bpy.ops.render.render(write_still=True)
            print(f"[render] frame {fr} {time.time() - t1:.1f}s")
    if DO_RENDER:
        outdir = os.path.join(HERE, f"out{VERSION}")
        os.makedirs(outdir, exist_ok=True)
        sc.render.filepath = os.path.join(outdir, "")
        sc.render.use_overwrite = False
        t1 = time.time()
        bpy.ops.render.render(animation=True)
        n = sc.frame_end
        print(f"[render] {n} frames in {time.time() - t1:.1f}s ({(time.time() - t1) / n:.2f}s/frame)")


main()
