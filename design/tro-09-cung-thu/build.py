# Sân bắn cung, bia rơm, cây cung và mũi tên cho trò 9. Chạy: blender -b --python-exit-code 1 -P build.py -- <file .glb>
# Nút: bia (tâm bia, quay về -Y), cung (cây cung nằm ngang, gốc ở tay cầm, bắn về +Y), canh_t, canh_p (hai cánh cung, gốc ở tay cầm), ten (mũi tên, đầu nhọn ở gốc, bắn về +Y), co1, co2 (cờ gió).
import os
HERE = os.path.dirname(os.path.abspath(__file__))
__file__ = os.path.join(HERE, "..", "chung", "x")
exec(open(os.path.join(HERE, "..", "chung", "the_thao.py"), encoding="utf-8").read())
RINGS = [(C("FFFFFF"), 1.0), (C("33406F"), .8), (C("3C9CF0"), .6), (C("F0414F"), .4), (C("FFC62E"), .2)]
node("goc")
node("san", (0, 0, 0), "goc")
san_co(-7, 5.2, 13, 1.35)
khan_dai(5.6, 7.2, 4)
for s in (-1, 1):
    cot_den(s * 8.4, 8.2, 6.0)
    cay(s * 9.4, 6.4, 1.3)
    cay(s * 11.0, 8.0, 1.6, C("49A84E"))
    co_hoi(f"co{1 if s < 0 else 2}", s * 3.15, 1.0, 3.0, .72, (("2F7FE6", "FFFFFF", "F0535F", "FFC62E", "FFFFFF"), ("F0535F", "FFFFFF", "2F7FE6", "FFC62E", "FFFFFF"))[s > 0])
    at("san")
    day_co((s * 3.15, 1.0, 3.0), (s * 8.0, 4.4, 3.6), .5, 11, .17)
doi([(-13, 21, 8, 5.0, C("9ED67A")), (13, 22, 9, 5.6, C("8CCB6E")), (0, 24, 12, 5.4, C("B4DFA0"))])
may([(-6.5, 20, 9.2, 1.6), (5.2, 21, 10.0, 1.8), (11, 20, 8.2, 1.2), (-12, 20, 7.8, 1.2)])
for x in (-1, 1):  # đường bắn kẻ vôi
    flat((x * 1.9, -2.2, .004), (.035, 3.6, .004), WHT, bev=0)
flat((0, -2.6, .004), (1.9, .035, .004), WHT, bev=0)
for s in (-1, 1):  # bia tập nhỏ hai bên
    x, y = s * 4.4, 2.8
    for q in (-1, 1):
        tube([(x + q * .42, y - .05, 0), (x + q * .10, y + .12, 1.5)], .045, WOOD, m=8, sub=1)
    tube([(x, y + .6, 0), (x, y + .15, 1.4)], .045, WOOD, m=8, sub=1)
    lathe([(.60, .10), (.62, .02), (.60, -.06), (.0, -.06)][::-1], (x, y, 1.05), C("F2C75C"), seg=36, R=rot(84, 0, 0))
    lathe([(r * .55, .105 + .001 * i) for i, r in enumerate((1, .8, .795, .6, .595, .4, .395, .2, .195, 0))], (x, y, 1.05), [RINGS[0][0]] * 2 + [RINGS[1][0]] * 2 + [RINGS[2][0]] * 2 + [RINGS[3][0]] * 2 + [RINGS[4][0]] * 2, seg=36, R=rot(84, 0, 0))
# cuộn rơm
for x, y, r in ((-2.75, 1.7, .52), (2.85, 1.9, .55)):
    lathe([(0, -.42), (r * .86, -.42), (r, -.34), (r, .34), (r * .86, .42), (0, .42)], (x, y, r), lambda p, r=r: mix(C("F2C75C"), C("D9A63C"), .5 + .5 * np.sin(np.hypot(p[:, 0] - x, p[:, 2] - r) * 34 + p[:, 1] * 22)), "Soft", 40, rot(90, 0, 24 * (1 if x > 0 else -1)))
for i, (x, y) in enumerate(((-2.2, .9), (2.25, 1.0), (-3.6, .2), (3.7, .3), (-2.4, -1.4), (2.5, -1.2))):  # hoa cỏ
    for j in range(5):
        a = j * 1.256
        ball((x + .055 * cos(a), y + .055 * sin(a), .14), (.045, .045, .022), [WHT, PNK, YEL][i % 3], n=8)
    ball((x, y, .15), .035, ORG, n=8)
    tube([(x, y, 0), (x, y, .13)], .012, LEAF_D, m=5, sub=1)
