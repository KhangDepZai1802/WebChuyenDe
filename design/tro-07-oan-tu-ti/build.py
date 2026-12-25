# Ao làng, thủy đình múa rối nước, chú Tễu và sáu bàn tay cho trò 7. Chạy: blender -b --python-exit-code 1 -P build.py -- <file .glb>
# Nút: teu (gốc ngang mặt nước), teu_dau, teu_mat, teu_tay (vai phải, giơ tay), teu_co (cổ tay, gắn bàn tay to); t0..t2 (búa, kéo, bao của Tễu), e0..e2 (của em), gốc ở cổ tay; tv0.., ev0.. là bản đồ vật (cây búa, cái kéo, cái bao);
# sao (sào tre), la1..la3 (lá sen để ba bàn tay), thung (thuyền thúng), vit1, vit2, ca, sen (lá sen úp đầu Tễu), co1, co2.
import os
HERE = os.path.dirname(os.path.abspath(__file__))
exec(open(os.path.join(HERE, "..", "chung", "hoi_lang.py"), encoding="utf-8").read().replace("__file__", 'os.path.join(HERE, "..", "chung", "x")'))
CV = open(os.path.join(HERE, "..", "tro-05-vua-muon-loai", "con_vat.py"), encoding="utf-8").read()
DEN, HONG = C("231A2C"), C("FF9FB0")
exec(CV[CV.index("def cham("):CV.index("def banh(")])
node("goc")
node("lang", (0, 0, 0), "goc")
flat((0, 13, -.02), (24, 6.2, .20), CO, bev=.1)
doi([(-9, 17, 7, 3.4, C("9ED67A")), (6, 18, 8, 3.9, C("8CCB6E")), (0, 20, 10, 4.8, C("B4DFA0")), (13, 15, 5, 2.8, C("A7DA84")), (-15, 16, 5, 3.0, C("88C76A"))])
may([(-6.5, 16, 7.0, 1.5), (5.5, 17, 7.8, 1.7), (11, 16, 6.0, 1.2), (-12, 16, 5.8, 1.2)])
cay_da(-6.8, 8.6, 1.15)
tre(6.6, 8.2, 8, 1.2)
tre(8.6, 7.6, 5, 1.0, 5)
tre(-9.6, 8.0, 5, 1.0, 9)
for i in range(26):  # bờ ao: đá và cụm cỏ
    x = -12.5 + i
    ball((x + .3 * sin(i * 3.1), 6.75 + .12 * cos(i * 2.3), .05), (.48, .30, .26), [C("C9C2B2"), C("B7AFA0"), C("D8D1C2")][i % 3], n=9)
# ================= thủy đình =================
Y = 3.0
box((0, Y, .30), (2.95, 1.25, .10), GO, bev=.03)
box((0, Y - .02, .20), (2.80, 1.15, .06), GO_D, bev=.02)
for x in (-2.6, -1.3, 0, 1.3, 2.6):
    tube([(x, Y - 1.0, -.7), (x, Y - 1.0, .22)], .10, GO_D, m=10, sub=1)
for i in range(12):  # lan can thấp
    if abs(i - 5.5) > 2.6:
        x = -2.75 + i * .5
        lathe([(.05, .40), (.07, .46), (.04, .55), (.07, .66), (.05, .74)], (x, Y - 1.12, 0), SON, "Suit", 10)
for s in (-1, 1):
    box((s * 2.2, Y - 1.12, .77), (.72, .06, .04), SON_D, bev=.02)
X = (-2.65, -1.55, 1.55, 2.65)
for x in X:
    lathe([(.19, .40), (.19, .47), (.13, .52), (.12, 2.40), (.17, 2.46), (.17, 2.54)], (x, Y - .95, 0), [C("F0D3A6")] * 2 + [SON] * 2 + [VANG] * 2, "Suit", 18)
flat((0, Y + .9, 1.45), (2.6, .05, 1.05), GO_D, bev=0)
for i in range(29):  # mành tre che người điều khiển
    x = -2.45 + i * .175
    tube([(x, Y - .62, .44), (x, Y - .62, 1.92 if abs(x) < 1.5 else 2.36)], .082, [C("F2CE72"), C("DDAA45")][i % 2], m=7, sub=1)
for z in (.75, 1.45):
    box((0, Y - .73, z), (2.5, .02, .035), SON, bev=.01)
