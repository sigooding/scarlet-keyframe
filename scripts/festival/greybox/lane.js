// Grey-box motion guide: scene 1, the Kanda backstreet (Nobody's Witness).
// Units are metres. x = east, y = up, z = south (north is -z).
// The lane runs north-south; the road and the crossing are at its south end (z > 0).
import * as THREE from 'three';

const W = 1280, H = 720;
const renderer = new THREE.WebGLRenderer({ antialias: true, preserveDrawingBuffer: true });
renderer.setPixelRatio(1);
renderer.setSize(W, H);
renderer.shadowMap.enabled = true;
renderer.shadowMap.type = THREE.PCFShadowMap;
document.body.appendChild(renderer.domElement);

const scene = new THREE.Scene();
const BG = 0x2b2e33;
scene.background = new THREE.Color(BG);
scene.fog = new THREE.Fog(BG, 22, 80);

// Flat, even light so shapes read clearly. Only figures, poles and props cast shadows.
scene.add(new THREE.HemisphereLight(0xe6e9ee, 0x3c3f44, 1.7));
const sun = new THREE.DirectionalLight(0xffffff, 1.3);
sun.position.set(6, 30, -7);
sun.target.position.set(0, 0, -15);
sun.castShadow = true;
sun.shadow.mapSize.set(4096, 4096);
Object.assign(sun.shadow.camera, { left: -30, right: 30, top: 40, bottom: -40, near: 1, far: 90 });
sun.shadow.bias = -0.0005;
scene.add(sun, sun.target);

const CLIP = new THREE.Plane(new THREE.Vector3(0, -1, 0), 1000);   // cut buildings down in overview views
const buildings = new THREE.Group(); scene.add(buildings);
const bmats = {};
const bmat = (c) => bmats[c] || (bmats[c] = new THREE.MeshLambertMaterial({ color: c, side: THREE.DoubleSide, clippingPlanes: [CLIP] }));
const mats = {};
const mat = (c, opts = {}) => {
  const k = c + JSON.stringify(opts);
  return mats[k] || (mats[k] = new THREE.MeshLambertMaterial({ color: c, ...opts }));
};
const glow = (c) => new THREE.MeshBasicMaterial({ color: c });

function box(w, h, d, x, y, z, m, { cast = false, receive = true, parent = scene } = {}) {
  const b = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), typeof m === 'number' ? mat(m) : m);
  b.position.set(x, y, z);
  b.castShadow = cast; b.receiveShadow = receive;
  parent.add(b);
  return b;
}
function cyl(rt, rb, h, x, y, z, m, { cast = true, seg = 16, parent = scene } = {}) {
  const c = new THREE.Mesh(new THREE.CylinderGeometry(rt, rb, h, seg), typeof m === 'number' ? mat(m) : m);
  c.position.set(x, y, z);
  c.castShadow = cast; c.receiveShadow = true;
  parent.add(c);
  return c;
}
function plane(w, d, x, y, z, c) {
  const p = new THREE.Mesh(new THREE.PlaneGeometry(w, d), mat(c));
  p.rotation.x = -Math.PI / 2; p.position.set(x, y, z); p.receiveShadow = true;
  scene.add(p);
  return p;
}

// ---------------------------------------------------------------- the place
const LANE_W = 4.5, HW = LANE_W / 2, NORTH = -46;

plane(200, 200, 0, -0.01, 0, 0x4f5256);                 // ground
plane(LANE_W, -NORTH, 0, 0.0, NORTH / 2, 0x62656a);      // the lane
plane(90, 8, 0, 0.005, 4, 0x45484c);                     // the road (runs east-west)
for (let i = 0; i < 7; i++) box(3.6, 0.012, 0.45, 0, 0.012, 0.85 + i * 0.95, 0xc9ccd0); // zebra crossing

// Lots along the lane: [zFrom, zTo, height]
const westLots = [[-46, -39, 9], [-39, -33, 7], [-33, -27, 10], [-27, -21, 6.5], [-21, -12.8, 8], [-6.8, 0, 9]];
const eastLots = [[-46, -40, 8], [-40, -34, 6], [-34, -28, 9.5], [-28, -20, 7], [-20, -13, 10], [-13, -5, 6.5], [-5, 0, 8.5]];
const tone = (i) => [0x8b8e92, 0x7f8286, 0x93969a, 0x86898d][i % 4];
function lot(side, z0, z1, h, i) {
  const len = z1 - z0, zc = (z0 + z1) / 2, depth = 8, x = side * (HW + depth / 2);
  const B = { parent: buildings };
  box(depth, h, len, x, h / 2, zc, bmat(tone(i)), B);
  const fx = side * (HW - 0.03);
  box(0.06, 2.5, Math.max(0.6, len - 1.4), fx, 1.25, zc, bmat(0x5d6064), B);   // shutter
  for (let y = 4; y < h - 1; y += 2.6)                                           // upper windows
    for (let k = 0; k < Math.floor(len / 2.2); k++)
      box(0.05, 1.1, 1.0, fx, y, z0 + 1.1 + k * 2.2 + (len % 2.2) / 2, bmat(0x45484d), B);
}
westLots.forEach(([a, b, h], i) => lot(-1, a, b, h, i));
eastLots.forEach(([a, b, h], i) => lot(+1, a, b, h, i + 1));

