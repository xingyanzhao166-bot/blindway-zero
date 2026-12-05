/* ============================================================
   盲道 × Zero — native-scroll AI sequence edition
   - fixed 100vh stage, frame-by-frame scroll scrub
   - Canvas2D shattered-mirror seams
   - two hold gates, data cards, Wuhan map, full article
   ============================================================ */
(() => {
  "use strict";

  const SEQ_COUNTS = { "00": 61, "01": 122, "02": 101, "03": 122, "04": 101, "05": 101, "06": 122, "07": 122, "08": 101, "09": 161 };
  const SRC = window.__BW_SOURCE || {};
  const SN = SRC.named || { hero: [], paper: { p: [], quote: [] }, reality: { p: [], quote: [] }, dilemma: { p: [], quote: [] }, solution: { p: [], quote: [] } };
  const S = (arr, ...idx) => idx.map((i) => (arr && arr[i]) || "").filter(Boolean).join("\n\n");
  const IMG = "./assets/story/images/";
  const AI = "./assets/story/ai/";
  const clamp01 = (v) => (v < 0 ? 0 : v > 1 ? 1 : v);
  const easeOutCubic = (t) => 1 - Math.pow(1 - t, 3);
  const smoothstep = (a, b, x) => { const t = clamp01((x - a) / (b - a)); return t * t * (3 - 2 * t); };
  const lerp = (a, b, t) => a + (b - a) * t;

  function mulberry32(a) {
    return () => {
      a = (a + 0x6D2B79F5) >>> 0;
      let t = Math.imul(a ^ (a >>> 15), 1 | a);
      t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
      return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
    };
  }

  /* ------------------------------------------------------------ copy / scenes */
  const SCENES = [
    {
      id: "S00", kind: "seq", seq: "00", h: 160, seam: 0, label: "序 · 开场", title: "脚下有路，<br><span>为何难行？</span>",
      kicker: "21:47 · 武汉 · 小雨", lead: "一条本该“看得见”的安全之路，正在变得不再可靠。",
      quote: "妈妈陪着走 12 分钟；她一个人，要半小时以上。",
      meter: [0, 0], chips: [], hotspots: [],
      aiNodes: [{
        at: 0.48, kicker: "序 · 开场", title: "从晨晨居住的地方到她驻唱的酒馆",
        text: "",
        cards: [
          { card: "route", label: "距离大约 750 米", x: 0.34, y: 0.62 },
          { card: "src-hero-national", label: "全国助残日", x: 0.57, y: 0.54 },
        ],
      }],
    },
    {
      id: "S01", kind: "seq", seq: "01", h: 220, seam: 0, shards: 16, label: "0m · 出门",
      title: "她叫晨晨，<br><span>21 岁</span>", kicker: "从家到驻唱的酒馆 · 750 米",
      lead: "武汉 2.8 万视障者之一。锁门、展开盲杖、走进夜雨。",
      quote: "“就是那个时候觉得大城市真好，连地铁里都有盲道。”",
      meter: [0, 120], chips: ["route", "wuhan-vision"],
      three: { stage: "stage1", from: 0.0, to: 0.18, ids: ["m-750", "m-28k"] },
      shardLabels: ["750 米", "12 分钟", "2.8 万"],
      aiNodes: [
        { at: 0.5, kicker: "0m · 出门", title: "21 岁的晨晨是一位视障歌手",
          text: "",
          cards: [
            { card: "wuhan-vision", label: "2.8 万视障群体", x: 0.3, y: 0.62 },
            { card: "src-hero-systemic", label: "系统性的“失灵”", x: 0.52, y: 0.54 },
            { card: "field1", label: "盲道断头", x: 0.42, y: 0.76 },
          ] },
      ],
      hotspots: [{ x: 0.53, y: 0.78, label: "杖尖", card: "route", at: [0.18, 0.75] }],
    },
    {
      id: "S02", kind: "seq", seq: "02", h: 300, seam: 0, shards: 24, label: "120m · 纸上规范",
      title: "纸面上，<br><span>一切都写得很清楚</span>", kicker: "1989 → 2012 → 2023",
      lead: "8591.4 万残疾人、2856.5 万视障者；4mm 凸起、25–50 厘米宽、连续铺设。",
      quote: "规范写得很细。问题在于，它有没有被完整地铺到脚下。",
      meter: [120, 180], chips: ["stat-blind", "stat-vision", "stat-share", "standard", "province"],
      three: { stage: "stage2", from: 0.0, to: 0.35, ids: ["m-8591", "m-2856", "m-616", "m-4mm"] },
      shardLabels: ["8591.4 万", "2856.5 万", "6.16%", "4mm"],
      aiNodes: [
        { at: 0.3, kicker: "120m · 纸上规范", title: "有多少人需要盲道？",
          text: "",
          cards: [
            { card: "src-paper-pop", label: "8591.4 万 / 6.16% / 2856.5 万", x: 0.3, y: 0.62 },
            { card: "policy", label: "图 1 · 国家规范", x: 0.54, y: 0.55 },
          ] },
        { at: 0.61, kicker: "120m · 纸上规范", title: "盲道本该怎样建设？",
          text: "",
          cards: [
            { card: "standard", label: "4mm / 25–50 厘米", x: 0.3, y: 0.63 },
            { card: "stat-vision", label: "2856.5 万", x: 0.53, y: 0.55 },
          ] },
        { at: 0.8, kicker: "120m · 纸上规范", title: "地方无障碍法规体系",
          text: "",
          cards: [
            { card: "province", label: "20 多个省区市", x: 0.3, y: 0.62 },
            { card: "stat-share", label: "6.16%", x: 0.52, y: 0.55 },
          ] },
      ],
      hotspots: [
        { x: 0.35, y: 0.72, label: "盲文卡", card: "stat-blind", at: [0.22, 0.55] },
        { x: 0.66, y: 0.72, label: "盲道砖", card: "standard", at: [0.52, 0.82] },
      ],
    },
    {
      id: "S03", kind: "seq", seq: "03", h: 200, seam: 0, shards: 16, label: "180m · 第一段",
      title: "这是她今晚<br><span>走得最轻的一段</span>", kicker: "条状 = 行进 · 圆点 = 提示",
      lead: "4mm 的凸起，是她的“路标”。她走得比刚才快了一点。",
      quote: "“我遇到一个好的盲道时，能走得特别快，真的。”",
      meter: [180, 300], chips: ["standard", "policy"],
      three: { stage: "stage1", from: 0.0, to: 0.2, ids: ["m-4mm2", "m-2550"] },
      shardLabels: ["4mm", "25–50cm", "条状", "圆点"],
      aiNodes: [
        { at: 0.55, kicker: "180m · 第一段", title: "然而，视障者脚下的现实却始终滞后于纸面的进步。",
          text: "",
          cards: [
            { card: "field3", label: "汽车把盲道堵得严严实实", x: 0.3, y: 0.65 },
            { card: "src-paper-lag", label: "现实滞后于纸面", x: 0.52, y: 0.56 },
            { card: "src-paper-quote", label: "连地铁里都有盲道", x: 0.42, y: 0.78 },
          ] },
      ],
      hotspots: [{ x: 0.5, y: 0.84, label: "脚下的砖", card: "standard", at: [0.35, 0.8] }],
    },
    {
      id: "S04", kind: "seq", seq: "04", h: 240, seam: 0, shards: 24, label: "300m · 障碍场",
      title: "第一件障碍，<br><span>来得没有声音</span>", kicker: "武汉实地调研 · 340 条记录",
      lead: "共享单车、临时堆放、机动车、井盖——物理占用占 36.4%。",
      quote: "“很多人认为盲道根本不会有盲人走，所以车停在上面也没关系。”",
      meter: [300, 340], chips: ["occupancy", "petition"],
      three: { stage: "stage3", from: 0.08, to: 0.5, ids: ["bike", "car", "manhole", "pole", "pile"] },
      shardLabels: ["36.4%", "63", "52", "37", "30"],
      aiNodes: [
        { at: 0.38, kicker: "300m · 障碍场", title: "盲道失效究竟有多严重？",
          text: "",
          cards: [
            { card: "src-reality-intro", label: "六类区域", x: 0.28, y: 0.63 },
            { card: "occupancy", label: "图 7 · 占用物类型", x: 0.52, y: 0.55 },
          ] },
        { at: 0.72, kicker: "300m · 障碍场", title: "这些占用行为不仅迫使视障者绕行",
          text: "",
          cards: [
            { card: "field2", label: "路面设施占用盲道", x: 0.3, y: 0.64 },
            { card: "occ-data", label: "盲道是可占的、无用的", x: 0.53, y: 0.56 },
          ] },
      ],
      hotspots: [{ x: 0.22, y: 0.68, label: "共享单车", card: "occupancy", at: [0.28, 0.75] }],
    },
    {
      id: "S05", kind: "seq", seq: "05", h: 180, seam: 0, shards: 24, label: "340m · 车灯",
      title: "她站着，<br><span>等声音过去</span>", kicker: "43–96 分贝 · 平均 58.3 分贝",
      lead: "车灯扫过，她握紧盲杖。37 辆机动车曾停在盲道上。",
      quote: "“太吵的话，耳朵会放大这个声音，用盲杖探索路况时就会没有安全感。”",
      meter: [340, 420], chips: ["noise", "occupancy"],
      three: { stage: "stage3", from: 0.12, to: 0.32, ids: ["car", "manhole"] },
      shardLabels: ["58.3dB", "37 辆", "43–96"],
      aiNodes: [
        { at: 0.55, kicker: "340m · 车灯", title: "太吵的话，耳朵会放大这个声音",
          text: "",
          cards: [
            { card: "noise", label: "43–96 分贝 / 58.3 分贝", x: 0.3, y: 0.62 },
            { card: "noise-stat", label: "机动车占 37 条", x: 0.53, y: 0.55 },
          ] },
      ],
      hotspots: [{ x: 0.8, y: 0.62, label: "尾灯", card: "noise", at: [0.28, 0.72] }],
    },
    {
      id: "S06", kind: "seq", seq: "06", h: 260, seam: 0, shards: 48, label: "420m · 断头",
      title: "她敲下去，<br><span>才知道这里没有路</span>", kicker: "355 件信访 · 46 + 51",
      lead: "46 件设施破损，51 件设计缺陷。有些盲道不是被占，而是本身就把人带错了方向。",
      quote: "“有的时候盲道走着走着就断了，或者突然指向电线杆。”",
      meter: [420, 520], chips: ["petition", "system"],
      three: { stage: "stage3", from: 0.4, to: 0.56, ids: ["broken"] },
      shardLabels: ["355 件", "46", "51"],
      aiNodes: [
        { at: 0.5, kicker: "420m · 断头", title: "那些藏在细节里的系统性隐患",
          text: "",
          cards: [
            { card: "petition", label: "图 6 · 355 件信访", x: 0.3, y: 0.63 },
            { card: "system", label: "图 8 · 46 + 51", x: 0.53, y: 0.55 },
          ] },
      ],
      hotspots: [{ x: 0.5, y: 0.82, label: "断砖", card: "petition", at: [0.28, 0.72] }],
    },
    {
      id: "S07", kind: "seq", seq: "07", h: 260, seam: 0, shards: 32, label: "520m · 认知",
      title: "盲道难走，<br><span>所以没人走？</span>", kicker: "1307 条社交媒体讨论",
      lead: "79.26% 的讨论是消极的。盲道难走 → 不敢出门 → 更被占用。",
      quote: "“很多人认为盲道根本不会有盲人走，所以他们觉得车停在上面也没关系。”",
      meter: [520, 650], chips: ["social", "sentiment"],
      three: { stage: "stage4", from: 0.65, to: 0.8, ids: ["glass"] },
      shardLabels: ["1307 条", "79.26%", "11.71%"],
      aiNodes: [
        { at: 0.42, kicker: "520m · 认知", title: "社交媒体中的盲道讨论",
          text: "",
          cards: [
            { card: "social", label: "1307 条讨论", x: 0.32, y: 0.62 },
            { card: "src-reality-social-quote", label: "磕到了", x: 0.54, y: 0.55 },
          ] },
        { at: 0.74, kicker: "520m · 认知", title: "盲道为何总是被占用？",
          text: "",
          cards: [
            { card: "src-dilemma", label: "责任链条", x: 0.3, y: 0.62 },
            { card: "src-why", label: "死循环", x: 0.52, y: 0.55 },
            { card: "sentiment", label: "79.26% 消极", x: 0.42, y: 0.78 },
          ] },
      ],
      hotspots: [{ x: 0.5, y: 0.56, label: "红光 / 人群", card: "sentiment", at: [0.3, 0.75] }],
    },
    {
      id: "S08", kind: "seq", seq: "08", h: 240, seam: 0, shards: 32, label: "650m · 破局",
      title: "变化，<br><span>也在发生</span>", kicker: "2020 → 2025 · 19.4 倍",
      lead: "郑州、青岛、南京、重庆、北京、上海——从整治、执法到智能监测。",
      quote: "“我遇到一个好的盲道时，能走得特别快，真的。”",
      meter: [650, 750], chips: ["growth", "governance"],
      three: { stage: "stage4", from: 0.78, to: 0.92, ids: ["repair"] },
      shardLabels: ["19.4×", "6 城", "2020→2025"],
      aiNodes: [
        { at: 0.42, kicker: "650m · 破局", title: "但变化也正在发生",
          text: "",
          cards: [
            { card: "growth", label: "19.4 倍", x: 0.32, y: 0.62 },
          ] },
        { at: 0.74, kicker: "650m · 破局", title: "我们如何拯救“失灵”？",
          text: "",
          cards: [
            { card: "governance", label: "郑州 / 青岛 / 南京 / 重庆 / 北京 / 上海", x: 0.34, y: 0.62 },
          ] },
      ],
      hotspots: [{ x: 0.5, y: 0.82, label: "修复的砖", card: "growth", at: [0.28, 0.75] }],
    },
    {
      id: "S09", kind: "seq", seq: "09", h: 260, seam: 0, shards: 32, label: "750m · 抵达",
      title: "750 米，<br><span>她走了很久</span>", kicker: "21:47 → 22:19",
      lead: "她走到小酒馆门口，停了一下，微微笑。",
      quote: "“我遇到一个好的盲道时，能走得特别快，真的。”",
      meter: [750, 750], chips: ["route", "door"],
      three: { stage: "stage4", from: 0.0, to: 0.35, ids: ["m-750b", "m-12", "m-30", "m-door"] },
      shardLabels: ["750 米", "12 分钟", "30 分钟+", "推开门"],
      aiNodes: [
        { at: 0.42, kicker: "750m · 抵达", title: "【结语】",
          text: "",
          cards: [
            { card: "field4", label: "盲道上的障碍", x: 0.3, y: 0.64 },
            { card: "src-conclusion", label: "理想盲道", x: 0.53, y: 0.56 },
          ] },
        { at: 0.74, kicker: "750m · 抵达", title: "我们始终希望",
          text: "",
          cards: [
            { card: "survey-map", label: "图 4 · 实地调研地图", x: 0.3, y: 0.62 },
            { card: "src-closing", label: "千万个灵魂", x: 0.53, y: 0.55 },
          ] },
      ],
      hotspots: [{ x: 0.68, y: 0.6, label: "门把", card: "door", at: [0.28, 0.82] }],
    },
  ];

  /* ------------------------------------------------------------ cards */
  const C = (kicker, title, html, img, source) => ({ kicker, title, html, img, source });
  const CARDS = {
    route: C("750m · 晨晨上班路实地拍摄", "12 分钟，还是 30 分钟？", `<p>从晨晨居住的地方到她驻唱的酒馆，距离约 <b>750 米</b>。妈妈陪着走 12 分钟；她独自拿着盲杖走，要半小时，甚至更久。</p><p>多出来的 18 分钟，填满了对未知的恐惧。</p>`, "", "RAEC 访谈 · 2025"),
    "stat-blind": C("2023 · 中国残联", "8591.4 万", `<p>中国残疾人总数（2023）</p>`, "", "中国残疾人联合会 · 2023"),
    "stat-vision": C("2023 · 中国残联", "2856.5 万", `<p>视力障碍人数</p>`, "", "中国残疾人联合会 · 2023"),
    "wuhan-vision": C("武汉 · 视障群体", "2.8 万", `<p>武汉城市里约 <b>2.8 万</b>视障者。晨晨是其中之一。</p><p>从家到驻唱的酒馆 750 米：妈妈陪着走 12 分钟；她一个人，要半小时以上。</p>`, "", "RAEC 访谈 · 2025"),
    "stat-share": C("2023 · 中国残联", "6.16%", `<p>残疾人占总人口比重</p>`, "", "中国残疾人联合会 · 2023"),
    policy: C("图 1 · 规范的形成", "盲道写进了法律", `<p>1989 年《方便残疾人使用的城市道路和建筑物设计规范（试行）》颁布；2023 年 9 月《中华人民共和国无障碍环境建设法》实施，明确不得擅自改变无障碍设施用途，或非法占用、损坏无障碍设施。</p>`, "政策图.png", "《无障碍环境建设法》· 2023"),
    standard: C("图 2 · 国家标准", "一条盲道应该长什么样", `<p>2012 年实施的《无障碍设计规范》把盲道分为<b>行进盲道（条状）</b>与<b>提示盲道（圆点）</b>：砖纹凸起 <b>4mm</b>、宽度 <b>25–50 厘米</b>、连续铺设、防滑材质、中黄色对比色。</p>`, "盲道标准.png", "《无障碍设计规范》GB50763-2012"),
    province: C("图 3 · 地方条例", "20 多个省区市的地方条例", `<p>安徽、北京、福建、甘肃、广东、上海、重庆等超过 20 个省区市出台了无障碍环境建设与管理条例。</p><p>福建配套了从设计、施工到排查的完整标准体系；上海把无障碍设计纳入施工图强制性审查；重庆为山地地形制定了特色规则。</p>`, "各个省份条例图.png", "各省无障碍环境建设条例"),
    occupancy: C("300m · 物理占用", "36.4% 的盲道被占用", `<p>340 条总记录中，122 条涉及物理占用：非机动车 <b>63</b>、临时堆放 <b>52</b>、机动车 <b>37</b>、井盖 <b>30</b>，另有摊贩 18、电动车 15。</p><p>占用不仅迫使视障者绕行，也在传递一个信号：盲道是可占的、无用的。</p>`, "占用物类型.png", "RAEC 武汉实地调研 · 2025"),
    petition: C("420m · 信访", "355 件投诉，每 2 条就有 1 条因为“被堵”", `<p>355 件信访案例中，单纯物理占用 158 件，占 44.5%；46 件指向设施破损，51 件涉及设计缺陷。</p>`, "img_图7.png", "355 条盲道信访记录 · 2007–2025"),
    system: C("图 8 · 系统性隐患", "有些盲道，本身也不可靠", `<p>即便没有外来占用，有些盲道仍会把视障者导向台阶边缘、绿化带，甚至车流旁。</p><p>“有的时候盲道走着走着就断了，或者突然指向电线杆。”——晨晨</p>`, "", "RAEC 信访数据分析 · 2025"),
    social: C("520m · 社交媒体", "1307 条讨论", `<p>微博、小红书、抖音、知乎、豆瓣共抓取 1307 条有效讨论。“盲道被车辆占用”以 22.1% 成为最突出的痛点（289 条）；“视障人群实际使用体验”占 12.2%（159 条）。</p>`, "社交媒体中的盲道讨论：话题分布情况（有背景版）.png", "五平台盲道话题讨论 · 1307 条"),
    sentiment: C("图 9 · 情感分析", "79.26% 的讨论是消极的", `<p>消极态度 <b>79.26%</b>，积极 11.71%，中性 9.03%。“占用”“不合理”“呼吁”“问题”成为高频词。</p><p>盲道难走，视障者不敢出门；路上看不到视障者，公众便以为盲道无人使用，于是更加肆无忌惮地占用。</p>`, "盲道 社交媒体情感分析+词云图（有背景版）.png", "五平台盲道话题情感分析 · 1307 条"),
    growth: C("650m · 信访增长", "19.4 倍", `<p>从 2020 年到 2025 年，全国信访渠道关于盲道问题的投诉量增长了 <b>19.4 倍</b>。数据背后不只是问题的暴露，也是公众权利意识的觉醒。</p>`, "信访增长.png", "全国盲道信访量年度分布 · 2007–2025"),
    governance: C("图 11 · 精细化治理", "从整治、执法到智能监测", `<p><b>郑州 · 青岛</b>：盲道重点整治，与城市改造结合。<br><b>南京</b>：专门执法巡查队伍 + 社会监督闭环。<br><b>重庆</b>：智能盲道监测系统，监控识别占用并实时上报。<br><b>北京 · 上海</b>：政府主导 + 部门协作 + 社会参与。</p>`, "各省份盲道措施.png", "各地无障碍环境建设实践"),
    noise: C("340m · 声音", "58.3 分贝", `<p>调研几乎都在“晴天，午后高峰”进行，背景音量普遍在 <b>43–96 分贝</b>，平均 <b>58.3 分贝</b>。</p><p>“太吵的话，耳朵会放大这个声音，用盲杖探索路况时就会没有安全感。”</p>`, "", "RAEC 武汉实地调研 · 2025"),
    door: C("750m · 抵达", "她推开门", `<p>750 米，12 分钟，还是半小时？她走到小酒馆门口，停了一下，微微笑。</p><p>“我遇到一个好的盲道时，能走得特别快，真的。”</p>`, "", "RAEC 访谈 · 晨晨"),
    field1: C("实地图片 1 · 0m", "晨晨的上班路", `<p>从家门口到驻唱的酒馆，约 750 米。盲道在这里第一次断开：砖面磨损，路口缺少提示砖。</p>`, "实地图片1.jpg", "RAEC 武汉实地调研 · 2025"),
    field2: C("实地图片 2 · 300m", "被占用的盲道", `<p>共享单车、电动车、临时堆放的纸箱挤在盲道上。物理占用不是抽象的百分比，而是一段必须绕行的路。</p>`, "实地图片2.jpg", "RAEC 武汉实地调研 · 2025"),
    field3: C("实地图片 3 · 180m", "一段可用的盲道", `<p>这是她今晚走得最轻的一段：条状砖连续、圆点提示清楚，盲杖敲下去有明确的回声。</p>`, "实地图片3.jpg", "RAEC 武汉实地调研 · 2025"),
    field4: C("实地图片 4 · 750m", "小酒馆门口", `<p>她停了一下，微微笑。750 米走完，门后是这座城市的六个现场。</p>`, "实地图片4.jpg", "RAEC 访谈 · 晨晨"),
    tactile: C("脚下的语言", "条状 = 行进，圆点 = 提示", `<p>行进盲道用条状凸起引导方向；提示盲道用圆点提醒转弯、路口、台阶。4mm 的凸起，是视障者脚下的“路标”。</p>`, "", "《无障碍设计规范》GB50763-2012"),
    "occ-data": C("300m · 占用数据", "122 条物理占用", `<p>340 条记录中，122 条涉及物理占用：非机动车 <b>63</b>、临时堆放 <b>52</b>、机动车 <b>37</b>、井盖 <b>30</b>，另有摊贩 18、电动车 15。</p>`, "", "RAEC 武汉实地调研 · 2025"),
    "noise-stat": C("340m · 声音数据", "43–96 分贝", `<p>调研几乎都在晴天午后高峰进行，背景音量平均 <b>58.3 分贝</b>。噪声会放大盲杖探索时的不安全感。</p>`, "", "RAEC 武汉实地调研 · 2025"),
  };

  const CHIP_META = {
    route: ["距离大约 750 米", "750m"],
    "wuhan-vision": ["武汉城市里 2.8 万视障群体", "2.8万"],
    "stat-blind": ["中国残疾人总数（2023）", "8591.4万"],
    "stat-vision": ["视力障碍人数", "2856.5万"],
    "stat-share": ["残疾人占总人口比重", "6.16%"],
    policy: ["国家规范", "1989→2023"],
    standard: ["盲道标准", "4mm"],
    province: ["省区市条例", "20+"],
    occupancy: ["物理占用", "36.4%"],
    petition: ["信访案例", "355"],
    system: ["破损 + 设计缺陷", "46+51"],
    social: ["社交媒体讨论", "1307"],
    sentiment: ["消极态度", "79.26%"],
    growth: ["信访增长", "19.4×"],
    governance: ["地方治理", "郑州/青岛/南京/重庆/北京/上海"],
    noise: ["背景音量普遍在43-96分贝", "58.3dB"],
    door: ["【结语】", "抵达"],
    "obstacle-chart": ["障碍物类型分布", "图7"],
    "survey-map": ["实地调研地图", "图 4"],
    field1: ["实地图片 1", "盲道断头"],
    field2: ["实地图片 2", "路面设施占用盲道"],
    field3: ["实地图片 3", "汽车把盲道堵得严严实实"],
    field4: ["实地图片 4", "盲道上的障碍"],
    tactile: ["条状 / 圆点", "4mm"],
    "occ-data": ["盲道是可占的、无用的", "占用信号"],
    "noise-stat": ["背景音量", "58.3dB"],
    "src-hero-national": ["全国助残日", "2025"],
    "src-hero-systemic": ["系统性失灵", "一条路"],
    "src-paper-pop": ["残疾人数据", "8591.4万"],
    "src-paper-lag": ["现实滞后", "纸面"],
    "src-paper-quote": ["晨晨回忆", "地铁"],
    "src-reality-intro": ["实地调研", "六类区域"],
    "src-reality-signal": ["占用信号", "可占"],
    "src-reality-social-quote": ["磕到了", "高峰"],
    "src-dilemma": ["责任链条", "设计/施工/维护"],
    "src-why": ["死循环", "认知"],
    "src-conclusion": ["【结语】", "理想盲道"],
    "src-closing": ["我们始终希望", "自由"],
  };

  CARDS["obstacle-chart"] = C("图 7 · 障碍物分布", "盲道物理占用障碍物类型案例分布", `<p>355 件信访里，车辆、堆放、井盖、施工设施……每一类占用都有具体的案例与位置。</p>`, "fig_kcc6lag5.png", "355 条盲道信访记录 · 2007–2025");
  CARDS["survey-map"] = C("图 4 · 实地调研地图", "武汉六类区域，六处现场", `<p>商业区、文教区、住宅区、景区、交通枢纽、视障学校周边——我们在这六类区域走了同样的路。</p>`, "实地调研地图.png", "RAEC 武汉实地调研 · 2025");

  /* ---------- exact source cards (text copied from blindway-original) ---------- */
  const escSrc = (t) => String(t || "").replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");
  const parasHtml = (t) => String(t || "").split(/\n\n/).filter(Boolean).map((x) => `<p>${escSrc(x)}</p>`).join("");
  const srcCard = (id, kicker, title, text, img, source) => {
    CARDS[id] = C(kicker, title, parasHtml(text), img || "", source || "盲道原始报道 · RAEC 2025");
  };
  const heroP = SN.hero || [];
  const paperP = SN.paper ? SN.paper.p : [];
  const paperQ = SN.paper ? SN.paper.quote : [];
  const realityP = SN.reality ? SN.reality.p : [];
  const realityQ = SN.reality ? SN.reality.quote : [];
  const dilemmaP = SN.dilemma ? SN.dilemma.p : [];
  const dilemmaQ = SN.dilemma ? SN.dilemma.quote : [];
  const solutionP = SN.solution ? SN.solution.p : [];
  const solutionQ = SN.solution ? SN.solution.quote : [];
  const closingText = (() => {
    const ch = (SRC.chapters && SRC.chapters.solution) || { blocks: [] };
    const b = ch.blocks.find((x) => x.kind === "closing");
    return b ? b.text : "";
  })();

  srcCard("src-hero-national", "2025 · 全国助残日", "全国助残日", heroP[0], "");
  srcCard("src-hero-systemic", "盲道 · 系统性失灵", "一条“看不见”的城市之路", heroP[4], "");
  srcCard("route", "750m · 晨晨的上班路", "从晨晨居住的地方到她驻唱的酒馆", S(heroP, 1, 2), "");
  srcCard("wuhan-vision", "武汉 · 视障群体", "21岁的晨晨是一位视障歌手", heroP[3], "");
  CARDS.field1 = C("实地图片 1", "盲道断头", `<p>${escSrc("盲道断头")}</p>`, "实地图片1.jpg", "晨晨上班路实地拍摄");
  CARDS.field2 = C("实地图片 2", "路面设施占用盲道", `<p>${escSrc("路面设施占用盲道")}</p>`, "实地图片2.jpg", "晨晨上班路实地拍摄");
  CARDS.field3 = C("实地图片 3", "汽车把盲道堵得严严实实", `<p>${escSrc("汽车把盲道堵得严严实实")}</p>`, "实地图片3.jpg", "晨晨上班路实地拍摄");
  CARDS.field4 = C("实地图片 4", "盲道上的障碍", `<p>${escSrc("盲道上的障碍")}</p>`, "实地图片4.jpg", "晨晨上班路实地拍摄");
  srcCard("src-paper-pop", "2023 · 中国残联", "8591.4万 / 2856.5万 / 6.16%", paperP[0], "");
  srcCard("src-paper-lag", "纸上规范之后", "视障者脚下的现实始终滞后", S(paperP, 4, 5), "");
  srcCard("src-paper-quote", "晨晨回忆", "连地铁里都有盲道", paperQ[0], "");
  srcCard("src-reality-intro", "武汉实地调研", "六类区域", S(realityP, 0, 1), "");
  srcCard("src-reality-signal", "300m · 占用信号", "盲道是可占的、无用的", realityP[3], "");
  srcCard("src-reality-social-quote", "520m · 社交媒体", "磕到了", realityQ[0], "");
  srcCard("src-dilemma", "困局何在", "环环相扣的责任链条", S(dilemmaP, 0, 1, 2), "");
  srcCard("src-why", "困局何在", "死循环", S(dilemmaP, 3, 4, 5) + "\n\n" + (dilemmaQ[0] || ""), "");
  srcCard("src-conclusion", "【结语】", "理想的盲道", S(solutionP, 5, 6) + "\n\n" + (solutionQ[0] || "") + "\n\n" + (solutionP[7] || ""), "");
  srcCard("src-closing", "我们始终希望", "千万个灵魂", closingText, "");

  // exact source replacements for the existing data / figure cards
  CARDS.policy = C("图 1《盲道建设的国家规范是怎么形成的？》", "我国已逐步构建起完善的法律保障体系", parasHtml(paperP[1]), "政策图.png", "《无障碍环境建设法》· 2023");
  CARDS.standard = C("图 2《盲道建设的国家标准是什么？》", "盲道本该怎样建设？", parasHtml(paperP[2]), "盲道标准.png", "《无障碍设计规范》GB50763-2012");
  CARDS.province = C("图 3《各省份盲道相关建设管理主要条例》", "地方无障碍法规体系", parasHtml(paperP[3]), "各个省份条例图.png", "各省无障碍环境建设条例");
  CARDS.occupancy = C("图 7《盲道物理占用障碍物类型案例分布》", "物理占用是出现频率最高的问题之一", `<p>355 件信访案例中，物理占用是出现频率最高的问题之一：机动车 <b>68</b>、非机动车 <b>65</b>、其他固定设施 <b>40</b>、杂物 <b>53</b>。</p><p>在武汉 340 条实地记录中，122 条涉及物理占用，占 <b>36.4%</b>。两套数据口径不同，但都指向同一个结论。</p>`, "占用物类型.png", "全国 31 省级 12345 与人民网留言板；RAEC 武汉实地调研 · 2025");
  CARDS.petition = C("图 6《盲道失效，谁是“绊脚石”？》", "355 件信访案例", parasHtml(S(realityP, 11, 12)), "img_图7.png", "355 条盲道信访记录 · 2007–2025");
  CARDS.system = C("图 8《那些藏在细节里的系统性隐患》", "有些盲道本身也“不可靠”", parasHtml(S(realityP, 13, 14, 15, 16) + "\n\n" + (realityQ[1] || "")), "fig_kcc6lag5.png", "RAEC 信访数据分析 · 2025");
  CARDS.social = C("图 5《社交媒体中的盲道讨论：话题分布情况》", "1307 条讨论", parasHtml(S(realityP, 7, 8, 9, 10)), "社交媒体中的盲道讨论：话题分布情况（有背景版）.png", "五平台盲道话题讨论 · 1307 条");
  CARDS.sentiment = C("图 9《社交媒体中的盲道讨论，都在说什么？》", "对盲道话题持消极态度的比例为79.26%", parasHtml(dilemmaP[6]), "盲道 社交媒体情感分析+词云图（有背景版）.png", "五平台盲道话题情感分析 · 1307 条");
  CARDS.growth = C("图 10《2007-2025年全国盲道信访量年度分布及增长趋势》", "19.4 倍", parasHtml(S(solutionP, 0, 1, 2)), "信访增长.png", "全国盲道信访量年度分布 · 2007–2025");
  CARDS.governance = C("图 11《盲道精细化治理，让每一步更安全》", "从技术、监管与共治多个维度尝试改进", parasHtml(S(solutionP, 3, 4)), "各省份盲道措施.png", "各地无障碍环境建设实践");
  CARDS.noise = C("340m · 声音", "58.3 分贝", parasHtml(S(realityP, 4, 5)), "", "RAEC 武汉实地调研 · 2025");
  CARDS["noise-stat"] = C("340m · 声音数据", "43–96 分贝", `<p>${escSrc("背景音量普遍在43-96分贝，平均值58.3分贝。")}</p>`, "", "RAEC 武汉实地调研 · 2025");
  CARDS["occ-data"] = C("300m · 占用信号", "盲道是可占的、无用的", parasHtml(realityP[3]), "", "RAEC 武汉实地调研 · 2025");
  CARDS.door = C("750m · 抵达", "【结语】", parasHtml(S(solutionP, 6, 7) + "\n\n" + (solutionQ[0] || "")), "", "RAEC 访谈 · 晨晨");
  CARDS["survey-map"] = C("图 4《实地调研地图》", "实地调研地图", `<p>${escSrc((SRC.map && SRC.map.instruction) || "点击地图上的标记查看各调研点位实景")}</p><p>${escSrc((SRC.map && SRC.map.caption) || "")}</p>`, "实地调研地图.png", "RAEC 武汉实地调研 · 2025");
  CARDS["obstacle-chart"] = C("图 8《那些藏在细节里的系统性隐患》", "系统性隐患", parasHtml(S(realityP, 13, 14, 15, 16)), "fig_kcc6lag5.png", "RAEC 信访数据分析 · 2025");
  CARDS.tactile = C("《无障碍设计规范》", "行进盲道 / 提示盲道", parasHtml(paperP[2]), "", "《无障碍设计规范》GB50763-2012");

  const PANELS = {
    S01: {
      kicker: "0m · 出门", title: "从晨晨居住的地方到她驻唱的酒馆",
      summary: "晨晨上班路实地拍摄——盲道“断头”、路面设施占用、汽车堵塞",
      figs: [
        { img: "实地图片1.jpg", cap: "实地图片 1 · 晨晨的上班路", card: "field1" },
      ],
      links: ["field1", "wuhan-vision", "src-hero-systemic"],
    },
    S02: {
      kicker: "120m · 纸上规范", title: "有多少人需要盲道？盲道本该怎样建设？",
      summary: "图1《盲道建设的国家规范是怎么形成的？》 / 图2《盲道建设的国家标准是什么？》 / 图3《各省份盲道相关建设管理主要条例》",
      figs: [
        { img: "政策图.png", cap: "图 1 · 国家规范的形成", card: "policy" },
        { img: "盲道标准.png", cap: "图 2 · 行进与提示盲道", card: "standard" },
        { img: "各个省份条例图.png", cap: "图 3 · 20+ 省区市条例", card: "province" },
      ],
      links: ["src-paper-pop", "policy", "standard", "province"],
    },
    S03: {
      kicker: "180m · 第一段", title: "然而，视障者脚下的现实却始终滞后于纸面的进步。",
      summary: "图2《盲道建设的国家标准是什么？》",
      figs: [
        { img: "实地图片3.jpg", cap: "实地图片 3 · 一段可用的盲道", card: "field3" },
      ],
      links: ["field3", "src-paper-lag", "src-paper-quote"],
    },
    S04: {
      kicker: "300m · 障碍场", title: "盲道失效究竟有多严重？",
      summary: "图6《盲道失效，谁是“绊脚石”？》 / 图7《盲道物理占用障碍物类型案例分布》",
      figs: [
        { img: "占用物类型.png", cap: "图 6 · 盲道失效，谁是“绊脚石”？", card: "occupancy" },
        { img: "fig_kcc6lag5.png", cap: "图 7 · 障碍物类型案例分布", card: "obstacle-chart" },
        { img: "实地图片2.jpg", cap: "实地图片 2 · 被占用的盲道", card: "field2" },
      ],
      links: ["src-reality-intro", "occupancy", "field2", "occ-data"],
    },
    S05: {
      kicker: "340m · 车灯", title: "太吵的话，耳朵会放大这个声音",
      summary: "",
      figs: [
        { img: "", cap: "声音 · 43–96 分贝", card: "noise" },
        { img: "", cap: "数据 · 37 辆机动车", card: "noise-stat" },
      ],
      links: ["noise", "noise-stat"],
    },
    S06: {
      kicker: "420m · 断头", title: "那些藏在细节里的系统性隐患",
      summary: "图8《那些藏在细节里的系统性隐患》",
      figs: [
        { img: "img_图7.png", cap: "图 8 · 藏在细节里的系统性隐患", card: "petition" },
        { img: "", cap: "数据 · 46 件破损 + 51 件设计缺陷", card: "system" },
      ],
      links: ["petition", "system"],
    },
    S07: {
      kicker: "520m · 认知", title: "盲道为何失灵：被困住的认知",
      summary: "图5《社交媒体中的盲道讨论：话题分布情况》 / 图9《社交媒体中的盲道讨论，都在说什么？》",
      figs: [
        { img: "社交媒体中的盲道讨论：话题分布情况（有背景版）.png", cap: "图 5 · 话题分布", card: "social" },
        { img: "盲道 社交媒体情感分析+词云图（有背景版）.png", cap: "图 9 · 情感分析与词云", card: "sentiment" },
      ],
      links: ["social", "src-reality-social-quote", "src-dilemma", "src-why", "sentiment"],
    },
    S08: {
      kicker: "650m · 破局", title: "我们如何拯救“失灵”？",
      summary: "图10《2007-2025年全国盲道信访量年度分布及增长趋势》 / 图11《盲道精细化治理，让每一步更安全》",
      figs: [
        { img: "信访增长.png", cap: "图 10 · 2007–2025 信访量增长", card: "growth" },
        { img: "各省份盲道措施.png", cap: "图 11 · 盲道精细化治理", card: "governance" },
      ],
      links: ["growth", "governance"],
    },
    S09: {
      kicker: "750m · 抵达", title: "【结语】",
      summary: "图4：《实地调研地图》——点击标记查看各点位实景",
      figs: [
        { img: "实地图片4.jpg", cap: "实地图片 4 · 小酒馆门口", card: "field4" },
        { img: "实地调研地图.png", cap: "图 4 · 武汉六处调研点", card: "survey-map" },
      ],
      links: ["field4", "src-conclusion", "survey-map", "src-closing"],
    },
  };

  const PINS = [
    { name: "华中科技大学", area: "文教区", x: 0.79, y: 0.70, img: "华中科技大学.png" },
    { name: "光谷广场", area: "商业区", x: 0.87, y: 0.62, img: "光谷广场.png" },
    { name: "湖北省博物馆", area: "景区", x: 0.64, y: 0.47, img: "湖北省博.png" },
    { name: "盲童学校", area: "视障学校周边", x: 0.50, y: 0.58, img: "盲童学校.png" },
    { name: "二七街道", area: "住宅区", x: 0.45, y: 0.26, img: "二七街道.png" },
    { name: "汉口火车站", area: "交通枢纽", x: 0.30, y: 0.28, img: "汉口火车站.png" },
  ];
  for (const p of PINS) {
    const mapCaption = (SRC.map && SRC.map.caption) || "图4：《实地调研地图》——点击标记查看各点位实景";
    CARDS["pin-" + p.name] = C("实地调研 · " + p.area, p.name, `<p>${escSrc(mapCaption)}</p><p>${escSrc(p.area)} · 实地调研点位</p>`, p.img, "RAEC 武汉实地调研 · 2025");
  }

  /* ------------------------------------------------------------ one AI point per image / text group */
  const POINT_POS = {
    S00: [[0.5, 0.68]],
    S01: [[0.38, 0.62]],
    S02: [[0.33, 0.72], [0.5, 0.8], [0.42, 0.55]],
    S03: [[0.5, 0.82]],
    S04: [[0.26, 0.68], [0.52, 0.74]],
    S05: [[0.45, 0.62]],
    S06: [[0.5, 0.8]],
    S07: [[0.56, 0.5], [0.42, 0.62]],
    S08: [[0.5, 0.75], [0.45, 0.55]],
    S09: [[0.5, 0.66], [0.44, 0.7]],
  };
  const POINT_LABELS = {
    S00: ["点击 · 她 / 750 米"],
    S01: ["点击 · 盲杖"],
    S02: ["点击 · 盲文卡", "点击 · 盲道砖", "点击 · 她手里的手机"],
    S03: ["点击 · 脚下的盲道"],
    S04: ["点击 · 共享单车", "点击 · 路面"],
    S05: ["点击 · 盲杖"],
    S06: ["点击 · 断头盲道"],
    S07: ["点击 · 手机屏幕", "点击 · 人群"],
    S08: ["点击 · 修复的盲道", "点击 · 施工现场"],
    S09: ["点击 · 脚下的台阶", "点击 · 盲杖"],
  };
  for (const scene of SCENES) {
    if (!scene.aiNodes) continue;
    scene.aiNodes.forEach((node, ni) => {
      const old = node.cards || [];
      if (!old.length) return;
      const id = `merged-${scene.id}-${ni}`;
      const first = CARDS[old[0].card] || {};
      const firstImg = old.map((c) => CARDS[c.card] && CARDS[c.card].img).find(Boolean) || first.img || "";
      const parts = old.map((c) => {
        const d = CARDS[c.card] || {};
        const fig = d.img ? `<figure class="src-figure"><img src="${IMG + d.img}" alt="" loading="lazy"><figcaption>${escSrc(d.title || c.label || "")}</figcaption></figure>` : "";
        return `<div class="src-block"><div class="src-kicker">${escSrc(d.kicker || "")}</div><h4 class="src-title">${escSrc(d.title || c.label || "")}</h4>${d.html || ""}${fig}</div>`;
      });
      CARDS[id] = C(node.kicker || scene.label || "", node.title || first.title || "", parts.join(""), firstImg, "盲道原始报道 · RAEC 2025");
      const xs = old.map((c) => c.x).filter((x) => typeof x === "number");
      const ys = old.map((c) => c.y).filter((y) => typeof y === "number");
      const labels = POINT_LABELS[scene.id] || [];
      const pos = (POINT_POS[scene.id] || [])[ni] || [0.42, 0.62];
      node.cards = [{
        card: id,
        label: labels[ni] || `点击 · ${first.title || "查看原文"}`,
        x: pos[0],
        y: pos[1],
      }];
    });
  }

  /* ------------------------------------------------------------ DOM */
  const $ = (s) => document.querySelector(s);
  const el = {
    scroll: $("#scroll"), film: $("#film-stage"), frame: $("#frame-canvas"), shards: $("#shard-canvas"),
    chapter: $("#chapter"), ruler: $("#ruler-fill"), rulerTicks: $("#ruler-ticks"), meter: $("#meter-num"),
    copy: $("#copy"), kicker: $("#scene-kicker"), title: $("#scene-title"), lead: $("#scene-lead"), quote: $("#scene-quote"),
    chips: $("#chips"), hotspots: $("#hotspots"), hint: $("#scroll-hint"), hold: $("#hold"), ring: $("#hold-ring"),
    fill: document.querySelector("#hold-ring .fill"), holdLabel: $("#hold-label"), holdSub: $("#hold-sub"), holdSkip: $("#hold-skip"),
    modal: $("#modal"), modalInner: $(".modal-inner"), mapStage: $("#map-stage"), mapPins: $("#map-pins"), mapInner: $("#map-inner"),
    panel: $("#act-panel"), panelInner: $(".panel-inner"), panelOpen: $("#panel-open"),
    intro: $("#intro"), introStart: $("#intro-start"), sceneGate: $("#scene-gate"), gateText: $("#gate-text"),
    gateContinue: $("#gate-continue"), threeHotspots: $("#three-hotspots"), gateProgress: $("#gate-progress"),
    mapVideo: $("#map-video"), mapImage: $("#map-image"), readAll: $("#read-all"), readAllMap: $("#read-all-map"), article: $("#article"),
    audioBtn: $("#audio-btn"), amb: $("#amb"), shardLabels: $("#shard-labels"),
    fullStory: $("#full-story"), chapterNav: $("#chapter-nav"),
    cursor: $("#cursor"), cursorRing: $("#cursor-ring"),
    nodePanel: $("#node-panel"), nodeKicker: $("#node-panel .node-kicker"), nodeTitle: $("#node-panel .node-title"),
    nodeText: $("#node-panel .node-text"), nodeCount: $("#node-panel [data-node-count]"), nodeCards: $("#node-panel .node-cards"),
    walkPanel: $("#walk-panel"), walkFill: $("#walk-fill"), walkKnob: $("#walk-knob"), walkPct: $("#walk-pct"),
    walkForward: $("#walk-forward"), walkBack: $("#walk-back"),
    advanceHold: $("#advance-hold"), advanceRing: $("#advance-ring"),
    advanceFill: document.querySelector("#advance-ring .fill"),
    advanceLabel: $("#advance-label"), advanceSub: $("#advance-sub"),
  };
  const frameCtx = el.frame.getContext("2d", { alpha: false, desynchronized: true });
  const shardCtx = el.shards.getContext("2d", { alpha: true });

  let W = innerWidth, H = innerHeight, dpr = Math.min(devicePixelRatio || 1, 2);
  let sections = [];
  let sceneIndex = -1;
  let activeScene = null;
  let dirty = true;
  let sceneUIKey = "";
  let chipsKey = "";
  let hotspotsKey = "";
  let lockedGate = null;
  let gateCompleted = new Set();
  let modalOpen = false;
  let articleOpen = false;
  let audioOn = false;
  let mapBuilt = false;
  let mapVideoPlayed = false;
  let mapX = 0, mapY = 0, mapScale = 1;
  let drag = null;
  let lastSeamKey = "";
  let currentSeam = null;
  let panelClosed = false;
  let panelKey = "";
  const GATE_AT = 0.86;
  let started = false;
  let targetY = 0;
  let activeGate = null;
  let gateSeen = false;
  let gateHoldRAF = 0;
  let gateHoldStart = 0;
  let lastWheelAt = 0;
  let threeSpots = [];
  let shatterRAF = 0;
  let gateSeenIds = new Set();
  let gateSnapshot = null;
  let shardLabelEls = [];
  let mouseX = 0.5, mouseY = 0.5, viewX = 0.5, viewY = 0.5;
  let cursorX = innerWidth / 2, cursorY = innerHeight / 2;
  let cursorTX = cursorX, cursorTY = cursorY;
  let autoActive = null;
  let autoPaused = false;
  let autoStartTime = 0;
  let autoStartY = 0;
  let autoSegEnd = 0;
  let autoSpeed = 0;
  let autoNodeIdx = 0;
  let autoPendingNext = null;
  let activeNode = null;
  let nodeSeen = new Set();
  let nodeFinishTimer = 0;
  let playedActs = new Set();
  let walkHold = 0;
  let walkRAF = 0;
  let articleMode = false;
  let articleTop = 0;
  let advanceCb = null;
  let advanceRAF = 0;
  let advanceStart = 0;
  let advanceP = 0;

  /* ------------------------------------------------------------ sequence cache */
  const seqCache = new Map();
  const seqOrder = [];

  function seqPath(id, i) {
    return `${AI}${id}/frame-${String(i).padStart(3, "0")}.webp`;
  }

  function ensureSeq(id) {
    if (!id) return null;
    if (seqCache.has(id)) {
      touchSeq(id);
      return seqCache.get(id);
    }
    const count = SEQ_COUNTS[id] || 0;
    const rec = { id, count, images: new Array(count), poster: null, loaded: 0, promise: null };
    seqCache.set(id, rec);
    seqOrder.push(id);
    const poster = new Image();
    poster.decoding = "async";
    poster.src = `${AI}${id}/poster.webp`;
    poster.onload = () => { rec.poster = poster; dirty = true; };
    let next = 0;
    rec.promise = new Promise((resolve) => {
      const kick = () => {
        while (next < count && next < 8 + rec.loaded) {
          const i = next++;
          const im = new Image();
          im.decoding = "async";
          im.src = seqPath(id, i + 1);
          rec.images[i] = im;
          const done = () => { rec.loaded++; dirty = true; if (rec.loaded >= count) resolve(rec); kick(); };
          im.onload = done;
          im.onerror = done;
        }
      };
      kick();
    });
    // cap cache to 4 sequences
    while (seqOrder.length > 4) {
      const old = seqOrder.shift();
      if (old !== id) seqCache.delete(old);
    }
    return rec;
  }

  function touchSeq(id) {
    const i = seqOrder.indexOf(id);
    if (i >= 0) { seqOrder.splice(i, 1); seqOrder.push(id); }
  }

  function loadedImage(rec, i) {
    if (!rec) return null;
    const im = rec.images && rec.images[i];
    if (im && im.complete && im.naturalWidth) return im;
    // nearest loaded
    for (let d = 1; d < 12; d++) {
      for (const j of [i - d, i + d]) {
        if (j < 0 || j >= rec.count) continue;
        const x = rec.images[j];
        if (x && x.complete && x.naturalWidth) return x;
      }
    }
    return rec.poster;
  }

  /* ------------------------------------------------------------ canvas */
  function resize() {
    W = innerWidth; H = innerHeight;
    dpr = Math.min(devicePixelRatio || 1, 2);
    const maxPx = 5_000_000;
    if (W * H * dpr * dpr > maxPx) dpr = Math.sqrt(maxPx / (W * H));
    for (const c of [el.frame, el.shards]) {
      c.width = Math.round(W * dpr);
      c.height = Math.round(H * dpr);
      c.style.width = W + "px";
      c.style.height = H + "px";
    }
    shardsCache.clear();
    measure();
    dirty = true;
  }

  function coverRect(iw, ih, W_, H_) {
    const s = Math.max(W_ / iw, H_ / ih);
    return { s, dw: iw * s, dh: ih * s };
  }

  function imgSize(img) {
    if (!img) return [0, 0];
    const iw = img.naturalWidth || img.width || 0;
    const ih = img.naturalHeight || img.height || 0;
    return [iw, ih];
  }

  function drawCover(ctx, img) {
    const [iw, ih] = imgSize(img);
    if (!iw || !ih) return;
    const { dw, dh } = coverRect(iw, ih, W, H);
    ctx.drawImage(img, (W - dw) / 2, (H - dh) / 2, dw, dh);
  }

  function drawFrame(rec, index, frac) {
    frameCtx.setTransform(dpr, 0, 0, dpr, 0, 0);
    frameCtx.globalAlpha = 1;
    frameCtx.fillStyle = "#040a08";
    frameCtx.fillRect(0, 0, W, H);
    if (!rec) return;
    const i0 = Math.max(0, Math.min(rec.count - 1, Math.floor(index)));
    const i1 = Math.max(0, Math.min(rec.count - 1, i0 + 1));
    const a = loadedImage(rec, i0);
    drawCover(frameCtx, a);
    if (frac > 0.12 && i1 !== i0) {
      const b = loadedImage(rec, i1);
      if (b && b !== a) {
        frameCtx.globalAlpha = clamp01(frac);
        drawCover(frameCtx, b);
        frameCtx.globalAlpha = 1;
      }
    }
  }

  /* ------------------------------------------------------------ shattered mirror */
  const shardsCache = new Map();
  const TIER = {
    low: { rays: 6, rings: [0.22, 0.72, 1.4], split: 0.45 },
    mid: { rays: 8, rings: [0.18, 0.48, 0.86, 1.3], split: 0.35 },
    high: { rays: 10, rings: [0.16, 0.45, 0.85, 1.3], split: 0.3 },
  };

  function buildShards(count, seed, fx, fy) {
    const tier = count >= 40 ? TIER.high : count >= 24 ? TIER.mid : TIER.low;
    const key = `${W}x${H}-${count}-${seed}-${fx}-${fy}-${tier.rays}`;
    if (shardsCache.has(key)) return shardsCache.get(key);
    const rnd = mulberry32(seed);
    const ox = W * fx, oy = H * fy;
    const R = Math.hypot(Math.max(ox, W - ox), Math.max(oy, H - oy));
    const step = Math.PI * 2 / tier.rays;
    const angles = Array.from({ length: tier.rays }, (_, k) => k * step + (rnd() - 0.5) * step * 0.55);
    const rows = [];
    let prev = new Array(tier.rays).fill(0);
    for (let ri = 0; ri < tier.rings.length; ri++) {
      const row = [];
      for (let k = 0; k < tier.rays; k++) {
        const a = angles[k] + (ri ? (rnd() - 0.5) * step * 0.2 : 0);
        let r = R * tier.rings[ri] * (1 + (rnd() - 0.5) * 0.22);
        if (ri) r = Math.max(r, prev[k] * 1.14);
        row.push({ x: ox + Math.cos(a) * r, y: oy + Math.sin(a) * r });
        prev[k] = r;
      }
      rows.push(row);
    }
    const out = [];
    const add = (pts) => {
      let cx = 0, cy = 0;
      for (const p of pts) { cx += p.x; cy += p.y; }
      cx /= pts.length; cy /= pts.length;
      const poly = pts.map((p) => {
        const dx = p.x - cx, dy = p.y - cy, l = Math.hypot(dx, dy) || 1;
        return [p.x + dx / l * 0.75, p.y + dy / l * 0.75];
      });
      const path = new Path2D();
      path.moveTo(poly[0][0], poly[0][1]);
      for (let i = 1; i < poly.length; i++) path.lineTo(poly[i][0], poly[i][1]);
      path.closePath();
      const dx = cx - ox, dy = cy - oy, d = Math.hypot(dx, dy);
      const dn = Math.min(1, d / R);
      const a = Math.atan2(dy, dx) + (rnd() - 0.5) * 0.7;
      out.push({
        path, cx, cy, distN: dn,
        ux: Math.cos(a), uy: Math.sin(a),
        delay: 0.3 * Math.pow(dn, 0.9) * (0.55 + 0.45 * rnd()),
        drift: R * (0.035 + 0.16 * rnd()),
        depth: 0.7 + 0.6 * rnd(),
        rot: (5 + 9 * rnd()) * (rnd() < 0.5 ? -1 : 1) * Math.PI / 180,
        scl: 1 + 0.04 + 0.06 * rnd(),
        fall: 0.015 + 0.03 * rnd(),
        edge: 0.55 + 0.45 * rnd(),
      });
    };
    add(rows[0]);
    for (let ri = 1; ri < rows.length; ri++) {
      for (let k = 0; k < tier.rays; k++) {
        const k0 = (k + tier.rays - 1) % tier.rays;
        const p0 = rows[ri - 1][k0], p1 = rows[ri - 1][k], p2 = rows[ri][k], p3 = rows[ri][k0];
        if (rnd() < tier.split) { add([p0, p1, p2]); add([p0, p2, p3]); }
        else add([p0, p1, p2, p3]);
      }
    }
    out.sort((a, b) => a.depth - b.depth);
    shardsCache.set(key, out);
    return out;
  }

  function drawTransition(fromImg, toImg, p, count, fx, fy, seed, labels = []) {
    // base
    frameCtx.setTransform(dpr, 0, 0, dpr, 0, 0);
    frameCtx.globalAlpha = 1;
    frameCtx.fillStyle = "#040a08";
    frameCtx.fillRect(0, 0, W, H);
    drawCover(frameCtx, toImg);
    frameCtx.fillStyle = `rgba(3,8,7,${0.42 * (1 - p)})`;
    frameCtx.fillRect(0, 0, W, H);

    shardCtx.setTransform(dpr, 0, 0, dpr, 0, 0);
    shardCtx.clearRect(0, 0, W, H);
    if (!fromImg) return;
    if (p >= 0.995) return;
    const shards = buildShards(count, seed, fx, fy);

    if (p < 0.1) {
      drawCover(shardCtx, fromImg);
      const front = p / 0.1 * 1.15;
      shardCtx.globalCompositeOperation = "lighter";
      shardCtx.strokeStyle = "rgba(255,224,190,0.7)";
      for (const s of shards) {
        const band = Math.max(0, 1 - Math.abs(s.distN - front) / 0.06);
        const lit = smoothstep(front + 0.02, front - 0.06, s.distN);
        shardCtx.globalAlpha = lit * 0.12 + band * 0.7;
        if (shardCtx.globalAlpha < 0.01) continue;
        shardCtx.lineWidth = 1 + band * 1.1;
        shardCtx.stroke(s.path);
      }
      shardCtx.globalCompositeOperation = "source-over";
      shardCtx.globalAlpha = 1;
      return;
    }

    const sheen = shardCtx.createLinearGradient(0, 0, W, H);
    sheen.addColorStop(0, "rgba(255,255,255,0.16)");
    sheen.addColorStop(0.42, "rgba(255,255,255,0)");
    sheen.addColorStop(0.62, "rgba(240,180,41,0.1)");
    sheen.addColorStop(1, "rgba(255,255,255,0.08)");

    let labelIndex = 0;
    for (let si = 0; si < shards.length; si++) {
      const s = shards[si];
      const local = clamp01((p - 0.1 - s.delay) / 0.55);
      if (local >= 1) continue;
      const e = easeOutCubic(local);
      const alpha = 1 - smoothstep(0.62, 1, local);
      if (alpha < 0.01) continue;
      const tx = s.cx + s.ux * s.drift * s.depth * e;
      const ty = s.cy + s.uy * s.drift * s.depth * e + H * s.fall * e * e;
      const sc = 1 + (s.scl - 1) * e;

      shardCtx.save();
      shardCtx.translate(tx, ty);
      shardCtx.rotate(s.rot * e);
      shardCtx.scale(sc, sc);
      shardCtx.translate(-s.cx, -s.cy);
      shardCtx.clip(s.path);
      shardCtx.globalAlpha = alpha;
      drawCover(shardCtx, fromImg);
      shardCtx.strokeStyle = "rgba(255,226,198,0.7)";
      shardCtx.lineWidth = 1.6 / sc;
      shardCtx.globalAlpha = alpha * 0.55 * (0.35 + 0.65 * s.edge);
      shardCtx.stroke(s.path);
      shardCtx.globalAlpha = alpha * 0.7;
      shardCtx.fillStyle = sheen;
      shardCtx.fillRect(-W, -H, W * 3, H * 3);
      if (labels.length && si % 3 === 0) {
        shardCtx.globalAlpha = alpha * 0.92;
        shardCtx.fillStyle = "rgba(255,243,220,.94)";
        shardCtx.font = `700 ${Math.round(32 + s.depth * 24)}px "Songti SC","Noto Serif SC",serif`;
        shardCtx.textAlign = "center";
        shardCtx.textBaseline = "middle";
        shardCtx.fillText(labels[labelIndex++ % labels.length], s.cx, s.cy + (si % 3 - 1) * 14);
      }
      shardCtx.restore();
    }
    shardCtx.globalAlpha = 1;
  }

  /* ------------------------------------------------------------ scene markers */
  function buildSections() {
    el.scroll.innerHTML = SCENES.map((s) => `<section class="spacer" data-id="${s.id}" style="height:${s.h}vh"></section>`).join("");
  }

  function measure() {
    sections = SCENES.map((s) => {
      const dom = el.scroll.querySelector(`[data-id="${s.id}"]`);
      const item = { ...s, dom, top: dom ? dom.offsetTop : 0, px: dom ? dom.offsetHeight : s.h * H / 100 };
      if (item.kind === "seq" && item.id !== "S00") {
        const seamPx = (item.seam || 0) * H / 100;
        item.gateY = item.top + seamPx + GATE_AT * (item.px - seamPx);
      } else item.gateY = null;
      return item;
    });
    el.rulerTicks.innerHTML = sections.map((s) => `<i style="left:${s.top / Math.max(1, document.documentElement.scrollHeight - H) * 100}%"></i>`).join("");
    articleTop = el.fullStory ? el.fullStory.offsetTop : 0;
  }

  function enterArticle() {
    if (articleMode) return;
    articleMode = true;
    autoActive = null;
    autoPaused = true;
    hideNodeUI();
    hideWalkPanel();
    hidePanel();
    hideShardLabels();
    stop3D();
    if (activeGate) {
      activeGate = null;
      el.sceneGate.classList.remove("is-on");
      document.body.classList.remove("gate-active");
      sessionStorage.removeItem("bw-gate");
    }
    try { el.mapVideo.pause(); } catch (_) {}
    el.mapStage.classList.remove("is-on");
    document.body.classList.add("article-mode");
    document.body.style.overflow = "";
    el.fullStory.setAttribute("aria-hidden", "false");
    ghostScroll = false;
    dirty = true;
  }

  function exitArticle() {
    if (!articleMode) return;
    articleMode = false;
    document.body.classList.remove("article-mode");
    el.fullStory.setAttribute("aria-hidden", "true");
    targetY = scrollY;
    ghostScroll = false;
    dirty = true;
  }

  function goFullStory() {
    measure();
    const top = el.fullStory ? el.fullStory.offsetTop : 0;
    enterArticle();
    targetY = top + 2;
    window.scrollTo(0, top + 2);
    dirty = true;
  }

  let ghostScroll = false;

  function findScene(y) {
    for (let i = 0; i < sections.length; i++) {
      const s = sections[i];
      if (y >= s.top && y < s.top + s.px) return i;
    }
    return sections.length - 1;
  }

  function prevSeqOf(i) {
    for (let j = i - 1; j >= 0; j--) {
      if (sections[j].kind === "seq") return sections[j].seq;
    }
    return null;
  }

  /* ------------------------------------------------------------ UI */
  function setSceneUI(s, p) {
    const key = s.id;
    if (sceneUIKey !== key) {
      sceneUIKey = key;
      const parts = (s.label || "").split(" · ");
      el.chapter.querySelector(".num").textContent = parts[0] || "·";
      el.chapter.querySelector(".title").textContent = parts.slice(1).join(" · ") || "";
      el.kicker.textContent = s.kicker || "";
      el.title.innerHTML = s.title || "";
      el.lead.textContent = s.lead || "";
      el.quote.textContent = s.quote || "";
      el.copy.classList.toggle("is-on", s.kind === "seq");
      el.hint.style.opacity = (s.id === "S00" || s.id === "S01") ? "1" : "0";
      el.readAll.classList.toggle("is-on", s.kind !== "map" && s.id !== "S00");
      buildChips(s);
      buildHotspots(s);
      updateChapterNav(s.id);
    }
    if (s.kind === "seq") {
      const pf = s.seam ? clamp01((p - s.seam / s.h) / (1 - s.seam / s.h)) : p;
      const seamHide = s.seam && p < s.seam / s.h;
      const showCopy = s.id === "S00" ? p < 0.9 : (!seamHide && pf > 0.02);
      el.copy.classList.toggle("is-on", showCopy);
      el.copy.style.transform = seamHide ? "translateY(-10vh)" : "translateY(0)";
      if (!activeNode && !autoActive) updateHotspots(pf);
      else if (autoActive && !activeNode) el.hotspots.querySelectorAll(".hotspot").forEach((h) => h.classList.remove("is-on"));
    } else {
      el.copy.classList.remove("is-on");
      el.hotspots.querySelectorAll(".hotspot").forEach((h) => h.classList.remove("is-on"));
    }
    // meter
    let m = 0;
    if (s.kind === "map") m = 750;
    else if (s.meter) m = Math.round(lerp(s.meter[0], s.meter[1], clamp01(p)));
    el.meter.textContent = String(m).padStart(3, "0");
  }

  function buildChips(s) {
    const key = s.id + "|" + (s.chips || []).join(",");
    if (chipsKey === key) return;
    chipsKey = key;
    el.chips.innerHTML = "";
    if (!s.chips || !s.chips.length) return;
    s.chips.forEach((id, i) => {
      const c = CARDS[id];
      if (!c) return;
      const b = document.createElement("button");
      b.type = "button";
      b.className = "chip";
      b.style.animationDelay = (i * 60) + "ms";
      const meta = CHIP_META[id] || [c.kicker || "", ""];
      b.innerHTML = `<span class="idx">${String(i + 1).padStart(2, "0")}</span><span class="lbl">${meta[0]}</span>${meta[1] ? `<span class="cnt">${meta[1]}</span>` : ""}`;
      b.addEventListener("click", () => openCard(id));
      el.chips.appendChild(b);
    });
  }

  function buildHotspots(s) {
    const key = s.id + "|" + (s.hotspots || []).map((h) => h.label).join(",");
    if (hotspotsKey === key) return;
    hotspotsKey = key;
    el.hotspots.innerHTML = "";
    (s.hotspots || []).forEach((h) => {
      const b = document.createElement("button");
      b.type = "button";
      b.className = "hotspot is-on";
      b.dataset.at0 = h.at[0]; b.dataset.at1 = h.at[1];
      b.style.left = (h.x * 100) + "%";
      b.style.top = (h.y * 100) + "%";
      b.innerHTML = `<span class="ring"></span><span class="lbl">${h.label}</span>`;
      b.addEventListener("click", () => openCard(h.card));
      el.hotspots.appendChild(b);
    });
  }

  function updateHotspots(pf) {
    el.hotspots.querySelectorAll(".hotspot").forEach((h) => {
      const a = parseFloat(h.dataset.at0 || "0"), b = parseFloat(h.dataset.at1 || "1");
      h.classList.toggle("is-on", pf >= a && pf <= b);
    });
  }

  /* ------------------------------------------------------------ modal / article */
  function openCard(id, markerId = null) {
    const d = CARDS[id];
    if (!d) return;
    el.modalInner.innerHTML = `
      ${d.img ? `<img src="${IMG + d.img}" alt="">` : ""}
      <div class="modal-inner" style="padding:24px 28px 30px">
        <div class="kicker">${d.kicker || ""}</div>
        <h3>${d.title || ""}</h3>
        ${d.html || ""}
        <div class="src">${d.source || ""}</div>
      </div>`;
    el.modal.classList.add("is-open");
    modalOpen = true;
    if (activeNode) markNodeSeen(id);
    if (activeGate && activeGate.phase === "walking" && markerId) markGateSeen(markerId);
    document.body.style.overflow = "hidden";
    playFx("click");
    el.modal.querySelector(".modal-close").focus();
  }
  function closeCard() {
    el.modal.classList.remove("is-open");
    modalOpen = false;
    if (!activeNode && !autoActive && (!activeGate || activeGate.phase !== "walking")) document.body.style.overflow = "";
  }
  function openArticle() {
    goFullStory();
  }
  function closeArticle() {
    el.article.classList.remove("is-open");
    articleOpen = false;
    if (!activeGate && !activeNode && !autoActive) document.body.style.overflow = "";
  }

  /* ------------------------------------------------------------ audio */
  const fxCache = {};
  function playFx() {
    // 只保留背景轻音乐；所有交互音效关闭
  }
  function armAudio() {
    if (audioOn) return;
    audioOn = true;
    el.audioBtn.classList.add("is-on");
    try {
      el.amb.volume = 0.22;
      el.amb.play().catch(() => {});
    } catch (_) {}
  }

  /* ------------------------------------------------------------ gate */
  let holdStart = 0, holdRAF = 0, holdProgress = 0;
  function gateEnter(s) {
    if (gateCompleted.has(s.id)) return;
    if (lockedGate) return;
    lockedGate = s;
    document.body.style.overflow = "hidden";
    el.hold.classList.add("is-on");
    el.holdLabel.textContent = s.label || "长按";
    el.holdSub.textContent = s.sub || "";
    el.holdSkip.classList.remove("is-on");
    setTimeout(() => { if (lockedGate === s) el.holdSkip.classList.add("is-on"); }, 2600);
    setHoldProgress(0);
    ensureSeq(s.prevSeq);
    const prev = seqCache.get(s.prevSeq);
    drawFrame(prev, (SEQ_COUNTS[s.prevSeq] || 1) - 1, 0);
    shardCtx.setTransform(dpr, 0, 0, dpr, 0, 0);
    shardCtx.clearRect(0, 0, W, H);
    playFx("hold-button");
  }
  function setHoldProgress(v) {
    holdProgress = clamp01(v);
    el.fill.style.strokeDashoffset = String(327 * (1 - holdProgress));
  }
  function startHold(e) {
    if (!lockedGate) return;
    e.preventDefault();
    if (holdRAF) return;
    holdStart = performance.now();
    const tick = () => {
      if (!lockedGate) return;
      const t = Math.min(1, (performance.now() - holdStart) / 1200);
      setHoldProgress(t);
      if (t >= 1) { completeHold(); return; }
      holdRAF = requestAnimationFrame(tick);
    };
    holdRAF = requestAnimationFrame(tick);
  }
  function cancelHold() {
    if (holdRAF) cancelAnimationFrame(holdRAF);
    holdRAF = 0;
    if (!lockedGate) return;
    setHoldProgress(Math.max(0, holdProgress - 0.35));
    const fade = () => {
      if (!lockedGate) return;
      setHoldProgress(Math.max(0, holdProgress - 0.08));
      if (holdProgress > 0.01) holdRAF = requestAnimationFrame(fade);
    };
    holdRAF = requestAnimationFrame(fade);
  }
  function completeHold() {
    if (!lockedGate) return;
    if (holdRAF) cancelAnimationFrame(holdRAF);
    holdRAF = 0;
    const s = lockedGate;
    gateCompleted.add(s.id);
    lockedGate = null;
    el.hold.classList.remove("is-on");
    el.holdSkip.classList.remove("is-on");
    setHoldProgress(1);
    playFx("glass-shatter");
    document.body.style.overflow = "";
    const nextTop = s.top + s.px + 2;
    window.scrollTo(0, nextTop);
    dirty = true;
  }

  /* ------------------------------------------------------------ map */
  function buildMap() {
    if (mapBuilt) return;
    mapBuilt = true;
    el.mapPins.innerHTML = "";
    for (const p of PINS) {
      const b = document.createElement("button");
      b.type = "button";
      b.className = "map-pin";
      b.style.left = (p.x * 100) + "%";
      b.style.top = (p.y * 100) + "%";
      b.innerHTML = `<span class="dot"></span><span class="name">${p.name}</span>`;
      b.addEventListener("click", (e) => { e.stopPropagation(); openCard("pin-" + p.name); });
      el.mapPins.appendChild(b);
    }
  }
  function applyMapTransform() {
    el.mapInner.style.transform = `translate(${mapX}px, ${mapY}px) scale(${mapScale})`;
  }
  function mapEnter() {
    autoActive = null;
    autoPaused = true;
    hideNodeUI();
    hideWalkPanel();
    el.film.style.display = "none";
    el.mapStage.classList.add("is-on");
    buildMap();
    if (!mapVideoPlayed) {
      mapVideoPlayed = true;
      el.mapPins.classList.remove("is-on");
      try {
        el.mapVideo.currentTime = 0;
        el.mapVideo.playbackRate = 1.4;
        el.mapVideo.classList.remove("is-off");
        el.mapVideo.play().catch(() => {});
      } catch (_) {}
      const showPins = () => el.mapPins.classList.add("is-on");
      el.mapVideo.addEventListener("ended", () => { el.mapVideo.classList.add("is-off"); showPins(); }, { once: true });
      setTimeout(() => { el.mapVideo.classList.add("is-off"); showPins(); }, 3900);
    } else {
      el.mapPins.classList.add("is-on");
    }
    el.readAll.classList.remove("is-on");
    el.chapter.querySelector(".num").textContent = "尾";
    el.chapter.querySelector(".title").textContent = "六个现场";
    updateChapterNav("S10");
    el.meter.textContent = "750";
    el.title.innerHTML = "";
    el.copy.classList.remove("is-on");
    el.chips.innerHTML = "";
    el.hotspots.innerHTML = "";
    el.hint.style.opacity = "0";
    playFx("whoosh");
  }
  function mapLeave() {
    el.mapStage.classList.remove("is-on");
    el.film.style.display = "";
    try { el.mapVideo.pause(); } catch (_) {}
  }

  function mapPointerDown(e) {
    if (e.target.closest(".map-pin, #read-all-map, .cta, button")) return;
    drag = { x: e.clientX, y: e.clientY, ox: mapX, oy: mapY };
    el.mapInner.classList.add("is-dragging");
    el.mapInner.setPointerCapture?.(e.pointerId);
  }
  function mapPointerMove(e) {
    if (!drag) return;
    mapX = drag.ox + (e.clientX - drag.x);
    mapY = drag.oy + (e.clientY - drag.y);
    applyMapTransform();
  }
  function mapPointerUp() {
    drag = null;
    el.mapInner.classList.remove("is-dragging");
  }
  function mapWheel(e) {
    e.preventDefault();
    const next = Math.max(1, Math.min(2.6, mapScale * (1 + (e.deltaY > 0 ? -0.08 : 0.08))));
    mapScale = next;
    applyMapTransform();
  }

  /* ------------------------------------------------------------ end-of-act panel */
  function hidePanel() {
    el.panel.classList.remove("is-on");
    el.panelOpen.classList.remove("is-on");
    document.body.classList.remove("panel-open");
  }
  function requiredItems(s) {
    return ((s.three && s.three.ids) || []).map((id) => ({ id, ...(THREE_META[id] || { label: id, note: "" }) }));
  }

  function buildPanel(s) {
    const req = requiredItems(s);
    if (activeGate) {
      el.panelInner.innerHTML = `
        <div class="panel-kicker">第一人称 · 3D 场景</div>
        <h3 class="panel-title">本幕光点</h3>
        <p class="panel-summary">点开画面里的物品，查看 3D 场景里的观察。</p>
        ${req.length ? `
        <div class="gate-checklist" data-gate-checklist>
          <div class="check-head"><span>已查看</span><b data-gate-count>0 / ${req.length}</b></div>
          <div class="check-items">${req.map((r) => `<div class="check-item" data-req="${r.id}"><span class="check-dot"></span><span class="check-label">${r.label}</span><em>${r.note || ""}</em></div>`).join("")}</div>
        </div>` : ""}`;
      updateGateChecklist();
      return;
    }
    const p = PANELS[s.id];
    if (!p) return;
    el.panelInner.innerHTML = `
      <div class="panel-kicker">${p.kicker}</div>
      <h3 class="panel-title">${p.title}</h3>
      <p class="panel-summary">${p.summary}</p>
      ${req.length ? `
      <div class="gate-checklist" data-gate-checklist>
        <div class="check-head"><span>本幕光点</span><b data-gate-count>0 / ${req.length}</b></div>
        <div class="check-items">${req.map((r) => `<div class="check-item" data-req="${r.id}"><span class="check-dot"></span><span class="check-label">${r.label}</span><em>${r.note || ""}</em></div>`).join("")}</div>
      </div>` : ""}
      <div class="panel-links">${p.links.map((id) => { const m = CHIP_META[id] || [id, ""]; return `<button class="panel-link" data-card="${id}">${m[0]}${m[1] ? " · " + m[1] : ""}</button>`; }).join("")}</div>
      <button class="panel-read">阅读全文 · 查看全部图表</button>`;
    el.panelInner.querySelectorAll("[data-card]").forEach((b) => b.addEventListener("click", () => openCard(b.dataset.card)));
    el.panelInner.querySelector(".panel-read").addEventListener("click", openArticle);
    updateGateChecklist();
  }

  function updateGateChecklist() {
    const box = el.panelInner.querySelector("[data-gate-checklist]");
    if (!box || !activeGate) return;
    const req = requiredItems(activeGate);
    const n = gateSeenIds.size;
    const count = box.querySelector("[data-gate-count]");
    if (count) count.textContent = `${n} / ${req.length}`;
    box.querySelectorAll("[data-req]").forEach((item) => {
      item.classList.toggle("is-seen", gateSeenIds.has(item.dataset.req));
    });
  }
  function updatePanel(s, u, seamT) {
    if (autoActive || activeNode) { hidePanel(); return; }
    if (s.kind !== "seq" || !PANELS[s.id] || seamT < 1) { hidePanel(); return; }
    const threshold = s.id === "S09" ? 0.55 : 0.72;
    if (u < threshold) { hidePanel(); return; }
    if (panelClosed) {
      el.panel.classList.remove("is-on");
      document.body.classList.remove("panel-open");
      el.panelOpen.classList.add("is-on");
      return;
    }
    el.panelOpen.classList.remove("is-on");
    if (panelKey !== s.id) { panelKey = s.id; buildPanel(s); }
    el.panel.classList.add("is-on");
    document.body.classList.add("panel-open");
  }

  /* ------------------------------------------------------------ render */
  function render() {
    if (articleMode) return;
    const y = scrollY;
    if (activeGate) {
      const gate = activeGate;
      if (gate.phase === "walking" || (gate.phase === "ready" && y <= gate.gateY + 2)) {
        setSceneUI(gate, 1);
        el.copy.classList.remove("is-on");
        setMeterRuler(y, gate);
        return;
      }
      if (gate.phase === "ready") {
        if (!gate.exiting) startGateExit(gate);
        const nextTop = gate.top + gate.px;
        const p = clamp01((y - gate.gateY) / Math.max(1, nextTop - gate.gateY));
        if (p >= 0.999) { finishGate(gate); return; }
        const toImg = nextActImage(gate);
        drawTransition(gate.snapshot, toImg, p, gate.shards || 32, 0.5, 0.5, ((gate.id.charCodeAt(1) || 7) * 71) + 5, gate.shardLabels || []);
        updateShardLabels(p);
        setSceneUI(gate, 1);
        el.copy.classList.remove("is-on");
        setMeterRuler(y, gate);
        return;
      }
    }
    const idx = findScene(y);
    const s = sections[idx];
    if (!s) return;
    if (idx !== sceneIndex) {
      sceneIndex = idx;
      activeScene = s;
      sceneUIKey = "";
      chipsKey = "";
      hotspotsKey = "";
    }
    if (s.kind === "gate") {
      if (!gateCompleted.has(s.id)) {
        if (!lockedGate) gateEnter(s);
        hidePanel();
        setSceneUI(s, 0);
        setMeterRuler(y, s);
        return;
      }
      // completed gate: show prev last frame
      const prev = seqCache.get(s.prevSeq);
      drawFrame(prev, (SEQ_COUNTS[s.prevSeq] || 1) - 1, 0);
      shardCtx.setTransform(dpr, 0, 0, dpr, 0, 0);
      shardCtx.clearRect(0, 0, W, H);
      setSceneUI(s, 1);
      setMeterRuler(y, s);
      return;
    }
    if (s.kind === "map") {
      hidePanel();
      mapEnter();
      setSceneUI(s, 1);
      setMeterRuler(y, s);
      return;
    }

    // sequence scene
    if (el.mapStage.classList.contains("is-on")) mapLeave();
    el.film.style.display = "";
    const p = clamp01((y - s.top) / Math.max(1, s.px));
    const prevSeq = prevSeqOf(idx);
    ensureSeq(s.seq);
    if (prevSeq) ensureSeq(prevSeq);
    if (p > 0.18 && idx + 1 < sections.length) {
      const nxt = sections[idx + 1];
      if (nxt.kind === "seq") ensureSeq(nxt.seq);
      if (nxt.kind === "gate") ensureSeq(nxt.prevSeq);
    }
    const seamPx = s.seam ? s.seam * H / 100 : 0;
    const seamT = s.seam ? p * s.px / Math.max(1, seamPx) : 1;

    if (s.seam && seamT < 1 && prevSeq) {
      const fromRec = seqCache.get(prevSeq);
      const toRec = seqCache.get(s.seq);
      const fromImg = loadedImage(fromRec, (SEQ_COUNTS[prevSeq] || 1) - 1);
      const toImg = loadedImage(toRec, 0);
      const key = s.id + "-seam";
      if (lastSeamKey !== key) { lastSeamKey = key; playFx("glass-shatter"); }
      drawTransition(fromImg, toImg, clamp01(seamT), s.shards || 24, 0.5, 0.5, idx * 97 + 11, s.shardLabels || []);
      currentSeam = { s, seamT };
    } else {
      lastSeamKey = "";
      currentSeam = null;
      shardCtx.setTransform(dpr, 0, 0, dpr, 0, 0);
      shardCtx.clearRect(0, 0, W, H);
      const rec = seqCache.get(s.seq);
      const u = s.seam ? clamp01((p - s.seam / s.h) / (1 - s.seam / s.h)) : p;
      const f = u * Math.max(0, (SEQ_COUNTS[s.seq] || 1) - 1);
      drawFrame(rec, f, f - Math.floor(f));
    }
    setSceneUI(s, p);
    const uu = s.seam ? clamp01((p - s.seam / s.h) / (1 - s.seam / s.h)) : p;
    const seamTT = s.seam ? p * s.px / Math.max(1, s.seam * H / 100) : 1;
    updatePanel(s, uu, seamTT);
    setMeterRuler(y, s);
  }

  function setMeterRuler(y, s) {
    const max = Math.max(1, document.documentElement.scrollHeight - H);
    el.ruler.style.width = (clamp01(y / max) * 100) + "%";
    let m = 0;
    if (s.kind === "map") m = 750;
    else if (s.meter) {
      const p = clamp01((y - s.top) / Math.max(1, s.px));
      m = Math.round(lerp(s.meter[0], s.meter[1], p));
    }
    el.meter.textContent = String(m).padStart(3, "0");
  }

  /* ------------------------------------------------------------ events */
  addEventListener("scroll", () => {
    if (started && !activeGate && performance.now() - lastWheelAt > 320 && Math.abs(scrollY - targetY) > 40) targetY = scrollY;
    dirty = true;
  }, { passive: true });
  addEventListener("resize", resize);
  addEventListener("keydown", (e) => {
    if (e.key === "Escape") {
      if (modalOpen) closeCard();
      else if (articleOpen) closeArticle();
    }
    if (lockedGate && (e.key === " " || e.key === "Enter")) { e.preventDefault(); startHold(e); }
    if (lockedGate && (e.key === " " || e.key === "Enter") && e.type === "keydown") {
      // keydown repeat is fine; keyup below completes/cancels
    }
  });
  addEventListener("keyup", (e) => {
    if (lockedGate && (e.key === " " || e.key === "Enter")) { e.preventDefault(); cancelHold(); }
  });
  el.ring.addEventListener("pointerdown", startHold);
  addEventListener("pointerup", () => { if (lockedGate) cancelHold(); });
  el.holdSkip.addEventListener("click", completeHold);

  el.modal.addEventListener("click", (e) => { if (e.target === el.modal) closeCard(); });
  el.modal.querySelector(".modal-close").addEventListener("click", closeCard);
  $("#article-close").addEventListener("click", closeArticle);
  el.readAll.addEventListener("click", openArticle);
  el.readAllMap.addEventListener("click", goFullStory);
  el.audioBtn.addEventListener("click", () => {
    if (!audioOn) { armAudio(); return; }
    if (el.amb.paused) { el.amb.play().catch(() => {}); el.audioBtn.classList.add("is-on"); }
    else { el.amb.pause(); el.audioBtn.classList.remove("is-on"); }
  });
  addEventListener("pointerdown", armAudio, { once: true });
  addEventListener("wheel", armAudio, { once: true, passive: true });

  // map interactions
  el.mapStage.addEventListener("pointerdown", mapPointerDown);
  el.mapStage.addEventListener("pointermove", mapPointerMove);
  el.mapStage.addEventListener("pointerup", mapPointerUp);
  el.mapStage.addEventListener("pointercancel", mapPointerUp);
  el.mapStage.addEventListener("wheel", mapWheel, { passive: false });

  // modal close focus / hover
  document.addEventListener("click", (e) => {
    if (e.target.closest(".chip") || e.target.closest(".hotspot") || e.target.closest(".map-pin")) {
      // handled by their own listeners
    }
  });

  el.panel.querySelector(".panel-close").addEventListener("click", () => {
    panelClosed = true;
    hidePanel();
    el.panelOpen.classList.add("is-on");
  });
  el.panelOpen.addEventListener("click", () => {
    panelClosed = false;
    if (activeGate) {
      el.panel.classList.add("is-on");
      document.body.classList.add("panel-open");
      el.panelOpen.classList.remove("is-on");
      return;
    }
    panelKey = "";
    dirty = true;
  });

  /* ------------------------------------------------------------ intro / smooth scroll / scene gates */
  const THREE_META = {
    bike: { card: "occupancy", label: "共享单车", note: "63 条" },
    car: { card: "noise", label: "机动车", note: "37 辆" },
    manhole: { card: "occupancy", label: "井盖", note: "30 条" },
    pole: { card: "system", label: "路桩", note: "设计缺陷" },
    pile: { card: "occupancy", label: "临时堆放", note: "52 条" },
    broken: { card: "petition", label: "断头盲道", note: "46 + 51" },
    glass: { card: "sentiment", label: "玻璃碎片", note: "79.26%" },
    repair: { card: "growth", label: "修复的盲道", note: "19.4×" },
    "m-750": { card: "route", label: "750m", note: "上班路" },
    "m-28k": { card: "wuhan-vision", label: "2.8 万", note: "武汉视障者" },
    "m-8591": { card: "stat-blind", label: "8591.4 万", note: "残疾人总数" },
    "m-2856": { card: "stat-vision", label: "2856.5 万", note: "全国视障者" },
    "m-616": { card: "stat-share", label: "6.16%", note: "占总人口" },
    "m-4mm": { card: "standard", label: "4mm", note: "盲道凸起" },
    "m-4mm2": { card: "standard", label: "4mm", note: "脚下的路标" },
    "m-2550": { card: "standard", label: "25–50cm", note: "盲道宽度" },
    "m-750b": { card: "route", label: "750m", note: "21:47 → 22:19" },
    "m-12": { card: "route", label: "12 分钟", note: "妈妈陪着走" },
    "m-30": { card: "door", label: "30 分钟+", note: "她一个人走" },
    "m-door": { card: "door", label: "推开门", note: "小酒馆到了" },
  };
  const THREE_CARD = Object.fromEntries(Object.entries(THREE_META).map(([k, v]) => [k, v.card]));
  const THREE_LABEL = Object.fromEntries(Object.entries(THREE_META).map(([k, v]) => [k, v.label]));

  /* 3D-only object observations: never reuse the AI article copy */
  const THREE_TEXT = {
    bike: ["共享单车", "车轮与车把", "车把横在盲道上方，杖尖先碰到的不是砖，是车轮。"],
    car: ["机动车", "车尾压住提示砖", "车尾压在提示砖上。倒车雷达响的时候，她只能先停住。"],
    manhole: ["井盖", "边缘低一截", "井盖边缘比砖低一截，雨后积水，杖尖会突然滑一下。"],
    pole: ["路桩", "从路中间长出来", "路桩从盲道中间长出来，像一枚不该出现的标点。"],
    pile: ["临时堆放", "纸箱占半条路", "纸箱占了半条路。绕过去，就离开了盲道。"],
    broken: ["断头盲道", "砖在这里停住", "砖在这里停住，前面是车流和路缘石。"],
    glass: ["玻璃碎片", "红光落在湿地", "红光落在湿地上。碎掉的不只是玻璃，还有她今晚的方向感。"],
    repair: ["修复后的盲道", "新砖接上断口", "新砖把断口接上，杖尖的声音重新变直。"],
    "m-750": ["门锁", "出门前摸到的金属边", "她每天出门前，先摸到这道金属边，再展开盲杖。"],
    "m-28k": ["湿砖", "雨把砖缝填满", "雨把砖缝填满，盲杖落下去，声音比平时闷。"],
    "m-8591": ["路口", "车流声先到", "路口先传来车流声，盲道要再走几步才到。"],
    "m-2856": ["店招", "霓虹落在水洼里", "霓虹落在水洼里，方向被拉得很长。"],
    "m-616": ["水洼", "杖尖先探深度", "她一脚踩空之前，杖尖先探到了水洼的深度。"],
    "m-4mm": ["盲道砖", "4mm 的凸起被磨钝", "4mm 的凸起被雨水磨钝，脚底要更用力才认得出。"],
    "m-4mm2": ["条状砖", "方向还在", "条状砖还在，方向就还在。"],
    "m-2550": ["圆点砖", "前面要转弯", "圆点砖提醒她：前面要转弯。"],
    "m-750b": ["酒馆门", "门缝漏出暖光", "门缝里漏出一段暖光，雨声被挡在门外。"],
    "m-12": ["霓虹", "另一条路", "招牌在雨里晃，像另一条不该走的路。"],
    "m-30": ["雨棚", "滴水盖过杖尖", "雨棚边缘滴水，声音盖过了杖尖。"],
    "m-door": ["门把", "750 米结束", "她摸到门把，750 米才真正结束。"],
  };
  for (const [id, [label, note, text]] of Object.entries(THREE_TEXT)) {
    if (THREE_META[id]) {
      THREE_META[id].card = "3d-" + id;
      THREE_META[id].label = label;
      THREE_META[id].note = note;
    }
    CARDS["3d-" + id] = C("第一人称 · 3D 场景", label, `<p>${escSrc(text)}</p><p class="src">${escSrc(note)}</p>`, "", "3D 场景观察 · RAEC 2025");
  }

  function maxScroll() { return Math.max(0, document.documentElement.scrollHeight - H); }

  function startIntro() {
    if (started) return;
    started = true;
    if (el.intro) {
      el.intro.classList.add("is-off");
      setTimeout(() => { el.intro.style.display = "none"; }, 750);
    }
    document.body.style.overflow = "";
    document.body.classList.add("story-ready");
    targetY = 0;
    window.scrollTo(0, 0);
    armAudio();
    const params = new URLSearchParams(location.search);
    const hasGatePreview = params.get("gate");
    const hasActPreview = params.get("act");
    if (hasActPreview) {
      setTimeout(() => {
        const act = sections.find((x) => x.id === hasActPreview);
        if (act && !activeGate) startAutoAct(act);
      }, 900);
    } else if (!hasGatePreview) {
      setTimeout(() => { if (!activeGate && started) startAutoAct(sections[0]); }, 900);
    }
    dirty = true;
  }

  function pendingGate(y) {
    const idx = findScene(y);
    const s = sections[idx];
    if (!s || s.gateY == null || gateCompleted.has(s.id)) return null;
    return y >= s.gateY - 2 ? s : null;
  }

  function enterGate(s) {
    if (activeGate || gateCompleted.has(s.id) || !s.three) return;
    autoActive = null;
    autoPaused = true;
    hideNodeUI();
    hideWalkPanel();
    setAutoHint("");
    activeGate = s;
    s.phase = "walking";
    s.walkP = s.three.from;
    s.exiting = false;
    gateSeenIds = new Set();
    gateSnapshot = null;
    gateSeen = false;
    targetY = s.gateY;
    window.scrollTo(0, s.gateY);
    document.body.style.overflow = "hidden";
    el.sceneGate.classList.add("is-on");
    document.body.classList.add("gate-active");
    el.gateContinue.disabled = true;
    el.gateContinue.classList.remove("is-hold");
    el.gateContinue.textContent = "查看全部光点后解锁";
    el.gateContinue.style.setProperty("--p", 0);
    if (el.gateProgress) el.gateProgress.textContent = `0 / ${s.three.ids.length}`;
    panelClosed = true;
    panelKey = s.id;
    buildPanel(s);
    hidePanel();
    el.panelOpen.classList.add("is-on");
    el.panelOpen.textContent = `本幕光点 · 0/${s.three.ids.length}`;
    ensureSeq(s.seq);
    start3DGate(s);
    el.walkPanel.classList.add("is-on");
    updateWalkUI();
    updateGateStatus();
    playFx("whoosh");
    dirty = true;
  }

  function markGateSeen(id) {
    if (!activeGate || activeGate.phase !== "walking") return;
    if (!activeGate.three.ids.includes(id) || gateSeenIds.has(id)) return;
    gateSeenIds.add(id);
    const sp = threeSpots.find((s) => s.id === id);
    if (sp) sp.el.classList.add("is-seen");
    updateGateChecklist();
    updateGateStatus();
    dirty = true;
  }

  function updateGateStatus() {
    if (!activeGate) return;
    const req = requiredItems(activeGate);
    const n = gateSeenIds.size;
    const all = n >= req.length;
    if (el.gateProgress) el.gateProgress.textContent = `${n} / ${req.length}`;
    el.panelOpen.textContent = `本幕光点 · ${n}/${req.length}`;
    if (activeGate.phase === "walking") {
      el.gateText.textContent = all
        ? "全部光点已查看 · 继续往下滑，穿过碎镜。"
        : `按住右侧「前进」走近 · 点开画面里的光点（${n}/${req.length}）`;
      el.gateContinue.disabled = !all;
      el.gateContinue.textContent = all ? "继续往下滑" : "查看全部光点后解锁";
      if (all) unlockGate();
    } else {
      el.gateText.textContent = "全部光点已查看 · 长按进入下一幕。";
      el.gateContinue.disabled = true;
      el.gateContinue.textContent = "长按进入下一幕";
    }
  }

  function setAdvanceProgress(v) {
    advanceP = Math.max(0, Math.min(1, v));
    if (el.advanceFill) el.advanceFill.style.strokeDashoffset = String(327 * (1 - advanceP));
  }
  function showAdvanceHold(label, sub, cb) {
    advanceCb = cb || null;
    advanceStart = 0;
    advanceP = 0;
    setAdvanceProgress(0);
    if (el.advanceLabel) el.advanceLabel.textContent = label || "长按 · 进入下一幕";
    if (el.advanceSub) el.advanceSub.textContent = sub || "把这一步走完";
    el.advanceHold.classList.add("is-on");
    el.advanceHold.setAttribute("aria-hidden", "false");
  }
  function hideAdvanceHold() {
    if (advanceRAF) cancelAnimationFrame(advanceRAF);
    advanceRAF = 0;
    advanceStart = 0;
    advanceCb = null;
    el.advanceHold.classList.remove("is-on");
    el.advanceHold.setAttribute("aria-hidden", "true");
    setAdvanceProgress(0);
  }
  function startAdvanceHold(e) {
    if (e) e.preventDefault();
    if (!advanceCb || advanceRAF) return;
    advanceStart = performance.now();
    const tick = () => {
      if (!advanceCb) return;
      const t = Math.min(1, (performance.now() - advanceStart) / 1500);
      setAdvanceProgress(t);
      if (t >= 1) {
        const cb = advanceCb;
        advanceCb = null;
        advanceRAF = 0;
        hideAdvanceHold();
        cb();
        return;
      }
      advanceRAF = requestAnimationFrame(tick);
    };
    advanceRAF = requestAnimationFrame(tick);
  }
  function cancelAdvanceHold() {
    if (!advanceRAF) return;
    cancelAnimationFrame(advanceRAF);
    advanceRAF = 0;
    advanceStart = 0;
    if (advanceCb) setAdvanceProgress(0);
  }

  function advanceFromGate(s) {
    const idx = sections.findIndex((x) => x.id === s.id);
    const nxt = sections[idx + 1];
    finishGate(s, true);
    if (!nxt || nxt.kind === "map") return;
    const top = nxt.top + (nxt.seam ? nxt.seam * H / 100 : 0) + 2;
    window.scrollTo(0, top);
    targetY = top;
    if (nxt.kind === "seq") setAutoHint("");
    dirty = true;
  }

  function unlockGate() {
    if (!activeGate || activeGate.phase !== "walking") return;
    const s = activeGate;
    s.phase = "ready";
    gateSeen = true;
    gateCompleted.add(s.id);
    hideWalkPanel();
    document.body.style.overflow = "hidden";
    targetY = s.gateY;
    updateGateStatus();
    const nidx = sections.findIndex((x) => x.id === s.id);
    const nxtGate = sections[nidx + 1];
    showAdvanceHold(nxtGate && nxtGate.kind === "map" ? "长按 · 进入六个现场" : "长按 · 进入下一幕", "所有光点已查看", () => advanceFromGate(s));
    playFx("hold-button");
    dirty = true;
  }

  function nextActImage(s) {
    const idx = sections.findIndex((x) => x.id === s.id);
    const nxt = sections[idx + 1];
    if (!nxt) return null;
    if (nxt.kind === "seq") {
      ensureSeq(nxt.seq);
      return loadedImage(seqCache.get(nxt.seq), 0);
    }
    if (nxt.kind === "map") return el.mapImage;
    return null;
  }

  function startGateExit(s) {
    if (s.exiting) return;
    s.exiting = true;
    hideWalkPanel();
    hideNodeUI();
    hidePanel();
    el.sceneGate.classList.remove("is-on");
    document.body.classList.remove("gate-active");
    stop3D();
    dirty = true;
  }

  function finishGate(s, jump = false) {
    if (!s) return;
    hideAdvanceHold();
    gateCompleted.add(s.id);
    activeGate = null;
    gateSeen = false;
    gateSeenIds.clear();
    gateSnapshot = null;
    s.phase = null;
    s.exiting = false;
    s.snapshot = null;
    el.sceneGate.classList.remove("is-on");
    document.body.classList.remove("gate-active");
    el.gateContinue.style.setProperty("--p", 0);
    el.hotspots.querySelectorAll(".hotspot").forEach((h) => h.classList.remove("is-on"));
    hidePanel();
    hideWalkPanel();
    stop3D();
    hideShardLabels();
    document.body.style.overflow = "";
    targetY = scrollY;
    lastSeamKey = "";
    playFx("whoosh");
    const idx = sections.findIndex((x) => x.id === s.id);
    const nxt = sections[idx + 1];
    if (jump && (!nxt || nxt.kind === "map" || s.id === "S09")) {
      showZeroMap();
    } else if (jump && nxt) {
      if (nxt.kind === "map") {
        showZeroMap();
      } else {
        const top = nxt.top + (nxt.seam ? nxt.seam * H / 100 : 0) + 2;
        window.scrollTo(0, top);
        targetY = top;
        if (nxt.kind === "seq") setTimeout(() => { if (started && !activeGate) startAutoAct(nxt, { fromY: top }); }, 260);
      }
      dirty = true;
    } else if (nxt && nxt.kind === "seq") {
      setTimeout(() => { if (!activeGate && started) startAutoAct(nxt); }, 320);
    }
    dirty = true;
  }

  function buildShardLabels(s) {
    hideShardLabels();
    const labels = s.shardLabels || requiredItems(s).map((r) => r.label);
    const req = requiredItems(s);
    const spots = [
      [0.23, 0.28, -9, -0.06],
      [0.43, 0.6, 7, 0.04],
      [0.66, 0.3, -6, -0.03],
      [0.75, 0.68, 10, 0.05],
      [0.34, 0.78, 4, 0.02],
    ];
    const used = new Set();
    for (let i = 0; i < Math.min(labels.length, 5); i++) {
      let item = req[i % req.length];
      if (!item) continue;
      let guard = 0;
      while (used.has(item.card) && guard++ < req.length) item = req[(i + guard) % req.length];
      used.add(item.card);
      const [x, y, rot, dy] = spots[i % spots.length];
      const b = document.createElement("button");
      b.type = "button";
      b.className = "shard-label";
      b.dataset.card = item.card;
      b.style.left = `${x * 100}%`;
      b.style.top = `${y * 100}%`;
      b.style.setProperty("--rot", `${rot}deg`);
      b.style.setProperty("--dy", `${dy * 100}px`);
      b.innerHTML = `<span>${labels[i]}</span><small>点开</small>`;
      b.addEventListener("click", (e) => { e.stopPropagation(); openCard(item.card); });
      el.shardLabels.appendChild(b);
      shardLabelEls.push(b);
    }
    el.shardLabels.classList.add("is-on");
  }
  function updateShardLabels(p) {
    for (const b of shardLabelEls) {
      const op = smoothstep(0.06, 0.2, p) * (1 - smoothstep(0.66, 0.92, p));
      b.style.opacity = op.toFixed(3);
      b.style.transform = `translate(-50%,-50%) translateY(${(-10 + p * 92)}px) rotate(var(--rot))`;
      b.style.pointerEvents = op > 0.35 ? "auto" : "none";
    }
  }
  function hideShardLabels() {
    el.shardLabels.classList.remove("is-on");
    el.shardLabels.innerHTML = "";
    shardLabelEls = [];
  }

  /* 3D film behind scene gates */
  function setupFilm3D() {
    const f = window.__BWFilm;
    if (!f || !f.canvas) { setTimeout(setupFilm3D, 400); return; }
    if (f.canvas.parentNode !== el.film) el.film.insertBefore(f.canvas, el.frame);
    f.canvas.style.display = "none";
    f.setActive(false);
  }
  function start3DGate(s) {
    const f = window.__BWFilm;
        if (!f) {
      setTimeout(() => { if (activeGate === s) start3DGate(s); }, 260);
      return;
    }
    if (f.canvas.parentNode !== el.film) el.film.insertBefore(f.canvas, el.frame);
    f.canvas.style.display = "block";
    f.setActive(true);
    f.setStage(s.three.stage);
    f.setProgress(s.walkP ?? s.three.from);
    if (f.setFocus) f.setFocus(s.three.ids);
    el.film.classList.add("is-3d");
    el.frame.style.visibility = "hidden";
    el.hotspots.querySelectorAll(".hotspot").forEach((h) => h.classList.remove("is-on"));
    build3DSpots(s);
    updateWalkUI();
    shardCtx.setTransform(dpr, 0, 0, dpr, 0, 0);
    shardCtx.clearRect(0, 0, W, H);
  }
  function stop3D() {
    if (shatterRAF) { cancelAnimationFrame(shatterRAF); shatterRAF = 0; }
    const f = window.__BWFilm;
    if (f) {
      f.setActive(false);
      f.canvas.style.display = "none";
      if (f.setFocus) f.setFocus([]);
    }
    el.film.classList.remove("is-3d");
    el.frame.style.visibility = "";
    el.threeHotspots.innerHTML = "";
    threeSpots = [];
    shardCtx.setTransform(dpr, 0, 0, dpr, 0, 0);
    shardCtx.clearRect(0, 0, W, H);
  }
  function build3DSpots(s) {
    el.threeHotspots.innerHTML = "";
    threeSpots = [];
    s.three.ids.forEach((id, i) => {
      const meta = THREE_META[id];
      if (!meta) return;
      const b = document.createElement("button");
      b.type = "button";
      b.className = "hotspot is-on";
      b.dataset.id = id;
      if (gateSeenIds.has(id)) b.classList.add("is-seen");
      b.innerHTML = `<span class="ring"><i>${String(i + 1).padStart(2, "0")}</i></span><span class="lbl">${meta.label}${meta.note ? " · " + meta.note : ""}</span>`;
      b.addEventListener("click", () => openCard(meta.card, id));
      el.threeHotspots.appendChild(b);
      threeSpots.push({ id, el: b });
    });
    update3DSpots();
  }
  function update3DSpots() {
    if (!activeGate || !activeGate.three || !window.__BWFilm) return;
    const f = window.__BWFilm;
    const fn = f.getScreenPositions || f.getObstacleScreenPositions;
    if (typeof fn !== "function") return;
    const pos = fn.call(f, activeGate.three.ids) || [];
    const map = new Map(pos.map((p) => [p.id, p]));
    for (const sp of threeSpots) {
      const p = map.get(sp.id);
      if (!p || !p.onScreen) { sp.el.style.display = "none"; continue; }
      sp.el.style.display = "";
      sp.el.style.left = (p.x * innerWidth) + "px";
      sp.el.style.top = (p.y * innerHeight) + "px";
    }
  }
  function drawShardsOnly(fromImg, p, count, seed, fx = 0.5, fy = 0.5, labels = []) {
    shardCtx.setTransform(dpr, 0, 0, dpr, 0, 0);
    shardCtx.clearRect(0, 0, W, H);
    if (!fromImg) return;
    if (p >= 0.995) return;
    const shards = buildShards(count, seed, fx, fy);
    if (p < 0.1) { drawCover(shardCtx, fromImg); return; }
    let labelIndex = 0;
    for (let si = 0; si < shards.length; si++) {
      const s = shards[si];
      const local = clamp01((p - 0.1 - s.delay) / 0.55);
      if (local >= 1) continue;
      const e = easeOutCubic(local);
      const alpha = 1 - smoothstep(0.62, 1, local);
      if (alpha < 0.01) continue;
      const tx = s.cx + s.ux * s.drift * s.depth * e;
      const ty = s.cy + s.uy * s.drift * s.depth * e + H * s.fall * e * e;
      const sc = 1 + (s.scl - 1) * e;
      shardCtx.save();
      shardCtx.translate(tx, ty);
      shardCtx.rotate(s.rot * e);
      shardCtx.scale(sc, sc);
      shardCtx.translate(-s.cx, -s.cy);
      shardCtx.clip(s.path);
      shardCtx.globalAlpha = alpha;
      drawCover(shardCtx, fromImg);
      shardCtx.strokeStyle = "rgba(255,226,198,0.65)";
      shardCtx.lineWidth = 1.4 / sc;
      shardCtx.globalAlpha = alpha * 0.5;
      shardCtx.stroke(s.path);
      if (labels.length && si % 4 === 0) {
        shardCtx.globalAlpha = alpha * 0.9;
        shardCtx.fillStyle = "rgba(255,243,220,.92)";
        shardCtx.font = `700 ${Math.round(30 + s.depth * 20)}px "Songti SC","Noto Serif SC",serif`;
        shardCtx.textAlign = "center";
        shardCtx.textBaseline = "middle";
        shardCtx.fillText(labels[labelIndex++ % labels.length], s.cx, s.cy);
      }
      shardCtx.restore();
    }
    shardCtx.globalAlpha = 1;
  }
  function shatterTo3D(s) {
    if (shatterRAF) cancelAnimationFrame(shatterRAF);
    const rec = seqCache.get(s.seq);
    const fromImg = loadedImage(rec, (SEQ_COUNTS[s.seq] || 1) - 1);
    if (!fromImg) return;
    const start = performance.now();
    const step = () => {
      const t = Math.min(1, (performance.now() - start) / 850);
      drawShardsOnly(fromImg, t, s.shards || 32, (s.id.charCodeAt(1) || 7) * 71, 0.5, 0.5, s.shardLabels || []);
      if (t < 1 && activeGate) shatterRAF = requestAnimationFrame(step);
      else { shatterRAF = 0; shardCtx.setTransform(dpr, 0, 0, dpr, 0, 0); shardCtx.clearRect(0, 0, W, H); }
    };
    shatterRAF = requestAnimationFrame(step);
  }

  /* ------------------------------------------------------------ cursor / parallax */
  function initCursor() {
    if (!el.cursor || !el.cursorRing) return;
    document.documentElement.classList.add("has-cursor");
    const hoverSel = "button,a,.hotspot,.map-pin,.chip,.panel-fig,.panel-link,.shard-label";
    addEventListener("pointermove", (e) => {
      cursorTX = e.clientX;
      cursorTY = e.clientY;
      mouseX = e.clientX / Math.max(1, innerWidth);
      mouseY = e.clientY / Math.max(1, innerHeight);
      const over = e.target && e.target.closest && e.target.closest(hoverSel);
      el.cursor.classList.toggle("is-hover", !!over);
      el.cursorRing.classList.toggle("is-hover", !!over);
    }, { passive: true });
    addEventListener("pointerdown", () => {
      el.cursor.classList.add("is-down");
      el.cursorRing.classList.add("is-down");
    });
    addEventListener("pointerup", () => {
      el.cursor.classList.remove("is-down");
      el.cursorRing.classList.remove("is-down");
    });
    const tick = () => {
      cursorX += (cursorTX - cursorX) * 0.34;
      cursorY += (cursorTY - cursorY) * 0.34;
      viewX += (mouseX - viewX) * 0.045;
      viewY += (mouseY - viewY) * 0.045;
      el.cursor.style.transform = `translate3d(${cursorX}px,${cursorY}px,0)`;
      el.cursorRing.style.transform = `translate3d(${cursorX}px,${cursorY}px,0)`;
      document.documentElement.style.setProperty("--mx", ((viewX - 0.5) * 2).toFixed(4));
      document.documentElement.style.setProperty("--my", ((viewY - 0.5) * 2).toFixed(4));
      requestAnimationFrame(tick);
    };
    tick();
  }

  window.__BWGateState = () => activeGate ? {
    id: activeGate.id, phase: activeGate.phase, gateY: activeGate.gateY,
    scrollY, exiting: !!activeGate.exiting, seen: gateSeenIds.size,
  } : null;

  window.__BWData = { SCENES, CARDS };

  window.__BWAutoState = () => ({
    active: autoActive ? autoActive.id : null,
    paused: autoPaused,
    node: activeNode ? activeNode.title : null,
    seen: nodeSeen.size,
    scrollY,
  });

  /* ------------------------------------------------------------ AI autoplay + nodes */
  function aiTopOf(s) { return s.top + (s.seam ? s.seam * H / 100 : 0); }
  function aiEndOf(s) { return s.gateY != null ? s.gateY : s.top + s.px; }
  function nodeYOf(s, node) { return aiTopOf(s) + node.at * (aiEndOf(s) - aiTopOf(s)); }

  function setAutoHint(text) {
    el.hint.textContent = text || "";
    el.hint.style.opacity = text ? "1" : "0";
  }

  function hideNodeUI() {
    if (nodeFinishTimer) { clearTimeout(nodeFinishTimer); nodeFinishTimer = 0; }
    el.nodePanel.classList.remove("is-on");
    document.body.classList.remove("node-active");
    el.hotspots.innerHTML = "";
    nodeSeen = new Set();
  }

  function buildNodeHotspots(node) {
    el.hotspots.innerHTML = "";
    node.cards.forEach((c, i) => {
      const b = document.createElement("button");
      b.type = "button";
      b.className = "hotspot is-on";
      b.dataset.nodeCard = c.card;
      b.style.left = (c.x * 100) + "%";
      b.style.top = (c.y * 100) + "%";
      if (nodeSeen.has(c.card)) b.classList.add("is-seen");
      b.innerHTML = `<span class="ring"><i>${String(i + 1).padStart(2, "0")}</i></span><span class="lbl">${c.label}</span>`;
      b.addEventListener("click", () => openCard(c.card));
      el.hotspots.appendChild(b);
    });
  }

  function updateNodeUI() {
    if (!activeNode) return;
    const req = activeNode.cards.map((c) => c.card);
    const n = nodeSeen.size;
    if (el.nodeCount) el.nodeCount.textContent = `${n} / ${req.length}`;
    el.nodeCards.querySelectorAll("[data-card]").forEach((b) => {
      b.classList.toggle("is-seen", nodeSeen.has(b.dataset.card));
    });
    el.hotspots.querySelectorAll("[data-node-card]").forEach((b) => {
      b.classList.toggle("is-seen", nodeSeen.has(b.dataset.nodeCard));
    });
    if (n >= req.length) {
      el.hint.textContent = "全部点开 · 正在继续播放…";
      el.hint.style.opacity = "1";
      if (nodeFinishTimer) clearTimeout(nodeFinishTimer);
      const node = activeNode;
      nodeFinishTimer = setTimeout(() => {
        if (activeNode !== node) return;
        hideNodeUI();
        activeNode = null;
        autoNodeIdx++;
        autoPaused = false;
        startNextAutoSegment();
      }, 760);
    } else {
      el.hint.textContent = `请点开画面里的光点（${n}/${req.length}）`;
      el.hint.style.opacity = "1";
    }
  }

  function markNodeSeen(cardId) {
    if (!activeNode) return;
    if (!activeNode.cards.some((c) => c.card === cardId)) return;
    if (nodeSeen.has(cardId)) return;
    nodeSeen.add(cardId);
    updateNodeUI();
  }

  function openNode(s, node) {
    autoPaused = true;
    activeNode = node;
    nodeSeen = new Set();
    document.body.classList.add("node-active");
    el.nodeKicker.textContent = node.kicker || s.label || "";
    el.nodeTitle.textContent = node.title || "";
    el.nodeText.textContent = node.text || "";
    el.nodeCards.innerHTML = node.cards.map((c) => {
      const d = CARDS[c.card] || {};
      const thumb = d.img
        ? `<img src="${IMG + d.img}" alt="" loading="lazy">`
        : `<span class="node-noimg">${(CHIP_META[c.card] || ["数据", ""])[1] || "数据"}</span>`;
      return `<button class="node-card" type="button" data-card="${c.card}">${thumb}<span class="node-card-txt"><b>${c.label}</b><small>${d.kicker || ""}</small></span></button>`;
    }).join("");
    el.nodeCards.querySelectorAll("[data-card]").forEach((b) => {
      b.addEventListener("click", () => openCard(b.dataset.card));
    });
    el.nodePanel.classList.add("is-on");
    buildNodeHotspots(node);
    updateNodeUI();
    dirty = true;
  }

  function startNextAutoSegment() {
    if (!autoActive) return;
    const s = autoActive;
    const nodes = s.aiNodes || [];
    let endY;
    if (autoNodeIdx < nodes.length) endY = nodeYOf(s, nodes[autoNodeIdx]);
    else endY = aiEndOf(s);
    autoSegEnd = endY;
    const dist = Math.max(0, endY - scrollY);
    const dur = Math.max(1.6, Math.min(5.6, dist / 260));
    autoStartY = scrollY;
    autoStartTime = performance.now();
    autoSpeed = dist / dur;
    autoPaused = false;
    if (dist <= 2) {
      autoPaused = true;
      onAutoArrive();
    } else {
      setAutoHint("自动播放中 · 遇到节点会停下");
    }
    dirty = true;
  }

  function onAutoArrive() {
    const s = autoActive;
    if (!s) return;
    if (autoPendingNext) {
      const next = autoPendingNext;
      autoPendingNext = null;
      startAutoAct(next);
      return;
    }
    const nodes = s.aiNodes || [];
    if (autoNodeIdx < nodes.length) {
      openNode(s, nodes[autoNodeIdx]);
      return;
    }
    if (s.gateY != null) {
      const gate = s;
      autoActive = null;
      autoPaused = true;
      hideNodeUI();
      enterGate(gate);
      return;
    }
    const idx = sections.findIndex((x) => x.id === s.id);
    const next = sections[idx + 1];
    if (next && next.kind === "seq") {
      autoPendingNext = next;
      autoSegEnd = aiTopOf(next) + 3;
      autoStartY = scrollY;
      autoStartTime = performance.now();
      const dist = Math.max(0, autoSegEnd - scrollY);
      autoSpeed = dist / Math.max(1.2, Math.min(2.4, dist / 320));
      autoPaused = false;
      setAutoHint("正在进入下一幕…");
      dirty = true;
    } else {
      autoActive = null;
      autoPaused = true;
      document.body.style.overflow = "";
      setAutoHint("");
    }
  }

  function autoTick(now) {
    if (!autoActive || autoPaused) return;
    if (modalOpen || articleOpen) { autoStartTime = now; autoStartY = scrollY; return; }
    let t = (now - autoStartTime) / 1000;
    if (t > 8) { autoStartTime = now; autoStartY = scrollY; t = 0; }
    let y = autoStartY + autoSpeed * t;
    if (y >= autoSegEnd) {
      y = autoSegEnd;
      window.scrollTo(0, y);
      targetY = y;
      autoPaused = true;
      dirty = true;
      onAutoArrive();
      return;
    }
    window.scrollTo(0, y);
    targetY = y;
    dirty = true;
  }

  function startAutoAct(s, opts = {}) {
    if (!s || s.kind !== "seq" || activeGate) return;
    if (autoActive && autoActive !== s) hideNodeUI();
    autoActive = s;
    autoPaused = false;
    autoNodeIdx = 0;
    activeNode = null;
    autoPendingNext = null;
    nodeSeen = new Set();
    playedActs.add(s.id);
    hideNodeUI();
    hidePanel();
    hideShardLabels();
    el.walkPanel.classList.remove("is-on");
    document.body.style.overflow = "hidden";
    const startY = opts.fromY != null ? opts.fromY : aiTopOf(s);
    targetY = startY;
    window.scrollTo(0, startY);
    setAutoHint("自动播放中 · 遇到节点会停下");
    dirty = true;
    startNextAutoSegment();
  }

  function hideWalkPanel() {
    el.walkPanel.classList.remove("is-on");
    walkHold = 0;
  }
  function updateWalkUI() {
    if (!activeGate || !activeGate.three) return;
    const cfg = activeGate.three;
    const p = Math.max(0, Math.min(1, (activeGate.walkP - cfg.from) / Math.max(0.0001, cfg.to - cfg.from)));
    if (el.walkFill) el.walkFill.style.height = (p * 100) + "%";
    if (el.walkKnob) el.walkKnob.style.bottom = (p * 100) + "%";
    if (el.walkPct) el.walkPct.textContent = Math.round(p * 100) + "%";
  }
  function startWalk(dir) {
    if (!activeGate || activeGate.phase !== "walking") return;
    walkHold = dir;
    if (walkRAF) return;
    const tick = () => {
      if (!walkHold || !activeGate || activeGate.phase !== "walking") { walkRAF = 0; return; }
      const cfg = activeGate.three;
      activeGate.walkP = Math.max(cfg.from, Math.min(cfg.to, activeGate.walkP + walkHold * 0.0035));
      const f = window.__BWFilm;
      if (f) { f.setProgress(activeGate.walkP); update3DSpots(); }
      updateWalkUI();
      dirty = true;
      walkRAF = requestAnimationFrame(tick);
    };
    walkRAF = requestAnimationFrame(tick);
  }
  function stopWalk() {
    walkHold = 0;
    if (walkRAF) cancelAnimationFrame(walkRAF);
    walkRAF = 0;
  }

  function buildChapterNav() {
    if (!el.chapterNav) return;
    el.chapterNav.innerHTML = SCENES.map((s) => {
      const label = s.kind === "map" ? "地图" : (s.label || "").split(" · ")[0];
      return `<button class="chapter-jump" type="button" data-id="${s.id}">${label}</button>`;
    }).join("") + `<button class="chapter-jump" type="button" data-id="S10">地图</button>`;
    el.chapterNav.querySelectorAll(".chapter-jump").forEach((b) => {
      b.addEventListener("click", () => jumpToScene(b.dataset.id));
    });
  }
  function updateChapterNav(id) {
    if (!el.chapterNav) return;
    el.chapterNav.querySelectorAll(".chapter-jump").forEach((b) => {
      b.classList.toggle("is-on", b.dataset.id === id);
    });
  }
  function jumpToScene(id) {
    if (!started) return;
    if (id === "S10") { showZeroMap(); return; }
    const s = sections.find((x) => x.id === id);
    if (!s) return;
    if (articleMode) exitArticle();
    if (zeroMapWrap && zeroMapWrap.classList.contains("is-on")) hideZeroMap();
    if (activeGate) {
      activeGate = null;
      gateSeen = false;
      gateSeenIds.clear();
      el.sceneGate.classList.remove("is-on");
      document.body.classList.remove("gate-active");
    }
    autoActive = null;
    autoPaused = true;
    hideNodeUI();
    hideWalkPanel();
    hidePanel();
    hideAdvanceHold();
    stop3D();
    document.body.style.overflow = "";
    const top = s.top + (s.seam ? s.seam * H / 100 : 0) + 2;
    targetY = top;
    window.scrollTo(0, top);
    updateChapterNav(id);
    if (s.kind === "seq") setTimeout(() => { if (started && !activeGate) startAutoAct(s, { fromY: top }); }, 140);
    dirty = true;
  }

  /* ------------------------------------------------------------ boot */
  history.scrollRestoration = "manual";
  fetch("./assets/story/full-story.html")
    .then((r) => r.text())
    .then((html) => {
      if (el.fullStory) {
        el.fullStory.innerHTML = html;
        const back = document.createElement("button");
        back.className = "story-back";
        back.type = "button";
        back.textContent = "← 回到武汉地图";
        back.addEventListener("click", () => {
          exitArticle();
          showZeroMap();
        });
        el.fullStory.prepend(back);
        measure();
      }
    })
    .catch(() => {
      if (el.fullStory) el.fullStory.innerHTML = '<div class="story-head"><div class="story-kicker">完整报道</div><h1>脚下有路，<em>为何难行？</em></h1><p class="story-lead">完整文字版加载失败，请刷新页面重试。</p></div>';
    });
  buildSections();
  measure();
  resize();
  ensureSeq("00");
  applyMapTransform();
  window.scrollTo(0, 0);
  targetY = 0;
  document.body.style.overflow = "hidden";
  setupFilm3D();
  initCursor();
  buildChapterNav();
  const previewGate = new URLSearchParams(location.search).get("gate");
  const openingEl = document.querySelector("#opening");
  const zeroOpeningWrap = document.querySelector("#zero-opening-wrap");
  const zeroOpeningFrame = document.querySelector("#zero-opening");
  const zeroMapWrap = document.querySelector("#zero-map-wrap");
  const zeroMapFrame = document.querySelector("#zero-map");
  let mapReady = false;
  function hideOpening() {
    if (!openingEl) return;
    openingEl.classList.add("is-off");
    setTimeout(() => { openingEl.style.display = "none"; }, 900);
  }
  function showZeroOpening() {
    if (!zeroOpeningWrap || !zeroOpeningFrame) return;
    if (zeroMapWrap) {
      zeroMapWrap.classList.remove("is-on");
      zeroMapWrap.style.display = "none";
    }
    if (!zeroOpeningFrame.getAttribute("src")) zeroOpeningFrame.src = "./opening-zero.html";
    zeroOpeningWrap.style.display = "block";
    zeroOpeningWrap.classList.add("is-on");
    zeroOpeningWrap.classList.remove("is-off");
    zeroOpeningWrap.classList.remove("is-stage3");
    setTimeout(() => { if (zeroOpeningWrap.classList.contains("is-on")) zeroOpeningWrap.classList.add("is-stage3"); }, 8000);
    const ping = () => { try { zeroOpeningFrame.contentWindow.postMessage({ type: "bw:start-opening" }, "*"); } catch (_) {} };
    ping();
    let tries = 0;
    const iv = setInterval(() => {
      if (!zeroOpeningWrap.classList.contains("is-on")) { clearInterval(iv); return; }
      ping();
      if (++tries > 20) clearInterval(iv);
    }, 250);
    document.body.style.overflow = "hidden";
  }
  function hideZeroOpening() {
    if (!zeroOpeningWrap) return;
    zeroOpeningWrap.classList.add("is-off");
    setTimeout(() => { zeroOpeningWrap.classList.remove("is-on"); zeroOpeningWrap.style.display = "none"; }, 850);
  }
  function preloadZeroMap() {
    if (zeroMapFrame && !zeroMapFrame.getAttribute("src")) zeroMapFrame.src = "./map-zero.html";
  }
  function preloadZeroOpening() {
    if (zeroOpeningFrame && !zeroOpeningFrame.getAttribute("src")) zeroOpeningFrame.src = "./opening-zero.html?defer=1";
  }
  function showZeroMap() {
    if (!zeroMapWrap || !zeroMapFrame) return;
    if (zeroOpeningWrap) {
      zeroOpeningWrap.classList.remove("is-on");
      zeroOpeningWrap.style.display = "none";
    }
    if (!zeroMapFrame.getAttribute("src")) zeroMapFrame.src = "./map-zero.html";
    zeroMapWrap.style.display = "block";
    zeroMapWrap.classList.add("is-on");
    zeroMapWrap.classList.remove("is-off");
    document.body.style.overflow = "hidden";
    autoActive = null;
    autoPaused = true;
    hideNodeUI();
    hideWalkPanel();
    hidePanel();
    stop3D();
  }
  function hideZeroMap() {
    if (!zeroMapWrap) return;
    zeroMapWrap.classList.remove("is-on");
    zeroMapWrap.classList.add("is-off");
    zeroMapWrap.style.display = "none";
  }
  const previewActNow = new URLSearchParams(location.search).get("act");
  const skipOpeningNow = new URLSearchParams(location.search).get("opening") === "skip";
  function startStory() {
    startIntro();
    if (previewGate) {
      setTimeout(() => {
        const s = sections.find((x) => x.id === previewGate);
        if (s && s.gateY != null) {
          targetY = s.gateY;
          window.scrollTo(0, s.gateY);
          enterGate(s);
        }
      }, 700);
    }
  }
  function beginAfterOpening() {
    hideOpening();
    if (skipOpeningNow || previewGate || previewActNow) { startStory(); return; }
    showZeroOpening();
  }
  window.addEventListener("bw:opening-done", beginAfterOpening, { once: true });
  window.addEventListener("message", (e) => {
    if (!e || !e.data) return;
    if (e.data.type === "bw:gesture") armAudio();
    if (e.data.type === "bw:opening-done") { hideZeroOpening(); startStory(); }
    if (e.data.type === "bw:opening-stage3" && zeroOpeningWrap) zeroOpeningWrap.classList.add("is-stage3");
    if (e.data.type === "bw:map-ready") mapReady = true;
    if (e.data.type === "bw:map-done") { hideZeroMap(); goFullStory(); }
  });
  const previewAct = new URLSearchParams(location.search).get("act");
  const skipOpening = new URLSearchParams(location.search).get("opening") === "skip";
  if (skipOpening || previewGate || previewAct) { setTimeout(startStory, 200); }
  else if (!openingEl) setTimeout(startStory, 200);
  if (!skipOpening && !previewGate && !previewAct) setTimeout(preloadZeroOpening, 1200);
  setTimeout(preloadZeroMap, 2600);
  setTimeout(() => {
    if (started) return;
    hideOpening();
    hideZeroOpening();
    startStory();
  }, 30000);

  addEventListener("wheel", (e) => {
    if (articleMode) return;
    if (!started || modalOpen || articleOpen || el.mapStage.classList.contains("is-on")) return;
    if (autoActive) { e.preventDefault(); return; }
    if (activeGate && activeGate.phase === "walking") {
      e.preventDefault();
      lastWheelAt = performance.now();
      const f = window.__BWFilm;
      const cfg = activeGate.three;
      const d = Math.max(-140, Math.min(140, e.deltaY));
      activeGate.walkP = Math.max(cfg.from, Math.min(cfg.to, activeGate.walkP + d * 0.00075));
      if (f) {
        f.setProgress(activeGate.walkP);
        update3DSpots();
      }
      updateWalkUI();
      dirty = true;
      return;
    }
    if (activeGate) { e.preventDefault(); return; }
    e.preventDefault();
    lastWheelAt = performance.now();
    const d = Math.max(-160, Math.min(160, e.deltaY));
    let next = Math.min(maxScroll(), Math.max(0, targetY + d));
    if (activeGate) next = Math.max(activeGate.gateY, next);
    const pg = pendingGate(next);
    if (pg && next > pg.gateY) next = pg.gateY;
    targetY = next;
  }, { passive: false });

  addEventListener("keydown", (e) => {
    if (!started || articleMode) return;
    if (autoActive) {
      if (["ArrowDown", "ArrowUp", "PageDown", "PageUp", " "].includes(e.key)) e.preventDefault();
      return;
    }
    if (activeGate) {
      if (activeGate.phase !== "walking") { e.preventDefault(); return; }
      if (["ArrowDown", "PageDown", " "].includes(e.key)) e.preventDefault();
      else if (["ArrowUp", "PageUp"].includes(e.key)) e.preventDefault();
      else return;
      const f = window.__BWFilm;
      const cfg = activeGate.three;
      const d = ["ArrowUp", "PageUp"].includes(e.key) ? -0.035 : 0.035;
      activeGate.walkP = Math.max(cfg.from, Math.min(cfg.to, activeGate.walkP + d));
      if (f) { f.setProgress(activeGate.walkP); update3DSpots(); }
      dirty = true;
      return;
    }
    if (["ArrowDown", "PageDown", " "].includes(e.key)) {
      e.preventDefault();
      targetY = Math.min(maxScroll(), targetY + 300);
      if (activeGate) targetY = Math.max(activeGate.gateY, targetY);
    } else if (["ArrowUp", "PageUp"].includes(e.key)) {
      e.preventDefault();
      targetY = Math.max(0, targetY - 300);
    }
  });

  el.gateContinue.addEventListener("click", () => {
    if (!activeGate || activeGate.phase !== "ready") return;
    targetY = Math.min(maxScroll(), targetY + Math.round(H * 0.14));
  });

  el.advanceRing.addEventListener("pointerdown", startAdvanceHold);
  addEventListener("pointerup", () => { if (advanceCb) cancelAdvanceHold(); });
  addEventListener("keydown", (e) => {
    if (!advanceCb) return;
    if (e.key === " " || e.key === "Enter") { e.preventDefault(); startAdvanceHold(e); }
  });
  addEventListener("keyup", (e) => {
    if (advanceCb && (e.key === " " || e.key === "Enter")) cancelAdvanceHold();
  });

  el.walkForward.addEventListener("pointerdown", (e) => { e.preventDefault(); startWalk(1); });
  el.walkBack.addEventListener("pointerdown", (e) => { e.preventDefault(); startWalk(-1); });
  el.walkForward.addEventListener("pointerup", stopWalk);
  el.walkBack.addEventListener("pointerup", stopWalk);
  el.walkForward.addEventListener("pointerleave", stopWalk);
  el.walkBack.addEventListener("pointerleave", stopWalk);
  addEventListener("pointerup", stopWalk);
  addEventListener("pointercancel", stopWalk);
  addEventListener("blur", stopWalk);

  function loop() {
    if (started && articleTop > 0 && !modalOpen && !articleOpen) {
      if (!articleMode && scrollY >= articleTop - 3) enterArticle();
      else if (articleMode && scrollY < articleTop - 3) exitArticle();
    }
    if (articleMode) { requestAnimationFrame(loop); return; }
    if (autoActive && !autoPaused && !modalOpen && !articleOpen) autoTick(performance.now());
    if (started && !autoActive && !activeGate && !modalOpen && !articleOpen && !el.mapStage.classList.contains("is-on")) {
      const dist = targetY - scrollY;
      if (Math.abs(dist) > 0.6) window.scrollTo(0, scrollY + dist * 0.18);
      if (!activeGate) {
        const pg = pendingGate(scrollY);
        if (pg) enterGate(pg);
      }
    }
    update3DSpots();
    if (dirty) {
      dirty = false;
      if (!modalOpen && !articleOpen) render();
    }
    requestAnimationFrame(loop);
  }
  requestAnimationFrame(loop);
})();
