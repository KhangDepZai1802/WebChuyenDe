# Vỏ hội làng dùng chung cho các trò khu 2 (dân gian). build.py của từng trò gọi: exec(open(... "chung/hoi_lang.py"))
# Có sẵn sau khi gọi: bộ công cụ của bản đồ, lite, flat, HUY, san(), dinh(), cay_da(), tre(), co_hoi(), den(), day_den(), may(), doi(), ga().
import os
exec(open(os.path.join(os.path.dirname(os.path.abspath(__file__)), "lop_hoc.py"), encoding="utf-8").read())
exec(SRC[SRC.index("def tile_roof("):SRC.index('node("S6")')].replace("nu, nv = 25, 13", "nu, nv = 71, 12").replace(".022 * abs(sin(a * pi * 7))", ".05 * abs(sin(a * pi * 9))").replace("w * pi * 14", "w * pi * 18"))
MATDEF.update(Den=(.6, 0), Suit=(.42, 0))
SON, SON_D, VANG, GACH = C("C8372D"), C("8E2420"), C("F6C445"), C("E08A5B")
GO, GO_D, CO, CO_D = C("A9622F"), C("73401F"), C("8CCB57"), C("5FA646")


def san(x0=-7, x1=7, y0=-4.6, y1=2.6, b=.9):
    """Sân gạch đỏ so le, ngoài sân là cỏ."""
    flat((0, 6, -.16), (22, 16, .06), CO, bev=0)
    rg = np.random.default_rng(4)
    j = 0
    y = y0
    while y < y1:
        x = x0 + (b / 2 if j % 2 else 0)
        while x < x1:
            lite((x + b / 2, y + b / 2, -.05), (b / 2 - .018, b / 2 - .018, .05), mix(GACH, C("C96F45"), [rg.uniform(0, .75)])[0], bev=.02)["ao"] = False
            x += b
        y += b
        j += 1


def doi(ds):
    """Đồi xa: (x, y, rộng, cao, màu)."""
    for x, y, r, h, c in ds:
        ball((x, y, -.2), (r, 1.6, h), c, "Soft", 26)["ao"] = False


def may(ds):
    for x, y, z, k in ds:
        for a, b, r in ((-.62, 0, .36), (0, .14, .52), (.62, 0, .38), (.25, -.10, .36)):
            ball((x + a * k, y, z + b * k), (r * k * 1.2, r * k * .6, r * k * .8), WHT, "Soft", 14)["ao"] = False


def dinh(y=4.6, w=4.3, bang=True):
    """Đình làng: thềm gạch, cột son, cửa bức bàn có ánh đèn, mái ngói cong, mặt trời trên nóc."""
    for i, (d, h) in enumerate(((1.9, .14), (1.65, .28), (1.4, .42))):
        flat((0, y, h - .07), (w + .5 - i * .2, d, .07), [GACH, C("D77C4E"), C("F0D3A6")][i], bev=.02)
    X = [-w + .35, -w * .56, -w * .2, w * .2, w * .56, w - .35]
    for x in X:
        lathe([(.24, .42), (.24, .50), (.17, .56), (.155, 2.65), (.21, 2.72), (.21, 2.80)], (x, y - 1.05, 0), [C("F0D3A6")] * 2 + [SON] * 2 + [VANG] * 2, "Suit", 20)
    flat((0, y + .1, 1.6), (w - .3, .06, 1.2), GO_D, bev=0)
    for a, b in zip(X, X[1:]):
        m, k = (a + b) / 2, (b - a) / 2 - .20
        for s in (-1, 1):
            c = m + s * k / 2
            lite((c, y - .02, .92), (k / 2 - .03, .05, .46), GO, bev=.02)
            lite((c, y - .08, .92), (k / 2 - .13, .02, .33), C("C47B3E"), bev=.02)
            box((c, y, 1.92), (k / 2 - .03, .02, .50), C("FFC766"), "Den", bev=0)["ao"] = False
            for q in np.linspace(-1, 1, 5):
                tube([(c + q * (k / 2 - .06), y - .05, 1.42), (c + q * (k / 2 - .06), y - .05, 2.42)], .026, GO, m=6, sub=1)
    box((0, y - 1.05, 2.74), (w, .12, .12), SON_D, bev=.03)
    box((0, y - 1.06, 2.52), (w - .2, .05, .10), GO, bev=.02)
    if bang:
        box((0, y - 1.18, 2.50), (1.02, .05, .27), NAVY, "Suit", bev=.03)
        for s in (-1, 1):
            box((0, y - 1.19, 2.50 + s * .27), (1.08, .07, .035), GOLD, "Gold", bev=.02)
            box((s * 1.05, y - 1.19, 2.50), (.035, .07, .30), GOLD, "Gold", bev=.02)
    tile_roof((0, y - .1, 2.86), w + 1.0, 2.1, 1.45, .70)
    z = 2.86 + 1.45 + .10
    ball((0, y - .1, z + .36), (.27, .10, .27), VANG, "Shiny", 20)
    for i in range(9):
        a = rad(-30 + i * 30)
        slab([(-.06, 0), (.06, 0), (.02, .17)], (.30 * cos(a), y - .1, z + .36 + .30 * sin(a)), .06, C("FF8F3C"), R=rot(0, 90 - math.degrees(a), 0))
    for s in (-1, 1):  # hai dải mây rồng chầu mặt trời
        P = [(s * (w * .62 - t * (w * .62 - .75)), y - .1, z + .10 + .16 * sin(t * 9.5) + .16 * t) for t in np.linspace(0, 1, 15)]
        tube(P, lambda t: .05 + .075 * t, TEAL, "Suit", 9, 2)
        ball((s * .66, y - .1, z + .34), (.17, .12, .13), TEAL, "Suit", 12)
        ball((s * .62, y - .2, z + .38), .035, WHT, "Shiny", 8)
        ball((s * .60, y - .23, z + .38), .02, NIGHT, "Shiny", 6)


