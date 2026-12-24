# Vòng quay và lớp học cho trò 1. Chạy: blender -b --python-exit-code 1 -P build.py -- <file .glb>
# Dùng chung bộ công cụ và bảng màu với bản đồ (../ban-do/build_map.py).
# Nút có tên để web điều khiển: spin (mâm quay), pointer (kim), bulb_a / bulb_b (đèn), medal, cannon_l / cannon_r, plane_1 / plane_2.
import os
SRC = open(os.path.join(os.path.dirname(os.path.abspath(__file__)), "..", "ban-do", "build_map.py"), encoding="utf-8").read()
exec(SRC[:SRC.index("# ================= KHU 1")])

H, RW = 1.95, 1.30  # độ cao tâm mâm, bán kính mâm


def clover(c, s, R=np.eye(3), col=C("2F9E57")):
    c = V(*c)
    for i in range(4):
        a = pi / 4 + i * pi / 2
        ball(c + R @ V(.52 * s * cos(a), 0, .52 * s * sin(a)), (.50 * s, .13 * s, .50 * s), col, "Shiny", 12, R)
    tube([c + R @ V(0, 0, -.1 * s), c + R @ V(.10 * s, 0, -.75 * s), c + R @ V(.38 * s, 0, -1.2 * s)], .10 * s, C("23804A"), "Shiny", 8, 4)


def disc(c, r, th, col, mat="Gold", R=None, seg=40):
    lathe([(r * .96, 0), (r, th * .3), (r, th * .7), (r * .96, th), (r * .82, th), (r * .80, th * .82), (0, th * .82)], c, col, mat, seg, FRONT if R is None else R)


# nút gốc: vị trí của các nút con chỉ được giữ khi có cha
node("goc")

# ---------- lớp học ----------
node("room", (0, 0, 0), "goc")
WALL, WAIN = C("FFE7B4"), C("FFB267")
box((0, 2.5, 3.2), (9, .1, 3.4), WALL, bev=0).__setitem__("ao", False)
box((0, 2.36, .55), (9, .06, .55), WAIN, bev=.03).__setitem__("ao", False)
box((0, 2.30, 1.14), (9, .10, .06), WHT, bev=.03).__setitem__("ao", False)
for i in range(18):
    box((-8.5 + i, -.6, -.06), (.49, 3.2, .06), [C("EDBE7C"), C("E6B26B"), C("F2C88B")][i % 3], bev=.02).__setitem__("ao", False)
# bảng xanh
BX, BZ = 3.1, 2.75
box((0, 2.28, BZ), (BX, .06, 1.42), C("2C7A5A"), bev=.02)
for s in (-1, 1):
    box((s * BX, 2.22, BZ), (.10, .12, 1.52), WOOD, bev=.04)
    box((0, 2.22, BZ + s * 1.44), (BX + .1, .12, .10), WOOD, bev=.04)
box((0, 2.05, BZ - 1.50), (BX - .5, .16, .04), WOOD_D, bev=.02)
for x, c in ((-1.9, WHT), (-1.6, PNK), (1.8, YEL)):
    box((x, 1.98, BZ - 1.43), (.10, .025, .025), c, bev=.01)
CH = C("F4FFF8")
yb = 2.20
def chalk(P, col=CH, r=.022):
    tube([(x, yb, z) for x, z in P], r, col, m=6, sub=2)
for g in range(2):  # vạch đếm
    for i in range(4):
        chalk([(-2.75 + g * .72 + i * .13, 3.55), (-2.74 + g * .72 + i * .13, 3.98)])
    if g == 0:
        chalk([(-2.86, 3.60), (-2.24, 3.93)], YEL)
chalk([(-2.8, 2.55), (-2.8, 1.75), (-1.7, 1.75)], r=.018)
for i, (h, c) in enumerate(((.55, RED), (.30, YEL), (.70, C("8BE07A")))):  # biểu đồ cột
    box((-2.58 + i * .30, yb, 1.77 + h / 2), (.10, .02, h / 2), c, bev=.01)
