# Máy bốc banh và lớp học cho trò 2. Chạy: blender -b --python-exit-code 1 -P build.py -- <file .glb>
# Góc cửa sổ của lớp học. Huy chương, pháo giấy lấy lại từ trò 1; bộ công cụ và bảng màu lấy từ bản đồ.
# Nút để web điều khiển: may (máy, rung khi lắc), lid (nắp, bản lề phía sau), knob (núm vặn), bulb_a / bulb_b, medal, cannon_l / cannon_r,
# star_1 / star_2 (đèn ông sao), ngoai (cảnh ngoài cửa sổ, không đổ bóng), dq_out (đu quay), kk_out (khinh khí cầu).
# Chuông kính: tâm (0, 0, CZ), bán kính R, sàn ở FZ. Banh do web vẽ để màu hiện dần được.
import os
HERE = os.path.dirname(os.path.abspath(__file__))
T1 = open(os.path.join(HERE, "..", "tro-01-vong-quay", "build.py"), encoding="utf-8").read()
SRC = open(os.path.join(HERE, "..", "ban-do", "build_map.py"), encoding="utf-8").read()
exec(SRC[:SRC.index("# ================= KHU 1")])


def lay(a, b):
    """Một đoạn của trò 1, từ dòng đánh dấu a tới dòng đánh dấu b."""
    return T1[T1.index(a):T1.index(b)]


exec(lay("def clover", "# nút gốc"))
node("goc")
# ================= góc cửa sổ và kệ sách của lớp học =================
# Cùng chất liệu với góc bảng xanh của trò 1 (tường vàng, chân tường cam, sàn gỗ, dây cờ) nhưng là một góc khác.
node("room", (0, 0, 0), "goc")
WALL, WAIN, MINT, MINT_D, COR = C("FFE7B4"), C("FFB267"), C("7CE0D0"), C("3BB0A0"), C("FF7A6B")
WW, W0, W1 = 2.25, 1.52, 4.55  # nửa bề ngang, đáy và đỉnh ô cửa sổ


BOX = SRC[SRC.index("def box("):SRC.index("def tube(")]
exec(BOX.replace("def box(", "def lite(").replace("segments=3", "segments=1"))  # hộp vát một nấc, cho món nhỏ


def flat(*a, **k):
    box(*a, **k)["ao"] = False


for s in (-1, 1):
    flat((s * (9 + WW) / 2, 2.5, 3.2), ((9 - WW) / 2, .1, 3.4), WALL, bev=0)
flat((0, 2.5, (W1 + 6.6) / 2), (WW, .1, (6.6 - W1) / 2), WALL, bev=0)
flat((0, 2.5, W0 / 2), (WW, .1, W0 / 2), WALL, bev=0)
flat((0, 2.36, .55), (9, .06, .55), WAIN, bev=.03)
flat((0, 2.30, 1.14), (9, .10, .06), WHT, bev=.03)
for i in range(18):
    lite((-8.5 + i, -.6, -.06), (.49, 3.2, .06), [C("EDBE7C"), C("E6B26B"), C("F2C88B")][i % 3], bev=.02)["ao"] = False
# khung cửa sổ, bệ cửa
for s in (-1, 1):
    flat((s * WW, 2.36, (W0 + W1) / 2), (.10, .16, (W1 - W0) / 2 + .1), WHT, bev=.03)
    flat((s * .78, 2.40, (W0 + W1) / 2), (.045, .07, (W1 - W0) / 2), WHT, bev=.02)