box((0, Y - .95, 2.48), (2.95, .12, .12), SON_D, bev=.03)
for i in range(15):  # diềm vải răng cưa
    slab([(-.19, .16), (.19, .16), (.19, 0), (0, -.22), (-.19, 0)], (-2.63 + i * .376, Y - 1.08, 2.24), .03, [RED, YEL, GRN, YEL][i % 4], "Suit")
box((0, Y - 1.14, 2.20), (1.18, .05, .27), NAVY, "Suit", bev=.03)
for s in (-1, 1):
    box((0, Y - 1.15, 2.20 + s * .27), (1.24, .07, .035), GOLD, "Gold", bev=.02)
    box((s * 1.21, Y - 1.15, 2.20), (.035, .07, .30), GOLD, "Gold", bev=.02)
tile_roof((0, Y - .1, 2.58), 3.7, 1.75, .78, .50)
flat((0, Y, 3.45), (1.9, .5, .22), SON, bev=.02)
for x in (-1.5, -.75, 0, .75, 1.5):
    box((x, Y - .52, 3.45), (.26, .02, .13), C("FFC766"), "Den", bev=0)["ao"] = False
tile_roof((0, Y - .1, 3.62), 2.6, 1.15, .72, .42)
for s in (-1, 1):
    den((s * 2.12, Y - 1.25, 1.95), .24)
    den((s * 3.35, Y - 1.5, 2.45), .19, C("FFC02E"))
    co_hoi(f"co{1 if s < 0 else 2}", s * 4.35, 2.6, 3.4, .95, (("E3364A", "FFCB2E", "2FA85C", "3C8CF0", "FFFFFF"), ("3C8CF0", "FFCB2E", "E3364A", "2FA85C", "FFCB2E"))[s > 0])
    at("lang")
    day_den((s * 4.35, 2.6, 3.45), (s * 3.3, Y - 1.4, 2.9), .22, 2, .16)


def lasen(c, r, col=LEAF_D, cup=.10, mat="Soft", R=None):
    """Lá sen tròn hơi lõm, có gân, khuyết một góc."""
    c = V(*c)
    n, m = 40, 6
    v, f = [], []
    for j in range(m + 1):
        t = j / m
        for i in range(n):
            a = 2 * pi * i / n
            k = 1 - .28 * max(0, 1 - abs(((a + pi / 2 + pi) % (2 * pi)) - pi) / .22) * t
            v.append((r * t * k * cos(a), r * t * k * sin(a), cup * r * t * t + .012 * sin(a * 9) * t))
    for j in range(m):
        for i in range(n):
            q = (i + 1) % n
            f.append((j * n + i, j * n + q, (j + 1) * n + q, (j + 1) * n + i))
    v = np.array(v)
    k = len(v)
    vv = np.r_[v, v - V(0, 0, .03)]
    ff = f + [tuple(k + i for i in q[::-1]) for q in f] + [(m * n + i, m * n + (i + 1) % n, k + m * n + (i + 1) % n, k + m * n + i) for i in range(n)]
    R = np.eye(3) if R is None else R
    ang = np.arctan2(vv[:, 1], vv[:, 0])
    rr = np.hypot(vv[:, 0], vv[:, 1]) / r
    return mesh(vv @ R.T + c, ff, lambda p: mix(mix(col, C("A5DE72"), .55 * ss(.80, 1., np.abs(np.cos(ang * 5.5)))), C("C8EE8E"), ss(.88, 1, rr) * .8), mat)


def hoasen(c, k=1., bup=False):
    c = V(*c)
    tube([c - V(0, 0, .9 * k), c], .03 * k, LEAF_D, m=6, sub=1)
    if bup:
        ball(c + V(0, 0, .16 * k), (.12 * k, .12 * k, .22 * k), C("FF7FAE"), n=12)
        return
    for lop, (n, til, L, w) in enumerate(((8, 58, .36, .115), (7, 34, .34, .105), (5, 14, .28, .09))):
        for i in range(n):
            R = rot(0, 0, 360 / n * (i + lop * .5)) @ rot(0, til, 0)
            ball(c + V(0, 0, .04 * k) + R @ V(.02 * k, 0, L * .5 * k), (.035 * k, w * k, L * .55 * k), lambda p, c=c: mix(C("FFE1EC"), C("FF7FAE"), ss(.05 * k, .38 * k, np.linalg.norm(p - c, axis=1))), n=10, R=R)
    lathe([(.05 * k, .06 * k), (.09 * k, .20 * k), (0, .21 * k)], c, YEL, "Soft", 12)


