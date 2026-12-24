# Chạy: python -X utf8 ghep.py
import pathlib
import importlib.util as u; m = u.spec_from_file_location("chung_ghep", pathlib.Path(__file__).parent.parent / "chung" / "ghep.py"); k = u.module_from_spec(m); m.loader.exec_module(k); ghep = k.ghep
ghep(__file__, 5, "Vua Muôn Loài", "Chọn một tay đua. Xí ngầu ra số nào, con số đó tiến một bước. Con nào tới bước thứ 5 trước là vua!", "muon-loai.glb", cot="Tay đua", hang=6)
