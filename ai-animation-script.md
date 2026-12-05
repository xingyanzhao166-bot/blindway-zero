# 晨晨 · AI 电影片段脚本

> 给 AI 视频生成工具用。目标是 9 段晨晨的夜戏 + 2 段转场板，每段 4–8 秒，16:9，和 3D 夜街/数据场景做匹配剪辑。
>
> **不要**做成“城市空镜素材堆叠”。每一段都要有晨晨的动作、情绪、一个明确的“起—停—看/听”节拍，并且首尾帧能和下一段 3D 场景接上。

---

## 0. 角色设定（每次生成都保持一致）

**晨晨**：
- 21 岁，中国女性，视障歌手，住武汉老城区。
- 短发（黑色，耳下 3–5cm），清瘦，肤色偏白，五官柔和；不化浓妆。
- 服装固定：深绿色宽松外套、米白色针织围巾、黑色直筒裤、深色帆布鞋；背一个深色帆布包。
- 道具固定：白色盲杖，杖尖红色；杖身有使用痕迹。
- 表演：不直视镜头；头微微侧向声音来源；手部动作克制、准确；走路时杖尖先探地。
- 气质：安静、警觉、有尊严；不是“可怜”，也不是“励志宣传片”。

**参考图建议**：先做一张正面/侧面/全身的角色定妆图，之后每段都用同一张 reference image + 同一个 seed，服装不要变。

---

## 1. 全局风格

| 项目 | 设定 |
|---|---|
| 画幅 | 16:9，1920×1080 |
| 帧率 | 24fps 或 30fps（全片统一） |
| 时长 | 每段 4–8 秒 |
| 镜头 | 35mm 电影镜头，f/1.8–2.8，浅景深；手持轻微呼吸，但整体稳 |
| 光线 | 夜景；路灯暖黄 + 便利店/招牌冷绿；湿地面反光；轻雨 |
| 色彩 | 深绿、青绿、琥珀黄、少量红；低饱和、柔对比、轻胶片颗粒 |
| 声音 | 不需要音轨（页面统一做声音） |
| 禁止 | 文字、字幕、logo、车牌、清晰路人脸、夸张表演、滤镜感、过曝、快速运镜、跳切 |

**全局提示词前缀（每段都加）**：

> Cinematic night scene in a Chinese city, light rain, wet reflective pavement, deep green and teal shadows with warm amber streetlights, shallow depth of field, 35mm film look, subtle grain, natural restrained performance, no text, no logos, no direct eye contact with camera, 16:9.

**全局负面词**：

> text, subtitle, watermark, logo, brand, license plate, clear stranger faces, extra fingers, deformed hands, missing cane, floating objects, fast camera, jump cut, flicker, oversaturated, HDR, cartoon, anime, music video, exaggerated crying, pity porn.

---

## 2. 转场总表（先看这个）

| 片段 | 首帧要接什么 | 尾帧要接什么 | 转场方式 |
|---|---|---|---|
| 00 绿色玻璃板 | 黑场/加载 | 绿色玻璃 + 黄色圆点 | 2s 溶解进 0m |
| 01 出门 | 绿色玻璃反光 | 杖尖敲湿地面特写 | 杖尖 match cut → 3D 盲道 |
| 02 纸上 | 手指/盲文 | 指尖划过一条线 | 线 → 3D 蓝色规范线框 |
| 03 第一段 | 3D 盲道 | 她背对镜头向前走，盲道伸向远处 | 溶解回 3D 夜街 |
| 04 单车 | 3D 障碍场 | 单车车轮 + 黄色盲道 | 车轮 match cut → 3D 单车 |
| 05 汽车 | 3D 车灯 | 红色尾灯在湿地面上的反光 | 红光 → 3D 红色玻璃 |
| 06 断头 | 3D 断砖 | 手指摸到断裂的黄色砖 | 断砖 match cut → 3D 断头 |
| 07 人群 | 3D 红灯/人群声 | 她半张脸被红光打亮 | 红光 → 3D 玻璃碎片 |
| 08 破局 | 3D 修复中的盲道 | 修好的盲道重新亮起 | 暖光 → 3D 暖色路径 |
| 09 抵达 | 3D 地图前 | 她回头/手放在酒馆门上 | 门光 → 3D 地图 |
| 10 红玻璃/白雾板 | 红色碎片 | 白雾 | 2s 溶解到地图 |

