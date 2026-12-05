/* ============================================================
   盲道 × Zero — procedural night-street background film
   Renders to an offscreen canvas; the Zero bgPass samples it as a
   CanvasTexture. The 3D hand / text / glass shards stay on top.
   ============================================================ */
import * as THREE from 'three';
import { RGBELoader } from '../../vendor/jsm/loaders/RGBELoader.js';
import { EffectComposer } from '../../vendor/jsm/postprocessing/EffectComposer.js';
import { RenderPass } from '../../vendor/jsm/postprocessing/RenderPass.js';
import { UnrealBloomPass } from '../../vendor/jsm/postprocessing/UnrealBloomPass.js';
import { OutputPass } from '../../vendor/jsm/postprocessing/OutputPass.js';

const W = 1600, H = 900;
const canvas = document.createElement('canvas');
canvas.width = W; canvas.height = H;
canvas.id = 'bw-film-canvas';
canvas.setAttribute('aria-hidden', 'true');
document.body.prepend(canvas);

const renderer = new THREE.WebGLRenderer({
  canvas, antialias: true, alpha: false, preserveDrawingBuffer: true,
});
renderer.setPixelRatio(1);
renderer.setSize(W, H, false);
renderer.outputColorSpace = THREE.SRGBColorSpace;
renderer.toneMapping = THREE.ACESFilmicToneMapping;
renderer.toneMappingExposure = 0.8;

const texture = new THREE.CanvasTexture(canvas);
texture.colorSpace = THREE.SRGBColorSpace;
texture.minFilter = THREE.LinearFilter;
texture.magFilter = THREE.LinearFilter;
texture.generateMipmaps = false;

const scene = new THREE.Scene();
scene.background = new THREE.Color(0x040a08);
scene.fog = new THREE.FogExp2(0x050d0a, 0.044);

const camera = new THREE.PerspectiveCamera(60, W / H, 0.1, 140);
camera.position.set(0, 1.45, 4.6);
camera.lookAt(0, 0.45, -12);
scene.add(camera);

/* ---------- first-person blind cane ---------- */
const caneGroup = new THREE.Group();
const caneBase = { x: 0.56, y: -0.82, z: -1.3, rz: 0.52, rx: -0.04 };
caneGroup.position.set(caneBase.x, caneBase.y, caneBase.z);
caneGroup.rotation.set(caneBase.rx, 0, caneBase.rz);
caneGroup.scale.setScalar(0.72);
caneGroup.visible = false;
camera.add(caneGroup);

const caneShaft = new THREE.Mesh(
  new THREE.CylinderGeometry(0.017, 0.014, 1.12, 10),
  new THREE.MeshStandardMaterial({ color: 0xf6f1e4, roughness: 0.28, metalness: 0.18, emissive: 0x2b2418, emissiveIntensity: 0.08 })
);
caneShaft.position.y = 0.56;
caneGroup.add(caneShaft);

const caneTip = new THREE.Mesh(
  new THREE.CylinderGeometry(0.02, 0.02, 0.11, 10),
  new THREE.MeshStandardMaterial({ color: 0xd83b2b, roughness: 0.4, metalness: 0.05, emissive: 0x3a0804, emissiveIntensity: 0.35 })
);
caneTip.position.y = 1.12;
caneGroup.add(caneTip);

const caneGrip = new THREE.Mesh(
  new THREE.CylinderGeometry(0.028, 0.03, 0.2, 10),
  new THREE.MeshStandardMaterial({ color: 0x14120e, roughness: 0.72, metalness: 0.1 })
);
caneGrip.position.y = 0.03;
caneGroup.add(caneGrip);

const glove = new THREE.Mesh(
  new THREE.SphereGeometry(0.072, 10, 8),
  new THREE.MeshStandardMaterial({ color: 0x1a1d19, roughness: 0.85 })
);
glove.scale.set(1.0, 1.22, 0.72);
glove.position.set(0.01, 0.0, 0.04);
caneGroup.add(glove);
const sleeve = new THREE.Mesh(
  new THREE.CylinderGeometry(0.055, 0.09, 0.34, 8),
  new THREE.MeshStandardMaterial({ color: 0x1d2a22, roughness: 0.9 })
);
sleeve.position.set(0.09, -0.12, 0.08);
sleeve.rotation.z = -0.5;
sleeve.rotation.x = 0.2;
caneGroup.add(sleeve);

// visible glove at the lower-right edge, gripping the shaft
const handGroup = new THREE.Group();
handGroup.position.set(0.38, -0.5, -1.1);
handGroup.visible = false;
camera.add(handGroup);
const handGlove = new THREE.Mesh(
  new THREE.SphereGeometry(0.078, 10, 8),
  new THREE.MeshStandardMaterial({ color: 0x8a6248, roughness: 0.78 })
);
handGlove.scale.set(1.0, 1.2, 0.78);
handGroup.add(handGlove);
const handSleeve = new THREE.Mesh(
  new THREE.CylinderGeometry(0.07, 0.115, 0.42, 8),
  new THREE.MeshStandardMaterial({ color: 0x1b2821, roughness: 0.92 })
);
handSleeve.position.set(0.12, -0.2, 0.02);
handSleeve.rotation.z = -0.55;
handSleeve.rotation.x = 0.16;
handGroup.add(handSleeve);

const composer = new EffectComposer(renderer);
composer.setSize(W, H);
composer.addPass(new RenderPass(scene, camera));
const bloomPass = new UnrealBloomPass(new THREE.Vector2(W, H), 0.42, 0.55, 0.82);
composer.addPass(bloomPass);
composer.addPass(new OutputPass());

