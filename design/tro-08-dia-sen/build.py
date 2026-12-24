# Đầm sen buổi sớm, cầu ao, đĩa men lam, chú ếch và cánh sen cho trò 8. Chạy: blender -b --python-exit-code 1 -P build.py -- <file .glb>
# Nút: dia (đĩa trên đôn gỗ), chau_l, chau_r (chậu sen), canh_h, canh_v (một cánh hoa hồng, vàng; gốc ở cuống), nhuy, canhsen (cánh sen hai mặt, đỏ quay ra trước),
# sen (lá sen úp che đĩa), ech, ech_mat, la_ech (lá sen ếch ngồi), chuon1, chuon2 + canh1, canh2 (cánh chuồn chuồn), thuyen.
import os
HERE = os.path.dirname(os.path.abspath(__file__))
exec(open(os.path.join(HERE, "..", "chung", "hoi_lang.py"), encoding="utf-8").read().replace("__file__", 'os.path.join(HERE, "..", "chung", "x")'))
CV = open(os.path.join(HERE, "..", "tro-05-vua-muon-loai", "con_vat.py"), encoding="utf-8").read()
DEN, HONG = C("231A2C"), C("FF9FB0")
exec(CV[CV.index("def cham("):CV.index("def banh(")])
T7 = open(os.path.join(HERE, "..", "tro-07-oan-tu-ti", "build.py"), encoding="utf-8").read()
exec(T7[T7.index("def lasen("):T7.index("for x, y, r in ((-3.4")].replace("n=10, R=R", "n=7, R=R"))
D = pi / 180
HOC, HOD, LAM = C("FF8DB5"), C("F0457F"), C("2B62C4")
node("goc")
node("lang", (0, 0, 0), "goc")
flat((0, 15, -.02), (26, 6.2, .22), CO, bev=.1)
doi([(-9, 19, 7, 3.4, C("9ED67A")), (7, 20, 8, 4.2, C("8CCB6E")), (0, 23, 11, 5.0, C("B4DFA0")), (15, 18, 5, 3.0, C("A7DA84")), (-16, 18, 5, 3.0, C("88C76A"))])
may([(-6, 18, 7.4, 1.6), (4.6, 19, 8.2, 1.8), (11, 18, 6.4, 1.2), (-12, 18, 6.0, 1.2)])
cay_da(6.6, 10.4, 1.2)
tre(-5.6, 10.2, 8, 1.25)
tre(-8.2, 9.8, 6, 1.1, 5)
tre(10.2, 10.0, 6, 1.1, 9)
for i in range(28):
    x = -13.5 + i
    ball((x + .3 * sin(i * 3.1), 8.75 + .12 * cos(i * 2.3), .05), (.48, .30, .26), [C("C9C2B2"), C("B7AFA0"), C("D8D1C2")][i % 3], n=8)
# ================= cổng làng bên kia đầm =================
GY = 9.6
for s in (-1, 1):
    box((s * 1.45, GY, 1.05), (.42, .42, 1.05), C("F3E2BE"), bev=.05)
    box((s * 1.45, GY, .16), (.50, .50, .16), GACH, bev=.03)
    box((s * 1.45, GY - .43, 1.10), (.22, .02, .62), SON, bev=.01)
    box((s * 1.45, GY, 2.12), (.50, .50, .06), SON_D, bev=.02)
    box((s * 2.75, GY, .55), (.95, .22, .55), C("F0D3A6"), bev=.04)
    box((s * 2.75, GY, 1.14), (1.02, .30, .06), GACH, bev=.02)
    den((s * .82, GY - .5, 1.72), .22)
box((0, GY, 2.35), (1.75, .36, .28), C("F3E2BE"), bev=.04)
box((0, GY - .39, 2.35), (1.05, .04, .22), NAVY, "Suit", bev=.02)
for s in (-1, 1):
    box((0, GY - .40, 2.35 + s * .22), (1.10, .05, .03), GOLD, "Gold", bev=.01)
