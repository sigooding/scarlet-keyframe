// Unified 3D Boso Coast Map — ALL Boso Peninsula locations (s28–s50 + s59 cutaways) in ONE scene.
// Companion to Tokyo's world.js (12 sets).
//
// Coordinates: metres, x = east (Pacific Ocean), y = up, z = south (north = -z).
// True compass north matches Tokyo's world.js and roadside/style-sheets/continuity.md.
//
// ZONES (east -> west, following Jack's journey from the coast back inland toward Tokyo):
//   - s28 Fishing Town & Sea Wall (x = +38..+72, z = -38..+28):
//       Pacific Ocean east (+x), L-shaped concrete quay terrace (z = +3.5..+7.8), wide sea-wall
//       steps descending south (x = +60, z = +7.8..+11.6) flanked by 4 hauled-up fishing boats
//       with tarps & nets, salt-scoured 1-storey timber houses lining the coastal road west.
//   - s29 / s59 Mrs. Sakai's House (x = +42.0..+50.0, z = -4.2..+3.4):
//       6-tatami main room (east lace-curtain window, central patchwork kotatsu + tea, muted CRT
//       TV on south wall, black-and-gold lacquer butsudan altar in SW corner with Sakai's portrait
//       & receipts drawer, beige landline phone w/ red LED & tipped teacup for s59), NE genkan,
//       west rear kitchenette.
//   - s30 Country Highway & Black Fields (z = -22..-15, x = -92..+54):
//       Rain-slicked 2-lane road through dark rice paddies with wooden utility poles; dashed
//       "compressed inland drive (several km)" marker separates the coastal village from the inn.
//   - s31–s49 Roadside Inn (x = -39.4..-28.6, z = -2.0..+7.6, locked to roadside/style-sheets/continuity.md):
//       2-storey weathered wood & corrugated-tin inn (1F H=2.75 m, 2F H=2.55 m) + 1F rear kitchen
//       extension (z = +7.6..+10.8) with shallow sloping tin roof & gutter. Front wet gravel lot,
//       tall half-dead pole sign, glowing unbranded vending machine, muddy back yard, lone yard
//       lamp, wooden fence & toggleable intact/smashed farm gate, crooked pale muddy pickup, and
//       rutted farm track looping south & west back to the Country Highway (x = -59, z = -18).
//       Note continuity drifts flagged on blueprint sheets:
//         * Shipped s33/206 placed bath on 1F beside kitchen; s41–s43 & continuity.md lock it at
//           the south end of the 2F corridor so Jack slides out onto the 1F tin kitchen roof.
//         * Shipped s32/32-00 flipped lobby counter right / payphone left; loc-lobby.jpg &
//           continuity.md lock counter LEFT (east), pink payphone & CRT RIGHT (west).
//         * Shipped s31/31-00 placed red vending machine left of door; loc-inn-front.jpg locks right.
//
// Jobs (window.GB.setShot):
//   'plan'   — 0 = full Boso Coast master plan; 1 = Roadside Inn 1F (1:1); 2 = Roadside Inn 2F (1:1);
//              3 = Fishing Town & Mrs. Sakai's House (1:1).
//   'over'   — 0..3 = 4 aerial diorama overviews.
//   'places' — 0..7 = 8 in-world showcase tiles.
//   'links'  — 0..7 = 8 film-matched camera & seam/sightline checks (B1–B8).

import * as THREE from 'three';

const mq = new URL(import.meta.url).searchParams;
const lq = new URLSearchParams(location.search);
const qGet = (k) => mq.get(k) ?? lq.get(k);
const W = +(qGet('w') || 1280), H = +(qGet('h') || 720);
const IS_VIEWER = qGet('viewer') === '1';

const renderer = new THREE.WebGLRenderer({ antialias: true, preserveDrawingBuffer: true });
renderer.setSize(W, H);
renderer.setPixelRatio(IS_VIEWER ? Math.min(window.devicePixelRatio || 1, 2) : 1);
renderer.toneMapping = THREE.ACESFilmicToneMapping;
renderer.toneMappingExposure = 1.18;
renderer.outputColorSpace = THREE.SRGBColorSpace;
document.body.appendChild(renderer.domElement);

const scene = new THREE.Scene();
scene.background = new THREE.Color(0x0c1620);
scene.fog = new THREE.FogExp2(0x0c1620, 0.0028);

const cam = new THREE.PerspectiveCamera(42, W / H, 0.15, 520);
const ortho = new THREE.OrthographicCamera(-90, 90, 50, -50, 0.5, 420);

// ---------------------------------------------------------------- places & cameras
export const PLACES = [
  {
    id: 'town', name: 'Fishing Town & Sea Wall', short: 'Fishing Town', scenes: 's28',
    color: '#6ec4e8', link: 'exact', y: 0.0,
    bounds: [40, -34, 70, 26], center: [56, 2, 6], labelPos: [58, 7.5, 6],
    focus: { pos: [74, 15, 34], target: [54, 1.0, 2], fov: 42 },
    placeCam: { pos: [66, 9.5, 29], target: [56, 0.4, 5], fov: 42 },
    light: 'day', stage: 0, note: 'Boso coast quay, wide steps, 4 boats & salt-scoured houses',
  },
  {
    id: 'sakai', name: "Mrs. Sakai's House", short: "Sakai's House", scenes: 's29, s59',
    color: '#f2b866', link: 'exact', y: 0.0,
    bounds: [42.0, -4.2, 50.0, 3.4], center: [47.2, 1.2, 0.2], labelPos: [46.0, 5.8, -0.4],
    focus: { pos: [52.5, 6.2, -7.8], target: [47.2, 0.8, 0.6], fov: 40 },
    placeCam: { pos: [51.2, 4.9, -6.2], target: [47.4, 0.7, 0.6], fov: 40 },
    light: 'day', stage: 0, note: '6-tatami room, kotatsu, lace window, CRT TV & butsudan altar',
  },
  {
    id: 'highway', name: 'Country Highway & Sign', short: 'Highway (s30)', scenes: 's30, s50',
    color: '#9bb4c4', link: 'district', y: 0.0,
    bounds: [-80, -22, 48, -15], center: [0, 0.5, -18.5], labelPos: [0, 5.5, -18.5],
    focus: { pos: [0, 7.5, -24], target: [-32, 2.2, -12], fov: 42 },
    placeCam: { pos: [-2, 3.8, -19.2], target: [-32, 2.2, -13.0], fov: 42 },
    light: 'night', stage: 1, note: '2-lane road through dark fields; 1 dim headlight & half-dead sign',
  },
  {
    id: 'inn-front', name: 'Roadside Inn & Gravel Lot', short: 'Inn Front', scenes: 's31, s38–39',
    color: '#ffae52', link: 'exact', y: 0.0,
    bounds: [-48, -15, -20, -2], center: [-34, 2, -6], labelPos: [-34, 10.5, -2],
    focus: { pos: [-33.0, 8.8, -31], target: [-33.0, 2.4, 0], fov: 52 },
    placeCam: { pos: [-33.0, 4.8, -30.5], target: [-33.0, 2.4, 0], fov: 54 },
    light: 'night', stage: 3, note: 'Wet gravel lot, glowing vending machine, Jack car + 4 black sedans',
  },
  {
    id: 'inn-lobby', name: 'Inn 1F Lobby & Stairs', short: '1F Lobby', scenes: 's32, s35, s40, s45',
    color: '#ff74b8', link: 'exact', y: 0.0,
    bounds: [-39.4, -2.0, -28.6, 4.6], center: [-33.5, 1.4, 0.6], labelPos: [-31.0, 4.2, -0.5],
    focus: { pos: [-26.5, 6.2, -6.5], target: [-33.6, 1.1, 1.2], fov: 40 },
    placeCam: { pos: [-38.0, 4.8, -5.8], target: [-33.2, 1.0, 1.2], fov: 42 },
    light: 'night', stage: 2, floor: 1, note: 'Counter & keys E (left), pink payphone & baseball CRT W (right)',
  },
  {
    id: 'inn-kitchen', name: 'Inn 1F Corridor & Kitchen', short: '1F Kitchen', scenes: 's33, s37, s44, s46',
    color: '#58d6b8', link: 'exact', y: 0.0,
    bounds: [-39.4, 2.6, -29.8, 10.8], center: [-34.6, 1.4, 6.8], labelPos: [-37.0, 4.0, 7.2],
    focus: { pos: [-27.5, 6.8, 13.5], target: [-34.8, 1.1, 6.8], fov: 40 },
    placeCam: { pos: [-28.2, 5.8, 12.2], target: [-35.2, 1.0, 7.0], fov: 42 },
    light: 'night', stage: 2, floor: 1, note: 'Pantry door E (left), open steel kitchen W (right), bolted back door',
  },
  {
    id: 'inn-2f', name: "Inn 2F Jack's Room & Bath", short: '2F Room/Bath', scenes: 's34, s39, s41–42',
    color: '#6cb8ff', link: 'exact', y: 2.75,
    bounds: [-39.4, -2.0, -28.6, 7.6], center: [-35.0, 4.0, 2.8], labelPos: [-37.2, 7.0, 2.8],
    focus: { pos: [-45.5, 9.8, 10.5], target: [-34.8, 3.6, 2.8], fov: 40 },
    placeCam: { pos: [-44.5, 8.8, 9.8], target: [-34.8, 3.6, 2.8], fov: 42 },
    light: 'night', stage: 2, floor: 2, note: 'Front room (lot view), shoji W wall, back 2F bath w/ tub & window',
  },
  {
    id: 'inn-yard', name: 'Back Porch, Roof & Gate', short: 'Back Yard', scenes: 's37, s43, s47–49',
    color: '#ff524c', link: 'exact', y: 0.0,
    bounds: [-45.5, 10.8, -24.5, 24.5], center: [-36.0, 1.5, 17.5], labelPos: [-36.0, 6.2, 20.0],
    focus: { pos: [-48.5, 8.8, 29.5], target: [-36.2, 1.8, 14.5], fov: 42 },
    placeCam: { pos: [-47.0, 7.2, 26.8], target: [-36.0, 1.8, 14.5], fov: 42 },
    light: 'night', stage: 5, note: 'Sloping tin roof, gutter, porch step, crooked pickup & farm gate',
  },
];

export const STAGES = [
  { id: 's28-29', name: 's28–29: Day Visit', light: 'day', desc: 'Fishing town & Mrs. Sakai (tea & receipts)' },
  { id: 's30', name: 's30: Highway', light: 'night', desc: 'Jack drives west, 1 dim headlight, half-dead sign' },
  { id: 's32-37', name: 's32–37: Quiet Night', light: 'night', desc: 'Sole car in lot; Jack in 2F room; Mrs. Noda smoking' },
  { id: 's38-42', name: 's38–42: Raid Begins', light: 'night', desc: '4 black sedans, 8 masked men, Jack flees 2F hall' },
  { id: 's43-46', name: 's43–46: Roof/Blackout', light: 'blackout', desc: 'Tin roof drop; lobby lights off; Nodas in pantry' },
  { id: 's47-49', name: 's47–49: Gate Escape', light: 'night', desc: 'Pickup smashes wooden farm gate onto track' },
  { id: 's59', name: 's59: Empty Phone', light: 'day', desc: "Mrs. Sakai's house empty; teacup tipped; phone rings" },
];

export const LINKS = [
  { id: 'b1-seawall', short: 'B1 Sea Wall', title: 'B1 (s28/203): Sea Wall Steps, Boats & Jack Car', pos: [60.0, 0.2, 21.8], target: [59.8, 0.1, 6.2], fov: 44, light: 'day', stage: 0, cut: false, floor: 0, sakaiCut: false },
  { id: 'b2-sakai', short: 'B2 Kotatsu', title: "B2 (s29/204): Mrs. Sakai's House — Kotatsu & Altar", pos: [47.75, 0.98, -2.05], target: [47.6, 0.78, 2.25], fov: 44, light: 'day', stage: 0, cut: false, floor: 0, sakaiCut: 'north' },
  { id: 'b3-highway', short: 'B3 Highway', title: 'B3 (s30/205): Country Highway & Half-Dead Sign', pos: [-2.0, 2.0, -17.2], target: [-28.0, 2.2, -13.0], fov: 42, light: 'night', stage: 1, cut: false, floor: 0, sakaiCut: false },
  { id: 'b4-innfront', short: 'B4 4 Sedans', title: 'B4 (s38/173): Inn Front, Sign, Vending & 4 Sedans', pos: [-32.8, 2.1, -30.5], target: [-32.8, 2.3, -2.0], fov: 56, light: 'night', stage: 3, cut: false, floor: 0, sakaiCut: false },
  { id: 'b5-lobby', short: 'B5 Lobby', title: 'B5 (s32/loc-lobby): Counter E, Payphone W, Stairs', pos: [-33.4, 1.50, -1.85], target: [-33.2, 1.28, 2.6], fov: 76, light: 'night', stage: 2, cut: false, floor: 0, sakaiCut: false },
  { id: 'b6-curtain', short: 'B6 2F POV', title: 'B6 (s39/175): Jack 2F Window -> 4 Sedans & Men', pos: [-36.0, 4.35, -1.92], target: [-34.0, 0.8, -10.2], fov: 56, light: 'night', stage: 3, cut: false, floor: 0, sakaiCut: false },
  { id: 'b7-tinroof', short: 'B7 Tin Roof', title: 'B7 (s43/loc-yard): 2F Bath Window -> Tin Roof -> Door', pos: [-26.2, 5.2, 15.8], target: [-35.2, 2.4, 9.2], fov: 42, light: 'night', stage: 4, cut: false, floor: 0, sakaiCut: false },
  { id: 'b8-gate', short: 'B8 Farm Gate', title: 'B8 (s49/463): Pickup Smashing Farm Gate to Track', pos: [-40.8, 2.0, 33.2], target: [-38.2, 1.3, 21.5], fov: 50, light: 'night', stage: 5, cut: false, floor: 0, sakaiCut: false },
];

