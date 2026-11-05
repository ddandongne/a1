// 분좋느좋 카페 — 바다가 보이는 3층 카페 (Web 3D)
import * as THREE from './vendor/three.module.min.js';

// =====================================================================
// 유틸
// =====================================================================
const $ = (s) => document.querySelector(s);
const rand = (a, b) => a + Math.random() * (b - a);
const randInt = (a, b) => Math.floor(rand(a, b + 1));
const pick = (arr) => arr[Math.floor(Math.random() * arr.length)];
const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
const lerp = (a, b, t) => a + (b - a) * t;
const damp = (a, b, k, dt) => lerp(a, b, 1 - Math.exp(-k * dt));
const FLOOR_H = 4;
const FLOOR_NAMES = ['1F 카페', '2F 라운지', '3F 루프탑 테라스'];
const isTouch = matchMedia('(pointer: coarse)').matches;

// 공용 레지스트리 (충돌체, 좌석, 램프, 갈매기, 구름, 상호작용 지점)
const colliders = [];   // {xmin,xmax,zmin,zmax,floors}
const seats = [];       // {x,z,ry,floor,h}
const lampGlows = [];   // {bulb,light,base}
const seagulls = [];
const clouds = [];
const interactables = []; // {type,x,z,floor,label,radius}
const candles = [];
const stringBulbs = [];
const steamEmitters = [];
const spinners = [];

const bulbMat = new THREE.MeshStandardMaterial({ color: 0xffe2a8, emissive: 0xffc070, emissiveIntensity: 0.8 });
const flameMat = new THREE.MeshStandardMaterial({ color: 0xffe0a0, emissive: 0xffa040, emissiveIntensity: 2 });
const stringBulbMat = new THREE.MeshStandardMaterial({ color: 0xffe9c0, emissive: 0xffc070, emissiveIntensity: 1.0 });
const shadeMat = new THREE.MeshStandardMaterial({ color: 0xf7e6cf, side: THREE.DoubleSide, emissive: 0xffc070, emissiveIntensity: 0.35 });
const matCache = new Map();
function mat(color, opts = {}) {
  const key = color + JSON.stringify(opts);
  if (!matCache.has(key)) {
    matCache.set(key, new THREE.MeshStandardMaterial({ color, roughness: 0.85, metalness: 0.0, ...opts }));
  }
  return matCache.get(key);
}
function box(w, h, d, material, x = 0, y = 0, z = 0, parent = null, shadow = true) {
  const m = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), material);
  m.position.set(x, y, z);
  m.castShadow = shadow; m.receiveShadow = true;
  if (parent) parent.add(m);
  return m;
}
function cyl(rt, rb, h, material, x = 0, y = 0, z = 0, parent = null, seg = 14) {
  const m = new THREE.Mesh(new THREE.CylinderGeometry(rt, rb, h, seg), material);
  m.position.set(x, y, z);
  m.castShadow = true; m.receiveShadow = true;
  if (parent) parent.add(m);
  return m;
}
function sphere(r, material, x = 0, y = 0, z = 0, parent = null, seg = 14) {
  const m = new THREE.Mesh(new THREE.SphereGeometry(r, seg, Math.max(6, seg - 4)), material);
  m.position.set(x, y, z);
  m.castShadow = true; m.receiveShadow = true;
  if (parent) parent.add(m);
  return m;
}

// 캔버스 텍스처 (판자, 러그, 간판 등)
function canvasTexture(w, h, draw, repeat = [1, 1]) {
  const c = document.createElement('canvas');
  c.width = w; c.height = h;
  draw(c.getContext('2d'), w, h);
  const t = new THREE.CanvasTexture(c);
  t.colorSpace = THREE.SRGBColorSpace;
  t.wrapS = t.wrapT = THREE.RepeatWrapping;
  t.repeat.set(repeat[0], repeat[1]);
  t.anisotropy = 4;
  return t;
}
function plankTexture(base = '#b07a4a', dark = '#8d5c33', repeat = [4, 4]) {
  return canvasTexture(256, 256, (ctx, w, h) => {
    ctx.fillStyle = base; ctx.fillRect(0, 0, w, h);
    for (let i = 0; i < 8; i++) {
      const y = i * 32;
      ctx.fillStyle = i % 2 ? base : shade(base, -6 + (i % 3) * 4);
      ctx.fillRect(0, y, w, 32);
      ctx.fillStyle = dark; ctx.fillRect(0, y + 30, w, 2);
      ctx.globalAlpha = 0.18;
      for (let k = 0; k < 6; k++) { ctx.fillStyle = dark; ctx.fillRect(Math.random() * w, y + Math.random() * 28, 40 + Math.random() * 90, 1); }
      ctx.globalAlpha = 1;
      const seam = Math.random() * w; ctx.fillStyle = dark; ctx.fillRect(seam, y, 2, 32);
    }
  }, repeat);
}
function shade(hex, pct) {
  const n = parseInt(hex.slice(1), 16);
  const r = clamp(((n >> 16) & 255) + pct, 0, 255), g = clamp(((n >> 8) & 255) + pct, 0, 255), b = clamp((n & 255) + pct, 0, 255);
  return `rgb(${r},${g},${b})`;
}
function tileTexture() {
  return canvasTexture(256, 256, (ctx, w, h) => {
    ctx.fillStyle = '#efe3cf'; ctx.fillRect(0, 0, w, h);
    for (let y = 0; y < 4; y++) for (let x = 0; x < 4; x++) {
      ctx.fillStyle = (x + y) % 2 ? '#e7d7bd' : '#f3e8d6';
      ctx.fillRect(x * 64 + 2, y * 64 + 2, 60, 60);
    }
  }, [6, 4]);
}
function rugTexture(c1 = '#b84f3f', c2 = '#f2cfa0') {
  return canvasTexture(256, 256, (ctx, w, h) => {
    ctx.fillStyle = c1; ctx.fillRect(0, 0, w, h);
    ctx.strokeStyle = c2; ctx.lineWidth = 6; ctx.strokeRect(14, 14, w - 28, h - 28);
    ctx.lineWidth = 2; ctx.strokeRect(30, 30, w - 60, h - 60);
    ctx.fillStyle = c2;
    for (let i = 0; i < 5; i++) for (let j = 0; j < 5; j++) {
      ctx.beginPath(); ctx.arc(52 + i * 38, 52 + j * 38, 5, 0, Math.PI * 2); ctx.fill();
    }
  });
}
function textTexture(text, { font = '700 48px', fg = '#2b1a12', bg = '#fff4e3', pad = 24, w = 512, h = 128 } = {}) {
  return canvasTexture(w, h, (ctx) => {
    ctx.fillStyle = bg; ctx.fillRect(0, 0, w, h);
    ctx.fillStyle = fg; ctx.font = `${font} ${FONT}`; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
    ctx.fillText(text, w / 2, h / 2);
  });
}
const FONT = '"Pretendard","Apple SD Gothic Neo","Noto Sans KR","Malgun Gothic",system-ui,sans-serif';

// 말풍선/이름표 스프라이트
function makeLabelSprite(text, { size = 26, fg = '#fff', bg = 'rgba(30,24,48,0.72)', bubble = false, emoji = false } = {}) {
  const c = document.createElement('canvas');
  const ctx = c.getContext('2d');
  const f = `${emoji ? 400 : 700} ${size}px ${FONT}`;
  ctx.font = f;
  const maxW = 420;
  const lines = [];
  // 단어 단위 줄바꿈
  let cur = '';
  for (const ch of text) {
    const t = cur + ch;
    if (ctx.measureText(t).width > maxW - 40 && cur.length) { lines.push(cur); cur = ch; } else cur = t;
  }
  if (cur) lines.push(cur);
  const lineH = size * 1.3;
  const tw = Math.min(maxW, Math.max(...lines.map(l => ctx.measureText(l).width)) + 40);
  const th = lines.length * lineH + 24 + (bubble ? 16 : 0);
  c.width = Math.ceil(tw); c.height = Math.ceil(th);
  const r = emoji ? 0 : 16;
  ctx.font = f;
  if (!emoji) {
    ctx.fillStyle = bg;
    const bh = th - (bubble ? 16 : 0);
    roundRect(ctx, 0, 0, tw, bh, r); ctx.fill();
    if (bubble) { ctx.beginPath(); ctx.moveTo(tw / 2 - 10, bh - 1); ctx.lineTo(tw / 2 + 10, bh - 1); ctx.lineTo(tw / 2, bh + 14); ctx.closePath(); ctx.fill(); }
  }
  ctx.fillStyle = fg; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
  lines.forEach((l, i) => ctx.fillText(l, tw / 2, 12 + lineH * (i + 0.5)));
  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  const sp = new THREE.Sprite(new THREE.SpriteMaterial({ map: tex, transparent: true, depthWrite: false }));
  const scale = 0.0066;
  sp.scale.set(c.width * scale, c.height * scale, 1);
  sp.renderOrder = 10;
  return sp;
}
function roundRect(ctx, x, y, w, h, r) {
  ctx.beginPath();
  ctx.moveTo(x + r, y); ctx.arcTo(x + w, y, x + w, y + h, r); ctx.arcTo(x + w, y + h, x, y + h, r);
  ctx.arcTo(x, y + h, x, y, r); ctx.arcTo(x, y, x + w, y, r); ctx.closePath();
}

// =====================================================================
// 렌더러 / 씬 / 카메라
// =====================================================================
const canvas = $('#scene');
const renderer = new THREE.WebGLRenderer({ canvas, antialias: true, powerPreference: 'high-performance' });
renderer.setPixelRatio(Math.min(devicePixelRatio, isTouch ? 1.5 : 2));
renderer.setSize(innerWidth, innerHeight);
renderer.shadowMap.enabled = true;
renderer.shadowMap.type = THREE.PCFSoftShadowMap;
renderer.toneMapping = THREE.ACESFilmicToneMapping;
renderer.toneMappingExposure = 1.05;
renderer.outputColorSpace = THREE.SRGBColorSpace;

const scene = new THREE.Scene();
scene.fog = new THREE.Fog(0xf2b48a, 70, 300);
const camera = new THREE.PerspectiveCamera(55, innerWidth / innerHeight, 0.1, 900);

// 조명
const hemi = new THREE.HemisphereLight(0x9fc0ff, 0xe8c89a, 0.75);
scene.add(hemi);
const SUN_DIR = new THREE.Vector3(-0.45, 0.32, 0.82).normalize();
const sun = new THREE.DirectionalLight(0xffb070, 2.4);
sun.position.copy(SUN_DIR).multiplyScalar(90);
sun.castShadow = true;
sun.shadow.mapSize.set(isTouch ? 1024 : 2048, isTouch ? 1024 : 2048);
sun.shadow.camera.left = -42; sun.shadow.camera.right = 42;
sun.shadow.camera.top = 42; sun.shadow.camera.bottom = -42;
sun.shadow.camera.near = 20; sun.shadow.camera.far = 200;
sun.shadow.bias = -0.0008; sun.shadow.normalBias = 0.03;
scene.add(sun); scene.add(sun.target);

// 하늘 (그라디언트 돔)
const skyUniforms = {
  top: { value: new THREE.Color(0x2e3f7f) },
  horizon: { value: new THREE.Color(0xffa872) },
  bottom: { value: new THREE.Color(0xffd9b0) },
  sunDir: { value: SUN_DIR.clone() },
  sunGlow: { value: new THREE.Color(0xffd3a0) },
};
const sky = new THREE.Mesh(
  new THREE.SphereGeometry(600, 32, 16),
  new THREE.ShaderMaterial({
    uniforms: skyUniforms, side: THREE.BackSide, depthWrite: false, fog: false,
    vertexShader: `varying vec3 vDir; void main(){ vDir = normalize(position); gl_Position = projectionMatrix * modelViewMatrix * vec4(position,1.0); }`,
    fragmentShader: `
      uniform vec3 top, horizon, bottom, sunDir, sunGlow; varying vec3 vDir;
      void main(){
        float h = vDir.y;
        vec3 c = h > 0.0 ? mix(horizon, top, pow(h, 0.55)) : mix(horizon, bottom, pow(-h, 0.6));
        float s = max(dot(vDir, sunDir), 0.0);
        c += sunGlow * (pow(s, 6.0) * 0.55 + pow(s, 60.0) * 0.8);
        gl_FragColor = vec4(c, 1.0);
      }`
  })
);
sky.renderOrder = -10;
scene.add(sky);

// 태양 / 달 스프라이트
function discSprite(colorIn, colorOut, size) {
  const t = canvasTexture(128, 128, (ctx, w, h) => {
    const g = ctx.createRadialGradient(w / 2, h / 2, 4, w / 2, h / 2, w / 2);
    g.addColorStop(0, colorIn); g.addColorStop(0.35, colorIn); g.addColorStop(1, colorOut);
    ctx.fillStyle = g; ctx.fillRect(0, 0, w, h);
  });
  const sp = new THREE.Sprite(new THREE.SpriteMaterial({ map: t, transparent: true, depthWrite: false, fog: false }));
  sp.scale.set(size, size, 1);
  return sp;
}
const sunSprite = discSprite('rgba(255,236,200,1)', 'rgba(255,170,90,0)', 90);
sunSprite.position.copy(SUN_DIR).multiplyScalar(520);
scene.add(sunSprite);
const moonSprite = discSprite('rgba(230,236,255,1)', 'rgba(150,170,255,0)', 40);
moonSprite.position.set(60, 230, -480);
moonSprite.material.opacity = 0;
scene.add(moonSprite);

// 별
const starGeo = new THREE.BufferGeometry();
{
  const pts = [];
  for (let i = 0; i < 900; i++) {
    const v = new THREE.Vector3().randomDirection(); if (v.y < 0.08) { i--; continue; }
    pts.push(...v.multiplyScalar(560).toArray());
  }
  starGeo.setAttribute('position', new THREE.Float32BufferAttribute(pts, 3));
}
const stars = new THREE.Points(starGeo, new THREE.PointsMaterial({ color: 0xffffff, size: 2.2, sizeAttenuation: false, transparent: true, opacity: 0, fog: false, depthWrite: false }));
scene.add(stars);

// =====================================================================
// 바다
// =====================================================================
const waterUniforms = {
  time: { value: 0 },
  deep: { value: new THREE.Color(0x14607a) },
  shallow: { value: new THREE.Color(0x49b8c8) },
  sunDir: { value: SUN_DIR.clone() },
  sunColor: { value: new THREE.Color(0xffc080) },
  skyColor: { value: new THREE.Color(0xffb890) },
  fogColor: { value: scene.fog.color }, fogNear: { value: 70 }, fogFar: { value: 300 },
};
const waterMat = new THREE.ShaderMaterial({
  uniforms: waterUniforms, transparent: false,
  vertexShader: `
    uniform float time; varying vec3 vN; varying vec3 vW; varying float vFog;
    float wave(vec2 p, float t){
      return sin(p.x*0.28 + t*1.1)*0.16 + sin(p.y*0.22 - t*0.85)*0.13 + sin((p.x+p.y)*0.12 + t*0.55)*0.12 + sin(p.x*0.9 - p.y*0.6 + t*1.7)*0.045;
    }
    void main(){
      vec3 p = position;
      vec2 xz = vec2(p.x, p.y); // plane rotated: local y == world z (negated)
      float h = wave(xz, time);
      float e = 0.35;
      float hx = wave(xz + vec2(e,0.0), time), hz = wave(xz + vec2(0.0,e), time);
      p.z += h;
      vec3 n = normalize(vec3(-(hx-h)/e, -(hz-h)/e, 1.0));
      vN = normalize((modelMatrix * vec4(n, 0.0)).xyz);
      vec4 wp = modelMatrix * vec4(p, 1.0); vW = wp.xyz;
      vec4 mv = viewMatrix * wp; vFog = -mv.z;
      gl_Position = projectionMatrix * mv;
    }`,
  fragmentShader: `
    uniform vec3 deep, shallow, sunDir, sunColor, skyColor, fogColor; uniform float fogNear, fogFar, time;
    varying vec3 vN; varying vec3 vW; varying float vFog;
    void main(){
      vec3 n = normalize(vN);
      vec3 v = normalize(cameraPosition - vW);
      float fres = pow(1.0 - max(dot(n, v), 0.0), 3.0);
      vec3 col = mix(deep, shallow, 0.35 + 0.4*n.y);
      col = mix(col, skyColor, fres * 0.75);
      vec3 r = reflect(-sunDir, n);
      float spec = pow(max(dot(r, v), 0.0), 140.0);
      float glit = pow(max(dot(r, v), 0.0), 18.0) * (0.5 + 0.5*sin(vW.x*3.1 + time*2.0)*sin(vW.z*2.3 - time*1.4));
      col += sunColor * (spec * 2.2 + glit * 0.5);
      // 해안 거품
      float d = length(vec2(max(abs(vW.x)-24.0,0.0), max(abs(vW.z+2.0)-18.0,0.0)));
      float foam = smoothstep(2.4, 0.0, d) * (0.5 + 0.5*sin(d*4.0 - time*2.5));
      col = mix(col, vec3(0.95,0.97,0.98), foam*0.45);
      float f = smoothstep(fogNear, fogFar, vFog);
      col = mix(col, fogColor, f);
      gl_FragColor = vec4(col, 1.0);
    }`
});
const water = new THREE.Mesh(new THREE.PlaneGeometry(1100, 1100, 160, 160), waterMat);
water.rotation.x = -Math.PI / 2;
water.position.y = -1.1;
scene.add(water);

// =====================================================================
// 육지 / 환경
// =====================================================================
const world = new THREE.Group(); scene.add(world);
const LAND = { xmin: -24, xmax: 24, zmin: -20, zmax: 16 };
const PIER = { xmin: -1.6, xmax: 1.6, zmin: 15.5, zmax: 27 };