/* ---------- gradient night sky dome ---------- */
const sky = new THREE.Mesh(
  new THREE.SphereGeometry(90, 32, 16),
  new THREE.ShaderMaterial({
    side: THREE.BackSide, depthWrite: false,
    uniforms: {
      uTop: { value: new THREE.Color(0x020609) },
      uMid: { value: new THREE.Color(0x071a15) },
      uHorizon: { value: new THREE.Color(0x3a2a16) },
    },
    vertexShader: `varying vec3 vPos; void main(){ vPos = position; gl_Position = projectionMatrix * modelViewMatrix * vec4(position,1.0); }`,
    fragmentShader: `
      varying vec3 vPos;
      uniform vec3 uTop; uniform vec3 uMid; uniform vec3 uHorizon;
      void main(){
        float h = clamp(normalize(vPos).y * 0.5 + 0.5, 0.0, 1.0);
        vec3 c = mix(uHorizon, uMid, smoothstep(0.42, 0.58, h));
        c = mix(c, uTop, smoothstep(0.58, 1.0, h));
        gl_FragColor = vec4(c, 1.0);
      }`,
  })
);
sky.renderOrder = -1000;
scene.add(sky);

/* ---------- HDRI: environment only (wet reflections) ---------- */
new RGBELoader().load('./assets/story/hdri/hansaplatz_2k.hdr', (tex) => {
  tex.mapping = THREE.EquirectangularReflectionMapping;
  scene.environment = tex;
  scene.environmentIntensity = 0.38;
});

/* ---------- lights ---------- */
const hemi = new THREE.HemisphereLight(0x3d6f61, 0x050b08, 0.55);
scene.add(hemi);
const moon = new THREE.DirectionalLight(0x9fc9ff, 0.45);
moon.position.set(-6, 10, 3); scene.add(moon);
const stripLight = new THREE.PointLight(0xf0b429, 2.8, 10, 2);
stripLight.position.set(0, 0.45, 1.5); scene.add(stripLight);
const redLight = new THREE.PointLight(0xc0392b, 0, 14, 2);
redLight.position.set(0, 2.2, -8); scene.add(redLight);

/* ---------- wet ground ---------- */
function asphaltTexture() {
  const c = document.createElement('canvas'); c.width = 512; c.height = 512;
  const g = c.getContext('2d');
  g.fillStyle = '#1a201d'; g.fillRect(0, 0, 512, 512);
  for (let i = 0; i < 9000; i++) {
    const v = 20 + Math.random() * 30;
    g.fillStyle = `rgba(${v},${v + 4},${v},${0.08 + Math.random() * 0.22})`;
    g.fillRect(Math.random() * 512, Math.random() * 512, 1 + Math.random() * 2, 1 + Math.random() * 2);
  }
  for (let i = 0; i < 14; i++) {
    g.strokeStyle = 'rgba(8,10,9,.3)'; g.lineWidth = 0.8 + Math.random();
    g.beginPath(); let x = Math.random() * 512, y = Math.random() * 512; g.moveTo(x, y);
    for (let j = 0; j < 5; j++) { x += (Math.random() - 0.5) * 70; y += (Math.random() - 0.5) * 70; g.lineTo(x, y); }
    g.stroke();
  }
  const t = new THREE.CanvasTexture(c);
  t.wrapS = t.wrapT = THREE.RepeatWrapping;
  t.repeat.set(6, 26);
  t.colorSpace = THREE.SRGBColorSpace;
  return t;
}


const ground = new THREE.Mesh(
  new THREE.PlaneGeometry(44, 140),
  new THREE.MeshStandardMaterial({ color: 0xffffff, map: asphaltTexture(), roughness: 0.4, metalness: 0.26, envMapIntensity: 0.5 })
);
ground.rotation.x = -Math.PI / 2; ground.position.z = -55; scene.add(ground);

const puddleMat = new THREE.MeshStandardMaterial({ color: 0x08100d, roughness: 0.07, metalness: 0.72, envMapIntensity: 1.1 });
for (let i = 0; i < 8; i++) {
  const p = new THREE.Mesh(new THREE.CircleGeometry(0.55 + Math.random() * 0.9, 24), puddleMat);
  p.rotation.x = -Math.PI / 2;
  p.position.set((Math.random() - 0.5) * 5, 0.004, 2 - i * 4.2);
  scene.add(p);
}

/* curbs */
const curbMat = new THREE.MeshStandardMaterial({ color: 0x252b27, roughness: 0.9, metalness: 0.05 });
for (const side of [-1, 1]) {
  const curb = new THREE.Mesh(new THREE.BoxGeometry(0.24, 0.14, 120), curbMat);
  curb.position.set(side * 3.72, 0.07, -48);
  scene.add(curb);
}

/* shop signs / neon strips */
const signColors = [0xf0b429, 0x8fd9c0, 0xc0392b, 0x7fb3d5, 0xff8a4c];
for (let i = 0; i < 12; i++) {
  const side = i % 2 ? 1 : -1;
  const x = side * (5.2 + Math.random() * 0.9);
  const z = -8 - i * 5.2;
  const y = 1.9 + Math.random() * 2.1;
  const col = signColors[i % signColors.length];
  const w = 0.9 + Math.random() * 0.9, h = 0.26 + Math.random() * 0.22;
  const sign = new THREE.Mesh(
    new THREE.PlaneGeometry(w, h),
    new THREE.MeshBasicMaterial({ color: col, transparent: true, opacity: 0.88, side: THREE.DoubleSide })
  );
  sign.position.set(x, y, z);
  sign.rotation.y = side > 0 ? -Math.PI / 2 : Math.PI / 2;
  scene.add(sign);
  const back = new THREE.Mesh(new THREE.BoxGeometry(0.05, h + 0.06, w + 0.06), new THREE.MeshStandardMaterial({ color: 0x0a100d, roughness: 0.8 }));
  back.position.set(x + side * 0.03, y, z); scene.add(back);
  if (i < 5) {
    const pl = new THREE.PointLight(col, 0.9, 4.5, 2);
    pl.position.set(x - side * 0.35, y - 0.2, z); scene.add(pl);
  }
}

/* utility box + bins */
const propMat = new THREE.MeshStandardMaterial({ color: 0x17201c, roughness: 0.7, metalness: 0.2 });
for (const [x, z, w, h, d] of [[2.9, -11, 0.5, 0.8, 0.4], [-3.1, -18, 0.6, 1.0, 0.5], [3.2, -29, 0.55, 0.9, 0.45]]) {
  const b = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), propMat);
  b.position.set(x, h / 2, z); scene.add(b);
}