// The barbershop (west side, z -12.8 .. -6.8) with Mara's doorway at its north end.
const BARBER = 0x989ba0;
const BB = { parent: buildings };
box(7.75, 7.0, 4.6, -(HW + 7.75 / 2), 3.5, -9.1, bmat(BARBER), BB);             // main block
box(7.05, 2.4, 1.4, -(HW + 0.7 + 7.05 / 2), 1.2, -12.1, bmat(BARBER), BB);      // behind the doorway (0.7 m deep recess)
box(7.75, 4.6, 1.4, -(HW + 7.75 / 2), 2.4 + 2.3, -12.1, bmat(BARBER), BB);      // above the doorway
box(0.06, 1.9, 3.2, -HW + 0.03, 1.35, -9.0, bmat(0x3d4248), BB);                // shop window
const awning = box(1.15, 0.07, 4.4, -HW + 0.57, 2.65, -9.1, 0x6f7b90, { cast: true });
awning.rotation.z = 0.2;
// barber pole with stripes
const poleTex = (() => {
  const c = document.createElement('canvas'); c.width = 64; c.height = 256;
  const g = c.getContext('2d'); g.fillStyle = '#e8e8e8'; g.fillRect(0, 0, 64, 256);
  g.fillStyle = '#7d8088';
  for (let y = -64; y < 320; y += 48) { g.beginPath(); g.moveTo(0, y); g.lineTo(64, y + 40); g.lineTo(64, y + 58); g.lineTo(0, y + 18); g.fill(); }
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; return t;
})();
cyl(0.09, 0.09, 1.0, -HW + 0.14, 1.65, -11.2, new THREE.MeshLambertMaterial({ map: poleTex }));
// beer crates (two stacks of three) and the parked scooter, in front of the doorway
for (const zc of [-10.9, -10.42]) for (let k = 0; k < 3; k++) box(0.42, 0.3, 0.42, -1.78, 0.15 + k * 0.31, zc, 0xb3ab7e, { cast: true });
box(0.36, 0.55, 1.3, -1.55, 0.5, -9.2, 0x6b6e73, { cast: true });
for (const zc of [-9.75, -8.65]) { const wh = cyl(0.21, 0.21, 0.1, -1.55, 0.21, zc, 0x3b3e42); wh.rotation.z = Math.PI / 2; }

// The vending machine on the east corner at the road end, lit, facing into the lane.
box(0.75, 1.83, 1.0, HW - 0.38, 0.915, -1.8, 0xa7aaae, { cast: true });
box(0.02, 1.35, 0.82, HW - 0.765, 1.05, -1.8, glow(0xf2f6ff));
cyl(0.2, 0.18, 0.6, HW - 0.3, 0.3, -0.95, 0x74777b);                             // wire bin

// Telegraph pole with the street lamp, east edge of the lane.
const POLE = [1.95, -6.0];
cyl(0.13, 0.15, 9, POLE[0], 4.5, POLE[1], 0x6e6a66);
box(1.7, 0.09, 0.1, POLE[0], 8.2, POLE[1], 0x6e6a66, { cast: true });
box(1.25, 0.07, 0.07, POLE[0] - 0.62, 5.3, POLE[1], 0x55585c, { cast: true });
box(0.36, 0.14, 0.24, POLE[0] - 1.25, 5.22, POLE[1], glow(0xffe2b0));
// overhead wires
function wire(a, b, sag = 0.4) {
  const pts = []; for (let i = 0; i <= 16; i++) {
    const t = i / 16; pts.push(new THREE.Vector3(a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t - sag * 4 * t * (1 - t), a[2] + (b[2] - a[2]) * t));
  }
  scene.add(new THREE.Line(new THREE.BufferGeometry().setFromPoints(pts), new THREE.LineBasicMaterial({ color: 0x23262a })));
}
wire([POLE[0], 8.2, POLE[1]], [-HW, 7.4, -17], 0.5);
wire([POLE[0], 8.2, POLE[1]], [HW, 7.8, -26], 0.6);
wire([POLE[0], 8.2, POLE[1]], [3.5, 7.5, 9.5], 0.6);
wire([POLE[0] - 0.7, 8.2, POLE[1]], [-HW, 7.0, -2], 0.3);

// The bar at the north end: a lit amber sign.
box(20, 8, 6, 0, 4, NORTH - 3, bmat(0x85888c), { parent: buildings });
box(1.0, 2.1, 0.1, -0.9, 1.05, NORTH + 0.02, 0x3d4045);
box(1.3, 0.45, 0.12, -0.9, 2.75, NORTH + 0.08, glow(0xffb45c));

// Across the road (south side): guard rail with a gap at the crossing, crossing lights, houses, lamps.
for (const s of [-1, 1]) {
  const x0 = s * 2.4, x1 = s * 40, len = Math.abs(x1 - x0), xc = (x0 + x1) / 2;
  box(len, 0.08, 0.06, xc, 0.85, 8.4, 0x9c9fa3);
  box(len, 0.06, 0.05, xc, 0.5, 8.4, 0x9c9fa3);
  for (let x = x0; Math.abs(x) < 40; x += s * 2) box(0.07, 0.9, 0.07, x, 0.45, 8.4, 0x9c9fa3);
  cyl(0.06, 0.06, 3.2, s * 2.6, 1.6, 8.7, 0x7b7e82);
  box(0.32, 0.55, 0.22, s * 2.6, 2.7, 8.7, 0x55585c);
  box(0.24, 0.22, 0.02, s * 2.6, 2.82, 8.58, glow(0x5dffa8));                   // green walk light, facing north
}
for (let x = -40, i = 0; x < 40; i++) {
  const w = 6 + (i * 37 % 4), h = 5 + (i * 53 % 5);
  box(w - 0.4, h, 7, x + w / 2, h / 2, 14.5, bmat(tone(i)), { parent: buildings });
  x += w;
}
for (const x of [6.5, -9]) { cyl(0.07, 0.09, 5.6, x, 2.8, 9.3, 0x7b7e82); box(0.4, 0.14, 0.3, x, 5.5, 9.3, glow(0xffe2b0)); }
// Buildings along the north side of the road, beyond the lane's corner blocks.
for (const s of [-1, 1]) for (let k = 0; k < 4; k++) {
  const w = 7, h = 6 + ((k * 3) % 4); box(w - 0.3, h, 8, s * (10 + k * w + w / 2), h / 2, -4.6, bmat(tone(k + 2)), { parent: buildings });
}

