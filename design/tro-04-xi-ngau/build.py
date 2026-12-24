# Góc khoa học của lớp học, bệ phóng và sáu bình phép cho trò 4. Chạy: blender -b --python-exit-code 1 -P build.py -- <file .glb>
# Nút để web điều khiển: be (bệ phóng; con lo_xo co giãn, dia lên xuống, bulb_a / bulb_b), xi (xí ngầu), xi_la (xí ngầu dấu hỏi, cùng cỡ),
# buc (bục đặt bình em chọn), b1..b6 (bình; con bN_kinh là vỏ kính, bN_nuoc là nước), ht1..ht5 (hành tinh treo, gốc ở trần), sao (sao trên tranh), medal, cannon_l / cannon_r.
import os
HERE = os.path.dirname(os.path.abspath(__file__))
exec(open(os.path.join(HERE, "..", "chung", "lop_hoc.py"), encoding="utf-8").read().replace("__file__", 'os.path.join(HERE, "..", "chung", "x")'))
room()
DEEP, INDI, LILAC = C("232B6B"), C("3A3F9E"), C("B79BF2")
# ================= tranh bầu trời đêm =================
PX, PZ, PW, PH = -.35, 2.72, 2.95, 1.13
box((PX, 2.33, PZ), (PW + .10, .05, PH + .10), WOOD, bev=.05)
mesh([(PX - PW, 2.27, PZ - PH), (PX + PW, 2.27, PZ - PH), (PX + PW, 2.27, PZ + PH), (PX - PW, 2.27, PZ + PH)], [(0, 1, 2, 3)], lambda p: mix(C("5B4FC0"), DEEP, ss(PZ - PH, PZ + PH * .6, p[:, 2])), closed=False, ao=False)
q = [(cos(a) * .36, sin(a) * .36) for a in np.linspace(rad(-65), rad(245), 26)] + [(cos(a) * .30 + .17, sin(a) * .30 + .10) for a in np.linspace(rad(215), rad(-35), 22)]
ball((PX - 2.05, 2.25, PZ + .45), (.40, .03, .40), C("FFE9A8"), n=20)
ball((PX - 1.90, 2.23, PZ + .55), (.33, .03, .33), DEEP * 1.15, n=20)
for P in ([(-1.2, .75), (-.75, .52), (-.35, .70), (.02, .42), (.42, .55)], [(1.05, .10), (1.35, .55), (1.80, .72), (2.2, .45), (2.05, .02), (1.55, -.05), (1.05, .10)]):
    pts = [(PX + a, 2.255, PZ + b) for a, b in P]
    for a, b in zip(pts, pts[1:]):
        tube([a, b], .010, LILAC, m=5, sub=1)["ao"] = False
    for a in pts:
        ball(a, (.045, .02, .045), C("FFF6CF"), "Shiny", 8)["ao"] = False
ball((PX + .55, 2.24, PZ - .15), (.24, .05, .24), C("FF9DB8"), n=16)
ring((PX + .55, 2.22, PZ - .15), .36, .022, C("FFE0A3"), "Soft", rot(76, 14, 0), 32, 6)
node("sao", (PX, 2.24, PZ), "goc")
rng2 = np.random.default_rng(4)
for i in range(34):
    a, b = rng2.uniform(-.96, .96) * PW, rng2.uniform(-.35, .94) * PH
    if (a + 2.05) ** 2 + (b - .45) ** 2 < .28:
        continue
    slab(star(rng2.choice([.035, .05, .075]), .38), (PX + a, 2.25, PZ + b), .012, C("FFF3B8") if i % 3 else WHT)["ao"] = False
at("room")
# ================= bàn thí nghiệm =================
TX, TW, TT = -.35, 2.72, 1.0
box((TX, 1.62, .47), (TW - .06, .40, .47), C("7CD8CA"), bev=.04)
box((TX, 1.60, TT - .05), (TW + .06, .50, .055), WHT, "Shiny", bev=.04)
for i in range(6):
    x = TX + (i - 2.5) * .885
    box((x, 1.20, .45), (.395, .03, .36), [MINT, C("9BE6DA")][i % 2], bev=.03)
    ball((x + (.28 if i % 2 == 0 else -.28), 1.15, .55), .038, GOLD, "Gold", 8)
