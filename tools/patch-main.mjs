#!/usr/bin/env node
/**
 * Surgical patches for Zero's minified main.js.
 * Every anchor is exact; if an anchor is missing and the replacement is not
 * already present, the script stops before writing anything.
 *
 * Run: node tools/patch-main.mjs
 */
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const MAIN = path.join(ROOT, 'main.js');
const BAK = path.join(ROOT, 'main.js.original');

if (!fs.existsSync(BAK)) {
  fs.copyFileSync(MAIN, BAK);
  console.log('backup → main.js.original');
}

let src = fs.readFileSync(MAIN, 'utf8');

const patches = [
  // ── assets ────────────────────────────────────────────────────────────
  {
    name: 'texts atlas → Chinese PNG',
    find: '{type:`ktx2`,key:`textsAtlas`,path:`assets/atlases/texts.ktx2`}',
    replace: '{type:`texture`,key:`textsAtlas`,path:`assets/story/texts-zh.png`}',
  },
  {
    name: 'world map → Wuhan illustration',
    find: '{type:`ktx2`,key:`worldMap`,path:`assets/atlases/world.ktx2`}',
    replace: '{type:`texture`,key:`worldMap`,path:`assets/story/wuhan-3d.png`}',
  },
  {
    name: 'world map still → webp',
    find: 'assets/story/wuhan-3d.png',
    replace: 'assets/story/wuhan-3d.webp',
  },
  {
    name: 'stage2 video desktop',
    find: 'assets/videos/stage2_background_video-desktop.mp4',
    replace: 'assets/story/walk-film-36s.mp4',
  },
  {
    name: 'stage2 video mobile',
    find: 'assets/videos/stage2_background_video-mobile.mp4',
    replace: 'assets/story/walk-film-36s.mp4',
  },
  {
    name: 'long film path desktop',
    find: 'assets/story/walk-loop-desktop.mp4',
    replace: 'assets/story/walk-film-36s.mp4',
  },
  {
    name: 'long film path mobile',
    find: 'assets/story/walk-loop-mobile.mp4',
    replace: 'assets/story/walk-film-36s.mp4',
  },

  // ── UI copy ───────────────────────────────────────────────────────────
  { name: 'draw prompt', find: 'DRAW A ZERO', replace: '沿着盲道走', all: true },
  { name: 'scroll label', find: 'textContent=`SCROLL`', replace: 'textContent=`向下滚动`' },
  { name: 'xp alt', find: 'alt=`XP`', replace: 'alt=`步数`' },
  { name: 'xp label', find: 'textContent=`XP`', replace: 'textContent=`步数`' },
  {
    name: 'ruler stage labels',
    find: 'cv=[{id:`stage1`,label:`-100 BZ`},{id:`stage2`,label:`-75 BZ`},{id:`stage3`,label:`-50 BZ`},{id:`stage4`,label:`-25 BZ`},{id:`stage5`,label:`0 BZ`}]',
    replace: 'cv=[{id:`stage1`,label:`壹`},{id:`stage2`,label:`贰`},{id:`stage3`,label:`叁`},{id:`stage4`,label:`肆`},{id:`stage5`,label:`终`}]',
  },
  { name: 'ruler tick 1', find: '`-100 BZ`', replace: '`壹`', all: true },
  { name: 'ruler tick 2', find: '`-75 BZ`', replace: '`贰`', all: true },
  { name: 'ruler tick 3', find: '`-50 BZ`', replace: '`叁`', all: true },
  { name: 'ruler tick 4', find: '`-25 BZ`', replace: '`肆`', all: true },
  { name: 'ruler tick 5', find: '`0 BZ`', replace: '`终`', all: true },
  { name: 'waitlist CTA', find: 'Join Beta', replace: '阅读全文', all: true },
  { name: 'waitlist blurb', find: 'Beta is open to everyone.', replace: '完整报道 · 全部图表' },
  { name: 'waitlist start', find: 'Start now', replace: '打开' },
  { name: 'aria audio', find: 'Toggle audio', replace: '声音开关' },
  { name: 'aria continue', find: 'Continue to next stage', replace: '继续' },
  { name: 'aria ruler', find: 'Go to stage ', replace: '前往 ', all: true },
  { name: 'aria zoom in', find: 'Zoom in', replace: '放大' },
  { name: 'aria zoom out', find: 'Zoom out', replace: '缩小' },
  { name: 'aria prev marker', find: 'Previous company', replace: '上一个点位' },
  { name: 'aria next marker', find: 'Next company', replace: '下一个点位' },
  { name: 'aria menu', find: 'setAttribute(`aria-label`,`Menu`)', replace: 'setAttribute(`aria-label`,`目录`)', all: true },
  { name: 'outbound link', find: 'Visit learnwithzero.com', replace: '返回开头' },
  { name: 'back label', find: '`Back`', replace: '`返回`', all: true },

  // ── hold labels (two gates, different verbs) ──────────────────────────
  { name: 'hold gate 1', find: 'TAP\nHOLD', replace: '敲下盲杖', first: true },
  { name: 'hold gate 2', find: 'TAP\nHOLD', replace: '翻到下一页', first: true },

  // ── expose app + stage to story.js ────────────────────────────────────
  {
    name: 'expose draw instance',
    find: 'window.addEventListener(`pointermove`,Zk),window.addEventListener(`pointerdown`,Qk)',
    replace: 'window.__BWDraw=Nk;window.addEventListener(`pointermove`,Zk),window.addEventListener(`pointerdown`,Qk)',
  },
  {
    name: 'expose draw hint',
    find: 'Ok=new EO(ik),Ek&&Ek.enter();',
    replace: 'Ok=new EO(ik),window.__BWDrawHint=Ok,Ek&&Ek.enter();',
  },
  {
    name: 'expose stage manager',
    find: ';function hA(){$O&&$O.begin()',
    replace: ';window.__BWStageMgr=lA;function hA(){$O&&$O.begin()',
  },
  {
    name: 'hide loader hand',
    find: 'sk.add(Ek.group)),bk.uniforms.uOpacity.value=1',
    replace: 'sk.add(Ek.group)),Ek.group.visible=false,bk.uniforms.uOpacity.value=1',
  },
  {
    name: 'bridge stage1',
    find: 'id:`stage1`,scrollVh:175,autoScroll:!1,async enter(e){if(e.onStage1Entered',
    replace: 'id:`stage1`,scrollVh:175,autoScroll:!1,async enter(e){window.__BW=e;window.__BWStage="stage1";if(e.onStage1Entered',
  },
  {
    name: 'early long-film video',
    find: 'window.__BW=e;window.__BWStage="stage1";if(e.onStage1Entered',
    replace: 'window.__BW=e;window.__BWStage="stage1";if(!e._stage2Video){try{let v=Dv("/");let vt=new sc(v);vt.colorSpace=W;e._stage2Video=v;e._stage2VideoTex=vt;e._stage2VideoPrefetch=v;window.__BWVideo={el:v,tex:vt};}catch(_){}}window.__BWCanvasTexture=(c)=>{try{const t=new dc(c);t.colorSpace=W;t.needsUpdate=true;return t}catch(_){return null}};if(e.onStage1Entered',
  },
  {
    name: 'keep stage2 video alive',
    find: 'e._stage2Video&&=(Av(e._stage2Video),null),e._stage2VideoTex&&=(e._stage2VideoTex.dispose(),null)',
    replace: 'e._stage2Video&&=(window.__BWVideo?e._stage2Video:(Av(e._stage2Video),null)),e._stage2VideoTex&&=(window.__BWVideo?e._stage2VideoTex:(e._stage2VideoTex.dispose(),null))',
  },
  {
    name: 'bridge stage2',
    find: 'id:`stage2`,scrollVh:250,autoScroll:!1,advanceAtEnd:!0,advanceThreshold:.99,enter(e){e.assetLoader.loadStageAssets',
    replace: 'id:`stage2`,scrollVh:250,autoScroll:!1,advanceAtEnd:!0,advanceThreshold:.99,enter(e){window.__BW=e;window.__BWStage="stage2";e.assetLoader.loadStageAssets',
  },
  {
    name: 'bridge stage3',
    find: 'id:`stage3`,scrollVh:325,autoScroll:!1,deferPreviousTeardown:!0,async enter(e){if(e.assetLoader.loadStageAssets',
    replace: 'id:`stage3`,scrollVh:325,autoScroll:!1,deferPreviousTeardown:!0,async enter(e){window.__BW=e;window.__BWStage="stage3";if(e.assetLoader.loadStageAssets',
  },
  {
    name: 'bridge stage4',
    find: 'id:`stage4`,scrollVh:368,autoScroll:!1,advanceAtEnd:!0,advanceThreshold:.99,async enter(e){e.ui.setPageTheme',
    replace: 'id:`stage4`,scrollVh:368,autoScroll:!1,advanceAtEnd:!0,advanceThreshold:.99,async enter(e){window.__BW=e;window.__BWStage="stage4";e.ui.setPageTheme',
  },
  {
    name: 'bridge stage5',
    find: 'id:`stage5`,scrollVh:50,autoScroll:!1,async enter(e){e.ui.setPageTheme',
    replace: 'id:`stage5`,scrollVh:50,autoScroll:!1,async enter(e){window.__BW=e;window.__BWStage="stage5";e.ui.setPageTheme',
  },
  {
    name: 'bridge map plane',
    find: 'e.scene.add(u);let d=10*.075',
    replace: 'e.scene.add(u);window.__BWMap={plane:u,camera:e._stage5OrthoCamera};let d=10*.075',
  },
];

let changed = 0;
for (const p of patches) {
  const hasFind = src.includes(p.find);
  const hasRepl = src.includes(p.replace);
  if (!hasFind) {
    if (hasRepl) {
      console.log(`skip (already applied): ${p.name}`);
      continue;
    }
    console.error(`\n✗ anchor missing: ${p.name}\n  ${JSON.stringify(p.find).slice(0, 200)}`);
    process.exit(1);
  }
  if (p.first) {
    const i = src.indexOf(p.find);
    src = src.slice(0, i) + p.replace + src.slice(i + p.find.length);
  } else if (p.all) {
    src = src.split(p.find).join(p.replace);
  } else {
    const n = src.split(p.find).length - 1;
    if (n !== 1) {
      console.error(`\n✗ expected 1 occurrence, found ${n}: ${p.name}`);
      process.exit(1);
    }
    src = src.replace(p.find, p.replace);
  }
  changed++;
  console.log(`✓ ${p.name}`);
}

fs.writeFileSync(MAIN, src);
console.log(`\napplied ${changed} patches → main.js`);
