// Grey-box set: Vera's Run — Station Avenue, Signalised Crossing, Viaduct Road & The Hive Link
// Scenes: nw_song_bad-guy_07..47 (s73 run, s74 confrontation under the tracks, s75 quiet coda).
// Coordinates: x = east, z = south, y = up, in metres. Road asphalt y = 0.00, sidewalks y = 0.14,
// Hotel lobby/threshold y = 0.42 (matching hotel.js's two 0.14 m stone steps & +0.14 m kerb).
//
// FOUR LOCKED SPATIAL RULES (reconciling loc-the-route.jpg, loc-hotel.jpg, hive-service-road-plan.jpg,
// hive-exterior-night.jpg, and s73-s75 / vera_run_new stills — ~91 m continuous route):
//   1. Hotel exit -> east along Station Avenue (links directly to hotel.js):
//      Station Hotel sits on the north side (z = -8.8) with D_STREET at x = +4.0, 2 stone steps &
//      3-panel amber marquee canopy. Vera exits SOUTH, turns EAST (+x) with warm amber stone facades
//      on her LEFT (north) and cool cyan-teal offices on her RIGHT (south), running straight toward
//      the perpendicular N-S elevated steel railway viaduct (x = 62..71) — locks 69-vera-runs & 73-05.
//   2. Mid-block landmarks & 4-way signalised crossing (x = 50..60.5):
//      Mid-block north side holds the narrow dark gap with lone glowing vending machine VM-1 (x = 30.5,
//      loc-the-route panel 2; breath-catch shutters nearby at x = 26-29) and the NW-corner appliance shop
//      with a static-glowing CRT TV in the window (x = 47.0, 75-05). At Viaduct Street (x = 50..60.5),
//      Vera crosses the north zebra on RED (73-13), turns RIGHT (south) toward The Hive across the east
//      zebra, and loses her RIGHT red heel in the SE kerb puddle (59.9, +6.0 — 73-15 / 75-01).
//      (Connected blocks south of Station Ave & exact block lengths are invented to bridge stills cleanly.)
//   3. Viaduct Road confrontation & 180-degree line (x = 58.6):
//      Running south (+z) along Viaduct Road (viaduct shutters on her LEFT/east at x = 62.0; teal-and-white
//      striped awning shop opposite west at z = 19..28 — locks 74-01 & 75-04), Vera passes the twin cream
//      vending machines (VM-2/3, z = 20.5 & 21.75) + narrow green shutter and stops at z = 22.8.
//      Jack walks NORTH from The Hive and stops 20 m south at z = 42.8 by the dark striped awnings.
//      Every s74 camera (V8-V11) stays WEST of x = 58.6: Vera is ALWAYS screen LEFT (bare right foot
//      toward camera), Jack is ALWAYS screen RIGHT. A recessed Kurose vacant lot (x = 38..47.5, z = 29..47)
//      gives V9/V10 genuine unobstructed physical space for the 20 m & two-small-figures wides.
//   4. Direct south link to The Hive & s70 service road (z = 48..88):
//      Closed garages with the glowing red 8:52 clock sign (z = 54) bridge the confrontation to The Hive's
//      7-storey tower (x = 34..49.5, z = 64..86), its lit steel back door & dumpster (x = 49.5, z = 72-76),
//      and the open viaduct pillars (z = 58..92) — matching hive-service-road-plan.jpg. The Hive's south
//      face shows Kaneko's shuttered noodle shop (75-03) and the KUROSE DEVELOPMENT hoarding.
//
// Jobs (window.GB.setShot):
//   'stills' — 24 frames: V1-V12 rain-run (0..11, RED signal) + V1-V12 coda-after (12..23, GREEN signal).
//   'plan'   — top-down orthographic district plan, north UP (no baked text; run-sheets.py adds labels).
//   'block'  — 6 key route blocking stages with cast & paths/notes in GB.meta().
//   'over'   — 3 elevated 3D aerial views (0 = full route SW, 1 = crossing/viaduct NW, 2 = reverse SE).
//   'shots'  — 8 staged 3D verification frames with faceless scale mannequins (no noses or eyes).
import * as THREE from 'three';

const Q = new URLSearchParams(location.search);
const W = +(Q.get('w') || 1280), H = +(Q.get('h') || 720);
const renderer = new THREE.WebGLRenderer({ antialias: true, preserveDrawingBuffer: true });
renderer.setPixelRatio(1);
renderer.setSize(W, H);
renderer.shadowMap.enabled = true;
renderer.shadowMap.type = THREE.PCFShadowMap;
document.body.appendChild(renderer.domElement);

const scene = new THREE.Scene();
scene.background = new THREE.Color(0x060b10);
scene.fog = new THREE.FogExp2(0x070d14, 0.0068);

// Deterministic PRNG
let seed = 730741;
const rnd = () => { seed = (seed * 1664525 + 1013904223) >>> 0; return seed / 4294967296; };

// ---------------------------------------------------------------- key coordinates
const Y_ROAD = 0.00;
const Y_WALK = 0.14;
const Y_HOTEL = 0.42;

// Station Avenue (E-W around z = 0)
const AVE_Z0 = -5.5, AVE_Z1 = 5.5;         // 11.0 m asphalt roadway
const AVE_W0 = -8.8, AVE_W1 = 8.8;         // building frontlines (3.3 m sidewalks)
const HOTEL_DOOR_X = 4.0;                  // D_STREET center (matches hotel.js)
const HOTEL_X0 = -10.0, HOTEL_X1 = 8.0;

// Viaduct Road (N-S, west of viaduct)
const VRD_X0 = 50.0, VRD_X1 = 60.5;        // 10.5 m asphalt roadway
const VRD_WL = 47.5;                       // west building line (2.5 m sidewalk)
const VIA_X0 = 62.0, VIA_X1 = 71.0;        // 9.0 m wide double-track viaduct (1.5 m east apron)
const VIA_DECK_Y0 = 4.65, VIA_DECK_Y1 = 6.25;
const RAIL_Y = 6.28;

// Landmark coordinates
const VM1_POS = [30.5, Y_WALK, -10.6];     // lone vending machine in dark north gap
const SHOE_POS = [59.95, 0.02, 5.95];      // single right red heel in SE kerb puddle
const VM2_Z = 20.55, VM3_Z = 21.80;        // twin glowing cream vending machines under viaduct
const LINE_X = 58.6;                       // 180-degree confrontation line (cameras stay WEST)

// Visibility groups (wild-wall cutaways for aerials & viewer)
const westBlocks = new THREE.Group();
const southBlocks = new THREE.Group();
const northBlocks = new THREE.Group();
const farBlocks = new THREE.Group();
const catenaryGrp = new THREE.Group();
const rainGrp = new THREE.Group();
scene.add(westBlocks, southBlocks, northBlocks, farBlocks, catenaryGrp, rainGrp);

// ---------------------------------------------------------------- primitive helpers
const matCache = new Map();
const mat = (hex, opts = {}) => {
  const key = hex + JSON.stringify(opts);
  if (matCache.has(key)) return matCache.get(key);
  const m = new THREE.MeshLambertMaterial({ color: hex, ...opts });
  matCache.set(key, m);
  return m;
};
const glow = (hex, opts = {}) => new THREE.MeshBasicMaterial({ color: hex, ...opts });

function toMat(m) {
  if (Array.isArray(m)) return m.map((e) => (typeof e === 'number' ? mat(e) : e));
  return typeof m === 'number' ? mat(m) : m;
}
function box(w, h, d, x, y, z, m, { cast = false, recv = true, parent = scene, ry = 0, rx = 0, rz = 0 } = {}) {
  const o = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), toMat(m));
  o.position.set(x, y, z);
  o.rotation.set(rx, ry, rz);
  o.castShadow = cast;
  o.receiveShadow = recv;
  parent.add(o);
  return o;
}
function slab(x0, x1, y0, y1, z0, z1, m, opts = {}) {
  return box(x1 - x0, y1 - y0, z1 - z0, (x0 + x1) / 2, (y0 + y1) / 2, (z0 + z1) / 2, m, opts);
}
function cyl(rt, rb, h, x, y, z, m, { seg = 10, cast = false, parent = scene, rx = 0, rz = 0 } = {}) {
  const o = new THREE.Mesh(new THREE.CylinderGeometry(rt, rb, h, seg), toMat(m));
  o.position.set(x, y, z);
  o.rotation.set(rx, 0, rz);
  o.castShadow = cast;
  o.receiveShadow = true;
  parent.add(o);
  return o;
}
function plane(w, h, m, x, y, z, rx = 0, ry = 0, parent = scene) {
  const o = new THREE.Mesh(new THREE.PlaneGeometry(w, h), toMat(m));
  o.position.set(x, y, z);
  o.rotation.order = 'YXZ';
  o.rotation.set(rx, ry, 0);
  parent.add(o);
  return o;
}
function makeTex(w, h, drawFn, { rx = 1, ry = 1 } = {}) {
  const c = document.createElement('canvas');
  c.width = w; c.height = h;
  const g = c.getContext('2d');
  drawFn(g, w, h);
  const t = new THREE.CanvasTexture(c);
  t.colorSpace = THREE.SRGBColorSpace;
  if (rx !== 1 || ry !== 1) { t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(rx, ry); }
  return t;
}

// Procedural Kaneko kanji (金子) for The Hive shuttered noodle shop (no CJK system font needed)
const KANEKO = {
  '金': [[[0.50,0.08],[0.14,0.40]], [[0.50,0.08],[0.86,0.40]], [[0.28,0.40],[0.72,0.40]], [[0.20,0.58],[0.80,0.58]], [[0.50,0.40],[0.50,0.90]], [[0.28,0.68],[0.36,0.82]], [[0.72,0.68],[0.64,0.82]], [[0.14,0.90],[0.86,0.90]]],
  '子': [[[0.22,0.16],[0.78,0.16],[0.52,0.38]], [[0.52,0.38],[0.52,0.88],[0.38,0.82]], [[0.12,0.54],[0.88,0.54]]],
};
function drawGlyph(g, ch, cx, cy, sz, col, lw) {
  const st = KANEKO[ch]; if (!st) return;
  g.strokeStyle = col; g.lineWidth = lw; g.lineCap = 'round'; g.lineJoin = 'round';
  for (const pts of st) {
    g.beginPath();
    pts.forEach(([u, v], i) => {
      const px = cx + (u - 0.5) * sz, py = cy + (v - 0.5) * sz;
      if (i === 0) g.moveTo(px, py); else g.lineTo(px, py);
    });
    g.stroke();
  }
}

// ---------------------------------------------------------------- procedural canvas textures
const asphaltTex = makeTex(256, 256, (g, w, h) => {
  g.fillStyle = '#14191e'; g.fillRect(0, 0, w, h);
  for (let i = 0; i < 4200; i++) {
    const v = 16 + Math.floor(rnd() * 24);
    g.fillStyle = `rgb(${v},${v + 5},${v + 9})`;
    g.fillRect(rnd() * w, rnd() * h, 1 + rnd() * 2, 1 + rnd() * 2);
  }
  // wet rain sheen streaks
  g.fillStyle = 'rgba(72,108,128,0.09)';
  for (let i = 0; i < 24; i++) g.fillRect(rnd() * w, rnd() * h, 18 + rnd() * 44, 2 + rnd() * 4);
}, { rx: 14, ry: 14 });
const roadMat = new THREE.MeshLambertMaterial({ map: asphaltTex });

const walkTex = makeTex(128, 128, (g, w, h) => {
  g.fillStyle = '#252d33'; g.fillRect(0, 0, w, h);
  g.strokeStyle = '#181e22'; g.lineWidth = 2;
  for (let i = 0; i <= 128; i += 32) { g.beginPath(); g.moveTo(i, 0); g.lineTo(i, 128); g.moveTo(0, i); g.lineTo(128, i); g.stroke(); }
  for (let i = 0; i < 500; i++) { g.fillStyle = `rgba(120,145,155,${0.03 + rnd() * 0.05})`; g.fillRect(rnd() * w, rnd() * h, 2, 2); }
}, { rx: 22, ry: 22 });
const walkMat = new THREE.MeshLambertMaterial({ map: walkTex });

const stoneTex = makeTex(256, 256, (g, w, h) => {
  g.fillStyle = '#404543'; g.fillRect(0, 0, w, h);
  const rh = 32;
  for (let r = 0; r < h / rh; r++) {
    const off = (r % 2) * 32;
    for (let x = -32; x < w; x += 64) {
      const dv = Math.floor((rnd() - 0.5) * 14);
      g.fillStyle = `rgb(${62 + dv},${66 + dv},${64 + dv})`;
      g.fillRect(x + off + 2, r * rh + 2, 60, rh - 4);
    }
  }
}, { rx: 3, ry: 2 });
const stoneMat = new THREE.MeshLambertMaterial({ map: stoneTex });

const officeTex = makeTex(256, 256, (g, w, h) => {
  g.fillStyle = '#1e272e'; g.fillRect(0, 0, w, h);
  for (let r = 0; r < 6; r++) {
    for (let c = 0; c < 5; c++) {
      const lit = rnd() > 0.84;
      g.fillStyle = lit ? (rnd() > 0.45 ? '#6d838e' : '#8b7e5e') : '#12181d';
      g.fillRect(10 + c * 49, 10 + r * 41, 34, 24);
      g.strokeStyle = '#2d3942'; g.lineWidth = 2; g.strokeRect(10 + c * 49, 10 + r * 41, 34, 24);
    }
  }
}, { rx: 2, ry: 2 });
const officeMat = new THREE.MeshLambertMaterial({ map: officeTex });

const makeShutter = (baseHex, lineHex) => new THREE.MeshLambertMaterial({
  map: makeTex(128, 128, (g, w, h) => {
    g.fillStyle = baseHex; g.fillRect(0, 0, w, h);
    for (let y = 0; y < h; y += 5) {
      g.fillStyle = lineHex; g.fillRect(0, y, w, 2);
      g.fillStyle = 'rgba(255,255,255,0.06)'; g.fillRect(0, y + 2, w, 1);
    }
    // subtle rain grime gradient
    const gr = g.createLinearGradient(0, 0, 0, h);
    gr.addColorStop(0, 'rgba(0,0,0,0.28)'); gr.addColorStop(0.5, 'rgba(0,0,0,0)'); gr.addColorStop(1, 'rgba(0,0,0,0.34)');
    g.fillStyle = gr; g.fillRect(0, 0, w, h);
  }),
});
const shutterPale = makeShutter('#7e8482', '#525856');
const shutterDark = makeShutter('#42484a', '#262b2d');
const shutterGreen = makeShutter('#4c6056', '#313f38');

