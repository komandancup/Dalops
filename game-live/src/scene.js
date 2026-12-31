// Tampilan 3D: warung, ibu penjual, antrean, dan meja makan.
import * as THREE from 'three';

const QUEUE_SLOTS = [
  [0, 0.1], [1.75, 0.5], [1.75, 2.0], [0, 2.0], [-1.75, 2.0], [-1.75, 3.5], [0, 3.5], [1.75, 3.5],
];
export const VISIBLE_QUEUE = QUEUE_SLOTS.length;
// Meja di kiri dan kanan warung, masing-masing tiga kursi: [x, z, arah hadap]
const SEATS = [
  [-3.1, -0.75, 0], [-3.95, 0.35, Math.PI / 2], [-2.25, 0.35, -Math.PI / 2],
  [3.5, -2.35, 0], [2.65, -1.25, Math.PI / 2], [4.35, -1.25, -Math.PI / 2],
];
const TABLES = [[-3.1, 0.35], [3.5, -1.25]];
const ENTRY = [5.5, 5.5];
const EXIT = [-6, 5];

const mats = new Map();
const mat = (color, opts = {}) => {
  const key = color + JSON.stringify(opts);
  if (!mats.has(key)) mats.set(key, new THREE.MeshStandardMaterial({ color, roughness: 0.75, ...opts }));
  return mats.get(key);
};
const G = {
  body: new THREE.CapsuleGeometry(0.3, 0.42, 6, 14),
  head: new THREE.SphereGeometry(0.29, 20, 16),
  hair: new THREE.SphereGeometry(0.315, 20, 12, 0, Math.PI * 2, 0, Math.PI * 0.52),
  scarf: new THREE.SphereGeometry(0.35, 20, 16),
  eye: new THREE.SphereGeometry(0.036, 8, 8),
  limb: new THREE.CapsuleGeometry(0.085, 0.3, 4, 8),
  cap: new THREE.CylinderGeometry(0.28, 0.3, 0.2, 18),
  plate: new THREE.CylinderGeometry(0.27, 0.2, 0.05, 20),
  leaf: new THREE.CylinderGeometry(0.22, 0.22, 0.02, 7),
  rice: new THREE.ConeGeometry(0.14, 0.26, 16),
  bag: new THREE.BoxGeometry(0.26, 0.3, 0.18),
  ring: new THREE.TorusGeometry(0.46, 0.045, 8, 28),
};

const mesh = (geo, m, x = 0, y = 0, z = 0, parent) => {
  const o = new THREE.Mesh(geo, m);
  o.position.set(x, y, z);
  o.castShadow = o.receiveShadow = true;
  parent?.add(o);
  return o;
};
const box = (w, h, d, m, x, y, z, parent) => mesh(new THREE.BoxGeometry(w, h, d), m, x, y, z, parent);
const cyl = (r1, r2, h, m, x, y, z, parent, seg = 20) => mesh(new THREE.CylinderGeometry(r1, r2, h, seg), m, x, y, z, parent);

const hash = (s) => {
  let h = 2166136261;
  for (const c of String(s)) h = Math.imul(h ^ c.codePointAt(0), 16777619);
  return h >>> 0;
};
const SHIRTS = ['#d6452b', '#2f7fa8', '#3f8f56', '#e58a2c', '#7a4fa0', '#d9668b', '#27998a', '#e9e2cf'];
const PANTS = ['#2d3a52', '#4b3a2e', '#3a3f3d', '#5a6b86'];
const SKINS = ['#c98d62', '#b67a4f', '#dba47a', '#9c6540'];
const HAIRS = ['#1d1614', '#2b1c14', '#3a2417'];

