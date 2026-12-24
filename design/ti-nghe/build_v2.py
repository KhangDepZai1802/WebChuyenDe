# Tí Nghé bản 2: nặn liền khối bằng trường khoảng cách (SDF), gắn xương, lông tơ phủ trên web.
# Chạy: blender -b --python-exit-code 1 -P build_v2.py -- <file .glb>
import bpy, bmesh, sys, math
import numpy as np
import openvdb as vdb
from mathutils import Vector
from mathutils.bvhtree import BVHTree

OUT = sys.argv[sys.argv.index("--") + 1]
bpy.ops.wm.read_factory_settings(use_empty=True)
scene = bpy.context.scene
rng = np.random.default_rng(7)
V = lambda *a: np.array(a, float)
FURMAX = .07  # độ dài lông ứng với alpha = 1


# ================= phép tính khối =================
def ell(p, c, r, rot=None):
    q = p - V(*c)
    if rot is not None:
        q = q @ rot
    r = V(*r)
    k0 = np.linalg.norm(q / r, axis=1)
    k1 = np.linalg.norm(q / (r * r), axis=1)
    return np.where(k1 > 1e-9, k0 * (k0 - 1) / np.maximum(k1, 1e-9), -r.min())


def cone(p, a, b, ra, rb):
    a, b = V(*a), V(*b)
    ba = b - a
    t = np.clip((p - a) @ ba / (ba @ ba), 0, 1)
    return np.linalg.norm(p - a - t[:, None] * ba, axis=1) - (ra + (rb - ra) * t)


def chain(p, pts, rs, k=.02):
    d = None
    for i in range(len(pts) - 1):
        e = cone(p, pts[i], pts[i + 1], rs[i], rs[i + 1])
        d = e if d is None else smin(d, e, k)
    return d


def box(p, c, h, r, rot=None):
    q = p - V(*c)
    if rot is not None:
        q = q @ rot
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


def rotm(x=0, y=0, z=0):
    cx, sx, cy, sy, cz, sz = (f(math.radians(a)) for a in (x, y, z) for f in (math.cos, math.sin))
    X = np.array([[1, 0, 0], [0, cx, -sx], [0, sx, cx]])
    Y = np.array([[cy, 0, sy], [0, 1, 0], [-sy, 0, cy]])
    Z = np.array([[cz, -sz, 0], [sz, cz, 0], [0, 0, 1]])
    return Z @ Y @ X


def noise(p, f, seed=0):
    r = np.random.default_rng(seed)
    s = 0
    for _ in range(5):
        d = r.normal(size=3)
        s = s + np.sin(p @ (d * f) + r.uniform(0, 6.28))
    return s / 5


# ================= màu =================
def C(h):
    c = np.array([int(h[i:i + 2], 16) / 255 for i in (0, 2, 4)])
    return np.where(c <= .04045, c / 12.92, ((c + .055) / 1.055) ** 2.4)


def mix(a, b, t):
    t = np.asarray(t, float)[:, None]
    return a * (1 - t) + b * t


BLUE, BLUE_D, BLUE_L = C("85A9F2"), C("5F80D4"), C("AECBFF")
CREAM, NAVY, PINK, BLUSH = C("FFF3E2"), C("2C3268"), C("FF93A6"), C("FF7C9C")

# ================= tạo vật thể =================
PARTS = {"Fur": [], "Wool": [], "Rest": []}
MATS = {}


def material(name, rough, metal=0.0):
    if name not in MATS:
        m = bpy.data.materials.new(name)
        b = m.node_tree.nodes["Principled BSDF"]
        b.inputs["Roughness"].default_value = rough
        b.inputs["Metallic"].default_value = metal
        MATS[name] = m
    return MATS[name]


MATDEF = {"Fur": (.95, 0), "Wool": (.95, 0), "Matte": (.72, 0), "Straw": (.8, 0), "Horn": (.38, 0),
          "Hoof": (.3, 0), "Wet": (.18, 0), "Eye": (.04, 0), "Glint": (.2, 0), "Gold": (.24, 1), "Mouth": (.45, 0)}


def make(name, verts, faces, group, mat, col, weights, fur=0.0, closed=False):
    """col: màu hoặc hàm(p)->rgb; weights: tên xương hoặc hàm(p)->{xương: trọng số}; fur: độ dài lông."""
    me = bpy.data.meshes.new(name)
    me.from_pydata([tuple(v) for v in verts], [], [tuple(int(i) for i in f) for f in faces])
    if closed:  # khối kín: mặt luôn hướng ra ngoài
        bm = bmesh.new()
        bm.from_mesh(me)
        bmesh.ops.recalc_face_normals(bm, faces=bm.faces)
        bm.to_mesh(me)
        bm.free()
    me.update()
    o = bpy.data.objects.new(name, me)
    scene.collection.objects.link(o)
    return dress(o, group, mat, col, weights, fur)


def pts(o):
    a = np.empty(len(o.data.vertices) * 3)
    o.data.vertices.foreach_get("co", a)
    return a.reshape(-1, 3)


def dress(o, group, mat, col, weights, fur=0.0):
    me, p = o.data, pts(o)
    n = len(p)
    me.materials.append(material(mat, *MATDEF[mat]))
    me.polygons.foreach_set("use_smooth", [True] * len(me.polygons))
    rgb = col(p) if callable(col) else np.tile(col, (n, 1))
    fl = fur(p) if callable(fur) else np.full(n, float(fur))
    at = me.color_attributes.new("Col", "FLOAT_COLOR", "POINT")
    at.data.foreach_set("color", np.c_[np.clip(rgb, 0, 1), np.clip(fl / FURMAX, 0, 1)].ravel())
    w = weights(p) if callable(weights) else {weights: np.ones(n)}
    for b, arr in w.items():
        g = o.vertex_groups.new(name=b)
        for i in np.nonzero(arr > .004)[0]:
            g.add([int(i)], float(arr[i]), "REPLACE")
    PARTS[group].append(o)
    return o