export const OVERS = [
  { id: 'south-night', title: 'South Hero Cutaway (Inn W, Coast E, Night)', pos: [6, 66, 94], target: [6, 1, 2], fov: 42, light: 'night', stage: 3, cut: true, floor: 2, routes: true, rain: true },
  { id: 'east-day', title: 'SE Coastal Day: Fishing Town -> Highway -> Inn', pos: [92, 42, 68], target: [20, 1, -4], fov: 42, light: 'day', stage: 0, cut: true, floor: 0, routes: true, rain: true },
  { id: 'inn-raid', title: 'Inn Raid Aerial Cutaway (1F/2F + Escape Path)', pos: [-14, 28, 34], target: [-35, 2.0, 4], fov: 42, light: 'night', stage: 4, cut: true, floor: 2, routes: true, rain: true },
  { id: 'shells-day', title: 'Full Shells Overview (Overcast Day)', pos: [-10, 66, 98], target: [10, 1.5, 2], fov: 42, light: 'day', stage: 2, cut: false, floor: 0, routes: false, rain: false },
];

const PLANS = [
  { id: 'master', title: 'BOSO COAST MASTER PLAN (s28–s50)', crop: [-82, 92, -40, 42] },
  { id: 'inn-1f', title: 'ROADSIDE INN — 1F FLOOR PLAN & YARD (1:1)', crop: [-47.5, -19.8, -16.0, 28.0] },
  { id: 'inn-2f', title: 'ROADSIDE INN — 2F FLOOR PLAN (1:1)', crop: [-41.8, -26.2, -4.8, 13.5] },
  { id: 'sakai', title: "FISHING TOWN & MRS. SAKAI'S HOUSE (1:1)", crop: [39.0, 70.5, -10.5, 24.5] },
];

// ---------------------------------------------------------------- procedural textures & helpers
function makeTex(w, h, draw, rx = 1, ry = 1) {
  const c = document.createElement('canvas'); c.width = w; c.height = h;
  draw(c.getContext('2d'), w, h);
  const t = new THREE.CanvasTexture(c);
  t.colorSpace = THREE.SRGBColorSpace;
  t.wrapS = t.wrapT = THREE.RepeatWrapping;
  t.repeat.set(rx, ry);
  return t;
}
function drawStrokes(g, strokes, cx, cy, sz, color, lw = 3) {
  g.strokeStyle = color; g.lineWidth = lw; g.lineCap = 'round'; g.lineJoin = 'round';
  const h = sz / 2;
  for (const pts of strokes) {
    g.beginPath();
    pts.forEach(([px, py], i) => {
      const x = cx - h + px * sz, y = cy - h + py * sz;
      if (i === 0) g.moveTo(x, y); else g.lineTo(x, y);
    });
    g.stroke();
  }
}
const matCache = new Map();
function mat(hex, opts = {}) {
  const key = `${hex}_${JSON.stringify(opts)}`;
  if (!matCache.has(key)) matCache.set(key, new THREE.MeshLambertMaterial({ color: hex, ...opts }));
  return matCache.get(key);
}
function glow(hex, opts = {}) {
  return new THREE.MeshBasicMaterial({ color: hex, ...opts });
}
function box(w, h, d, x, y, z, m, { parent = scene, rx = 0, ry = 0, rz = 0 } = {}) {
  const o = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), typeof m === 'number' ? mat(m) : m);
  o.position.set(x, y, z); o.rotation.set(rx, ry, rz); parent.add(o); return o;
}
function slab(x0, x1, y0, y1, z0, z1, m, opts = {}) {
  return box(x1 - x0, y1 - y0, z1 - z0, (x0 + x1) / 2, (y0 + y1) / 2, (z0 + z1) / 2, m, opts);
}
function cyl(rt, rb, h, x, y, z, m, { parent = scene, seg = 10, rx = 0, ry = 0, rz = 0 } = {}) {
  const o = new THREE.Mesh(new THREE.CylinderGeometry(rt, rb, h, seg), typeof m === 'number' ? mat(m) : m);
  o.position.set(x, y, z); o.rotation.set(rx, ry, rz); parent.add(o); return o;
}
function plane(w, h, m, x, y, z, rx = 0, ry = 0, parent = scene) {
  const o = new THREE.Mesh(new THREE.PlaneGeometry(w, h), typeof m === 'number' ? mat(m, { side: THREE.DoubleSide }) : m);
  o.position.set(x, y, z); o.rotation.set(rx, ry, 0); parent.add(o); return o;
}
function addWire(p0, p1, sag, parent) {
  const pts = [];
  for (let i = 0; i <= 10; i++) {
    const t = i / 10;
    pts.push(new THREE.Vector3(
      p0[0] + (p1[0] - p0[0]) * t,
      p0[1] + (p1[1] - p0[1]) * t - Math.sin(t * Math.PI) * sag,
      p0[2] + (p1[2] - p0[2]) * t,
    ));
  }
  parent.add(new THREE.Line(new THREE.BufferGeometry().setFromPoints(pts), new THREE.LineBasicMaterial({ color: 0x1a2228 })));
}
function addRibbon(pts, color, width = 0.28, yOff = 0.08, parent = scene, dashed = false) {
  const vecs = pts.map(([x, y, z]) => new THREE.Vector3(x, y + yOff, z));
  if (dashed) {
    const g = new THREE.BufferGeometry().setFromPoints(vecs);
    const l = new THREE.Line(g, new THREE.LineDashedMaterial({ color, dashSize: 0.9, gapSize: 0.6 }));
    l.computeLineDistances();
    parent.add(l);
    return l;
  }
  const grp = new THREE.Group();
  for (let i = 0; i < vecs.length - 1; i++) {
    const a = vecs[i], b = vecs[i + 1], d = new THREE.Vector3().subVectors(b, a), len = d.length();
    if (len < 0.01) continue;
    const m = new THREE.Mesh(new THREE.CylinderGeometry(width * 0.45, width * 0.45, len, 6), glow(color));
    m.position.copy(a).add(b).multiplyScalar(0.5);
    m.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), d.clone().normalize());
    grp.add(m);
  }
  parent.add(grp);
  return grp;
}
function addPuddle(x, z, w, d, r, g, b, a = 0.26, y = 0.035, parent = scene) {
  const m = new THREE.MeshBasicMaterial({
    map: makeTex(64, 64, (c) => {
      const gr = c.createRadialGradient(32, 32, 4, 32, 32, 31);
      gr.addColorStop(0, `rgba(${r},${g},${b},${a})`);
      gr.addColorStop(1, `rgba(${r},${g},${b},0)`);
      c.fillStyle = gr; c.fillRect(0, 0, 64, 64);
    }),
    transparent: true, depthWrite: false,
  });
  return plane(w, d, m, x, y, z, -Math.PI / 2, 0, parent);
}

// Materials
const fieldMat = new THREE.MeshLambertMaterial({
  map: makeTex(256, 256, (g, w, h) => {
    g.fillStyle = '#314030'; g.fillRect(0, 0, w, h);
    for (let y = 0; y < h; y += 64) {
      for (let x = 0; x < w; x += 64) {
        const v = ((x * 7 + y * 13) % 15) - 7;
        g.fillStyle = `rgb(${48 + v},${62 + v},${46 + v})`;
        g.fillRect(x + 3, y + 3, 58, 58);
        g.fillStyle = 'rgba(116,148,162,0.18)';
        for (let k = 0; k < 10; k++) g.fillRect(x + 6 + (k * 17) % 44, y + 6 + (k * 29) % 44, 10, 4);
      }
      g.fillStyle = '#47523e'; g.fillRect(0, y, w, 4); g.fillRect(y, 0, 4, h); // earthen aze bunds
    }
  }, 10, 7),
});
const seaTex = makeTex(256, 256, (g, w, h) => {
  const gr = g.createLinearGradient(0, 0, w, 0);
  gr.addColorStop(0, '#445d66'); gr.addColorStop(0.5, '#344c56'); gr.addColorStop(1, '#263c46');
  g.fillStyle = gr; g.fillRect(0, 0, w, h);
  for (let i = 0; i < 240; i++) {
    const x = (i * 53) % w, y = (i * 97) % h, l = 10 + (i * 19) % 28;
    g.fillStyle = i % 5 === 0 ? 'rgba(205,222,226,0.22)' : 'rgba(18,30,36,0.22)';
    g.fillRect(x, y, 2, l);
  }
}, 4, 8);
const seaMat = new THREE.MeshLambertMaterial({ map: seaTex });
const asphaltMat = new THREE.MeshLambertMaterial({
  map: makeTex(128, 128, (g, w, h) => {
    g.fillStyle = '#2c3338'; g.fillRect(0, 0, w, h);
    for (let i = 0; i < 800; i++) {
      const v = 38 + (i * 23) % 24;
      g.fillStyle = `rgb(${v},${v + 5},${v + 9})`;
      g.fillRect((i * 41) % w, (i * 71) % h, 2, 2);
    }
  }, 12, 2),
});
const gravelMat = new THREE.MeshLambertMaterial({
  map: makeTex(128, 128, (g, w, h) => {
    g.fillStyle = '#566068'; g.fillRect(0, 0, w, h);
    for (let i = 0; i < 1200; i++) {
      const v = 68 + (i * 31) % 52;
      g.fillStyle = `rgb(${v},${v + 5},${v + 8})`;
      g.fillRect((i * 37) % w, (i * 59) % h, 2, 2);
    }
  }, 6, 3),
});
const mudMat = new THREE.MeshLambertMaterial({
  map: makeTex(128, 128, (g, w, h) => {
    g.fillStyle = '#4c4538'; g.fillRect(0, 0, w, h);
    for (let i = 0; i < 700; i++) {
      const v = 56 + (i * 19) % 30;
      g.fillStyle = i % 7 === 0 ? `rgba(104,132,148,0.48)` : `rgb(${v + 12},${v + 6},${v - 2})`;
      g.fillRect((i * 47) % w, (i * 83) % h, 3, 2);
    }
  }, 5, 4),
});
const concreteMat = new THREE.MeshLambertMaterial({
  map: makeTex(128, 128, (g, w, h) => {
    g.fillStyle = '#5a6265'; g.fillRect(0, 0, w, h);
    g.fillStyle = 'rgba(28,34,36,0.28)';
    for (let y = 0; y < h; y += 32) g.fillRect(0, y, w, 2);
    for (let i = 0; i < 500; i++) g.fillRect((i * 29) % w, (i * 61) % h, 2, 3);
  }, 6, 2),
});
const tatamiMat = new THREE.MeshLambertMaterial({
  map: makeTex(128, 128, (g, w, h) => {
    g.fillStyle = '#a89f72'; g.fillRect(0, 0, w, h);
    for (let i = 0; i < 128; i += 2) { g.fillStyle = i % 4 ? 'rgba(80,74,44,0.10)' : 'rgba(220,214,170,0.08)'; g.fillRect(0, i, w, 1); }
    g.strokeStyle = '#334632'; g.lineWidth = 4;
    g.strokeRect(2, 2, 60, 124); g.strokeRect(66, 2, 60, 124);
  }, 2, 1.5),
});
const kotatsuQuiltMat = new THREE.MeshLambertMaterial({
  map: makeTex(64, 64, (g, w, h) => {
    const cols = ['#4a463a', '#3a4a58', '#685b48', '#2e3842', '#786b56'];
    for (let y = 0; y < h; y += 16) for (let x = 0; x < w; x += 16) {
      g.fillStyle = cols[((x + y) / 16 + (x / 16) * 2) % cols.length];
      g.fillRect(x, y, 16, 16);
      g.strokeStyle = 'rgba(20,18,16,0.35)'; g.strokeRect(x, y, 16, 16);
    }
  }),
});
const woodFloorMat = new THREE.MeshLambertMaterial({
  map: makeTex(128, 128, (g, w, h) => {
    g.fillStyle = '#4e3724'; g.fillRect(0, 0, w, h);
    for (let x = 0; x < w; x += 12) {
      g.fillStyle = x % 24 ? '#583f2a' : '#44301f'; g.fillRect(x, 0, 11, h);
      g.fillStyle = '#281a10'; g.fillRect(x + 11, 0, 1, h);
    }
  }, 1, 3),
});
const tinRoofMat = new THREE.MeshLambertMaterial({
  map: makeTex(128, 128, (g, w, h) => {
    g.fillStyle = '#5a6368'; g.fillRect(0, 0, w, h);
    for (let x = 0; x < w; x += 6) {
      g.fillStyle = x % 12 ? '#687278' : '#495257'; g.fillRect(x, 0, 5, h);
    }
    for (let i = 0; i < 40; i++) {
      g.fillStyle = 'rgba(116,66,42,0.36)';
      g.fillRect((i * 31) % w, (i * 47) % h, 8 + (i % 10), 14 + (i % 18));
    }
  }, 4, 2),
});
const tileRoofMat = new THREE.MeshLambertMaterial({
  map: makeTex(64, 64, (g, w, h) => {
    g.fillStyle = '#2e353a'; g.fillRect(0, 0, w, h);
    for (let y = 0; y < h; y += 8) {
      g.fillStyle = '#3c454c'; g.fillRect(0, y, w, 3);
      g.fillStyle = '#20262a'; g.fillRect(0, y + 6, w, 2);
    }
  }, 4, 3),
});
const creamTileMat = new THREE.MeshLambertMaterial({
  map: makeTex(128, 128, (g, w, h) => {
    g.fillStyle = '#c8be9e'; g.fillRect(0, 0, w, h);
    g.strokeStyle = '#7e765c'; g.lineWidth = 2;
    for (let i = 0; i <= 128; i += 16) { g.beginPath(); g.moveTo(i, 0); g.lineTo(i, 128); g.stroke(); g.beginPath(); g.moveTo(0, i); g.lineTo(128, i); g.stroke(); }
    g.fillStyle = 'rgba(72,62,40,0.22)'; g.fillRect(0, 92, 128, 36);
  }, 2, 1.5),
});
const shojiMat = new THREE.MeshBasicMaterial({
  map: makeTex(64, 128, (g, w, h) => {
    g.fillStyle = '#d9cfb2'; g.fillRect(0, 0, w, h);
    g.strokeStyle = '#4c3826'; g.lineWidth = 3;
    for (let x = 0; x <= w; x += 16) { g.beginPath(); g.moveTo(x, 0); g.lineTo(x, h); g.stroke(); }
    for (let y = 0; y <= h; y += 16) { g.beginPath(); g.moveTo(0, y); g.lineTo(w, y); g.stroke(); }
  }, 2, 1),
  transparent: true, opacity: 0.92, side: THREE.DoubleSide,
});
const shojiShotMat = new THREE.MeshBasicMaterial({
  map: makeTex(64, 128, (g, w, h) => {
    g.fillStyle = '#d4c9a8'; g.fillRect(0, 0, w, h);
    g.strokeStyle = '#4c3826'; g.lineWidth = 3;
    for (let x = 0; x <= w; x += 16) { g.beginPath(); g.moveTo(x, 0); g.lineTo(x, h); g.stroke(); }
    for (let y = 0; y <= h; y += 16) { g.beginPath(); g.moveTo(0, y); g.lineTo(w, y); g.stroke(); }
    g.fillStyle = '#181412';
    for (const [hx, hy] of [[18, 44], [28, 48], [38, 42], [48, 52], [24, 62], [42, 58]]) {
      g.beginPath(); g.arc(hx, hy, 4.2, 0, Math.PI * 2); g.fill();
    }
  }, 2, 1),
  transparent: true, opacity: 0.92, side: THREE.DoubleSide,
});
const weatheredWoodMat = new THREE.MeshLambertMaterial({
  map: makeTex(128, 128, (g, w, h) => {
    g.fillStyle = '#4f4c42'; g.fillRect(0, 0, w, h);
    for (let y = 0; y < h; y += 10) {
      g.fillStyle = y % 20 ? '#5b564a' : '#434036'; g.fillRect(0, y, w, 9);
      g.fillStyle = 'rgba(20,18,14,0.3)'; g.fillRect(0, y + 9, w, 1);
    }
  }, 3, 2),
});
const saltHouseMat = (base, rust = '#7a4a3a') => new THREE.MeshLambertMaterial({
  map: makeTex(128, 128, (g, w, h) => {
    g.fillStyle = base; g.fillRect(0, 0, w, h);
    g.fillStyle = rust;
    g.fillRect(0, 92, w, 36);
    for (let i = 0; i < 18; i++) g.fillRect((i * 23) % w, 72 + (i * 11) % 30, 8, 28);
    g.fillStyle = 'rgba(30,36,40,0.16)';
    for (let x = 0; x < w; x += 8) g.fillRect(x, 0, 1, h);
  }, 2, 1),
});
const tvBaseballMat = new THREE.MeshBasicMaterial({
  map: makeTex(64, 48, (g, w, h) => {
    g.fillStyle = '#4e7c94'; g.fillRect(0, 0, w, h);
    g.fillStyle = '#7ba882'; g.fillRect(0, 22, w, 26);
    g.fillStyle = '#c8c4b0'; g.beginPath(); g.moveTo(32, 24); g.lineTo(44, 34); g.lineTo(32, 42); g.lineTo(20, 34); g.closePath(); g.fill();
    g.fillStyle = '#ffffff'; g.fillRect(30, 29, 3, 5); g.fillRect(24, 32, 3, 5);
  }),
});
const keyCaseMat = new THREE.MeshLambertMaterial({
  map: makeTex(128, 96, (g, w, h) => {
    g.fillStyle = '#8d7454'; g.fillRect(0, 0, w, h);
    g.strokeStyle = '#3c2614'; g.lineWidth = 6; g.strokeRect(3, 3, w - 6, h - 6);
    const cols = ['#c84840', '#4888b8', '#d4b448', '#529864', '#c88844'];
    for (let r = 0; r < 3; r++) for (let c = 0; c < 6; c++) {
      g.fillStyle = cols[(r * 6 + c) % cols.length];
      g.fillRect(14 + c * 18, 16 + r * 24, 7, 15);
    }
  }),
});
const poleSignMat = new THREE.MeshBasicMaterial({
  map: makeTex(96, 256, (g, w, h) => {
    g.fillStyle = '#242a2e'; g.fillRect(0, 0, w, h);
    // Half its bulbs dead: top glowing warm, bottom dark & rusted!
    const gr = g.createLinearGradient(0, 0, 0, h * 0.56);
    gr.addColorStop(0, '#ffd88a'); gr.addColorStop(1, '#c89242');
    g.fillStyle = gr; g.fillRect(8, 8, w - 16, h * 0.48);
    g.fillStyle = '#32383c'; g.fillRect(8, h * 0.56, w - 16, h * 0.40);
    // Bulb dots down left (dead) and right (half lit)
    for (let y = 14; y < h - 10; y += 16) {
      g.fillStyle = y < h * 0.52 ? '#fff6d8' : '#3a4044';
      g.fillRect(w - 7, y, 4, 6);
      g.fillStyle = (y > 40 && y < 100) ? '#ffe8a8' : '#2e3438';
      g.fillRect(3, y, 4, 6);
    }
    // Procedural inn kanji strokes (宿 / 旅 style)
    drawStrokes(g, [[[0.5,0.08],[0.5,0.22]],[[0.18,0.22],[0.82,0.22]],[[0.18,0.22],[0.16,0.34]],[[0.82,0.22],[0.84,0.34]],[[0.30,0.40],[0.20,0.68]],[[0.26,0.56],[0.26,0.88]],[[0.42,0.40],[0.80,0.40]],[[0.60,0.40],[0.56,0.54]],[[0.46,0.54],[0.78,0.54],[0.78,0.86],[0.46,0.86],[0.46,0.54]],[[0.46,0.70],[0.78,0.70]]], w / 2, 72, 54, '#24180c', 4);
    drawStrokes(g, [[[0.5,0.1],[0.5,0.26]],[[0.16,0.26],[0.84,0.26]],[[0.24,0.26],[0.20,0.88]],[[0.56,0.36],[0.56,0.60]],[[0.56,0.48],[0.80,0.48]],[[0.38,0.60],[0.78,0.60],[0.78,0.86],[0.38,0.86],[0.38,0.60]]], w / 2, 184, 52, '#544a40', 4);
  }),
});

