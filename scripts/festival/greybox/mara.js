// Scene 14 "Someone who meant to come back" — Mara's Apartment (nw_s14)
// Locked to s14/182-someone-who-meant-to-come-back, 361-the-wall-of-drawings, 423-the-fridge.
//   - 3.40 x 3.80 m tatami studio (x = -1.70..+1.70, z = -1.90..+1.90), H = 2.45 m, true N = -z.
//   - North wall: frosted sliding window + grey curtain (center-left), NW open shelving + microwave
//     + white mini-fridge (toggleable open door w/ milk carton, slice of cake, eggs!), NE wall of sketches!
//   - East wall: plastered with Mara's procedural drawings (Yamanote train, rooftops, laundry, portrait),
//     frosted window, wooden art desk w/ sketchbook, watercolour palette, brush jar & chair w/ coat.
//   - Low unmade white futon against N-NE floor + open dark suitcase beside it.
//   - West wall: dark-wood-framed entry door where Vera stands watching Jack crouch by the suitcase.

import { createKit } from './_gb.js';

const K = createKit({ bg: 0x3b484e, fog: 0.015, exposure: 1.22 });
const { THREE, W, H, renderer, scene, cam, ortho, lensFov, makeTex, mat, glow, box, slab, cyl, plane, makeTatamiMat, makeChar, proj, setCam, aimOrtho } = K;

const X0 = -1.70, X1 = 1.70, Z0 = -1.90, Z1 = 1.90, RH = 2.45, WT = 0.14;
const coreGrp = new THREE.Group(); scene.add(coreGrp);
const northGrp = new THREE.Group(); scene.add(northGrp);
const southGrp = new THREE.Group(); scene.add(southGrp);
const westGrp = new THREE.Group(); scene.add(westGrp);
const eastGrp = new THREE.Group(); scene.add(eastGrp);
const roofGrp = new THREE.Group(); scene.add(roofGrp);
const castGrp = new THREE.Group(); scene.add(castGrp);
const groups = { coreGrp, northGrp, southGrp, westGrp, eastGrp, roofGrp, castGrp };

const wallMat = mat(0xb6b09f, { roughness: 0.90 });
const woodMat = mat(0x6e4e30, { roughness: 0.62 });
const winMat = glow(0xcfdce2);

function sketchTex(kind) {
  return new THREE.MeshStandardMaterial({
    map: makeTex(192, 144, (c, w, h) => {
      c.fillStyle = '#dddad0'; c.fillRect(0, 0, w, h);
      c.strokeStyle = '#222628'; c.lineWidth = 2.5;
      if (kind === 'train') {
        c.fillStyle = '#4c8e58'; c.fillRect(36, 74, 88, 16); // green Yamanote stripe!
        c.strokeRect(36, 36, 88, 72); c.strokeRect(48, 48, 64, 22);
        c.beginPath(); c.moveTo(10, 134); c.lineTo(50, 108); c.moveTo(160, 134); c.lineTo(114, 108); c.stroke();
      } else if (kind === 'roofs') {
        c.fillStyle = '#4e585e';
        c.beginPath(); c.moveTo(16, 118); c.lineTo(74, 54); c.lineTo(148, 86); c.lineTo(176, 128); c.closePath(); c.fill(); c.stroke();
        c.strokeRect(98, 28, 44, 48);
      } else if (kind === 'laundry') {
        c.beginPath(); c.moveTo(12, 52); c.quadraticCurveTo(96, 74, 180, 48); c.stroke();
        c.fillStyle = '#4a647a'; c.fillRect(66, 62, 22, 48); c.fillStyle = '#9aa0a2'; c.fillRect(102, 62, 26, 32); c.fillRect(36, 56, 20, 28);
      } else {
        c.fillStyle = '#6c7c88'; c.fillRect(28, 68, 48, 64); c.fillStyle = '#7e6442'; c.fillRect(96, 64, 62, 68);
        c.fillStyle = '#c8aa92'; c.beginPath(); c.arc(52, 54, 16, 0, Math.PI * 2); c.arc(127, 50, 18, 0, Math.PI * 2); c.fill();
      }
      c.fillStyle = '#c8b88a'; c.fillRect(2, 2, 12, 6); c.fillRect(w - 14, 2, 12, 6); // masking tape
    }), roughness: 0.85,
  });
}
const skTrain = sketchTex('train'), skRoofs = sketchTex('roofs'), skLaundry = sketchTex('laundry'), skPort = sketchTex('port');

