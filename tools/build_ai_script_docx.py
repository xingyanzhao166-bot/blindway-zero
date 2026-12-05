#!/usr/bin/env python3
"""Build a Word (.docx) version of ai-animation-script.md with explicit
first-frame / last-frame tables for every shot."""
import os, re
from docx import Document
from docx.shared import Pt, Cm, RGBColor
from docx.enum.text import WD_ALIGN_PARAGRAPH
from docx.enum.table import WD_TABLE_ALIGNMENT
from docx.oxml.ns import qn
from docx.oxml import OxmlElement

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
SRC = os.path.join(ROOT, "ai-animation-script.md")
OUT = os.path.join(ROOT, "ai-animation-script.docx")

GREEN = RGBColor(0x1C, 0x48, 0x39)
AMBER = RGBColor(0xB0, 0x7A, 0x10)
GREY = RGBColor(0x55, 0x5F, 0x5B)

CONNECT = {
    "00": "接 0m 3D 夜街 / 绿色玻璃加载层",
    "01": "杖尖 match cut → 3D 盲道（0m）",
    "02": "指尖线 → 3D 蓝色规范线框（80m）",
    "03": "溶解回 3D 夜街（180m）",
    "04": "车轮 match cut → 3D 单车障碍（300m）",
    "05": "红色尾灯反光 → 3D 红色玻璃（300m）",
    "06": "断砖 match cut → 3D 断头盲道（420m）",
    "07": "红光 → 3D 玻璃碎片（520m）",
    "08": "暖光 → 3D 修复后的盲道（650m）",
    "09": "门光 → 3D 武汉地图（750m）",
    "10": "白雾 → 3D 武汉地图（750m）",
}

doc = Document()
section = doc.sections[0]
section.page_width = Cm(21.0)
section.page_height = Cm(29.7)
section.top_margin = Cm(1.9)
section.bottom_margin = Cm(1.9)
section.left_margin = Cm(2.0)
section.right_margin = Cm(2.0)

# base styles
for style_name in ["Normal", "Heading 1", "Heading 2", "Heading 3"]:
    st = doc.styles[style_name]
    st.font.name = "PingFang SC"
    st.element.rPr.rFonts.set(qn("w:eastAsia"), "PingFang SC")

normal = doc.styles["Normal"]
normal.font.size = Pt(10.5)
normal.paragraph_format.line_spacing = 1.35
normal.paragraph_format.space_after = Pt(4)

for name, size, color in [("Heading 1", 16, GREEN), ("Heading 2", 13, GREEN), ("Heading 3", 11.5, AMBER)]:
    st = doc.styles[name]
    st.font.size = Pt(size)
    st.font.bold = True
    st.font.color.rgb = color
    st.paragraph_format.space_before = Pt(12)
    st.paragraph_format.space_after = Pt(6)
    st.paragraph_format.keep_with_next = True


def set_run(run, size=None, bold=None, color=None, italic=None):
    if size: run.font.size = Pt(size)
    if bold is not None: run.bold = bold
    if color is not None: run.font.color.rgb = color
    if italic is not None: run.italic = italic
    run.font.name = "PingFang SC"
    run._element.rPr.rFonts.set(qn("w:eastAsia"), "PingFang SC")


def shade(cell, fill):
    tcPr = cell._tc.get_or_add_tcPr()
    shd = OxmlElement("w:shd")
    shd.set(qn("w:fill"), fill)
    tcPr.append(shd)


def cell_text(cell, text, size=9.5, bold=False, color=None):
    cell.text = ""
    p = cell.paragraphs[0]
    p.paragraph_format.space_after = Pt(2)
    r = p.add_run(text)
    set_run(r, size=size, bold=bold, color=color)


def add_label_para(label, text, label_color=GREEN):
    p = doc.add_paragraph()
    p.paragraph_format.space_after = Pt(2)
    r = p.add_run(label)
    set_run(r, size=10.5, bold=True, color=label_color)
    r2 = p.add_run(text)
    set_run(r2, size=10.5)


