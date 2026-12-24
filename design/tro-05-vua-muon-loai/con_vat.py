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


LOP = C("3A3550")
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
node("v1_than", tuple(o + V(0, 0, .42)), "v1")


def th1(p):
    m = mir(p)
    d = ell(p, (0, .08, .56), (.205, .20, .23))
    return smin(d, chain(m, [(.17, 0, .62), (.225, -.17, .56), (.20, -.27, .545)], [.062, .055, .055]), .05)


sculpt(lambda p: th1(p - o), o + V(-.34, -.36, .38), o + V(.34, .32, .84), .014, 1500, lambda p: mix(LONG, C("D79A5E"), ss(-.02, -.14, (p - o)[:, 1]) * ss(.70, .60, (p - o)[:, 2]) * ss(.12, .07, np.abs((p - o)[:, 0]))))
for s in (-1, 1):
    for k in (-1, 0, 1):
        ball(o + V(s * .20 + k * .030, -.318, .545), (.018, .022, .024), LONG_D, n=8)
node("v1_dau", tuple(o + V(0, .02, .74)), "v1_than")


def d1(p):
    m = mir(p)
    d = ell(p, (0, .02, .93), (.215, .22, .195))
    mom = sbox(p, (0, -.175, .875), (.135, .115, .105), .085)
    d = smin(d, mom, .09)
    return smin(d, ell(m, (.155, .10, 1.085), (.052, .035, .058)), .025)


def d1c(p):
    p = p - o
    c = mix(LONG, LONG_D, .80 * ss(-.235, -.295, p[:, 1]) * ss(.86, .92, p[:, 2]))
    c = mix(c, C("6B3F25"), ss(.020, -.005, ell(mir(p), (.158, .070, 1.088), (.030, .022, .034))))
    return mix(c, HONG, .8 * ss(.02, -.03, ell(mir(p), (.165, -.145, .865), (.05, .07, .035))))


sculpt(lambda p: d1(p - o), o + V(-.28, -.34, .68), o + V(.28, .30, 1.18), .0125, 3000, d1c)
for s in (-1, 1):
    ball(o + V(s * .042, -.292, .925), (.022, .012, .016), DEN, "Shiny", 8, rot(0, s * 25, 0))
cuoi(o, d1, .815, .055, .020, .009)
for s in (-1, 1):
    box(o + V(s * .013, -.296, .800), (.012, .006, .016), WHT, "Shiny", bev=.004)
ball(o + V(0, .03, 1.185), .088, C("FF8E1F"), "Soft", 16)  # quả cam trên đầu
ball(o + V(0, .03, 1.268), (.016, .016, .012), C("4C7A2B"), n=6)
ball(o + V(.040, .03, 1.282), (.046, .022, .010), LEAF, n=8, R=rot(0, -18, 0))
node("v1_mat", tuple(o + V(0, -.15, .985)), "v1_dau")
mat2(o, d1, .118, .985, .80, C("6A4020"), 20, 4)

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


def th2(p):
    m = mir(p)
    d = ell(p, (0, .02, .60), (.180, .155, .215))
    d = smin(d, chain(m, [(.105, .02, .46), (.135, .00, .335)], [.075, .068]), .04)
    d = smin(d, ell(m, (.140, -.05, .300), (.070, .105, .038)), .03)
    d = smin(d, chain(m, [(.155, .0, .70), (.275, -.03, .66), (.335, -.06, .72)], [.055, .046, .050]), .04)
    return smin(d, chain(p, [(0, .10, .47), (.02, .28, .40), (.10, .44, .44), (.20, .52, .56)], [.115, .085, .055, .022]), .06)


def th2c(p):
    p = p - o
    c = mix(XANH, BUNG, ss(.012, -.012, ell(p, (0, -.13, .63), (.115, .10, .165))))
    q = (p[:, 2] > .365) & (p[:, 2] < .525) & (np.abs(p[:, 0]) < .23) & (p[:, 1] < .20)  # quần bơi chấm bi
    return np.where(q[:, None], np.where((p[:, 2] > .492)[:, None], WHT, KC[1]), c)


