# Khung thành, bóng và thủ môn gấu trúc cho trò 10. Chạy: blender -b --python-exit-code 1 -P build.py -- <file .glb>
# Nút: bong (quả bóng, gốc ở tâm), gau (thủ môn, gốc ở chân), gau_mat, co1, co2 (cờ góc sân).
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
# ================= thủ môn gấu trúc =================
E = 24
node("gau", (E, 0, 0), "goc")
LONG, DENX, AO_, AO_D, GANG = C("FFFFFF"), C("3B3650"), C("FFC62E"), C("F08A1E"), C("FF6B4A")


def gt(p):
    q = p - V(E, 0, 0)
    m = mir(q)
    d = smin(ell(q, (0, .02, .62), (.42, .35, .44)), ell(q, (0, -.01, 1.36), (.47, .40, .40)), .07)
    d = smin(d, ell(m, (.35, .04, 1.70), (.135, .085, .135)), .03)
    d = smin(d, ell(m, (.22, -.09, .15), (.165, .215, .165)), .05)
    return smin(d, chain(m, [(.33, .0, .90), (.60, -.05, 1.10), (.80, -.10, 1.42)], [.135, .118, .108]), .05)


def gt_c(p):
    q = p - V(E, 0, 0)
    m = mir(q)
    c = np.tile(LONG, (len(p), 1))
    tay = chain(m, [(.33, .0, .90), (.60, -.05, 1.10), (.80, -.10, 1.42)], [.135, .118, .108]) < .012
    than = (q[:, 2] < 1.02) & (q[:, 2] > .30)
    c = mix(c, AO_, (than & ~(tay & (m[:, 0] > .52))) * 1.)
    c = mix(c, AO_D, (than & (np.abs(q[:, 2] - .34) < .035)) * 1.)
    c = mix(c, DENX, (tay & (m[:, 0] > .52)) * 1.)
    c = mix(c, AO_D, (tay & (np.abs(m[:, 0] - .50) < .028)) * 1.)
    c = mix(c, DENX, (q[:, 2] < .30) * 1.)
    c = mix(c, DENX, (ell(m, (.35, .04, 1.72), (.15, .10, .13)) < .012) * 1.)
    c = mix(c, C("57506F"), ss(.018, -.008, ell(m @ rot(0, 24, 0), V(.185, -.34, 1.405) @ rot(0, 24, 0), (.112, .16, .148))))
    return mix(c, C("FF9DAE"), .8 * ss(.02, -.02, ell(m, (.315, -.28, 1.235), (.065, .10, .045))))


sculpt(gt, V(E - .98, -.50, -.03), V(E + .98, .46, 1.90), .0185, 9000, gt_c, "Suit")
gf = lambda p: gt(p + V(E, 0, 0))
y = cham(gf, 0, 1.285)
ball((E, y - .012, 1.285), (.062, .038, .044), DEN, "Shiny", 14)
cuoi(V(E, 0, 0), gf, 1.215, .085, .036, .012, True)
node("gau_mat", (E, -.34, 1.41), "gau")
mat2(V(E, 0, 0), gf, .165, 1.405, 1.02, C("8A5A34"), 16, 2)
at("gau")
slab([(-.030, -.12), (.034, -.12), (.034, .12), (-.012, .12), (-.066, .068), (-.044, .045), (-.030, .058)], (E, cham(gf, 0, .72) - .006, .70), .03, XANH_D, "Suit", rot(-4, 0, 0))  # số 1 trên áo
for s in (-1, 1):  # găng tay to
    o = V(E + s * .86, -.13, 1.60)
    f = lambda p: smin(smin(ell(p, o, (.165, .085, .165)), smin(ell(p, o + V(-s * .115, 0, .15), (.052, .055, .10)), smin(ell(p, o + V(-s * .035, 0, .18), (.054, .055, .11)), ell(p, o + V(s * .05, 0, .17), (.054, .055, .11)), .02), .02), .03),
                       smin(ell(p, o + V(s * .12, 0, .125), (.050, .055, .095)), ell(p, o + V(-s * .19, -.01, .02), (.085, .055, .050)), .02), .03)
    sculpt(f, o - V(.34, .16, .24), o + V(.34, .16, .36), .0145, 1500, lambda p: mix(GANG, WHT, ss(.02, -.02, ell(p, o + V(0, -.09, -.01), (.10, .05, .09)))), "Suit")
    ring(o + V(-s * .03, .015, -.15), .115, .035, WHT, "Suit", rot(0, s * 22, 0), 22, 8)
exec(HUY)
exec(SRC[SRC.index("# ================= bóng khe"):])
