#!/usr/bin/env python3
"""Convert the plain-text source of the RAEC article into a standalone
scrollable HTML fragment used by the '阅读全文' overlay."""
import os, re, html

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
SRC = os.path.join(ROOT, "..", "blindway-original", "content_text.txt")
OUT = os.path.join(ROOT, "assets", "story", "article.html")

lines = open(SRC, encoding="utf-8").read().splitlines()

# drop the initial navigation block
start = 0
for i, l in enumerate(lines):
    if "RAEC" in l:
        start = i
        break
lines = lines[start:]

def esc(s):
    return html.escape(s, quote=False)

def is_chapter(l):
    return re.fullmatch(r"[壹贰叁肆]／肆", l.strip()) is not None

FIG_MAP = {
    "1": "政策图.png",
    "2": "盲道标准.png",
    "3": "各个省份条例图.png",
    "4": "实地调研地图.png",
    "5": "社交媒体中的盲道讨论：话题分布情况（有背景版）.png",
    "6": "占用物类型.png",
    "7": "fig_kcc6lag5.png",
    "8": "img_图7.png",
    "9": "盲道 社交媒体情感分析+词云图（有背景版）.png",
    "10": "信访增长.png",
    "11": "各省份盲道措施.png",
}

FIELD_GALLERY = ["实地图片1.jpg", "实地图片2.jpg", "实地图片3.jpg", "实地图片4.jpg"]

def is_image(l):
    m = re.match(r"\s*\[图片:\s*([^\]]+)\]", l)
    return m.group(1).strip() if m else None

def clean(l):
    return l.strip().lstrip("•").strip()

body = []
chapter_id = 0
inside_chapter = False
pending_chapter_num = None
pending_chapter_title = None
in_hero = True
first_lines = []

for raw in lines:
    line = raw.rstrip()
    s = clean(line)
    if not s:
        continue
    if s in ("‹", "›") or re.fullmatch(r"\d+/\d+", s):
        continue

    if is_chapter(s):
        if inside_chapter:
            body.append('</section>')
        inside_chapter = True
        chapter_id += 1
        pending_chapter_num = s
        pending_chapter_title = None
        body.append(f'<section class="art-chapter" id="art-ch{chapter_id}">')
        body.append(f'<div class="art-ch-num">{esc(s)}</div>')
        continue

    if pending_chapter_num and pending_chapter_title is None and not s.startswith("#") and not s.startswith("图"):
        body.append(f'<h2 class="art-ch-title">{esc(s)}</h2>')
        pending_chapter_title = s
        pending_chapter_num = None
        continue

    img = is_image(line)
    if img:
        if "实地图片1.jpg" in img:
            body.append('<div class="art-gallery">' + ''.join(
                f'<img src="./assets/story/images/{f}" alt="晨晨上班路实地拍摄" loading="lazy">'
                for f in FIELD_GALLERY
            ) + '</div>')
            continue
        if "实地图片2.jpg" in img:
            continue
        rel = img.replace("images/", "./images/")
        body.append(f'<figure class="art-fig"><img src="./assets/story/{rel}" alt="" loading="lazy"></figure>')
        continue

    if s.startswith("## "):
        body.append(f'<h3>{esc(s[3:])}</h3>')
        continue
    if s.startswith("### "):
        body.append(f'<h4>{esc(s[4:])}</h4>')
        continue

    if s.startswith("图") and ("《" in s or "：" in s):
        m = re.match(r"图(\d+)", s)
        if m and m.group(1) in FIG_MAP:
            fn = FIG_MAP[m.group(1)]
            body.append(f'<figure class="art-fig"><img src="./assets/story/images/{esc(fn)}" alt="" loading="lazy"></figure>')
        body.append(f'<p class="art-cap">{esc(s)}</p>')
        continue

    if s.startswith("【结语】"):
        body.append('<div class="art-end">【结语】</div>')
        continue

    if (s.startswith('"') and s.endswith('"')) or (s.startswith("“") and s.endswith("”")):
        body.append(f'<blockquote>{esc(s)}</blockquote>')
        continue

    # chapter closing tags
    body.append(f'<p>{esc(s)}</p>')

# close any open chapter
if inside_chapter:
    body.append('</section>')

# hero + nav
nav = "".join(
    f'<a href="#art-ch{i}">{num} · {title}</a>'
    for i, (num, title) in enumerate(
        [(1, "纸上规范"), (2, "脚下现实"), (3, "困局何在"), (4, "破局之路")], 1
    )
)

