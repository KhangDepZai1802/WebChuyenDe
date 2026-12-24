# Máy bốc banh và lớp học cho trò 2. Chạy: blender -b --python-exit-code 1 -P build.py -- <file .glb>
# Lớp học, huy chương, pháo giấy lấy lại từ trò 1; bộ công cụ và bảng màu lấy từ bản đồ.
# Nút để web điều khiển: may (máy, rung khi lắc), lid (nắp, bản lề phía sau), knob (núm vặn), bulb_a / bulb_b, medal, cannon_l / cannon_r.
# Chuông kính: tâm (0, 0, CZ), bán kính R, sàn ở FZ. Banh do web vẽ để màu hiện dần được.
import os
HERE = os.path.dirname(os.path.abspath(__file__))
T1 = open(os.path.join(HERE, "..", "tro-01-vong-quay", "build.py"), encoding="utf-8").read()
SRC = open(os.path.join(HERE, "..", "ban-do", "build_map.py"), encoding="utf-8").read()
exec(SRC[:SRC.index("# ================= KHU 1")])


def lay(a, b):
    """Một đoạn của trò 1, từ dòng đánh dấu a tới dòng đánh dấu b."""
    return T1[T1.index(a):T1.index(b)]


exec(lay("def clover", "# nút gốc"))
node("goc")
room = lay("# ---------- lớp học", "# ---------- chân vòng quay")
for a, b in (('C("FFE7B4"), C("FFB267")', 'C("BDEBDD"), C("FF9DBB")'), ("((.55, RED), (.30, YEL), (.70, C(\"8BE07A\")))", "((.74, BLU), (.25, RED), (.50, PUR))"), ('C("2C7A5A")', 'C("2F6E8E")')):
    assert room.count(a) == 1, a
    room = room.replace(a, b)
exec(room)
exec(lay("# ---------- huy chương", "# ---------- máy bay giấy"))

R, CZ, FZ = 1.25, 1.82, 1.12
HOT, HOTD, CRD = C("F2608F"), C("D43F74"), C("FFF1D6")
# bệ tròn dưới sàn
node("be", (0, 0, 0), "goc")
lathe([(1.90, 0), (1.92, .05), (1.86, .13), (1.74, .16), (1.72, .17), (0, .17)], (0, .15, 0), [YEL, YEL, YEL, YEL, CRD, CRD], seg=64)
for i in range(24):
    a = 2 * pi * i / 24
    ball((1.89 * cos(a), .15 + 1.89 * sin(a), .085), .045, [WHT, HOT][i % 2], "Shiny", 8)

# ---------- thân máy ----------
node("may", (0, 0, .17), "goc")
lathe([(1.16, .17), (1.22, .20), (1.22, .28), (1.10, .36), (.98, .46), (.95, .62), (1.00, .78), (1.12, .88), (1.22, .92), (1.26, .98), (1.26, 1.06), (1.18, FZ), (0, FZ)],
      (0, 0, 0), [YEL, YEL, YEL, HOT, HOT, HOT, HOT, HOT, CRD, CRD, CRD, C("FFD9E6"), C("FFE9F1")], "Shiny", 64)
ring((0, 0, .90), 1.17, .035, GOLD, "Gold", None, 64, 8)
# cửa nhả banh
lathe([(.33, 0), (.35, .05), (.32, .10), (.27, .10), (.25, .02), (0, .02)], (0, -.94, .60), [GOLD, GOLD, GOLD, C("7B2348"), C("4E1530"), C("4E1530")], "Shiny", 36, FRONT)
# sao dán hai bên
for s in (-1, 1):
    a = rad(38 * s)
    slab(star(.13), (1.0 * sin(a), -1.0 * cos(a), .62), .06, YEL, "Shiny", R=rot(0, 0, 38 * s))
# vòng cổ kính
ring((0, 0, FZ + .02), math.sqrt(R * R - (CZ - FZ) ** 2) + .03, .045, WHT, "Shiny", None, 64, 10)
for k, nm in enumerate(("bulb_a", "bulb_b")):
    node(nm, (0, 0, 1.02), "may")
    for i in range(12):
        a = pi * (2 * i + k) / 12 + pi / 24
        ball((1.27 * sin(a), -1.27 * cos(a), 1.02), .052, C("FFF3C4"), "Shiny", 10)["ao"] = False
# núm vặn
node("knob", (.0, -1.05, .60), "may")
KN = V(.70, -.76, .62)
NODES["knob"][0]["w"] = tuple(KN)
NODES["knob"][0].location = KN - V(0, 0, .17)
KR = rot(90, 0, 42)
lathe([(.17, 0), (.18, .04), (.15, .09), (0, .10)], KN, GOLD, "Gold", 28, KR)
box(KN + KR @ V(0, 0, .13), (.15, .045, .04), WHT, "Shiny", bev=.03, R=KR)

# ---------- chuông kính ----------
node("kinh", (0, 0, CZ), "may")
t0, t1 = math.acos((CZ - FZ) / R), pi - math.asin(.44 / R)
v, f = [], []
A = np.linspace(t0, t1, 30)
S = 64
v = [(R * sin(t) * cos(2 * pi * j / S), R * sin(t) * sin(2 * pi * j / S), CZ - R * cos(t)) for t in A for j in range(S)]
mesh(v, grid(len(A), S), WHT, "Glass", closed=False, ao=False)
TOP = CZ - R * cos(t1)
node("vien", (0, 0, TOP), "may")
ring((0, 0, TOP), .45, .055, GOLD, "Gold", None, 44, 10)

# ---------- nắp ----------
node("lid", (0, .50, TOP + .02), "may")
lathe([(.47, 0), (.53, .03), (.52, .09), (.40, .20), (.18, .28), (0, .30)], (0, 0, TOP + .02), [HOT, HOT, HOT, HOT, HOTD, HOTD], "Shiny", 44)
ring((0, 0, TOP + .06), .52, .03, YEL, "Shiny", None, 44, 8)
ball((0, 0, TOP + .38), .12, GOLD, "Gold", 16)

exec(SRC[SRC.index("# ================= bóng khe"):])