tile_roof((0, GY, 2.66), 2.5, .95, .62, .40)
box((0, GY, 3.38), (.95, .28, .22), SON, bev=.03)
tile_roof((0, GY, 3.58), 1.6, .72, .55, .32)
# ================= cầu ao gỗ =================
W = 3.3
for i in range(13):
    y = -3.05 + i * .325
    box((.03 * sin(i * 5.), y, -.06), (W + .05 * cos(i * 3.), .150, .055), C("D39A5C") + (C("B97C42") - C("D39A5C")) * (i * 7 % 5) / 4, bev=.02)
for s in (-1, 1):
    box((s * (W - .35), -1.1, -.20), (.10, 2.1, .09), GO_D, bev=.02)
    for y in (-1.0, .95):
        lathe([(.12, -1.2), (.12, .52), (.15, .55), (.15, .66), (.06, .74), (0, .75)], (s * (W + .06), y, 0), [GO_D] * 2 + [SON] * 4, "Suit", 16)
        ring((s * (W + .06), y, .40), .125, .028, C("F0D9A0"), "Soft", None, 18, 7)
    for a, b in ((-1.0, .95),):
        tube([(s * (W + .06), a + (b - a) * t, .44 - .20 * sin(pi * t)) for t in np.linspace(0, 1, 9)], .03, C("F0D9A0"), m=7, sub=1)
# chiếu hoa
nx, ny = 92, 62
gx, gy = np.meshgrid(np.linspace(-2.45, 2.45, nx), np.linspace(-2.55, .35, ny))
v = np.c_[gx.ravel(), gy.ravel(), np.full(nx * ny, .012)]


def chieu(p):
    x, y = p[:, 0], p[:, 1] + 1.1
    b = np.minimum(2.45 - np.abs(x), 1.45 - np.abs(y))
    c = np.tile(C("FFF0C4"), (len(p), 1))
    c = mix(c, C("F5DE9C"), ((np.floor(x * 9) + np.floor(y * 9)) % 2 == 0) * .5)
    c = mix(c, C("E3364A"), (b < .26) * 1.)
    c = mix(c, C("FFCB2E"), (np.abs(b - .13) < .035) * 1.)
    return mix(c, C("2FA85C"), ((b > .26) & (b < .32)) * 1.)


mesh(v, [(j * nx + i, j * nx + i + 1, (j + 1) * nx + i + 1, (j + 1) * nx + i) for j in range(ny - 1) for i in range(nx - 1)], chieu, "Soft", smooth=False)["ao"] = False
# ================= sen trong đầm =================
for i, (x, y, r) in enumerate(((-4.4, -.6, .62), (-4.9, .9, .52), (-4.0, 1.7, .58), (-2.6, 2.2, .50), (-1.3, 2.9, .44), (1.5, 2.5, .50), (2.9, 1.9, .60), (4.3, 1.2, .55), (4.7, -.4, .66), (5.9, .8, .5), (-6.0, .2, .6), (3.9, 3.3, .5), (-3.6, 3.6, .5), (.3, 4.2, .42), (5.6, 3.0, .5), (-5.8, 2.6, .5), (2.2, 5.0, .4), (-2.0, 5.2, .4))):
    lasen((x, y, -.27), r, [LEAF_D, C("45A352"), C("58B65C")][i % 3])
for x, y, z, k, b in ((-4.5, .2, .62, 1.05, 0), (-3.7, 2.4, .72, .95, 0), (-5.4, 1.6, .9, .9, 1), (4.5, .5, .66, 1.05, 0), (3.5, 2.5, .74, .95, 0), (5.3, 1.7, .95, .9, 1), (-1.9, 3.5, .55, .75, 0), (2.1, 3.7, .6, .7, 1), (6.4, .2, .7, .9, 0), (-6.6, -.2, .7, .9, 0), (.9, 5.4, .5, .6, 0)):
    hoasen((x, y, z - .25), k, b)
for x, y, z, r in ((-4.0, 1.0, .95, .50), (4.0, 1.5, 1.0, .52), (-5.9, .9, .85, .55), (6.1, 1.6, .9, .55)):  # lá đứng cao trên cuống
    tube([(x, y, -.5), (x + .05, y + .03, z)], .035, LEAF_D, m=7, sub=1)
    lasen((x, y, z), r, C("58B65C"), .22)
