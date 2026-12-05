/* ============================================================
   盲道 × Zero — stage3 money-burn, extracted and re-skinned
   - exact Zero burn shaders (yb / bb) and bill layout (Lx)
   - texture swapped to braille paper cards
   - transparent overlay inside #opening
   ============================================================ */
import * as THREE from 'three';

const canvas = document.createElement('canvas');
canvas.id = 'burn-canvas';
canvas.setAttribute('aria-hidden', 'true');
const root = document.getElementById('opening');
if (root) root.insertBefore(canvas, document.getElementById('opening-flash'));

const renderer = new THREE.WebGLRenderer({ canvas, antialias: true, alpha: true, premultipliedAlpha: false });
renderer.setPixelRatio(Math.min(devicePixelRatio || 1, 2));
renderer.setClearColor(0x000000, 0);
renderer.outputColorSpace = THREE.SRGBColorSpace;
renderer.toneMapping = THREE.ACESFilmicToneMapping;
renderer.toneMappingExposure = 1.05;

const scene = new THREE.Scene();
const camera = new THREE.PerspectiveCamera(45, 1, 0.01, 20);
camera.position.set(0, 0, 1.82);
camera.lookAt(0, 0, 0);
scene.add(camera);
scene.add(new THREE.AmbientLight(0xfff2d0, 1.6));
const caneLight = new THREE.PointLight(0xffe6b0, 2.2, 4, 2);
caneLight.position.set(0.6, 0.2, 0.4);
camera.add(caneLight);
caneLight.position.set(0.6, 0.2, 0.4);

/* first-person 3D blind cane for the draw phase */
const caneGroup = new THREE.Group();
caneGroup.position.set(0, 0, -1.2);
caneGroup.rotation.z = 0.55;
caneGroup.visible = false;
camera.add(caneGroup);

const caneShaft = new THREE.Mesh(
  new THREE.CylinderGeometry(0.018, 0.014, 1.15, 12),
  new THREE.MeshStandardMaterial({ color: 0xf7f2e4, roughness: 0.3, metalness: 0.18 })
);
caneShaft.position.y = -0.62;
caneGroup.add(caneShaft);
const caneTip = new THREE.Mesh(
  new THREE.CylinderGeometry(0.022, 0.022, 0.12, 12),
  new THREE.MeshStandardMaterial({ color: 0xd83b2b, roughness: 0.4, metalness: 0.05 })
);
caneTip.position.y = -0.04;
caneGroup.add(caneTip);
const caneGrip = new THREE.Mesh(
  new THREE.CylinderGeometry(0.03, 0.032, 0.2, 12),
  new THREE.MeshStandardMaterial({ color: 0x15130f, roughness: 0.75 })
);
caneGrip.position.y = -0.55;
caneGroup.add(caneGrip);
const caneGlove = new THREE.Mesh(
  new THREE.SphereGeometry(0.075, 12, 10),
  new THREE.MeshStandardMaterial({ color: 0x8a6248, roughness: 0.78 })
);
caneGlove.scale.set(1.0, 1.2, 0.75);
caneGlove.position.set(-0.02, -0.55, 0.04);
caneGroup.add(caneGlove);
const caneSleeve = new THREE.Mesh(
  new THREE.CylinderGeometry(0.065, 0.1, 0.34, 10),
  new THREE.MeshStandardMaterial({ color: 0x1d2a22, roughness: 0.9 })
);
caneSleeve.position.set(-0.11, -0.67, 0.06);
caneSleeve.rotation.z = -0.5;
caneGroup.add(caneSleeve);

