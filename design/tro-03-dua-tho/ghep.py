# Ghép model, cảnh và khung trang của trò 1 thành trang xem thử; bảng dùng đúng kiểu vở ô ly của web. Chạy: python ghep.py
import base64, pathlib, re
here = pathlib.Path(__file__).parent; web = here.parent.parent / "web"
b = lambda p: base64.b64encode(p.read_bytes()).decode()
rd = lambda p: p.read_text(encoding="utf-8")
svg = "".join(re.findall(r"'(<[^']*)'", rd(web / "src/ui/medalShape.ts")))
s = rd(here.parent / "tro-01-vong-quay/xem.template.html")
def sub(a, c):
    global s
    assert s.count(a) >= 1, a[:60]
    s = s.replace(a, c)
# bỏ kiểu bảng cũ của trò 1
i, j = s.index("<style>"), s.index("</style>")
css = re.sub(r"(?<![\w.#-])(table|thead|th|td)(?=[\s:{,])", r"x-\1", s[i:j])
css = re.sub(r"\.(chip|step)(?=[\s:.{,])", r".x-\1", css)
s = s[:i] + css + rd(web / "src/stall/tally.module.css") + rd(here / "them.css") + s[j:]
sub("Duyệt trò 1: Vòng Quay May Mắn", "Duyệt trò 3: Nhà Vô Địch Cuộc Đua Thỏ")
sub("<h1>Vòng Quay May Mắn</h1>", "<h1>Nhà Vô Địch Cuộc Đua Thỏ</h1>")
sub('<span class="no">1</span>', '<span class="no">3</span>')
sub("<b>1</b>Vòng Quay May Mắn", "<b>3</b>Nhà Vô Địch Cuộc Đua Thỏ")
sub("Quay 10 lượt. Kim chỉ vào cỏ bốn lá là em có huy chương!", "Đoán thỏ thắng rồi tung hai xí ngầu. Tổng chẵn Thỏ Chẵn chạy, tổng lẻ Thỏ Lẻ chạy!")
sub("Vòng quay 3D trong lớp học", "Đường đua thỏ 3D trong lớp học")
sub('<p id="say" role="status">', '<p id="sum" hidden></p><p id="say" role="status">')
sub("Trúng huy chương!</p>", "</p>")
sub('<section id="play">', '<div id="wipe"></div>\n  <section id="play">')
sub('<div class="dots" id="dots"></div>', '<div id="mine"></div>')
a, z = s.index("<table>"), s.index("</table>") + 8
s = s[:a] + '<div class="tab"><div id="pick"></div><table class="board" id="board" data-rows="2"><thead><tr><th>Tổng</th><th>Vạch đếm</th><th>Số lần</th></tr></thead><tbody id="rows"></tbody></table></div>' + s[z:]
s = s[:s.index('<script type="module">')] + '<script type="module">\n' + rd(here / "canh.js") + "</script>\n</body>\n</html>\n"
for a, c in {"__GLB__": b(here / "dua-tho.glb"), "__HERO__": b(web / "public/models/hero.glb"), "__MINI__": b(web / "public/images/mini-map-ngang.webp"), "__MEDAL__": svg}.items():
    s = s.replace(a, c)
(here / "xem-tro-3.html").write_text(s, encoding="utf-8", newline="\n")
print(len(s) // 1024, "KB")