node("thuyen", (-3.0, 5.6, 0), "goc")  # thuyền nan chở hoa
fth = lambda p: smax(ell(p, (-3.0, 5.6, .30), (1.35, .46, .46)), p[:, 2] - .32 - .12 * ((p[:, 0] + 3.0) / 1.2) ** 2, .02)
sculpt(lambda p: smax(fth(p), -ell(p, (-3.0, 5.6, .42), (1.18, .36, .36)), .02), V(-4.5, 5.0, -.3), V(-1.5, 6.2, .8), .03, 1600, C("C48A4A"), "Soft")
for i in range(5):
    hoasen((-3.6 + i * .3, 5.6 + .1 * cos(i * 2), .55 + .06 * (i % 2)), .55, i % 2)

# ================= đĩa men lam trên đôn gỗ =================
DX = V(0, -1.0, 0)
node("dia", tuple(DX), "goc")
lathe([(.62, .02), (.66, .06), (.60, .12), (.40, .20), (.36, .30), (.44, .38), (.70, .43), (.72, .47), (0, .47)], DX, [SON] * 2 + [SON_D] * 2 + [SON] * 2 + [VANG] * 2 + [SON], "Suit", 56)
# màu theo toạ độ thế giới: gốc đĩa ở (0, -1)


def men(p):
    r, a = np.hypot(p[:, 0], p[:, 1] + 1.0), np.arctan2(p[:, 1] + 1.0, p[:, 0])
    c = np.tile(C("FBFDFF"), (len(p), 1))
    k = (np.abs(r - 1.04) < .022) | (np.abs(r - .80) < .014) | (r > 1.105)
    k |= (np.abs(r - .92) < .055 * np.abs(np.sin(a * 8)) ** .7)  # vòng cánh sen
    k |= (r < .30) & (r > .06) & (np.abs(np.sin(a * 4)) > .35 + r * 1.6)
    return mix(c, LAM, k * .92)


n, prof = 160, [(0, .50), (.10, .50), (.2, .50), (.3, .50), (.45, .50), (.6, .505), (.70, .515), (.76, .53), (.80, .545), (.84, .562), (.88, .580), (.92, .598), (.96, .615), (1.0, .632), (1.04, .648), (1.08, .660), (1.12, .668), (1.13, .655), (1.05, .60), (.8, .50), (.5, .47)]
lathe(prof, DX, men, "Shiny", n)

# ================= hai chậu sen =================
for k, s in (("l", -1), ("r", 1)):
    o = V(s * 1.86, -.72, 0)
    node(f"chau_{k}", tuple(o), "goc")
    kc, kd = ((HOD, C("B4235C")), (C("FFB31F"), C("D07A00")))[s > 0]
    lathe([(.30, .0), (.36, .03), (.50, .20), (.55, .36), (.50, .52), (.44, .58), (.47, .62), (.53, .65), (.53, .70), (.45, .70), (.42, .62), (0, .60)], o, [kd] * 2 + [kc] * 4 + [VANG] * 3 + [kd] * 3, "Shiny", 60)
    tube([o + V(0, 0, .5), o + V(0, 0, .98)], .045, LEAF_D, m=9, sub=1)
    for a, z, r in ((200 if s < 0 else 340, .84, .34), (95, .92, .30)):
        q = o + V(.38 * cos(a * D), .38 * sin(a * D), z)
        tube([o + V(0, 0, .55), o + V(.2 * cos(a * D), .2 * sin(a * D), z - .1), q], .022, LEAF_D, m=6, sub=3)
        lasen(q, r, C("58B65C"), .10)


