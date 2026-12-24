# Vỏ sân vận động dùng chung cho các trò khu 3 (thể thao). build.py của từng trò gọi: exec(open(... "chung/the_thao.py"))
# Có sẵn sau khi gọi: mọi thứ của hoi_lang.py, thêm san_co(), khan_dai(), day_co(), cot_den(), cay(), coc_tieu(), bong_bay(), bang_ten().
import os
exec(open(os.path.join(os.path.dirname(os.path.abspath(__file__)), "hoi_lang.py"), encoding="utf-8").read())
CO1, CO2, DUONG, XANH, XANH_D = C("86D05A"), C("9BDD6C"), C("DF5F45"), C("2F7FE6"), C("22336B")


def san_co(y0=-6, y1=4, w=12, b=1.3, ngang=True):
    """Cỏ sân bóng kẻ sọc."""
    flat((0, 10, -.16), (30, 22, .06), C("8FD465"), bev=0)
    n = int((y1 - y0) / b)
    for i in range(n):
        flat((0, y0 + (i + .5) * b, -.05), (w, b / 2, .05), [CO1, CO2][i % 2], bev=.004)


def khan_dai(y=5.2, w=6.4, n=4, mai=True, z0=.55):
    """Khán đài bậc thang: bậc i cao z0 + i*.52, sâu .62, chỗ ngồi ở giữa bậc. Trước là hàng bảng nhiều màu, trên là mái sọc."""
    for i in range(n):
        h = z0 + i * .52
        flat((0, y + i * .62, h / 2), (w, .32, h / 2), [C("F4F7FF"), C("DCE6FA")][i % 2], bev=.02)
        flat((0, y + i * .62 + .20, h + .05), (w, .11, .05), [XANH, C("FF9A3C"), C("F0535F"), C("36B96B")][i % 4], bev=.02)
    cs = [XANH, C("FFC62E"), C("F0535F"), C("36B96B"), C("FF93B8"), C("A578E6")]
    m = int(w * 2 / 1.6)
    for i in range(m):
        x = -w + (i + .5) * 2 * w / m
        flat((x, y - .48, .36), (w / m - .03, .05, .32), cs[i % 6], bev=.03)
        for q, k in ((0, 1), (-.38, .6), (.38, .6)):  # sao trắng trên bảng
            slab([(a * k * .8, b * k * .8) for a, b in star(.19)], (x + q, y - .54, .37), .02, WHT)
    if mai:
        yb, zb = y + n * .62 + .1, z0 + n * .52 + 1.55
        for x in np.linspace(-w + .3, w - .3, 5):
            tube([(x, yb, 0), (x, yb, zb)], .08, WHT, "Suit", 10, 1)
        k = int(w * 2 / .55)
        for i in range(k):
            x0 = -w - .2 + i * (2 * w + .4) / k
            x1 = x0 + (2 * w + .4) / k
            P = [(yb + .3, zb + .16), (yb - 1.2, zb + .12), (yb - 2.5, zb - .12), (yb - 2.6, zb - .40)]
            v = [(x, a, b) for a, b in P for x in (x0, x1)]
            v += [(x, a, b - .05) for a, b in P for x in (x0, x1)]
            f = [(2 * j, 2 * j + 1, 2 * j + 3, 2 * j + 2) for j in range(3)] + [(8 + 2 * j, 8 + 2 * j + 2, 8 + 2 * j + 3, 8 + 2 * j + 1) for j in range(3)]
            mesh(v, f, [WHT, C("4AA3F2")][i % 2], "Suit", closed=False, smooth=False)["ao"] = False


def day_co(a, b, sag=.4, n=12, k=.2):
    """Dây cờ tam giác giữa hai điểm."""
    a, b = V(*a), V(*b)
    f = lambda t: a + (b - a) * t - V(0, 0, sag * 4 * t * (1 - t))
    tube([f(t) for t in np.linspace(0, 1, 13)], .014, WHT, m=5, sub=1)
    for i in range(n):
        p, q = f((i + .15) / n), f((i + .85) / n)
        g = -math.degrees(math.atan2(q[2] - p[2], q[0] - p[0]))
        slab([(-k * .9, 0), (k * .9, 0), (0, -k * 2)], (p + q) / 2 + V(0, -.02, 0), .02, [RED, YEL, GRN, BLU, PNK, PUR][i % 6], R=rot(0, g, 0))


def cot_den(x, y, h=5.6):
    """Cột đèn sân vận động."""
    tube([(x, y, 0), (x, y, h)], lambda t: .13 - .05 * t, C("E9EEF8"), "Suit", 12, 1)
    box((x, y - .05, h + .35), (.78, .10, .46), XANH_D, "Suit", bev=.05)
    for i in range(3):
        for j in range(2):
            ball((x - .48 + i * .48, y - .17, h + .15 + j * .42), (.17, .07, .17), C("FFF3B8"), "Den", 14)["ao"] = False


def cay(x, y, k=1., c=None):
    """Cây tròn ở xa."""
    c = C("5DB954") if c is None else c
    tube([(x, y, 0), (x, y, 1.1 * k)], .14 * k, WOOD_D, m=8, sub=1)
    for a, b, r in ((0, 1.75, .85), (-.5, 1.4, .58), (.55, 1.45, .55), (.1, 2.3, .58)):
        ball((x + a * k, y, b * k), (r * k, r * k * .8, r * k * .9), mix(c, C("A5E070"), [max(0, (b - 1.4) * .5)])[0], n=14)


def coc_tieu(x, y, k=1.):
    flat((x, y, .02 * k), (.17 * k, .17 * k, .02 * k), ORG, bev=.01)
    lathe([(.13 * k, .03 * k), (.095 * k, .15 * k), (.090 * k, .16 * k), (.062 * k, .26 * k), (.057 * k, .27 * k), (.025 * k, .38 * k), (0, .39 * k)], (x, y, 0), [ORG, ORG, WHT, WHT, ORG, ORG, ORG], "Suit", 20)


def bong_bay(x, y, z, n=5, k=1., seed=1):
    rg = np.random.default_rng(seed)
    for i in range(n):
        a = i * 2.4
        q = V(x + .34 * k * cos(a) * (i > 0), y + .2 * k * sin(a), z + .22 * k * sin(a * 1.7) + .1 * k * i % .3)
        ball(q, (.21 * k, .21 * k, .26 * k), [RED, YEL, BLU, GRN, PNK, PUR, ORG][(i + seed) % 7], "Shiny", 16)
        tube([q - V(0, 0, .26 * k), (x, y, z - 1.0 * k)], .008, WHT, m=4, sub=1)