const VERT = `
  precision highp float;
  uniform float uTime;
  uniform float uSeed;
  uniform float uWaveAmp;
  uniform float uWaveFreq;
  varying vec2 vUv;
  void main() {
    vUv = uv;
    vec3 pos = position;
    
    float wave = sin(uv.x * uWaveFreq + uTime * 2.0 + uSeed * 6.283) * uWaveAmp;
    wave += sin(uv.y * uWaveFreq * 0.7 + uTime * 1.5 + uSeed * 3.7) * uWaveAmp * 0.5;
    pos.z += wave;
    gl_Position = projectionMatrix * modelViewMatrix * vec4(pos, 1.0);
  }
`,bb=`
  precision highp float;

  uniform sampler2D uTexture;
  uniform float uBurnProgress;
  uniform float uBurnScale;
  uniform float uEmberWidth;
  uniform float uCharWidth;
  uniform float uBurnDirection; 
  uniform float uAspect;
  uniform vec3 uEmberColor;
  uniform vec3 uEmberTip;
  uniform vec3 uCharColor;
  uniform float uSeed;
  uniform float uBurnDelay;  
  uniform float uBurnSpeed;  
  uniform float uTime;
  uniform vec2  uTexOffset;   
  uniform vec2  uTexScale;    
  uniform float uTexRotate;   

  varying vec2 vUv;

  
  
  
  
  float hash(vec2 p) {
    vec3 p3 = fract(vec3(p.xyx) * 0.1031);
    p3 += dot(p3, p3.zyx + 31.32);
    return fract((p3.x + p3.y) * p3.z);
  }

  float vnoise(vec2 p) {
    vec2 i = floor(p);
    vec2 f = fract(p);
    vec2 u = f * f * (3.0 - 2.0 * f);
    float a = hash(i);
    float b = hash(i + vec2(1.0, 0.0));
    float c = hash(i + vec2(0.0, 1.0));
    float d = hash(i + vec2(1.0, 1.0));
    return mix(mix(a, b, u.x), mix(c, d, u.x), u.y);
  }

  
  
  float fbm(vec2 p) {
    float value = 0.0;
    float amplitude = 0.5;
    mat2 rot = mat2(0.8, 0.6, -0.6, 0.8);
    for (int i = 0; i < 3; i++) {
      value += amplitude * vnoise(p);
      p = rot * p * 2.0;
      amplitude *= 0.5;
    }
    return value;
  }

  void main() {
    vec2 centeredUv = vUv - 0.5;
    centeredUv.x *= uAspect;
    float edgeDist = 1.0 - clamp(length(centeredUv) * 2.0 / uAspect, 0.0, 1.0);
    float distField = mix(1.0 - edgeDist, edgeDist, uBurnDirection);

    
    float localProgress = clamp((uBurnProgress - uBurnDelay) / (1.0 - uBurnDelay) * uBurnSpeed, 0.0, 1.0);
    float threshold = localProgress * 1.5;

    
    
    
    
    if (distField * 0.5 + 0.5 < threshold) discard;

    
    vec2 mUv = (uTexRotate > 0.5) ? vec2(vUv.y, 1.0 - vUv.x) : vUv;
    mUv = mUv * uTexScale + uTexOffset;
    vec4 texColor = texture2D(uTexture, mUv);
    vec3 baseRGB = texColor.rgb;
    float baseAlpha = texColor.a;

    vec2 noiseUv = vec2(vUv.x * uAspect, vUv.y) * uBurnScale;
    float noise = fbm(noiseUv + uSeed * 73.156);
    float noiseDetail = fbm(noiseUv * 0.8 + uSeed * 73.156 + 50.0);
    float combinedNoise = noise * 0.65 + noiseDetail * 0.35;
    float burnMap = distField * 0.5 + combinedNoise * 0.5;
    float edge = burnMap - threshold;

    if (edge < 0.0) discard;

    float charFactor = 1.0 - smoothstep(0.0, uCharWidth, edge);
    float emberFactor = 1.0 - smoothstep(0.0, uEmberWidth, edge);
    vec3 emberColor = mix(uEmberColor, uEmberTip, emberFactor);
    
    float flicker = vnoise(noiseUv * 0.8 + uTime * 2.5) * 10.0 + 0.5;
    emberColor *= flicker;
    float edgeFade = smoothstep(0.0, uEmberWidth, edge);

    vec3 finalRGB = mix(baseRGB, uCharColor, charFactor);
    finalRGB += emberColor * emberFactor;

    gl_FragColor = vec4(finalRGB, baseAlpha * edgeFade);
    #include <colorspace_fragment>
  }
`;

