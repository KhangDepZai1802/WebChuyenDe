# Đường đua thỏ và góc tủ đồ của lớp học cho trò 3. Chạy: blender -b --python-exit-code 1 -P build.py -- <file .glb>
# Bộ công cụ và bảng màu lấy từ bản đồ; huy chương, pháo giấy lấy lại từ trò 1.
# Nút để web điều khiển: duong (đường đua, chạy theo +X, có ruy là dải băng đích), khay (khay xí ngầu), xi (một xí ngầu, cạnh 1),
# tho_a (đỏ, chẵn) và tho_b (bạc, lẻ), mỗi thỏ có _tay_l/_tay_r, _chan_l/_chan_r, _tai_l/_tai_r; medal, cannon_l / cannon_r, bulb_a / bulb_b.
# Thỏ, khay, xí ngầu dựng ở xa rồi web đặt vào chỗ, để bóng khe không dính sang nhau. Thỏ nhìn về -Y.
import os
HERE = os.path.dirname(os.path.abspath(__file__))
T1 = open(os.path.join(HERE, "..", "tro-01-vong-quay", "build.py"), encoding="utf-8").read()
SRC = open(os.path.join(HERE, "..", "ban-do", "build_map.py"), encoding="utf-8").read()
exec(SRC[:SRC.index("# ================= KHU 1")])


def lay(a, b):
    """Một đoạn của trò 1, từ dòng đánh dấu a tới dòng đánh dấu b."""
    return T1[T1.index(a):T1.index(b)]


exec(lay("def clover", "# nút gốc"))
exec(SRC[SRC.index("def box("):SRC.index("def tube(")].replace("def box(", "def lite(").replace("segments=3", "segments=1"))  # hộp vát một nấc, cho món nhỏ


def flat(*a, **k):
    box(*a, **k)["ao"] = False


# ================= góc tủ đồ và cửa lớp =================
node("goc")
node("room", (0, 0, 0), "goc")
WALL, WAIN, MINT, COR, NIGHT = C("FFE7B4"), C("FFB267"), C("58CDBB"), C("FF7A6B"), C("2D3368")
flat((0, 2.5, 3.2), (9, .1, 3.4), WALL, bev=0)
flat((0, 2.36, .55), (9, .06, .55), WAIN, bev=.03)
flat((0, 2.30, 1.14), (9, .10, .06), WHT, bev=.03)
for i in range(18):
    lite((-8.5 + i, -2.6, -.06), (.49, 5.2, .06), [C("EDBE7C"), C("E6B26B"), C("F2C88B")][i % 3], bev=.02)["ao"] = False
# dây cờ
for x0, x1 in ((-5.6, 0), (0, 5.6)):
    P = [(x0 + (x1 - x0) * t, 1.9, 5.45 - .5 * 4 * t * (1 - t)) for t in np.linspace(0, 1, 13)]
    tube(P, .018, WHT, m=6, sub=2)
    for i in range(12):
        a, b = V(*P[i]), V(*P[i + 1])
        slab([(-.19, 0), (.19, 0), (0, -.42)], (a + b) / 2 + V(0, -.02, 0), .03, [RED, YEL, GRN, BLU, PNK, PUR][i % 6], R=rot(0, -math.degrees(math.atan2(b[2] - a[2], b[0] - a[0])), 0))
# tủ đồ nhiều ngăn
TX, TW, TH = -1.55, 2.05, 2.30
box((TX, 2.05, TH / 2), (TW + .08, .36, TH / 2), CRM, bev=.05)
box((TX, 2.03, TH + .04), (TW + .16, .42, .06), WOOD, bev=.03)
for i in range(5):
    for j in range(2):
        x, z, c = TX + (i - 2) * .82, .62 + j * 1.07, [COR, YEL, MINT, BLU, PUR, PNK, GRN, ORG, SKY, RED][(i * 3 + j * 4) % 10]
        box((x, 1.68, z), (.375, .035, .50), c, "Shiny", bev=.03)
        ball((x + .27, 1.62, z), .045, WHT, "Shiny", 8)
        for k in range(3):
            lite((x, 1.64, z + .36 - k * .075), (.16, .012, .017), WHT, bev=.005)
        slab(star(.09), (x, 1.64, z - .24), .02, WHT) if (i + j) % 2 else ball((x, 1.64, z - .24), (.08, .012, .08), WHT, n=8)