box((TX, 1.52, TT + .045), (2.15, .26, .04), WOOD, bev=.02)  # giá gỗ để bình
for i in range(6):
    ring((TX + (i - 2.5) * .70, 1.50, TT + .088), .27, .020, WOOD_D, "Soft", None, 24, 6)
# hai đầu bàn: giá ống nghiệm, nam châm
x = TX - 2.45
for z in (.06, .34):
    box((x, 1.55, TT + z), (.24, .11, .022), WOOD, bev=.01)
for i, c in enumerate((PNK, YEL, SKY)):
    a = x + (i - 1) * .145
    lathe([(0, 0), (.045, .02), (.05, .10), (.05, .26)], (a, 1.55, TT + .05), c, "Shiny", 12)
    lathe([(.052, .26), (.052, .46), (.062, .48), (.045, .48)], (a, 1.55, TT + .05), C("E8F6FF"), "Shiny", 12)
x = TX + 2.42
tube([(x + .20 * cos(a), 1.50, TT + .30 + .20 * sin(a)) for a in np.linspace(0, pi, 9)], .065, RED, "Shiny", 12, 2)
for s in (-1, 1):
    tube([(x + s * .20, 1.50, TT + .31), (x + s * .20, 1.50, TT + .15)], .065, RED, "Shiny", 12, 1)
    tube([(x + s * .20, 1.50, TT + .16), (x + s * .20, 1.50, TT + .03)], .066, WHT, "Shiny", 12, 1)
# ================= núi lửa tự làm trên ghế =================
VX, VY = -3.95, 1.35
lathe([(.52, .62), (.52, .70), (.48, .73), (0, .73)], (VX, VY, 0), YEL, "Shiny", 30)
for a in range(4):
    tube([(VX + .30 * cos(a * pi / 2 + .8), VY + .30 * sin(a * pi / 2 + .8), .64), (VX + .42 * cos(a * pi / 2 + .8), VY + .42 * sin(a * pi / 2 + .8), 0)], .045, WOOD, m=8, sub=1)


def nui(p):
    p = p - V(VX, VY, .73)
    a = np.arctan2(p[:, 1], p[:, 0])
    r = np.hypot(p[:, 0], p[:, 1])
    z = p[:, 2]
    R = .17 + .30 * np.clip(1 - z / .72, 0, 1) ** 1.5 + .018 * np.sin(a * 7 + z * 6)
    return smax(smax((r - R) * .8, z - .68, .05), -np.linalg.norm(p - V(0, 0, .72), axis=1) + .13, .03)


def nui_c(p):
    p = p - V(VX, VY, .73)
    a, z = np.arctan2(p[:, 1], p[:, 0]), p[:, 2]
    c = mix(C("7CBF5A"), C("A8703F"), ss(.05, .22, z + .04 * np.sin(a * 5)))
    dai = .60 + .16 * np.sin(a * 6 + .4) + .10 * np.sin(a * 3)
    return mix(c, C("FF5A2B"), ss(1.0 - dai - .02, 1.0 - dai + .03, z + .20) * (z > .24))


sculpt(nui, (VX - .56, VY - .56, .70), (VX + .56, VY + .56, 1.45), .018, 3600, nui_c)
for i, (a, b, z, r) in enumerate(((0, 0, 1.44, .12), (.10, -.06, 1.60, .09), (-.07, .02, 1.74, .10), (.05, -.02, 1.90, .065))):
    ball((VX + a, VY + b, z), r, [C("FF7A3A"), C("FFB13B"), C("FFD873"), C("FFF0C0")][i], n=12)
# ================= kính thiên văn =================
KX, KY = -3.15, -.15
for a in (90, 210, 330):
    tube([(KX, KY, .98), (KX + .42 * cos(rad(a)), KY + .42 * sin(rad(a)), .02)], .035, WOOD, m=8, sub=1)