# ================= cánh hoa: một tấm cong hai mặt =================
def canh(o, L, W_, cup, bend, truoc, sau, mat="Soft", nu=22, nv=13, day=.020, z0=0.):
    """Mặt trước quay về -Y, gốc cánh ở z = z0, đầu nhọn hướng lên. Hai lớp gặp nhau ở mép, màu mỗi mặt một khác."""
    o = V(*o)
    V_, F_ = [], []
    for side in (0, 1):
        b = len(V_)
        for j in range(nu + 1):
            u = j / nu
            w = W_ * (sin(pi * min(1, u * .86 + .075)) ** .72) * (1 - .985 * max(0, (u - .80) / .20) ** 1.7) * (.30 + .70 * min(1, u * 2.4))
            for i in range(nv):
                t = -1 + 2 * i / (nv - 1)
                h = day * (1 - t * t) * sin(pi * min(1, max(0, u))) ** .5
                V_.append((w * t, -cup * t * t * (w / W_) ** 2 - bend * (u - .5) ** 2 * 4 + (-h if side == 0 else h) + bend, z0 + u * L))
        for j in range(nu):
            for i in range(nv - 1):
                q = (b + j * nv + i, b + j * nv + i + 1, b + (j + 1) * nv + i + 1, b + (j + 1) * nv + i)
                F_.append(q if side == 0 else q[::-1])
    A = np.array(V_)
    k = len(A) // 2
    m = mesh(A + o, F_, WHT, mat, closed=False)
    uu = (A[:, 2] - z0) / L
    tt = np.tile(np.linspace(-1, 1, nv), (nu + 1) * 2)
    cc = np.r_[truoc(uu[:k], tt[:k]), sau(uu[k:], tt[k:])]
    return m, cc


def to(m, cc):
    """Ghi màu theo đúng thứ tự đỉnh (hai mặt trùng chỗ ở mép nên không tô theo toạ độ được)."""
    a = m.data.color_attributes
    a = a[0] if len(a) else a.new("Col", "FLOAT_COLOR", "POINT")
    if a.domain == "POINT":
        for i, c in enumerate(cc):
            a.data[i].color = (*c, 1)
    else:
        for l in m.data.loops:
            a.data[l.index].color = (*cc[l.vertex_index], 1)


gan = lambda u, t: .5 * (np.abs(np.sin(t * 7)) < .22) * ss(.05, .3, u) * ss(1., .8, u)
node("canh_h", (10, 0, 0), "goc")
to(*canh((10, 0, 0), .62, .20, .10, .10, lambda u, t: mix(mix(C("FFF3F7"), HOC, ss(.15, .75, u)), HOD, ss(.7, 1., u) * .9), lambda u, t: mix(mix(C("FFE3EC"), HOC, ss(.0, .6, u)), HOD, ss(.6, 1., u))))
node("canh_v", (12, 0, 0), "goc")
to(*canh((12, 0, 0), .62, .20, .10, .10, lambda u, t: mix(mix(C("FFFBE6"), C("FFD84A"), ss(.15, .75, u)), C("FF9F1C"), ss(.7, 1., u) * .9), lambda u, t: mix(mix(C("FFF2B8"), C("FFD84A"), ss(.0, .6, u)), C("FF9F1C"), ss(.6, 1., u))))
node("nhuy", (14, 0, 0), "goc")
lathe([(.06, 0), (.13, .10), (.155, .19), (.14, .21), (0, .215)], (14, 0, 0), [C("B8D94A"), C("FFE05A")] + [C("FFD23A")] * 3, "Soft", 26)
for i in range(7):
    a = i * pi / 3
    ball((14 + (.085 * cos(a) if i < 6 else 0), .085 * sin(a) if i < 6 else 0, .213), .021, C("7FA82E"), n=8)
for i in range(18):
    a = i * pi / 9
    tube([(14 + .10 * cos(a), .10 * sin(a), .03), (14 + .22 * cos(a), .22 * sin(a), .20)], .008, C("FFE27A"), m=5, sub=1)
    ball((14 + .22 * cos(a), .22 * sin(a), .21), .020, C("FFB31F"), n=6)
node("canhsen", (16, 0, 0), "goc")  # bốn cánh để đếm: đỏ và trắng khác hẳn nhau, mặt đỏ gân vàng, mặt trắng gân xanh


def do_(u, t):
    c = mix(np.tile(C("E8263A"), (len(u), 1)), C("FF6A5E"), ss(.45, .0, u) * .7)
    c = mix(c, C("FFC23A"), ((np.abs(np.sin(t * 6.4)) < .20) * ss(.10, .3, u) * ss(.92, .74, u)) * .9)
    return mix(c, C("A81428"), ss(.88, .99, np.abs(t)) * .8)


def trang(u, t):
    c = np.tile(C("FFFFFF"), (len(u), 1))
    c = mix(c, C("BFE6C4"), gan(u, t) * 1.5)
    return mix(c, C("8FCF9C"), ss(.88, .99, np.abs(t)) * .9)


