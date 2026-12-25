# Quầy ném vòng cho trò 11. Chạy: blender -b --python-exit-code 1 -P build.py -- <file .glb>
# Nút: vit, chai, cup (gốc ở đáy, đứng ở giữa bậc của mình; web nhân bản thêm vịt và chai), coc_vong (cọc xếp vòng cạnh Tí Nghé), co1, co2.
import os
HERE = os.path.dirname(os.path.abspath(__file__))
__file__ = os.path.join(HERE, "..", "chung", "x")
exec(open(os.path.join(HERE, "..", "chung", "the_thao.py"), encoding="utf-8").read())
CV = open(os.path.join(HERE, "..", "tro-05-vua-muon-loai", "con_vat.py"), encoding="utf-8").read()
DEN, HONG = C("231A2C"), C("FF9FB0")
exec(CV[CV.index("def cham("):CV.index("def banh(")])
VANG, VANG_D, CAM = C("FFCB2E"), C("F2A516"), C("FF8A2A")
node("goc")
node("san", (0, 0, 0), "goc")
san_co(-7, 5.0, 14, 1.2)
khan_dai(5.6, 8.4, 4)
for s in (-1, 1):
    cot_den(s * 9.4, 7.6, 6.4)
    cay(s * 10.4, 6.4, 1.3)
    bong_bay(s * 3.35, 2.0, 2.5, 6, 1.05, 4 + s)
    co_hoi(f"co{1 if s < 0 else 2}", s * 4.9, 2.4, 2.1, .52, (("F0535F", "FFFFFF", "2F7FE6", "FFC62E", "FFFFFF"), ("36B96B", "FFFFFF", "F0535F", "FFC62E", "FFFFFF"))[s > 0])
    at("san")
doi([(-14, 21, 8, 5.4, C("9ED67A")), (14, 22, 9, 5.8, C("8CCB6E")), (0, 24, 13, 6.0, C("B4DFA0"))])
may([(-7, 20, 9.6, 1.7), (5.6, 21, 10.4, 1.9), (12, 20, 8.2, 1.2), (-13, 20, 7.8, 1.2)])
# ================= quầy: sàn gỗ, bốn cột sọc, mái bạt lượn sóng, vách sau =================
BW, Y0, Y1, HT = 2.62, -.95, 1.95, 3.42
flat((0, .5, .05), (BW + .18, 1.62, .05), C("E8B06A"), bev=.02)
for i in range(11):
    flat((0, Y0 - .06 + i * .283, .102), (BW + .14, .128, .008), [C("F3C685"), C("ECB973")][i % 2], bev=.004)
flat((0, Y1 + .02, 1.05), (BW, .05, 1.0), C("3E8BEA"), bev=.02)  # vách sau
for i in range(9):
    flat((-BW + .30 + i * .58, Y1 - .035, 1.05), (.14, .012, .98), C("5BA2F4"), bev=0)
flat((0, Y1 - .05, 2.08), (BW + .04, .09, .06), WHT, bev=.02)
for x, z, k in ((-2.05, 1.65, .16), (-.85, 1.80, .12), (.85, .75, .12), (2.05, .62, .14), (-1.2, .9, .10)):
    slab([(a, b) for a, b in star(k)], (x, Y1 - .07, z), .025, C("FFE27A"))
for s in (-1, 1):
    for y in (Y0, Y1):
        tube([(s * BW, y, .05), (s * BW, y, HT)], .075, WHT, "Suit", 14, 1)
        for i in range(7):  # sọc đỏ quanh cột
            lathe([(.079, 0), (.079, .17)], (s * BW, y, .34 + i * .42), [C("F0535F")] * 2, "Suit", 18)["ao"] = False
n = 12
for i in range(n):  # mái: sọc đỏ trắng, diềm tròn trước
    x0, x1 = -BW - .28 + i * (2 * BW + .56) / n, -BW - .28 + (i + 1) * (2 * BW + .56) / n
    c = [C("F0535F"), WHT][i % 2]
    P = [(Y1 + .30, HT - .10), (.62, HT + .62), (Y0 - .34, HT - .06)]
    v = [(x, a, b) for a, b in P for x in (x0, x1)] + [(x, a, b - .05) for a, b in P for x in (x0, x1)]
    f = [(2 * j, 2 * j + 1, 2 * j + 3, 2 * j + 2) for j in range(2)] + [(6 + 2 * j, 8 + 2 * j, 9 + 2 * j, 7 + 2 * j) for j in range(2)]
    mesh(v, f, c, "Suit", closed=False, smooth=False)["ao"] = False
    w = (x1 - x0) / 2
    slab([(-w, .06), (-w, -.16)] + [(w * cos(a), -.16 + w * .85 * sin(a)) for a in np.linspace(pi, 2 * pi, 11)[1:-1]] + [(w, -.16), (w, .06)], ((x0 + x1) / 2, Y0 - .35, HT - .08), .04, c, "Suit")