// ---------------------------------------------------------------- scene groups
const terrainGrp = new THREE.Group();
const townGrp = new THREE.Group();
const sakaiCoreGrp = new THREE.Group();
const sakaiNorthGrp = new THREE.Group();
const sakaiRoofGrp = new THREE.Group();
const inn1FGrp = new THREE.Group();
const inn1FNorthGrp = new THREE.Group();
const innExtRoofGrp = new THREE.Group();
const inn2FGrp = new THREE.Group();
const innRoofGrp = new THREE.Group();
const yardGrp = new THREE.Group();
const vehGrp = new THREE.Group();
const castGrp = new THREE.Group();
const routesGrp = new THREE.Group();
const rainGrp = new THREE.Group();
scene.add(
  terrainGrp, townGrp, sakaiCoreGrp, sakaiNorthGrp, sakaiRoofGrp,
  inn1FGrp, inn1FNorthGrp, innExtRoofGrp, inn2FGrp, innRoofGrp,
  yardGrp, vehGrp, castGrp, routesGrp, rainGrp,
);

// ---------------------------------------------------------------- 1. Terrain, Pacific Ocean, Highway & Slipway
slab(-94, 56.2, -3.2, 0.0, -56, 56, fieldMat, { parent: terrainGrp });
// Gentle dark wooded Boso hills framing north/south & west of village
const addTree = (x, z, h = 6.5, parent = terrainGrp) => {
  cyl(0.14, 0.22, h * 0.35, x, h * 0.175, z, 0x2c241c, { seg: 6, parent });
  cyl(0.2, h * 0.28, h * 0.78, x, h * 0.62, z, 0x1e2c22, { seg: 7, parent });
};
for (let i = 0; i < 42; i++) {
  const x = -84 + ((i * 37) % 120);
  const z = i % 2 === 0 ? -44 + ((i * 13) % 12) : 34 + ((i * 17) % 14);
  if (x > -64 && x < -54 && z > 20) continue; // keep farm track clear
  addTree(x, z, 5.2 + (i % 5) * 1.1);
}
for (let i = 0; i < 12; i++) addTree(32 + (i * 3) % 7, -36 + i * 5.2, 5.5 + (i % 3));

// Pacific Ocean east (+x)
const seaMesh = plane(82, 132, seaMat, 96, -2.2, 0, -Math.PI / 2, 0, terrainGrp);
// Shoreline foam band
plane(1.8, 128, glow(0xc8d8dc, { transparent: true, opacity: 0.32 }), 58.2, -2.12, 0, -Math.PI / 2, 0, terrainGrp);
plane(1.4, 24, glow(0xc8d8dc, { transparent: true, opacity: 0.36 }), 69.2, -2.12, 18, -Math.PI / 2, 0, terrainGrp);

// Concrete coastal sea wall & L-shaped quay terrace (s28/203 + uncut-716!)
slab(55.4, 57.6, -2.4, 0.04, -52, 7.8, concreteMat, { parent: terrainGrp }); // main N-S seawall
slab(55.8, 56.45, 0.04, 0.68, -52, 4.2, 0x4c5457, { parent: terrainGrp });   // low road parapet
slab(57.2, 65.2, -2.4, 0.04, 3.4, 7.8, concreteMat, { parent: terrainGrp }); // L-quay terrace (car atop!)
slab(55.4, 57.6, -2.4, 0.04, 25.5, 52, concreteMat, { parent: terrainGrp }); // south seawall
slab(54.2, 70.0, -2.35, -1.65, 7.8, 25.5, concreteMat, { parent: terrainGrp }); // lower boat slipway apron
// 11 weathered wide concrete sea-wall steps descending SOUTH (x=58.2..61.8, z=7.8..11.6)
for (let i = 0; i < 11; i++) {
  const yTop = -0.02 - i * 0.148;
  slab(58.0, 62.0, -1.7, yTop, 7.8 + i * 0.34, 8.16 + i * 0.34, i % 2 ? 0x525a5d : 0x464e51, { parent: terrainGrp });
}
// Wet coastal rocks / tetrapods north & south of slipway
for (const [rx, rz, rs] of [[59, -8, 1.3], [60.8, -14, 1.5], [58.8, -22, 1.4], [61, -30, 1.6], [59.5, 29, 1.5], [61.5, 34, 1.4], [59, 40, 1.6]]) {
  box(rs, rs * 0.85, rs * 1.1, rx, -1.8, rz, 0x3b4448, { ry: rx * 0.7, parent: terrainGrp });
}
// 4 hauled-up white-and-blue wooden Japanese fishing boats w/ tarps & nets (s28/203!)
function addBoat(x, z, ry) {
  const g = new THREE.Group(); g.position.set(x, -1.62, z); g.rotation.y = ry; terrainGrp.add(g);
  box(1.55, 0.62, 4.9, 0, 0.36, 0, 0xcfd6d8, { parent: g }); // hull
  cyl(0.08, 0.78, 1.5, 0, 0.36, -3.15, 0xcfd6d8, { seg: 4, rx: -Math.PI / 2, ry: Math.PI / 4, parent: g }); // bow
  box(1.64, 0.10, 5.0, 0, 0.68, 0, 0x2c6486, { parent: g }); // blue gunwale trim
  box(1.22, 0.12, 3.8, 0, 0.56, 0.2, 0x8ea8a6, { parent: g }); // inner deck
  box(0.95, 0.42, 1.45, 0, 0.82, 0.15, 0x1e6b62, { parent: g }); // teal/green tarp
  box(0.42, 0.65, 0.38, 0, 0.78, 2.55, 0x26323a, { parent: g }); // outboard motor
  cyl(0.38, 0.42, 0.18, x < 60 ? 1.05 : -1.05, 0.09, -0.6, 0x262a28, { seg: 8, parent: g }); // coiled net
}
addBoat(56.6, 14.8, 0.14);
addBoat(57.2, 20.6, -0.06);
addBoat(63.9, 14.6, -0.12);
addBoat(66.2, 18.8, 0.18);

// Coastal road (N-S, x=50.5..55.8) & 2-lane Country Highway (E-W, z=-22..-15)
plane(5.4, 96, asphaltMat, 53.2, 0.025, 0, -Math.PI / 2, 0, terrainGrp);
plane(148, 7.2, asphaltMat, -18, 0.028, -18.5, -Math.PI / 2, 0, terrainGrp);
for (let x = -90; x < 48; x += 5.0) slab(x, x + 2.4, 0.02, 0.036, -18.6, -18.4, 0xc8d0d2, { parent: terrainGrp });
// White highway edge lines
slab(-92, 50, 0.02, 0.035, -21.8, -21.65, 0x8d989c, { parent: terrainGrp });
slab(-92, 50, 0.02, 0.035, -15.35, -15.2, 0x8d989c, { parent: terrainGrp });
// Wooden utility poles + sagging wires along highway & coastal road
const hwPoles = [-80, -60, -40, -18, 4, 26, 48];
for (let i = 0; i < hwPoles.length; i++) {
  const px = hwPoles[i];
  cyl(0.09, 0.14, 8.2, px, 4.1, -22.8, 0x3b332b, { seg: 6, parent: terrainGrp });
  box(1.5, 0.09, 0.09, px, 7.6, -22.8, 0x2e2822, { parent: terrainGrp });
  if (i > 0) addWire([hwPoles[i - 1], 7.6, -22.8], [px, 7.6, -22.8], 0.55, terrainGrp);
}
for (let z = -34; z <= 18; z += 17) {
  cyl(0.09, 0.14, 7.6, 50.2, 3.8, z, 0x3b332b, { seg: 6, parent: terrainGrp });
  box(0.09, 0.09, 1.3, 50.2, 7.1, z, 0x2e2822, { parent: terrainGrp });
  if (z > -34) addWire([50.2, 7.1, z - 17], [50.2, 7.1, z], 0.45, terrainGrp);
}

