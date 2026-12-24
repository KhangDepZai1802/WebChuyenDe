# Model cho trang chủ: chữ bong bóng, đồ hội chợ, đồ lớp học.
# Chạy: blender -b --python-exit-code 1 -P build.py -- <file .glb>
# Cùng cách dựng, màu và bóng khe với bản đồ (design/ban-do/build_map.py).
import os
HERE = os.path.dirname(os.path.abspath(__file__))
KIT = open(os.path.join(HERE, "../ban-do/build_map.py"), encoding="utf8").read()
exec(KIT.split("# ================= KHU 1")[0])

CANDY = [C(h) for h in ("FF4B5C", "FFCB1F", "22B573", "2E8BF0", "9A5BE8", "FF6FAE", "FF7F2A")]
DEEP = [C(h) for h in ("D81E45", "FFAA00", "0E8F63", "1B62D6", "6C35C9", "E23F8C", "E85A10")]

# ================= chữ =================
Z = np.load(os.path.join(HERE, "chu.npz"))
PX = int(Z["PX"])


def glyph(d):
    def look(p):
        u, v = np.clip(p[:, 0] * PX + .6 * PX, 0, d.shape[1] - 2), np.clip(2.7 * PX - p[:, 2] * PX, 0, d.shape[0] - 2)
        i, j, a, b = u.astype(int), v.astype(int), u % 1, v % 1
        return (d[j, i] * (1 - a) + d[j, i + 1] * a) * (1 - b) + (d[j + 1, i] * (1 - a) + d[j + 1, i + 1] * a) * b
    return look


def puff(dd, y, R):
    """Hình phẳng (dd dương ở trong) thổi phồng thành khối bo tròn bán kính R."""
    m = np.maximum(R - dd, 0)
    return np.sqrt(y * y + m * m) - R


k = 0
for w, word in enumerate(["Xác", "suất", "thống", "kê"]):
    for i in range(len(word)):
        d, (x0, adv) = Z[f"d_{w}{i}"], Z[f"m_{w}{i}"]
        n = f"L{w}{i}"
        node(n)
        g = glyph(d)
        c, e = CANDY[k % 7], DEEP[k % 7]
        ys, xs = np.nonzero(d > 0)
        lo = (xs.min() / PX - .8, -.42, 2.5 - ys.max() / PX)
        hi = (xs.max() / PX - .4, .42, 2.9 - ys.min() / PX)
        sculpt(lambda p: puff(g(p), p[:, 1], .27), lo, hi, .034, 3000, lambda p: mix(e, c, ss(-.3, 1.0, p[:, 2])), "Shiny")
        sculpt(lambda p: puff(g(p) + .12, p[:, 1] - .17, .10), lo, hi, .04, 1300, WHT)
        o = NODES[n][0]
        o["x"], o["adv"] = float(x0), float(adv)
        k += 1

# ================= đu quay =================
node("SFerris")
lathe([(1.7, 0), (1.75, .10), (1.6, .22), (0, .22)], (0, 0, 0), [ORG, ORG, YEL, YEL], seg=40)
for y in (-.42, .42):
    for s in (-1, 1):
        tube([(s * 1.25, y * 1.3, .2), (s * .6, y * 1.1, 1.8), (0, y, 3.4)], .10, CRM, sub=3)
    slab(star(.34), (0, y * 1.25, 3.4), .10, GOLD, "Gold")
box((0, 0, .42), (.75, .5, .22), PNK, bev=.08)
node("SFerris_spin", (0, 0, 3.4), "SFerris")
for y in (-.28, .28):
    ring((0, y, 3.4), 2.55, .075, RED if y < 0 else ORG, "Shiny", FRONT, 56, 8)
    ring((0, y, 3.4), 1.5, .05, YEL, "Soft", FRONT, 40, 6)
    for i in range(8):
        a = pi * i / 4
        tube([(0, y, 3.4), (2.5 * sin(a), y, 3.4 + 2.5 * cos(a))], .045, WHT, m=6, sub=1)
        for j in range(3):
            b = a + pi / 4 * (j + .5) / 3
            ball((2.55 * sin(b), y + (-.08 if y < 0 else .08), 3.4 + 2.55 * cos(b)), .07, GOLD, "Gold", 6)