ball((KX, KY, 1.02), .085, GOLD, "Gold", 12)
R = rot(0, 38, 28)
L = lambda t: V(KX, KY, 1.16) + R @ V(0, 0, t)
for a, b, r, c in ((-.55, -.10, .095, INDI), (-.10, .42, .125, PUR), (.42, .66, .150, INDI)):
    lathe([(0, a), (r, a), (r, b), (0, b)], L(0), c, "Shiny", 24, R)
for t, r in ((-.10, .135), (.42, .160), (.66, .165), (-.55, .10)):
    lathe([(r, t - .025), (r, t + .025)], L(0), GOLD, "Gold", 24, R)
lathe([(.14, .67), (0, .69)], L(0), C("BFEBFF"), "Shiny", 24, R)
# ================= kệ cây đậu và kính lúp bên phải =================
box((4.0, 2.22, 2.62), (.92, .20, .05), WOOD, bev=.02)
for s in (-1, 1):
    box((4.0 + s * .7, 2.27, 2.48), (.04, .14, .12), WOOD_D, bev=.02)
for i, h in enumerate((.16, .34, .56)):
    x = 3.42 + i * .56
    lathe([(.13, 0), (.16, .26), (.17, .28), (.15, .28), (0, .24)], (x, 2.16, 2.67), [WHT, [COR, YEL, BLU][i], WHT, C("7A4E2D"), C("7A4E2D")], "Shiny", 20)
    tube([(x, 2.16, 2.90), (x + .03, 2.16, 2.92 + h * .6), (x, 2.16, 2.92 + h)], .018, LEAF_D, m=6)
    for k in range(i + 1):
        for s in (-1, 1):
            ball((x + s * .085, 2.12, 2.92 + h - k * .17), (.085, .03, .045), LEAF, n=8, R=rot(0, -s * 25, 0))
box((4.0, 2.38, 1.92), (.62, .03, .36), CRM, bev=.04)  # tờ giấy vẽ cây lớn dần
for i in range(3):
    x = 3.62 + i * .38
    box((x, 2.34, 1.70), (.10, .01, .025), C("9A6A3C"), bev=0)
    tube([(x, 2.335, 1.72), (x, 2.335, 1.80 + i * .09)], .012, LEAF_D, m=5, sub=1)
    for s in (-1, 1):
        ball((x + s * .045, 2.33, 1.80 + i * .09), (.05, .008, .028), LEAF, n=6)
# quả địa cầu trên sàn phía phải
GX, GY = 4.75, .9
lathe([(.36, 0), (.36, .05), (.10, .10), (.06, .22), (0, .22)], (GX, GY, 0), WOOD, "Shiny", 28)


def dat(p):
    d = (p - V(GX, GY, .72)) / .44
    s = np.sin(d[:, 0] * 4.1 + 1.0) + np.sin(d[:, 1] * 3.7 + d[:, 2] * 2.2 + .6) + np.sin(d[:, 2] * 5.0 - d[:, 0] * 2.0)
    return mix(mix(C("3E9FEA"), C("62C465"), ss(.35, .5, s)), WHT, ss(.86, .9, np.abs(d[:, 2])))


