/* ============================================================
   盲道 × Zero — yellow opening
   loader 99 → burning tactile tile → tap & hold → cane draws a circle
   ============================================================ */
(() => {
  "use strict";

  const root = document.getElementById("opening");
  if (!root) return;
  const canvas = document.getElementById("opening-canvas");
  const ctx = canvas.getContext("2d", { alpha: false });
  const countEl = document.getElementById("opening-count");
  const pctEl = document.getElementById("opening-pct");
  const loaderEl = document.getElementById("opening-loader");
  const flashEl = document.getElementById("opening-flash");
  const holdEl = document.getElementById("opening-hold");
  const holdRing = document.getElementById("opening-hold-ring");
  const holdFill = holdRing.querySelector(".fill");
  const drawEl = document.getElementById("opening-draw");
  const drawFill = drawEl.querySelector(".fill");
  const skipEl = document.getElementById("opening-skip");

  const LOAD_MS = 3200;
  const HOLD_MS = 1250;
  const clamp = (v, a, b) => (v < a ? a : v > b ? b : v);
  const smooth = (a, b, x) => { const t = clamp((x - a) / (b - a), 0, 1); return t * t * (3 - 2 * t); };
  const easeOut = (t) => 1 - Math.pow(1 - t, 3);

  let W = innerWidth, H = innerHeight, dpr = Math.min(devicePixelRatio || 1, 2);
  let phase = "loader";
  let started = performance.now();
  let loaderP = 0;
  let burnP = 0;
  let holdP = 0;
  let drawP = 0;
  let holding = false;
  let holdStart = 0;
  let drawing = false;
  let lastAngle = null;
  let lastT = performance.now();
  let finished = false;
  let finishAt = 0;
  let skipShown = false;
  let flashTimer = 0;
  let flashSlot = 0;
  let raf = 0;
  let burn3d = null;
  let use3DBurn = false;

  const pointer = { x: innerWidth * 0.5, y: innerHeight * 0.58, down: false };
  const tip = { x: innerWidth * 0.5, y: innerHeight * 0.58 };
  let idleAngle = -1.2;
  let caneAlpha = 0;

  const words = [
    "看不见", "也要出门", "750 米", "敲一下", "让一让",
    "别占盲道", "她在路上", "请把路还给她", "21:47", "小雨",
    "再敲一下", "这里没有路",
  ];
  const sparks = [];

  function resize() {
    W = innerWidth; H = innerHeight;
    dpr = Math.min(devicePixelRatio || 1, 2);
    const maxPx = 5_000_000;
    if (W * H * dpr * dpr > maxPx) dpr = Math.sqrt(maxPx / (W * H));
    canvas.width = Math.round(W * dpr);
    canvas.height = Math.round(H * dpr);
    canvas.style.width = W + "px";
    canvas.style.height = H + "px";
  }

  function center() {
    return { x: W * 0.5, y: H * 0.52 };
  }

  function rounded(g, x, y, w, h, r) {
    g.beginPath();
    g.moveTo(x + r, y);
    g.arcTo(x + w, y, x + w, y + h, r);
    g.arcTo(x + w, y + h, x, y + h, r);
    g.arcTo(x, y + h, x, y, r);
    g.arcTo(x, y, x + w, y, r);
    g.closePath();
  }

  function drawBackdrop(now) {
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    ctx.globalAlpha = 1;
    const c = center();
    const g = ctx.createRadialGradient(c.x, c.y + H * 0.12, 0, c.x, c.y + H * 0.12, Math.max(W, H) * 0.92);
    g.addColorStop(0, "#8a5409");
    g.addColorStop(0.18, "#6b3f06");
    g.addColorStop(0.42, "#3a2504");
    g.addColorStop(0.72, "#170f02");
    g.addColorStop(1, "#080501");
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, W, H);

    // soft glass bands / caustics
    ctx.save();
    ctx.globalCompositeOperation = "screen";
    for (let i = 0; i < 7; i++) {
      const yy = H * (0.18 + i * 0.1) + Math.sin(now * 0.00016 + i) * 22;
      const gg = ctx.createLinearGradient(0, yy, W, yy + 80);
      gg.addColorStop(0, "rgba(255,190,70,0)");
      gg.addColorStop(0.42, "rgba(255,206,110,.035)");
      gg.addColorStop(1, "rgba(255,190,70,0)");
      ctx.fillStyle = gg;
      ctx.fillRect(0, yy, W, 70);
    }
    ctx.restore();

    // vignette / grain
    const v = ctx.createRadialGradient(c.x, c.y, Math.min(W, H) * 0.2, c.x, c.y, Math.max(W, H) * 0.78);
    v.addColorStop(0, "rgba(0,0,0,0)");
    v.addColorStop(1, "rgba(4,2,0,.6)");
    ctx.fillStyle = v;
    ctx.fillRect(0, 0, W, H);
    ctx.globalAlpha = 0.035;
    ctx.fillStyle = "#fff";
    for (let i = 0; i < 90; i++) {
      const x = (Math.sin(i * 91.7 + now * 0.00002) * 0.5 + 0.5) * W;
      const y = (Math.sin(i * 37.3 + now * 0.00003) * 0.5 + 0.5) * H;
      ctx.fillRect(x, y, 1, 1);
    }
    ctx.globalAlpha = 1;
  }

  // 3–5 braille / tactile cards, each burning from its own edges at a different delay
  const burnCards = [
    { dx: -0.24, dy: -0.02, size: 0.17, rot: -0.18, start: 0.08, end: 0.74, variant: 2, z: 0 },
    { dx:  0.24, dy:  0.03, size: 0.16, rot:  0.16, start: 0.06, end: 0.70, variant: 1, z: 1 },
    { dx:  0.02, dy: -0.19, size: 0.13, rot:  0.10, start: 0.14, end: 0.78, variant: 2, z: 2 },
    { dx: -0.06, dy:  0.20, size: 0.12, rot: -0.09, start: 0.18, end: 0.84, variant: 0, z: 3 },
    { dx:  0.015, dy: -0.005, size: 0.235, rot: 0.0, start: 0.0, end: 0.82, variant: 0, z: 4 },
  ];

  function drawBurnCards(now) {
    if (burnP >= 0.995) return;
    const c = center();
    const base = Math.min(W, H);
    for (const card of burnCards) {
      const local = smooth(card.start, card.end, burnP);
      if (local >= 0.995) continue;
      const alpha = (1 - smooth(0.72, 1, local)) * (0.72 + card.z * 0.055);
      if (alpha <= 0.01) continue;
      const size = base * card.size;
      const cx = c.x + card.dx * base + local * size * 0.18;
      const cy = c.y + card.dy * base + local * size * 0.32;
      drawBrailleCard(cx, cy, size, card.rot + local * 0.14, local, alpha, card.variant, now);
      if (local < 0.9 && Math.random() < 0.4) spawnSparkAt(cx, cy, size, now);
    }
  }

  function drawBrailleCard(cx, cy, size, rot, local, alpha, variant, now) {
    ctx.save();
    ctx.translate(cx, cy);
    ctx.rotate(rot);
    const s = size;
    rounded(ctx, -s / 2, -s / 2, s, s, s * 0.075);
    ctx.save();
    ctx.clip();

    ctx.globalAlpha = alpha;
    const grad = ctx.createLinearGradient(-s / 2, -s / 2, s / 2, s / 2);
    grad.addColorStop(0, "#ffe08a");
    grad.addColorStop(0.4, "#f0b429");
    grad.addColorStop(1, "#b8780b");
    ctx.fillStyle = grad;
    ctx.fillRect(-s / 2, -s / 2, s, s);

    // tactile / braille pattern
    ctx.fillStyle = "rgba(86,48,0,.72)";
    if (variant === 0) {
      const pad = s * 0.16, barW = s * 0.075, gap = s * 0.13;
      for (let i = 0; i < 3; i++) {
        const bx = -s / 2 + pad + i * (barW + gap);
        rounded(ctx, bx, -s / 2 + pad, barW, s - pad * 2, barW * 0.42);
        ctx.fill();
        ctx.strokeStyle = "rgba(255,246,210,.28)";
        ctx.lineWidth = 1;
        rounded(ctx, bx + 1, -s / 2 + pad + 1, barW - 2, s - pad * 2 - 2, barW * 0.4);
        ctx.stroke();
      }
      ctx.fillStyle = "rgba(70,38,0,.7)";
      for (let r = 0; r < 3; r++) for (let k = 0; k < 2; k++) {
        ctx.beginPath();
        ctx.arc(s * 0.29 + k * s * 0.09, -s * 0.25 + r * s * 0.11, s * 0.018, 0, Math.PI * 2);
        ctx.fill();
      }
    } else if (variant === 1) {
      const pad = s * 0.16, barH = s * 0.07, gap = s * 0.13;
      for (let i = 0; i < 3; i++) {
        const by = -s / 2 + pad + i * (barH + gap);
        rounded(ctx, -s / 2 + pad, by, s - pad * 2, barH, barH * 0.42);
        ctx.fill();
      }
      ctx.fillStyle = "rgba(70,38,0,.7)";
      for (let r = 0; r < 2; r++) for (let k = 0; k < 3; k++) {
        ctx.beginPath();
        ctx.arc(-s * 0.22 + k * s * 0.1, s * 0.31 + r * s * 0.08, s * 0.017, 0, Math.PI * 2);
        ctx.fill();
      }
    } else {
      const n = 5, step = s * 0.135;
      for (let r = 0; r < n; r++) for (let k = 0; k < n; k++) {
        ctx.beginPath();
        ctx.arc(-s * 0.27 + k * step, -s * 0.27 + r * step, s * 0.022, 0, Math.PI * 2);
        ctx.fill();
      }
    }

    // charred edge, then erase an irregular border so the card burns inward
    const char = ctx.createRadialGradient(0, 0, s * 0.2, 0, 0, s * 0.72);
    char.addColorStop(0, "rgba(20,8,0,0)");
    char.addColorStop(0.62, `rgba(30,12,0,${0.18 * local})`);
    char.addColorStop(1, `rgba(10,4,0,${0.88 * local})`);
    ctx.fillStyle = char;
    ctx.fillRect(-s / 2, -s / 2, s, s);

    ctx.globalCompositeOperation = "destination-out";
    const inner = s * (0.62 - local * 0.5);
    const mask = ctx.createRadialGradient(0, 0, Math.max(0, inner), 0, 0, s * 0.78);
    mask.addColorStop(0, "rgba(0,0,0,0)");
    mask.addColorStop(0.58, "rgba(0,0,0,0.12)");
    mask.addColorStop(1, "rgba(0,0,0,1)");
    ctx.fillStyle = mask;
    ctx.fillRect(-s / 2, -s / 2, s, s);

    const edges = 22;
    for (let i = 0; i < edges; i++) {
      const a = (i / edges) * Math.PI * 2 + 0.37;
      const rr = s * (0.47 + 0.035 * Math.sin(i * 7.1 + variant));
      const bx = Math.cos(a) * rr;
      const by = Math.sin(a) * rr * 0.92;
      const rad = s * (0.012 + 0.04 * local) * (0.6 + 0.5 * Math.sin(i * 3.7 + variant));
      ctx.globalAlpha = smooth(0.04, 0.9, local);
      ctx.beginPath();
      ctx.arc(bx, by, Math.max(0.5, rad), 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.globalAlpha = 1;
    ctx.globalCompositeOperation = "source-over";
    ctx.restore();

    // ember edge
    if (local > 0.02 && local < 0.97) {
      ctx.save();
      ctx.globalCompositeOperation = "lighter";
      ctx.strokeStyle = `rgba(255,150,40,${0.35 + 0.35 * Math.sin(now * 0.012 + variant)})`;
      ctx.lineWidth = Math.max(1, s * 0.012);
      ctx.shadowColor = "#ff9a2a";
      ctx.shadowBlur = s * 0.18;
      rounded(ctx, -s / 2 + 1, -s / 2 + 1, s - 2, s - 2, s * 0.07);
      ctx.stroke();
      ctx.restore();
    }
    ctx.restore();
  }

  function spawnSparkAt(cx, cy, size, now) {
    const a = Math.random() * Math.PI * 2;
    const r = size * (0.3 + Math.random() * 0.28);
    sparks.push({
      x: cx + Math.cos(a) * r,
      y: cy + Math.sin(a) * r * 0.9,
      vx: (Math.random() - 0.5) * 16,
      vy: -10 - Math.random() * 26,
      life: 0.7 + Math.random() * 0.8,
      age: 0,
      size: 0.8 + Math.random() * 2,
    });
  }

  function roundRectHighlight(x, y, w, h) {
    ctx.save();
    ctx.strokeStyle = "rgba(255,246,210,.3)";
    ctx.lineWidth = 1;
    rounded(ctx, x + 1, y + 1, w - 2, h - 2, w * 0.4);
    ctx.stroke();
    ctx.restore();
  }

  function spawnSpark(now) {
    if (burnP < 0.08 || burnP > 0.98) return;
    const c = center();
    const a = Math.random() * Math.PI * 2;
    const r = Math.min(W, H) * (0.08 + Math.random() * 0.1);
    sparks.push({
      x: c.x + Math.cos(a) * r,
      y: c.y + Math.sin(a) * r * 0.86,
      vx: (Math.random() - 0.5) * 18,
      vy: -12 - Math.random() * 30,
      life: 0.8 + Math.random() * 0.9,
      age: 0,
      size: 1 + Math.random() * 2.2,
    });
  }

  function drawSparks(dt) {
    ctx.save();
    ctx.globalCompositeOperation = "lighter";
    for (let i = sparks.length - 1; i >= 0; i--) {
      const p = sparks[i];
      p.age += dt;
      if (p.age > p.life) { sparks.splice(i, 1); continue; }
      p.x += p.vx * dt;
      p.y += p.vy * dt;
      p.vy += 10 * dt;
      const a = 1 - p.age / p.life;
      ctx.globalAlpha = a;
      ctx.fillStyle = a > 0.5 ? "#ffe6a8" : "#ff8a2a";
      ctx.beginPath();
      ctx.arc(p.x, p.y, p.size * (0.6 + a * 0.6), 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.restore();
    ctx.globalAlpha = 1;
  }

  function drawCane(now) {
    if (use3DBurn && burn3d && burn3d.setCane) return;
    if (caneAlpha <= 0.01) return;
    const c = center();
    const ringR = Math.min(W, H) * 0.205;
    let tx = tip.x, ty = tip.y;
    if (phase === "draw" && !pointer.down) {
      idleAngle += 0.0015;
      tx = c.x + Math.cos(idleAngle) * ringR;
      ty = c.y + Math.sin(idleAngle) * ringR;
    }
    if (phase === "draw" && pointer.down) {
      tx = pointer.x; ty = pointer.y;
    }
    tip.x += (tx - tip.x) * 0.3;
    tip.y += (ty - tip.y) * 0.3;

    const side = tip.x < c.x ? 1 : -1;
    const angle = side * (1.02 + Math.sin(now * 0.0012) * 0.02);
    const len = Math.min(W, H) * 0.42;

    ctx.save();
    ctx.globalAlpha = caneAlpha;
    ctx.translate(tip.x, tip.y);
    ctx.rotate(angle);

    // shadow
    ctx.save();
    ctx.translate(10, 18);
    ctx.rotate(-angle);
    ctx.filter = "blur(14px)";
    ctx.fillStyle = "rgba(0,0,0,.45)";
    ctx.fillRect(-8, 0, 26, len * 0.9);
    ctx.restore();

    // shaft
    const g = ctx.createLinearGradient(-7, 0, 9, 0);
    g.addColorStop(0, "#d8d3c6");
    g.addColorStop(0.35, "#ffffff");
    g.addColorStop(0.68, "#f4efe2");
    g.addColorStop(1, "#b9b2a3");
    ctx.fillStyle = g;
    rounded(ctx, -6.2, 22, 12.4, len, 6.2);
    ctx.fill();
    ctx.strokeStyle = "rgba(44,38,28,.4)";
    ctx.lineWidth = 1.2;
    ctx.stroke();

    // highlight
    ctx.strokeStyle = "rgba(255,255,255,.75)";
    ctx.lineWidth = 1.4;
    ctx.beginPath();
    ctx.moveTo(-2.4, 30);
    ctx.lineTo(-2.4, len - 18);
    ctx.stroke();

    // red tip
    ctx.fillStyle = "#d93a2b";
    rounded(ctx, -6.2, 0, 12.4, 30, 6.2);
    ctx.fill();
    ctx.fillStyle = "rgba(255,120,90,.65)";
    rounded(ctx, -2.4, 4, 3.2, 22, 1.6);
    ctx.fill();

    // grip / handle
    ctx.fillStyle = "#15130f";
    rounded(ctx, -9, len - 86, 18, 88, 9);
    ctx.fill();
    ctx.strokeStyle = "rgba(255,230,168,.28)";
    ctx.lineWidth = 1;
    ctx.stroke();
    for (let i = 0; i < 5; i++) {
      ctx.strokeStyle = `rgba(255,230,168,${0.12 + i * 0.02})`;
      ctx.beginPath();
      ctx.moveTo(-7, len - 74 + i * 14);
      ctx.lineTo(7, len - 74 + i * 14);
      ctx.stroke();
    }
    // wrist strap
    ctx.strokeStyle = "rgba(240,180,41,.7)";
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.arc(0, len - 6, 13, 0.2, Math.PI - 0.4);
    ctx.stroke();

    // contact glow
    if (pointer.down && phase === "draw") {
      ctx.save();
      ctx.rotate(-angle);
      ctx.globalCompositeOperation = "lighter";
      const rg = ctx.createRadialGradient(0, 0, 0, 0, 0, 32);
      rg.addColorStop(0, "rgba(255,230,168,.75)");
      rg.addColorStop(1, "rgba(240,180,41,0)");
      ctx.fillStyle = rg;
      ctx.beginPath();
      ctx.arc(0, 0, 32, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    }
    ctx.restore();
    ctx.globalAlpha = 1;
  }

  function drawDrawRing() {
    if (phase !== "draw") return;
    const c = center();
    const r = Math.min(W, H) * 0.205;
    ctx.save();
    ctx.lineWidth = 1;
    ctx.strokeStyle = "rgba(255,230,168,.16)";
    ctx.setLineDash([3, 9]);
    ctx.beginPath();
    ctx.arc(c.x, c.y, r, 0, Math.PI * 2);
    ctx.stroke();
    ctx.setLineDash([]);
    ctx.strokeStyle = "rgba(240,180,41,.55)";
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.arc(c.x, c.y, r, -Math.PI / 2, -Math.PI / 2 + Math.PI * 2 * drawP);
    ctx.stroke();
    ctx.restore();
  }

  function drawFinish(now) {
    const t = clamp((now - finishAt) / 950, 0, 1);
    ctx.save();
    ctx.globalCompositeOperation = "lighter";
    const flash = Math.max(0, 1 - t * 3.2);
    if (flash > 0) {
      const c = center();
      const g = ctx.createRadialGradient(c.x, c.y, 0, c.x, c.y, Math.max(W, H) * 0.55);
      g.addColorStop(0, `rgba(255,246,220,${flash * 0.95})`);
      g.addColorStop(0.3, `rgba(255,205,100,${flash * 0.55})`);
      g.addColorStop(1, "rgba(240,180,41,0)");
      ctx.fillStyle = g;
      ctx.fillRect(0, 0, W, H);
    }
    ctx.restore();

    const c = center();
    const shards = buildShards(44, 19, c.x, c.y);
    for (const s of shards) {
      const local = clamp((t - s.delay) / 0.55, 0, 1);
      if (local <= 0) continue;
      const e = easeOut(local);
      const alpha = 1 - smooth(0.45, 1, local);
      if (alpha <= 0.01) continue;
      const tx = s.cx + s.ux * s.drift * s.depth * e;
      const ty = s.cy + s.uy * s.drift * s.depth * e + H * s.fall * e * e;
      ctx.save();
      ctx.translate(tx, ty);
      ctx.rotate(s.rot * e);
      ctx.globalAlpha = alpha;
      ctx.beginPath();
      ctx.moveTo(s.pts[0][0], s.pts[0][1]);
      for (let i = 1; i < s.pts.length; i++) ctx.lineTo(s.pts[i][0], s.pts[i][1]);
      ctx.closePath();
      const g = ctx.createLinearGradient(s.cx - 180, s.cy - 180, s.cx + 180, s.cy + 180);
      g.addColorStop(0, "rgba(255,246,220,.9)");
      g.addColorStop(0.4, "rgba(240,180,41,.7)");
      g.addColorStop(1, "rgba(125,75,8,.62)");
      ctx.fillStyle = g;
      ctx.fill();
      ctx.strokeStyle = "rgba(255,238,198,.75)";
      ctx.lineWidth = 1.2;
      ctx.stroke();
      ctx.restore();
    }
    ctx.globalAlpha = 1;
  }

  function buildShards(count, seed, ox, oy) {
    let a = seed;
    const rnd = () => {
      a = (a + 0x6D2B79F5) >>> 0;
      let t = Math.imul(a ^ (a >>> 15), 1 | a);
      t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
      return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
    };
    const rays = 9;
    const R = Math.hypot(Math.max(ox, W - ox), Math.max(oy, H - oy));
    const step = Math.PI * 2 / rays;
    const angles = Array.from({ length: rays }, (_, k) => k * step + (rnd() - 0.5) * step * 0.5);
    const rings = [0.2, 0.55, 1.25];
    const rows = [];
    let prev = new Array(rays).fill(0);
    for (let ri = 0; ri < rings.length; ri++) {
      const row = [];
      for (let k = 0; k < rays; k++) {
        const aa = angles[k] + (ri ? (rnd() - 0.5) * step * 0.2 : 0);
        let rr = R * rings[ri] * (0.9 + rnd() * 0.2);
        if (ri) rr = Math.max(rr, prev[k] * 1.15);
        row.push({ x: ox + Math.cos(aa) * rr, y: oy + Math.sin(aa) * rr });
        prev[k] = rr;
      }
      rows.push(row);
    }
    const out = [];
    const add = (pts) => {
      let cx = 0, cy = 0;
      for (const p of pts) { cx += p.x; cy += p.y; }
      cx /= pts.length; cy /= pts.length;
      const dx = cx - ox, dy = cy - oy, d = Math.hypot(dx, dy);
      const dn = Math.min(1, d / R);
      const aa = Math.atan2(dy, dx) + (rnd() - 0.5) * 0.6;
      out.push({
        cx, cy, pts: pts.map((p) => [p.x, p.y]),
        ux: Math.cos(aa), uy: Math.sin(aa), distN: dn,
        delay: 0.22 * Math.pow(dn, 0.9) * (0.55 + 0.45 * rnd()),
        drift: R * (0.03 + 0.1 * rnd()),
        depth: 0.7 + 0.6 * rnd(),
        rot: (5 + 9 * rnd()) * (rnd() < 0.5 ? -1 : 1) * Math.PI / 180,
        fall: 0.01 + 0.022 * rnd(),
      });
    };
    add(rows[0]);
    for (let ri = 1; ri < rows.length; ri++) {
      for (let k = 0; k < rays; k++) {
        const k0 = (k + rays - 1) % rays;
        const p0 = rows[ri - 1][k0], p1 = rows[ri - 1][k], p2 = rows[ri][k], p3 = rows[ri][k0];
        add([p0, p1, p2]); add([p0, p2, p3]);
      }
    }
    return out;
  }

  function spawnFlash() {
    if (phase !== "loader") return;
    const c = center();
    const el = document.createElement("span");
    el.className = "flash-word";
    const slot = flashSlot++ % 11;
    const ang = (slot / 11) * Math.PI * 2 + (Math.random() - 0.5) * 0.18;
    const rad = Math.min(W, H) * (slot % 2 ? 0.28 : 0.37);
    const x = c.x + Math.cos(ang) * rad * (W > H ? 1.55 : 0.84);
    const y = c.y + Math.sin(ang) * rad * 0.8;
    el.textContent = words[(Math.random() * words.length) | 0];
    el.style.left = `${clamp(x, 70, W - 110)}px`;
    el.style.top = `${clamp(y, 56, H - 76)}px`;
    el.style.fontSize = `${12 + Math.random() * 16}px`;
    el.style.letterSpacing = `${0.06 + Math.random() * 0.12}em`;
    el.style.color = Math.random() < 0.22 ? "rgba(255,246,220,.92)" : "rgba(255,214,120,.86)";
    el.style.transform = `rotate(${(Math.random() - 0.5) * 6}deg)`;
    flashEl.appendChild(el);
    setTimeout(() => el.remove(), 1600);
  }

  function beginHold() {
    if (phase !== "loader") return;
    phase = "hold";
    holdStart = performance.now();
    holdP = 0;
    if (flashTimer) { clearInterval(flashTimer); flashTimer = 0; }
    loaderEl.classList.add("is-off");
    holdEl.classList.add("is-on");
    if (use3DBurn && burn3d) {
      burn3d.setProgress(1);
      if (burn3d.setCane) burn3d.setCane(false);
      if (burn3d.setHold) burn3d.setHold(true);
    }
    skipEl.classList.add("is-on");
    // clear stray flash words
    setTimeout(() => { if (phase === "hold") flashEl.innerHTML = ""; }, 900);
    playFx("loader");
  }

  function beginDraw() {
    if (phase !== "hold") return;
    phase = "draw";
    if (use3DBurn && burn3d && burn3d.setHold) burn3d.setHold(false);
    holdEl.classList.remove("is-on");
    drawEl.classList.add("is-on");
    caneAlpha = 0;
    lastAngle = null;
    playFx("whoosh");
  }

  function completeDraw() {
    if (phase !== "draw" || finished) return;
    phase = "finish";
    finished = true;
    finishAt = performance.now();
    drawEl.classList.remove("is-on");
    skipEl.classList.remove("is-on");
    playFx("glass-shatter");
    if (use3DBurn && burn3d) { if (burn3d.setHold) burn3d.setHold(false); if (burn3d.setCane) burn3d.setCane(false); burn3d.setActive(false); }
    setTimeout(() => {
      root.classList.add("is-off");
      window.dispatchEvent(new CustomEvent("bw:opening-done"));
    }, 340);
    if (use3DBurn && burn3d) burn3d.setActive(false);
    setTimeout(() => {
      root.style.display = "none";
      if (raf) cancelAnimationFrame(raf);
    }, 1250);
  }

  function finishNow() {
    if (finished) return;
    phase = "finish";
    finished = true;
    finishAt = performance.now();
    playFx("glass-shatter");
    if (use3DBurn && burn3d) { if (burn3d.setHold) burn3d.setHold(false); if (burn3d.setCane) burn3d.setCane(false); burn3d.setActive(false); }
    setTimeout(() => {
      root.classList.add("is-off");
      window.dispatchEvent(new CustomEvent("bw:opening-done"));
    }, 120);
    if (use3DBurn && burn3d) burn3d.setActive(false);
    setTimeout(() => {
      root.style.display = "none";
      if (raf) cancelAnimationFrame(raf);
    }, 1000);
  }

  /* ---------- audio (best effort; unlocked by the first gesture) ---------- */
  const fx = {};
  function playFx() {
    // 只保留背景轻音乐；开场不再播放音效
  }

  /* ---------- hold ---------- */
  function setHold(v) {
    holdP = clamp(v, 0, 1);
    holdFill.style.strokeDashoffset = String(327 * (1 - holdP));
    if (holdP >= 1) beginDraw();
  }

  function startHold(e) {
    if (phase !== "hold") return;
    if (e) e.preventDefault();
    holding = true;
    holdStart = performance.now();
    playFx("hold-button");
  }
  function endHold() {
    holding = false;
  }

  /* ---------- draw ---------- */
  function angleAt(x, y) {
    const c = center();
    return Math.atan2(y - c.y, x - c.x);
  }

  function onPointerMove(e) {
    pointer.x = e.clientX; pointer.y = e.clientY;
    if (phase === "draw" && drawing) {
      const c = center();
      const r = Math.min(W, H) * 0.205;
      const d = Math.hypot(e.clientX - c.x, e.clientY - c.y);
      if (d > r * 0.25) {
        const a = angleAt(e.clientX, e.clientY);
        if (lastAngle != null) {
          let da = a - lastAngle;
          while (da > Math.PI) da -= Math.PI * 2;
          while (da < -Math.PI) da += Math.PI * 2;
          if (Math.abs(da) < 1.2) drawP = clamp(drawP + Math.abs(da) / (Math.PI * 2) * 1.08, 0, 1);
        }
        lastAngle = a;
      }
      drawFill.style.strokeDashoffset = String(515 * (1 - drawP));
      if (drawP >= 1) completeDraw();
    }
  }

  function onPointerDown(e) {
    pointer.down = true;
    pointer.x = e.clientX; pointer.y = e.clientY;
    if (phase === "hold" && holdEl.classList.contains("is-on")) {
      const rect = holdRing.getBoundingClientRect();
      const inRing = e.clientX >= rect.left - 30 && e.clientX <= rect.right + 30 && e.clientY >= rect.top - 30 && e.clientY <= rect.bottom + 30;
      if (inRing) startHold(e);
    }
    if (phase === "draw") {
      drawing = true;
      lastAngle = angleAt(e.clientX, e.clientY);
      playFx("click");
    }
  }

  function onPointerUp() {
    pointer.down = false;
    holding = false;
    drawing = false;
    lastAngle = null;
  }

  /* ---------- animation ---------- */
  function frame(now) {
    const dt = Math.min(0.05, (now - lastT) / 1000);
    lastT = now;
    drawBackdrop(now);

    if (phase === "loader") {
      loaderP = clamp((now - started) / LOAD_MS, 0, 1);
      const eased = Math.pow(loaderP, 0.72);
      burnP = smooth(0, 0.82, loaderP);
      const n = Math.max(0, Math.round(99 * (1 - eased)));
      countEl.textContent = String(n).padStart(2, "0");
      pctEl.textContent = `${Math.round((1 - loaderP) * 100)}%`;
      if (loaderP >= 1) beginHold();
    }

    if (phase === "hold") {
      if (holding) setHold((now - holdStart) / HOLD_MS);
      else if (holdP > 0) setHold(Math.max(0, holdP - dt * 0.6));
    }

    if (phase === "draw") {
      caneAlpha = Math.min(1, caneAlpha + dt * 2.2);
      if (drawing) {
        drawP = clamp(drawP + dt * 0.085, 0, 1);
        drawFill.style.strokeDashoffset = String(515 * (1 - drawP));
        if (drawP >= 1) completeDraw();
      }
    }

    if (phase === "finish") {
      caneAlpha = Math.max(0, caneAlpha - dt * 3);
    }

    if (phase === "loader" || phase === "hold") {
      // burn slowly continues as the hold ring appears
      if (phase === "hold") burnP = Math.min(1, burnP + dt * 0.08);
      if (use3DBurn && burn3d) {
        burn3d.setProgress(burnP);
      } else {
        drawBurnCards(now);
      }
      if (Math.random() < 0.55) spawnSpark(now);
      drawSparks(dt);
    }

    if (phase === "draw" && use3DBurn && burn3d && burn3d.setCane) {
      const c = center();
      const ringR = Math.min(W, H) * 0.205;
      idleAngle += 0.0015;
      const tx = pointer.down ? pointer.x : c.x + Math.cos(idleAngle) * ringR;
      const ty = pointer.down ? pointer.y : c.y + Math.sin(idleAngle) * ringR;
      burn3d.setCane(true, tx / W, ty / H, drawP);
    } else if (use3DBurn && burn3d && burn3d.setCane) {
      burn3d.setCane(false);
    }

    drawDrawRing();
    drawCane(now);

    if (phase === "finish") drawFinish(now);

    raf = requestAnimationFrame(frame);
  }

  /* ---------- events ---------- */
  addEventListener("resize", resize);
  addEventListener("pointermove", onPointerMove, { passive: true });
  addEventListener("pointerdown", onPointerDown, { passive: false });
  addEventListener("pointerup", onPointerUp);
  addEventListener("pointercancel", onPointerUp);
  holdEl.addEventListener("pointerdown", startHold);
  addEventListener("keydown", (e) => {
    if (phase === "hold" && (e.key === " " || e.key === "Enter")) { e.preventDefault(); startHold(e); }
    else if (phase === "draw" && (e.key === " " || e.key === "Enter")) { e.preventDefault(); drawing = true; }
  });
  addEventListener("keyup", (e) => {
    if (e.key === " " || e.key === "Enter") { holding = false; drawing = false; lastAngle = null; }
  });
  skipEl.addEventListener("click", finishNow);
  setTimeout(() => skipEl.classList.add("is-on"), 2800);

  function attachBurn3D() {
    if (window.__BWBurn3D) {
      burn3d = window.__BWBurn3D;
      use3DBurn = true;
      burn3d.setActive(true);
      burn3d.setProgress(burnP);
      return;
    }
    setTimeout(attachBurn3D, 120);
  }
  attachBurn3D();

  resize();
  started = performance.now();
  lastT = started;
  const preview = new URLSearchParams(location.search).get("opening");
  if (preview === "hold") {
    started = performance.now() - LOAD_MS - 40;
  } else if (preview === "draw") {
    phase = "draw";
    burnP = 1;
    loaderEl.classList.add("is-off");
    drawEl.classList.add("is-on");
    caneAlpha = 1;
    drawP = 0.38;
    drawFill.style.strokeDashoffset = String(515 * (1 - drawP));
  } else if (preview === "skip") {
    setTimeout(finishNow, 60);
  }
  flashTimer = setInterval(spawnFlash, 170);
  if (phase === "loader") spawnFlash();
  raf = requestAnimationFrame(frame);
})();