def cay_da(x, y, k=1., seed=2):
    """Cây đa: gốc xoè, rễ buông, tán lá tròn."""
    o = V(x, y, 0)
    f = lambda p: smin(smin(chain((p - o) / k, [(0, 0, -.1), (.05, 0, 1.0), (-.05, 0, 2.1), (.1, 0, 3.0)], [.50, .36, .34, .30], .15),
                            chain((p - o) / k, [(.1, 0, 1.6), (.8, -.1, 2.3), (1.3, -.1, 2.9)], [.26, .20, .16], .1), .2),
                       smin(chain((p - o) / k, [(-.05, 0, 1.7), (-.8, 0, 2.4), (-1.3, .1, 2.9)], [.24, .19, .15], .1),
                            smin(chain((p - o) / k, [(0, 0, .5), (.55, -.35, 0), (.8, -.5, -.1)], [.25, .16, .10], .1), chain((p - o) / k, [(0, 0, .5), (-.55, -.35, 0), (-.85, -.4, -.1)], [.25, .16, .10], .1), .1), .2), .2) * k
    sculpt(f, o + V(-1.6, -.9, -.12) * k, o + V(1.6, .8, 3.3) * k, .075 * k, 1500, lambda p: mix(C("9A6238"), C("7A4A2A"), .5 + .5 * np.sin(np.arctan2(p[:, 1] - y, p[:, 0] - x) * 7 + p[:, 2] * 2)))
    rg = np.random.default_rng(seed)
    B = [(0, 0, 3.7, 1.25), (1.35, -.1, 3.25, .92), (-1.35, .1, 3.3, .95), (.7, -.4, 3.0, .75), (-.65, -.45, 3.05, .78), (.75, .1, 4.2, .85), (-.7, .1, 4.25, .85)]

    def tan(p):
        q = (p - o) / k
        d = np.full(len(p), 9.)
        for a, b, c, r in B:
            d = smin(d, ell(q, (a, b, c), (r, r * .9, r * .72)), .12)
        return (d + .05 * np.sin(q[:, 0] * 8) * np.sin(q[:, 1] * 8 + 1) * np.sin(q[:, 2] * 8 + 2)) * k
    sculpt(tan, o + V(-2.5, -1.4, 2.2) * k, o + V(2.5, 1.2, 5.1) * k, .085 * k, 3000, lambda p: mix(C("3F9A4A"), C("8AD05A"), ss(2.6, 4.7, (p[:, 2] - 0) / k + .25 * np.sin(p[:, 0] * 4))))
    for i in range(9):
        a = rg.uniform(-1.7, 1.7)
        tube([(x + a * k, y - .55 * k, 2.75 * k), (x + (a + .05) * k, y - .55 * k, rg.uniform(1.5, 2.2) * k)], lambda t: (.030 - .018 * t) * k, C("B98A56"), m=5, sub=2)


def tre(x, y, n=6, k=1., seed=1):
    """Bụi tre."""
    rg = np.random.default_rng(seed)
    for i in range(n):
        a, h = rg.uniform(-.7, .7), rg.uniform(2.6, 3.9) * k
        x0, y0, lean = x + rg.uniform(-.45, .45) * k, y + rg.uniform(-.3, .3) * k, a * .8
        P = [(x0 + lean * t * t, y0, h * t) for t in np.linspace(0, 1, 7)]
        tube(P, .055 * k, mix(C("7CC24B"), C("A9D860"), [rg.uniform()])[0], m=8, sub=2)
        for q in P[1:-1]:
            ring(q, .060 * k, .014 * k, C("5C9A3A"), seg=10, m=5)
        for j in range(9):
            t = rg.uniform(.45, 1)
            s = rg.choice([-1, 1])
            slab([(0, 0), (.14, .055), (.42, 0), (.14, -.055)], (x0 + lean * t * t, y0 - .05, h * t), .015, [LEAF, LEAF_D, C("A5DB62")][j % 3], R=rot(0, rg.uniform(-35, 45) if s > 0 else 180 - rg.uniform(-35, 45), 0))