const makeAwning = (c1, c2) => new THREE.MeshLambertMaterial({
  map: makeTex(128, 64, (g, w, h) => {
    for (let x = 0; x < w; x += 16) {
      g.fillStyle = (x / 16) % 2 === 0 ? c1 : c2;
      g.fillRect(x, 0, 16, h);
    }
    const gr = g.createLinearGradient(0, 0, 0, h);
    gr.addColorStop(0, 'rgba(0,0,0,0.3)'); gr.addColorStop(1, 'rgba(0,0,0,0.08)');
    g.fillStyle = gr; g.fillRect(0, 0, w, h);
  }, { rx: 2, ry: 1 }),
  side: THREE.DoubleSide,
});
const awningDark = makeAwning('#23292c', '#4b504e');
const awningTeal = makeAwning('#2a5c5e', '#b6c4c0'); // opposite west shop in 74-01 / 75-04!

const rivetTex = makeTex(256, 64, (g, w, h) => {
  g.fillStyle = '#384145'; g.fillRect(0, 0, w, h);
  g.fillStyle = '#252c2f'; g.fillRect(0, 0, w, 7); g.fillRect(0, h - 7, w, 7);
  g.fillStyle = '#4e585c';
  for (let x = 0; x < w; x += 32) {
    g.fillRect(x, 6, 4, h - 12);
    for (let y = 12; y < h - 8; y += 10) g.fillRect(x + 6, y, 2, 2);
  }
}, { rx: 6, ry: 1 });
const girderMat = new THREE.MeshLambertMaterial({ map: rivetTex });

const vendingTex = makeTex(128, 224, (g, w, h) => {
  g.fillStyle = '#d4ccb8'; g.fillRect(0, 0, w, h);
  g.strokeStyle = '#6c685e'; g.lineWidth = 3; g.strokeRect(2, 2, w - 4, h - 4);
  // glowing display window
  g.fillStyle = '#eef8ff'; g.fillRect(12, 16, w - 24, 96);
  const cols = ['#2c84d6', '#3ca862', '#e05844', '#e8b63a', '#44b8c8', '#d4d8dc', '#8e5cc4', '#e68838'];
  for (let r = 0; r < 3; r++) {
    g.fillStyle = '#b4c4cc'; g.fillRect(14, 42 + r * 30, w - 28, 4);
    for (let c = 0; c < 8; c++) {
      g.fillStyle = cols[(r * 3 + c * 2) % cols.length];
      g.fillRect(17 + c * 12, 24 + r * 30, 8, 17);
    }
  }
  // selection panel & pickup flap
  g.fillStyle = '#22282c'; g.fillRect(78, 124, 34, 26);
  g.fillStyle = '#e8f2f6'; g.fillRect(16, 124, 48, 30);
  g.fillStyle = '#1b2024'; g.fillRect(16, 168, w - 32, 34);
  g.strokeStyle = '#8b8578'; g.lineWidth = 2; g.strokeRect(16, 168, w - 32, 34);
});
const vendingFaceMat = new THREE.MeshBasicMaterial({ map: vendingTex });

const tvStaticTex = makeTex(128, 96, (g, w, h) => {
  for (let y = 0; y < h; y += 2) {
    for (let x = 0; x < w; x += 2) {
      const v = 90 + Math.floor(rnd() * 160);
      g.fillStyle = `rgb(${v - 20},${v},${Math.min(255, v + 22)})`;
      g.fillRect(x, y, 2, 2);
    }
  }
});
const tvStaticMat = new THREE.MeshBasicMaterial({ map: tvStaticTex });

const hiveTex = makeTex(256, 384, (g, w, h) => {
  g.fillStyle = '#2d3233'; g.fillRect(0, 0, w, h);
  for (let r = 0; r < 7; r++) {
    const y = 12 + r * 52;
    g.fillStyle = '#222627'; g.fillRect(0, y + 36, w, 6); // balcony slab
    for (let c = 0; c < 4; c++) {
      const x = 14 + c * 58;
      const lit = (r === 2 && c === 2) || (r === 4 && c === 1) || (r === 5 && c === 2) || (r === 1 && c === 0) || rnd() > 0.78;
      g.fillStyle = lit ? (rnd() > 0.3 ? '#d89e52' : '#96a8b2') : '#121618';
      g.fillRect(x, y, 42, 30);
      g.strokeStyle = '#3b4244'; g.lineWidth = 2; g.strokeRect(x, y, 42, 30);
    }
  }
});
const hiveMat = new THREE.MeshBasicMaterial({ map: hiveTex });

const kuroseTex = makeTex(512, 224, (g, w, h) => {
  g.fillStyle = '#c8d0d0'; g.fillRect(0, 0, w, h);
  g.strokeStyle = '#40484c'; g.lineWidth = 6; g.strokeRect(4, 4, w - 8, h - 8);
  g.fillStyle = '#141a1e';
  g.font = 'bold 34px sans-serif'; g.fillText('KUROSE', 36, 98);
  g.font = 'bold 26px sans-serif'; g.fillText('DEVELOPMENT', 36, 134);
  // twin tower graphic
  g.fillStyle = '#6c7c82';
  g.fillRect(310, 48, 52, 136); g.fillRect(386, 30, 56, 154);
  g.strokeStyle = '#d8e2e4'; g.lineWidth = 2;
  for (let y = 50; y < 180; y += 14) {
    g.beginPath(); g.moveTo(314, y); g.lineTo(358, y); g.moveTo(390, y); g.lineTo(438, y); g.stroke();
  }
});

const clock852Tex = makeTex(192, 80, (g, w, h) => {
  g.fillStyle = '#180c0c'; g.fillRect(0, 0, w, h);
  g.strokeStyle = '#662424'; g.lineWidth = 5; g.strokeRect(3, 3, w - 6, h - 6);
  g.fillStyle = '#ff4438'; g.font = 'bold 50px monospace'; g.textAlign = 'center'; g.textBaseline = 'middle';
  g.fillText('8:52', w / 2, h / 2 + 2);
});

const kanekoSignTex = makeTex(256, 96, (g, w, h) => {
  g.fillStyle = '#6e5c44'; g.fillRect(0, 0, w, h);
  g.strokeStyle = '#2d2418'; g.lineWidth = 5; g.strokeRect(4, 4, w - 8, h - 8);
  drawGlyph(g, '金', 58, 48, 52, '#1c150e', 6);
  drawGlyph(g, '子', 198, 48, 52, '#1c150e', 6);
  // noodle bowl icon center
  g.fillStyle = '#1c150e';
  g.beginPath(); g.arc(128, 54, 24, 0, Math.PI); g.fill();
  g.fillRect(114, 76, 28, 6);
  g.strokeStyle = '#1c150e'; g.lineWidth = 3;
  for (const dx of [-8, 0, 8]) { g.beginPath(); g.moveTo(128 + dx, 48); g.lineTo(128 + dx, 24); g.stroke(); }
});

const konbiniMat = new THREE.MeshBasicMaterial({
  map: makeTex(256, 128, (g, w, h) => {
    g.fillStyle = '#18242a'; g.fillRect(0, 0, w, h);
    // warm interior shelves behind glass
    g.fillStyle = '#6c5a3e'; g.fillRect(10, 38, w - 20, h - 46);
    g.fillStyle = '#b49462';
    for (let y = 52; y < h - 14; y += 20) g.fillRect(14, y, w - 28, 7);
    // glass mullions
    g.fillStyle = '#1a2226';
    for (let x = 0; x <= w; x += 64) g.fillRect(x - 3, 34, 6, h - 34);
    g.fillRect(0, 34, w, 6); g.fillRect(0, h - 8, w, 8);
    // muted convenience-store fascia stripe
    g.fillStyle = '#24584c'; g.fillRect(0, 0, w, 14);
    g.fillStyle = '#c8d2ce'; g.fillRect(0, 14, w, 12);
    g.fillStyle = '#b85c2e'; g.fillRect(0, 26, w, 8);
  }),
});

const makePedIcon = (onCol, walk) => new THREE.MeshBasicMaterial({
  map: makeTex(64, 64, (g) => {
    const gr = g.createRadialGradient(32, 32, 4, 32, 32, 32);
    gr.addColorStop(0, onCol + '55');
    gr.addColorStop(1, '#080c0e');
    g.fillStyle = gr; g.fillRect(0, 0, 64, 64);
    g.fillStyle = onCol; g.strokeStyle = onCol; g.lineWidth = 6; g.lineCap = 'round';
    g.beginPath(); g.arc(32, 16, 7, 0, Math.PI * 2); g.fill();
    g.fillRect(25, 25, 14, 17);
    if (!walk) {
      g.beginPath(); g.moveTo(20, 27); g.lineTo(20, 42); g.moveTo(44, 27); g.lineTo(44, 42);
      g.moveTo(27, 42); g.lineTo(27, 57); g.moveTo(37, 42); g.lineTo(37, 57); g.stroke();
    } else {
      g.beginPath(); g.moveTo(25, 28); g.lineTo(16, 40); g.moveTo(39, 28); g.lineTo(48, 38);
      g.moveTo(28, 42); g.lineTo(18, 57); g.moveTo(36, 42); g.lineTo(46, 56); g.stroke();
    }
  }),
});
const pedRedOn = makePedIcon('#ff2c24', false);
const pedGreenOn = makePedIcon('#20f088', true);
const pedOff = glow(0x14181a);

const trainTex = makeTex(512, 128, (g, w, h) => {
  g.fillStyle = '#5c666a'; g.fillRect(0, 0, w, h);
  g.fillStyle = '#3a4246'; g.fillRect(0, 0, w, 14); g.fillRect(0, h - 18, w, 18);
  g.fillStyle = '#8b4238'; g.fillRect(0, h - 30, w, 6); // subtle commuter line stripe
  for (let i = 0; i < 4; i++) {
    const bx = 12 + i * 124;
    // double doors
    g.fillStyle = '#485256'; g.fillRect(bx, 18, 38, 92);
    g.fillStyle = '#f6dc9c'; g.fillRect(bx + 4, 28, 12, 34); g.fillRect(bx + 22, 28, 12, 34);
    // wide passenger window
    g.fillStyle = '#ffe6a8'; g.fillRect(bx + 46, 26, 70, 38);
    g.strokeStyle = '#2d3438'; g.lineWidth = 3; g.strokeRect(bx + 46, 26, 70, 38);
    // tiny seated passenger silhouettes (nobody looks down)
    g.fillStyle = '#3a3428';
    for (const px of [58, 80, 102]) {
      if (rnd() > 0.22) {
        g.beginPath(); g.arc(bx + px, 47, 5, 0, Math.PI * 2); g.fill();
        g.fillRect(bx + px - 6, 52, 12, 12);
      }
    }
  }
});
const trainSideMat = new THREE.MeshBasicMaterial({ map: trainTex });

// ---------------------------------------------------------------- ground, sidewalks, crossings
slab(-32, 118, -0.4, Y_ROAD, -44, 118, roadMat);

// Sidewalk blocks
const addWalk = (x0, x1, z0, z1) => {
  slab(x0, x1, Y_ROAD, Y_WALK, z0, z1, walkMat);
  // subtle crisp granite kerb edge
  const km = 0x3b4850;
  slab(x0, x1, Y_ROAD, Y_WALK + 0.008, z1 - 0.18, z1, km);
  slab(x0, x1, Y_ROAD, Y_WALK + 0.008, z0, z0 + 0.18, km);
  slab(x0, x0 + 0.18, Y_ROAD, Y_WALK + 0.008, z0, z1, km);
  slab(x1 - 0.18, x1, Y_ROAD, Y_WALK + 0.008, z0, z1, km);
};
addWalk(-11.8, 50.0, -34.0, AVE_Z0);     // NW block sidewalk (Hotel + TV shop)
addWalk(-11.8, 50.0, AVE_Z1, 88.0);      // SW block sidewalk (south offices + Viaduct Rd west + Hive)
addWalk(-32.0, -21.0, -34.0, AVE_Z0);    // far W block N
addWalk(-32.0, -21.0, AVE_Z1, 24.0);     // far W block S
addWalk(VRD_X1, 118.0, -34.0, AVE_Z0);   // NE apron under viaduct & east continuation
addWalk(VRD_X1, 118.0, AVE_Z1, 98.0);    // SE apron under viaduct & east continuation
addWalk(-11.8, 50.0, 94.0, 114.0);       // south of Hive passage

// Dashed road centerlines
const lineMat = 0x4b5860;
for (let x = -18; x < 48; x += 4.2) slab(x, x + 2.1, 0.002, 0.012, -0.09, 0.09, lineMat);
for (let x = 66; x < 110; x += 4.2) slab(x, x + 2.1, 0.002, 0.012, -0.09, 0.09, lineMat);
for (let z = -30; z < -10; z += 4.2) slab(55.16, 55.34, 0.002, 0.012, z, z + 2.1, lineMat);
for (let z = 10; z < 90; z += 4.2) slab(55.16, 55.34, 0.002, 0.012, z, z + 2.1, lineMat);

// Wet road reflection ribbons (subtle painterly amber/teal pools matching 73-05 & 75-05)
const addSheen = (x0, x1, z0, z1, hex, op = 0.22) => {
  const m = new THREE.MeshBasicMaterial({ color: hex, transparent: true, opacity: op, depthWrite: false });
  plane(x1 - x0, z1 - z0, m, (x0 + x1) / 2, 0.008, (z0 + z1) / 2, -Math.PI / 2, 0);
};
addSheen(-2, 48, -5.0, -1.6, 0xc87c2c, 0.20);   // warm amber north-side avenue shimmer
addSheen(-2, 48, 1.4, 5.0, 0x26b4b8, 0.18);     // cool cyan south-side avenue shimmer
addSheen(66, 98, -4.4, -1.4, 0xc87c2c, 0.14);
addSheen(66, 98, 1.4, 4.4, 0x26b4b8, 0.14);
addSheen(58.4, 60.4, 4.8, 7.6, 0xd48e42, 0.22); // shoe puddle shimmer
addSheen(57.2, 60.4, 19.6, 22.8, 0x8cd8f0, 0.28); // twin vending machine blue-white glow
addSheen(55.5, 59.8, 28.0, 44.0, 0x6b92a4, 0.14); // confrontation wet asphalt sheen
addSheen(49.5, 54.0, 74.0, 78.5, 0xd88c3a, 0.20); // Hive back-door warm lamp pool