ball((GX, GY, .72), .44, dat, "Shiny", 44)
tube([(GX + .50 * sin(a), GY, .72 + .50 * cos(a)) for a in np.linspace(rad(-20), rad(200), 14)], .028, GOLD, "Gold", 8, 2)
# ================= hành tinh treo trần =================
for i, (x, y, z, r, c, k) in enumerate(((-2.9, 1.1, 4.45, .30, C("FFC93A"), 0), (-1.55, 1.4, 4.75, .17, C("FF8A5C"), 1), (-.35, 1.0, 4.40, .22, C("5AB4F5"), 2), (.95, 1.35, 4.70, .27, C("F3B8D8"), 3), (2.25, 1.1, 4.42, .20, C("8ED6A8"), 1))):
    node(f"ht{i + 1}", (x, y, 6.2), "goc")
    tube([(x, y, 6.2), (x, y, z + r)], .010, WHT, m=5, sub=1)
    ball((x, y, z), r, (lambda p, z=z, r=r, c=c, k=k: mix(c, WHT, .35 * (np.sin((p[:, 2] - z) / r * (6 + k) + k) > .25))), "Shiny", 20)
    if k == 0:
        for j in range(10):
            a = j * pi / 5
            slab([(-.06, 0), (.06, 0), (0, .15)], (x + (r + .04) * cos(a), y, z + (r + .04) * sin(a)), .05, C("FF9F2E"), R=rot(0, 90 - math.degrees(a), 0))
    if k == 3:
        ring((x, y, z), .42, .035, C("FFE0A3"), "Soft", rot(18, 14, 0), 36, 8)

exec(HUY)

# ================= bệ phóng =================
node("be", (30, 0, 0), "goc")
lathe([(1.02, 0), (1.06, .04), (1.06, .15), (.98, .20), (.86, .22), (.84, .25), (0, .25)], (30, 0, 0), [C("5B3BB8")] * 3 + [C("7A55DB")] * 2 + [C("4A2F9E")] * 2, "Shiny", 56)
for i in range(8):
    a = i * pi / 4 + pi / 8
    slab(star(.085), (30 + 1.05 * cos(a), 1.05 * sin(a), .095), .04, GOLD, "Gold", rot(0, 0, math.degrees(a) + 90))
for k, nm in enumerate(("bulb_a", "bulb_b")):
    node(nm, (30, 0, 0), "be")
    for i in range(k, 20, 2):
        a = i * pi / 10
        ball((30 + .92 * cos(a), .92 * sin(a), .225), .045, C("FFF0B8"), "Shiny", 6)
node("lo_xo", (30, 0, .22), "be")
tube([(30 + .40 * cos(t), .40 * sin(t), .22 + .46 * t / (2 * pi * 4)) for t in np.linspace(0, 2 * pi * 4, 49)], .045, C("DCE6F5"), "Shiny", 8, 2)
node("dia", (30, 0, .70), "be")
lathe([(.60, .66), (.80, .69), (.84, .73), (.84, .77), (.79, .80), (.70, .79), (0, .79)], (30, 0, 0), [C("E8A91C"), GOLD * .9, YEL, YEL, YEL, C("8E5BE6"), C("8E5BE6")], "Shiny", 48)
slab(star(.44), (30, 0, .795), .012, C("B79BF2"), R=rot(-90, 0, 0))
# ================= bục cho bình em chọn =================
node("buc", (34, 0, 0), "goc")
lathe([(.46, 0), (.48, .03), (.48, .08), (.36, .12), (.30, .30), (.38, .36), (.42, .37), (.42, .42), (.36, .43), (0, .43)], (34, 0, 0), [WHT, WHT, WHT, C("E9DDFF"), C("C9B2FA"), C("E9DDFF"), GOLD, GOLD, C("7A55DB"), C("7A55DB")], "Shiny", 40)
slab(star(.12), (34, -.335, .21), .04, GOLD, "Gold")
# ================= hai xí ngầu =================
xingau("xi", (38, 0, 0))
node("xi_la", (41, 0, 0), "goc")


def tim(p):
    d = p - V(41, 0, 0)
    return mix(C("6A35D9"), C("B25BF0"), ss(-.5, .5, d[:, 2] * .7 + d[:, 0] * .4 + .12 * np.sin(d[:, 0] * 9 + d[:, 1] * 7)))