lathe([(.3, -.45), (.32, -.4), (.32, .4), (.3, .45), (0, .46)], (0, 0, 3.4), GOLD, "Gold", 20, FRONT)
for i in range(8):
    a = pi * i / 4
    p = (2.55 * sin(a), 0, 3.4 + 2.55 * cos(a))
    node(f"SFerris_g{i}", p, "SFerris_spin")
    c = CANDY[i % 7]
    o = V(*p)
    tube([o + V(0, -.3, 0), o + V(0, .3, 0)], .05, WHT, m=8, sub=1)
    lathe([(.44, -.24), (.46, -.28), (.30, -.10), (.06, .03), (0, .05)], o, c, "Shiny", 20)
    for s in (-1, 1):
        tube([o + V(s * .34, 0, -.25), o + V(s * .36, 0, -.68)], .03, WHT, m=6, sub=1)
    lathe([(.0, -1.02), (.26, -1.0), (.40, -.86), (.44, -.66), (.47, -.62), (.40, -.60), (.36, -.72), (0, -.80)], o, [c, c, c, c, WHT, WHT, c, c], "Soft", 20)

# ================= lều xiếc =================
node("STent")


def striped(prof, a_, b_, n=16):
    for q in range(n):
        A = np.linspace(2 * pi * q / n, 2 * pi * (q + 1) / n, 5)
        v = [(r * cos(a), r * sin(a), z) for r, z in prof for a in A]
        mesh(v, grid(len(prof), 5, False), a_ if q % 2 else b_, "Soft", closed=False)


striped([(1.75, 0), (1.72, .8), (1.70, 1.45)], WHT, RED)
striped([(2.0, 1.36), (2.05, 1.46), (1.5, 1.85), (.85, 2.45), (.32, 3.15), (.05, 3.75)], RED, YEL)
for q in range(16):
    a = 2 * pi * (q + .5) / 16
    ball((2.0 * cos(a), 2.0 * sin(a), 1.36), (.38, .10, .20), WHT if q % 2 else BLU, "Soft", 8, rot(0, 0, math.degrees(a) + 90))
slab([(-.55, 0), (.55, 0), (.42, .75), (0, 1.12), (-.42, .75)], (0, -1.76, 0), .10, C("7A2140"))
for s in (-1, 1):
    tube([(s * .60, -1.82, 0), (s * .5, -1.84, .7), (s * .05, -1.84, 1.2)], .09, YEL, sub=4)
ball((0, 0, 3.8), .11, GOLD, "Gold", 10)
tube([(0, 0, 3.8), (0, 0, 4.4)], .03, WHT, m=6, sub=1)
slab([(0, 4.05), (0, 4.42), (.62, 4.24)], (0, 0, 0), .05, BLU)

# ================= tách xoay =================
node("SCups")
lathe([(2.0, 0), (2.05, .12), (1.95, .24), (0, .24)], (0, 0, 0), [PUR, PUR, CRM, CRM], seg=44)
for i in range(16):
    a = 2 * pi * i / 16
    ball((2.0 * cos(a), 2.0 * sin(a), .13), .07, GOLD, "Gold", 6)
node("SCups_spin", (0, 0, .24), "SCups")
lathe([(1.7, .24), (1.7, .30), (0, .31)], (0, 0, 0), [PNK, YEL, YEL], seg=40)
lathe([(.36, .3), (.26, .8), (.30, 1.1), (.55, 1.25), (.5, 1.35), (0, 1.55)], (0, 0, 0), [WHT, WHT, YEL, RED, RED, GOLD], seg=24)
for i in range(3):
    a = 2 * pi * i / 3 + .5
    p = V(1.08 * cos(a), 1.08 * sin(a), .3)
    node(f"SCups_c{i}", tuple(p), "SCups_spin")
    c = [BLU, GRN, ORG][i]
    lathe([(.52, 0), (.55, .05), (.2, .08), (.18, .1), (.34, .16), (.48, .36), (.53, .62), (.56, .66), (.49, .64), (.42, .4), (0, .3)], p, [WHT, WHT, c, c, c, c, c, WHT, WHT, CRM, CRM], "Shiny", 26)
    tube([p + V(.50, 0, .54), p + V(.74, 0, .50), p + V(.72, 0, .28), p + V(.44, 0, .26)], .05, c, "Shiny", sub=4)