// Shell
slab(X0 - WT, X1 + WT, -0.10, 0, Z0 - WT, Z1 + WT, makeTatamiMat(1, 1), { cast: false, parent: coreGrp });
slab(X0 - WT, X1 + WT, 0, RH, Z0 - WT, Z0, wallMat, { parent: northGrp });
slab(X0 - WT, X1 + WT, 0, RH, Z1, Z1 + WT, wallMat, { parent: southGrp });
slab(X0 - WT, X0, 0, RH, Z0, Z1, wallMat, { parent: westGrp });
slab(X1, X1 + WT, 0, RH, Z0, Z1, wallMat, { parent: eastGrp });
slab(X0, X1, RH - 0.04, RH, Z0, Z1, mat(0x98968a), { parent: roofGrp });
// Frosted windows (N & E) w/ aluminium mullions + grey curtains
plane(0.74, 0.96, winMat, -0.18, 1.56, Z0 + 0.02, 0, 0, northGrp);
box(0.03, 0.98, 0.03, -0.18, 1.56, Z0 + 0.03, 0x7a8286, { parent: northGrp });
box(0.76, 0.03, 0.03, -0.18, 1.56, Z0 + 0.03, 0x7a8286, { parent: northGrp });
box(0.24, 1.12, 0.06, -0.68, 1.56, Z0 + 0.05, 0x626c72, { parent: northGrp });
plane(1.38, 1.02, winMat, X1 - 0.02, 1.66, 0.55, 0, -Math.PI / 2, eastGrp);
box(0.03, 1.04, 0.03, X1 - 0.03, 1.66, 0.55, 0x7a8286, { parent: eastGrp });
box(0.03, 0.03, 1.40, X1 - 0.03, 1.66, 0.55, 0x7a8286, { parent: eastGrp });
box(0.06, 1.24, 0.28, X1 - 0.05, 1.66, -0.28, 0x626c72, { parent: eastGrp });
// West entry doorframe (open)
box(0.16, 1.98, 0.86, X0 + 0.04, 0.99, 0.35, 0x24282a, { parent: westGrp });
box(0.06, 2.02, 0.06, X0 + 0.03, 1.01, -0.09, woodMat, { parent: westGrp });
box(0.06, 2.02, 0.06, X0 + 0.03, 1.01, 0.79, woodMat, { parent: westGrp });

// Wall of Mara's drawings (NE & E walls!)
const nSk = [[0.62, 1.88, 0.62, 0.44, skTrain], [1.26, 1.86, 0.54, 0.42, skRoofs], [0.68, 1.32, 0.60, 0.42, skRoofs], [1.30, 1.32, 0.52, 0.36, skLaundry], [1.20, 0.80, 0.56, 0.40, skPort], [0.76, 2.28, 0.50, 0.28, skTrain], [1.30, 2.28, 0.48, 0.28, skLaundry], [-0.18, 0.84, 0.52, 0.34, skTrain]];
for (const [sx, sy, sw, sh, sm] of nSk) plane(sw, sh, sm, sx, sy, Z0 + 0.015, 0, 0, northGrp);
const eSk = [[-1.35, 1.82, 0.52, 0.38, skRoofs], [-0.78, 1.82, 0.48, 0.36, skTrain], [-1.32, 1.32, 0.50, 0.38, skPort], [-0.78, 1.32, 0.46, 0.34, skLaundry], [-1.25, 0.82, 0.52, 0.36, skTrain]];
for (const [sz, sy, sw, sh, sm] of eSk) plane(sw, sh, sm, X1 - 0.015, sy, sz, 0, -Math.PI / 2, eastGrp);

