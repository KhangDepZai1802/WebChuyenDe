# Hai con thỏ siêu tốc, build.py gọi vào. Thỏ nhìn về -Y, chân ở gốc nút.
# tho_a: đồ đỏ, mũ trùm, tia chớp vàng (chẵn). tho_b: tóc bạc, kính, tai nghe, áo khoác bạc (lẻ).
# Mỗi thỏ có _dau (đầu) chứa _tai_l/_tai_r, _mat (co lại là chớp mắt); thêm _tay_l/r, _chan_l/r; tho_b có _kinh (kéo từ trán xuống mắt).
MATDEF.update(Suit=(.42, 0), Silver=(.34, .85), Lens=(.08, .35))
DEN, HONG = C("231A2C"), C("FF9FB0")
TIA = [(.035, .13), (-.075, -.015), (-.012, -.015), (-.045, -.13), (.078, .028), (.014, .028)]
zig = lambda k, sx=1: [(x * k * sx, z * k) for x, z in TIA][::sx]


def dau(p):
    """Đầu thỏ: tròn, má phúng phính, mõm nhỏ."""
    m = mir(p)
    d = ell(p, (0, .01, .80), (.325, .285, .275))
    d = smin(d, ell(m, (.150, -.105, .715), (.165, .150, .125)), .07)
    return smin(d, ell(p, (0, -.235, .705), (.095, .062, .060)), .05)


def than(p):
    d = ell(p, (0, .012, .405), (.158, .130, .175))
    return smin(d, ell(p, (0, .018, .285), (.170, .145, .105)), .07)


def muot(P, r, n=11):
    """Nối các điểm thành đường cong trơn, bán kính cũng trơn, cho tai và lọn tóc khỏi gợn."""
    A = np.c_[np.array(P, float), r]
    Q = np.vstack([2 * A[0] - A[1], A, 2 * A[-1] - A[-2]])
    S = []
    for t in np.linspace(0, len(A) - 1, n):
        i = min(int(t), len(A) - 2)
        u, (a, b, c, d) = t - i, Q[i:i + 4]
        S.append(.5 * (2 * b + (c - a) * u + (2 * a - 5 * b + 4 * c - d) * u * u + (3 * b - a - 3 * c + d) * u ** 3))
    S = np.array(S)
    return [V(*q[:3]) for q in S], np.maximum(S[:, 3], .008).tolist()


def quanh(f, a, z, cy=.01):
    """Bán kính mặt ngoài của f ở độ cao z theo hướng a (0 là phía trước)."""
    r = np.linspace(.5, .05, 901)
    return r[np.argmax(f(np.c_[r * sin(a), cy - r * cos(a), np.full(901, z)]) < 0)]


def truoc(f, x, z):
    ys = np.linspace(-.6, .1, 1401)
    return ys[np.argmax(f(np.c_[np.full(1401, x), ys, np.full(1401, z)]) < 0)]


def matto(o, x, z, iris, dy=0.):
    """Mắt to bóng, có tròng màu và hai đốm sáng."""
    for s in (-1, 1):
        R = rot(4, 0, s * 17)
        q = o + V(s * x, truoc(dau, x, z) + .010 + dy, z)
        ball(q, (.068, .031, .093), DEN, "Shiny", 13, R)
        ball(q + R @ V(0, -.0125, -.026), (.053, .0255, .054), iris, "Shiny", 14, R)
        ball(q + R @ V(0, -.0225, -.004), (.036, .0215, .049), DEN, "Shiny", 13, R)
        ball(q + R @ V(-.021, -.0330, .036), (.0205, .0100, .0255), WHT, "Soft", 8, R)["ao"] = False
        ball(q + R @ V(.021, -.0370, -.034), (.0105, .0070, .0120), WHT, "Soft", 6, R)["ao"] = False


def tai(nm, o, k, P, rr, ngoai, trong, mat):
    """Một cái tai lá: vỏ ngoài và lòng tai là hai khối riêng cho mép màu sắc nét."""
    P, rr = muot(P, rr, 9)
    b = o + P[0]
    node(f"{nm}_tai_{k}", tuple(b), nm + "_dau")
    dep = V(1, .52, 1)
    n = np.array([0, -(P[-1] - P[0])[2], (P[-1] - P[0])[1]])
    n /= np.linalg.norm(n)
    L = lambda p, P, rr, dy: chain((p - o - n * dy) / dep, [q / dep for q in P], rr, .012) * .75
    A = np.array(P)
    lo, hi = o + A.min(0) - .13, o + A.max(0) + .13
    sculpt(lambda p: L(p, P, rr, 0), lo, hi, .012, 1300, ngoai, mat)
    Q, rr = P[1:-1], rr[1:-1]
    sculpt(lambda p: L(p, Q, [r * .66 for r in rr], .032), lo, hi, .010, 900, trong, "Soft")