def add_prompt(text):
    table = doc.add_table(rows=1, cols=1)
    table.alignment = WD_TABLE_ALIGNMENT.CENTER
    table.autofit = True
    cell = table.cell(0, 0)
    shade(cell, "EEF6F2")
    cell.text = ""
    p = cell.paragraphs[0]
    p.paragraph_format.space_after = Pt(2)
    r = p.add_run("PROMPT\n")
    set_run(r, size=8.5, bold=True, color=GREEN)
    r2 = p.add_run(text)
    set_run(r2, size=9, color=RGBColor(0x22, 0x2B, 0x27))
    doc.add_paragraph().paragraph_format.space_after = Pt(0)


def add_table(headers, rows, widths=None):
    table = doc.add_table(rows=1, cols=len(headers))
    table.style = "Table Grid"
    table.alignment = WD_TABLE_ALIGNMENT.CENTER
    for i, h in enumerate(headers):
        c = table.rows[0].cells[i]
        shade(c, "1C4839")
        cell_text(c, h, size=9.5, bold=True, color=RGBColor(0xFF, 0xFF, 0xFF))
    for row in rows:
        cells = table.add_row().cells
        for i, val in enumerate(row):
            cell_text(cells[i], val, size=9)
    if widths:
        for row in table.rows:
            for i, w in enumerate(widths):
                row.cells[i].width = Cm(w)
    doc.add_paragraph().paragraph_format.space_after = Pt(0)
    return table


# ---------------- cover ----------------
p = doc.add_paragraph()
p.alignment = WD_ALIGN_PARAGRAPH.CENTER
p.paragraph_format.space_before = Pt(80)
r = p.add_run("晨晨 · AI 电影片段脚本")
set_run(r, size=26, bold=True, color=GREEN)

p = doc.add_paragraph()
p.alignment = WD_ALIGN_PARAGRAPH.CENTER
r = p.add_run("《脚下有路，为何难行？》交互叙事 · 电影片段制作版")
set_run(r, size=13, color=GREY)

p = doc.add_paragraph()
p.alignment = WD_ALIGN_PARAGRAPH.CENTER
p.paragraph_format.space_before = Pt(18)
r = p.add_run("9 段主片段 + 2 段转场板 · 16:9 · 夜 · 固定角色")
set_run(r, size=11, color=AMBER)

p = doc.add_paragraph()
p.alignment = WD_ALIGN_PARAGRAPH.CENTER
p.paragraph_format.space_before = Pt(60)
r = p.add_run("重点：每一段都标注了首帧、动作、尾帧、接哪里。\n请按首尾帧生成，方便和 3D 场景做匹配剪辑。")
set_run(r, size=10, color=GREY)
doc.add_page_break()

# ---------------- character / style ----------------
doc.add_heading("0. 角色设定（每次生成都保持一致）", level=1)
add_table(
    ["项目", "设定"],
    [
        ["晨晨", "21 岁，中国女性，视障歌手，住武汉老城区。"],
        ["外形", "短发（黑色，耳下 3–5cm），清瘦，肤色偏白，五官柔和；不化浓妆。"],
        ["服装", "深绿色宽松外套、米白色针织围巾、黑色直筒裤、深色帆布鞋；深色帆布包。"],
        ["道具", "白色盲杖，杖尖红色；杖身有使用痕迹。"],
        ["表演", "不直视镜头；头微微侧向声音来源；手部动作克制、准确；走路时杖尖先探地。"],
        ["气质", "安静、警觉、有尊严；不是“可怜”，也不是“励志宣传片”。"],
    ],
    widths=[3.2, 13.5],
)
p = doc.add_paragraph()
r = p.add_run("参考图建议：")
set_run(r, size=10.5, bold=True, color=GREEN)
r = p.add_run("先做一张正面/侧面/全身的角色定妆图，之后每段都用同一张 reference image + 同一个 seed，服装不要变。")
set_run(r, size=10.5)