> 每个片段都按“首帧—动作—尾帧”生成；AI 工具如果首尾不稳定，就多生成几条，只取首尾能接上的。

---

## 3. 逐段脚本

### 00 · 绿色玻璃转场板（2s，无人物）

**用途**：开场/从电影回到 3D 时的呼吸板。

**首帧**：近乎全黑的深绿色。
**尾帧**：深绿色磨砂玻璃上浮出极淡的中黄色圆点阵列，雨珠滑过。

**Prompt**：
> Extreme close-up of frosted deep-green glass at night, faint amber tactile-dot pattern emerging from the blur, tiny rain droplets sliding down, soft mint light from the left, very slow push-in, abstract, calm, cinematic, 2 seconds, 16:9, no text, no people.

---

### 01 · 出门（6s）

**故事**：晨晨锁门，展开盲杖，走进夜巷。这是全片第一次见到她。

**首帧**：她的手放在老式铁门锁上，门缝里透出暖黄的光。
**动作**：锁门 → 把盲杖从包里抽出、展开 → 杖尖点地 → 走进雨里。
**尾帧**：低机位特写，红色杖尖敲在湿漉漉的水泥地上，水花很小；背景是虚焦的夜巷。

**Prompt**：
> Night, narrow old Wuhan alley, light rain. A 21-year-old Chinese blind woman with short black hair, dark green oversized jacket, cream knit scarf, black trousers, canvas tote, white cane with red tip. She locks an old metal door, unfolds her white cane, taps the wet pavement, and steps into the alley. Camera behind and slightly to the side, slow tracking, warm doorway light against cool green street, shallow depth of field, 35mm, cinematic, restrained performance, no eye contact. Last shot: low-angle close-up of the red cane tip tapping wet concrete, tiny splash, background bokeh. 6 seconds, 16:9.

**尾帧必须**：杖尖在画面中央偏下，湿地面，背景虚焦。这样能 match cut 到 3D 盲道。

---

### 02 · 纸上（5s）

**故事**：她在手机/盲文书上“读”信息，手指划过一行字；然后握住盲杖。信息是“规范”，但她的手在纸上。

**首帧**：手指停在盲文/手机屏幕边缘。
**动作**：指尖缓慢划过一行；停一下；手移到盲杖握把。
**尾帧**：指尖在潮湿的桌面上划出一条细线，线反光。

**Prompt**：
> Close-up of a young Chinese blind woman's hands at night, reading braille on a worn card and a phone with voiceover interface, fingertips moving carefully across the raised dots, then her hand moves to grip a white cane. Warm amber practical light from the side, deep green shadows, shallow depth of field, macro lens, light rain on the window behind, quiet and precise, no face, no text, 5 seconds, 16:9.

**尾帧必须**：指尖划出一条反光的线，方便接 3D 规范线框。

---

### 03 · 第一段干净盲道（6s）

**故事**：她走在一条干净的盲道上，杖尖有节奏地敲；她轻轻松了一点。这是全片最“有希望”的一段。

**首帧**：她的鞋和杖尖进入画面，踩上黄色盲道。
**动作**：侧面跟拍，她向前走；杖尖规律点地；嘴角有一点点放松；背景是夜街、树影、远处地铁口。
**尾帧**：她背对镜头继续向前，黄色盲道伸向画面深处。

