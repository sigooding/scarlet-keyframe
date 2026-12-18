// Scene 25A — Tiny Breakfast Counter Near the Station (nw_s25a)
// Locked to s25a/287-breakfast: narrow retro Showa kissaten/counter (3.2 x 5.2 m), vertical wood
// wainscoting left, frosted rain-streaked sliding street door behind (north), polished wood counter
// right w/ round stools, glowing glass siphon coffee maker over alcohol flame, high-shelf CRT TV,
// cook in apron behind counter, thick-cut toast + cabbage + boiled egg plate, Vera seated & Jack serving!

import { createKit } from './_gb.js';

const K = createKit({ bg: 0x485458, fog: 0.015, exposure: 1.22 });
const { THREE, W, H, renderer, scene, cam, ortho, lensFov, makeTex, mat, glow, box, slab, cyl, sph, plane, makeChar, proj, setCam, aimOrtho } = K;

const X0 = -1.60, X1 = 1.60, Z0 = -2.60, Z1 = 2.60, RH = 2.55, WT = 0.14;
const coreGrp = new THREE.Group(); scene.add(coreGrp);
const northGrp = new THREE.Group(); scene.add(northGrp);
const southGrp = new THREE.Group(); scene.add(southGrp);
const westGrp = new THREE.Group(); scene.add(westGrp);
const eastGrp = new THREE.Group(); scene.add(eastGrp);
const roofGrp = new THREE.Group(); scene.add(roofGrp);
const castGrp = new THREE.Group(); scene.add(castGrp);
const groups = { coreGrp, northGrp, southGrp, westGrp, eastGrp, roofGrp, castGrp };

const woodWarm = mat(0x7c5834, { roughness: 0.42 });
const woodWain = mat(0x6e4e2e, { roughness: 0.66 });
const plaster = mat(0xc4c0b2, { roughness: 0.88 });