function person({ shirt, pants, skin, hair, style }) {
  const g = new THREE.Group();
  const legs = [-0.13, 0.13].map((x) => mesh(G.limb, mat(pants), x, 0.24, 0, g));
  mesh(G.body, mat(shirt), 0, 0.78, 0, g);
  const arms = [-0.36, 0.36].map((x) => {
    const pivot = new THREE.Group();
    pivot.position.set(x, 1.02, 0);
    mesh(G.limb, mat(skin), 0, -0.2, 0, pivot);
    g.add(pivot);
    return pivot;
  });
  const head = new THREE.Group();
  head.position.y = 1.46;
  g.add(head);
  mesh(G.head, mat(skin), 0, 0, 0, head);
  for (const x of [-0.1, 0.1]) mesh(G.eye, mat('#1a1210'), x, 0.02, 0.27, head);
  if (style === 'kerudung') {
    mesh(G.scarf, mat(hair), 0, 0.02, -0.09, head);
    const drape = mesh(new THREE.ConeGeometry(0.42, 0.42, 18), mat(hair), 0, -0.36, -0.02, head);
    drape.castShadow = false;
  } else {
    mesh(G.hair, mat(hair), 0, 0.03, -0.03, head);
    if (style === 'peci') mesh(G.cap, mat('#17171c'), 0, 0.25, -0.02, head);
    if (style === 'panjang') mesh(G.head, mat(hair), 0, -0.1, -0.13, head).scale.set(1.05, 1.2, 0.75);
  }
  return Object.assign(g, { legs, arms, head });
}

function plateOfRice() {
  const p = new THREE.Group();
  mesh(G.plate, mat('#f6f1e4'), 0, 0, 0, p);
  mesh(G.leaf, mat('#3e8748'), 0, 0.035, 0, p);
  mesh(G.rice, mat('#f7b916'), 0, 0.17, 0, p);
  mesh(G.eye, mat('#c8321f'), 0.14, 0.07, 0.05, p);
  mesh(G.eye, mat('#fff3d2'), -0.13, 0.07, 0.06, p);
  return p;
}

function signTexture() {
  const c = document.createElement('canvas');
  c.width = 1024; c.height = 256;
  const x = c.getContext('2d');
  x.fillStyle = '#f7b916'; x.fillRect(0, 0, 1024, 256);
  x.fillStyle = '#b92c1a'; x.fillRect(0, 0, 1024, 20); x.fillRect(0, 236, 1024, 20);
  x.textAlign = 'center'; x.textBaseline = 'middle';
  x.fillStyle = '#b92c1a'; x.font = '132px "Lilita One"';
  x.fillText('NASI KUNING', 512, 112);
  x.fillStyle = '#1f5130'; x.font = '50px "Lilita One"';
  x.fillText('Telur · Ayam · Sambal · Kering Tempe', 512, 200);
  const t = new THREE.CanvasTexture(c);
  t.colorSpace = THREE.SRGBColorSpace;
  t.anisotropy = 4;
  return t;
}