{
  // 절벽 + 잔디/모래 지면
  const rock = mat(0x6b5648, { roughness: 1 });
  const land = box(47, 3.4, 35, rock, 0, -2.3, -2, world, false);
  land.receiveShadow = true;
  const lip = box(48, 0.7, 36, mat(0xd9c49a, { roughness: 1 }), 0, -0.35, -2, world, false);
  const grassTex = canvasTexture(256, 256, (ctx, w, h) => {
    ctx.fillStyle = '#86a86a'; ctx.fillRect(0, 0, w, h);
    for (let i = 0; i < 1800; i++) { ctx.fillStyle = Math.random() > 0.5 ? '#7a9c5e' : '#95b575'; ctx.fillRect(Math.random() * w, Math.random() * h, 2, 3); }
  }, [12, 9]);
  const grass = new THREE.Mesh(new THREE.PlaneGeometry(48, 36), new THREE.MeshStandardMaterial({ map: grassTex, roughness: 1 }));
  grass.rotation.x = -Math.PI / 2; grass.position.set(0, 0.01, -2); grass.receiveShadow = true; world.add(grass);

  // 모래사장 (남쪽 끝 경사)
  const sand = mat(0xe9d5a6, { roughness: 1 });
  const beach = new THREE.Mesh(new THREE.PlaneGeometry(48, 7), sand); beach.rotation.x = -Math.PI / 2 + 0.25; beach.position.set(0, -0.87, 19.2); beach.receiveShadow = true; world.add(beach);

  // 산책로 (돌길)
  const path = new THREE.Mesh(new THREE.PlaneGeometry(3.2, 10), new THREE.MeshStandardMaterial({ map: tileTexture(), roughness: 1 }));
  path.rotation.x = -Math.PI / 2; path.position.set(0, 0.02, 11); path.receiveShadow = true; world.add(path);
  const path2 = new THREE.Mesh(new THREE.PlaneGeometry(3.2, 5), new THREE.MeshStandardMaterial({ map: tileTexture(), roughness: 1 }));
  path2.rotation.x = -Math.PI / 2; path2.position.set(0, 0.02, -8.5); path2.receiveShadow = true; world.add(path2);

  // 부두
  const plank = new THREE.MeshStandardMaterial({ map: plankTexture('#a9764a', '#7d5230', [1, 6]), roughness: 0.9 });
  const pier = box(3.2, 0.25, 12, plank, 0, -0.125, 21.5, world);
  for (let z = 16.5; z <= 27; z += 2.1) { cyl(0.12, 0.14, 2.2, mat(0x5a3c25), -1.45, -0.9, z, world, 8); cyl(0.12, 0.14, 2.2, mat(0x5a3c25), 1.45, -0.9, z, world, 8); }
  // 부두 난간
  for (const sx of [-1.5, 1.5]) {
    box(0.08, 1.0, 11.5, mat(0x6b4a2e), sx, 0.75, 21.5, world);
    for (let z = 16.5; z <= 27; z += 2.1) box(0.1, 1.0, 0.1, mat(0x6b4a2e), sx, 0.75, z, world);
  }
  // 부두 끝 랜턴
  lampPost(0, 27.2, 0, world, true);
  lampPost(-5, 13, 0, world, true); lampPost(5, 13, 0, world);
  lampPost(-12, 6, 0, world); lampPost(12, 6, 0, world);

  // 벤치
  bench(6.5, 10.5, Math.PI, world); bench(-6.5, 10.5, Math.PI, world);
  bench(-12, 12, -Math.PI / 2, world);

  // 나무 (둥근 나무 + 야자수)
  const treeSpots = [[-14, -14], [-19, -6], [-20, 4], [17, -14], [20, -4], [21, 8], [-9, -16], [9, -16], [14, 2], [-15, 10], [15, 12], [-21, 12], [20, 13]];
  treeSpots.forEach(([x, z], i) => (i % 3 === 1 ? palm(x, z, world) : roundTree(x, z, world)));
  // 꽃밭/관목
  for (let i = 0; i < 26; i++) bush(rand(-22, 22), rand(-18, 14), world);
  // 바위
  for (let i = 0; i < 10; i++) {
    const r = sphere(rand(0.5, 1.2), rock, rand(-23, 23), 0.1, 14.5 + rand(0, 1.5), world, 7);
    r.scale.y = 0.6; r.rotation.y = rand(0, 6);
  }
}

function lampPost(x, z, y, parent, withLight = false) {
  const g = new THREE.Group(); g.position.set(x, y, z);
  cyl(0.06, 0.08, 3, mat(0x3a3028), 0, 1.5, 0, g, 8);
  cyl(0.18, 0.18, 0.08, mat(0x3a3028), 0, 3.05, 0, g, 8);
  const bulb = new THREE.Mesh(new THREE.SphereGeometry(0.2, 10, 8), bulbMat);
  bulb.position.y = 2.85; g.add(bulb);
  let light = null;
  if (withLight) { light = new THREE.PointLight(0xffb060, 0, 10, 1.6); light.position.y = 2.8; g.add(light); lampGlows.push({ light, base: 1.1 }); }
  parent.add(g);
  return g;
}
function bench(x, z, ry, parent) {
  const g = new THREE.Group(); g.position.set(x, 0, z); g.rotation.y = ry;
  const wood = mat(0x8b5a2b);
  box(1.8, 0.08, 0.5, wood, 0, 0.45, 0, g);
  box(1.8, 0.45, 0.08, wood, 0, 0.75, -0.25, g);
  box(0.08, 0.45, 0.5, mat(0x3a3028), -0.8, 0.22, 0, g); box(0.08, 0.45, 0.5, mat(0x3a3028), 0.8, 0.22, 0, g);
  parent.add(g);
  seats.push({ x, z, ry, floor: 0, h: 0.45, outside: true });
  colliders.push({ xmin: x - 0.9, xmax: x + 0.9, zmin: z - 0.3, zmax: z + 0.3, floors: [0] });
  return g;
}
function roundTree(x, z, parent) {
  const g = new THREE.Group(); g.position.set(x, 0, z);
  const s = rand(0.8, 1.3);
  cyl(0.18 * s, 0.26 * s, 2.2 * s, mat(0x6b4a2e), 0, 1.1 * s, 0, g, 8);
  const leaf = mat(pick([0x6e9a5c, 0x7fa86a, 0x5f8b4f]));
  sphere(1.3 * s, leaf, 0, 2.6 * s, 0, g, 10);
  sphere(0.9 * s, leaf, 0.7 * s, 2.2 * s, 0.4 * s, g, 9);
  sphere(0.9 * s, leaf, -0.6 * s, 2.3 * s, -0.5 * s, g, 9);
  sphere(0.8 * s, leaf, 0.1 * s, 3.4 * s, -0.2 * s, g, 9);
  g.rotation.y = rand(0, 6);
  parent.add(g);
  colliders.push({ xmin: x - 0.4, xmax: x + 0.4, zmin: z - 0.4, zmax: z + 0.4, floors: [0] });
  return g;
}
function palm(x, z, parent) {
  const g = new THREE.Group(); g.position.set(x, 0, z);
  const trunk = new THREE.Group();
  for (let i = 0; i < 7; i++) {
    const seg = cyl(0.14, 0.18, 0.8, mat(0x8a6a48), 0, 0.4 + i * 0.75, 0, trunk, 8);
    seg.position.x = i * i * 0.025; seg.rotation.z = -i * 0.02;
  }
  g.add(trunk);
  const top = new THREE.Group(); top.position.set(0.9, 5.5, 0);
  for (let i = 0; i < 8; i++) {
    const leaf = new THREE.Mesh(new THREE.BoxGeometry(2.6, 0.05, 0.5), mat(0x5c9a4e));
    leaf.castShadow = true;
    leaf.position.set(1.1, 0, 0); leaf.rotation.z = -0.5;
    const piv = new THREE.Group(); piv.rotation.y = (i / 8) * Math.PI * 2; piv.add(leaf); top.add(piv);
  }
  g.add(top);
  for (let i = 0; i < 3; i++) sphere(0.15, mat(0x8a5a2a), 0.9 + rand(-0.2, 0.2), 5.2, rand(-0.2, 0.2), g, 6);
  g.rotation.y = rand(0, 6);
  parent.add(g);
  colliders.push({ xmin: x - 0.35, xmax: x + 0.35, zmin: z - 0.35, zmax: z + 0.35, floors: [0] });
  return g;
}
function bush(x, z, parent) {
  if (Math.abs(x) < 10 && z > -8 && z < 14) return; // 건물/길 근처 제외
  const g = new THREE.Group(); g.position.set(x, 0, z);
  const c = pick([0x6e9a5c, 0x86aa6e, 0xb86a7a, 0xd98a5a]);
  sphere(rand(0.35, 0.6), mat(c), 0, 0.3, 0, g, 8);
  sphere(rand(0.25, 0.45), mat(c), 0.4, 0.25, 0.2, g, 7);
  parent.add(g);
}

// 먼 섬 / 등대 / 구름 / 갈매기 / 보트
let lighthouseBeam;
{
  const dark = mat(0x3f5a4a, { roughness: 1 });
  const islands = [[70, 90, 18, 6], [-110, 120, 30, 9], [150, 40, 22, 7], [-160, -40, 40, 10], [40, 170, 26, 7]];
  islands.forEach(([x, z, r, h]) => { const s = sphere(r, dark, x, -r + h, z, world, 12); s.scale.set(1, h / r * 1.2, 0.7); s.castShadow = false; });

  // 등대 (섬 위)
  const lh = new THREE.Group(); lh.position.set(70, 5.5, 90);
  cyl(1.2, 1.6, 10, mat(0xf4ece0), 0, 5, 0, lh, 12);
  cyl(1.25, 1.25, 1.8, mat(0xc94a3a), 0, 5.5, 0, lh, 12);
  cyl(1.0, 1.0, 1.6, new THREE.MeshStandardMaterial({ color: 0xfff1c8, emissive: 0xffd080, emissiveIntensity: 1.2 }), 0, 10.8, 0, lh, 12);
  cyl(0.2, 1.4, 1.2, mat(0x5a3a2a), 0, 12.2, 0, lh, 12);
  lighthouseBeam = new THREE.Mesh(new THREE.ConeGeometry(6, 60, 16, 1, true), new THREE.MeshBasicMaterial({ color: 0xfff0c0, transparent: true, opacity: 0.08, side: THREE.DoubleSide, depthWrite: false, fog: false }));
  lighthouseBeam.rotation.z = Math.PI / 2; lighthouseBeam.position.set(30, 10.8, 0);
  const beamPivot = new THREE.Group(); beamPivot.position.y = 0; beamPivot.add(lighthouseBeam); lh.add(beamPivot);
  lighthouseBeam.userData.pivot = beamPivot;
  world.add(lh);

  // 구름
  const cloudMat = new THREE.MeshStandardMaterial({ color: 0xfff0e4, roughness: 1, transparent: true, opacity: 0.92 });
  for (let i = 0; i < 14; i++) {
    const g = new THREE.Group();
    const n = randInt(3, 6);
    for (let k = 0; k < n; k++) { const s = sphere(rand(2.5, 5), cloudMat, k * 3.2 - n * 1.5, rand(-0.5, 0.5), rand(-1, 1), g, 8); s.scale.y = 0.55; s.castShadow = false; }
    g.position.set(rand(-220, 220), rand(55, 95), rand(-220, 220));
    g.userData.speed = rand(0.6, 1.6);
    world.add(g); clouds.push(g);
  }

  // 갈매기
  for (let i = 0; i < 7; i++) {
    const g = new THREE.Group();
    const white = mat(0xfafafa);
    box(0.5, 0.12, 0.18, white, 0, 0, 0, g);
    const wl = box(0.9, 0.04, 0.3, white, -0.45, 0, 0, g); const wr = box(0.9, 0.04, 0.3, white, 0.45, 0, 0, g);
    const lw = new THREE.Group(); lw.add(wl); wl.position.x = -0.45; const rw = new THREE.Group(); rw.add(wr); wr.position.x = 0.45;
    g.add(lw, rw);
    g.userData = { lw, rw, cx: rand(-20, 20), cz: rand(10, 40), r: rand(8, 18), h: rand(9, 16), ph: rand(0, 6), sp: rand(0.25, 0.45) };
    world.add(g); seagulls.push(g);
  }
}
// 돌고래 (가끔 점프)
const dolphin = new THREE.Group();
{
  const m = mat(0x7f98b0, { roughness: 0.5 });
  const body = new THREE.Mesh(new THREE.CapsuleGeometry(0.28, 1.4, 4, 12), m); body.rotation.x = Math.PI / 2; dolphin.add(body);
  const fin = new THREE.Mesh(new THREE.ConeGeometry(0.16, 0.4, 4), m); fin.position.set(0, 0.35, 0); fin.rotation.x = -0.4; dolphin.add(fin);
  const tail = box(0.7, 0.05, 0.3, m, 0, 0, -1.05, dolphin);
  const nose = new THREE.Mesh(new THREE.ConeGeometry(0.16, 0.5, 10), m); nose.rotation.x = Math.PI / 2; nose.position.z = 1.0; dolphin.add(nose);
  dolphin.visible = false; dolphin.userData = { dynamic: true, t: 99, next: 12, x: 0, z: 34, dir: 1 };
  world.add(dolphin);
}
function updateDolphin(dt) {
  const u = dolphin.userData; u.t += dt;
  if (!dolphin.visible) { u.next -= dt; if (u.next <= 0) { u.t = 0; u.x = rand(-16, 16); u.z = rand(30, 40); u.dir = Math.random() > 0.5 ? 1 : -1; dolphin.visible = true; } return; }
  const T = 2.2, k = u.t / T;
  if (k >= 1) { dolphin.visible = false; u.next = rand(10, 25); return; }
  const x = u.x + (k - 0.5) * 9 * u.dir, y = -1.4 + Math.sin(k * Math.PI) * 4.2, z = u.z;
  const vy = Math.cos(k * Math.PI) * 4.2 * Math.PI / T, vx = 9 * u.dir / T;
  dolphin.position.set(x, y, z); dolphin.rotation.set(0, Math.atan2(vx, 0), 0); dolphin.rotation.x = -Math.atan2(vy, Math.abs(vx));
}
// 보트
const boat = new THREE.Group();
{
  const hull = new THREE.Mesh(new THREE.BoxGeometry(2.2, 0.8, 5), mat(0xc94a3a)); hull.castShadow = true; boat.add(hull);
  const deck = box(2.0, 0.1, 4.6, mat(0xd8b078), 0, 0.42, 0, boat);
  cyl(0.06, 0.08, 4.5, mat(0x5a3a2a), 0, 2.6, 0.3, boat, 8);
  const sail = new THREE.Mesh(new THREE.PlaneGeometry(2.4, 3.2), new THREE.MeshStandardMaterial({ color: 0xfff6e8, side: THREE.DoubleSide, roughness: 1 }));
  sail.position.set(0.0, 3.0, -1.0); sail.rotation.y = Math.PI / 2 + 0.3; sail.castShadow = true; boat.add(sail);
  boat.position.set(-18, -0.8, 42);
  world.add(boat);
}

// =====================================================================
// 건물 (3층: 1F 카페 / 2F 라운지 / 3F 루프탑 테라스)
// =====================================================================
const building = new THREE.Group(); world.add(building);
const floorGroups = [new THREE.Group(), new THREE.Group(), new THREE.Group()];
floorGroups.forEach((g, i) => { g.name = 'floor' + i; building.add(g); });

const wallMat = mat(0xf3e4c8, { roughness: 0.95 });
const wallInMat = mat(0xf7ecdc, { roughness: 0.95 });
const trimMat = mat(0xb85c38, { roughness: 0.8 });
const woodDark = mat(0x5a3a22);
const wood = mat(0x8b5a2b);
const woodLight = mat(0xc28e5c);
const metal = mat(0x3a3028, { roughness: 0.5, metalness: 0.5 });
const brass = mat(0xc8a060, { roughness: 0.35, metalness: 0.7 });
const glassMat = new THREE.MeshStandardMaterial({ color: 0xcfe8ff, transparent: true, opacity: 0.22, roughness: 0.05, metalness: 0.2, side: THREE.DoubleSide, depthWrite: false });
const floorWood = new THREE.MeshStandardMaterial({ map: plankTexture('#b98457', '#8a5a33', [6, 4]), roughness: 0.8 });
const loungeWood = new THREE.MeshStandardMaterial({ map: plankTexture('#9c6b45', '#6e4628', [6, 4]), roughness: 0.8 });
const deckWood = new THREE.MeshStandardMaterial({ map: plankTexture('#c39a6b', '#8f6a45', [2, 12]), roughness: 0.9 });

function addWall(xmin, xmax, zmin, zmax, floors) { colliders.push({ xmin, xmax, zmin, zmax, floors }); }

// 계단 (경사 보행 영역)
// A: 1F -> 2F, 서쪽. B: 2F -> 3F, 동쇽.
const ramps = [
  { xmin: -7.3, xmax: -5.7, zmin: -4, zmax: 4, from: 0, to: 1, h: (z) => FLOOR_H * (4 - z) / 8 },
  { xmin: 5.7, xmax: 7.3, zmin: -4, zmax: 4, from: 1, to: 2, h: (z) => FLOOR_H + FLOOR_H * (z + 4) / 8 },
];

function slabWithHole(y, hole, material, group) {
  // 16.6 x 12.6 슬래브에서 계단 구멍을 뺀 4조각
  const pieces = [];
  const X0 = -8.3, X1 = 8.3, Z0 = -6.3, Z1 = 6.3;
  pieces.push([X0, hole.xmin, Z0, Z1]);
  pieces.push([hole.xmax, X1, Z0, Z1]);
  pieces.push([hole.xmin, hole.xmax, Z0, hole.zmin]);
  pieces.push([hole.xmin, hole.xmax, hole.zmax, Z1]);
  pieces.forEach(([a, b, c, d]) => box(b - a, 0.3, d - c, material, (a + b) / 2, y - 0.15, (c + d) / 2, group));
}
function stairs(ramp, y0, group, openSide) {
  const n = 16, stepD = 0.5, stepH = FLOOR_H / n;
  const cx = (ramp.xmin + ramp.xmax) / 2, w = ramp.xmax - ramp.xmin;
  const dir = ramp.to === 1 ? -1 : 1; // A: z 4 -> -4 올라감, B: z -4 -> 4 올라감
  const zStart = dir < 0 ? 4 : -4;
  for (let i = 0; i < n; i++) {
    const z = zStart + dir * (i * stepD + stepD / 2);
    const h = (i + 1) * stepH;
    const s = box(w, h, stepD, i % 2 ? woodLight : wood, cx, y0 + h / 2, z, group);
    s.castShadow = false;
  }
  // 손잡이 (열린 쪽)
  const len = Math.hypot(8, FLOOR_H);
  const rail = box(0.08, 0.08, len, woodDark, openSide, y0 + FLOOR_H / 2 + 0.95, 0, group);
  rail.rotation.x = -dir * Math.atan2(FLOOR_H, 8);
  for (let i = 0; i <= 4; i++) {
    const z = zStart + dir * i * 2;
    const h = ramp.h(z) - y0;
    box(0.06, 0.95, 0.06, woodDark, openSide, y0 + h + 0.47, z, group);
  }
}