def co_hoi(name, x, y, h=3.2, k=1., cs=("E3364A", "FFCB2E", "2FA85C", "3C8CF0", "E3364A")):
    """Cờ hội vuông năm màu viền răng cưa. name là phần vải, gốc ở mép cán để web cho bay."""
    c0 = CUR[0]
    tube([(x, y, 0), (x, y, h)], .035, C("F0D9A8"), m=8, sub=1)
    ball((x, y, h), .07, GOLD, "Gold", 10)
    node(name, (x, y, h - .75 * k), "goc")
    for i, c in enumerate(cs):
        r = (.62 - i * .115) * k
        P = []
        for sx, sz, dx, dz in ((-1, -1, 1, 0), (1, -1, 0, 1), (1, 1, -1, 0), (-1, 1, 0, -1)):
            m = 9 if i == 0 else 1
            for q in range(m):
                t = q / m * 2
                bump = (.085 * k if q % 2 else 0) if i == 0 else 0
                P.append((sx * r + dx * t * r + dz * bump, sz * r + dz * t * r - dx * bump))
        slab(P, (x + .72 * k, y - .008 * i, h - .75 * k), .02 + .016 * i, C(c), "Suit")
    at(c0)


def den(c, r=.2, col=None):
    """Đèn lồng tròn phát sáng, có tua."""
    col = C("FF4A3A") if col is None else col
    x, y, z = c
    lathe([(.35 * r, -.92 * r), (.78 * r, -.66 * r), (r, 0), (.78 * r, .66 * r), (.35 * r, .92 * r)], c, lambda p: mix(col, col * .62, (np.abs(np.sin(np.arctan2(p[:, 1] - y, p[:, 0] - x) * 6)) < .28) * 1.), "Den", 36)["ao"] = False
    for s in (-1, 1):
        lathe([(0, 0), (.40 * r, 0), (.40 * r, .16 * r), (0, .16 * r)], (x, y, z + (s * .98 - .08) * r), GOLD, "Gold", 14)
    tube([(x, y, z - r), (x, y, z - 1.75 * r)], lambda t: r * (.10 + .10 * t), VANG, m=6, sub=1)


def day_den(a, b, sag, n, r=.18, cs=None):
    """Dây đèn lồng võng giữa hai điểm."""
    a, b = V(*a), V(*b)
    f = lambda t: a + (b - a) * t - V(0, 0, sag * 4 * t * (1 - t))
    tube([f(t) for t in np.linspace(0, 1, 15)], .014, C("7A4A2A"), m=5, sub=1)
    cs = cs or ("FF4A3A", "FFC02E", "FF7A3C", "FF5FA0")
    for i in range(n):
        q = f((i + .5) / n)
        den(q - V(0, 0, r * 1.25), r, C(cs[i % len(cs)]))


def ga(name, x, y, k=1., me=True):
    """Gà mẹ hoặc gà con, mổ thóc: web nghiêng cả nút."""
    node(name, (x, y, 0), "goc")
    o = V(x, y, 0)
    c, w = (C("E8792E"), C("B8482A")) if me else (C("FFD84A"), C("F5B92E"))
    f = lambda p: smin(ell((p - o) / k, (0, .05, .30), (.17, .25, .19)), smin(ell((p - o) / k, (0, -.20, .52), (.105, .11, .12)), chain((p - o) / k, [(0, .25, .36), (0, .42, .56)], [.10, .05], .05), .06), .10) * k
    sculpt(f, o + V(-.25, -.36, .05) * k, o + V(.25, .52, .70) * k, .024 * k, 700, lambda p: mix(c, w, ss(.18, .30, p[:, 1] / k - y / k + 0 * p[:, 0]) * 1.))
    for s in (-1, 1):
        ball(o + V(s * .165, .06, .32) * k, (.04 * k, .15 * k, .10 * k), w, n=10)
        ball(o + V(s * .085, -.265, .55) * k, .022 * k, C("231A2C"), "Shiny", 8)
        tube([o + V(s * .07, .03, .14) * k, o + V(s * .07, .0, 0) * k], .018 * k, C("F2A02E"), m=5, sub=1)
    slab([(-.035, 0), (.035, 0), (0, -.06)], o + V(0, -.315, .52) * k, .05 * k, C("F2A02E"), R=rot(-60, 0, 0))
    if me:
        for i in range(3):
            ball(o + V(0, -.24 + i * .06, .645 - abs(i - 1) * .015) * k, (.02 * k, .04 * k, .045 * k), RED, n=8)
        ball(o + V(0, -.30, .455) * k, (.022 * k, .02 * k, .04 * k), RED, n=8)