// Zebra crossings (4-way signalised intersection at Station Ave x Viaduct Rd + Hotel start zebra)
const zebraMat = 0xc6cdd0;
function zebraEW(x0, x1, zc, len = 3.2) {
  for (let z = zc - len / 2 + 0.22; z <= zc + len / 2 - 0.22; z += 0.72) slab(x0, x1, 0.005, 0.018, z - 0.20, z + 0.20, zebraMat);
}
function zebraNS(xc, z0, z1, len = 3.2) {
  for (let x = xc - len / 2 + 0.22; x <= xc + len / 2 - 0.22; x += 0.72) slab(x - 0.20, x + 0.20, 0.005, 0.018, z0, z1, zebraMat);
}
zebraEW(VRD_X0 + 0.4, VRD_X1 - 0.4, -7.2, 3.0);  // NORTH crossing (Vera dashes E on RED!)
zebraEW(VRD_X0 + 0.4, VRD_X1 - 0.4, 7.2, 3.0);   // SOUTH crossing
zebraNS(58.6, AVE_Z0 + 0.4, AVE_Z1 - 0.4, 3.0);  // EAST crossing (shoe lost at SE kerb!)
zebraNS(48.0, AVE_Z0 + 0.4, AVE_Z1 - 0.4, 3.0);  // WEST crossing (by TV static shop)
zebraNS(24.0, AVE_Z0 + 0.4, AVE_Z1 - 0.4, 2.8);  // mid-avenue crossing (matching 73-05 foreground!)

// Yellow tactile paving strips at NE/SE/NW/SW crossing corners
for (const [x0, x1, z0, z1] of [
  [48.8, 49.7, -8.3, -6.0], [60.7, 61.5, -8.3, -6.0],
  [60.7, 61.5, 4.6, 8.2], [48.8, 49.7, 5.8, 8.2],
]) slab(x0, x1, Y_WALK, Y_WALK + 0.015, z0, z1, 0x9c862c);

// ---------------------------------------------------------------- buildings: NORTH of Station Ave
const roofSlabMat = mat(0x283138);
function building(x0, x1, z0, z1, h, m, parent = northBlocks) {
  const side = toMat(m);
  const mats = [side, side, roofSlabMat, roofSlabMat, side, side];
  const o = slab(x0, x1, Y_WALK, Y_WALK + h, z0, z1, mats, { cast: true, parent });
  // thin parapet rim so roofs read cleanly in aerial & plan views
  const p = 0.28, ph = 0.36, yt = Y_WALK + h, pm = 0x3b464e;
  slab(x0, x1, yt, yt + ph, z0, z0 + p, pm, { parent });
  slab(x0, x1, yt, yt + ph, z1 - p, z1, pm, { parent });
  slab(x0, x0 + p, yt, yt + ph, z0, z1, pm, { parent });
  slab(x1 - p, x1, yt, yt + ph, z0, z1, pm, { parent });
  return o;
}

// 1. OLD HOTEL BY THE STATION (links directly to hotel.js: 18 m x 10.2 m, D_STREET at x = 4.0)
{
  const h = 15.5;
  building(HOTEL_X0, HOTEL_X1, -19.5, AVE_W0, h, stoneMat, northBlocks);
  // cornice band & rooftop parapet
  slab(HOTEL_X0 - 0.2, HOTEL_X1 + 0.2, Y_WALK + h, Y_WALK + h + 0.65, -19.7, AVE_W0 + 0.25, 0x2d3332, { parent: northBlocks });
  // 2 wet stone steps + threshold landing (matching hotel.js)
  slab(HOTEL_DOOR_X - 1.75, HOTEL_DOOR_X + 1.75, Y_WALK, Y_HOTEL, AVE_W0, AVE_W0 + 0.64, 0x4c5456, { parent: northBlocks });
  slab(HOTEL_DOOR_X - 1.75, HOTEL_DOOR_X + 1.75, Y_WALK, Y_WALK + 0.14, AVE_W0 + 0.64, AVE_W0 + 0.98, 0x4c5456, { parent: northBlocks });
  // glowing warm brass-glass lobby entry & flanking palms
  const brass = 0x9a7d3e;
  box(2.8, 2.75, 0.16, HOTEL_DOOR_X, Y_HOTEL + 1.38, AVE_W0 + 0.02, brass, { parent: northBlocks });
  const hotelGlowMat = glow(0xf2b962);
  plane(2.4, 2.55, hotelGlowMat, HOTEL_DOOR_X, Y_HOTEL + 1.38, AVE_W0 + 0.12, 0, 0, northBlocks);
  for (const sx of [-1.85, 1.85]) {
    box(0.85, 1.9, 0.08, HOTEL_DOOR_X + sx, Y_HOTEL + 1.25, AVE_W0 + 0.04, glow(0x886432), { parent: northBlocks });
    cyl(0.24, 0.18, 0.45, HOTEL_DOOR_X + sx * 0.82, Y_WALK + 0.22, AVE_W0 + 0.85, 0x2c3032, { parent: northBlocks });
    cyl(0.42, 0.12, 0.95, HOTEL_DOOR_X + sx * 0.82, Y_WALK + 0.92, AVE_W0 + 0.85, 0x1e382a, { parent: northBlocks });
  }
  // 3-panel projecting amber marquee canopy (matching loc-hotel.jpg)
  box(3.55, 0.26, 1.38, HOTEL_DOOR_X, Y_HOTEL + 2.98, AVE_W0 + 0.68, 0x2a2f30, { cast: true, parent: northBlocks });
  const canopyGlowMat = glow(0xffc96b);
  for (const px of [-1.05, 0, 1.05]) plane(0.95, 1.10, canopyGlowMat, HOTEL_DOOR_X + px, Y_HOTEL + 2.84, AVE_W0 + 0.68, Math.PI / 2, 0, northBlocks);
  // Hotel west-wall 3-bay lounge rain window (glowing warm amber, matches hotel.js)
  plane(4.6, 2.3, glow(0x8c6834), HOTEL_X0 - 0.04, Y_HOTEL + 1.55, -13.0, 0, -Math.PI / 2, northBlocks);
  // Save refs for lighting dimming in coda
  scene.userData.hotelGlowMat = hotelGlowMat;
  scene.userData.canopyGlowMat = canopyGlowMat;
}

// 2. Showa stone commercial block east of hotel (x = 8..29, dark slanted awnings + shutters — 73-03 / 73-05 left!)
{
  building(8.0, 29.0, -21.0, AVE_W0, 14.5, stoneMat, northBlocks);
  for (let x = 10.2; x <= 26.8; x += 3.8) {
    box(3.0, 2.9, 0.12, x, Y_WALK + 1.45, AVE_W0 + 0.04, shutterDark, { parent: northBlocks });
    plane(3.2, 1.15, awningDark, x, Y_WALK + 3.25, AVE_W0 + 0.50, -0.58, 0, northBlocks);
  }
  // small recessed brass door (echoing 73-03)
  box(1.5, 2.5, 0.08, 12.2, Y_WALK + 1.25, AVE_W0 + 0.06, glow(0x5a4628), { parent: northBlocks });
}

// 3. Narrow dark mid-block alley gap (x = 29.0..32.0) + LONE GLOWING VENDING MACHINE VM-1 (loc-the-route panel 2!)
{
  building(28.5, 32.5, -21.0, -14.0, 13.0, 0x161c20, northBlocks); // back wall of dark alley
  slab(29.0, 32.0, Y_WALK, Y_WALK + 0.015, -14.0, AVE_W0, 0x182026, { parent: northBlocks }); // wet dark alley floor
  // sheen pool inside alley
  const am = new THREE.MeshBasicMaterial({ color: 0x9ce2ff, transparent: true, opacity: 0.34, depthWrite: false });
  plane(2.4, 3.8, am, 30.5, Y_WALK + 0.02, -8.8, -Math.PI / 2, 0, northBlocks);
}

// 4. NW-corner Appliance / TV Shop (x = 32.0..47.5, AVE_W0 = -8.8) — STATIC CRT TV IN WINDOW (75-05!)
{
  building(32.0, VRD_WL, -21.0, AVE_W0, 13.5, stoneMat, northBlocks);
  for (let x = 34.4; x <= 42.0; x += 3.8) {
    box(3.0, 2.9, 0.12, x, Y_WALK + 1.45, AVE_W0 + 0.04, shutterDark, { parent: northBlocks });
    plane(3.2, 1.15, awningDark, x, Y_WALK + 3.25, AVE_W0 + 0.50, -0.58, 0, northBlocks);
  }
  // Display bay window on SE corner (visible on frame L of V7 looking E down Station Ave — 75-05!)
  const winX = 46.2, winZ = AVE_W0 + 0.08;
  box(2.5, 2.75, 0.28, winX, Y_WALK + 1.65, winZ, 0x1b2022, { parent: northBlocks });
  plane(2.25, 2.45, glow(0x10181d), winX, Y_WALK + 1.65, winZ + 0.15, 0, 0, northBlocks);
  // Subtle wood-mullion frame around corner window
  box(2.55, 0.14, 0.32, winX, Y_WALK + 3.04, winZ + 0.02, 0x3e3a34, { parent: northBlocks });
  box(0.14, 2.75, 0.32, winX - 1.22, Y_WALK + 1.65, winZ + 0.02, 0x3e3a34, { parent: northBlocks });
  box(0.14, 2.75, 0.32, winX + 1.22, Y_WALK + 1.65, winZ + 0.02, 0x3e3a34, { parent: northBlocks });
  // Old CRT TV glowing static inside corner window (angled slightly SW toward V7!)
  box(0.96, 0.85, 0.56, winX, Y_WALK + 0.82, winZ + 0.32, 0x2a2d2f, { parent: northBlocks }); // low plinth
  const tvGrp = new THREE.Group(); tvGrp.position.set(winX, Y_WALK + 1.60, winZ + 0.36); tvGrp.rotation.y = -0.52;
  box(0.92, 0.72, 0.50, 0, 0, 0, 0x1e2224, { parent: tvGrp }); // CRT cabinet (solid dark sides)
  plane(0.76, 0.56, tvStaticMat, 0, 0.02, 0.26, 0, 0, tvGrp); // single glowing static front screen facing SW toward V7
  northBlocks.add(tvGrp);
  // East-facing shuttered wall along Viaduct Rd
  for (let z = -11.5; z >= -18.5; z -= 3.8) box(0.12, 2.9, 3.0, VRD_WL + 0.04, Y_WALK + 1.45, z, shutterDark, { parent: northBlocks });
}

// ---------------------------------------------------------------- buildings: SOUTH of Station Ave & WEST of Viaduct Rd
// Invented connecting office blocks matching 73-05 right-hand side (cool cyan-teal stone)
building(-10.0, 14.0, AVE_W1, 24.0, 15.0, officeMat, southBlocks);
building(15.0, 38.0, AVE_W1, 24.0, 16.5, officeMat, southBlocks);
building(38.0, VRD_WL, AVE_W1, 18.0, 11.5, officeMat, southBlocks); // SW corner of intersection (with low sidewalk railings)

// Low black pedestrian guardrails on corners (matching 73-12 / 73-13)
function rail(x0, z0, x1, z1, parent = southBlocks) {
  const n = Math.max(2, Math.round(Math.hypot(x1 - x0, z1 - z0) / 1.8));
  for (let i = 0; i <= n; i++) {
    const t = i / n;
    cyl(0.04, 0.04, 0.85, x0 + (x1 - x0) * t, Y_WALK + 0.42, z0 + (z1 - z0) * t, 0x1e2428, { seg: 6, parent });
  }
  const mx = (x0 + x1) / 2, mz = (z0 + z1) / 2, len = Math.hypot(x1 - x0, z1 - z0), ang = Math.atan2(x1 - x0, z1 - z0);
  box(0.05, 0.05, len, mx, Y_WALK + 0.78, mz, 0x1e2428, { ry: ang, parent });
}
rail(40.0, 5.9, 46.2, 5.9, southBlocks);
rail(40.0, -5.9, 46.2, -5.9, northBlocks);
rail(49.6, 9.2, 49.6, 17.5, southBlocks);

// Shuttered 2-storey Showa shop opposite twin vending machines — TEAL-AND-WHITE STRIPED AWNING (74-01 / 75-04!)
{
  building(36.0, VRD_WL, 18.0, 28.5, 7.6, 0x343c3e, westBlocks);
  box(0.14, 3.0, 4.2, VRD_WL + 0.05, Y_WALK + 1.50, 21.6, shutterPale, { parent: westBlocks });
  plane(4.5, 1.45, awningTeal, VRD_WL + 0.62, Y_WALK + 3.45, 21.6, -0.56, Math.PI / 2, westBlocks);
  box(0.14, 3.0, 4.0, VRD_WL + 0.05, Y_WALK + 1.50, 26.2, shutterDark, { parent: westBlocks });
  plane(4.2, 1.25, awningDark, VRD_WL + 0.55, Y_WALK + 3.35, 26.2, -0.56, Math.PI / 2, westBlocks);
}

// Recessed Kurose vacant paved lot (x = 34..47.5, z = 28.5..48.0) — gives V9/V10 unobstructed wide-shot clearance!
{
  slab(34.0, VRD_WL, Y_WALK, Y_WALK + 0.02, 28.5, 48.0, 0x1f262a, { parent: westBlocks });
  building(22.0, 34.0, 26.0, 50.0, 14.0, officeMat, farBlocks); // distant backdrop building behind lot
  // low waist-high chain/barricade posts along z = 28.5 & z = 48.0 & x = 34
  box(0.12, 1.05, 19.2, 34.2, Y_WALK + 0.52, 38.2, 0x5c6668, { parent: westBlocks });
}