to(*canh((16, 0, 0), .92, .27, .055, .05, do_, trang, "Shiny", 56, 37, .030, -.46))
# lá sen úp che đĩa
node("sen", (19, 0, 0), "goc")
lasen((19, 0, 0), 1.22, C("4FAE58"), -.46)
tube([(19, 0, -.02), (19.02, 0, .10)], .05, LEAF_D, m=9, sub=1)

# ================= chú ếch =================
E = 22
node("ech", (E, 0, 0), "goc")
XA, XAD, BUNG = C("6FCB4E"), C("3FA345"), C("FFF6C2")


def ec(p):
    q = p - V(E, 0, 0)
    m = mir(q)
    d = smin(ell(q, (0, .03, .29), (.33, .30, .27)), ell(q, (0, -.06, .55), (.37, .30, .235)), .10)
    d = smin(d, ell(m, (.205, -.09, .755), (.150, .145, .150)), .045)
    d = smin(d, ell(m, (.31, .10, .15), (.16, .25, .15)), .05)
    d = smin(d, chain(m, [(.30, .02, .04), (.40, -.24, .035)], [.06, .062], .02), .03)
    for a in (-22, 8, 38):
        d = smin(d, ell(m, (.40 + .10 * sin(a * D), -.24 - .10 * cos(a * D), .035), (.045, .045, .034)), .025)
    d = smin(d, chain(m, [(.24, -.16, .33), (.25, -.30, .20), (.17, -.335, .06)], [.070, .058, .062], .02), .035)
    return smax(d, -q[:, 2], .01)


def ec_c(p):
    q = p - V(E, 0, 0)
    m = mir(q)
    c = mix(np.tile(XA, (len(p), 1)), XAD, .8 * ss(.02, .18, q[:, 1]))
    c = mix(c, BUNG, ss(.02, -.02, ell(q, (0, -.30, .28), (.22, .16, .26))))
    for x, z, r in ((.10, .90, .05), (.0, .72, .06), (.24, .60, .035)):
        c = mix(c, XAD, ss(.012, -.004, np.linalg.norm(m - V(x, .20, z), axis=1) - r - .07))
    return mix(c, C("FF9DAE"), .85 * ss(.02, -.02, ell(m, (.265, -.27, .50), (.060, .09, .042))))


sculpt(ec, V(E - .62, -.46, -.03), V(E + .62, .42, .94), .0150, 7000, ec_c, "Suit")
y = cham(lambda p: ec(p + V(E, 0, 0)), .0, .47)
tube([(E + x, cham(lambda p: ec(p + V(E, 0, 0)), abs(x), .485 + .9 * x * x) - .004, .485 + .9 * x * x) for x in np.linspace(-.175, .175, 11)], .0135, C("8A2438"), "Soft", 7, 2)
node("ech_mat", (E, -.14, .765), "ech")
mat2(V(E, 0, 0), lambda p: ec(p + V(E, 0, 0)), .205, .765, 1.05, C("4A2A12"), 16, 3)
at("ech")
slab([(cos(a) * .30, sin(a) * .11) for a in np.linspace(0, 2 * pi, 25)[:-1]], (E, -.02, .335), .03, RED, "Suit", rot(90, 0, 0))
node("la_ech", (25, 0, 0), "goc")
lasen((25, 0, .02), .62, C("4FAE58"), .10)
# ================= chuồn chuồn =================
for i, c in enumerate((C("F0457F"), C("2B9BE6"))):
    x = 28 + i * 2
    node(f"chuon{i + 1}", (x, 0, 0), "goc")
    tube([(x, -.02, 0), (x, .16, .01), (x, .36, -.01)], .020, c, "Shiny", 8, 3)
    ball((x, -.05, .01), (.045, .055, .042), c, "Shiny", 10)
    for s in (-1, 1):
        ball((x + s * .035, -.10, .025), .030, DEN, "Shiny", 8)
        node(f"canh{i + 1}{'lr'[s > 0]}", (x, 0, .03), f"chuon{i + 1}")
        for yy, l in ((-.02, .22), (.08, .19)):
            ball((x + s * l, yy, .035), (l * .95, .045, .008), C("E4F8FF"), "Shiny", 12)
        at(f"chuon{i + 1}")
exec(HUY)
exec(SRC[SRC.index("# ================= bóng khe"):])
