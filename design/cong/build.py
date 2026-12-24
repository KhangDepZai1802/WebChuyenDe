# Cổng hội chợ cho trang đăng nhập: cổng, hai cánh cửa, chữ "Hội Chợ Toán Học", vòng quay trên nóc, rào, thảm, bóng bay.
# Chạy: blender -b --python-exit-code 1 -P build.py -- <file .glb>
# Khuôn chữ chu.npz: python ../trang-chu/chu.py chu.npz Hội Chợ Toán Học (đứng trong ../trang-chu)
import os
HERE = os.path.dirname(os.path.abspath(__file__))
KIT = open(os.path.join(HERE, "../ban-do/build_map.py"), encoding="utf8").read()
HOME = open(os.path.join(HERE, "../trang-chu/build.py"), encoding="utf8").read()
exec(KIT.split("# ================= KHU 1")[0])
exec("CANDY" + HOME.split("\nCANDY", 1)[1].split("# ================= hết phần chữ")[0])
letters(["Hội", "Chợ", "Toán", "Học"])

VIO, VIO_D, MINT, MINT_D = C("6B45DA"), C("4D2BB4"), C("22B8AE"), C("138C8A")


def wall(prof, a_, b_, c, n=12):
    """Khối tròn xoay sọc dọc hai màu."""
    for q in range(n):
        A = np.linspace(2 * pi * q / n, 2 * pi * (q + 1) / n, 5)
        mesh([(c[0] + r * cos(a), c[1] + r * sin(a), z) for r, z in prof for a in A], grid(len(prof), 5, False), a_ if q % 2 else b_, "Soft", closed=False)


def frame(hw, hh, r, n):
    """n điểm cách đều trên viền chữ nhật bo góc."""
    P = []
    for cx, cz, a0 in ((hw - r, hh - r, 0), (r - hw, hh - r, 90), (r - hw, r - hh, 180), (hw - r, r - hh, 270)):
        P += [(cx + r * cos(rad(a0 + a)), cz + r * sin(rad(a0 + a))) for a in np.linspace(0, 90, 14)]
    P = np.array(P + P[:1])
    s = np.r_[0, np.cumsum(np.linalg.norm(np.diff(P, axis=0), axis=1))]
    t = np.linspace(0, s[-1], n, endpoint=False)
    return np.c_[np.interp(t, s, P[:, 0]), np.interp(t, s, P[:, 1])]


# ================= cổng =================
node("GGate")
bulbs = []
for s in (-1, 1):
    x = s * 3.95
    lathe([(1.10, 0), (1.14, .12), (1.10, .30), (.96, .36), (.96, .52), (.80, .60)], (x, 0, 0), [VIO_D, VIO, VIO, GOLD, GOLD, GOLD], seg=32)
    wall([(.80, .5), (.78, 4), (.78, 8.1)], WHT, RED, (x, 0))
    lathe([(.82, 0), (.98, .10), (1.02, .24), (.98, .36), (.80, .40)], (x, 0, 8.0), GOLD, "Gold", 32)
    wall([(1.16, 8.34), (1.20, 8.44), (.80, 9.0), (.36, 9.75), (.05, 10.35)], BLU if s < 0 else ORG, YEL, (x, 0))
    for q in range(12):
        a = 2 * pi * (q + .5) / 12
        ball((x + 1.17 * cos(a), 1.17 * sin(a), 8.34), (.29, .09, .17), WHT if q % 2 else PNK, "Soft", 8, rot(0, 0, math.degrees(a) + 90))
    ball((x, 0, 10.42), .15, GOLD, "Gold", 12)
    tube([(x, 0, 10.4), (x, 0, 11.2)], .035, WHT, m=6, sub=1)
    slab([(0, -.24), (0, .24), (.8, 0)], (x, 0, 10.95), .05, RED if s < 0 else GRN)
    for z in np.arange(.95, 4.4, .56):
        bulbs.append((x, -.86, z))
    box((s * 2.86, -.05, 2.25), (.24, .34, 2.25), YEL, bev=.08)
# biển tên: tấm tím viền vàng, có chỗ gắn bóng đèn
sculpt(lambda p: sbox(p, (0, -1.0, 6.42), (4.35, .30, 1.98), .55), (-4.6, -1.5, 4.2), (4.6, -.5, 8.7), .06, 5200,
       lambda p: mix(VIO, VIO_D, ss(3.2, 0, np.hypot(p[:, 0] * .7, (p[:, 2] - 6.42) * 1.5))), "Soft")
