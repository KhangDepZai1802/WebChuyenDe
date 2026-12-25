# Khung thành, bóng và thủ môn gấu trúc cho trò 10. Chạy: blender -b --python-exit-code 1 -P build.py -- <file .glb>
# Nút: bong (quả bóng, gốc ở tâm), gau (thủ môn, gốc ở chân), gau_dau (đầu), gau_mat, gau_tay_l r (gốc ở vai), gau_tai_l r, co1, co2 (cờ góc sân).
import os
HERE = os.path.dirname(os.path.abspath(__file__))
__file__ = os.path.join(HERE, "..", "chung", "x")
exec(open(os.path.join(HERE, "..", "chung", "the_thao.py"), encoding="utf-8").read())
CV = open(os.path.join(HERE, "..", "tro-05-vua-muon-loai", "con_vat.py"), encoding="utf-8").read()
DEN, HONG = C("231A2C"), C("FF9FB0")
exec(CV[CV.index("def cham("):CV.index("def banh(")])
node("goc")
node("san", (0, 0, 0), "goc")
san_co(-7, 5.4, 14, 1.5)
khan_dai(6.0, 8.4, 5)
for s in (-1, 1):
    cot_den(s * 9.6, 8.6, 7.0)
    cay(s * 10.8, 7.0, 1.4)
    coc_tieu(s * 3.5, .2, 1.2)
    coc_tieu(s * 4.3, -1.3, 1.2)
    bong_bay(s * 5.4, 4.6, 3.2, 6, 1.2, 3 + s)
    co_hoi(f"co{1 if s < 0 else 2}", s * 4.7, 2.2, 2.1, .52, (("F0535F", "FFFFFF", "2F7FE6", "FFC62E", "FFFFFF"), ("2F7FE6", "FFFFFF", "F0535F", "FFC62E", "FFFFFF"))[s > 0])
    at("san")
doi([(-14, 22, 8, 5.6, C("9ED67A")), (14, 23, 9, 6.0, C("8CCB6E")), (0, 25, 13, 6.2, C("B4DFA0"))])
may([(-7, 21, 10.4, 1.7), (5.6, 22, 11.2, 1.9), (12, 21, 9.0, 1.2), (-13, 21, 8.6, 1.2)])
# vạch vôi
GY = 1.6
flat((0, GY - .02, .004), (6.8, .045, .005), WHT, bev=0)
for s in (-1, 1):
    flat((s * 3.05, GY - 1.0, .004), (.04, 1.0, .005), WHT, bev=0)
flat((0, GY - 2.0, .004), (3.09, .04, .005), WHT, bev=0)
lathe([(0, .008), (.11, .008), (.11, 0)], (0, -2.6, 0), WHT, seg=28)
for i in range(29):  # vòng cung trước vòng cấm
    a0, a1 = rad(200 + i * 5), rad(200 + (i + 1) * 5)
# khung thành: cột tròn trắng, khung sau
W, H, S = 2.45, 2.15, 1.05
for a, b in (((-W, GY, 0), (-W, GY, H)), ((W, GY, 0), (W, GY, H)), ((-W, GY, H), (W, GY, H))):
    tube([a, b], .075, WHT, "Shiny", 18, 1)
for s in (-1, 1):
    ball((s * W, GY, H), .075, WHT, "Shiny", 14)
    tube([(s * W, GY, H), (s * W, GY + S * .55, H - .06), (s * W, GY + S, 0)], .032, C("DDE6F6"), "Suit", 8, 3)
tube([(-W, GY + S, .02), (W, GY + S, .02)], .032, C("DDE6F6"), "Suit", 8, 1)
for i in range(3):  # sọc màu trên cột
    for s in (-1, 1):
        lathe([(.078, 0), (.078, .16)], (s * W, GY, .18 + i * .36), [[XANH, C("FFC62E"), C("F0535F")][i]] * 2, "Suit", 18)["ao"] = False
# ================= bóng =================
node("bong", (20, 0, 0), "goc")
g = (1 + 5 ** .5) / 2
ICO = np.array([(0, s, t * g) for s in (-1, 1) for t in (-1, 1)] + [(s, t * g, 0) for s in (-1, 1) for t in (-1, 1)] + [(t * g, 0, s) for s in (-1, 1) for t in (-1, 1)])
ICO /= np.linalg.norm(ICO, axis=1)[:, None]
BC, RBB = V(20, 0, 0), .27


def bcol(p):
    n = (p - BC) / np.linalg.norm(p - BC, axis=1)[:, None]
    q = np.sort(n @ ICO.T, axis=1)
    c = np.tile(WHT, (len(p), 1))
    ke = (q[:, -1] - q[:, -2] < .035) & (q[:, -1] < .93)  # đường khâu
    c = mix(c, C("AEBBD6"), ke * 1.)
    return mix(c, C("26356B"), ss(.930, .940, q[:, -1]))