def duoi(o, c):
    for x, y, z, r in ((0, .185, .30, .070), (.035, .20, .335, .045), (-.038, .20, .325, .045), (0, .225, .29, .048), (.01, .19, .355, .038)):
        ball(o + V(x, y, z), r, c, "Soft", 10)


def zigvong(o, z, rx, ry, h, r, n, col, cy=0.):
    """Vòng zíc zắc ôm quanh hông, cổ tay hoặc cổ giày."""
    tube([o + V(rx * cos(2 * pi * i / n), cy + ry * sin(2 * pi * i / n), z + (h if i % 2 else -h)) for i in range(n)], r, col, "Shiny", 6, 1, True)


def mieng(o, c, lech=0.):
    """Miệng cười mở, có hai răng thỏ và lưỡi."""
    y = truoc(dau, .02, .668) - .004
    P = [(cos(a) * .050, sin(a) * .046) for a in np.linspace(pi, 2 * pi, 13)]
    R = rot(-14, lech, 0)
    slab(P, o + V(lech * -.001, y + .006, .678), .030, C("7E2438"), "Shiny", R)
    ball(o + V(lech * -.001, y - .006, .648), (.027, .010, .014), C("FF7C8E"), "Shiny", 8)
    for s in (-1, 1):
        box(o + V(s * .0125 + lech * -.001, y - .011, .667), (.0115, .006, .0135), WHT, "Shiny", bev=.004)
    ball(o + V(0, truoc(dau, 0, .722) - .003, .724), (.030, .020, .020), C("FF7F96"), "Shiny", 10)


