# Chạy: python -X utf8 ghep.py
import pathlib
import importlib.util as u; m = u.spec_from_file_location("chung_ghep", pathlib.Path(__file__).parent.parent / "chung" / "ghep.py"); k = u.module_from_spec(m); m.loader.exec_module(k); ghep = k.ghep
ghep(__file__, 8, "Đĩa Sen Bí Ẩn", "Chú ếch lắc bốn cánh sen. Đoán số cánh đỏ chẵn hay lẻ, đúng 2, 4 và 8 lần là có huy chương!", "dam-sen.glb", hang=2, khu=2)
