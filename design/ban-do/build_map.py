# 11 gian hàng và đồ trang trí cho bản đồ Khu hội chợ toán học.
# Chạy: blender -b --python-exit-code 1 -P build_map.py -- <file .glb>
# Quy ước: mặt trước hướng -Y, Z lên. Nút "S<n>" là gian n, "S<n>_xxx" là bộ phận chuyển động, "D_xxx" là đồ trang trí.
import bpy, bmesh, sys, math
import numpy as np
import openvdb as vdb
from mathutils import Vector
from mathutils.bvhtree import BVHTree

DEST = sys.argv[sys.argv.index("--") + 1]
bpy.ops.wm.read_factory_settings(use_empty=True)
scene = bpy.context.scene
V = lambda *a: np.array(a, float)
sin, cos, pi, rad = math.sin, math.cos, math.pi, math.radians


# ================= SDF =================
def ell(p, c, r, R=None):
    q = p - V(*c)
    if R is not None:
        q = q @ R
    r = V(*r)
    k0, k1 = np.linalg.norm(q / r, axis=1), np.linalg.norm(q / (r * r), axis=1)
    return np.where(k1 > 1e-9, k0 * (k0 - 1) / np.maximum(k1, 1e-9), -r.min())


def cone(p, a, b, ra, rb):
    a, b = V(*a), V(*b)
    ba = b - a
    t = np.clip((p - a) @ ba / (ba @ ba), 0, 1)
    return np.linalg.norm(p - a - t[:, None] * ba, axis=1) - (ra + (rb - ra) * t)


def chain(p, P, R, k=.03):
    d = cone(p, P[0], P[1], R[0], R[1])
    for i in range(1, len(P) - 1):
        d = smin(d, cone(p, P[i], P[i + 1], R[i], R[i + 1]), k)
    return d


def sbox(p, c, h, r, R=None):
    q = p - V(*c)
    if R is not None:
        q = q @ R
    q = np.abs(q) - (V(*h) - r)
    return np.linalg.norm(np.maximum(q, 0), axis=1) + np.minimum(q.max(1), 0) - r


def smin(a, b, k):
    h = np.maximum(k - np.abs(a - b), 0) / k
    return np.minimum(a, b) - h * h * k / 4


def smax(a, b, k):
    return -smin(-a, -b, k)


def ss(a, b, x):
    t = np.clip((x - a) / (b - a), 0, 1)
    return t * t * (3 - 2 * t)


def rot(x=0, y=0, z=0):
    cx, sx, cy, sy, cz, sz = (f(rad(a)) for a in (x, y, z) for f in (cos, sin))
    return np.array([[cz, -sz, 0], [sz, cz, 0], [0, 0, 1]]) @ np.array([[cy, 0, sy], [0, 1, 0], [-sy, 0, cy]]) @ np.array([[1, 0, 0], [0, cx, -sx], [0, sx, cx]])


def mir(p):
    return np.c_[np.abs(p[:, 0]), p[:, 1], p[:, 2]]


# ================= màu =================
def C(h):
    c = np.array([int(h[i:i + 2], 16) / 255 for i in (0, 2, 4)])
    return np.where(c <= .04045, c / 12.92, ((c + .055) / 1.055) ** 2.4)


def mix(a, b, t):
    t = np.asarray(t, float)[:, None]
    return a * (1 - t) + b * t


RED, YEL, GRN, BLU, PUR, PNK, ORG = (C(h) for h in ("F0414F", "FFCB2E", "36B96B", "3C9CF0", "9A66E0", "FF8DB4", "FF8F3C"))
WHT, CRM, WOOD, WOOD_D, NAVY, GOLD = (C(h) for h in ("FFFFFF", "FFF1D6", "C98A4B", "8E5A2E", "2D3368", "FFC63A"))
SKY, TEAL, TILE, BRICK = C("9BD8FA"), C("2BB8B0"), C("D9573A"), C("B5432E")
LEAF, LEAF_D = C("6CC653"), C("3E9A46")

# ================= khung dựng =================
NODES, MATS, CUR = {}, {}, []
MATDEF = {"Soft": (.78, 0), "Shiny": (.28, 0), "Gold": (.26, 1), "Glass": (.05, 0)}


def material(n):
    if n not in MATS:
        m = bpy.data.materials.new(n)
        b = m.node_tree.nodes["Principled BSDF"]
        b.inputs["Roughness"].default_value, b.inputs["Metallic"].default_value = MATDEF[n]
        MATS[n] = m
    return MATS[n]


def node(name, pos=(0, 0, 0), parent=None):
    o = bpy.data.objects.new(name, None)
    scene.collection.objects.link(o)
    o["w"] = pos
    if parent:
        o.parent = NODES[parent][0]
        o.location = V(*pos) - V(*NODES[parent][0]["w"])
    NODES[name] = (o, [])
    CUR[:] = [name]


def at(name):
    CUR[:] = [name]


def mesh(v, f, col, mat="Soft", closed=True, smooth=True, ao=True):
    v = np.asarray(v, float)
    name = CUR[0]
    o_node, lst = NODES[name]
    me = bpy.data.meshes.new(name)
    me.from_pydata((v - V(*o_node["w"])).tolist(), [], [tuple(int(i) for i in q) for q in f])
    if closed:
        bm = bmesh.new()
        bm.from_mesh(me)
        bmesh.ops.recalc_face_normals(bm, faces=bm.faces)
        bm.to_mesh(me)
        bm.free()
    me.materials.append(material(mat))
    me.polygons.foreach_set("use_smooth", [smooth] * len(me.polygons))
    rgb = col(v) if callable(col) else np.tile(col, (len(v), 1))
    c = me.color_attributes.new("Col", "FLOAT_COLOR", "POINT")
    c.data.foreach_set("color", np.c_[np.clip(rgb, 0, 1), np.ones(len(v))].ravel())
    o = bpy.data.objects.new(name, me)
    scene.collection.objects.link(o)
    o.parent = o_node
    o["ao"] = ao and mat != "Glass"
    lst.append(o)
    return o


def grid(nu, nv, wrap=True):
    return [(i * nv + j, i * nv + (j + 1) % nv, (i + 1) * nv + (j + 1) % nv, (i + 1) * nv + j) for i in range(nu - 1) for j in range(nv if wrap else nv - 1)]


def sculpt(f, lo, hi, vox, tris, col, mat="Soft"):
    lo, hi = V(*lo), V(*hi)
    n = np.ceil((hi - lo) / vox).astype(int) + 1
    g = np.stack(np.meshgrid(*[lo[i] + vox * np.arange(n[i]) for i in range(3)], indexing="ij"), -1).reshape(-1, 3)
    G = vdb.FloatGrid(background=float(vox * 3))
    G.copyFromArray(np.clip(f(g).reshape(n), -vox * 3, vox * 3).astype(np.float32))
    v, q = G.convertToQuads(0.0)
    me = bpy.data.meshes.new("t")
    me.from_pydata((v * vox + lo).tolist(), [], q.tolist())
    o = bpy.data.objects.new("t", me)
    scene.collection.objects.link(o)
    bpy.context.view_layer.objects.active = o
    if tris < 2 * len(q):
        m = o.modifiers.new("d", "DECIMATE")
        m.ratio = tris / (2 * len(q))
        bpy.ops.object.modifier_apply(modifier="d")
    v = [tuple(x.co) for x in o.data.vertices]
    fs = [tuple(x.vertices) for x in o.data.polygons]
    bpy.data.objects.remove(o)
    return mesh(v, fs, col, mat)