sculpt(lambda p: th2(p - o), o + V(-.42, -.20, .24), o + V(.42, .60, .86), .0125, 3000, th2c)
for y, z in ((.165, .72), (.185, .60), (.24, .50), (.31, .475), (.40, .49)):  # gai lưng
    lathe([(.036, -.02), (.024, .025), (0, .052)], o + V(.0 if y < .25 else (y - .24) * .5, y, z), XANH_D, "Soft", 10, rot(-60, 0, 0))
node("v2_dau", tuple(o + V(0, .02, .78)), "v2_than")


def d2(p):
    m = mir(p)
    d = ell(p, (0, .02, .93), (.215, .195, .165))
    d = smin(d, ell(p, (0, -.205, .895), (.165, .185, .090)), .07)
    d = smin(d, ell(m, (.075, -.335, .945), (.042, .042, .038)), .025)
    return smin(d, ell(m, (.115, -.015, 1.075), (.090, .085, .090)), .03)


def d2c(p):
    p = p - o
    c = mix(XANH, BUNG, ss(.868, .852, p[:, 2] + .10 * np.maximum(-.12 - p[:, 1], 0)))
    return mix(c, HONG, .8 * ss(.02, -.03, ell(mir(p), (.175, -.10, .915), (.045, .07, .032))))


sculpt(lambda p: d2(p - o), o + V(-.30, -.44, .72), o + V(.30, .28, 1.20), .0125, 3000, d2c)
for s in (-1, 1):
    ball(o + V(s * .070, -.374, .955), (.014, .008, .011), DEN, "Shiny", 6)
    for k, (x, y) in enumerate(((.040, -.385), (.088, -.360), (.128, -.305), (.150, -.240))):  # răng tròn nhỏ
        lathe([(.0165, 0), (.013, -.020), (0, -.034)], o + V(s * x, y, .868), WHT, "Shiny", 8)
for a in np.linspace(-1, 1, 2):
    pass
tube([o + V(.168 * sin(a), -.205 - .190 * cos(a), .866 + .045 * max(abs(a) - 1.15, 0)) for a in np.linspace(-1.62, 1.62, 17)], .0085, C("2F6E2F"), "Shiny", 6, 2)
node("v2_mat", tuple(o + V(0, -.08, 1.08)), "v2_dau")
mat2(o, d2, .115, 1.085, .80, C("D98A1E"), 10, -2)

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
dom = lambda p, k=1.: np.sin(p[:, 0] * 25 * k + 1.3 * np.sin(p[:, 2] * 13)) * np.sin(p[:, 2] * 21 * k + 1.1 * np.sin(p[:, 0] * 17 + p[:, 1] * 11)) + .35 * np.sin(p[:, 1] * 23 + p[:, 2] * 6)


def th3(p):
    m = mir(p)
    d = ell(p, (0, .04, .82), (.155, .155, .165))
    d = smin(d, chain(p, [(0, .04, .90), (0, .03, 1.08), (0, .0, 1.26)], [.100, .078, .074]), .06)
    d = smin(d, chain(m, [(.115, -.02, .90), (.235, -.05, .93), (.315, -.07, 1.01)], [.048, .038, .042]), .04)
    for s in (-1, 1):
        d = smin(d, chain(p, [(s * .10, .0, .74), (s * .175, -.17, .60 - s * .02), (s * .155, -s * .085 - .01, .315)], [.058, .046, .042]), .035)
    return d


def th3c(p):
    q = p - o
    c = mix(VANG, NAU, ss(.12, .34, dom(q)) * (q[:, 2] > .55))
    c = mix(c, CRM, ss(.010, -.010, ell(q, (0, -.10, .82), (.085, .08, .12))))
    c = mix(c, C("7A4A24"), ((q[:, 2] < .345) | ((np.abs(q[:, 0]) > .285) & (q[:, 2] > .9))) * 1.0)
    return c


