# Ghép khung trang trò 1, bảng vở ô ly của web, khung.js và cảnh riêng của một trò thành trang xem thử một file.
import base64, pathlib, re, sys
CHUNG = pathlib.Path(__file__).parent; DESIGN = CHUNG.parent; WEB = DESIGN.parent / "web"
b = lambda p: base64.b64encode(p.read_bytes()).decode()
rd = lambda p: p.read_text(encoding="utf-8")


def ghep(here, so, ten, luat, glb, cot="Màu", hang=6, khu=1):
    here = pathlib.Path(here).parent
    svg = "".join(re.findall(r"'(<[^']*)'", rd(WEB / "src/ui/medalShape.ts")))
    s = rd(DESIGN / "tro-01-vong-quay/xem.template.html")

    def sub(a, c):
        nonlocal s
        assert s.count(a) >= 1, a[:60]
        s = s.replace(a, c)
    i, j = s.index("<style>"), s.index("</style>")
    css = re.sub(r"(?<![\w.#-])(table|thead|th|td)(?=[\s:{,])", r"x-\1", s[i:j])  # bỏ kiểu bảng cũ của trò 1
    css = re.sub(r"\.(chip|step)(?=[\s:.{,])", r".x-\1", css)
    s = s[:i] + css + rd(WEB / "src/stall/tally.module.css") + rd(CHUNG / "khung.css") + (rd(CHUNG / f"khu{khu}.css") if khu > 1 else "") + rd(here / "them.css") + s[j:]
    sub("Duyệt trò 1: Vòng Quay May Mắn", f"Duyệt trò {so}: {ten}")
    sub("<h1>Vòng Quay May Mắn</h1>", f"<h1>{ten}</h1>")
    sub('<span class="no">1</span>', f'<span class="no">{so}</span>')
    sub("<b>1</b>Vòng Quay May Mắn", f"<b>{so}</b>{ten}")
    sub("Quay 10 lượt. Kim chỉ vào cỏ bốn lá là em có huy chương!", luat)
    sub("Vòng quay 3D trong lớp học", f"Cảnh 3D trò {ten}")
    sub('<p id="say" role="status">', '<p id="sum" hidden></p><p id="say" role="status">')
    sub("Trúng huy chương!</p>", "</p>")
    sub('<section id="play">', '<div id="wipe"></div>\n  <section id="play">')
    sub('<div class="dots" id="dots"></div>', '<div id="mine"></div>')
    a, z = s.index("<table>"), s.index("</table>") + 8
    s = s[:a] + f'<div class="tab"><div id="pick"></div>{"<ol id=den></ol>" if khu > 1 else ""}<table class="board" id="board" data-rows="{hang}"><thead><tr><th>{cot}</th><th>Vạch đếm</th><th>Số lần</th></tr></thead><tbody id="rows"></tbody></table></div>' + s[z:]
    s = s[:s.index('<script type="module">')] + '<script type="module">\n' + rd(CHUNG / "khung.js") + rd(CHUNG / "tieng.js") + (rd(CHUNG / "may_quay.js") + rd(CHUNG / f"khu{khu}.js") if khu > 1 else "") + rd(here / "canh.js") + "</script>\n</body>\n</html>\n"
    for a, c in {"__GLB__": b(here / glb), "__HERO__": b(WEB / "public/models/hero.glb"), "__MINI__": b(WEB / "public/images/mini-map-ngang.webp"), "__MEDAL__": svg}.items():
        s = s.replace(a, c)
    (here / f"xem-tro-{so}.html").write_text(s, encoding="utf-8", newline="\n")
    print(len(s) // 1024, "KB")