// 창문 (벽면에 유리 + 창틀)
function windowPane(w, h, x, y, z, ry, group) {
  const g = new THREE.Group(); g.position.set(x, y, z); g.rotation.y = ry;
  const glass = new THREE.Mesh(new THREE.PlaneGeometry(w, h), glassMat); glass.renderOrder = 5; g.add(glass);
  box(w + 0.16, 0.08, 0.12, woodDark, 0, h / 2 + 0.04, 0, g);
  box(w + 0.16, 0.08, 0.12, woodDark, 0, -h / 2 - 0.04, 0, g);
  box(0.08, h, 0.12, woodDark, -w / 2 - 0.04, 0, 0, g);
  box(0.08, h, 0.12, woodDark, w / 2 + 0.04, 0, 0, g);
  const n = Math.max(1, Math.round(w / 1.55));
  for (let i = 1; i < n; i++) box(0.06, h, 0.1, woodDark, -w / 2 + (w / n) * i, 0, 0, g);
  group.add(g);
  return g;
}
// 측벽 (창 포함) - x = sx 위치, 바닥 y0
function sideWall(sx, y0, group, floors) {
  const h = FLOOR_H;
  box(0.3, h, 4, wallMat, sx, y0 + h / 2, -4, group);
  box(0.3, h, 4, wallMat, sx, y0 + h / 2, 4, group);
  box(0.3, 1.0, 4, wallMat, sx, y0 + 0.5, 0, group);
  box(0.3, 0.5, 4, wallMat, sx, y0 + h - 0.25, 0, group);
  windowPane(3.8, 2.5, sx, y0 + 2.25, 0, Math.PI / 2, group);
  addWall(sx - 0.15, sx + 0.15, -6.15, 6.15, floors);
}

// ---------------- 1F 카페 ----------------
{
  const g = floorGroups[0];
  // 바닥
  const base = box(16.6, 0.3, 12.6, mat(0x8e7a6a), 0, -0.15, 0, g, false);
  const fl = new THREE.Mesh(new THREE.PlaneGeometry(16, 12), floorWood); fl.rotation.x = -Math.PI / 2; fl.position.y = 0.01; fl.receiveShadow = true; g.add(fl);
  // 현관 데크 (남쪽)
  const porch = new THREE.Mesh(new THREE.PlaneGeometry(7, 3.4), new THREE.MeshStandardMaterial({ map: plankTexture('#c39a6b', '#8f6a45', [3, 2]) })); porch.rotation.x = -Math.PI / 2; porch.position.set(0, 0.02, 7.7); porch.receiveShadow = true; g.add(porch);
  // 북쪽 벽 (문)
  box(7, FLOOR_H, 0.3, wallMat, -4.5, 2, -6, g); box(7, FLOOR_H, 0.3, wallMat, 4.5, 2, -6, g);
  box(2.4, 0.6, 0.4, woodDark, 0, 3.7, -6, g);
  addWall(-8.15, -1, -6.15, -5.85, [0]); addWall(1, 8.15, -6.15, -5.85, [0]);
  // 열린 문 (양쪽)
  const doorL = box(0.95, 3.3, 0.08, woodDark, 0, 1.7, 0, null); doorL.position.set(-0.47, 0, 0.0);
  const dl = new THREE.Group(); dl.position.set(-1, 0, -6.1); dl.rotation.y = 0.9; dl.add(doorL); doorL.position.set(0.47, 1.7, 0); g.add(dl);
  const doorR = box(0.95, 3.3, 0.08, woodDark, 0, 1.7, 0, null);
  const dr = new THREE.Group(); dr.position.set(1, 0, -6.1); dr.rotation.y = -0.9; dr.add(doorR); doorR.position.set(-0.47, 1.7, 0); g.add(dr);
  windowPane(2.4, 1.4, -4.5, 2.6, -6, 0, g); windowPane(2.4, 1.4, 4.5, 2.6, -6, 0, g);
  // 남쪽 유리벽 (가운데 열림)
  box(6.2, 0.9, 0.3, wallMat, -4.9, 0.45, 6, g); box(6.2, 0.9, 0.3, wallMat, 4.9, 0.45, 6, g);
  windowPane(6.2, 2.8, -4.9, 2.3, 6, 0, g); windowPane(6.2, 2.8, 4.9, 2.3, 6, 0, g);
  box(16.3, 0.3, 0.3, woodDark, 0, 3.85, 6, g);
  box(0.25, 3.7, 0.3, woodDark, -1.8, 1.85, 6, g); box(0.25, 3.7, 0.3, woodDark, 1.8, 1.85, 6, g);
  addWall(-8.15, -1.8, 5.85, 6.15, [0]); addWall(1.8, 8.15, 5.85, 6.15, [0]);
  // 어닝 (줄무늬)
  const awnTex = canvasTexture(128, 128, (ctx, w, h) => { for (let i = 0; i < 8; i++) { ctx.fillStyle = i % 2 ? '#f5efe4' : '#d9634a'; ctx.fillRect(i * 16, 0, 16, h); } }, [4, 1]);
  const awning = new THREE.Mesh(new THREE.PlaneGeometry(5.2, 2.0), new THREE.MeshStandardMaterial({ map: awnTex, side: THREE.DoubleSide, roughness: 1 }));
  awning.position.set(0, 3.55, 7.0); awning.rotation.x = -Math.PI / 2 + 0.45; awning.castShadow = true; g.add(awning);
  // 측벽
  sideWall(-8, 0, g, [0]); sideWall(8, 0, g, [0]);
  // 계단 A + 계단벽
  stairs(ramps[0], 0, g, -5.7);
  addWall(-5.85, -5.55, -4, 4, [0, 1]);
  addWall(-7.3, -5.7, -4.3, -4.0, [0]);   // 1F에서 계단 윗쪽 진입 방지
  addWall(-7.3, -5.7, 4.0, 4.3, [1]);     // 2F에서 계단 아래쪽 진입 방지
  // 카운터
  counter(g);
  // 테이블 & 의자
  roundTable(-4.6, 0.2, 0, g, [0, Math.PI / 2, -Math.PI / 2]);
  roundTable(-4.6, 3.6, 0, g, [0, Math.PI / 2, -Math.PI / 2]);
  roundTable(4.6, 0.2, 0, g, [Math.PI, Math.PI / 2, -Math.PI / 2]);
  roundTable(4.6, 3.6, 0, g, [Math.PI, Math.PI / 2, -Math.PI / 2]);
  roundTable(-2.6, 4.3, 0, g, [-Math.PI / 2]);
  roundTable(2.6, 4.3, 0, g, [-Math.PI / 2]);
  // 러그
  const rug = new THREE.Mesh(new THREE.PlaneGeometry(3.4, 4.2), new THREE.MeshStandardMaterial({ map: rugTexture('#b84f3f', '#f2cfa0'), roughness: 1 })); rug.rotation.x = -Math.PI / 2; rug.position.set(0, 0.02, 1.2); rug.receiveShadow = true; g.add(rug);
  // 식물, 책장, 그림, 조명
  plant(-7.3, 5.3, 0, g, 1.2); plant(7.3, 5.3, 0, g, 1.1); plant(7.3, -5.3, 0, g, 1.0); plant(-7.2, -5.2, 0, g, 0.9);
  bookshelf(7.65, -1.8, -Math.PI / 2, 2.6, 2.4, 0, g);
  pictureFrame(-7.82, 2.3, -3.5, Math.PI / 2, 0, g, '#e9875a'); pictureFrame(7.82, 2.3, 3.5, -Math.PI / 2, 0, g, '#5a8fb0');
  pendant(-4.6, 0, 2.7, g, true); pendant(4.6, 0, 2.7, g, true); pendant(0, 0, 3.4, g, false); pendant(-4.6, 0, 3.4, g, false); pendant(4.6, 0, 3.4, g, false);
  pendant(0, 0, -4.4, g, true);
  wallLamp(-7.8, 0, 2.0, Math.PI / 2, g); wallLamp(7.8, 0, -4.5, -Math.PI / 2, g);
  // 화분 / 입간판 (밖)
  plant(-1.7, -6.8, 0, g, 1.0); plant(1.7, -6.8, 0, g, 1.0);
  chalkboard(2.6, -7.4, g);
  // 간판 (북쪽 문 위)
  const signTex = textTexture('분좋느좋 카페', { font: '800 72px', fg: '#fff4e3', bg: '#2b2340', w: 640, h: 140 });
  const sign = new THREE.Mesh(new THREE.BoxGeometry(4.6, 1.0, 0.12), [trimMat, trimMat, trimMat, trimMat, new THREE.MeshStandardMaterial({ map: signTex, emissive: 0xffffff, emissiveMap: signTex, emissiveIntensity: 0.25 }), trimMat]);
  sign.position.set(0, 4.7, -6.3); sign.rotation.y = Math.PI; floorGroups[1].add(sign);
}