sculpt(lambda p: th3(p - o), o + V(-.38, -.28, .25), o + V(.38, .24, 1.36), .0125, 3400, th3c)
tube([o + V(0, .18, .84), o + V(.02, .28, .80), o + V(.05, .30, .68)], .014, VANG, m=6)
ball(o + V(.05, .30, .66), (.030, .030, .045), C("7A4A24"), n=8)
lathe([(.092, 1.075), (.108, 1.095), (.104, 1.135), (.084, 1.150)], o + V(0, .025, 0), KC[0], "Suit", 24)  # khăn đỏ
slab([(-.05, .03), (.05, .03), (.075, -.13), (.02, -.10), (-.03, -.14)], o + V(.03, -.088, 1.075), .022, KC[0], "Suit", rot(-8, 8, 0))
node("v3_dau", tuple(o + V(0, .0, 1.25)), "v3_than")


def d3(p):
    m = mir(p)
    d = ell(p, (0, .0, 1.40), (.190, .175, .165))
    d = smin(d, ell(p, (0, -.165, 1.335), (.125, .115, .088)), .07)
    d = smin(d, chain(m, [(.075, .03, 1.52), (.085, .035, 1.645)], [.026, .021]), .025)
    d = smin(d, ell(m, (.087, .035, 1.665), (.040, .040, .040)), .012)
    return smin(d, ell(m, (.235, .04, 1.455), (.085, .028, .046), rot(0, -18, 0)), .03)


def d3c(p):
    q = p - o
    c = mix(VANG, NAU, ss(.20, .42, dom(q, .8)) * (q[:, 1] > .015) * (q[:, 2] < 1.6))
    c = mix(c, CRM, ss(-.115, -.175, q[:, 1]) * ss(1.43, 1.39, q[:, 2]))
    c = mix(c, C("7A4A24"), ss(1.622, 1.630, q[:, 2]))
    c = mix(c, C("FFB9A8"), ss(.010, -.006, ell(mir(q), (.245, .018, 1.455), (.055, .020, .024))))
    return mix(c, HONG, .8 * ss(.02, -.03, ell(mir(q), (.135, -.12, 1.345), (.042, .06, .032))))


sculpt(lambda p: d3(p - o), o + V(-.36, -.32, 1.20), o + V(.36, .22, 1.74), .0120, 3000, d3c)
for s in (-1, 1):
    ball(o + V(s * .040, -.272, 1.365), (.013, .008, .010), C("7A4A24"), "Shiny", 6)
cuoi(o, d3, 1.300, .050, .022, .0085)
node("v3_mat", tuple(o + V(0, -.13, 1.435)), "v3_dau")
mat2(o, d3, .090, 1.445, .74, C("7A4A22"), 18, 2)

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


sculpt(chuoi, o + V(-.30, -.84, -.04), o + V(.30, .80, .74), .017, 2600, lambda p: mix(mix(C("FFD93B"), C("F2B51E"), ss(-.35, .1, np.sin(np.arctan2((p - o)[:, 0], (p - o)[:, 2] - .30) * 5))), C("6B4A22"), np.maximum(ss(-.67, -.70, (p - o)[:, 1]), ss(.655, .68, (p - o)[:, 1]))), "Shiny")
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


def th4(p):
    m = mir(p)
    d = ell(p, (0, .09, .64), (.225, .185, .235))
    d = smin(d, ell(m, (.185, .06, .755), (.115, .110, .110)), .06)
    return smin(d, chain(m, [(.235, .03, .74), (.295, -.09, .60), (.125, -.165, .625)], [.085, .078, .068]), .035)


sculpt(lambda p: th4(p - o), o + V(-.42, -.30, .36), o + V(.42, .34, .94), .0135, 2600, lambda p: mix(DOT, DOT_L, ss(.012, -.014, ell(p - o, (0, -.09, .66), (.135, .09, .150)))))
for s in (-1, 1):
    for k in range(3):
        ball(o + V(s * (.115 - k * .030) , -.224, .618 + .004 * k), (.020, .022, .028), DOT_L, n=8)
node("v4_dau", tuple(o + V(0, .05, .84)), "v4_than")


def d4(p):
    m = mir(p)
    d = ell(p, (0, .04, 1.02), (.215, .195, .185))
    d = smin(d, ell(p, (0, .07, 1.175), (.115, .110, .090)), .08)
    d = smin(d, ell(p, (0, -.115, .955), (.160, .110, .095)), .06)
    d = smin(d, ell(m, (.070, -.110, 1.125), (.085, .045, .028)), .035)
    return smin(d, ell(m, (.222, .04, 1.02), (.048, .035, .060)), .02)


