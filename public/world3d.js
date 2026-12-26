/* 《五间厅之夜》· 3D 世界层
 * 程序化几何，无外部贴图/模型；Three.js 由 public/vendor 本地提供。
 * 世界坐标与屏幕坐标解耦：本文件只处理世界单位与相机，HUD 全在 DOM 层。
 */
import * as THREE from './vendor/three.module.js';

/* 八处现场的世界坐标（沿骊山北坡上行；其六为半山腰回望卧房的倒叙视点） */
export const PATH = [
  { x:  0, z:   0 },   // 其一 五间厅
  { x:  6, z:  -7 },   // 其二 东侧后门
  { x: 11, z: -14 },   // 其三 后墙沟壑
  { x: 17, z: -22 },   // 其四 北坡攀爬
  { x: 23, z: -31 },   // 其五 虎斑石岩隙
  { x: 18, z: -36 },   // 其六 回望卧房（倒叙）
  { x: 26, z: -40 },   // 其七 被发现
  { x: 35, z: -50 }    // 其八 下山道
];

const GOLD = 0xd9b878;
const COOL = 0x6f8ba8;
const NIGHT = 0x0b0e12;

/* ---------------- 地形 ---------------- */

function rawHeight(x, z) {
  let h = 0.058 * (-z)
    + 0.95 * Math.sin(x * 0.17) * Math.cos(z * 0.13)
    + 0.32 * Math.sin(x * 0.41 + z * 0.29);
  // 后墙外乱草沟
  const d2 = (x - 11) ** 2 + (z + 14) ** 2;
  h -= 2.3 * Math.exp(-d2 / 16);
  return h;
}

/* 入口：五间厅前，玩家由此走向其一锚点；只参与曲线，不算现场 */
const ENTRY = { x: -6, z: 9 };

function makeCurve() {
  const pts = [new THREE.Vector3(ENTRY.x, 0, ENTRY.z), ...PATH.map((p) => new THREE.Vector3(p.x, 0, p.z))];
  return new THREE.CatmullRomCurve3(pts, false, 'centripetal', 0.5);
}

function nearestOnCurve(samples, x, z) {
  let best = 0, bd = Infinity;
  for (let i = 0; i < samples.length; i++) {
    const s = samples[i];
    const d = (s.x - x) ** 2 + (s.z - z) ** 2;
    if (d < bd) { bd = d; best = i; }
  }
  return { idx: best, dist: Math.sqrt(bd), x: samples[best].x, z: samples[best].z };
}

function terrainHeight(samples, x, z) {
  const h = rawHeight(x, z);
  const n = nearestOnCurve(samples, x, z);
  // 路径走廊压平，避免玩家被起伏顶飞
  const w = Math.max(0, 1 - n.dist / 7);
  const flat = rawHeight(n.x, n.z);
  return h * (1 - w) + flat * w;
}

/* ---------------- 小工具 ---------------- */

const mat = (color, opts = {}) => new THREE.MeshStandardMaterial({
  color, roughness: 0.9, metalness: 0.02, ...opts
});

function labelSprite(text, accent = false) {
  const c = document.createElement('canvas');
  c.width = 512; c.height = 128;
  const g = c.getContext('2d');
  g.fillStyle = 'rgba(12,17,24,.86)';
  g.strokeStyle = accent ? 'rgba(217,184,120,.95)' : 'rgba(217,184,120,.45)';
  g.lineWidth = 3;
  g.beginPath(); g.roundRect(6, 18, 500, 92, 10); g.fill(); g.stroke();
  g.font = '500 42px "PingFang SC","Microsoft YaHei",sans-serif';
  g.fillStyle = accent ? '#f0dfae' : '#cfc9bd';
  g.textAlign = 'center'; g.textBaseline = 'middle';
  g.fillText(text, 256, 65, 470);
  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  const sp = new THREE.Sprite(new THREE.SpriteMaterial({ map: tex, transparent: true, depthWrite: false }));
  sp.scale.set(3.2, 0.8, 1);
  return sp;
}

