# Chạy: python -X utf8 ghep.py
import pathlib
import importlib.util as u; m = u.spec_from_file_location("chung_ghep", pathlib.Path(__file__).parent.parent / "chung" / "ghep.py"); k = u.module_from_spec(m); m.loader.exec_module(k); ghep = k.ghep
ghep(__file__, 6, "Sấp Ngửa Sân Đình", "Gõ trống để đoán đồng xu sấp hay ngửa. Đoán đúng 2, 4 và 8 lần là có huy chương!", "hoi-lang.glb", hang=2, khu=2)