// Closed garages bridging confrontation -> The Hive (z = 48.0..64.0) + RED 8:52 CLOCK SIGN (hive-service-road-plan.jpg!)
{
  building(36.0, VRD_WL, 48.0, 64.0, 5.2, 0x2c3235, westBlocks);
  for (let z = 50.2; z <= 61.8; z += 3.8) box(0.14, 2.8, 3.2, VRD_WL + 0.05, Y_WALK + 1.40, z, shutterDark, { parent: westBlocks });
  // Glowing red 8:52 clock sign!
  box(0.20, 0.86, 2.10, VRD_WL + 0.09, Y_WALK + 4.10, 54.0, 0x241010, { parent: westBlocks });
  plane(1.96, 0.74, new THREE.MeshBasicMaterial({ map: clock852Tex }), VRD_WL + 0.21, Y_WALK + 4.10, 54.0, 0, Math.PI / 2, westBlocks);
  const clkL = new THREE.PointLight(0xff382c, 6.0, 10.0, 1.5); clkL.position.set(VRD_WL + 0.9, Y_WALK + 4.1, 54.0); westBlocks.add(clkL);
}

// THE HIVE (x = 31..49.5, z = 64..86) — matches hive-exterior-night.jpg, hive-service-road-plan.jpg & 75-03!
{
  // 7-storey rundown concrete tower + rooftop penthouse/HVAC boxes
  building(31.0, 48.5, 64.0, 86.0, 22.0, hiveMat, westBlocks);
  slab(35.0, 42.5, Y_WALK + 22.0, Y_WALK + 24.4, 70.0, 77.5, 0x323b42, { parent: westBlocks });
  slab(43.5, 46.8, Y_WALK + 22.0, Y_WALK + 23.2, 68.0, 72.5, 0x3e4850, { parent: westBlocks });
  // lower east service wing flush at VRD_WL
  building(46.0, VRD_WL, 64.0, 86.0, 9.5, 0x2a2f30, westBlocks);
  // Steel back door + warm amber lamp (s70) at x = 47.5, z = 76.0
  box(0.12, 2.25, 1.15, VRD_WL + 0.04, Y_WALK + 1.12, 76.0, 0x4e5452, { parent: westBlocks });
  plane(0.28, 0.16, glow(0xffc062), VRD_WL + 0.14, Y_WALK + 2.55, 76.0, 0, Math.PI / 2, westBlocks);
  // Green dumpster just north of the back door (z = 72.2 — NEVER on the far side!)
  box(1.15, 1.18, 1.85, VRD_WL + 0.62, Y_WALK + 0.59, 72.2, 0x243b2e, { cast: true, parent: westBlocks });
  box(1.20, 0.10, 1.90, VRD_WL + 0.62, Y_WALK + 1.22, 72.2, 0x1a2c22, { parent: westBlocks });
  // South face: Kaneko's shuttered noodle shop (75-03-the-hive-shut!)
  box(4.2, 2.7, 0.16, 40.5, Y_WALK + 1.35, 86.05, shutterDark, { parent: westBlocks });
  plane(3.2, 1.15, new THREE.MeshBasicMaterial({ map: kanekoSignTex }), 40.5, Y_WALK + 3.45, 86.10, 0, 0, westBlocks);
  plane(0.18, 0.18, glow(0xffbe5c), 40.5, Y_WALK + 2.78, 86.18, 0, 0, westBlocks);
  // KUROSE DEVELOPMENT hoarding right beside The Hive (west side, x = 22..31, z = 86)
  box(8.8, 3.6, 0.25, 26.4, Y_WALK + 1.8, 85.8, 0x9aa4a6, { parent: westBlocks });
  plane(8.5, 3.35, new THREE.MeshBasicMaterial({ map: kuroseTex }), 26.4, Y_WALK + 1.8, 85.96, 0, 0, westBlocks);
  // Modern dark glass neighbour tower behind The Hive (hive-exterior-night.jpg & 75-03)
  building(18.0, 29.5, 62.0, 82.0, 32.0, officeMat, farBlocks);
}

// Far backdrop & east-continuation blocks (so V2, V7, V8, V12 & aerials feel like real Tokyo)
building(74.0, 108.0, -24.0, AVE_W0, 16.0, officeMat, farBlocks); // NE east of viaduct (24h konbini at corner)
plane(5.2, 2.5, konbiniMat, 77.0, Y_WALK + 1.38, AVE_W0 + 0.08, 0, 0, farBlocks);
building(74.0, 108.0, AVE_W1, 28.0, 15.0, officeMat, farBlocks);  // SE east of viaduct
building(74.0, 102.0, 34.0, 78.0, 24.0, officeMat, farBlocks);    // distant towers east behind viaduct
building(74.0, 104.0, -34.0, -24.0, 26.0, officeMat, farBlocks);
building(-12.0, 30.0, -34.0, -22.0, 24.0, officeMat, farBlocks);  // tall city skyline behind hotel
building(-30.0, -22.0, -24.0, AVE_W0, 16.0, officeMat, farBlocks);
building(-30.0, -22.0, AVE_W1, 22.0, 15.0, officeMat, farBlocks);
building(10.0, 48.0, 96.0, 112.0, 12.0, officeMat, farBlocks);

// ---------------------------------------------------------------- elevated steel railway viaduct (x = 62..71, N-S)
{
  // Continuous riveted steel plate-girder deck & track bed (z = -38..108)
  slab(VIA_X0, VIA_X1, VIA_DECK_Y0, VIA_DECK_Y1, -38, 108, 0x262d30, { cast: true });
  plane(146, VIA_DECK_Y1 - VIA_DECK_Y0, girderMat, VIA_X0 - 0.04, (VIA_DECK_Y0 + VIA_DECK_Y1) / 2, 35, 0, -Math.PI / 2);
  plane(146, VIA_DECK_Y1 - VIA_DECK_Y0, girderMat, VIA_X1 + 0.04, (VIA_DECK_Y0 + VIA_DECK_Y1) / 2, 35, 0, Math.PI / 2);
  // Safety railing along track edge
  for (const rx of [VIA_X0 + 0.08, VIA_X1 - 0.08]) {
    slab(rx - 0.04, rx + 0.04, VIA_DECK_Y1 + 0.82, VIA_DECK_Y1 + 0.90, -38, 108, 0x485256);
    for (let z = -36; z <= 106; z += 3.0) box(0.06, 0.86, 0.06, rx, VIA_DECK_Y1 + 0.43, z, 0x485256);
  }
  // 4 steel rails (double track)
  for (const rx of [63.8, 65.0, 67.8, 69.0]) slab(rx - 0.05, rx + 0.05, RAIL_Y, RAIL_Y + 0.08, -38, 108, 0x626c70);

  // Shuttered/open viaduct bays (4.8 m column spacing; open bridge over Station Ave z = -10..+10!)
  const colZs = [];
  for (let z = -34.0; z <= -10.0; z += 4.8) colZs.push(z);
  for (let z = 10.0; z <= 96.4; z += 4.8) colZs.push(z);
  for (const z of colZs) {
    box(0.46, VIA_DECK_Y0 - Y_WALK, 0.46, VIA_X0 + 0.23, (VIA_DECK_Y0 + Y_WALK) / 2, z, 0x444e52, { cast: true });
    box(0.56, VIA_DECK_Y0 - Y_WALK, 0.56, VIA_X1 - 0.28, (VIA_DECK_Y0 + Y_WALK) / 2, z, 0x363e42);
    // haunch bracket under girder
    box(0.52, 0.42, 0.95, VIA_X0 + 0.26, VIA_DECK_Y0 - 0.21, z, 0x4e585c);
  }

  // Infill shutters & awnings on south stretch (z = 10.0..58.0) and north stretch (z = -34..-10)
  for (let i = 0; i < colZs.length - 1; i++) {
    const z0 = colZs[i], z1 = colZs[i + 1];
    if (z1 - z0 > 5.0) continue; // skip open Station Ave bridge span!
    const zc = (z0 + z1) / 2, bw = z1 - z0 - 0.50;
    if (z0 >= 57.5) {
      // OPEN dark steel viaduct underpass behind The Hive (hive-service-road-plan.jpg!)
      box(8.2, 0.45, 0.55, (VIA_X0 + VIA_X1) / 2, VIA_DECK_Y0 - 0.22, z0, 0x2c3438);
      continue;
    }
    // solid backing infill block under viaduct
    slab(VIA_X0 + 0.42, VIA_X1 - 0.35, Y_WALK, VIA_DECK_Y0, z0 + 0.22, z1 - 0.22, 0x22282a);
    // pale lintel fascia box above shutter
    box(0.18, 0.55, bw, VIA_X0 + 0.32, 3.92, zc, 0x626a68);
    if (Math.abs(z0 - 19.6) < 0.2) {
      // HERO BAY: twin glowing cream vending machines (north) + narrow green shutter alcove (south)!
      box(0.14, 3.35, 1.55, VIA_X0 + 0.34, Y_WALK + 1.68, 23.38, shutterGreen);
      box(0.16, 0.38, 1.65, VIA_X0 + 0.32, Y_WALK + 3.45, 23.38, 0x3b4d44);
      box(0.14, 3.35, 2.75, VIA_X0 + 0.42, Y_WALK + 1.68, 21.15, shutterDark);
    } else {
      const sh = (z0 >= 24.0 && z0 <= 44.0) ? shutterPale : shutterDark;
      box(0.14, 3.45, bw - 0.08, VIA_X0 + 0.34, Y_WALK + 1.72, zc, sh);
      // Dark striped awnings on Jack's bays (z = 38.8..48.4 — matches s74/74 / 74-06 / 73-two-small!)
      if (Math.abs(z0 - 38.8) < 0.2 || Math.abs(z0 - 43.6) < 0.2) {
        plane(bw - 0.05, 1.18, awningDark, VIA_X0 - 0.02, 3.40, zc, -0.58, -Math.PI / 2);
      }
    }
  }

  // Overhead steel catenary truss portals
  for (let z = -30; z <= 96; z += 14.0) {
    for (const cx of [VIA_X0 + 0.12, VIA_X1 - 0.12]) {
      box(0.24, 5.2, 0.24, cx, VIA_DECK_Y1 + 2.6, z, 0x262e32, { parent: catenaryGrp });
    }
    box(VIA_X1 - VIA_X0 + 0.4, 0.42, 0.22, (VIA_X0 + VIA_X1) / 2, VIA_DECK_Y1 + 4.9, z, 0x262e32, { parent: catenaryGrp });
  }
  for (const wx of [64.4, 68.4]) slab(wx - 0.02, wx + 0.02, VIA_DECK_Y1 + 4.2, VIA_DECK_Y1 + 4.24, -36, 102, 0x3c484e, { parent: catenaryGrp });
}

// Animated lit 4-car commuter train on the west track (x = 64.4)
const trainGrp = new THREE.Group();
scene.add(trainGrp);
{
  const carLen = 15.2, gap = 0.6;
  const endMat = mat(0x424a4e);
  const roofMat = mat(0x30363a);
  const carMats = [trainSideMat, trainSideMat, roofMat, roofMat, endMat, endMat];
  for (let i = -2; i <= 1; i++) {
    const cz = i * (carLen + gap) + carLen / 2;
    box(2.75, 3.25, carLen, 64.4, RAIL_Y + 1.85, cz, carMats, { parent: trainGrp });
    // AC roof pods
    box(1.5, 0.36, 4.2, 64.4, RAIL_Y + 3.64, cz - 3.0, 0x242a2e, { parent: trainGrp });
    box(1.5, 0.36, 4.2, 64.4, RAIL_Y + 3.64, cz + 3.0, 0x242a2e, { parent: trainGrp });
  }
}

// ---------------------------------------------------------------- vending machines, signals, lamps, props
function vendingMachine(x, y, z, ry = 0, parent = scene) {
  const g = new THREE.Group(); g.position.set(x, y, z); g.rotation.y = ry;
  const body = mat(0xb8b09c);
  const sideRed = mat(0x7c2a26);
  box(0.76, 1.86, 1.08, 0, 0.93, 0, [vendingFaceMat, body, body, body, sideRed, body], { cast: true, parent: g });
  parent.add(g);
  return g;
}
// VM-1: lone glowing machine in dark mid-block north alley gap (facing SOUTH +z)
vendingMachine(VM1_POS[0], VM1_POS[1], VM1_POS[2], -Math.PI / 2, northBlocks);
// VM-2 & VM-3: twin glowing cream machines on Viaduct Road (facing WEST -x)
vendingMachine(VIA_X0 - 0.34, Y_WALK, VM2_Z, Math.PI);
vendingMachine(VIA_X0 - 0.34, Y_WALK, VM3_Z, Math.PI);

// Pedestrian signals at the 4-way crossing (animated RED <-> GREEN!)
const makeHaloTex = () => makeTex(64, 64, (g) => {
  const gr = g.createRadialGradient(32, 32, 2, 32, 32, 32);
  gr.addColorStop(0, 'rgba(255,255,255,0.85)');
  gr.addColorStop(0.4, 'rgba(255,255,255,0.28)');
  gr.addColorStop(1, 'rgba(255,255,255,0)');
  g.fillStyle = gr; g.fillRect(0, 0, 64, 64);
});
const haloTex = makeHaloTex();
const pedRedFaces = [], pedGreenFaces = [], pedHalos = [];
function pedSignal(x, z, ry = 0) {
  const g = new THREE.Group(); g.position.set(x, Y_WALK, z); g.rotation.y = ry;
  cyl(0.08, 0.11, 3.45, 0, 1.72, 0, 0x1a2024, { seg: 8, parent: g });
  box(0.42, 0.86, 0.24, 0, 2.82, 0.14, 0x12161a, { parent: g });
  const rf = plane(0.32, 0.32, pedRedOn, 0, 3.02, 0.27, 0, 0, g);
  const gf = plane(0.32, 0.32, pedOff, 0, 2.62, 0.27, 0, 0, g);
  const halo = plane(1.05, 1.05, new THREE.MeshBasicMaterial({
    map: haloTex, color: 0xff3428, transparent: true, opacity: 0.72, depthWrite: false, blending: THREE.AdditiveBlending,
  }), 0, 3.02, 0.30, 0, 0, g);
  pedRedFaces.push(rf); pedGreenFaces.push(gf); pedHalos.push(halo);
  // chime speaker box underneath
  box(0.20, 0.20, 0.14, 0, 2.12, 0.12, 0x5c6264, { parent: g });
  scene.add(g);
}
pedSignal(61.0, -7.2, -Math.PI / 2); // NE corner facing WEST (Vera runs straight at it on RED!)
pedSignal(61.0, 6.2, Math.PI);       // SE corner facing NORTH
pedSignal(49.2, -7.2, Math.PI / 2);  // NW corner facing EAST
pedSignal(49.2, 6.2, Math.PI);       // SW corner facing NORTH