const FRAG = `
  precision highp float;

  uniform sampler2D uTexture;
  uniform float uBurnProgress;
  uniform float uBurnScale;
  uniform float uEmberWidth;
  uniform float uCharWidth;
  uniform float uBurnDirection; 
  uniform float uAspect;
  uniform vec3 uEmberColor;
  uniform vec3 uEmberTip;
  uniform vec3 uCharColor;
  uniform float uSeed;
  uniform float uBurnDelay;  
  uniform float uBurnSpeed;  
  uniform float uTime;
  uniform vec2  uTexOffset;   
  uniform vec2  uTexScale;    
  uniform float uTexRotate;   

  varying vec2 vUv;

  
  
  
  
  float hash(vec2 p) {
    vec3 p3 = fract(vec3(p.xyx) * 0.1031);
    p3 += dot(p3, p3.zyx + 31.32);
    return fract((p3.x + p3.y) * p3.z);
  }

  float vnoise(vec2 p) {
    vec2 i = floor(p);
    vec2 f = fract(p);
    vec2 u = f * f * (3.0 - 2.0 * f);
    float a = hash(i);
    float b = hash(i + vec2(1.0, 0.0));
    float c = hash(i + vec2(0.0, 1.0));
    float d = hash(i + vec2(1.0, 1.0));
    return mix(mix(a, b, u.x), mix(c, d, u.x), u.y);
  }

  
  
  float fbm(vec2 p) {
    float value = 0.0;
    float amplitude = 0.5;
    mat2 rot = mat2(0.8, 0.6, -0.6, 0.8);
    for (int i = 0; i < 3; i++) {
      value += amplitude * vnoise(p);
      p = rot * p * 2.0;
      amplitude *= 0.5;
    }
    return value;
  }

  void main() {
    vec2 centeredUv = vUv - 0.5;
    centeredUv.x *= uAspect;
    float edgeDist = 1.0 - clamp(length(centeredUv) * 2.0 / uAspect, 0.0, 1.0);
    float distField = mix(1.0 - edgeDist, edgeDist, uBurnDirection);

    
    float localProgress = clamp((uBurnProgress - uBurnDelay) / (1.0 - uBurnDelay) * uBurnSpeed, 0.0, 1.0);
    float threshold = localProgress * 1.5;

    
    
    
    
    if (distField * 0.5 + 0.5 < threshold) discard;

    
    vec2 mUv = (uTexRotate > 0.5) ? vec2(vUv.y, 1.0 - vUv.x) : vUv;
    mUv = mUv * uTexScale + uTexOffset;
    vec4 texColor = texture2D(uTexture, mUv);
    vec3 baseRGB = texColor.rgb;
    float baseAlpha = texColor.a;

    vec2 noiseUv = vec2(vUv.x * uAspect, vUv.y) * uBurnScale;
    float noise = fbm(noiseUv + uSeed * 73.156);
    float noiseDetail = fbm(noiseUv * 0.8 + uSeed * 73.156 + 50.0);
    float combinedNoise = noise * 0.65 + noiseDetail * 0.35;
    float burnMap = distField * 0.5 + combinedNoise * 0.5;
    float edge = burnMap - threshold;

    if (edge < 0.0) discard;

    float charFactor = 1.0 - smoothstep(0.0, uCharWidth, edge);
    float emberFactor = 1.0 - smoothstep(0.0, uEmberWidth, edge);
    vec3 emberColor = mix(uEmberColor, uEmberTip, emberFactor);
    
    float flicker = vnoise(noiseUv * 0.8 + uTime * 2.5) * 10.0 + 0.5;
    emberColor *= flicker;
    float edgeFade = smoothstep(0.0, uEmberWidth, edge);

    vec3 finalRGB = mix(baseRGB, uCharColor, charFactor);
    finalRGB += emberColor * emberFactor;

    gl_FragColor = vec4(finalRGB, baseAlpha * edgeFade);
    #include <colorspace_fragment>
  }
`;

const N = 2.3;
const smoothstep = (a, b, x) => {
  const t = Math.max(0, Math.min(1, (x - a) / (b - a)));
  return t * t * (3 - 2 * t);
};

