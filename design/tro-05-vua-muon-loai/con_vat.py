# Sáu con vật và sáu chiếc xe, build.py gọi vào. Con nào cũng nhìn về -Y, bánh xe chạm z = 0 ở gốc nút.
# v1 capybara bồn tắm, v2 cá sấu lướt ván, v3 hươu cao cổ xe đạp một bánh, v4 khỉ đột xe chuối, v5 sư tử mô tô, v6 rắn trượt ván.
# Nút con: vN_xe (xe), vN_bK (bánh, quay quanh trục X), vN_than (thân, tay), vN_dau (đầu, gốc ở cổ), vN_mat (mắt, co lại là chớp mắt).
MATDEF.update(Suit=(.42, 0))
DEN, HONG = C("231A2C"), C("FF9FB0")
KC = [C(h) for h in ("F0384A", "FF8A2B", "FFC21F", "2FB563", "2F86EE", "9355E6")]


def cham(f, x, z, y0=-1.2, y1=.4):
    """Toạ độ y của mặt trước khối f tại (x, z)."""
    ys = np.linspace(y0, y1, 2001)
    return ys[np.argmax(f(np.c_[np.full(2001, x), ys, np.full(2001, z)]) < 0)]


def mat2(o, f, x, z, k=1., iris=C("7A4A22"), xoay=14, nghieng=4, mi=None):
    """Đôi mắt to bóng có tròng màu và hai đốm sáng, cùng kiểu với hai con thỏ. mi: màu mí mắt lim dim."""
    for s in (-1, 1):
        R = rot(nghieng, 0, s * xoay)
        q = V(s * x, cham(f, x, z) + .010 * k, z) + o
        ball(q, (.068 * k, .031 * k, .090 * k), DEN, "Shiny", 13, R)
        ball(q + R @ V(0, -.0125, -.026) * k, (.053 * k, .0255 * k, .052 * k), iris, "Shiny", 14, R)
        ball(q + R @ V(0, -.0225, -.004) * k, (.036 * k, .0215 * k, .047 * k), DEN, "Shiny", 13, R)
        ball(q + R @ V(-.021, -.0330, .036) * k, (.0205 * k, .010 * k, .0255 * k), WHT, "Soft", 8, R)["ao"] = False
        ball(q + R @ V(.021, -.0370, -.034) * k, (.0105 * k, .007 * k, .012 * k), WHT, "Soft", 6, R)["ao"] = False
        if mi is not None:  # nửa mí trên khép hờ
            v = ball(q + R @ V(0, -.004, .012) * k, (.078 * k, .046 * k, .092 * k), mi, "Soft", 16, R)
            for w in v.data.vertices:
                p = R.T @ (np.array(w.co) + V(*NODES[CUR[0]][0]["w"]) - q)
                if p[2] < .040 * k:
                    p = V(p[0] * .96, p[1] * .9 + .012 * k, .040 * k + (p[2] - .040 * k) * .05)
                    w.co = Vector(q + R @ p - V(*NODES[CUR[0]][0]["w"]))


def cuoi(o, f, z, w=.05, h=.03, r=.010, mo=False, x0=0.):
    """Miệng cười: nét cong, hoặc miệng mở có lưỡi."""
    if mo:
        y = cham(f, x0 + .01, z - h * .4)
        slab([(cos(a) * w, sin(a) * h * 1.7) for a in np.linspace(pi, 2 * pi, 13)], o + V(x0, y + .004, z), .034, C("7E2438"), "Shiny", rot(-10, 0, 0))
        ball(o + V(x0, y - .008, z - h * 1.15), (w * .55, .010, h * .5), C("FF7C8E"), "Shiny", 8)
        return
    P = [(a * w, h * a * a) for a in np.linspace(-1, 1, 9)]
    tube([o + V(x0 + a, cham(f, x0 + a, z + b) - .001, z + b) for a, b in P], r, DEN, "Shiny", 6, 2)


def banh(nm, xe, c, r, day, lop, tam, noan=0):
    """Bánh xe quay quanh trục X, gốc ở tâm bánh."""
    node(nm, tuple(c), xe)
    R = rot(0, 90, 0)
    lathe([(0, -day * .8), (r * .62, -day * .8), (r * .70, -day), (r * .92, -day), (r, -day * .55), (r, day * .55), (r * .92, day), (r * .70, day), (r * .62, day * .8), (0, day * .8)], c, [tam] * 2 + [lop] * 6 + [tam] * 2, "Shiny", 26, R)
    for s in (-1, 1):
        ball(V(*c) + V(s * day * .85, 0, 0), (day * .35, r * .24, r * .24), WHT, "Shiny", 10)
        for i in range(noan):
            a = 2 * pi * i / noan
            ball(V(*c) + V(s * day * .82, r * .44 * cos(a), r * .44 * sin(a)), (day * .18, r * .10, r * .10), WHT, "Shiny", 6)


import re

MATDEF["Nhung"] = (.86, 0)
LOP = C("3A3550")


def hinh(f, lo, hi, t, c, vox=.0125, mat="Nhung"):
    """Một mảng màu là một khối riêng (toạ độ tính từ gốc con vật) nên viền sắc, không lem."""
    return sculpt(lambda p: f(p - o), o + V(*lo), o + V(*hi), vox, t, c, mat)