sculpt(lambda p: np.linalg.norm(p - BC, axis=1) - RBB, BC - .32, BC + .32, .0125, 9000, bcol, "Shiny")
# ================= thủ môn gấu trúc: mỗi mảng màu là một khối riêng nên viền sắc, lông trắng không bị bóng khe làm xám =================
E = 24
Z0 = V(E, 0, 0)
LONG, DENX, AO_, AO_D, GANG, HONG_ = C("FFFFFF"), C("3D3A5C"), C("FFC21F"), C("F47B20"), C("FF5B45"), C("FF9DB2")
sach = []


def S(f, lo, hi, t, c, vox=.015, mat="Suit"):
    o = sculpt(lambda p: f(p - Z0), Z0 + V(*lo), Z0 + V(*hi), vox, t, c, mat)
    o["ao"] = False
    return o


def B(c, r, col, mat="Suit", n=18, R=None):
    o = ball(Z0 + V(*c), r, col, mat, n, R)
    o["ao"] = False
    return o


node("gau", tuple(Z0), "goc")
than_ = lambda p: smin(ell(p, (0, .02, .56), (.36, .31, .36)), ell(p, (0, .01, .80), (.27, .25, .25)), .08)
for s in (-1, 1):  # chân ngắn mập, đế có đệm hồng
    S(lambda p: smin(ell(p, (s * .19, .0, .17), (.150, .165, .17)), ell(p, (s * .20, -.10, .115), (.165, .215, .125)), .05), (s * .19 - .24, -.36, -.03), (s * .19 + .24, .24, .40), 1500, DENX)
    B((s * .20, -.300, .125), (.062, .022, .050), HONG_)
    for k in (-1, 0, 1):
        B((s * .20 + k * .062, -.283, .195 - abs(k) * .014), (.022, .016, .022), HONG_, n=10)
S(than_, (-.44, -.38, .14), (.44, .40, 1.10), 3000, AO_)
S(lambda p: smax(than_(p) - .014, p[:, 2] - .40, .012), (-.46, -.40, .10), (.46, .42, .46), 1800, C("3E7BFA"))  # quần xanh
S(lambda p: smax(than_(p) - .022, np.abs(p[:, 2] - .405) - .022, .012), (-.46, -.40, .34), (.46, .42, .47), 1500, WHT)
for s in (-1, 1):  # hai sọc áo cam
    S(lambda p: smax(than_(p) - .010, np.abs(np.abs(p[:, 0]) - .205) - .030, .010), (s * .205 - .06, -.38, .42), (s * .205 + .06, .40, .98), 900, AO_D)
yb = cham(than_, 0, .66)
o = lathe([(0, 0), (.125, 0), (.125, .016), (.112, .026), (0, .028)], Z0 + V(0, yb + .014, .655), WHT, "Suit", 36, FRONT)
o["ao"] = False
slab([(-.024, -.078), (.030, -.078), (.030, .078), (-.008, .078), (-.052, .040), (-.036, .020), (-.024, .030)], Z0 + V(-.0, yb - .020, .655), .022, AO_D, "Suit")["ao"] = False
ring(Z0 + V(0, .0, .985), .215, .040, AO_D, "Suit", None, 32, 10)["ao"] = False

# tay: gốc xoay ở vai, đang giơ cao
for s, k in ((-1, "l"), (1, "r")):
    node(f"gau_tay_{k}", tuple(Z0 + V(s * .27, .0, .86)), "gau")
    S(lambda p: chain(p, [(s * .22, .0, .84), (s * .44, -.03, .93)], [.130, .135], .02), (s * .33 - .30, -.20, .66), (s * .33 + .30, .18, 1.12), 900, AO_)
    S(lambda p: chain(p, [(s * .46, -.03, .94), (s * .66, -.08, 1.14)], [.112, .108], .02), (s * .56 - .26, -.24, .78), (s * .56 + .26, .12, 1.30), 800, DENX)
    o = ring(Z0 + V(s * .485, -.036, .955), .118, .030, AO_D, "Suit", rot(0, s * 58, 0), 28, 10)
    o["ao"] = False
    g = V(s * .74, -.11, 1.30)  # găng to: lòng găng, bốn ngón mập
    S(lambda p: ell(p, g, (.185, .110, .175)), g - V(.22, .15, .21), g + V(.22, .15, .21), 1100, GANG, .013)
    for x0, x1, z1 in ((-.115, -.165, .235), (0, 0, .290), (.115, .165, .235)):
        A, D_ = g + V(x0, .0, .09), g + V(x1, -.005, z1)
        S(lambda p: chain(p, [tuple(A), tuple(D_)], [.074, .070], .01), np.minimum(A, D_) - .10, np.maximum(A, D_) + .10, 520, GANG, .012)
    A, D_ = g + V(-s * .13, -.02, -.02), g + V(-s * .255, -.03, .075)
    S(lambda p: chain(p, [tuple(A), tuple(D_)], [.074, .066], .01), np.minimum(A, D_) - .10, np.maximum(A, D_) + .10, 460, GANG, .012)
    B(g + V(0, -.075, .0), (.120, .050, .110), C("FFF1E0"))
    o = ring(Z0 + g + V(-s * .055, .010, -.150), .118, .040, WHT, "Suit", rot(0, s * 24, 0), 28, 10)
    o["ao"] = False