// ---------------------------------------------------------------- 2. Fishing Town Houses & Mrs. Sakai's House (s28–s29, s59)
function addGableRoof(w, d, h, x, yBase, z, rMat, parent, axis = 'x') {
  const g = new THREE.Group(); g.position.set(x, yBase, z);
  const shape = new THREE.Shape();
  const span = axis === 'x' ? d : w, len = axis === 'x' ? w : d;
  shape.moveTo(-span / 2, 0); shape.lineTo(0, h); shape.lineTo(span / 2, 0); shape.closePath();
  const geo = new THREE.ExtrudeGeometry(shape, { depth: len, bevelEnabled: false });
  geo.translate(0, 0, -len / 2);
  const m = new THREE.Mesh(geo, rMat);
  if (axis === 'x') m.rotation.y = Math.PI / 2;
  g.add(m); parent.add(g); return g;
}
function addTownHouse(x0, x1, z0, z1, h, wallHex, rustHex) {
  const cx = (x0 + x1) / 2, cz = (z0 + z1) / 2, w = x1 - x0, d = z1 - z0;
  box(w, h, d, cx, h / 2, cz, saltHouseMat(wallHex, rustHex), { parent: townGrp });
  addGableRoof(w + 0.5, d + 0.6, 1.55, cx, h, cz, tileRoofMat, townGrp, 'z');
  // East front aluminium sliding window + doorway facing coastal road
  box(0.08, 1.05, 1.75, x1 + 0.02, 1.45, cz - 0.6, 0x7a8a92, { parent: townGrp });
  box(0.09, 0.92, 1.62, x1 + 0.03, 1.45, cz - 0.6, 0x3b4850, { parent: townGrp });
  box(0.08, 1.92, 1.10, x1 + 0.02, 0.96, cz + d * 0.28, 0x625a50, { parent: townGrp });
}
addTownHouse(42.2, 49.8, -12.6, -5.6, 2.75, '#8c4c40', '#58322a'); // red-rust weathered (uncut-716!)
addTownHouse(42.2, 49.8, -29.8, -23.0, 2.95, '#c2c0b6', '#7e6050');
addTownHouse(42.4, 49.6, -37.2, -31.0, 2.85, '#b6b8b0', '#6e6456');
addTownHouse(42.2, 49.8, 5.0, 11.8, 2.75, '#c4c2b8', '#7a5244');
addTownHouse(42.6, 49.6, 13.2, 19.6, 2.65, '#aeb4b2', '#665a4e');
// Low fisherman's shed east of road (visible in uncut-716 far right & s59/367 rain window)
box(2.4, 2.25, 4.4, 57.1, 1.12, -1.6, saltHouseMat('#a8aeaa', '#5c5850'), { parent: townGrp });
addGableRoof(2.7, 4.7, 0.85, 57.1, 2.25, -1.6, tileRoofMat, townGrp, 'z');

// Hero Cutaway 1: Mrs. Sakai's House (x=42.0..50.0, z=-4.2..+3.4, H=2.65 m)
{
  const SX0 = 42.0, SX1 = 50.0, SZ0 = -4.2, SZ1 = 3.4, SH = 2.65;
  slab(SX0, SX1, 0.0, 0.22, SZ0, SZ1, 0x3b3832, { parent: sakaiCoreGrp }); // foundation plinth
  slab(45.5, 49.9, 0.22, 0.26, -1.7, 3.25, tatamiMat, { parent: sakaiCoreGrp }); // 6-tatami main room
  slab(47.6, 49.9, 0.14, 0.20, -4.1, -1.7, 0x5c6062, { parent: sakaiCoreGrp }); // NE tiled genkan
  slab(42.1, 45.5, 0.22, 0.26, -4.1, 3.25, woodFloorMat, { parent: sakaiCoreGrp }); // west rear kitchenette
  // South, west, east walls (warm muted plaster inside, weathered pale outside)
  slab(SX0, SX1, 0.22, SH, SZ1 - 0.12, SZ1, 0x767464, { parent: sakaiCoreGrp }); // south wall
  slab(SX0, SX0 + 0.14, 0.22, SH, SZ0, SZ1, 0x767464, { parent: sakaiCoreGrp }); // west wall
  slab(45.42, 45.54, 0.22, SH, -4.1, SZ1, 0x7e7a68, { parent: sakaiCoreGrp });   // interior divider
  // East wall w/ wide lace-curtain window (z=-1.0..+2.0) + genkan door (z=-3.6..-2.2)
  slab(SX1 - 0.12, SX1, 0.22, 0.92, -1.8, SZ1, 0x767464, { parent: sakaiCoreGrp });
  slab(SX1 - 0.12, SX1, 2.22, SH, -1.8, SZ1, 0x767464, { parent: sakaiCoreGrp });
  slab(SX1 - 0.12, SX1, 0.22, SH, 2.0, SZ1, 0x767464, { parent: sakaiCoreGrp });
  slab(SX1 - 0.12, SX1, 0.22, SH, -2.2, -1.0, 0x767464, { parent: sakaiCoreGrp });
  // Translucent white lace curtain over east window (screen LEFT in s29/204!)
  plane(2.96, 1.32, glow(0xe8eef0, { transparent: true, opacity: 0.78 }), SX1 - 0.14, 1.56, 0.5, 0, -Math.PI / 2, sakaiCoreGrp);
  box(0.08, 1.36, 0.26, SX1 - 0.16, 1.56, 1.88, 0x9aa09a, { parent: sakaiCoreGrp }); // drawn grey drape
  // Genkan sliding door
  box(0.08, 1.98, 1.35, SX1 - 0.06, 1.18, -2.9, 0x5d4c3c, { parent: sakaiCoreGrp });
  // North walls (toggleable for B2 camera unobstructed view!)
  slab(SX0, SX1, 0.22, SH, SZ0, SZ0 + 0.14, 0x767464, { parent: sakaiNorthGrp });
  slab(45.5, 47.6, 0.22, SH, -1.78, -1.66, shojiMat, { parent: sakaiNorthGrp }); // north shoji screen
  slab(47.6, 49.9, 0.22, SH, -1.78, -1.66, shojiMat, { parent: sakaiNorthGrp });
  // Dark timber vertical posts
  for (const [px, pz] of [[45.56, 3.22], [49.84, 3.22], [47.1, 3.22], [48.7, 3.22]]) {
    box(0.11, SH - 0.22, 0.11, px, SH / 2 + 0.11, pz, 0x3b2c1e, { parent: sakaiCoreGrp });
  }
  // Central kotatsu table (x=47.75, z=0.65) + patchwork quilt + teapot/cup
  box(1.56, 0.34, 1.56, 47.75, 0.43, 0.65, kotatsuQuiltMat, { parent: sakaiCoreGrp });
  box(0.92, 0.04, 0.92, 47.75, 0.62, 0.65, 0x5a402c, { parent: sakaiCoreGrp });
  box(0.56, 0.05, 0.56, 48.78, 0.285, 0.65, 0x5a503a, { parent: sakaiCoreGrp }); // Mrs. Sakai zabuton
  box(0.56, 0.05, 0.56, 46.72, 0.285, 0.65, 0x5a503a, { parent: sakaiCoreGrp }); // Jack zabuton
  cyl(0.06, 0.075, 0.09, 47.65, 0.685, 0.62, 0x723e28, { parent: sakaiCoreGrp }); // clay kyusu teapot
  const sakaiCupUp = cyl(0.038, 0.028, 0.058, 47.92, 0.67, 0.66, 0xd8d2c2, { parent: sakaiCoreGrp });
  const sakaiCupTip = cyl(0.038, 0.028, 0.058, 47.05, 0.295, 0.15, 0xd8d2c2, { rz: Math.PI / 2, parent: sakaiCoreGrp });
  sakaiCupTip.visible = false;
  // Beige push-button landline phone w/ blinking red LED (s59/367!)
  const sakaiPhone = new THREE.Group(); sakaiPhone.position.set(47.35, 0.64, -0.05); sakaiCoreGrp.add(sakaiPhone);
  box(0.18, 0.09, 0.20, 0, 0.045, 0, 0xc8bfa8, { parent: sakaiPhone });
  box(0.20, 0.045, 0.06, 0, 0.10, -0.04, 0xbab19a, { parent: sakaiPhone });
  const sakaiPhoneLed = box(0.024, 0.02, 0.02, 0.04, 0.095, 0.05, glow(0xff2c24), { parent: sakaiPhone });
  sakaiPhoneLed.visible = false;
  // Muted grey CRT TV on low cabinet against south wall (centre, x=47.75, z=2.82)
  box(0.72, 0.42, 0.42, 47.75, 0.47, 2.86, 0x1e2226, { parent: sakaiCoreGrp });
  box(0.68, 0.52, 0.44, 47.75, 0.94, 2.86, 0x3b4044, { parent: sakaiCoreGrp });
  plane(0.50, 0.38, 0x626e74, 47.75, 0.95, 2.63, 0, Math.PI, sakaiCoreGrp); // muted glass screen
  // Black-and-gold lacquer Buddhist altar (butsudan) in SW corner (screen RIGHT in s29/204!)
  const alt = new THREE.Group(); alt.position.set(46.22, 0.26, 2.78); sakaiCoreGrp.add(alt);
  box(0.84, 0.36, 0.52, 0, 0.18, 0, 0x181412, { parent: alt }); // lower drawer (receipts!)
  box(0.76, 1.02, 0.44, 0, 0.87, 0.02, 0x141110, { parent: alt }); // lacquer cabinet
  box(0.56, 0.78, 0.40, 0, 0.88, -0.025, glow(0xc89a3c), { parent: alt }); // gilded inner niche (proud of -0.20 front!)
  box(0.24, 0.32, 0.03, 0, 0.56, -0.24, 0x1c1c1e, { parent: alt }); // Sakai framed portrait
  plane(0.18, 0.24, 0xd8d8d4, 0, 0.56, -0.26, 0, Math.PI, alt);
  cyl(0.022, 0.022, 0.14, -0.24, 0.48, -0.24, 0xf2eee2, { parent: alt }); // candle L
  cyl(0.022, 0.022, 0.14, 0.24, 0.48, -0.24, 0xf2eee2, { parent: alt });  // candle R
  // West kitchenette counter
  box(0.75, 0.84, 3.2, 42.65, 0.68, 0.2, 0x869094, { parent: sakaiCoreGrp });
  // Pitched kawara tile roof
  addGableRoof(8.5, 8.2, 1.65, 46.0, SH, -0.4, tileRoofMat, sakaiRoofGrp, 'z');
  scene.userData.sakaiRefs = { sakaiCupUp, sakaiCupTip, sakaiPhoneLed };
}

// ---------------------------------------------------------------- 3. Roadside Inn (s31–s49, locked to continuity.md!)
// Main 2-storey block: x=-39.4..-28.6 (10.8 m), z=-2.0..+7.6 (9.6 m), H1=2.75 m, H2=2.55 m
const IX0 = -39.4, IX1 = -28.6, IZ0 = -2.0, IZ1 = 7.6, H1 = 2.75, H2 = 2.55;
// Wet gravel front lot (x=-48..-20, z=-15..-2)
plane(29, 13.4, gravelMat, -34.0, 0.022, -8.6, -Math.PI / 2, 0, yardGrp);
addPuddle(-34.0, -5.0, 8.5, 4.5, 255, 196, 112, 0.26, 0.032, yardGrp); // amber lobby glow
addPuddle(-37.2, -5.2, 4.5, 4.0, 148, 224, 255, 0.26, 0.032, yardGrp); // cyan vending glow
addPuddle(-34.0, -13.0, 16, 4.0, 255, 86, 62, 0.22, 0.032, yardGrp);   // sedan taillights

// Tall half-dead pole sign (NE/east edge of lot = screen-LEFT looking south, matching loc-inn-front.jpg & s30/205!)
cyl(0.11, 0.14, 6.8, -22.2, 3.4, -14.2, 0x3b3530, { seg: 8, parent: yardGrp });
const signBox = box(1.05, 3.1, 0.34, -22.2, 5.2, -14.2, [mat(0x2c3034), mat(0x2c3034), mat(0x2c3034), mat(0x2c3034), poleSignMat, poleSignMat], { ry: -0.34, parent: yardGrp });

// --- 1F INN ---
slab(IX0, IX1, 0.0, 0.14, IZ0, IZ1, 0x303638, { parent: inn1FGrp }); // main plinth
slab(-39.4, -32.6, 0.0, 0.14, IZ1, 10.8, 0x303638, { parent: inn1FGrp }); // rear kitchen extension plinth
slab(-36.2, -28.7, 0.14, 0.18, -1.9, 2.6, 0x525c58, { parent: inn1FGrp }); // lobby vinyl floor
slab(-39.3, -36.2, 0.14, 0.18, -1.9, 2.6, tatamiMat, { parent: inn1FGrp }); // west front parlour
slab(-34.8, -33.2, 0.14, 0.18, 2.6, 10.75, woodFloorMat, { parent: inn1FGrp }); // 1F plank corridor
slab(-39.3, -34.8, 0.14, 0.18, 2.6, 10.75, 0x5c6466, { parent: inn1FGrp }); // 1F kitchen floor
slab(-33.2, -28.7, 0.14, 0.18, 2.6, 7.5, woodFloorMat, { parent: inn1FGrp }); // pantry/east rear

