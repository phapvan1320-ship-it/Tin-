# Giống build-source-bundle.js, dành cho máy có Python:  python tools/build-source-bundle.py
import json, os, re, datetime
root = os.path.join(os.path.dirname(os.path.abspath(__file__)), "..")
files = sorted(f for f in os.listdir(root) if f.endswith(".html"))
for d in ("css", "js"):
    p = os.path.join(root, d)
    if os.path.isdir(p):
        files += [d + "/" + f for f in sorted(os.listdir(p)) if re.search(r"\.(css|js)$", f) and f != "source-bundle.js"]
bundle = {"builtAt": datetime.datetime.now().isoformat(), "files": {}}
for f in files:
    text = open(os.path.join(root, f), encoding="utf-8").read()
    bundle["files"][f] = re.sub(r"AIza[0-9A-Za-z_\-]{20,}|AQ\.[0-9A-Za-z_\-]{20,}", "(đã ẩn)", text)
out = "// File sinh tự động bởi tools/build-source-bundle.py, đừng sửa tay.\nwindow.BOT_SOURCE = " + json.dumps(bundle, ensure_ascii=False) + ";\n"
open(os.path.join(root, "js", "source-bundle.js"), "w", encoding="utf-8").write(out)
print("Đã đóng gói %d file -> js/source-bundle.js (%d KB)" % (len(files), len(out) // 1024))