const seamMat = new THREE.MeshBasicMaterial({ color: 0x050b09 });
for (let z = 3; z > -70; z -= 2.4) {
  const seam = new THREE.Mesh(new THREE.BoxGeometry(9, 0.005, 0.018), seamMat);
  seam.position.set(0, 0.006, z); scene.add(seam);
}

/* ---------- tactile strip ---------- */
const tileGeo = new THREE.BoxGeometry(0.62, 0.028, 0.62);
const tileMat = new THREE.MeshStandardMaterial({
  color: 0xe0a62a, emissive: 0x8a5a00, emissiveIntensity: 0.55,
  roughness: 0.5, metalness: 0.08, envMapIntensity: 0.6
});
const TILE_N = 140;
const tiles = new THREE.InstancedMesh(tileGeo, tileMat, TILE_N);
const dummy = new THREE.Object3D();
for (let i = 0; i < TILE_N; i++) {
  if (i >= 47 && i <= 50) {
    dummy.position.set(0, -0.5, 3 - i * 0.62);
    dummy.scale.set(0.001, 0.001, 0.001);
  } else {
    dummy.position.set(0, 0.015, 3 - i * 0.62);
    dummy.scale.set(1, 1, 1);
  }
  dummy.updateMatrix(); tiles.setMatrixAt(i, dummy.matrix);
}
dummy.scale.set(1, 1, 1);
scene.add(tiles);

const bumpGeo = new THREE.CylinderGeometry(0.035, 0.035, 0.012, 8);
const bumpMat = new THREE.MeshStandardMaterial({ color: 0xffc94a, emissive: 0x7a4a00, emissiveIntensity: 0.65, roughness: 0.45 });
const bumps = new THREE.InstancedMesh(bumpGeo, bumpMat, 300);
let bi = 0;
for (let z = 2.8; z > -14; z -= 0.62) for (const x of [-0.18, 0, 0.18]) for (const dz of [-0.18, 0, 0.18]) {
  if (bi >= 300) break;
  dummy.position.set(x, 0.032, z + dz); dummy.updateMatrix(); bumps.setMatrixAt(bi++, dummy.matrix);
}
bumps.count = bi; scene.add(bumps);

/* ---------- buildings ---------- */
function windowTexture(warm = true) {
  const c = document.createElement('canvas'); c.width = 128; c.height = 256;
  const g = c.getContext('2d');
  g.fillStyle = '#060c0a'; g.fillRect(0, 0, 128, 256);
  for (let y = 8; y < 248; y += 14) for (let x = 8; x < 120; x += 14) {
    if (Math.random() < 0.42) {
      g.fillStyle = warm
        ? `rgba(255,${160 + Math.random() * 50 | 0},${60 + Math.random() * 40 | 0},${0.35 + Math.random() * 0.5})`
        : `rgba(${120 + Math.random() * 60 | 0},${200 + Math.random() * 40 | 0},255,${0.3 + Math.random() * 0.45})`;
      g.fillRect(x, y, 7, 6);
    }
  }
  const t = new THREE.CanvasTexture(c);
  t.colorSpace = THREE.SRGBColorSpace;
  t.wrapS = t.wrapT = THREE.RepeatWrapping;
  return t;
}
const winWarm = windowTexture(true), winCool = windowTexture(false);
const bMatA = new THREE.MeshStandardMaterial({ color: 0x0a1310, roughness: 0.86, metalness: 0.05, map: winWarm, emissiveMap: winWarm, emissive: 0xffffff, emissiveIntensity: 0.55 });
const bMatB = new THREE.MeshStandardMaterial({ color: 0x08110e, roughness: 0.9, metalness: 0.04, map: winCool, emissiveMap: winCool, emissive: 0xffffff, emissiveIntensity: 0.42 });
for (let i = 0; i < 52; i++) {
  const h = 2.6 + Math.random() * 9, w = 1.5 + Math.random() * 3;
  const b = new THREE.Mesh(new THREE.BoxGeometry(w, h, w), i % 2 ? bMatA : bMatB);
  const side = i % 2 ? 1 : -1;
  b.position.set(side * (7 + Math.random() * 5), h / 2 - 0.1, -8 - i * 3.1);
  scene.add(b);
}
const skyMat = new THREE.MeshStandardMaterial({ color: 0x050c0a, roughness: 1, metalness: 0.05 });
for (let i = 0; i < 34; i++) {
  const h = 7 + Math.random() * 18, w = 2 + Math.random() * 5;
  const b = new THREE.Mesh(new THREE.BoxGeometry(w, h, w), skyMat);
  const side = i % 2 ? 1 : -1;
  b.position.set(side * (14 + Math.random() * 22), h / 2 - 0.2, -58 - i * 2.4);
  scene.add(b);
}

/* trees */
const trunkMat = new THREE.MeshStandardMaterial({ color: 0x1b130d, roughness: 1 });
const leafMat = new THREE.MeshStandardMaterial({ color: 0x0b2119, roughness: 1 });
for (let i = 0; i < 22; i++) {
  const side = i % 2 ? 1 : -1, x = side * (4.2 + Math.random() * 1.6), z = -3 - i * 4.6;
  const trunk = new THREE.Mesh(new THREE.CylinderGeometry(0.08, 0.11, 1.6, 6), trunkMat);
  trunk.position.set(x, 0.8, z); scene.add(trunk);
  const crown = new THREE.Mesh(new THREE.ConeGeometry(0.75, 2.2, 7), leafMat);
  crown.position.set(x, 2.2, z); scene.add(crown);
}