def vo(f, mask, day, lo, hi, t, c, vox=.0115, mat="Nhung"):
    """Lớp áo mỏng ôm theo khối f, chỉ hiện trong vùng mask."""
    return hinh(lambda p: smax(smax(f(p) - day, -f(p) - .03, .006), mask(p), .008), lo, hi, t, c, vox, mat)


def khuc(P, R, c, t=700, mat="Nhung", k=.03):
    P = [V(*q) for q in P]
    m = max(R) + .03
    return hinh(lambda p: chain(p, P, R, k), np.min(P, 0) - m, np.max(P, 0) + m, t, c, .0125, mat)


def cau(c, r, col, mat="Nhung", n=20, R=None):
    return ball(o + V(*c), r, col, mat, n, R)


def ma(f, x, z, k=1.):
    """Má hồng hai bên."""
    for s in (-1, 1):
        cau((s * x, cham(f, s * x, z) + .006, z), (.050 * k, .018, .031 * k), HONG, "Nhung", 14, rot(0, 0, s * 38))


def guong(f):
    return lambda p: f(mir(p))


O = lambda i: V(60 + i * 2.2, 0, 0)

# ================= 1. capybara ngồi bồn tắm =================
o = O(0)
node("v1", tuple(o), "goc")
node("v1_xe", tuple(o), "v1")
SC = (1, 1.32)
lathe([(.001, .15), (.19, .15), (.29, .20), (.345, .33), (.36, .46), (.385, .475), (.395, .50), (.375, .525), (.34, .515), (.32, .46), (.30, .40), (0, .40)], o, [KC[0]] * 6 + [WHT] * 6, "Shiny", 44, None, SC)
lathe([(.318, .435), (0, .440)], o, C("8FD6F7"), "Shiny", 40, None, SC)
for s in (-1, 1):  # vòi nước vàng phía sau
    ball(o + V(s * .09, .50, .60), (.035, .035, .035), GOLD, "Gold", 10)
tube([o + V(0, .50, .50), o + V(0, .50, .68), o + V(0, .42, .74), o + V(0, .36, .68)], .030, GOLD, "Gold", 10, 4)
tube([o + V(-.10, .50, .60), o + V(.10, .50, .60)], .018, GOLD, "Gold", 8, 1)
rg = np.random.default_rng(1)
for i in range(26):  # bọt xà phòng quanh mép
    a = rad(-160 + i * 12.6) + rg.uniform(-.1, .1)
    if -2.0 < a < -1.15:
        continue
    ball(o + V(.30 * cos(a), .30 * 1.32 * sin(a), .455 + rg.uniform(0, .04)), rg.uniform(.035, .068), C("F6FCFF"), "Soft", 10)
q = o + V(.0, -.40, .490)  # vịt cao su
ball(q, (.062, .075, .05), YEL, "Shiny", 12)
ball(q + V(0, -.035, .065), .045, YEL, "Shiny", 12)
ball(q + V(0, -.082, .060), (.022, .022, .010), ORG, "Shiny", 8)
for s in (-1, 1):
    ball(q + V(s * .020, -.070, .078), .009, DEN, "Shiny", 6)
for i, (x, y) in enumerate(((-.25, -.30), (.25, -.30), (-.25, .30), (.25, .30))):
    tube([o + V(x, y, .10), o + V(x * .82, y * .92, .24)], .026, GOLD, "Gold", 8, 1)
    banh(f"v1_b{i + 1}", "v1", o + V(x, y, .10), .10, .045, LOP, YEL)
LONG, LONG_D = C("B9783F"), C("7A4A2A")
KEM1 = C("E2AE72")
node("v1_than", tuple(o + V(0, 0, .42)), "v1")
hinh(lambda p: ell(p, (0, .08, .60), (.240, .215, .235)), (-.27, -.18, .38), (.27, .33, .86), 1200, LONG)
for s, k in ((-1, "l"), (1, "r")):  # hai tay gác lên thành bồn
    at("v1_than")
    node(f"v1_tay_{k}", tuple(o + V(s * .17, .0, .68)), "v1_than")
    khuc([(s * .165, .0, .68), (s * .255, -.13, .62), (s * .215, -.285, .575)], [.076, .070, .062], LONG)
    cau((s * .208, -.315, .565), (.064, .058, .046), LONG_D)
at("v1_than")
node("v1_dau", tuple(o + V(0, .02, .78)), "v1_than")


def d1(p):
    d = ell(p, (0, .04, 1.025), (.285, .265, .225))
    return smin(d, sbox(p, (0, -.165, .945), (.195, .150, .140), .12), .09)


hinh(d1, (-.34, -.38, .70), (.34, .36, 1.32), 4200, LONG)
vo(d1, lambda p: ell(p, (0, -.32, 1.020), (.140, .17, .080)), .010, (-.18, -.38, .90), (.18, -.10, 1.13), 900, LONG_D, .010)  # mũi to
for s in (-1, 1):
    cau((s * .045, cham(d1, .045, 1.005) - .010, 1.005), (.020, .010, .013), C("3E241A"), "Shiny", 10, rot(0, s * 25, 0))
cuoi(o, d1, .905, .050, .018, .0095)
ma(d1, .215, .965, 1.05)
for s, k in ((-1, "l"), (1, "r")):
    at("v1_dau")
    node(f"v1_tai_{k}", tuple(o + V(s * .185, .07, 1.20)), "v1_dau")
    cau((s * .200, .07, 1.232), (.054, .038, .054), LONG)
    cau((s * .202, .038, 1.234), (.033, .016, .034), C("8A5230"), n=14)