# ================= dây cờ có đèn =================
node("DBunt")
rope = [(x, 0, .95 * (x / 5) ** 2) for x in np.linspace(-5, 5, 23)]
tube(rope, .035, CRM, m=6, sub=1)
for i in range(1, 22):
    x, _, z = rope[i]
    if i % 2:
        slab([(-.30, 0), (.30, 0), (0, -.62)], (x, 0, z), .045, CANDY[(i // 2) % 7], R=rot(0, -math.degrees(math.atan(2 * .95 * x / 25)), 0))
    else:
        ball((x, 0, z - .10), .09, GOLD, "Shiny", 8)


# ================= đồ tung =================
def die(name, c, pip):
    node(name)
    sculpt(lambda p: sbox(p, (0, 0, 0), (.5, .5, .5), .17), (-.6,) * 3, (.6,) * 3, .05, 1500, c, "Shiny")
    G = {1: [(0, 0)], 2: [(-.22, -.22), (.22, .22)], 3: [(-.24, -.24), (0, 0), (.24, .24)], 4: [(a, b) for a in (-.22, .22) for b in (-.22, .22)]}
    G[5] = G[4] + [(0, 0)]
    G[6] = [(a, b) for a in (-.22, .22) for b in (-.26, 0, .26)]
    for num, R in ((1, rot(90)), (6, rot(-90)), (2, rot(0)), (5, rot(180)), (3, rot(0, 90)), (4, rot(0, -90))):
        for a, b in G[num]:
            lathe([(.105 if num > 1 else .15, 0), (.09 if num > 1 else .13, .012), (0, .014)], R @ V(a, b, .497), pip, seg=14, R=R)


die("DDieA", WHT, RED)
die("DDieB", C("FF4B5C"), WHT)
node("DCoin")
lathe([(.54, .05), (.54, .08), (.62, .08), (.66, .05), (.66, -.05), (.62, -.08), (.54, -.08), (.54, -.05)], (0, 0, 0), GOLD, "Gold", 40, FRONT)
for y in (-.06, .06):
    slab(star(.36), (0, y, 0), .05, C("FFE79A"), "Gold")
node("DStar")


def star2(p):
    x, z = p[:, 0], p[:, 2]
    t = np.abs(((np.arctan2(x, z) / (2 * pi / 5)) % 1) * 2 - 1)  # 1 ở đỉnh, 0 ở khe
    return (.34 + .26 * t ** 1.6 - np.hypot(x, z)) * .8


sculpt(lambda p: puff(star2(p), p[:, 1], .16), (-.75, -.25, -.75), (.75, .25, .75), .035, 1500, C("FFC92E"), "Shiny")

# ================= lớp học =================
OAK, OAK_D = C("E0A15C"), C("B87637")
node("KDesk")
box((0, 0, 1.0), (1.25, .55, .06), OAK, bev=.04)
box((0, .05, .78), (1.12, .42, .13), OAK_D, bev=.03)
for sx in (-1, 1):
    for sy in (-1, 1):
        tube([(sx * 1.08, sy * .42, .98), (sx * 1.12, sy * .46, 0)], .06, BLU, m=8, sub=1)
box((-.45, -.1, 1.09), (.36, .26, .035), WHT, bev=.01, R=rot(0, 0, 8))
tube([(-.2, -.35, 1.16), (.12, .02, 1.16)], .035, YEL, m=6, sub=1)
ball((.62, .05, 1.24), (.18, .18, .17), RED, "Shiny", 14)
tube([(.62, .05, 1.38), (.65, .05, 1.50)], .02, WOOD_D, m=6, sub=2)
ball((.73, .05, 1.47), (.09, .03, .05), GRN, "Soft", 8, rot(0, -20, 0))
node("KBooks")
for i, (c, w_, a) in enumerate(((BLU, .74, 4), (RED, .66, -7), (YEL, .70, 10), (GRN, .56, -4))):
    z = .13 + i * .255
    box((0, 0, z), (w_, .5, .12), c, bev=.05, R=rot(0, 0, a))
    box((.03, -.02, z), (w_ - .02, .50, .085), CRM, bev=.01, R=rot(0, 0, a))
node("KGlobe")
lathe([(.46, 0), (.48, .06), (.34, .13), (.09, .17), (.07, .42), (0, .44)], (0, 0, 0), OAK_D, seg=26)
ring((0, 0, 1.12), .78, .05, GOLD, "Gold", rot(90, 0, 20), 40, 8)
node("KGlobe_spin", (0, 0, 1.12), "KGlobe")


def earth(p):
    q = p - V(0, 0, 1.12)
    s = np.sin(q[:, 0] * 5.2 + 1.1) * np.cos(q[:, 2] * 4.1 + .4) + np.sin(q[:, 1] * 6.1 - q[:, 2] * 3.2) * .8
    return mix(C("3FA9F5"), C("6CD15A"), ss(.38, .52, s))


ball((0, 0, 1.12), .68, earth, "Shiny", 44)
node("KClock")
lathe([(.62, -.18), (.68, -.12), (.68, .12), (.62, .18), (.55, .18), (.54, .14), (0, .14)], (0, 0, .86), [RED] * 5 + [WHT] * 2, "Shiny", 36, FRONT)
for s in (-1, 1):
    ball((s * .42, 0, 1.50), (.24, .20, .18), YEL, "Shiny", 12, rot(0, s * 32, 0))
    tube([(s * .34, 0, .38), (s * .46, 0, .02)], .07, RED, m=8, sub=1)
tube([(-.16, 0, 1.55), (0, 0, 1.72), (.16, 0, 1.55)], .04, WHT, sub=4)
for i in range(12):
    a = pi * i / 6
    ball((.44 * sin(a), -.15, .86 + .44 * cos(a)), .045 if i % 3 else .065, NAVY, "Soft", 6)
eyes((0, -.15, .92), .17, .055)
tube([(-.10, -.16, .72), (0, -.17, .67), (.10, -.16, .72)], .022, NAVY, sub=4)
node("KCup")
lathe([(.34, 0), (.36, .04), (.40, .74), (.42, .78), (.36, .78), (.33, .2), (0, .2)], (0, 0, 0), [PNK, PNK, PNK, WHT, WHT, C("C2497A"), C("C2497A")], "Shiny", 26)
for c, x, y, a, b in ((YEL, -.14, .05, 0, -9), (BLU, .12, .08, 6, 8), (GRN, .02, -.12, -8, 2), (ORG, .2, -.06, -5, 14)):
    lathe([(.07, 0), (.07, 1.0), (.025, 1.17), (0, 1.22)], (x * .6, y * .6, .25), [c, c, CRM, NAVY], seg=8, R=rot(a, b, 0))
node("KBag")
sculpt(lambda p: smin(sbox(p, (0, 0, .72), (.62, .32, .68), .26), sbox(p, (0, -.34, .46), (.44, .16, .32), .13), .06), (-.8, -.7, -.1), (.8, .5, 1.6), .05, 2600,
       lambda p: np.where((p[:, 1] < -.33)[:, None], C("FFC52E"), C("2E8BF0")))
tube([(-.16, 0, 1.36), (-.14, 0, 1.58), (.14, 0, 1.58), (.16, 0, 1.36)], .05, RED, sub=4)
tube([(-.30, -.505, .62), (0, -.515, .63), (.30, -.505, .62)], .022, WHT, m=6, sub=3)
slab(star(.12), (0, -.52, .40), .05, WHT)
node("KAbacus")
for s in (-1, 1):
    box((s * .98, 0, .80), (.08, .12, .80), OAK_D, bev=.04)
for z in (.08, 1.54):
    box((0, 0, z), (1.06, .13, .08), OAK, bev=.04)
for r in range(4):
    z = .36 + r * .32
    tube([(-.95, 0, z), (.95, 0, z)], .022, WHT, m=6, sub=1)
    for b in range(6):
        ball((-.80 + b * .185 + (.5 if b >= 5 - r else 0), 0, z), (.085, .14, .14), CANDY[(r * 2) % 7], "Shiny", 9)
node("KPlane")
v = [(0, -1.0, 0), (.72, .62, .16), (.10, .62, .10), (0, .62, -.26), (-.10, .62, .10), (-.72, .62, .16)]
mesh(v, [(0, 1, 2), (0, 2, 3), (0, 3, 4), (0, 4, 5)], lambda p: np.array([WHT, WHT, C("CFE6FA"), C("B9D7F2"), C("CFE6FA"), WHT]), closed=False, smooth=False, ao=False)
node("KRuler")
box((0, 0, 1.1), (.20, .045, 1.1), YEL, bev=.03)
for i in range(11):
    box((-.12 + (.03 if i % 5 == 0 else 0), -.05, .10 + i * .2), (.07 if i % 5 == 0 else .045, .008, .012), NAVY, bev=0)

# ================= cây cỏ =================
node("DFlower")
for i in range(6):
    a = pi * i / 3
    ball((.16 * cos(a), -.03, .42 + .16 * sin(a)), (.11, .05, .11), WHT, "Soft", 8)
ball((0, -.06, .42), (.10, .07, .10), YEL, "Soft", 8)
tube([(0, 0, 0), (.02, 0, .2), (0, 0, .42)], .025, LEAF_D, m=6, sub=2)
node("DGrass")
for i in range(5):
    a = 2.4 * i
    lathe([(.05, 0), (.045, .16), (0, .42)], (.09 * cos(a), .09 * sin(a), 0), [LEAF_D, LEAF, LEAF], seg=6, R=rot(18 * sin(a), 18 * cos(a), 0))

exec(KIT.split("# ================= bóng khe nướng vào màu, gộp khối =================")[1].replace('if n[0] == "S" else n', 'if n[0] == "S" or n[:2] == "KG" else n').replace("export_animations=False", "export_animations=False, export_extras=True"))
