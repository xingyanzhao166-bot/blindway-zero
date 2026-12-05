#!/usr/bin/env python3
"""Generate the Chinese text atlas and a placeholder 2:1 Wuhan map.

The atlas must stay 3072x3072 because main.js samples fixed UV rectangles.
Coordinates below are copied from main.js's Nv(...) calls and scaled by 1.5
(the bundle's atlas constant).
"""
from PIL import Image, ImageDraw, ImageFont, ImageFilter
import os, math

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
OUT = os.path.join(ROOT, "assets", "story")
os.makedirs(OUT, exist_ok=True)

ATLAS = 3072
SCALE = 1.5

SONGTI = "/System/Library/Fonts/Supplemental/Songti.ttc"
PINGFANG = "/System/Library/Fonts/PingFang.ttc"

# (x, y, w, h, text, font_kind, max_size, color)
# Rectangles are in the bundle's 2048-space; multiply by 1.5 when drawing.
DARK = (28, 72, 57, 255)
CREAM = (245, 240, 232, 255)
CELLS = [
    # stage 1 — big title / expectation
    (1092.93, 558.45, 945.23, 371.64, "纸上，盲道是完整的", "song", 150, CREAM),
    (0, 0, 775.26, 371.64, "大城市真好", "song", 150, CREAM),
    (1703.34, 0, 557.46, 341.94, "连地铁里都有盲道", "song", 110, CREAM),
    (0, 558.45, 257.05, 185.82, "但脚下呢？", "song", 68, CREAM),
    (1388.64, 0, 557.46, 314.15, "规范写得很清楚", "song", 100, CREAM),
    # gate
    (257.75, 558.45, 247.06, 165.84, "敲下\n盲杖", "song", 58, CREAM),
    # stage 2 — physical occupation shards
    (0, 371.64, 365.21, 186.82, "36.4%\n盲道被占用", "song", 64, CREAM),
    (505.51, 604.41, 594.62, 355.65, "63 辆\n非机动车", "ping", 100, CREAM),
    (363.64, 371.64, 337.74, 186.82, "52 处\n临时堆放", "ping", 62, CREAM),
    (0, 1023, 482.83, 168.84, "37 辆\n机动车", "ping", 58, CREAM),
    (0, 744.27, 472.68, 278.73, "30 个\n井盖", "ping", 84, CREAM),
    (775.24, 0, 521.92, 325.68, "355 条\n信访", "ping", 88, CREAM),
    (771, 1542, 667, 221, "46 处\n设施破损", "ping", 62, CREAM),
    (700.32, 371.64, 331.52, 232.77, "51 处\n设计缺陷", "ping", 62, CREAM),
    (1030.99, 325.68, 334.61, 232.77, "1307 条\n讨论", "ping", 62, CREAM),
    # stage 4 — cognition / governance
    (483.53, 960.06, 622.09, 175.83, "失灵的不是砖，是责任链", "song", 64, CREAM),
    (1083.94, 1769.27, 963.5, 278.73, "79.26% 消极", "song", 80, CREAM),
    (0, 1192.84, 579.84, 361.65, "11.71% 积极", "song", 70, CREAM),
    (1313.72, 1281.75, 734.56, 336.67, "9.03% 中性", "song", 70, CREAM),
    (581.43, 1135.89, 732.38, 335.67, "355 条信访", "song", 72, CREAM),
    (1240.79, 930.09, 803.79, 351.66, "19.4 倍增长", "song", 76, CREAM),
    (0, 1848.2, 750.18, 199.8, "5 城治理", "song", 62, CREAM),
    (0, 1555.48, 769.93, 292.71, "让每一步更安全", "song", 64, CREAM),
]


def font_for(kind, size):
    path = SONGTI if kind == "song" else PINGFANG
    return ImageFont.truetype(path, size, index=0)


def fit_text(draw, text, kind, w, h, max_size, pad=14):
    """Return (font, lines, line_height) that fits the box."""
    lines = text.split("\n")
    for size in range(max_size, 9, -2):
        f = font_for(kind, size)
        # measure each line
        widths = []
        for line in lines:
            b = draw.textbbox((0, 0), line, font=f)
            widths.append(b[2] - b[0])
        line_h = size * 1.12
        total_h = line_h * len(lines)
        if max(widths) <= w - pad * 2 and total_h <= h - pad * 2:
            return f, lines, line_h
    f = font_for(kind, 10)
    return f, lines, 11


def make_atlas():
    img = Image.new("RGBA", (ATLAS, ATLAS), (0, 0, 0, 0))
    draw = ImageDraw.Draw(img)
    for (x, y, w, h, text, kind, max_size, color) in CELLS:
        X, Y, W, H = x * SCALE, y * SCALE, w * SCALE, h * SCALE
        f, lines, line_h = fit_text(draw, text, kind, W, H, max_size)
        # vertical centre
        total_h = line_h * len(lines)
        cy = Y + H / 2
        for i, line in enumerate(lines):
            # draw.text with anchor "mm" handles horizontal centring
            draw.text((X + W / 2, cy - total_h / 2 + line_h * (i + 0.5)),
                      line, font=f, fill=color, anchor="mm")
    img.save(os.path.join(OUT, "texts-zh.png"))
    print("text atlas → assets/story/texts-zh.png", img.size)


def make_placeholder_map():
    """2:1 placeholder using the real survey map image on a dark green field."""
    W, H = 4096, 2048
    bg = Image.new("RGB", (W, H), (12, 32, 27))
    d = ImageDraw.Draw(bg)
    # subtle grid
    for x in range(0, W, 128):
        d.line([(x, 0), (x, H)], fill=(22, 54, 44), width=1)
    for y in range(0, H, 128):
        d.line([(0, y), (W, y)], fill=(22, 54, 44), width=1)

    src_path = os.path.join(ROOT, "..", "blindway-next", "public", "实地调研地图.png")
    if os.path.exists(src_path):
        src = Image.open(src_path).convert("RGBA")
        # fit to 88% of height, centre
        sh = int(H * 0.86)
        sw = int(src.width * sh / src.height)
        src = src.resize((sw, sh), Image.LANCZOS)
        x = (W - sw) // 2
        y = (H - sh) // 2
        bg.paste(src, (x, y), src)
        print("map uses", src_path)
    else:
        print("survey map missing, using plain field")

    # title
    try:
        f = ImageFont.truetype(SONGTI, 64, index=0)
        d.text((W // 2, 80), "武汉盲道调研 · 六处现场（占位图）",
               font=f, fill=(240, 180, 41), anchor="mm")
    except Exception:
        pass
    bg.save(os.path.join(OUT, "wuhan-3d.png"))
    print("placeholder map → assets/story/wuhan-3d.png", bg.size)


if __name__ == "__main__":
    make_atlas()
    make_placeholder_map()