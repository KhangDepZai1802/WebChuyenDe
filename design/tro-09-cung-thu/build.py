# Sân bắn cung, bia rơm, cây cung và mũi tên cho trò 9. Chạy: blender -b --python-exit-code 1 -P build.py -- <file .glb>
# Nút: gia (giá bia có bánh xe, gốc ở mặt đất dưới bia), bia (tâm bia, quay về -Y), khan (khán đài), cung (cây cung nằm ngang, gốc ở tay cầm, bắn về +Y), canh_t, canh_p (hai cánh cung, gốc ở tay cầm), ten (mũi tên, đầu nhọn ở gốc, bắn về +Y), co1, co2 (cờ gió).
import os
HERE = os.path.dirname(os.path.abspath(__file__))
__file__ = os.path.join(HERE, "..", "chung", "x")
exec(open(os.path.join(HERE, "..", "chung", "the_thao.py"), encoding="utf-8").read())
RINGS = [(C("FFFFFF"), 1.0), (C("33406F"), .8), (C("3C9CF0"), .6), (C("F0414F"), .4), (C("FFC62E"), .2)]
node("goc")
node("san", (0, 0, 0), "goc")
san_co(-7, 17, 12, 1.4)
for s in (-1, 1):
    cot_den(s * 9.8, 16.4, 6.6)
    cay(s * 12.4, 14.5, 1.6)
    cay(s * 14.0, 17.0, 1.9, C("49A84E"))
    day_co((s * 5.6, 1.0, 2.9), (s * 5.6, 12.2, 2.9), .45, 22, .17)
    for y in (1.0, 6.6, 12.2):
        tube([(s * 5.6, y, 0), (s * 5.6, y, 2.95)], .05, WHT, "Suit", 10, 1)
        ball((s * 5.6, y, 2.98), .09, YEL, "Shiny", 12)
doi([(-15, 27, 9, 5.6, C("9ED67A")), (15, 28, 10, 6.2, C("8CCB6E")), (0, 30, 14, 6.4, C("B4DFA0"))])
may([(-7.5, 27, 11.5, 2.0), (6.2, 28, 12.6, 2.2), (14, 27, 10.0, 1.5), (-15, 27, 9.6, 1.5)])
for x in (-1, 1):  # đường bắn kẻ vôi
    flat((x * 2.3, 4.6, .004), (.045, 7.4, .005), WHT, bev=0)
flat((0, -2.6, .004), (2.3, .045, .005), WHT, bev=0)
for y in (1.45, 5.65, 9.85):  # vạch 10, 20, 30 mét
    flat((0, y, .003), (2.3, .04, .004), WHT, bev=0)
for x, y, r in ((-3.7, 3.7, .52), (3.8, 7.9, .55), (-3.9, 11.4, .55), (3.6, .2, .5)):  # cuộn rơm
    lathe([(0, -.42), (r * .86, -.42), (r, -.34), (r, .34), (r * .86, .42), (0, .42)], (x, y, r), lambda p, x=x, r=r: mix(C("F2C75C"), C("D9A63C"), .5 + .5 * np.sin(np.hypot(p[:, 0] - x, p[:, 2] - r) * 34 + p[:, 1] * 22)), "Soft", 40, rot(90, 0, 24 * (1 if x > 0 else -1)))
for i, (x, y) in enumerate(((-2.9, .9), (2.95, 1.6), (-3.2, 5.2), (3.1, 5.6), (-2.8, 8.6), (3.0, 10.0), (-2.7, -1.0), (2.75, -.6))):  # hoa cỏ
    for j in range(5):
        a = j * 1.256
        ball((x + .07 * cos(a), y + .07 * sin(a), .16), (.055, .055, .026), [WHT, PNK, YEL][i % 3], n=8)
    ball((x, y, .17), .042, ORG, n=8)
    tube([(x, y, 0), (x, y, .15)], .013, LEAF_D, m=5, sub=1)
node("khan", (0, 0, 0), "goc")  # khán đài riêng để web xếp ba mặt
khan_dai(5.6, 7.2, 4)
# ================= bia to =================
B0 = V(0, 1.6, 1.62)
node("gia", (0, 1.6, 0), "goc")
for s in (-1, 1):
    tube([(s * .95, 1.45, .22), (s * .28, 1.95, 3.05)], .075, C("C98A4B"), "Suit", 12, 1)
    tube([(s * .95, 1.25, .22), (s * .95, 2.85, .22)], .07, C("B97C42"), "Suit", 12, 1)
    for y in (1.35, 2.75):  # bánh xe
        lathe([(0, -.05), (.17, -.05), (.20, -.03), (.20, .03), (.17, .05), (0, .05)], (s * 1.06, y, .20), [YEL, YEL, NAVY, NAVY, YEL, YEL], "Suit", 24, rot(0, 90, 0))
        ball((s * 1.12, y, .20), .05, RED, "Shiny", 10)
    co_hoi(f"co{1 if s < 0 else 2}", s * 1.62, 1.62, 2.7, .50, (("2F7FE6", "FFFFFF", "F0535F", "FFC62E", "FFFFFF"), ("F0535F", "FFFFFF", "2F7FE6", "FFC62E", "FFFFFF"))[s > 0])
    at("gia")
tube([(-.95, 2.8, .22), (.95, 2.8, .22)], .06, C("B97C42"), "Suit", 12, 1)
tube([(0, 2.75, .22), (0, 1.98, 2.9)], .075, C("C98A4B"), "Suit", 12, 1)
box((0, 1.40, .30), (.98, .06, .09), C("B97C42"), bev=.03)
node("bia", tuple(B0), "gia")
RB = 1.36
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