flat((0, 2.36, W1), (WW + .1, .16, .10), WHT, bev=.03)
flat((0, 2.40, 3.62), (WW, .07, .045), WHT, bev=.02)
flat((0, 2.16, W0 - .02), (WW + .28, .30, .07), WHT, bev=.04)
# chậu cây trên bệ
for x, c, k in ((-1.92, COR, 0), (1.62, YEL, 1), (1.98, BLU, 2)):
    z = W0 + .05
    lathe([(.11, 0), (.15, .24), (.17, .25), (.17, .30), (.13, .30), (0, .28)], (x, 2.08, z), [c, c, WHT, WHT, C("7A4E2D"), C("7A4E2D")], "Shiny", 20)
    if k == 0:  # xương rồng
        ball((x, 2.08, z + .50), (.12, .11, .26), C("4DB36A"), n=14)
        for t in (-1, 1):
            tube([(x + t * .08, 2.08, z + .46), (x + t * .20, 2.08, z + .47), (x + t * .21, 2.08, z + .62)], .05, C("4DB36A"), sub=4)
        ball((x, 2.08, z + .77), .05, PNK, n=8)
    elif k == 1:  # hoa
        tube([(x, 2.08, z + .28), (x + .02, 2.08, z + .66)], .018, LEAF_D, m=6)
        for i in range(6):
            a = i * pi / 3
            ball((x + .02 + .10 * cos(a), 2.05, z + .72 + .10 * sin(a)), (.07, .03, .07), PNK, n=8)
        ball((x + .02, 2.02, z + .72), .055, YEL, n=8)
        for t in (-1, 1):
            ball((x + t * .10, 2.08, z + .44), (.10, .03, .045), LEAF, n=8, R=rot(0, -t * 28, 0))
    else:
        for i in range(7):
            a = rad(-60 + 20 * i)
            tube([(x, 2.08, z + .28), (x + .13 * sin(a), 2.06, z + .52), (x + .30 * sin(a), 2.02, z + .28 + .42 * cos(a))], lambda t: .028 * (1 - t) + .006, [LEAF, LEAF_D][i % 2], m=6, sub=4)
# rèm vải buộc hai bên
for s in (-1, 1):
    Z = np.linspace(4.78, .98, 30)
    nu, nv = len(Z), 49
    v, cc = [], []
    for z in Z:
        tie = math.exp(-((z - 2.35) / .62) ** 2)
        w = 1.0 - .66 * tie - (.18 if z < 2.35 else 0) * (1 - tie)
        for u in np.linspace(0, 1, nv):
            v.append((s * (2.12 + (1 - tie) * -.10 + tie * .34 + w * u), 2.02 - (.075 - .035 * tie) * sin(u * 6 * 2 * pi), z))
            cc.append(MINT if (z > 1.16) else WHT)
    cc = np.array(cc)
    mesh(v, grid(nu, nv, False), lambda p, cc=cc: cc, closed=False)["ao"] = False
    ring((s * 2.62, 2.0, 2.35), .20, .045, YEL, "Shiny", rot(0, 0, 0), 24, 8)
tube([(-3.35, 2.0, 4.84), (3.35, 2.0, 4.84)], .05, WOOD, "Shiny", 10, 1)
for s in (-1, 1):
    ball((s * 3.40, 2.0, 4.84), .10, GOLD, "Gold", 12)
# dây cờ, như góc bảng xanh
for x0, x1, zt in ((-5.6, 0, 5.45), (0, 5.6, 5.45)):
    P = [(x0 + (x1 - x0) * t, 1.9, zt - .5 * 4 * t * (1 - t)) for t in np.linspace(0, 1, 13)]
    tube(P, .018, WHT, m=6, sub=2)
    for i in range(12):
        a, b = V(*P[i]), V(*P[i + 1])
        slab([(-.19, 0), (.19, 0), (0, -.42)], (a + b) / 2 + V(0, -.02, 0), .03, [RED, YEL, GRN, BLU, PNK, PUR][i % 6], R=rot(0, -math.degrees(math.atan2(b[2] - a[2], b[0] - a[0])), 0))
# kệ sách
KX, KW, KH = -4.55, 1.05, 3.0
box((KX, 2.22, KH / 2), (KW, .04, KH / 2), C("E9B36B"), bev=.01)
for s in (-1, 1):
    box((KX + s * KW, 1.92, KH / 2), (.06, .34, KH / 2), WOOD, bev=.03)