function counter(g) {
  const cg = new THREE.Group(); g.add(cg);
  box(7, 1.0, 1.0, woodDark, 0, 0.5, -4.4, cg);
  box(7.3, 0.08, 1.2, woodLight, 0, 1.04, -4.4, cg);
  // 카운터 앞 판넬 라인
  for (let i = -3; i <= 3; i++) box(0.04, 0.9, 0.04, woodLight, i * 1.0, 0.5, -3.88, cg);
  addWall(-3.6, 3.6, -5.0, -3.8, [0]);
  // 뒷 선반 + 메뉴보드
  box(7, 0.08, 0.4, woodLight, 0, 1.9, -5.65, cg); box(7, 0.08, 0.4, woodLight, 0, 2.5, -5.65, cg);
  const bottleColors = [0x6e9a5c, 0xc94a3a, 0xe9b65a, 0x5a8fb0, 0xf3e4c8];
  for (let i = 0; i < 14; i++) { const x = -3.2 + i * 0.48; cyl(0.08, 0.1, 0.4 + (i % 3) * 0.08, mat(pick(bottleColors)), x, 2.15 + (i % 3) * 0.04, -5.65, cg, 8); }
  for (let i = 0; i < 9; i++) { const x = -3.0 + i * 0.75; const cup = cyl(0.11, 0.08, 0.14, mat(i % 2 ? 0xf3e4c8 : 0xe9875a), x, 2.61, -5.65, cg, 10); }
  const menuTex = canvasTexture(512, 192, (ctx, w, h) => {
    ctx.fillStyle = '#2b2340'; ctx.fillRect(0, 0, w, h);
    ctx.fillStyle = '#f7c59f'; ctx.font = `800 30px ${FONT}`; ctx.textAlign = 'left'; ctx.fillText('MENU', 24, 42);
    ctx.fillStyle = '#fff4e3'; ctx.font = `600 22px ${FONT}`;
    const items = [['아메리카노', '4.5'], ['바다소금 라떼', '5.5'], ['바닐라 라떼', '5.5'], ['노을 에이드', '6.0'], ['크루아상', '4.0']];
    items.forEach(([n, p], i) => { const y = 80 + i * 26; ctx.fillText(n, 24, y); ctx.textAlign = 'right'; ctx.fillText(p, w - 24, y); ctx.textAlign = 'left'; });
  });
  const menu = new THREE.Mesh(new THREE.PlaneGeometry(3.2, 1.2), new THREE.MeshStandardMaterial({ map: menuTex, emissive: 0xffffff, emissiveMap: menuTex, emissiveIntensity: 0.2 }));
  menu.position.set(0, 3.3, -5.83); cg.add(menu);
  // 에스프레소 머신
  const em = new THREE.Group(); em.position.set(1.6, 1.08, -4.5); cg.add(em);
  box(1.0, 0.55, 0.6, metal, 0, 0.28, 0, em); box(1.0, 0.08, 0.6, brass, 0, 0.6, 0, em);
  box(0.9, 0.12, 0.5, mat(0xc94a3a), 0, 0.45, -0.02, em);
  cyl(0.04, 0.04, 0.18, brass, -0.25, 0.1, 0.32, em, 8); cyl(0.04, 0.04, 0.18, brass, 0.25, 0.1, 0.32, em, 8);
  cyl(0.06, 0.05, 0.1, mat(0xf3e4c8), -0.25, 0.05, 0.32, em, 10); cyl(0.06, 0.05, 0.1, mat(0xf3e4c8), 0.25, 0.05, 0.32, em, 10);
  steamEmitters.push({ parent: em, x: -0.25, y: 0.15, z: 0.32, rate: 1 });
  // 디저트 쇼케이스
  const pc = new THREE.Group(); pc.position.set(-1.9, 1.08, -4.45); cg.add(pc);
  const caseGlass = new THREE.Mesh(new THREE.BoxGeometry(1.4, 0.55, 0.7), glassMat); caseGlass.position.y = 0.28; pc.add(caseGlass);
  box(1.4, 0.04, 0.7, woodLight, 0, 0.02, 0, pc);
  const dessert = [0xe9b65a, 0xd98a5a, 0xf3e4c8, 0x8a5a2a, 0xe56b7a];
  for (let i = 0; i < 6; i++) { const d = box(0.22, 0.12, 0.22, mat(dessert[i % 5]), -0.5 + (i % 3) * 0.5, 0.1, -0.15 + Math.floor(i / 3) * 0.3, pc); d.rotation.y = i; }
  // 계산대 + 꽃
  box(0.4, 0.3, 0.3, metal, 0.2, 1.23, -4.5, cg);
  cyl(0.07, 0.05, 0.25, mat(0x6ea2b8), -0.6, 1.2, -4.55, cg, 8); sphere(0.1, mat(0xe56b7a), -0.6, 1.4, -4.55, cg, 8); sphere(0.08, mat(0xf7c59f), -0.52, 1.46, -4.5, cg, 8);
  // 스툴
  [-2.4, -0.8, 0.8, 2.4].forEach((x) => stool(x, -3.2, 0, g));
  interactables.push({ type: 'order', x: 0, z: -3.1, floor: 0, label: '☕ 커피 주문하기', radius: 2.2, rect: { xmin: -3.6, xmax: 3.6, zmin: -3.9, zmax: -2.3 } });
}
function stool(x, z, floor, g) {
  const y0 = floor * FLOOR_H;
  cyl(0.22, 0.22, 0.08, mat(0xc94a3a), x, y0 + 0.66, z, g, 12);
  cyl(0.03, 0.03, 0.62, metal, x, y0 + 0.31, z, g, 8);
  cyl(0.18, 0.2, 0.03, metal, x, y0 + 0.015, z, g, 12);
  seats.push({ x, z, ry: Math.PI, floor, h: 0.7 });
  colliders.push({ xmin: x - 0.22, xmax: x + 0.22, zmin: z - 0.22, zmax: z + 0.22, floors: [floor] });
}
function chair(x, z, ry, floor, g, color = 0x5a3a22) {
  const y0 = floor * FLOOR_H;
  const c = new THREE.Group(); c.position.set(x, y0, z); c.rotation.y = ry;
  const m = mat(color);
  box(0.44, 0.06, 0.44, m, 0, 0.45, 0, c);
  box(0.44, 0.45, 0.06, m, 0, 0.72, -0.2, c);
  [[-0.18, -0.18], [0.18, -0.18], [-0.18, 0.18], [0.18, 0.18]].forEach(([a, b]) => box(0.05, 0.45, 0.05, m, a, 0.22, b, c));
  g.add(c);
  seats.push({ x, z, ry, floor, h: 0.45 });
  colliders.push({ xmin: x - 0.26, xmax: x + 0.26, zmin: z - 0.26, zmax: z + 0.26, floors: [floor] });
  return c;
}
function roundTable(x, z, floor, g, chairAngles, opts = {}) {
  const y0 = floor * FLOOR_H;
  const top = opts.top || woodLight;
  cyl(0.5, 0.5, 0.06, top, x, y0 + 0.75, z, g, 20);
  cyl(0.05, 0.05, 0.7, metal, x, y0 + 0.37, z, g, 8);
  cyl(0.3, 0.32, 0.04, metal, x, y0 + 0.02, z, g, 16);
  // 소품: 컵 + 꽃병/캔들
  cyl(0.06, 0.05, 0.09, mat(0xf3e4c8), x + 0.2, y0 + 0.825, z + 0.1, g, 10);
  if (opts.candle) candle(x - 0.15, y0 + 0.78, z - 0.1, g); else { cyl(0.05, 0.04, 0.18, mat(0x6ea2b8), x - 0.15, y0 + 0.87, z - 0.1, g, 8); sphere(0.07, mat(pick([0xe56b7a, 0xf7c59f, 0xffffff])), x - 0.15, y0 + 1.0, z - 0.1, g, 8); }
  colliders.push({ xmin: x - 0.55, xmax: x + 0.55, zmin: z - 0.55, zmax: z + 0.55, floors: [floor] });
  chairAngles.forEach((a) => {
    const cx = x + Math.cos(a) * 0.95, cz = z + Math.sin(a) * 0.95;
    chair(cx, cz, Math.atan2(-Math.cos(a), -Math.sin(a)), floor, g, opts.chairColor);
  });
}
function candle(x, y, z, g) {
  cyl(0.08, 0.08, 0.1, mat(0xf3e4c8), x, y + 0.05, z, g, 10);
  const flame = new THREE.Mesh(new THREE.SphereGeometry(0.035, 8, 6), flameMat);
  flame.position.set(x, y + 0.14, z); flame.scale.y = 1.6; g.add(flame);
  const holder = new THREE.Mesh(new THREE.CylinderGeometry(0.11, 0.1, 0.22, 10, 1, true), new THREE.MeshStandardMaterial({ color: 0xffd9a0, transparent: true, opacity: 0.3, side: THREE.DoubleSide, depthWrite: false }));
  holder.position.set(x, y + 0.11, z); g.add(holder);
  candles.push(flame);
}
function plant(x, z, floor, g, s = 1) {
  const y0 = floor * FLOOR_H;
  const p = new THREE.Group(); p.position.set(x, y0, z); p.scale.setScalar(s);
  cyl(0.28, 0.22, 0.5, mat(pick([0xc98a6a, 0xe9d5c0, 0x6b5648])), 0, 0.25, 0, p, 12);
  const leaf = mat(pick([0x4f8a4a, 0x6e9a5c, 0x3f7a55]));
  for (let i = 0; i < 7; i++) {
    const l = new THREE.Mesh(new THREE.ConeGeometry(0.18, 0.9, 6), leaf);
    l.position.set(0, 0.95, 0); l.rotation.set(rand(0.4, 0.9), 0, 0); l.castShadow = true;
    const piv = new THREE.Group(); piv.rotation.y = (i / 7) * Math.PI * 2; piv.add(l); l.rotation.z = Math.PI; l.rotation.x = rand(0.4, 0.8) - Math.PI; p.add(piv);
  }
  sphere(0.3, leaf, 0, 1.1, 0, p, 8);
  g.add(p);
  colliders.push({ xmin: x - 0.3 * s, xmax: x + 0.3 * s, zmin: z - 0.3 * s, zmax: z + 0.3 * s, floors: [floor] });
}
function bookshelf(x, z, ry, w, h, floor, g) {
  const y0 = floor * FLOOR_H;
  const b = new THREE.Group(); b.position.set(x, y0, z); b.rotation.y = ry;
  box(w, h, 0.05, woodDark, 0, h / 2, -0.15, b);
  box(0.05, h, 0.35, woodDark, -w / 2 + 0.025, h / 2, 0, b); box(0.05, h, 0.35, woodDark, w / 2 - 0.025, h / 2, 0, b);
  box(w, 0.05, 0.35, woodDark, 0, h - 0.025, 0, b); box(w, 0.05, 0.35, woodDark, 0, 0.025, 0, b);
  const rows = Math.floor(h / 0.4);
  const bookColors = [0xc94a3a, 0x5a8fb0, 0xe9b65a, 0x6e9a5c, 0xf3e4c8, 0x8a5a2a, 0xe56b7a, 0x2b2340];
  for (let r = 0; r < rows; r++) {
    if (r > 0) box(w - 0.1, 0.03, 0.33, woodLight, 0, 0.05 + r * 0.4, 0.0, b);
    let bx = -w / 2 + 0.1;
    while (bx < w / 2 - 0.15) {
      const bw = rand(0.06, 0.12), bh = rand(0.22, 0.32);
      if (Math.random() > 0.15) box(bw, bh, 0.25, mat(pick(bookColors)), bx + bw / 2, 0.07 + r * 0.4 + bh / 2, 0.02, b);
      else if (Math.random() > 0.5) { cyl(0.05, 0.04, 0.12, mat(pick([0xe9d5c0, 0x6ea2b8])), bx + 0.06, 0.13 + r * 0.4, 0.02, b, 8); sphere(0.07, mat(0x6e9a5c), bx + 0.06, 0.24 + r * 0.4, 0.02, b, 7); bx += 0.1; }
      bx += bw + 0.012;
    }
  }
  g.add(b);
  const c = Math.abs(Math.cos(ry)) > 0.5 ? { hw: w / 2, hd: 0.25 } : { hw: 0.25, hd: w / 2 };
  colliders.push({ xmin: x - c.hw, xmax: x + c.hw, zmin: z - c.hd, zmax: z + c.hd, floors: [floor] });
}
function pictureFrame(x, y, z, ry, floor, g, color) {
  const f = new THREE.Group(); f.position.set(x, floor * FLOOR_H + y, z); f.rotation.y = ry;
  box(1.3, 0.9, 0.05, woodDark, 0, 0, 0, f);
  const art = canvasTexture(128, 96, (ctx, w, h) => {
    const gr = ctx.createLinearGradient(0, 0, 0, h); gr.addColorStop(0, '#3b4a8c'); gr.addColorStop(0.6, color); gr.addColorStop(1, '#f7c59f');
    ctx.fillStyle = gr; ctx.fillRect(0, 0, w, h);
    ctx.fillStyle = '#ffe9c0'; ctx.beginPath(); ctx.arc(w * 0.62, h * 0.5, 12, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = 'rgba(20,60,90,0.8)'; ctx.fillRect(0, h * 0.66, w, h * 0.34);
  });
  const a = new THREE.Mesh(new THREE.PlaneGeometry(1.1, 0.7), new THREE.MeshStandardMaterial({ map: art })); a.position.z = 0.03; f.add(a);
  g.add(f);
  return f;
}
function pendant(x, floor, z, g, withLight) {
  const y0 = floor * FLOOR_H;
  const p = new THREE.Group(); p.position.set(x, y0, z);
  cyl(0.01, 0.01, 1.0, metal, 0, FLOOR_H - 0.6, 0, p, 6);
  const shade = new THREE.Mesh(new THREE.ConeGeometry(0.32, 0.35, 16, 1, true), new THREE.MeshStandardMaterial({ color: 0xb85c38, side: THREE.DoubleSide, roughness: 0.6 }));
  shade.position.y = FLOOR_H - 1.1; p.add(shade);
  const bulb = new THREE.Mesh(new THREE.SphereGeometry(0.1, 10, 8), bulbMat);
  bulb.position.y = FLOOR_H - 1.2; p.add(bulb);
  if (withLight) { const light = new THREE.PointLight(0xffb060, 0.0, 9, 1.8); light.position.y = FLOOR_H - 1.4; p.add(light); lampGlows.push({ light, base: 1.0 }); }
  g.add(p);
}
function wallLamp(x, floor, z, ry, g) {
  const y0 = floor * FLOOR_H;
  const w = new THREE.Group(); w.position.set(x, y0 + 2.6, z); w.rotation.y = ry;
  box(0.1, 0.25, 0.1, brass, 0, 0, 0, w);
  const shade = new THREE.Mesh(new THREE.ConeGeometry(0.18, 0.22, 12, 1, true), shadeMat);
  shade.position.set(0, 0.2, 0.2); w.add(shade);
  const bulb = new THREE.Mesh(new THREE.SphereGeometry(0.06, 8, 6), bulbMat); bulb.position.set(0, 0.14, 0.2); w.add(bulb);
  g.add(w);
}
function chalkboard(x, z, g) {
  const b = new THREE.Group(); b.position.set(x, 0, z); b.rotation.y = Math.PI + 0.3;
  const t = canvasTexture(256, 320, (ctx, w, h) => {
    ctx.fillStyle = '#2f3a2f'; ctx.fillRect(0, 0, w, h);
    ctx.fillStyle = '#fff4e3'; ctx.textAlign = 'center';
    ctx.font = `800 30px ${FONT}`; ctx.fillText('오늘의 커피', w / 2, 70);
    ctx.font = `600 24px ${FONT}`; ctx.fillText('바다소금 라떼', w / 2, 130); ctx.fillText('노을 에이드', w / 2, 170);
    ctx.font = `400 20px ${FONT}`; ctx.fillStyle = '#f7c59f'; ctx.fillText('3층 테라스에서 노을 보세요 ☀', w / 2, 240);
  });
  const panel = new THREE.Mesh(new THREE.PlaneGeometry(0.8, 1.0), new THREE.MeshStandardMaterial({ map: t })); panel.position.set(0, 0.75, 0.0); panel.rotation.x = -0.15; b.add(panel);
  box(0.9, 1.1, 0.05, woodDark, 0, 0.75, -0.04, b).rotation.x = -0.15;
  box(0.05, 1.3, 0.05, woodDark, -0.42, 0.65, -0.2, b); box(0.05, 1.3, 0.05, woodDark, 0.42, 0.65, -0.2, b);
  g.add(b);
  colliders.push({ xmin: x - 0.5, xmax: x + 0.5, zmin: z - 0.4, zmax: z + 0.4, floors: [0] });
}

// ---------------- 2F 라운지 ----------------
{
  const g = floorGroups[1];
  slabWithHole(FLOOR_H, ramps[0], loungeWood, g);
  // 띠 장식 (외벽 외곽)
  box(16.8, 0.22, 0.5, trimMat, 0, FLOOR_H - 0.1, -6.05, g); box(16.8, 0.22, 0.5, trimMat, 0, FLOOR_H - 0.1, 6.05, g);
  box(0.5, 0.22, 12.8, trimMat, -8.05, FLOOR_H - 0.1, 0, g); box(0.5, 0.22, 12.8, trimMat, 8.05, FLOOR_H - 0.1, 0, g);
  const y0 = FLOOR_H;
  // 북쪽 벽 + 창 2
  box(16.3, FLOOR_H, 0.3, wallMat, 0, y0 + 2, -6, g);
  windowPane(2.2, 1.6, -5.6, y0 + 2.5, -5.84, 0, g); windowPane(2.2, 1.6, 5.6, y0 + 2.5, -5.84, 0, g);
  addWall(-8.15, 8.15, -6.15, -5.85, [1]);
  // 남쪽 큰 유리창
  box(16.3, 0.8, 0.3, wallMat, 0, y0 + 0.4, 6, g);
  windowPane(7.6, 2.9, -4.1, y0 + 2.25, 6, 0, g); windowPane(7.6, 2.9, 4.1, y0 + 2.25, 6, 0, g);
  box(16.3, 0.3, 0.3, woodDark, 0, y0 + 3.85, 6, g); box(0.3, 3.8, 0.3, woodDark, 0, y0 + 1.9, 6, g);
  addWall(-8.15, 8.15, 5.85, 6.15, [1]);
  sideWall(-8, y0, g, [1]); sideWall(8, y0, g, [1]);
  // 계단 B + 계단벽
  stairs(ramps[1], y0, g, 5.7);
  addWall(5.55, 5.85, -4, 4, [1, 2]);
  addWall(5.7, 7.3, 4.0, 4.3, [1]);      // 2F에서 계단 윗쪽 진입 방지
  addWall(5.7, 7.3, -4.3, -4.0, [2]);    // 3F에서 계단 아래쪽 진입 방지
  // 계단 A 윗쪽 난간 (2F)
  box(1.6, 0.9, 0.06, woodDark, -6.5, y0 + 0.45, 4.05, g);
  box(0.06, 0.9, 8, woodDark, -5.7, y0 + 0.45, 0, g);
  // 소파 라운지
  sofa(-3.0, 4.3, Math.PI, 2.6, 1, g, 0x7d9b76); sofa(3.0, 4.3, Math.PI, 2.6, 1, g, 0xc98a6a);
  lowTable(-3.0, 2.7, 1, g); lowTable(3.0, 2.7, 1, g);
  armchair(-4.9, 2.6, Math.PI / 2, 1, g, 0xe9b65a); armchair(4.9, 2.6, -Math.PI / 2, 1, g, 0x5a8fb0);
  armchair(-1.1, 2.6, -Math.PI / 2, 1, g, 0xc94a3a); armchair(1.1, 2.6, Math.PI / 2, 1, g, 0x6ea2b8);
  const rug1 = new THREE.Mesh(new THREE.PlaneGeometry(4.0, 3.2), new THREE.MeshStandardMaterial({ map: rugTexture('#5a6e8a', '#f2e4cf'), roughness: 1 })); rug1.rotation.x = -Math.PI / 2; rug1.position.set(-3, y0 + 0.02, 3.2); rug1.receiveShadow = true; g.add(rug1);
  const rug2 = new THREE.Mesh(new THREE.PlaneGeometry(4.0, 3.2), new THREE.MeshStandardMaterial({ map: rugTexture('#a05a4a', '#f2e4cf'), roughness: 1 })); rug2.rotation.x = -Math.PI / 2; rug2.position.set(3, y0 + 0.02, 3.2); rug2.receiveShadow = true; g.add(rug2);
  // 북쪽 책장 벽
  bookshelf(0, -5.6, 0, 8, 2.8, 1, g);
  // 레코드 플레이어
  recordPlayer(4.9, -5.5, 1, g);
  // 독서 코너 (서쪽 남단)
  beanbag(-6.7, 5.3, 1, g, 0xe56b7a); beanbag(-6.0, 5.4, 1, g, 0xf7c59f);
  floorLamp(-7.4, 4.5, 1, g); floorLamp(7.4, 5.3, 1, g); floorLamp(-7.4, -5.3, 1, g);
  plant(7.3, -5.3, 1, g, 1.0); plant(-7.3, -5.3, 1, g, 0.8); plant(1.8, 5.4, 1, g, 0.7); plant(-1.8, 5.4, 1, g, 0.7);
  hangingPlant(-1.5, 1, -1.5, g); hangingPlant(1.5, 1, -1.5, g); hangingPlant(0, 1, 0.5, g);
  pendant(-3, 1, 2.7, g, true); pendant(3, 1, 2.7, g, true); pendant(0, 1, -3.5, g, false);
  pictureFrame(-7.82, 2.3, -3.0, Math.PI / 2, 1, g, '#c94a3a');
  pictureFrame(0, 2.9, -5.78, 0, 1, g, '#5a8fb0').scale.set(1.3, 1.3, 1);
}
function sofa(x, z, ry, len, floor, g, color) {
  const y0 = floor * FLOOR_H;
  const s = new THREE.Group(); s.position.set(x, y0, z); s.rotation.y = ry;
  const m = mat(color), m2 = mat(color, { roughness: 1 });
  box(len, 0.42, 0.9, m2, 0, 0.21, 0, s);
  box(len, 0.5, 0.25, m, 0, 0.67, -0.33, s);
  box(0.22, 0.6, 0.9, m, -len / 2 + 0.11, 0.3, 0, s); box(0.22, 0.6, 0.9, m, len / 2 - 0.11, 0.3, 0, s);
  const n = Math.round(len / 0.85);
  for (let i = 0; i < n; i++) {
    const cx = -len / 2 + 0.25 + (len - 0.5) * (n === 1 ? 0.5 : i / (n - 1));
    box(0.78, 0.14, 0.75, m, cx, 0.49, 0.05, s);
    // 좌석 월드 좌표
    const wx = x + Math.cos(ry) * cx, wz = z - Math.sin(ry) * cx;
    seats.push({ x: wx, z: wz, ry, floor, h: 0.56 });
  }
  box(0.4, 0.3, 0.4, mat(0xf3e4c8), -len / 2 + 0.5, 0.65, -0.1, s).rotation.y = 0.3;
  box(0.4, 0.3, 0.4, mat(0xe9875a), len / 2 - 0.5, 0.65, -0.1, s).rotation.y = -0.2;
  g.add(s);
  const along = Math.abs(Math.cos(ry)) > 0.5;
  colliders.push({ xmin: x - (along ? len / 2 : 0.45), xmax: x + (along ? len / 2 : 0.45), zmin: z - (along ? 0.45 : len / 2), zmax: z + (along ? 0.45 : len / 2), floors: [floor] });
}
function armchair(x, z, ry, floor, g, color) {
  const y0 = floor * FLOOR_H;
  const s = new THREE.Group(); s.position.set(x, y0, z); s.rotation.y = ry;
  const m = mat(color);
  box(0.8, 0.4, 0.8, m, 0, 0.2, 0, s); box(0.8, 0.5, 0.2, m, 0, 0.65, -0.3, s);
  box(0.16, 0.6, 0.8, m, -0.32, 0.3, 0, s); box(0.16, 0.6, 0.8, m, 0.32, 0.3, 0, s);
  box(0.48, 0.12, 0.6, m, 0, 0.46, 0.05, s);
  g.add(s);
  seats.push({ x, z, ry, floor, h: 0.52 });
  colliders.push({ xmin: x - 0.42, xmax: x + 0.42, zmin: z - 0.42, zmax: z + 0.42, floors: [floor] });
}
function lowTable(x, z, floor, g) {
  const y0 = floor * FLOOR_H;
  box(1.3, 0.06, 0.65, woodLight, x, y0 + 0.42, z, g);
  [[-0.55, -0.25], [0.55, -0.25], [-0.55, 0.25], [0.55, 0.25]].forEach(([a, b]) => box(0.06, 0.4, 0.06, woodDark, x + a, y0 + 0.2, z + b, g));
  cyl(0.07, 0.06, 0.1, mat(0xf3e4c8), x + 0.3, y0 + 0.5, z + 0.1, g, 10); cyl(0.07, 0.06, 0.1, mat(0xe9875a), x - 0.25, y0 + 0.5, z - 0.1, g, 10);
  box(0.3, 0.04, 0.22, mat(0x2b2340), x + 0.05, y0 + 0.47, z - 0.15, g);
  colliders.push({ xmin: x - 0.65, xmax: x + 0.65, zmin: z - 0.33, zmax: z + 0.33, floors: [floor] });
}
function recordPlayer(x, z, floor, g) {
  const y0 = floor * FLOOR_H;
  box(1.0, 0.7, 0.45, woodDark, x, y0 + 0.35, z, g);
  box(0.9, 0.06, 0.4, woodLight, x, y0 + 0.73, z, g);
  const disc = cyl(0.17, 0.17, 0.02, mat(0x111111), x - 0.15, y0 + 0.78, z, g, 20); disc.userData.dynamic = true;
  cyl(0.03, 0.03, 0.02, mat(0xc94a3a), x - 0.15, y0 + 0.79, z, g, 10);
  box(0.03, 0.03, 0.3, metal, x + 0.2, y0 + 0.84, z - 0.05, g).rotation.y = 0.5;
  box(0.22, 0.32, 0.2, mat(0x2b2340), x + 1.0, y0 + 0.16, z, g); box(0.22, 0.32, 0.2, mat(0x2b2340), x - 1.0, y0 + 0.16, z, g);
  colliders.push({ xmin: x - 1.15, xmax: x + 1.15, zmin: z - 0.3, zmax: z + 0.3, floors: [floor] });
  spinners.push(disc);
}
function beanbag(x, z, floor, g, color) {
  const y0 = floor * FLOOR_H;
  const b = sphere(0.5, mat(color, { roughness: 1 }), x, y0 + 0.3, z, g, 12); b.scale.set(1, 0.6, 1);
  seats.push({ x, z, ry: Math.PI / 2, floor, h: 0.35 });
  colliders.push({ xmin: x - 0.45, xmax: x + 0.45, zmin: z - 0.45, zmax: z + 0.45, floors: [floor] });
}
function floorLamp(x, z, floor, g) {
  const y0 = floor * FLOOR_H;
  cyl(0.02, 0.02, 1.5, brass, x, y0 + 0.75, z, g, 6); cyl(0.14, 0.16, 0.03, brass, x, y0 + 0.015, z, g, 12);
  const shade = new THREE.Mesh(new THREE.CylinderGeometry(0.22, 0.28, 0.35, 14, 1, true), shadeMat);
  shade.position.set(x, y0 + 1.6, z); g.add(shade);
  const bulb = new THREE.Mesh(new THREE.SphereGeometry(0.07, 8, 6), bulbMat); bulb.position.set(x, y0 + 1.6, z); g.add(bulb);
  colliders.push({ xmin: x - 0.2, xmax: x + 0.2, zmin: z - 0.2, zmax: z + 0.2, floors: [floor] });
}
function hangingPlant(x, floor, z, g) {
  const y0 = floor * FLOOR_H;
  const p = new THREE.Group(); p.position.set(x, y0 + FLOOR_H, z);
  cyl(0.008, 0.008, 1.2, metal, 0, -0.6, 0, p, 6);
  cyl(0.2, 0.14, 0.26, mat(0xe9d5c0), 0, -1.3, 0, p, 10);
  const leaf = mat(0x4f8a4a);
  sphere(0.26, leaf, 0, -1.2, 0, p, 8);
  for (let i = 0; i < 5; i++) { const v = cyl(0.03, 0.02, rand(0.4, 0.9), leaf, Math.cos(i) * 0.18, -1.55 - 0.2, Math.sin(i) * 0.18, p, 5); v.position.y = -1.3 - v.geometry.parameters.height / 2; }
  g.add(p);
}

// ---------------- 3F 루프탑 테라스 ----------------
{
  const g = floorGroups[2];
  const y0 = FLOOR_H * 2;
  slabWithHole(y0, ramps[1], deckWood, g);
  box(16.8, 0.22, 0.5, trimMat, 0, y0 - 0.1, -6.05, g); box(16.8, 0.22, 0.5, trimMat, 0, y0 - 0.1, 6.05, g);
  box(0.5, 0.22, 12.8, trimMat, -8.05, y0 - 0.1, 0, g); box(0.5, 0.22, 12.8, trimMat, 8.05, y0 - 0.1, 0, g);
  // 난간
  railing(-8, 8, -6, -6, y0, g); railing(-8, 8, 6, 6, y0, g); railing(-8, -8, -6, 6, y0, g); railing(8, 8, -6, 6, y0, g);
  addWall(-8.15, 8.15, -6.15, -5.85, [2]); addWall(-8.15, 8.15, 5.85, 6.15, [2]);
  addWall(-8.15, -7.85, -6.15, 6.15, [2]); addWall(7.85, 8.15, -6.15, 6.15, [2]);
  // 계단 B 윗쪽 난간
  railing(5.7, 5.7, -4, 4, y0, g); railing(5.7, 7.3, -4, -4, y0, g);
  // 퍼걸러 (북서쪽) + 바 카트
  pergola(-7.4, -5.5, -2.6, -0.8, y0, g);
  barCart(-5.5, -5.1, y0, g);
  highTable(-4.5, -3.6, 2, g);
  // 파라솔 테이블
  roundTable(-4.2, 1.6, 2, g, [0, Math.PI, Math.PI / 2], { candle: true, chairColor: 0xf3e4c8, top: mat(0xf3e4c8) }); parasol(-4.2, 1.6, y0, g, 0xe9875a);
  roundTable(2.8, -1.2, 2, g, [0, Math.PI, Math.PI / 2], { candle: true, chairColor: 0xf3e4c8, top: mat(0xf3e4c8) }); parasol(2.8, -1.2, y0, g, 0xf3e4c8);
  roundTable(-0.6, -4.0, 2, g, [0, Math.PI], { candle: true, chairColor: 0xf3e4c8, top: mat(0xf3e4c8) });
  // 선베드 (바다 방향)
  loungeChair(-1.6, 4.5, 2, g, 0xf7c59f); loungeChair(0.4, 4.5, 2, g, 0x6ea2b8);
  // 망원경 / 불꽃놀이 상자
  telescope(3.9, 5.0, y0, g);
  fireworkCrate(-3.6, 5.0, y0, g);
  // 플랜터
  planter(-7.4, 2.5, 0, 3.0, 2, g); planter(7.4, -5.0, 0, 1.8, 2, g); planter(7.3, 5.3, 0, 1.2, 2, g); planter(2.0, 5.5, Math.PI / 2, 1.6, 2, g);
  // 랜턴 (바닥)
  [[-7.3, 5.3], [7.0, 1.5], [-2.9, 5.4], [5.0, 5.4]].forEach(([x, z]) => lantern(x, y0, z, g));
  // 스트링 라이트
  const posts = [[-7.6, -5.6], [7.6, -2.0], [-7.6, 1.8], [7.6, 5.6], [-7.6, 5.6], [7.6, -5.6]];
  posts.forEach(([x, z]) => cyl(0.05, 0.06, 2.8, woodDark, x, y0 + 1.4, z, g, 8));
  stringLights([-7.6, -5.6], [7.6, -2.0], y0 + 2.75, g);
  stringLights([7.6, -2.0], [-7.6, 1.8], y0 + 2.75, g);
  stringLights([-7.6, 1.8], [7.6, 5.6], y0 + 2.75, g);
  stringLights([-7.6, 5.6], [7.6, 5.6], y0 + 2.75, g);
  stringLights([-7.6, -5.6], [7.6, -5.6], y0 + 2.75, g);
  // 테라스 포인트 라이트 2개
  const tl1 = new THREE.PointLight(0xffb060, 0, 12, 1.6); tl1.position.set(-3, y0 + 2.6, 2); g.add(tl1); lampGlows.push({ light: tl1, base: 1.4 });
  const tl2 = new THREE.PointLight(0xffb060, 0, 12, 1.6); tl2.position.set(3.5, y0 + 2.6, -2); g.add(tl2); lampGlows.push({ light: tl2, base: 1.4 });
  // 안내판
  const t = textTexture('ROOFTOP · 노을 맛집 ☀', { font: '700 40px', fg: '#2b1a12', bg: '#f3e4c8', w: 640, h: 110 });
  const s = new THREE.Mesh(new THREE.PlaneGeometry(2.6, 0.45), new THREE.MeshStandardMaterial({ map: t })); s.position.set(6.5, y0 + 1.3, 4.3); s.rotation.y = Math.PI; g.add(s);
  interactables.push({ type: 'firework', x: -3.6, z: 5.0, floor: 2, label: '🎆 불꽃놀이 쏘기', radius: 1.5 });
  interactables.push({ type: 'telescope', x: 3.9, z: 5.0, floor: 2, label: '🔭 망원경으로 바다 보기', radius: 1.5 });
}
function railing(x1, x2, z1, z2, y0, g) {
  const len = Math.hypot(x2 - x1, z2 - z1);
  const cx = (x1 + x2) / 2, cz = (z1 + z2) / 2;
  const ry = Math.atan2(x2 - x1, z2 - z1);
  const r = new THREE.Group(); r.position.set(cx, y0, cz); r.rotation.y = ry;
  box(0.08, 0.08, len, woodDark, 0, 1.05, 0, r);
  box(0.03, 0.03, len, metal, 0, 0.72, 0, r); box(0.03, 0.03, len, metal, 0, 0.4, 0, r);
  const n = Math.max(1, Math.round(len / 1.6));
  for (let i = 0; i <= n; i++) box(0.08, 1.05, 0.08, woodDark, 0, 0.525, -len / 2 + (len / n) * i, r);
  g.add(r);
}
function pergola(x1, z1, x2, z2, y0, g) {
  const h = 2.7;
  [[x1, z1], [x2, z1], [x1, z2], [x2, z2]].forEach(([x, z]) => box(0.16, h, 0.16, woodDark, x, y0 + h / 2, z, g));
  const w = x2 - x1, d = z2 - z1;
  box(w + 0.6, 0.12, 0.16, woodDark, (x1 + x2) / 2, y0 + h + 0.06, z1, g); box(w + 0.6, 0.12, 0.16, woodDark, (x1 + x2) / 2, y0 + h + 0.06, z2, g);
  const n = 7;
  for (let i = 0; i <= n; i++) box(0.1, 0.1, d + 0.6, wood, x1 + (w / n) * i, y0 + h + 0.17, (z1 + z2) / 2, g);
  // 덩굴
  for (let i = 0; i < 10; i++) sphere(rand(0.2, 0.35), mat(0x6e9a5c), rand(x1, x2), y0 + h + 0.25, rand(z1, z2), g, 7);
}
function barCart(x, z, y0, g) {
  box(1.6, 0.9, 0.6, woodDark, x, y0 + 0.5, z, g); box(1.7, 0.06, 0.7, woodLight, x, y0 + 0.96, z, g);
  const bottleColors = [0x6e9a5c, 0xc94a3a, 0xe9b65a, 0x5a8fb0];
  for (let i = 0; i < 5; i++) cyl(0.06, 0.07, 0.3 + (i % 2) * 0.08, mat(bottleColors[i % 4]), x - 0.6 + i * 0.3, y0 + 1.15, z - 0.1, g, 8);
  for (let i = 0; i < 4; i++) cyl(0.07, 0.05, 0.12, mat(0xf3e4c8), x - 0.45 + i * 0.3, y0 + 1.05, z + 0.18, g, 10);
  const t = textTexture('ROOFTOP BAR', { font: '800 44px', fg: '#f7c59f', bg: '#2b2340', w: 512, h: 110 });
  const s = new THREE.Mesh(new THREE.PlaneGeometry(1.4, 0.3), new THREE.MeshStandardMaterial({ map: t, emissive: 0xffffff, emissiveMap: t, emissiveIntensity: 0.3 })); s.position.set(x, y0 + 1.7, z - 0.3); g.add(s);
  colliders.push({ xmin: x - 0.85, xmax: x + 0.85, zmin: z - 0.35, zmax: z + 0.35, floors: [2] });
}
function highTable(x, z, floor, g) {
  const y0 = floor * FLOOR_H;
  cyl(0.4, 0.4, 0.05, woodLight, x, y0 + 1.05, z, g, 16); cyl(0.04, 0.04, 1.0, metal, x, y0 + 0.52, z, g, 8); cyl(0.25, 0.27, 0.03, metal, x, y0 + 0.015, z, g, 12);
  candle(x, y0 + 1.08, z, g);
  colliders.push({ xmin: x - 0.45, xmax: x + 0.45, zmin: z - 0.45, zmax: z + 0.45, floors: [floor] });
  [x - 0.7, x + 0.7].forEach((sx) => { cyl(0.2, 0.2, 0.06, woodDark, sx, y0 + 0.75, z, g, 12); cyl(0.03, 0.03, 0.72, metal, sx, y0 + 0.36, z, g, 8); seats.push({ x: sx, z, ry: sx < x ? Math.PI / 2 : -Math.PI / 2, floor, h: 0.78 }); colliders.push({ xmin: sx - 0.2, xmax: sx + 0.2, zmin: z - 0.2, zmax: z + 0.2, floors: [floor] }); });
}
function parasol(x, z, y0, g, color) {
  cyl(0.04, 0.04, 2.6, metal, x, y0 + 1.3, z, g, 8);
  const top = new THREE.Mesh(new THREE.ConeGeometry(1.7, 0.7, 10, 1, true), new THREE.MeshStandardMaterial({ color, side: THREE.DoubleSide, roughness: 1 }));
  top.position.set(x, y0 + 2.75, z); top.castShadow = true; g.add(top);
  for (let i = 0; i < 10; i++) { const a = (i / 10) * Math.PI * 2; const tassel = box(0.06, 0.12, 0.06, mat(color), x + Math.cos(a) * 1.68, y0 + 2.36, z + Math.sin(a) * 1.68, g); }
}
function loungeChair(x, z, floor, g, color) {
  const y0 = floor * FLOOR_H;
  const c = new THREE.Group(); c.position.set(x, y0, z);
  const m = mat(color, { roughness: 1 });
  box(0.7, 0.1, 1.2, m, 0, 0.35, 0.2, c);
  const back = box(0.7, 0.1, 0.8, m, 0, 0.6, -0.6, c); back.rotation.x = -0.9;
  [[-0.3, 0.6], [0.3, 0.6], [-0.3, -0.3], [0.3, -0.3]].forEach(([a, b]) => box(0.05, 0.3, 0.05, woodDark, a, 0.15, b, c));
  g.add(c);
  seats.push({ x, z: z + 0.1, ry: 0, floor, h: 0.4 });
  colliders.push({ xmin: x - 0.4, xmax: x + 0.4, zmin: z - 0.9, zmax: z + 0.7, floors: [floor] });
}
function telescope(x, z, y0, g) {
  const t = new THREE.Group(); t.position.set(x, y0, z);
  for (let i = 0; i < 3; i++) { const leg = cyl(0.02, 0.03, 1.3, metal, 0, 0.65, 0, t, 6); leg.rotation.set(0.3 * Math.cos((i / 3) * Math.PI * 2), 0, 0.3 * Math.sin((i / 3) * Math.PI * 2)); leg.position.set(Math.sin((i / 3) * Math.PI * 2) * 0.2, 0.62, Math.cos((i / 3) * Math.PI * 2) * -0.2); }
  const tube = cyl(0.08, 0.11, 0.9, brass, 0, 1.4, 0.2, t, 12); tube.rotation.x = Math.PI / 2 - 0.25;
  g.add(t);
  colliders.push({ xmin: x - 0.3, xmax: x + 0.3, zmin: z - 0.3, zmax: z + 0.3, floors: [2] });
}
function fireworkCrate(x, z, y0, g) {
  box(0.7, 0.4, 0.5, wood, x, y0 + 0.2, z, g);
  for (let i = 0; i < 5; i++) cyl(0.04, 0.04, 0.5, mat(pick([0xc94a3a, 0x5a8fb0, 0xe9b65a, 0xe56b7a])), x - 0.22 + i * 0.11, y0 + 0.5, z + (i % 2) * 0.12 - 0.06, g, 8);
  colliders.push({ xmin: x - 0.4, xmax: x + 0.4, zmin: z - 0.3, zmax: z + 0.3, floors: [2] });
}
function planter(x, z, ry, len, floor, g) {
  const y0 = floor * FLOOR_H;
  const p = new THREE.Group(); p.position.set(x, y0, z); p.rotation.y = ry;
  box(0.5, 0.5, len, woodDark, 0, 0.25, 0, p);
  for (let i = 0; i < len * 3; i++) { sphere(rand(0.12, 0.22), mat(pick([0x6e9a5c, 0xe56b7a, 0xf7c59f, 0xd98a5a, 0x86aa6e])), rand(-0.18, 0.18), 0.6, -len / 2 + 0.2 + (len - 0.4) * (i / (len * 3)), p, 7); }
  g.add(p);
  const along = Math.abs(Math.cos(ry)) > 0.5;
  colliders.push({ xmin: x - (along ? 0.3 : len / 2), xmax: x + (along ? 0.3 : len / 2), zmin: z - (along ? len / 2 : 0.3), zmax: z + (along ? len / 2 : 0.3), floors: [floor] });
}
function lantern(x, y0, z, g) {
  const l = new THREE.Group(); l.position.set(x, y0, z);
  box(0.3, 0.04, 0.3, metal, 0, 0.02, 0, l); box(0.3, 0.04, 0.3, metal, 0, 0.48, 0, l);
  [[-0.13, -0.13], [0.13, -0.13], [-0.13, 0.13], [0.13, 0.13]].forEach(([a, b]) => box(0.02, 0.44, 0.02, metal, a, 0.25, b, l));
  const glass = new THREE.Mesh(new THREE.BoxGeometry(0.24, 0.4, 0.24), new THREE.MeshStandardMaterial({ color: 0xffd9a0, transparent: true, opacity: 0.25, depthWrite: false })); glass.position.y = 0.25; l.add(glass);
  candle(0, 0.05, 0, l);
  cyl(0.02, 0.02, 0.2, metal, 0, 0.6, 0, l, 6).rotation.z = Math.PI / 2;
  g.add(l);
}
function stringLights(a, b, y, g) {
  const len = Math.hypot(b[0] - a[0], b[1] - a[1]);
  const n = Math.round(len / 0.7);
  const pts = [];
  for (let i = 0; i <= n; i++) {
    const t = i / n;
    const sag = 0.55 * 4 * t * (1 - t);
    pts.push(new THREE.Vector3(lerp(a[0], b[0], t), y - sag, lerp(a[1], b[1], t)));
  }
  const line = new THREE.Line(new THREE.BufferGeometry().setFromPoints(pts), new THREE.LineBasicMaterial({ color: 0x2b2340 }));
  g.add(line);
  const bulbGeo = new THREE.SphereGeometry(0.06, 8, 6);
  for (let i = 1; i < n; i++) {
    const bulb = new THREE.Mesh(bulbGeo, stringBulbMat); bulb.position.copy(pts[i]); bulb.position.y -= 0.08; g.add(bulb);
  }
}

// =====================================================================
// 이동 / 충돌 / 높이
// =====================================================================
function rampAt(x, z, floor) {
  for (const r of ramps) {
    if ((floor === r.from || floor === r.to) && x >= r.xmin && x <= r.xmax && z >= r.zmin && z <= r.zmax) return r;
  }
  return null;
}
function groundY(x, z, floor) {
  const r = rampAt(x, z, floor);
  if (r) return clamp(r.h(z), r.from * FLOOR_H, r.to * FLOOR_H);
  return floor * FLOOR_H;
}
function insideBuilding(x, z) { return Math.abs(x) < 8.3 && Math.abs(z) < 6.3; }
function onLand(x, z) {
  if (x > LAND.xmin && x < LAND.xmax && z > LAND.zmin && z < LAND.zmax) return true;
  if (x > PIER.xmin && x < PIER.xmax && z > PIER.zmin && z < PIER.zmax) return true;
  return false;
}
function collides(x, z, floor, r = 0.33) {
  for (const c of colliders) {
    if (!c.floors.includes(floor)) continue;
    if (x + r > c.xmin && x - r < c.xmax && z + r > c.zmin && z - r < c.zmax) return true;
  }
  if (floor === 0 && !onLand(x, z)) return true;
  if (floor > 0 && !insideBuilding(x, z)) return true;
  return false;
}
// 축 분리 이동 (벽 따라 미끄러짐)
function moveWithCollision(obj, dx, dz) {
  let nx = obj.x + dx, nz = obj.z;
  if (!collides(nx, nz, obj.floor)) obj.x = nx;
  nz = obj.z + dz;
  if (!collides(obj.x, nz, obj.floor)) obj.z = nz;
  const r = rampAt(obj.x, obj.z, obj.floor);
  if (r) obj.floor = Math.round(clamp(r.h(obj.z), r.from * FLOOR_H, r.to * FLOOR_H) / FLOOR_H);
}

// =====================================================================
// 정적 메시 병합 (드로우콜 절감)
// =====================================================================
function mergeStatic(root, skip = new Set()) {
  root.updateMatrixWorld(true);
  const buckets = new Map(); const remove = [];
  const walk = (o) => {
    if (skip.has(o) || o.userData.dynamic) return;
    if (o.isMesh && !o.isSprite && !Array.isArray(o.material) && o.geometry.attributes.position) {
      const key = o.material.uuid + '|' + (o.castShadow ? 1 : 0) + (o.receiveShadow ? 1 : 0) + '|' + o.renderOrder;
      if (!buckets.has(key)) buckets.set(key, { material: o.material, cast: o.castShadow, recv: o.receiveShadow, ro: o.renderOrder, geos: [] });
      const g = o.geometry.index ? o.geometry.toNonIndexed() : o.geometry.clone();
      g.applyMatrix4(o.matrixWorld);
      buckets.get(key).geos.push(g); remove.push(o);
    }
    for (const c of o.children) walk(c);
  };
  walk(root);
  for (const o of remove) o.parent.remove(o);
  for (const b of buckets.values()) {
    let n = 0; for (const g of b.geos) n += g.attributes.position.count;
    const pos = new Float32Array(n * 3), nor = new Float32Array(n * 3), uv = new Float32Array(n * 2);
    let off = 0;
    for (const g of b.geos) {
      const c = g.attributes.position.count;
      pos.set(g.attributes.position.array, off * 3);
      if (g.attributes.normal) nor.set(g.attributes.normal.array, off * 3);
      if (g.attributes.uv) uv.set(g.attributes.uv.array, off * 2);
      off += c; g.dispose();
    }
    const geo = new THREE.BufferGeometry();
    geo.setAttribute('position', new THREE.BufferAttribute(pos, 3));
    geo.setAttribute('normal', new THREE.BufferAttribute(nor, 3));
    geo.setAttribute('uv', new THREE.BufferAttribute(uv, 2));
    const m = new THREE.Mesh(geo, b.material); m.castShadow = b.cast; m.receiveShadow = b.recv; m.renderOrder = b.ro; m.frustumCulled = false;
    root.add(m);
  }
}
boat.userData.dynamic = true; clouds.forEach((c) => (c.userData.dynamic = true)); seagulls.forEach((s) => (s.userData.dynamic = true)); lighthouseBeam.userData.pivot.userData.dynamic = true;
mergeStatic(world, new Set([building]));
floorGroups.forEach((g) => mergeStatic(g));

// =====================================================================
// 캐릭터 (로우폴리 아바타)
// =====================================================================
const SKINS = [0xf7d2b4, 0xe8b48f, 0xd79c73, 0xb57a52, 0xffe0c8];
const HAIRS = [0x2b2340, 0x5a3a22, 0xc28e5c, 0xe9b65a, 0x8a2f2f, 0x3a3a3a, 0xf3e4c8];
const SHIRTS = [0xe9875a, 0x5a8fb0, 0x7d9b76, 0xe56b7a, 0xf3e4c8, 0x2b2340, 0xe9b65a, 0xc94a3a, 0x6ea2b8];

function makeAvatar({ shirt = 0xe9875a, pants = 0x3a3f5a, skin = 0xf7d2b4, hair = 0x2b2340, name = '손님', apron = false, hat = false } = {}) {
  const g = new THREE.Group();
  const skinM = mat(skin, { roughness: 0.7 }), shirtM = mat(shirt, { roughness: 0.9 }), pantsM = mat(pants, { roughness: 0.9 }), hairM = mat(hair, { roughness: 0.8 });
  const body = new THREE.Mesh(new THREE.CapsuleGeometry(0.27, 0.42, 4, 12), shirtM); body.position.y = 1.0; body.castShadow = true; g.add(body);
  if (apron) { const a = box(0.42, 0.5, 0.06, mat(0x5a3a22), 0, 0.85, 0.26, g); }
  const head = new THREE.Mesh(new THREE.SphereGeometry(0.26, 16, 14), skinM); head.position.y = 1.62; head.castShadow = true; g.add(head);
  const hairCap = new THREE.Mesh(new THREE.SphereGeometry(0.28, 16, 10, 0, Math.PI * 2, 0, Math.PI / 2.1), hairM); hairCap.position.y = 1.64; g.add(hairCap);
  const hairBack = new THREE.Mesh(new THREE.SphereGeometry(0.27, 14, 8, 0, Math.PI * 2, Math.PI / 2.1, Math.PI / 3), hairM); hairBack.position.set(0, 1.64, -0.04); hairBack.scale.z = 1.05; g.add(hairBack);
  if (hat) { cyl(0.3, 0.3, 0.05, mat(0xf3e4c8), 0, 1.86, 0, g, 16); cyl(0.2, 0.22, 0.12, mat(0xf3e4c8), 0, 1.92, 0, g, 16); }
  // 눈 / 볼
  const eyeM = mat(0x2b2340);
  [-0.09, 0.09].forEach((x) => { const e = sphere(0.03, eyeM, x, 1.66, 0.23, g, 8); e.castShadow = false; });
  [-0.14, 0.14].forEach((x) => { const c = sphere(0.035, mat(0xf4a0a0), x, 1.58, 0.21, g, 8); c.castShadow = false; c.scale.z = 0.4; });
  // 팔
  const mkArm = (sx) => {
    const piv = new THREE.Group(); piv.position.set(sx * 0.36, 1.28, 0);
    const upper = new THREE.Mesh(new THREE.CapsuleGeometry(0.075, 0.45, 4, 8), shirtM); upper.position.y = -0.27; upper.castShadow = true; piv.add(upper);
    const hand = sphere(0.075, skinM, 0, -0.55, 0, piv, 8);
    piv.userData.hand = hand;
    g.add(piv); return piv;
  };
  const lArm = mkArm(-1), rArm = mkArm(1);
  // 다리 (허벅지 + 정강이)
  const mkLeg = (sx) => {
    const hip = new THREE.Group(); hip.position.set(sx * 0.13, 0.62, 0);
    const thigh = new THREE.Mesh(new THREE.CapsuleGeometry(0.1, 0.22, 4, 8), pantsM); thigh.position.y = -0.14; thigh.castShadow = true; hip.add(thigh);
    const knee = new THREE.Group(); knee.position.y = -0.3; hip.add(knee);
    const shin = new THREE.Mesh(new THREE.CapsuleGeometry(0.09, 0.2, 4, 8), pantsM); shin.position.y = -0.13; shin.castShadow = true; knee.add(shin);
    const foot = box(0.16, 0.08, 0.26, mat(0x2b2340), 0, -0.28, 0.05, knee);
    hip.userData.knee = knee;
    g.add(hip); return hip;
  };
  const lLeg = mkLeg(-1), rLeg = mkLeg(1);
  // 이름표
  const label = makeLabelSprite(name, { size: 24 }); label.position.y = 2.12; g.add(label);
  const av = { group: g, body, head, lArm, rArm, lLeg, rLeg, label, name, walkT: 0, sitting: false, bubble: null, bubbleT: 0, emoji: null, emojiT: 0, waveT: 0, cup: null, moving: 0, bob: rand(0, 6) };
  return av;
}
function animateAvatar(av, dt, speed) {
  const t = av.walkT += dt * (6 + speed * 4);
  const m = av.moving = damp(av.moving, speed > 0.05 ? 1 : 0, 10, dt);
  const sw = Math.sin(t);
  const { lArm, rArm, lLeg, rLeg, body, head } = av;
  if (av.sitting) {
    lLeg.rotation.x = rLeg.rotation.x = -Math.PI / 2 + 0.1;
    lLeg.userData.knee.rotation.x = rLeg.userData.knee.rotation.x = Math.PI / 2 - 0.15;
    lArm.rotation.x = rArm.rotation.x = -0.6;
    body.position.y = 1.0; head.position.y = 1.62;
  } else {
    lLeg.rotation.x = sw * 0.55 * m; rLeg.rotation.x = -sw * 0.55 * m;
    lLeg.userData.knee.rotation.x = Math.max(0, -sw) * 0.7 * m; rLeg.userData.knee.rotation.x = Math.max(0, sw) * 0.7 * m;
    lArm.rotation.x = -sw * 0.5 * m; rArm.rotation.x = sw * 0.5 * m;
    lArm.rotation.z = 0.08; rArm.rotation.z = -0.08;
    const bob = Math.abs(Math.sin(t)) * 0.04 * m + Math.sin(performance.now() * 0.002 + av.bob) * 0.012;
    body.position.y = 1.0 + bob; head.position.y = 1.62 + bob;
  }
  if (av.cup) { rArm.rotation.x = -1.3; rArm.rotation.z = -0.25; }
  if (av.waveT > 0) { av.waveT -= dt; rArm.rotation.x = Math.PI + 0.3; rArm.rotation.z = -0.4 + Math.sin(performance.now() * 0.02) * 0.35; }
  if (av.bubble) { av.bubbleT -= dt; if (av.bubbleT < 0) { av.group.remove(av.bubble); av.bubble.material.map.dispose(); av.bubble.material.dispose(); av.bubble = null; } }
  if (av.emoji) { av.emojiT -= dt; av.emoji.position.y = 2.45 + Math.sin(performance.now() * 0.006) * 0.08; if (av.emojiT < 0) { av.group.remove(av.emoji); av.emoji.material.map.dispose(); av.emoji = null; } }
}
function say(av, text, seconds = 5) {
  if (av.bubble) { av.group.remove(av.bubble); av.bubble.material.map.dispose(); }
  av.bubble = makeLabelSprite(text, { size: 26, fg: '#2b1a12', bg: 'rgba(255,244,227,0.96)', bubble: true });
  av.bubble.position.y = 2.75; av.group.add(av.bubble); av.bubbleT = seconds;
}
function emote(av, emoji) {
  if (av.emoji) { av.group.remove(av.emoji); av.emoji.material.map.dispose(); }
  av.emoji = makeLabelSprite(emoji, { size: 54, emoji: true }); av.emoji.position.set(0.45, 2.45, 0); av.group.add(av.emoji); av.emojiT = 2.4;
  if (emoji === '👋') av.waveT = 1.6;
}
function giveCup(av) {
  if (av.cup) return;
  const cup = new THREE.Group();
  cyl(0.07, 0.055, 0.12, mat(0xf3e4c8), 0, 0, 0, cup, 12);
  cyl(0.075, 0.075, 0.015, mat(0x8a5a2a), 0, 0.06, 0, cup, 12);
  const handle = new THREE.Mesh(new THREE.TorusGeometry(0.04, 0.012, 6, 10), mat(0xf3e4c8)); handle.position.set(0.08, 0, 0); cup.add(handle);
  cup.position.set(0, -0.52, 0.08);
  av.rArm.add(cup); av.cup = cup;
  steamEmitters.push({ parent: cup, x: 0, y: 0.08, z: 0, rate: 1.4 });
}
// 고양이
function makeCat() {
  const g = new THREE.Group();
  const fur = mat(0xc9a27a, { roughness: 1 }), dark = mat(0x7a5a3a);
  const body = new THREE.Mesh(new THREE.CapsuleGeometry(0.13, 0.32, 4, 10), fur); body.rotation.x = Math.PI / 2; body.position.y = 0.25; body.castShadow = true; g.add(body);
  const head = sphere(0.13, fur, 0, 0.36, 0.26, g, 12);
  [-0.07, 0.07].forEach((x) => { const ear = new THREE.Mesh(new THREE.ConeGeometry(0.04, 0.09, 4), dark); ear.position.set(x, 0.48, 0.24); g.add(ear); });
  [-0.05, 0.05].forEach((x) => sphere(0.018, mat(0x2b2340), x, 0.38, 0.38, g, 6));
  const tail = cyl(0.02, 0.03, 0.3, dark, 0, 0.35, -0.3, g, 6); tail.rotation.x = -0.9;
  const legs = [[-0.07, 0.12], [0.07, 0.12], [-0.07, -0.12], [0.07, -0.12]].map(([x, z]) => cyl(0.03, 0.03, 0.16, fur, x, 0.1, z, g, 6));
  const label = makeLabelSprite('고양이 모카 🐾', { size: 22 }); label.position.y = 0.95; g.add(label);
  return { group: g, tail, legs, label, walkT: 0, bubble: null, bubbleT: 0, emoji: null, emojiT: 0, isCat: true };
}

// =====================================================================
// 플레이어 / 카메라 / 입력
// =====================================================================
const player = { x: 0, z: 10.5, floor: 0, y: 0, rotY: Math.PI, av: null, seat: null, speed: 0, vx: 0, vz: 0 };
const cam = { yaw: 0, pitch: 0.42, dist: 6.5, target: new THREE.Vector3(), pos: new THREE.Vector3() };
const input = { x: 0, y: 0, keys: {} };
let introT = 0, introStart = 0, started = false, telescopeT = 0;
let night = 0, nightTarget = 0;

// 조이스틱
{
  const base = $('#joy-base'), knob = $('#joy-knob');
  let active = false, pid = null, cx = 0, cy = 0, R = 50;
  const set = (ex, ey) => {
    let dx = ex - cx, dy = ey - cy; const d = Math.hypot(dx, dy);
    if (d > R) { dx *= R / d; dy *= R / d; }
    knob.style.transform = `translate(${dx}px, ${dy}px)`;
    input.x = dx / R; input.y = -dy / R;
  };
  base.addEventListener('pointerdown', (e) => {
    const r = base.getBoundingClientRect(); cx = r.left + r.width / 2; cy = r.top + r.height / 2; R = r.width * 0.33;
    active = true; pid = e.pointerId; base.setPointerCapture(pid); base.classList.add('active'); set(e.clientX, e.clientY); e.preventDefault();
  });
  base.addEventListener('pointermove', (e) => { if (active && e.pointerId === pid) set(e.clientX, e.clientY); });
  const end = (e) => { if (!active || e.pointerId !== pid) return; active = false; base.classList.remove('active'); knob.style.transform = ''; input.x = 0; input.y = 0; };
  base.addEventListener('pointerup', end); base.addEventListener('pointercancel', end);
}
// 키보드
addEventListener('keydown', (e) => {
  if (e.target.tagName === 'INPUT') { if (e.key === 'Escape') e.target.blur(); return; }
  input.keys[e.code] = true;
  if (e.code === 'KeyE' || e.code === 'Space') { doAction(); e.preventDefault(); }
  if (e.code === 'Enter') { $('#chat-input').focus(); e.preventDefault(); }
  if (e.code === 'KeyN') toggleNight();
});
addEventListener('keyup', (e) => { input.keys[e.code] = false; });
// 카메라 드래그 / 휠
{
  let drag = null;
  canvas.addEventListener('pointerdown', (e) => { drag = { id: e.pointerId, x: e.clientX, y: e.clientY }; canvas.setPointerCapture(e.pointerId); });
  canvas.addEventListener('pointermove', (e) => {
    if (!drag || e.pointerId !== drag.id) return;
    cam.yaw -= (e.clientX - drag.x) * 0.006; cam.pitch = clamp(cam.pitch + (e.clientY - drag.y) * 0.004, 0.08, 1.2);
    drag.x = e.clientX; drag.y = e.clientY;
  });
  const end = (e) => { if (drag && e.pointerId === drag.id) drag = null; };
  canvas.addEventListener('pointerup', end); canvas.addEventListener('pointercancel', end);
  canvas.addEventListener('wheel', (e) => { cam.dist = clamp(cam.dist + e.deltaY * 0.005, 3, 12); }, { passive: true });
  // 핀치 줌
  let pinch = null;
  canvas.addEventListener('touchstart', (e) => { if (e.touches.length === 2) pinch = Math.hypot(e.touches[0].clientX - e.touches[1].clientX, e.touches[0].clientY - e.touches[1].clientY); }, { passive: true });
  canvas.addEventListener('touchmove', (e) => { if (e.touches.length === 2 && pinch) { const d = Math.hypot(e.touches[0].clientX - e.touches[1].clientX, e.touches[0].clientY - e.touches[1].clientY); cam.dist = clamp(cam.dist - (d - pinch) * 0.02, 3, 12); pinch = d; } }, { passive: true });
  canvas.addEventListener('touchend', () => { pinch = null; });
}

// =====================================================================
// 봇 (가상 방문객) & 고양이
// =====================================================================
const NODES = {
  0: { pts: [[0, 4.5], [0, 1.5], [0, -2.3], [-3, 1.8], [3, 1.8], [-3, -2.4], [3, -2.4]], edges: [[0, 1], [1, 2], [1, 3], [1, 4], [2, 5], [2, 6], [3, 5], [4, 6]] },
  1: { pts: [[-6.5, -5], [0, -3], [5, -3.2], [-3, 0.6], [3, 0.6], [0, 3.5]], edges: [[0, 1], [1, 2], [1, 3], [1, 4], [3, 5], [4, 5], [3, 4]] },
  2: { pts: [[6.5, 5], [3, 3.2], [0, 2.5], [-3.5, 3], [0, -3], [-6.3, -2.2], [3.5, -4.5]], edges: [[0, 1], [1, 2], [2, 3], [2, 4], [4, 5], [1, 4], [4, 6]] },
  out: { pts: [[0, 8.5], [0, 13], [0, 20], [0, 25.5], [5, 10], [-5, 10]], edges: [[0, 1], [1, 2], [2, 3], [1, 4], [1, 5]] },
};
for (const k in NODES) { const n = NODES[k]; n.adj = n.pts.map(() => []); n.edges.forEach(([a, b]) => { n.adj[a].push(b); n.adj[b].push(a); }); }

const PHRASES = ['여기 뷰 진짜 좋다 🌅', '바다소금 라떼 추천!', '오늘 노을 미쳤다…', '같이 테라스 올라갈래요?', '파도 소리 들려요 🌊', '분위기 좋고 느낌 좋다 ㅎㅎ', '크루아상 바삭해요 🥐', '2층 소파 완전 푹신함', '사진 찍기 좋은 자리 찾았다 📸', '안녕하세요~ 👋', 'ㅋㅋㅋㅋ', '여기서 책 읽으면 시간 순삭', '불꽃놀이 누가 쏴줘요 🎆', '고양이 모카 어디 갔지 🐾', '밤 되면 전구 켜지는 거 예뻐요 ✨', '노을 에이드 색 진짜 예쁘다', '주말마다 오고 싶다', '망원경으로 등대 보여요 🔭'];
const BARISTA = ['주문 도와드릴까요? ☕', '오늘 원두는 에티오피아예요', '테라스 자리 비었어요!', '라떼 아트 해드릴게요 🎨', '디저트는 크루아상이 인기예요'];
const REPLIES = ['오 반가워요 👋', 'ㅎㅎ 맞아요', '여기 처음이세요?', '테라스 가보셨어요?', '저도요!', '라떼 드셔보세요 ☕', '👍', '노을 곧 져요, 테라스로!', '같이 앉아요~', '인정 🙌'];

const bots = [];
const BOT_DEFS = [
  { name: '바리스타 준', zone: 0, fixed: [0.5, -5.25, 0], shirt: 0xf3e4c8, apron: true, hair: 0x2b2340, phrases: BARISTA },
  { name: '하늘', zone: 0 }, { name: '민준', zone: 0 }, { name: '소율', zone: 0 },
  { name: '지호', zone: 1 }, { name: '유나', zone: 1 },
  { name: '도윤', zone: 2 }, { name: '서아', zone: 2 }, { name: '태오', zone: 2 }, { name: '리아', zone: 2 },
  { name: '나래', zone: 'out' }, { name: '은우', zone: 'out', hat: true },
];
function makeBot(def) {
  const floor = def.zone === 'out' ? 0 : def.zone;
  const av = makeAvatar({ name: def.name, shirt: def.shirt ?? pick(SHIRTS), pants: pick([0x3a3f5a, 0x5a3a22, 0x2b2340, 0x7a7f8a, 0xe9d5c0]), skin: pick(SKINS), hair: def.hair ?? pick(HAIRS), apron: def.apron, hat: def.hat });
  const nodes = NODES[def.zone];
  const b = { def, av, floor, zone: def.zone, node: randInt(0, nodes.pts.length - 1), state: 'idle', timer: rand(1, 6), x: 0, z: 0, rotY: rand(0, 6), tx: 0, tz: 0, seat: null, talkT: rand(6, 30), phrases: def.phrases || PHRASES };
  if (def.fixed) { b.x = def.fixed[0]; b.z = def.fixed[1]; b.rotY = def.fixed[2]; b.state = 'fixed'; }
  else { [b.x, b.z] = nodes.pts[b.node]; }
  av.group.position.set(b.x, groundY(b.x, b.z, floor), b.z); av.group.rotation.y = b.rotY;
  scene.add(av.group);
  bots.push(b);
  return b;
}
BOT_DEFS.forEach(makeBot);
// 일부 봇은 처음부터 앉아 있기
bots.filter((b) => b.state !== 'fixed').slice(0, 5).forEach((b) => trySit(b, 99, rand(10, 40)));

function freeSeatNear(x, z, floor, radius) {
  let best = null, bd = radius;
  for (const s of seats) {
    if (s.floor !== floor || s.taken) continue;
    const d = Math.hypot(s.x - x, s.z - z); if (d < bd) { bd = d; best = s; }
  }
  return best;
}
function trySit(b, radius, duration) {
  const s = freeSeatNear(b.x, b.z, b.floor, radius); if (!s) return false;
  s.taken = b; b.seat = s; b.state = 'sit'; b.timer = duration; b.sitFrom = [b.x, b.z];
  b.x = s.x; b.z = s.z; b.rotY = s.ry; b.av.sitting = true;
  return true;
}
function updateBot(b, dt) {
  const av = b.av;
  let speed = 0;
  if (b.state === 'idle') {
    b.timer -= dt;
    if (b.timer <= 0) {
      if (Math.random() < 0.4 && trySit(b, 2.3, rand(10, 35))) { /* 앉음 */ }
      else {
        const n = NODES[b.zone]; const next = pick(n.adj[b.node]);
        b.node = next; [b.tx, b.tz] = n.pts[next]; b.tx += rand(-0.3, 0.3); b.tz += rand(-0.3, 0.3); b.state = 'walk';
      }
    }
  } else if (b.state === 'walk') {
    const dx = b.tx - b.x, dz = b.tz - b.z, d = Math.hypot(dx, dz);
    const sp = 1.6;
    if (d < 0.1) { b.state = 'idle'; b.timer = rand(2, 9); }
    else { b.x += dx / d * sp * dt; b.z += dz / d * sp * dt; b.rotY = lerpAngle(b.rotY, Math.atan2(dx, dz), 1 - Math.exp(-10 * dt)); speed = sp / 2.6; }
  } else if (b.state === 'sit') {
    b.timer -= dt;
    if (b.timer <= 0) { b.seat.taken = null; b.seat = null; av.sitting = false; b.state = 'idle'; b.timer = rand(1, 4); [b.x, b.z] = b.sitFrom; }
  }
  // 잡담
  b.talkT -= dt;
  if (b.talkT <= 0) { b.talkT = rand(14, 45); if (Math.random() < 0.8) { const t = pick(b.phrases); say(av, t); pushChat(b.def.name, t); } else emote(av, pick(['😊', '❤️', '☕', '👋', '🎉'])); }
  const y = (b.seat ? b.seat.h - 0.6 : 0) + groundY(b.x, b.z, b.floor);
  av.group.position.set(b.x, y, b.z); av.group.rotation.y = b.rotY;
  animateAvatar(av, dt, speed);
}
function lerpAngle(a, b, t) { let d = ((b - a + Math.PI) % (Math.PI * 2) + Math.PI * 2) % (Math.PI * 2) - Math.PI; return a + d * t; }

// 고양이 (2F)
const cat = makeCat();
const catS = { x: -3, z: 0.6, node: 3, state: 'idle', timer: 3, tx: 0, tz: 0, rotY: 0, talkT: 20 };
cat.group.position.set(catS.x, FLOOR_H, catS.z); scene.add(cat.group);
function updateCat(dt) {
  const n = NODES[1];
  if (catS.state === 'idle') { catS.timer -= dt; if (catS.timer <= 0) { const nx = pick(n.adj[catS.node]); catS.node = nx; [catS.tx, catS.tz] = n.pts[nx]; catS.tx += rand(-0.8, 0.8); catS.tz += rand(-0.6, 0.6); catS.state = 'walk'; } }
  else { const dx = catS.tx - catS.x, dz = catS.tz - catS.z, d = Math.hypot(dx, dz); if (d < 0.1) { catS.state = 'idle'; catS.timer = rand(3, 12); } else { catS.x += dx / d * 0.9 * dt; catS.z += dz / d * 0.9 * dt; catS.rotY = lerpAngle(catS.rotY, Math.atan2(dx, dz), 1 - Math.exp(-8 * dt)); } }
  catS.talkT -= dt; if (catS.talkT <= 0) { catS.talkT = rand(20, 50); say(cat, pick(['야옹', '냐아~', '골골골', '…🐟?']), 3); }
  const walking = catS.state === 'walk';
  cat.walkT += dt * (walking ? 10 : 1.5);
  cat.legs.forEach((l, i) => { l.rotation.x = walking ? Math.sin(cat.walkT + (i % 2 ? Math.PI : 0)) * 0.5 : 0; });
  cat.tail.rotation.x = -0.9 + Math.sin(cat.walkT * 0.7) * 0.25; cat.tail.rotation.z = Math.sin(cat.walkT * 0.5) * 0.3;
  cat.group.position.set(catS.x, FLOOR_H, catS.z); cat.group.rotation.y = catS.rotY;
  if (cat.bubble) { cat.bubbleT -= dt; if (cat.bubbleT < 0) { cat.group.remove(cat.bubble); cat.bubble = null; } }
}

// =====================================================================
// 파티클 (김, 불꽃놀이)
// =====================================================================
const softTex = canvasTexture(64, 64, (ctx, w, h) => { const g = ctx.createRadialGradient(32, 32, 2, 32, 32, 30); g.addColorStop(0, 'rgba(255,255,255,1)'); g.addColorStop(1, 'rgba(255,255,255,0)'); ctx.fillStyle = g; ctx.fillRect(0, 0, w, h); });
const steamParts = [];
function isShown(o) { for (let p = o; p; p = p.parent) if (!p.visible) return false; return true; }
const _v = new THREE.Vector3();
function updateSteam(dt) {
  for (const e of steamEmitters) {
    e.acc = (e.acc || 0) + dt * e.rate;
    if (e.acc > 1 && isShown(e.parent)) {
      e.acc = 0;
      const sp = new THREE.Sprite(new THREE.SpriteMaterial({ map: softTex, transparent: true, opacity: 0.35, depthWrite: false, color: 0xffffff }));
      _v.set(e.x, e.y, e.z); e.parent.localToWorld(_v); sp.position.copy(_v); sp.scale.setScalar(0.12);
      sp.userData = { life: 1.6, vx: rand(-0.05, 0.05), vz: rand(-0.05, 0.05) }; scene.add(sp); steamParts.push(sp);
    }
  }
  for (let i = steamParts.length - 1; i >= 0; i--) {
    const s = steamParts[i]; s.userData.life -= dt;
    s.position.y += dt * 0.35; s.position.x += s.userData.vx * dt; s.position.z += s.userData.vz * dt;
    s.scale.addScalar(dt * 0.18); s.material.opacity = 0.35 * (s.userData.life / 1.6);
    if (s.userData.life <= 0) { scene.remove(s); s.material.dispose(); steamParts.splice(i, 1); }
  }
}
const fireworks = [];
function launchFirework(x, y, z) {
  const rocket = new THREE.Sprite(new THREE.SpriteMaterial({ map: softTex, color: 0xffd080, transparent: true, depthWrite: false }));
  rocket.position.set(x, y, z); rocket.scale.setScalar(0.5); scene.add(rocket);
  const tx = x + rand(-6, 6), tz = z + rand(14, 24), ty = y + rand(12, 18);
  fireworks.push({ phase: 'rocket', t: 0, rocket, from: [x, y, z], to: [tx, ty, tz], color: new THREE.Color().setHSL(Math.random(), 0.85, 0.6) });
}
function burst(x, y, z, color) {
  const n = 160, pos = new Float32Array(n * 3), vel = [];
  for (let i = 0; i < n; i++) { const d = new THREE.Vector3().randomDirection().multiplyScalar(rand(4, 9)); vel.push(d); pos[i * 3] = x; pos[i * 3 + 1] = y; pos[i * 3 + 2] = z; }
  const geo = new THREE.BufferGeometry(); geo.setAttribute('position', new THREE.BufferAttribute(pos, 3));
  const m = new THREE.PointsMaterial({ color, size: 0.35, map: softTex, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending });
  const pts = new THREE.Points(geo, m); scene.add(pts);
  fireworks.push({ phase: 'burst', t: 0, pts, vel, life: 2.4 });
  const l = new THREE.PointLight(color, 40, 60, 1.5); l.position.set(x, y, z); scene.add(l); fireworks.push({ phase: 'light', t: 0, light: l });
}
function updateFireworks(dt) {
  for (let i = fireworks.length - 1; i >= 0; i--) {
    const f = fireworks[i]; f.t += dt;
    if (f.phase === 'rocket') {
      const k = Math.min(1, f.t / 1.4), e = 1 - Math.pow(1 - k, 2);
      f.rocket.position.set(lerp(f.from[0], f.to[0], e), lerp(f.from[1], f.to[1], e) + Math.sin(k * Math.PI) * 2, lerp(f.from[2], f.to[2], e));
      if (k >= 1) { scene.remove(f.rocket); burst(f.to[0], f.to[1], f.to[2], f.color); fireworks.splice(i, 1); }
    } else if (f.phase === 'burst') {
      const p = f.pts.geometry.attributes.position;
      for (let k = 0; k < f.vel.length; k++) { const v = f.vel[k]; v.y -= 3.5 * dt; v.multiplyScalar(1 - 0.9 * dt); p.array[k * 3] += v.x * dt; p.array[k * 3 + 1] += v.y * dt; p.array[k * 3 + 2] += v.z * dt; }
      p.needsUpdate = true; f.pts.material.opacity = Math.max(0, 1 - f.t / f.life);
      if (f.t > f.life) { scene.remove(f.pts); f.pts.geometry.dispose(); f.pts.material.dispose(); fireworks.splice(i, 1); }
    } else if (f.phase === 'light') {
      f.light.intensity = 40 * Math.max(0, 1 - f.t / 0.8); if (f.t > 0.8) { scene.remove(f.light); fireworks.splice(i, 1); }
    }
  }
}

// =====================================================================
// UI: 토스트 / 채팅 / 접속자 / 힌트 / 상호작용
// =====================================================================
let toastTimer = 0;
function toast(msg, ms = 2600) { const t = $('#toast'); t.textContent = msg; t.classList.remove('hidden'); clearTimeout(toastTimer); toastTimer = setTimeout(() => t.classList.add('hidden'), ms); }
const chatLog = $('#chat-log');
function pushChat(name, text, sys = false) {
  const el = document.createElement('div'); el.className = 'msg' + (sys ? ' sys' : '');
  el.innerHTML = sys ? text : `<b>${esc(name)}</b>${esc(text)}`;
  chatLog.appendChild(el);
  while (chatLog.children.length > 6) chatLog.removeChild(chatLog.firstChild);
  setTimeout(() => { el.style.opacity = '0'; }, 14000);
  setTimeout(() => { el.remove(); }, 15500);
}
function esc(s) { return s.replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c])); }
$('#chat-form').addEventListener('submit', (e) => {
  e.preventDefault();
  const inp = $('#chat-input'); const t = inp.value.trim(); if (!t) { inp.blur(); return; }
  inp.value = ''; inp.blur();
  say(player.av, t); pushChat(player.av.name, t);
  // 근처 봇이 대답
  const near = bots.filter((b) => b.floor === player.floor && Math.hypot(b.x - player.x, b.z - player.z) < 7);
  if (near.length && Math.random() < 0.85) { const b = pick(near); setTimeout(() => { const r = pick(REPLIES); say(b.av, r); pushChat(b.def.name, r); }, rand(1200, 3200)); }
});
function whereLabel(zone, floor) { return zone === 'out' ? '야외' : FLOOR_NAMES[floor]; }
function renderOnline() {
  const ul = $('#online-list'); ul.innerHTML = '';
  const add = (name, color, where, me) => { const li = document.createElement('li'); if (me) li.className = 'me'; li.innerHTML = `<span class="av" style="background:#${color.toString(16).padStart(6, '0')}"></span>${esc(name)}${me ? ' (나)' : ''}<span class="where">${where}</span>`; ul.appendChild(li); };
  add(player.av.name, player.av.body.material.color.getHex(), insideBuilding(player.x, player.z) ? FLOOR_NAMES[player.floor] : '야외', true);
  bots.forEach((b) => add(b.def.name, b.av.body.material.color.getHex(), whereLabel(b.zone, b.floor)));
  add('고양이 모카', 0xc9a27a, FLOOR_NAMES[1]);
  $('#online-count').textContent = bots.length + 1;
}
$('#btn-online').addEventListener('click', () => { const p = $('#online-panel'); p.classList.toggle('hidden'); if (!p.classList.contains('hidden')) renderOnline(); });
$('#btn-time').addEventListener('click', toggleNight);
function toggleNight() { nightTarget = nightTarget ? 0 : 1; $('#btn-time').textContent = nightTarget ? '🌙' : '🌇'; toast(nightTarget ? '🌙 밤이 되었어요. 전구에 불이 들어옵니다' : '🌇 노을이 지는 저녁이에요'); }
$('#btn-sound').addEventListener('click', toggleSound);
document.querySelectorAll('.emote').forEach((b) => b.addEventListener('click', () => { emote(player.av, b.dataset.emote); pushChat(player.av.name, b.dataset.emote); }));
document.querySelectorAll('#floor-nav button').forEach((b) => b.addEventListener('click', () => {
  const f = +b.dataset.floor; if (f === player.floor && insideBuilding(player.x, player.z)) return;
  standUp();
  const spots = [[0, 3.5], [0, -2.5], [0, 0]];
  player.floor = f; [player.x, player.z] = spots[f]; player.y = f * FLOOR_H; player.rotY = f === 2 ? 0 : Math.PI; cam.yaw = f === 2 ? Math.PI : 0; cam.snap = true;
  toast(`${FLOOR_NAMES[f]}로 이동했어요`);
}));
$('#btn-action').addEventListener('click', doAction);