// Exterior 1F walls
slab(IX0, IX0 + 0.16, 0.14, H1, IZ0, 10.8, weatheredWoodMat, { parent: inn1FGrp }); // west wall
slab(IX1 - 0.16, IX1, 0.14, H1, IZ0, IZ1, weatheredWoodMat, { parent: inn1FGrp });  // east wall
slab(-32.6, IX1, 0.14, H1, IZ1 - 0.16, IZ1, weatheredWoodMat, { parent: inn1FGrp }); // south main east
slab(-32.74, -32.58, 0.14, H1, IZ1, 10.8, weatheredWoodMat, { parent: inn1FGrp });  // ext east wall
// South extension wall w/ open bolted back door (x=-34.55..-33.45, z=10.8)
slab(-39.4, -34.55, 0.14, H1, 10.64, 10.8, weatheredWoodMat, { parent: inn1FGrp });
slab(-33.45, -32.6, 0.14, H1, 10.64, 10.8, weatheredWoodMat, { parent: inn1FGrp });
slab(-34.55, -33.45, 2.18, H1, 10.64, 10.8, weatheredWoodMat, { parent: inn1FGrp });
const backDoor = box(1.06, 2.02, 0.08, -33.48, 1.15, 10.22, 0x4c3c2c, { ry: Math.PI / 2, parent: inn1FGrp }); // swung open!

// North 1F front facade (glass lobby entrance x=-35.8..-31.8 + west parlour window)
slab(IX0, -35.8, 0.14, H1, IZ0, IZ0 + 0.16, weatheredWoodMat, { parent: inn1FNorthGrp });
slab(-31.8, IX1, 0.14, H1, IZ0, IZ0 + 0.16, weatheredWoodMat, { parent: inn1FNorthGrp });
slab(-35.8, -31.8, 2.22, H1, IZ0, IZ0 + 0.16, weatheredWoodMat, { parent: inn1FNorthGrp });
const lobbyGlass = plane(3.96, 2.06, glow(0xf2c67c, { transparent: true, opacity: 0.42 }), -33.8, 1.18, IZ0 + 0.08, 0, Math.PI, inn1FNorthGrp);
const parlourWin = plane(1.85, 1.18, glow(0xf0b258, { transparent: true, opacity: 0.85 }), -37.8, 1.48, IZ0 - 0.02, 0, Math.PI, inn1FNorthGrp);
// Glowing unbranded vending machine right beside front door (screen RIGHT = west, per loc-inn-front.jpg!)
const vend = new THREE.Group(); vend.position.set(-36.42, 0.14, IZ0 - 0.36); inn1FNorthGrp.add(vend);
box(0.96, 1.82, 0.62, 0, 0.91, 0, 0xc8d2d6, { parent: vend });
const vendGlow = plane(0.78, 1.06, glow(0xdcf6ff), 0, 1.24, -0.32, 0, Math.PI, vend);

// Interior 1F partitions (pale warm plaster)
slab(-36.26, -36.14, 0.14, H1, IZ0 + 0.16, 2.6, 0x9c8e72, { parent: inn1FGrp }); // lobby/parlour west wall
slab(-39.24, -34.8, 0.14, H1, 2.54, 2.66, 0x9c8e72, { parent: inn1FGrp }); // lobby/kitchen wall
slab(-33.2, -32.8, 0.14, H1, 2.54, 2.66, 0x9c8e72, { parent: inn1FGrp });  // lobby/corridor stub E
slab(-31.4, IX1 - 0.16, 0.14, H1, 2.54, 2.66, 0x9c8e72, { parent: inn1FGrp }); // lobby/east rear
slab(-33.26, -33.14, 0.14, H1, 2.6, 5.9, 0x6e543a, { parent: inn1FGrp });  // corridor east wall
slab(-33.26, -33.14, 0.14, H1, 6.85, 7.6, 0x6e543a, { parent: inn1FGrp }); // pantry stub (door gap 5.9..6.85!)
slab(-34.86, -34.74, 0.14, H1, 2.6, 4.2, 0x6e543a, { parent: inn1FGrp });  // corridor west wall (wide open to kitchen 4.2..7.8!)
slab(-34.86, -34.74, 0.14, H1, 7.8, 10.64, 0x6e543a, { parent: inn1FGrp });
// Low latched wooden pantry door (east/LEFT of corridor, loc-corridor-kitchen.jpg!)
box(0.08, 1.55, 0.88, -33.2, 0.92, 6.38, 0x4c3a28, { parent: inn1FGrp });

// 1F Lobby furnishings (locked to continuity.md & loc-lobby.jpg: counter E/left, payphone & CRT W/right!)
box(0.68, 0.96, 2.25, -30.5, 0.66, 0.55, 0x5c3c24, { parent: inn1FGrp }); // reception counter (EAST = left!)
box(1.1, 0.96, 0.52, -30.0, 0.66, 1.42, 0x5c3c24, { parent: inn1FGrp });  // L-return
box(0.10, 0.95, 1.25, -28.84, 1.65, 0.55, keyCaseMat, { parent: inn1FGrp }); // keyring case on east wall
// Tall cold drink fridge + 2nd small CRT near SE lobby rear
box(0.68, 1.68, 0.64, -30.6, 1.02, 2.1, 0xc4c8c0, { parent: inn1FGrp });
box(0.46, 0.36, 0.36, -30.6, 2.04, 2.1, 0x2c3236, { parent: inn1FGrp });
// NTT Pink rotary payphone + CRT baseball TV on shelf + armchairs (WEST = right!)
const pinkPhone = new THREE.Group(); pinkPhone.position.set(-36.02, 1.48, 0.25); inn1FGrp.add(pinkPhone);
box(0.22, 0.24, 0.20, 0, 0.08, 0, glow(0xe87b92), { parent: pinkPhone }); // pink top
box(0.20, 0.16, 0.18, 0, -0.10, 0, 0xa8a49c, { parent: pinkPhone });      // beige coin box
box(0.40, 0.06, 0.85, -35.92, 1.68, 1.45, 0x4c3420, { parent: inn1FGrp }); // TV shelf
box(0.42, 0.42, 0.54, -35.90, 1.92, 1.45, 0x32363a, { parent: inn1FGrp }); // CRT casing
plane(0.42, 0.32, tvBaseballMat, -35.68, 1.92, 1.45, 0, Math.PI / 2, inn1FGrp); // baseball screen (stays ON in blackout!)
// Beige waiting chairs + Mr. Noda's armchair
for (const cz of [-1.0, -0.25, 0.5]) {
  box(0.56, 0.42, 0.56, -35.4, 0.38, cz, 0xa69478, { parent: inn1FGrp });
  box(0.12, 0.48, 0.56, -35.65, 0.72, cz, 0x968468, { parent: inn1FGrp });
}
box(0.68, 0.44, 0.68, -34.2, 0.40, 1.45, 0x8e7d62, { ry: -0.5, parent: inn1FGrp }); // Mr. Noda's armchair
// Light switch box at corridor mouth (s45)
box(0.06, 0.16, 0.10, -34.72, 1.32, 2.62, glow(0xeee8d2), { parent: inn1FGrp });

// Steep narrow wooden staircase (x=-32.8..-31.4, z=1.6..4.6, 12 risers y=0.18->2.75)
for (let i = 0; i < 12; i++) {
  slab(-32.8, -31.4, 0.14 + i * 0.214, 0.14 + (i + 1) * 0.214, 1.6 + i * 0.24, 1.88 + i * 0.24, i % 2 ? 0x523926 : 0x46301e, { parent: inn1FGrp });
}
// 1F Kitchen stainless counters, stove, hanging pots & shelves (x=-39.3..-34.8, z=2.7..10.6)
box(0.76, 0.86, 5.2, -38.8, 0.61, 6.2, 0x9aa4a8, { parent: inn1FGrp }); // west steel counter/sink
box(2.8, 0.86, 0.72, -37.2, 0.61, 10.1, 0x8e989c, { parent: inn1FGrp }); // south stove/prep
box(0.45, 0.06, 3.6, -38.9, 1.78, 6.0, 0x7c868a, { parent: inn1FGrp });  // dish shelf
for (let i = 0; i < 5; i++) cyl(0.14, 0.14, 0.04, -38.75, 1.56, 4.8 + i * 0.55, 0x262a2c, { rz: Math.PI / 2, parent: inn1FGrp }); // hanging pans
// Pantry shelves
box(0.55, 1.8, 2.0, -30.3, 1.08, 6.2, 0x5c4630, { parent: inn1FGrp });

// 1F Shallow sloping corrugated-tin kitchen extension roof & rain gutter (s43/211!)
{
  const roofLen = 3.95, roofW = 7.4;
  const slope = Math.atan2(0.68, roofLen);
  const extRoof = new THREE.Mesh(new THREE.BoxGeometry(roofW, 0.09, Math.hypot(roofLen, 0.68)), tinRoofMat);
  extRoof.position.set(-36.0, 2.62, 9.48);
  extRoof.rotation.x = slope; // slopes DOWN toward south (+z)!
  innExtRoofGrp.add(extRoof);
  box(roofW + 0.1, 0.12, 0.14, -36.0, 2.26, 11.44, 0x3b4448, { parent: innExtRoofGrp }); // south rain gutter
  cyl(0.05, 0.05, 2.2, -32.45, 1.15, 11.42, 0x3b4448, { parent: innExtRoofGrp }); // downspout
  // Front lobby awning
  const fAwn = new THREE.Mesh(new THREE.BoxGeometry(11.1, 0.08, 1.45), tinRoofMat);
  fAwn.position.set(-34.0, 2.58, -2.65); fAwn.rotation.x = -0.22;
  innExtRoofGrp.add(fAwn);
}
// Wooden back porch & step where Mrs. Noda sits smoking (s37/209)
slab(-37.0, -32.6, 0.0, 0.24, 10.8, 12.05, 0x54402d, { parent: yardGrp });
slab(-37.0, -32.6, 0.0, 0.12, 12.05, 12.45, 0x483625, { parent: yardGrp });

// --- 2F INN (y = H1 = 2.75 .. 5.30 m) ---
// 2F floor deck split around stairwell cutout (x=-32.8..-31.4, z=1.6..4.6)!
slab(IX0, -32.8, H1, H1 + 0.10, IZ0, IZ1, woodFloorMat, { parent: inn2FGrp });
slab(-32.8, IX1, H1, H1 + 0.10, IZ0, 1.6, woodFloorMat, { parent: inn2FGrp });
slab(-31.4, IX1, H1, H1 + 0.10, 1.6, 4.6, woodFloorMat, { parent: inn2FGrp });
slab(-32.8, IX1, H1, H1 + 0.10, 4.6, IZ1, woodFloorMat, { parent: inn2FGrp });
slab(-39.25, -33.25, H1 + 0.09, H1 + 0.13, -1.85, 1.95, tatamiMat, { parent: inn2FGrp }); // Jack's room tatami
slab(-36.5, -32.5, H1 + 0.09, H1 + 0.13, 5.65, 7.45, creamTileMat, { parent: inn2FGrp }); // 2F bath tile

// 2F Exterior walls
slab(IX0, IX0 + 0.16, H1, H1 + H2, IZ0, IZ1, weatheredWoodMat, { parent: inn2FGrp });
slab(IX1 - 0.16, IX1, H1, H1 + H2, IZ0, IZ1, weatheredWoodMat, { parent: inn2FGrp });
// 2F North wall w/ Jack's front window (x=-37.4..-34.6, z=-2.0) looking down on gravel lot!
slab(IX0, -37.4, H1, H1 + H2, IZ0, IZ0 + 0.16, weatheredWoodMat, { parent: inn2FGrp });
slab(-34.6, IX1, H1, H1 + H2, IZ0, IZ0 + 0.16, weatheredWoodMat, { parent: inn2FGrp });
slab(-37.4, -34.6, H1, H1 + 0.85, IZ0, IZ0 + 0.16, weatheredWoodMat, { parent: inn2FGrp });
slab(-37.4, -34.6, H1 + 2.05, H1 + H2, IZ0, IZ0 + 0.16, weatheredWoodMat, { parent: inn2FGrp });
plane(0.55, 1.18, glow(0xe8ece8, { transparent: true, opacity: 0.72 }), -37.1, H1 + 1.45, IZ0 + 0.18, 0, 0, inn2FGrp); // parted curtain L
plane(0.55, 1.18, glow(0xe8ece8, { transparent: true, opacity: 0.72 }), -34.9, H1 + 1.45, IZ0 + 0.18, 0, 0, inn2FGrp); // parted curtain R
const jackWinGlow = plane(2.75, 1.18, glow(0xf2be68, { transparent: true, opacity: 0.35 }), -36.0, H1 + 1.45, IZ0 + 0.06, 0, Math.PI, inn2FGrp);
// Dark flanking 2F front windows
plane(1.9, 1.05, glow(0x202a30), -30.8, H1 + 1.45, IZ0 - 0.02, 0, Math.PI, inn2FGrp);

// 2F South wall w/ high frosted bath window swollen shut (x=-34.65..-33.35, y=4.05..4.78, directly above tin roof!)
slab(IX0, -34.65, H1, H1 + H2, IZ1 - 0.16, IZ1, weatheredWoodMat, { parent: inn2FGrp });
slab(-33.35, IX1, H1, H1 + H2, IZ1 - 0.16, IZ1, weatheredWoodMat, { parent: inn2FGrp });
slab(-34.65, -33.35, H1, 4.05, IZ1 - 0.16, IZ1, weatheredWoodMat, { parent: inn2FGrp });
slab(-34.65, -33.35, 4.78, H1 + H2, IZ1 - 0.16, IZ1, weatheredWoodMat, { parent: inn2FGrp });
const bathWinClosed = box(1.26, 0.70, 0.08, -34.0, 4.41, IZ1 - 0.06, glow(0x98b4bc, { transparent: true, opacity: 0.78 }), { parent: inn2FGrp });
const bathWinOpen = box(1.26, 0.70, 0.08, -34.0, 4.41, IZ1 + 0.35, 0x5c4a38, { rx: -1.05, parent: inn2FGrp });
bathWinOpen.visible = false;

