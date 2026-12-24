# Vỏ phòng học và đồ dùng chung cho các trò khu 1. build.py của từng trò gọi: exec(open(... "chung/lop_hoc.py"))
# Có sẵn sau khi gọi: bộ công cụ của bản đồ, lite, flat, room() (tường, sàn, dây cờ), huychuong() (huy chương, pháo giấy), xingau(tên, tâm).
import os
GOC = os.path.dirname(os.path.abspath(__file__))
T1 = open(os.path.join(GOC, "..", "tro-01-vong-quay", "build.py"), encoding="utf-8").read()
SRC = open(os.path.join(GOC, "..", "ban-do", "build_map.py"), encoding="utf-8").read()
exec(SRC[:SRC.index("# ================= KHU 1")])


def lay(a, b):
    """Một đoạn của trò 1, từ dòng đánh dấu a tới dòng đánh dấu b."""
    return T1[T1.index(a):T1.index(b)]


exec(lay("def clover", "# nút gốc"))
exec(SRC[SRC.index("def box("):SRC.index("def tube(")].replace("def box(", "def lite(").replace("segments=3", "segments=1"))  # hộp vát một nấc, cho món nhỏ
WALL, WAIN, MINT, COR, NIGHT = C("FFE7B4"), C("FFB267"), C("58CDBB"), C("FF7A6B"), C("2D3368")


def flat(*a, **k):
    box(*a, **k)["ao"] = False


def room():
    node("goc")
    node("room", (0, 0, 0), "goc")
    flat((0, 2.5, 3.2), (9, .1, 3.4), WALL, bev=0)
    flat((0, 2.36, .55), (9, .06, .55), WAIN, bev=.03)
    flat((0, 2.30, 1.14), (9, .10, .06), WHT, bev=.03)
    for i in range(18):
        lite((-8.5 + i, -2.6, -.06), (.49, 5.2, .06), [C("EDBE7C"), C("E6B26B"), C("F2C88B")][i % 3], bev=.02)["ao"] = False
    for x0, x1 in ((-5.6, 0), (0, 5.6)):
        P = [(x0 + (x1 - x0) * t, 1.9, 5.45 - .5 * 4 * t * (1 - t)) for t in np.linspace(0, 1, 13)]
        tube(P, .018, WHT, m=6, sub=2)
        for i in range(12):
            a, b = V(*P[i]), V(*P[i + 1])
            slab([(-.19, 0), (.19, 0), (0, -.42)], (a + b) / 2 + V(0, -.02, 0), .03, [RED, YEL, GRN, BLU, PNK, PUR][i % 6], R=rot(0, -math.degrees(math.atan2(b[2] - a[2], b[0] - a[0])), 0))


HUY = lay("# ---------- huy chương", "# ---------- máy bay giấy")

PIP = {1: [(0, 0)], 2: [(-1, 1), (1, -1)], 3: [(-1, 1), (0, 0), (1, -1)], 4: [(-1, 1), (1, 1), (-1, -1), (1, -1)],
       5: [(-1, 1), (1, 1), (0, 0), (-1, -1), (1, -1)], 6: [(-1, 1), (1, 1), (-1, 0), (1, 0), (-1, -1), (1, -1)]}
MAT = ((1, (1, 0, 0), (0, 1, 0), (0, 0, 1)), (6, (1, 0, 0), (0, -1, 0), (0, 0, -1)), (2, (1, 0, 0), (0, 0, 1), (0, -1, 0)),
       (5, (-1, 0, 0), (0, 0, 1), (0, 1, 0)), (3, (0, 1, 0), (0, 0, 1), (1, 0, 0)), (4, (0, -1, 0), (0, 0, 1), (-1, 0, 0)))


def xingau(name, c, parent="goc"):
    """Xí ngầu cạnh 1: 1 ở trên, 6 dưới, 2 trước, 5 sau, 3 phải, 4 trái; mặt 1 và 4 màu đỏ."""
    node(name, c, parent)
    box(c, (.5, .5, .5), C("FFFDF6"), "Shiny", bev=.13)
    for n, u, w, nn in MAT:
        u, w, nn = V(*u), V(*w), V(*nn)
        F = np.stack([u, w, nn], 1)
        r = .16 if n == 1 else .092
        for a, b in PIP[n]:
            ball(V(*c) + nn * .496 + u * a * .24 + w * b * .24, (r, r, .016), RED if n in (1, 4) else NIGHT, "Shiny", 10, F)["ao"] = False