fr = frame(4.16, 1.80, .55, 46)
tube([(x, -1.24, 6.42 + z) for x, z in fr], .20, YEL, "Shiny", m=10, sub=2, close=True)
bulbs += [(x, -1.45, 6.42 + z) for x, z in frame(4.16, 1.80, .55, 44)]
for i in range(9):  # diềm vải dưới biển
    x = (i - 4) * .62
    slab([(-.31, .28)] + [(-.31 * cos(pi * k / 8), -.34 * sin(pi * k / 8)) for k in range(9)] + [(.31, .28)], (x, -.62, 4.32), .10, RED if i % 2 else WHT)
box((0, -.45, 4.55), (2.95, .30, .16), YEL, bev=.06)
o = NODES["GGate"][0]
o["bulbs"] = [float(round(v, 3)) for p in bulbs for v in p]

# ================= hai cánh cửa =================
def sign(k, x, z):
    lathe([(.56, 0), (.62, .03), (.62, .10), (.54, .13), (0, .13)], (x, -.10, z), [WHT] * 5, "Soft", 32, FRONT)
    c = [RED, BLU, ORG, PUR][k]
    bar = lambda a: box((x, -.27, z), (.34, .06, .095), c, "Shiny", .05, rot(0, a, 0))
    if k in (0, 1):
        bar(0 if k == 0 else 45), bar(90 if k == 0 else -45)
    else:
        bar(0)
        if k == 3:
            for d in (-.27, .27):
                ball((x, -.27, z + d), .10, c, "Shiny", 10)


for s, n in ((-1, "GDoorL"), (1, "GDoorR")):
    node(n, (s * 2.62, 0, 0))
    m = s * 1.32
    box((m, 0, 2.12), (1.285, .10, 2.05), MINT, bev=.05)
    for z in (.20, 2.12, 4.02):
        box((m, -.06, z), (1.285, .10, .15), MINT_D, bev=.05)
    for x in (s * 2.50, s * .15):
        box((x, -.06, 2.12), (.13, .10, 2.05), MINT_D, bev=.05)
    sign(0 if s < 0 else 2, m, 3.08)
    sign(1 if s < 0 else 3, m, 1.16)
    ball((s * .16, -.25, 2.12), .15, GOLD, "Gold", 14)

# ================= vòng quay trên nóc =================
node("GWheel")
for i in range(8):
    A = np.linspace(2 * pi * i / 8, 2 * pi * (i + 1) / 8, 9)
    v = [(0, y, 0) for y in (-.12, .12)] + [(1.62 * cos(a), y, 1.62 * sin(a)) for y in (-.12, .12) for a in A]
    mesh(v, [(0, 2 + j, 3 + j) for j in range(8)] + [(1, 11 + j, 12 + j) for j in range(8)], [RED, YEL, GRN, BLU, PNK, ORG, PUR, WHT][i], "Soft", closed=False, smooth=False)
ring((0, 0, 0), 1.64, .17, GOLD, "Gold", FRONT, 48, 10)
for i in range(8):
    a = 2 * pi * (i + .5) / 8
    slab(star(.22), (1.02 * cos(a), -.15, 1.02 * sin(a)), .05, WHT if i != 7 else RED)
lathe([(.42, 0), (.44, .08), (.30, .22), (0, .26)], (0, -.10, 0), RED, "Shiny", 28, FRONT)
slab(star(.24), (0, -.38, 0), .08, GOLD, "Gold")

# ================= rào, thảm, bóng bay =================
node("GFence")
for z in (.42, .98):
    box((3.2, .06, z), (3.2, .05, .08), WHT, bev=.03)
for i in range(11):
    slab([(-.2, 0), (.2, 0), (.2, 1.2), (0, 1.5), (-.2, 1.2)], (.3 + i * .58, 0, .02), .12, CANDY[(i * 2) % 7])
node("GCarpet")
box((0, -5, .035), (1.55, 5, .035), RED, bev=.02)
for s in (-1, 1):
    box((s * 1.40, -5, .05), (.10, 5, .04), YEL, bev=.02)
node("GBalloon")
sculpt(lambda p: np.linalg.norm(p * np.c_[np.ones(len(p)), np.ones(len(p)), np.where(p[:, 2] < 0, .74, .95)], axis=1) - .5,
       (-.6, -.6, -.8), (.6, .6, .65), .05, 900, WHT, "Shiny")
lathe([(.02, .06), (.09, 0), (0, .02)], (0, 0, -.74), WHT, "Shiny", 10)

exec(KIT.split("# ================= bóng khe nướng vào màu, gộp khối =================")[1].replace("export_animations=False", "export_animations=False, export_extras=True"))
