# Góc mỹ thuật của lớp học, đường đua sáu làn và sáu con vật cho trò 5. Chạy: blender -b --python-exit-code 1 -P build.py -- <file .glb>
# Nút để web điều khiển: duong (đường đua, chạy theo +Z của web, gốc giữa vạch xuất phát), mam (sân khấu xoay lúc chọn; con bulb_a / bulb_b),
# v1..v6 (con_vat.py), khay, xi, mien (vương miện, gốc ở đáy), la1..la4 (dây lá giấy treo), medal, cannon_l / cannon_r.
import os
HERE = os.path.dirname(os.path.abspath(__file__))
exec(open(os.path.join(HERE, "..", "chung", "lop_hoc.py"), encoding="utf-8").read().replace("__file__", 'os.path.join(HERE, "..", "chung", "x")'))
room()
KC = [C(h) for h in ("F0384A", "FF8A2B", "FFC21F", "2FB563", "2F86EE", "9355E6")]
G1, G2, G3 = C("8FD46A"), C("55B45C"), C("2F8F5B")
# ================= tranh rừng cắt giấy trên tường =================
MX, MZ = -.2, 2.95
box((MX, 2.34, MZ), (3.35, .045, 1.40), C("BDE9F7"), bev=.03)["ao"] = False
for s in (-1, 1):  # băng dính giấy ở bốn góc
    for t in (-1, 1):
        box((MX + s * 3.22, 2.27, MZ + t * 1.30), (.24, .008, .075), C("FFD65C"), bev=.004, R=rot(0, s * t * 45, 0))["ao"] = False


def giay(poly, y, c, x=0., z=0.):
    slab(poly, (MX + x, y, MZ + z), .045, c)


el = lambda cx, cz, rx, rz, a0=0, a1=180, n=26: [(cx + rx * cos(a), cz + rz * sin(a)) for a in np.linspace(rad(a0), rad(a1), n)]
giay(star(.62, .74, 14), 2.27, C("FFB52E"), 1.9, .72)
ball((MX + 1.9, 2.24, MZ + .72), (.38, .03, .38), C("FFE27A"), n=20)
for x, z, k in ((-2.3, .85, 1), (-.35, 1.0, .8), (2.75, .25, .7)):
    for a, b, r in ((-.30, 0, .17), (0, .07, .24), (.30, 0, .18)):
        ball((MX + x + a * k, 2.27, MZ + z + b * k), (r * k * 1.15, .03, r * k * .85), WHT, n=14)
for cx, rx, rz, y, c in ((-2.0, 1.25, 1.15, 2.26, C("A9DDB4")), (.6, 1.6, .95, 2.255, C("9AD6A6")), (2.5, .82, .85, 2.26, C("B4E3BD"))):
    giay([(a, max(b, -1.36)) for a, b in el(cx, -1.36, rx, rz)], y, c)
for cx, rx, rz, y, c in ((-2.35, .95, .62, 2.20, G1), (-.6, 1.5, .50, 2.21, G1), (1.7, 1.6, .60, 2.20, G1)):
    giay(el(cx, -1.36, rx, rz), y, c)


def cau(x, z, h, k, y=2.15):  # cây cọ giấy
    P = [(x - .07 * k, z), (x + .07 * k, z), (x + .13 * k, z + h * .5), (x + .10 * k, z + h), (x - .0 * k, z + h), (x + .02 * k, z + h * .5)]
    giay(P, y, C("B77A45"))
    for i, a in enumerate((5, 45, 90, 135, 175, 215, -35)):
        L, w = .52 * k, .13 * k
        Q = [(0, 0), (L * .35, w), (L * .75, w * .8), (L, -.02), (L * .7, -w * .25), (L * .35, -w * .2)]
        R = rad(a)
        giay([(x + .05 * k + u * cos(R) - v * sin(R), z + h + u * sin(R) + v * cos(R)) for u, v in (Q if a < 90 else [(u, -v) for u, v in Q][::-1])], y - .03 - .008 * (i % 3), [G2, G3, C("6FC765")][i % 3])