function buildStall(scene) {
  const s = new THREE.Group();
  s.position.set(0, 0, -1.7);
  scene.add(s);
  const wood = mat('#8a5530'), dark = mat('#5e3820');
  box(3.6, 0.95, 0.95, wood, 0, 0.5, 0, s);
  for (let i = -3; i <= 3; i++) box(0.03, 0.85, 0.02, dark, i * 0.5, 0.5, 0.48, s);
  box(3.8, 0.1, 1.15, mat('#e8c088'), 0, 1.02, 0, s);
  for (const x of [-1.8, 1.8]) for (const z of [-1.4, 0.45]) cyl(0.055, 0.055, 3.1, dark, x, 1.55, z, s, 8);

  // Terpal bergaris
  for (let i = 0; i < 8; i++) {
    const strip = box(0.55, 0.07, 2.9, mat(i % 2 ? '#f4ead2' : '#2f7a45'), -1.925 + i * 0.55, 3.12, -0.35, s);
    strip.rotation.x = 0.17;
    const flap = cyl(0.275, 0.275, 0.05, mat(i % 2 ? '#f4ead2' : '#2f7a45'), -1.925 + i * 0.55, 2.86, 1.08, s, 18);
    flap.rotation.x = Math.PI / 2;
  }
  const sign = new THREE.Mesh(
    new THREE.PlaneGeometry(3.9, 0.975),
    new THREE.MeshBasicMaterial({ map: signTexture(), toneMapped: false }),
  );
  sign.position.set(0, 3.72, 0.95);
  s.add(sign);
  box(4.0, 1.06, 0.06, dark, 0, 3.72, 0.9, s);

  // Tumpeng di atas tampah
  const tumpeng = new THREE.Group();
  tumpeng.position.set(1.1, 1.08, 0.1);
  s.add(tumpeng);
  cyl(0.56, 0.5, 0.08, mat('#c99a55'), 0, 0.04, 0, tumpeng, 28);
  cyl(0.5, 0.5, 0.03, mat('#3e8748'), 0, 0.1, 0, tumpeng, 11);
  mesh(new THREE.ConeGeometry(0.34, 0.85, 28), mat('#f7b916'), 0, 0.54, 0, tumpeng);
  mesh(new THREE.ConeGeometry(0.1, 0.24, 12), mat('#2f7a45'), 0, 0.92, 0, tumpeng);
  ['#c8321f', '#fff3d2', '#7b4422', '#3f8f56', '#c8321f', '#fff3d2', '#7b4422', '#3f8f56'].forEach((c, i) => {
    const a = (i / 8) * Math.PI * 2;
    mesh(new THREE.SphereGeometry(0.085, 12, 10), mat(c), Math.cos(a) * 0.41, 0.17, Math.sin(a) * 0.41, tumpeng);
  });

  // Baskom lauk
  ['#c8321f', '#8b4a22', '#e9b44a'].forEach((c, i) => {
    const x = -1.45 + i * 0.5;
    cyl(0.22, 0.17, 0.16, mat('#dfe5e6', { metalness: 0.5, roughness: 0.35 }), x, 1.15, 0.12, s);
    mesh(new THREE.SphereGeometry(0.2, 16, 8, 0, 7, 0, 1.2), mat(c), x, 1.13, 0.12, s);
  });

  // Kompor dan dandang di belakang
  box(0.9, 0.85, 0.6, mat('#7c8588'), -1.2, 0.43, -1.35, s);
  cyl(0.32, 0.27, 0.5, mat('#cfd6d8', { metalness: 0.6, roughness: 0.3 }), -1.2, 1.12, -1.35, s);
  const flames = [-0.2, 0, 0.2].map((x) => {
    const f = new THREE.Mesh(new THREE.ConeGeometry(0.11, 0.42, 10), new THREE.MeshBasicMaterial({ color: '#ff8a1e' }));
    f.position.set(-1.2 + x, 1.0, -0.98);
    s.add(f);
    return f;
  });
  const steam = Array.from({ length: 7 }, (_, i) => {
    const p = new THREE.Mesh(G.head, new THREE.MeshBasicMaterial({ color: '#fff', transparent: true, depthWrite: false }));
    p.userData.t = i / 7;
    s.add(p);
    return p;
  });
  const glow = new THREE.PointLight('#ff9a3c', 0, 9, 1.4);
  glow.position.set(-0.6, 1.8, -0.6);
  s.add(glow);

  const seller = person({ shirt: '#b92c1a', pants: '#3a2a3f', skin: '#c98d62', hair: '#f0c33c', style: 'kerudung' });
  box(0.46, 0.62, 0.06, mat('#f4ead2'), 0, 0.76, 0.3, seller);
  seller.position.set(-0.1, 0.32, -0.85);
  seller.scale.setScalar(1.12);
  s.add(seller);
  const serving = plateOfRice();
  serving.position.set(0, 1.12, 0.25);
  s.add(serving);
  return { seller, flames, steam, glow, serving };
}

