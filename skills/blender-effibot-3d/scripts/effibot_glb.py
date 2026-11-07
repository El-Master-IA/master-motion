"""EffiBot fiel: el modelo GLB generado con Magnific (imagen -> 3D, tripo-v31 con textura
detallada) montado en el mismo estudio que effibot_scene.py, con plástico brillante,
ojos y sonrisa emisivos (detectados por color en la textura), globo de chat aparte y
fondo transparente. El modelo es una sola pieza: se anima entero (aparece, flota, gira,
brilla al hablar); los brazos no se mueven.

Uso (desde la raíz del proyecto; mismos argumentos que effibot_scene.py):
  "C:/Program Files/Blender Foundation/Blender 5.2/blender.exe" -b --factory-startup \
      --python <skill>/scripts/effibot_glb.py -- --glb tools/video/effibot/effibot.glb \
      --test 1,20,60,100,150 --pct 50 --samples 16
  ... -- --glb <ruta> --render          (PNG RGBA en <out>/blender/outBotGLB/)
  --yaw N   grados para que el frente del GLB mire a cámara (por defecto -90: Tripo
            entrega el frente hacia +X)
  --clip C  intro (por defecto: aparece, 6 s) o un loop de 4 s que empalma sin corte
            (cuadro 121 = cuadro 1): idle, talk, think, present, hop. Sale en outBot_<clip>/.
"""
import math
import os
import sys

import bpy
from mathutils import Vector

sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import effibot_scene as E  # noqa: E402  (estudio, render y piezas del globo)

GLB = E.arg("--glb", E.BOT.get("model", "tools/video/effibot/effibot.glb"))
YAW = float(E.arg("--yaw", "-90"))
CLIP = E.arg("--clip", "intro")
LOOP = 4.0  # s; todos los periodos de los loops dividen a LOOP
HEIGHT = 2.9


def load_bot():
    bpy.ops.import_scene.gltf(filepath=os.path.abspath(GLB))
    meshes = [o for o in bpy.context.scene.objects if o.type == "MESH"]
    root = E.empty("BotRoot")
    body = E.empty("BodyPivot", root)
    # normalizar: frente a -Y, altura HEIGHT, base en z = 0, centrado en x/y
    for o in meshes:
        o.rotation_mode = "XYZ"
    bpy.ops.object.select_all(action="DESELECT")
    for o in meshes:
        o.select_set(True)
        o.parent = None
    bpy.context.view_layer.objects.active = meshes[0]
    for o in meshes:
        o.rotation_euler.z += math.radians(YAW)
    bpy.ops.object.transform_apply(location=True, rotation=True, scale=True)
    pts = [o.matrix_world @ Vector(c) for o in meshes for c in o.bound_box]
    mn = Vector((min(p.x for p in pts), min(p.y for p in pts), min(p.z for p in pts)))
    mx = Vector((max(p.x for p in pts), max(p.y for p in pts), max(p.z for p in pts)))
    k = HEIGHT / (mx.z - mn.z)
    for o in meshes:
        o.location = (-(mn.x + mx.x) / 2 * k, -(mn.y + mx.y) / 2 * k, -mn.z * k)
        o.scale = (k, k, k)
    bpy.ops.object.transform_apply(location=True, rotation=False, scale=True)
    for o in meshes:
        o.parent = body
        E.smooth(o)
        for m in o.data.materials:
            gloss(m)
    for o in [o for o in bpy.context.scene.objects if o.type == "EMPTY" and o.name not in ("BotRoot", "BodyPivot")]:
        bpy.data.objects.remove(o)
    return root, body