bm = box((41, 0, 0), (.5, .5, .5), tim, "Shiny", bev=.13)
HOI = [(-.135, .105), (-.10, .205), (0, .25), (.105, .205), (.135, .11), (.085, .02), (.01, -.045), (0, -.125)]
for n, u, w, nn in MAT:
    u, w, nn = V(*u), V(*w), V(*nn)
    tube([V(41, 0, 0) + nn * .50 + u * a + w * b for a, b in HOI], .050, C("FFD84A"), "Shiny", 10, 3)["ao"] = False
    for a, b in (HOI[0], HOI[-1]):
        ball(V(41, 0, 0) + nn * .50 + u * a + w * b, .050, C("FFD84A"), "Shiny", 8)["ao"] = False
    ball(V(41, 0, 0) + nn * .50 + w * -.245, .062, C("FFD84A"), "Shiny", 10)["ao"] = False
    for a, b in ((-.29, -.28), (.30, .29), (.29, -.27), (-.30, .28)):
        ball(V(41, 0, 0) + nn * .495 + u * a + w * b, .020, WHT, "Shiny", 6)["ao"] = False
# ================= sáu bình phép =================
cung = lambda R, zc, a, b, n=10: [(R * cos(t), zc + R * sin(t)) for t in np.linspace(rad(a), rad(b), n)]
CO = lambda z, r=.10: [(r, z), (r, z + .13), (r + .035, z + .15), (r + .035, z + .18), (r - .01, z + .185)]
HINH = [
    [(.001, 0), (.28, 0), (.325, .03), (.33, .08), (.30, .16), (.135, .52), (.11, .57)] + CO(.60, .105),
    cung(.32, .31, -90, 68, 14) + CO(.64),
    [(.001, 0), (.24, 0), (.275, .03), (.28, .10), (.28, .50), (.25, .56), (.15, .60)] + CO(.62, .13),
    [(.001, 0), (.17, .01), (.29, .09), (.335, .21), (.32, .32), (.24, .44), (.15, .53), (.11, .60)] + CO(.62, .10),
    cung(.30, .29, -90, 50, 12) + cung(.17, .60, -40, 55, 7) + CO(.76, .085),
    [(.001, 0), (.18, 0), (.22, .03), (.335, .20), (.34, .26), (.34, .32), (.30, .40), (.14, .56), (.11, .60)] + CO(.62, .10),
]
for i, P in enumerate(HINH):
    c, nm = V(44 + i * 1.6, 0, 0), f"b{i + 1}"
    zz, rr = [q[1] for q in P], [q[0] for q in P]
    tai = lambda z: float(np.interp(z, zz, rr))
    node(nm, c, "goc")
    top = P[-3:]
    ring(c + V(0, 0, top[1][1]), top[1][0], .022, WHT, "Shiny", None, 24, 8)
    # tấm số tròn trước bụng, mắt và miệng cười
    y = -max(tai(.20), tai(.12), tai(.28)) - .012
    lathe([(.135, 0), (.142, .012), (.135, .024), (.115, .026), (0, .026)], c + V(0, y, .185), WHT, "Shiny", 28, rot(90, 0, 0))
    ze = .455
    ym = -tai(.385) - .016
    tube([c + V(a * .034, ym - .004 + abs(a) * .004, .372 + .020 * a * a) for a in np.linspace(-1, 1, 5)], .0095, C("1D1726"), "Shiny", 6, 2)
    for s in (-1, 1):
        ye = -math.sqrt(max(tai(ze) ** 2 - .085 ** 2, .003)) - .012
        ball(c + V(s * .085, ye, ze), (.040, .026, .052), C("1D1726"), "Shiny", 10)
        ball(c + V(s * .150, -math.sqrt(max(tai(.40) ** 2 - .15 ** 2, .001)) - .008, .40), (.030, .012, .020), C("FF9DB8"), n=8)
        ball(c + V(s * .085 - .012, ye - .020, ze + .018), (.014, .010, .016), WHT, n=6)
    node(nm + "_nuoc", c, nm)
    muc = [.42, .46, .44, .45, .60, .46][i]
    Q = [(max(r - .028, .001), z + .022) for r, z in P if z < muc - .03] + [(max(tai(muc) - .028, .02), muc), (0, muc + .004)]
    lathe(Q, c, WHT, "Shiny", 32)
    node(nm + "_kinh", c, nm)
    lathe(P, c, WHT, "Glass", 40)

exec(SRC[SRC.index("# ================= bóng khe"):])
