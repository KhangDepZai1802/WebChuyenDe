# Tí Nghé bản 4: dáng bản đầu + nón lá cờ Việt Nam, cặp đeo chéo, chong chóng.
# Chạy: blender -b --python-exit-code 1 -P build_v4.py -- <file .glb>
import bpy, math, sys, os
from mathutils import Vector, Matrix

OUT = sys.argv[sys.argv.index("--") + 1]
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
HAT_R = mat("HatRed", "E8303A", .6)
HAT_Y = mat("HatStar", "FFC60A", .55)
HAT_IN = mat("HatIn", "E2BE78", .8)
LEATHER = mat("Leather", "C47A3E", .55)
LEATHER_D = mat("LeatherDark", "8A4B27", .6)
PAPER = mat("Paper", "FFF3D2", .8)
GREEN = mat("Green", "2FA36B", .6)
BLADES = [mat(f"Blade{i}", h, .5) for i, h in enumerate(("F2404E", "FFC21F", "35B56A", "2E9BEA", "FF7FB0", "FF8A2B"))]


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


def sheet(name, verts, faces, m, parent):
    """Lưới tự do, đỉnh theo tọa độ thế giới."""
    o0 = Vector(parent["world"])
    me = bpy.data.meshes.new(name)
    me.from_pydata([Vector(v) - o0 for v in verts], [], faces)
    o = bpy.data.objects.new(name, me)
    scene.collection.objects.link(o)
    return finish(o, name, m, parent, parent["world"])


def rbox(name, pos, half, m, parent, rot=(0, 0, 0), bevel=.03):
    """Hộp bo tròn cạnh."""
    bpy.ops.mesh.primitive_cube_add(size=2)
    o = bpy.context.object
    o.scale = half
    bpy.ops.object.transform_apply(location=False, rotation=False, scale=True)
    b = o.modifiers.new("b", "BEVEL")
    b.width, b.segments = bevel, 5
    bpy.ops.object.modifier_apply(modifier="b")
    o.rotation_euler = rot
    return finish(o, name, m, parent, pos)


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

# mái tóc ló ra dưới vành nón
for i, (x, tx, tz, w) in enumerate(((-.105, -.165, 1.800, .056), (0, .012, 1.765, .066), (.105, .160, 1.808, .054))):
    P = [face(x, 1.885, -.040), face(x * .5 + tx * .5, 1.885 * .5 + tz * .5, -.008), face(tx, tz, .006)]
    tube(f"Hair{i}", P, [w, w * .84, w * .36], HAIR, J_head)
    ell(f"HairTip{i}", P[2], (w * .38,) * 3, HAIR, J_head, seg=16)

# nón lá cờ đỏ sao vàng: lưới chia theo cạnh ngôi sao nên viền sao sắc nét
HAT_C, HAT_M = Vector((0, .01, 2.010)), Matrix.Rotation(math.radians(14), 3, "X") @ Matrix.Rotation(math.radians(-5), 3, "Y")
HAT_RAD, HAT_H, S1, S2 = .405, .285, .88, .88 * .42


def star_r(w):
    k = (w - math.pi / 2) % (2 * math.pi / 5)
    k = min(k, 2 * math.pi / 5 - k)
    bx, by = S2 * math.cos(math.pi / 5), S2 * math.sin(math.pi / 5)
    ex, ey = bx - S1, by
    return S1 * ey / (math.cos(k) * ey - math.sin(k) * ex)


def hat(name, t0, t1, n, m, dz=0.0):
    seg, v = 80, []
    for i in range(n):
        for j in range(seg):
            w = 2 * math.pi * j / seg
            t = t0(w) + (t1(w) - t0(w)) * i / (n - 1)
            rad = .006 + (HAT_RAD - .006) * t
            z = HAT_H * (1 - t ** 1.06) + .004 * abs(math.sin(t * math.pi * 9)) + dz
            v.append(HAT_C + HAT_M @ Vector((rad * math.cos(w), rad * math.sin(w), z)))
    f = [(i * seg + j, (i + 1) * seg + j, (i + 1) * seg + (j + 1) % seg, i * seg + (j + 1) % seg) for i in range(n - 1) for j in range(seg)]
    if t0(0) == 0:
        f.append(tuple(range(seg)))
    return sheet(name, v, f, m, J_head)


hat("HatStar", lambda w: 0, star_r, 20, HAT_Y)
hat("HatRed", star_r, lambda w: 1, 20, HAT_R)
hat("HatUnder", lambda w: 0, lambda w: 1, 12, HAT_IN, -.014)
torus("HatRim", HAT_C, HAT_RAD, .013, HAT_R, J_head, rot=HAT_M.to_euler())
ell("HatTip", HAT_C + HAT_M @ Vector((0, 0, HAT_H)), (.020, .020, .020), HAT_Y, J_head, seg=16)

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