def tan(x, z, h, k, c, y=2.15):  # cây tán tròn
    giay([(x - .06 * k, z), (x + .06 * k, z), (x + .045 * k, z + h), (x - .045 * k, z + h)], y, C("A56B3C"))
    for a, b, r in ((-.22, .02, .25), (.22, .02, .25), (0, .24, .30), (0, .02, .22)):
        ball((MX + x + a * k, y - .02, MZ + z + (h + b * k)), (r * k, .035, r * k), c, n=16)


cau(-2.75, -1.30, 1.25, 1.15)
tan(-1.65, -1.15, .75, 1.05, G2)
cau(-.55, -1.25, .95, .95)
tan(.55, -1.18, .62, .85, C("46A866"))
tan(2.75, -1.15, .95, 1.15, G2)
cau(1.75, -1.25, 1.02, 1.0)
for x, z, c in ((-2.1, -1.1, PNK), (-1.0, -1.15, YEL), (.0, -1.12, WHT), (1.1, -1.12, PNK), (2.2, -1.14, YEL), (2.95, -1.1, WHT)):
    for i in range(5):
        a = i * 2 * pi / 5
        ball((MX + x + .055 * cos(a), 2.12, MZ + z + .055 * sin(a)), (.042, .016, .042), c, n=8)
    ball((MX + x, 2.10, MZ + z), (.034, .02, .034), ORG, n=8)
# chim tu-căng giấy đậu trên cây
ball((MX + .62, 2.06, MZ - .02), (.13, .05, .19), NIGHT, n=12, R=rot(0, 18, 0))
ball((MX + .60, 2.03, MZ + .04), (.075, .04, .085), WHT, n=10)
giay([(.66, .12), (.90, .10), (.93, .02), (.86, -.02), (.68, .02)], 2.03, ORG)
ball((MX + .62, 2.00, MZ + .09), .022, DEN := C("231A2C"), "Shiny", 8)
# ================= giá vẽ bên trái =================
EX, EY = -4.55, 1.15
for a, b in (((-.42, 0, 0), (-.10, .10, 2.35)), ((.42, 0, 0), (.10, .10, 2.35)), ((0, .62, 0), (0, .14, 2.25))):
    tube([(EX + a[0], EY + a[1], a[2] + .02), (EX + b[0], EY + b[1], b[2])], .038, WOOD, m=8, sub=1)
box((EX, EY - .06, .82), (.62, .10, .035), WOOD, bev=.02)
RE = rot(-6, 0, 0)
box((EX, EY - .05, 1.42), (.62, .03, .56), WHT, bev=.015, R=RE)
for i, c in enumerate((RED, ORG, YEL, GRN, BLU, PUR)):
    r = .46 - i * .052
    tube([V(EX, EY - .05, 1.42) + RE @ V(r * cos(a), -.036, -.22 + r * sin(a)) for a in np.linspace(.08, pi - .08, 13)], .025, c, m=6, sub=1)["ao"] = False
for s in (-1, 1):
    for a, r in ((-.09, .08), (.02, .10), (.12, .07)):
        ball(V(EX, EY - .05, 1.42) + RE @ V(s * .37 + a, -.036, -.24), (r, .02, r * .8), C("CFEFFF"), n=10)["ao"] = False
# ================= kệ màu vẽ bên phải =================
SX, SY = 4.75, 1.75
for z in (.55, 1.25):
    box((SX, SY, z), (.95, .36, .045), WOOD, bev=.02)
for s in (-1, 1):
    box((SX + s * .90, SY, .65), (.05, .34, .65), WOOD_D, bev=.02)
for i, c in enumerate((RED, YEL, BLU, GRN, PNK)):
    x = SX - .68 + i * .34
    lathe([(.13, 0), (.135, .02), (.135, .24), (.145, .25), (.145, .28), (.12, .28), (0, .26)], (x, SY - .05, .59), [WHT, WHT, WHT, WHT, WHT, c, c], "Shiny", 18)
    box((x, SY - .185, .70), (.07, .01, .05), c, bev=.01)