doc.add_heading("1. 全局风格", level=1)
add_table(
    ["项目", "设定"],
    [
        ["画幅 / 帧率", "16:9，1920×1080；24fps 或 30fps（全片统一）"],
        ["时长", "每段 4–8 秒"],
        ["镜头", "35mm 电影镜头，f/1.8–2.8，浅景深；手持轻微呼吸，但整体稳"],
        ["光线", "夜景；路灯暖黄 + 便利店/招牌冷绿；湿地面反光；轻雨"],
        ["色彩", "深绿、青绿、琥珀黄、少量红；低饱和、柔对比、轻胶片颗粒"],
        ["声音", "不需要音轨（页面统一做声音）"],
        ["禁止", "文字、字幕、logo、车牌、清晰路人脸、夸张表演、滤镜感、过曝、快速运镜、跳切"],
    ],
    widths=[3.2, 13.5],
)

p = doc.add_paragraph()
r = p.add_run("全局提示词前缀（每段都加）：")
set_run(r, size=10.5, bold=True, color=GREEN)
add_prompt("Cinematic night scene in a Chinese city, light rain, wet reflective pavement, deep green and teal shadows with warm amber streetlights, shallow depth of field, 35mm film look, subtle grain, natural restrained performance, no text, no logos, no direct eye contact with camera, 16:9.")

p = doc.add_paragraph()
r = p.add_run("全局负面词：")
set_run(r, size=10.5, bold=True, color=GREEN)
add_prompt("text, subtitle, watermark, logo, brand, license plate, clear stranger faces, extra fingers, deformed hands, missing cane, floating objects, fast camera, jump cut, flicker, oversaturated, HDR, cartoon, anime, music video, exaggerated crying, pity porn.")

# ---------------- transition table ----------------
doc.add_heading("2. 转场总表（先看这个）", level=1)
add_table(
    ["片段", "首帧要接什么", "尾帧要接什么", "转场方式"],
    [
        ["00 绿色玻璃板", "黑场/加载", "绿色玻璃 + 黄色圆点", "2s 溶解进 0m"],
        ["01 出门", "绿色玻璃反光", "杖尖敲湿地面特写", "杖尖 match cut → 3D 盲道"],
        ["02 纸上", "手指/盲文", "指尖划过一条线", "线 → 3D 蓝色规范线框"],
        ["03 第一段", "3D 盲道", "她背对镜头向前走，盲道伸向远处", "溶解回 3D 夜街"],
        ["04 单车", "3D 障碍场", "单车车轮 + 黄色盲道", "车轮 match cut → 3D 单车"],
        ["05 汽车", "3D 车灯", "红色尾灯在湿地面上的反光", "红光 → 3D 红色玻璃"],
        ["06 断头", "3D 断砖", "手指摸到断裂的黄色砖", "断砖 match cut → 3D 断头"],
        ["07 人群", "3D 红灯/人群声", "她半张脸被红光打亮", "红光 → 3D 玻璃碎片"],
        ["08 破局", "3D 修复中的盲道", "修好的盲道重新亮起", "暖光 → 3D 暖色路径"],
        ["09 抵达", "3D 地图前", "她回头/手放在酒馆门上", "门光 → 3D 地图"],
        ["10 红玻璃/白雾板", "红色碎片", "白雾", "2s 溶解到地图"],
    ],
    widths=[2.6, 4.6, 5.6, 4.0],
)

# ---------------- parse shots ----------------
text = open(SRC, encoding="utf-8").read()
pattern = re.compile(r"^### (\d{2}) · (.+?)（(\d+)s[^）]*）\n(.*?)(?=^### |^---|\Z)", re.M | re.S)
shots = pattern.findall(text)
if not shots:
    raise SystemExit("no shot sections found")

