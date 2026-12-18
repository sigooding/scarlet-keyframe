// Scene 22 "Somewhere like this" — All-Night Noodle Counter Under the Tracks (nw_s22)
// Locked to s22/195-somewhere-like-this: barrel-vaulted dark-brick railway arch, pale-green subway tile
// dado, warm amber wall bulkhead lamps + twin suspended fluorescents, L-shaped pale-laminate stainless
// counter, vintage brown radio + yellow menu sheets left, cook in white cap, ticket vending machine right,
// dark-wood rear door w/ round wall clock, Vera (L) & Jack (R) sitting across the corner!

import { createKit } from './_gb.js';

const K = createKit({ bg: 0x0b1616, fog: 0.015, exposure: 1.24 });
const { THREE, W, H, renderer, scene, cam, ortho, lensFov, mat, glow, box, slab, cyl, sph, plane, makeBrickMat, makeTileMat, makeBarrelVault, makeClockMat, makeChar, proj, setCam, aimOrtho } = K;

const coreGrp = new THREE.Group(); scene.add(coreGrp);
const vaultGrp = new THREE.Group(); scene.add(vaultGrp);
const castGrp = new THREE.Group(); scene.add(castGrp);
const groups = { coreGrp, vaultGrp, castGrp };

const tileMat = makeTileMat({ bg: '#72948a', grout: '#2c403a', n: 8, repX: 2.8, repY: 1.6 });
const brickMat = makeBrickMat({ base: '#442b22', alt: '#523428', dark: '#301e18', repX: 3, repY: 1.8 });
const lamMat = mat(0xd2cfc2, { roughness: 0.34, metalness: 0.14 });

slab(-2.4, 2.4, -0.06, 0, -3.4, 3.4, mat(0x2e3c3a, { roughness: 0.48 }), { cast: false, parent: coreGrp });
slab(-2.4, -2.28, 0, 1.85, -3.4, 3.4, tileMat, { parent: coreGrp });
slab(2.28, 2.4, 0, 1.85, -3.4, 3.4, tileMat, { parent: coreGrp });
slab(-2.4, 2.4, 0, 3.15, -3.52, -3.38, tileMat, { parent: coreGrp });
makeBarrelVault(-2.34, 2.34, 1.82, 1.32, -3.4, 3.4, brickMat, { parent: vaultGrp });
for (const fz of [-1.2, 1.2]) box(0.18, 0.06, 1.45, 0, 2.94, fz, glow(0xfff4d8), { parent: vaultGrp });
// Warm amber wall bulkhead lamps along west arch springline
for (const lz of [-2.2, -0.6, 1.0]) sph(0.10, -2.14, 1.76, lz, glow(0xff6c24), { sx: 0.7, sy: 0.7, sz: 1.4, parent: coreGrp });
// Yellow menu sheets + vintage brown radio
for (let i = 0; i < 3; i++) box(0.015, 0.56, 0.34, -2.25, 1.35, 1.35 - i * 0.48, 0xdcd298, { parent: coreGrp });
box(0.20, 0.32, 0.42, -1.96, 0.96, 0.95, 0x5c381e, { parent: coreGrp });
// L-shaped pale-laminate counter w/ stainless lip
box(0.58, 0.78, 4.6, -0.45, 0.39, -0.8, 0x9ca49e, { parent: coreGrp });
box(0.68, 0.04, 4.72, -0.45, 0.80, -0.8, lamMat, { parent: coreGrp });
box(1.92, 0.78, 0.56, -1.32, 0.39, 1.24, 0x9ca49e, { parent: coreGrp });
box(2.04, 0.04, 0.66, -1.32, 0.80, 1.24, lamMat, { parent: coreGrp });
// Ramen bowls + 2 paper cups
for (const [bx, bz] of [[-0.95, 1.22], [-0.42, 0.65]]) cyl(0.11, 0.06, 0.09, bx, 0.86, bz, 0xe8e4d8, { seg: 12, parent: coreGrp });
for (const [cx, cz] of [[-0.68, 1.05], [-0.52, 0.96]]) cyl(0.04, 0.03, 0.11, cx, 0.87, cz, 0xb88c5c, { seg: 8, parent: coreGrp });
// Rear dark-wood door + round wall clock + right ticket vending machine
box(0.96, 2.02, 0.08, 1.15, 1.01, -3.34, 0x362216, { parent: coreGrp });
cyl(0.24, 0.24, 0.06, 1.15, 2.38, -3.32, makeClockMat(2, 18), { rx: Math.PI / 2, seg: 18, parent: coreGrp });
box(0.52, 1.48, 0.78, 1.98, 0.74, -1.65, 0x485452, { parent: coreGrp }); // ticket machine!
box(0.04, 0.28, 0.52, 1.70, 1.12, -1.65, glow(0x8ec4b8), { parent: coreGrp });

// Cast: Vera (L, sitting facing -z/right), Jack (R, sitting facing -x/left), cook behind counter
const vera = makeChar({ coat: 0x22282e, hair: 0xc2aa7c, bob: true, h: 1.68, pose: 'sit' });
const jack = makeChar({ coat: 0x181c22, shirt: 0xe0d8c4, hair: 0x4c5054, h: 1.82, pose: 'sit' });
const cook = makeChar({ top: 0xeeeeea, apron: true, cap: true, hair: 0x242628, h: 1.68, pose: 'stand' });
castGrp.add(vera, jack, cook);