// 2F Interior partitions & RIGHT-hand (west) shoji screens (loc-upstairs-bath.jpg!)
slab(-39.24, -34.4, H1 + 0.1, H1 + H2, 1.92, 2.04, 0x9c8e72, { parent: inn2FGrp }); // Jack room S wall
slab(-33.5, -28.76, H1 + 0.1, H1 + H2, 1.92, 2.04, 0x9c8e72, { parent: inn2FGrp }); // NE room S wall
slab(-33.26, -33.14, H1 + 0.1, H1 + H2, IZ0 + 0.16, 1.95, 0x9c8e72, { parent: inn2FGrp }); // Jack room E wall
slab(-33.26, -33.14, H1 + 0.1, H1 + H2, 2.0, 3.45, 0x5a402a, { parent: inn2FGrp });  // corridor E wall (landing gap 3.45..4.75!)
slab(-33.26, -33.14, H1 + 0.1, H1 + H2, 4.75, 5.65, 0x5a402a, { parent: inn2FGrp });
slab(-31.4, -28.76, H1 + 0.1, H1 + H2, 4.55, 4.67, 0x5a402a, { parent: inn2FGrp });
slab(-39.24, -34.5, H1 + 0.1, H1 + H2, 5.58, 5.70, creamTileMat, { parent: inn2FGrp }); // bath N wall
slab(-33.5, -28.76, H1 + 0.1, H1 + H2, 5.58, 5.70, creamTileMat, { parent: inn2FGrp });
slab(-36.56, -36.44, H1 + 0.1, H1 + H2, 5.6, 7.45, creamTileMat, { parent: inn2FGrp }); // bath W wall
slab(-32.56, -32.44, H1 + 0.1, H1 + H2, 5.6, 7.45, creamTileMat, { parent: inn2FGrp }); // bath E wall
const shojiWall = plane(3.56, H2 - 0.12, shojiMat, -34.8, H1 + H2 / 2, 3.8, 0, Math.PI / 2, inn2FGrp);

// Jack's 2F Room furnishings (s34/172!)
box(1.18, 0.34, 0.72, -36.2, H1 + 0.30, 0.05, 0x5c3e26, { parent: inn2FGrp }); // low table
cyl(0.11, 0.16, 0.24, -35.8, H1 + 0.62, -0.08, glow(0xffe09c), { parent: inn2FGrp }); // warm table lamp
box(0.56, 0.01, 0.36, -36.25, H1 + 0.48, 0.08, 0xe8deb4, { parent: inn2FGrp }); // spread-out receipts!
box(0.08, 0.02, 0.12, -36.58, H1 + 0.48, -0.08, 0x262a2e, { parent: inn2FGrp }); // flip phone
box(0.55, 0.09, 0.62, -35.25, H1 + 0.17, 0.35, 0x1c2024, { parent: inn2FGrp }); // folded charcoal coat
box(1.05, 0.14, 1.92, -37.9, H1 + 0.20, 0.15, 0xd8d2c4, { parent: inn2FGrp }); // laid-out white futon
box(0.46, 0.12, 0.28, -37.9, H1 + 0.30, -0.58, 0xe8e4da, { parent: inn2FGrp }); // pillow

// 2F Bath deep square wooden hinoki tub (x=-34.0, z=6.82)
box(1.16, 0.68, 0.96, -34.0, H1 + 0.46, 6.82, 0x6c4c2c, { parent: inn2FGrp });
plane(0.98, 0.78, glow(0x526e72, { transparent: true, opacity: 0.75 }), -34.0, H1 + 0.81, 6.82, -Math.PI / 2, 0, inn2FGrp);
plane(0.9, 0.85, glow(0xd8e6ea, { transparent: true, opacity: 0.22 }), -34.0, H1 + 1.25, 6.82, 0, 0, inn2FGrp); // steam wisp

// Main 2F pitched corrugated-tin gable roof (ridge E-W) + weathered fascia signboard
addGableRoof(11.3, 10.2, 1.75, -34.0, H1 + H2, 2.8, tinRoofMat, innRoofGrp, 'x');
box(3.2, 0.82, 0.14, -34.0, 3.05, -2.08, 0x5c5246, { parent: innRoofGrp });

// Muddy back yard, fence, farm gate & looping farm track
plane(23, 14, mudMat, -35.0, 0.022, 17.5, -Math.PI / 2, 0, yardGrp);
addPuddle(-36.5, 16.0, 5.5, 4.5, 92, 136, 168, 0.28, 0.032, yardGrp);
addPuddle(-38.0, 21.5, 4.8, 3.5, 118, 172, 212, 0.24, 0.032, yardGrp);
// Lone tall cold-blue yard lamp post (s37/209 & loc-back-yard.jpg!)
cyl(0.07, 0.10, 5.4, -39.8, 2.7, 21.8, 0x424a50, { seg: 6, parent: yardGrp });
box(0.45, 0.10, 0.24, -39.6, 5.38, 21.8, glow(0xc8ecff), { parent: yardGrp });
// Wooden post-and-rail fence
function addFence(x0, z0, x1, z1) {
  const dx = x1 - x0, dz = z1 - z0, L = Math.hypot(dx, dz), ry = Math.atan2(dx, dz), n = Math.max(2, Math.round(L / 2.2));
  for (let i = 0; i <= n; i++) {
    const t = i / n;
    box(0.14, 1.32, 0.14, x0 + dx * t, 0.66, z0 + dz * t, 0x62503e, { parent: yardGrp });
  }
  for (const h of [0.38, 0.76, 1.12]) {
    box(0.08, 0.10, L, (x0 + x1) / 2, h, (z0 + z1) / 2, 0x766048, { ry, parent: yardGrp });
  }
}
addFence(-45.5, 10.8, -45.5, 23.8);
addFence(-24.5, 7.6, -24.5, 23.8);
addFence(-45.5, 23.8, -40.8, 23.8);
addFence(-36.2, 23.8, -24.5, 23.8);
// Toggleable intact vs smashed farm gate (x=-40.8..-36.2, z=23.8)
const gateIntact = new THREE.Group(); yardGrp.add(gateIntact);
for (const h of [0.32, 0.72, 1.12]) box(4.5, 0.12, 0.08, -38.5, h, 23.8, 0x8a7052, { parent: gateIntact });
box(0.14, 1.35, 0.14, -38.5, 0.68, 23.8, 0x765e44, { parent: gateIntact });
box(2.3, 0.10, 0.07, -39.65, 0.72, 23.84, 0x7e664a, { rz: 0.38, parent: gateIntact });
box(2.3, 0.10, 0.07, -37.35, 0.72, 23.84, 0x7e664a, { rz: -0.38, parent: gateIntact });
const gateSmashed = new THREE.Group(); yardGrp.add(gateSmashed); gateSmashed.visible = false;
box(2.1, 0.12, 0.09, -41.4, 0.62, 24.8, 0x8e7456, { ry: 0.9, rz: 0.45, parent: gateSmashed });
box(2.1, 0.12, 0.09, -35.6, 0.55, 25.0, 0x8e7456, { ry: -1.0, rz: -0.5, parent: gateSmashed });
box(1.5, 0.10, 0.08, -39.8, 0.12, 26.8, 0x826a4e, { ry: 0.3, rz: 0.08, parent: gateSmashed });
box(1.4, 0.10, 0.08, -36.9, 0.14, 27.1, 0x826a4e, { ry: -0.4, parent: gateSmashed });

// Rutted muddy farm track looping south -> west -> north back to highway (x=-59, z=-18)!
plane(4.4, 10.5, mudMat, -38.5, 0.024, 28.8, -Math.PI / 2, 0, yardGrp);
plane(25.0, 4.4, mudMat, -48.8, 0.024, 32.5, -Math.PI / 2, 0, yardGrp);
plane(4.4, 52.0, mudMat, -59.0, 0.024, 8.2, -Math.PI / 2, 0, yardGrp);

// ---------------------------------------------------------------- 4. Vehicles (+z = front)
function makeSedan(bodyHex, { fenderMirrors = false, dimRight = false } = {}) {
  const g = new THREE.Group();
  box(1.74, 0.62, 4.35, 0, 0.56, 0, bodyHex, { parent: g }); // lower body
  box(1.54, 0.54, 2.25, 0, 1.12, -0.15, bodyHex, { parent: g }); // cabin
  box(1.46, 0.42, 0.06, 0, 1.10, 0.96, 0x1a2630, { parent: g }); // windscreen
  box(1.46, 0.40, 0.06, 0, 1.10, -1.26, 0x1a2630, { parent: g }); // rear glass
  box(1.56, 0.40, 1.95, 0, 1.10, -0.15, 0x1c2832, { parent: g }); // side glass
  for (const [wx, wz] of [[-0.84, 1.32], [0.84, 1.32], [-0.84, -1.32], [0.84, -1.32]]) {
    cyl(0.32, 0.32, 0.24, wx, 0.32, wz, 0x141618, { rz: Math.PI / 2, seg: 10, parent: g });
    cyl(0.18, 0.18, 0.26, wx, 0.32, wz, 0x7c848a, { rz: Math.PI / 2, seg: 8, parent: g });
  }
  if (fenderMirrors) {
    box(0.08, 0.14, 0.12, -0.78, 0.92, 1.35, 0x1c1e20, { parent: g });
    box(0.08, 0.14, 0.12, 0.78, 0.92, 1.35, 0x1c1e20, { parent: g });
  }
  const hlL = box(0.34, 0.18, 0.06, -0.56, 0.62, 2.18, glow(0xfff4d4), { parent: g });
  const hlR = box(0.34, 0.18, 0.06, 0.56, 0.62, 2.18, glow(dimRight ? 0x6a5c3a : 0xfff4d4), { parent: g });
  const tlL = box(0.36, 0.16, 0.06, -0.56, 0.62, -2.18, glow(0xff2c24), { parent: g });
  const tlR = box(0.36, 0.16, 0.06, 0.56, 0.62, -2.18, glow(0xff2c24), { parent: g });
  // Soft headlight pool cone on ground (plus dim-right asymmetry when dimRight is set)
  const makeBeam = (xOff, alpha) => plane(dimRight ? 2.0 : 2.9, 8.2, new THREE.MeshBasicMaterial({
    map: makeTex(64, 64, (c) => {
      const gr = c.createLinearGradient(0, 0, 0, 64);
      gr.addColorStop(0, `rgba(255,244,206,${alpha})`); gr.addColorStop(1, 'rgba(255,244,206,0)');
      c.fillStyle = gr; c.fillRect(0, 0, 64, 64);
    }), transparent: true, depthWrite: false,
  }), xOff, 0.06, 6.2, -Math.PI / 2, 0, g);
  const beamL = dimRight ? makeBeam(-0.72, 0.44) : makeBeam(0, 0.36);
  const beamR = dimRight ? makeBeam(0.72, 0.14) : null;
  g.userData.setLights = (on) => {
    hlL.material.color.setHex(on ? 0xfff4d4 : 0x4a5054);
    hlR.material.color.setHex(on ? (dimRight ? 0x6e5e38 : 0xfff4d4) : 0x4a5054);
    tlL.material.color.setHex(on ? 0xff2c24 : 0x4a1a1a);
    tlR.material.color.setHex(on ? 0xff2c24 : 0x4a1a1a);
    beamL.visible = !!on;
    if (beamR) beamR.visible = !!on;
  };
  vehGrp.add(g);
  return g;
}
function makePickup() {
  const g = new THREE.Group();
  // Pale mud-spattered old pickup w/ wooden-slat bed (per continuity.md & loc-back-yard.jpg!)
  box(1.78, 0.62, 1.85, 0, 0.60, 1.45, 0xcfcac0, { parent: g }); // hood/front
  box(1.66, 0.72, 1.38, 0, 1.24, 0.42, 0xcfcac0, { parent: g }); // cab
  box(1.56, 0.50, 0.06, 0, 1.22, 1.12, 0x1a2630, { parent: g }); // windscreen
  box(1.76, 0.48, 2.18, 0, 0.58, -1.28, 0xbcb8ac, { parent: g }); // bed outer
  box(1.54, 0.14, 2.02, 0, 0.72, -1.28, 0x4e3c28, { parent: g }); // wood bed floor
  box(1.80, 0.18, 4.55, 0, 0.40, 0.08, 0x423628, { parent: g });  // mud-spattered lower sills
  for (const sx of [-0.82, 0.82]) {
    for (const pz of [-2.22, -1.60, -0.98, -0.36]) box(0.06, 0.62, 0.07, sx, 1.06, pz, 0x5c442c, { parent: g });
    for (const ry of [0.96, 1.14, 1.32]) box(0.05, 0.08, 2.08, sx, ry, -1.28, 0x725638, { parent: g });
  }
  for (const [wx, wz] of [[-0.86, 1.45], [0.86, 1.45], [-0.86, -1.35], [0.86, -1.35]]) {
    cyl(0.36, 0.36, 0.26, wx, 0.36, wz, 0x1a1816, { rz: Math.PI / 2, seg: 10, parent: g });
  }
  const hlL = box(0.30, 0.18, 0.06, -0.56, 0.66, 2.39, glow(0xffeab8), { parent: g });
  const hlR = box(0.30, 0.18, 0.06, 0.56, 0.66, 2.39, glow(0xffeab8), { parent: g });
  const tlL = box(0.28, 0.16, 0.06, -0.62, 0.62, -2.38, glow(0xff2c24), { parent: g });
  const tlR = box(0.28, 0.16, 0.06, 0.62, 0.62, -2.38, glow(0xff2c24), { parent: g });
  const pBeam = plane(3.4, 8.8, new THREE.MeshBasicMaterial({
    map: makeTex(64, 64, (c) => {
      const gr = c.createLinearGradient(0, 0, 0, 64);
      gr.addColorStop(0, 'rgba(255,238,188,0.44)'); gr.addColorStop(1, 'rgba(255,238,188,0)');
      c.fillStyle = gr; c.fillRect(0, 0, 64, 64);
    }), transparent: true, depthWrite: false,
  }), 0, 0.08, 6.7, -Math.PI / 2, 0, g);
  g.userData.setLights = (on) => {
    hlL.material.color.setHex(on ? 0xffeab8 : 0x484c4e);
    hlR.material.color.setHex(on ? 0xffeab8 : 0x484c4e);
    tlL.material.color.setHex(on ? 0xff2c24 : 0x4a1a1a);
    tlR.material.color.setHex(on ? 0xff2c24 : 0x4a1a1a);
    pBeam.visible = !!on;
  };
  vehGrp.add(g);
  return g;
}
const jackCar = makeSedan(0x9ca4a8, { fenderMirrors: true, dimRight: true });
const raidCars = [makeSedan(0x232b32), makeSedan(0x232b32), makeSedan(0x232b32), makeSedan(0x232b32)];
const pickup = makePickup();