# ================= Thỏ Chẵn: tia chớp đỏ =================
def tho_do(nm, o):
    o = V(*o)
    DO, DO_D, VG, LONG = C("E8202F"), C("B31224"), C("FFC41F"), C("FFF0E0")
    node(nm, tuple(o), "goc")
    sculpt(lambda p: than(p - o), o - V(.24, .20, -.13), o + V(.24, .24, .66), .013, 1500, DO, "Suit")
    # huy hiệu trắng hình đầu thỏ, tia chớp vàng
    R, y = rot(-9, 0, 0), truoc(than, 0, .425)
    lathe([(.082, 0), (.082, .012), (.074, .020), (0, .022)], o + V(0, y + .010, .415), WHT, "Shiny", 28, R @ FRONT)
    for s in (-1, 1):
        ball(o + V(s * .034, y + .004, .505), (.019, .012, .036), WHT, "Shiny", 8, rot(0, s * 14, 0))
    slab(zig(.62), o + V(0, y - .016, .414), .018, VG, "Shiny", R)
    zigvong(o, .292, .180, .158, .017, .0125, 18, VG, .018)
    slab(zig(.36), o + V(0, -.150, .292), .022, VG, "Shiny", rot(0, 62, 0))
    duoi(o, WHT)
    # đầu lông kem, má hồng, mũ trùm đỏ khoét hình trái tim
    node(nm + "_dau", tuple(o + V(0, .01, .56)), nm)
    ma = lambda p: mix(np.tile(LONG, (len(p), 1)), HONG, .85 * ss(.02, -.030, ell(mir(p - o), (.172, -.235, .672), (.050, .08, .036))))
    sculpt(lambda p: dau(p - o), o - V(.40, .36, -.48), o + V(.40, .34, 1.12), .013, 2200, ma, "Soft")

    def mu(p):
        p = p - o
        d, m = dau(p), mir(p)
        lo = lambda c, r: (np.sqrt(((m[:, 0] - c[0]) / r[0]) ** 2 + ((p[:, 2] - c[1]) / r[1]) ** 2) - 1) * min(r)
        ho = smin(lo((.125, .795), (.125, .130)), lo((0, .685), (.205, .125)), .035)
        return smax(smax(d - .024, -(d + .012), .010), -np.maximum(ho, p[:, 1] - .02), .014)
    sculpt(mu, o - V(.42, .38, -.46), o + V(.42, .36, 1.14), .0095, 5200, DO, "Suit")
    for s in (-1, 1):
        R = rot(0, 0, s * 52) @ rot(0, s * 20, 0)
        q = o + V(s * .352, .01, .80)
        ball(q, (.030, .068, .068), DO_D, "Suit", 14)
        slab(zig(1.12, s), q + V(s * .050, .040, .040), .034, VG, "Shiny", R)
        tai(nm, o, "l" if s < 0 else "r", [(s * .115, .02, 1.02), (s * .150, .030, 1.20), (s * .185, .055, 1.36), (s * .200, .085, 1.49)], [.066, .098, .088, .040], DO, C("FFC2C0"), "Suit")
    node(nm + "_mat", tuple(o + V(0, -.20, .795)), nm + "_dau")
    matto(o, .118, .795, C("B8641E"))
    at(nm + "_dau")
    mieng(o, DO)
    for s, k in ((-1, "l"), (1, "r")):
        node(f"{nm}_tay_{k}", tuple(o + V(s * .140, .01, .500)), nm)
        lo, hi = o + V(s * .23, -.05, .40) - V(.17, .19, .20), o + V(s * .23, -.05, .40) + V(.17, .15, .17)
        ban = V(s * .268, -.085, .325)
        sculpt(lambda p: chain(p - o, [(s * .130, .01, .490), (s * .205, -.02, .420), (s * .250, -.065, .355)], [.056, .050, .045], .03), lo, hi, .013, 420, DO, "Suit")
        sculpt(lambda p: smin(ell(p, o + ban, (.062, .066, .060)), ell(p, o + ban + V(-s * .045, -.042, .022), (.024, .028, .024)), .02), lo, hi, .012, 420, DO_D * 1.25, "Suit")
        T = V(s * .20, -.28, -.40)
        T /= np.linalg.norm(T)
        u = np.cross(T, V(0, 0, 1))
        u /= np.linalg.norm(u)
        w = np.cross(T, u)
        c = o + V(s * .240, -.052, .372)
        tube([c + .057 * (cos(2 * pi * i / 12) * u + sin(2 * pi * i / 12) * w) + T * (.014 if i % 2 else -.014) for i in range(12)], .0105, VG, "Shiny", 6, 1, True)
        node(f"{nm}_chan_{k}", tuple(o + V(s * .088, .01, .235)), nm)
        lo, hi = o + V(s * .10, -.03, .13) - V(.14, .20, .14), o + V(s * .10, -.03, .13) + V(.14, .18, .17)
        sculpt(lambda p: chain(p - o, [(s * .088, .015, .240), (s * .100, .015, .130)], [.080, .070], .03), lo, hi, .013, 420, DO, "Suit")
        sculpt(lambda p: np.maximum(smin(cone(p - o, V(s * .100, .015, .15), V(s * .102, .010, .085), .078, .078), ell(p, o + V(s * .106, -.050, .066), (.086, .138, .062)), .04), p[:, 2] - o[2] - .152), lo, hi, .0115, 900, VG, "Shiny")
        zigvong(o + V(s * .101, 0, 0), .150, .080, .080, .014, .0125, 12, C("FFDE6B"), .013)
        lathe([(.90, 0), (1, .012), (1, .024), (.90, .030)], o + V(s * .106, -.046, 0), DO_D, "Suit", 24, sc=(.093, .148))