const sigGlowL = new THREE.PointLight(0xff2c22, 12.0, 13.0, 1.5);
sigGlowL.position.set(60.2, 2.9, -7.2);
scene.add(sigGlowL);

// Streetlamps (amber along north Station Ave, cyan-teal along south Station Ave, sodium/cool along Viaduct Rd)
function streetLamp(x, z, armDirX, armDirZ, colHex, parent = scene) {
  const g = new THREE.Group(); g.position.set(x, Y_WALK, z);
  cyl(0.06, 0.09, 6.2, 0, 3.1, 0, 0x1d2326, { seg: 8, parent: g });
  box(Math.abs(armDirX) * 1.4 + 0.08, 0.08, Math.abs(armDirZ) * 1.4 + 0.08, armDirX * 0.7, 6.15, armDirZ * 0.7, 0x1d2326, { parent: g });
  plane(0.46, 0.24, glow(colHex), armDirX * 1.35, 6.08, armDirZ * 1.35, Math.PI / 2, 0, g);
  parent.add(g);
}
for (const x of [-4, 14, 34, 41, 78, 96]) {
  streetLamp(x, AVE_Z0 - 0.55, 0, 1, 0xffbe68, northBlocks); // warm amber north
  streetLamp(x, AVE_Z1 + 0.55, 0, -1, 0x7cecf0, southBlocks); // cool cyan south
}
// Keep z = 28.5..48.0 vacant-lot frontage clear so V9/V10/V11 have no pole across the 20 m wide!
for (const z of [14, 24.5, 48.5, 62, 78]) {
  streetLamp(VRD_X0 - 0.55, z, 1, 0, z >= 58 ? 0xffb858 : 0x9cd8e8, westBlocks);
}
// Warm under-viaduct strip fixture above twin vending machines (504 / 74-04)
plane(0.22, 1.4, glow(0xdaf4ff), VIA_X0 - 0.55, 4.18, 21.15, Math.PI / 2, 0);
plane(0.22, 0.9, glow(0xffb858), VIA_X0 - 0.55, 4.18, 41.2, Math.PI / 2, 0);

// Single lost RIGHT red heel prop (in SE kerb puddle — 73-15 / 75-01!)
const lostShoe = new THREE.Group();
lostShoe.position.set(...SHOE_POS);
lostShoe.rotation.y = 0.52;
lostShoe.rotation.z = 1.42; // tipped on its side in the puddle (matching 75-01!)
{
  const red = 0x9e1620, insole = 0xd6b89c;
  box(0.08, 0.06, 0.24, 0, 0.03, 0, red, { cast: true, parent: lostShoe });
  box(0.05, 0.015, 0.16, 0, 0.062, 0.01, insole, { parent: lostShoe });
  cyl(0.012, 0.008, 0.065, 0, -0.025, -0.09, 0x5c0c12, { seg: 6, parent: lostShoe }); // slim heel
}
scene.add(lostShoe);

// Passing dark Japanese sedan (73-10-a-car-passes, eastbound in north lane LHT, hidden in empty stills)
const carGrp = new THREE.Group();
{
  const body = mat(0x202b32), glass = glow(0x2c424e), trim = mat(0x526068);
  box(4.45, 0.68, 1.78, 0, 0.58, 0, body, { cast: true, parent: carGrp });
  box(2.35, 0.56, 1.54, -0.25, 1.18, 0, body, { cast: true, parent: carGrp });
  // sloped front windshield + grille + bumper highlight
  plane(1.38, 0.54, glass, 1.05, 1.16, 0, -0.46, Math.PI / 2, carGrp);
  plane(1.38, 0.44, glass, -1.46, 1.16, 0, -0.38, -Math.PI / 2, carGrp);
  for (const sz of [-0.78, 0.78]) plane(1.95, 0.40, glass, -0.25, 1.18, sz, 0, sz > 0 ? 0 : Math.PI, carGrp);
  box(0.08, 0.16, 0.92, 2.24, 0.64, 0, 0x0e1214, { parent: carGrp }); // front grille
  box(0.10, 0.12, 1.80, 2.22, 0.34, 0, trim, { parent: carGrp }); // front bumper
  box(0.10, 0.14, 0.34, 2.25, 0.44, 0, glow(0xd4dce0), { parent: carGrp }); // license plate
  // headlights (facing +x) & taillights (facing -x)
  for (const wz of [-0.64, 0.64]) {
    plane(0.32, 0.17, glow(0xffeba8), 2.24, 0.66, wz, 0, Math.PI / 2, carGrp);
    plane(0.12, 0.14, glow(0xff9232), 2.24, 0.66, wz * 1.32, 0, Math.PI / 2, carGrp);
    plane(0.30, 0.16, glow(0xff2c24), -2.24, 0.68, wz, 0, -Math.PI / 2, carGrp);
    for (const wx of [-1.35, 1.35]) cyl(0.30, 0.30, 0.22, wx, 0.30, wz * 1.32, 0x101316, { rx: Math.PI / 2, parent: carGrp });
  }
  const hl = new THREE.PointLight(0xffe4a0, 9.5, 13.0, 1.6); hl.position.set(2.9, 0.8, 0); carGrp.add(hl);
}
carGrp.position.set(34.5, Y_ROAD, -2.8);
carGrp.rotation.y = 0; // eastbound in north lane (Japan left-hand traffic!)
carGrp.visible = false;
scene.add(carGrp);

// Subtle 3D rain streaks (kept light so stills stay crisp)
{
  const pts = [];
  for (let i = 0; i < 650; i++) {
    const rx = -8 + rnd() * 78, ry = 0.5 + rnd() * 14, rz = -14 + rnd() * 102;
    pts.push(rx, ry, rz, rx - 0.12, ry - 0.75, rz + 0.05);
  }
  const geo = new THREE.BufferGeometry();
  geo.setAttribute('position', new THREE.Float32BufferAttribute(pts, 3));
  rainGrp.add(new THREE.LineSegments(geo, new THREE.LineBasicMaterial({ color: 0x9ec0cc, transparent: true, opacity: 0.20 })));
}

// ---------------------------------------------------------------- lighting
const hemi = new THREE.HemisphereLight(0x4f7694, 0x182026, 0.72);
scene.add(hemi);
const key = new THREE.DirectionalLight(0x9ec2d8, 0.62);
key.position.set(28, 46, -18);
key.castShadow = true;
key.shadow.mapSize.set(2048, 2048);
key.shadow.camera.left = -65; key.shadow.camera.right = 75;
key.shadow.camera.top = 75; key.shadow.camera.bottom = -75;
key.shadow.camera.near = 4; key.shadow.camera.far = 140;
key.shadow.bias = -0.0006;
scene.add(key);
const fill = new THREE.DirectionalLight(0x7ca2b8, 0.28);
fill.position.set(-24, 24, 48);
scene.add(fill);

const addPt = (col, inten, dist, x, y, z) => { const l = new THREE.PointLight(col, inten, dist, 1.5); l.position.set(x, y, z); scene.add(l); return l; };
const hotelL = addPt(0xffbf66, 18, 22, HOTEL_DOOR_X, 3.6, -6.2);
const aveAmberL = addPt(0xffb456, 14, 28, 22, 6.2, -3.5);
const aveTealL = addPt(0x52dce0, 12, 26, 30, 6.2, 4.0);
const vm1L = addPt(0xb8ecff, 10, 11, 30.5, 1.8, -9.2);
const tvL = addPt(0xb8e6ff, 6, 8, 45.2, 2.0, -7.2);
const vmTwinL = addPt(0xc8f2ff, 16, 16, 59.4, 2.1, 21.2);
const viaWarmL = addPt(0xffb456, 10, 18, 59.2, 4.2, 41.2);
const hiveDoorL = addPt(0xffba58, 12, 16, 50.2, 3.0, 76.0);
const trainL = addPt(0xffe09c, 14, 28, 59.0, 7.6, 0.0);

function setLight(mode) {
  const isPlan = mode === 'plan', isCoda = mode === 'coda';
  scene.background.setHex(isPlan ? 0x131c24 : isCoda ? 0x0a141d : 0x060b10);
  scene.fog.density = isPlan ? 0.0 : isCoda ? 0.0046 : 0.0058;
  scene.fog.color.setHex(isCoda ? 0x0b1622 : 0x060c12);
  hemi.intensity = isPlan ? 2.65 : isCoda ? 1.02 : 0.78;
  hemi.color.setHex(isPlan ? 0xd2e4ee : isCoda ? 0x749cb8 : 0x547e9e);
  hemi.groundColor.setHex(isPlan ? 0x3a4852 : 0x182026);
  key.intensity = isPlan ? 1.15 : isCoda ? 0.58 : 0.66;
  fill.intensity = isPlan ? 1.05 : isCoda ? 0.36 : 0.28;
  hotelL.intensity = isPlan ? 3 : isCoda ? 9 : 18;
  scene.userData.hotelGlowMat.color.setHex(isCoda ? 0x9c7b48 : 0xf2b962);
  scene.userData.canopyGlowMat.color.setHex(isCoda ? 0xb48c4e : 0xffc96b);
  aveAmberL.intensity = isPlan ? 2 : isCoda ? 10 : 14;
  aveTealL.intensity = isPlan ? 2 : isCoda ? 11 : 12;
  vm1L.intensity = isPlan ? 3 : 10;
  vmTwinL.intensity = isPlan ? 4 : 16;
  viaWarmL.intensity = isPlan ? 2 : 10;
  hiveDoorL.intensity = isPlan ? 4 : 22;
  tvL.intensity = isCoda ? 12 : 9;
  rainGrp.visible = !isPlan;
}

function setSignal(color = 'red') {
  const isGreen = color === 'green';
  for (const rf of pedRedFaces) rf.material = isGreen ? pedOff : pedRedOn;
  for (const gf of pedGreenFaces) gf.material = isGreen ? pedGreenOn : pedOff;
  for (const h of pedHalos) {
    h.material.color.setHex(isGreen ? 0x20f48c : 0xff3428);
    h.position.y = isGreen ? 2.62 : 3.02;
  }
  sigGlowL.color.setHex(isGreen ? 0x20f088 : 0xff2c22);
}

function setTrain(z = 0, visible = true) {
  trainGrp.visible = visible;
  trainGrp.position.z = z;
  trainL.position.z = z;
  trainL.intensity = visible ? 14 : 0;
}

// ---------------------------------------------------------------- faceless scale mannequins (no noses or eyes)
function makeFigure({ height, dress = false, topCol, botCol, skin, hair, hairLong = false }) {
  const r = { root: new THREE.Group() };
  const legLen = 0.46 * height, torsoLen = 0.29 * height, sc = height / 1.72;
  r.legLen = legLen;
  r.hips = new THREE.Group(); r.hips.position.y = legLen; r.root.add(r.hips);
  const add = (geo, m, parent, x = 0, y = 0, z = 0) => {
    const o = new THREE.Mesh(geo, toMat(m)); o.position.set(x, y, z);
    o.castShadow = true; o.receiveShadow = true; parent.add(o); return o;
  };
  const th = 0.52 * legLen, sh = legLen - th;
  for (const [k, x, fk] of [['legL', 0.088 * sc, 'shoeL'], ['legR', -0.088 * sc, 'shoeR']]) {
    r[k] = new THREE.Group(); r[k].position.x = x; r.hips.add(r[k]);
    add(new THREE.CapsuleGeometry(0.056 * sc, Math.max(0.02, th - 0.10 * sc), 4, 8), dress ? skin : botCol, r[k], 0, -th / 2, 0);
    r[k + 'k'] = new THREE.Group(); r[k + 'k'].position.y = -th; r[k].add(r[k + 'k']);
    add(new THREE.CapsuleGeometry(0.044 * sc, Math.max(0.02, sh - 0.10 * sc), 4, 8), dress ? skin : botCol, r[k + 'k'], 0, -sh / 2, 0);
    // bare foot + toggleable shoe mesh
    r[fk + 'Bare'] = add(new THREE.BoxGeometry(0.085 * sc, 0.045 * sc, 0.21 * sc), skin, r[k + 'k'], 0, -sh + 0.022, 0.04 * sc);
    r[fk] = add(new THREE.BoxGeometry(0.092 * sc, 0.068 * sc, 0.23 * sc), dress ? 0x9e1620 : 0x161a1c, r[k + 'k'], 0, -sh + 0.034, 0.045 * sc);
    r[fk + 'Bare'].visible = false;
  }
  r.spine = new THREE.Group(); r.hips.add(r.spine);
  add(new THREE.CylinderGeometry(0.145 * sc, 0.118 * sc, torsoLen, 10), topCol, r.spine, 0, torsoLen / 2, 0);
  if (dress) {
    // crimson midi skirt
    add(new THREE.CylinderGeometry(0.135 * sc, 0.225 * sc, 0.52 * sc, 12), topCol, r.hips, 0, -0.22 * sc, 0);
  } else {
    // Jack's cream shirt V & dark overcoat tails
    add(new THREE.BoxGeometry(0.11 * sc, torsoLen * 0.78, 0.03), 0xe6dec8, r.spine, 0, torsoLen * 0.56, 0.115 * sc);
    add(new THREE.CylinderGeometry(0.165 * sc, 0.215 * sc, 0.42 * sc, 10), topCol, r.hips, 0, -0.18 * sc, 0);
  }
  // Head (faceless — no nose or eyes)
  r.head = new THREE.Group(); r.head.position.y = torsoLen + 0.125 * sc; r.spine.add(r.head);
  add(new THREE.SphereGeometry(0.105 * sc, 12, 10), skin, r.head, 0, 0, 0);
  add(new THREE.SphereGeometry(0.112 * sc, 12, 8, 0, Math.PI * 2, 0, Math.PI * 0.58), hair, r.head, 0, 0.01 * sc, -0.01 * sc);
  if (hairLong) add(new THREE.CylinderGeometry(0.108 * sc, 0.095 * sc, 0.20 * sc, 10, 1, false, Math.PI * 0.55, Math.PI * 1.9), hair, r.head, 0, -0.075 * sc, -0.02 * sc);

  const ua = 0.26 * sc, fa = 0.24 * sc;
  for (const [k, sx, ek] of [['armL', 0.185 * sc, 'elL'], ['armR', -0.185 * sc, 'elR']]) {
    r[k] = new THREE.Group(); r[k].position.set(sx, torsoLen - 0.04 * sc, 0); r.spine.add(r[k]);
    add(new THREE.CapsuleGeometry(0.040 * sc, ua - 0.08 * sc, 4, 8), dress ? skin : topCol, r[k], 0, -ua / 2, 0);
    r[ek] = new THREE.Group(); r[ek].position.y = -ua; r[k].add(r[ek]);
    add(new THREE.CapsuleGeometry(0.034 * sc, fa - 0.06 * sc, 4, 8), dress ? skin : topCol, r[ek], 0, -fa / 2, 0);
    add(new THREE.SphereGeometry(0.038 * sc, 6, 6), skin, r[ek], 0, -fa, 0);
  }
  r.bag = add(new THREE.BoxGeometry(0.06, 0.16, 0.22), 0x16181a, r.hips, -0.19 * sc, -0.08 * sc, 0.02);
  r.bag.visible = false;
  r.phone = add(new THREE.BoxGeometry(0.065, 0.125, 0.012), glow(0xb8e6ff), r.elL, 0, -fa - 0.02, 0.04);
  r.phone.visible = false;

  r.root.visible = false;
  scene.add(r.root);
  return r;
}

