# Chạy: python -X utf8 ghep.py
import pathlib
import importlib.util as u; m = u.spec_from_file_location("chung_ghep", pathlib.Path(__file__).parent.parent / "chung" / "ghep.py"); k = u.module_from_spec(m); m.loader.exec_module(k); ghep = k.ghep
ghep(__file__, 4, "Xí Ngầu Bí Ẩn", "Chọn một bình phép có số bí ẩn. Tung xí ngầu ra đúng số đó là có huy chương!", "xi-ngau.glb", cot="Mặt", hang=6)