# ================= bia to =================
B0 = V(0, 1.6, 1.62)
for s in (-1, 1):
    tube([(s * .95, 1.45, 0), (s * .28, 1.95, 3.05)], .075, C("C98A4B"), "Suit", 12, 1)
    ball((s * .95, 1.45, .04), (.13, .13, .06), WOOD_D, n=12)
tube([(0, 2.9, 0), (0, 1.98, 2.9)], .075, C("C98A4B"), "Suit", 12, 1)
box((0, 1.62, .40), (.98, .06, .07), C("B97C42"), bev=.03)
node("bia", tuple(B0), "goc")
RB = 1.22
lathe([(0, -.30), (RB * .96, -.30), (RB * 1.04, -.22), (RB * 1.05, -.05), (RB * 1.0, .0)], B0, lambda p: mix(C("F2C75C"), C("CF9A35"), .5 + .5 * np.sin(np.hypot(p[:, 0], p[:, 2] - B0[2]) * 60 + p[:, 1] * 50)), "Soft", 80, rot(90, 0, 0))
ring(B0 + V(0, .02, 0), RB * 1.02, .045, C("C1762F"), "Soft", rot(90, 0, 0), 72, 8)
pr, cl = [(RB * .98, -.10)], [RINGS[0][0]]  # mặt đáy của khối tròn nằm khuất trong rơm
for i, (c, r) in enumerate(RINGS):
    pr += [(RB * r, .022 + .002 * i), (RB * (r - .2 + (.004 if i < 4 else 0)), .022 + .002 * i)]
    cl += [c, c]
lathe(pr, B0, cl, "Suit", 96, rot(90, 0, 0))["ao"] = False
for i in range(1, 5):  # vạch mảnh giữa các vòng
    ring(B0 + V(0, -.030, 0), RB * i * .2, .0075, WHT if i in (2, 3, 4) else C("C98A00"), "Soft", rot(90, 0, 0), 80, 5)
# ================= mũi tên: đầu nhọn ở gốc, thân kéo về -Y =================
node("ten", (20, 0, 0), "goc")
o = V(20, 0, 0)
lathe([(0, .02), (.030, -.05), (.034, -.09), (.020, -.11)], o, C("C9D3E6"), "Shiny", 16, rot(-90, 0, 0))
tube([o - V(0, .09, 0), o - V(0, 1.10, 0)], .019, C("F7E3BF"), "Suit", 10, 1)
for k in range(3):
    a = rad(90 + 120 * k)
    d = V(cos(a), 0, sin(a))
    P = [(-.78, .018), (-.86, .105), (-1.04, .115), (-1.10, .06), (-1.10, .018)]
    v = [o + V(0, y, 0) + d * r for y, r in P]
    n = np.cross(d, V(0, 1, 0)) * .007
    v = np.vstack([np.array(v) + n, np.array(v) - n])
    mesh(v, [(0, 1, 2, 3, 4), (9, 8, 7, 6, 5)] + [(i, (i + 1) % 5, 5 + (i + 1) % 5, 5 + i) for i in range(5)], [C("FFC62E"), C("F0414F"), C("F0414F")][k], "Suit", smooth=False)
ball(o - V(0, 1.13, 0), (.028, .03, .028), C("F0414F"), "Shiny", 10)
# ================= cung nằm ngang =================
node("cung", (24, 0, 0), "goc")
o = V(24, 0, 0)
sculpt(lambda p: smin(ell(p, o + V(0, 0, 0), (.13, .085, .075)), sbox(p, o + V(0, .02, 0), (.20, .035, .045), .03), .04), o - .35, o + .35, .012, 700, lambda p: mix(C("7A3F1D"), C("FFC62E"), (np.abs(np.abs(p[:, 0] - o[0]) - .13) < .018) * 1.), "Suit")
for s, nm in ((-1, "canh_t"), (1, "canh_p")):
    node(nm, tuple(o + V(s * .16, .02, 0)), "cung")
    P = [o + V(s * x, y, 0) for x, y in ((.16, .02), (.40, .09), (.68, .07), (.92, -.05), (1.08, -.22), (1.16, -.30), (1.26, -.27))]
    tube(P, lambda t: .052 - .026 * t, lambda p: mix(mix(C("E23A4A"), C("B4232F"), .5 + .5 * np.sin(np.abs(p[:, 0] - 24) * 9)), C("FFC62E"), (np.abs(np.abs(p[:, 0] - 24) - .50) < .03) * 1.), "Shiny", 12, 4)
    ball(P[-1], .036, C("FFC62E"), "Shiny", 10)
exec(HUY)
exec(SRC[SRC.index("# ================= bóng khe"):])