tube([(-BW - .3, Y0 - .37, HT), (BW + .3, Y0 - .37, HT)], .05, YEL, "Suit", 10, 1)
for i in range(13):  # đèn quả dưới mái
    x = -BW + .05 + i * (2 * BW - .1) / 12
    ball((x, Y0 - .02, HT - .50 - .10 * sin(i / 12 * pi)), .062, [C("FFE27A"), C("FFF3C0")][i % 2], "Den", 12)["ao"] = False
tube([(-BW + .05 + i * (2 * BW - .1) / 12, Y0 - .02, HT - .43 - .10 * sin(i / 12 * pi)) for i in range(13)], .012, XANH_D, m=5, sub=2)
# ================= ba bậc cao dần: vịt ở trước, chai ở giữa, cúp chạy trên đường ray sau cùng =================
BAC = [(-.75, .05, .42, "FFC62E", "F2A516"), (.05, .85, .85, "45BE76", "279453"), (.85, 1.80, 1.28, "F47A55", "D2512C")]
for y0, y1, h, c, d in BAC:
    c, d = C(c), C(d)
    box((0, (y0 + Y1) / 2, h / 2 + .05), (BW - .14, (Y1 - y0) / 2, h / 2 - .05), d, "Suit", bev=.03)
    box((0, (y0 + Y1) / 2, h - .045), (BW - .08, (Y1 - y0) / 2 + .05, .045), mix(c, WHT, [.25])[0], "Suit", bev=.035)
    for i in range(9):  # diềm tròn và sao ở mặt trước bậc
        x = -BW + .42 + i * (2 * BW - .84) / 8
        slab([(q * 1., r * 1.) for q, r in star(.095)], (x, y0 - .012, h - .27), .03, WHT, "Suit")
for x in (-1.55, 0, 1.55):
    lathe([(.50, .42), (.50, .435), (.47, .445), (0, .445)], (x, -.35, 0), C("6CCBF5"), "Shiny", 40)  # vũng nước của vịt
    ring((x, -.35, .44), .49, .018, WHT, "Suit", None, 40, 6)
for x in (-.80, .80):
    lathe([(.42, .85), (.42, .865), (.39, .875), (0, .875)], (x, .45, 0), C("DFF7E6"), "Suit", 36)
for q in (-.10, .10):  # đường ray của cúp
    tube([(-1.55, 1.25 + q, 1.30), (1.55, 1.25 + q, 1.30)], .022, C("DCE4F4"), "Shiny", 8, 1)
for i in range(13):
    box((-1.5 + i * .25, 1.25, 1.285), (.035, .20, .012), C("8A4A2C"), bev=.006)
BUC = [(0, -.35, .445), (0, .45, .875), (0, 1.25, 1.42)]
# ================= vịt cao su =================
x, y, h = BUC[0][:3]
VI = V(x, y, h)
node("vit", tuple(VI), "goc")


def fv(p):
    q = p - VI
    m = mir(q)
    d = smin(ell(q, (0, .04, .27), (.42, .46, .27)), ell(q, (0, .44, .44), (.15, .16, .13)), .13)  # thân và đuôi vểnh
    d = smin(d, ell(q, (0, -.14, .82), (.275, .265, .26)), .11)
    d = smin(d, ell(m, (.38, .08, .34), (.10, .25, .15)), .045)
    return smin(d, smin(ell(q, (0, -.10, 1.10), (.045, .05, .07)), ell(q, (0, -.03, 1.12), (.035, .06, .04)), .03), .03)


def fvc(p):
    q = p - VI
    m = mir(q)
    c = np.tile(VANG, (len(p), 1))
    c = mix(c, VANG_D, .75 * ss(.02, -.01, ell(m, (.40, .10, .33), (.085, .22, .12))))
    return mix(c, C("FF9A6A"), .75 * ss(.02, -.02, ell(m, (.19, -.33, .755), (.055, .10, .040))))