# khán giả đồ chơi trên nóc tủ
Z = TH + .10
ball((-3.15, 1.95, Z + .26), (.28, .33, .26), YEL, "Shiny", 14)  # vịt
ball((-3.15, 1.80, Z + .62), .21, YEL, "Shiny", 14)
ball((-3.15, 1.585, Z + .59), (.10, .09, .045), ORG, "Shiny", 10)
eyes((-3.15, 1.63, Z + .69), .085, .032)
for s in (-1, 1):
    ball((-3.15 + s * .26, 1.95, Z + .28), (.07, .20, .14), C("F2B51E"), "Shiny", 10)
box((-2.25, 1.95, Z + .24), (.21, .17, .21), MINT, "Shiny", bev=.06)  # rô bốt
box((-2.25, 1.95, Z + .64), (.24, .18, .17), MINT, "Shiny", bev=.07)
box((-2.25, 1.77, Z + .64), (.18, .02, .11), NIGHT, "Shiny", bev=.02)
for s in (-1, 1):
    ball((-2.25 + s * .08, 1.745, Z + .66), .038, YEL, "Shiny", 8)
    tube([(-2.25 + s * .22, 1.92, Z + .34), (-2.25 + s * .36, 1.84, Z + .40), (-2.25 + s * .38, 1.80, Z + .58)], .045, COR, "Shiny", 8, 3)
tube([(-2.25, 1.95, Z + .80), (-2.25, 1.95, Z + .94)], .02, NIGHT, m=6, sub=1)
ball((-2.25, 1.95, Z + .98), .055, RED, "Shiny", 10)
FUR, FUR_L = C("B98BE8"), C("EBD9FF")  # gấu tím
bx = -.05
ball((bx, 1.95, Z + .27), (.25, .22, .27), FUR, n=14)
ball((bx, 1.77, Z + .25), (.16, .07, .17), FUR_L, n=10)
ball((bx, 1.92, Z + .65), (.24, .22, .22), FUR, n=14)
ball((bx, 1.73, Z + .59), (.10, .07, .075), FUR_L, n=10)
ball((bx, 1.665, Z + .63), (.036, .028, .028), NIGHT, "Shiny", 8)
eyes((bx, 1.72, Z + .72), .09, .028)
for s in (-1, 1):
    ball((bx + s * .19, 1.94, Z + .83), .085, FUR, n=10)
    ball((bx + s * .27, 1.86, Z + .50), (.075, .08, .17), FUR, n=10, R=rot(0, -s * 150, 0))
# kệ cúp
box((-1.55, 2.24, 3.86), (1.05, .20, .05), WOOD, bev=.02)
for s in (-1, 1):
    box((-1.55 + s * .8, 2.28, 3.72), (.04, .14, .12), WOOD_D, bev=.02)
for x, k, c in ((-2.25, .78, BLU), (-1.55, 1.05, RED), (-.85, .78, GRN)):
    o = V(x, 2.18, 3.91)
    box(o + V(0, 0, .07 * k), (.17 * k, .13 * k, .07 * k), c, "Shiny", bev=.02)
    lathe([(r * k, z * k) for r, z in ((.12, .14), (.05, .20), (.045, .32), (.16, .42), (.22, .60), (.235, .76), (.20, .76), (.17, .58), (0, .50))], o, GOLD, "Gold", 24)
    for s in (-1, 1):
        ring(o + V(s * .23 * k, 0, .60 * k), .10 * k, .022 * k, GOLD, "Gold", FRONT, 18, 6)
    slab(star(.09 * k), o + V(0, -.225 * k, .60 * k), .03, WHT)
