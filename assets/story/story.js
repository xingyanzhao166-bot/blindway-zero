/* ============================================================
   盲道 × Zero — Chinese story layer
   - per-stage clickable data chips
   - rotating figure cards
   - full article behind the bottom CTA
   - six projected pins on the final map
   ============================================================ */
(() => {
  "use strict";

  const IMG = "./assets/story/images/";
  const STAGE_ORDER = ["stage1", "stage2", "stage3", "stage4", "stage5"];
  const CHAPTERS = {
    stage1: { num: "壹", title: "开场 · 750 米" },
    stage2: { num: "贰", title: "纸上规范" },
    stage3: { num: "叁", title: "脚下现实" },
    stage4: { num: "肆", title: "困局何在" },
    stage5: { num: "终", title: "破局之路" },
  };

  const CARDS = {
    "stat-blind": {
      kicker: "2023 · 中国残联",
      title: "8591.4 万",
      html: `<p>中国残疾人总数。这个数字约占总人口的 <b>6.16%</b>，其中视力障碍者约 <b>2856.5 万</b>。他们中的大多数人，每天都在使用同一条城市道路。</p>`,
      source: "中国残疾人联合会 · 2023 年数据",
    },
    "stat-vision": {
      kicker: "2023 · 中国残联",
      title: "2856.5 万",
      html: `<p>视力障碍人数。对许多视障者来说，盲道不是装饰，而是从家到地铁、从地铁到工作地点的唯一“导航”。</p>`,
      source: "中国残疾人联合会 · 2023 年数据",
    },
    "stat-share": {
      kicker: "2023 · 中国残联",
      title: "6.16%",
      html: `<p>残疾人占总人口比重。城市里每 16 个人中，就约有 1 位残障者；他们的出行需求，构成了盲道系统建设的基础。</p>`,
      source: "中国残疾人联合会 · 2023 年数据",
    },
    policy: {
      kicker: "图 1 · 规范的形成",
      title: "盲道写进了法律",
      img: "政策图.png",
      html: `<p>1989 年《方便残疾人使用的城市道路和建筑物设计规范（试行）》颁布；2023 年 9 月《中华人民共和国无障碍环境建设法》实施，明确任何单位和个人不得擅自改变无障碍设施用途，或非法占用、损坏无障碍设施。</p>`,
      source: "《无障碍环境建设法》· 2023",
    },
    standard: {
      kicker: "图 2 · 国家标准",
      title: "一条盲道应该长什么样",
      img: "盲道标准.png",
      html: `<p>2012 年实施的《无障碍设计规范》把盲道分为<b>行进盲道（条状）</b>与<b>提示盲道（圆点）</b>：砖纹凸起高度 4mm、宽度 25–50 厘米、连续铺设、防滑材质、中黄色对比色。</p><p>标准写得很细。问题在于，它有没有被完整地铺到脚下。</p>`,
      source: "《无障碍设计规范》GB50763-2012",
    },
    province: {
      kicker: "图 3 · 地方条例",
      title: "20 多个省区市的地方条例",
      img: "各个省份条例图.png",
      html: `<p>安徽、北京、福建、甘肃、广东、上海、重庆等超过 20 个省区市出台了无障碍环境建设与管理条例。福建配套了从设计、施工到排查的完整标准体系；上海把无障碍设计纳入施工图强制性审查；重庆则为山地地形制定了特色规则。</p>`,
      source: "各省无障碍环境建设条例",
    },
    morning: {
      kicker: "晨晨 · 视障歌手",
      title: "“大城市真好”",
      img: "实地图片1.jpg",
      html: `<p>“就是那个时候觉得大城市真好，连地铁里都有盲道，并且都这么清晰——小县城就没有。”</p><p>21 岁的晨晨是武汉 2.8 万视障者中的一员。从家到驻唱的酒馆约 750 米：妈妈陪着走 12 分钟，她独自拿着盲杖走，要半小时，甚至更久。</p>`,
      source: "RAEC 访谈 · 晨晨",
    },
    occupancy: {
      kicker: "调研 · 武汉六类区域",
      title: "36.4% 的盲道被物理占用",
      img: "占用物类型.png",
      html: `<p>在 340 条总记录中，122 条涉及物理占用：非机动车 63 条、临时堆放 52 条、机动车 37 条、井盖 30 条，另有摊贩 18 条、电动车 15 条。</p><p>占用不仅迫使视障者绕行，也在传递一个信号：盲道是可占的、无用的。</p>`,
      source: "RAEC 武汉实地调研 · 2025",
    },
    petition: {
      kicker: "信访 · 355 件",
      title: "每 2 条投诉，就有 1 条因为“被堵”",
      img: "fig_kcc6lag5.png",
      html: `<p>在收集到的 355 件信访案例中，单纯的物理占用有 158 件，占比 44.5%。从 2007 年北京“车辆占盲道”的投诉，到 2025 年北、上、渝、津四城累计 62 件记录，二十年间占用形式不断变化，盲道“被堵”的剧情却反复上演。</p>`,
      source: "355 条盲道信访记录 · 2007–2025",
    },
    system: {
      kicker: "图 8 · 系统性隐患",
      title: "有些盲道，本身也不可靠",
      img: "img_图7.png",
      html: `<p>355 条信访记录里，46 件指向设施破损，51 件涉及设计缺陷。也就是说，即便没有外来占用，有些盲道仍会把视障者导向台阶边缘、绿化带，甚至车流旁。</p><p>“有的时候盲道走着走着就断了，或者突然指向电线杆。”晨晨说。</p>`,
      source: "RAEC 信访数据分析 · 2025",
    },
    social: {
      kicker: "社交媒体 · 1307 条",
      title: "每 10 条讨论，就有 1 条在讲真实困境",
      img: "社交媒体中的盲道讨论：话题分布情况（有背景版）.png",
      html: `<p>微博、小红书、抖音、知乎、豆瓣共抓取 1307 条有效讨论。“盲道被车辆占用”以 22.1% 成为最突出的痛点（289 条）；“视障人群实际使用体验”占 12.2%（159 条）。</p><p>屏幕那头的 159 条倾诉，与晨晨在路边的经历，说的是同一件事。</p>`,
      source: "五平台盲道话题讨论 · 1307 条",
    },
    sentiment: {
      kicker: "图 9 · 情感分析",
      title: "79.26% 的讨论是消极的",
      img: "盲道 社交媒体情感分析+词云图（有背景版）.png",
      html: `<p>在社交媒体讨论中，对盲道话题持消极态度的比例为 <b>79.26%</b>，积极态度 11.71%，中性 9.03%。“占用”“不合理”“呼吁”“问题”成为高频词，勾勒出公众眼中的盲道印象。</p>`,
      source: "五平台盲道话题情感分析 · 1307 条",
    },
    chain: {
      kicker: "困局 · 责任链",
      title: "失灵的不是砖，是责任链",
      html: `<p>规划图纸可能符合规范宽度，却忽略了使用的连续性；施工追求交付速度，有时牺牲砖块的耐久与防滑；管理缺乏长效巡查，难以遏制侵占。</p><p>设计、施工、维护，再到公众认知——每一环都在把问题往下传。最后接住它的，是拿着盲杖的晨晨。</p>`,
      source: "RAEC 访谈与信访记录综合",
    },
    loop: {
      kicker: "困局 · 死循环",
      title: "盲道难走 → 不敢出门 → 更被占用",
      html: `<p>盲道难走，视障者便不敢出门；路上看不到视障者，公众便误以为盲道无人使用，从而更肆无忌惮地占用。</p><p>“很多人认为盲道根本不会有盲人走，所以他们觉得车停在上面也没关系。”晨晨说。这个循环，把一条路的问题变成了一个认知问题。</p>`,
      source: "RAEC 访谈 · 晨晨",
    },
    growth: {
      kicker: "图 10 · 信访增长",
      title: "19.4 倍",
      img: "信访增长.png",
      html: `<p>从 2020 年到 2025 年，全国信访渠道关于盲道问题的投诉量增长了 19.4 倍。数据背后不只是问题的暴露，也是公众权利意识的觉醒——越来越多的普通民众开始关注并反思这一系统性问题。</p>`,
      source: "全国盲道信访量年度分布 · 2007–2025",
    },
    governance: {
      kicker: "图 11 · 精细化治理",
      title: "从整治、执法到智能监测",
      img: "各省份盲道措施.png",
      html: `<p><b>郑州 · 青岛</b>：盲道重点整治，与城市改造结合。<br><b>南京</b>：专门执法巡查队伍 + 社会监督闭环。<br><b>重庆</b>：智能盲道监测系统，监控识别占用并实时上报。<br><b>北京 · 上海</b>：政府主导 + 部门协作 + 社会参与。</p>`,
      source: "各地无障碍环境建设实践",
    },
  };

  CARDS["obstacle-bike"] = {
    kicker: "300m · 共享单车",
    title: "63 辆非机动车",
    img: "占用物类型.png",
    html: `<p>在 340 条调研记录里，非机动车占用盲道 63 次，是物理占用中最常见的一类。共享单车、外卖车、电动车，常常只停“一会儿”。</p><p>对晨晨来说，这一会儿就是必须绕行、或者用盲杖反复试探的一堵墙。</p>`,
    source: "RAEC 武汉实地调研 · 2025",
  };
  CARDS["obstacle-car"] = {
    kicker: "300m · 机动车",
    title: "37 辆机动车",
    img: "fig_kcc6lag5.png",
    html: `<p>机动车占用 37 次。车灯、后视镜、突然打开的车门，都是盲杖无法提前“读”到的危险。</p><p>“很多人认为盲道根本不会有盲人走，所以他们觉得车停在上面也没关系。”——晨晨</p>`,
    source: "RAEC 武汉实地调研 · 2025",
  };
  CARDS["obstacle-manhole"] = {
    kicker: "300m · 井盖",
    title: "30 个井盖",
    img: "img_图7.png",
    html: `<p>井盖占用或井盖本身凹凸不平 30 次。盲杖敲上去的声音会变，但对不熟悉这条路的人来说，那一下“空响”往往意味着未知。</p>`,
    source: "RAEC 武汉实地调研 · 2025",
  };
  CARDS["obstacle-pile"] = {
    kicker: "300m · 临时堆放",
    title: "52 处临时堆放",
    img: "占用物类型.png",
    html: `<p>装修材料、纸箱、垃圾袋、共享单车堆叠……52 处临时堆放把盲道变成了“临时仓库”。它们没有固定形状，也没有固定位置。</p>`,
    source: "RAEC 武汉实地调研 · 2025",
  };
  CARDS["obstacle-pole"] = {
    kicker: "300m · 路桩 / 设计缺陷",
    title: "51 件设计缺陷",
    img: "img_图7.png",
    html: `<p>路桩、灯杆、变电箱直接楔进盲道，或者盲道把人导向台阶、绿化带和车流。355 件信访里，51 件涉及设计缺陷——不是被占用，而是路本身就把人带错了方向。</p>`,
    source: "355 条盲道信访记录 · 2007–2025",
  };

  CARDS["obstacle-broken"] = {
    kicker: "420m · 断头盲道",
    title: "46 件破损 + 51 件设计缺陷",
    img: "img_图7.png",
    html: `<p>在 355 条信访投诉里，46 件指向设施破损，51 件涉及设计缺陷。有些盲道不是被占，而是走着走着就断了，或者突然把人导向电线杆、台阶和车流。</p><p>“有的时候盲道走着走着就断了，或者突然指向电线杆。”——晨晨</p>`,
    source: "355 条盲道信访记录 · 2007–2025",
  };
  CARDS["obstacle-glass"] = {
    kicker: "520m · 被困住的认知",
    title: "79.26% 的讨论是消极的",
    img: "盲道 社交媒体情感分析+词云图（有背景版）.png",
    html: `<p>在社交媒体讨论中，对盲道话题持消极态度的比例为 <b>79.26%</b>，积极态度 11.71%，中性 9.03%。</p><p>盲道难走，视障者不敢出门；路上看不到视障者，公众便以为盲道无人使用，于是更加肆无忌惮地占用。这个循环，比一块断砖更难修。</p>`,
    source: "五平台盲道话题情感分析 · 1307 条",
  };

  CARDS["obstacle-repair"] = {
    kicker: "650m · 破局",
    title: "19.4 倍，和重新亮起的盲道",
    img: "各省份盲道措施.png",
    html: `<p>从 2020 年到 2025 年，全国信访渠道关于盲道问题的投诉量增长了 19.4 倍。郑州·青岛开展重点整治，南京设立专门执法巡查队伍，重庆试点智能监测，北京·上海推动多方共治。</p><p>“我遇到一个好的盲道时，能走得特别快，真的。”——晨晨</p>`,
    source: "全国盲道信访量 · 各地治理实践",
  };

  const CHIPS = {
    stage1: [
      { card: "stat-blind", label: "中国残疾人总数", count: "8591.4 万", strong: true },
      { card: "stat-vision", label: "视力障碍人数", count: "2856.5 万" },
      { card: "stat-share", label: "占总人口", count: "6.16%" },
    ],
    stage2: [
      { card: "policy", label: "国家规范", count: "1989→2023", strong: true },
      { card: "standard", label: "盲道标准", count: "4mm / 25–50cm" },
      { card: "province", label: "20+ 省条例", count: "地方" },
      { card: "morning", label: "晨晨：大城市真好", count: "访谈" },
    ],
    stage3: [
      { card: "occupancy", label: "物理占用", count: "36.4%", strong: true },
      { card: "petition", label: "信访案例", count: "355 件" },
      { card: "system", label: "破损 + 设计缺陷", count: "46 + 51" },
      { card: "social", label: "社交媒体讨论", count: "1307 条" },
    ],
    stage4: [
      { card: "sentiment", label: "消极态度", count: "79.26%", strong: true },
      { card: "chain", label: "责任链", count: "设计→维护" },
      { card: "loop", label: "死循环", count: "认知" },
      { card: "growth", label: "信访增长", count: "19.4 倍" },
      { card: "governance", label: "地方治理", count: "5 城" },
    ],
    stage5: [
      { card: "growth", label: "信访增长", count: "19.4 倍", strong: true },
      { card: "governance", label: "精细化治理", count: "5 城" },
    ],
  };

  const FIGURES = {
    stage1: [
      { img: "实地图片1.jpg", tag: "750 米", cap: "晨晨上班路实地拍摄——盲道断头、设施占用、汽车堵塞。", card: "morning" },
      { img: "实地图片2.jpg", tag: "现场", cap: "被车辆与杂物占用的盲道，视障者只能绕行。", card: "occupancy" },
      { img: "实地图片3.jpg", tag: "现场", cap: "盲道砖的纹路与颜色，是最基础的“导航语言”。", card: "standard" },
      { img: "实地图片4.jpg", tag: "现场", cap: "一条看似存在、实际难以使用的盲道。", card: "system" },
    ],
    stage2: [
      { img: "政策图.png", tag: "图 1", cap: "盲道建设的国家规范是怎么形成的？", card: "policy" },
      { img: "盲道标准.png", tag: "图 2", cap: "行进盲道与提示盲道：4mm、25–50cm、连续铺设。", card: "standard" },
      { img: "各个省份条例图.png", tag: "图 3", cap: "20 多个省区市的无障碍环境建设条例。", card: "province" },
    ],
    stage3: [
      { img: "占用物类型.png", tag: "图 6", cap: "盲道失效，谁是“绊脚石”？", card: "occupancy" },
      { img: "fig_kcc6lag5.png", tag: "图 7", cap: "盲道物理占用障碍物类型案例分布。", card: "petition" },
      { img: "img_图7.png", tag: "图 8", cap: "那些藏在细节里的系统性隐患。", card: "system" },
      { img: "社交媒体中的盲道讨论：话题分布情况（有背景版）.png", tag: "图 5", cap: "社交媒体中的盲道讨论：话题分布。", card: "social" },
    ],
    stage4: [
      { img: "盲道 社交媒体情感分析+词云图（有背景版）.png", tag: "图 9", cap: "社交媒体中的盲道讨论，都在说什么？", card: "sentiment" },
      { img: "信访增长.png", tag: "图 10", cap: "2007–2025 年全国盲道信访量年度分布。", card: "growth" },
      { img: "各省份盲道措施.png", tag: "图 11", cap: "盲道精细化治理，让每一步更安全。", card: "governance" },
    ],
    stage5: [
      { img: "实地调研地图.png", tag: "图 4", cap: "武汉六类区域实地调研地图。点击地图上的光点查看现场。", card: "petition" },
      { img: "实地图片3.jpg", tag: "现场", cap: "调研覆盖商业区、文教区、住宅区、景区、交通枢纽与视障学校周边。", card: "occupancy" },
    ],
  };

  const PINS = [
    { name: "华中科技大学", x: 0.79, y: 0.70, card: "pin-hust" },
    { name: "光谷广场", x: 0.87, y: 0.62, card: "pin-guanggu" },
    { name: "湖北省博物馆", x: 0.64, y: 0.47, card: "pin-museum" },
    { name: "盲童学校", x: 0.50, y: 0.58, card: "pin-school" },
    { name: "二七街道", x: 0.45, y: 0.26, card: "pin-erqi" },
    { name: "汉口火车站", x: 0.30, y: 0.28, card: "pin-hankou" },
  ];

  const OBSTACLE_CARD = {
    bike: "obstacle-bike",
    car: "obstacle-car",
    manhole: "obstacle-manhole",
    pile: "obstacle-pile",
    pole: "obstacle-pole",
    broken: "obstacle-broken",
    glass: "obstacle-glass",
    repair: "obstacle-repair",
  };

  const PIN_CARDS = {
    "pin-hust": ["实地图片1.jpg", "华中科技大学", "校门口与周边道路：盲道被共享单车、外卖车辆占用，部分路段砖面磨损严重。"],
    "pin-guanggu": ["实地图片2.jpg", "光谷广场", "商圈人流密集，非机动车停放挤占盲道；高峰时段背景音量 43–96 分贝。"],
    "pin-museum": ["实地图片3.jpg", "湖北省博物馆", "景区周边盲道连续性与提示砖设置不完整，转弯处缺少圆点提示。"],
    "pin-school": ["实地图片4.jpg", "盲童学校", "视障学生上下学路径：盲道断头、路桩楔入，部分路段需用手触摸确认方向。"],
    "pin-erqi": ["实地图片1.jpg", "二七街道", "住宅区周边：临时堆放与机动车占用并存，夜间尤其明显。"],
    "pin-hankou": ["实地图片2.jpg", "汉口火车站", "交通枢纽：盲道被护栏、行李与网约车临时停靠切断，换乘动线不连续。"],
  };
  for (const [id, [img, title, text]] of Object.entries(PIN_CARDS)) {
    CARDS[id] = {
      kicker: "实地调研 · " + title,
      title,
      img,
      html: `<p>${text}</p><p>调研时间：晴天，午后高峰。背景音量平均值 58.3 分贝。</p>`,
      source: "RAEC 武汉实地调研 · 2025",
    };
  }

  /* ------------------------------------------------------------ DOM */
  const ui = document.createElement("div");
  ui.id = "bw-ui";
  ui.innerHTML = `
    <div class="bw-chapter" id="bw-chapter">
      <span class="num">壹</span><span class="line"></span><span class="title">开场 · 750 米</span>
    </div>
    <div class="bw-rail" id="bw-rail"></div>
    <div class="bw-figure" id="bw-figure" role="button" tabindex="0">
      <img class="thumb" alt="">
      <div class="meta">
        <div class="tag"></div>
        <div class="cap"></div>
        <div class="dots"></div>
      </div>
    </div>
  `;
  document.body.appendChild(ui);

  const mapFilm = document.createElement("div");
  mapFilm.id = "bw-map-film";
  mapFilm.innerHTML = `<video src="./assets/story/map/wuhan-3d.mp4" muted playsinline preload="metadata"></video>`;
  document.body.appendChild(mapFilm);
  const mapFilmVideo = mapFilm.querySelector("video");
  let mapFilmPlayed = false;

  const pinsLayer = document.createElement("div");
  pinsLayer.id = "bw-map-pins";
  document.body.appendChild(pinsLayer);

  const obstacleLayer = document.createElement("div");
  obstacleLayer.id = "bw-obstacles";
  document.body.appendChild(obstacleLayer);
  const obstacleEls = new Map();

  const startBtn = document.createElement("button");
  startBtn.id = "bw-start";
  startBtn.type = "button";
  startBtn.innerHTML = `点击开始 · 画一个圆<small>也可以直接用鼠标/手指画圈</small>`;
  document.body.appendChild(startBtn);
  let startClicked = false;
  startBtn.addEventListener("click", () => {
    if (startClicked) return;
    startClicked = true;
    startBtn.classList.remove("is-on");
    const d = window.__BWDraw;
    if (d) {
      try {
        d.handleInput(0, 0, true);
        for (let i = 0; i <= 140; i++) {
          const a = -Math.PI / 2 + i / 140 * Math.PI * 2;
          d.handleInput(Math.cos(a) * 0.25, Math.sin(a) * 0.4, true);
        }
        d.handleInput(0, 0, false);
        if (!d.isComplete && typeof d.onStageComplete === "function") d.onStageComplete();
      } catch (_) {}
    }
    let stable = 0, tries = 0;
    const tick = () => {
      tries += 1;
      try { if (window.__BWStageMgr && window.__BWStageMgr.skipTo) window.__BWStageMgr.skipTo("stage2"); } catch (_) {}
      setTimeout(() => {
        const s = window.__BWStage;
        if (s === "stage2") stable += 1; else stable = 0;
        if (stable >= 5 || tries >= 24) return;
        tick();
      }, 700);
    };
    setTimeout(tick, 1200);
  });

  function updateStartBtn() {
    const d = window.__BWDraw;
    const on = !!d && d.isReady && !d.isComplete && !startClicked && (!window.__BWStage || window.__BWStage === "stage1");
    startBtn.classList.toggle("is-on", on);
  }

  const modal = document.createElement("div");
  modal.id = "bw-modal";
  modal.innerHTML = `<div class="bw-modal-card"><button class="bw-close" aria-label="关闭">✕</button><div class="bw-modal-inner"></div></div>`;
  document.body.appendChild(modal);
  const modalInner = modal.querySelector(".bw-modal-inner");

  const article = document.createElement("div");
  article.id = "bw-article";
  article.innerHTML = `<button class="bw-close" aria-label="关闭全文">✕</button><iframe title="完整报道" loading="lazy"></iframe>`;
  document.body.appendChild(article);
  const articleFrame = article.querySelector("iframe");

  const chapterEl = document.getElementById("bw-chapter");
  const railEl = document.getElementById("bw-rail");
  const figureEl = document.getElementById("bw-figure");
  const thumbEl = figureEl.querySelector(".thumb");
  const tagEl = figureEl.querySelector(".tag");
  const capEl = figureEl.querySelector(".cap");
  const dotsEl = figureEl.querySelector(".dots");

  let stage = "stage1";
  let figIndex = 0;
  let figTimer = null;
  let modalOpen = false;
  let articleOpen = false;

  /* ------------------------------------------------------------ helpers */
  function esc(s) {
    return String(s).replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
  }

  function loaderDone() {
    const l = document.querySelector(".loader-container");
    if (!l) return true;
    const cs = getComputedStyle(l);
    return cs.display === "none" || cs.opacity === "0";
  }

  function readStage() {
    const active = document.querySelector(".scroll-ruler-nav-btn.is-active");
    if (active && active.dataset.segment) return active.dataset.segment;
    return window.__BWStage || stage;
  }

  function renderStage(next) {
    if (!CHAPTERS[next]) next = "stage1";
    stage = next;
    document.body.dataset.bwStage = stage;
    const c = CHAPTERS[stage];
    chapterEl.querySelector(".num").textContent = c.num;
    chapterEl.querySelector(".title").textContent = c.title;
    chapterEl.classList.toggle("is-on", loaderDone());

    railEl.innerHTML = "";
    (CHIPS[stage] || []).forEach((chip, i) => {
      const b = document.createElement("button");
      b.type = "button";
      b.className = "bw-chip" + (chip.strong ? " is-strong" : "");
      b.innerHTML = `<span class="idx">${String(i + 1).padStart(2, "0")}</span><span class="lbl">${esc(chip.label)}</span>${chip.count ? `<span class="cnt">${esc(chip.count)}</span>` : ""}`;
      b.addEventListener("click", () => openCard(chip.card));
      railEl.appendChild(b);
    });
    railEl.classList.toggle("is-off", !loaderDone());

    figIndex = 0;
    renderFigure();
    if (figTimer) clearInterval(figTimer);
    figTimer = setInterval(() => {
      if (modalOpen || articleOpen) return;
      const set = FIGURES[stage] || [];
      if (set.length < 2) return;
      figIndex = (figIndex + 1) % set.length;
      renderFigure();
    }, 8000);

    renderPins();
  }

  function renderFigure() {
    const set = FIGURES[stage] || [];
    if (!set.length) {
      figureEl.classList.remove("is-on");
      return;
    }
    const f = set[figIndex % set.length];
    thumbEl.src = IMG + f.img;
    thumbEl.alt = f.cap;
    tagEl.textContent = f.tag;
    capEl.textContent = f.cap;
    dotsEl.innerHTML = set.map((_, i) => `<i class="${i === figIndex ? "on" : ""}"></i>`).join("");
    figureEl.classList.toggle("is-on", loaderDone());
    figureEl.dataset.card = f.card;
  }

  function openCard(id) {
    const d = CARDS[id];
    if (!d) return;
    modalInner.innerHTML = `
      ${d.img ? `<img src="${IMG + esc(d.img)}" alt="">` : ""}
      <div class="bw-modal-body">
        <div class="bw-modal-kicker">${esc(d.kicker || "")}</div>
        <h3>${esc(d.title || "")}</h3>
        ${d.html || ""}
        <div class="src">${esc(d.source || "")}</div>
      </div>`;
    modal.classList.add("is-open");
    modalOpen = true;
    modal.querySelector(".bw-close").focus();
  }

  function closeCard() {
    modal.classList.remove("is-open");
    modalOpen = false;
  }

  function openArticle() {
    if (!articleFrame.src) articleFrame.src = "./assets/story/article.html";
    article.classList.add("is-open");
    articleOpen = true;
    document.body.style.overflow = "hidden";
    article.querySelector(".bw-close").focus();
  }

  function closeArticle() {
    article.classList.remove("is-open");
    articleOpen = false;
    document.body.style.overflow = "";
  }

  /* ------------------------------------------------------------ pins */
  const pinEls = [];
  function buildPins() {
    pinsLayer.innerHTML = "";
    pinEls.length = 0;
    for (const p of PINS) {
      const b = document.createElement("button");
      b.type = "button";
      b.className = "bw-pin";
      b.innerHTML = `<span class="dot"></span><span class="name">${esc(p.name)}</span>`;
      b.addEventListener("click", () => openCard(p.card));
      pinsLayer.appendChild(b);
      pinEls.push({ el: b, data: p });
    }
  }

  function m4(m, v) {
    return [
      m[0] * v[0] + m[4] * v[1] + m[8] * v[2] + m[12] * v[3],
      m[1] * v[0] + m[5] * v[1] + m[9] * v[2] + m[13] * v[3],
      m[2] * v[0] + m[6] * v[1] + m[10] * v[2] + m[14] * v[3],
      m[3] * v[0] + m[7] * v[1] + m[11] * v[2] + m[15] * v[3],
    ];
  }

  function projectPin(p) {
    const map = window.__BWMap;
    if (!map || !map.plane || !map.camera) return null;
    const geo = map.plane.geometry;
    const w = geo?.parameters?.width || 10;
    const h = geo?.parameters?.height || 10;
    const local = [(p.x - 0.5) * w, (0.5 - p.y) * h, 0.02, 1];
    const world = m4(map.plane.matrixWorld.elements, local);
    const view = m4(map.camera.matrixWorldInverse.elements, world);
    const clip = m4(map.camera.projectionMatrix.elements, view);
    if (clip[3] <= 0.0001) return null;
    const x = (clip[0] / clip[3] * 0.5 + 0.5) * window.innerWidth;
    const y = (-clip[1] / clip[3] * 0.5 + 0.5) * window.innerHeight;
    if (!isFinite(x) || !isFinite(y)) return null;
    return { x, y };
  }

  function renderPins() {
    const on = stage === "stage5" && !!window.__BWMap && loaderDone();
    pinsLayer.classList.toggle("is-on", on);
    if (!on) return;
    // hide the original Zero tower / marker children, keep the map plane itself
    if (window.__BWMap?.plane) {
      window.__BWMap.plane.children.forEach((c) => { c.visible = false; });
    }
    if (!pinEls.length) buildPins();
  }

  function tickPins() {
    if (stage !== "stage5" || !pinsLayer.classList.contains("is-on")) return;
    for (const { el, data } of pinEls) {
      const pos = projectPin(data);
      if (!pos) { el.style.display = "none"; continue; }
      el.style.display = "";
      el.style.left = pos.x + "px";
      el.style.top = pos.y + "px";
    }
  }

  /* ------------------------------------------------------------ obstacle hotspots */
  function buildObstacleSpots() {
    obstacleLayer.innerHTML = "";
    obstacleEls.clear();
    for (const id of Object.keys(OBSTACLE_CARD)) {
      const b = document.createElement("button");
      b.type = "button";
      b.className = "bw-spot";
      b.dataset.obstacle = id;
      const label = id === "bike" ? "共享单车" : id === "car" ? "机动车" : id === "manhole" ? "井盖" : id === "pile" ? "临时堆放" : id === "broken" ? "断头盲道" : id === "glass" ? "玻璃碎片" : id === "repair" ? "修复后的盲道" : "路桩";
      b.innerHTML = `<span class="ring"></span><span class="lbl">${label}</span>`;
      b.addEventListener("click", () => openCard(OBSTACLE_CARD[id]));
      obstacleLayer.appendChild(b);
      obstacleEls.set(id, b);
    }
  }

  function filmToScreen(nx, ny) {
    const cw = 1600, ch = 900;
    const s = Math.max(innerWidth / cw, innerHeight / ch);
    const dw = cw * s, dh = ch * s;
    return {
      x: nx * dw - (dw - innerWidth) / 2,
      y: ny * dh - (dh - innerHeight) / 2,
    };
  }

  function updateObstacles() {
    const film = window.__BWFilm;
    const on = (stage === "stage3" || stage === "stage4") && film && typeof film.getObstacleScreenPositions === "function";
    obstacleLayer.classList.toggle("is-on", !!on);
    if (!on) return;
    if (!obstacleEls.size) buildObstacleSpots();
    const positions = film.getObstacleScreenPositions();
    for (const p of positions) {
      const el = obstacleEls.get(p.id);
      if (!el) continue;
      if ((p.stage && p.stage !== stage) || !p.onScreen) { el.style.display = "none"; continue; }
      el.style.display = "";
      const pt = filmToScreen(p.x, p.y);
      el.style.left = pt.x + "px";
      el.style.top = pt.y + "px";
    }
  }

  /* ------------------------------------------------------------ events */
  figureEl.addEventListener("click", () => {
    const card = figureEl.dataset.card;
    if (card) openCard(card);
  });
  figureEl.addEventListener("keydown", (e) => {
    if (e.key === "Enter" || e.key === " ") { e.preventDefault(); figureEl.click(); }
  });

  modal.addEventListener("click", (e) => {
    if (e.target === modal) closeCard();
  });
  modal.querySelector(".bw-close").addEventListener("click", closeCard);
  article.querySelector(".bw-close").addEventListener("click", closeArticle);

  document.addEventListener("keydown", (e) => {
    if (e.key !== "Escape") return;
    if (modalOpen) closeCard();
    else if (articleOpen) closeArticle();
  });

  // Bottom CTA: open the full article instead of the Zero waitlist.
  document.addEventListener("click", (e) => {
    const cta = e.target.closest(".eg-submit, .eg-pill, .hud-waitlist-btn, .waitlist-bar, .eg-pill a, a[href*='waitlist']");
    if (cta) {
      e.preventDefault();
      e.stopPropagation();
      openArticle();
      return;
    }
    const back = e.target.closest(".eg-circle, .eg-back");
    if (back) {
      e.preventDefault();
      e.stopPropagation();
      window.scrollTo(0, 0);
      return;
    }
    const menu = e.target.closest(".eg-menu");
    if (menu) {
      e.preventDefault();
      e.stopPropagation();
      openArticle();
    }
  }, true);

  // Hide the two Zero external/link buttons; the menu becomes 目录.
  const style = document.createElement("style");
  style.textContent = `
    .eg-circle { display: none !important; }
    .eg-back { display: none !important; }
  `;
  document.head.appendChild(style);

  /* ------------------------------------------------------------ shard text neutralizer */
  // The original Zero glass shards carry English career stats baked into a
  // 2048² atlas. Re-color the atlas while keeping its alpha, so the shards
  // keep their shape but the English copy disappears; our Chinese data lives
  // in the DOM cards instead.
  let shardTextHidden = false;
  function neutralizeShardText() {
    const gp = window.__BW && window.__BW.glassShardPass;
    if (!gp || !gp._overlayScene) return;
    // The English career stats are six transparent text planes inside the
    // glass-shard pass's overlay scene. Hide the whole overlay scene; the
    // glass shards stay, our Chinese data cards carry the information.
    if (gp._overlayScene.visible) gp._overlayScene.visible = false;
    gp._overlayScene.traverse((o) => {
      if (o.isMesh && o.visible) o.visible = false;
    });
    if (!shardTextHidden) {
      shardTextHidden = true;
      console.log("bw: hid original shard text overlay");
    }
  }

  /* ------------------------------------------------------------ long-film background */
  // The 36s film is a WebGL video texture; it is scrubbed by overall scroll
  // progress and composited behind the 3D hand / text / glass / burn.
  const PRE_MAP_PROGRESS = 1318 / 1368; // stage5 starts here
  let filmPaused = false;

  function applyFilm() {
    const bw = window.__BW;
    if (!bw) return;
    if (bw.renderer && bw.renderer.setClearAlpha) {
      try { bw.renderer.setClearAlpha(0); } catch (_) {}
    }
    if (bw.fgPass && bw.fgPass.uniforms) {
      const uf = bw.fgPass.uniforms;
      if (uf.uEnableOverlay) uf.uEnableOverlay.value = 0;
      if (uf.uOpacity) uf.uOpacity.value = 0;
      if (uf.uEnableNoise) uf.uEnableNoise.value = 0;
    }
    if (bw.lensBlurPass && bw.lensBlurPass.uniforms) {
      if (bw.lensBlurPass.uniforms.uEnabled) bw.lensBlurPass.uniforms.uEnabled.value = 0;
    }

    const film = window.__BWFilm;
    const webgl = document.getElementById("webgl");
    if (!film || !film.canvas) return;

    if (stage === "stage5") {
      film.setActive(false);
      film.canvas.style.display = "none";
      if (webgl) webgl.style.visibility = "visible";
      if (bw.bgPass && bw.bgPass.uniforms && bw.bgPass.uniforms.uOpacity) bw.bgPass.uniforms.uOpacity.value = 0;
      return;
    }

    film.setActive(true);
    const ind = document.querySelector(".scroll-ruler-indicator");
    const pct = parseFloat(ind?.style.left || "0") || 0;
    const progress = Math.min(1, Math.max(0, pct / 100 / PRE_MAP_PROGRESS));
    film.setStage(stage);
    film.setProgress(progress);

    if (stage === "stage3" || stage === "stage4") {
      // The whole 3D street is the DOM canvas; hide Zero's canvas.
      film.canvas.style.display = "block";
      if (webgl) webgl.style.visibility = "hidden";
      if (bw.bgPass && bw.bgPass.uniforms && bw.bgPass.uniforms.uOpacity) bw.bgPass.uniforms.uOpacity.value = 0;
      return;
    }

    // stage1/2: keep the Zero hand + Chinese text, but feed the film into
    // its bgPass so the night street stays behind them.
    film.canvas.style.display = "none";
    if (webgl) webgl.style.visibility = "visible";
    if (bw.bgPass && bw.bgPass.uniforms) {
      const u = bw.bgPass.uniforms;
      if (u.uTextureA && u.uTextureA.value !== film.texture) {
        u.uTextureA.value = film.texture;
        if (u.uLinearizeA) u.uLinearizeA.value = 1;
        if (u.uCoverScaleA && u.uCoverScaleA.value) {
          const va = 16 / 9;
          const view = window.innerWidth / window.innerHeight;
          if (va > view) u.uCoverScaleA.value.set(view / va, 1);
          else u.uCoverScaleA.value.set(1, va / view);
        }
      }
      if (u.uProgress) u.uProgress.value = 0;
      if (u.uOpacity) u.uOpacity.value = 1;
    }
  }

  /* ------------------------------------------------------------ remove Zero hand */
  // Keep the hand only for the initial "draw a zero" gesture; after that the
  // story is the night street + Chinese text + data, with no Zero hand.
  let zeroHandHidden = false;
  function hideZeroHand() {
    const bw = window.__BW;
    if (!bw) return;
    const hand = bw.components && bw.components.handsModel && bw.components.handsModel.group;
    if (!hand) return;
    if (!zeroHandHidden) {
      const t = (document.querySelector("#xp-count")?.textContent || "").split("/")[0];
      const xp = parseInt(t.replace(/\D/g, ""), 10) || 0;
      if (stage !== "stage1" || xp >= 100) zeroHandHidden = true;
    }
    if (zeroHandHidden) hand.visible = false;
  }

  /* ------------------------------------------------------------ map overview */
  let mapOverviewSet = false;
  let mapOverviewUntil = 0;
  function ensureMapOverview() {
    if (stage !== "stage5") { mapOverviewSet = false; return; }
    const bw = window.__BW;
    if (!bw) return;
    const now = performance.now();
    if (!mapOverviewSet) {
      mapOverviewSet = true;
      mapOverviewUntil = now + 2600;
    }
    if (now < mapOverviewUntil && bw._mapViewSize) {
      bw._mapZoomTarget = bw._mapViewSize;
      bw._mapZoom = bw._mapViewSize;
    }
  }

  function updateMapFilm() {
    if (stage === "stage5") {
      if (mapFilmPlayed) return;
      mapFilmPlayed = true;
      mapFilm.style.display = "block";
      mapFilm.classList.remove("is-off");
      try {
        mapFilmVideo.currentTime = 0;
        const p = mapFilmVideo.play();
        if (p && p.catch) p.catch(() => {});
      } catch (_) {}
      const done = () => {
        mapFilm.classList.add("is-off");
        setTimeout(() => { mapFilm.style.display = "none"; }, 950);
      };
      mapFilmVideo.addEventListener("ended", done, { once: true });
      setTimeout(() => { if (mapFilmPlayed) done(); }, 5600);
    } else {
      mapFilmPlayed = false;
      mapFilm.classList.add("is-off");
      mapFilm.style.display = "none";
      try { mapFilmVideo.pause(); } catch (_) {}
    }
  }

  /* ------------------------------------------------------------ 300m / 520m stage cleanup */
  // stage3 (300m obstacles) and stage4 (520m glass) should show the night
  // film, not Zero's career hand / certificates / money. Hide those scene
  // meshes and the old text sprites; stage4 keeps the glass shard pass.
  function applyStageSceneVisibility() {
    // stages 3/4 are the film street + DOM data; hide the entire Zero canvas
    // so its career hand / certificates / money never cover the obstacle field.
    const webgl = document.getElementById("webgl");
    if (!webgl) return;
    const hide = stage === "stage3" || stage === "stage4";
    webgl.style.visibility = hide ? "hidden" : "visible";
  }

  /* ------------------------------------------------------------ loop */
  let last = "";
  function frame() {
    const next = readStage();
    if (next !== last) {
      last = next;
      renderStage(next);
    } else {
      const ready = loaderDone();
      chapterEl.classList.toggle("is-on", ready);
      railEl.classList.toggle("is-off", !ready);
      figureEl.classList.toggle("is-on", ready && (FIGURES[stage] || []).length > 0);
    }
    if (stage === "stage5" && !pinsLayer.classList.contains("is-on") && window.__BWMap) renderPins();
    neutralizeShardText();
    hideZeroHand();
    ensureMapOverview();
    updateStartBtn();
    updateMapFilm();
    applyFilm();
    updateObstacles();
    applyStageSceneVisibility();
    tickPins();
    requestAnimationFrame(frame);
  }

  renderStage("stage1");
  requestAnimationFrame(frame);
})();