// ---------------------------------------------------------------- figures
// A figure faces +z in its own space; its left is +x.
function figure({ height, coat, skin = 0xbfbfbf, legs, kind }) {
  const r = { root: new THREE.Group() };
  const legLen = 0.46 * height, torsoLen = 0.29 * height;
  r.legLen = legLen;
  r.hips = new THREE.Group(); r.hips.position.y = legLen; r.root.add(r.hips);
  const add = (geo, m, parent, x = 0, y = 0, z = 0) => {
    const o = new THREE.Mesh(geo, typeof m === 'number' ? mat(m) : m); o.position.set(x, y, z);
    o.castShadow = true; o.receiveShadow = true; parent.add(o); return o;
  };
  const thighLen = 0.53 * legLen, shinLen = legLen - thighLen;                      // a knee, for running and kneeling
  r.thighLen = thighLen;
  for (const [k, x] of [['legL', 0.095], ['legR', -0.095]]) {
    r[k] = new THREE.Group(); r[k].position.x = x; r.hips.add(r[k]);
    add(new THREE.CapsuleGeometry(0.07, thighLen - 0.14, 4, 10), legs, r[k], 0, -thighLen / 2, 0);
    const knee = new THREE.Group(); knee.position.y = -thighLen; r[k].add(knee); r[k.replace('leg', 'knee')] = knee;
    add(new THREE.CapsuleGeometry(0.062, shinLen - 0.124, 4, 10), legs, knee, 0, -shinLen / 2, 0);
    add(new THREE.BoxGeometry(0.1, 0.06, 0.24), 0x3e4145, knee, 0, -shinLen + 0.03, 0.05); // shoe, toe forward
  }
  r.spine = new THREE.Group(); r.hips.add(r.spine);
  const torso = add(new THREE.CylinderGeometry(0.19, 0.165, torsoLen, 16), coat, r.spine, 0, torsoLen / 2, 0);
  torso.scale.z = 0.62;
  const skirtLen = kind === 'sakai' ? 0.44 : 0.4;                                  // long coat, to the knee
  const skirt = add(new THREE.CylinderGeometry(0.165, 0.215, skirtLen, 16), coat, r.spine, 0, -skirtLen / 2 + 0.02, 0);
  skirt.scale.z = 0.72;
  for (const [k, s] of [['L', 1], ['R', -1]]) {
    const sh = new THREE.Group(); sh.position.set(s * 0.215, torsoLen - 0.045, 0); r.spine.add(sh);
    add(new THREE.SphereGeometry(0.06, 12, 8), coat, sh);
    add(new THREE.CapsuleGeometry(0.052, 0.2, 4, 10), coat, sh, 0, -0.15, 0);
    const el = new THREE.Group(); el.position.y = -0.29; sh.add(el);
    add(new THREE.CapsuleGeometry(0.046, 0.18, 4, 10), coat, el, 0, -0.13, 0);
    const wr = new THREE.Group(); wr.position.y = -0.255; el.add(wr);
    add(new THREE.BoxGeometry(0.085, 0.13, 0.032), skin, wr, 0, -0.065, 0);           // flat hand, fingers along -y
    add(new THREE.BoxGeometry(0.026, 0.06, 0.03), skin, wr, s * 0.052, -0.035, 0.006).rotation.z = s * 0.5; // thumb
    r['shoulder' + k] = sh; r['elbow' + k] = el; r['wrist' + k] = wr;
  }
  r.neck = new THREE.Group(); r.neck.position.y = torsoLen; r.spine.add(r.neck);
  add(new THREE.CylinderGeometry(0.05, 0.056, 0.06, 12), skin, r.neck, 0, 0.02, 0);
  r.head = new THREE.Group(); r.head.position.y = 0.025; r.neck.add(r.head);
  add(new THREE.SphereGeometry(0.115, 24, 18), skin, r.head, 0, 0.118, 0);
  const nose = add(new THREE.ConeGeometry(0.021, 0.052, 12), skin, r.head, 0, 0.1, 0.122);
  nose.rotation.x = Math.PI / 2;
  for (const [k, s] of [['L', 1], ['R', -1]]) {
    const e = new THREE.Group(); e.position.set(s * 0.043, 0.138, 0.094); r.head.add(e);
    add(new THREE.SphereGeometry(0.022, 16, 12), 0xf0f0f0, e);
    add(new THREE.SphereGeometry(0.0115, 12, 8), 0x101112, e, 0, 0, 0.0165);
    r['eye' + k] = e;
    r['brow' + k] = add(new THREE.BoxGeometry(0.045, 0.009, 0.012), 0x45484c, r.head, s * 0.044, 0.168, 0.108);
  }
  if (kind === 'sakai') {                                                          // flat cap
    const crown = add(new THREE.SphereGeometry(0.126, 24, 12), 0x75787c, r.head, 0, 0.206, -0.004);
    crown.scale.set(1.0, 0.42, 1.06);
    const brim = add(new THREE.BoxGeometry(0.2, 0.014, 0.085), 0x6c6f73, r.head, 0, 0.196, 0.118);
    brim.rotation.x = 0.16;
  } else {                                                                         // long wet hair
    const top = add(new THREE.SphereGeometry(0.124, 24, 14, 0, Math.PI * 2, 0, Math.PI * 0.55), 0xd2cfc6, r.head, 0, 0.122, -0.01);
    top.rotation.x = -0.25;
    add(new THREE.BoxGeometry(0.24, 0.3, 0.07), 0xd2cfc6, r.head, 0, 0.0, -0.085);
  }
  return r;
}

const sakai = figure({ height: 1.66, coat: 0xaeafab, legs: 0x6d7074, kind: 'sakai' });
const mara = figure({ height: 1.68, coat: 0x5b5e63, legs: 0x47494d, kind: 'mara' });
scene.add(sakai.root, mara.root);

// ---------------------------------------------------------------- blocking
const MARA = new THREE.Vector3(-2.45, 0, -12.1);          // in the barbershop doorway
const MARK = new THREE.Vector3(-0.75, 0, -9.65);          // where Sakai stops, 3 m from her (6 m was too far)
const toMara = MARA.clone().sub(MARK).setY(0).normalize(); // his walking direction and his eyeline
const HEADING = Math.atan2(toMara.x, toMara.z);
const WALK = 1.15;                                         // metres he walks in shot
const START = MARK.clone().addScaledVector(toMara, -WALK);