function brailleTexture() {
  const c = document.createElement('canvas');
  c.width = 1024; c.height = 446;
  const g = c.getContext('2d');
  g.clearRect(0, 0, 1024, 446);

  const x = 8, y = 8, w = 1008, h = 430, r = 30;
  g.beginPath();
  g.moveTo(x + r, y);
  g.arcTo(x + w, y, x + w, y + h, r);
  g.arcTo(x + w, y + h, x, y + h, r);
  g.arcTo(x, y + h, x, y, r);
  g.arcTo(x, y, x + w, y, r);
  g.closePath();
  const grad = g.createLinearGradient(x, y, x + w, y + h);
  grad.addColorStop(0, '#fff4d0');
  grad.addColorStop(0.42, '#ffe09a');
  grad.addColorStop(1, '#e3a51e');
  g.fillStyle = grad;
  g.fill();
  g.strokeStyle = 'rgba(120,70,8,.55)';
  g.lineWidth = 4;
  g.stroke();

  // paper fiber
  g.save();
  g.globalAlpha = 0.16;
  for (let i = 0; i < 220; i++) {
    g.strokeStyle = i % 3 ? 'rgba(255,255,255,.5)' : 'rgba(120,70,8,.35)';
    g.lineWidth = 0.8;
    const yy = 18 + Math.random() * 410;
    g.beginPath();
    g.moveTo(16 + Math.random() * 60, yy);
    g.lineTo(950 + Math.random() * 55, yy + (Math.random() - 0.5) * 3);
    g.stroke();
  }
  g.restore();

  // tactile bars (left)
  g.fillStyle = 'rgba(95,52,0,.72)';
  for (let i = 0; i < 3; i++) {
    const bx = 92 + i * 72;
    g.beginPath();
    g.roundRect(bx, 85, 38, 270, 18);
    g.fill();
    g.strokeStyle = 'rgba(255,247,220,.36)';
    g.lineWidth = 2;
    g.stroke();
  }

  // braille dots
  for (let row = 0; row < 4; row++) {
    for (let col = 0; col < 6; col++) {
      g.beginPath();
      g.arc(470 + col * 74, 120 + row * 65, 16, 0, Math.PI * 2);
      g.fillStyle = 'rgba(86,46,0,.7)';
      g.fill();
      g.beginPath();
      g.arc(468 + col * 74, 117 + row * 65, 3, 0, Math.PI * 2);
      g.fillStyle = 'rgba(255,250,230,.5)';
      g.fill();
    }
  }

  // small print / tactile label
  g.fillStyle = 'rgba(72,38,0,.66)';
  g.font = '700 34px "PingFang SC","Noto Sans SC",sans-serif';
  g.fillText('盲文 · 触感卡', 90, 402);
  g.font = '400 20px "PPSupplyMono","Menlo",monospace';
  g.fillStyle = 'rgba(72,38,0,.44)';
  g.fillText('750m / TACTILE / 2025', 470, 400);

  const t = new THREE.CanvasTexture(c);
  t.colorSpace = THREE.SRGBColorSpace;
  t.anisotropy = renderer.capabilities.getMaxAnisotropy();
  return t;
}

const tex = brailleTexture();

/* ---------- Zero-stage3-like portal / certificate / ember layers ---------- */
const portalGroup = new THREE.Group();
portalGroup.position.set(0, 0, -1.2);
portalGroup.visible = false;
camera.add(portalGroup);
for (let i = 0; i < 3; i++) {
  const ring = new THREE.Mesh(
    new THREE.TorusGeometry(0.55 + i * 0.07, 0.006 + i * 0.002, 6, 96, Math.PI * 1.55),
    new THREE.MeshBasicMaterial({ color: i === 1 ? 0xffd36a : 0x8fd9c0, transparent: true, opacity: 0.55 - i * 0.12, depthWrite: false })
  );
  ring.rotation.z = i * 2.1;
  portalGroup.add(ring);
}
const portalCore = new THREE.Mesh(
  new THREE.CircleGeometry(0.5, 64),
  new THREE.MeshBasicMaterial({ color: 0xffcf6a, transparent: true, opacity: 0.06, depthWrite: false })
);
portalCore.position.z = -0.02;
portalGroup.add(portalCore);

const certGroup = new THREE.Group();
certGroup.position.set(0, 0, -1.05);
certGroup.visible = false;
camera.add(certGroup);
const certSpecs = [
  [-0.52, 0.28, -0.15, -18, 0.24], [0.52, 0.32, -0.22, 16, 0.22],
  [-0.58, -0.28, -0.12, 12, 0.2], [0.58, -0.3, -0.18, -14, 0.21],
  [0.05, 0.46, -0.28, 5, 0.18], [-0.04, -0.46, -0.24, -6, 0.19],
];
for (const [x, y, z, rz, sc] of certSpecs) {
  const m = new THREE.Mesh(
    new THREE.PlaneGeometry(0.55, 0.24),
    new THREE.MeshBasicMaterial({ map: tex, transparent: true, opacity: 0.65, side: THREE.DoubleSide, depthWrite: false })
  );
  m.position.set(x, y, z);
  m.rotation.z = rz * Math.PI / 180;
  m.scale.setScalar(sc);
  certGroup.add(m);
}