// ---------------------------------------------------------------- 5. Faceless scale mannequins
function makeFig({ coat = 0x1c2024, shirt = 0xe4e0d4, hair = 0x2e2e30, skin = 0xd6b498, h = 1.72, sit = false, apron = false, smg = false } = {}) {
  const g = new THREE.Group();
  const s = h / 1.72;
  if (sit) {
    box(0.38 * s, 0.18 * s, 0.38 * s, 0, 0.14 * s, 0.08 * s, 0x181a1e, { parent: g });
    box(0.36 * s, 0.56 * s, 0.22 * s, 0, 0.52 * s, 0, coat, { parent: g });
  } else {
    box(0.14 * s, 0.78 * s, 0.15 * s, -0.09 * s, 0.39 * s, 0, 0x16181c, { parent: g });
    box(0.14 * s, 0.78 * s, 0.15 * s, 0.09 * s, 0.39 * s, 0, 0x16181c, { parent: g });
    box(0.38 * s, 0.74 * s, 0.22 * s, 0, 1.06 * s, 0, coat, { parent: g });
    box(0.11 * s, 0.34 * s, 0.04 * s, 0, 1.24 * s, 0.11 * s, shirt, { parent: g });
    if (apron) box(0.34 * s, 0.56 * s, 0.04 * s, 0, 0.90 * s, 0.12 * s, 0xcabaa0, { parent: g });
  }
  const ny = sit ? 0.84 * s : 1.47 * s;
  cyl(0.055 * s, 0.06 * s, 0.08 * s, 0, ny, 0, skin, { seg: 8, parent: g }); // neck
  const hy = ny + 0.12 * s;
  const hd = new THREE.Mesh(new THREE.SphereGeometry(0.105 * s, 10, 8), mat(skin));
  hd.position.set(0, hy, 0); g.add(hd);
  const hr = new THREE.Mesh(new THREE.SphereGeometry(0.112 * s, 10, 8, 0, Math.PI * 2, 0, smg ? Math.PI * 0.9 : Math.PI * 0.6), mat(hair));
  hr.position.set(0, hy + 0.01, -0.01); g.add(hr);
  if (smg) box(0.06, 0.10, 0.52, 0.18 * s, 1.00 * s, 0.28 * s, 0x181c20, { rx: 0.35, parent: g });
  castGrp.add(g);
  return g;
}
const jackCoat = makeFig({ coat: 0x1d2126, hair: 0x4a4d50, h: 1.80 });
const jackCoat2 = makeFig({ coat: 0x1d2126, hair: 0x4a4d50, h: 1.80, sit: true }); // seated at kotatsu / room
const jackShirt = makeFig({ coat: 0xe6e0d2, shirt: 0xe6e0d2, hair: 0x4a4d50, h: 1.80, sit: true });
const mrsSakai = makeFig({ coat: 0x1e3046, hair: 0xc2c6c8, h: 1.56, sit: true });
const mrsNoda = makeFig({ coat: 0x2e4a44, hair: 0xa6aaac, h: 1.56, apron: true });
const mrsNodaSit = makeFig({ coat: 0x2e4a44, hair: 0xa6aaac, h: 1.56, sit: true });
const mrNoda = makeFig({ coat: 0x625648, hair: 0x9aa0a4, h: 1.66, sit: true });
const gunmen = Array.from({ length: 8 }, () => makeFig({ coat: 0x14171a, shirt: 0x14171a, hair: 0x101214, skin: 0x9e826c, h: 1.78, smg: true }));
const allFigs = [jackCoat, jackCoat2, jackShirt, mrsSakai, mrsNoda, mrsNodaSit, mrNoda, ...gunmen];

// ---------------------------------------------------------------- 6. Story Route Ribbons
// Amber: Jack's drive from fishing town -> highway -> inn
addRibbon([[60, 0.2, 12], [60, 0.2, 6], [53, 0.2, 2], [53, 0.2, -18.5], [-34, 0.2, -18.5], [-42, 0.2, -7]], 0xf5c156, 0.34, 0.14, routesGrp);
// Red: Jack's complete Inn Raid escape (s39–s49)!
addRibbon([
  [-36.0, 3.1, 0.2], [-34.0, 3.1, 1.8], [-34.0, 3.1, 4.2], [-34.0, 3.1, 6.4], [-34.0, 4.3, 7.7],
  [-34.0, 3.0, 8.2], [-34.0, 2.35, 11.4], [-34.0, 1.0, 11.2], [-34.0, 0.6, 6.4], [-34.0, 0.6, 2.4],
  [-31.8, 0.6, 0.8], [-34.0, 0.6, 2.4], [-34.0, 0.6, 6.4], [-34.0, 0.6, 11.2], [-36.8, 0.6, 16.5],
  [-38.5, 0.6, 24.0], [-38.5, 0.6, 32.5], [-59.0, 0.6, 32.5], [-59.0, 0.6, -18.5], [-88.0, 0.6, -18.5],
], 0xff4448, 0.28, 0.12, routesGrp);
// Cyan: 4-sedan arrival & raid split
addRibbon([[-8, 0.3, -17.5], [-34, 0.3, -17.5], [-34, 0.3, -10.0], [-33.8, 0.3, -2.0], [-32.1, 0.4, 1.8], [-32.1, 3.1, 4.2], [-34.0, 3.1, 4.2]], 0x4ee0ff, 0.22, 0.10, routesGrp);
// Pink dashed: compressed inland drive divider (x=+18) + phone call indicator north toward Tokyo
addRibbon([[18, 0.1, -36], [18, 0.1, 36]], 0x9ab4c4, 0.2, 0.08, routesGrp, true);
addRibbon([[20, 0.1, -36], [20, 0.1, 36]], 0x9ab4c4, 0.2, 0.08, routesGrp, true);
addRibbon([[-36.0, 1.8, -0.7], [-50.0, 12.0, -38.0]], 0xff74b8, 0.2, 0.1, routesGrp, true); // pink payphone -> Vera Tokyo
addRibbon([[47.3, 1.0, -0.1], [32.0, 12.0, -38.0]], 0xff74b8, 0.2, 0.1, routesGrp, true);  // s59 ringing phone <- Jack Tokyo

// ---------------------------------------------------------------- 7. Unified Rain Streaks
{
  const pos = [];
  let s = 1337;
  const rnd = () => ((s = (s * 16807) % 2147483647) - 1) / 2147483646;
  for (let i = 0; i < 1600; i++) {
    const rx = -84 + rnd() * 176, ry = 0.5 + rnd() * 26, rz = -46 + rnd() * 94;
    pos.push(rx, ry, rz, rx - 0.18, ry - 1.35, rz + 0.10);
  }
  const geo = new THREE.BufferGeometry();
  geo.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
  rainGrp.add(new THREE.LineSegments(geo, new THREE.LineBasicMaterial({ color: 0xb2ccd6, transparent: true, opacity: 0.24 })));
}

// ---------------------------------------------------------------- 8. Lighting (budgeted for fast SwiftShader!)
const hemi = new THREE.HemisphereLight(0x8aa4b4, 0x262e30, 0.65); scene.add(hemi);
const dir = new THREE.DirectionalLight(0xc2d8e4, 0.65); dir.position.set(28, 48, 32); scene.add(dir);
const ptLobby = new THREE.PointLight(0xffb85c, 4.5, 16, 1.5); ptLobby.position.set(-33.5, 2.35, 0.4); scene.add(ptLobby);
const ptKitchen = new THREE.PointLight(0xffe0a8, 3.6, 13, 1.5); ptKitchen.position.set(-36.2, 2.35, 7.2); scene.add(ptKitchen);
const ptJackRoom = new THREE.PointLight(0xffc268, 3.8, 12, 1.5); ptJackRoom.position.set(-36.0, 4.35, 0.2); scene.add(ptJackRoom);
const ptBath = new THREE.PointLight(0xffe4b8, 2.8, 9, 1.6); ptBath.position.set(-34.0, 4.65, 6.6); scene.add(ptBath);
const ptVend = new THREE.PointLight(0xa8e8ff, 3.4, 12, 1.6); ptVend.position.set(-36.5, 1.6, -3.5); scene.add(ptVend);
const ptYard = new THREE.PointLight(0xa8d8ff, 4.2, 20, 1.5); ptYard.position.set(-39.0, 5.1, 21.0); scene.add(ptYard);
const ptSign = new THREE.PointLight(0xffc86c, 4.0, 18, 1.5); ptSign.position.set(-22.2, 5.6, -15.6); scene.add(ptSign);
const ptSakai = new THREE.PointLight(0xe6f0f2, 3.2, 12, 1.5); ptSakai.position.set(47.8, 2.25, 0.6); scene.add(ptSakai);
const ptTv = new THREE.PointLight(0x5cb8e8, 2.2, 9, 1.6); ptTv.position.set(-35.2, 1.9, 1.45); scene.add(ptTv);

// ---------------------------------------------------------------- 9. State & Controllers
const state = { light: 'night', stage: 3, cut: true, floor: 2, routes: true, rain: true, sakaiCut: 'roof' };

function setLight(mode = 'night') {
  state.light = mode;
  const isDay = mode === 'day', isPlan = mode === 'plan', isBlack = mode === 'blackout';
  scene.background.setHex(isPlan ? 0x1a2a36 : isDay ? 0x94a8b4 : isBlack ? 0x060b12 : 0x10202e);
  scene.fog.color.copy(scene.background);
  scene.fog.density = isPlan ? 0.0 : isDay ? 0.0020 : 0.0026;
  hemi.intensity = isPlan ? 2.25 : isDay ? 1.60 : isBlack ? 0.42 : 1.38;
  hemi.color.setHex(isDay ? 0xd8e4ea : isPlan ? 0xc2d8e4 : 0x9ec0d8);
  hemi.groundColor.setHex(isPlan ? 0x526068 : 0x3f4e56);
  dir.intensity = isPlan ? 1.40 : isDay ? 0.98 : isBlack ? 0.28 : 1.02;
  ptLobby.intensity = isBlack ? 0.0 : isDay ? 0.8 : 7.5;
  ptKitchen.intensity = isBlack ? 1.4 : isDay ? 0.6 : 5.4;
  ptJackRoom.intensity = isBlack ? 1.2 : isDay ? 0.4 : 5.4;
  ptBath.intensity = isBlack ? 1.8 : isDay ? 0.4 : 4.2;
  ptVend.intensity = isDay ? 0.8 : 5.8;
  ptYard.intensity = isDay ? 0.2 : 8.2;
  ptSign.intensity = isDay ? 0.2 : 6.8;
  ptSakai.intensity = isDay || isPlan ? 2.6 : 0.4;
  ptTv.intensity = isBlack ? 4.2 : 1.5;
  lobbyGlass.material.color.setHex(isBlack ? 0x3b6e8a : 0xf2c67c);
  lobbyGlass.material.opacity = isBlack ? 0.24 : 0.42;
  parlourWin.material.color.setHex(isBlack ? 0x1a262e : 0xf0b258);
  jackWinGlow.material.color.setHex(isBlack ? 0x2a3438 : 0xf2be68);
  rainGrp.visible = state.rain && !isPlan;
  renderer.toneMappingExposure = isPlan ? 1.28 : isDay ? 1.08 : isBlack ? 1.08 : 1.38;
}

function applyVis() {
  const cut = state.cut, fl = state.floor;
  innRoofGrp.visible = !cut && fl === 0;
  inn2FGrp.visible = fl === 0 || fl === 2;
  innExtRoofGrp.visible = fl !== 1; // keep sloping tin roof visible on 2F/All so escape slide reads!
  inn1FNorthGrp.visible = !(cut && fl === 1 && state.light !== 'plan');
  inn1FGrp.visible = true;
  sakaiRoofGrp.visible = !cut && state.sakaiCut === false;
  sakaiNorthGrp.visible = state.sakaiCut !== 'north';
  routesGrp.visible = state.routes;
  rainGrp.visible = state.rain && state.light !== 'plan';
  // Hide 2F-elevated mannequins when viewing 1F-only cutaway so nobody floats in midair
  allFigs.forEach((f) => {
    f.visible = !!f.userData.stageVis && !(fl === 1 && f.position.y >= H1 - 0.1);
  });
}