/* street lamps */
const poleMat = new THREE.MeshStandardMaterial({ color: 0x101614, roughness: 0.7, metalness: 0.4 });
const lampMat = new THREE.MeshBasicMaterial({ color: 0xffd08a });
for (let i = 0; i < 10; i++) {
  const side = i % 2 ? 1 : -1, z = -2 - i * 6.5, x = side * 3.4;
  const pole = new THREE.Mesh(new THREE.CylinderGeometry(0.045, 0.06, 3.4, 6), poleMat);
  pole.position.set(x, 1.7, z); scene.add(pole);
  const arm = new THREE.Mesh(new THREE.BoxGeometry(0.9, 0.05, 0.05), poleMat);
  arm.position.set(x - side * 0.45, 3.35, z); scene.add(arm);
  const lamp = new THREE.Mesh(new THREE.SphereGeometry(0.09, 10, 8), lampMat);
  lamp.position.set(x - side * 0.9, 3.3, z); scene.add(lamp);
  if (i < 4) {
    const pl = new THREE.PointLight(0xffc27a, 1.5, 7, 2);
    pl.position.set(x - side * 0.9, 3.2, z); scene.add(pl);
  }
}

/* subway entrance far ahead */
const station = new THREE.Mesh(new THREE.BoxGeometry(2.8, 1.5, 1.6), new THREE.MeshStandardMaterial({ color: 0x0b1a15, roughness: 0.6, metalness: 0.2 }));
station.position.set(2.4, 0.75, -46); scene.add(station);
const stationGlow = new THREE.Mesh(new THREE.PlaneGeometry(2.2, 0.18), new THREE.MeshBasicMaterial({ color: 0xf0b429, transparent: true, opacity: 0.9 }));
stationGlow.position.set(2.4, 1.2, -45.17); scene.add(stationGlow);

/* ---------- 300m obstacle field ---------- */
const metalDark = new THREE.MeshStandardMaterial({ color: 0x0a0f0d, roughness: 0.65, metalness: 0.45 });
const frameMat = new THREE.MeshStandardMaterial({ color: 0x2a6e5a, roughness: 0.5, metalness: 0.5 });

function barBetween(group, a, b, r = 0.02, mat = frameMat) {
  const d = new THREE.Vector3().subVectors(b, a);
  const len = d.length();
  const mesh = new THREE.Mesh(new THREE.CylinderGeometry(r, r, len, 6), mat);
  mesh.position.copy(a).add(d.clone().multiplyScalar(0.5));
  mesh.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), d.clone().normalize());
  group.add(mesh);
}

function makeBike() {
  const g = new THREE.Group();
  const wheelGeo = new THREE.TorusGeometry(0.32, 0.028, 8, 24);
  for (const z of [-0.45, 0.45]) {
    const w = new THREE.Mesh(wheelGeo, metalDark);
    w.position.set(0, 0.32, z);
    w.rotation.y = Math.PI / 2;
    g.add(w);
  }
  barBetween(g, new THREE.Vector3(0, 0.32, -0.45), new THREE.Vector3(0, 0.62, 0));
  barBetween(g, new THREE.Vector3(0, 0.62, 0), new THREE.Vector3(0, 0.32, 0.45));
  barBetween(g, new THREE.Vector3(0, 0.32, -0.45), new THREE.Vector3(0, 0.32, 0.45));
  barBetween(g, new THREE.Vector3(-0.22, 0.78, 0.42), new THREE.Vector3(0.22, 0.78, 0.42), 0.018);
  const seat = new THREE.Mesh(new THREE.BoxGeometry(0.18, 0.05, 0.28), new THREE.MeshStandardMaterial({ color: 0x111614, roughness: 0.8 }));
  seat.position.set(0, 0.68, 0.05); g.add(seat);
  const basket = new THREE.Mesh(new THREE.BoxGeometry(0.25, 0.18, 0.22), new THREE.MeshStandardMaterial({ color: 0x3a2a1d, roughness: 0.9 }));
  basket.position.set(0, 0.55, 0.5); g.add(basket);
  return g;
}

function makeCar() {
  const g = new THREE.Group();
  const bodyMat = new THREE.MeshStandardMaterial({ color: 0x15252a, roughness: 0.32, metalness: 0.65 });
  const body = new THREE.Mesh(new THREE.BoxGeometry(1.8, 0.5, 3.6), bodyMat);
  body.position.y = 0.55; g.add(body);
  const cabin = new THREE.Mesh(new THREE.BoxGeometry(1.5, 0.45, 1.8), new THREE.MeshStandardMaterial({ color: 0x081113, roughness: 0.12, metalness: 0.8 }));
  cabin.position.set(0, 0.95, -0.15); g.add(cabin);
  for (const [x, z] of [[-0.8, -1.2], [0.8, -1.2], [-0.8, 1.2], [0.8, 1.2]]) {
    const w = new THREE.Mesh(new THREE.CylinderGeometry(0.3, 0.3, 0.2, 16), new THREE.MeshStandardMaterial({ color: 0x050807, roughness: 0.85 }));
    w.rotation.z = Math.PI / 2; w.position.set(x, 0.3, z); g.add(w);
  }
  const tail = new THREE.Mesh(new THREE.BoxGeometry(1.25, 0.08, 0.04), new THREE.MeshBasicMaterial({ color: 0xff2a1a }));
  tail.position.set(0, 0.62, 1.81); g.add(tail);
  const glow = new THREE.PointLight(0xff2a1a, 0.9, 3.2, 2);
  glow.position.set(0, 0.7, 1.8); g.add(glow);
  return g;
}

function makePile() {
  const g = new THREE.Group();
  const cardboard = new THREE.MeshStandardMaterial({ color: 0x5a4530, roughness: 0.95 });
  const darkCard = new THREE.MeshStandardMaterial({ color: 0x3b2c1f, roughness: 0.95 });
  const boxes = [
    [0, 0.28, 0, 0.7, 0.55, 0.6, cardboard],
    [0.15, 0.62, -0.05, 0.55, 0.4, 0.5, darkCard],
    [-0.28, 0.2, 0.28, 0.45, 0.4, 0.35, darkCard],
  ];
  for (const [x, y, z, w, h, d, mat] of boxes) {
    const b = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), mat);
    b.position.set(x, y, z); g.add(b);
  }
  return g;
}

