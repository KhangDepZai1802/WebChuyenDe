# Ghép model, cảnh và khung trang của trò 1 thành trang xem thử. Chạy: python ghep.py
import base64, pathlib, re
here = pathlib.Path(__file__).parent; web = here.parent.parent / "web"
b = lambda p: base64.b64encode(p.read_bytes()).decode()
rd = lambda p: p.read_text(encoding="utf-8")
svg = "".join(re.findall(r"'(<[^']*)'", rd(web / "src/ui/medalShape.ts")))
s = rd(here.parent / "tro-01-vong-quay/xem.template.html")
CANDY = ['#ff4b5c', '#ffb800', '#22b573', '#2e8bf0', '#9a5be8', '#ff6fae', '#ff7f2a']
k, ten = 0, ""
for w in "Bốc Banh Hên Xui".split():
    ten += "<span>"
    for c in w: ten += f'<i style="color:{CANDY[k % 7]}">{c}</i>'; k += 1
    ten += "</span> "
hang = "".join(f'<i style="--c:{c}"></i>' for c in ["#2f86f0"] * 3 + ["#f23b4b"] + ["#8a4fe0"] * 2 + ["#ffc928"] * 2)
def sub(a, c):
    global s
    assert s.count(a) >= 1, a[:60]
    s = s.replace(a, c)
sub("Duyệt trò 1: Vòng Quay May Mắn", "Duyệt trò 2: Bốc Banh Hên Xui")
sub("family=Baloo+2:wght@500;700;800&display", "family=Baloo+2:wght@500;700;800&family=Coiny&display")
sub('<h1>Vòng Quay May Mắn</h1>', f'<h1 aria-label="Bốc Banh Hên Xui">{ten}</h1>')
sub('<span class="no">1</span>', '<span class="no">2</span>')
sub('<b>1</b>Vòng Quay May Mắn', '<b>2</b>Bốc Banh Hên Xui')
sub('<p>Quay 10 lượt. Kim chỉ vào cỏ bốn lá là em có huy chương!</p>', f'<p>Bốc 10 lượt. Banh xanh dương, đỏ, tím mỗi màu giấu một huy chương!<span class="hang" role="img" aria-label="Trong hộp có 3 banh xanh dương, 1 đỏ, 2 tím, 2 vàng">{hang}</span></p>')
sub("Vòng quay 3D trong lớp học", "Máy bốc banh 3D trong lớp học")
sub("</style>", rd(here / "them.css") + "</style>")
s = s[:s.index('<script type="module">')] + '<script type="module">\n' + rd(here / "canh.js") + "</script>\n</body>\n</html>\n"
for a, c in {"__GLB__": b(here / "may-banh.glb"), "__HERO__": b(web / "public/models/hero.glb"), "__MINI__": b(web / "public/images/mini-map-ngang.webp"), "__MEDAL__": svg}.items():
    s = s.replace(a, c)
(here / "xem-tro-2.html").write_text(s, encoding="utf-8", newline="\n")
print(len(s) // 1024, "KB")