mara.root.position.copy(MARA);
mara.root.rotation.y = Math.atan2(MARK.x - MARA.x, MARK.z - MARA.z);
mara.spine.rotation.x = 0.1;
mara.shoulderR.rotation.set(-0.5, 0, 0.1); mara.elbowR.rotation.x = -0.9;
mara.shoulderL.rotation.set(-0.15, 0, -0.08); mara.elbowL.rotation.x = -0.3;

// ---------------------------------------------------------------- animation helpers
const ease = (t, e) => e === 'lin' ? t : e === 'o' ? 1 - (1 - t) * (1 - t) : e === 'i' ? t * t : t * t * (3 - 2 * t);
function track(keys) {
  return (f) => {
    if (f <= keys[0][0]) return keys[0][1];
    for (let i = 1; i < keys.length; i++) {
      const [f1, v1, e] = keys[i], [f0, v0] = keys[i - 1];
      if (f <= f1) return v0 + (v1 - v0) * ease((f - f0) / (f1 - f0), e);
    }
    return keys[keys.length - 1][1];
  };
}

// Sakai, b24 + b25 (96 frames at 24 fps): he walks the last steps looking back towards the road,
// turns, sees her, stops; recognition; a barely-there head shake; his eyes drop.
const v = WALK / 34;                                        // constant pace to f28, then slows to a stop at f40
const dist = (f) => f <= 28 ? v * f : f <= 40 ? v * 28 + v * (f - 28) - v * (f - 28) ** 2 / 24 : WALK;
const walkAmt = track([[0, 1], [26, 1], [40, 0, 'io']]);
const spineTwist = track([[0, -0.22], [12, -0.22], [24, 0, 'io']]);
const neckYaw = track([[0, -0.95], [10, -0.95], [24, 0, 'io']]);
const shake = track([[56, 0], [61, -0.16, 'io'], [68, 0.16, 'io'], [75, -0.11, 'io'], [80, 0.05, 'io'], [84, 0, 'io']]);
const eyeYaw = track([[0, -0.38], [7, -0.38], [13, 0.2, 'io'], [22, 0, 'io']]);
const eyePitch = track([[0, 0.05], [22, 0], [84, 0], [92, 0.33, 'io']]);
const headPitch = track([[0, 0.06], [24, 0.0, 'io'], [38, -0.075, 'io'], [56, -0.065], [84, -0.04], [94, 0.15, 'io']]);
const brow = track([[0, 0], [33, 0], [39, 0.01, 'o'], [78, 0.008], [92, 0, 'io']]);
const signal = track([[0, 0], [52, 0], [61, 1, 'io'], [86, 1], [95, 0, 'io']]);   // left hand up: stay there
const pat = () => 0;                                        // no pats: the hand just rises and holds
const stoop = track([[0, 0.16], [28, 0.16], [40, 0.1, 'io'], [48, 0.08], [84, 0.09], [95, 0.15, 'io']]);

function poseSakai(f) {
  const d = dist(f), w = walkAmt(f), ph = 2 * Math.PI * d / 1.0;
  const s = sakai;
  s.root.position.copy(START).addScaledVector(toMara, d);
  s.root.rotation.y = HEADING;
  s.hips.position.y = s.legLen + 0.014 * w * (Math.abs(Math.cos(ph)) - 0.5);
  s.legL.rotation.x = -0.38 * w * Math.sin(ph);
  s.legR.rotation.x = 0.38 * w * Math.sin(ph);
  s.hips.rotation.y = 0.05 * w * Math.sin(ph);
  s.spine.rotation.set(stoop(f) + 0.008 * Math.sin(2 * Math.PI * f / 60), spineTwist(f) - 0.05 * w * Math.sin(ph), 0);
  const g = signal(f), p = pat(f), mix = (a, b) => a + (b - a) * g;              // free arm: swings, then signals
  s.shoulderL.rotation.set(mix(0.24 * w * Math.sin(ph), -0.36 - 0.06 * p), 0, mix(-0.07, 0.16));
  s.elbowL.rotation.x = mix(-0.25, -1.28 + 0.08 * p);
  s.wristL.rotation.x = mix(0, -0.9 + 0.38 * p);
  s.shoulderR.rotation.set(-0.38, 0, 0.3);                                         // right hand pressed to his side
  s.elbowR.rotation.x = -1.35;
  s.neck.rotation.y = neckYaw(f) + shake(f);
  s.head.rotation.x = headPitch(f);
  const ey = eyeYaw(f) - 0.7 * shake(f), ep = eyePitch(f);
  s.eyeL.rotation.set(ep, ey, 0); s.eyeR.rotation.set(ep, ey, 0);
  s.browL.position.y = s.browR.position.y = 0.168 + brow(f);
}

// ---------------------------------------------------------------- cameras
const lensFov = (mm) => 2 * Math.atan(10.125 / mm) * 180 / Math.PI;   // 36 x 20.25 mm (16:9) frame
const cam = new THREE.PerspectiveCamera(lensFov(65), W / H, 0.05, 300);

// Close-up for b24-b25: from beside Mara, 1.9 m from him, looking south-south-east, set 0.6 m
// to one side of his eyeline (about 17 degrees) so he looks just past the lens, to frame right, where she is.
const right = new THREE.Vector3(-toMara.z, 0, toMara.x);              // his right (screen left from this camera)
const CU_LENS = 50;
const CU_POS = MARK.clone().addScaledVector(toMara, 1.9).addScaledVector(right, 0.6).setY(1.42);
const headAtMark = MARK.clone().setY(1.22);
const fwd = headAtMark.clone().sub(CU_POS).setY(0).normalize();
const camRight = new THREE.Vector3(-fwd.z, 0, fwd.x);
const CU_TARGET = headAtMark.clone().addScaledVector(camRight, 0.1);