at("v1_dau")
node("v1_cam", tuple(o + V(0, .02, 1.255)), "v1_dau")  # quả cam nhún nhảy trên đầu
cau((0, .02, 1.330), (.095, .095, .086), C("FF9320"), "Suit", 24)
cau((0, .02, 1.412), (.017, .017, .013), C("4C7A2B"), "Suit", 8)
for s, a in ((1, -20), (-1, 14)):
    cau((s * .048, .02, 1.430), (.052, .026, .011), LEAF, "Suit", 14, rot(0, a, 0))
node("v1_mat", tuple(o + V(0, -.16, 1.075)), "v1_dau")
mat2(o, d1, .160, 1.085, .80, C("6A4020"), 24, 4)

# ================= 2. cá sấu lướt ván =================
o = O(1)
XANH, XANH_D, BUNG = C("6CC24A"), C("3F9A3C"), C("F4EFA6")
node("v2", tuple(o), "goc")
node("v2_xe", tuple(o), "v2")


def song(p):  # con sóng nhỏ đội tấm ván
    p = p - o
    d = ell(p, (0, .06, .07), (.40, .60, .115))
    for x, y, r in ((-.32, -.30, .09), (.33, -.22, .10), (-.36, .10, .10), (.36, .22, .11), (-.26, .42, .11), (.20, .52, .11), (0, -.50, .08)):
        d = smin(d, ell(p, (x, y, .09), (r, r, r * 1.15)), .06)
    return smax(d, -p[:, 2] + .004, .01)


sculpt(song, o + V(-.52, -.66, -.02), o + V(.52, .74, .26), .017, 1800, lambda p: mix(C("37A6EE"), C("F3FBFF"), ss(.115, .165, p[:, 2])), "Shiny")


def van(p):
    p = p - o - V(0, .0, .235 + 0 * p[:, 0].mean())
    y = p[:, 1]
    z = p[:, 2] - .16 * np.maximum(-y - .25, 0) ** 1.4
    return (np.sqrt((p[:, 0] / .235) ** 2 + (y / .66) ** 2 + (z / .042) ** 2) - 1) * .042


sculpt(van, o + V(-.28, -.72, .15), o + V(.28, .72, .40), .0105, 2600, lambda p: mix(mix(KC[1], WHT, ss(.045, .036, np.abs((p - o)[:, 0]))), C("FFE07A"), ss(.36, .40, np.abs((p - o)[:, 1] + .02)) * ss(.52, .48, np.abs((p - o)[:, 1] + .02))), "Shiny")
node("v2_than", tuple(o + V(0, .02, .28)), "v2")
b2 = lambda p: smin(ell(p, (0, .03, .60), (.205, .180, .215)), ell(p, (0, .03, .76), (.150, .140, .12)), .06)
hinh(b2, (-.24, -.18, .34), (.24, .25, .92), 1500, XANH)
vo(b2, lambda p: ell(p, (0, -.18, .66), (.130, .14, .175)), .009, (-.17, -.20, .46), (.17, -.02, .86), 700, BUNG)
vo(b2, lambda p: p[:, 2] - .525, .016, (-.25, -.20, .34), (.25, .26, .56), 1000, KC[0], mat="Suit")  # quần bơi đỏ
vo(b2, lambda p: np.abs(p[:, 2] - .528) - .014, .024, (-.25, -.20, .49), (.25, .26, .57), 700, WHT, .0105, "Suit")
for a, z in ((-60, .43), (-20, .47), (20, .42), (62, .47), (110, .43), (250, .44)):
    r_ = np.linspace(.4, .05, 701)
    q_ = np.c_[r_ * sin(rad(a)), .03 - r_ * cos(rad(a)), np.full(701, z)]
    cau(q_[np.argmax(b2(q_) < .012)], (.024, .024, .024), WHT, "Suit", 10)
for s, k in ((-1, "l"), (1, "r")):
    at("v2_than")
    khuc([(s * .100, .03, .45), (s * .125, .02, .335)], [.088, .076], XANH, 500)
    cau((s * .135, -.045, .315), (.088, .125, .050), XANH)
    for x in (-.045, 0, .045):
        cau((s * .135 + x, -.150 - .010 * (x == 0), .305), (.022, .022, .018), BUNG, n=10)
    node(f"v2_tay_{k}", tuple(o + V(s * .13, .02, .74)), "v2_than")
    khuc([(s * .13, .02, .74), (s * .27, -.02, .72), (s * .37, -.05, .80)], [.066, .060, .058], XANH, 600)
    cau((s * .395, -.055, .825), (.062, .056, .062), XANH)
at("v2_than")
node("v2_duoi", tuple(o + V(0, .15, .48)), "v2_than")
DU = [(0, .12, .48), (.01, .30, .42), (.06, .46, .43), (.15, .57, .55)]
khuc(DU, [.125, .095, .064, .032], XANH, 1100, k=.05)
for y, z, x, r in ((.215, .575, .005, .034), (.31, .53, .02, .032), (.395, .515, .045, .028), (.47, .53, .08, .024)):
    cau((x, y, z), (r * .62, r, r * 1.15), XANH_D, n=12)
node("v2_dau", tuple(o + V(0, .03, .82)), "v2_than")


