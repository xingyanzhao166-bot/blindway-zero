#!/usr/bin/env python3
"""Extract the 00-09 ezgif frame zips into web-friendly WebP sequences."""
import zipfile, io, os, json
from PIL import Image

SRC = "/Users/zhaoxingyan/Desktop/游戏文件《南佐遗址》"
OUT = os.path.join(os.path.dirname(os.path.dirname(os.path.abspath(__file__))), "assets", "story", "ai")
LABELS = {
    "00": "雨夜 / 开场", "01": "出门 / 展开盲杖", "02": "纸上 / 手与盲文",
    "03": "第一段干净盲道", "04": "障碍 / 共享单车", "05": "障碍 / 汽车",
    "06": "断头盲道", "07": "人群 / 被困住的认知", "08": "修复盲道", "09": "抵达 / 酒馆",
}
manifest = {"width": 1280, "height": 720, "sequences": []}
for sid in ["00", "01", "02", "03", "04", "05", "06", "07", "08", "09"]:
    zname = "00.zip" if sid == "00" else f"{int(sid)}.zip"
    zpath = os.path.join(SRC, zname)
    d = os.path.join(OUT, sid)
    os.makedirs(d, exist_ok=True)
    with zipfile.ZipFile(zpath) as zf:
        names = sorted([n for n in zf.namelist() if n.lower().endswith(".png")])
        for i, n in enumerate(names, 1):
            dst = os.path.join(d, f"frame-{i:03d}.webp")
            if not os.path.exists(dst):
                im = Image.open(io.BytesIO(zf.read(n))).convert("RGB")
                im.save(dst, "WEBP", quality=80, method=6)
        # poster = first frame
        first = os.path.join(d, "frame-001.webp")
        poster = os.path.join(d, "poster.webp")
        if os.path.exists(first) and not os.path.exists(poster):
            Image.open(first).save(poster, "WEBP", quality=86, method=6)
    manifest["sequences"].append({
        "id": sid, "label": LABELS[sid], "count": len(names),
        "dir": f"assets/story/ai/{sid}", "poster": f"assets/story/ai/{sid}/poster.webp",
    })
    print(sid, LABELS[sid], len(names), "frames")
with open(os.path.join(OUT, "manifest.json"), "w", encoding="utf-8") as f:
    json.dump(manifest, f, ensure_ascii=False, indent=2)
print("manifest written")