# cúp lớn trên nóc tủ
o = V(-1.15, 1.95, Z)
box(o + V(0, 0, .08), (.26, .22, .08), RED, "Shiny", bev=.03)
lathe([(r, z) for r, z in ((.19, .16), (.08, .24), (.07, .38), (.24, .50), (.33, .78), (.35, 1.0), (.30, 1.0), (.26, .76), (0, .66))], o, GOLD, "Gold", 32)
for s in (-1, 1):
    ring(o + V(s * .35, 0, .78), .14, .032, GOLD, "Gold", FRONT, 22, 8)
slab(star(.14), o + V(0, -.335, .80), .04, WHT)
# giá treo cặp
box((1.62, 2.32, 2.98), (.86, .05, .09), WOOD, bev=.03)
for i, (c, d) in enumerate(((COR, YEL), (BLU, WHT), (GRN, YEL))):
    x = 1.05 + i * .57
    tube([(x, 2.27, 2.98), (x, 2.12, 2.96), (x, 2.10, 3.05)], .03, GOLD, "Gold", 8, 3)
    tube([(x - .09, 2.10, 2.72), (x, 2.08, 2.98), (x + .09, 2.10, 2.72)], .022, d, m=6, sub=4)
    box((x, 2.08, 2.38), (.235, .15, .35), c, bev=.11)
    box((x, 1.91, 2.24), (.17, .06, .16), d, bev=.05)
    box((x, 1.905, 2.56), (.19, .05, .07), c * .8, bev=.04)
    ball((x, 1.84, 2.30), .032, GOLD, "Gold", 8)
# ghế dài và giày
box((1.62, 2.02, .50), (.92, .26, .06), WOOD, bev=.03)
for s in (-1, 1):
    box((1.62 + s * .74, 2.02, .22), (.06, .22, .22), WOOD_D, bev=.03)
for i, c in enumerate((RED, BLU, YEL)):
    for s in (-1, 1):
        x = 1.20 + i * .44 + s * .085
        ball((x, 1.92, .085), (.07, .15, .075), c, n=10)
        ball((x, 2.0, .15), (.06, .07, .08), WHT, n=8)
        lite((x, 1.92, .03), (.068, .15, .025), WHT, bev=.01)
# cửa lớp
DX = 3.55
box((DX, 2.36, 1.72), (.86, .10, 1.76), WHT, bev=.05)
box((DX, 2.30, 1.66), (.72, .09, 1.66), MINT, bev=.04)
disc((DX, 2.24, 2.55), .36, .10, WHT, "Shiny")
disc((DX, 2.20, 2.55), .29, .08, C("BFEBFF"), "Shiny")
box((DX, 2.20, .92), (.48, .02, .52), C("7CE0D0"), bev=.02)
slab(star(.24), (DX, 2.16, .98), .04, YEL)
ball((DX - .55, 2.12, 1.62), .075, GOLD, "Gold", 12)
box((DX, 2.28, 3.78), (.56, .05, .20), COR, bev=.06)
for i, c in enumerate((YEL, WHT, YEL)):
    slab(star(.11), (DX + (i - 1) * .34, 2.21, 3.78), .03, c)
# thước đo chiều cao hình hươu
HX = -4.45
box((HX, 2.36, 2.1), (.20, .03, 1.75), YEL, bev=.05)
for i in range(12):
    lite((HX + (.10 if i % 2 else .06), 2.32, .60 + i * .27), (.05 if i % 2 else .09, .008, .018), WOOD_D, bev=0)
for i in range(6):
    ball((HX - .10, 2.325, .78 + i * .5), (.06, .012, .08), ORG, n=8)
ball((HX + .02, 2.28, 4.0), (.24, .10, .20), YEL, n=14)
ball((HX + .16, 2.21, 3.93), (.15, .08, .11), CRM, n=12)
for s in (-1, 1):
    tube([(HX - .02 + s * .08, 2.28, 4.15), (HX - .02 + s * .10, 2.28, 4.32)], .024, YEL, m=6, sub=1)
    ball((HX - .02 + s * .10, 2.28, 4.34), .045, WOOD_D, n=8)