# đầu: to, tròn, hai má phính
node("gau_dau", tuple(Z0 + V(0, .0, 1.02)), "gau")


def dg(p):
    d = ell(p, (0, .0, 1.42), (.500, .415, .405))
    return smin(d, ell(mir(p), (.235, -.10, 1.285), (.245, .270, .200)), .10)


S(dg, (-.60, -.50, .94), (.60, .48, 1.90), 5200, LONG, .0145)
for s, k in ((-1, "l"), (1, "r")):
    node(f"gau_tai_{k}", tuple(Z0 + V(s * .335, .03, 1.715)), "gau_dau")
    R = rot(0, s * 24, s * 10)
    B((s * .365, .03, 1.79), (.150, .085, .150), DENX, n=26, R=R)
    B((s * .368, -.040, 1.795), (.090, .032, .092), C("6E688F"), n=20, R=R)
at("gau_dau")
for s in (-1, 1):  # mảng quanh mắt hình giọt nước nghiêng, ôm theo mặt
    L = lambda p: smin(ell((p - V(s * .195, 0, 1.425)) @ rot(0, s * 28, 0), (0, 0, 0), (.128, 9, .165)), ell((p - V(s * .235, 0, 1.360)) @ rot(0, s * 28, 0), (0, 0, 0), (.122, 9, .115)), .03)
    S(lambda p: smax(smax(dg(p) - .012, -dg(p) - .030, .006), np.maximum(L(p), p[:, 1] + .02), .010), (s * .21 - .24, -.52, 1.16), (s * .21 + .24, .02, 1.68), 2000, DENX, .0115)
    y = cham(dg, s * .335, 1.225)
    B((s * .335, y + .004, 1.225), (.072, .022, .044), HONG_, R=rot(0, 0, s * 42))
yn = cham(dg, 0, 1.300)
S(lambda p: ell(p, (0, yn + .035, 1.262), (.145, .085, .098)), (-.18, yn - .08, 1.14), (.18, yn + .14, 1.38), 900, LONG, .0115)
B((0, yn - .052, 1.318), (.058, .032, .040), DEN, "Shiny")
B((-.016, yn - .080, 1.332), (.014, .008, .009), WHT, "Soft", 8)
fm = lambda p: np.minimum(dg(p), ell(p, (0, yn + .035, 1.262), (.145, .085, .098)))
cuoi(Z0, fm, 1.238, .060, .030, .012, True)
node("gau_mat", tuple(Z0 + V(0, -.36, 1.43)), "gau_dau")
for s in (-1, 1):  # mắt: tròng trắng tách hẳn khỏi mảng tối, con ngươi to, hai đốm sáng
    R = rot(2, 0, s * 20)
    q = V(s * .185, cham(dg, s * .185, 1.430) - .012, 1.430)
    B(q, (.084, .030, .100), WHT, "Shiny", 22, R)
    B(q + R @ V(-s * .008, -.016, -.002), (.068, .024, .084), C("6A4126"), "Shiny", 20, R)
    B(q + R @ V(-s * .008, -.024, .004), (.052, .022, .068), DEN, "Shiny", 20, R)
    B(q + R @ V(-.024, -.040, .036), (.022, .010, .026), WHT, "Soft", 10, R)
    B(q + R @ V(.022, -.042, -.034), (.012, .007, .014), WHT, "Soft", 8, R)
at("gau_dau")  # mầm trúc trên đầu
o = tube([Z0 + V(0, .0, 1.80), Z0 + V(.005, -.005, 1.90), Z0 + V(.0, -.01, 1.96)], .017, C("5DB53C"), "Suit", 8, 3)
o["ao"] = False
for s in (-1, 1):
    B((s * .085, -.012, 1.985), (.092, .020, .040), C("7ED957"), R=rot(0, -s * 26, 0))
exec(HUY)
exec(SRC[SRC.index("# ================= bóng khe"):])
