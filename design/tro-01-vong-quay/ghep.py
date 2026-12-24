# Ghép model vào trang xem thử. Chạy: python ghep.py
import base64, pathlib, re
here = pathlib.Path(__file__).parent; web = here.parent.parent / "web"
b = lambda p: base64.b64encode(p.read_bytes()).decode()
svg = "".join(re.findall(r"'(<[^']*)'", (web / "src/ui/medalShape.ts").read_text(encoding="utf-8")))
s = (here / "xem.template.html").read_text(encoding="utf-8")
for k, v in {"__GLB__": b(here / "vong-quay.glb"), "__HERO__": b(web / "public/models/hero.glb"), "__MINI__": b(web / "public/images/mini-map-ngang.webp"), "__MEDAL__": svg}.items():
    s = s.replace(k, v)
(here / "xem-tro-1.html").write_text(s, encoding="utf-8", newline="\n")
print(len(s) // 1024, "KB")