const CAST = {
  vera: makeFigure({ height: 1.70, dress: true, topCol: 0x7c1420, botCol: 0x7c1420, skin: 0xd9b59a, hair: 0xcab072, hairLong: true }),
  jack: makeFigure({ height: 1.80, dress: false, topCol: 0x262c30, botCol: 0x14181c, skin: 0xcda88c, hair: 0x3b3e40 }),
};

function pose(r, kind, x, z, hd = 0, { y = Y_ROAD, bareRight = false, phase = 0.0, bag = false, phone = false } = {}) {
  r.root.visible = true;
  r.root.position.set(x, y, z);
  r.root.rotation.y = hd;
  r.hips.position.y = r.legLen;
  r.spine.rotation.set(0, 0, 0);
  r.head.rotation.set(0, 0, 0);
  for (const k of ['legL', 'legR', 'legLk', 'legRk', 'armL', 'armR', 'elL', 'elR']) r[k].rotation.set(0, 0, 0);
  r.shoeR.visible = !bareRight;
  r.shoeRBare.visible = bareRight;
  r.bag.visible = bag;
  r.phone.visible = phone;

  if (kind === 'run') {
    const s = Math.sin(phase);
    r.hips.position.y = r.legLen - 0.06;
    r.spine.rotation.x = 0.22;
    r.legL.rotation.x = s * 0.72; r.legLk.rotation.x = Math.max(0.08, -s * 0.85);
    r.legR.rotation.x = -s * 0.72; r.legRk.rotation.x = Math.max(0.08, s * 0.85);
    r.armL.rotation.x = -s * 0.65 - 0.15; r.elL.rotation.x = -1.25;
    r.armR.rotation.x = s * 0.65 - 0.15; r.elR.rotation.x = -1.25;
  } else if (kind === 'breath') {
    r.spine.rotation.x = 0.42;
    r.armR.rotation.set(-0.85, 0.45, 0); r.elR.rotation.x = -1.3;
    r.armL.rotation.set(-0.55, 0, 0.15); r.elL.rotation.x = -0.3;
  } else if (kind === 'walk') {
    const s = Math.sin(phase || 0.7);
    r.legL.rotation.x = s * 0.36; r.legR.rotation.x = -s * 0.36;
    r.armL.rotation.x = -s * 0.28; r.armR.rotation.x = s * 0.28;
    r.spine.rotation.x = 0.04;
  } else if (kind === 'hit') {
    r.spine.rotation.x = 0.16;
    r.armR.rotation.set(-1.38, 0.18, 0); r.elR.rotation.x = -0.25;
    r.armL.rotation.x = 0.18;
  } else if (kind === 'kneel') {
    r.hips.position.y = 0.42;
    r.spine.rotation.x = 0.34;
    r.legL.rotation.x = -0.15; r.legLk.rotation.x = 1.95;
    r.legR.rotation.x = -0.15; r.legRk.rotation.x = 1.95;
    r.armL.rotation.set(-0.55, -0.25, 0); r.elL.rotation.x = -0.7;
    r.armR.rotation.set(-0.55, 0.25, 0); r.elR.rotation.x = -0.7;
  } else if (kind === 'crouch') {
    r.hips.position.y = 0.56;
    r.spine.rotation.x = 0.24;
    r.legL.rotation.x = -1.35; r.legLk.rotation.x = 1.85;
    r.legR.rotation.x = -1.10; r.legRk.rotation.x = 1.75;
    r.armL.rotation.x = -0.55; r.armR.rotation.x = -0.55;
  } else if (kind === 'dont') {
    r.armL.rotation.set(-1.18, -0.10, 0.12); r.elL.rotation.x = -0.45;
  }
}

const HD = { S: 0, N: Math.PI, E: Math.PI / 2, W: -Math.PI / 2 };

// Continuous route polyline for Vera (used for blocking lines & interactive scrubber 0..1)
// [x, z, y, label]
const ROUTE_PTS = [
  [4.0, -8.5, Y_HOTEL],    // 0.00 Hotel D_STREET
  [4.0, -7.2, Y_WALK],     // step down onto north sidewalk
  [27.5, -7.2, Y_WALK],    // pause / catch breath
  [30.5, -7.2, Y_WALK],    // pass lone VM-1 alley
  [49.0, -7.2, Y_WALK],    // reach NW crossing corner
  [58.8, -7.2, Y_ROAD],    // run E across north zebra on RED
  [58.8, 5.95, Y_ROAD],    // turn S across east zebra -> lose RIGHT red heel at (59.95, 5.95)
  [58.6, 22.8, Y_ROAD],    // stop by twin vending machines (20 m from Jack)
  [58.6, 27.6, Y_ROAD],    // walk closer -> confront Jack & fall to knees
];
function sampleRoute(t) {
  t = Math.max(0, Math.min(1, t));
  const segs = []; let total = 0;
  for (let i = 0; i < ROUTE_PTS.length - 1; i++) {
    const a = ROUTE_PTS[i], b = ROUTE_PTS[i + 1];
    const d = Math.hypot(b[0] - a[0], b[1] - a[1]);
    segs.push([a, b, d, total]); total += d;
  }
  const target = t * total;
  for (const [a, b, d, s0] of segs) {
    if (target <= s0 + d || d === 0) {
      const u = d > 0 ? (target - s0) / d : 0;
      const x = a[0] + (b[0] - a[0]) * u;
      const z = a[1] + (b[1] - a[1]) * u;
      const y = a[2] + (b[2] - a[2]) * u;
      const hd = Math.atan2(b[0] - a[0], b[1] - a[1]);
      return { x, z, y, hd, dist: target, total };
    }
  }
  const last = ROUTE_PTS[ROUTE_PTS.length - 1];
  return { x: last[0], z: last[1], y: last[2], hd: HD.S, dist: total, total };
}

// ---------------------------------------------------------------- set state & 12 cameras (V1-V12)
function setState({ light = 'run', signal = 'red', trainZ = 0, trainVis = true, shoe = true, car = false } = {}) {
  setLight(light);
  setSignal(signal);
  setTrain(trainZ, trainVis);
  lostShoe.visible = shoe;
  carGrp.visible = car;
  CAST.vera.root.visible = false;
  CAST.jack.root.visible = false;
}
function applyVis({ showWest = true, showSouth = true, showNorth = true, showFar = true, showCat = true, showRain = true } = {}) {
  westBlocks.visible = showWest;
  southBlocks.visible = showSouth;
  northBlocks.visible = showNorth;
  farBlocks.visible = showFar;
  catenaryGrp.visible = showCat;
  rainGrp.visible = showRain;
}

const lensFov = (mm) => 2 * Math.atan(10.125 / mm) * 180 / Math.PI;
const cam = new THREE.PerspectiveCamera(lensFov(26), W / H, 0.15, 280);
function aimCam({ pos, target, mm }) {
  cam.fov = lensFov(mm || 26);
  cam.position.set(...pos);
  cam.lookAt(...target);
  cam.updateProjectionMatrix();
}

const CAMS = [
  { id: 'V1', name: 'hotel-exit', mm: 26, pos: [-2.2, 1.38, -3.2], target: [12.0, 1.75, -9.2],
    what: 'HOTEL EXIT (ENE — links hotel.js V12 & 69-vera-runs): stone hotel facade, 3-panel amber canopy & 2 steps L; Station Ave east & elevated railway ahead R.' },
  { id: 'V2', name: 'avenue-east', mm: 34, pos: [20.0, 1.50, 0.0], target: [64.0, 3.2, 0.0],
    what: 'STATION AVE MASTER (straight E — locks 73-05-toward-the-tracks): warm amber stone blocks L, cool cyan offices R, glowing viaduct & commuter train straight ahead.' },
  { id: 'V3', name: 'alley-vending', mm: 28, pos: [30.5, 1.40, -1.6], target: [30.5, 1.25, -11.4],
    what: 'MID-BLOCK ALLEY (N — locks loc-the-route panel 2): narrow dark wet gap between blocks with lone glowing vending machine VM-1; breath-catch shutters left.' },
  { id: 'V4', name: 'avenue-car', mm: 30, pos: [44.5, 1.28, -2.6], target: [22.0, 1.15, -6.2],
    what: 'PASSING CAR (WNW — fixes 73-10-a-car-passes): Vera runs eastbound toward camera in both red heels; eastbound sedan passes in north lane (LHT).' },
  { id: 'V5', name: 'crossing-signal', mm: 26, pos: [52.2, 1.35, 1.8], target: [61.2, 2.1, -7.2],
    what: 'NORTH ZEBRA CROSSING (NE — locks 73-12 / 73-13-on-red / s75/314): north zebra crossing, glowing RED pedestrian signal right (turns GREEN in coda).' },
  { id: 'V6', name: 'lost-shoe-cu', mm: 38, pos: [59.8, 0.42, 8.8], target: [59.2, 0.20, -2.0],
    what: 'LOST RED SHOE (low N — locks 73-15 / 75-01-the-red-shoe): single right red heel in SE kerb puddle, east kerb & tactile paving R, zebra stripes L, intersection ahead.' },
  { id: 'V7', name: 'tv-static-window', mm: 24, pos: [43.0, 1.54, -6.2], target: [64.0, 2.2, -5.0],
    what: 'TV STATIC WINDOW (E — locks 75-05-static-in-a-window): NW-corner shop window w/ glowing static CRT TV L; crossing & lit elevated train ahead.' },
  { id: 'V8', name: 'viaduct-south', mm: 28, pos: [55.2, 1.38, 12.2], target: [56.2, 1.8, 46.0],
    what: 'VIADUCT ROAD SOUTH (S — locks 74-01 / 74-02 / 75-04): twin glowing cream vending machines & riveted viaduct L, teal-striped awning shop R, Jack ahead.' },
  { id: 'V9', name: 'confront-wide', mm: 22, pos: [43.2, 1.38, 32.0], target: [62.0, 2.3, 32.0],
    what: 'CONFRONTATION 20 M WIDE (E, west of line — locks s74/74 & 73-two-small-figures): from vacant lot; twin VM + green door L, dark awnings R, Vera L, Jack 20 m R.' },
  { id: 'V10', name: 'confront-low', mm: 24, pos: [48.2, 0.52, 28.0], target: [62.0, 4.8, 28.0],
    what: 'TRAIN OVERHEAD (low E — locks 504-nobody-looks-down): wet asphalt foreground, kneeling Vera L, crouching Jack R, lit commuter train rushing overhead.' },
  { id: 'V11', name: 'confront-close', mm: 36, pos: [52.4, 1.42, 25.8], target: [62.0, 1.45, 25.8],
    what: 'CONFRONTATION TWO-SHOT (E, west of line — locks 74-06 / 75-one-desperate-blow): twin vending machines L, striped awnings R; Vera L, Jack R.' },
  { id: 'V12', name: 'hive-link-north', mm: 26, pos: [54.6, 1.45, 81.5], target: [56.2, 2.0, 36.0],
    what: 'HIVE SERVICE ROAD LINK (N — links hive-service-road-plan): Hive back door, warm lamp & dumpster L, 8:52 clock ahead L, open viaduct pillars R.' },
];

const STILLS = [
  ...CAMS.map((c, i) => ({
    cam: c, name: `${c.id}-${c.name}-run`,
    state: { light: 'run', signal: 'red', trainZ: i <= 6 ? 0.0 : 30.0, trainVis: true, shoe: i >= 5, car: false },
  })),
  ...CAMS.map((c, i) => ({
    cam: c, name: `${c.id}-${c.name}-coda`,
    state: { light: 'coda', signal: 'green', trainZ: 0.0, trainVis: i <= 6, shoe: true, car: false },
  })),
];

const OVERS = [
  { pos: [-28, 56, 78], target: [42, 2, 24], mm: 26, vis: { showWest: true, showSouth: false, showNorth: true, showFar: false, showCat: true, showRain: false } },
  { pos: [12, 40, -40], target: [52, 2, 26], mm: 28, vis: { showWest: true, showSouth: true, showNorth: false, showFar: false, showCat: true, showRain: false } },
  { pos: [112, 48, 72], target: [40, 2, 18], mm: 26, vis: { showWest: true, showSouth: true, showNorth: true, showFar: false, showCat: true, showRain: false } },
];