lathe([(.15, 0), (.17, .30), (.15, .30), (0, .24)], (SX - .55, SY, 1.29), BLU, "Shiny", 20)
for i, (a, c) in enumerate(((-18, RED), (-6, YEL), (8, GRN), (20, PUR))):
    R = rot(0, a, 0)
    b = V(SX - .55 + (i - 1.5) * .05, SY, 1.45)
    tube([b, b + R @ V(0, 0, .42)], .020, WOOD, m=6, sub=1)
    ball(b + R @ V(0, 0, .47), (.034, .034, .075), c, n=8)
for i, c in enumerate((SKY, PNK, YEL)):  # cuộn giấy màu nằm
    q = V(SX + .20 + (i % 2) * .24 + (i // 2) * .12, SY, 1.38 + (i // 2) * .19)
    lathe([(.035, -.30), (.105, -.30), (.105, .30), (.035, .30)], q, c, "Soft", 18, rot(90, 0, 0))
# dây lá giấy treo trần
for i, x in enumerate((-4.0, -2.35, 1.95, 3.65)):
    node(f"la{i + 1}", (x, 1.7, 6.0), "goc")
    L = [1.55, 1.15, 1.2, 1.6][i]
    tube([(x, 1.7, 6.0), (x + .05, 1.7, 6.0 - L * .5), (x, 1.7, 6.0 - L)], .014, G3, m=5)
    for k in range(6):
        z = 5.75 - k * L / 6.2
        for s in (-1, 1):
            slab([(0, 0), (.09, .055), (.22, .03), (.30, -.03), (.18, -.065), (.07, -.05)], (x + s * .02, 1.70, z - (s > 0) * .08), .02, [G1, G2, G3][(k + i) % 3], R=rot(0, 28 if s > 0 else 152, 0))
at("room")

exec(HUY)

# ================= đường đua: cuộn giấy vẽ trải dài =================
LAN, BUOC, DICH = .90, .78, 5 * .78
node("duong", (30, 0, 0), "goc")
W = 3 * LAN
box((30, -1.85, .03), (W + .16, 2.95, .03), WHT, bev=.02)
CL = [C(h) for h in ("FFC9CB", "FFDCBD", "FFF0BF", "CBEFD3", "C8E1FF", "E2D1FB")]
for i in range(6):
    x = 30 + (i - 2.5) * LAN
    lite((x, -1.85, .062), (LAN / 2 - .025, 2.86, .006), CL[i], bev=0)
    for k in range(1, 6):
        lathe([(.30, 0), (.30, .010), (.27, .016), (0, .016)], (x, -k * BUOC, .066), [KC[i], KC[i], WHT, WHT], seg=28)
        if k < 5:
            slab([(-.09, .10), (.0, .02), (.09, .10), (.09, .01), (0, -.10), (-.09, .01)], (x, -k * BUOC, .088), .008, KC[i], R=rot(-90, 0, 0))
for i in range(2):  # vạch đích ca rô
    for j in range(36):
        lite((30 - W + .075 + j * .15, -4.36 * BUOC - i * .15 + .06, .072), (.075, .075, .006), WHT if (i + j) % 2 else NIGHT, bev=0)
# hai bút chì khổng lồ làm cọc đích
for s in (-1, 1):
    x, y = 30 + s * (W + .30), -4.30 * BUOC
    c = [KC[0], KC[4]][s > 0]
    lathe([(.115, .0), (.125, .02), (.125, .20)], (x, y, 0), PNK, "Shiny", 20)
    lathe([(.130, .20), (.130, .30)], (x, y, 0), C("DCE6F5"), "Shiny", 20)
    lathe([(.125, .30), (.125, 1.35), (.05, 1.60), (0, 1.60)], (x, y, 0), [c, c, C("F2CFA0"), C("F2CFA0")], "Shiny", 6)
    lathe([(.052, 1.595), (.0, 1.70)], (x, y, 0), c, "Shiny", 12)
    for i in range(3):
        for j in range(2):
            lite((x + s * (.14 + .10 + i * .115), y, 1.16 + j * .115 - .02 * i), (.058, .012, .058), WHT if (i + j) % 2 else NIGHT, bev=0)
# bảng số ở đầu mỗi làn, web vẽ chữ số lên
for i in range(6):
    x = 30 + (i - 2.5) * LAN
    box((x, -4.93, .16), (.30, .07, .20), KC[i], "Shiny", bev=.06, R=rot(-32, 0, 0))
# bút sáp màu nằm hai mép
for s in (-1, 1):
    for i in range(4):
        y = -.15 - i * .92
        c = KC[(i * 2 + (s > 0)) % 6]
        R = rot(90, 0, 0)
        q = (30 + s * (W + .30), y, .085)
        lathe([(.075, -.32), (.085, -.31), (.085, .26), (.045, .30), (.030, .40), (0, .41)], q, [c, c, c, c, c * .85, c * .85], "Soft", 14, R)
        lathe([(.0875, -.18), (.0875, .16)], q, WHT, "Soft", 14, R)

# ================= sân khấu xoay lúc chọn =================
node("mam", (40, 0, 0), "goc")
lathe([(2.42, -.42), (2.50, -.38), (2.50, -.16), (2.42, -.10), (2.36, -.10), (2.36, -.02), (2.30, 0), (0, 0)], (40, 0, 0), [C("8C5BE0")] * 4 + [GOLD, GOLD, CRM, CRM], "Shiny", 72)
for i in range(6):
    a0, a1 = -90 + i * 60 - 28.5, -90 + i * 60 + 28.5
    P = [(.42 * cos(rad(a)), .42 * sin(rad(a))) for a in np.linspace(a1, a0, 8)] + [(2.18 * cos(rad(a)), 2.18 * sin(rad(a))) for a in np.linspace(a0, a1, 18)]
    n = len(P)
    mesh([(40 + x, y, .012) for x, y in P], [tuple(range(n))], CL[i], "Soft", closed=False, ao=False)
    a = rad(-90 + i * 60)
    lathe([(.60, 0), (.60, .03), (.55, .045), (0, .045)], (40 + 1.55 * cos(a), 1.55 * sin(a), 0), [KC[i], KC[i], WHT, WHT], "Shiny", 40)
slab(star(.36), (40, 0, .03), .03, GOLD, "Gold", rot(-90, 0, 0))
for k, nm in enumerate(("bulb_a", "bulb_b")):
    node(nm, (40, 0, 0), "mam")
    for i in range(k, 40, 2):
        a = i * pi / 20
        ball((40 + 2.51 * cos(a), 2.51 * sin(a), -.27), .060, C("FFF0B8"), "Shiny", 6)

# ================= khay, xí ngầu, vương miện =================
node("khay", (46, 0, 0), "goc")
lathe([(.98, 0), (1.04, .05), (1.04, .16), (.99, .21), (.91, .21), (.87, .15), (.87, .10), (0, .10)], (46, 0, 0), [WOOD] * 6 + [C("FFF3DA")] * 2, "Shiny", 48)
for i, c in enumerate(KC):  # bảng pha màu
    a = rad(i * 60 + 30)
    ball((46 + .66 * cos(a), .66 * sin(a), .105), (.15, .15, .025), c, "Shiny", 14)
xingau("xi", (49, 0, 0))
node("mien", (52, 0, 0), "goc")
lathe([(.165, 0), (.178, .02), (.175, .07), (.160, .07)], (52, 0, 0), GOLD, "Gold", 32)
for i in range(6):
    a = rad(60 * i - 90)
    tube([(52 + .165 * cos(a), .165 * sin(a), .05), (52 + .20 * cos(a), .20 * sin(a), .23)], lambda t: .060 * (1 - t) + .014, GOLD, "Gold", 10, 3)
    ball((52 + .203 * cos(a), .203 * sin(a), .25), .032, [RED, BLU, GRN][i % 3], "Shiny", 10)
    a += rad(30)
    ball((52 + .176 * cos(a), .176 * sin(a), .042), .022, WHT, "Shiny", 8)
lathe([(.158, .02), (.150, .10), (.09, .16), (0, .18)], (52, 0, 0), KC[0], "Suit" if "Suit" in MATDEF else "Soft", 24)

exec(open(os.path.join(HERE, "con_vat.py"), encoding="utf-8").read())
# mỗi con vật tính bóng khe chung cả xe
exec(SRC[SRC.index("# ================= bóng khe"):].replace('n.split("_")[0] if n[0] == "S" else n', 'n[:2] if n[0] == "v" else n'))