// ---------------------------------------------------------------- overview annotations
const annot = new THREE.Group(); annot.visible = false; scene.add(annot);
function label(text, x, y, z, scale = 1, color = '#ffffff', bg = 'rgba(20,22,26,0.82)') {
  const c = document.createElement('canvas'); const g = c.getContext('2d');
  g.font = '600 40px DejaVu Sans, sans-serif';
  const tw = g.measureText(text).width; c.width = Math.ceil(tw + 36); c.height = 64;
  g.font = '600 40px DejaVu Sans, sans-serif';
  g.fillStyle = bg; g.fillRect(0, 0, c.width, c.height);
  g.fillStyle = color; g.textBaseline = 'middle'; g.fillText(text, 18, 34);
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace;
  const sp = new THREE.Sprite(new THREE.SpriteMaterial({ map: t, depthTest: false, depthWrite: false }));
  const hgt = 0.62 * scale; sp.scale.set(hgt * c.width / c.height, hgt, 1); sp.position.set(x, y, z);
  sp.renderOrder = 10; annot.add(sp); return sp;
}
function ribbon(a, b, width, color, y) {                // a flat strip seen from above, with an arrow head at b
  const A = new THREE.Vector3(a.x, y, a.z), B = new THREE.Vector3(b.x, y, b.z);
  const len = A.distanceTo(B), m = new THREE.MeshBasicMaterial({ color, depthTest: false });
  const strip = new THREE.Mesh(new THREE.BoxGeometry(width, 0.01, len - 0.35), m);
  strip.position.copy(A).lerp(B, (len - 0.35) / len / 2); strip.lookAt(B.x, y, B.z); strip.renderOrder = 5; annot.add(strip);
  const head = new THREE.Mesh(new THREE.ConeGeometry(width * 2.6, 0.4, 3), m);
  head.position.copy(B).addScaledVector(B.clone().sub(A).normalize(), -0.2); head.rotation.order = 'YXZ';
  head.rotation.set(Math.PI / 2, Math.atan2(B.x - A.x, B.z - A.z), 0); head.renderOrder = 5; annot.add(head);
}
function leader(text, at, to, scale = 1.3, color) {
  label(text, at[0], 2.2, at[1], scale, color);
  annot.add(new THREE.Line(new THREE.BufferGeometry().setFromPoints([new THREE.Vector3(at[0], 2.2, at[1]), new THREE.Vector3(to[0], 2.2, to[1])]),
    new THREE.LineBasicMaterial({ color: 0xd8dadd, depthTest: false })));
}
function annotate() {
  // the close-up camera: body, lens cone opening towards him, and its frustum
  const g = new THREE.Group(); g.position.copy(CU_POS); annot.add(g);
  const orange = new THREE.MeshBasicMaterial({ color: 0xff8a3d });
  g.add(new THREE.Mesh(new THREE.BoxGeometry(0.22, 0.2, 0.34), orange));
  const cone = new THREE.Mesh(new THREE.ConeGeometry(0.13, 0.22, 4), orange); cone.rotation.x = -Math.PI / 2; cone.position.z = 0.26; g.add(cone);
  g.lookAt(CU_TARGET);
  const fr = new THREE.PerspectiveCamera(lensFov(CU_LENS), W / H, 0.3, 1.95); fr.position.copy(CU_POS); fr.lookAt(CU_TARGET); fr.updateMatrixWorld();
  const helper = new THREE.CameraHelper(fr); const oc = new THREE.Color(0xff8a3d); helper.setColors(oc, oc, oc, oc, oc);
  annot.add(helper);
  ribbon(START, MARK, 0.09, 0x7fd3ff, 0.05);                 // his walk (blue)
  ribbon(MARK, MARA, 0.07, 0xfff27a, 1.5);                   // his eyeline to her (yellow)
}
function planLabels() {
  leader('MARA, in the barbershop doorway', [-8.2, -12.1], [MARA.x, MARA.z]);
  leader('barbershop', [-6.5, -8.6], [-3.4, -8.6]);
  leader('camera: close-up b24-b25', [7.4, -11.6], [CU_POS.x, CU_POS.z], 1.3, '#ffb37a');
  leader('SAKAI stops here, 3 m from her', [7.6, -7.4], [MARK.x, MARK.z]);
  leader('he walks in from the road (blue)', [7.6, -5.2], [START.x, START.z], 1.3, '#9fdcff');
  leader('vending machine', [6.2, -1.7], [1.9, -1.8]);
  leader('telegraph pole + street lamp', [-7.4, -4.2], [POLE[0], POLE[1]]);
  label('ROAD + CROSSING (south)', 5.6, 2.2, 3.4, 1.3);
  label('yellow = where he looks: at her', -7.6, 2.2, 1.8, 1.3, '#fff27a');
  label('N  (north is up)', -9.5, 2.2, -14.0, 1.3, '#ffffff', 'rgba(190,60,60,0.9)');
}
function obliqueLabels() {
  label('MARA', MARA.x - 0.1, 2.15, MARA.z - 0.9, 0.6);
  label('SAKAI', MARK.x + 0.3, 2.05, MARK.z + 0.6, 0.6);
  label('camera', CU_POS.x + 0.9, 0.75, CU_POS.z + 0.2, 0.5, '#ffb37a');
  label('road + crossing', 0.5, 1.2, 1.5, 0.8);
}

// ---------------------------------------------------------------- T6: b39-b42, Mara and the dying man (18 s = 432 frames)
// The sedan is already leaving: its lights slide off along the road and the lane mouth goes dark before she
// moves (the men must not see her). He lies on his back across the lane where take 5 left him, head to the
// west. She runs from the doorway round the crates, her bag slides off and spills, she kneels at his head on
// the north side. "Mr. Sakai?" / "Hold on, I'll call…" (the phone) / the key into her palm / his line / hers /
// he's gone. Every camera is east of the line between them, so his eyeline goes screen right, hers screen left.
const T6 = new THREE.Group(); T6.visible = false; scene.add(T6);
const sakai6 = figure({ height: 1.66, coat: 0xaeafab, legs: 0x6d7074, kind: 'sakai' });
const mara6 = figure({ height: 1.68, coat: 0x5b5e63, legs: 0x47494d, kind: 'mara' });
T6.add(sakai6.root, mara6.root);
const FEET6 = new THREE.Vector3(0.66, 0.12, -10.1);                    // feet east, head west (as take 5 left him)
const HEAD6 = new THREE.Vector3(-0.73, 0.13, -10.1);
const DOOR6 = new THREE.Vector3(-2.45, 0, -12.1);
const WAY6 = new THREE.Vector3(-1.35, 0, -11.45);                      // round the crates
const KNEEL6 = new THREE.Vector3(-0.55, 0, -10.72);                    // at his head, north side
const L1 = DOOR6.distanceTo(WAY6), L6 = L1 + WAY6.distanceTo(KNEEL6);
const along6 = (s) => s <= L1 ? DOOR6.clone().lerp(WAY6, s / L1) : WAY6.clone().lerp(KNEEL6, Math.min(1, (s - L1) / (L6 - L1)));
const H_LOOK = Math.atan2(0.9, 3.0), H1 = Math.atan2(WAY6.x - DOOR6.x, WAY6.z - DOOR6.z);
const H2 = Math.atan2(KNEEL6.x - WAY6.x, KNEEL6.z - WAY6.z), HK = Math.atan2(-0.6 - KNEEL6.x, -10.1 - KNEEL6.z);
const clamp01 = (t) => Math.max(0, Math.min(1, t));
const span = (f, a, b, e = 'io') => ease(clamp01((f - a) / (b - a)), e);
const mixv = (a, b, t) => a + (b - a) * t;

