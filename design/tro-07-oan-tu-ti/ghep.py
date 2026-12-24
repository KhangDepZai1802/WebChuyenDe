# Chạy: python -X utf8 ghep.py
import pathlib
import importlib.util as u; m = u.spec_from_file_location("chung_ghep", pathlib.Path(__file__).parent.parent / "chung" / "ghep.py"); k = u.module_from_spec(m); m.loader.exec_module(k); ghep = k.ghep
ghep(__file__, 7, "Oẳn Tù Tì Cùng Chú Tễu", "Ra búa, kéo hay bao để đấu với chú Tễu. Thắng 2, 4 và 8 lần là có huy chương!", "ao-lang.glb", hang=2, khu=2)