ball((HX + .04, 2.18, 4.05), .032, C("1D1726"), "Shiny", 8)
ball((HX + .22, 2.18, 4.03), .032, C("1D1726"), "Shiny", 8)
# quả địa cầu bóng rổ, chồng nón tập
ball((5.0, 1.55, .36), .36, ORG, n=20)
for R in (np.eye(3), rot(90, 0, 0), rot(90, 0, 90)):
    ring((5.0, 1.55, .36), .358, .012, C("7A3A1C"), "Soft", R @ rot(12, 8, 0), 36, 6)
for x, y in ((-4.35, .9), (4.55, .55)):
    for k in range(1):
        lathe([(.30, 0), (.30, .05), (.20, .06), (.145, .24), (.11, .34), (.05, .56), (0, .57)], (x, y, 0), [ORG, ORG, ORG, WHT, WHT, ORG, ORG], seg=24)

exec(lay("# ---------- huy chương", "# ---------- máy bay giấy"))

# ================= đường đua =================
node("duong", (0, 0, 0), "goc")
X0, BUOC, LAN, DICH = -2.25, .90, .48, 1.80
TRK, TRK_L = C("F0684E"), C("FF8A6C")
box((.05, 0, .05), (2.95, 1.0, .05), TRK, bev=.03)
for y in (-.94, 0, .94):
    lite((.05, y, .102), (2.88, .022, .006), WHT, bev=0)
for i in range(6):
    for s in (-1, 1):
        lathe([(.33, 0), (.33, .012), (.30, .02), (0, .02)], (X0 + i * BUOC, s * LAN, .10), [TRK_L, TRK_L, C("FFB199"), C("FFB199")], seg=30)
for i in range(3):
    for j in range(12):
        lite((DICH - .13 + i * .13, -.88 + j * .16, .103), (.065, .08, .007), WHT if (i + j) % 2 else NIGHT, bev=0)
# gạch đồ chơi viền hai mép
BRK = [RED, YEL, GRN, BLU, PUR, ORG]
for s in (-1, 1):
    for i in range(12):
        x = -2.62 + i * .486
        if abs(x - DICH) < .28:
            continue
        lite((x, s * 1.13, .09), (.225, .11, .09), BRK[(i * (2 if s > 0 else 1) + (s > 0)) % 6], "Shiny", bev=.02)
        for k in (-1, 1):
            lathe([(.055, 0), (.055, .035), (0, .035)], (x + k * .11, s * 1.13, .18), BRK[(i * (2 if s > 0 else 1) + (s > 0)) % 6], "Shiny", 12)
# cổng đích
for s in (-1, 1):
    tube([(DICH, s * 1.16, 0), (DICH, s * 1.16, 2.02)], .06, WHT, "Shiny", 12, 1)
    for k in range(4):
        lathe([(.064, 0), (.064, .16)], (DICH, s * 1.16, .22 + k * .42), RED, "Shiny", 14)
    lathe([(.16, 0), (.16, .06), (.09, .10), (0, .10)], (DICH, s * 1.16, 0), NIGHT, "Shiny", 20)
    ball((DICH, s * 1.16, 2.08), .10, GOLD, "Gold", 12)
for i in range(14):
    for j in range(3):
        lite((DICH, -1.085 + i * .167, 1.60 + j * .145), (.035, .083, .072), WHT if (i + j) % 2 else NIGHT, bev=0)
for z in (1.51, 1.98):
    tube([(DICH, -1.16, z), (DICH, 1.16, z)], .03, YEL, "Shiny", 8, 1)
for k, nm in enumerate(("bulb_a", "bulb_b")):
    node(nm, (0, 0, 0), "duong")
    for i in range(k, 13, 2):
        ball((DICH - .05, -1.02 + i * .17, 1.51), .038, C("FFF0B8"), "Shiny", 6)