sx, sz = 2.35, 3.65  # mặt trời cười
chalk([(sx + .24 * cos(a), sz + .24 * sin(a)) for a in np.linspace(0, 2 * pi, 17)], YEL)
for a in np.linspace(0, 2 * pi, 9)[:-1]:
    chalk([(sx + .33 * cos(a), sz + .33 * sin(a)), (sx + .46 * cos(a), sz + .46 * sin(a))], YEL)
chalk([(sx + .12 * cos(a), sz + .02 + .12 * sin(a)) for a in np.linspace(pi * 1.15, pi * 1.85, 6)], r=.016)
for s in (-1, 1):
    ball((sx + s * .08, yb, sz + .07), .022, CH, n=6)
fx, fz = 2.35, 1.95  # hoa
for i in range(5):
    a = pi / 2 + i * 2 * pi / 5
    chalk([(fx + .13 * cos(a) + .10 * cos(b), fz + .35 + .13 * sin(a) + .10 * sin(b)) for b in np.linspace(0, 2 * pi, 10)], PNK, .016)
chalk([(fx, fz + .14), (fx + .02, fz - .22)], C("8BE07A"))
# dây cờ
for x0, x1, zt in ((-5.6, 0, 5.0), (0, 5.6, 5.0)):
    P = [(x0 + (x1 - x0) * t, 2.0, zt - .55 * 4 * t * (1 - t)) for t in np.linspace(0, 1, 13)]
    tube(P, .018, WHT, m=6, sub=2)
    for i in range(12):
        a, b = V(*P[i]), V(*P[i + 1])
        m = (a + b) / 2
        slab([(-.19, 0), (.19, 0), (0, -.42)], m + V(0, -.02, 0), .03, [RED, YEL, GRN, BLU, PNK, PUR][i % 6], R=rot(0, -math.degrees(math.atan2(b[2] - a[2], b[0] - a[0])), 0))
# chồng sách, địa cầu
for i, (c, w, r) in enumerate(((BLU, .62, 4), (ORG, .56, -7), (PUR, .50, 9))):
    z = .11 + i * .215
    R = rot(0, 0, r)
    c0 = V(-3.0, .75, z)
    box(c0 + R @ V(0, 0, 0), (w, .40, .10), c, bev=.03, R=R)
    box(c0 + R @ V(.03, -.03, 0), (w - .02, .385, .075), WHT, bev=.01, R=R)
lathe([(.24, 0), (.24, .04), (.05, .08), (.04, .22), (0, .22)], (-3.0, .75, .64), GOLD, "Gold", 24)
ball((-3.0, .75, 1.20), .34, lambda p: np.where((np.sin(p[:, 0] * 9 + 1) + np.sin(p[:, 2] * 11 + p[:, 1] * 6) > .55)[:, None], LEAF, BLU), "Shiny", 26)
ring((-3.0, .75, 1.20), .40, .022, GOLD, "Gold", rot(90, 0, 25), 32, 8)
# cốc bút khổng lồ
cx, cy = 3.05, .85
lathe([(.44, 0), (.46, .05), (.50, .85), (.53, .90), (.47, .90), (.44, .10), (0, .10)], (cx, cy, 0), [PNK, PNK, PNK, WHT, WHT, C("C45A80"), C("C45A80")], "Shiny", 32)
for x, y, c, ln, rx, ry in ((-.18, .05, YEL, 1.75, 4, -9), (.16, .10, BLU, 1.95, 3, 8), (.02, -.14, GRN, 1.55, -5, 1)):
    R = rot(rx, ry, 0)
    lathe([(.10, .1), (.10, ln), (.03, ln + .19), (0, ln + .25)], (cx + x, cy + y, 0), [c, c, C("F6D9A8"), c], seg=6, R=R)
# táo và viên phấn trên sàn
sculpt(lambda p: smax(ell(p, (-2.05, -.55, .23), (.25, .25, .23)), -ell(p, (-2.05, -.55, .50), (.10, .10, .10)), .10), (-2.4, -.9, -.05), (-1.7, -.2, .6), .018, 1500, RED, "Shiny")
tube([(-2.05, -.55, .40), (-2.04, -.55, .50), (-1.99, -.55, .57)], .016, WOOD_D, m=6)
ball((-1.92, -.55, .54), (.09, .03, .045), LEAF, n=8, R=rot(0, 20, 0))