# chong chóng ở tay trái
armL = bpy.data.objects["J_armL"]
hx, hy = .640, -.235
tube("Pole", [(hx - .035, hy, .42), (hx + .005, hy, .85), (hx + .045, hy, 1.24)], [.018, .018, .018], RED, armL)
SPIN = Vector((hx + .043, hy - .045, 1.22))
J_spin = joint("spin", SPIN, armL)
tube("Pin", [SPIN + Vector((0, .05, 0)), SPIN, SPIN + Vector((0, -.03, 0))], [.010, .010, .010], GOLD, armL)
for k in range(6):
    v, nu, nv = [], 12, 14
    for i in range(nu):
        for j in range(nv):
            a, b = i / (nu - 1), j / (nv - 1)
            rad = .215 * a * (1 - .38 * b ** 1.6)
            ang = math.radians(60 * k) + math.radians(72) * b * (1 - .15 * a)
            v.append(SPIN + Vector((rad * math.cos(ang), -.010 - .070 * a * math.sin(math.pi * b ** .8) * (.35 + .65 * a), rad * math.sin(ang))))
    sheet(f"Blade{k}", v, [(i * nv + j, (i + 1) * nv + j, (i + 1) * nv + j + 1, i * nv + j + 1) for i in range(nu - 1) for j in range(nv - 1)], BLADES[k], J_spin)
ell("PinCap", SPIN + Vector((0, -.040, 0)), (.032, .022, .032), GOLD, J_spin, seg=20)

# dây cặp ôm sát thân
hip, sh = Vector((-.34, 0, .50)), Vector((.21, 0, 1.07))
u = (sh - hip).normalized()
cen, nrm = (hip + sh) / 2, u.cross(Vector((0, 1, 0)))


def torso_exit(d):
    best = 0
    for c, q in ((Vector((0, 0, .70)), (.40, .35, .43)), (Vector((0, -.095, .665)), (.300, .30, .335))):
        o = [(cen[i] - c[i]) / q[i] for i in range(3)]
        e = [d[i] / q[i] for i in range(3)]
        A, B2, Cc = sum(x * x for x in e), sum(x * y for x, y in zip(o, e)), sum(x * x for x in o) - 1
        disc = B2 * B2 - A * Cc
        if disc > 0:
            best = max(best, (-B2 + math.sqrt(disc)) / A)
    return best


v, NL = [], 96
for i in range(NL):
    th = 2 * math.pi * i / NL
    d = math.cos(th) * u - math.sin(th) * Vector((0, 1, 0))
    q = cen + d * (torso_exit(d) + .006)
    for a, b in ((-.032, -.012), (-.032, .006), (-.024, .014), (.024, .014), (.032, .006), (.032, -.012)):
        v.append(q + nrm * a + d * b)
sheet("Strap", v, [(i * 6 + j, ((i + 1) % NL) * 6 + j, ((i + 1) % NL) * 6 + (j + 1) % 6, i * 6 + (j + 1) % 6) for i in range(NL) for j in range(6)], LEATHER_D, J_body)

# cặp da nâu có cuộn bản đồ
BAG, YAW = Vector((-.285, -.305, .535)), math.radians(-34)
BM = Matrix.Rotation(YAW, 3, "Z")
J_bag = joint("J_bag", BAG + Vector((0, 0, .10)), J_body)
at = lambda x, y, z: BAG + BM @ Vector((x, y, z))
rbox("Bag", BAG, (.122, .052, .098), LEATHER, J_bag, (0, 0, YAW), .035)
rbox("BagFlap", at(0, -.012, .034), (.130, .052, .070), LEATHER_D, J_bag, (0, 0, YAW), .034)
for i, x in enumerate((-.060, .060)):
    rbox(f"BagTab{i}", at(x, -.064, -.034), (.017, .010, .042), LEATHER_D, J_bag, (0, 0, YAW), .008)
    rbox(f"BagLock{i}", at(x, -.072, -.040), (.024, .010, .020), GOLD, J_bag, (0, 0, YAW), .008)
a, b = at(-.035, .005, .04), at(.020, .005, .205)
tube("MapRoll", [a, (a + b) / 2, b], [.031, .031, .031], PAPER, J_bag)
tube("MapBand", [a.lerp(b, .74), a.lerp(b, .80), a.lerp(b, .86)], [.034, .034, .034], GREEN, J_bag)

# gộp các khối cùng khớp, cùng vật liệu cho nhẹ máy
groups = {}
for o in [o for o in scene.objects if o.type == "MESH"]:
    groups.setdefault((o.parent.name, o.data.materials[0].name), []).append(o)
for (pn, mn), objs in groups.items():
    bpy.ops.object.select_all(action="DESELECT")
    for o in objs:
        o.select_set(True)
    bpy.context.view_layer.objects.active = objs[0]
    if len(objs) > 1:
        bpy.ops.object.join()
    bpy.context.object.name = f"{pn}_{mn}"
print("MESHES", len(groups), "TRIS", sum(len(p.vertices) - 2 for o in scene.objects if o.type == "MESH" for p in o.data.polygons))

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
    "J_armR": {(ROT, 1): wave(0, R(4), 90, .1, 2)}, "J_bag": {(ROT, 1): wave(0, R(2.5), 90, .3, 2)},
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
    "J_tail": {(ROT, 2): wave(0, R(28), 24)}, "J_bag": {(ROT, 1): wave(0, R(7), 24, .2)},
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
    "J_tail": {(ROT, 2): wave(0, R(36), 48, 0, 4)}, "J_bag": {(ROT, 1): wave(0, R(9), 48, 0, 2)},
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
bpy.ops.export_scene.gltf(filepath=OUT, export_format="GLB",
                          export_animations=True, export_animation_mode="NLA_TRACKS",
                          export_merge_animation="NLA_TRACK", export_apply=True, export_yup=True)

print("DONE")