// NW open shelving, microwave & white mini-fridge (toggleable open door!)
box(0.56, 1.98, 0.46, -1.32, 0.99, -1.62, woodMat, { parent: coreGrp });
box(0.46, 0.28, 0.36, -1.28, 1.24, -1.56, 0x262a2c, { parent: coreGrp }); // microwave
box(0.52, 1.02, 0.50, -1.28, 0.51, -1.56, 0xd8dcd8, { parent: coreGrp }); // mini-fridge body
const fridgeGoods = new THREE.Group(); coreGrp.add(fridgeGoods);
box(0.44, 0.88, 0.04, -1.28, 0.51, -1.30, glow(0xeaf6f8), { parent: fridgeGoods });
box(0.08, 0.20, 0.08, -1.40, 0.68, -1.26, 0xf2f4f6, { parent: fridgeGoods }); // milk carton
box(0.14, 0.12, 0.12, -1.24, 0.64, -1.26, 0x6c4224, { parent: fridgeGoods }); // slice of cake
box(0.42, 0.02, 0.06, -1.28, 0.56, -1.26, 0xb8ccd0, { parent: fridgeGoods }); // shelf wire
box(0.22, 0.06, 0.10, -1.28, 0.42, -1.26, 0xe8e0c8, { parent: fridgeGoods }); // egg carton
cyl(0.035, 0.035, 0.18, -1.12, 0.36, -1.26, 0x48885c, { seg: 8, parent: fridgeGoods }); // green bottle
const fridgeDoor = new THREE.Group(); fridgeDoor.position.set(-1.02, 0.51, -1.28); coreGrp.add(fridgeDoor);
box(0.52, 1.00, 0.05, -0.26, 0, 0.02, 0xe4e8e4, { parent: fridgeDoor });

// Low white futon + open dark suitcase
box(1.96, 0.18, 0.98, 0.32, 0.09, -1.34, 0xdcdad2, { parent: coreGrp });
box(0.48, 0.10, 0.34, 0.98, 0.22, -1.36, 0xe6e4dc, { parent: coreGrp }); // pillow
box(0.76, 0.14, 0.68, -0.28, 0.20, -1.34, 0x383e42, { parent: coreGrp }); // crumpled blanket
box(0.58, 0.16, 0.40, 0.68, 0.08, 0.12, 0x1e2428, { ry: 0.15, parent: coreGrp }); // open suitcase
box(0.50, 0.08, 0.32, 0.68, 0.15, 0.12, 0x485868, { ry: 0.15, parent: coreGrp }); // folded clothes

// East art desk + sketchbook + watercolours + brush jar + chair
box(0.62, 0.04, 1.28, 1.32, 0.72, 0.55, woodMat, { parent: coreGrp });
for (const [lx, lz] of [[1.06, -0.02], [1.58, -0.02], [1.06, 1.12], [1.58, 1.12]]) box(0.05, 0.72, 0.05, lx, 0.36, lz, woodMat, { parent: coreGrp });
box(0.32, 0.04, 0.42, 1.30, 0.76, 0.30, 0xebe6d6, { parent: coreGrp }); // sketchbook
box(0.24, 0.015, 0.30, 1.32, 0.75, 0.78, 0x8ea49c, { parent: coreGrp }); // watercolour
cyl(0.045, 0.045, 0.12, 1.36, 0.80, 1.04, 0xc8ccd0, { seg: 8, parent: coreGrp });
box(0.42, 0.05, 0.42, 0.72, 0.44, 0.68, woodMat, { parent: coreGrp }); // chair w/ coat
box(0.44, 0.52, 0.14, 0.52, 0.68, 0.68, 0x1c2228, { parent: coreGrp });