# ---------- chân vòng quay ----------
node("stand", (0, 0, 0), "goc")
lathe([(1.90, 0), (1.92, .05), (1.86, .13), (1.74, .16), (1.72, .17), (0, .17)], (0, .15, 0), [ORG, ORG, ORG, ORG, C("FFF1D6"), C("FFF1D6")], seg=64)
for i in range(24):
    a = 2 * pi * i / 24
    ball((1.89 * cos(a), .15 + 1.89 * sin(a), .085), .045, [WHT, YEL][i % 2], "Shiny", 8)
box((0, .42, .30), (.95, .34, .14), PUR, bev=.07)
for s in (-1, 1):
    tube([(s * .82, .46, .3), (s * .46, .40, 1.15), (0, .34, H)], .10, C("7E4FD0"), "Shiny", 14, 5)
    ball((s * .82, .46, .46), .15, GOLD, "Gold", 12)
lathe([(.24, 0), (.24, .20), (0, .20)], (0, .36, H), C("7E4FD0"), "Shiny", 24, FRONT)
# vành ngoài đứng yên
R0 = RW + .15
v = []
prof = [(RW + .02, -.10), (RW + .05, -.17), (R0 + .10, -.17), (R0 + .15, -.10), (R0 + .15, .12), (R0 + .08, .17), (RW + .02, .17)]
SEG = 72
v = [(r * cos(2 * pi * j / SEG), y, H + r * sin(2 * pi * j / SEG)) for r, y in prof for j in range(SEG)]
n = len(prof)
f = grid(n, SEG) + [((n - 1) * SEG + j, (n - 1) * SEG + (j + 1) % SEG, (j + 1) % SEG, j) for j in range(SEG)]
mesh(v, f, C("8F5BE0"), "Shiny")
ring((0, -.16, H), RW + .035, .028, GOLD, "Gold", FRONT, 72, 8)
ring((0, -.16, H), R0 + .115, .028, GOLD, "Gold", FRONT, 72, 8)
for k, nm in enumerate(("bulb_a", "bulb_b")):
    node(nm, (0, 0, H), "stand")
    for i in range(12):
        a = pi * (2 * i + k) / 12 + pi / 24
        ball(((RW + .125) * sin(a), -.19, H + (RW + .125) * cos(a)), .055, C("FFF3C4"), "Shiny", 10)["ao"] = False

# ---------- mâm quay ----------
node("spin", (0, 0, H), "goc")
SEGC = [C("F23B4B"), C("FFC928"), C("2FB563")]
DEEP = [C("C81F36"), C("F0A20E"), C("1C8E49")]
for k in range(6):
    a0, a1 = 60 * k, 60 * k + 60
    rs = [.30, .55, .85, 1.12, RW]
    A = np.linspace(rad(a0), rad(a1), 15)
    v = [(r * sin(a), -.05, H + r * cos(a)) for r in rs for a in A]
    m = len(A)
    f = grid(len(rs), m, False)
    c0, c1 = SEGC[k % 3], DEEP[k % 3]
    mesh(v, f, lambda p, c0=c0, c1=c1: mix(c0, c1, .55 * ss(.75, 1.30, np.hypot(p[:, 0], p[:, 2] - H))), "Shiny", closed=False, smooth=False, ao=False)
    tube([(.28 * sin(rad(a0)), -.055, H + .28 * cos(rad(a0))), (RW * sin(rad(a0)), -.055, H + RW * cos(rad(a0)))], .020, WHT, "Shiny", 8, 1)
    if k != 1:  # chấm sáng trang trí
        for r, rr in ((1.02, .070), (.74, .048)):
            am = rad(a0 + 30)
            ball((r * sin(am), -.052, H + r * cos(am)), (rr, .012, rr), WHT, "Soft", 10)["ao"] = False