sculpt(fv, VI - V(.56, .56, .02), VI + V(.56, .70, 1.24), .0165, 7000, fvc, "Shiny")
gv = lambda p: fv(p + VI)
mat2(VI, gv, .118, .865, .98, C("5A3A1E"), 16, 2)
o = VI + V(0, -.385, .775)
sculpt(lambda p: smin(ell(p, o + V(0, -.02, .022), (.115, .115, .030)), ell(p, o + V(0, 0, -.022), (.085, .085, .026)), .008), o - .17, o + .17, .010, 1500, lambda p: mix(CAM, C("E0611A"), ss(.006, -.006, np.abs(p[:, 2] - o[2] + .002) - .006)), "Shiny")
# ================= chai nước cam có mặt cười =================
x, y, h = BUC[1][:3]
CH = V(x, y, h)
node("chai", tuple(CH), "goc")
G1, G2, NHAN = C("FF9E3D"), C("F27F1B"), C("FFF6DE")
prof = [(.0, .0), (.235, .0), (.285, .035), (.295, .10), (.295, .19), (.300, .21), (.300, .56), (.295, .58), (.285, .66), (.235, .76), (.165, .83), (.140, .88), (.140, .93), (.0, .93)]
lathe(prof, CH, [G2, G2, G2, G1, G1, NHAN, NHAN, G1, G1, G1, G1, G1, G1, G1], "Shiny", 48)
lathe([(.0, .90), (.172, .90), (.178, .92), (.178, 1.04), (.160, 1.07), (0, 1.075)], CH, C("36B96B"), "Shiny", 32)
for i in range(18):
    a = 2 * pi * i / 18
    ball(CH + V(.178 * cos(a), .178 * sin(a), .98), (.012, .012, .050), C("239152"), "Shiny", 6)
slab([(0, 0), (.09, .05), (.19, .035), (.12, -.04)], CH + V(.0, 0, 1.10), .03, C("5CD08A"), "Shiny", rot(0, -28, 0))
gc = lambda p: np.linalg.norm(p[:, :2], axis=1) - .300
mat2(CH, gc, .098, .415, .92, C("5A3A1E"), 16, 2)
cuoi(CH, gc, .325, .075, .040, .013, True)
for s in (-1, 1):
    a = rad(-90 + s * 37)
    ball(CH + V(.299 * cos(a), .299 * sin(a), .335), (.038, .038, .026), C("FF9FB0"), "Suit", 12)
# ================= cúp vàng =================
x, y, h = BUC[2][:3]
CU = V(x, y, h)
node("cup", tuple(CU), "goc")
AU, AU_D = C("FFCC33"), C("E9A312")
box(CU + V(0, 0, -.045), (.33, .24, .05), C("2F7FE6"), "Suit", bev=.03)  # xe đẩy chở cúp
for a in (-1, 1):
    for b in (-1, 1):
        lathe([(0, -.03), (.055, -.03), (.055, .03), (0, .03)], CU + V(a * .21, b * .20, -.075), NAVY, "Suit", 16, rot(90, 0, 0))
box(CU + V(0, 0, .09), (.21, .21, .09), C("7A3F22"), "Shiny", bev=.03)
slab([(-.11, -.035), (.11, -.035), (.11, .035), (-.11, .035)], CU + V(0, -.215, .09), .015, AU, "Shiny")
lathe([(.0, .18), (.15, .18), (.15, .215), (.075, .25), (.045, .32), (.045, .38), (.075, .41), (.075, .44), (.13, .48), (.225, .60), (.265, .76), (.275, .95), (.295, .97), (.295, 1.0), (.262, 1.0), (.245, .80), (.0, .66)], CU, [AU_D, AU_D, AU, AU, AU, AU, AU, AU, AU, AU, AU, AU, AU, AU, AU_D, AU_D, AU_D], "Shiny", 44)
for s in (-1, 1):
    tube([CU + V(s * .25, 0, .90), CU + V(s * .33, 0, .92), CU + V(s * .355, 0, .82), CU + V(s * .31, 0, .68), CU + V(s * .20, 0, .60)], .026, AU, "Shiny", 10, 4)
slab(star(.115), CU + V(0, -.285, .80), .035, WHT, "Shiny", rot(8, 0, 0))
# ================= cọc xếp vòng =================
node("coc_vong", (1.95, -2.35, 0), "goc")
o = V(1.95, -2.35, 0)
lathe([(.50, 0), (.50, .07), (.46, .10), (0, .10)], o, C("F3C685"), "Suit", 40)
lathe([(.055, .10), (.055, .98), (.04, 1.02), (0, 1.03)], o, WHT, "Suit", 16)
ball(o + V(0, 0, 1.07), .085, RED, "Shiny", 14)
at("san")
flat((0, -1.75, .004), (2.5, .05, .005), WHT, bev=0)
exec(HUY)
exec(SRC[SRC.index("# ================= bóng khe"):])