slab(X0 - WT, X1 + WT, -0.08, 0, Z0 - WT, Z1 + WT, mat(0x4c4842, { roughness: 0.62 }), { cast: false, parent: coreGrp });
slab(X0 - WT, X0, 0, 1.05, Z0, Z1, woodWain, { parent: westGrp });
slab(X0 - WT, X0, 1.05, RH, Z0, Z1, plaster, { parent: westGrp });
slab(X1, X1 + WT, 0, RH, Z0, Z1, woodWain, { parent: eastGrp });
slab(X0 - WT, X1 + WT, 0, RH, Z1, Z1 + WT, plaster, { parent: southGrp });
slab(X0 - WT, X1 + WT, 2.15, RH, Z0 - WT, Z0, plaster, { parent: northGrp });
slab(X0, X1, RH - 0.04, RH, Z0, Z1, plaster, { parent: roofGrp });
// Frosted rain-streaked sliding street door (north) w/ mullions
plane(2.4, 2.12, glow(0xcad4d8), -0.25, 1.06, Z0 + 0.02, 0, 0, northGrp);
box(0.06, 2.14, 0.06, -0.25, 1.07, Z0 + 0.04, 0x3b2c1e, { parent: northGrp });
box(2.44, 0.05, 0.05, -0.25, 1.18, Z0 + 0.04, 0x3b2c1e, { parent: northGrp });
box(2.44, 0.05, 0.05, -0.25, 0.42, Z0 + 0.04, 0x3b2c1e, { parent: northGrp });
// Vertical wood wainscoting plank ribs along west wall
for (let wz = -2.4; wz <= 2.4; wz += 0.22) box(0.014, 1.04, 0.014, X0 + 0.008, 0.52, wz, 0x523820, { parent: westGrp });
// Polished wood counter right (x = 0.25..0.82)
box(0.56, 0.86, 4.4, 0.54, 0.43, 0.1, 0x46321e, { parent: coreGrp });
box(0.64, 0.05, 4.48, 0.52, 0.88, 0.1, woodWarm, { parent: coreGrp });
// 5 round counter stools
for (let i = 0; i < 5; i++) {
  const sz = -1.6 + i * 0.82;
  cyl(0.18, 0.18, 0.06, -0.02, 0.56, sz, 0x62503e, { seg: 12, parent: coreGrp });
  cyl(0.02, 0.02, 0.52, -0.02, 0.26, sz, 0x26282a, { seg: 6, parent: coreGrp });
}
// Siphon coffee maker w/ glowing amber alcohol flame + toast/egg breakfast plate!
cyl(0.055, 0.055, 0.04, 0.50, 0.92, 0.85, 0x26282a, { seg: 10, parent: coreGrp });
sph(0.055, 0.50, 1.02, 0.85, glow(0xffaa44, { transparent: true, opacity: 0.72 }), { parent: coreGrp });
cyl(0.048, 0.048, 0.14, 0.50, 1.18, 0.85, mat(0x2c1c12, { transparent: true, opacity: 0.82 }), { seg: 10, parent: coreGrp });
cyl(0.14, 0.11, 0.02, 0.40, 0.92, 0.18, 0xf2f2ec, { seg: 14, parent: coreGrp }); // plate
box(0.11, 0.05, 0.10, 0.38, 0.955, 0.16, 0xc89242, { parent: coreGrp });         // thick-cut toast!
cyl(0.048, 0.048, 0.012, 0.46, 0.935, 0.23, 0x72a854, { seg: 8, parent: coreGrp }); // shredded cabbage
sph(0.024, 0.34, 0.945, 0.24, 0xf8f6ee, { sx: 0.85, sy: 1.15, sz: 0.85, parent: coreGrp }); // boiled egg
// Back-counter wooden shelf + ceramic cups & jars on east wall
box(0.36, 0.04, 1.38, 1.38, 0.89, -0.52, woodWain, { parent: coreGrp });
for (let i = 0; i < 4; i++) cyl(0.038, 0.030, 0.09, 1.32, 0.955, -0.9 + i * 0.26, i % 2 ? 0xeae4d6 : 0x5c7268, { seg: 8, parent: coreGrp });
// High-shelf CRT TV on right back shelf (screen angled SW toward BF1 at ry = -Math.PI/2 + 0.78!)
const tvMat = glow(0xffffff, {
  map: makeTex(192, 144, (c, w, h) => {
    c.fillStyle = '#5c829a'; c.fillRect(0, 0, w, h);
    c.fillStyle = '#2c4454'; c.fillRect(0, 96, w, 48);
    c.fillStyle = '#dab89c'; c.beginPath(); c.arc(w / 2, 54, 18, 0, Math.PI * 2); c.fill();
    c.fillStyle = '#1e2c3c'; c.fillRect(w / 2 - 22, 72, 44, 28);
    c.fillStyle = '#c83428'; c.fillRect(10, 114, w - 20, 18);
    c.fillStyle = '#f8f6ee'; c.font = 'bold 12px monospace'; c.fillText('07:42 NEWS', 18, 127);
  }),
});
box(0.42, 0.04, 1.1, 1.25, 1.72, -1.65, woodWain, { parent: coreGrp });
box(0.38, 0.38, 0.46, 1.22, 1.93, -1.65, 0x1c2022, { ry: 0.78, parent: coreGrp });
plane(0.36, 0.28, tvMat, 1.07, 1.94, -1.50, 0, -Math.PI / 2 + 0.78, coreGrp);

// Cast: Vera seated, Jack standing handing her the toast plate, cook behind counter
const vera = makeChar({ coat: 0x22282e, top: 0xd8d0be, hair: 0xc2aa7c, bob: true, h: 1.68, pose: 'sit' });
const jack = makeChar({ coat: 0x181c22, shirt: 0xe0d8c4, hair: 0x4c5054, h: 1.82, pose: 'stand', armRRx: -0.82 });
const cook = makeChar({ top: 0x24282a, apron: true, hair: 0x1a1c1e, bun: true, h: 1.60, pose: 'stand' });
castGrp.add(vera, jack, cook);

const hemi = new THREE.HemisphereLight(0xdce6ea, 0x52402e, 1.38); scene.add(hemi);
const ptSiphon = new THREE.PointLight(0xff9832, 3.2, 3.2, 1.8); ptSiphon.position.set(0.45, 1.08, 0.85); coreGrp.add(ptSiphon);
const ptCeil = new THREE.PointLight(0xfff0d8, 4.2, 7, 1.6); ptCeil.position.set(0.0, 2.25, 0.2); coreGrp.add(ptCeil);