function buildWorld(scene) {
  const ground = mesh(new THREE.PlaneGeometry(60, 40), mat('#d9b98a'), 0, 0, 0, scene);
  ground.rotation.x = -Math.PI / 2;
  box(40, 0.05, 6, mat('#79a75a'), 0, 0.01, -7.2, scene);

  // Rumah kampung dan pisang di belakang
  [[-5.2, '#e8d5b0', '#a8452f'], [0.4, '#a9cdbf', '#8f4a35'], [5.6, '#efc9a4', '#a8452f']].forEach(([x, wall, roof]) => {
    box(4, 2.6, 2.4, mat(wall), x, 1.3, -8, scene);
    const r = mesh(new THREE.ConeGeometry(3.3, 1.5, 4), mat(roof), x, 3.35, -8, scene);
    r.rotation.y = Math.PI / 4;
    r.scale.z = 0.8;
    box(0.8, 1.6, 0.1, mat('#6b4327'), x, 0.8, -6.76, scene);
    box(0.7, 0.7, 0.1, mat('#5b8ea6'), x + 1.2, 1.5, -6.76, scene);
  });
  for (const [x, z, k] of [[-3.5, -4.6, 1], [3.1, -4.8, 1.15], [5.2, -4, 0.85], [-5.4, -3.4, 0.9]]) {
    const p = new THREE.Group();
    p.position.set(x, 0, z);
    p.scale.setScalar(k);
    scene.add(p);
    cyl(0.13, 0.2, 2.4, mat('#8fa55a'), 0, 1.2, 0, p, 10);
    for (let i = 0; i < 7; i++) {
      const arm = new THREE.Group();
      arm.position.y = 2.35;
      arm.rotation.y = (i / 7) * Math.PI * 2;
      const leaf = mesh(new THREE.SphereGeometry(0.8, 12, 6), mat(i % 2 ? '#3f9150' : '#57a85a'), 0, 0.25, 0.8, arm);
      leaf.scale.set(0.34, 0.05, 1.1);
      leaf.rotation.x = 0.25;
      p.add(arm);
    }
  }
  for (const [x, z] of TABLES) {
    cyl(0.62, 0.62, 0.07, mat('#f2e6cb'), x, 0.72, z, scene, 28);
    cyl(0.07, 0.07, 0.7, mat('#5e3820'), x, 0.35, z, scene, 8);
  }
  SEATS.forEach(([x, z], i) => cyl(0.2, 0.27, 0.42, mat(i % 2 ? '#c8321f' : '#2f7fa8'), x, 0.21, z, scene));

  // Bendera kecil
  const colors = ['#c8321f', '#f7b916', '#2f7a45', '#f4ead2'];
  for (let i = 0; i < 17; i++) {
    const k = i / 16;
    const f = mesh(new THREE.ConeGeometry(0.16, 0.34, 3), mat(colors[i % 4]), -5.5 + k * 11, 5.5 - Math.sin(k * Math.PI) * 0.7, -2.6, scene);
    f.rotation.x = Math.PI;
    f.castShadow = false;
  }
}

