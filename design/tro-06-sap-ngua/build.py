# Sân đình ngày hội cho trò 6. Chạy: blender -b --python-exit-code 1 -P build.py -- <file .glb>
# Nút: trong_l / trong_r (trống xanh Sấp, trống đỏ Ngửa), mat_l / mat_r (mặt trống), dui_l / dui_r (dùi, gốc ở tay cầm), dong (trống đồng), xu (đồng xu nằm, mặt ngửa hướng lên), co1..co4, ga1..ga3.
import os
HERE = os.path.dirname(os.path.abspath(__file__))
exec(open(os.path.join(HERE, "..", "chung", "hoi_lang.py"), encoding="utf-8").read().replace("__file__", 'os.path.join(HERE, "..", "chung", "x")'))
node("goc")
node("lang", (0, 0, 0), "goc")
san()
doi([(-9, 15, 7, 3.2, C("9ED67A")), (6, 16, 8, 3.8, C("8CCB6E")), (0, 18, 10, 4.6, C("B4DFA0")), (13, 13, 5, 2.6, C("A7DA84")), (-15, 14, 5, 3.0, C("88C76A"))])
may([(-6.5, 14, 7.0, 1.5), (5.5, 15, 7.6, 1.7), (11, 14, 5.8, 1.2), (-12, 14, 5.6, 1.2)])
dinh()
cay_da(-6.3, 3.4, 1.05)
tre(6.2, 3.6, 8, 1.15)
tre(8.0, 2.6, 5, .9, 5)
for i, (x, y) in enumerate(((-3.55, 1.7), (3.55, 1.7), (-5.0, .3), (5.0, .3))):
    co_hoi(f"co{i + 1}", x, y, 3.3 - (i > 1) * .3, .92 if i < 2 else .82, (("E3364A", "FFCB2E", "2FA85C", "3C8CF0", "FFFFFF"), ("3C8CF0", "FFCB2E", "E3364A", "2FA85C", "FFCB2E"))[i % 2])
    at("lang")
for s in (-1, 1):
    day_den((s * 3.55, 1.7, 3.35), (s * 1.30, 3.2, 3.0), .30, 4, .18)
    day_den((s * 3.55, 1.7, 3.35), (s * 5.0, .3, 3.05), .3, 3, .16)
for s in (-1, 1):  # chậu cúc vàng hai bên thềm
    q = V(s * 2.55, 2.25, 0)
    lathe([(.24, 0), (.36, .34), (.40, .40), (.34, .40), (0, .36)], q, [C("3D6FC4"), WHT, C("3D6FC4"), WOOD_D, WOOD_D], "Shiny", 24)
    ball(q + V(0, 0, .58), (.40, .38, .28), LEAF_D, n=12)
    for i in range(14):
        a, b = i * 2.4, .16 + .24 * ((i * .618) % 1)
        ball(q + V(b * cos(a), b * sin(a) - .05, .80 - b * .35), (.075, .075, .055), [C("FFC61A"), C("FF9A1F")][i % 2], n=8)
ga("ga1", -2.9, .75, .95)
ga("ga2", -2.45, .35, .55, False)
ga("ga3", -3.25, .25, .5, False)
exec(HUY)

# ================= hai trống hội =================
NG = 55
for s, nm, c, cd in ((-1, "l", C("2F7FE6"), C("1C55A8")), (1, "r", C("E8323F"), C("A81F33"))):
    o = V(s * 1.62, -1.45, .86)
    node("trong_" + nm, tuple(o), "goc")
    R = rot(NG, 0, 0)
    lathe([(.52, -.42), (.585, -.36), (.67, 0), (.585, .36), (.52, .42)], o, lambda p, cd=cd, c=c: mix(c, cd, (np.sin(np.arctan2((p - o)[:, 0], ((p - o) @ R)[:, 1]) * 12) > .55) * .55), "Suit", 48, R)
    for k in (-1, 1):
        ring(o + R @ V(0, 0, k * .39), .560, .032, GOLD, "Gold", R, 40, 8)
        for i in range(20):
            a = i * pi / 10
            ball(o + R @ V(.590 * cos(a), .590 * sin(a), k * .315), .030, GOLD, "Gold", 6)
    lathe([(.52, -.41), (0, -.41)], o, C("F3DDB0"), "Soft", 36, R)
    for t in (-1, 1):  # giá gỗ chữ X
        tube([o + V(t * .56, .32, -.86), o + V(t * .40, -.16, -.30)], .055, GO, m=8, sub=1)
        tube([o + V(t * .56, -.42, -.86), o + V(t * .46, .30, -.10)], .055, GO, m=8, sub=1)
    tube([o + V(-.58, .02, -.62), o + V(.58, .02, -.62)], .04, GO_D, m=8, sub=1)
    node("mat_" + nm, tuple(o + R @ V(0, 0, .40)), "trong_" + nm)
    lathe([(.535, -.02), (.535, .02), (.52, .035), (.0, .035)], o + R @ V(0, 0, .40), [C("F3DDB0"), C("F3DDB0"), C("FFF4DA"), C("FFF4DA")], "Soft", 44, R)["ao"] = False
    g = o + V(s * .62, -.62, 1.0)  # tay cầm dùi, đầu dùi chỉ vào giữa mặt trống
    node("dui_" + nm, tuple(g), "goc")
    d = o + R @ V(0, 0, .62) - g
    tube([g, g + d], lambda t: .034 + .012 * t, C("F0C98A"), "Shiny", 10, 1)
    ball(g + d, (.095, .095, .095), RED, "Suit", 14)
    ring(g + d * .86, .052, .016, GOLD, "Gold", rot(0, 0, 0), 14, 6)
    tube([g, g - d * .05 + V(0, 0, -.22)], .022, RED, m=6, sub=2)