**Prompt**：
> Side tracking shot at night, light rain. The same 21-year-old Chinese blind woman in a dark green jacket and cream scarf walks along a clean yellow tactile paving strip, white cane tapping in a steady rhythm, her shoulders slightly relaxed, faint city bokeh and a distant subway entrance behind her, wet pavement reflections, warm amber and deep green palette, 35mm, shallow depth of field, slow steady camera, restrained hope, no eye contact. Last frame: she walks away from camera, the yellow tactile strip leading into the distance. 6 seconds, 16:9.

---

### 04 · 障碍：共享单车（5s）

**故事**：一辆共享单车从左侧前景侵入盲道；她停下，杖尖敲到车轮。

**首帧**：黄色盲道，她的杖尖刚抬起。
**动作**：单车车轮/车架从左侧滑入前景；她停住；杖尖轻敲车轮；头偏向声音。
**尾帧**：车轮和黄色盲道同框，车轮占左侧 1/3。

**Prompt**：
> Night, wet sidewalk. The same blind woman with white cane walks along a yellow tactile strip. A shared bicycle wheel and frame glide into the left foreground, slightly out of focus, blocking part of the path. She stops, tilts her head toward the sound, and taps the bike wheel with her cane. Low camera, 35mm, shallow depth of field, amber streetlight and green shadows, light rain, restrained, no exaggerated reaction, no eye contact. Last frame: bicycle wheel and yellow tactile strip in the same frame. 5 seconds, 16:9.

---

### 05 · 障碍：汽车（5s）

**故事**：一辆车从右边经过，车灯扫过她的脸；她站在原地等。

**首帧**：她在路边，盲道被右侧车灯照亮。
**动作**：车灯从右向左扫过；她停住，握紧盲杖；湿地面反光；车过去后她才继续。
**尾帧**：红色尾灯在湿地面上的反光，占画面右下。

**Prompt**：
> Night street, light rain. The same blind woman with white cane stands at the edge of a yellow tactile strip as car headlights sweep across her from the right, illuminating her face and the wet pavement; she stops and grips the cane, waiting for the sound to pass. Slow lateral camera, 35mm, shallow depth of field, teal-green shadows, amber and red practical lights, natural restrained performance, no eye contact. Last frame: red taillight reflection on wet asphalt in the lower right. 5 seconds, 16:9.

---

### 06 · 断头（6s）

**故事**：杖尖敲空；她蹲下，摸到断裂/缺失的黄色盲道砖。

**首帧**：杖尖在画面下方，准备落下。
**动作**：杖尖敲到空处，身体轻微前倾；她蹲下，手指摸到断裂的黄色砖；雨落在砖上。
**尾帧**：手指停在断裂的黄色盲道砖上，砖面有裂纹。

**Prompt**：
> Night, light rain. Close-up low angle of a white cane tip tapping where a yellow tactile tile is missing, hitting empty air and wet concrete. The blind woman in a dark green jacket crouches down, reaches out, and touches the broken yellow tactile tile with her fingers, feeling the crack. Raindrops on the tile, shallow depth of field, amber practical light, deep green shadows, quiet and precise, no face, no eye contact. Last frame: her fingers resting on the broken yellow tile. 6 seconds, 16:9.

---

### 07 · 人群 / 认知（6s）

**故事**：夜晚路口，人群和车流；她站在中间，握紧盲杖，灯光糊成一片。

**首帧**：她的侧脸，背景是模糊的人群/伞。
**动作**：人群从她两侧经过；她站住不动；手收紧；红绿灯光在她脸上交替；慢推。
**尾帧**：她半张脸被红光打亮，眼睛低垂。

**Prompt**：
> Night city crossing, light rain, blurred crowd with umbrellas moving past. The same blind woman in a dark green jacket and cream scarf stands still in the middle, gripping her white cane, head tilted toward the traffic noise. Red and green practical lights alternate across her face, background dissolves into bokeh, slow push-in, 35mm, shallow depth of field, restrained anxiety, no eye contact, no clear stranger faces. Last frame: half of her face lit by red light, eyes lowered. 6 seconds, 16:9.