function makePole() {
  const g = new THREE.Group();
  const pole = new THREE.Mesh(new THREE.CylinderGeometry(0.06, 0.075, 2.8, 8), poleMat);
  pole.position.y = 1.4; g.add(pole);
  const sign = new THREE.Mesh(new THREE.BoxGeometry(0.5, 0.34, 0.04), new THREE.MeshStandardMaterial({ color: 0x16241f, roughness: 0.7 }));
  sign.position.set(0.28, 2.1, 0); g.add(sign);
  const cone = new THREE.Mesh(new THREE.ConeGeometry(0.18, 0.55, 12), new THREE.MeshStandardMaterial({ color: 0xc46a22, roughness: 0.7 }));
  cone.position.set(0.42, 0.28, 0.45); g.add(cone);
  return g;
}

function makeBrokenPath() {
  const g = new THREE.Group();
  const hole = new THREE.Mesh(
    new THREE.BoxGeometry(0.95, 0.02, 1.35),
    new THREE.MeshStandardMaterial({ color: 0x030504, roughness: 0.95 })
  );
  hole.position.set(0, 0.008, 0); g.add(hole);
  const pieces = [
    [-0.2, -0.52, 0.18, 0.26], [0.22, 0.02, -0.35, -0.22], [-0.04, 0.56, 0.1, 0.42],
  ];
  for (const [x, z, ry, rz] of pieces) {
    const t = new THREE.Mesh(new THREE.BoxGeometry(0.55, 0.026, 0.55), tileMat);
    t.position.set(x, 0.03, z); t.rotation.set(0.12, ry, rz); g.add(t);
  }
  const debrisMat = new THREE.MeshStandardMaterial({ color: 0x6b6250, roughness: 0.95 });
  for (let i = 0; i < 10; i++) {
    const d = new THREE.Mesh(new THREE.BoxGeometry(0.04 + Math.random() * 0.08, 0.02, 0.04 + Math.random() * 0.08), debrisMat);
    d.position.set((Math.random() - 0.5) * 1.2, 0.03, (Math.random() - 0.5) * 1.7);
    g.add(d);
  }
  return g;
}

function makeGlassShards() {
  const g = new THREE.Group();
  const mat = new THREE.MeshPhysicalMaterial({
    color: 0x8a2a20, metalness: 0.05, roughness: 0.03,
    transmission: 0.72, thickness: 0.45, transparent: true, opacity: 0.5,
    side: THREE.DoubleSide, envMapIntensity: 1.8,
    emissive: 0x2a0604, emissiveIntensity: 0.22,
  });
  for (let i = 0; i < 16; i++) {
    const shape = new THREE.Shape();
    const n = 4 + Math.floor(Math.random() * 3);
    for (let k = 0; k < n; k++) {
      const a = (k / n) * Math.PI * 2 + Math.random() * 0.5;
      const r = 0.25 + Math.random() * 0.55;
      const x = Math.cos(a) * r, y = Math.sin(a) * r * (0.7 + Math.random() * 0.6);
      if (k === 0) shape.moveTo(x, y); else shape.lineTo(x, y);
    }
    shape.closePath();
    const mesh = new THREE.Mesh(new THREE.ExtrudeGeometry(shape, { depth: 0.035, bevelEnabled: true, bevelSize: 0.01, bevelThickness: 0.01, bevelSegments: 1 }), mat);
    mesh.position.set((Math.random() - 0.5) * 4.6, 0.8 + Math.random() * 2.6, (Math.random() - 0.5) * 5.5);
    mesh.rotation.set(Math.random() * 1.2, Math.random() * 1.6, Math.random() * 1.4);
    mesh.scale.setScalar(0.32 + Math.random() * 0.55);
    mesh.userData.spin = (Math.random() - 0.5) * 0.0008;
    const edges = new THREE.LineSegments(
      new THREE.EdgesGeometry(mesh.geometry),
      new THREE.LineBasicMaterial({ color: 0xff9a7a, transparent: true, opacity: 0.32 })
    );
    mesh.add(edges);
    g.add(mesh);
  }
  const light = new THREE.PointLight(0xff3a22, 2.2, 14, 2);
  light.position.set(0, 2.2, 0); g.add(light);
  return g;
}