def lathe(prof, c, col, mat="Soft", seg=28, R=None, sc=(1, 1)):
    """Khối tròn xoay quanh Z; prof là [(bán kính, cao)]; col có thể là danh sách màu theo từng vòng."""
    v = [(max(r, .001) * cos(2 * pi * j / seg) * sc[0], max(r, .001) * sin(2 * pi * j / seg) * sc[1], z) for r, z in prof for j in range(seg)]
    v = np.array(v)
    v = (v @ R.T if R is not None else v) + V(*c)
    n = len(prof)
    f = grid(n, seg) + [tuple(range(seg)), tuple(range((n - 1) * seg, n * seg))]
    if isinstance(col, list):
        cc = np.repeat(np.array(col), seg, axis=0)
        return mesh(v, f, lambda p: cc, mat)
    return mesh(v, f, col, mat)


def ball(c, r, col, mat="Soft", n=16, R=None):
    r = (r,) * 3 if np.isscalar(r) else r
    v = np.array([(sin(pi * i / n) * cos(2 * pi * j / (n * 3 // 2)), sin(pi * i / n) * sin(2 * pi * j / (n * 3 // 2)), cos(pi * i / n))
                  for i in range(n + 1) for j in range(n * 3 // 2)]) * V(*r)
    v = (v @ R.T if R is not None else v) + V(*c)
    return mesh(v, grid(n + 1, n * 3 // 2), col, mat)


def box(c, h, col, mat="Soft", bev=.04, R=None):
    bm = bmesh.new()
    bmesh.ops.create_cube(bm, size=2)
    for x in bm.verts:
        x.co = Vector((x.co.x * h[0], x.co.y * h[1], x.co.z * h[2]))
    if bev:
        bmesh.ops.bevel(bm, geom=bm.edges[:] + bm.verts[:], offset=min(bev, min(h) * .95), segments=3, profile=.5, affect="EDGES", clamp_overlap=True)
    bm.verts.ensure_lookup_table()
    v = np.array([tuple(x.co) for x in bm.verts])
    f = [tuple(x.index for x in q.verts) for q in bm.faces]
    bm.free()
    v = (v @ R.T if R is not None else v) + V(*c)
    return mesh(v, f, col, mat)


def tube(P, r, col, mat="Soft", m=10, sub=4, close=False):
    P = np.array(P, float)
    if close:
        P = np.vstack([P, P[:1]])
    Q = np.vstack([P[-2] if close else 2 * P[0] - P[1], P, P[1] if close else 2 * P[-1] - P[-2]])
    n = (len(P) - 1) * sub + 1
    S = []
    for t in np.linspace(0, len(P) - 1, n):
        i = min(int(t), len(P) - 2)
        u = t - i
        a, b, c, d = Q[i:i + 4]
        S.append(.5 * (2 * b + (c - a) * u + (2 * a - 5 * b + 4 * c - d) * u * u + (3 * b - a - 3 * c + d) * u ** 3))
    S = np.array(S)
    T = np.gradient(S, axis=0)
    if close:
        T[0] = T[-1] = S[1] - S[-2]
    T /= np.linalg.norm(T, axis=1)[:, None]
    v = []
    for i in range(n):
        up = V(.013, 1, .02) if abs(T[i][1]) < .9 else V(1, 0, .02)
        x = np.cross(T[i], up)
        x /= np.linalg.norm(x)
        y = np.cross(x, T[i])
        q = r(i / (n - 1)) if callable(r) else r
        v += [S[i] + q * (cos(2 * pi * j / m) * x + sin(2 * pi * j / m) * y) for j in range(m)]
    return mesh(v, grid(n, m) + ([] if close else [tuple(range(m)), tuple(range((n - 1) * m, n * m))]), col, mat)


def ring(c, Rr, r, col, mat="Soft", R=None, seg=28, m=10):
    v = np.array([((Rr + r * cos(b)) * cos(a), (Rr + r * cos(b)) * sin(a), r * sin(b)) for a in np.linspace(0, 2 * pi, seg, endpoint=False) for b in np.linspace(0, 2 * pi, m, endpoint=False)])
    v = (v @ R.T if R is not None else v) + V(*c)
    f = grid(seg, m) + [((seg - 1) * m + j, (seg - 1) * m + (j + 1) % m, (j + 1) % m, j) for j in range(m)]
    return mesh(v, f, col, mat)


def slab(poly, c, th, col, mat="Soft", R=None):
    """Tấm phẳng theo đa giác trong mặt XZ, dày theo Y (mặt trước hướng -Y)."""
    n = len(poly)
    ctr = np.mean(poly, 0)
    pts, f = [], []
    for y, k in ((-th / 2, .94), (-th / 2 + .012, 1), (th / 2 - .012, 1), (th / 2, .94)):
        pts += [((x - ctr[0]) * k + ctr[0], y, (z - ctr[1]) * k + ctr[1]) for x, z in poly]
    pts += [(ctr[0], -th / 2, ctr[1]), (ctr[0], th / 2, ctr[1])]
    f = grid(4, n) + [(4 * n, i, (i + 1) % n) for i in range(n)] + [(4 * n + 1, 3 * n + i, 3 * n + (i + 1) % n) for i in range(n)]
    v = np.array(pts)
    v = (v @ R.T if R is not None else v) + V(*c)
    return mesh(v, f, col, mat)


def star(r, k=.45, n=5):
    return [((r if i % 2 == 0 else r * k) * sin(pi * i / n), (r if i % 2 == 0 else r * k) * cos(pi * i / n)) for i in range(2 * n)]


FRONT = rot(90, 0, 0)  # đưa trục Z của lathe/ring về hướng -Y


def pad(top, rim, r=1.32):
    lathe([(r + .05, 0), (r + .05, .07), (r, .115), (r - .10, .12), (r - .12, .125), (0, .125)], (0, 0, 0), [rim, rim, rim, rim, top, top], seg=44)


def eyes(c, dx, r, col=C("1D1726"), R=np.eye(3), fr=(0, -1, 0)):
    """Mắt hạt đen bóng kiểu Tí Nghé, có đốm sáng."""
    for s in (-1, 1):
        q = V(*c) + R @ V(s * dx, 0, 0)
        ball(q, (r, r * .55, r * 1.3), col, "Shiny", 10, R)
        ball(q + R @ V(-r * .3, -r * .48, r * .5), (r * .34, r * .18, r * .38), WHT, "Soft", 6, R)


# ================= KHU 1: lớp học vui tươi =================
node("S1")
pad(C("FFE59A"), ORG)
box((0, .22, .20), (.62, .30, .09), PUR, bev=.05)
for s in (-1, 1):
    tube([(s * .55, .26, .2), (s * .28, .24, .9), (0, .22, 1.42)], .065, C("7E4FD0"), sub=3)
slab([(-.13, .12), (.13, .12), (0, -.17)], (0, -.12, 2.50), .10, RED, "Shiny")
ball((0, -.12, 2.62), .075, GOLD, "Gold", 10)
for s in (-1, 1):  # pháo giấy đang nổ
    d = V(s * .32, -.12, .94)
    b = V(s * .92, -.62, .16)
    lathe([(.07, 0), (.085, .02), (.15, .36), (.165, .38), (.12, .37), (0, .34)], b, [RED, RED, YEL, YEL, WHT, WHT], seg=16, R=rot(8, s * 20, 0))
    rg = np.random.default_rng(3 + s)
    for i in range(12):
        q = b + d * rg.uniform(.45, .95) + V(*rg.normal(0, .12, 3))
        box(q, (.034, .008, .022), [RED, YEL, GRN, BLU, PNK, PUR][i % 6], bev=0, R=rot(*rg.uniform(0, 180, 3)))
node("S1_spin", (0, 0, 1.45), "S1")
for k in range(6):
    a0, a1 = rad(60 * k), rad(60 * k + 60)
    A = np.linspace(a0, a1, 9)
    P = [(0, 0)] + [(.94 * sin(a), .94 * cos(a)) for a in A]
    n = len(P)
    v = [(x, y, z + 1.45) for y in (-.06, .06) for x, z in P]
    f = [(0, i, i + 1) for i in range(1, n - 1)] + [(n, n + i + 1, n + i) for i in range(1, n - 1)]
    mesh(v, f, [RED, YEL, GRN][k % 3], "Soft", smooth=False, ao=False)
    tube([(0, -.062, 1.45), (.92 * sin(a0), -.062, 1.45 + .92 * cos(a0))], .012, WHT, m=6, sub=1)
ring((0, 0, 1.45), .96, .075, C("FFF1D6"), "Soft", FRONT, 44)
for i in range(12):
    ball((.96 * sin(pi * i / 6), -.075, 1.45 + .96 * cos(pi * i / 6)), .036, GOLD, "Gold", 8)
slab(star(.20), (.52 * sin(rad(90)), -.08, 1.45), .05, WHT)
slab(star(.15), (.52, -.105, 1.45), .05, GOLD, "Gold")
lathe([(.17, 0), (.17, .04), (.10, .10), (0, .11)], (0, -.05, 1.45), GOLD, "Gold", 20, FRONT)

node("S2")
pad(C("FFE59A"), PNK)
lathe([(.72, .12), (.74, .18), (.66, .28), (.62, .56), (.70, .66), (.70, .72), (.40, .74), (0, .74)], (0, 0, 0), [C("F26B97")] * 4 + [YEL] * 2 + [CRM] * 2, seg=36)
box((0, -.62, .30), (.20, .10, .13), CRM, bev=.05)
lathe([(.13, 0), (.13, .05), (.07, .06), (0, .06)], (0, -.70, .32), C("5B2338"), seg=18, R=FRONT)
for i in range(6):
    slab(star(.07), (.66 * sin(rad(38 + 0 * i)) * (1 if i % 2 else -1) * (1 + .0 * i), -.50, .42), .03, YEL) if i < 2 else None
lathe([(.34, 0), (.36, .05), (.22, .13), (.07, .16), (0, .17)], (0, 0, 2.02), C("F26B97"), seg=28)
ball((0, 0, 2.24), .09, GOLD, "Gold", 10)
lathe([(.80 * sin(t), 1.40 - .80 * cos(t)) for t in np.linspace(.52, pi - .40, 20)], (0, 0, 0), WHT, "Glass", 36)
for i, c in enumerate((BLU, BLU, BLU, RED, PUR, PUR, YEL, YEL)):
    a = i * 2.4
    p = (.36 * cos(a) * (i > 0), .36 * sin(a) * (i > 0), 1.0 + .13 * (i % 3))
    node(f"S2_ball{i}", p, "S2")
    ball(p, .185, c, "Shiny", 14)
    lathe([(.095, 0), (.09, .008), (0, .012)], V(*p) + V(0, -.178, 0), WHT, seg=14, R=FRONT)


def rabbit(name, parent, pos, suit, trim, fur, goggles):
    """Thỏ mặc đồ siêu tốc, chạy về phía +X, mặt hơi quay ra trước."""
    node(name, pos, parent)
    R = rot(0, 0, 58)
    o = V(*pos)
    q = lambda p: (p - o) @ R

    def f(p):
        p = q(p)
        m = mir(p)
        d = ell(p, (0, .04, .27), (.155, .20, .17))
        d = smin(d, ell(p, (0, -.10, .56), (.185, .165, .165)), .06)
        d = smin(d, ell(m, (.07, -.17, .51), (.075, .06, .055)), .05)
        d = smin(d, chain(m, [(.07, -.04, .68), (.095, .10, .90), (.09, .22, 1.03)], [.052, .062, .025], .03), .04)
        d = smin(d, chain(m, [(.11, .06, .20), (.13, -.06, .07), (.13, -.17, .055)], [.085, .065, .055], .03), .05)
        d = smin(d, chain(m, [(.14, -.05, .37), (.20, -.17, .33), (.17, -.25, .38)], [.045, .042, .045], .03), .04)
        return smin(d, ell(p, (0, .26, .25), (.07, .07, .07)), .02)

    def col(p):
        p = q(p)
        m = mir(p)
        c = np.tile(suit, (len(p), 1))
        c = mix(c, fur, ss(.015, -.01, ell(m, (.05, -.24, .53), (.13, .11, .115))))
        c = mix(c, trim, (p[:, 2] < .115) * 1.0)
        c = mix(c, trim, ss(.055, .045, np.linalg.norm(m - V(.17, -.25, .38), axis=1)))
        c = mix(c, WHT, ss(.09, .08, np.linalg.norm(p - V(0, .27, .25), axis=1)))
        return mix(c, trim, ss(.030, .022, np.abs(p[:, 2] - .345)) * (np.abs(p[:, 0]) < .4) * (p[:, 1] > -.30) * (m[:, 0] < .16))
    sculpt(f, o - V(.42, .42, .03), o + V(.42, .42, 1.14), .016, 2300, col)
    eyes(o + R @ V(0, -.245, .60), .075, .034, R=R)
    ball(o + R @ V(0, -.262, .535), (.026, .02, .018), C("FF7F96"), "Shiny", 8, R)
    bolt = [(.02, .10), (-.055, -.01), (-.005, -.01), (-.03, -.10), (.055, .02), (.008, .02)]
    slab(bolt, o + R @ V(0, -.165, .25), .03, trim, "Soft", R @ rot(-12, 0, 0))
    if goggles:
        for s in (-1, 1):
            ring(o + R @ V(s * .072, -.225, .685), .052, .016, C("5E6B85"), "Shiny", R @ rot(60, 0, 0), 16, 6)
            ball(o + R @ V(s * .072, -.225, .685), (.05, .05, .018), C("7FE3FF"), "Shiny", 8, R @ rot(60, 0, 0))


node("S3")
pad(C("FFE59A"), RED)
box((0, 0, .15), (1.18, .62, .05), C("F0684E"), bev=.04)
for y in (-.56, 0, .56):
    box((0, y, .203), (1.12, .018, .006), WHT, bev=0)
for s in (-1, 1):
    tube([(.86, s * .62, .12), (.86, s * .62, 1.42)], .05, NAVY, sub=1)
    ball((.86, s * .62, 1.46), .075, GOLD, "Gold", 10)
for i in range(8):
    for j in range(2):
        box((.86, -.62 + .155 * (i + .5), 1.13 + .15 * j), (.03, .0775, .075), WHT if (i + j) % 2 else NAVY, bev=0)
rabbit("S3_a", "S3", (-.42, -.30, .2), C("E8303F"), C("FFD02E"), C("FFE3CC"), False)
rabbit("S3_b", "S3", (-.05, .30, .2), C("B9C9DC"), C("3B5FC4"), C("FFF3E6"), True)

node("S4")
pad(C("FFE59A"), PUR)
for i, (c, a, w) in enumerate(((BLU, 6, .80), (RED, -9, .72), (GRN, 4, .64))):
    z = .125 + .20 * i
    R = rot(0, 0, a)
    box((0, 0, z + .10), (w - .03, .50 - .03 * i, .075), CRM, bev=.01, R=R)
    for d in (.018, .182):
        box((0, 0, z + d), (w, .53 - .03 * i, .018), c, bev=.012, R=R)
    box(V(0, 0, z + .10) + R @ V(0, -.52 + .03 * i, 0), (w, .02, .098), c, bev=.015, R=R)
tube([(.42, -.30, .73), (.62, -.36, .80), (.95, -.42, .92)], .032, C("3B2C5C"), sub=2)  # đũa phép
slab(star(.15), (1.0, -.44, .95), .06, GOLD, "Gold", rot(0, 20, 0))
node("S4_die", (0, 0, 1.38), "S4")
RD = rot(16, -14, 32)
box((0, 0, 1.38), (.43, .43, .43), C("8E5BE6"), "Shiny", .10, RD)
PIP = {1: [(0, 0)], 2: [(-1, 1), (1, -1)], 3: [(-1, 1), (0, 0), (1, -1)], 4: [(-1, 1), (1, 1), (-1, -1), (1, -1)],
       5: [(-1, 1), (1, 1), (0, 0), (-1, -1), (1, -1)], 6: [(-1, 1), (1, 1), (-1, 0), (1, 0), (-1, -1), (1, -1)]}
for n, u, w in ((5, (1, 0, 0), (0, 0, 1)), (3, (0, 1, 0), (0, 0, 1)), (1, (1, 0, 0), (0, 1, 0)), (2, (-1, 0, 0), (0, 0, 1)), (4, (0, -1, 0), (0, 0, 1)), (6, (1, 0, 0), (0, -1, 0))):
    u, w = V(*u), V(*w)
    nn = np.cross(w, u) * -1
    nn = np.cross(u, w)
    F = np.stack([u, w, nn], 1)
    for a, b in PIP[n]:
        ball(V(0, 0, 1.38) + RD @ (nn * .428 + u * a * .22 + w * b * .22), (.075, .075, .022), GOLD, "Gold", 10, RD @ F)
node("S4_stars", (0, 0, 1.38), "S4")
for i, (a, z, r, c) in enumerate(((0, .28, .10, YEL), (72, -.2, .08, PNK), (144, .15, .09, SKY), (216, -.1, .10, YEL), (288, .3, .08, PNK))):
    slab(star(r), (.92 * cos(rad(a)), .92 * sin(rad(a)), 1.38 + z), .04, c)

node("S5")
pad(C("FFE59A"), YEL)
for x, h, c in ((0, .62, YEL), (-.74, .36, BLU), (.74, .28, RED)):
    box((x, .12, .12 + h / 2), (.36, .42, h / 2), c, bev=.05)
    slab(star(.12), (x, -.315, .12 + h / 2), .04, WHT)
node("S5_lion", (0, .1, .74), "S5")


def lion(p):
    p = p - V(0, .1, .74)
    m = mir(p)
    d = smin(ell(p, (0, .05, .24), (.23, .20, .25)), ell(p, (0, -.04, .66), (.25, .20, .22)), .06)
    a = np.arctan2(p[:, 2] - .66, p[:, 0])
    mane = ell(p, (0, .06, .66), (.40, .17, .38)) + .022 * np.sin(a * 11)
    d = smin(d, mane, .03)
    d = smin(d, ell(m, (.075, -.22, .60), (.095, .08, .075)), .04)
    d = smin(d, chain(m, [(.14, -.06, .30), (.13, -.18, .05)], [.08, .075]), .05)
    return smin(d, ell(m, (.27, -.02, .91), (.075, .05, .075)), .03)


def lion_c(p):
    p = p - V(0, .1, .74)
    m = mir(p)
    face = ell(p, (0, -.08, .655), (.255, .22, .23))
    c = mix(C("FFBE4D"), C("C9602A"), ss(-.005, .012, face) * (p[:, 2] > .30) * (p[:, 1] > -.20))
    c = mix(c, C("FFBE4D"), (m[:, 0] > .20) * (p[:, 2] > .86) * 1.0)
    return mix(c, CRM, ss(.012, -.008, ell(m, (.07, -.24, .59), (.10, .08, .075))))


sculpt(lion, (-.5, -.3, .70), (.5, .4, 1.86), .018, 2800, lion_c)
eyes((0, -.135, 1.46), .098, .036)
ball((0, -.215, 1.40), (.045, .03, .03), C("5B2B25"), "Shiny", 8)
lathe([(.17, 0), (.175, .03), (.165, .05)], (0, .05, 1.79), GOLD, "Gold", 24)
for i in range(6):
    a = rad(60 * i - 90)
    tube([(.165 * cos(a), .05 + .165 * sin(a), 1.82), (.185 * cos(a), .05 + .185 * sin(a), 1.98)], lambda t: .055 * (1 - t) + .012, GOLD, "Gold", 8, 2)
    ball((.187 * cos(a), .05 + .187 * sin(a), 2.0), .024, RED, "Shiny", 6)
node("S5_capy", (-.74, .06, .48), "S5")
lathe([(.20, 0), (.30, .05), (.34, .22), (.37, .26), (.35, .28), (.31, .25), (0, .22)], (-.74, .06, .50), [WHT, WHT, WHT, C("9FD8F5"), C("9FD8F5"), C("BFE9FF"), C("BFE9FF")], "Shiny", 28)
sculpt(lambda p: smin(smin(ell(p, (-.74, .10, .92), (.17, .18, .24)), ell(p, (-.74, -.10, 1.02), (.125, .15, .11)), .08), ell(np.c_[np.abs(p[:, 0] + .74), p[:, 1:]], (.11, .13, 1.14), (.04, .03, .045)), .02),
       (-1.02, -.32, .66), (-.46, .34, 1.24), .016, 1100, lambda p: mix(C("A9703F"), C("6E4526"), ss(-.17, -.24, p[:, 1])))
eyes((-.74, -.10, 1.11), .095, .024)
ball((-.74, .08, 1.22), .055, ORG, "Soft", 10)
ball((-.735, .08, 1.275), (.02, .02, .012), LEAF_D, "Soft", 6)
for i in range(5):
    ball((-.74 + .26 * cos(i * 1.3), .06 - .22 * abs(sin(i * 1.3)), .77), .05 + .012 * (i % 2), WHT, "Soft", 8)
node("S5_gira", (.74, .12, .40), "S5")
GP = [(.74, .20, .60), (.74, .18, 1.0), (.72, .10, 1.42), (.70, .04, 1.60)]


def gira(p):
    d = smin(ell(p, (.74, .20, .58), (.19, .20, .20)), chain(p, GP, [.13, .09, .075, .08]), .06)
    m = np.c_[np.abs(p[:, 0] - .70), p[:, 1:]]
    d = smin(d, chain(p, [(.70, .04, 1.64), (.70, -.17, 1.56)], [.105, .075]), .04)
    d = smin(d, chain(m, [(.045, .06, 1.72), (.055, .07, 1.86)], [.018, .018]), .02)
    d = smin(d, ell(m, (.055, .07, 1.875), (.032, .032, .032)), .01)
    return smin(d, ell(m, (.15, .06, 1.69), (.075, .03, .04)), .02)


def gira_c(p):
    s = np.sin(p[:, 0] * 23 + 1.3 * np.sin(p[:, 2] * 11)) * np.sin(p[:, 2] * 19 + 1.1 * np.sin(p[:, 0] * 17 + p[:, 1] * 9))
    c = mix(C("FFD25C"), C("C97B2E"), ss(.18, .42, s) * (p[:, 1] > -.05))
    c = mix(c, C("7A4A24"), (p[:, 2] > 1.845) * 1.0)
    return mix(c, CRM, ss(-.09, -.15, p[:, 1]) * (p[:, 2] > 1.4))


sculpt(gira, (.44, -.30, .36), (1.02, .46, 1.94), .017, 2200, gira_c)
eyes((.70, -.045, 1.67), .078, .026)

# ================= KHU 2: dân gian =================


def tile_roof(c, w, d, h, lift, col=TILE):
    """Mái đình cong, đầu đao vểnh."""
    nu, nv = 25, 13
    for side in (-1, 1):
        v = []
        for lay in (0, .055):
            for i in range(nu):
                for j in range(nv):
                    a, b = i / (nu - 1) * 2 - 1, j / (nv - 1)
                    k = b ** .8
                    x = a * (w * (.66 + .34 * b))
                    z = h * (1 - k) ** 1.35 + lift * (abs(a) ** 3.2) * b ** 2 + .022 * abs(sin(a * pi * 7)) + lay
                    v.append((c[0] + x, c[1] + side * d * b, c[2] + z))
        n = nu * nv
        f = grid(nu, nv, False) + [tuple(n + i for i in q[::-1]) for q in grid(nu, nv, False)]
        rim = [i * nv for i in range(nu)] + [(nu - 1) * nv + j for j in range(1, nv)] + [i * nv + nv - 1 for i in range(nu - 2, -1, -1)] + [j for j in range(nv - 2, 0, -1)]
        f += [(rim[i], rim[(i + 1) % len(rim)], n + rim[(i + 1) % len(rim)], n + rim[i]) for i in range(len(rim))]
        mesh(v, f, lambda p: mix(col, col * .72, .5 + .5 * np.sin((p[:, 0] - c[0]) / w * pi * 14)), "Soft")
    tube([(c[0] - w * .70, c[1], c[2] + h + .14), (c[0] - w * .45, c[1], c[2] + h + .06), (c[0], c[1], c[2] + h + .05), (c[0] + w * .45, c[1], c[2] + h + .06), (c[0] + w * .70, c[1], c[2] + h + .14)], .05, C("F3D9A4"), sub=4)


node("S6")
pad(C("E9C9A0"), BRICK)
for s in (-1, 1):
    lathe([(.17, .12), (.17, .20), (.12, .24), (.12, 1.55), (.16, 1.60), (.16, 1.66)], (s * .84, .15, 0), [CRM, CRM, C("C23B2E"), C("C23B2E"), GOLD, GOLD], seg=18)
    tube([(s * .84, -.05, 1.50), (s * .84, -.10, 1.38)], .012, C("5A2B1A"), m=6, sub=1)
    ball((s * .84, -.10, 1.23), (.12, .12, .14), C("FF5B3A"), "Soft", 12)
    for z in (1.10, 1.36):
        lathe([(.06, 0), (.06, .03)], (s * .84, -.10, z - .015), GOLD, "Gold", 12)
box((0, .15, 1.62), (1.05, .09, .08), C("C23B2E"), bev=.02)
box((0, .10, 1.46), (.42, .05, .09), C("2D3368"), bev=.02)
tile_roof((0, .15, 1.72), 1.32, .62, .52, .26)
box((0, -.05, .20), (.46, .30, .08), CRM, bev=.03)
node("S6_coin", (0, -.12, .86), "S6")


def coin(p):
    q = p - V(0, -.12, .86)
    r = np.hypot(q[:, 0], q[:, 2])
    d = np.maximum(r - .56, np.abs(q[:, 1]) - .05)
    d = np.maximum(d, -(np.maximum(np.abs(q[:, 0]), np.abs(q[:, 2])) - .15))
    rim = np.maximum(np.abs(r - .52) - .05, np.abs(q[:, 1]) - .085)
    sq = np.maximum(np.abs(np.maximum(np.abs(q[:, 0]), np.abs(q[:, 2])) - .185) - .035, np.abs(q[:, 1]) - .08)
    a, b = np.abs(q[:, 0]), np.abs(q[:, 2])
    mk = np.minimum(np.maximum(np.maximum(np.abs(q[:, 0]) - .055, np.abs(b - .35) - .045), np.abs(q[:, 1]) - .075),
                    np.maximum(np.maximum(np.abs(q[:, 2]) - .055, np.abs(a - .35) - .045), np.abs(q[:, 1]) - .075))
    return smin(smin(smin(d, rim, .02), sq, .02), mk, .015)


sculpt(coin, (-.62, -.26, .24), (.62, .02, 1.48), .0165, 3600, C("FFC24A"), "Gold")

node("S7")
lathe([(1.37, 0), (1.37, .08), (1.32, .13), (1.24, .13), (1.20, .09), (0, .09)], (0, 0, 0), [CRM, CRM, CRM, CRM, C("4FC3D9"), C("7FDDE8")], seg=44)
box((0, .55, .26), (.98, .42, .16), BRICK, bev=.03)
for s in (-1, 1):
    for y in (.22, .88):
        tube([(s * .86, y, .40), (s * .86, y, 1.42)], .055, C("C23B2E"), sub=1)
for i in range(13):  # mành tre
    tube([(-.78 + .13 * i, .24, .42), (-.78 + .13 * i, .24, 1.30)], .058, YEL if i % 2 else C("E9A93A"), m=8, sub=1)
box((0, .20, 1.34), (.94, .05, .08), C("C23B2E"), bev=.02)
for i in range(7):
    slab([(-.11, .08), (.11, .08), (0, -.13)], (-.72 + .24 * i, .14, 1.26), .03, [RED, YEL, GRN][i % 3])
tile_roof((0, .55, 1.42), 1.26, .66, .34, .20)
tile_roof((0, .55, 1.86), .82, .44, .34, .16)
for x, y, r in ((-.95, -.55, .20), (.92, -.68, .17), (.62, -.98, .13)):
    lathe([(r, .10), (r, .115), (0, .108)], (x, y, 0), LEAF_D, seg=16)
for i in range(7):
    a = rad(360 / 7 * i)
    ball((-.95 + .07 * cos(a), -.55 + .07 * sin(a), .19), (.035, .035, .09), PNK, "Soft", 8, rot(-22 * sin(a), 22 * cos(a), 0))
node("S7_teu", (0, -.42, .10), "S7")
T0 = V(0, -.42, .10)


def teu(p):
    p = p - T0
    m = mir(p)
    d = smin(ell(p, (0, 0, .28), (.24, .21, .27)), ell(p, (0, -.02, .74), (.24, .22, .235)), .05)
    d = smin(d, ell(m, (.24, 0, .73), (.05, .045, .065)), .02)
    d = smin(d, chain(m, [(.19, 0, .44), (.37, -.03, .50), (.43, -.06, .70)], [.075, .065, .06]), .04)
    d = smin(d, ell(m, (.44, -.065, .75), (.07, .055, .075)), .03)
    return smin(d, ell(p, (0, -.235, .71), (.035, .03, .03)), .02)


def teu_c(p):
    p = p - T0
    m = mir(p)
    skin = C("FFD0A6")
    c = np.tile(skin, (len(p), 1))
    vest = (p[:, 2] < .52) * (p[:, 2] > .13) * ((m[:, 0] > .10) | (p[:, 1] > .03)) * (m[:, 0] < .34)
    c = mix(c, C("E2382F"), vest * 1.0)
    c = mix(c, C("E2382F"), (p[:, 2] < .15) * 1.0)
    c = mix(c, GOLD, (np.abs(p[:, 2] - .15) < .022) * 1.0)
    c = mix(c, C("FF9C93"), ss(.075, .02, np.linalg.norm(m - V(.14, -.18, .675), axis=1)) * .8)
    mouth = ell(p, (0, -.215, .625), (.085, .06, .04))
    return mix(c, C("9C2333"), ss(.006, -.004, np.maximum(mouth, p[:, 2] - .637)))


sculpt(teu, T0 + V(-.56, -.32, -.02), T0 + V(.56, .28, 1.02), .015, 3600, teu_c, "Shiny")
eyes(T0 + V(0, -.200, .775), .09, .03)
for s in (-1, 1):
    tube([T0 + V(s * .05, -.205, .85), T0 + V(s * .09, -.200, .872), T0 + V(s * .14, -.175, .855)], .010, C("2B2233"), m=6, sub=2)
    ball(T0 + V(s * .17, 0, .955), .075, C("2B2233"), "Soft", 10)
    ring(T0 + V(s * .15, 0, .915), .042, .016, RED, "Soft", rot(0, s * 35, 0), 12, 6)
ball(T0 + V(0, 0, 1.0), .085, C("2B2233"), "Soft", 10)
ring(T0 + V(0, 0, .945), .05, .018, RED, "Soft", None, 12, 6)

node("S8")
pad(C("BFE3B0"), GRN)
for lay, (n, r, L, w, tilt, c0, c1) in enumerate(((9, .50, .62, .25, 62, C("FFD3E2"), C("F25C93")), (9, .42, .52, .22, 36, C("FFE3EC"), C("FF86AE")))):
    for i in range(n):
        a = 360 / n * (i + .5 * lay)
        R = rot(0, 0, a) @ rot(0, tilt, 0)
        nu, nv, v = 9, 7, []
        for lay2 in (0, .02):
            for iu in range(nu):
                for jv in range(nv):
                    t, b = iu / (nu - 1), jv / (nv - 1) * 2 - 1
                    ww = w * (sin(pi * min(t * .86 + .10, 1)) ** .75)
                    v.append((.16 * b * b * (1 - t * .4) * -1 + .05 - .10 * sin(t * pi) + lay2, ww * b, L * t))
        g = grid(nu, nv, False)
        k = nu * nv
        rim = [q * nv for q in range(nu)] + [(nu - 1) * nv + j for j in range(1, nv)] + [q * nv + nv - 1 for q in range(nu - 2, -1, -1)] + [j for j in range(nv - 2, 0, -1)]
        f = g + [tuple(k + x for x in q[::-1]) for q in g] + [(rim[q], rim[(q + 1) % len(rim)], k + rim[(q + 1) % len(rim)], k + rim[q]) for q in range(len(rim))]
        loc = np.array(v)
        tt = loc[:, 2] / L
        v = loc @ R.T + rot(0, 0, a) @ V(r, 0, 0) + V(0, 0, .24)
        mesh(v, f, lambda p, tt=tt, c0=c0, c1=c1: mix(c0, c1, ss(.35, 1, tt)))
lathe([(.36, .16), (.42, .30), (.66, .40), (.69, .43), (.66, .45), (.40, .37), (0, .36)], (0, 0, 0), [C("3D6FC4"), WHT, WHT, C("3D6FC4"), C("3D6FC4"), WHT, WHT], "Shiny", 36)
for i, (x, y) in enumerate(((-.17, -.24), (.17, -.22), (-.13, .12), (.18, .14))):
    lathe([(.12, 0), (.125, .02), (.12, .04), (0, .042)], (x, y, .38), RED if i % 3 else WHT, "Shiny", 18)
node("S8_bowl", (0, 0, .95), "S8")
B = [(.48, 0), (.50, .02), (.47, .20), (.36, .36), (.20, .43), (.17, .49), (.13, .49), (.13, .44), (0, .44)]
lathe(B, (0, 0, .86), [C("3D6FC4"), C("3D6FC4"), WHT, WHT, C("3D6FC4"), C("3D6FC4"), WHT, WHT, WHT], "Shiny", 32)
for i in range(6):
    a = rad(60 * i - 90)
    for k in range(5):
        b = rad(72 * k)
        ball((.455 * cos(a) + .045 * cos(b) * -sin(a), .455 * sin(a) + .045 * cos(b) * cos(a), 1.09 + .045 * sin(b)), (.024, .024, .024), C("3D6FC4"), "Shiny", 6)

# ================= KHU 3: thể thao =================
node("S9")
pad(C("BDEB8E"), BLU)
for s in (-1, 1):
    tube([(s * .62, -.10, .12), (s * .15, .16, 1.95)], .045, WOOD, sub=1)
tube([(0, .75, .12), (0, .20, 1.85)], .045, WOOD, sub=1)
RT = rot(80, 0, 0)
TC = V(0, -.03, 1.22)
lathe([(.80, -.08), (.82, -.02), (.80, .04), (.70, .05)], TC, [CRM] * 4, seg=40, R=RT)
rr = [.78, .64, .635, .50, .495, .355, .35, .205, .20, 0]
cc = [WHT, WHT, C("39405F"), C("39405F"), BLU, BLU, RED, RED, GOLD, GOLD]
lathe([(r, .055 + .001 * i) for i, r in enumerate(rr)], TC, cc, seg=40, R=RT)


def arrow(tip, d, L=.62):
    d = V(*d) / np.linalg.norm(d)
    tip = V(*tip)
    tube([tip, tip - d * L], .016, C("F7E3BF"), m=8, sub=1)
    up = np.cross(d, V(1, 0, 0))
    for k in range(3):
        a = rad(120 * k)
        sd = cos(a) * up + sin(a) * np.cross(d, up)
        p0, p1 = tip - d * (L - .02), tip - d * (L - .17)
        v = np.array([p0, p1, p0 + sd * .075 - d * .04, p1 + sd * .055 - d * .02])
        v = np.vstack([v, v + np.cross(sd, d) * .008])
        mesh(v, [(0, 1, 3, 2), (4, 6, 7, 5), (0, 2, 6, 4), (2, 3, 7, 6), (3, 1, 5, 7), (1, 0, 4, 5)], RED if k else WHT, smooth=False)


arrow((.30, -.10, 1.50), (-.1, 1, -.12))
box((-.85, -.52, .27), (.27, .20, .15), C("F2C75C"), bev=.05, R=rot(0, 0, 14))
box((-.85, -.52, .27), (.03, .206, .156), RED, bev=.02, R=rot(0, 0, 14))
BP = [(.98, -.55, .16), (1.17, -.60, .40), (1.10, -.58, .72), (1.17, -.60, 1.04), (.98, -.55, 1.28)]
tube(BP, lambda t: .030 + .022 * sin(pi * t), C("C0392B"), sub=5)
tube([BP[0], BP[-1]], .008, WHT, m=5, sub=1)
node("S9_arrow", (0, -.10, 1.24), "S9")
arrow((0, -.09, 1.235), (0, 1, -.12), .72)

node("S10")
pad(C("7FD35C"), WHT)
for i in range(-2, 3):
    box((.46 * i, 0, .128), (.115, 1.12 - .10 * i * i, .004), C("95E070"), bev=0)
for a, b in (((-.98, .30, .12), (-.98, .30, 1.36)), ((.98, .30, .12), (.98, .30, 1.36)), ((-.98, .30, 1.36), (.98, .30, 1.36))):
    tube([a, b], .055, WHT, "Shiny", sub=1)
for s in (-1, 1):
    ball((s * .98, .30, 1.36), .055, WHT, "Shiny", 8)
    tube([(s * .98, .30, 1.36), (s * .98, .62, 1.25), (s * .98, .88, .14)], .028, C("D7E6F5"), sub=3)
tube([(-.98, .88, .14), (.98, .88, .14)], .028, C("D7E6F5"), sub=1)
NET = C("EAF4FF")
back = lambda t: [(.30, 1.36), (.62, 1.25), (.75, .70), (.88, .14)][t]
for i in range(1, 12):
    x = -.98 + 1.96 * i / 12
    tube([(x, *back(t)) for t in range(4)], .009, NET, m=4, sub=1)
for y, z in ((.62, 1.25), (.68, 1.0), (.74, .76), (.79, .52), (.84, .32)):
    tube([(-.98, y, z), (.98, y, z)], .009, NET, m=4, sub=1)
for x, y in ((-1.0, -.62), (1.02, -.56)):
    lathe([(.14, 0), (.14, .02), (.09, .03), (.062, .13), (.045, .20), (.02, .28), (0, .285)], (x, y, .12), [ORG, ORG, ORG, WHT, WHT, ORG, ORG], seg=14)
node("S10_ball", (.05, -.50, .40), "S10")
g = (1 + 5 ** .5) / 2
ICO = np.array([(0, s, t * g) for s in (-1, 1) for t in (-1, 1)] + [(s, t * g, 0) for s in (-1, 1) for t in (-1, 1)] + [(t * g, 0, s) for s in (-1, 1) for t in (-1, 1)])
ICO /= np.linalg.norm(ICO, axis=1)[:, None]
BC = V(.05, -.50, .40)
sculpt(lambda p: np.linalg.norm(p - BC, axis=1) - .28, BC - .33, BC + .33, .0165, 2600,
       lambda p: mix(WHT, NAVY, ss(.925, .945, ((p - BC) / .28 @ ICO.T).max(1))), "Shiny")

node("S11")
pad(C("BDEB8E"), ORG)
for i, (y, h, c) in enumerate(((-.38, .16, BLU), (.02, .34, ORG), (.44, .54, RED))):
    box((0, y, .12 + h / 2), (.92, .22, h / 2), c, bev=.04)
for s in (-1, 1):
    for y in (-.62, .72):
        tube([(s * 1.02, y, .10), (s * 1.02, y, 1.86)], .04, WHT, sub=1)
nu = 12
for i in range(nu):  # mái bạt sọc
    x0, x1 = -1.14 + 2.28 * i / nu, -1.14 + 2.28 * (i + 1) / nu
    P = [(.05, 2.30), (-.40, 2.10), (-.74, 1.90)]
    for sg in (1, -1):
        prof = [(.05 + sg * (y - .05), z) for y, z in P]
        v = [(x, y, z + e) for e in (0, .04) for x in (x0, x1) for y, z in prof]
        f = [(0, 1, 4, 3), (1, 2, 5, 4), (6, 9, 10, 7), (7, 10, 11, 8), (0, 6, 7, 1), (1, 7, 8, 2), (3, 4, 10, 9), (4, 5, 11, 10), (2, 8, 11, 5), (0, 3, 9, 6)]
        mesh(v, f, RED if i % 2 else WHT, smooth=False)
        xm = (x0 + x1) / 2
        ball((xm, .05 + sg * -.79, 1.88), (.095, .022, .13), RED if i % 2 else WHT, "Soft", 8)
ball((0, .05, 2.40), .08, GOLD, "Gold", 10)
DK = V(-.52, -.38, .28)
sculpt(lambda p: smin(smin(ell(p, DK + V(0, .02, .13), (.17, .21, .14)), ell(p, DK + V(0, -.08, .36), (.125, .125, .12)), .06), ell(p, DK + V(0, .20, .22), (.06, .08, .05)), .04),
       DK - V(.24, .30, .02), DK + V(.24, .34, .52), .015, 1200, YEL)
ball(DK + V(0, -.215, .345), (.065, .06, .025), ORG, "Shiny", 10)
eyes(DK + V(0, -.180, .405), .06, .022)
lathe([(.12, 0), (.125, .02), (.125, .30), (.05, .42), (.045, .52), (.06, .53), (.06, .57), (0, .575)], (.02, .02, .46), [C("2FA36B")] * 5 + [GOLD] * 3, "Shiny", 20)
lathe([(.128, .10), (.128, .24)], (.02, .02, .46), CRM, "Soft", 20)
lathe([(.16, 0), (.16, .05), (.06, .08), (.045, .20), (.12, .26), (.19, .40), (.20, .56), (.17, .56), (.15, .40), (0, .30)], (.52, .44, .66), GOLD, "Gold", 24)
for s in (-1, 1):
    tube([(.52 + s * .18, .44, 1.18), (.52 + s * .30, .44, 1.14), (.52 + s * .27, .44, 1.0), (.52 + s * .15, .44, .98)], .022, GOLD, "Gold", sub=3)
ring((.02, .02, .62), .19, .032, PNK, "Shiny", rot(8, 6, 0), 24, 8)
node("S11_ring", (-.1, -.75, 1.0), "S11")
ring((-.1, -.75, 1.0), .22, .036, C("35C3E8"), "Shiny", rot(25, 0, 0), 26, 8)

# ================= TRANG TRÍ =================


def blob_tree(name, c1, c2, seed, fruit=None):
    node(name)
    rg = np.random.default_rng(seed)
    tube([(0, 0, 0), (.02, 0, .35), (0, 0, .75)], lambda t: .11 - .04 * t, WOOD_D, sub=3)
    B = [((0, 0, 1.12), .42)] + [((.30 * cos(a), .30 * sin(a), .98 + rg.uniform(-.08, .16)), rg.uniform(.25, .32)) for a in np.linspace(0, 2 * pi, 6)[:-1]]

    def f(p):
        d = None
        for c, r in B:
            e = np.linalg.norm(p - V(*c), axis=1) - r
            d = e if d is None else smin(d, e, .10)
        return d
    sculpt(f, (-.75, -.75, .45), (.75, .75, 1.65), .035, 900, lambda p: mix(c2, c1, ss(.7, 1.45, p[:, 2])))
    if fruit is not None:
        for i in range(9):
            a, z = rg.uniform(0, 6.28), rg.uniform(.85, 1.35)
            q = V(cos(a), sin(a), 0) * (.52 - abs(z - 1.05) * .35) + V(0, 0, z)
            ball(q, .055, fruit, "Shiny", 6)


blob_tree("D_tree", C("8BDB63"), C("3FA24C"), 1)
blob_tree("D_apple", C("7ED068"), C("379A52"), 2, RED)
blob_tree("D_dao", C("FFB9D2"), C("F2769F"), 3)
node("D_bamboo")
rg = np.random.default_rng(5)
for i in range(6):
    a = i * 1.05
    x, y, h = .24 * cos(a), .16 * sin(a), rg.uniform(1.3, 2.0)
    lx, ly = x * .9, y * .8
    for k in range(5):
        t0, t1 = k / 5, (k + 1) / 5
        b = lambda t: V(x + lx * t * t, y + ly * t * t, h * t)
        tube([b(t0), b(t1 - .012)], lambda t: .046, C("8CC152") if k % 2 else C("A5D65E"), m=8, sub=1)
    for k in range(5):
        t = .5 + .12 * k
        q = V(x + lx * t * t, y + ly * t * t, h * t)
        aa = rg.uniform(0, 6.28)
        ball(q + V(cos(aa), sin(aa), -.2) * .15, (.17, .035, .012), LEAF_D if k % 2 else LEAF, "Soft", 6, rot(0, 18, math.degrees(aa)))
node("D_pencil")
lathe([(.001, 0), (.05, .10), (.13, .26), (.135, .27), (.135, 1.25), (.145, 1.26), (.145, 1.36), (.13, 1.37), (.13, 1.50), (.07, 1.56), (0, 1.57)], (0, 0, 0),
      [NAVY, NAVY, CRM, YEL, YEL, C("C9D3E0"), C("C9D3E0"), PNK, PNK, PNK, PNK], seg=6, R=rot(0, 0, 0))
node("D_blocks")
for x, y, z, c, r in ((-.2, 0, .18, RED, 10), (.2, .05, .18, BLU, -14), (0, .02, .53, YEL, 22)):
    box((x, y, z), (.17, .17, .17), c, bev=.035, R=rot(0, 0, r))
    slab(star(.09), V(x, y, z) + rot(0, 0, r) @ V(0, -.175, 0), .02, WHT, "Soft", rot(0, 0, r))
node("D_lantern")
tube([(0, 0, 0), (0, 0, 1.25), (.10, 0, 1.45), (.32, 0, 1.46)], .035, C("8E3B26"), sub=4)
ball((.32, 0, 1.18), (.17, .17, .20), C("FF6A3D"), "Soft", 12)
for z in (.98, 1.36):
    lathe([(.08, 0), (.08, .04)], (.32, 0, z), GOLD, "Gold", 12)
tube([(.32, 0, .98), (.32, 0, .78)], .02, YEL, m=6, sub=1)
node("D_lotus")
lathe([(.34, 0), (.34, .015), (0, .005)], (0, 0, 0), LEAF_D, seg=18)
lathe([(.22, 0), (.22, .015), (0, .005)], (.42, .16, 0), LEAF, seg=16)
for lay, (n, r, t) in enumerate(((7, .10, 40), (6, .06, 18))):
    for i in range(n):
        a = 2 * pi * (i + .5 * lay) / n
        ball((r * cos(a), r * sin(a), .13), (.045, .06, .13), PNK if lay else C("FF6FA0"), "Soft", 8, rot(0, 0, math.degrees(a)) @ rot(0, t, 0))
node("D_flag")
tube([(0, 0, 0), (0, 0, 1.7)], .03, WHT, sub=1)
ball((0, 0, 1.72), .055, GOLD, "Gold", 8)
for i, c in enumerate((RED, YEL, BLU)):
    slab([(.02, .13), (.02, -.13), (.42, 0)], (0, 0, 1.52 - .30 * i), .03, c)
node("D_cloud")
CL = [((0, 0, 0), .34), ((.36, .02, -.05), .26), ((-.36, 0, -.06), .25), ((.12, .05, .16), .26), ((-.64, 0, -.12), .15), ((.64, 0, -.12), .16)]
sculpt(lambda p: smax(np.min([np.linalg.norm(p - V(*c), axis=1) - r for c, r in CL], 0), -(p[:, 2] + .22), .06), (-.9, -.45, -.4), (.9, .5, .5), .035, 900, lambda p: mix(C("DCEBFF"), WHT, ss(-.2, .1, p[:, 2])))
node("D_balloon")
for k in range(12):
    A = np.linspace(rad(30 * k), rad(30 * k + 30), 4)
    pr = [(.10, .55), (.30, .75), (.55, 1.10), (.64, 1.45), (.55, 1.80), (.30, 2.02), (.001, 2.08)]
    v = [(r * cos(a), r * sin(a), z) for r, z in pr for a in A]
    mesh(v, [q for q in grid(7, 4, False)], [RED, YEL, WHT][k % 3], closed=False)
box((0, 0, .15), (.15, .15, .12), WOOD, bev=.03)
for sx in (-1, 1):
    for sy in (-1, 1):
        tube([(sx * .12, sy * .12, .26), (sx * .08, sy * .08, .58)], .01, WOOD_D, m=5, sub=1)
node("D_boat")
sculpt(lambda p: smax(ell(p, (0, 0, .16), (.62, .24, .22)), p[:, 2] - .16, .03), (-.7, -.3, -.1), (.7, .3, .25), .025, 700, lambda p: mix(C("B5432E"), CRM, ss(.10, .13, p[:, 2])))
tube([(0, 0, .12), (0, 0, 1.15)], .025, WOOD_D, sub=1)
slab([(.03, .85), (.03, .02), (.50, .06)], (0, 0, .28), .03, WHT)
slab([(-.03, .75), (-.36, .06), (-.03, .02)], (0, 0, .28), .03, RED)
node("D_swan")
sculpt(lambda p: smin(ell(p, (0, .05, .16), (.24, .34, .17)), smin(chain(p, [(0, -.20, .22), (0, -.32, .46), (0, -.26, .66)], [.09, .06, .06]), ell(p, (0, -.32, .70), (.085, .11, .08)), .04), .06),
       (-.3, -.5, -.05), (.3, .46, .84), .02, 900, WHT)
ball((0, -.44, .685), (.03, .06, .022), ORG, "Shiny", 6)
eyes((0, -.36, .725), .068, .014)

# ================= bóng khe nướng vào màu, gộp khối =================
rng = np.random.default_rng(7)
DIR = rng.normal(size=(14, 3))
DIR /= np.linalg.norm(DIR, axis=1)[:, None]
groups = {}
for n, (o, lst) in NODES.items():
    groups.setdefault(n.split("_")[0] if n[0] == "S" else n, []).append(n)
total = 0
for g, names in groups.items():
    vv, ff, base = [], [], 0
    for n in names:
        w = V(*NODES[n][0]["w"])
        for o in NODES[n][1]:
            if not o["ao"]:
                continue
            P = np.array([tuple(x.co) for x in o.data.vertices]) + w
            vv += P.tolist()
            ff += [[i + base for i in q.vertices] for q in o.data.polygons]
            base += len(P)
    bvh = BVHTree.FromPolygons(vv, ff)
    for n in names:
        w = V(*NODES[n][0]["w"])
        for o in NODES[n][1]:
            if not o["ao"]:
                continue
            at_ = o.data.color_attributes["Col"]
            a = np.empty(len(o.data.vertices) * 4)
            at_.data.foreach_get("color", a)
            a = a.reshape(-1, 4)
            for i, x in enumerate(o.data.vertices):
                nn = np.array(x.normal)
                orig = Vector(np.array(x.co) + w + nn * .015)
                hit = tot = 0.0
                for d in DIR:
                    c = float(d @ nn)
                    if c < 0:
                        d, c = -d, -c
                    tot += c
                    h = bvh.ray_cast(orig, Vector(d), .55)
                    if h[0] is not None:
                        hit += c * (1 - h[3] / .55)
                a[i, :3] *= max(.35, 1 - hit / tot) ** np.array([.65, .85, .75])
            at_.data.foreach_set("color", a.ravel())
        bpy.ops.object.select_all(action="DESELECT")
        objs = NODES[n][1]
        if not objs:
            continue
        for o in objs:
            o.select_set(True)
        bpy.context.view_layer.objects.active = objs[0]
        if len(objs) > 1:
            bpy.ops.object.join()
        o = bpy.context.object
        o.name = o.data.name = n + "_m"
        total += sum(len(q.vertices) - 2 for q in o.data.polygons)
print("TRIS", total)
bpy.ops.export_scene.gltf(filepath=DEST, export_format="GLB", export_yup=True, export_animations=False, export_vertex_color="ACTIVE", export_all_vertex_colors=False)
print("DONE")
