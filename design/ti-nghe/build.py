# Mẫu Tí Nghé (bản nháp để duyệt nét vẽ).
# Chạy: blender --background --python build.py -- <thư mục xuất>
import bpy, math, sys, os
from mathutils import Vector

OUT = sys.argv[sys.argv.index("--") + 1] if "--" in sys.argv else os.path.dirname(os.path.abspath(__file__))
bpy.ops.wm.read_factory_settings(use_empty=True)
scene = bpy.context.scene


# ---------- vật liệu ----------
def srgb(h):
    c = [int(h[i:i + 2], 16) / 255 for i in (0, 2, 4)]
    return [x / 12.92 if x <= .04045 else ((x + .055) / 1.055) ** 2.4 for x in c] + [1]


def mat(name, hexcol, rough=.6, metal=0, coat=0):
    m = bpy.data.materials.new(name)
    m.use_nodes = True
    b = m.node_tree.nodes["Principled BSDF"]
    b.inputs["Base Color"].default_value = srgb(hexcol)
    b.inputs["Roughness"].default_value = rough
    b.inputs["Metallic"].default_value = metal
    b.inputs["Coat Weight"].default_value = coat
    m.diffuse_color = srgb(hexcol)
    return m


FUR = mat("Fur", "93A9DE")
FUR_D = mat("FurDark", "6F84BC")
CREAM = mat("Cream", "FFE9CF")
PINK = mat("Pink", "FFB3B8")
BLUSH = mat("Blush", "FF9DB0", .8)
HORN = mat("Horn", "FFD98A", .4)
HOOF = mat("Hoof", "4A3F55", .45)
EYE = mat("Eye", "231A2E", .08, 0, 1)
WHITE = mat("White", "FFFFFF", .3)
RED = mat("Scarf", "F2404E", .7)
GOLD = mat("Gold", "FFC22E", .22, .75)
WOOD = mat("Wood", "B9783F", .6)
YELLOW = mat("Flag", "FFD23F", .7)
HAIR = mat("Hair", "3E3A5C", .7)


# ---------- dựng hình ----------
def joint(name, pos, parent=None):
    o = bpy.data.objects.new(name, None)
    scene.collection.objects.link(o)
    o["world"] = pos
    if parent:
        o.parent = parent
        o.location = Vector(pos) - Vector(parent["world"])
    else:
        o.location = pos
    o.empty_display_size = .1
    return o


def finish(o, name, m, parent, world):
    o.name = name
    o.data.materials.clear()
    o.data.materials.append(m)
    for p in o.data.polygons:
        p.use_smooth = True
    o.parent = parent
    o.location = Vector(world) - Vector(parent["world"])
    return o