def d2(p):
    m = mir(p)
    d = ell(p, (0, .05, .985), (.260, .225, .185))
    d = smin(d, ell(p, (0, -.175, .925), (.212, .205, .112)), .08)
    d = smin(d, ell(m, (.190, .0, .910), (.105, .12, .080)), .05)
    d = smin(d, ell(m, (.070, -.345, .990), (.045, .042, .038)), .025)
    return smin(d, ell(m, (.125, -.015, 1.130), (.112, .100, .112)), .03)


ngam = lambda p: p[:, 2] - .905 - .9 * p[:, 0] ** 2
hinh(d2, (-.34, -.42, .78), (.34, .32, 1.28), 4400, XANH)
vo(d2, lambda p: np.maximum(ngam(p), p[:, 1] - .02), .008, (-.34, -.42, .78), (.34, .06, 1.02), 1800, BUNG)  # hàm dưới màu kem
MG = [(x, cham(d2, x, .905 + .9 * x * x) - .005, .907 + .9 * x * x) for x in np.linspace(-.205, .205, 17)]
tube([o + V(*q) for q in MG], .0105, C("2F6E36"), "Suit", 7, 2)
for x in (-.135, -.050, .050, .135):  # răng sữa
    cau((x, cham(d2, x, .905 + .9 * x * x) - .010, .888 + .9 * x * x), (.019, .013, .026), WHT, "Suit", 10)
for s in (-1, 1):
    cau((s * .070, cham(d2, .070, 1.002) + .001, 1.002), (.014, .009, .018), C("2F6E36"), "Suit", 10)
ma(d2, .215, .990, 1.05)
for y, z, r in ((.06, 1.165, .036), (.155, 1.115, .036), (.225, 1.030, .034)):
    cau((0, y, z), (r * .62, r, r * 1.1), XANH_D, n=12)
node("v2_mat", tuple(o + V(0, -.09, 1.14)), "v2_dau")
mat2(o, d2, .124, 1.135, .90, C("C98418"), 9, 0)

# ================= 3. hươu cao cổ đạp xe một bánh =================
o = O(2)
VANG, NAU = C("FFD05A"), C("C9802F")
node("v3", tuple(o), "goc")
node("v3_xe", tuple(o), "v3")
for s in (-1, 1):
    tube([o + V(s * .075, 0, .25), o + V(s * .075, 0, .52), o + V(0, 0, .58)], .020, C("E8A015"), "Shiny", 8, 3)
tube([o + V(0, 0, .56), o + V(0, 0, .66)], .024, C("DCE6F5"), "Shiny", 8, 1)
ball(o + V(0, .02, .675), (.095, .150, .036), KC[0], "Shiny", 14)
node("v3_b1", tuple(o + V(0, 0, .25)), "v3")
ring(o + V(0, 0, .25), .215, .036, LOP, "Shiny", rot(0, 90, 0), 34, 10)
ring(o + V(0, 0, .25), .182, .014, KC[2], "Shiny", rot(0, 90, 0), 30, 8)
for i in range(6):
    a = i * pi / 6
    tube([o + V(0, .18 * cos(a), .25 + .18 * sin(a)), o + V(0, -.18 * cos(a), .25 - .18 * sin(a))], .0075, WHT, "Shiny", 5, 1)
ball(o + V(0, 0, .25), (.055, .040, .040), KC[0], "Shiny", 10)
for s in (-1, 1):
    tube([o + V(s * .05, 0, .25), o + V(s * .10, 0, .25), o + V(s * .11, -s * .085, .25)], .013, C("DCE6F5"), "Shiny", 6, 1)
    box(o + V(s * .150, -s * .090, .25), (.050, .034, .012), LOP, "Shiny", bev=.008)
node("v3_than", tuple(o + V(0, .02, .68)), "v3")
b3 = lambda p: smin(ell(p, (0, .04, .84), (.185, .170, .170)), chain(p, [(0, .03, .94), (0, .02, 1.10), (0, .0, 1.26)], [.115, .092, .088], .02), .07)
hinh(b3, (-.22, -.18, .64), (.22, .25, 1.38), 2000, VANG)
vo(b3, lambda p: ell(p, (0, -.17, .84), (.110, .12, .125)), .009, (-.15, -.18, .68), (.15, -.02, .99), 600, CRM)
DOM = C("C9752E")
for a, z, r in ((75, .87, .058), (-72, .82, .060), (38, 1.135, .040), (-34, 1.075, .038), (150, .85, .062), (205, .92, .055), (115, 1.05, .046), (-105, 1.14, .044), (180, 1.12, .046)):  # đốm nâu tròn rời, ôm theo mình
    cx = V(sin(rad(a)), -cos(rad(a)), 0)
    vo(b3, lambda p: np.maximum(np.linalg.norm((p - V(0, .03, z)) - ((p - V(0, .03, z)) @ cx)[:, None] * cx, axis=1) - r, -((p - V(0, .03, z)) @ cx) + .02), .008, V(0, .03, z) + cx * .12 - .15, V(0, .03, z) + cx * .12 + .15, 260, DOM, .011)
for s, k in ((-1, "l"), (1, "r")):
    at("v3_than")
    khuc([(s * .10, .02, .75), (s * .185, -.15, .60 - s * .02), (s * .158, -s * .085 - .01, .335)], [.074, .058, .050], VANG, 800)
    cau((s * .156, -s * .087 - .025, .300), (.058, .072, .044), C("8A5528"))
    node(f"v3_tay_{k}", tuple(o + V(s * .13, .0, .92)), "v3_than")
    khuc([(s * .125, .0, .92), (s * .25, -.05, .92), (s * .325, -.08, 1.01)], [.062, .052, .050], VANG, 600)
    cau((s * .345, -.088, 1.040), (.052, .050, .048), C("8A5528"))