for x, y, r in ((-3.4, .2, .55), (-3.9, 1.2, .42), (-2.9, 1.3, .36), (3.7, .9, .50), (4.2, -.2, .60), (3.2, 1.6, .34), (-4.6, -.8, .55), (5.2, 1.4, .45), (-5.6, 1.0, .5)):
    lasen((x, y, .02), r)
for x, y, z, k, b in ((-3.55, .75, .52, .95, 0), (-4.3, .3, .78, .8, 1), (3.9, .45, .60, 1.0, 0), (4.75, .6, .9, .8, 1), (3.35, 1.25, .42, .65, 1), (-5.0, 1.5, .7, .9, 0), (5.7, .5, .6, .8, 0)):
    hoasen((x, y, z), k, b)

# ================= chú Tễu: mỗi mảng màu là một khối riêng nên viền sắc nét, da không bị lem =================
node("teu", (0, 0, 0), "goc")
DA, TOC, DOV, DOV_D, HONGM = C("FFCDB0"), C("33294A"), C("F0384A"), C("C4203A"), C("FF8A8F")


def S(f, lo, hi, t, c, vox=.0135, mat="Suit"):
    o = sculpt(f, V(*lo), V(*hi), vox, t, c, mat)
    o["ao"] = False
    return o


def B(c, r, col, mat="Suit", n=18, R=None):
    o = ball(V(*c), r, col, mat, n, R)
    o["ao"] = False
    return o


def than_(p):
    """Thân tròn như quả trứng, bụng phệ."""
    return smin(ell(p, (0, .02, .34), (.345, .310, .335)), ell(p, (0, .03, .64), (.245, .215, .22)), .10)


def ao_(p):
    """Áo ghi lê: vỏ ôm thân, xẻ ngực tròn để lộ bụng."""
    m = np.abs(p[:, 0])
    ho = .085 + .30 * np.clip(.74 - p[:, 2], 0, 1) ** 1.15  # nửa bề rộng chỗ hở, càng xuống càng rộng
    trc = np.where(p[:, 1] < .05, ho - m, -1.)
    d = smax(than_(p) - .026, .30 - p[:, 2], .02)
    return smax(d, trc, .022)


S(than_, (-.42, -.36, -.06), (.42, .40, .92), 3200, DA)
B((0, cham(than_, 0, .345) + .003, .345), (.020, .010, .024), C("E89B78"), n=10)  # rốn
S(ao_, (-.42, -.38, .24), (.42, .42, .92), 4200, DOV, .0115)
for s in (-1, 1):  # viền vàng hai vạt áo
    P = []
    for t in np.linspace(.335, .745, 12):
        x = s * (.085 + .30 * max(0, .74 - t) ** 1.15 + .010)
        P.append((x, cham(lambda p: than_(p) - .026, x, t) - .002, t))
    tube(P, .0165, VANG, "Suit", 8, 3)["ao"] = False
S(lambda p: smax(than_(p) - .040, np.abs(p[:, 2] - .125) - .200, .03), (-.44, -.40, -.12), (.44, .42, .38), 1900, DOV_D)  # quần
S(lambda p: smax(than_(p) - .058, np.abs(p[:, 2] - .315) - .034, .018), (-.46, -.42, .25), (.46, .44, .38), 1700, VANG)  # khăn thắt lưng
yk = cham(lambda p: than_(p) - .058, 0, .30)
B((0, yk - .012, .312), (.062, .036, .052), VANG, n=16)
for s in (-1, 1):  # hai dải khăn
    o = slab([(-.036, .03), (.036, .03), (.052, -.17), (.0, -.145), (-.052, -.17)], (s * .055, yk - .010, .255), .034, VANG, "Suit", rot(-4, s * -15, 0))
    o["ao"] = False
# tay trái chống hông
S(lambda p: chain(p, [(-.21, .02, .715), (-.45, -.03, .60)], [.098, .090], .02), (-.60, -.18, .46), (-.08, .18, .86), 900, DOV)
S(lambda p: chain(p, [(-.44, -.03, .605), (-.475, -.08, .56), (-.375, -.235, .455)], [.076, .078, .080], .03), (-.60, -.38, .33), (-.27, .10, .72), 900, DA)
ring(V(-.445, -.032, .603), .080, .022, VANG, "Suit", rot(0, -64, 0), 26, 9)["ao"] = False

