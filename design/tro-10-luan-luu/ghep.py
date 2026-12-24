# Chạy: python -X utf8 ghep.py
import pathlib
import importlib.util as u; m = u.spec_from_file_location("chung_ghep", pathlib.Path(__file__).parent.parent / "chung" / "ghep.py"); k = u.module_from_spec(m); m.loader.exec_module(k); ghep = k.ghep
ghep(__file__, 10, "Loạt Sút Luân Lưu", "Chọn hướng rồi sút 10 quả. Gấu trúc đoán sai hướng là bóng vào lưới!", "khung-thanh.glb", hang=2, khu=3)