at("v3_than")
node("v3_duoi", tuple(o + V(0, .19, .88)), "v3_than")
khuc([(0, .18, .88), (.02, .29, .85), (.05, .33, .74)], [.022, .018, .016], VANG, 260)
cau((.052, .335, .705), (.036, .036, .054), C("8A5528"))
o_ = lathe([(.104, 1.050), (.128, 1.070), (.126, 1.115), (.098, 1.135)], o + V(0, .018, 0), KC[0], "Suit", 32)  # khăn đỏ
node("v3_khan", tuple(o + V(.07, -.10, 1.085)), "v3_than")
slab([(-.045, .03), (.045, .03), (.075, -.15), (.015, -.12), (-.045, -.16)], o + V(.075, -.118, 1.075), .026, KC[0], "Suit", rot(-8, 12, 0))
node("v3_dau", tuple(o + V(0, .0, 1.25)), "v3_than")


def d3(p):
    d = ell(p, (0, .01, 1.430), (.245, .215, .190))
    return smin(d, ell(p, (0, -.150, 1.345), (.170, .150, .110)), .08)


hinh(d3, (-.29, -.34, 1.20), (.29, .27, 1.66), 2800, VANG)
vo(d3, lambda p: np.maximum(ell(p, (0, -.24, 1.325), (.185, .22, .105)), p[:, 1] + .03), .009, (-.22, -.34, 1.20), (.22, .0, 1.46), 1100, CRM)
for a, z, r in ((160, 1.50, .062), (205, 1.42, .066), (108, 1.47, .046), (-104, 1.50, .046)):
    cx = V(sin(rad(a)), -cos(rad(a)), 0)
    vo(d3, lambda p: np.maximum(np.linalg.norm((p - V(0, .01, z)) - ((p - V(0, .01, z)) @ cx)[:, None] * cx, axis=1) - r, -((p - V(0, .01, z)) @ cx) + .02), .008, V(0, .01, z) + cx * .19 - .13, V(0, .01, z) + cx * .19 + .13, 260, DOM, .011)
for s, k in ((-1, "l"), (1, "r")):
    at("v3_dau")
    khuc([(s * .085, .03, 1.585), (s * .098, .035, 1.700)], [.030, .025], VANG, 260)
    cau((s * .100, .035, 1.725), (.048, .046, .048), C("8A5528"))
    cau((s * .048, cham(d3, .048, 1.375) - .008, 1.375), (.013, .008, .017), C("8A5528"), "Suit", 10)
    node(f"v3_tai_{k}", tuple(o + V(s * .20, .04, 1.490)), "v3_dau")
    R = rot(0, -s * 22, 0)
    cau((s * .300, .04, 1.530), (.110, .034, .056), VANG, R=R)
    cau((s * .305, .014, 1.531), (.074, .018, .034), C("FFB6A6"), R=R, n=14)
at("v3_dau")
cuoi(o, lambda p: d3(p) - .009, 1.298, .050, .020, .0095)
ma(d3, .190, 1.395, 1.0)
node("v3_mat", tuple(o + V(0, -.15, 1.455)), "v3_dau")
mat2(o, d3, .115, 1.462, .92, C("8A5A20"), 18, 4)

# ================= 4. khỉ đột lái xe chuối =================
o = O(3)
node("v4", tuple(o), "goc")
node("v4_xe", tuple(o), "v4")
CH = [(0, -.74, .56), (0, -.62, .40), (0, -.36, .265), (0, .0, .225), (0, .34, .28), (0, .60, .46), (0, .70, .62)]
CR = [.040, .115, .205, .235, .205, .125, .050]


def chuoi(p):
    p = p - o
    d = chain(p, CH, CR, .08)
    return smax(d, -ell(p, (0, .08, .50), (.175, .24, .17)), .03)


sculpt(chuoi, o + V(-.30, -.84, -.04), o + V(.30, .80, .74), .015, 3000, lambda p: mix(np.tile(C("FFD433"), (len(p), 1)), C("7A5226"), np.maximum(ss(-.665, -.680, (p - o)[:, 1]), ss(.650, .665, (p - o)[:, 1]))), "Suit")
for s in (-1, 1):  # đèn pha
    ball(o + V(s * .150, -.500, .42), (.060, .050, .060), WHT, "Shiny", 12)
    ball(o + V(s * .150, -.536, .42), (.042, .035, .042), C("FFF0A0"), "Shiny", 10)
tube([o + V(0, -.22, .44), o + V(0, -.16, .60)], .018, LOP, "Shiny", 8, 1)
ring(o + V(0, -.155, .61), .088, .018, KC[3], "Shiny", rot(28, 0, 0), 24, 8)
for y in (-.36, .36):
    tube([o + V(-.27, y, .13), o + V(.27, y, .13)], .025, LOP, "Shiny", 8, 1)
for i, (x, y) in enumerate(((-.27, -.36), (.27, -.36), (-.27, .36), (.27, .36))):
    banh(f"v4_b{i + 1}", "v4", o + V(x, y, .135), .135, .060, LOP, KC[3], 5)