// the sedan, already pulling away east along the road, gone by f26
const car = new THREE.Group(); T6.add(car);
box(1.75, 0.75, 4.6, 0, 0.55, 0, 0x2f3236, { cast: true, parent: car });
box(1.55, 0.55, 2.3, 0, 1.2, -0.2, 0x26292d, { cast: true, parent: car });
for (const s of [-1, 1]) {
  box(0.3, 0.12, 0.05, s * 0.65, 0.75, 2.31, glow(0xfff4d6), { parent: car });
  box(0.32, 0.1, 0.05, s * 0.65, 0.8, -2.31, glow(0xff2a2a), { parent: car });
}
car.rotation.y = Math.PI / 2;
// her bag, the things that spill from it, her phone, the key
const bag = box(0.3, 0.24, 0.11, 0, 0, 0, 0x8c7b66, { cast: true, parent: T6 });
const spill = [[0.22, 0.05, 0x9aa3b4], [-0.18, 0.2, 0xb7b0a2], [0.05, -0.26, 0x7c8592], [0.32, -0.12, 0xc9c2b2]].map(([dx, dz, c]) =>
  Object.assign(box(0.11, 0.025, 0.08, 0, 0, 0, c, { parent: T6 }), { dx, dz }));
const phone = box(0.075, 0.15, 0.012, 0, -0.1, 0.03, glow(0xcfe3ff), { parent: mara6.wristR });
const key = box(0.035, 0.06, 0.012, 0, 0, 0, glow(0xf4cf4f), { parent: T6 });

const sOf6 = track([[0, 0], [48, 0], [62, 0.45, 'i'], [92, L6 - 0.25, 'lin'], [100, L6, 'o']]);   // metres along her path
const hurry6 = track([[0, 0], [48, 0], [54, 0.55, 'io'], [62, 1, 'io'], [93, 1], [100, 0, 'io']]);   // a frightened hurry, not a sprint
function poseMara6(f) {
  const m = mara6;
  // still while the car goes (f0-29), leans out to look (f29-48), steps out (f48-62), hurries to him, kneels (f96-110)
  const s = sOf6(f), runAmt = hurry6(f);
  const k = span(f, 96, 110);                                            // kneel amount
  const p = along6(s);
  m.root.position.copy(p);
  let h = f < 48 ? H_LOOK : s < L1 ? H1 : H2;
  if (f >= 46 && f < 54) h = mixv(H_LOOK, H1, span(f, 46, 54));
  if (s > L1 - 0.3 && s < L1 + 0.3) h = mixv(H1, H2, clamp01((s - L1 + 0.3) / 0.6));
  h = mixv(h, HK, span(f, 92, 104));
  m.root.rotation.y = h;
  const ph = 2 * Math.PI * s / 1.2;
  // legs: running gait, then onto her knees
  const thigh = -0.15 * k, kneeB = (Math.PI / 2 + 0.12) * k;
  m.hips.position.y = mixv(m.legLen + 0.02 * runAmt * (Math.abs(Math.cos(ph)) - 0.5), m.thighLen + 0.06, k);
  m.legL.rotation.x = mixv(-0.5 * runAmt * Math.sin(ph), thigh, k);
  m.legR.rotation.x = mixv(0.5 * runAmt * Math.sin(ph), thigh, k);
  m.kneeL.rotation.x = mixv(0.05 + 0.65 * runAmt * Math.max(0, Math.sin(ph + 1.2)), kneeB, k);
  m.kneeR.rotation.x = mixv(0.05 + 0.65 * runAmt * Math.max(0, -Math.sin(ph + 1.2)), kneeB, k);
  // body: still in the doorway, leaning to watch the car go; runs; leans over him; a little closer for "Have what?"
  const lean = mixv(0.05 + 0.12 * span(f, 29, 40) * (1 - span(f, 46, 54)) + 0.15 * runAmt, 0.5 + 0.08 * span(f, 328, 346), k);
  m.spine.rotation.set(lean, 0, 0);
  // arms
  const toPocket = span(f, 160, 176) * (1 - span(f, 176, 190));         // right hand to her coat pocket…
  const phoneUp = span(f, 182, 198) * (1 - span(f, 226, 238));          // …and the phone up in front of her
  const onHim = k * (1 - toPocket) * (1 - phoneUp);
  const recv = span(f, 231, 241);                                        // left hand turns up for the key
  const grip = span(f, 255, 267);
  const swingR = 0.4 * runAmt * Math.sin(ph), idleR = -0.4 * (1 - runAmt) * (1 - k);   // standing: hand on the strap
  m.shoulderR.rotation.set(mixv(swingR + idleR, -1.05, onHim) - 0.1 * toPocket - 0.75 * phoneUp, 0, 0.1 + 0.2 * phoneUp);
  m.elbowR.rotation.x = mixv(mixv(-0.9 * (1 - runAmt) * (1 - k) - 0.9 * runAmt, -0.45, onHim) - 0.5 * toPocket, -1.75, phoneUp);
  m.wristR.rotation.x = 0.25 * phoneUp + 0.08 * phoneUp * Math.sin(f / 3);
  m.shoulderL.rotation.set(mixv(-0.4 * runAmt * Math.sin(ph) - 0.1, mixv(-0.95, -1.05, recv), k), 0, mixv(-0.06, -0.12, k));
  m.elbowL.rotation.x = mixv(-0.25 - 0.8 * runAmt, mixv(-0.45, -0.6, recv) + 0.2 * grip, k);
  m.wristL.rotation.y = 2.6 * recv;                                    // palm up
  m.wristL.rotation.x = -0.3 * recv;
  // head: watches the road, then him; the phone; back to him; bewildered tilt
  const atPhone = span(f, 196, 204) * (1 - span(f, 220, 230));
  m.neck.rotation.y = f < 48 ? 0.05 + 0.15 * span(f, 29, 40) : mixv(0, -0.22, k) + 0.08 * Math.sin(f / 9) * k * (1 - atPhone);
  m.head.rotation.x = mixv(0.05, 0.42, k) - 0.12 * atPhone + 0.06 * span(f, 231, 239);
  m.head.rotation.z = 0.12 * span(f, 334, 354);                        // a bewildered tilt on "Have what?"
  const ey = mixv(0.1, -0.12, k), ep = mixv(0.0, 0.25, k);
  m.eyeL.rotation.set(ep, ey, 0); m.eyeR.rotation.set(ep, ey, 0);
  m.browL.position.y = m.browR.position.y = 0.168 + 0.012 * span(f, 330, 338);
  // the bag on her right hip slides off at f33 and spills where it lands
  m.root.updateMatrixWorld(true);
  const onHip = new THREE.Vector3(-0.27, 0.92, -0.04).applyMatrix4(m.root.matrixWorld);
  if (f < 72) { bag.position.copy(onHip); bag.rotation.set(0, h, 0.15); }
  else {
    const p33 = new THREE.Vector3(-0.27, 0.92, -0.04).applyMatrix4(new THREE.Matrix4().compose(along6(sOf6(72)), new THREE.Quaternion().setFromEuler(new THREE.Euler(0, H1, 0)), new THREE.Vector3(1, 1, 1)));
    const land = new THREE.Vector3(p33.x - 0.12, 0.06, p33.z - 0.18), t = clamp01((f - 72) / 8);
    bag.position.set(mixv(p33.x, land.x, t), mixv(p33.y, land.y, t * t), mixv(p33.z, land.z, t));
    bag.rotation.set(1.3 * t, H1 + 0.4 * t, 0.15 + 0.9 * t);
    spill.forEach((o) => { const u = span(f, 79, 86, 'o'); o.visible = f >= 79; o.position.set(land.x + o.dx * u, 0.02, land.z + o.dz * u); o.rotation.y = o.dx * 7; });
  }
  if (f < 79) spill.forEach((o) => { o.visible = false; });
  phone.visible = f >= 182;
}