let current = null; // 현재 상호작용 대상
function findInteraction() {
  const px = player.x, pz = player.z;
  if (player.seat) return { type: 'stand', label: '일어나기' };
  let best = null, bd = 1e9;
  for (const it of interactables) {
    if (it.floor !== player.floor) continue;
    const d = it.rect ? ((px > it.rect.xmin && px < it.rect.xmax && pz > it.rect.zmin && pz < it.rect.zmax) ? 0 : 1e9) : Math.hypot(it.x - px, it.z - pz);
    if (d <= it.radius && d < bd) { bd = d; best = it; }
  }
  if (best) return best;
  const s = freeSeatNear(px, pz, player.floor, 1.25);
  if (s) return { type: 'seat', seat: s, label: '앉기' };
  return null;
}
function doAction() {
  if (!started || !current) return;
  if (current.type === 'stand') { standUp(); return; }
  if (current.type === 'seat') {
    const s = current.seat; s.taken = player; player.seat = s; player.seatFrom = [player.x, player.z];
    player.x = s.x; player.z = s.z; player.rotY = s.ry; player.av.sitting = true;
    toast(pick(['☕ 잠시 쉬어가요', '🌅 창밖 좀 보세요', '🎧 여기 음악 좋다']));
    return;
  }
  if (current.type === 'order') {
    if (player.av.cup) { toast('이미 커피를 들고 있어요 ☕'); return; }
    giveCup(player.av);
    const m = pick(['바다소금 라떼', '바닐라 라떼', '아메리카노', '노을 에이드']);
    toast(`☕ ${m} 나왔습니다! 테라스에서 드셔보세요`);
    const barista = bots[0]; say(barista.av, `${m} 나왔습니다~ 맛있게 드세요 ☕`); pushChat(barista.def.name, `${m} 나왔습니다~`);
    return;
  }
  if (current.type === 'firework') {
    launchFirework(-3.6, FLOOR_H * 2 + 0.6, 5.2);
    setTimeout(() => launchFirework(-2.6, FLOOR_H * 2 + 0.6, 5.2), 500);
    setTimeout(() => launchFirework(-4.4, FLOOR_H * 2 + 0.6, 5.2), 1000);
    toast('🎆 불꽃놀이 발사!'); pushChat('', `${esc(player.av.name)} 님이 불꽃놀이를 쐈어요 🎆`, true);
    bots.filter((b) => b.zone === 2).forEach((b, i) => setTimeout(() => { say(b.av, pick(['와아 🎆', '예쁘다!!', '📸📸', '한 번 더!'])); }, 1600 + i * 500));
    return;
  }
  if (current.type === 'telescope') { telescopeT = 4.5; toast('🔭 등대와 먼 바다가 보여요'); return; }
}
function standUp() {
  if (!player.seat) return;
  player.seat.taken = null; player.av.sitting = false;
  const dx = Math.sin(player.rotY), dz = Math.cos(player.rotY);
  let nx = player.x + dx * 0.7, nz = player.z + dz * 0.7;
  if (collides(nx, nz, player.floor)) { [nx, nz] = player.seatFrom; }
  player.x = nx; player.z = nz; player.seat = null;
}