const hemi = new THREE.HemisphereLight(0x9ec8b8, 0x2e2418, 0.96); scene.add(hemi);
const pt1 = new THREE.PointLight(0xfff0cc, 8.5, 9, 1.5); pt1.position.set(0.2, 2.55, 0.8); coreGrp.add(pt1);
const pt2 = new THREE.PointLight(0xff782c, 4.5, 5, 1.7); pt2.position.set(-1.6, 1.65, 0.8); coreGrp.add(pt2);

const CAMS = [
  { id: 'A1', name: 'Corner Two-Shot (s22/195)', mm: 26, pos: [0.35, 1.18, 2.85], target: [-0.35, 1.12, -2.2], blk: 1 },
  { id: 'A2', name: 'Jack OTS -> Vera', mm: 34, pos: [0.65, 1.24, 1.15], target: [-1.15, 1.12, 1.55], blk: 1 },
  { id: 'A3', name: 'Vera OTS -> Jack & Clock', mm: 34, pos: [-1.35, 1.24, 2.15], target: [0.65, 1.18, -1.8], blk: 1 },
  { id: 'A4', name: 'Behind Counter w/ Cook', mm: 26, pos: [-1.45, 1.38, -2.2], target: [0.35, 1.05, 1.8], blk: 1 },
  { id: 'A5', name: 'Ticket Machine & Door', mm: 28, pos: [-0.25, 1.38, 1.2], target: [1.55, 1.18, -2.8], blk: 0 },
  { id: 'A6', name: 'High SE Vault Cut', mm: 24, pos: [1.95, 2.18, 2.95], target: [-0.65, 0.95, -0.8], blk: 1 },
];
const BLOCKS = [
  { id: 'empty', name: 'Empty Arch Counter', show: false },
  { id: '195', name: 's22/195: Vera & Jack', show: true },
];
const state = { light: 'night' };
function setLight(m = 'night') { state.light = m; hemi.intensity = m === 'plan' ? 2.1 : 0.98; }
function setState() {}
function applyVis({ showRoof = true } = {}) { vaultGrp.visible = showRoof; }
function placeBlock(b) {
  vera.visible = jack.visible = cook.visible = !!b.show;
  vera.position.set(-0.98, 0, 1.82); vera.rotation.y = 2.15;
  jack.position.set(0.18, 0, 0.72); jack.rotation.y = -1.85;
  cook.position.set(-1.35, 0, -1.35); cook.rotation.y = Math.PI / 2;
}
setLight('night'); placeBlock(BLOCKS[1]); applyVis({ showRoof: true });

let shot = 'plan', lastMeta = {};
function renderFrame(f = 0) {
  let active = cam;
  if (shot === 'plan') {
    aimOrtho(0, 0, 4.0); active = ortho; placeBlock(BLOCKS[1]); setLight('plan'); applyVis({ showRoof: false });
    lastMeta = { s0: proj(ortho, -2.0, 0, 3.2), s4: proj(ortho, 1.0, 0, 3.2), scaleM: 3,
      labels: [['COOK BEHIND BAR', ...proj(ortho, -1.35, 0, -1.35)], ['L-COUNTER', ...proj(ortho, -0.5, 0, 0.2)], ['VERA (L)', ...proj(ortho, -0.98, 0, 1.85)], ['JACK (R)', ...proj(ortho, 0.25, 0, 0.72)], ['TICKET MACHINE', ...proj(ortho, 1.85, 0, -1.65)], ['DOOR + CLOCK', ...proj(ortho, 1.15, 0, -3.1)]],
      cams: CAMS.map((c) => ({ id: c.id, p: proj(ortho, ...c.pos), t: proj(ortho, ...c.target) })) };
  } else if (shot === 'over') {
    const OVS = [
      { pos: [4.8, 4.6, 5.2], target: [-0.2, 0.8, 0], mm: 26, blk: 1, roof: false, cap: '1. SE Vault-Off Cutaway — L-Counter & Tile' },
      { pos: [0.35, 1.18, 2.85], target: [-0.35, 1.12, -2.2], mm: 26, blk: 1, roof: true, cap: '2. Master Arch Interior (s22/195)' },
    ];
    const o = OVS[f % OVS.length]; placeBlock(BLOCKS[o.blk]); setLight('night'); applyVis({ showRoof: o.roof });
    setCam(o); lastMeta = { cap: o.cap };
  } else if (shot === 'views' || shot === 'stills') {
    const c = CAMS[f % CAMS.length]; placeBlock(BLOCKS[shot === 'views' ? 0 : c.blk]); setLight('night');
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
    title: 'All-Night Noodle Counter', sub: 's22 · 4.8 × 6.8 m Brick Arch · True N',
    lights: [['night', '2 AM Night'], ['plan', 'Plan']], toggles: [],
    ovs: [
      { label: 'SE Cut', pos: [4.8, 4.6, 5.2], target: [-0.4, 0.8, 0], mm: 26, vis: { showRoof: false }, lt: 'night', blk: 1 },
      { label: 'Master', pos: [0.35, 1.18, 2.85], target: [-0.35, 1.12, -2.2], mm: 26, vis: { showRoof: true }, lt: 'night', blk: 1 },
    ],
  },
};
