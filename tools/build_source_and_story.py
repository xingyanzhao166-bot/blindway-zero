#!/usr/bin/env python3
"""Parse the original blindway article (blindway-original/index.html) into
exact source text and generate:
  - assets/story/source.js          (exact strings for node/panel copy)
  - assets/story/full-story.html    (dreamframe-style glass cards, all text+images)
No copy is invented here: every paragraph, quote, stat, caption and closing
line is extracted from the original page.
"""
import json, os, re, html
from lxml import html as LH

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
SRC = os.path.join(ROOT, "..", "blindway-original", "index.html")
IMG_DIR = "assets/story/images"

def txt(el):
    return " ".join(el.text_content().split())

def inner(el):
    # keep <strong>/<em>, drop attributes/classes
    parts = []
    if el.text:
        parts.append(html.escape(el.text))
    for c in el:
        tag = c.tag if c.tag in ("strong", "em", "b", "i") else "span"
        parts.append(f"<{tag}>{html.escape(c.text_content())}</{tag}>")
        if c.tail:
            parts.append(html.escape(c.tail))
    return "".join(parts).strip()

def make_block(el):
    cls = el.get("class") or ""
    if el.tag == "img":
        return {"kind": "img", "src": el.get("src"), "alt": el.get("alt", "")}
    if "stat-item" in cls:
        n = el.xpath('.//div[contains(@class,"stat-number")]')
        l = el.xpath('.//div[contains(@class,"stat-label")]')
        return {"kind": "stat", "value": txt(n[0]) if n else "", "label": txt(l[0]) if l else ""}
    if "img-caption" in cls:
        return {"kind": "caption", "text": txt(el)}
    if "closing-text" in cls:
        return {"kind": "closing", "text": txt(el)}
    if "insight-box" in cls:
        return {"kind": "insight", "text": txt(el)}
    if el.tag == "h2":
        return {"kind": "h2", "text": txt(el)}
    if el.tag == "h3":
        return {"kind": "h3", "text": txt(el)}
    if "quote-text" in cls:
        return {"kind": "quote", "text": txt(el), "html": inner(el)}
    return {"kind": "p", "text": txt(el), "html": inner(el)}

def extract_section(sec):
    out = []
    for el in sec.xpath('.//h2|.//h3|.//p[contains(@class,"body-text")]|.//p[contains(@class,"quote-text")]|.//div[contains(@class,"stat-item")]|.//img[contains(@class,"chapter-img")]|.//p[contains(@class,"img-caption")]|.//div[contains(@class,"closing-text")]|.//div[contains(@class,"insight-box")]'):
        b = make_block(el)
        # skip duplicate insight text (the following p+quote carry it)
        if b["kind"] == "insight":
            continue
        out.append(b)
    return out

def merge_img_captions(blocks):
    merged = []
    i = 0
    while i < len(blocks):
        b = blocks[i]
        if b["kind"] == "img":
            cap = ""
            if i + 1 < len(blocks) and blocks[i+1]["kind"] == "caption":
                cap = blocks[i+1]["text"]; i += 1
            merged.append({**b, "caption": cap})
        else:
            merged.append(b)
        i += 1
    return merged