DOT, DOT_L, DA = C("5A5573"), C("7E7899"), C("E9C3A2")
node("v4_than", tuple(o + V(0, .08, .42)), "v4")
b4 = lambda p: smin(ell(p, (0, .09, .66), (.235, .195, .235)), ell(mir(p), (.150, .07, .800), (.120, .115, .100)), .07)
hinh(b4, (-.32, -.18, .38), (.32, .33, .96), 1600, DOT)
vo(b4, lambda p: ell(p, (0, -.13, .69), (.150, .14, .165)), .009, (-.19, -.18, .50), (.19, .02, .88), 800, DOT_L)
for s, k in ((-1, "l"), (1, "r")):
    at("v4_than")
    node(f"v4_tay_{k}", tuple(o + V(s * .20, .05, .82)), "v4_than")
    khuc([(s * .195, .05, .82), (s * .305, -.05, .68), (s * .135, -.160, .640)], [.088, .084, .072], DOT, 1000)
    cau((s * .105, -.178, .645), (.066, .056, .060), DA)
at("v4_than")
o_ = ring(o + V(0, .055, .875), .165, .034, KC[3], "Suit", None, 34, 10)  # khăn xanh
slab([(-.055, .02), (.055, .02), (.0, -.10)], o + V(0, -.155, .845), .028, KC[3], "Suit", rot(-14, 0, 0))
node("v4_dau", tuple(o + V(0, .05, .88)), "v4_than")


def d4(p):
    d = ell(p, (0, .04, 1.080), (.285, .250, .225))
    return smin(d, ell(p, (0, .07, 1.230), (.170, .150, .110)), .08)


hinh(d4, (-.33, -.26, .82), (.33, .34, 1.38), 2600, DOT)
mat_ = lambda p: np.maximum(smin(ell(mir(p), (.098, -.2, 1.115), (.135, .25, .110)), ell(p, (0, -.2, .990), (.195, .25, .110)), .035), p[:, 1] + .01)
vo(d4, mat_, .013, (-.28, -.27, .85), (.28, .02, 1.26), 1700, DA)
f4 = lambda p: smin(np.minimum(d4(p) - .013, 9), ell(p, (0, -.150, .985), (.150, .110, .088)), .05)
hinh(lambda p: ell(p, (0, -.155, .985), (.155, .110, .090)), (-.18, -.29, .87), (.18, -.02, 1.10), 700, DA)
for s in (-1, 1):
    cau((s * .030, -.262, 1.020), (.017, .010, .013), C("6B4634"), "Suit", 10, rot(0, s * -20, 0))
cuoi(o, f4, .960, .062, .026, .0, True)
ma(lambda p: d4(p) - .013, .185, 1.010, 1.0)
for s, k in ((-1, "l"), (1, "r")):
    at("v4_dau")
    node(f"v4_tai_{k}", tuple(o + V(s * .265, .05, 1.08)), "v4_dau")
    cau((s * .305, .05, 1.085), (.070, .044, .082), DOT)
    cau((s * .312, .016, 1.085), (.044, .018, .054), DA, n=14)
at("v4_dau")
node("v4_toc", tuple(o + V(0, .05, 1.32)), "v4_dau")  # chỏm tóc rung rinh
khuc([(0, .05, 1.30), (-.015, .04, 1.40), (-.070, .03, 1.455)], [.040, .030, .014], DOT, 300)
khuc([(.02, .05, 1.30), (.045, .05, 1.385), (.095, .04, 1.405)], [.036, .026, .013], DOT, 300)
node("v4_mat", tuple(o + V(0, -.16, 1.110)), "v4_dau")
mat2(o, lambda p: d4(p) - .013, .098, 1.112, .90, C("7A4A22"), 14, 2)

# ================= 5. sư tử cưỡi mô tô =================
o = O(4)
CAM, BOM, KEM = C("FFB84A"), C("C8622A"), C("FFF0D2")
node("v5", tuple(o), "goc")
node("v5_xe", tuple(o), "v5")


def xe5(p):
    p = p - o
    d = ell(p, (0, -.10, .43), (.120, .225, .115))
    d = smin(d, ell(p, (0, .26, .43), (.115, .210, .070)), .05)
    d = smin(d, sbox(p, (0, .04, .28), (.085, .16, .085), .04), .05)
    d = smin(d, ell(p, (0, -.46, .385), (.070, .165, .036), rot(12, 0, 0)), .01)  # chắn bùn trước
    return smin(d, ell(p, (0, .46, .435), (.080, .150, .040), rot(-18, 0, 0)), .02)


sculpt(xe5, o + V(-.18, -.68, .14), o + V(.18, .66, .60), .0125, 2400, lambda p: mix(mix(KC[4], C("3B3F5C"), ss(.31, .29, (p - o)[:, 2]) * (np.abs((p - o)[:, 1] - .04) < .24)), LOP, ss(.0, .02, (p - o)[:, 2] - .455) * ss(.08, .11, (p - o)[:, 1]) * ss(.44, .42, (p - o)[:, 1])), "Shiny")
slab(zz := [(.035 * a, .045 * b) for a, b in ((.9, 3), (-1.9, -.4), (-.3, -.4), (-1.1, -3), (2, .7), (.35, .7))], o + V(-.121, -.10, .44), .02, KC[2], "Shiny", rot(0, 0, -90))
slab(zz, o + V(.121, -.10, .44), .02, KC[2], "Shiny", rot(0, 0, 90))
for s in (-1, 1):
    tube([o + V(s * .085, -.46, .20), o + V(s * .085, -.36, .50), o + V(s * .075, -.33, .60)], .022, C("DCE6F5"), "Shiny", 8, 2)
    tube([o + V(0, -.32, .60), o + V(s * .15, -.30, .64), o + V(s * .25, -.22, .65)], .020, LOP, "Shiny", 8, 3)
    tube([o + V(s * .10, .10, .22), o + V(s * .135, .30, .19), o + V(s * .135, .62, .23)], lambda t: .032 + .014 * t, GOLD, "Gold", 10, 3)