function poseSakai6(f) {
  const s = sakai6;
  s.root.position.copy(FEET6);
  s.root.rotation.set(-Math.PI / 2, 0, Math.PI / 2);
  s.legL.rotation.set(0, 0, 0.07); s.legR.rotation.set(0, 0, -0.05);
  s.kneeL.rotation.x = 0.12; s.kneeR.rotation.x = 0.05;
  s.spine.rotation.set(0.02 * Math.sin(2 * Math.PI * f / 70) * (1 - span(f, 370, 388)), 0, 0); // shallow breathing, then none
  // left hand (north side, towards her) pressed to his chest; it brings out the key and closes her fingers on it
  const give = span(f, 233, 249) * (1 - span(f, 318, 345)), press = span(f, 249, 265);
  s.shoulderL.rotation.set(mixv(-0.3, -0.5, give), 0, mixv(-0.45, -0.62, give));
  s.elbowL.rotation.x = mixv(-2.6, -1.6 + 0.12 * press, give);
  s.wristL.rotation.x = mixv(0.1, -0.25, give);
  s.shoulderR.rotation.set(-0.12, 0, -0.32);                           // right arm lies on the street, palm down
  s.elbowR.rotation.x = -0.15;
  // head: face up, turns to her as she kneels; slowly back as he goes; still
  const toHer = span(f, 100, 118) * (1 - span(f, 362, 386, 'io'));
  s.neck.rotation.y = 0.62 * toHer + 0.04 * Math.sin(f / 11) * toHer * (1 - span(f, 318, 350));
  s.head.rotation.x = -0.1 - 0.06 * toHer;
  const ey = 0.35 * toHer, ep = -0.15 * toHer;
  s.eyeL.rotation.set(ep, ey, 0); s.eyeR.rotation.set(ep, ey, 0);
  s.browL.position.y = s.browR.position.y = 0.168 + 0.008 * span(f, 274, 280) * (1 - span(f, 316, 330));
  // the key: in his hand from f200, in her palm from f236
  s.root.updateMatrixWorld(true); mara6.root.updateMatrixWorld(true);
  key.visible = f >= 225;
  const holder = f < 261 ? s.wristL : mara6.wristL;
  key.position.set(0, -0.08, 0.025).applyMatrix4(holder.matrixWorld);
  key.quaternion.setFromRotationMatrix(holder.matrixWorld);
}