const PLAN = { x0: -18, x1: 88, z0: -26, z1: 96 };
const ortho = new THREE.OrthographicCamera(-1, 1, 1, -1, 0.5, 220);
function aimPlan() {
  const cx = (PLAN.x0 + PLAN.x1) / 2, cz = (PLAN.z0 + PLAN.z1) / 2;
  const pw = PLAN.x1 - PLAN.x0, ph = PLAN.z1 - PLAN.z0;
  const a = W / H;
  let hw = pw / 2, hh = ph / 2;
  if (a > pw / ph) hw = hh * a; else hh = hw / a;
  ortho.left = -hw; ortho.right = hw; ortho.top = hh; ortho.bottom = -hh;
  ortho.position.set(cx, 120, cz);
  ortho.up.set(0, 0, -1); // NORTH UP (-z)
  ortho.lookAt(cx, 0, cz);
  ortho.updateProjectionMatrix();
}

// ---------------------------------------------------------------- 6 blocking stages & 8 staged shots
const BLOCKS = [
  {
    id: '1-hotel-exit', title: '1. Hotel exit & Station Ave sprint (07-12)',
    state: { light: 'run', signal: 'red', trainZ: 0, trainVis: true, shoe: false, car: false },
    crop: [-12, 68, -20, 16],
    figures: [['vera', 'run', 26.0, 0.0, HD.E, { y: Y_ROAD, phase: 0.9, bag: true, phone: true }]],
    paths: [
      { color: '#ff4f5a', pts: [[4.0, -8.5], [4.0, -7.2], [14.0, -7.2], [26.0, 0.0], [50.0, -2.0]], label: 'Vera exits Hotel D_STREET (2 steps), runs E toward glowing viaduct' },
    ],
    notes: [[4.0, -13.5, 'HOTEL'], [26.0, 4.2, 'VERA (both heels)'], [62.0, -13.5, 'VIADUCT']],
  },
  {
    id: '2-breath-car', title: '2. Catch breath, passing car & VM-1 (13-16)',
    state: { light: 'run', signal: 'red', trainZ: 0, trainVis: true, shoe: false, car: true },
    crop: [16, 68, -20, 22],
    figures: [['vera', 'run', 36.5, -7.0, HD.E, { y: Y_WALK, phase: 2.1, bag: true, phone: true }]],
    paths: [
      { color: '#ff4f5a', pts: [[20.0, -7.2], [27.5, -7.2], [30.5, -7.2], [36.5, -7.0], [49.0, -7.0]], label: 'Pauses at shutters (x=27.5), passes lone VM-1 alley (x=30.5)' },
      { color: '#ffd066', pts: [[20.0, -2.8], [46.0, -2.8]], label: 'Eastbound sedan splashes past in north lane (LHT)', dashed: true },
    ],
    notes: [[30.5, -13.8, 'VM-1 ALLEY'], [36.5, -11.0, 'VERA'], [34.5, 1.4, 'SEDAN (E)'], [46.0, -13.8, 'TV SHOP']],
  },
  {
    id: '3-crossing-shoe', title: '3. Red crossing & lost right shoe (17-19)',
    state: { light: 'run', signal: 'red', trainZ: 0, trainVis: true, shoe: true, car: false },
    crop: [36, 74, -18, 22],
    figures: [['vera', 'run', 58.6, 12.0, HD.S, { y: Y_ROAD, bareRight: true, phase: 0.7, bag: true }]],
    paths: [
      { color: '#ff4f5a', pts: [[44.0, -7.2], [58.8, -7.2], [58.8, 5.95], [58.6, 12.0]], label: 'Runs E on RED north zebra, cuts S; RIGHT heel stays at (60, +6)' },
    ],
    notes: [[63.8, -7.2, 'RED SIGNAL'], [64.8, 6.0, 'RIGHT SHOE'], [53.2, 12.0, 'VERA (1 shoe)']],
  },
  {
    id: '4-twenty-metres', title: '4. Twenty metres apart (20-26)',
    state: { light: 'run', signal: 'red', trainZ: 30, trainVis: false, shoe: true, car: false },
    crop: [36, 74, 10, 56],
    figures: [
      ['vera', 'stand', 58.6, 22.8, HD.S, { bareRight: true }],
      ['jack', 'stand', 58.6, 42.8, HD.N],
    ],
    paths: [
      { color: '#ff4f5a', pts: [[58.6, 12.0], [58.6, 22.8]], label: 'Vera stops at z=22.8 (twin VM, bare right foot toward camera W)' },
      { color: '#72d4e8', pts: [[58.6, 54.0], [58.6, 42.8]], label: 'Jack walks N from The Hive, stops 20 m away (z=42.8)' },
      { color: '#eb5c52', pts: [[58.6, 19.0], [58.6, 46.5]], label: '180-deg axis (x=58.6): V8-V11 stay WEST -> Vera L, Jack R', dashed: true, who: 'line' },
    ],
    notes: [[64.8, 21.2, 'TWIN VM'], [53.2, 22.8, 'VERA (L)'], [53.2, 42.8, 'JACK (R)'], [44.0, 36.0, 'VACANT LOT']],
  },
  {
    id: '5-confront-break', title: '5. Confrontation & train overhead (27-41)',
    state: { light: 'run', signal: 'red', trainZ: 30, trainVis: true, shoe: true, car: false },
    crop: [36, 74, 12, 50],
    figures: [
      ['vera', 'kneel', 58.6, 26.8, HD.S, { bareRight: true }],
      ['jack', 'crouch', 58.6, 29.0, HD.N],
    ],
    paths: [
      { color: '#ff4f5a', pts: [[58.6, 22.8], [58.6, 26.8]], label: 'Vera limps S, strikes Jack, drops to knees on wet asphalt' },
      { color: '#ffd066', pts: [[64.4, 48.0], [64.4, 14.0]], label: 'Lit commuter train passes overhead (504-nobody-looks-down)', dashed: true },
    ],
    notes: [[53.0, 27.6, 'VERA + JACK'], [64.4, 34.0, 'TRAIN ABOVE'], [65.2, 21.2, 'TWIN VM']],
  },
  {
    id: '6-hive-link', title: '6. South link to The Hive & s70 (42-47)',
    state: { light: 'coda', signal: 'green', trainZ: 0, trainVis: false, shoe: true, car: false },
    crop: [22, 76, 44, 92],
    figures: [['jack', 'walk', 52.5, 68.0, HD.N]],
    paths: [
      { color: '#72d4e8', pts: [[48.0, 76.0], [52.5, 68.0], [58.6, 52.0], [58.6, 45.0]], label: 'Jack exits Hive back door (s70), walks N past garages to meet Vera', dashed: true },
    ],
    notes: [[40.0, 75.0, 'THE HIVE'], [42.0, 88.2, 'KANEKO (SHUT)'], [27.0, 88.2, 'KUROSE SIGN'], [53.2, 72.2, 'DUMPSTER'], [43.2, 54.0, '8:52 SIGN'], [66.5, 74.0, 'OPEN PILLARS']],
  },
];

const SHOTS = [
  { id: 's73-exit', cam: 'V1', title: 's73-exit (V1): Vera bursts out of Hotel D_STREET, turning east toward viaduct (69-vera-runs)',
    state: { light: 'run', signal: 'red', trainZ: 0, trainVis: true, shoe: false, car: false },
    figures: [['vera', 'run', 5.2, -7.2, HD.E, { y: Y_WALK, phase: 0.8, bag: true, phone: true }]] },
  { id: 's73-tracks', cam: 'V2', title: 's73-tracks (V2): Vera sprints E down Station Ave toward lit elevated train (73-05-toward-the-tracks)',
    state: { light: 'run', signal: 'red', trainZ: 0, trainVis: true, shoe: false, car: false },
    figures: [['vera', 'run', 28.5, 0.0, HD.E, { y: Y_ROAD, phase: 0.9, bag: true }]] },
  { id: 's73-car', cam: 'V4', title: 's73-car (V4): Vera runs E in both red heels (fixes 73-10 barefoot drift); eastbound sedan passes (LHT)',
    state: { light: 'run', signal: 'red', trainZ: 0, trainVis: true, shoe: false, car: true },
    figures: [['vera', 'run', 36.2, -5.8, HD.E, { y: Y_WALK, phase: 1.4, bag: true, phone: true }]] },
  { id: 's73-red', cam: 'V5', title: 's73-red (V5): Vera dashes E across north zebra crossing on RED (73-13-on-red)',
    state: { light: 'run', signal: 'red', trainZ: 0, trainVis: true, shoe: false, car: false },
    figures: [['vera', 'run', 56.2, -7.2, HD.E, { y: Y_ROAD, phase: 1.1, bag: true }]] },
  { id: 's73-shoe', cam: 'V6', title: 's73-shoe (V6): Single RIGHT red heel left in SE kerb puddle beside zebra stripes (73-15 / 75-01)',
    state: { light: 'coda', signal: 'green', trainZ: 0, trainVis: false, shoe: true, car: false },
    figures: [] },
  { id: 's74-meet', cam: 'V9', title: 's74-meet (V9): 20 m apart — Vera L (twin VM), Jack R (dark awnings), 180-deg line held (s74/74)',
    state: { light: 'run', signal: 'red', trainZ: 30, trainVis: true, shoe: true, car: false },
    figures: [['vera', 'stand', 58.6, 22.8, HD.S, { bareRight: true }], ['jack', 'stand', 58.6, 42.8, HD.N]] },
  { id: 's74-train', cam: 'V10', title: 's74-train (V10): Vera kneels L, Jack crouches R, lit commuter train passes overhead (504)',
    state: { light: 'run', signal: 'red', trainZ: 30, trainVis: true, shoe: true, car: false },
    figures: [['vera', 'kneel', 58.6, 26.8, HD.S, { bareRight: true }], ['jack', 'crouch', 58.6, 29.0, HD.N]] },
  { id: 's74-hive', cam: 'V12', title: 's74-hive (V12): Link to hive-service-road-plan — Hive door & dumpster L, 8:52 sign ahead, pillars R',
    state: { light: 'run', signal: 'red', trainZ: 30, trainVis: false, shoe: true, car: false },
    figures: [['jack', 'walk', 52.8, 69.5, HD.N]] },
  // Added 21 Dec 2026 for a planned take (the user's idea: "Low-angle handheld follow shot behind Vera trying to break
  // into a run in stiletto heels down a wet sidewalk"): her own camera, low on the north sidewalk west of D_STREET,
  // looking east down Station Ave at the viaduct. It is not one of CAMS (the stills job counts CAMS in two halves).
  { id: 's73-follow', cam: 'F1', camDef: { id: 'F1', name: 'follow-low', mm: 30, pos: [1.2, 0.46, -6.3], target: [44.0, 2.6, -4.6],
      what: 'FOLLOW LOW (E, behind Vera, 0.3 m above the sidewalk): hotel canopy L, Station Ave E to the glowing viaduct; she runs away from camera.' },
    title: 's73-follow (F1): low handheld follow behind Vera as she breaks into a run east from the hotel door (nw_song_b7)',
    state: { light: 'run', signal: 'red', trainZ: 0, trainVis: true, shoe: false, car: false },
    figures: [['vera', 'run', 5.6, -7.0, HD.E, { y: Y_WALK, phase: 0.8, bag: true, phone: true }]] },
  // Added 21 Dec 2026: the nine cameras of the 45 s take of the run (nw_song_b6-b14, one shot each, 5 s apart;
  // takes/plans-and-sketches/bad-guy-run45-prompt.md), placed along the route in order: the door (x 4.6), the follow
  // (F1), the phone, out into the road for the wide (x 10-11), back on the sidewalk, the lamp post at x 14 (her
  // right hand: it stands at the kerb, on her right as she runs east), the shutters (x 27.5) and the car (x 34-37).
  // Frames 9-17 of the 'shots' job; T2 is F1 again.
  ...[
    ['T1', 'door-low', 26, [-1.2, 0.75, -6.6], [28.0, 1.9, -7.4], 'b6: low beside the hotel front, looking east; she stops at the canopy edge and stares at the railway',
      [['vera', 'stand', 4.6, -7.6, HD.E, { y: Y_WALK, bag: true, phone: true }]]],
    ['T2', 'follow-low', 30, [1.2, 0.46, -6.3], [44.0, 2.6, -4.6], 'b7: low handheld follow behind her on the north sidewalk (F1)',
      [['vera', 'run', 5.6, -7.0, HD.E, { y: Y_WALK, phase: 0.8, bag: true, phone: true }]]],
    ['T3', 'phone-lead', 40, [9.75, 1.22, -6.85], [8.5, 1.18, -7.0], 'b8: close at chest height ahead of her, backing away; phone in her left fist, looking west',
      [['vera', 'run', 8.5, -7.0, HD.E, { y: Y_WALK, phase: 0.5, bag: true, phone: true }]]],
    ['T4', 'high-wide', 30, [-6.0, 5.6, -0.6], [40.0, 2.2, -0.4], 'b9: high and wide from behind over the avenue; she runs in the road toward the lit train',
      [['vera', 'run', 10.0, -0.6, HD.E, { y: Y_ROAD, phase: 1.2, bag: true, phone: true }]]],
    ['T5', 'face-lead', 45, [12.4, 1.26, -0.85], [11.0, 1.24, -0.9], 'b10: close-up leading her, a little below her eyes, looking west back along the avenue',
      [['vera', 'run', 11.0, -0.9, HD.E, { y: Y_ROAD, phase: 2.0, bag: true, phone: true }]]],
    ['T6', 'feet-track', 32, [12.6, 0.28, -5.0], [12.6, 0.3, -7.4], 'b11: ground-level tracking from the road side; she runs left to right',
      [['vera', 'run', 12.6, -6.9, HD.E, { y: Y_WALK, phase: 2.6, bag: true, phone: true }]]],
    ['T7', 'kerb-lamp', 30, [18.0, 0.65, -5.75], [12.0, 1.2, -6.9], 'b12: low from the kerb ahead, looking west; she stumbles and grabs the lamp post (x 14) with her right hand',
      [['vera', 'run', 13.3, -6.6, HD.E, { y: Y_WALK, phase: 0.4, bag: true, phone: true }]]],
    ['T8', 'shutters', 30, [21.0, 0.95, -4.4], [34.0, 1.3, -7.6], 'b13: low from the road side, looking ENE; she stops bent at the shutters, the viaduct at the right',
      [['vera', 'breath', 27.5, -7.6, HD.E, { y: Y_WALK, bag: true, phone: true }]]],
    ['T9', 'kerb-car', 28, [29.5, 0.45, -5.15], [64.0, 1.9, -4.7], 'b14: low at the north kerb looking east; the sedan passes in the near (north) lane, she runs on, left',
      [['vera', 'run', 37.0, -7.0, HD.E, { y: Y_WALK, phase: 1.6, bag: true, phone: true }]], true],
  ].map(([id, name, mm, pos, target, what, figures, car = false]) => ({
    id: `take45-${id}`, cam: id, camDef: { id, name, mm, pos, target, what },
    title: `take45 ${id} (${name}): ${what}`,
    state: { light: 'run', signal: 'red', trainZ: 0, trainVis: true, shoe: false, car },
    figures,
  })),
  // Added 21 Dec 2026: the 45 s take timed out, so the run became take A (b6-b13, 40 s: T1-T8 above) and take B
  // (b14-b18, 25 s), the user's "cut to 40secs and add another after". Take B's five cameras, frames 18-22 of 'shots':
  // the car passes her just past the shutters, she runs past VM-1 in its dark gap, the chime at the NW corner, across
  // the north zebra on red, and the right heel left in the SE kerb puddle as she runs on south. B5 was first V6's
  // camera (looking north: she came toward us barefoot before reaching the shoe); moved the same day into the gutter
  // at the end of the east zebra, looking south along the SE kerb, as 73-15 frames it: the kerb on the left, the
  // stripes on the right, the shoe in front, and her beyond it, running on. (Looking west from under the bridge, the
  // raised corner hides the shoe.)
  ...[
    ['B1', 'kerb-car', 28, [24.5, 0.45, -5.15], [64.0, 1.9, -4.7], 'b14: low at the north kerb looking east; the sedan has passed her in the near lane and pulls away',
      [['vera', 'run', 31.0, -7.0, HD.E, { y: Y_WALK, phase: 1.6, bag: true, phone: true }]], true, false],
    ['B2', 'vending-pass', 32, [30.5, 1.2, -3.0], [30.5, 1.3, -11.0], 'b15: from the road side, still, on VM-1 in its dark gap; she runs past it left to right',
      [['vera', 'run', 29.6, -7.0, HD.E, { y: Y_WALK, phase: 2.4, bag: true, phone: true }]], false, false],
    ['B3', 'chime-corner', 30, [48.8, 0.8, -5.9], [61.0, 2.0, -7.6], 'b16: low on the NW corner by the signal post, looking east along the north zebra at the red signal; she steps off',
      [['vera', 'run', 49.6, -7.2, HD.E, { y: Y_WALK, phase: 0.6, bag: true, phone: true }]], false, false],
    ['B4', 'on-red', 26, [52.2, 1.35, 1.8], [61.2, 2.1, -7.2], 'b17: from the SW of the junction (V5), she runs left to right across the north zebra on red',
      [['vera', 'run', 55.5, -7.2, HD.E, { y: Y_ROAD, phase: 1.1, bag: true, phone: true }]], false, false],
    ['B5', 'shoe-stays', 32, [60.2, 0.32, 3.3], [58.5, 0.8, 20.0], 'b18: low in the gutter at the end of the east zebra, looking south along the SE kerb; the right heel stays in the puddle, she runs on south',
      [['vera', 'run', 59.6, 9.5, HD.S, { y: Y_ROAD, phase: 0.9, bag: true, phone: true, bareRight: true }]], false, true],
  ].map(([id, name, mm, pos, target, what, figures, car, shoe]) => ({
    id: `take45-${id}`, cam: id, camDef: { id, name, mm, pos, target, what },
    title: `take45 ${id} (${name}): ${what}`,
    state: { light: 'run', signal: 'red', trainZ: 0, trainVis: true, shoe, car },
    figures,
  })),
  // Added 22 Dec 2026 for the last two takes of the meeting: M2 (nw_song_b26-b27, the blow and her five lines) and M3
  // (b28-b33, on their knees, the train above), one camera a shot (the user: "Make sure the next batch is spatially
  // correct with its prompting"). They stand where take M1 left them: in front of the first pale shutter, 5 m south of
  // the two vending machines, Vera north and Jack south, an arm's length apart. Every camera stays west of them, so she
  // is on the left and he is on the right. Frames 23-34 of 'shots'; takes/plans-and-sketches/bad-guy-finish-prompts.md.
  ...(() => {
    const V = { bareRight: true, bag: true };
    const stand = [['vera', 'stand', LINE_X, 26.8, HD.S, V], ['jack', 'stand', LINE_X, 27.55, HD.N]];
    const blow = [['vera', 'hit', LINE_X, 26.8, HD.S, V], ['jack', 'stand', LINE_X, 27.55, HD.N]];
    const knees = [['vera', 'kneel', LINE_X, 26.8, HD.S, V], ['jack', 'crouch', LINE_X, 27.75, HD.N]];
    const apart = [['vera', 'kneel', LINE_X, 26.8, HD.S, V], ['jack', 'crouch', LINE_X, 28.3, HD.N]];
    return [
      ['M2-1', 'blow', 50, [53.4, 1.45, 27.2], [62.0, 1.38, 27.2], 'profile two-shot, looking straight east: she strikes his chest', blow],
      ['M2-2', 'over-jack', 45, [57.95, 1.66, 28.5], [58.75, 1.52, 26.6], 'over his left shoulder, looking north-north-east at her face', stand],
      ['M2-3', 'her-face', 75, [56.9, 1.52, 28.5], [58.95, 1.5, 26.75], 'her close-up from the south-west, his coat soft at the right', stand],
      ['M2-4', 'girders', 32, [57.35, 0.8, 27.5], [59.1, 1.95, 26.6], 'low, looking up at her: the viaduct girders above', stand],
      ['M2-5', 'profile-close', 75, [53.9, 1.52, 27.2], [62.0, 1.52, 27.2], 'the profile two-shot again, closer', stand],
      ['M2-6', 'knees', 30, [51.6, 0.95, 27.0], [62.0, 1.0, 27.0], 'medium wide at hip height, looking straight east: her knees give way, he crouches in front of her', knees],
      ['M3-1', 'coat', 60, [55.6, 0.9, 27.25], [62.0, 0.82, 27.25], 'close at kneeling height, looking straight east: her hands in his coat', knees],
      ['M3-2', 'shove', 40, [54.2, 0.85, 27.5], [62.0, 0.85, 27.5], 'profile two-shot at kneeling height: she shoves him, he rocks back, a metre between them', apart],
      ['M3-3', 'wide', 24, [45.6, 1.5, 30.2], [62.0, 2.4, 30.2], 'the wide from across the road: two small figures left of centre, the right of the road empty', apart],
      ['M3-4', 'puddle', 35, [55.9, 0.42, 27.5], [58.6, 0.12, 27.5], 'low over a puddle on the west side of them, looking straight east', apart],
      ['M3-5', 'covered', 75, [57.5, 1.0, 29.4], [58.62, 0.98, 26.9], 'her close-up over his left shoulder, looking north-north-east', apart],
      ['M3-6', 'train', 24, [48.6, 0.52, 28.4], [62.0, 4.7, 28.4], 'low from the west kerb, looking up at the viaduct: the pair below, the train above', apart],
    ].map(([id, name, mm, pos, target, what, figures]) => ({
      id: `meet-${id}`, cam: id, camDef: { id, name, mm, pos, target, what },
      title: `${id} (${name}): ${what}`,
      state: { light: 'run', signal: 'red', trainZ: 30, trainVis: id === 'M3-6', shoe: true, car: false },
      figures,
    }));
  })(),
];

