"""EffiBot, la mascota de Effi, procedural en Blender 5.x (EEVEE) y con fondo transparente
para montarlo encima de la MacBook, el iPhone o cualquier video. Cabeza blanca con visor
negro y ojos/sonrisa cian con líneas de escaneo, audífonos azules, cuerpo de cápsula con
franjas, brazos articulados (uno sostiene un celular) y globo de chat con puntos.

Uso (headless, desde la raíz del proyecto; ruta de Blender en Windows):
  "C:/Program Files/Blender Foundation/Blender 5.2/blender.exe" -b --factory-startup \
      --python <skill>/scripts/effibot_scene.py -- --test 1,20,45,90,150 --pct 50 --samples 16
  ... -- --render

  --config FILE      video.config.json (opcional; colores en "bot")
  --aspect 1x1|9x16|16x9  formato (por defecto 1x1, 1440x1440)
  --anim saludo      guion de la animación (por ahora: saludo, 6 s)
  --test LIST        fotogramas sueltos en tests/bot_<frame>.png (RGBA)
  --render           animación completa en outBot/####.png (RGBA)
  --opaque           fondo de estudio negro en vez de transparente (para revisar)
  --samples N / --pct N / --save

Unidades: el robot mide ~2.9 de alto (base en z = 0). Mira hacia -Y (a cámara).
Timeline: 30 fps, golpe cada 0.5 s.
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
argv = sys.argv[sys.argv.index("--") + 1:] if "--" in sys.argv else []


def arg(name, default=None, flag=False):
    if name in argv:
        return True if flag else argv[argv.index(name) + 1]
    return default


TEST = arg("--test")
DO_RENDER = arg("--render", flag=True)
SAMPLES = int(arg("--samples", "64"))
PCT = int(arg("--pct", "100"))
SAVE = arg("--save", flag=True)
OPAQUE = arg("--opaque", flag=True)
ASPECT = arg("--aspect", "1x1")
ANIM = arg("--anim", "saludo")
_cfg_path = arg("--config", "video.config.json")
CFG = json.load(open(_cfg_path, encoding="utf-8")) if os.path.exists(_cfg_path) else {}
HERE = os.path.abspath(os.path.join(CFG.get("out", "tools/video"), "blender"))
BOT = CFG.get("bot", {})


def hex2lin(h):
    h = h.lstrip("#")
    c = [int(h[i:i + 2], 16) / 255 for i in (0, 2, 4)]
    return tuple(((x + 0.055) / 1.055) ** 2.4 if x > 0.04045 else x / 12.92 for x in c)


BLUE = hex2lin(BOT.get("blue", "#1d9bf0"))
CYAN = hex2lin(BOT.get("eyes", "#25e8dc"))
WHITE = hex2lin(BOT.get("white", "#f2f4f7"))
LOGO = BOT.get("chestText", "Effi")
PHONE = BOT.get("phone", True)


# ================================================================ helpers
def link(ob, parent=None):
    if ob.name not in bpy.context.scene.collection.objects:
        bpy.context.scene.collection.objects.link(ob)
    if parent:
        ob.parent = parent
    return ob


def empty(name, parent=None, loc=(0, 0, 0)):
    e = link(bpy.data.objects.new(name, None), parent)
    e.location = loc
    e.rotation_mode = "XYZ"
    return e


def smooth(ob, subsurf=0):
    for p in ob.data.polygons:
        p.use_smooth = True
    if subsurf:
        m = ob.modifiers.new("Sub", "SUBSURF")
        m.levels = 1
        m.render_levels = subsurf
    return ob


def blob(name, scale, loc, mat, parent, seg=64, ring=32):
    """Elipsoide (esfera escalada): casi todo el robot sale de aquí."""
    bpy.ops.mesh.primitive_uv_sphere_add(segments=seg, ring_count=ring, radius=1.0)
    ob = bpy.context.active_object
    ob.name = name
    ob.scale = scale
    ob.location = loc
    ob.data.materials.append(mat)
    ob.parent = parent
    return smooth(ob)


def rbox(name, dims, bev, loc, mat, parent, seg=8):
    bpy.ops.mesh.primitive_cube_add(size=1.0)
    ob = bpy.context.active_object
    ob.name = name
    ob.scale = dims
    bpy.ops.object.transform_apply(location=False, rotation=False, scale=True)
    m = ob.modifiers.new("Bevel", "BEVEL")
    m.width = bev
    m.segments = seg
    m.limit_method = "NONE"
    ob.location = loc
    ob.data.materials.append(mat)
    ob.parent = parent
    return smooth(ob)


def rrect(w, h, r, seg=12, cx=0.0, cy=0.0):
    pts = []
    for x0, y0, a0 in [(w / 2 - r, h / 2 - r, 0), (-w / 2 + r, h / 2 - r, 90),
                       (-w / 2 + r, -h / 2 + r, 180), (w / 2 - r, -h / 2 + r, 270)]:
        for i in range(seg + 1):
            a = math.radians(a0 + 90 * i / seg)
            pts.append((cx + x0 + r * math.cos(a), cy + y0 + r * math.sin(a)))
    return pts


def prism(name, pts, depth, mat, parent):
    """Contorno en el plano XZ extruido hacia +Y (la cara de adelante queda en y = 0, mirando a -Y)."""
    me = bpy.data.meshes.new(name)
    bm = bmesh.new()
    front = [bm.verts.new((x, 0.0, z)) for x, z in pts]
    back = [bm.verts.new((x, depth, z)) for x, z in pts]
    bm.faces.new(list(reversed(front)))
    bm.faces.new(back)
    n = len(pts)
    for i in range(n):
        bm.faces.new((front[i], front[(i + 1) % n], back[(i + 1) % n], back[i]))
    bm.normal_update()
    bm.to_mesh(me)
    bm.free()
    me.materials.append(mat)
    ob = link(bpy.data.objects.new(name, me), parent)
    b = ob.modifiers.new("Bevel", "BEVEL")
    b.width = min(depth * 0.35, 0.04)
    b.segments = 5
    b.limit_method = "ANGLE"
    return smooth(ob)


# ================================================================ materials
def node_mat(name):
    m = bpy.data.materials.new(name)
    m.use_nodes = True
    nt = m.node_tree
    for n in list(nt.nodes):
        nt.nodes.remove(n)
    return m, nt, nt.nodes.new("ShaderNodeOutputMaterial")


def plastic(name, color, rough=0.16, coat=1.0, metallic=0.0):
    m, nt, out = node_mat(name)
    b = nt.nodes.new("ShaderNodeBsdfPrincipled")
    b.inputs["Base Color"].default_value = (*color, 1)
    b.inputs["Roughness"].default_value = rough
    b.inputs["Metallic"].default_value = metallic
    b.inputs["Coat Weight"].default_value = coat
    b.inputs["Coat Roughness"].default_value = 0.05
    b.inputs["Subsurface Weight"].default_value = 0.0
    nt.links.new(b.outputs[0], out.inputs[0])
    return m


def body_material():
    """Franjas por altura del elipsoide (coords de objeto, z de -1 a 1):
    base azul / aro negro / blanco / franja azul / blanco arriba."""
    m, nt, out = node_mat("BodyBands")
    N, L = nt.nodes, nt.links
    tc = N.new("ShaderNodeTexCoord")
    sep = N.new("ShaderNodeSeparateXYZ")
    L.new(tc.outputs["Object"], sep.inputs[0])
    mr = N.new("ShaderNodeMapRange")
    mr.inputs["From Min"].default_value = -1.0
    mr.inputs["From Max"].default_value = 1.0
    L.new(sep.outputs[2], mr.inputs["Value"])
    ramp = N.new("ShaderNodeValToRGB")
    ramp.color_ramp.interpolation = "CONSTANT"
    L.new(mr.outputs[0], ramp.inputs[0])
    els = ramp.color_ramp.elements
    els[0].position, els[0].color = 0.0, (*BLUE, 1)
    els[1].position, els[1].color = 0.20, (0.004, 0.005, 0.008, 1)
    for pos, col in ((0.235, WHITE), (0.40, BLUE), (0.535, WHITE)):
        e = els.new(pos)
        e.color = (*col, 1)
    b = N.new("ShaderNodeBsdfPrincipled")
    L.new(ramp.outputs[0], b.inputs["Base Color"])
    b.inputs["Roughness"].default_value = 0.16
    b.inputs["Coat Weight"].default_value = 1.0
    b.inputs["Coat Roughness"].default_value = 0.05
    L.new(b.outputs[0], out.inputs[0])
    return m


def screen_glow(name, color, strength=6.0, lines=True):
    """Emisivo cian con líneas horizontales de escaneo (como los ojos del EffiBot)."""
    m, nt, out = node_mat(name)
    N, L = nt.nodes, nt.links
    em = N.new("ShaderNodeEmission")
    em.name = "emit"
    em.inputs[0].default_value = (*color, 1)
    em.inputs[1].default_value = strength
    if lines:
        tc = N.new("ShaderNodeTexCoord")
        sep = N.new("ShaderNodeSeparateXYZ")
        L.new(tc.outputs["Object"], sep.inputs[0])
        sine = N.new("ShaderNodeMath")
        sine.operation = "SINE"
        mul = N.new("ShaderNodeMath")
        mul.operation = "MULTIPLY"
        mul.inputs[1].default_value = 55.0
        L.new(sep.outputs[2], mul.inputs[0])
        L.new(mul.outputs[0], sine.inputs[0])
        mr = N.new("ShaderNodeMapRange")
        mr.inputs["From Min"].default_value = -1.0
        mr.inputs["From Max"].default_value = 1.0
        mr.inputs["To Min"].default_value = 0.55
        mr.inputs["To Max"].default_value = 1.0
        L.new(sine.outputs[0], mr.inputs["Value"])
        mix = N.new("ShaderNodeMix")
        mix.data_type = "RGBA"
        mix.blend_type = "MULTIPLY"
        mix.inputs["Factor"].default_value = 1.0
        mix.inputs[6].default_value = (*color, 1)
        L.new(mr.outputs[0], mix.inputs[7])
        L.new(mix.outputs[2], em.inputs[0])
    L.new(em.outputs[0], out.inputs[0])
    return m, em


# ================================================================ build
def build_bot():
    white = plastic("White", WHITE, rough=0.14)
    blue = plastic("Blue", BLUE, rough=0.12)
    black = plastic("Black", (0.006, 0.007, 0.01), rough=0.25, coat=0.6)
    visor_m = plastic("Visor", (0.003, 0.003, 0.005), rough=0.04, coat=1.0)
    eye_m, eye_em = screen_glow("Eyes", CYAN, 7.0)
    mouth_m, mouth_em = screen_glow("Mouth", CYAN, 7.0)

    root = empty("BotRoot")
    body_piv = empty("BodyPivot", root)

    # cuerpo de cápsula con franjas
    body = blob("Body", (0.62, 0.56, 0.78), (0, 0, 0.78), body_material(), body_piv)
    smooth(body, 2)
    blob("Neck", (0.24, 0.24, 0.07), (0, 0, 1.54), blue, body_piv)

    # cabeza (pivote en el cuello para inclinarla)
    head = empty("Head", body_piv, (0, 0, 1.55))
    rbox("Skull", (1.5, 1.28, 1.32), 0.52, (0, 0, 0.7), white, head)
    blob("Visor", (0.66, 0.27, 0.55), (0, -0.47, 0.72), visor_m, head)
    eyes = []
    for side in (-1, 1):
        e = empty(f"EyePiv{side}", head, (side * 0.27, -0.705, 0.8))
        e.rotation_euler = (0, 0, math.radians(-side * 14))
        blob(f"Eye{side}", (0.1, 0.03, 0.19), (0, 0, 0), eye_m, e, 32, 16)
        eyes.append(e)
    mouth = empty("MouthPiv", head, (0, -0.72, 0.49))
    blob("Mouth", (0.1, 0.03, 0.045), (0, 0, 0), mouth_m, mouth, 32, 16)
    for side in (-1, 1):
        bpy.ops.mesh.primitive_cylinder_add(vertices=64, radius=0.27, depth=0.16,
                                            location=(side * 0.8, 0.02, 0.66), rotation=(0, math.radians(90), 0))
        ear = bpy.context.active_object
        ear.name = f"Ear{side}"
        ear.data.materials.append(blue)
        ear.parent = head
        b = ear.modifiers.new("Bevel", "BEVEL")
        b.width, b.segments, b.limit_method = 0.06, 6, "ANGLE"
        smooth(ear)
        blob(f"EarRing{side}", (0.03, 0.17, 0.17), (side * 0.885, 0.02, 0.66), plastic(f"EarIn{side}", tuple(c * 0.55 for c in BLUE)), head, 32, 16)

    # brazos: hombro -> brazo -> codo -> antebrazo -> mano
    arms = {}
    for side in (-1, 1):
        sh = empty(f"Shoulder{side}", body_piv, (side * 0.6, 0.0, 1.12))
        blob(f"ShoulderBall{side}", (0.17, 0.17, 0.17), (0, 0, 0), blue, sh, 32, 16)
        blob(f"UpperArm{side}", (0.1, 0.1, 0.2), (0, 0, -0.2), blue, sh, 32, 16)
        el = empty(f"Elbow{side}", sh, (0, 0, -0.4))
        blob(f"ElbowBall{side}", (0.095, 0.095, 0.095), (0, 0, 0), black, el, 32, 16)
        blob(f"Forearm{side}", (0.15, 0.15, 0.2), (0, 0, -0.2), blue, el, 32, 16)
        hand = empty(f"Hand{side}", el, (0, 0, -0.42))
        blob(f"Palm{side}", (0.11, 0.1, 0.1), (0, 0, 0), black, hand, 32, 16)
        for i, (fx, fz) in enumerate(((-0.07, -0.1), (0.0, -0.13), (0.07, -0.1))):
            blob(f"Finger{side}{i}", (0.045, 0.045, 0.075), (fx, -0.03, fz), white, hand, 24, 12)
        blob(f"Thumb{side}", (0.045, 0.045, 0.07), (side * -0.1, -0.06, -0.02), white, hand, 24, 12)
        arms[side] = (sh, el, hand)

    # celular en la mano derecha del robot (x < 0, a la izquierda de cámara)
    if PHONE:
        ph = empty("PhoneProp", arms[-1][2], (0.02, -0.12, -0.16))
        ph.rotation_euler = (math.radians(80), 0, math.radians(8))
        body_ph = prism("PhoneBody", rrect(0.36, 0.6, 0.06), 0.045, black, ph)
        body_ph.location = (0, 0, 0)
        for i, (cx, cz) in enumerate(((-0.1, 0.22), (-0.1, 0.15))):
            blob(f"Cam{i}", (0.024, 0.01, 0.024), (cx, 0.05, cz), white, ph, 16, 8)

    # logo en el pecho (texto fundido sobre la superficie)
    cu = bpy.data.curves.new("ChestTxt", "FONT")
    cu.body = LOGO
    try:
        cu.font = bpy.data.fonts.load("C:/Windows/Fonts/seguibli.ttf")
    except Exception:
        pass
    cu.size = 0.2
    cu.align_x = cu.align_y = "CENTER"
    cu.extrude = 0.004
    txt = link(bpy.data.objects.new("ChestLogo", cu))
    txt.data.materials.append(blue)
    txt.parent = body_piv
    txt.location = (0.3, -0.48, 1.02)
    txt.rotation_euler = (math.radians(90), 0, math.radians(26))
    sw = txt.modifiers.new("Wrap", "SHRINKWRAP")
    sw.target = body
    sw.wrap_mode = "OUTSIDE_SURFACE"
    sw.offset = 0.004

    # globo de chat con tres puntos
    bubble = empty("Bubble", root, (1.45, -0.2, 2.25))
    bubble.rotation_euler = (0, math.radians(-8), math.radians(-12))
    pts = rrect(0.86, 0.36, 0.1)
    # cola abajo a la izquierda
    tail = [(-0.3, -0.18), (-0.36, -0.36), (-0.12, -0.18)]
    prism("BubbleBody", pts, 0.12, blue, bubble)
    prism("BubbleTail", tail, 0.12, blue, bubble)
    dots = []
    for i, x in enumerate((-0.22, 0.0, 0.22)):
        d = empty(f"DotPiv{i}", bubble, (x, -0.01, 0.0))
        blob(f"Dot{i}", (0.06, 0.035, 0.06), (0, 0, 0), white, d, 24, 12)
        dots.append(d)

    return dict(root=root, body=body_piv, head=head, eyes=eyes, mouth=mouth, arms=arms,
                bubble=bubble, dots=dots, emits=[eye_em, mouth_em])


def build_env(cam):
    sc = bpy.context.scene
    world = bpy.data.worlds.new("Soft")
    sc.world = world
    world.use_nodes = True
    N, L = world.node_tree.nodes, world.node_tree.links
    for n in list(N):
        N.remove(n)
    out = N.new("ShaderNodeOutputWorld")
    tc = N.new("ShaderNodeTexCoord")
    sep = N.new("ShaderNodeSeparateXYZ")
    L.new(tc.outputs["Generated"], sep.inputs[0])
    ramp = N.new("ShaderNodeValToRGB")
    mr = N.new("ShaderNodeMapRange")
    mr.inputs["From Min"].default_value = -0.4
    mr.inputs["From Max"].default_value = 1.0
    L.new(sep.outputs[2], mr.inputs["Value"])
    L.new(mr.outputs[0], ramp.inputs[0])
    ramp.color_ramp.elements[0].color = (0.02, 0.025, 0.04, 1)
    ramp.color_ramp.elements[1].color = (0.9, 0.93, 1.0, 1)
    bg = N.new("ShaderNodeBackground")
    bg.inputs[1].default_value = 0.6
    L.new(ramp.outputs[0], bg.inputs[0])
    if OPAQUE:
        lp = N.new("ShaderNodeLightPath")
        black = N.new("ShaderNodeBackground")
        black.inputs[0].default_value = (0.0, 0.0, 0.0, 1)
        mix = N.new("ShaderNodeMixShader")
        L.new(lp.outputs["Is Camera Ray"], mix.inputs[0])
        L.new(bg.outputs[0], mix.inputs[1])
        L.new(black.outputs[0], mix.inputs[2])
        L.new(mix.outputs[0], out.inputs[0])
    else:
        L.new(bg.outputs[0], out.inputs[0])

    def area(name, loc, size, energy, color, target=(0, 0, 1.4)):
        # luces redondas: en el visor negro (casi espejo) una rectangular deja un parche cuadrado
        ld = bpy.data.lights.new(name, "AREA")
        ld.shape = "DISK"
        ld.energy, ld.color, ld.size = energy, color, size
        ob = link(bpy.data.objects.new(name, ld))
        ob.location = loc
        ob.rotation_euler = (Vector(target) - Vector(loc)).to_track_quat("-Z", "Y").to_euler()

    area("Key", (-4.0, -5.0, 5.0), 5.0, 1400, (1, 0.98, 0.95))
    area("Fill", (5.0, -4.0, 1.5), 5.0, 450, (0.85, 0.9, 1.0))
    area("Rim", (2.5, 4.5, 3.5), 3.0, 800, tuple(min(1, c * 1.6 + 0.2) for c in BLUE))
    area("Top", (0, 0, 7.0), 4.0, 350, (1, 1, 1))

    # el visor (negro casi espejo) solo recibe la cenital y la de borde: con la principal y el
    # relleno salían dos óvalos blancos encima de los ojos
    if "Visor" not in bpy.data.objects:   # el modelo de Magnific no trae el visor aparte
        return
    coll = bpy.data.collections.new("VisorNoFront")
    coll.objects.link(bpy.data.objects["Visor"])
    for name in ("Key", "Fill"):
        bpy.data.objects[name].light_linking.receiver_collection = coll
    for co in coll.collection_objects:
        co.light_linking.link_state = "EXCLUDE"


# ================================================================ animación
def ease_out_back(u, s=1.7):
    u = max(0.0, min(1.0, u)) - 1
    return 1 + u * u * ((s + 1) * u + s)


def smoothstep(a, b, t):
    u = max(0.0, min(1.0, (t - a) / (b - a)))
    return u * u * (3 - 2 * u)


def pose_saludo(t, B):
    """Guion de 6 s: aparece con rebote, saluda con el brazo libre, parpadea, sale el
    globo y 'habla' (boca y puntos al ritmo de 0.5 s)."""
    p = {}
    bob = 0.05 * math.sin(2 * math.pi * t / 2.0)
    pop = ease_out_back((t - 0.0) / 0.7)
    p["root_loc"] = (0, 0, -0.6 * (1 - smoothstep(0, 0.6, t)) + bob)
    p["root_scale"] = max(0.001, pop)
    p["root_rot"] = (0, 0, math.radians(-16 + 6 * math.sin(2 * math.pi * t / 6.0)))
    p["body_rot"] = (math.radians(2 * math.sin(2 * math.pi * t / 2.0)), 0, 0)
    talk = smoothstep(2.3, 2.6, t) * (1 - smoothstep(5.2, 5.5, t))
    nod = talk * 4 * math.sin(2 * math.pi * t / 1.0)
    p["head_rot"] = (math.radians(-4 + nod), math.radians(6 * math.sin(2 * math.pi * t / 3.0)),
                     math.radians(8 * smoothstep(0.6, 1.4, t) - 8 * smoothstep(2.2, 2.8, t)))
    # brazo libre (x > 0): sube y saluda entre 0.7 y 2.4 s
    up = smoothstep(0.6, 1.0, t) * (1 - smoothstep(2.2, 2.7, t))
    wave = math.sin(2 * math.pi * (t - 1.0) / 0.5) * up
    p["sh+"] = (0, math.radians(-14 - 126 * up), 0)
    p["el+"] = (0, math.radians(-25 * up + 22 * wave), 0)
    # brazo con el celular (x < 0): codo doblado, el celular frente al pecho
    p["sh-"] = (math.radians(-28), math.radians(18), 0)
    p["el-"] = (math.radians(-95 + 3 * math.sin(2 * math.pi * t / 2.0)), 0, math.radians(-10))
    # parpadeos
    blink = 1.0
    for tb in (1.7, 4.3):
        d = abs(t - tb)
        if d < 0.09:
            blink = min(blink, 0.08 + 0.92 * d / 0.09)
    p["eye_scale"] = (1, 1, blink)
    # boca: sonrisa que se abre al hablar
    m = talk * (0.5 + 0.5 * abs(math.sin(2 * math.pi * t / 0.25)))
    p["mouth_scale"] = (1 + 0.15 * m, 1, 1 + 1.4 * m)
    # globo: sale a 2.0 s con rebote; puntos saltan en secuencia
    bub = ease_out_back((t - 2.0) / 0.45) if t >= 2.0 else 0.0
    p["bubble_scale"] = max(0.001, bub)
    p["dots"] = []
    for i in range(3):
        ph = (t - 2.4 - i * 0.12) % 0.9
        hop = math.sin(math.pi * ph / 0.3) if ph < 0.3 and t > 2.4 else 0.0
        p["dots"].append((0, 0, 0.05 * hop))
    p["glow"] = 7.0 * (1 + 0.15 * math.sin(2 * math.pi * t / 0.5) * talk)
    return p


ANIMS = {"saludo": (6.0, pose_saludo)}


def bake(B):
    end_t, fn = ANIMS[ANIM]
    sc = bpy.context.scene
    end_f = int(round(end_t * FPS))
    sc.frame_start, sc.frame_end = 1, end_f
    sh_p, el_p, _ = B["arms"][1]
    sh_m, el_m, _ = B["arms"][-1]
    for f in range(1, end_f + 1):
        t = (f - 1) / FPS
        p = fn(t, B)
        r = B["root"]
        r.location, r.rotation_euler = p["root_loc"], p["root_rot"]
        r.scale = (p["root_scale"],) * 3
        for prop in ("location", "rotation_euler", "scale"):
            r.keyframe_insert(prop, frame=f)
        for ob, key in ((B["body"], "body_rot"), (B["head"], "head_rot"), (sh_p, "sh+"), (el_p, "el+"),
                        (sh_m, "sh-"), (el_m, "el-")):
            ob.rotation_euler = p[key]
            ob.keyframe_insert("rotation_euler", frame=f)
        for e in B["eyes"]:
            e.scale = p["eye_scale"]
            e.keyframe_insert("scale", frame=f)
        B["mouth"].scale = p["mouth_scale"]
        B["mouth"].keyframe_insert("scale", frame=f)
        B["bubble"].scale = (p["bubble_scale"],) * 3
        B["bubble"].keyframe_insert("scale", frame=f)
        for d, loc0, off in zip(B["dots"], ((-0.22, -0.01, 0), (0, -0.01, 0), (0.22, -0.01, 0)), p["dots"]):
            d.location = tuple(a + b for a, b in zip(loc0, off))
            d.keyframe_insert("location", frame=f)
        for em in B["emits"]:
            em.inputs[1].default_value = p["glow"]
            em.inputs[1].keyframe_insert("default_value", frame=f)
    for ob in bpy.data.objects:
        _linearize(ob.animation_data)
    for m in bpy.data.materials:
        if m.node_tree:
            _linearize(m.node_tree.animation_data)


def _fcurves(ad):
    if ad is None or ad.action is None:
        return []
    try:
        return list(ad.action.fcurves)
    except AttributeError:
        return [fc for layer in ad.action.layers for strip in layer.strips
                for cb in strip.channelbags for fc in cb.fcurves]


def _linearize(ad):
    for fc in _fcurves(ad):
        for kp in fc.keyframe_points:
            kp.interpolation = "LINEAR"


# ================================================================ render
def setup_render():
    sc = bpy.context.scene
    r = sc.render
    r.engine = "BLENDER_EEVEE"
    r.resolution_x, r.resolution_y = {"1x1": (1440, 1440), "9x16": (1080, 1920), "16x9": (1920, 1080)}[ASPECT]
    r.resolution_percentage = PCT
    r.fps = FPS
    r.film_transparent = not OPAQUE
    r.use_motion_blur = True
    r.motion_blur_shutter = 0.5
    r.image_settings.file_format = "PNG"
    r.image_settings.color_mode = "RGB" if OPAQUE else "RGBA"
    r.image_settings.color_depth = "8"
    e = sc.eevee
    e.taa_render_samples = SAMPLES
    e.use_raytracing = True
    e.ray_tracing_method = "SCREEN"
    e.use_fast_gi = True
    e.use_shadows = True
    vs = sc.view_settings
    for name in ("Khronos PBR Neutral", "AgX", "Filmic"):
        try:
            vs.view_transform = name
            break
        except TypeError:
            continue
    ng = bpy.data.node_groups.new("Comp", "CompositorNodeTree")
    sc.compositing_node_group = ng
    ng.interface.new_socket("Image", in_out="OUTPUT", socket_type="NodeSocketColor")
    N, L = ng.nodes, ng.links
    rl = N.new("CompositorNodeRLayers")
    go = N.new("NodeGroupOutput")
    if not OPAQUE:
        # en transparente el bloom deja manchas de color donde alfa = 0 (se ven en editores
        # que premultiplican); el brillo de los ojos se agrega en el montaje si hace falta
        L.new(rl.outputs["Image"], go.inputs[0])
        return
    g = N.new("CompositorNodeGlare")
    g.inputs["Type"].default_value = "Bloom"
    g.inputs["Threshold"].default_value = 1.6
    g.inputs["Strength"].default_value = 0.35
    g.inputs["Size"].default_value = 0.5
    L.new(rl.outputs["Image"], g.inputs["Image"])
    L.new(g.outputs["Image"], go.inputs[0])


def build():
    bpy.ops.wm.read_factory_settings(use_empty=True)
    sc = bpy.context.scene
    camd = bpy.data.cameras.new("Cam")
    camd.lens = 50
    camd.sensor_fit = "AUTO"
    camd.sensor_width = 36
    camd.dof.use_dof = False
    cam = link(bpy.data.objects.new("Cam", camd))
    far = {"1x1": 8.2, "9x16": 10.5, "16x9": 8.0}[ASPECT]
    cam.location = (0.9, -far, 2.2)
    target = Vector((0.45, 0, 1.45))
    cam.rotation_euler = (target - cam.location).to_track_quat("-Z", "Y").to_euler()
    sc.camera = cam
    B = build_bot()
    build_env(cam)
    setup_render()
    bake(B)


def main():
    t0 = time.time()
    build()
    sc = bpy.context.scene
    print(f"[scene] built in {time.time() - t0:.1f}s, frames 1..{sc.frame_end}")
    if SAVE:
        os.makedirs(HERE, exist_ok=True)
        bpy.ops.wm.save_as_mainfile(filepath=os.path.join(HERE, "effibot.blend"))
    if TEST:
        os.makedirs(os.path.join(HERE, "tests"), exist_ok=True)
        for fr in [int(x) for x in TEST.split(",")]:
            sc.frame_set(fr)
            sc.render.filepath = os.path.join(HERE, "tests", f"bot_{fr:04d}.png")
            t1 = time.time()
            bpy.ops.render.render(write_still=True)
            print(f"[render] frame {fr} {time.time() - t1:.1f}s")
    if DO_RENDER:
        outdir = os.path.join(HERE, "outBot")
        os.makedirs(outdir, exist_ok=True)
        sc.render.filepath = os.path.join(outdir, "")
        bpy.ops.render.render(animation=True)
        print(f"[render] {sc.frame_end} frames")


if __name__ == "__main__":   # effibot_glb.py importa este módulo para reusar estudio y render
    main()