ball(o + V(0, -.395, .545), (.085, .075, .085), KC[4], "Shiny", 14)
ball(o + V(0, -.440, .545), (.066, .048, .066), C("FFF3B0"), "Shiny", 14)
banh("v5_b1", "v5", o + V(0, -.46, .195), .195, .060, LOP, C("DCE6F5"), 6)
banh("v5_b2", "v5", o + V(0, .44, .205), .205, .075, LOP, C("DCE6F5"), 6)
node("v5_than", tuple(o + V(0, .16, .48)), "v5")
b5 = lambda p: ell(p, (0, .14, .69), (.185, .160, .215))
hinh(b5, (-.22, -.05, .44), (.22, .33, .94), 1100, CAM)
vo(b5, lambda p: ell(p, (0, -.03, .69), (.120, .12, .150)), .009, (-.16, -.06, .52), (.16, .12, .86), 600, KEM)
for s, k in ((-1, "l"), (1, "r")):
    at("v5_than")
    khuc([(s * .10, .16, .54), (s * .185, -.02, .48), (s * .170, .03, .33)], [.084, .070, .060], CAM, 800)
    cau((s * .170, -.02, .275), (.066, .100, .050), KEM)
    node(f"v5_tay_{k}", tuple(o + V(s * .14, .07, .80)), "v5_than")
    khuc([(s * .135, .07, .80), (s * .225, -.06, .74), (s * .230, -.190, .690)], [.066, .060, .056], CAM, 800)
    cau((s * .232, -.215, .680), (.062, .062, .056), KEM)
at("v5_than")
node("v5_duoi", tuple(o + V(0, .27, .58)), "v5_than")
khuc([(0, .26, .56), (.03, .40, .58), (.10, .47, .70), (.15, .45, .83)], [.030, .025, .023, .022], CAM, 500)
cau((.155, .445, .875), (.060, .056, .080), BOM)
at("v5_than")
o_ = ring(o + V(0, .10, .865), .150, .036, KC[4], "Suit", None, 32, 10)  # khăn xanh dương
node("v5_dau", tuple(o + V(0, .08, .86)), "v5_than")


def d5(p):
    d = ell(p, (0, -.02, 1.075), (.265, .230, .215))
    return smin(d, ell(mir(p), (.120, -.085, .995), (.150, .135, .105)), .06)


hinh(d5, (-.31, -.29, .82), (.31, .24, 1.33), 2600, CAM)
for s in (-1, 1):  # mõm hai múi
    cau((s * .054, -.222, .985), (.082, .058, .064), KEM)
cau((0, -.195, .925), (.062, .050, .036), KEM)
f5 = lambda p: np.minimum(d5(p), np.minimum(ell(mir(p), (.054, -.222, .985), (.082, .058, .064)), ell(p, (0, -.195, .925), (.062, .050, .036))))
cau((0, cham(f5, 0, 1.030) - .004, 1.032), (.046, .030, .030), C("7A3A34"), "Shiny", 16)
cuoi(o, f5, .945, .036, .022, .0, True)
ma(d5, .195, .995, 1.0)
node("v5_bom", tuple(o + V(0, .08, 1.07)), "v5_dau")  # bờm từng búi tròn như cánh hoa
cau((0, .145, 1.075), (.315, .155, .310), BOM, n=26)
for i in range(12):
    a = 2 * pi * (i + .5) / 12
    cau((.285 * cos(a), .060, 1.075 + .280 * sin(a)), (.112, .092, .108), [BOM, C("E07E36")][i % 2], R=rot(0, -math.degrees(a), 0))
for s, k in ((-1, "l"), (1, "r")):
    at("v5_dau")
    node(f"v5_tai_{k}", tuple(o + V(s * .20, .0, 1.26)), "v5_dau")
    cau((s * .215, -.035, 1.290), (.078, .046, .078), CAM)
    cau((s * .216, -.074, 1.288), (.048, .018, .050), C("FFC0A0"), n=14)
at("v5_dau")
node("v5_mat", tuple(o + V(0, -.18, 1.100)), "v5_dau")
mat2(o, d5, .112, 1.105, .92, C("9A5A1C"), 16, 4)

# ================= 6. rắn trượt ván =================
o = O(5)
RAN, RAN_D, RAN_B = C("34C3B4"), C("FFD84A"), C("FFF3C4")
node("v6", tuple(o), "goc")
node("v6_xe", tuple(o), "v6")


def van6(p):
    p = p - o
    y = p[:, 1]
    z = p[:, 2] - .165 - .55 * np.maximum(np.abs(y) - .36, 0) ** 1.3
    r = np.sqrt((p[:, 0] / .200) ** 2 + np.maximum(np.abs(y) - .34, 0) ** 2 / .040)
    return smax((r - 1) * .18, np.abs(z) - .024, .015)