ARTICLE_CSS = """:root{--ink:#07110d;--green:#1c4839;--mint:#d4f6eb;--amber:#f0b429;--cream:#f5f0e8}
*{box-sizing:border-box}
html{scroll-behavior:smooth}
body{margin:0;background:var(--ink);color:var(--cream);font-family:"PingFang SC","Noto Sans SC","Hiragino Sans GB",system-ui,sans-serif;-webkit-font-smoothing:antialiased}
.art{max-width:820px;margin:0 auto;padding:96px 28px 140px}
.art-hero{padding-bottom:26px;border-bottom:1px solid rgba(212,246,235,.14)}
.art-kicker{font-size:11px;letter-spacing:.28em;color:var(--amber);margin-bottom:18px}
h1{font-family:"Songti SC","Noto Serif SC",serif;font-size:clamp(34px,6vw,58px);line-height:1.2;margin:0 0 18px;font-weight:900}
h1 span{color:var(--amber)}
.art-lead{font-size:17px;line-height:1.9;color:rgba(245,240,232,.7);margin:0 0 26px}
.art-nav{display:flex;flex-wrap:wrap;gap:8px}
.art-nav a{font-size:12px;letter-spacing:.12em;color:rgba(245,240,232,.72);text-decoration:none;padding:8px 13px;border:1px solid rgba(212,246,235,.18);border-radius:999px;background:rgba(255,255,255,.03)}
.art-nav a:hover{color:var(--amber);border-color:rgba(240,180,41,.45)}
.art-chapter{margin-top:78px;padding-top:40px;border-top:1px solid rgba(212,246,235,.14)}
.art-ch-num{font-size:11px;letter-spacing:.3em;color:var(--amber);margin-bottom:10px}
.art-ch-title{font-family:"Songti SC","Noto Serif SC",serif;font-size:clamp(30px,5vw,44px);line-height:1.25;margin:0 0 26px;font-weight:900}
h3{font-family:"Songti SC","Noto Serif SC",serif;font-size:clamp(22px,3.4vw,30px);line-height:1.4;margin:38px 0 18px;font-weight:700;color:#fff}
h4{font-family:"Songti SC","Noto Serif SC",serif;font-size:20px;margin:34px 0 14px;color:#fff}
p{font-size:16px;line-height:2;color:rgba(245,240,232,.78);margin:0 0 18px}
b,strong{color:var(--amber)}
blockquote{margin:26px 0;padding:12px 22px;border-left:2px solid var(--amber);font-size:17px;line-height:1.9;color:rgba(245,240,232,.82);font-style:italic;background:rgba(240,180,41,.04)}
.art-fig{margin:26px 0 10px}
.art-fig img{display:block;width:100%;border-radius:8px;border:1px solid rgba(212,246,235,.16);background:#0c1a15}
.art-cap{font-size:12px;line-height:1.7;color:rgba(245,240,232,.45);margin:0 0 26px}
.art-end{font-family:"Songti SC","Noto Serif SC",serif;font-size:24px;color:var(--amber);margin:44px 0 20px;font-weight:700}
.art-footer{margin-top:80px;padding-top:24px;border-top:1px solid rgba(212,246,235,.12);font-size:11px;letter-spacing:.1em;color:rgba(245,240,232,.35);text-align:center}
.art-gallery{display:grid;grid-template-columns:1fr 1fr;gap:8px;margin:26px 0 10px}
.art-gallery img{width:100%;height:190px;object-fit:cover;border-radius:8px;border:1px solid rgba(212,246,235,.16);background:#0c1a15}
@media(max-width:640px){.art-gallery img{height:130px}}
@media(max-width:640px){.art{padding:72px 18px 100px}p{font-size:15px;line-height:1.95}.art-chapter{margin-top:56px}}"""

doc = (
    '<!doctype html>\n<html lang="zh-CN">\n<head><meta charset="utf-8">'
    '<meta name="viewport" content="width=device-width,initial-scale=1">'
    '<title>脚下有路，为何难行？——完整报道</title>'
    '<style>' + ARTICLE_CSS + '</style></head>\n<body>\n'
    '<article class="art">\n'
    '  <header class="art-hero">\n'
    '    <div class="art-kicker">RAEC · 数据新闻 · 2025 全国助残日特稿</div>\n'
    '    <h1>脚下有路，为何难行？<br><span>城市盲道的困局与出路</span></h1>\n'
    '    <p class="art-lead">当一条本该“看得见”的安全之路变得不再可靠，视障者还能如何在城市中前行？</p>\n'
    '    <nav class="art-nav">' + nav + '</nav>\n'
    '  </header>\n'
    + ''.join(body) +
    '\n  <footer class="art-footer">RAEC · 数据新闻特稿 · 2025 全国助残日 · 《脚下有路，为何难行？》</footer>\n'
    '</article>\n</body></html>\n'
)
open(OUT, "w", encoding="utf-8").write(doc)
print("wrote", OUT, len(doc), "bytes")