export function createScene(canvas, labelLayer) {
  const renderer = new THREE.WebGLRenderer({ canvas, antialias: true, powerPreference: 'high-performance' });
  renderer.shadowMap.enabled = true;
  renderer.shadowMap.type = THREE.PCFShadowMap;
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure = 1.12;

  const scene = new THREE.Scene();
  scene.background = new THREE.Color('#a9dcea');
  scene.fog = new THREE.Fog('#c5e6e8', 17, 36);
  const camera = new THREE.PerspectiveCamera(49, 9 / 16, 0.1, 60);
  camera.position.set(0, 7.2, 12.6);
  camera.lookAt(0, 1.85, 0);

  scene.add(new THREE.HemisphereLight('#e6f6ff', '#c89a63', 1.7));
  const sun = new THREE.DirectionalLight('#ffe2ae', 2.6);
  sun.position.set(6, 10, 7);
  sun.castShadow = true;
  sun.shadow.mapSize.set(1536, 1536);
  Object.assign(sun.shadow.camera, { left: -8, right: 8, top: 9, bottom: -8 });
  sun.shadow.bias = -0.0008;
  sun.shadow.normalBias = 0.03;
  scene.add(sun);

  buildWorld(scene);
  const stall = buildStall(scene);
  const actors = new Map();
  let clock = 0;

  function resize(w, h) {
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 1.5));
    renderer.setSize(w, h, false);
    camera.aspect = w / h;
    camera.updateProjectionMatrix();
  }

  function addActor(c) {
    const h = hash(c.user);
    const style = ['pendek', 'kerudung', 'panjang', 'peci', 'pendek'][h % 5];
    const g = person({
      shirt: SHIRTS[(h >>> 3) % SHIRTS.length],
      pants: PANTS[(h >>> 7) % PANTS.length],
      skin: SKINS[(h >>> 11) % SKINS.length],
      hair: style === 'kerudung' ? SHIRTS[(h >>> 14) % SHIRTS.length] : HAIRS[(h >>> 14) % HAIRS.length],
      style,
    });
    g.position.set(ENTRY[0], 0, ENTRY[1]);
    scene.add(g);

    const el = document.createElement('div');
    el.className = 'tag';
    if (c.avatar) {
      const img = document.createElement('img');
      img.referrerPolicy = 'no-referrer';
      img.onerror = () => img.remove();
      img.src = c.avatar;
      el.append(img);
    }
    const name = document.createElement('span');
    name.className = 'name';
    name.textContent = c.name;
    const qty = document.createElement('b');
    el.append(name, qty);
    labelLayer.append(el);

    const a = { g, el, qtyEl: qty, qty: 0, vip: false, mode: 'queue', phase: h % 7, plate: null, bag: null };
    actors.set(c.id, a);
    return a;
  }

  function removeActor(id, a) {
    scene.remove(a.g);
    a.el.remove();
    actors.delete(id);
  }

  function refresh(a, c) {
    if (a.qty !== c.qty) {
      a.qty = c.qty;
      a.qtyEl.textContent = `×${c.qty}`;
    }
    if (c.vip && !a.vip) {
      a.vip = true;
      a.el.classList.add('vip');
      const ring = mesh(G.ring, mat('#ffcf33', { emissive: '#d98a00', emissiveIntensity: 0.7 }), 0, 0.06, 0, a.g);
      ring.rotation.x = Math.PI / 2;
      const crown = cyl(0.24, 0.19, 0.17, mat('#ffcf33', { metalness: 0.4, roughness: 0.3 }), 0, 0.38, 0, a.g.head, 7);
      crown.castShadow = false;
    }
  }

  function setMode(a, mode) {
    if (a.mode === mode) return;
    a.mode = mode;
    if (mode === 'eat') {
      a.plate = plateOfRice();
      a.plate.position.set(0, 0.78, 0.62);
      a.g.add(a.plate);
    } else if (mode === 'leave') {
      if (a.plate) a.g.remove(a.plate);
      else mesh(G.bag, mat('#f4ead2'), 0.42, 0.52, 0.12, a.g);
      a.el.classList.add('bye');
    }
  }

  function walk(a, [tx, tz, face = Math.PI], dt, hurry) {
    const p = a.g.position;
    const dx = tx - p.x, dz = tz - p.z;
    const dist = Math.hypot(dx, dz);
    const moving = dist > 0.03;
    if (moving) {
      const step = Math.min(dist, dt * (2.6 + dist * 1.3) * hurry);
      p.x += (dx / dist) * step;
      p.z += (dz / dist) * step;
    }
    const want = moving ? Math.atan2(dx, dz) : face;
    const diff = Math.atan2(Math.sin(want - a.g.rotation.y), Math.cos(want - a.g.rotation.y));
    a.g.rotation.y += diff * Math.min(1, dt * 10);

    const s = clock * 11 + a.phase;
    const sitting = a.mode === 'eat' && !moving;
    p.y = sitting ? 0.12 : moving ? Math.abs(Math.sin(s)) * 0.09 : 0;
    a.g.legs.forEach((l, i) => {
      l.rotation.x = sitting ? -1.3 : moving ? Math.sin(s + i * Math.PI) * 0.7 : 0;
      l.position.z = sitting ? 0.2 : 0;
    });
    a.g.arms.forEach((l, i) => {
      l.rotation.x = sitting ? (i ? -1.5 + Math.sin(clock * 6 + a.phase) * 0.55 : -0.9)
        : moving ? -Math.sin(s + i * Math.PI) * 0.7 : Math.sin(clock * 2 + a.phase) * 0.06;
    });
    a.g.head.rotation.x = sitting ? 0.18 + Math.sin(clock * 6 + a.phase) * 0.08 : 0;
    if (a.plate) a.plate.visible = sitting;
    return !moving;
  }

  const v = new THREE.Vector3();
  function placeLabel(a, w, h) {
    v.copy(a.g.position);
    v.y += a.vip ? 2.12 : 1.95;
    v.project(camera);
    const x = Math.min(0.86, Math.max(0.14, (v.x + 1) / 2)) * w;
    a.el.style.transform = `translate(${x}px, ${((1 - v.y) / 2) * h}px) translate(-50%, -100%)`;
    a.el.style.zIndex = Math.round((1 - v.z) * 1e5);
  }

  function render(dt, game, w, h) {
    clock += dt;
    const hot = game.hot > 0;
    const hurry = 1 + Math.min(game.queue.length / 25, 2) + (hot ? 0.5 : 0);
    const here = new Set();
    game.queue.slice(0, VISIBLE_QUEUE).forEach((c, i) => {
      const a = actors.get(c.id) ?? addActor(c);
      here.add(c.id);
      refresh(a, c);
      walk(a, QUEUE_SLOTS[i], dt, hurry);
    });
    for (const c of game.eating) {
      const a = actors.get(c.id);
      if (!a) continue;
      here.add(c.id);
      setMode(a, 'eat');
      walk(a, SEATS[c.seat], dt, hurry);
    }
    const waiting = new Set(game.queue.map((c) => c.id));
    for (const [id, a] of actors) {
      if (!here.has(id)) {
        if (waiting.has(id)) {
          // Tergeser VIP keluar dari antrean yang terlihat; muncul lagi saat gilirannya dekat.
          removeActor(id, a);
          continue;
        }
        setMode(a, 'leave');
        if (walk(a, EXIT, dt, hurry)) {
          removeActor(id, a);
          continue;
        }
      }
      placeLabel(a, w, h);
    }

    const busy = game.queue.length > 0;
    const rate = hot ? 20 : 9;
    stall.seller.arms.forEach((arm, i) => {
      arm.rotation.x = busy ? -1.1 + Math.sin(clock * rate + i * 2) * 0.45 : -0.2;
    });
    stall.seller.rotation.y = busy ? Math.sin(clock * rate * 0.25) * 0.25 : 0;
    stall.seller.position.y = 0.32 + (busy ? Math.abs(Math.sin(clock * rate * 0.5)) * 0.05 : 0);
    const cooked = busy ? Math.min(1, game.progress / game.serveTime(game.queue[0])) : 0;
    stall.serving.visible = busy;
    stall.serving.children[2].scale.setScalar(0.15 + cooked * 0.95);
    stall.flames.forEach((f, i) => {
      f.scale.y = (hot ? 2.6 : 0.7) * (0.8 + Math.sin(clock * 17 + i * 2.1) * 0.25);
    });
    stall.glow.intensity = hot ? 28 + Math.sin(clock * 20) * 8 : 0;
    for (const p of stall.steam) {
      p.userData.t = (p.userData.t + dt * (hot ? 0.7 : 0.3)) % 1;
      const t = p.userData.t;
      p.position.set(-1.2 + Math.sin(t * 7 + clock) * 0.12, 1.45 + t * 1.3, -1.35);
      p.scale.setScalar(0.25 + t * 0.7);
      p.material.opacity = 0.42 * (1 - t);
    }
    renderer.render(scene, camera);
  }

  return { resize, render };
}