# đầu: tròn to, hai má phính
node("teu_dau", (0, .02, .88), "teu")


def da(p):
    d = ell(p, (0, .0, 1.225), (.415, .360, .365))
    return smin(d, ell(mir(p), (.190, -.11, 1.105), (.205, .205, .160)), .08)


S(da, (-.50, -.46, .80), (.50, .42, 1.64), 5200, DA, .014)
for s in (-1, 1):  # tai và lòng tai
    B((s * .420, .03, 1.185), (.062, .055, .090), DA, n=18)
    B((s * .452, -.012, 1.185), (.030, .026, .052), HONGM, n=12)
B((0, cham(da, 0, 1.165) - .006, 1.165), (.050, .040, .040), C("FFB694"), n=16)  # mũi tròn
for s in (-1, 1):  # má hồng: hai miếng tròn ôm mặt
    y = cham(da, s * .286, 1.098)
    B((s * .286, y + .006, 1.098), (.072, .020, .048), HONGM, R=rot(-8, 0, s * 36))
# tóc để chỏm: ba búi tròn buộc nơ, chỏm tóc trước trán
S(lambda p: smax(da(p) - .018, np.maximum(np.hypot(p[:, 0], p[:, 1] - .03) - .190, 1.30 - p[:, 2]), .014), (-.24, -.20, 1.40), (.24, .26, 1.66), 1300, TOC, .0115)
for s in (-1, 1):
    S(lambda p: smax(da(p) - .018, np.linalg.norm(p - V(s * .330, .03, 1.440), axis=1) - .120, .014), (s * .33 - .15, -.13, 1.28), (s * .33 + .15, .19, 1.60), 900, TOC, .0115)
    B((s * .392, .03, 1.545), (.118, .115, .112), TOC, "Soft", 22)
    ring(V(s * .352, .03, 1.482), .068, .024, DOV, "Suit", rot(0, s * 44, 0), 24, 9)["ao"] = False
B((0, .03, 1.735), (.122, .118, .118), TOC, "Soft", 22)
ring(V(0, .03, 1.632), .078, .026, DOV, "Suit", None, 26, 9)["ao"] = False
for s in (-1, 1):  # nơ đỏ trước búi giữa
    B((s * .068, -.070, 1.640), (.058, .026, .040), DOV, n=16, R=rot(0, s * -20, 0))
B((0, -.086, 1.638), (.024, .022, .024), DOV_D, n=12)
for s in (-1, 1):  # chân mày cong vui
    P = [(s * x, cham(da, s * x, z) - .006, z) for x, z in ((.105, 1.412), (.140, 1.436), (.185, 1.438), (.222, 1.418))]
    tube(P, .0150, TOC, "Suit", 8, 3)["ao"] = False
cuoi(V(0, 0, 0), da, 1.082, .098, .042, .013, True)
node("teu_mat", (0, -.30, 1.25), "teu_dau")
for s in (-1, 1):  # mắt to tròn: con ngươi nâu, hai đốm sáng
    R = rot(3, 0, s * 17)
    q = V(s * .168, cham(da, s * .168, 1.250) - .004, 1.250)
    B(q, (.088, .031, .108), DEN, "Shiny", 22, R)
    B(q + R @ V(0, -.014, -.029), (.068, .025, .066), C("9A5A32"), "Shiny", 18, R)
    B(q + R @ V(0, -.022, .002), (.048, .022, .062), DEN, "Shiny", 18, R)
    B(q + R @ V(-.026, -.034, .044), (.028, .011, .033), WHT, "Soft", 10, R)
    B(q + R @ V(.026, -.037, -.040), (.015, .008, .017), WHT, "Soft", 8, R)