# ================= Thỏ Lẻ: tay đua áo bạc =================
def tho_bac(nm, o):
    o = V(*o)
    BAC, BAC_D, XANH, TOI, LONG = C("C9D3E2"), C("8895AC"), C("1F74F2"), C("2B3350"), C("F6F3F4")
    node(nm, tuple(o), "goc")
    # áo thun tối, tia chớp xanh, quần tối
    sculpt(lambda p: than(p - o), o - V(.24, .20, -.13), o + V(.24, .24, .66), .013, 1200, TOI, "Soft")
    y = truoc(than, 0, .42)
    slab(zig(.62), o + V(0, y - .002, .418), .022, C("49B4FF"), "Shiny", rot(-9, 0, 0))

    def ao(p):
        p = p - o
        d = than(p)
        ve = .058 + .16 * np.maximum(p[:, 2] - .36, 0) - np.abs(p[:, 0])
        x = smax(smax(d - .034, -(d - .004), .010), np.minimum(ve, -p[:, 1]), .012)
        return smax(x, np.maximum(.300 - p[:, 2], p[:, 2] - .600), .012)
    sculpt(ao, o - V(.26, .22, -.26), o + V(.26, .24, .62), .0105, 2400, BAC, "Silver")
    for s in (-1, 1):  # ve áo dựng, đường khóa kéo
        box(o + V(s * .110, -.108, .520), (.036, .014, .056), BAC, "Silver", .012, rot(-22, s * 24, s * 38))
        tube([o + V(s * (.064 + .16 * max(z - .36, 0)), truoc(than, s * .07, z) - .034, z) for z in (.315, .36, .41, .46)], .0075, BAC_D, "Silver", 6, 3)
    ring(o + V(0, .012, .312), .186, .021, BAC_D, "Silver", np.diag([1., .86, 1.]), 30, 8)
    # thắt lưng có túi nhỏ
    ring(o + V(0, .018, .268), .176, .014, C("171C30"), "Suit", np.diag([1., .88, 1.]), 30, 8)
    box(o + V(0, -.142, .268), (.030, .012, .021), C("DCE5F2"), "Silver", .008)
    for s in (-1, 1):
        box(o + V(s * .092, -.122, .262), (.023, .016, .025), C("3E486B"), "Suit", .010, rot(0, 0, s * 30))
    duoi(o, WHT)
    node(nm + "_dau", tuple(o + V(0, .01, .56)), nm)
    ma = lambda p: mix(np.tile(LONG, (len(p), 1)), HONG, .75 * ss(.02, -.030, ell(mir(p - o), (.205, -.215, .675), (.060, .08, .042))))
    sculpt(lambda p: dau(p - o), o - V(.40, .36, -.48), o + V(.40, .34, 1.12), .013, 2800, ma, "Soft")
    # tóc bạc hất ngang
    LOC = [  # mỗi lọn: các điểm, bán kính
        ([(.13, -.10, 1.075), (.00, -.215, 1.065), (-.15, -.245, 1.000), (-.265, -.225, .905)], [.055, .060, .046, .013]),
        ([(.12, -.12, 1.080), (-.02, -.185, 1.110), (-.18, -.190, 1.085), (-.330, -.160, .985)], [.055, .066, .050, .013]),
        ([(.13, -.06, 1.085), (-.03, -.110, 1.150), (-.19, -.120, 1.150), (-.345, -.070, 1.085)], [.055, .066, .048, .013]),
        ([(.12, .00, 1.080), (.02, -.010, 1.150), (-.09, .010, 1.200), (-.215, .060, 1.230)], [.060, .068, .046, .013]),
        ([(.12, -.12, 1.060), (.205, -.180, 1.020), (.275, -.180, .945), (.315, -.165, .850)], [.050, .050, .038, .013]),
        ([(.13, -.05, 1.070), (.225, -.080, 1.035), (.305, -.070, .960), (.360, -.060, .860)], [.055, .054, .042, .013]),
        ([(.05, .12, 1.060), (.00, .220, 1.020), (-.04, .300, .930), (-.07, .350, .830)], [.080, .080, .060, .010]),
        ([(-.10, .10, 1.050), (-.17, .200, .990), (-.21, .270, .900), (-.24, .310, .800)], [.080, .076, .056, .010]),
        ([(.16, .10, 1.050), (.21, .190, .980), (.23, .260, .890), (.25, .300, .790)], [.076, .072, .054, .010])]

    def toc(p):
        p = p - o
        d = smax(dau(p) - .030, np.maximum(.985 - p[:, 2] - .35 * p[:, 1], p[:, 1] - .30), .04)
        for P, r in LOC:
            d = smin(d, chain(p, *muot(P, r, 8), .008), .007)
        return d
    sculpt(toc, o - V(.42, .33, -.72), o + V(.42, .40, 1.28), .0095, 5600,
           lambda p: mix(np.tile(C("8FA0BC"), (len(p), 1)), C("DCE6F4"), ss(.90, 1.20, (p - o)[:, 2] - .30 * (p - o)[:, 1])), "Suit")
    # tai nghe
    tube([o + V(.352 * sin(a), .045, .79 + .372 * cos(a)) for a in np.linspace(-1.50, 1.50, 15)], .021, C("2E3654"), "Suit", 8, 2)
    for s in (-1, 1):
        R = rot(0, s * 90, 0)
        lathe([(.090, 0), (.094, .018), (.090, .040), (.070, .044), (0, .044)], o + V(s * .325, .030, .785), C("2E3654"), "Suit", 24, R)
        lathe([(.078, 0), (.080, .020), (.066, .034), (0, .036)], o + V(s * .366, .030, .785), [XANH, XANH, XANH, XANH], "Shiny", 24, R)
        slab(zig(.40, s), o + V(s * .406, .030, .785), .014, WHT, "Shiny", rot(0, 0, s * 90))
        P = [(s * .115, .06, 1.03), (s * .165, .10, 1.20), (s * .215, .16, 1.35), (s * .250, .23, 1.46)]
        if s > 0:  # một tai gập ngọn cho tinh nghịch
            P = [(.115, .06, 1.03), (.160, .08, 1.22), (.225, .07, 1.38), (.330, .02, 1.42)]
        tai(nm, o, "l" if s < 0 else "r", P, [.062, .094, .084, .042], LONG * .97, C("FFB9C6"), "Soft")
    node(nm + "_mat", tuple(o + V(0, -.20, .795)), nm + "_dau")
    matto(o, .118, .795, C("2C86F5"))
    at(nm + "_dau")
    mieng(o, XANH, 7)
    # kính bơi, để trên trán
    ZK = .985
    node(nm + "_kinh", tuple(o + V(0, -.05, ZK)), nm + "_dau")
    day = []
    for a in np.linspace(0, 2 * pi, 26, endpoint=False):
        z = ZK + .012 - .040 * cos(a)
        r = max(quanh(lambda p: np.minimum(toc(p + o), dau(p)), b, z) for b in (a - .12, a, a + .12)) + .004
        day.append(o + V(r * sin(a), .01 - r * cos(a), z))
    tube(day, .016, C("2E3654"), "Suit", 6, 2, True)
    for s in (-1, 1):
        R = rot(-22, 0, 0) @ rot(0, 0, s * 20) @ FRONT
        q = o + V(s * .102, -.292, ZK - .018)
        sc = (1.12, .92)
        lathe([(.074, -.030), (.088, -.020), (.092, .004), (.086, .022), (.072, .024), (.068, .012), (0, .012)], q, C("DCE5F2"), "Silver", 28, R, sc)
        lathe([(.071, .010), (.060, .020), (.036, .027), (0, .030)], q, [C("1E63E0"), C("2F9BFF"), C("63D2FF"), C("8BE6FF")], "Lens", 28, R, sc)
        ball(q + R @ V(-.028, .024, .026), (.017, .010, .004), WHT, "Soft", 8, R @ rot(0, 0, 30))["ao"] = False
    tube([o + V(-.030, -.318, ZK - .010), o + V(0, -.328, ZK - .004), o + V(.030, -.318, ZK - .010)], .014, C("DCE5F2"), "Silver", 8, 3)
    for s, k in ((-1, "l"), (1, "r")):
        node(f"{nm}_tay_{k}", tuple(o + V(s * .150, .01, .500)), nm)
        lo, hi = o + V(s * .23, -.05, .40) - V(.17, .19, .20), o + V(s * .23, -.05, .40) + V(.17, .15, .18)
        ban = V(s * .280, -.088, .318)
        sculpt(lambda p: chain(p - o, [(s * .140, .01, .490), (s * .215, -.02, .420), (s * .258, -.062, .358)], [.066, .064, .056], .03), lo, hi, .013, 460, BAC, "Silver")
        sculpt(lambda p: smin(ell(p, o + ban, (.060, .064, .058)), ell(p, o + ban + V(-s * .045, -.042, .022), (.024, .028, .024)), .02), lo, hi, .012, 420, LONG, "Soft")
        T = V(s * .20, -.24, -.40)
        T /= np.linalg.norm(T)
        u = np.cross(T, V(0, 0, 1))
        u /= np.linalg.norm(u)
        ring(o + V(s * .262, -.066, .352), .048, .019, BAC_D, "Silver", np.stack([u, np.cross(T, u), T], 1), 18, 8)
        node(f"{nm}_chan_{k}", tuple(o + V(s * .088, .01, .235)), nm)
        lo, hi = o + V(s * .10, -.03, .13) - V(.14, .20, .14), o + V(s * .10, -.03, .13) + V(.14, .18, .17)
        sculpt(lambda p: chain(p - o, [(s * .088, .015, .240), (s * .100, .015, .115)], [.082, .074], .03), lo, hi, .013, 420, TOI, "Soft")
        sculpt(lambda p: np.maximum(smin(cone(p - o, V(s * .100, .020, .10), V(s * .102, .010, .085), .074, .074), ell(p, o + V(s * .106, -.050, .076), (.084, .134, .058)), .04), p[:, 2] - o[2] - .128), lo, hi, .0115, 800, BAC, "Silver")
        lathe([(.93, 0), (1, .012), (1, .036), (.95, .044)], o + V(s * .106, -.046, 0), WHT, "Shiny", 24, sc=(.093, .147))
        for i in range(3):  # dây giày xanh
            yy, zz = -.075 - i * .030, .134 - i * .010
            tube([o + V(s * .106 + x * .034, yy, zz - abs(x) * .010) for x in (-1, 0, 1)], .0085, XANH, "Shiny", 6, 2)
        slab(zig(.34, s), o + V(s * .190, -.030, .082), .012, XANH, "Shiny", rot(0, 0, s * 84))


tho_do("tho_a", (-20, 0, 0))
tho_bac("tho_b", (-24, 0, 0))