// =====================================================================
// 사운드 (파도 소리 — WebAudio 합성)
// =====================================================================
let audio = null, soundOn = false;
function toggleSound() {
  if (!audio) {
    const ctx = new (window.AudioContext || window.webkitAudioContext)();
    const len = ctx.sampleRate * 4, buf = ctx.createBuffer(1, len, ctx.sampleRate), d = buf.getChannelData(0);
    let last = 0; for (let i = 0; i < len; i++) { const w = Math.random() * 2 - 1; last = (last + 0.02 * w) / 1.02; d[i] = last * 3.5; }
    const src = ctx.createBufferSource(); src.buffer = buf; src.loop = true;
    const lp = ctx.createBiquadFilter(); lp.type = 'lowpass'; lp.frequency.value = 500;
    const gain = ctx.createGain(); gain.gain.value = 0;
    const lfoG = ctx.createGain(); lfoG.gain.value = 0.12;
    const lfo = ctx.createOscillator(); lfo.frequency.value = 0.09; lfo.connect(lfoG); lfoG.connect(gain.gain);
    const lfo2 = ctx.createOscillator(); lfo2.frequency.value = 0.23; const lfoG2 = ctx.createGain(); lfoG2.gain.value = 0.05; lfo2.connect(lfoG2); lfoG2.connect(gain.gain);
    src.connect(lp); lp.connect(gain); gain.connect(ctx.destination); src.start(); lfo.start(); lfo2.start();
    audio = { ctx, gain };
  }
  soundOn = !soundOn;
  audio.ctx.resume();
  audio.gain.gain.setTargetAtTime(soundOn ? 0.22 : 0, audio.ctx.currentTime, 0.5);
  $('#btn-sound').textContent = soundOn ? '🔊' : '🔈';
  toast(soundOn ? '🌊 파도 소리를 켰어요' : '파도 소리를 껐어요');
}