def d4c(p):
    q = p - o
    m = mir(q)
    lo = smin(ell(m, (.075, -.17, 1.045), (.100, .16, .092)), ell(q, (0, -.17, .945), (.160, .16, .100)), .04)
    c = mix(DOT, DA, ss(.010, -.008, lo) * (q[:, 1] < .0))
    c = mix(c, DA, ss(.008, -.006, ell(m, (.235, .015, 1.02), (.032, .030, .040))))
    return mix(c, HONG, .85 * ss(.02, -.03, ell(m, (.125, -.17, .955), (.042, .06, .030))))


sculpt(lambda p: d4(p - o), o + V(-.32, -.28, .78), o + V(.32, .30, 1.30), .0120, 3200, d4c)
for s in (-1, 1):
    ball(o + V(s * .030, -.222, 1.000), (.017, .012, .013), DEN, "Shiny", 8, rot(0, s * -20, 0))
cuoi(o, d4, .912, .070, .026, .010)
node("v4_mat", tuple(o + V(0, -.13, 1.05)), "v4_dau")
mat2(o, d4, .084, 1.045, .82, C("7A4A22"), 10, 0)
tube([o + V(0, .06, 1.24), o + V(-.02, .05, 1.31), o + V(-.06, .04, 1.34)], lambda t: .020 * (1 - t) + .005, DOT, m=6)  # chỏm tóc
tube([o + V(.01, .07, 1.24), o + V(.03, .07, 1.30), o + V(.07, .06, 1.315)], lambda t: .018 * (1 - t) + .005, DOT, m=6)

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


def th5(p):
    m = mir(p)
    d = ell(p, (0, .14, .66), (.165, .150, .200))
    d = smin(d, chain(m, [(.135, .06, .77), (.225, -.09, .68), (.200, -.215, .675)], [.056, .050, .056]), .04)
    d = smin(d, chain(m, [(.10, .16, .52), (.175, -.02, .46), (.165, .03, .30)], [.075, .062, .055]), .04)
    return smin(d, ell(m, (.165, -.02, .265), (.055, .085, .045)), .03)


sculpt(lambda p: th5(p - o), o + V(-.34, -.32, .20), o + V(.34, .34, .90), .0130, 2400, lambda p: mix(CAM, KEM, ss(.012, -.012, ell(p - o, (0, .0, .66), (.095, .09, .135)))))
tube([o + V(0, .27, .56), o + V(.03, .40, .58), o + V(.10, .46, .70), o + V(.15, .44, .82)], .020, CAM, m=8)
ball(o + V(.155, .435, .85), (.045, .045, .065), BOM, n=10)
node("v5_dau", tuple(o + V(0, .08, .82)), "v5_than")


def d5(p):
    m = mir(p)
    d = ell(p, (0, -.01, 1.01), (.215, .195, .185))
    d = smin(d, ell(m, (.055, -.185, .945), (.075, .055, .055)), .035)
    return smin(d, ell(m, (.105, -.06, .93), (.10, .12, .08)), .05)


def bom(p):
    p = p - o
    a = np.arctan2(p[:, 2] - 1.02, p[:, 0])
    r = np.hypot(p[:, 0], p[:, 2] - 1.02)
    R = .325 + .030 * np.cos(a * 10 + .3) + .012 * np.sin(a * 5)
    d = np.sqrt((r / R) ** 2 + ((p[:, 1] - .075) / .155) ** 2)
    return (d - 1) * .15


sculpt(bom, o + V(-.42, -.12, .62), o + V(.42, .28, 1.42), .0150, 3200, lambda p: mix(BOM, C("E58A3C"), ss(.30, .20, np.hypot((p - o)[:, 0], (p - o)[:, 2] - 1.02))))
for s in (-1, 1):
    ball(o + V(s * .215, .02, 1.235), (.072, .042, .072), CAM, n=14)
    ball(o + V(s * .215, -.018, 1.232), (.044, .022, .046), C("FFC9A6"), n=10)
