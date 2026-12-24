# Đo khoảng cách tới viền của từng chữ, để build.py và ../cong/build.py thổi thành chữ bong bóng.
# Chạy trong thư mục này: python chu.py <file .npz> [các tiếng]
import io, sys
import numpy as np
from fontTools.ttLib import TTFont
from PIL import Image, ImageDraw, ImageFont
from scipy.ndimage import distance_transform_edt as edt

F = "../../web/node_modules/@fontsource/coiny/files/coiny-%s-400-normal.woff2"
PX, EM = 64, 2.0  # điểm ảnh mỗi đơn vị, cỡ chữ
fonts = []
for s in ("latin", "latin-ext", "vietnamese"):
    f = TTFont(F % s); f.flavor = None
    b = io.BytesIO(); f.save(b)
    fonts.append((f.getBestCmap(), f["hmtx"], f["head"].unitsPerEm, b.getvalue()))
out = {}
for w, word in enumerate(sys.argv[2:] or ["Xác", "suất", "thống", "kê"]):
    x = 0
    for i, ch in enumerate(word):
        cmap, hmtx, upm, raw = next(f for f in fonts if ord(ch) in f[0])
        adv = hmtx[cmap[ord(ch)]][0] / upm * EM
        W, H, pad = int(3.2 * PX), int(4 * PX), int(.6 * PX)
        im = Image.new("L", (W * 4, H * 4))
        ImageDraw.Draw(im).text((pad * 4, 2.7 * PX * 4), ch, 255, ImageFont.truetype(io.BytesIO(raw), int(EM * PX * 4)), anchor="ls")
        a = np.asarray(im.resize((W, H), Image.LANCZOS)) > 127
        d = (edt(a) - edt(~a)) / PX  # dương ở trong chữ
        out[f"d_{w}{i}"] = d.astype(np.float32)
        out[f"m_{w}{i}"] = np.array([x, adv])
        x += adv
    print(word, round(x, 2))
np.savez_compressed(sys.argv[1], PX=PX, **out)