// =====================================================================
// 낮/밤 분위기
// =====================================================================
const C = (h) => new THREE.Color(h);
const DAY = { hemiSky: C(0x9fc0ff), hemiGround: C(0xe8c89a), hemiI: 0.75, sunC: C(0xffb070), sunI: 2.4, fog: C(0xf2b48a), skyTop: C(0x2e3f7f), skyHor: C(0xffa872), skyBot: C(0xffd9b0), glow: C(0xffd3a0), deep: C(0x14607a), shallow: C(0x49b8c8), wSun: C(0xffc080), wSky: C(0xffb890), exposure: 1.05, lamp: 0.25, bulbE: 0.6, beam: 0.04 };
const NIGHT = { hemiSky: C(0x24305e), hemiGround: C(0x141020), hemiI: 0.4, sunC: C(0x8fa8ff), sunI: 0.45, fog: C(0x101a3a), skyTop: C(0x04061a), skyHor: C(0x1b2a5c), skyBot: C(0x0d1630), glow: C(0x6f86d8), deep: C(0x05223a), shallow: C(0x0f3a55), wSun: C(0xb8c8ff), wSky: C(0x1a2a55), exposure: 0.95, lamp: 1.0, bulbE: 2.4, beam: 0.22 };
const tmpC = new THREE.Color();
function applyAtmosphere(n) {
  hemi.color.lerpColors(DAY.hemiSky, NIGHT.hemiSky, n); hemi.groundColor.lerpColors(DAY.hemiGround, NIGHT.hemiGround, n); hemi.intensity = lerp(DAY.hemiI, NIGHT.hemiI, n);
  sun.color.lerpColors(DAY.sunC, NIGHT.sunC, n); sun.intensity = lerp(DAY.sunI, NIGHT.sunI, n);
  scene.fog.color.lerpColors(DAY.fog, NIGHT.fog, n);
  skyUniforms.top.value.lerpColors(DAY.skyTop, NIGHT.skyTop, n); skyUniforms.horizon.value.lerpColors(DAY.skyHor, NIGHT.skyHor, n); skyUniforms.bottom.value.lerpColors(DAY.skyBot, NIGHT.skyBot, n); skyUniforms.sunGlow.value.lerpColors(DAY.glow, NIGHT.glow, n);
  waterUniforms.deep.value.lerpColors(DAY.deep, NIGHT.deep, n); waterUniforms.shallow.value.lerpColors(DAY.shallow, NIGHT.shallow, n); waterUniforms.sunColor.value.lerpColors(DAY.wSun, NIGHT.wSun, n); waterUniforms.skyColor.value.lerpColors(DAY.wSky, NIGHT.wSky, n);
  renderer.toneMappingExposure = lerp(DAY.exposure, NIGHT.exposure, n);
  sunSprite.material.opacity = 1 - n; moonSprite.material.opacity = n; stars.material.opacity = n * 0.9;
  lighthouseBeam.material.opacity = lerp(DAY.beam, NIGHT.beam, n);
  const lampI = lerp(DAY.lamp, NIGHT.lamp, n), bulbE = lerp(DAY.bulbE, NIGHT.bulbE, n);
  const now = performance.now() * 0.001;
  for (const l of lampGlows) l.light.intensity = l.base * lampI * 3.2;
  bulbMat.emissiveIntensity = bulbE; shadeMat.emissiveIntensity = bulbE * 0.4;
  stringBulbMat.emissiveIntensity = bulbE * (0.85 + 0.2 * Math.sin(now * 2.5));
  flameMat.emissiveIntensity = 1.6 + Math.sin(now * 9) * 0.4 + Math.random() * 0.3;
}