const emberCount = 240;
const emberGeo = new THREE.BufferGeometry();
const emberPos = new Float32Array(emberCount * 3);
for (let i = 0; i < emberCount; i++) {
  emberPos[i*3] = (Math.random() - 0.5) * 1.4;
  emberPos[i*3+1] = (Math.random() - 0.5) * 1.0;
  emberPos[i*3+2] = -0.7 - Math.random() * 0.7;
}
emberGeo.setAttribute('position', new THREE.BufferAttribute(emberPos, 3));
const emberMat = new THREE.PointsMaterial({ color: 0xffb347, size: 0.008, transparent: true, opacity: 0.55, depthWrite: false, blending: THREE.AdditiveBlending });
const embers = new THREE.Points(emberGeo, emberMat);
camera.add(embers);

// Zero stage3 bill layout (Lx), exact positions / rotations / burn timings
const Lx = [
  { position: [0.022, 0, 0], rotation: [0, 0, 0], scale: 1, burnStart: 0.3, burnEnd: 1.5 },
  { position: [0.2, 0.05, -0.3], rotation: [15, -25, 35], scale: 0.8, burnStart: 0.15, burnEnd: 0.9 },
  { position: [-0.2, -0.15, -0.15], rotation: [-20, 45, -60], scale: 0.9, burnStart: 0.25, burnEnd: 1.25 },
  { position: [0.1, 0.1, 0.15], rotation: [25, -45, -40], scale: 1, burnStart: 0.1, burnEnd: 1.3 },
  { position: [0.05, -0.07, 0.6], rotation: [-15, 20, 30], scale: 0.85, burnStart: 0.2, burnEnd: 1.5 },
  { position: [-0.05, 0.3, -0.3], rotation: [-15, 20, 30], scale: 0.85, burnStart: 0.2, burnEnd: 1.5 },
  { position: [0.4, -0.2, -0.1], rotation: [30, -40, 20], scale: 0.75, burnStart: 0.35, burnEnd: 1.2 },
  { position: [-0.35, 0.25, -0.15], rotation: [-25, 35, -45], scale: 0.7, burnStart: 0.4, burnEnd: 1.3 },
  { position: [0.15, -0.3, -0.2], rotation: [40, -20, 55], scale: 0.65, burnStart: 0.45, burnEnd: 1.4 },
  { position: [-0.25, 0.15, -0.25], rotation: [-35, 50, -30], scale: 0.72, burnStart: 0.38, burnEnd: 1.25 },
];

const cards = [];
const D2R = Math.PI / 180;
for (let i = 0; i < Lx.length; i++) {
  const a = Lx[i];
  const seed = (i * 0.37 + 0.11) % 1;
  const mat = new THREE.ShaderMaterial({
    vertexShader: VERT,
    fragmentShader: FRAG,
    transparent: true,
    side: THREE.DoubleSide,
    depthWrite: true,
    depthTest: true,
    uniforms: {
      uTexture: { value: tex },
      uBurnProgress: { value: 0 },
      uBurnScale: { value: 4 },
      uEmberWidth: { value: 0.025 },
      uCharWidth: { value: 0.18 },
      uBurnDirection: { value: 1 },
      uAspect: { value: N },
      uEmberColor: { value: new THREE.Color(4, 0.75, 0.05) },
      uEmberTip: { value: new THREE.Color(6, 1.5, 0.25) },
      uCharColor: { value: new THREE.Color(0.02, 0.01, 0.01) },
      uSeed: { value: seed },
      uBurnDelay: { value: seed * 0.5 },
      uBurnSpeed: { value: 1 + seed * 1.5 },
      uTime: { value: 0 },
      uWaveAmp: { value: 0.008 },
      uWaveFreq: { value: 8 },
      uTexOffset: { value: new THREE.Vector2(0, 0) },
      uTexScale: { value: new THREE.Vector2(1, 1) },
      uTexRotate: { value: 0 },
    },
  });
  const mesh = new THREE.Mesh(new THREE.PlaneGeometry(0.55, 0.24, 16, 8), mat);
  mesh.position.set(a.position[0] * 1.15, a.position[1] * 1.15, a.position[2]);
  mesh.rotation.set(a.rotation[0] * D2R, a.rotation[1] * D2R, a.rotation[2] * D2R);
  mesh.scale.setScalar(a.scale * 1.02);
  mesh.frustumCulled = false;
  mesh.userData = { seed, init: { x: a.rotation[0] * D2R, y: a.rotation[1] * D2R, z: a.rotation[2] * D2R } };
  scene.add(mesh);
  cards.push(mesh);
}