function makePlayer() {
  const g = new THREE.Group();
  const robe = new THREE.Mesh(new THREE.CylinderGeometry(0.34, 0.52, 1.28, 8), mat(0x8a6a3f));
  robe.position.y = 1.02;
  const legs = new THREE.Mesh(new THREE.CylinderGeometry(0.16, 0.18, 0.62, 6), mat(0xdad5c7));
  legs.position.y = 0.31;
  const head = new THREE.Mesh(new THREE.SphereGeometry(0.23, 10, 8), mat(0xc9b49b));
  head.position.y = 1.86;
  const lamp = new THREE.Mesh(new THREE.SphereGeometry(0.11, 8, 6),
    new THREE.MeshBasicMaterial({ color: 0xffd79a }));
  lamp.position.set(0.45, 1.15, 0.1);
  const glow = new THREE.PointLight(0xffc879, 2.4, 12, 2);
  glow.position.copy(lamp.position);
  g.add(robe, legs, head, lamp, glow);
  return g;
}

/* ---------------- 主入口 ---------------- */

export function createWorld(canvas, hooks = {}) {
  const renderer = new THREE.WebGLRenderer({ canvas, antialias: true, powerPreference: 'high-performance' });
  renderer.setPixelRatio(Math.min(devicePixelRatio || 1, 1.6));
  renderer.outputColorSpace = THREE.SRGBColorSpace;
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure = 1.35;

  const scene = new THREE.Scene();
  scene.background = new THREE.Color(NIGHT);
  scene.fog = new THREE.FogExp2(NIGHT, 0.016);

  const camera = new THREE.PerspectiveCamera(58, 1, 0.1, 400);
  const curve = makeCurve();
  const samples = curve.getSpacedPoints(180);
  samples.forEach((s) => { s.y = rawHeight(s.x, s.z); });
  const H = (x, z) => terrainHeight(samples, x, z);

  /* 光照 */
  scene.add(new THREE.HemisphereLight(0x8ba5c2, 0x18202b, 0.85));
  const moon = new THREE.DirectionalLight(0xbdd2e6, 1.25);
  moon.position.set(-30, 46, 22);
  scene.add(moon);

  /* 星空 */
  const starGeo = new THREE.BufferGeometry();
  const sp = new Float32Array(900 * 3);
  for (let i = 0; i < 900; i++) {
    const a = Math.random() * Math.PI * 2, b = Math.random() * Math.PI * 0.42;
    const r = 160;
    sp[i * 3] = Math.cos(a) * Math.cos(b) * r;
    sp[i * 3 + 1] = Math.sin(b) * r + 24;
    sp[i * 3 + 2] = Math.sin(a) * Math.cos(b) * r - 20;
  }
  starGeo.setAttribute('position', new THREE.BufferAttribute(sp, 3));
  scene.add(new THREE.Points(starGeo, new THREE.PointsMaterial({ color: 0xb9c8da, size: 0.7, sizeAttenuation: true, transparent: true, opacity: 0.7 })));

  /* 地形网格 */
  const groundGeo = new THREE.PlaneGeometry(150, 150, 90, 90);
  groundGeo.rotateX(-Math.PI / 2);
  const pos = groundGeo.attributes.position;
  for (let i = 0; i < pos.count; i++) pos.setY(i, H(pos.getX(i), pos.getZ(i)));
  groundGeo.computeVertexNormals();
  scene.add(new THREE.Mesh(groundGeo, mat(0x28333f, { flatShading: true, roughness: 1 })));

  /* 山路（贴地的带状路径） */
  const roadPts = samples.filter((_, i) => i % 2 === 0);
  const roadGeo = new THREE.BufferGeometry();
  const rv = [], ri = [];
  roadPts.forEach((p, i) => {
    const t = curve.getTangentAt(Math.min(1, i / (roadPts.length - 1) * 0.999));
    const nx = -t.z, nz = t.x, w = 1.5;
    rv.push(p.x + nx * w, p.y + 0.04, p.z + nz * w, p.x - nx * w, p.y + 0.04, p.z - nz * w);
    if (i < roadPts.length - 1) {
      const k = i * 2;
      ri.push(k, k + 1, k + 2, k + 1, k + 3, k + 2);
    }
  });
  roadGeo.setAttribute('position', new THREE.Float32BufferAttribute(rv, 3));
  roadGeo.setIndex(ri); roadGeo.computeVertexNormals();
  scene.add(new THREE.Mesh(roadGeo, new THREE.MeshStandardMaterial({ color: 0x3a3a33, roughness: 1, side: THREE.DoubleSide })));

  /* 五间厅：五间坐南面北砖木平房 */
  const house = new THREE.Group();
  const wall = mat(0x6d6455), roof = mat(0x2a2a2c), frameWood = mat(0x40372c);
  for (let i = 0; i < 5; i++) {
    const x = (i - 2) * 2.1;
    const b = new THREE.Mesh(new THREE.BoxGeometry(2.0, 2.4, 3.0), wall);
    b.position.set(x, 1.2, 0);
    const r = new THREE.Mesh(new THREE.BoxGeometry(2.3, 0.22, 3.5), roof);
    r.position.set(x, 2.5, 0); r.rotation.z = 0;
    house.add(b, r);
    const win = new THREE.Mesh(new THREE.PlaneGeometry(0.8, 0.9),
      new THREE.MeshStandardMaterial({ color: 0x8a7350, emissive: 0xb08a4c, emissiveIntensity: 0.45, side: THREE.DoubleSide }));
    win.position.set(x, 1.5, 1.51);
    house.add(win);
  }
  const backWin = new THREE.Mesh(new THREE.PlaneGeometry(0.9, 1.0),
    new THREE.MeshStandardMaterial({ color: 0x5c6b78, emissive: 0x394b5c, emissiveIntensity: 0.35, side: THREE.DoubleSide }));
  backWin.position.set(2.1, 1.45, -1.52);
  house.add(backWin);
  house.position.set(-11, H(-11, 4), 4);
  scene.add(house);

  /* 院墙 + 东侧后门 */
  const court = new THREE.Group();
  const wallMat = mat(0x565047);
  for (let i = 0; i < 7; i++) {
    const w = new THREE.Mesh(new THREE.BoxGeometry(2.0, 2.1, 0.45), wallMat);
    w.position.set(i * 2.0 - 6, 1.05, -5.4);
    court.add(w);
  }
  const door = new THREE.Mesh(new THREE.BoxGeometry(1.1, 2.0, 0.5), mat(0x3c3227));
  door.position.set(6.0, 1.0, -5.4);
  const lock = new THREE.Mesh(new THREE.BoxGeometry(0.22, 0.22, 0.62),
    new THREE.MeshStandardMaterial({ color: GOLD, metalness: 0.7, roughness: 0.35 }));
  lock.position.set(6.0, 1.0, -5.4);
  court.add(door, lock);
  court.position.y = H(0, -5.4);
  scene.add(court);

  /* 乱石 / 枯草（InstancedMesh，控制 draw call） */
  const rng = (() => { let s = 20261212; return () => (s = (s * 1664525 + 1013904223) >>> 0) / 4294967296; })();
  const stoneGeo = new THREE.IcosahedronGeometry(0.55, 0);
  const stones = new THREE.InstancedMesh(stoneGeo, mat(0x4a5058, { flatShading: true }), 90);
  const dummy = new THREE.Object3D();
  for (let i = 0; i < 90; i++) {
    const p = samples[Math.floor(rng() * samples.length)];
    const x = p.x + (rng() - 0.5) * 17, z = p.z + (rng() - 0.5) * 17;
    dummy.position.set(x, H(x, z) + 0.2, z);
    dummy.rotation.set(rng() * 3, rng() * 3, rng() * 3);
    const s = 0.4 + rng() * 1.3; dummy.scale.set(s, s * 0.7, s);
    dummy.updateMatrix(); stones.setMatrixAt(i, dummy.matrix);
  }
  scene.add(stones);

  const grassGeo = new THREE.ConeGeometry(0.07, 0.8, 3);
  const grass = new THREE.InstancedMesh(grassGeo, mat(0x4c5139, { side: THREE.DoubleSide }), 420);
  for (let i = 0; i < 420; i++) {
    const p = samples[Math.floor(rng() * samples.length)];
    const x = p.x + (rng() - 0.5) * 24, z = p.z + (rng() - 0.5) * 24;
    dummy.position.set(x, H(x, z) + 0.35, z);
    dummy.rotation.set(0, rng() * 6, (rng() - 0.5) * 0.5);
    const s = 0.7 + rng() * 1.4; dummy.scale.set(s, s, s);
    dummy.updateMatrix(); grass.setMatrixAt(i, dummy.matrix);
  }
  scene.add(grass);

  /* 虎斑石：两块巨石之间留两三尺窄缝 */
  const tiger = new THREE.Group();
  const rockMat = mat(0x6b6149, { flatShading: true, roughness: 1 });
  const a = new THREE.Mesh(new THREE.IcosahedronGeometry(3.1, 1), rockMat);
  a.position.set(-1.15, 2.0, 0); a.scale.set(1.1, 1.5, 0.9);
  const b = new THREE.Mesh(new THREE.IcosahedronGeometry(2.9, 1), rockMat);
  b.position.set(1.35, 1.8, 0.4); b.scale.set(1.0, 1.35, 0.95);
  tiger.add(a, b);
  tiger.position.set(23, H(23, -31), -31);
  scene.add(tiger);

  /* 兵谏亭 */
  const pavilion = new THREE.Group();
  const pillar = mat(0x6a6252);
  [[-1, -1], [1, -1], [-1, 1], [1, 1]].forEach(([dx, dz]) => {
    const c = new THREE.Mesh(new THREE.CylinderGeometry(0.13, 0.15, 2.6, 6), pillar);
    c.position.set(dx * 1.5, 1.3, dz * 1.5);
    pavilion.add(c);
  });
  const top = new THREE.Mesh(new THREE.ConeGeometry(2.6, 1.1, 4), mat(0x35383a));
  top.position.y = 3.1; top.rotation.y = Math.PI / 4;
  pavilion.add(top);
  pavilion.position.set(26.5, H(26.5, -29), -29);
  scene.add(pavilion);

  /* 下山道尽头的车灯（西安方向） */
  const car = new THREE.Group();
  [-0.55, 0.55].forEach((dx) => {
    const l = new THREE.Mesh(new THREE.SphereGeometry(0.18, 8, 6),
      new THREE.MeshBasicMaterial({ color: 0xffe6b0 }));
    l.position.set(dx, 0.9, 0);
    const pl = new THREE.PointLight(0xffd08a, 3, 14, 2); pl.position.copy(l.position);
    car.add(l, pl);
  });
  const body = new THREE.Mesh(new THREE.BoxGeometry(2.0, 0.9, 3.4), mat(0x1d242c));
  body.position.y = 0.55; car.add(body);
  car.position.set(35, H(35, -53), -53);
  scene.add(car);

  /* 八处现场锚点 */
  const anchors = PATH.map((p, i) => {
    const g = new THREE.Group();
    const y = H(p.x, p.z);
    const ring = new THREE.Mesh(new THREE.TorusGeometry(1.15, 0.055, 6, 32),
      new THREE.MeshBasicMaterial({ color: GOLD, transparent: true, opacity: 0.55 }));
    ring.rotation.x = Math.PI / 2; ring.position.y = 0.08;
    const beam = new THREE.Mesh(new THREE.CylinderGeometry(0.14, 0.5, 4.2, 8, 1, true),
      new THREE.MeshBasicMaterial({ color: GOLD, transparent: true, opacity: 0.11, side: THREE.DoubleSide, depthWrite: false }));
    beam.position.y = 2.1;
    const core = new THREE.Mesh(new THREE.OctahedronGeometry(0.3),
      new THREE.MeshBasicMaterial({ color: 0xffe1a6 }));
    core.position.y = 1.5;
    const light = new THREE.PointLight(GOLD, 1.5, 9, 2);
    light.position.y = 1.6;
    g.add(ring, beam, core, light);
    g.position.set(p.x, y, p.z);
    scene.add(g);
    return { group: g, ring, beam, core, light, label: null, index: i, x: p.x, y, z: p.z };
  });

  /* 玩家 */
  const player = makePlayer();
  player.position.set(PATH[0].x, H(PATH[0].x, PATH[0].z), PATH[0].z + 4);
  scene.add(player);

  /* 粒子池 */
  const PCOUNT = 120;
  const pGeo = new THREE.BufferGeometry();
  const pPos = new Float32Array(PCOUNT * 3);
  const pVel = new Float32Array(PCOUNT * 3);
  const pLife = new Float32Array(PCOUNT);
  pGeo.setAttribute('position', new THREE.BufferAttribute(pPos, 3));
  const particles = new THREE.Points(pGeo, new THREE.PointsMaterial({
    color: 0xffdca0, size: 0.18, transparent: true, opacity: 0.9, depthWrite: false
  }));
  for (let i = 0; i < PCOUNT; i++) pPos[i * 3 + 1] = -999;
  scene.add(particles);
  let pCursor = 0;

  /* 探照灯（搜山光束） */
  const searchLight = new THREE.SpotLight(0xffe3b0, 0, 40, Math.PI / 12, 0.45, 1.2);
  searchLight.position.set(23, 16, -31);
  searchLight.target.position.set(23, H(23, -31), -31);
  scene.add(searchLight, searchLight.target);

  /* ---------------- 状态与输入 ---------------- */

  const state = {
    yaw: -0.35, pitch: 0.42,
    stick: { x: 0, y: 0 },
    keys: {},
    active: 0,
    enabled: false,
    auto: null,
    motion: 'full',
    shakeUntil: 0, shakeAmp: 0,
    near: -1,
    camPos: new THREE.Vector3(),
    camLook: new THREE.Vector3()
  };
  const camOffset = new THREE.Vector3();
  const tmp = new THREE.Vector3();

  function resize() {
    const w = canvas.clientWidth || innerWidth;
    const h = canvas.clientHeight || innerHeight;
    renderer.setSize(w, h, false);
    camera.aspect = w / h;
    camera.updateProjectionMatrix();
  }
  addEventListener('resize', resize);
  resize();

  /* 拖动空白处旋转镜头（位移阈值区分点击/拖拽） */
  let drag = null;
  canvas.addEventListener('pointerdown', (e) => {
    if (!state.enabled) return;
    drag = { id: e.pointerId, x: e.clientX, y: e.clientY, moved: false };
    canvas.setPointerCapture(e.pointerId);
  });
  canvas.addEventListener('pointermove', (e) => {
    if (!drag || drag.id !== e.pointerId) return;
    const dx = e.clientX - drag.x, dy = e.clientY - drag.y;
    if (Math.abs(dx) + Math.abs(dy) > 8) drag.moved = true;
    if (!drag.moved) return;
    state.yaw -= dx * 0.005;
    state.pitch = Math.max(0.12, Math.min(0.85, state.pitch + dy * 0.003));
    drag.x = e.clientX; drag.y = e.clientY;
  });
  canvas.addEventListener('pointerup', () => { drag = null; });
  canvas.addEventListener('pointercancel', () => { drag = null; });

  addEventListener('keydown', (e) => { state.keys[e.key.toLowerCase()] = true; });
  addEventListener('keyup', (e) => { state.keys[e.key.toLowerCase()] = false; });
  addEventListener('blur', () => { state.keys = {}; state.stick.x = 0; state.stick.y = 0; });

  /* ---------------- 帧循环 ---------------- */

  let last = performance.now();
  let raf = 0;
  function frame(now) {
    raf = requestAnimationFrame(frame);
    const dt = Math.min(0.05, (now - last) / 1000);
    last = now;
    const t = now / 1000;

    /* 输入合成：摇杆 + 键盘 */
    let ix = state.stick.x, iz = state.stick.y;
    if (state.keys['w'] || state.keys['arrowup']) iz -= 1;
    if (state.keys['s'] || state.keys['arrowdown']) iz += 1;
    if (state.keys['a'] || state.keys['arrowleft']) ix -= 1;
    if (state.keys['d'] || state.keys['arrowright']) ix += 1;
    const mag = Math.hypot(ix, iz);
    if (mag > 1) { ix /= mag; iz /= mag; }

    let moving = false;
    if (state.auto !== null) {
      /* 自动前往：沿曲线采样点插值 */
      const target = PATH[state.auto];
      const dx = target.x - player.position.x, dz = target.z - player.position.z;
      const d = Math.hypot(dx, dz);
      if (d < 0.6) { state.auto = null; hooks.onArrive && hooks.onArrive(state.active); }
      else {
        const v = 9 * dt;
        player.position.x += dx / d * Math.min(v, d);
        player.position.z += dz / d * Math.min(v, d);
        player.rotation.y = Math.atan2(dx, dz);
        moving = true;
      }
    } else if (state.enabled && mag > 0.001) {
      /* 相机朝向决定前后左右：前进 = 远离相机的水平方向 */
      const fx = -Math.sin(state.yaw), fz = -Math.cos(state.yaw);
      const rx = -fz, rz = fx;
      const vx = ix * rx + (-iz) * fx, vz = ix * rz + (-iz) * fz;
      const speed = 7.5 * dt * Math.min(1, mag);
      player.position.x += vx * speed;
      player.position.z += vz * speed;
      player.rotation.y = Math.atan2(vx, vz);
      moving = true;
    }

    if (moving) {
      /* 限制在山路走廊内 */
      const n = nearestOnCurve(samples, player.position.x, player.position.z);
      if (n.dist > 5.2) {
        const k = 5.2 / n.dist;
        player.position.x = n.x + (player.position.x - n.x) * k;
        player.position.z = n.z + (player.position.z - n.z) * k;
      }
      player.position.y = H(player.position.x, player.position.z);
      player.children[0].rotation.z = Math.sin(t * 11) * 0.035; // 行走摆动
    } else {
      player.children[0].rotation.z *= 0.85;
    }
    player.position.y += 0; // 贴地

    /* 锚点动画与接近判定 */
    let near = -1, nearDist = Infinity;
    anchors.forEach((a, i) => {
      const isActive = i === state.active;
      a.ring.material.opacity = isActive ? 0.85 + Math.sin(t * 3) * 0.15 : 0.18;
      a.beam.material.opacity = isActive ? 0.16 + Math.sin(t * 2) * 0.05 : 0.035;
      a.core.rotation.y = t * 1.2;
      a.core.position.y = 1.5 + Math.sin(t * 2 + i) * 0.12;
      a.light.intensity = isActive ? 2.6 : 0.4;
      a.core.material.color.setHex(isActive ? 0xffe1a6 : 0x8a7a5e);
      const d = Math.hypot(player.position.x - a.x, player.position.z - a.z);
      if (d < 3.6 && d < nearDist) { nearDist = d; near = i; }
    });
    if (near !== state.near) {
      state.near = near;
      hooks.onProximity && hooks.onProximity(near, nearDist);
    }

    /* 搜山光束：其六之后缓慢扫坡 */
    const sweeping = state.active >= 5;
    searchLight.intensity = sweeping ? 26 : 0;
    if (sweeping) {
      searchLight.target.position.set(23 + Math.sin(t * 0.45) * 13, H(23, -31), -31 + Math.cos(t * 0.37) * 10);
      searchLight.target.updateMatrixWorld();
    }

    /* 粒子 */
    let alive = false;
    for (let i = 0; i < PCOUNT; i++) {
      if (pLife[i] <= 0) { pPos[i * 3 + 1] = -999; continue; }
      alive = true;
      pLife[i] -= dt;
      pPos[i * 3] += pVel[i * 3] * dt;
      pPos[i * 3 + 1] += pVel[i * 3 + 1] * dt;
      pPos[i * 3 + 2] += pVel[i * 3 + 2] * dt;
      pVel[i * 3 + 1] -= 2.4 * dt;
      if (pLife[i] <= 0) pPos[i * 3 + 1] = -999;
    }
    if (alive) pGeo.attributes.position.needsUpdate = true;

    /* 第三人称相机：只抖世界层（HUD 在 DOM，不受影响） */
    const cy = Math.cos(state.pitch), sy = Math.sin(state.pitch);
    camOffset.set(Math.sin(state.yaw) * 9 * cy, 4.2 + sy * 7, Math.cos(state.yaw) * 9 * cy);
    tmp.copy(player.position).add(camOffset);
    state.camPos.lerp(tmp, 1 - Math.pow(0.001, dt));
    camera.position.copy(state.camPos);
    if (state.shakeUntil > now && state.motion === 'full') {
      const k = (state.shakeUntil - now) / 180;
      camera.position.x += (Math.random() - 0.5) * state.shakeAmp * k;
      camera.position.y += (Math.random() - 0.5) * state.shakeAmp * k;
    }
    state.camLook.lerp(tmp.set(player.position.x, player.position.y + 1.3, player.position.z), 1 - Math.pow(0.001, dt));
    camera.lookAt(state.camLook);

    renderer.render(scene, camera);
  }
  raf = requestAnimationFrame(frame);

  /* ---------------- 对外 API ---------------- */

  return {
    setEnabled(v) { state.enabled = !!v; },
    setActive(i) {
      state.active = i;
      anchors.forEach((a) => {
        if (a.label) { a.group.remove(a.label); a.label.material.map.dispose(); a.label.material.dispose(); a.label = null; }
      });
      const a = anchors[i];
      a.label = labelSprite(hooks.labelOf ? hooks.labelOf(i) : `其${'一二三四五六七八'[i]}`, true);
      a.label.position.y = 2.5;
      a.group.add(a.label);
    },
    setStick(x, y) { state.stick.x = x; state.stick.y = y; },
    setMotion(level) { state.motion = level; },
    setSearchlight(v) { searchLight.intensity = v ? 26 : 0; },
    teleport(i, behind = 4.6) {
      const p = PATH[i];
      const prev = i === 0 ? ENTRY : PATH[i - 1];
      const dx = p.x - prev.x, dz = p.z - prev.z, d = Math.hypot(dx, dz) || 1;
      player.position.set(p.x - dx / d * behind, H(p.x - dx / d * behind, p.z - dz / d * behind), p.z - dz / d * behind);
    },
    autoTo(i) { state.auto = i; },
    cancelAuto() { state.auto = null; },
    nearestIndex() {
      return nearestOnCurve(samples, player.position.x, player.position.z).idx / samples.length * (PATH.length - 1);
    },
    burst(i, count = 16) {
      if (state.motion !== 'full') return;
      const a = anchors[i];
      for (let k = 0; k < count; k++) {
        const n = pCursor++ % PCOUNT;
        pPos[n * 3] = a.x; pPos[n * 3 + 1] = a.y + 1.4; pPos[n * 3 + 2] = a.z;
        pVel[n * 3] = (Math.random() - 0.5) * 3;
        pVel[n * 3 + 1] = 1.6 + Math.random() * 2.6;
        pVel[n * 3 + 2] = (Math.random() - 0.5) * 3;
        pLife[n] = 0.45 + Math.random() * 0.35;
      }
      pGeo.attributes.position.needsUpdate = true;
    },
    shake(amp = 0.35) {
      if (state.motion !== 'full') return;
      state.shakeAmp = amp; state.shakeUntil = performance.now() + 180;
    },
    playerPos() { return { x: player.position.x, z: player.position.z }; },
    distanceTo(i) {
      const p = PATH[i];
      return Math.hypot(player.position.x - p.x, player.position.z - p.z);
    },
    dispose() { cancelAnimationFrame(raf); renderer.dispose(); }
  };
}