def gloss(m):
    """Plástico brillante como la referencia, y emisión cian donde la textura es cian:
    G alto frente a R (descarta blanco) y G cerca de B (descarta el azul del cuerpo)."""
    nt = m.node_tree
    N, L = nt.nodes, nt.links
    bsdf = next(n for n in N if n.type == "BSDF_PRINCIPLED")
    tex = next(n for n in N if n.type == "TEX_IMAGE")
    bsdf.inputs["Roughness"].default_value = 0.2
    bsdf.inputs["Metallic"].default_value = 0.0
    bsdf.inputs["Coat Weight"].default_value = 0.8
    bsdf.inputs["Coat Roughness"].default_value = 0.08
    for lk in list(bsdf.inputs["Roughness"].links) + list(bsdf.inputs["Metallic"].links):
        L.remove(lk)
    sep = N.new("ShaderNodeSeparateColor")
    L.new(tex.outputs["Color"], sep.inputs[0])

    def m_(op, a, b):
        n = N.new("ShaderNodeMath")
        n.operation = op
        for i, v in enumerate((a, b)):
            if isinstance(v, (int, float)):
                n.inputs[i].default_value = v
            else:
                L.new(v, n.inputs[i])
        return n.outputs[0]

    def step(v, lo, hi):
        mr = N.new("ShaderNodeMapRange")
        mr.interpolation_type = "SMOOTHSTEP"
        mr.inputs["From Min"].default_value = lo
        mr.inputs["From Max"].default_value = hi
        L.new(v, mr.inputs["Value"])
        return mr.outputs[0]

    R, G, B = sep.outputs[0], sep.outputs[1], sep.outputs[2]
    cyan = m_("MULTIPLY", step(m_("SUBTRACT", G, m_("MULTIPLY", B, 0.75)), 0.08, 0.2),
              step(m_("SUBTRACT", G, R), 0.3, 0.45))
    glow = N.new("ShaderNodeValue")
    glow.name = glow.label = "glow"
    glow.outputs[0].default_value = 6.0
    L.new(tex.outputs["Color"], bsdf.inputs["Emission Color"])
    L.new(m_("MULTIPLY", cyan, glow.outputs[0]), bsdf.inputs["Emission Strength"])
    E.GLOWS.append(glow)


E.GLOWS = []


def build_bubble(root):
    blue = E.plastic("BubbleBlue", E.BLUE, rough=0.12)
    white = E.plastic("DotWhite", E.WHITE, rough=0.14)
    bubble = E.empty("Bubble", root, (1.55, -0.3, 2.5))
    bubble.rotation_euler = (0, math.radians(-6), math.radians(-8))
    E.prism("BubbleBody", E.rrect(1.0, 0.36, 0.08), 0.13, blue, bubble)
    E.prism("BubbleTail", [(-0.40, -0.17), (-0.47, -0.40), (-0.24, -0.17)], 0.13, blue, bubble)
    dots = []
    for i, x in enumerate((-0.26, 0.0, 0.26)):
        d = E.empty(f"DotPiv{i}", bubble, (x, -0.02, 0.0))
        E.blob(f"Dot{i}", (0.065, 0.045, 0.065), (0, 0, 0), white, d, 24, 12)
        dots.append(d)
    return bubble, dots


def pose(t):
    p = {}
    bob = 0.05 * math.sin(2 * math.pi * t / 2.0)
    p["root_loc"] = (0, 0, -0.6 * (1 - E.smoothstep(0, 0.6, t)) + bob)
    p["root_scale"] = max(0.001, E.ease_out_back(t / 0.7))
    # llega girado, se planta de 3/4 y mira un poco hacia el globo cuando aparece
    yaw = -30 + 24 * E.smoothstep(0.2, 1.2, t) + 6 * E.smoothstep(2.0, 2.6, t) - 4 * E.smoothstep(5.0, 5.8, t)
    p["root_rot"] = (0, 0, math.radians(yaw + 2.5 * math.sin(2 * math.pi * t / 3.0)))
    talk = E.smoothstep(2.3, 2.6, t) * (1 - E.smoothstep(5.2, 5.5, t))
    nod = talk * 2.5 * math.sin(2 * math.pi * t / 1.0)
    p["body_rot"] = (math.radians(1.5 * math.sin(2 * math.pi * t / 2.0) + nod),
                     math.radians(-4 * E.smoothstep(2.0, 2.6, t) * (1 - E.smoothstep(4.8, 5.4, t))), 0)
    bub = E.ease_out_back((t - 2.0) / 0.45) if t >= 2.0 else 0.0
    p["bubble_scale"] = max(0.001, 1.35 * bub)
    p["dots"] = []
    for i in range(3):
        ph = (t - 2.4 - i * 0.12) % 0.9
        hop = math.sin(math.pi * ph / 0.3) if ph < 0.3 and t > 2.4 else 0.0
        p["dots"].append((0, 0, 0.05 * hop))
    # el visor "habla": los ojos laten al ritmo de las sílabas
    p["glow"] = 6.0 * (1 + 0.35 * talk * abs(math.sin(2 * math.pi * t / 0.25)))
    return p