def sculpt(name, f, lo, hi, vox, tris, *a, **k):
    lo, hi = V(*lo), V(*hi)
    n = np.ceil((hi - lo) / vox).astype(int) + 1
    g = np.stack(np.meshgrid(*[lo[i] + vox * np.arange(n[i]) for i in range(3)], indexing="ij"), -1).reshape(-1, 3)
    d = f(g).reshape(n).astype(np.float32)
    grid = vdb.FloatGrid(background=float(vox * 3))
    grid.copyFromArray(np.clip(d, -vox * 3, vox * 3))
    v, q = grid.convertToQuads(0.0)
    v = v * vox + lo
    # chiều mặt: pháp tuyến phải hướng ra ngoài
    nrm = np.cross(v[q[:, 1]] - v[q[:, 0]], v[q[:, 2]] - v[q[:, 0]])
    c = v[q].mean(1)
    nrm /= np.linalg.norm(nrm, axis=1)[:, None] + 1e-12
    s = slice(None, None, max(1, len(q) // 400))
    if (f(c[s] + nrm[s] * vox) < f(c[s] - nrm[s] * vox)).mean() > .5:
        q = q[:, ::-1]
    me = bpy.data.meshes.new(name)
    me.from_pydata(v.tolist(), [], q.tolist())
    o = bpy.data.objects.new(name, me)
    scene.collection.objects.link(o)
    bpy.context.view_layer.objects.active = o
    ratio = tris / (2 * len(q))
    if ratio < 1:
        m = o.modifiers.new("d", "DECIMATE")
        m.ratio = ratio
        bpy.ops.object.modifier_apply(modifier="d")
    return dress(o, *a, **k)


def grid_faces(nu, nv, wrap_v=True):
    f = []
    for i in range(nu - 1):
        for j in range(nv if wrap_v else nv - 1):
            k = (j + 1) % nv
            f.append((i * nv + j, i * nv + k, (i + 1) * nv + k, (i + 1) * nv + j))
    return f


def spline(P, n):
    """Catmull-Rom qua các điểm."""
    P = np.array(P, float)
    Q = np.vstack([2 * P[0] - P[1], P, 2 * P[-1] - P[-2]])
    out = []
    for t in np.linspace(0, len(P) - 1, n):
        i = min(int(t), len(P) - 2)
        u = t - i
        a, b, c, d = Q[i:i + 4]
        out.append(.5 * (2 * b + (c - a) * u + (2 * a - 5 * b + 4 * c - d) * u * u + (3 * b - a - 3 * c + d) * u ** 3))
    return np.array(out)


def tube(name, P, rad, n, m, *a, **k):
    S = spline(P, n)
    T = np.gradient(S, axis=0)
    T /= np.linalg.norm(T, axis=1)[:, None]
    up = V(0, 1, .013)
    v = []
    for i in range(n):
        x = np.cross(T[i], up)
        x /= np.linalg.norm(x)
        y = np.cross(x, T[i])
        r = rad(i / (n - 1))
        for j in range(m):
            w = 2 * math.pi * j / m
            v.append(S[i] + r * (math.cos(w) * x + math.sin(w) * y))
    f = grid_faces(n, m) + [tuple(range(m))[::-1], tuple(range((n - 1) * m, n * m))]
    return make(name, v, f, *a, closed=True, **k)


def sphere(name, c, r, nu, nv, rot, *a, **k):
    """Cầu có cực hướng về -Y (mặt trước), xoay theo rot."""
    v = []
    for i in range(nu):
        th = math.pi * (i + .0001) / (nu - 1 + .0002)
        for j in range(nv):
            ph = 2 * math.pi * j / nv
            v.append((math.sin(th) * math.cos(ph), -math.cos(th), math.sin(th) * math.sin(ph)))
    v = np.array(v) * V(*r) @ rot.T + V(*c)
    return make(name, v, grid_faces(nu, nv), *a, closed=True, **k)


# ================= ĐẦU =================
EYE_C = {s: V(s * .262, -.352, 1.345) for s in (-1, 1)}
EYE_R = .172


def head_raw(p):
    m = p * V(1, 1, 1)
    m[:, 0] = np.abs(m[:, 0])
    d = ell(m, (0, -.02, 1.33), (.565, .48, .455))
    d = smin(d, ell(m, (.27, -.19, 1.155), (.27, .255, .205)), .16)
    d = smin(d, ell(m, (0, -.40, 1.135), (.265, .215, .165)), .12)
    d = smin(d, ell(m, (0, -.04, 1.68), (.26, .24, .13)), .16)
    # tai hình lá, lòng tai lõm
    R = rotm(0, 20, 8)
    ear = ell(m, (.735, .05, 1.40), (.255, .060, .135), R)
    ear = smax(ear, -ell(m, (.765, -.008, 1.395), (.205, .052, .092), R), .03)
    return smin(d, ear, .07)


def smile_line(x):
    return 1.098 + 1.75 * x * x


def head_sdf(p):
    d = head_raw(p)
    ax = np.abs(p[:, 0])
    m = np.c_[ax, p[:, 1], p[:, 2]]
    d = smax(d, -(np.linalg.norm(m - EYE_C[1], axis=1) - EYE_R * 1.0), .035)
    x, z = p[:, 0], p[:, 2]
    # miệng cười há
    cav = smax(ell(p, (.008, -.60, 1.108), (.142, .135, .105)), (z - smile_line(x)) * .8, .012)
    raw = d
    d = smax(d, -cav, .016)
    # rãnh khóe miệng và rãnh dưới mũi
    zz = np.where(ax < .135, 9, np.abs(z - smile_line(ax)))
    line = np.where(ax < .205, zz, np.hypot(zz, ax - .205))
    phil = np.where((z > 1.10) & (z < 1.2), ax, 9)
    g = np.maximum(np.minimum(line - .009, phil - .006), -raw - .02)
    return smax(d, np.where(p[:, 1] < -.3, -g, -9), .012)


def head_col(p):
    x, y, z = p.T
    ax = np.abs(x)
    m = np.c_[ax, y, z]
    n = noise(p, 22, 1) * .02 + noise(p, 60, 2) * .012
    c = mix(BLUE, BLUE_D, ss(1.55, 1.85, z + n) * .75)
    c = mix(c, BLUE_D, ss(.05, .42, y + n) * .5)
    c = mix(c, BLUE_L, ss(.22, 0, np.linalg.norm(m - V(.36, -.36, 1.15), axis=1)) * .7)
    # quầng sáng quanh mắt
    e = np.linalg.norm(m - EYE_C[1], axis=1)
    c = mix(c, BLUE_L, ss(.30, .19, e + n) * .55)
    # mõm kem, chuyển màu mềm
    mz = ell(m, (0, -.43, 1.125), (.275, .22, .172))
    c = mix(c, CREAM, ss(.050, -.030, mz + n * .7))
    # má hồng
    bl = np.linalg.norm((m - V(.415, -.345, 1.165)) / V(1.15, 1, .85), axis=1)
    c = mix(c, BLUSH, ss(.115, .02, bl + n * .8) * .8)
    # lòng tai
    R = rotm(0, 20, 8)
    inner = ell(m, (.765, -.008, 1.395), (.205, .052, .092), R)
    c = mix(c, PINK, ss(.022, -.002, inner) * (ax > .52))
    # trong miệng
    cav = smax(ell(p, (.008, -.60, 1.108), (.142, .135, .105)), (z - smile_line(x)) * .8, .012)
    c = mix(c, C("6E1F35"), ss(.007, -.001, cav))
    return c


def head_fur(p):
    x, y, z = p.T
    ax = np.abs(x)
    m = np.c_[ax, y, z]
    L = .030 + .016 * ss(-.2, .2, y) + .012 * ss(1.6, 1.8, z)
    L = L + .016 * ss(.24, .05, np.linalg.norm(m - V(.47, -.14, 1.13), axis=1))
    L = np.where(ax > .56, .034, L)
    L = L * (1 - .72 * ss(.03, -.03, ell(m, (0, -.44, 1.125), (.26, .21, .16))))
    L = L * (.25 + .75 * ss(EYE_R * 1.0, EYE_R * 1.55, np.linalg.norm(m - EYE_C[1], axis=1)))
    inner = ell(m, (.765, -.008, 1.395), (.205, .052, .092), rotm(0, 20, 8))
    L = L * (1 - .7 * ss(.02, 0, inner) * (ax > .52))
    cav = smax(ell(p, (.008, -.60, 1.108), (.142, .135, .105)), (z - smile_line(x)) * .8, .012)
    return L * ss(.004, .022, cav)


def head_w(p):
    e = ss(.55, .68, np.abs(p[:, 0]))
    r, l = e * (p[:, 0] < 0), e * (p[:, 0] > 0)
    return {"head": 1 - e, "earR": r, "earL": l}


sculpt("Head", head_sdf, (-1.06, -.72, .80), (1.06, .54, 1.90), .0125, 19000,
       "Fur", "Fur", head_col, head_w, fur=head_fur)


# chỏm tóc rủ trước trán
def tuft(p):
    d = None
    for x0, x1, y1, z1, r in ((-.12, -.23, -.47, 1.745, .042), (-.06, -.11, -.53, 1.700, .050), (0, .03, -.555, 1.685, .054),
                              (.07, .16, -.52, 1.715, .048), (.12, .25, -.45, 1.765, .040)):
        e = chain(p, [(x0, -.20, 1.76), ((x0 + x1) / 2, -.36, 1.80), (x1, y1, z1)], [r, r * 1.05, .008], .03)
        d = e if d is None else smin(d, e, .022)
    return d


sculpt("Tuft", tuft, (-.34, -.62, 1.56), (.34, -.08, 1.92), .009, 3000, "Fur", "Fur",
       lambda p: mix(NAVY, C("5A66A8"), ss(1.70, 1.84, p[:, 2]) * .7), "hair", fur=.014)

# lông mày: chùm lông riêng, bên trái nhướn cao cho tinh nghịch
def front(x, z):
    y = np.linspace(-.62, -.2, 300)
    d = head_raw(np.c_[np.full(300, x), y, np.full(300, z)])
    return V(x, y[np.argmax(d < 0)], z)


for s, z0, a, b in ((-1, 1.580, .012, .000), (1, 1.625, .016, -.004)):
    P = [front(s * x, z0 + dz) + V(0, -.012, 0) for x, dz in ((.175, -a), (.255, .020), (.345, -b - .030))]
    sculpt(f"Brow{s}", lambda p: chain(p, P, [.012, .017, .006], .02), np.min(P, 0) - .06, np.max(P, 0) + .06, .006, 700,
           "Fur", "Fur", NAVY, "head", fur=.010)

# mắt, mí, lông mi
for s, n in ((-1, "R"), (1, "L")):
    c = EYE_C[s]
    look = rotm(0, 0, s * 7) @ rotm(-3, 0, 0)

    def eye_col(p, c=c, look=look):
        q = (p - c) @ look
        q = q / np.linalg.norm(q, axis=1)[:, None]
        a = np.degrees(np.arccos(np.clip(-q[:, 1], -1, 1)))
        iris = mix(C("4A2413"), C("D98A3A"), ss(.35, -.75, q[:, 2]) * ss(24, 44, a))
        k = mix(C("FFFFFF"), C("1D1020"), ss(57.5, 55.5, a))
        k = mix(k, iris, ss(53, 49, a))
        return mix(k, C("0B0710"), ss(31, 28, a))

    sphere(f"Eye{n}", c, (EYE_R,) * 3, 72, 56, look, "Rest", "Eye", eye_col, "head")
    for dx, dz, r in ((-.052, .060, .034), (.050, -.052, .015), (-.012, .088, .012)):
        d = V(dx, 0, dz)
        y = -math.sqrt(EYE_R ** 2 - dx * dx - dz * dz)
        g = rotm(math.degrees(math.asin(-dz / EYE_R)), 0, math.degrees(math.asin(dx / EYE_R)))
        sphere(f"Glint{n}{r}", c + V(dx, y + .001, dz), (r, .004, r * 1.12), 10, 24, g, "Rest", "Glint", C("FFFFFF"), "head")
    roll = -s * 5

    def lid(name, r, lo, hi, bone, base):
        """Vỏ cầu xoay quanh trục X; mép trước nằm ở góc 0 rồi được xoay lên base độ."""
        A = np.radians(np.linspace(lo, hi, 22))
        B = np.radians(np.linspace(4, 176, 40))
        v = [(-math.cos(b), -math.sin(b) * math.cos(a), math.sin(b) * math.sin(a)) for a in A for b in B]
        Rm = rotm(0, roll, 0) @ rotm(-base, 0, 0)
        v = np.array(v) * r @ Rm.T + c
        f = grid_faces(22, 40, False)
        return make(name, v, f if hi > lo else [q[::-1] for q in f], "Fur", "Fur",
                    mix(BLUE_L, BLUE, [.45])[0], bone, fur=.007), Rm

    _, Rm = lid(f"Lid{n}", EYE_R * 1.045, 0, 130, f"lid{n}", 52)
    lid(f"LowLid{n}", EYE_R * 1.040, 0, -100, "head", -40)
    edge = lambda b, r: (np.array((-math.cos(b), -math.sin(b), 0)) * r) @ Rm.T + c
    tube(f"Lash{n}", [edge(b, EYE_R * 1.060) for b in np.radians(np.linspace(14, 166, 11))],
         lambda t: .003 + .0075 * math.sin(math.pi * t) ** .6, 40, 10, "Rest", "Matte", C("1D1838"), f"lid{n}")
    for k, (b, ln) in enumerate(((146, .040), (157, .036))):
        b = math.radians(b if s > 0 else 180 - b)
        a0, a1 = edge(b, EYE_R * 1.05), edge(b, EYE_R * 1.05 + ln)
        tube(f"LashTip{n}{k}", [a0, (a0 + a1) / 2 + V(0, 0, .003), a1 + V(0, 0, .016)],
             lambda t: .0085 * (1 - t) + .001, 8, 8, "Rest", "Matte", C("1D1838"), f"lid{n}")


# mũi ướt, răng, lưỡi
def nose(p):
    m = np.c_[np.abs(p[:, 0]), p[:, 1], p[:, 2]]
    d = smin(ell(m, (.055, -.555, 1.232), (.088, .090, .066)), ell(m, (0, -.56, 1.205), (.07, .078, .055)), .05)
    return smax(d, -ell(m, (.068, -.640, 1.232), (.027, .034, .017), rotm(0, -28, 0)), .014)


def nose_col(p):
    m = np.c_[np.abs(p[:, 0]), p[:, 1], p[:, 2]]
    h = ell(m, (.068, -.640, 1.232), (.027, .034, .017), rotm(0, -28, 0))
    c = mix(C("F58A9C"), C("FFB4BE"), ss(1.21, 1.29, p[:, 2]))
    return mix(c, C("6B2740"), ss(.006, -.003, h))


sculpt("Nose", nose, (-.2, -.72, 1.10), (.2, -.42, 1.34), .0055, 5000, "Rest", "Wet", nose_col, "head")
sculpt("Tongue", lambda p: smax(ell(p, (.008, -.545, 1.040), (.080, .085, .032)),
                                -(np.hypot(p[:, 0] - .008, p[:, 2] - 1.078) - .008), .014),
       (-.12, -.68, .98), (.13, -.42, 1.10), .005, 1600, "Rest", "Wet", C("FF7F93"), "head")
sculpt("Teeth", lambda p: np.minimum(box(p, (-.029, -.588, 1.090), (.027, .014, .026), .012),
                                     box(p, (.031, -.588, 1.090), (.027, .014, .026), .012)),
       (-.08, -.63, 1.04), (.08, -.55, 1.14), .004, 1400, "Rest", "Horn", C("FFFDF4"), "head")

# sừng ngắn, có vân
for s, n in ((-1, "R"), (1, "L")):
    P = [(s * .29, .03, 1.655), (s * .42, .035, 1.735), (s * .485, .03, 1.86), (s * .455, .01, 1.975), (s * .405, -.01, 2.03)]
    ln = lambda t: .074 * (1 - t) ** .55 * (1 + .035 * math.sin(t * 62) * (1 - t)) + .002
    tube(f"Horn{n}", P, ln, 64, 24, "Rest", "Horn",
         lambda p: mix(C("6C5A66"), C("FBE3B4"), ss(1.69, 1.90, p[:, 2] + noise(p, 40, 4) * .02)), "head")


# nón lá nhỏ đội lệch
def hat(name, dr, flip):
    n, m = 46, 96
    c0, R = V(-.02, .035, 1.800), rotm(-9, -10, 0)
    v = []
    for i in range(n):
        t = i / (n - 1)
        r = .012 + .335 * t
        rib = .0045 * abs(math.sin(t * math.pi * 15))
        for j in range(m):
            w = 2 * math.pi * j / m
            q = V(r * math.cos(w), r * math.sin(w), .285 * (1 - t ** 1.04) + rib + dr)
            v.append(R @ q + c0)
    f = grid_faces(n, m) + [tuple(range(m))]
    if not flip:
        f = [q[::-1] for q in f]

    def col(p):
        q = (p - c0) @ R
        r, w = np.hypot(q[:, 0], q[:, 1]) / .347, np.arctan2(q[:, 1], q[:, 0])
        k = mix(C("F6DFA6"), C("E3BE74"), .5 + .5 * np.sin(w * 48) * .6)
        k = mix(k, C("C99A4E"), (np.abs(np.sin(r * math.pi * 15)) < .22) * .55)
        k = mix(k, C("F2404E"), ss(.955, .965, r))
        return k * (.55 if flip else 1)
    make(name, v, f, "Rest", "Straw", col, "hat")


hat("Hat", 0, False)
hat("HatIn", -.012, True)

# ================= THÂN =================
HAND = {-1: V(-.475, -.085, .585), 1: V(.500, -.235, .715)}
SHO = {s: V(s * .20, -.01, .835) for s in (-1, 1)}
ELB = {-1: V(-.365, -.03, .735), 1: V(.380, -.105, .740)}


def torso(p):
    d = ell(p, (0, .02, .535), (.325, .295, .315))
    d = smin(d, ell(p, (0, -.055, .50), (.25, .25, .24)), .12)
    return smin(d, ell(p, (0, .0, .83), (.215, .185, .21)), .20)


TAIL = [V(0, .26, .47), V(.03, .42, .43), V(.09, .55, .49), V(.13, .60, .62)]


def body_sdf(p):
    d = torso(p)
    m = np.c_[np.abs(p[:, 0]), p[:, 1], p[:, 2]]
    d = smin(d, cone(m, (.165, .0, .36), (.180, -.012, .115), .160, .128), .07)
    for s in (-1, 1):
        d = smin(d, chain(p, [SHO[s], ELB[s], HAND[s]], [.098, .096, .080], .04), .06)
    d = smin(d, chain(p, TAIL, [.045, .032, .026, .022], .02), .03)
    return smin(d, ell(p, (.137, .605, .675), (.040, .040, .072)), .02)


def body_col(p):
    x, y, z = p.T
    n = noise(p, 22, 3) * .02 + noise(p, 60, 5) * .012
    c = mix(BLUE, BLUE_D, ss(-.02, .3, y + n) * .6)
    c = mix(c, BLUE_D, ss(.22, .08, z + n) * .6)
    c = mix(c, CREAM, ss(.055, -.045, ell(p, (0, -.27, .52), (.215, .16, .245)) + n * .6))
    return mix(c, NAVY, ss(.055, .02, ell(p, (.137, .605, .685), (.04, .04, .08))))


def body_fur(p):
    x, y, z = p.T
    L = .036 + .008 * ss(.0, .3, y)
    L = L * (1 - .35 * ss(.02, -.03, ell(p, (0, -.27, .52), (.215, .16, .245))))
    for s in (-1, 1):
        L = L * (1 - .55 * ss(.16, .04, np.linalg.norm(p - HAND[s], axis=1)))
    L = np.where(z < .1, .02, L)
    return np.where(ell(p, (.137, .605, .675), (.04, .04, .072)) < .03, .062, L)


def body_w(p):
    x, y, z = p.T
    w = {}
    rest = np.ones(len(p))

    def put(k, a):
        nonlocal rest
        w[k] = a * rest
        rest = rest * (1 - a)
    put("tail", ss(.30, .40, y))
    for s, n in ((-1, "R"), (1, "L")):
        ax = HAND[s] - SHO[s]
        t = (p - SHO[s]) @ ax / (ax @ ax)
        dist = np.linalg.norm(p - SHO[s] - np.clip(t, 0, 1)[:, None] * ax, axis=1)
        put(f"arm{n}", ss(.10, .50, t) * ss(.19, .13, dist) * ss(-.005, .045, torso(p)))
    lg = ss(.47, .12, z)
    side = ss(-.03, .03, x)
    put("legL", lg * side)
    put("legR", lg * (1 - side) / np.maximum(1 - lg * side, 1e-6))
    w["body"] = rest
    return w


sculpt("Body", body_sdf, (-.64, -.42, -.06), (.68, .74, 1.08), .0135, 15000,
       "Fur", "Fur", body_col, body_w, fur=body_fur)


# móng chẻ đôi
def hoof_col(p):
    return mix(C("3A3148"), C("6D5F80"), ss(.02, .13, p[:, 2]))


for s, n in ((-1, "R"), (1, "L")):
    def foot(p, s=s):
        q = p - V(s * .185, -.035, 0)
        d = np.minimum(ell(q, (-.060, -.012, .062), (.074, .128, .078), rotm(0, 0, -5)), ell(q, (.060, -.012, .062), (.074, .128, .078), rotm(0, 0, 5)))
        d = smin(d, ell(q, (0, .03, .085), (.118, .105, .065)), .02)
        return smax(d, -(p[:, 2] - .004), .02)
    sculpt(f"Foot{n}", foot, (s * .185 - .17, -.22, -.02), (s * .185 + .17, .14, .18), .008, 2600, "Rest", "Hoof", hoof_col, f"leg{n}")
    ax = HAND[s] - ELB[s]
    ax /= np.linalg.norm(ax)
    side = np.cross(ax, V(0, 1, 0))
    side /= np.linalg.norm(side)
    H = np.stack([side, np.cross(ax, side), ax], 1)
    hc = HAND[s] + ax * .055

    def hoof(p, hc=hc, H=H):
        q = (p - hc) @ H
        d = np.minimum(ell(q, (-.040, 0, .018), (.049, .066, .078)), ell(q, (.040, 0, .018), (.049, .066, .078)))
        return smin(d, ell(q, (0, 0, -.018), (.082, .074, .050)), .018)
    sculpt(f"Hand{n}", hoof, hc - .15, hc + .15, .0075, 2200, "Rest", "Hoof", C("4A4060"), f"arm{n}")


# ================= PHỤ KIỆN =================
def scarf(p):
    q = p - V(0, -.012, .925)
    th = np.arctan2(q[:, 1], q[:, 0])
    R = .262 - .018 * np.cos(2 * th)
    rho, h = np.hypot(q[:, 0], q[:, 1]) - R, q[:, 2] + .025 * np.sin(-th)
    a = np.arctan2(h, rho)
    fold = .011 * np.sin(3 * a + 5 * th + 1.2 * np.sin(3 * th)) + .005 * np.sin(7 * a - 9 * th)
    d = np.hypot(rho * 1.02, h * .92) - (.070 + fold)
    d = smin(d, ell(p, (0, -.335, .885), (.062, .048, .054)), .025)
    for s in (-1, 1):
        M = rotm(12, s * -24, s * 10)
        k = (p - V(s * .070, -.362, .785)) @ M
        fl = .010 * np.sin(k[:, 0] * 75 + s)
        w = .030 + .034 * ss(.09, -.09, k[:, 2])
        b = np.stack([np.abs(k[:, 0]) - w, np.abs(k[:, 1] + fl) - .010, np.abs(k[:, 2]) - .085], 1) + .008
        d = smin(d, np.linalg.norm(np.maximum(b, 0), axis=1) + np.minimum(b.max(1), 0) - .010, .02)
    return d * .8


sculpt("Scarf", scarf, (-.42, -.50, .62), (.42, .38, 1.08), .0088, 11000, "Wool", "Wool",
       lambda p: mix(C("E93347"), C("FF5B62"), .5 + .5 * noise(p, 30, 8)), "body", fur=.0075)

# lục lạc
BELL = V(0, -.418, .828)
sculpt("Bell", lambda p: np.minimum(smax(np.linalg.norm(p - BELL, axis=1) - .052, -np.maximum(np.abs(p[:, 0]) - .006, p[:, 2] - BELL[2] + .012), .006),
                                    np.maximum(np.hypot(np.hypot(p[:, 0], p[:, 1] - BELL[1]) - .052, p[:, 2] - BELL[2]) - .0065, -9)),
       BELL - .08, BELL + .08, .0046, 4200, "Rest", "Gold", C("FFC93C"), "bell")

# dây túi ôm theo thân
hip, sh = V(-.30, 0, .44), V(.19, 0, .885)
u = (sh - hip) / np.linalg.norm(sh - hip)
cen, nrm = (hip + sh) / 2, np.cross(u, V(0, 1, 0))
loop = []
for th in np.linspace(0, 2 * math.pi, 72, endpoint=False):
    d = math.cos(th) * u - math.sin(th) * V(0, 1, 0)
    r = np.linspace(.02, .6, 400)
    f = torso(cen + r[:, None] * d)
    loop.append((cen + d * (r[np.argmax(f > .034)]), d))
v = []
for q, d in loop:
    for a, b in ((-.024, 0), (-.021, .010), (.021, .010), (.024, 0), (.021, -.006), (-.021, -.006)):
        v.append(q + nrm * a + d * b)
nl = len(loop)
f = [(i * 6 + j, i * 6 + (j + 1) % 6, ((i + 1) % nl) * 6 + (j + 1) % 6, ((i + 1) % nl) * 6 + j) for i in range(nl) for j in range(6)]
make("Strap", v, f, "Rest", "Matte", C("A8652F"), "body", closed=True)

# túi đeo chéo, nắp có chấm xí ngầu
BAG, BR = V(-.262, -.262, .405), rotm(-6, 4, -42)


def bag(p):
    d = box(p, BAG, (.105, .046, .085), .032, BR)
    q = (p - BAG) @ BR
    flap = box(q, (0, -.012, .030), (.111, .046, .062), .030)
    return np.minimum(d, flap)


def bag_col(p):
    q = (p - BAG) @ BR
    fl = box(q, (0, -.012, .030), (.111, .046, .062), .030) < .003
    c = mix(C("D9893F"), C("FFCB45"), fl * 1.0)
    return c


sculpt("Bag", bag, BAG - .17, BAG + .17, .0055, 6000, "Rest", "Matte", bag_col, "bag")
for i, (x, z) in enumerate(((-.052, .062), (.052, .062), (0, .032), (-.052, .002), (.052, .002))):
    sphere(f"Pip{i}", BAG + BR @ V(x, -.057, z), (.0165, .006, .0165), 12, 24, BR, "Rest", "Matte", C("F2404E"), "bag")

# cờ hướng dẫn viên
ax = HAND[1] - ELB[1]
F0 = HAND[1] + ax / np.linalg.norm(ax) * .075 + V(.02, -.062, 0)
tube("Pole", [F0 + V(0, 0, z) for z in (-.30, .0, .25, .50)], lambda t: .0135, 12, 14, "Rest", "Matte",
     lambda p: mix(C("A86B35"), C("D6A062"), .5 + .5 * np.sin(p[:, 2] * 60)), "flag")
sphere("Knob", F0 + V(0, 0, .515), (.027,) * 3, 16, 20, np.eye(3), "Rest", "Gold", C("FFC93C"), "flag")
nu, nv = 70, 46
v = []
for i in range(nu):
    t = i / (nu - 1)
    for j in range(nv):
        h = (j / (nv - 1) - .5) * .30 * (1 - t * .97)
        v.append(F0 + V(.012 + .40 * t, .030 * math.sin(t * 8.5) * t ** .6, .335 + h - .03 * t * t))
f = grid_faces(nu, nv, False)


def flag_col(p):
    q = p - F0
    x, z = q[:, 0] - .012, q[:, 2] - .335 + .03 * (q[:, 0] / .4) ** 2
    c = np.tile(C("FFD447"), (len(p), 1))
    half = .15 * (1 - x / .4 * .97)
    c = mix(c, C("FF8A3D"), ss(.020, .014, half - np.abs(z)))
    return c


make("Flag", v, f, "Rest", "Matte", flag_col, "flag")
make("FlagB", np.array(v) + V(0, .004, 0), [q[::-1] for q in f], "Rest", "Matte", flag_col, "flag")

for i, (a, b) in enumerate(((.062, .070), (.062, -.070), (.150, 0))):
    t = a / .40
    sphere(f"FlagPip{i}", F0 + V(.012 + a, .002 + .030 * math.sin(t * 8.5) * t ** .6, .335 + b - .03 * t * t), (.025, .008, .025), 10, 28,
           rotm(0, 0, math.degrees(math.atan(.030 * 8.5 / .40 * math.cos(t * 8.5) * t ** .6))), "Rest", "Matte", C("F2404E"), "flag")

# ================= bóng khe (AO) nướng vào màu =================
ALL = [o for g in PARTS.values() for o in g]
vv, ff, base = [], [], 0
for o in ALL:
    if o.name.startswith(("Flag", "Glint")):
        continue
    P = pts(o)
    vv += P.tolist()
    ff += [[i + base for i in q.vertices] for q in o.data.polygons]
    base += len(P)
bvh = BVHTree.FromPolygons(vv, ff)
dirs = rng.normal(size=(18, 3))
dirs /= np.linalg.norm(dirs, axis=1)[:, None]
for o in ALL:
    if o.name.startswith(("Eye", "Glint", "Flag", "Teeth", "Lid", "LowLid", "Lash", "Brow")):
        continue
    me = o.data
    P = pts(o)
    N = np.array([v.normal for v in me.vertices])
    occ = np.ones(len(P))
    for i in range(len(P)):
        nn = N[i]
        orig = Vector(P[i] + nn * .012)
        hit = tot = 0.0
        for d in dirs:
            c = float(d @ nn)
            if c < 0:
                d, c = -d, -c
            tot += c
            h = bvh.ray_cast(orig, Vector(d), .40)
            if h[0] is not None:
                hit += c * (1 - h[3] / .40)
        occ[i] = 1 - hit / tot
    a = np.empty(len(P) * 4)
    at = me.color_attributes["Col"]
    at.data.foreach_get("color", a)
    a = a.reshape(-1, 4)
    k = np.clip(occ, .25, 1)[:, None]
    a[:, :3] *= k ** np.array([.75, .95, .85])  # khe tối ngả ấm
    at.data.foreach_set("color", a.ravel())

# ================= XƯƠNG =================
arm = bpy.data.armatures.new("Rig")
rig = bpy.data.objects.new("TiNghe", arm)
scene.collection.objects.link(rig)
bpy.context.view_layer.objects.active = rig
bpy.ops.object.mode_set(mode="EDIT")
B = {}
for name, pos, par in (("root", (0, 0, 0), None), ("body", (0, 0, .36), "root"), ("head", (0, 0, .97), "body"),
                       ("hat", (0, .04, 1.76), "head"), ("hair", (0, -.2, 1.76), "head"),
                       ("earR", (-.52, .04, 1.44), "head"), ("earL", (.52, .04, 1.44), "head"),
                       ("lidR", EYE_C[-1], "head"), ("lidL", EYE_C[1], "head"),
                       ("armR", SHO[-1], "body"), ("armL", SHO[1], "body"), ("flag", F0, "armL"),
                       ("legR", (-.165, 0, .34), "root"), ("legL", (.165, 0, .34), "root"),
                       ("tail", TAIL[0], "body"), ("bag", BAG + V(0, 0, .09), "body"), ("bell", BELL + V(0, .03, .06), "body")):
    b = arm.edit_bones.new(name)
    b.head = Vector(pos)
    b.tail = b.head + Vector((0, 0, .1))
    b.roll = 0
    if par:
        b.parent = B[par]
    B[name] = b
bpy.ops.object.mode_set(mode="OBJECT")

for g, objs in PARTS.items():
    bpy.ops.object.select_all(action="DESELECT")
    for o in objs:
        o.select_set(True)
    bpy.context.view_layer.objects.active = objs[0]
    bpy.ops.object.join()
    o = bpy.context.object
    o.name = o.data.name = g + "Mesh"
    if g != "Rest":  # tọa độ vân lông: mật độ đều trên toàn thân
        bpy.ops.object.mode_set(mode="EDIT")
        bpy.ops.mesh.select_all(action="SELECT")
        bpy.ops.uv.smart_project(angle_limit=math.radians(70), island_margin=.002)
        bpy.ops.object.mode_set(mode="OBJECT")
        me = o.data
        uv = np.empty(len(me.loops) * 2)
        me.uv_layers.active.data.foreach_get("uv", uv)
        uv = uv.reshape(-1, 2)
        a3 = sum(q.area for q in me.polygons)
        a2 = 0
        for q in me.polygons:
            w = uv[list(q.loop_indices)]
            a2 += abs(np.dot(w[:, 0], np.roll(w[:, 1], 1)) - np.dot(w[:, 1], np.roll(w[:, 0], 1))) / 2
        me.uv_layers.active.data.foreach_set("uv", (uv * math.sqrt(a3 / a2) / .40).ravel())
    m = o.modifiers.new("Rig", "ARMATURE")
    m.object = rig
    o.parent = rig
    print("MESH", g, len(o.data.vertices), sum(len(q.vertices) - 2 for q in o.data.polygons))

# ================= CỬ ĐỘNG =================
scene.render.fps = 30
for pb in rig.pose.bones:
    pb.rotation_mode = "XYZ"
rig.animation_data_create()
# trục thế giới -> trục xương (xương dựng đứng): X->X, Y->-Z, Z->Y
AX = {"x": (0, 1), "y": (2, -1), "z": (1, 1)}


def clip(name, keys):
    act = bpy.data.actions.new(name)
    rig.animation_data.action = act
    for (bone, ch), ks in keys.items():
        pb = rig.pose.bones[bone]
        path = {"r": "rotation_euler", "l": "location", "s": "scale"}[ch[0]]
        i, sg = AX[ch[1]]
        for fr, val in ks:
            x = math.radians(val) * sg if ch[0] == "r" else val * sg if ch[0] == "l" else 1 + val
            getattr(pb, path)[i] = x
            pb.keyframe_insert(path, index=i, frame=fr)
        getattr(pb, path)[i] = 1 if ch[0] == "s" else 0
    slot = rig.animation_data.action_slot
    rig.animation_data.action = None
    tr = rig.animation_data.nla_tracks.new()
    tr.name = name
    st = tr.strips.new(name, 0, act)
    st.action_slot = slot
    tr.mute = True


def wv(amp, L, cyc=1, ph=0.0, off=0.0):
    k = 8 * cyc
    return [(round(L * i / k), off + amp * math.sin(2 * math.pi * (cyc * i / k + ph))) for i in range(k + 1)]


SHUT = 94
blink = lambda *at: [(0, 0)] + [k for t in at for k in ((t, 0), (t + 2, SHUT), (t + 4, SHUT), (t + 7, 0))]
L = 150
clip("Idle", {
    ("body", "lz"): wv(.008, L, 3), ("body", "sx"): wv(.012, L, 3, .5), ("body", "sz"): wv(.012, L, 3, .5), ("body", "ry"): wv(1.6, L, 1),
    ("head", "ry"): [(0, 0), (30, 7), (62, 7), (78, -6), (118, -6), (150, 0)],
    ("head", "rz"): [(0, 0), (30, 10), (62, 10), (78, -14), (118, -14), (150, 0)],
    ("head", "rx"): wv(1.6, L, 3, .2),
    ("lidR", "rx"): blink(26, 76, 82) + [(L, 0)], ("lidL", "rx"): blink(26, 76, 82) + [(L, 0)],
    ("earR", "ry"): [(0, 0), (40, 0), (43, 20), (46, -4), (49, 14), (53, 0), (L, 0)],
    ("earL", "ry"): [(0, 0), (96, 0), (99, -20), (102, 4), (105, -14), (109, 0), (L, 0)],
    ("tail", "rz"): wv(24, L, 3), ("armR", "ry"): wv(3, L, 3, .1), ("armL", "rx"): wv(2, L, 3, .4),
    ("flag", "ry"): wv(3, L, 3, .6), ("bag", "ry"): wv(2.5, L, 3, .7), ("bell", "ry"): wv(6, L, 3, .8), ("hat", "ry"): wv(1.2, L, 1, .4),
})
L = 66
clip("Wave", {
    ("armR", "ry"): [(0, 0), (7, -8), (15, 74), (22, 42), (29, 78), (36, 42), (43, 78), (50, 60), (60, -4), (L, 0)],
    ("armR", "rx"): [(0, 0), (15, -24), (50, -24), (L, 0)],
    ("body", "ry"): [(0, 0), (7, 3), (16, -6), (50, -6), (L, 0)], ("body", "lz"): wv(.012, L, 4),
    ("head", "ry"): [(0, 0), (7, -4), (18, 12), (50, 12), (L, 0)], ("head", "rx"): [(0, 0), (18, -4), (50, -4), (L, 0)],
    ("lidR", "rx"): [(0, 0), (24, 0), (27, SHUT), (40, SHUT), (43, 0), (L, 0)],  # nháy một mắt
    ("lidL", "rx"): [(0, 0), (24, 0), (27, -8), (40, -8), (43, 0), (L, 0)],
    ("earR", "ry"): wv(9, L, 4), ("earL", "ry"): wv(-9, L, 4), ("tail", "rz"): wv(34, L, 4),
    ("bag", "ry"): wv(5, L, 4, .3), ("bell", "ry"): wv(14, L, 4, .4), ("flag", "ry"): wv(5, L, 2),
})
L = 24
clip("Walk", {
    ("legR", "rx"): wv(36, L), ("legL", "rx"): wv(36, L, 1, .5),
    ("armR", "rx"): wv(30, L, 1, .5), ("armL", "rx"): wv(7, L), ("flag", "rx"): wv(5, L, 1, .5),
    ("root", "lz"): wv(.030, L, 2, -.25, .026), ("body", "ry"): wv(5, L), ("body", "rz"): wv(7, L, 1, .25), ("body", "rx"): [(0, 4), (L, 4)],
    ("head", "ry"): wv(6, L, 1, .55), ("head", "rz"): wv(5, L, 1, .75), ("head", "rx"): wv(2.5, L, 2, .3),
    ("earR", "ry"): wv(13, L, 2, .1), ("earL", "ry"): wv(-13, L, 2, .1), ("hair", "rx"): wv(6, L, 2, .3), ("hat", "rx"): wv(2.5, L, 2, .3),
    ("tail", "rz"): wv(30, L), ("bag", "ry"): wv(9, L, 1, .2), ("bag", "rx"): wv(7, L, 2), ("bell", "ry"): wv(20, L, 1, .3),
})
L = 52
clip("Cheer", {
    ("root", "lz"): [(0, 0), (7, 0), (15, .46), (23, 0), (28, 0), (36, .46), (44, 0), (L, 0)],
    ("root", "sz"): [(0, 0), (6, -.16), (11, .10), (17, 0), (24, -.15), (28, -.12), (32, .10), (38, 0), (45, -.12), (L, 0)],
    ("root", "sx"): [(0, 0), (6, .09), (11, -.05), (17, 0), (24, .08), (28, .07), (32, -.05), (38, 0), (45, .06), (L, 0)],
    ("armR", "ry"): [(0, 0), (6, -10), (14, 80), (23, 50), (35, 82), (44, 50), (L, 0)], ("armR", "rx"): [(0, 0), (14, 20), (44, 20), (L, 0)],
    ("armL", "ry"): [(0, 0), (14, -34), (23, -10), (35, -34), (44, -10), (L, 0)], ("flag", "ry"): [(0, 0), (14, 42), (23, 10), (35, 42), (44, 10), (L, 0)],
    ("legR", "ry"): [(0, 0), (7, 0), (15, 24), (23, 0), (28, 0), (36, 24), (44, 0), (L, 0)],
    ("legL", "ry"): [(0, 0), (7, 0), (15, -24), (23, 0), (28, 0), (36, -24), (44, 0), (L, 0)],
    ("head", "rx"): [(0, 0), (6, 8), (15, -11), (24, 7), (36, -11), (45, 6), (L, 0)], ("head", "ry"): [(0, 0), (15, 6), (36, -6), (L, 0)],
    ("lidR", "rx"): [(0, 0), (10, -6), (40, -6), (L, 0)], ("lidL", "rx"): [(0, 0), (10, -6), (40, -6), (L, 0)],
    ("earR", "ry"): [(0, 0), (8, 14), (15, -22), (22, 24), (30, 10), (36, -22), (44, 22), (L, 0)],
    ("earL", "ry"): [(0, 0), (8, -14), (15, 22), (22, -24), (30, -10), (36, 22), (44, -22), (L, 0)],
    ("hat", "lz"): [(0, 0), (8, 0), (17, .05), (24, 0), (29, 0), (38, .05), (45, 0), (L, 0)],
    ("hair", "rx"): [(0, 0), (12, 14), (20, -16), (33, 14), (41, -16), (L, 0)], ("tail", "rz"): wv(38, L, 4),
    ("bag", "ry"): wv(16, L, 3), ("bell", "ry"): wv(28, L, 4),
})

for ps in ("rotation_euler", "location"):
    for pb in rig.pose.bones:
        setattr(pb, ps, (0, 0, 0))
bpy.ops.export_scene.gltf(filepath=OUT, export_format="GLB", export_yup=True, export_animations=True,
                          export_animation_mode="NLA_TRACKS", export_vertex_color="ACTIVE", export_all_vertex_colors=False,
                          export_tangents=False, export_def_bones=False, export_optimize_animation_size=True)
print("DONE")