// =====================================================================
// 입장
// =====================================================================
{
  const colorsEl = $('#intro-colors'); let chosen = SHIRTS[0];
  SHIRTS.slice(0, 7).forEach((c, i) => { const b = document.createElement('button'); b.type = 'button'; b.style.background = '#' + c.toString(16).padStart(6, '0'); if (i === 0) b.classList.add('active'); b.addEventListener('click', () => { chosen = c; colorsEl.querySelectorAll('button').forEach((x) => x.classList.remove('active')); b.classList.add('active'); }); colorsEl.appendChild(b); });
  $('#intro-loading').textContent = '준비 완료 ☕';
  $('#intro-form').addEventListener('submit', (e) => {
    e.preventDefault();
    const name = ($('#nickname').value.trim() || pick(['바닐라라떼', '노을구경', '파도소리', '크루아상'])).slice(0, 10);
    player.av = makeAvatar({ name, shirt: chosen, pants: 0x3a3f5a, skin: pick(SKINS), hair: pick(HAIRS) });
    player.av.group.position.set(player.x, 0, player.z); player.av.group.rotation.y = player.rotY; scene.add(player.av.group);
    $('#intro').classList.add('fade'); $('#hud').classList.remove('hidden');
    started = true; introT = 0; introStart = performance.now();
    setTimeout(() => { pushChat('', `${esc(name)} 님이 입장했어요 👋`, true); say(bots[0].av, '어서오세요! 분좋느좋 카페입니다 ☕'); pushChat(bots[0].def.name, '어서오세요! 분좋느좋 카페입니다 ☕'); }, 2500);
    setTimeout(() => toast('🌅 노을 보러 3층 테라스로 올라가 보세요 (서쪽 계단 → 동쪽 계단)', 4000), 7000);
    renderOnline();
  });
}

// =====================================================================
// 메인 루프
// =====================================================================
const clock = new THREE.Clock();
let hintEl = $('#hint'), actionBtn = $('#btn-action'), floorEl = $('#hud-floor'), lastFloorLabel = '';
const introFrom = new THREE.Vector3(34, 20, 46), introLook = new THREE.Vector3(0, 5, 0);
addEventListener('resize', () => { camera.aspect = innerWidth / innerHeight; camera.updateProjectionMatrix(); renderer.setSize(innerWidth, innerHeight); });

function updatePlayer(dt) {
  const av = player.av;
  let ix = input.x, iy = input.y;
  const k = input.keys;
  if (k.KeyW || k.ArrowUp) iy += 1; if (k.KeyS || k.ArrowDown) iy -= 1; if (k.KeyA || k.ArrowLeft) ix -= 1; if (k.KeyD || k.ArrowRight) ix += 1;
  let mag = Math.hypot(ix, iy); if (mag > 1) { ix /= mag; iy /= mag; mag = 1; }
  let speed = 0;
  if (mag > 0.05 && introT > 1.2) {
    if (player.seat) standUp();
    const fx = -Math.sin(cam.yaw), fz = -Math.cos(cam.yaw);
    const rx = -fz, rz = fx;
    const mx = fx * iy + rx * ix, mz = fz * iy + rz * ix;
    const sp = 3.4 * mag;
    moveWithCollision(player, mx * sp * dt, mz * sp * dt);
    player.rotY = lerpAngle(player.rotY, Math.atan2(mx, mz), 1 - Math.exp(-12 * dt));
    speed = mag * 1.3;
  }
  const ty = (player.seat ? player.seat.h - 0.6 : 0) + groundY(player.x, player.z, player.floor);
  player.y = Math.abs(ty - player.y) > 2 ? ty : damp(player.y, ty, 18, dt);
  av.group.position.set(player.x, player.y, player.z); av.group.rotation.y = player.rotY;
  animateAvatar(av, dt, speed);
  // 층 가시성 (실내에서는 윗층 숨김)
  const inside = insideBuilding(player.x, player.z);
  floorGroups.forEach((g, i) => { g.visible = !inside || i <= player.floor; });
  bots.forEach((b) => { b.av.group.visible = !inside || b.floor <= player.floor; });
  cat.group.visible = !inside || player.floor >= 1;
  const label = inside ? FLOOR_NAMES[player.floor] + (player.floor === 2 ? ' · 노을 맛집' : player.floor === 1 ? ' · 책과 소파' : ' · 바다소금 라떼') : '야외 · 바닷가 산책로';
  if (label !== lastFloorLabel) { lastFloorLabel = label; floorEl.textContent = label; document.querySelectorAll('#floor-nav button').forEach((b) => b.classList.toggle('active', inside && +b.dataset.floor === player.floor)); if ($('#online-panel').classList.contains('hidden') === false) renderOnline(); }
  // 상호작용 힌트
  const it = findInteraction();
  const key = it ? it.type + (it.label || '') : '';
  if (key !== (current ? current.type + (current.label || '') : '')) {
    if (it) { hintEl.innerHTML = `<b>${isTouch ? '버튼' : 'E'}</b> · ${it.label}`; hintEl.classList.remove('hidden'); actionBtn.textContent = (isTouch ? '' : 'E · ') + it.label; actionBtn.classList.remove('hidden'); }
    else { hintEl.classList.add('hidden'); actionBtn.classList.add('hidden'); }
  }
  current = it;
}
function updateCamera(dt) {
  const headY = player.y + 1.5;
  cam.target.set(player.x, headY, player.z);
  const inside = insideBuilding(player.x, player.z);
  const dist = inside ? Math.min(cam.dist, 4.8) : cam.dist;
  const pitch = inside ? clamp(cam.pitch, 0.3, 0.9) : cam.pitch;
  const off = new THREE.Vector3(Math.sin(cam.yaw) * Math.cos(pitch) * dist, Math.sin(pitch) * dist, Math.cos(cam.yaw) * Math.cos(pitch) * dist);
  let desired = cam.target.clone().add(off);
  const minY = groundY(player.x, player.z, player.floor) + 0.6;
  if (desired.y < minY) desired.y = minY;
  if (introT < 5) {
    introT = (performance.now() - introStart) / 1000;
    const k = clamp(introT / 5, 0, 1), e = k < 0.5 ? 4 * k * k * k : 1 - Math.pow(-2 * k + 2, 3) / 2;
    cam.pos.lerpVectors(introFrom, desired, e);
    const look = introLook.clone().lerp(cam.target, e);
    camera.position.copy(cam.pos); camera.lookAt(look);
    return;
  }
  if (telescopeT > 0) {
    telescopeT -= dt;
    const eye = new THREE.Vector3(3.9, FLOOR_H * 2 + 1.5, 5.4), look = new THREE.Vector3(70, 10, 90);
    const k = clamp(1 - Math.abs(telescopeT - 2.25) / 2.25, 0, 1);
    camera.position.lerp(eye, 1 - Math.exp(-6 * dt)); camera.lookAt(look);
    camera.fov = damp(camera.fov, telescopeT > 0.6 ? 16 : 55, 5, dt); camera.updateProjectionMatrix();
    cam.pos.copy(camera.position);
    return;
  }
  if (camera.fov !== 55) { camera.fov = damp(camera.fov, 55, 6, dt); if (Math.abs(camera.fov - 55) < 0.05) camera.fov = 55; camera.updateProjectionMatrix(); }
  if (cam.snap) { cam.snap = false; cam.pos.copy(desired); }
  cam.pos.x = damp(cam.pos.x, desired.x, 9, dt); cam.pos.y = damp(cam.pos.y, desired.y, 9, dt); cam.pos.z = damp(cam.pos.z, desired.z, 9, dt);
  camera.position.copy(cam.pos); camera.lookAt(cam.target);
}
function updateEnvironment(dt, t) {
  waterUniforms.time.value = t;
  // 갈매기
  for (const s of seagulls) {
    const u = s.userData; const a = t * u.sp + u.ph;
    s.position.set(u.cx + Math.cos(a) * u.r, u.h + Math.sin(t * 0.7 + u.ph) * 0.8, u.cz + Math.sin(a) * u.r);
    s.rotation.y = -a; const flap = Math.sin(t * 7 + u.ph) * 0.6; u.lw.rotation.z = flap; u.rw.rotation.z = -flap;
  }
  for (const c of clouds) { c.position.x += c.userData.speed * dt; if (c.position.x > 260) c.position.x = -260; }
  boat.position.y = -0.8 + Math.sin(t * 1.1) * 0.18; boat.rotation.z = Math.sin(t * 0.9) * 0.05; boat.rotation.x = Math.sin(t * 1.3) * 0.03;
  boat.position.x = -18 + Math.sin(t * 0.05) * 12; boat.rotation.y = Math.PI / 2 + Math.cos(t * 0.05) * 0.4;
  lighthouseBeam.userData.pivot.rotation.y = t * 0.6;
  updateDolphin(dt);
  for (const s of spinners) s.rotation.y += dt * 2;
  // 낮/밤
  night = damp(night, nightTarget, 1.2, dt);
  applyAtmosphere(night);
  // 그림자 카메라는 플레이어 주변 따라가기
  sun.target.position.set(player.x, 0, player.z); sun.position.copy(SUN_DIR).multiplyScalar(90).add(sun.target.position);
}
function loop() {
  requestAnimationFrame(loop);
  const dt = Math.min(clock.getDelta(), 0.05);
  const t = clock.elapsedTime;
  if (started) {
    updatePlayer(dt);
    updateCamera(dt);
  } else {
    // 입장 전: 천천히 도는 카메라
    const a = t * 0.08; camera.position.set(Math.sin(a) * 40, 16, Math.cos(a) * 40 + 10); camera.lookAt(0, 4, 0);
  }
  bots.forEach((b) => updateBot(b, dt));
  updateCat(dt);
  updateSteam(dt); updateFireworks(dt);
  updateEnvironment(dt, t);
  renderer.render(scene, camera);
}
applyAtmosphere(0);
loop();
window.__set = (x, z, f) => { standUp(); player.x = x; player.z = z; player.floor = f; player.y = f * FLOOR_H; cam.snap = true; };
window.__night = () => toggleNight();
window.__dbg = () => ({ x: +player.x.toFixed(2), z: +player.z.toFixed(2), y: +player.y.toFixed(2), floor: player.floor, bots: bots.length, seats: seats.length, colliders: colliders.length, started, drawCalls: renderer.info.render.calls, tris: renderer.info.render.triangles });