rg = np.random.default_rng(5)
BOOK = [RED, YEL, GRN, BLU, PUR, PNK, ORG, TEAL, WHT]
for k, z in enumerate((.10, 1.05, 2.0, KH)):
    box((KX, 1.92, z), (KW + .04, .35, .05), WOOD, bev=.02)
    if z == KH:
        continue
    x = KX - KW + .12
    end = KX + KW - .12 - (.62 if k == 1 else 0)
    while x < end:
        w, h = rg.uniform(.05, .095), rg.uniform(.50, .74)
        c = BOOK[rg.integers(len(BOOK))]
        lean = 9 if rg.random() < .12 else 0
        lite((x + w, 1.84, z + .05 + h / 2), (w, .24, h / 2), c, "Shiny", bev=.02, R=rot(0, lean, 0))
        box((x + w, 1.595, z + .05 + h * .72), (w * .8, .008, .03), WHT if c is not WHT else BLU, bev=0)
        x += 2 * w + (.07 if lean else .012)
# gấu bông trên kệ, khối gỗ ở ngăn giữa
bx, bz, FUR, FUR_L = KX - .1, KH + .05, C("C98A55"), C("F3D3A6")
ball((bx, 1.9, bz + .30), (.27, .24, .30), FUR, n=16)
ball((bx, 1.70, bz + .28), (.17, .08, .19), FUR_L, n=12)
ball((bx, 1.86, bz + .72), (.25, .23, .23), FUR, n=16)
ball((bx, 1.66, bz + .66), (.11, .08, .085), FUR_L, n=12)
ball((bx, 1.585, bz + .70), (.04, .03, .03), C("3A2415"), "Shiny", 8)
for s in (-1, 1):
    ball((bx + s * .20, 1.88, bz + .90), .09, FUR, n=10)
    ball((bx + s * .09, 1.645, bz + .77), .028, C("1D1726"), "Shiny", 8)
    ball((bx + s * .25, 1.78, bz + .36), (.09, .10, .17), FUR, n=10, R=rot(0, -s * 28, 0))
    ball((bx + s * .17, 1.66, bz + .08), (.11, .17, .10), FUR, n=10)
for i, (dx, dz, c) in enumerate(((-.17, 0, RED), (.17, 0, BLU), (0, .30, YEL))):
    box((KX + KW - .42 + dx, 1.84, 1.10 + .15 + dz), (.145, .145, .145), c, "Shiny", bev=.03)
# bàn tính đứng, để đếm
AX, AY = -2.62, 1.45
for s in (-1, 1):
    box((AX + s * .62, AY, .72), (.06, .07, .72), COR, "Shiny", bev=.03)
    box((AX + s * .62, AY - .02, .05), (.09, .26, .05), COR, "Shiny", bev=.03)
box((AX, AY, 1.42), (.70, .08, .07), COR, "Shiny", bev=.03)
for i, (c, left) in enumerate(((RED, 5), (YEL, 3), (GRN, 4), (BLU, 2))):
    z = 1.18 - i * .28
    tube([(AX - .6, AY, z), (AX + .6, AY, z)], .016, WHT, "Shiny", 6, 1)
    for j in range(7):
        ball((AX - .47 + j * .125 if j < left else AX + .47 - (6 - j) * .125, AY, z), (.055, .105, .105), c, "Shiny", 8)
# ghế lười và quyển sách đang mở
sculpt(lambda p: smax(smin(ell(p, (-3.75, .55, .36), (.78, .72, .44)), ell(p, (-3.88, .85, .72), (.50, .42, .42)), .35), -p[:, 2], .06), (-4.7, -.4, -.05), (-2.8, 1.5, 1.3), .035, 3000, TEAL)
for s in (-1, 1):
    box((-3.55 + s * .17, .22, .82), (.18, .15, .02), WHT, bev=.01, R=rot(24, s * -14, 0))
    box((-3.55 + s * .18, .22, .79), (.20, .17, .015), COR, bev=.01, R=rot(24, s * -14, 0))
# đồng hồ
QX, QZ = 3.72, 3.72
lathe([(.56, 0), (.60, .04), (.60, .10), (.52, .13), (.50, .09), (0, .09)], (QX, 2.38, QZ), [COR, COR, COR, COR, WHT, WHT], "Shiny", 44, FRONT)
for i in range(12):
    a = i * pi / 6
    ball((QX + .40 * sin(a), 2.27, QZ + .40 * cos(a)), .034 if i % 3 == 0 else .018, NAVY, n=6)
for a, l, w in ((-55, .24, .032), (48, .34, .024)):
    R = rot(0, a, 0)
    box(V(QX, 2.25, QZ) + R @ V(0, 0, l / 2), (w, .012, l / 2), NAVY, bev=.01, R=R)