# ================= trống đồng ở giữa =================
o = V(0, -1.05, 0)
node("dong", tuple(o), "goc")
DG, DG_S = C("B9813A"), C("E9BE62")
lathe([(.50, 0), (.52, .03), (.40, .26), (.38, .34), (.56, .46), (.60, .54), (.72, .56), (.74, .60), (.72, .63), (0, .63)], o, [DG, DG, DG, DG_S, DG, DG_S, DG_S, DG_S, DG, DG], "Suit", 60)
for r in (.68, .52, .38):
    ring(o + V(0, 0, .632), r, .014, DG_S, "Suit", None, 52, 6)
slab(star(.30, .42, 12), o + V(0, 0, .634), .012, DG_S, "Suit", rot(-90, 0, 0))
for i in range(24):
    a = i * pi / 12
    ball(o + V(.60 * cos(a), .60 * sin(a), .632), (.035, .035, .014), DG_S, "Suit", 6)
for i in range(4):  # bốn chú cóc trên vành
    a = rad(45 + 90 * i)
    q = o + V(.66 * cos(a), .66 * sin(a), .64)
    R = rot(0, 0, 45 + 90 * i + 90)
    ball(q + V(0, 0, .035), (.055, .075, .042), C("5DBB63"), n=8, R=R)
    for s in (-1, 1):
        ball(q + R @ V(s * .028, -.045, .080), .020, WHT, "Shiny", 6)
        ball(q + R @ V(s * .030, -.060, .083), .011, NIGHT, "Shiny", 5)

# ================= đồng xu: mặt ngửa đỏ có mặt cười, mặt sấp xanh có hoa sen, ở giữa lỗ vuông =================
o = V(6, 0, 0)
node("xu", tuple(o), "goc")
RX, RO, DAY = .56, .118, .062


def xu(p):
    q = p - o
    r, m = np.hypot(q[:, 0], q[:, 1]), np.maximum(np.abs(q[:, 0]), np.abs(q[:, 1]))
    z = np.abs(q[:, 2])
    d = smax(r - RX, z - DAY * .62, .02)
    d = smin(d, smax(np.abs(r - RX + .045) - .045, z - DAY, .02), .01)
    d = smin(d, smax(np.abs(m - RO - .035) - .035, z - DAY, .015), .01)
    return smax(d, RO - m, .012)


sculpt(xu, o - V(.60, .60, .10), o + V(.60, .60, .10), .0125, 5200, lambda p: C("FFC436") + 0 * p, "Gold")
for s, nen in ((1, C("E8323F")), (-1, C("2F7FE6"))):  # men màu hai mặt
    Rf = rot(0, 0, 0) if s > 0 else rot(180, 0, 0)
    n = 56
    V0 = []
    for i in range(n):
        a = 2 * pi * (i + .5) / n
        u = max(abs(cos(a)), abs(sin(a)))
        V0 += [(.462 * cos(a), .462 * sin(a), .0415), ((RO + .072) * cos(a) / u, (RO + .072) * sin(a) / u, .0415)]
    mesh([tuple(o + Rf @ V(*q)) for q in V0], [(2 * i, (2 * i + 2) % (2 * n), (2 * i + 3) % (2 * n), 2 * i + 1) for i in range(n)], nen, "Shiny", closed=False, ao=False)
for s in (-1, 1):  # mặt ngửa: mắt, má, miệng cười
    ball(o + V(s * .215, .175, .045), (.062, .080, .026), C("231A2C"), "Shiny", 14)
    ball(o + V(s * .215 - .018, .205, .064), (.021, .026, .012), WHT, "Soft", 8)["ao"] = False
    ball(o + V(s * .215 + .020, .150, .064), (.011, .013, .009), WHT, "Soft", 6)["ao"] = False
    ball(o + V(s * .315, .02, .043), (.062, .042, .012), C("FF9A9A"), "Soft", 10)["ao"] = False
slab([(cos(a) * .185, sin(a) * .150) for a in np.linspace(pi, 2 * pi, 17)], o + V(0, -.205, .042), .030, C("6E1226"), "Shiny", rot(-90, 0, 0))
ball(o + V(0, -.315, .056), (.085, .036, .012), C("FF8FA0"), "Soft", 10)["ao"] = False
for i in range(8):  # mặt sấp: hoa sen tám cánh quanh lỗ vuông
    a = i * 45
    R = rot(180, 0, 0) @ rot(0, 0, a)
    P = [(0, .185), (.085, .27), (.072, .36), (0, .445), (-.072, .36), (-.085, .27)]
    slab([(x, z) for x, z in P], o + V(0, 0, -.044), .022, C("FFFFFF") if i % 2 else C("FFB3CF"), "Shiny", R @ rot(-90, 0, 0))
exec(SRC[SRC.index("# ================= bóng khe"):])