lathe([(RW, 0), (RW, .10), (0, .10)], (0, .06, H), C("FFF1D6"), seg=60, R=FRONT)
# ô may mắn: ô vàng thứ hai, có đồng cỏ bốn lá
am = rad(90)
P0 = V(.82 * sin(am), -.05, H + .82 * cos(am))
Rm = rot(0, 90, 0)  # đỉnh cỏ quay ra vành để khi kim chỉ vào thì cỏ đứng thẳng
disc(P0, .335, .06, WHT, "Shiny")
disc(P0 + V(0, -.035, 0), .285, .05, GOLD, "Gold")
clover(P0 + V(0, -.10, 0), .165, Rm)
for i in range(6):  # chốt
    a = rad(60 * i)
    ball(((RW - .06) * sin(a), -.10, H + (RW - .06) * cos(a)), .042, WHT, "Shiny", 8)
lathe([(.32, 0), (.34, .03), (.32, .08), (.22, .13), (.20, .15), (0, .16)], (0, -.05, H), [GOLD, GOLD, GOLD, GOLD, RED, RED], "Shiny", 36, FRONT)
slab(star(.13), (0, -.225, H), .04, WHT, "Shiny")

# ---------- kim ----------
PZ = H + RW + .32
node("pointer", (0, -.24, PZ), "goc")
slab([(-.17, .10), (-.12, .19), (.12, .19), (.17, .10), (.03, -.40), (-.03, -.40)], (0, -.24, PZ), .11, C("FF3D55"), "Shiny")
disc((0, -.29, PZ + .06), .10, .05, GOLD, "Gold", seg=24)

# ---------- huy chương ----------
node("medal", (0, 0, 0), "goc")
for s in (-1, 1):
    slab([(s * .05, .30), (s * .30, .85), (s * .62, .85), (s * .30, .22)], (0, .02, 0), .05, C("E3364A"))
    slab([(s * .12, .30), (s * .40, .852), (s * .52, .852), (s * .22, .25)], (0, .012, 0), .05, C("FF8D99"))
disc((0, .06, 0), .50, .13, GOLD, "Gold", seg=52)
disc((0, .06, 0), .50, .13, GOLD, "Gold", rot(-90, 0, 0), 52)
clover((0, -.07, .05), .25)

# ---------- pháo giấy ----------
for s, nm in ((-1, "cannon_l"), (1, "cannon_r")):
    b = V(s * 1.62, -.95, .10)
    node(nm, tuple(b), "goc")
    lathe([(.11, 0), (.13, .03), (.23, .54), (.25, .57), (.19, .57), (.16, .40), (0, .40)], b, [BLU, BLU, YEL, WHT, WHT, C("E0A01E"), C("E0A01E")], "Shiny", 28, rot(14, s * 24, 0))

# ---------- máy bay giấy ----------
for nm, p, c, k in (("plane_1", (-3.9, .9, 3.7), WHT, 1), ("plane_2", (3.8, .7, 4.1), C("BFE6FF"), -1)):
    node(nm, p, "goc")
    p = V(*p)
    for s in (-1, 1):
        a, b, d = V(k * .42, 0, 0), V(-k * .32, s * .30, .07), V(-k * .30, 0, 0)
        mesh([p + a, p + b, p + d, p + a + V(0, 0, -.014), p + b + V(0, 0, -.014), p + d + V(0, 0, -.014)], [(0, 1, 2), (3, 5, 4), (0, 3, 4, 1), (1, 4, 5, 2), (2, 5, 3, 0)], c, smooth=False, ao=False)
    mesh([p + V(k * .42, -.008, 0), p + V(-k * .30, -.008, 0), p + V(-k * .30, -.008, -.17), p + V(k * .42, .008, 0), p + V(-k * .30, .008, 0), p + V(-k * .30, .008, -.17)], [(0, 1, 2), (3, 5, 4), (0, 3, 4, 1), (1, 4, 5, 2), (2, 5, 3, 0)], c * .82, smooth=False, ao=False)

exec(SRC[SRC.index("# ================= bóng khe"):])