const CAMS = [
  { id: 'BF1', name: 'Jack Hands Toast (s25a/287)', mm: 28, pos: [-0.25, 1.28, 2.25], target: [0.15, 1.18, -2.4], blk: 1 },
  { id: 'BF2', name: 'Siphon Coffee & Vera CU', mm: 38, pos: [0.15, 1.18, 1.48], target: [0.18, 1.12, -0.4], blk: 1 },
  { id: 'BF3', name: 'Behind Counter w/ Cook', mm: 28, pos: [1.15, 1.38, -0.85], target: [-0.55, 1.18, 0.85], blk: 1 },
  { id: 'BF4', name: 'Doorway Reverse South', mm: 26, pos: [-0.45, 1.38, -2.1], target: [0.25, 1.12, 2.2], blk: 1 },
];
const BLOCKS = [
  { id: 'empty', name: 'Empty Counter', show: false },
  { id: '287', name: 's25a/287: Breakfast Served', show: true },
];
const state = { light: 'morning' };
function setLight(m = 'morning') { state.light = m; hemi.intensity = m === 'plan' ? 2.05 : 1.38; scene.background.setHex(m === 'plan' ? 0x162024 : 0x485458); }
function setState() {}
function applyVis({ showRoof = false, showWest = true, showSouth = true } = {}) { roofGrp.visible = showRoof; westGrp.visible = showWest; southGrp.visible = showSouth; }
function placeBlock(b) {
  vera.visible = jack.visible = cook.visible = !!b.show;
  vera.position.set(-0.02, 0.08, 0.04); vera.rotation.y = Math.PI / 2;
  jack.position.set(-0.62, 0, 0.38); jack.rotation.y = 1.25;
  cook.position.set(1.18, 0, -0.45); cook.rotation.y = -Math.PI / 2;
}
setLight('morning'); placeBlock(BLOCKS[1]); applyVis({ showRoof: false, showWest: false, showSouth: false });

let shot = 'plan', lastMeta = {};
function renderFrame(f = 0) {
  let active = cam;
  if (shot === 'plan') {
    aimOrtho(0, 0, 3.15); active = ortho; placeBlock(BLOCKS[1]); setLight('plan'); applyVis({ showRoof: false });
    const camOff = { BF1: [0, -16], BF2: [18, -12], BF3: [-16, 14], BF4: [0, 16] };
    lastMeta = { s0: proj(ortho, -1.4, 0, 2.4), s4: proj(ortho, 0.6, 0, 2.4), scaleM: 2,
      dims: [
        { a: proj(ortho, X0, 0, Z0), b: proj(ortho, X0, 0, Z1), txt: '5.20 m', side: 'L', off: 26 },
        { a: proj(ortho, X0, 0, Z1), b: proj(ortho, X1, 0, Z1), txt: '3.20 m', side: 'B', off: 22 },
      ],
      labels: [['SLIDING DOOR (N)', ...proj(ortho, -0.25, 0, -2.42)], ['WOOD COUNTER', ...proj(ortho, 0.52, 0, -0.85)], ['SIPHON COFFEE', ...proj(ortho, 0.58, 0, 0.85)], ['VERA', ...proj(ortho, 0.28, 0, -0.18)], ['JACK', ...proj(ortho, -0.92, 0, 0.55)], ['CRT TV', ...proj(ortho, 1.22, 0, -1.65)]],
      cams: CAMS.map((c) => ({ id: c.id, p: proj(ortho, ...c.pos), t: proj(ortho, ...c.target), kind: 'main', off: camOff[c.id] })) };
  } else if (shot === 'over') {
    const OVS = [
      { pos: [-4.2, 4.2, 4.2], target: [0.2, 0.8, 0], mm: 26, blk: 1, roof: false, w: false, s: false, cap: '1. SW Cutaway — Narrow Counter & Siphon' },
      { pos: [-0.25, 1.28, 2.25], target: [0.15, 1.18, -2.4], mm: 28, blk: 1, roof: true, w: true, s: true, cap: '2. Master Interior (s25a/287)' },
    ];
    const o = OVS[f % OVS.length]; placeBlock(BLOCKS[o.blk]); setLight('morning'); applyVis({ showRoof: o.roof, showWest: o.w, showSouth: o.s });
    setCam(o); lastMeta = { cap: o.cap };
  } else if (shot === 'views' || shot === 'stills') {
    const c = CAMS[f % CAMS.length]; placeBlock(BLOCKS[shot === 'views' ? 0 : c.blk]); setLight('morning');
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
    title: 'Tiny Breakfast Counter', sub: 's25a · 3.2 × 5.2 m Kissaten · True N',
    lights: [['morning', 'Rain Morning'], ['plan', 'Plan']], toggles: [],
    ovs: [
      { label: 'SW Cut', pos: [-4.2, 4.2, 4.2], target: [0.0, 0.8, 0], mm: 26, vis: { showRoof: false, showWest: false, showSouth: false }, lt: 'morning', blk: 1 },
      { label: 'Master', pos: [-0.25, 1.28, 2.25], target: [0.15, 1.18, -2.4], mm: 28, vis: { showRoof: true }, lt: 'morning', blk: 1 },
    ],
  },
};