---

### 08 · 破局（5s）

**故事**：一名工人在修盲道；她等着；修好后，盲道重新亮起，她迈步。

**首帧**：修复中的盲道，工人反光背心的背影（虚焦）。
**动作**：工人把最后一块黄色砖按下去；她在一旁等；砖亮起；她迈出一步。
**尾帧**：修好的黄色盲道向远处延伸，暖光。

**Prompt**：
> Night, light rain. A city worker in a reflective vest repairs a yellow tactile paving strip, pressing the last tile into place, slightly out of focus in the background. The same blind woman waits at the edge, then steps forward as the repaired strip catches the warm streetlight and glows. Low camera, 35mm, shallow depth of field, deep green and amber palette, quiet hopeful mood, no logos, no text. Last frame: the repaired yellow strip leading into the distance, warm light. 5 seconds, 16:9.

---

### 09 · 抵达（8s）

**故事**：她走到小酒馆门口，停一下，微微笑，回头/手放在门上。全片情绪落点。

**首帧**：酒馆门，暖光，雨。
**动作**：她走到门口，停下；手放在门把上；停两秒；微微笑；回头（不看镜头）。
**尾帧**：她的手放在门上，门缝暖光；或她回头，背景是夜街。

**Prompt**：
> Night, light rain, small bar entrance with warm amber light. The same 21-year-old blind woman in a dark green jacket and cream scarf arrives, pauses, puts her hand on the door handle, smiles very slightly, then turns her head back toward the street. Camera behind/side, slow, 35mm, shallow depth of field, warm interior light against cool green night, restrained emotion, no eye contact. Last frame: her hand on the door / looking back over her shoulder. 8 seconds, 16:9.

---

### 10 · 红玻璃/白雾转场板（2s，无人物）

**用途**：520m 玻璃碎片 → 750m 地图之间的呼吸/转场。

**首帧**：暗红色玻璃，细裂纹，雨。
**尾帧**：白/薄荷色雾漫开，几乎全白。

**Prompt**：
> Macro shot of dark red glass with fine cracks and rain droplets at night, then white mint fog slowly washes over the frame until almost white. Abstract, cinematic, 2 seconds, 16:9, no text, no people.

---

## 4. 生成顺序建议

1. 先做 **角色定妆图**（正面/侧面/全身，夜，深绿外套+米白围巾+白杖）。
2. 先做 **01 出门** 和 **09 抵达**：这两段定角色、定情绪；其他段用同一 reference/seed。
3. 再做 **03 第一段**、**04 单车**、**06 断头**：这三段是交互最强的地方，首尾帧必须准。
4. 最后做 **02 纸上**、**05 汽车**、**07 人群**、**08 破局**。
5. 转场板 00/10 可以最后做。

## 5. 交付

- 9 段主片段 + 2 段转场板，MP4，1920×1080，24/30fps，无音轨。
- 文件名：`01_departure.mp4`、`02_paper.mp4`、`03_clean_path.mp4`、`04_bike.mp4`、`05_car.mp4`、`06_broken_tile.mp4`、`07_crowd.mp4`、`08_repair.mp4`、`09_arrival.mp4`、`10_red_to_fog.mp4`。
- 每段附一句：首帧/尾帧是否按脚本、有没有需要我调整的地方。
- 先给 01/03/04/09 四条，我就能开始接交互；其他可以后补。

## 6. 常见问题

- **手/盲杖变形**：AI 最容易崩手和细杆。尽量用特写、少露手指、杖身不要交叉太多；多生成几条选。
- **角色不一致**：固定 reference image + seed + 服装描述；不要每段换外套/发型。
- **镜头太快**：全部写 `slow`、`steady`、`restrained`；不要 `fast dolly`、`whip pan`。
- **首尾接不上**：每条都按“首帧/尾帧”单独描述；生成后先看首尾，再决定用不用。
- **不要字幕**：所有片段都不要文字；页面会叠中文。