def loop_pose(clip, t):
    """Loops de LOOP s: solo senos de periodo LOOP/n, así el último cuadro empalma con el primero."""
    w = lambda per: 2 * math.pi * t / per  # noqa: E731
    p = {"root_scale": 1.0, "bubble_scale": 0.001, "dots": [(0, 0, 0)] * 3, "glow": 6.0 * (1 + 0.08 * math.sin(w(2.0)))}
    bob = 0.05 * math.sin(w(2.0))
    yaw, lean, nod, z = -6.0, 0.0, 0.0, bob
    if clip == "talk":
        nod = 2.5 * math.sin(w(1.0))
        lean = -3.0
        p["glow"] = 6.0 * (1 + 0.35 * abs(math.sin(w(0.5))))
    elif clip == "think":
        yaw, lean = 2.0, -4.0
        p["bubble_scale"] = 1.35
        p["dots"] = []
        for i in range(3):
            ph = (t - i * 0.12) % 1.0
            p["dots"].append((0, 0, 0.05 * math.sin(math.pi * ph / 0.3) if ph < 0.3 else 0.0))
    elif clip == "present":
        yaw, lean = -38.0, 4.0  # mira a la derecha del cuadro (donde va la pantalla)
        nod = 1.5 * math.sin(w(2.0))
    elif clip == "hop":
        ph = t % 1.0  # un salto por compás de 2 golpes; aterriza en el golpe
        z = 0.16 * math.sin(math.pi * ph)
        lean = -5.0 * math.sin(math.pi * ph)
        p["glow"] = 6.0 * (1 + 0.4 * math.sin(math.pi * ph))
    p["root_loc"] = (0, 0, z)
    p["root_rot"] = (0, 0, math.radians(yaw + 2.5 * math.sin(w(4.0))))
    p["body_rot"] = (math.radians(1.5 * math.sin(w(2.0)) + nod), math.radians(lean), 0)
    return p


def bake(root, body, bubble, dots):
    sc = bpy.context.scene
    end_f = 180 if CLIP == "intro" else int(LOOP * E.FPS)
    sc.frame_start, sc.frame_end = 1, end_f
    base = [d.location.copy() for d in dots]
    for f in range(1, end_f + 1):
        t = (f - 1) / E.FPS
        p = pose(t) if CLIP == "intro" else loop_pose(CLIP, t)
        root.location, root.rotation_euler = p["root_loc"], p["root_rot"]
        root.scale = (p["root_scale"],) * 3
        for prop in ("location", "rotation_euler", "scale"):
            root.keyframe_insert(prop, frame=f)
        body.rotation_euler = p["body_rot"]
        body.keyframe_insert("rotation_euler", frame=f)
        bubble.scale = (p["bubble_scale"],) * 3
        bubble.keyframe_insert("scale", frame=f)
        for d, b0, off in zip(dots, base, p["dots"]):
            d.location = b0 + Vector(off)
            d.keyframe_insert("location", frame=f)
        for g in E.GLOWS:
            g.outputs[0].default_value = p["glow"]
            g.outputs[0].keyframe_insert("default_value", frame=f)
    for ob in bpy.data.objects:
        E._linearize(ob.animation_data)
    for m in bpy.data.materials:
        if m.node_tree:
            E._linearize(m.node_tree.animation_data)


def build():
    bpy.ops.wm.read_factory_settings(use_empty=True)
    sc = bpy.context.scene
    camd = bpy.data.cameras.new("Cam")
    camd.lens = 50
    camd.sensor_fit = "AUTO"
    camd.sensor_width = 36
    cam = E.link(bpy.data.objects.new("Cam", camd))
    far = {"1x1": 7.4, "9x16": 9.8, "16x9": 7.2}[E.ASPECT]
    cam.location = (0.9, -far, 2.2)
    target = Vector((0.45, 0, 1.55))
    cam.rotation_euler = (target - cam.location).to_track_quat("-Z", "Y").to_euler()
    sc.camera = cam
    root, body = load_bot()
    bubble, dots = build_bubble(root)
    E.build_env(cam)
    E.setup_render()
    bake(root, body, bubble, dots)


def main():
    build()
    sc = bpy.context.scene
    if E.TEST:
        os.makedirs(os.path.join(E.HERE, "tests"), exist_ok=True)
        for fr in [int(x) for x in E.TEST.split(",")]:
            sc.frame_set(fr)
            sc.render.filepath = os.path.join(E.HERE, "tests", f"botglb_{CLIP}_{fr:04d}.png")
            bpy.ops.render.render(write_still=True)
            print(f"[render] frame {fr}")
    if E.DO_RENDER:
        outdir = os.path.join(E.HERE, "outBotGLB" if CLIP == "intro" else f"outBot_{CLIP}")
        os.makedirs(outdir, exist_ok=True)
        sc.render.filepath = os.path.join(outdir, "")
        sc.render.use_overwrite = False  # retomar un render cortado sin repetir cuadros
        bpy.ops.render.render(animation=True)
        print(f"[render] {sc.frame_end} frames")


main()