function makeRepair() {
  const g = new THREE.Group();
  const newMat = new THREE.MeshStandardMaterial({
    color: 0xf0b429, emissive: 0xffa000, emissiveIntensity: 0.9,
    roughness: 0.42, metalness: 0.05,
  });
  for (let i = 0; i < 7; i++) {
    const t = new THREE.Mesh(new THREE.BoxGeometry(0.62, 0.03, 0.62), newMat);
    t.position.set(0, 0.022, -0.9 + i * 0.62);
    g.add(t);
  }
  const light = new THREE.PointLight(0xffc27a, 2.6, 9, 2);
  light.position.set(0, 1.3, 0); g.add(light);

  const darkMat = new THREE.MeshStandardMaterial({ color: 0x0b1210, roughness: 0.92 });
  const vestMat = new THREE.MeshStandardMaterial({ color: 0xd06a22, emissive: 0x4a1c00, emissiveIntensity: 0.3, roughness: 0.6 });
  const stripMat = new THREE.MeshStandardMaterial({ color: 0xe8f2e8, emissive: 0x5a6a5a, emissiveIntensity: 0.2, roughness: 0.5 });
  const skinMat = new THREE.MeshStandardMaterial({ color: 0x7a5a44, roughness: 0.8 });

  const worker = new THREE.Group();
  worker.position.set(-1.6, 0, -0.2);
  worker.rotation.y = 0.5;
  const legGeo = new THREE.CylinderGeometry(0.065, 0.08, 0.62, 6);
  for (const x of [-0.12, 0.12]) {
    const leg = new THREE.Mesh(legGeo, darkMat);
    leg.position.set(x, 0.31, 0); leg.rotation.x = 0.08; worker.add(leg);
  }
  const torso = new THREE.Mesh(new THREE.CylinderGeometry(0.17, 0.2, 0.52, 8), darkMat);
  torso.position.y = 0.86; torso.rotation.x = 0.32; worker.add(torso);
  const vest = new THREE.Mesh(new THREE.CylinderGeometry(0.2, 0.22, 0.3, 8, 1, true), vestMat);
  vest.position.set(0, 0.9, 0.01); vest.rotation.x = 0.32; worker.add(vest);
  for (const y of [0.82, 0.96]) {
    const band = new THREE.Mesh(new THREE.BoxGeometry(0.36, 0.035, 0.22), stripMat);
    band.position.set(0, y, 0.02); band.rotation.x = 0.32; worker.add(band);
  }
  const head = new THREE.Mesh(new THREE.SphereGeometry(0.115, 12, 10), skinMat);
  head.position.set(0, 1.3, 0.05); worker.add(head);
  const helmet = new THREE.Mesh(new THREE.SphereGeometry(0.135, 12, 8, 0, Math.PI * 2, 0, Math.PI / 2), vestMat);
  helmet.position.set(0, 1.34, 0.05); worker.add(helmet);
  const armGeo = new THREE.CylinderGeometry(0.045, 0.052, 0.48, 6);
  for (const [x, rz] of [[-0.23, 0.55], [0.23, -0.55]]) {
    const arm = new THREE.Mesh(armGeo, darkMat);
    arm.position.set(x, 0.86, 0.04); arm.rotation.z = rz; arm.rotation.x = 0.25; worker.add(arm);
    const hand = new THREE.Mesh(new THREE.SphereGeometry(0.05, 8, 6), skinMat);
    hand.position.set(x * 1.12, 0.64, 0.12); worker.add(hand);
  }
  const trowel = new THREE.Mesh(new THREE.BoxGeometry(0.05, 0.02, 0.26), new THREE.MeshStandardMaterial({ color: 0x8a8f8a, roughness: 0.4, metalness: 0.7 }));
  trowel.position.set(0.28, 0.62, 0.12); trowel.rotation.x = 0.5; worker.add(trowel);
  const toolbox = new THREE.Mesh(new THREE.BoxGeometry(0.38, 0.18, 0.22), new THREE.MeshStandardMaterial({ color: 0x1c2a24, roughness: 0.7 }));
  toolbox.position.set(-0.95, 0.09, 0.35); worker.add(toolbox);
  g.add(worker);

  for (const [x, z] of [[-0.9, 0.8], [1.0, 0.9]]) {
    const cone = new THREE.Mesh(new THREE.ConeGeometry(0.16, 0.5, 12), new THREE.MeshStandardMaterial({ color: 0xc46a22, roughness: 0.7 }));
    cone.position.set(x, 0.25, z); g.add(cone);
  }
  // caution tape between cones
  const tc = document.createElement('canvas'); tc.width = 128; tc.height = 32;
  const tg = tc.getContext('2d'); tg.fillStyle = '#d9a520'; tg.fillRect(0, 0, 128, 32);
  tg.fillStyle = '#151512'; for (let x = -32; x < 160; x += 32) { tg.beginPath(); tg.moveTo(x, 32); tg.lineTo(x + 16, 0); tg.lineTo(x + 32, 0); tg.lineTo(x + 16, 32); tg.closePath(); tg.fill(); }
  const tt = new THREE.CanvasTexture(tc); tt.wrapS = tt.wrapT = THREE.RepeatWrapping; tt.repeat.set(3, 1);
  const tape = new THREE.Mesh(new THREE.PlaneGeometry(1.85, 0.13), new THREE.MeshBasicMaterial({ map: tt, transparent: true, side: THREE.DoubleSide }));
  tape.position.set(0.05, 0.6, 0.85); g.add(tape);
  return g;
}

const obstacleSpecs = [
  { id: 'bike', label: '共享单车', make: makeBike, pos: [-1.55, 0, -8.2], rot: 0.45, focusY: 0.62 },
  { id: 'car', label: '机动车', make: makeCar, pos: [2.25, 0, -13.5], rot: -0.18, focusY: 1.0 },
  { id: 'manhole', label: '井盖', make: () => {
      const g = new THREE.Group();
      const mh = new THREE.Mesh(new THREE.CylinderGeometry(0.45, 0.45, 0.035, 24), new THREE.MeshStandardMaterial({ color: 0x151b18, roughness: 0.45, metalness: 0.65 }));
      mh.position.y = 0.018; g.add(mh);
      const ring = new THREE.Mesh(new THREE.TorusGeometry(0.46, 0.018, 6, 24), new THREE.MeshBasicMaterial({ color: 0xf0b429, transparent: true, opacity: 0.45 }));
      ring.rotation.x = Math.PI / 2; ring.position.y = 0.04; g.add(ring);
      return g;
    }, pos: [0.05, 0, -17], rot: 0, focusY: 0.12 },
  { id: 'pole', label: '路桩', make: makePole, pos: [-0.95, 0, -20.5], rot: 0.2, focusY: 1.4 },
  { id: 'pile', label: '临时堆放', make: makePile, pos: [1.25, 0, -23.5], rot: -0.3, focusY: 0.6 },
  { id: 'broken', label: '断头盲道', make: makeBrokenPath, pos: [0, 0, -27], rot: 0, focusY: 0.18, stage: 'stage3' },
  { id: 'glass', label: '玻璃碎片', make: makeGlassShards, pos: [0, 0, -42], rot: 0, focusY: 1.4, stage: 'stage4' },
  { id: 'repair', label: '修复后的盲道', make: makeRepair, pos: [0, 0, -47.8], rot: 0, focusY: 0.9, stage: 'stage4' },
];

const groupsById = new Map();

for (const spec of obstacleSpecs) {
  const g = spec.make();
  g.position.set(...spec.pos);
  g.rotation.y = spec.rot;
  const ring = new THREE.Mesh(
    new THREE.TorusGeometry(0.62, 0.025, 8, 32),
    new THREE.MeshBasicMaterial({ color: 0xf0b429, transparent: true, opacity: 0.5, depthWrite: false })
  );
  ring.rotation.x = Math.PI / 2;
  ring.position.y = 0.03;
  ring.visible = false;
  g.add(ring);
  g.userData = { id: spec.id, label: spec.label, ring, focusY: spec.focusY, kind: 'obstacle' };
  groupsById.set(spec.id, g);
  scene.add(g);
}