# tay phải giơ lên, cầm món đồ
at("teu")
node("teu_tay", (.24, .0, .72), "teu")
S(lambda p: chain(p, [(.19, .0, .715), (.470, -.05, .700)], [.098, .092], .02), (.06, -.20, .56), (.60, .14, .86), 900, DOV)
S(lambda p: chain(p, [(.46, -.05, .700), (.560, -.065, .735), (.680, -.10, .925)], [.076, .078, .078], .03), (.34, -.22, .58), (.80, .06, 1.04), 900, DA)
ring(V(.472, -.050, .700), .080, .022, VANG, "Suit", rot(0, 92, 0), 26, 9)["ao"] = False
B((.688, -.10, .965), (.098, .090, .088), DA, n=20)  # nắm tay tròn
node("teu_co", (.688, -.10, .98), "teu_tay")

# ================= sáu bàn tay hoạt hình: mập, ba ngón và ngón cái, nhìn là biết búa, kéo, bao =================
def ngon(o, P, R, c, dau=None, t=700):
    """Một ngón tay mập, đầu tròn; tách khối để khe giữa các ngón rõ nét."""
    P = [V(*q) for q in P]
    lo, hi = np.min(P, 0) - max(R) - .03, np.max(P, 0) + max(R) + .03
    col = c if dau is None else (lambda p: mix(np.tile(c, (len(p), 1)), dau, .75 * ss(max(R) * 1.5, max(R) * .5, np.linalg.norm(p - o - P[-1], axis=1))))
    sculpt(lambda p: chain(p - o, P, R, .03), o + lo, o + hi, .0125, t, col, "Suit")


def bantay(o, k, c, dau, vien, nut):
    """k: 0 búa, 1 kéo, 2 bao. Gốc ở cổ tay, lòng bàn tay nhìn về -Y."""
    q = (.245, .165, .215) if k == 0 else (.215, .125, .20)
    zc = .285 if k == 0 else .26
    sculpt(lambda p: smin(ell(p - o, (0, 0, zc), q), chain(p - o, [(0, 0, -.02), (0, 0, .14)], [.115, .13]), .06), o + V(-.30, -.22, -.12), o + V(.30, .22, .56), .013, 1800, c, "Suit")
    if k == 0:  # nắm đấm: ba đốt ngón tròn mập, ngón cái vắt ngang
        for x in (-.155, .0, .155):
            ngon(o, [(x, -.07, .445), (x * 1.02, -.165, .40), (x * .98, -.155, .285)], [.084, .088, .080], c)
        ngon(o, [(.225, -.04, .20), (.13, -.185, .185), (-.045, -.225, .205)], [.078, .076, .072], c, dau)
    elif k == 1:  # hai ngón xòe chữ V, ngón kia gập, ngón cái đè lên
        ngon(o, [(-.075, -.01, .36), (-.135, -.02, .54), (-.215, -.02, .74)], [.086, .084, .078], c, dau)
        ngon(o, [(.075, -.01, .36), (.135, -.02, .54), (.215, -.02, .74)], [.086, .084, .078], c, dau)
        ngon(o, [(.165, -.05, .32), (.155, -.135, .315), (.120, -.140, .24)], [.074, .076, .068], c)
        ngon(o, [(-.185, -.03, .20), (-.10, -.145, .215), (.06, -.175, .25)], [.074, .073, .068], c, dau)
    else:  # xòe cả bàn tay, có trái tim ở giữa
        for x0, x1, z1 in ((-.135, -.235, .665), (0, 0, .745), (.135, .235, .665)):
            ngon(o, [(x0, 0, .36), ((x0 + x1) / 2, -.01, (z1 + .37) / 2), (x1, -.005, z1)], [.088, .086, .080], c, dau)
        ngon(o, [(.14, -.01, .19), (.27, -.03, .27), (.385, -.03, .375)], [.082, .080, .074], c, dau)
        yb = cham(lambda p: ell(p, (0, 0, zc), q), 0, .27)
        T = np.linspace(0, 2 * pi, 40, endpoint=False)
        slab([(.0052 * 16 * sin(t) ** 3, .0052 * (13 * cos(t) - 5 * cos(2 * t) - 2 * cos(3 * t) - cos(4 * t))) for t in T], o + V(0, yb - .001, .275), .024, dau, "Suit")
    lathe([(.10, -.09), (.165, -.085), (.190, -.045), (.190, .0), (.165, .04), (.12, .05)], o, vien, "Suit", 32)
    for i in range(10):
        t = i * pi / 5
        ball(o + V(.186 * cos(t), .186 * sin(t), -.022), .026, nut, "Shiny", 8)