let targetP = 0;
let shownP = 0;
let active = true;
let last = 0;
let elapsed = 0;
let caneVisible = false;

function setCane(v, nx, ny, p) {
  caneVisible = !!v;
  caneGroup.visible = caneVisible;
  if (!caneVisible) return;
  const z = 1.2;
  const hh = Math.tan((45 * Math.PI / 180) / 2) * z;
  const ww = hh * camera.aspect;
  const x = (Math.max(0, Math.min(1, nx)) - 0.5) * 2 * ww;
  const y = -(Math.max(0, Math.min(1, ny)) - 0.5) * 2 * hh;
  caneGroup.position.set(x, y, -z);
  caneGroup.rotation.z = 0.55 + (p || 0) * 0.03;
}

function resize() {
  const w = innerWidth, h = innerHeight;
  renderer.setSize(w, h, false);
  camera.aspect = w / h;
  camera.updateProjectionMatrix();
  canvas.style.width = w + 'px';
  canvas.style.height = h + 'px';
}

function setProgress(p) {
  targetP = Math.max(0, Math.min(1, p));
}
function setActive(v) {
  active = !!v;
  canvas.style.display = active ? 'block' : 'none';
  if (active) last = 0;
}

function setHold(v) {
  portalGroup.visible = !!v;
  certGroup.visible = !!v;
}

function animate(now) {
  requestAnimationFrame(animate);
  if (!active) return;
  if (now - last < 33) return;
  const dt = last ? Math.min(0.05, (now - last) / 1000) : 0.016;
  last = now;
  elapsed += dt;
  shownP += (targetP - shownP) * 0.22;
  const r = shownP;

  for (let i = 0; i < cards.length; i++) {
    const mesh = cards[i];
    const a = Lx[i];
    const m = mesh.material.uniforms;
    const o = smoothstep(a.burnStart, a.burnEnd, r);
    m.uBurnProgress.value = o;
    m.uTime.value += dt;
    if (i === 0) m.uWaveAmp.value = smoothstep(0.2, 0.4, r) * 0.015;
    const seed = mesh.userData.seed;
    const l = a.position[2];
    const u = 0.3 + seed * 0.7;
    mesh.position.z = l + r * u;
    const p = r * 1.5;
    const init = mesh.userData.init;
    mesh.rotation.x = init.x + Math.sin(seed * 6.283 + r * 3) * p;
    mesh.rotation.y = init.y + Math.cos(seed * 4.1 + r * 2.5) * p;
    mesh.rotation.z = init.z + Math.sin(seed * 3.7 + r * 4) * p * 0.5;
    mesh.visible = r < 0.99 && o < 0.985;
  }

  if (caneVisible) {
    caneGroup.rotation.z = 0.55 + Math.sin(elapsed * 2.2) * 0.012;
    caneGroup.position.y += Math.sin(elapsed * 3.0) * 0.0006;
  }
  if (portalGroup.visible) {
    portalGroup.children.forEach((c, i) => { c.rotation.z += 0.0035 + i * 0.001; });
  }
  if (certGroup.visible) {
    certGroup.children.forEach((c, i) => {
      c.rotation.z += 0.0008 * (i % 2 ? 1 : -1);
      c.position.y += Math.sin(elapsed * 0.8 + i) * 0.0004;
    });
  }
  const ep = emberGeo.attributes.position.array;
  for (let i = 0; i < emberCount; i++) {
    ep[i*3+1] += 0.0015 + (i % 7) * 0.0001;
    if (ep[i*3+1] > 0.65) ep[i*3+1] = -0.55;
  }
  emberGeo.attributes.position.needsUpdate = true;
  renderer.render(scene, camera);
}

resize();
addEventListener('resize', resize);
canvas.style.display = 'block';
canvas.style.pointerEvents = 'none';
requestAnimationFrame(animate);

window.__BWBurn3D = { canvas, setProgress, setActive, setCane, setHold, ready: true, renderer };