/* ---------- floating data markers for the data-led acts ---------- */
const dataSpecs = [
  { id: 'm-750',  label: '门锁',   value: '出门前摸到的金属边', pos: [ 3.6,  1.55, -6.0], color: 0xf0b429 },
  { id: 'm-28k',  label: '湿砖',   value: '雨把砖缝填满',       pos: [-3.8,  2.1, -10.0], color: 0x8fd9c0 },
  { id: 'm-8591', label: '路口',   value: '车流声先到',         pos: [ 4.4,  2.2,  -8.0], color: 0xf0b429 },
  { id: 'm-2856', label: '店招',   value: '霓虹落在水洼里',     pos: [-4.4,  1.8, -12.0], color: 0x8fd9c0 },
  { id: 'm-616',  label: '水洼',   value: '杖尖先探深度',       pos: [ 4.0,  2.5, -16.0], color: 0xf0b429 },
  { id: 'm-4mm',  label: '盲道砖', value: '4mm 的凸起被磨钝',   pos: [-4.2,  1.4, -20.0], color: 0xffc94a },
  { id: 'm-4mm2', label: '条状砖', value: '方向还在',           pos: [ 3.6,  1.5,  -7.0], color: 0xf0b429 },
  { id: 'm-2550', label: '圆点砖', value: '前面要转弯',         pos: [-3.8,  2.1, -13.0], color: 0x8fd9c0 },
  { id: 'm-750b', label: '酒馆门', value: '门缝漏出暖光',       pos: [ 3.6,  1.7,  -6.5], color: 0xf0b429 },
  { id: 'm-12',   label: '霓虹',   value: '另一条路',           pos: [-4.0,  2.2, -11.0], color: 0x8fd9c0 },
  { id: 'm-30',   label: '雨棚',   value: '滴水盖过杖尖',       pos: [ 3.8,  2.4, -16.0], color: 0xffc94a },
  { id: 'm-door', label: '门把',   value: '750 米结束',         pos: [ 0.0,  2.8, -21.8], color: 0xf0b429 },
];

function roundRect(ctx, x, y, w, h, r) {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.arcTo(x + w, y, x + w, y + h, r);
  ctx.arcTo(x + w, y + h, x, y + h, r);
  ctx.arcTo(x, y + h, x, y, r);
  ctx.arcTo(x, y, x + w, y, r);
  ctx.closePath();
}

function markerTexture(label, value, color) {
  const c = document.createElement('canvas');
  c.width = 512; c.height = 256;
  const g = c.getContext('2d');
  g.clearRect(0, 0, 512, 256);
  g.fillStyle = 'rgba(5,12,10,.86)';
  roundRect(g, 20, 48, 472, 160, 34); g.fill();
  g.strokeStyle = 'rgba(240,180,41,.52)'; g.lineWidth = 3;
  roundRect(g, 20, 48, 472, 160, 34); g.stroke();
  g.fillStyle = '#f0b429';
  g.font = '700 72px "PingFang SC", "Noto Sans SC", sans-serif';
  g.fillText(label, 48, 132);
  g.fillStyle = 'rgba(245,240,232,.74)';
  g.font = '400 30px "PingFang SC", "Noto Sans SC", sans-serif';
  g.fillText(value, 50, 180);
  g.fillStyle = 'rgba(240,180,41,.85)';
  g.fillRect(48, 196, 96, 3);
  const t = new THREE.CanvasTexture(c);
  t.colorSpace = THREE.SRGBColorSpace;
  return t;
}

const dataGroups = new Map();
for (const spec of dataSpecs) {
  const g = new THREE.Group();
  g.position.set(...spec.pos);
  const mat = new THREE.MeshBasicMaterial({ color: spec.color, transparent: true, opacity: 0.92 });
  const core = new THREE.Mesh(new THREE.OctahedronGeometry(0.15, 0), mat);
  g.add(core);
  const ring = new THREE.Mesh(
    new THREE.TorusGeometry(0.34, 0.012, 6, 32),
    new THREE.MeshBasicMaterial({ color: spec.color, transparent: true, opacity: 0.55, depthWrite: false })
  );
  g.add(ring);
  const beam = new THREE.Mesh(
    new THREE.CylinderGeometry(0.008, 0.008, 1.1, 6),
    new THREE.MeshBasicMaterial({ color: spec.color, transparent: true, opacity: 0.22, depthWrite: false })
  );
  beam.position.y = -0.62; g.add(beam);
  const sprite = new THREE.Sprite(new THREE.SpriteMaterial({
    map: markerTexture(spec.label, spec.value, spec.color),
    transparent: true, depthTest: false, depthWrite: false,
  }));
  sprite.scale.set(1.55, 0.78, 1);
  sprite.position.y = 0.66;
  g.add(sprite);
  const pl = new THREE.PointLight(spec.color, 0.7, 3.2, 2);
  g.add(pl);
  g.userData = { id: spec.id, label: spec.label, value: spec.value, ring, focusY: 0.18, kind: 'data' };
  g.visible = false;
  dataGroups.set(spec.id, g);
  scene.add(g);
}

function projectGroup(g, extraY = 0.5) {
  const v = new THREE.Vector3();
  g.getWorldPosition(v);
  v.y += extraY;
  v.project(camera);
  return {
    id: g.userData.id,
    label: g.userData.label,
    value: g.userData.value || '',
    stage: g.userData.kind,
    x: v.x * 0.5 + 0.5,
    y: 0.5 - v.y * 0.5,
    z: v.z,
    onScreen: v.z > -1 && v.z < 1 && Math.abs(v.x) < 1.02 && Math.abs(v.y) < 1.02,
  };
}

function getObstacleScreenPositions(ids) {
  scene.updateMatrixWorld();
  const list = ids
    ? ids.map((id) => groupsById.get(id) || dataGroups.get(id)).filter(Boolean)
    : [...obstacleSpecs.map((s) => groupsById.get(s.id)).filter(Boolean), ...dataGroups.values()];
  return list.map((g) => projectGroup(g, g.userData.focusY || 0.5));
}