def mat_vat(o, y, z, k=1.):
    """Mặt cười đơn giản cho đồ vật: mắt đen bóng có đốm sáng, má hồng."""
    for s in (-1, 1):
        ball(o + V(s * .085 * k, y, z), (.030 * k, .016 * k, .042 * k), DEN, "Shiny", 14)
        ball(o + V(s * .085 * k - .009 * k, y - .014 * k, z + .016 * k), (.011 * k, .006 * k, .014 * k), WHT, "Soft", 8)["ao"] = False
        ball(o + V(s * .145 * k, y + .012, z - .045 * k), (.032 * k, .012 * k, .021 * k), HONG, "Suit", 12)["ao"] = False
    tube([o + V(a * .038 * k, y - .006, z - .040 * k + .020 * k * a * a) for a in np.linspace(-1, 1, 7)], .0085 * k, DEN, "Shiny", 7, 2)


def dovat(o, k, c, c_d):
    """Bản đồ vật: cây búa đồ chơi, cái kéo, cái bao vải."""
    if k == 0:
        lathe([(0, -.12), (.058, -.11), (.066, -.05), (.052, .10), (.050, .42), (0, .43)], o, C("E8AE62"), "Suit", 24)
        for x0, x1, r, cc in ((-.20, .20, .185, c), (-.29, -.185, .205, C("FFC62E")), (.185, .29, .205, C("FFC62E"))):
            lathe([(0, x0), (r * .90, x0), (r, x0 + .025), (r, x1 - .025), (r * .90, x1), (0, x1)], o + V(0, 0, .52), cc, "Shiny", 44, rot(0, 90, 0))
        mat_vat(o, -.188, .545, 1.15)
    elif k == 1:
        for s in (-1, 1):
            R = rot(0, s * 17, 0)
            slab([(-.062, -.02), (.050, -.02), (.058, .16), (.030, .42), (.0, .50), (-.045, .44), (-.066, .20)][::1 if s > 0 else -1] if s > 0 else [(-x, z) for x, z in [(-.062, -.02), (.050, -.02), (.058, .16), (.030, .42), (.0, .50), (-.045, .44), (-.066, .20)]][::-1], o + V(0, s * .022, .33), .036, C("E4EBF7"), "Shiny", R)
            tube([o + V(0, s * .022, .33), o + V(-s * .075, s * .01, .20)], .046, c, "Suit", 12, 2)
            ring(o + V(-s * .155, 0, .055), .118, .046, c, "Suit", rot(90, 0, 0), 36, 14)
        ball(o + V(0, -.050, .345), (.044, .024, .044), C("FFC62E"), "Shiny", 18)
        for s in (-1, 1):
            ball(o + V(s * .155, .0, .055), (.082, .030, .082), mix(c, WHT, [.72])[0], "Suit", 18)
            ball(o + V(s * .146, -.029, .062), (.026, .012, .036), DEN, "Shiny", 14)
            ball(o + V(s * .146 - .008, -.039, .076), (.010, .005, .012), WHT, "Soft", 8)["ao"] = False
            ball(o + V(s * .185, -.024, .026), (.022, .010, .015), HONG, "Suit", 10)["ao"] = False
        tube([o + V(a * .034, -.060, .245 + .020 * a * a) for a in np.linspace(-1, 1, 7)], .0085, DEN, "Shiny", 7, 2)
        ball(o + V(0, -.018, .250), (.070, .030, .052), mix(c, WHT, [.72])[0], "Suit", 16)
    else:
        f = lambda p: smin(ell(p - o, (0, 0, .22), (.29, .215, .27)), smin(ell(p - o, (0, 0, .47), (.10, .09, .10)), ell(p - o, (0, 0, .62), (.17, .13, .055)), .07), .09)
        sculpt(f, o + V(-.34, -.26, -.08), o + V(.34, .26, .72), .013, 3600, lambda p: mix(np.tile(C("F3CF8E"), (len(p), 1)), C("DDAE62"), .55 * (np.sin((p[:, 0] - o[0]) * 62) * np.sin(p[:, 2] * 62) > .35)), "Soft")
        ring(o + V(0, 0, .49), .112, .034, c, "Suit", None, 28, 10)
        for s in (-1, 1):
            slab([(0, 0), (.15, .075), (.15, -.075)], o + V(s * .02, -.125, .49), .045, c, "Suit", rot(0, 0 if s > 0 else 180, 0))
        ball(o + V(0, -.14, .49), .040, c_d, "Suit", 12)
        mat_vat(o, cham(lambda p: f(p + o), .09, .25) - .004, .25, 1.2)