function setStage(idx = 3) {
  state.stage = idx;
  allFigs.forEach((f) => { f.visible = false; f.userData.stageVis = false; });
  raidCars.forEach((c) => { c.visible = false; c.userData.setLights(false); });
  jackCar.visible = true; jackCar.userData.setLights(false);
  pickup.visible = true; pickup.userData.setLights(false);
  pickup.position.set(-37.2, 0.02, 16.8); pickup.rotation.set(0, -0.38, 0); // crooked in back yard
  gateIntact.visible = true; gateSmashed.visible = false;
  bathWinClosed.visible = true; bathWinOpen.visible = false;
  shojiWall.material = shojiMat;
  const { sakaiCupUp, sakaiCupTip, sakaiPhoneLed } = scene.userData.sakaiRefs;
  sakaiCupUp.visible = true; sakaiCupTip.visible = false; sakaiPhoneLed.visible = false;

  const place = (f, x, y, z, ry = 0) => { f.visible = true; f.userData.stageVis = true; f.position.set(x, y, z); f.rotation.set(0, ry, 0); };

  if (idx === 0) { // s28-29 Day Visit
    jackCar.position.set(60.0, 0.04, 5.8); jackCar.rotation.set(0, Math.PI / 2, 0); // broadside facing east!
    place(jackCoat, 60.0, -0.82, 9.8, 0); // descending sea wall steps!
    place(mrsSakai, 48.72, 0.26, 0.65, -Math.PI / 2);
    place(jackCoat2, 46.78, 0.26, 0.65, Math.PI / 2);
  } else if (idx === 1) { // s30 Highway arrival (LHT west lane = south side z=-16.8)
    jackCar.position.set(-10.0, 0.03, -16.8); jackCar.rotation.set(0, -Math.PI / 2, 0);
    jackCar.userData.setLights(true);
    place(mrNoda, -34.2, 0.42, 1.45, -Math.PI / 2);
  } else if (idx === 2) { // s32-37 Quiet night
    jackCar.position.set(-44.0, 0.03, -5.8); jackCar.rotation.set(0, 0.12, 0);
    place(jackShirt, -36.2, H1 + 0.13, -0.58, 0); // studying receipts
    place(mrNoda, -34.2, 0.42, 1.45, -Math.PI / 2); // watching baseball
    place(mrsNodaSit, -34.8, 0.24, 11.75, 0); // smoking on back porch step!
    place(mrsNoda, -30.2, 0.18, 0.2, -Math.PI / 2);
  } else if (idx === 3) { // s38-42 Raid begins
    jackCar.position.set(-44.4, 0.03, -5.8); jackCar.rotation.set(0, 0.1, 0);
    const xs = [-40.4, -36.0, -31.8, -27.4];
    xs.forEach((x, i) => {
      raidCars[i].visible = true;
      raidCars[i].position.set(x, 0.03, -10.8 + (i === 1 || i === 2 ? 0.5 : 0));
      raidCars[i].rotation.set(0, (i - 1.5) * -0.06, 0);
      raidCars[i].userData.setLights(true);
    });
    shojiWall.material = shojiShotMat;
    place(jackCoat, -34.0, H1 + 0.12, 4.9, 0); // running south toward bath
    place(mrNoda, -30.4, 0.18, 0.6, -Math.PI / 2); // crouched behind counter
    place(mrsNoda, -36.8, 0.18, 6.2, Math.PI / 2); // crouched in kitchen
    // 8 masked men fanned out (lot, lobby, stairs, yard flanks)
    const gPos = [
      [-39.2, 0.03, -6.5, 0], [-35.6, 0.03, -6.2, 0], [-32.0, 0.03, -6.0, 0], [-28.5, 0.03, -6.8, 0],
      [-33.6, 0.18, -0.4, 0], [-32.1, 1.45, 3.1, 0], [-41.8, 0.03, 12.2, Math.PI / 2], [-26.8, 0.03, 10.5, -Math.PI / 2],
    ];
    gPos.forEach(([x, y, z, ry], i) => place(gunmen[i], x, y, z, ry));
  } else if (idx === 4) { // s43-46 Roof drop & lobby blackout
    jackCar.position.set(-44.4, 0.03, -5.8); jackCar.rotation.set(0, 0.1, 0);
    raidCars.forEach((c, i) => { c.visible = true; c.position.set(-40.4 + i * 4.3, 0.03, -10.8); c.rotation.set(0, 0, 0); c.userData.setLights(true); });
    bathWinClosed.visible = false; bathWinOpen.visible = true;
    shojiWall.material = shojiShotMat;
    place(jackCoat, -34.0, 2.55, 10.0, 0); jackCoat.rotation.x = 0.55; // sliding down wet tin roof!
    place(mrsNoda, -31.8, 0.18, 6.2, -Math.PI / 2); // safe in pantry
    place(mrNoda, -31.2, 0.18, 6.7, -Math.PI / 2);
    const gPos = [
      [-33.6, 0.18, 0.2, -0.4], [-34.0, H1 + 0.12, 4.6, 0], [-42.2, 0.03, 13.5, Math.PI / 2], [-26.5, 0.03, 12.8, -Math.PI / 2],
      [-38.5, 0.03, -5.5, 0], [-30.0, 0.03, -5.5, 0], [-42.0, 0.03, 2.5, 0], [-26.5, 0.03, 3.0, 0],
    ];
    gPos.forEach(([x, y, z, ry], i) => place(gunmen[i], x, y, z, ry));
  } else if (idx === 5) { // s47-49 Farm gate escape
    jackCar.position.set(-44.4, 0.03, -5.8); jackCar.rotation.set(0, 0.1, 0);
    raidCars.forEach((c, i) => { c.visible = true; c.position.set(-40.4 + i * 4.3, 0.03, -10.8); c.rotation.set(0, 0, 0); c.userData.setLights(true); });
    bathWinClosed.visible = false; bathWinOpen.visible = true;
    shojiWall.material = shojiShotMat;
    gateIntact.visible = false; gateSmashed.visible = true;
    pickup.position.set(-38.5, 0.05, 25.4); pickup.rotation.set(0, -0.08, 0); // smashing south through gate!
    pickup.userData.setLights(true);
    const gPos = [
      [-42.2, 0.03, 24.4, 0.4], [-34.8, 0.03, 24.6, -0.4], [-40.6, 0.03, 18.2, 0], [-35.8, 0.03, 18.0, 0],
      [-32.5, 0.03, 14.5, -0.3], [-43.0, 0.03, 14.8, 0.3], [-38.0, 0.03, 13.0, 0], [-30.2, 0.03, 19.5, -0.5],
    ];
    gPos.forEach(([x, y, z, ry], i) => place(gunmen[i], x, y, z, ry));
  } else if (idx === 6) { // s59 Empty house phone rings
    jackCar.visible = false;
    sakaiCupUp.visible = false; sakaiCupTip.visible = true; sakaiPhoneLed.visible = true;
  }
  setLight(STAGES[idx].light);
}

function setTime(tSec) {
  seaTex.offset.x = Math.sin(tSec * 0.4) * 0.04;
  seaTex.offset.y = (tSec * 0.05) % 1;
  if (state.stage === 6) scene.userData.sakaiRefs.sakaiPhoneLed.visible = Math.floor(tSec * 2.5) % 2 === 0;
}

// ---------------------------------------------------------------- 10. Render jobs (GB API)
function aimPersp(p, t, fov = 42) {
  cam.fov = fov; cam.aspect = W / H; cam.updateProjectionMatrix();
  cam.position.set(...p); cam.up.set(0, 1, 0); cam.lookAt(...t);
}
function aimPlan(crop) {
  const [x0, x1, z0, z1] = crop;
  const cx = (x0 + x1) / 2, cz = (z0 + z1) / 2, cw = x1 - x0, ch = z1 - z0, asp = W / H;
  let hw = cw / 2, hh = ch / 2;
  if (cw / ch > asp) hh = hw / asp; else hw = hh * asp;
  ortho.left = -hw; ortho.right = hw; ortho.top = hh; ortho.bottom = -hh;
  ortho.updateProjectionMatrix();
  ortho.position.set(cx, 120, cz); ortho.up.set(0, 0, -1); ortho.lookAt(cx, 0, cz);
}
function proj(p, c) {
  const v = new THREE.Vector3(...p).project(c);
  return [(v.x + 1) * W / 2, (1 - v.y) * H / 2];
}

let curShot = 'over', lastMeta = {};
function renderFrame(f = 0) {
  if (curShot === 'plan') {
    const pl = PLANS[f % PLANS.length];
    state.cut = true; state.sakaiCut = 'roof'; state.rain = false;
    state.routes = (pl.id === 'master' || pl.id === 'inn-1f' || pl.id === 'inn-2f');
    state.floor = pl.id === 'inn-1f' ? 1 : pl.id === 'inn-2f' ? 2 : 1;
    setStage(pl.id === 'sakai' ? 0 : 3);
    setLight('plan');
    applyVis();
    if (pl.id === 'inn-2f') { inn1FGrp.visible = false; inn1FNorthGrp.visible = false; }
    if (pl.id === 'inn-1f') { innExtRoofGrp.visible = false; inn1FNorthGrp.visible = true; }
    aimPlan(pl.crop);
    renderer.render(scene, ortho);
    const a = proj([0, 0, 0], ortho), b = proj([10, 0, 0], ortho);
    lastMeta = {
      w: W, h: H, id: pl.id, title: pl.title, pxPerM: Math.hypot(b[0] - a[0], b[1] - a[1]) / 10,
      places: PLACES.map((p) => ({
        ...p, centerPx: proj(p.center, ortho),
        rect: [proj([p.bounds[0], 0, p.bounds[1]], ortho), proj([p.bounds[2], 0, p.bounds[3]], ortho)],
      })),
      anchors: Object.fromEntries(Object.entries({
        pacific: [76, -2, 0], slipway: [62, -1.6, 21], steps: [60, 0, 9.6],
        highway: [-2, 0, -18.5], compress: [19, 0, -10], tokyoArrow: [-74, 0, -18.5],
        paddies: [-2, 0, 14], farmTrack: [-59, 0, 14],
        // Inn 1F & 2F labels
        lobby: [-33.4, 0.2, 0.4], counter: [-30.4, 0.8, 0.55], payphone: [-36.0, 1.5, 0.25],
        tv: [-35.8, 1.8, 1.45], stairs1: [-32.1, 1.4, 3.1], corridor1: [-34.0, 0.2, 6.8],
        pantry: [-31.2, 0.2, 6.3], kitchen: [-37.1, 0.2, 6.6], backDoor: [-34.0, 0.2, 10.8],
        porch: [-34.8, 0.2, 11.7], vend: [-36.4, 1.0, -2.5], poleSign: [-22.2, 1.0, -14.2],
        lot: [-34.0, 0.2, -7.2], yard: [-32.5, 0.2, 17.5], pickup: [-37.2, 0.8, 16.8],
        gate: [-38.5, 0.5, 23.8], yardLamp: [-39.8, 0.5, 21.8], parlour: [-37.8, 0.2, 0.4],
        jackRoom: [-36.4, 3.0, -0.1], jackWin: [-36.0, 3.8, -2.1], hall2: [-34.0, 3.0, 3.8],
        shoji: [-35.0, 3.8, 3.8], landing2: [-32.1, 3.0, 4.0], bath2: [-34.5, 3.0, 6.6],
        bathWin: [-34.0, 4.4, 7.8], tinRoof: [-36.0, 2.7, 9.6], gutter: [-36.0, 2.3, 11.5],
        neRoom: [-30.9, 3.0, -0.1], swRoom: [-37.2, 3.0, 3.8],
        // Sakai house labels
        kotatsu: [47.7, 0.6, 0.6], altar: [46.2, 0.8, 2.7], sakaiTv: [47.7, 0.8, 2.9],
        laceWin: [49.9, 1.4, 0.5], genkan: [48.7, 0.2, -2.9], sakaiKit: [43.8, 0.2, 0.2],
      }).map(([k, v]) => [k, proj(v, ortho)])),
      cams: LINKS.map((c) => ({ id: c.id, short: c.short, p: proj(c.pos, ortho), t: proj(c.target, ortho) })),
    };
  } else if (curShot === 'over') {
    const ov = OVERS[f % OVERS.length];
    state.cut = ov.cut; state.floor = ov.floor; state.routes = ov.routes; state.rain = ov.rain;
    state.sakaiCut = ov.cut ? 'roof' : false;
    setStage(ov.stage); setLight(ov.light); applyVis();
    aimPersp(ov.pos, ov.target, ov.fov);
    renderer.render(scene, cam);
    lastMeta = { title: ov.title, id: ov.id };
  } else if (curShot === 'places') {
    const p = PLACES[f % PLACES.length];
    state.cut = (p.id === 'sakai' || p.id.startsWith('inn-')) && p.id !== 'inn-front' && p.id !== 'inn-yard';
    state.floor = p.floor || 0;
    state.routes = (p.id === 'inn-yard' || p.id === 'inn-2f');
    state.rain = (p.id === 'town' || p.id === 'highway' || p.id === 'inn-front' || p.id === 'inn-yard');
    state.sakaiCut = p.id === 'sakai' ? 'north' : false;
    setStage(p.stage); setLight(p.light); applyVis();
    aimPersp(p.placeCam.pos, p.placeCam.target, p.placeCam.fov);
    renderer.render(scene, cam);
    lastMeta = { id: p.id, name: p.name, scenes: p.scenes, color: p.color };
  } else if (curShot === 'links') {
    const lk = LINKS[f % LINKS.length];
    state.cut = lk.cut; state.floor = lk.floor || 0; state.routes = false;
    state.rain = (lk.id === 'b1-seawall' || lk.id === 'b3-highway' || lk.id === 'b4-innfront' || lk.id === 'b7-tinroof' || lk.id === 'b8-gate');
    state.sakaiCut = lk.sakaiCut;
    setStage(lk.stage); setLight(lk.light); applyVis();
    aimPersp(lk.pos, lk.target, lk.fov);
    renderer.render(scene, cam);
    lastMeta = { id: lk.id, title: lk.title };
  }
  return renderer.domElement.toDataURL('image/png');
}

// Initial state
setStage(3); setLight('night'); applyVis();
aimPersp(OVERS[0].pos, OVERS[0].target, OVERS[0].fov);
renderer.render(scene, cam);

let meshCount = 0;
scene.traverse((o) => { if (o.isMesh) meshCount++; });

window.GB = {
  ready: true,
  info: () => ({ w: W, h: H, places: PLACES.map((p) => p.id), counts: { plans: PLANS.length, overs: OVERS.length, places: PLACES.length, links: LINKS.length, stages: STAGES.length }, meshCount }),
  setShot: (s) => { curShot = s; },
  frame: renderFrame,
  meta: () => lastMeta,
  _viewer: {
    scene, cam, renderer, PLACES, STAGES, LINKS, OVERS, state,
    setLight, setStage, applyVis, setTime,
  },
};