sculpt(van6, o + V(-.24, -.62, .10), o + V(.24, .62, .38), .0105, 1500, lambda p: mix(KC[5], C("FF8DB4"), ss(.03, .02, np.abs(np.abs((p - o)[:, 1]) - .40)) * 1.0), "Shiny")
for y in (-.30, .30):
    box(o + V(0, y, .118), (.060, .045, .026), C("DCE6F5"), "Shiny", bev=.01)
    tube([o + V(-.15, y, .075), o + V(.15, y, .075)], .016, C("DCE6F5"), "Shiny", 6, 1)
for i, (x, y) in enumerate(((-.145, -.30), (.145, -.30), (-.145, .30), (.145, .30))):
    banh(f"v6_b{i + 1}", "v6", o + V(x, y, .075), .075, .042, C("FF8DB4"), WHT)
node("v6_than", tuple(o + V(0, .02, .19)), "v6")
PR = []
for t in np.linspace(0, 1, 36):  # cuộn hai vòng rồi ngóc đầu
    a = -pi / 2 + .5 + t * (5 * pi - .5)
    R = .240 - .125 * t ** 1.3
    PR.append((R * cos(a), .06 + R * 1.12 * sin(a), .262 + .27 * t))
PR += [(-.045, .165, .60), (-.01, .135, .74), (0, .06, .86)]
K = len(PR) - 1


def than_r(t):
    return .022 + .088 * min(1, t * 8) ** .8 if t < .5 else .110 - .016 * max(0, (t - .86) / .14)


tube([o + V(*q) for q in PR], than_r, RAN, "Nhung", 18, 4)
cau(V(*PR[0]) + V(.0, -.012, .012), (.036, .036, .036), RAN_D, n=12)
for t in np.linspace(.10, .80, 13):  # đốm vàng tròn đều dọc thân
    k = t * K
    j = int(k)
    q = V(*PR[j]) * (1 - k + j) + V(*PR[j + 1]) * (k - j)
    n_ = V(q[0], (q[1] - .06) / 1.12, .45 * np.hypot(q[0], q[1] - .06))
    n_ /= np.linalg.norm(n_)
    a = math.degrees(math.atan2(n_[1], n_[0]))
    cau(q + n_ * (than_r(j / K) - .008), (.018, .044, .040), RAN_D, n=12, R=rot(0, 0, a) @ rot(0, -24, 0))
for z, y, w in ((.640, .045, .060), (.700, .032, .062), (.760, .012, .064), (.815, -.014, .066)):  # bụng kem từng khoanh
    cau((-.020 * (z < .7), y + .012, z), (w, .034, .030), RAN_B, n=14)
node("v6_dau", tuple(o + V(0, .06, .84)), "v6_than")


def d6(p):
    d = ell(p, (0, .015, 1.010), (.285, .250, .200))
    return smin(d, ell(p, (0, -.125, .950), (.235, .165, .125)), .08)


hinh(d6, (-.33, -.33, .78), (.33, .31, 1.26), 2800, RAN)
vo(d6, lambda p: np.maximum(p[:, 2] - .918 - .6 * p[:, 0] ** 2, p[:, 1] - .05), .008, (-.32, -.33, .78), (.32, .09, 1.01), 1100, RAN_B)
for s in (-1, 1):
    cau((s * .036, cham(d6, .036, .995) + .001, .995), (.012, .008, .010), C("1C7F78"), "Suit", 8)
MG = [(x, cham(d6, x, .920 + .9 * x * x) - .005, .921 + .9 * x * x) for x in np.linspace(-.165, .165, 13)]
tube([o + V(*q) for q in MG], .0105, C("1C7F78"), "Suit", 7, 2)
ma(d6, .205, .985, 1.05)
y = cham(d6, 0, .908)
node("v6_luoi", tuple(o + V(0, y + .02, .908)), "v6_dau")  # lưỡi thè ra thụt vào
tube([o + V(0, y + .03, .908), o + V(0, y - .06, .898), o + V(0, y - .10, .876)], .016, C("F0384A"), "Suit", 8, 3)
for s in (-1, 1):
    tube([o + V(0, y - .095, .879), o + V(s * .026, y - .140, .868)], .012, C("F0384A"), "Suit", 8, 1)


def non(p):  # mũ lưỡi trai đội ngược
    q = (p - V(0, .050, 1.095)) @ rot(-16, 0, 0)
    vo_ = smax(ell(q, (0, 0, 0), (.245, .235, .155)), -q[:, 2], .012)
    luoi = smax(ell(q, (0, .275, .008), (.150, .145, .022)), -q[:, 1] + .14, .01)
    return smin(vo_, luoi, .015)


at("v6_dau")
hinh(non, (-.29, -.24, .96), (.29, .54, 1.34), 1700, KC[5], .012, "Suit")
vo(non, lambda p: np.maximum(np.abs(np.abs(p[:, 0]) - .085) - .020, .02 - ((p - V(0, .050, 1.095)) @ rot(-16, 0, 0))[:, 2]), .007, (-.14, -.24, 1.02), (.14, .34, 1.34), 900, RAN_D, .0105, "Suit")
cau((0, .010, 1.248), (.026, .026, .018), RAN_D, "Suit", 10)
node("v6_mat", tuple(o + V(0, -.16, 1.040)), "v6_dau")
mat2(o, d6, .125, 1.045, .95, C("E0732A"), 16, 0)

for n_, (_, lst) in NODES.items():  # con vật không nướng bóng khe, để lông sáng và sạch
    if re.match(r"v\d_(than|dau|mat|tay|tai|duoi|cam|toc|bom|khan|luoi)", n_):
        for q in lst:
            q["ao"] = False