node("ruy", (DICH - .14, 0, .52), "duong")
lite((DICH - .14, 0, .52), (.012, 1.12, .05), YEL, bev=0)

# ================= khay xí ngầu =================
node("khay", (30, 0, 0), "goc")
lathe([(1.16, 0), (1.22, .05), (1.22, .16), (1.17, .21), (1.09, .21), (1.05, .15), (1.05, .10), (0, .10)], (30, 0, 0), [YEL] * 6 + [C("3FA86B")] * 2, "Shiny", 56)
ring((30, 0, .105), .80, .012, C("8FE0AE"), "Soft", None, 48, 6)
for i in range(16):
    a = i * pi / 8
    ball((30 + 1.13 * cos(a), 1.13 * sin(a), .21), .035, [RED, WHT][i % 2], "Shiny", 6)
# một xí ngầu: 1 ở trên, 6 dưới, 2 trước, 5 sau, 3 phải, 4 trái; mặt 1 và 4 màu đỏ
node("xi", (34, 0, 0), "goc")
box((34, 0, 0), (.5, .5, .5), C("FFFDF6"), "Shiny", bev=.13)
PIP = {1: [(0, 0)], 2: [(-1, 1), (1, -1)], 3: [(-1, 1), (0, 0), (1, -1)], 4: [(-1, 1), (1, 1), (-1, -1), (1, -1)],
       5: [(-1, 1), (1, 1), (0, 0), (-1, -1), (1, -1)], 6: [(-1, 1), (1, 1), (-1, 0), (1, 0), (-1, -1), (1, -1)]}
for n, u, w, nn in ((1, (1, 0, 0), (0, 1, 0), (0, 0, 1)), (6, (1, 0, 0), (0, -1, 0), (0, 0, -1)), (2, (1, 0, 0), (0, 0, 1), (0, -1, 0)),
                    (5, (-1, 0, 0), (0, 0, 1), (0, 1, 0)), (3, (0, 1, 0), (0, 0, 1), (1, 0, 0)), (4, (0, -1, 0), (0, 0, 1), (-1, 0, 0))):
    u, w, nn = V(*u), V(*w), V(*nn)
    F = np.stack([u, w, nn], 1)
    r = .16 if n == 1 else .092
    for a, b in PIP[n]:
        ball(V(34, 0, 0) + nn * .496 + u * a * .24 + w * b * .24, (r, r, .016), RED if n in (1, 4) else NIGHT, "Shiny", 10, F)["ao"] = False