const T6CAMS = [   // [first frame, position, target, lens mm, name]
  [0,   [0.75, 1.62, -15.8], [-0.75, 0.75, -9.4], 28, 'S1 wide from beside the doorway, looking south'],
  [110, [-0.15, 0.55, -8.15], [-0.7, 0.6, -10.65], 30, 'S2 low two-shot from the south, looking north'],
  [233, [0.22, 0.98, -9.72], [-0.5, 0.45, -10.2], 40, 'S3 close on their hands: the key'],
  [266, [-0.45, 0.8, -10.3], [-0.74, 0.14, -10.12], 40, 'S4 her point of view: close on him from just in front of her face; he looks up at her, just past the lens'],
  [326, [-0.66, 0.27, -10.16], [-0.6, 0.98, -10.38], 40, 'S5 his point of view: close on her from beside his head; she looks down at him, just past the lens'],
  [388, [-0.45, 0.8, -10.3], [-0.74, 0.14, -10.12], 55, 'S6 her point of view again, tighter: he is gone'],
];
function camT6(f) {
  let c = T6CAMS[0]; for (const x of T6CAMS) if (f >= x[0]) c = x;
  cam.fov = lensFov(c[3]); cam.position.set(...c[1]); cam.lookAt(...c[2]); cam.updateProjectionMatrix();
}
function poseT6(f) {
  car.position.set(1.5 + 0.009 * f * f, 0, 3.2); car.visible = f < 45;
  poseSakai6(f); poseMara6(f); poseSakai6(f);
}
function planLabels6() {
  leader('MARA waits in the doorway', [-5.6, -14.6], [DOOR6.x, DOOR6.z], 0.9);
  leader('her run (yellow), round the crates', [-5.4, -12.9], [WAY6.x, WAY6.z], 0.9, '#fff27a');
  leader('the bag spills', [-5.6, -10.9], [-1.47, -11.35], 0.9);
  leader('she kneels at his head', [-5.6, -9.0], [KNEEL6.x, KNEEL6.z], 0.9);
  leader('MR SAKAI on his back, head west', [5.6, -11.9], [0.1, -10.1], 0.9);
  leader('S3-S6: close-ups between them', [5.6, -10.3], [-0.55, -10.35], 0.9, '#ffb37a');
  label('N (north is up)', -4.6, 2.2, -15.8, 0.9, '#ffffff', 'rgba(190,60,60,0.9)');
  label('road: the sedan has gone', 2.0, 2.2, -6.3, 0.9);
  T6CAMS.slice(0, 2).forEach(([, p, t], i) => {
    const g = new THREE.Mesh(new THREE.BoxGeometry(0.45, 0.45, 0.65), new THREE.MeshBasicMaterial({ color: 0xff8a3d, depthTest: false }));
    g.position.set(p[0], 1.4, p[2]); g.lookAt(t[0], 1.4, t[2]); g.renderOrder = 6; labels.add(g);
    label(`S${i + 1} camera`, p[0] + 1.6, 2.3, p[2] + 0.1, 0.7, '#ffb37a');
  });
  ribbon(DOOR6, WAY6, 0.1, 0xfff27a, 0.05); ribbon(WAY6, KNEEL6, 0.1, 0xfff27a, 0.05);
}

// ---------------------------------------------------------------- jobs
const labels = new THREE.Group(); annot.add(labels);
const film = (on) => { scene.fog = on ? new THREE.Fog(BG, 22, 80) : null; renderer.localClippingEnabled = !on; CLIP.constant = on ? 1000 : 2.3; annot.visible = !on; };
const withLabels = (fn) => { for (const c of [...annot.children]) if (c.isSprite || (c.isLine && c.material.color.getHex() === 0xd8dadd)) annot.remove(c); fn(); };
const SHOTS = {
  cu: () => { film(true); cam.fov = lensFov(CU_LENS); cam.position.copy(CU_POS); cam.lookAt(CU_TARGET); },
  plan: () => { film(false); withLabels(planLabels); cam.fov = lensFov(35); cam.position.set(-0.5, 36, -5.0); cam.up.set(0, 0, -1); cam.lookAt(-0.5, 0, -5.0); },
  t6: () => { film(true); seq6(true); camT6(0); },
  plan6: () => { film(false); seq6(true); annot24.forEach((o) => { o.visible = false; }); withLabels(planLabels6); cam.fov = lensFov(28); cam.position.set(-0.3, 17, -11.0); cam.up.set(0, 0, -1); cam.lookAt(-0.3, 0, -11.0); },
  oblique: () => { film(false); withLabels(obliqueLabels); cam.fov = lensFov(28); cam.position.set(5.8, 6.4, -8.0); cam.lookAt(-1.3, 0.7, -10.6); },
};
let shot = 'cu', t6on = false;
function seq6(on) { t6on = on; T6.visible = on; sakai.root.visible = mara.root.visible = !on; }
window.GB = {
  ready: false,
  setShot(name) { shot = name; cam.up.set(0, 1, 0); seq6(false); for (const c of [...labels.children]) labels.remove(c); SHOTS[name](); cam.updateProjectionMatrix(); },
  frame(f) {
    if (t6on) { poseT6(f); if (shot === 't6') camT6(f); } else poseSakai(f);
    renderer.render(scene, cam); return renderer.domElement.toDataURL('image/png');
  },
  pos6(f) {
    seq6(true); poseT6(f); const w = (o, x = 0, y = 0, z = 0) => new THREE.Vector3(x, y, z).applyMatrix4(o.matrixWorld).toArray().map((v) => +v.toFixed(3));
    return { sakaiHead: w(sakai6.head, 0, 0.118, 0), sakaiFaceFwd: w(sakai6.head, 0, 0.118, 0.5), maraHead: w(mara6.head, 0, 0.118, 0), maraFaceFwd: w(mara6.head, 0, 0.118, 0.5),
      sakaiHandL: w(sakai6.wristL, 0, -0.07, 0), maraHandL: w(mara6.wristL, 0, -0.07, 0), maraHandR: w(mara6.wristR, 0, -0.07, 0), maraHips: w(mara6.hips), sakaiChest: w(sakai6.spine, 0, 0.3, 0) };
  },
  cams6: () => T6CAMS.map(([f, , , mm, name]) => ({ f, mm, name })),
  info: () => ({ CU_POS: CU_POS.toArray(), CU_TARGET: CU_TARGET.toArray(), START: START.toArray(), MARK: MARK.toArray(), heading: HEADING }),
};
annotate();
const annot24 = [...annot.children];                                    // b24-b25's own marks, hidden on the T6 plan
for (const o of scene.children) if (o !== annot && o !== sakai.root && o !== mara.root && o !== T6)
  o.traverse((m) => { if (m.material && !m.material.clippingPlanes?.length) m.material.clippingPlanes = [CLIP]; });
GB.setShot('cu');
GB.ready = true;