/* Only the required points stay lit; everything else is part of the street. */
function setFocus(ids) {
  const set = new Set(ids || []);
  const dataOnly = set.size > 0 && [...set].every((id) => dataGroups.has(id));
  for (const [id, g] of groupsById) {
    if (dataOnly) g.visible = false;
    else g.visible = id === 'glass' ? (stage === 'stage4' && progress < 0.9) : true;
    if (g.userData.ring) g.userData.ring.visible = set.has(id);
  }
  for (const [id, g] of dataGroups) {
    g.visible = set.has(id);
    if (g.userData.ring) g.userData.ring.visible = set.has(id);
  }
}

function snapshot() {
  try {
    const c = document.createElement('canvas');
    c.width = canvas.width; c.height = canvas.height;
    c.getContext('2d').drawImage(canvas, 0, 0);
    return c;
  } catch (_) { return null; }
}

/* drizzle */
const rainCount = 1000;
const rainGeo = new THREE.BufferGeometry();
const rainPos = new Float32Array(rainCount * 3);
for (let i = 0; i < rainCount; i++) {
  rainPos[i * 3] = (Math.random() - 0.5) * 16;
  rainPos[i * 3 + 1] = Math.random() * 9;
  rainPos[i * 3 + 2] = 4 - Math.random() * 45;
}
rainGeo.setAttribute('position', new THREE.BufferAttribute(rainPos, 3));
const rain = new THREE.Points(rainGeo, new THREE.PointsMaterial({ color: 0xbfe9da, size: 0.018, transparent: true, opacity: 0.32, depthWrite: false }));
scene.add(rain);

/* ---------- progress / stage ---------- */
let progress = 0;
let stage = 'stage1';
let active = true;
let last = 0;
let walkEnergy = 0;

const stageTarget = {
  stage1: { fog: new THREE.Color(0x050d0a), hemi: new THREE.Color(0x3d6f61), exposure: 0.8, red: 0 },
  stage2: { fog: new THREE.Color(0x06110d), hemi: new THREE.Color(0x3d6f61), exposure: 0.86, red: 0 },
  stage3: { fog: new THREE.Color(0x1a0806), hemi: new THREE.Color(0x6a3028), exposure: 0.72, red: 2.2 },
  stage4: { fog: new THREE.Color(0x120b05), hemi: new THREE.Color(0x6a4a20), exposure: 0.68, red: 0.6 },
  stage5: { fog: new THREE.Color(0x050d0a), hemi: new THREE.Color(0x3d6f61), exposure: 0.0, red: 0 },
};

function setProgress(p) {
  const next = Math.max(0, Math.min(1, p));
  walkEnergy = Math.min(1, walkEnergy + Math.abs(next - progress) * 55);
  progress = next;
  const gg = scene.children.find((c) => c.userData && c.userData.id === 'glass');
  if (gg) gg.visible = stage === 'stage4' && progress < 0.9;
  camera.position.z = 4.6 - progress * 50;
  camera.position.x = Math.sin(progress * Math.PI * 6) * 0.03;
  camera.rotation.z = Math.sin(progress * Math.PI * 12) * 0.002;
  stripLight.position.z = camera.position.z - 2.2;
  redLight.position.z = camera.position.z - 6;
}

function setStage(s) {
  stage = stageTarget[s] ? s : 'stage1';
  for (const o of obstacleSpecs) {
    const g = scene.children.find((c) => c.userData && c.userData.id === o.id);
    if (g && g.userData.ring) g.userData.ring.visible = (o.stage || 'stage3') === stage;
    if (g && o.id === 'glass') g.visible = stage === 'stage4';
  }
}

function setActive(v) {
  active = !!v;
  caneGroup.visible = active;
  handGroup.visible = active;
}

const tmpColor = new THREE.Color();
function animate(t) {
  requestAnimationFrame(animate);
  if (!active) return;
  if (t - last < 33) return;
  last = t;
  const target = stageTarget[stage] || stageTarget.stage1;
  scene.fog.color.lerp(target.fog, 0.04);
  hemi.color.lerp(target.hemi, 0.04);
  renderer.toneMappingExposure += (target.exposure - renderer.toneMappingExposure) * 0.05;
  redLight.intensity += (target.red - redLight.intensity) * 0.05;
  tileMat.emissiveIntensity = 0.48 + 0.12 * (0.5 + 0.5 * Math.sin(t * 0.002));
  walkEnergy *= 0.94;
  caneGroup.rotation.z = caneBase.rz + Math.sin(t * 0.0018) * 0.012 + Math.sin(t * 0.008) * 0.028 * walkEnergy;
  caneGroup.position.y = caneBase.y + Math.sin(t * 0.0022) * 0.006 + Math.sin(t * 0.007) * 0.012 * walkEnergy;
  caneGroup.position.x = caneBase.x + Math.sin(t * 0.0015) * 0.004;
  const glassGroup = scene.children.find((c) => c.userData && c.userData.id === 'glass');
  if (glassGroup) for (const c of glassGroup.children) {
    if (c.isMesh) { c.rotation.y += c.userData.spin || 0.0004; c.rotation.z += 0.0003; }
  }
  const pos = rain.geometry.attributes.position.array;
  for (let i = 0; i < rainCount; i++) {
    pos[i * 3 + 1] -= 0.06;
    if (pos[i * 3 + 1] < 0) {
      pos[i * 3 + 1] = 9;
      pos[i * 3] = (Math.random() - 0.5) * 16;
      pos[i * 3 + 2] = camera.position.z + 4 - Math.random() * 45;
    }
  }
  rain.geometry.attributes.position.needsUpdate = true;
  composer.render();
  texture.needsUpdate = true;
}
requestAnimationFrame(animate);

window.__BWFilm = {
  canvas, texture, setProgress, setStage, setActive, renderer,
  getObstacleScreenPositions, getScreenPositions: getObstacleScreenPositions,
  setFocus, snapshot, getProgress: () => progress,
};