ball((QX, 2.24, QZ), .05, YEL, "Shiny", 8)
# tranh của các bạn
for x, z, r, bg, k in ((5.15, 3.75, -4, SKY, 0), (5.2, 2.45, 5, C("FFD9E6"), 1)):
    R, c0 = rot(0, r, 0), V(x, 2.36, z)
    box(c0, (.60, .035, .46), WOOD, bev=.02, R=R)
    box(c0 + R @ V(0, -.03, 0), (.53, .02, .39), bg, bev=.005, R=R)
    if k == 0:
        ball(c0 + R @ V(0, -.05, -.38), (.44, .012, .22), LEAF, n=12, R=R)
        ball(c0 + R @ V(.28, -.05, .18), (.10, .012, .10), YEL, n=10, R=R)
        slab([(-.14, -.12), (.14, -.12), (.14, .08), (0, .22), (-.14, .08)], c0 + R @ V(-.14, -.06, -.06), .02, COR, R=R)
    else:
        for t, c in ((-1, PUR), (1, BLU)):
            ball(c0 + R @ V(t * .15, -.05, .05), (.15, .012, .18), c, n=12, R=R)
        ball(c0 + R @ V(0, -.06, .02), (.035, .015, .20), NAVY, n=8, R=R)
# cây trầu bà lớn
PX, PY = 4.25, 1.35
lathe([(.34, 0), (.44, .55), (.48, .56), (.48, .68), (.41, .68), (0, .62)], (PX, PY, 0), [YEL, YEL, WHT, WHT, C("7A4E2D"), C("7A4E2D")], "Shiny", 32)
for i in range(11):
    a, l, h = i * 2.4, .55 + .20 * (i % 3), 1.25 + .16 * (i % 5)
    tip = V(PX + l * cos(a), PY + l * .7 * sin(a), h)
    tube([(PX, PY, .6), (PX + l * .4 * cos(a), PY + l * .28 * sin(a), h * .85), tip], .025, LEAF_D, m=6, sub=4)
    ball(tip + V(.12 * cos(a), .08 * sin(a), -.03), (.30, .21, .035), [LEAF, C("4DB36A"), C("83D66B")][i % 3], n=8, R=rot(0, 0, math.degrees(a)) @ rot(0, 28, 0))
# khối gỗ trên sàn
for x, y, z, r, c, d, k in ((-2.42, -.62, .17, 12, BLU, YEL, 0), (-2.02, -.72, .17, -9, YEL, RED, 1), (-2.24, -.66, .51, 4, COR, WHT, 2)):
    R = rot(0, 0, r)
    box((x, y, z), (.165, .165, .165), c, "Shiny", bev=.035, R=R)
    c0 = V(x, y, z) + R @ V(0, -.17, 0)
    if k == 0:
        slab(star(.11), c0, .02, d, R=R)
    elif k == 1:
        ball(c0, (.09, .012, .09), d, n=12, R=R)
    else:
        slab([(-.10, -.08), (.10, -.08), (0, .10)], c0, .02, d, R=R)

# ---------- ngoài cửa sổ: hội chợ ----------
node("ngoai", (0, 0, 0), "goc")
flat((0, 7.5, 3.4), (8, .05, 3.6), lambda p: mix(C("EAF9FF"), C("6FC4F4"), np.clip((p[:, 2] - .8) / 5, 0, 1)), bev=0)
for x, y, z, r, c in ((-3.4, 6.6, .1, (3.0, .6, 2.0), C("8FDB6A")), (2.9, 6.4, .0, (3.4, .6, 2.15), C("7ACF5E")), (0, 5.6, -.3, (3.6, .6, 1.85), C("A5E57C"))):
    ball((x, y, z), r, c, n=24)["ao"] = False
for x, y, z, s in ((-.7, 7.0, 4.55, .8), (3.1, 7.0, 3.35, .62), (-3.2, 7.0, 4.75, .55)):
    for dx, dz, r in ((-.55, 0, .30), (-.15, .16, .42), (.32, .10, .36), (.66, -.02, .24)):
        ball((x + dx * s, y, z + dz * s), (r * s, .12, r * s), WHT, n=9)["ao"] = False