// Cast
const vera = makeChar({ coat: 0x22282e, top: 0xdcd2be, pants: 0x161a1e, hair: 0xc2aa7c, bob: true, h: 1.68, pose: 'stand' });
const jackCrouch = makeChar({ coat: 0x1a1e24, shirt: 0xdcd4c0, pants: 0x14181c, hair: 0x4c5054, h: 1.82, pose: 'crouch' });
const jackStand = makeChar({ coat: 0x1a1e24, shirt: 0xdcd4c0, pants: 0x14181c, hair: 0x4c5054, h: 1.82, pose: 'stand' });
castGrp.add(vera, jackCrouch, jackStand);

const hemi = new THREE.HemisphereLight(0xd8e8ee, 0x524c40, 1.48); scene.add(hemi);
const dir = new THREE.DirectionalLight(0xeef6fa, 0.92); dir.position.set(6, 10, -4); scene.add(dir);
const ptWin = new THREE.PointLight(0xd8eef6, 4.2, 7.5, 1.5); ptWin.position.set(0.4, 1.75, 0.0); coreGrp.add(ptWin);

const CAMS = [
  { id: 'M1', name: 'Master Entry & Suitcase (s14/182)', mm: 24, pos: [-0.05, 1.18, 1.65], target: [0.05, 1.08, -1.85], blk: 1 },
  { id: 'M2', name: 'Vera & Wall of Drawings (s14/361)', mm: 30, pos: [-0.25, 1.42, 0.85], target: [0.65, 1.42, -1.85], blk: 2 },
  { id: 'M3', name: 'Open Fridge w/ Cake (s14/423)', mm: 26, pos: [-1.42, 0.72, -0.28], target: [-0.25, 0.68, -1.55], blk: 3 },
  { id: 'M4', name: 'Art Desk & Sketchbook', mm: 30, pos: [-0.35, 1.28, 0.45], target: [1.45, 0.98, 0.55], blk: 1 },
  { id: 'M5', name: 'Vera at Door Reverse', mm: 28, pos: [1.15, 1.28, -0.55], target: [-1.55, 1.32, 0.45], blk: 1 },
  { id: 'M6', name: 'High SW Corner Wide', mm: 22, pos: [-1.45, 2.08, 1.62], target: [0.85, 1.02, -0.85], blk: 1 },
];
const BLOCKS = [
  { id: 'empty', name: 'Empty Studio', fridge: false, show: [] },
  { id: '182', name: 's14/182: Suitcase & Door', fridge: false, show: [[vera, -1.28, 0, 0.25, 1.25], [jackCrouch, 0.12, 0, -0.25, 1.25]] },
  { id: '361', name: 's14/361: Wall of Drawings', fridge: false, show: [[vera, -0.02, 0, -0.82, 1.45], [jackStand, -1.15, 0, 0.85, 0.35]] },
  { id: '423', name: 's14/423: Open Fridge', fridge: true, show: [[jackStand, -0.68, 0, -0.65, -0.95], [vera, 0.35, 0, -0.45, 1.35]] },
];

const state = { light: 'day', fridge: false };
function setLight(m = 'day') { state.light = m; hemi.intensity = m === 'plan' ? 2.05 : 1.48; scene.background.setHex(m === 'plan' ? 0x162024 : 0x3b484e); }
function setState(p = {}) { Object.assign(state, p); fridgeDoor.rotation.y = state.fridge ? 1.85 : 0; fridgeGoods.visible = !!state.fridge; }
function applyVis({ showRoof = false, showNorth = true, showSouth = true, showWest = true, showEast = true } = {}) {
  roofGrp.visible = showRoof; northGrp.visible = showNorth; southGrp.visible = showSouth; westGrp.visible = showWest; eastGrp.visible = showEast;
}
function placeBlock(b) {
  [vera, jackCrouch, jackStand].forEach((p) => (p.visible = false));
  for (const [o, x, y, z, ry] of (b.show || [])) { o.position.set(x, y, z); o.rotation.y = ry; o.visible = true; }
  setState({ fridge: b.fridge });
}
setLight('day'); placeBlock(BLOCKS[1]); applyVis({ showRoof: false, showSouth: false });

