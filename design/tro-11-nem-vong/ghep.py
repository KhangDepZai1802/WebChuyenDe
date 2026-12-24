# Chạy: python -X utf8 ghep.py
import pathlib
import importlib.util as u; m = u.spec_from_file_location("chung_ghep", pathlib.Path(__file__).parent.parent / "chung" / "ghep.py"); k = u.module_from_spec(m); m.loader.exec_module(k); ghep = k.ghep
ghep(__file__, 11, "Hội Ném Vòng", "Ném vòng trúng vịt, chai, cúp. Trúng đủ ba loại là được 3 huy chương!", "quay-nem-vong.glb", hang=4, khu=3)