for x, y, z, k, c in ((1.62, 4.9, 1.55, 1.0, RED), (2.35, 5.0, 1.62, .8, BLU), (.55, 5.0, 1.50, .8, PUR)):  # lều
    m = [c if (j // 2) % 2 else WHT for j in range(24)]
    v = [(x + r * k * cos(2 * pi * j / 24), y + r * k * sin(2 * pi * j / 24), z + h * k) for r, h in ((.34, 0), (.42, .36), (.02, .74)) for j in range(24)]
    cc = np.array(m * 3)
    mesh(v, grid(3, 24), lambda p, cc=cc: cc, closed=False)["ao"] = False
    ball((x, y, z + .76 * k), .045 * k, YEL, n=8)["ao"] = False
FX, FY, FZ0 = -1.78, 4.9, 2.95
for s in (-1, 1):
    tube([(FX + s * .52, FY + .1, 1.3), (FX, FY + .1, FZ0)], .045, WHT, "Shiny", 8, 1)
node("dq_out", (FX, FY, FZ0), "ngoai")
for r in (.92, .62):
    ring((FX, FY, FZ0), r, .032, WHT if r > .8 else YEL, "Shiny", FRONT, 48, 8)
for i in range(8):
    a = i * pi / 4
    tube([(FX, FY, FZ0), (FX + .92 * cos(a), FY, FZ0 + .92 * sin(a))], .018, WHT, "Shiny", 6, 1)
    ball((FX + .92 * cos(a), FY - .06, FZ0 + .92 * sin(a)), .125, [RED, YEL, GRN, BLU, PUR, PNK, ORG, TEAL][i], "Shiny", 12)
ball((FX, FY - .08, FZ0), .11, COR, "Shiny", 12)
node("kk_out", (1.95, 5.4, 4.05), "ngoai")
KKC = [RED, YEL, BLU, WHT]
nu, nv = 17, 32
v = [(1.95 + .46 * sin(t) * cos(2 * pi * j / nv) * (1 if t < pi * .55 else 1 - .28 * ss(pi * .55, pi, np.array(t))), 5.4 + .46 * sin(t) * sin(2 * pi * j / nv), 4.05 + .52 * cos(t) * (1 if t < pi / 2 else 1.18)) for t in np.linspace(.02, pi * .93, nu) for j in range(nv)]
cc = np.array([KKC[(j // 4) % 4] for _ in range(nu) for j in range(nv)])
mesh(v, grid(nu, nv), lambda p: cc, "Shiny", closed=False)["ao"] = False
box((1.95, 5.4, 3.18), (.11, .11, .08), WOOD, bev=.03)
for s in (-1, 1):
    tube([(1.95 + s * .09, 5.3, 3.25), (1.95 + s * .13, 5.3, 3.48)], .01, WOOD_D, m=5, sub=1)

# ---------- đèn ông sao treo trần ----------
for nm, x, y, zt, c, d in (("star_1", -2.62, 1.3, 4.02, RED, YEL), ("star_2", 2.72, 1.3, 4.12, COR, YEL)):
    node(nm, (x, y, zt + 1.8), "goc")
    tube([(x, y, zt + 1.8), (x, y, zt + .4)], .012, WHT, m=5, sub=1)
    slab(star(.36, .42), (x, y, zt), .16, c, "Shiny")
    slab(star(.20, .42), (x, y - .07, zt), .06, d, "Shiny")
    ring((x, y, zt), .40, .026, d, "Shiny", FRONT, 40, 8)
    for t in (-1, 0, 1):
        tube([(x + t * .05, y, zt - .40), (x + t * .08, y, zt - .72)], .014, [d, c, d][t + 1], m=5, sub=2)

exec(lay("# ---------- huy chương", "# ---------- máy bay giấy"))

R, CZ, FZ = 1.25, 1.82, 1.12
HOT, HOTD, CRD = C("F2608F"), C("D43F74"), C("FFF1D6")
# thảm tròn và bục thấp
node("be", (0, 0, 0), "goc")
BANDS = [(2.08, MINT), (1.84, MINT), (1.84, CRD), (1.64, CRD), (1.64, COR), (1.50, COR), (1.50, CRD), (0, CRD)]
lathe([(2.10, 0)] + [(r, .045) for r, _ in BANDS], (0, .12, 0), [MINT_D] + [c for _, c in BANDS], seg=72)
for i in range(40):  # tua thảm
    a = 2 * pi * i / 40
    lite((2.14 * cos(a), .12 + 2.14 * sin(a), .02), (.05, .022, .015), CRD, bev=0, R=rot(0, 0, math.degrees(a)))
lathe([(1.36, .03), (1.38, .06), (1.36, .14), (1.30, .17), (0, .17)], (0, 0, 0), YEL, "Shiny", 64)

# ---------- thân máy ----------
node("may", (0, 0, .17), "goc")
lathe([(1.16, .17), (1.22, .20), (1.22, .28), (1.10, .36), (.98, .46), (.95, .62), (1.00, .78), (1.12, .88), (1.22, .92), (1.26, .98), (1.26, 1.06), (1.18, FZ), (0, FZ)],
      (0, 0, 0), [YEL, YEL, YEL, HOT, HOT, HOT, HOT, HOT, CRD, CRD, CRD, C("FFD9E6"), C("FFE9F1")], "Shiny", 64)
ring((0, 0, .90), 1.17, .035, GOLD, "Gold", None, 64, 8)
# cửa nhả banh
lathe([(.33, 0), (.35, .05), (.32, .10), (.27, .10), (.25, .02), (0, .02)], (0, -.94, .60), [GOLD, GOLD, GOLD, C("7B2348"), C("4E1530"), C("4E1530")], "Shiny", 36, FRONT)
# sao dán hai bên
for s in (-1, 1):
    a = rad(38 * s)
    slab(star(.13), (1.0 * sin(a), -1.0 * cos(a), .62), .06, YEL, "Shiny", R=rot(0, 0, 38 * s))
# vòng cổ kính
ring((0, 0, FZ + .02), math.sqrt(R * R - (CZ - FZ) ** 2) + .03, .045, WHT, "Shiny", None, 64, 10)
for k, nm in enumerate(("bulb_a", "bulb_b")):
    node(nm, (0, 0, 1.02), "may")
    for i in range(12):
        a = pi * (2 * i + k) / 12 + pi / 24
        ball((1.27 * sin(a), -1.27 * cos(a), 1.02), .052, C("FFF3C4"), "Shiny", 10)["ao"] = False
# núm vặn
node("knob", (.0, -1.05, .60), "may")
KN = V(.70, -.76, .62)
NODES["knob"][0]["w"] = tuple(KN)
NODES["knob"][0].location = KN - V(0, 0, .17)
KR = rot(90, 0, 42)
lathe([(.17, 0), (.18, .04), (.15, .09), (0, .10)], KN, GOLD, "Gold", 28, KR)
box(KN + KR @ V(0, 0, .13), (.15, .045, .04), WHT, "Shiny", bev=.03, R=KR)

# ---------- chuông kính ----------
node("kinh", (0, 0, CZ), "may")
t0, t1 = math.acos((CZ - FZ) / R), pi - math.asin(.44 / R)
v, f = [], []
A = np.linspace(t0, t1, 30)
S = 64
v = [(R * sin(t) * cos(2 * pi * j / S), R * sin(t) * sin(2 * pi * j / S), CZ - R * cos(t)) for t in A for j in range(S)]
mesh(v, grid(len(A), S), WHT, "Glass", closed=False, ao=False)
TOP = CZ - R * cos(t1)
node("vien", (0, 0, TOP), "may")
ring((0, 0, TOP), .45, .055, GOLD, "Gold", None, 44, 10)

# ---------- nắp ----------
node("lid", (0, .50, TOP + .02), "may")
lathe([(.47, 0), (.53, .03), (.52, .09), (.40, .20), (.18, .28), (0, .30)], (0, 0, TOP + .02), [HOT, HOT, HOT, HOT, HOTD, HOTD], "Shiny", 44)
ring((0, 0, TOP + .06), .52, .03, YEL, "Shiny", None, 44, 8)
ball((0, 0, TOP + .38), .12, GOLD, "Gold", 16)

exec(SRC[SRC.index("# ================= bóng khe"):])