def ell(name, pos, r, m, parent, rot=(0, 0, 0), seg=40):
    bpy.ops.mesh.primitive_uv_sphere_add(segments=seg, ring_count=seg // 2, radius=1)
    o = bpy.context.object
    o.scale = r
    bpy.ops.object.transform_apply(location=False, rotation=False, scale=True)
    o.rotation_euler = rot
    return finish(o, name, m, parent, pos)


def tube(name, pts, radii, m, parent, res=10):
    """Ống cong, to nhỏ theo radii; điểm theo tọa độ thế giới."""
    cu = bpy.data.curves.new(name, "CURVE")
    cu.dimensions = "3D"
    cu.bevel_depth = 1
    cu.bevel_resolution = 6
    cu.resolution_u = res
    cu.use_fill_caps = True
    sp = cu.splines.new("BEZIER")
    sp.bezier_points.add(len(pts) - 1)
    origin = Vector(parent["world"])
    for bp, p, r in zip(sp.bezier_points, pts, radii):
        bp.co = Vector(p) - origin
        bp.radius = r
        bp.handle_left_type = bp.handle_right_type = "AUTO"
    o = bpy.data.objects.new(name, cu)
    scene.collection.objects.link(o)
    bpy.ops.object.select_all(action="DESELECT")
    o.select_set(True)
    bpy.context.view_layer.objects.active = o
    bpy.ops.object.convert(target="MESH")
    return finish(bpy.context.object, name, m, parent, parent["world"])


def torus(name, pos, R, r, m, parent, scale=(1, 1, 1), rot=(0, 0, 0)):
    bpy.ops.mesh.primitive_torus_add(major_radius=R, minor_radius=r, major_segments=48, minor_segments=16)
    o = bpy.context.object
    o.scale = scale
    bpy.ops.object.transform_apply(location=False, rotation=False, scale=True)
    o.rotation_euler = rot
    return finish(o, name, m, parent, pos)


def prism(name, pts, thick, m, parent, bevel=.02):
    """Miếng phẳng trong mặt XZ, dày theo Y, bo cạnh."""
    n = len(pts)
    y = pts[0][1]
    origin = Vector(parent["world"])
    v = [Vector((p[0], y - thick / 2, p[2])) - origin for p in pts] + \
        [Vector((p[0], y + thick / 2, p[2])) - origin for p in pts]
    f = [list(range(n)), list(range(2 * n - 1, n - 1, -1))] + \
        [[(i + 1) % n, i, i + n, (i + 1) % n + n] for i in range(n)]
    me = bpy.data.meshes.new(name)
    me.from_pydata(v, [], f)
    o = bpy.data.objects.new(name, me)
    scene.collection.objects.link(o)
    bpy.ops.object.select_all(action="DESELECT")
    o.select_set(True)
    bpy.context.view_layer.objects.active = o
    bpy.ops.object.mode_set(mode="EDIT")
    bpy.ops.mesh.select_all(action="SELECT")
    bpy.ops.mesh.normals_make_consistent(inside=False)
    bpy.ops.object.mode_set(mode="OBJECT")
    b = o.modifiers.new("b", "BEVEL")
    b.width, b.segments = bevel, 4
    bpy.ops.object.modifier_apply(modifier="b")
    return finish(o, name, m, parent, parent["world"])


root = joint("TiNghe", (0, 0, 0))
J_body = joint("J_body", (0, 0, .42), root)
J_head = joint("J_head", (0, 0, 1.06), J_body)

# thân
ell("Body", (0, 0, .70), (.40, .35, .43), FUR, J_body, seg=64)
ell("Belly", (0, -.095, .665), (.300, .30, .335), CREAM, J_body, seg=64)

# đầu
HC, HR = Vector((0, 0, 1.52)), Vector((.60, .50, .50))
ell("Head", HC, HR, FUR, J_head, seg=56)


def face(x, z, out=0.0):
    """Điểm trên mặt trước của đầu tại (x, z)."""
    k = 1 - (x / HR.x) ** 2 - ((z - HC.z) / HR.z) ** 2
    return (x, HC.y - HR.y * math.sqrt(max(k, 0)) - out, z)


MC, MR = Vector((0, -.40, 1.33)), Vector((.37, .23, .235))
ell("Muzzle", MC, MR, CREAM, J_head, seg=48)


def snout(x, z, out=0.0):
    k = 1 - (x / MR.x) ** 2 - ((z - MC.z) / MR.z) ** 2
    return (x, MC.y - MR.y * math.sqrt(max(k, 0)) - out, z)


ell("Nose", snout(0, 1.44, -.035), (.20, .075, .085), PINK, J_head, (math.radians(-28), 0, 0))
for s in (-1, 1):
    ell(f"Nostril{s}", snout(s * .085, 1.445, .03), (.030, .018, .036), HOOF, J_head, (math.radians(-20), 0, s * .2), 20)
tube("Smile", [snout(x, 1.265 + 1.9 * x * x, .004) for x in (-.15, -.08, 0, .08, .15)], [.013, .016, .016, .016, .013], HOOF, J_head)
ell("Tongue", snout(0, 1.238, -.012), (.055, .026, .040), BLUSH, J_head, (math.radians(20), 0, 0), 24)

for s, n in ((-1, "R"), (1, "L")):
    ex, ez = s * .285, 1.60
    ep = face(ex, ez, -.030)
    J_eye = joint(f"J_eye{n}", ep, J_head)
    yaw = s * .42
    ell(f"Eye{n}", ep, (.110, .066, .142), EYE, J_eye, (0, 0, yaw))
    ell(f"Glint{n}", (ep[0] - .030 + s * .012, ep[1] - .056, ep[2] + .052), (.032, .018, .038), WHITE, J_eye, (0, 0, yaw), 20)
    ell(f"Glint2{n}", (ep[0] + .034 + s * .010, ep[1] - .050, ep[2] - .048), (.015, .010, .017), WHITE, J_eye, (0, 0, yaw), 16)
    bp = [face(ex + s * d, 1.795 + h, .004) for d, h in ((-.055, -.004), (.01, .022), (.07, .004))]
    tube(f"Brow{n}", bp, [.014, .021, .012], HAIR, J_head)
    ell(f"Blush{n}", face(s * .43, 1.43, -.012), (.082, .026, .056), BLUSH, J_head, (0, 0, s * .80), 24)

    # sừng trăng khuyết
    tube(f"Horn{n}", [(s * .30, .02, 1.88), (s * .50, .03, 2.00), (s * .565, .03, 2.17), (s * .47, .01, 2.31)],
         [.098, .086, .060, .018], HORN, J_head, 14)
    ell(f"HornBase{n}", (s * .305, .02, 1.885), (.112, .108, .075), FUR_D, J_head, (0, s * .75, 0), 24)

    # tai cụp
    J_ear = joint(f"J_ear{n}", (s * .52, .02, 1.70), J_head)
    ell(f"Ear{n}", (s * .715, .02, 1.635), (.235, .065, .125), FUR, J_ear, (0, s * .36, 0))
    ell(f"EarIn{n}", (s * .725, -.030, 1.632), (.170, .040, .080), PINK, J_ear, (0, s * .36, 0), 28)

# chỏm tóc
for i, (x, tip, h, r) in enumerate(((-.09, -.20, .10, .070), (0, .04, .17, .085), (.09, .21, .09, .066))):
    tube(f"Hair{i}", [(x * .6, -.08, 1.96), (x, -.12, 2.02 + h * .4), (tip, -.17, 2.02 + h)], [r, r * .95, r * .42], HAIR, J_head)
    ell(f"HairTip{i}", (tip, -.17, 2.02 + h), (r * .44,) * 3, HAIR, J_head, seg=20)

# khăn quàng và lục lạc
torus("Scarf", (0, -.01, 1.055), .285, .075, RED, J_body, (1.05, .95, .85))
prism("ScarfEndA", [(-.02, -.325, 1.04), (-.19, -.325, .80), (-.05, -.325, .775)], .045, RED, J_body)
prism("ScarfEndB", [(.02, -.325, 1.04), (.05, -.325, .775), (.19, -.325, .80)], .045, RED, J_body)
ell("Bell", (0, -.385, .975), (.080, .075, .078), GOLD, J_body, seg=28)
torus("BellRim", (0, -.385, .968), .078, .011, GOLD, J_body)
ell("BellHole", (0, -.445, .938), (.016, .016, .022), HOOF, J_body, seg=16)

# tay, chân
for s, n in ((-1, "R"), (1, "L")):
    J_arm = joint(f"J_arm{n}", (s * .325, -.02, .925), J_body)
    hand = (-.50, -.055, .620) if s < 0 else (.60, -.13, .700)
    mid = (-.41, -.03, .79) if s < 0 else (.45, -.06, .795)
    tube(f"Arm{n}", [(s * .30, -.02, .935), mid, hand], [.098, .104, .092], FUR, J_arm)
    ell(f"Shoulder{n}", (s * .305, -.02, .93), (.098, .098, .098), FUR, J_arm, seg=24)
    ell(f"Hand{n}", hand, (.112, .110, .100), HOOF, J_arm, (0, -s * .25, 0), 28)

    J_leg = joint(f"J_leg{n}", (s * .185, 0, .42), root)
    tube(f"Leg{n}", [(s * .185, 0, .44), (s * .195, -.005, .27), (s * .20, -.02, .14)], [.150, .140, .135], FUR, J_leg)
    ell(f"Hip{n}", (s * .185, 0, .44), (.150, .150, .150), FUR, J_leg, seg=32)
    ell(f"Foot{n}", (s * .20, -.055, .085), (.150, .180, .088), HOOF, J_leg, seg=32)

# đuôi
J_tail = joint("J_tail", (0, .30, .60), J_body)
tube("Tail", [(0, .28, .60), (.04, .48, .56), (.10, .60, .70), (.12, .62, .84)], [.040, .032, .028, .024], FUR, J_tail)
ell("TailTuft", (.125, .62, .90), (.060, .060, .095), HAIR, J_tail, seg=24)

# cờ hướng dẫn viên ở tay trái, có chấm xí ngầu
armL = bpy.data.objects["J_armL"]
hx, hy = .625, -.235
tube("FlagPole", [(hx, hy, .46), (hx, hy, .90), (hx, hy, 1.39)], [.019, .019, .019], WOOD, armL)
ell("FlagKnob", (hx, hy, 1.41), (.036, .036, .036), GOLD, armL, seg=20)
prism("FlagCloth", [(hx + .01, hy, 1.37), (hx + .50, hy, 1.205), (hx + .01, hy, 1.04)], .028, YELLOW, armL, .012)
for i, (dx, z) in enumerate(((.085, 1.285), (.085, 1.125), (.25, 1.205))):
    ell(f"Pip{i}", (hx + dx, hy, z), (.032, .022, .032), RED, armL, seg=20)

# ---------- cử động ----------
scene.render.fps = 30
D = bpy.data.objects
REST = {o.name: (o.rotation_euler.copy(), o.location.copy(), o.scale.copy()) for o in D if o.type == "EMPTY"}
R = math.radians


def clip(name, length, keys):
    """keys: {khớp: {('rotation_euler'|'location'|'scale', trục): [(frame, độ lệch), ...]}}"""
    for jn, chans in keys.items():
        o = D[jn]
        ad = o.animation_data or o.animation_data_create()
        act = bpy.data.actions.new(f"{name}_{jn}")
        ad.action = act
        r0, l0, s0 = REST[jn]
        base = {"rotation_euler": r0, "location": l0, "scale": s0}
        for (path, ax), ks in chans.items():
            for fr, val in ks:
                getattr(o, path)[ax] = base[path][ax] + val
                o.keyframe_insert(path, index=ax, frame=fr)
            getattr(o, path)[ax] = base[path][ax]
        slot = ad.action_slot
        ad.action = None
        tr = ad.nla_tracks.new()
        tr.name = name
        st = tr.strips.new(name, 0, act)
        st.action_slot = slot
        st.extrapolation = "NOTHING"
        tr.mute = True


def wave(n, amp, L, phase=0.0, cycles=1, off=0.0):
    k = max(8, 8 * cycles)
    return [(round(L * i / k), off + amp * math.sin(2 * math.pi * (cycles * i / k + phase))) for i in range(k + 1)]


ROT, LOC, SCL = "rotation_euler", "location", "scale"
blink = [(0, 0), (52, 0), (55, -.92), (58, 0), (90, 0)]
clip("Idle", 90, {
    "J_body": {(LOC, 2): wave(0, .012, 90, 0, 2), (SCL, 0): wave(0, .012, 90, .5, 2), (SCL, 1): wave(0, .012, 90, .5, 2)},
    "J_head": {(ROT, 1): wave(0, R(4), 90), (ROT, 0): wave(0, R(1.8), 90, .2, 2)},
    "J_tail": {(ROT, 2): wave(0, R(24), 90, 0, 2)},
    "J_earR": {(ROT, 1): [(0, 0), (20, 0), (24, R(18)), (28, 0), (32, R(12)), (36, 0), (90, 0)]},
    "J_earL": {(ROT, 1): [(0, 0), (22, 0), (26, R(-18)), (30, 0), (34, R(-12)), (38, 0), (90, 0)]},
    "J_armR": {(ROT, 1): wave(0, R(4), 90, .1, 2)},
    "J_armL": {(ROT, 1): wave(0, R(3), 90, .6, 2)},
    "J_eyeR": {(SCL, 2): blink}, "J_eyeL": {(SCL, 2): blink},
})
clip("Wave", 60, {
    "J_armR": {(ROT, 1): [(0, 0), (9, R(92)), (17, R(68)), (25, R(98)), (33, R(68)), (41, R(98)), (48, R(84)), (60, 0)],
               (ROT, 0): [(0, 0), (9, R(-22)), (48, R(-22)), (60, 0)]},
    "J_head": {(ROT, 1): [(0, 0), (12, R(9)), (46, R(9)), (60, 0)]},
    "J_body": {(ROT, 1): [(0, 0), (12, R(-4)), (46, R(-4)), (60, 0)], (LOC, 2): wave(0, .015, 60, 0, 3)},
    "J_tail": {(ROT, 2): wave(0, R(34), 60, 0, 3)},
    "J_eyeR": {(SCL, 2): [(0, 0), (20, 0), (23, -.9), (26, 0), (60, 0)]},
    "J_eyeL": {(SCL, 2): [(0, 0), (20, 0), (23, -.9), (26, 0), (60, 0)]},
})
clip("Walk", 24, {
    "J_legR": {(ROT, 0): wave(0, R(34), 24)}, "J_legL": {(ROT, 0): wave(0, R(34), 24, .5)},
    "J_armR": {(ROT, 0): wave(0, R(32), 24, .5)}, "J_armL": {(ROT, 0): wave(0, R(10), 24)},
    "J_body": {(LOC, 2): wave(0, .035, 24, -.25, 2, .02), (ROT, 1): wave(0, R(4), 24)},
    "J_head": {(ROT, 1): wave(0, R(5), 24, .5)},
    "J_tail": {(ROT, 2): wave(0, R(28), 24)},
    "J_earR": {(ROT, 1): wave(0, R(9), 24, 0, 2)}, "J_earL": {(ROT, 1): wave(0, R(-9), 24, 0, 2)},
})
clip("Cheer", 48, {
    "TiNghe": {(LOC, 2): [(0, 0), (6, 0), (14, .48), (22, 0), (26, 0), (34, .48), (42, 0), (48, 0)],
               (SCL, 2): [(0, 0), (5, -.14), (11, .08), (22, -.12), (26, -.12), (31, .08), (42, -.12), (48, 0)]},
    "J_armR": {(ROT, 1): [(0, 0), (12, R(96)), (22, R(70)), (34, R(98)), (42, R(70)), (48, 0)]},
    "J_armL": {(ROT, 1): [(0, 0), (12, R(-10)), (22, R(6)), (34, R(-10)), (42, R(6)), (48, 0)]},
    "J_legR": {(ROT, 1): [(0, 0), (6, 0), (14, R(20)), (22, 0), (26, 0), (34, R(20)), (42, 0), (48, 0)]},
    "J_legL": {(ROT, 1): [(0, 0), (6, 0), (14, R(-20)), (22, 0), (26, 0), (34, R(-20)), (42, 0), (48, 0)]},
    "J_head": {(ROT, 0): [(0, 0), (14, R(-9)), (22, R(4)), (34, R(-9)), (42, R(4)), (48, 0)]},
    "J_tail": {(ROT, 2): wave(0, R(36), 48, 0, 4)},
})


def pose(name, frame):
    for o in D:
        if o.animation_data:
            for t in o.animation_data.nla_tracks:
                t.mute = t.name != name
        if o.name in REST:
            o.rotation_euler, o.location, o.scale = (v.copy() for v in REST[o.name])
    scene.frame_set(frame)


# ---------- xuất GLB ----------
pose(None, 0)
bpy.ops.export_scene.gltf(filepath=os.path.join(OUT, "ti-nghe.glb"), export_format="GLB",
                          export_animations=True, export_animation_mode="NLA_TRACKS",
                          export_merge_animation="NLA_TRACK", export_apply=True, export_yup=True)

# ---------- chụp ảnh duyệt ----------
world = bpy.data.worlds.new("W")
scene.world = world
world.node_tree.nodes["Background"].inputs[0].default_value = srgb("EAF4FF")
world.node_tree.nodes["Background"].inputs[1].default_value = .55
prof = [(-14, 0), (3, 0)] + [(3 + 3 * math.sin(a * math.pi / 24), 3 - 3 * math.cos(a * math.pi / 24)) for a in range(1, 13)] + [(6, 16)]
me = bpy.data.meshes.new("Backdrop")
me.from_pydata([(x, y, z) for y, z in prof for x in (-25, 25)], [], [(2 * i, 2 * i + 1, 2 * i + 3, 2 * i + 2) for i in range(len(prof) - 1)])
backdrop = bpy.data.objects.new("Backdrop", me)
scene.collection.objects.link(backdrop)
me.materials.append(mat("Floor", "BFE6F5", .95))
for p in me.polygons:
    p.use_smooth = True


def light(pos, energy, size, col):
    l = bpy.data.lights.new("L", "AREA")
    l.energy, l.size, l.color = energy, size, srgb(col)[:3]
    o = bpy.data.objects.new("L", l)
    scene.collection.objects.link(o)
    o.location = pos
    o.rotation_euler = (Vector((0, 0, 1)) - Vector(pos)).to_track_quat("-Z", "Y").to_euler()


light((-3, -4, 5), 210, 3, "FFF6E8")
light((4, -3, 2.5), 80, 4, "FFE3F0")
light((1, 4, 4), 150, 2, "FFFFFF")
cam = bpy.data.objects.new("Cam", bpy.data.cameras.new("Cam"))
scene.collection.objects.link(cam)
scene.camera = cam
cam.data.lens = 70
scene.render.engine = "CYCLES"
scene.cycles.samples = 24
scene.cycles.use_denoising = True
scene.view_settings.view_transform = "Standard"
scene.render.resolution_x, scene.render.resolution_y = 640, 760


def shot(fn, ang, clipname, frame, dist=6.6, z=1.55, target=1.16):
    pose(clipname, frame)
    a = R(ang)
    cam.location = (dist * math.sin(a), -dist * math.cos(a), z)
    cam.rotation_euler = (Vector((0, 0, target)) - cam.location).to_track_quat("-Z", "Y").to_euler()
    backdrop.rotation_euler[2] = a
    scene.render.filepath = os.path.join(OUT, "render", fn)
    bpy.ops.render.render(write_still=True)


PICK = sys.argv[sys.argv.index("--") + 2:]
for args in (("1-truoc.png", 0, "Idle", 0), ("2-vay-tay.png", 22, "Wave", 25),
             ("3-di-bo.png", 75, "Walk", 6), ("4-an-mung.png", -15, "Cheer", 14, 7.6, 1.6, 1.45)):
    if not PICK or args[0][0] in PICK:
        shot(*args)
