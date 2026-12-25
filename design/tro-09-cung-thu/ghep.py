# Chạy: python -X utf8 ghep.py
import pathlib
import importlib.util as u; m = u.spec_from_file_location("chung_ghep", pathlib.Path(__file__).parent.parent / "chung" / "ghep.py"); k = u.module_from_spec(m); m.loader.exec_module(k); ghep = k.ghep
ghep(__file__, 9, "Cung Thủ Hồng Tâm", "Kéo cung canh lực, canh gió rồi bắn 10 mũi tên. Đủ 20, 40 và 80 điểm là có huy chương!", "san-cung.glb", hang=6, khu=3)