sculpt(lambda p: d5(p - o), o + V(-.28, -.30, .78), o + V(.28, .24, 1.24), .0120, 2600, lambda p: mix(mix(CAM, KEM, ss(.012, -.010, ell(mir(p - o), (.055, -.195, .935), (.085, .07, .065)))), HONG, .85 * ss(.02, -.03, ell(mir(p - o), (.155, -.12, .955), (.040, .07, .030)))))
ball(o + V(0, cham(d5, 0, .990) - .004, .993), (.040, .026, .026), C("6B2F2A"), "Shiny", 12)
cuoi(o, d5, .905, .042, .024, .0, True)
for s in (-1, 1):
    cuoi(o, d5, .930, .030, .014, .008, False, s * .036)
node("v5_mat", tuple(o + V(0, -.17, 1.05)), "v5_dau")
mat2(o, d5, .098, 1.055, .78, C("9A5A1C"), 14, 4)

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
    return .018 + .078 * min(1, t * 9) ** .8 if t < .5 else .096 - .012 * max(0, (t - .86) / .14)


def th6c(p):
    q = p - o
    a = np.arctan2(q[:, 1] - .06, q[:, 0])
    s = np.sin(a * 6 + q[:, 2] * 9)
    c = mix(RAN, RAN_D, ss(.45, .62, s) * ss(.0, .02, q[:, 2] - .20))
    return mix(c, RAN_B, ss(.02, -.02, q[:, 1] - .085) * (q[:, 2] > .62) * ss(.085, .055, np.abs(q[:, 0])))


tube([o + V(*q) for q in PR], than_r, th6c, "Suit", 14, 4)
ball(o + V(*PR[0]) + V(.0, -.012, .012), .030, RAN_D, "Shiny", 10)
node("v6_dau", tuple(o + V(0, .06, .84)), "v6_than")


def d6(p):
    m = mir(p)
    d = ell(p, (0, .01, .985), (.205, .205, .160))
    d = smin(d, ell(p, (0, -.14, .935), (.165, .135, .098)), .07)
    return smin(d, ell(m, (.105, -.075, 1.045), (.085, .085, .085)), .04)


sculpt(lambda p: d6(p - o), o + V(-.28, -.34, .78), o + V(.28, .28, 1.20), .0120, 2600, lambda p: mix(mix(RAN, RAN_B, ss(.905, .885, (p - o)[:, 2] - .10 * np.maximum(-(p - o)[:, 1], 0) + .012)), HONG, .85 * ss(.02, -.03, ell(mir(p - o), (.150, -.135, .940), (.042, .06, .030)))))
for s in (-1, 1):
    ball(o + V(s * .034, -.268, .965), (.011, .008, .009), C("1C7F78"), "Shiny", 6)
cuoi(o, d6, .893, .066, .026, .0095)
y = cham(d6, 0, .885)
tube([o + V(0, y + .01, .885), o + V(0, y - .06, .872), o + V(0, y - .10, .850)], .014, C("F0384A"), "Shiny", 6, 3)
for s in (-1, 1):
    tube([o + V(0, y - .095, .853), o + V(s * .022, y - .135, .842)], .010, C("F0384A"), "Shiny", 6, 1)


def non(p):  # mũ lưỡi trai đội ngược
    q = (p - o - V(0, .045, 1.075)) @ rot(-16, 0, 0)
    vo = smax(ell(q, (0, 0, 0), (.190, .190, .135)), -q[:, 2], .012)
    luoi = smax(ell(q, (0, .215, .008), (.125, .135, .020)), -q[:, 1] + .10, .01)
    return smin(vo, luoi, .015)


sculpt(non, o + V(-.24, -.20, .96), o + V(.24, .46, 1.28), .0120, 1500, lambda p: mix(KC[5], RAN_D, ss(.02, .012, np.abs((p - o)[:, 0])) * (p[:, 2] > 1.10)), "Suit")
ball(o + V(0, .012, 1.212), .022, RAN_D, "Shiny", 8)
node("v6_mat", tuple(o + V(0, -.15, 1.03)), "v6_dau")
mat2(o, d6, .102, 1.040, .82, C("E0732A"), 14, 0)