for who, c, dau, vien_, nut, o0 in (("t", C("FFD0A6"), C("FF9C8C"), DOV, C("FFD35C"), 20), ("e", C("86B4FF"), C("CFE2FF"), C("FFC21F"), RED, 26)):
    for k in range(3):
        o = V(o0 + k * 1.6, 0, 0)
        node(f"{who}{k}", tuple(o), "goc")
        bantay(o, k, c, dau, vien_, nut)
        o = o + V(0, 0, 4)
        node(f"{who}v{k}", tuple(o), "goc")
        dovat(o, k, [RED, BLU][who == "e"], [C("B4232F"), C("1C62A8")][who == "e"])
node("sao", (32, 0, 0), "goc")
tube([(32, 0, -2.2), (32, 0, -.05)], .050, C("E3C06A"), "Suit", 10, 1)
for z in (-.35, -.8, -1.25, -1.7):
    ring((32, 0, z), .052, .014, C("B98A3A"), "Suit", None, 14, 6)
for i in range(3):
    node(f"la{i + 1}", (34 + i * 2, 0, 0), "goc")
    lasen((34 + i * 2, 0, .02), .62, [C("4FAE58"), C("45A352"), C("58B65C")][i], .16)
node("sen", (42, 0, 0), "goc")
lasen((42, 0, 0), .46, C("4FAE58"), -.42)
tube([(42, 0, 0), (42.03, 0, .16)], .025, LEAF_D, m=6, sub=1)

# ================= thuyền thúng, vịt, cá chép gỗ =================
node("thung", (45, 0, 0), "goc")
lathe([(.0, -.18), (.45, -.14), (.72, .04), (.84, .30), (.88, .34), (.90, .40), (.84, .42), (.78, .32), (.62, .06), (0, -.04)], (45, 0, 0), lambda p: mix(C("C9914A"), C("9A6530"), (np.sin(np.arctan2(p[:, 1], p[:, 0] - 45) * 30) * np.sin(p[:, 2] * 60) > .1) * .7), "Soft", 72)
ring((45, 0, .38), .86, .05, C("E3B25F"), "Soft", None, 44, 8)
for i in range(2):
    x = 48 + i * 1.5
    node(f"vit{i + 1}", (x, 0, 0), "goc")
    c = [WHT, C("FFE07A")][i]
    sculpt(lambda p: smin(ell(p, (x, .06, .10), (.20, .28, .16)), smin(ell(p, (x, -.19, .36), (.125, .13, .125)), chain(p, [(x, .28, .16), (x, .40, .30)], [.10, .03], .03), .06), .09), V(x - .28, -.40, -.10), V(x + .28, .50, .54), .018, 900, c)
    ball((x, -.34, .345), (.062, .075, .026), ORG, "Shiny", 10)
    for s in (-1, 1):
        ball((x + s * .075, -.285, .41), .021, DEN, "Shiny", 8)
        ball((x + s * .19, .08, .15), (.045, .17, .10), c * .94, n=10)
node("ca", (52, 0, 0), "goc")
fca = lambda p: smin(ell(p, (52, 0, 0), (.13, .34, .18)), sbox(p, (52, .46, .02), (.012, .10, .16), .02), .10)
sculpt(fca, V(51.8, -.42, -.24), V(52.2, .62, .26), .016, 1000, lambda p: mix(C("FF6A3A"), mix(YEL, WHT, ss(-.05, -.15, p[:, 2])), .55 * (np.sin(p[:, 1] * 34) * np.sin(p[:, 2] * 34) > .15) + .45 * ss(-.04, -.12, p[:, 2])), "Suit")
slab([(-.16, 0), (.16, 0), (.10, .16), (-.04, .13)], (52, .02, .15), .025, RED, "Suit", rot(0, 0, 90))
for s in (-1, 1):
    ball((52 + s * .095, -.21, .05), (.030, .036, .036), WHT, "Shiny", 10)
    ball((52 + s * .115, -.225, .05), (.016, .021, .021), DEN, "Shiny", 8)
exec(HUY)
exec(SRC[SRC.index("# ================= bóng khe"):])