doc.add_heading("3. 逐段脚本", level=1)
for sid, title, dur, body in shots:
    doc.add_heading(f"{sid} · {title}（{dur}s）", level=2)

    def grab(label, body):
        m = re.search(r"\*\*" + re.escape(label) + r"\*\*[:：]\s*(.*?)(?=\n\*\*|\n\n|\Z)", body, re.S)
        return re.sub(r"\s+", " ", m.group(1)).strip() if m else ""

    story = grab("故事", body) or grab("用途", body)
    first = grab("首帧", body)
    action = grab("动作", body)
    last = grab("尾帧", body)
    last_must = grab("尾帧必须", body)
    first_must = grab("首帧必须", body)
    if last_must:
        last = (last + " " + last_must).strip()

    rows = []
    if story:
        rows.append(["故事 / 用途", story])
    rows += [
        ["首帧", first or "（见下方 Prompt 首帧描述）"],
        ["动作", action or "（见下方 Prompt）"],
        ["尾帧", last or "（见下方 Prompt 尾帧描述）"],
        ["接哪里", CONNECT.get(sid, "按转场总表")],
    ]
    if first_must:
        rows.insert(2, ["首帧必须", first_must])

    table = doc.add_table(rows=0, cols=2)
    table.style = "Table Grid"
    table.alignment = WD_TABLE_ALIGNMENT.CENTER
    for label, value in rows:
        cells = table.add_row().cells
        shade(cells[0], "EEF6F2")
        cell_text(cells[0], label, size=9.5, bold=True, color=GREEN)
        cell_text(cells[1], value, size=9.5)
    for row in table.rows:
        row.cells[0].width = Cm(3.0)
        row.cells[1].width = Cm(13.7)

    # prompt
    pm = re.search(r"\*\*Prompt\*\*[:：]\s*\n?>\s*(.*?)(?=\n\n|\n\*\*|\Z)", body, re.S)
    if pm:
        prompt = re.sub(r"\s+", " ", pm.group(1)).strip()
        add_prompt(prompt)

    doc.add_paragraph().paragraph_format.space_after = Pt(2)

# ---------------- production ----------------
doc.add_heading("4. 生成顺序建议", level=1)
for line in [
    "先做角色定妆图（正面/侧面/全身，夜，深绿外套 + 米白围巾 + 白杖）。",
    "先做 01 出门 和 09 抵达：这两段定角色、定情绪；其他段用同一 reference/seed。",
    "再做 03 第一段、04 单车、06 断头：这三段交互最强，首尾帧必须准。",
    "最后做 02 纸上、05 汽车、07 人群、08 破局。",
    "转场板 00/10 可以最后做。",
]:
    p = doc.add_paragraph(style="List Bullet")
    r = p.add_run(line)
    set_run(r, size=10.5)

doc.add_heading("5. 交付", level=1)
for line in [
    "9 段主片段 + 2 段转场板，MP4，1920×1080，24/30fps，无音轨。",
    "文件名：01_departure.mp4、02_paper.mp4、03_clean_path.mp4、04_bike.mp4、05_car.mp4、06_broken_tile.mp4、07_crowd.mp4、08_repair.mp4、09_arrival.mp4、10_red_to_fog.mp4。",
    "每段附一句：首帧/尾帧是否按脚本、有没有需要我调整的地方。",
    "先给 01/03/04/09 四条，我就能开始接交互；其他可以后补。",
]:
    p = doc.add_paragraph(style="List Bullet")
    r = p.add_run(line)
    set_run(r, size=10.5)

doc.add_heading("6. 首尾帧检查表（交片前逐条打勾）", level=1)
add_table(
    ["检查项", "√"],
    [
        ["01 尾帧：红色杖尖在湿地面中央偏下，背景虚焦", "☐"],
        ["02 尾帧：指尖划出一条反光的线", "☐"],
        ["03 尾帧：她背对镜头向前走，盲道伸向远处", "☐"],
        ["04 尾帧：单车车轮 + 黄色盲道同框，车轮占左 1/3", "☐"],
        ["05 尾帧：红色尾灯在湿地面右下反光", "☐"],
        ["06 尾帧：手指停在断裂的黄色砖上", "☐"],
        ["07 尾帧：半张脸被红光打亮，眼睛低垂", "☐"],
        ["08 尾帧：修好的黄色盲道向远处延伸，暖光", "☐"],
        ["09 尾帧：手放在门上 / 回头看，背景是夜街", "☐"],
        ["10 尾帧：白雾几乎覆盖全画面", "☐"],
        ["全片没有文字、logo、车牌、清晰路人脸", "☐"],
        ["盲杖/手指没有明显变形", "☐"],
        ["镜头全程慢、稳，没有跳切", "☐"],
    ],
    widths=[14.0, 2.0],
)

doc.save(OUT)
print("wrote", OUT, os.path.getsize(OUT), "bytes;", len(shots), "shots")