let shot = 'plan', lastMeta = {};
function renderFrame(f = 0) {
  let active = cam;
  if (shot === 'plan') {
    aimOrtho(0, 0, 2.55); active = ortho; placeBlock(BLOCKS[1]); setLight('plan'); applyVis({ showRoof: false });
    const camOff = { M1: [0, -16], M2: [0, -16], M3: [18, 0], M4: [0, 16], M5: [-18, -12], M6: [18, -16] };
    lastMeta = { s0: proj(ortho, -1.5, 0, 1.75), s4: proj(ortho, 0.5, 0, 1.75), scaleM: 2,
      dims: [
        { a: proj(ortho, X0, 0, Z0), b: proj(ortho, X0, 0, Z1), txt: '3.80 m', side: 'L', off: 26 },
        { a: proj(ortho, X0, 0, Z1), b: proj(ortho, X1, 0, Z1), txt: '3.40 m', side: 'B', off: 22 },
      ],
      labels: [['FRIDGE / SHELF', ...proj(ortho, -1.32, 0, -1.82)], ['N WINDOW', ...proj(ortho, -0.18, 0, -2.18)], ['WALL OF DRAWINGS', ...proj(ortho, 1.15, 0, -2.08)], ['FUTON', ...proj(ortho, 0.35, 0, -1.05)], ['ART DESK', ...proj(ortho, 1.30, 0, 0.55)], ['ENTRY DOOR', ...proj(ortho, -1.92, 0, 0.88)]],
      cams: CAMS.map((c) => ({ id: c.id, p: proj(ortho, ...c.pos), t: proj(ortho, ...c.target), kind: 'main', off: camOff[c.id] })) };
  } else if (shot === 'over') {
    const OVS = [
      { pos: [-3.8, 3.8, 4.2], target: [0.1, 0.8, -0.2], mm: 26, blk: 1, s: false, w: false, cap: '1. SW Cutaway — Drawings Wall & Futon' },
      { pos: [3.8, 3.6, 4.0], target: [-0.2, 0.8, -0.2], mm: 26, blk: 3, s: false, e: false, cap: '2. SE Cutaway — Open Fridge & Entry' },
    ];
    const o = OVS[f % OVS.length]; placeBlock(BLOCKS[o.blk]); setLight('day');
    applyVis({ showRoof: false, showNorth: true, showSouth: o.s !== false, showWest: o.w !== false, showEast: o.e !== false });
    setCam(o); lastMeta = { cap: o.cap };
  } else if (shot === 'views' || shot === 'stills') {
    const c = CAMS[f % CAMS.length]; placeBlock(BLOCKS[shot === 'views' ? 0 : c.blk]); setLight('day');
    applyVis({ showRoof: true }); setCam(c); lastMeta = { id: c.id, name: c.name, mm: c.mm };
  }
  renderer.render(scene, active);
  return renderer.domElement.toDataURL('image/png');
}

window.GB = {
  ready: true, setShot: (s) => { shot = s; }, frame: renderFrame, meta: () => lastMeta,
  info: () => ({ w: W, h: H, cams: CAMS.length, blocks: BLOCKS.length, meshes: K.getMeshCount() }),
  _viewer: {
    THREE, scene, renderer, cam, ortho, CAMS, BLOCKS, state, applyVis, setState, placeBlock, setLight, lensFov, groups,
    title: "Mara's Apartment", sub: 's14 · 3.4 × 3.8 m Tatami Studio · True N',
    lights: [['day', 'Overcast Day'], ['plan', 'Plan']], toggles: [['fridge', 'Open Fridge (423)']],
    ovs: [
      { label: 'SW Cut', pos: [-3.8, 3.8, 4.2], target: [-0.3, 0.8, -0.2], mm: 26, vis: { showRoof: false, showSouth: false, showWest: false }, lt: 'day', blk: 1 },
      { label: 'SE Cut', pos: [3.8, 3.6, 4.0], target: [-0.2, 0.8, -0.2], mm: 26, vis: { showRoof: false, showSouth: false, showEast: false }, lt: 'day', blk: 3 },
    ],
  },
};