def main():
    doc = LH.parse(SRC).getroot()
    hero_sec = doc.xpath('//section[.//div[contains(@class,"hero-card")]]')[0]
    hero_blocks = extract_section(hero_sec)
    hero_p = [b["text"] for b in hero_blocks if b["kind"] == "p"]
    hero_caps = [b["text"] for b in hero_blocks if b["kind"] == "caption"]
    hero_imgs = [{"src": im.get("src"), "alt": im.get("alt","")} for im in hero_sec.xpath('.//div[contains(@class,"gallery")]//img')]
    hero_desc = txt(hero_sec.xpath('.//div[contains(@class,"hero-desc")]')[0])
    hero_title = txt(hero_sec.xpath('.//div[contains(@class,"hero-title")]')[0])

    chapters = {}
    for sid, num, title in [
        ("paper", "壹／肆", "纸上规范"),
        ("reality", "贰／肆", "脚下现实"),
        ("dilemma", "叁／肆", "困局何在"),
        ("solution", "肆／肆", "破局之路"),
    ]:
        sec = doc.get_element_by_id(sid)
        blocks = merge_img_captions(extract_section(sec))
        chapters[sid] = {"num": num, "title": title, "blocks": blocks}

    source = {
        "hero": {
            "title": hero_title,
            "desc": hero_desc,
            "p": hero_p,
            "captions": hero_caps,
            "images": hero_imgs,
        },
        "chapters": chapters,
        "map": {
            "instruction": "点击地图上的标记查看各调研点位实景",
            "caption": "图4：《实地调研地图》——点击标记查看各点位实景",
            "image": "实地调研地图.png",
            "pins": [
                {"name": "华中科技大学", "area": "文教区", "img": "华中科技大学.png"},
                {"name": "光谷广场", "area": "商业区", "img": "光谷广场.png"},
                {"name": "湖北省博物馆", "area": "景区", "img": "湖北省博.png"},
                {"name": "盲童学校", "area": "视障学校周边", "img": "盲童学校.png"},
                {"name": "二七街道", "area": "住宅区", "img": "二七街道.png"},
                {"name": "汉口火车站", "area": "交通枢纽", "img": "汉口火车站.png"},
            ],
        },
    }

    # convenient named strings for node copy (derived from exact blocks, no editing)
    paper = chapters["paper"]["blocks"]
    reality = chapters["reality"]["blocks"]
    dilemma = chapters["dilemma"]["blocks"]
    solution = chapters["solution"]["blocks"]
    paper_p = [b["text"] for b in paper if b["kind"] == "p"]
    paper_q = [b["text"] for b in paper if b["kind"] == "quote"]
    reality_p = [b["text"] for b in reality if b["kind"] == "p"]
    reality_q = [b["text"] for b in reality if b["kind"] == "quote"]
    dilemma_p = [b["text"] for b in dilemma if b["kind"] == "p"]
    dilemma_q = [b["text"] for b in dilemma if b["kind"] == "quote"]
    solution_p = [b["text"] for b in solution if b["kind"] == "p"]
    solution_q = [b["text"] for b in solution if b["kind"] == "quote"]

    source["named"] = {
        "hero": hero_p,
        "paper": {"p": paper_p, "quote": paper_q},
        "reality": {"p": reality_p, "quote": reality_q},
        "dilemma": {"p": dilemma_p, "quote": dilemma_q},
        "solution": {"p": solution_p, "quote": solution_q},
    }

    os.makedirs(os.path.join(ROOT, "assets/story"), exist_ok=True)
    with open(os.path.join(ROOT, "assets/story/source.js"), "w", encoding="utf-8") as f:
        f.write("window.__BW_SOURCE = " + json.dumps(source, ensure_ascii=False, indent=1) + ";\n")
    with open(os.path.join(ROOT, "assets/story/source.json"), "w", encoding="utf-8") as f:
        json.dump(source, f, ensure_ascii=False, indent=1)

    # ---------- full story HTML ----------
    def img_path(src):
        base = os.path.basename(src)
        return "./assets/story/images/" + base

    def block_html(b):
        k = b["kind"]
        if k in ("p", "quote"):
            cls = "story-p" if k == "p" else "story-quote"
            return f'<p class="{cls}">{b.get("html") or html.escape(b["text"])}</p>'
        if k == "h2":
            return f'<h3 class="story-h2">{html.escape(b["text"])}</h3>'
        if k == "h3":
            return f'<h4 class="story-h3">{html.escape(b["text"])}</h4>'
        if k == "stat":
            return f'<div class="story-stat"><b>{html.escape(b["value"])}</b><span>{html.escape(b["label"])}</span></div>'
        if k == "img":
            cap = f'<figcaption>{html.escape(b["caption"])}</figcaption>' if b.get("caption") else ""
            return f'<figure class="story-figure"><img src="{img_path(b["src"])}" alt="{html.escape(b.get("alt",""))}" loading="lazy">{cap}</figure>'
        if k == "caption":
            return f'<p class="story-caption">{html.escape(b["text"])}</p>'
        if k == "closing":
            lines = [x.strip() for x in re.split(r"\s{2,}|\n", b["text"]) if x.strip()]
            return '<div class="story-closing">' + "".join(f"<p>{html.escape(x)}</p>" for x in lines) + "</div>"
        return ""

    def section_html(ch):
        out = [f'<section class="story-chapter"><div class="story-chapter-head"><span class="story-num">{html.escape(ch["num"])}</span><h2>{html.escape(ch["title"])}</h2></div><div class="story-card">']
        i = 0
        while i < len(ch["blocks"]):
            b = ch["blocks"][i]
            if b["kind"] == "stat":
                out.append('<div class="story-stats">')
                while i < len(ch["blocks"]) and ch["blocks"][i]["kind"] == "stat":
                    out.append(block_html(ch["blocks"][i])); i += 1
                out.append("</div>")
                continue
            out.append(block_html(b)); i += 1
        out.append("</div></section>")
        return "".join(out)

    story = []
    story.append('<header class="story-head"><div class="story-kicker">完整报道 · 文字版 · RAEC 2025</div><h1>脚下有路，<em>为何难行？</em></h1><p class="story-sub">城市盲道的困局与出路</p><p class="story-lead">' + html.escape(hero_desc) + '</p></header>')
    story.append('<section class="story-hero-card"><div class="story-card">')
    for p in hero_p:
        story.append(f'<p class="story-p">{html.escape(p)}</p>')
    story.append('<div class="story-gallery">')
    for im in hero_imgs:
        story.append(f'<img src="{img_path(im["src"])}" alt="{html.escape(im.get("alt",""))}" loading="lazy">')
    story.append("</div>")
    if hero_caps:
        story.append(f'<p class="story-caption">{html.escape(hero_caps[-1])}</p>')
    story.append("</div></section>")

    for sid in ["paper", "reality", "dilemma", "solution"]:
        story.append(section_html(chapters[sid]))

    # map / six sites with all six pin images
    story.append('<section class="story-chapter"><div class="story-chapter-head"><span class="story-num">地图</span><h2>六个调研现场</h2></div><div class="story-card">')
    story.append(f'<p class="story-p">{html.escape(source["map"]["instruction"])}</p>')
    story.append(f'<figure class="story-figure"><img src="{img_path(source["map"]["image"])}" alt="武汉六处调研点位" loading="lazy"><figcaption>{html.escape(source["map"]["caption"])}</figcaption></figure>')
    story.append('<div class="story-pins">')
    for p in source["map"]["pins"]:
        story.append(f'<figure class="story-pin"><img src="./assets/story/images/{html.escape(p["img"])}" alt="{html.escape(p["name"])}" loading="lazy"><figcaption><b>{html.escape(p["name"])}</b><span>{html.escape(p["area"])}</span></figcaption></figure>')
    story.append("</div></div></section>")

    story.append('<div class="story-end"><span>RAEC · 2025 全国助残日 · 数据新闻</span></div>')
    with open(os.path.join(ROOT, "assets/story/full-story.html"), "w", encoding="utf-8") as f:
        f.write("".join(story))

    print("hero p", len(hero_p), "paper blocks", len(paper), "reality", len(reality), "dilemma", len(dilemma), "solution", len(solution))

if __name__ == "__main__":
    main()