# ================= hai con thỏ siêu tốc =================
def tho(nm, o, suit, trim, fur, kinh):
    o = V(*o)
    node(nm, tuple(o), "goc")

    def than(p):
        p = p - o
        m = mir(p)
        d = ell(p, (0, .01, .34), (.180, .155, .205))
        d = smin(d, ell(p, (0, -.01, .74), (.285, .250, .245)), .07)
        d = smin(d, ell(m, (.125, -.14, .665), (.125, .10, .095)), .06)
        d = smin(d, ell(p, (0, -.225, .665), (.085, .055, .058)), .04)
        return smin(d, ell(p, (0, .19, .27), (.085, .08, .085)), .02)

    def mau(p):
        p = p - o
        m = mir(p)
        c = np.tile(suit, (len(p), 1))
        c = mix(c, fur, ss(.012, -.008, ell(m, (.075, -.24, .705), (.155, .17, .150))))
        c = mix(c, C("FFA9B4"), .75 * ss(.02, -.03, ell(m, (.19, -.21, .640), (.055, .08, .040))))
        c = mix(c, WHT, ss(.10, .09, np.linalg.norm(p - V(0, .20, .27), axis=1)))
        return mix(c, trim, ss(.026, .018, np.abs(p[:, 2] - .262)) * (p[:, 1] < .13))
    sculpt(than, o - V(.36, .36, -.10), o + V(.36, .34, 1.06), .0165, 3600, mau)
    eyes(o + V(0, -.236, .755), .098, .044)
    ball(o + V(0, -.282, .690), (.032, .022, .022), C("FF7F96"), "Shiny", 8)
    tube([o + V(-.045, -.272, .640), o + V(-.022, -.283, .624), o + V(0, -.284, .640), o + V(.022, -.283, .624), o + V(.045, -.272, .640)], .0085, C("8A3B4A"), m=6, sub=3)
    tia = [(.03, .125), (-.075, -.012), (-.008, -.012), (-.04, -.125), (.075, .026), (.012, .026)]
    slab(tia, o + V(0, -.152, .385), .035, trim, "Shiny", rot(-6, 0, 0))
    for s in (-1, 1):  # tia chớp hai bên tai mũ
        slab([(x * .8 * s, z * .9) for x, z in tia][::s], o + V(s * .285, .02, .78), .03, trim, "Shiny", rot(0, 0, s * 78))
    if kinh:
        tube([o + V(.285 * sin(a), -.245 * cos(a) + .015, .945 + .015 * cos(a)) for a in np.linspace(-1.5, 1.5, 9)], .022, C("44506E"), m=8, sub=2)
        for s in (-1, 1):
            R = rot(0, 0, s * 20) @ rot(42, 0, 0)
            ring(o + V(s * .092, -.185, .968), .070, .020, C("44506E"), "Shiny", R, 22, 8)
            ball(o + V(s * .092, -.185, .968), (.068, .068, .026), C("62DCFF"), "Shiny", 12, R)
    for s, k in ((-1, "l"), (1, "r")):
        b = o + V(s * .105, .0, .93)
        node(f"{nm}_tai_{k}", tuple(b), nm)
        sculpt(lambda p: chain(p - o, [(s * .10, .0, .90), (s * .145, .03, 1.16), (s * .185, .06, 1.40)], [.062, .088, .040], .03), b - V(.14, .13, .12), b + V(.22, .20, .56), .016, 700,
               lambda p: mix(np.tile(suit, (len(p), 1)), C("FFB7C4"), ss(.055, .04, np.abs((p - o)[:, 0] - s * (.10 + .175 * ((p - o)[:, 2] - .90)))) * ((p - o)[:, 1] < .0 + .12 * ((p - o)[:, 2] - .90)) * ((p - o)[:, 2] > 1.0)))
        b = o + V(s * .150, .0, .455)
        node(f"{nm}_tay_{k}", tuple(b), nm)
        sculpt(lambda p: smin(chain(p - o, [(s * .145, .0, .45), (s * .235, -.03, .36), (s * .270, -.10, .305)], [.052, .047, .044], .03), ell(p, o + V(s * .275, -.125, .300), (.066, .070, .064)), .012),
               b - V(.24, .24, .26), b + V(.24, .12, .10), .016, 600, lambda p: mix(np.tile(suit, (len(p), 1)), trim, ss(.095, .085, np.linalg.norm(p - o - V(s * .275, -.125, .300), axis=1))))
        b = o + V(s * .090, .0, .225)
        node(f"{nm}_chan_{k}", tuple(b), nm)
        sculpt(lambda p: smin(chain(p - o, [(s * .088, .01, .235), (s * .10, .02, .15), (s * .10, .01, .085)], [.078, .070, .066], .03), ell(p, o + V(s * .105, -.055, .062), (.082, .140, .060)), .03),
               b - V(.14, .24, .24), b + V(.14, .15, .13), .016, 700, lambda p: mix(np.tile(suit, (len(p), 1)), trim, ss(.150, .140, (p - o)[:, 2])))


tho("tho_a", (-20, 0, 0), C("EC2F3E"), C("FFD02E"), C("FFE9D6"), False)
tho("tho_b", (-24, 0, 0), C("B4C6DC"), C("2F6FE0"), C("FFF6EC"), True)


exec(SRC[SRC.index("# ================= bóng khe"):])