function placeBlock(b) {
  setState(b.state);
  for (const [who, kind, x, z, hd, extra] of b.figures) pose(CAST[who], kind, x, z, hd || 0, extra || {});
}

// ---------------------------------------------------------------- plan anchors & GB harness
const ANCHORS = {
  hotel: [-1.0, 0, -14.0],
  hotelDoor: [HOTEL_DOOR_X, 0, AVE_W0],
  aveMid: [22.0, 0, 0.0],
  vm1: [30.5, 0, -10.6],
  breath: [27.5, 0, -7.2],
  tvShop: [42.0, 0, -14.5],
  crossing: [55.2, 0, 0.0],
  northZebra: [55.2, 0, -7.2],
  shoe: [59.95, 0, 5.95],
  viaductBridge: [66.5, 0, 0.0],
  tealAwning: [47.5, 0, 21.6],
  vmTwin: [61.6, 0, 21.2],
  vacantLot: [40.8, 0, 38.2],
  garages: [41.8, 0, 56.0],
  clock852: [47.5, 0, 54.0],
  hive: [39.8, 0, 75.0],
  hiveDoor: [47.5, 0, 76.0],
  kaneko: [40.5, 0, 86.0],
  kurose: [26.4, 0, 86.0],
  southOffices: [14.0, 0, 16.5],
  openPillars: [66.5, 0, 74.0],
};

function proj(v3, c) {
  const p = new THREE.Vector3(v3[0], v3[1] || 0, v3[2]).project(c);
  return [(p.x * 0.5 + 0.5) * W, (-p.y * 0.5 + 0.5) * H];
}

let curShot = 'stills', curFrame = 0, lastMeta = null;

function renderFrame(f) {
  curFrame = f;
  if (curShot === 'plan') {
    applyVis({ showWest: true, showSouth: true, showNorth: true, showFar: true, showCat: false, showRain: false });
    setState({ light: 'plan', signal: 'red', trainZ: 0, trainVis: true, shoe: true, car: false });
    aimPlan();
    renderer.render(scene, ortho);
    const p0 = proj([0, 0, 0], ortho), p1 = proj([10, 0, 0], ortho);
    const pxPerM = Math.abs(p1[0] - p0[0]) / 10;
    lastMeta = {
      w: W, h: H, pxPerM,
      anchors: Object.fromEntries(Object.entries(ANCHORS).map(([k, v]) => [k, proj(v, ortho)])),
      cams: CAMS.map((c) => ({ id: c.id, mm: c.mm, pos: proj(c.pos, ortho), target: proj(c.target, ortho) })),
      route: ROUTE_PTS.map((p) => proj([p[0], 0, p[1]], ortho)),
      jackPath: [[48.0, 76.0], [52.5, 68.0], [58.6, 52.0], [58.6, 42.8], [58.6, 29.0]].map((p) => proj([p[0], 0, p[1]], ortho)),
      axis180: [[LINE_X, 0, 19.0], [LINE_X, 0, 46.5]].map((p) => proj(p, ortho)),
      bounds: {
        x0: proj([-12, 0, 0], ortho)[0], x1: proj([80, 0, 0], ortho)[0],
        z0: proj([0, 0, -22], ortho)[1], z1: proj([0, 0, 92], ortho)[1],
      },
      routeMetres: Math.round(sampleRoute(1).total),
    };
  } else if (curShot === 'block') {
    const b = BLOCKS[f % BLOCKS.length];
    applyVis({ showWest: true, showSouth: true, showNorth: true, showFar: true, showCat: false, showRain: false });
    placeBlock(b);
    setLight('plan');
    const [cx0, cx1, cz0, cz1] = b.crop;
    const cx = (cx0 + cx1) / 2, cz = (cz0 + cz1) / 2;
    const pw = cx1 - cx0, ph = cz1 - cz0, a = W / H;
    let hw = pw / 2, hh = ph / 2;
    if (a > pw / ph) hw = hh * a; else hh = hw / a;
    ortho.left = -hw; ortho.right = hw; ortho.top = hh; ortho.bottom = -hh;
    ortho.position.set(cx, 120, cz); ortho.up.set(0, 0, -1); ortho.lookAt(cx, 0, cz); ortho.updateProjectionMatrix();
    renderer.render(scene, ortho);
    lastMeta = {
      w: W, h: H,
      block: {
        id: b.id, title: b.title,
        paths: b.paths.map((p) => ({ ...p, px: p.pts.map((q) => proj([q[0], 0, q[1]], ortho)) })),
        notes: b.notes.map(([x, z, text]) => ({ text, px: proj([x, 0, z], ortho) })),
      },
    };
  } else if (curShot === 'over') {
    const ov = OVERS[f % OVERS.length];
    applyVis(ov.vis);
    setState({ light: 'run', signal: 'red', trainZ: f === 0 ? 0 : 28, trainVis: true, shoe: true, car: false });
    scene.background.setHex(0x0f1a26);
    scene.fog.color.setHex(0x0f1a26);
    scene.fog.density = 0.0020;
    hemi.color.setHex(0x9ec0d8);
    hemi.groundColor.setHex(0x28343e);
    hemi.intensity = 2.15; key.intensity = 1.35; fill.intensity = 1.05;
    aimCam(ov);
    renderer.render(scene, cam);
    lastMeta = { w: W, h: H, over: f };
  } else if (curShot === 'shots') {
    const s = SHOTS[f % SHOTS.length];
    const c = s.camDef || CAMS.find((x) => x.id === s.cam);
    applyVis({ showWest: true, showSouth: true, showNorth: true, showFar: true, showCat: true, showRain: true });
    placeBlock(s);
    aimCam(c);
    renderer.render(scene, cam);
    lastMeta = { w: W, h: H, name: s.id, title: s.title, cam: c.id };
  } else {
    const st = STILLS[f % STILLS.length];
    applyVis({ showWest: true, showSouth: true, showNorth: true, showFar: true, showCat: true, showRain: true });
    setState(st.state);
    aimCam(st.cam);
    renderer.render(scene, cam);
    lastMeta = { w: W, h: H, cam: st.cam.id, name: st.name, mode: f < 12 ? 'run' : 'coda' };
  }
  return renderer.domElement.toDataURL('image/png');
}

window.GB = {
  ready: true,
  setShot: (s) => { curShot = s; },
  frame: renderFrame,
  meta: () => lastMeta,
  info: () => ({ w: W, h: H, stills: STILLS.length, blocks: BLOCKS.length, shots: SHOTS.length, routeMetres: Math.round(sampleRoute(1).total), cams: CAMS.map((c) => `${c.id} ${c.name}`) }),
  _viewer: {
    scene, renderer, cam, ortho, CAMS, OVERS, BLOCKS, SHOTS, ROUTE_PTS, CAST, HD,
    setState, setLight, setSignal, setTrain, applyVis, aimCam, pose, placeBlock, sampleRoute, lensFov,
    lostShoe, carGrp, hemi, key, fill, LINE_X, Y_ROAD, Y_WALK,
  },
};
