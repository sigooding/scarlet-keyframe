// Scenes 63 & 63A — Kato Rental Lockers, Ueno & Railway Arches (nw_s63, nw_s63a)
// Locked to s63/63-00-the-locker-room, 230-no-questions, s63a/63a-00-he-comes-out, 293-the-sedan-waits.
//   - Two-zone set:
//     (a) INT barrel-vaulted red-brick locker tunnel (x = -1.75..+1.75, z = -3.6..+3.6, H = 3.1 m):
//         twin banks of weathered green-grey steel rental lockers (toggleable OPEN locker #114!),
//         bare fluorescent tube overhead, dark-wood door at north back wall (-z) with stencil sign
//         "MONTHLY. YEARLY. NO QUESTIONS.", sleeping elderly attendant slumped over ledger at desk!
//     (b) EXT wet rainy brick railway-arch street (extGrp): shuttered arch bay, warm glowing adjacent
//         shop/pachinko parlour, overhead steel catenary & tracks, and toggleable waiting black sedan!

import { createKit } from './_gb.js';

const K = createKit({ bg: 0x0a1418, fog: 0.015, exposure: 1.24 });
const { THREE, W, H, renderer, scene, cam, ortho, lensFov, makeTex, mat, glow, box, slab, cyl, plane, addPuddle, makeBrickMat, makeBarrelVault, makeChar, makeRain, proj, setCam, aimOrtho } = K;

const coreGrp = new THREE.Group(); scene.add(coreGrp);
const vaultGrp = new THREE.Group(); scene.add(vaultGrp);
const extGrp = new THREE.Group(); scene.add(extGrp);
const sedanGrp = new THREE.Group(); extGrp.add(sedanGrp);
const castGrp = new THREE.Group(); scene.add(castGrp);
const groups = { coreGrp, vaultGrp, extGrp, sedanGrp, castGrp };

const brickMat = makeBrickMat({ repX: 2.5, repY: 1.8 });
const lockerMat = mat(0x52645c, { roughness: 0.62, metalness: 0.28 });

function numLockerMat(num) {
  return new THREE.MeshStandardMaterial({
    map: makeTex(96, 192, (c, w, h) => {
      c.fillStyle = '#566860'; c.fillRect(0, 0, w, h);
      c.strokeStyle = '#28322e'; c.lineWidth = 4; c.strokeRect(2, 2, w - 4, h - 4);
      c.fillStyle = '#222826'; for (let y = 18; y < 44; y += 7) c.fillRect(22, y, w - 44, 3); // louvres
      c.fillStyle = '#1c2420'; c.font = 'bold 34px monospace'; c.textAlign = 'center'; c.fillText(String(num), w / 2, 108);
    }), roughness: 0.58, metalness: 0.24,
  });
}
const signMat = new THREE.MeshStandardMaterial({
  map: makeTex(384, 112, (c, w, h) => {
    c.fillStyle = '#c8c4b4'; c.fillRect(0, 0, w, h);
    c.fillStyle = '#1c201e'; c.font = 'bold 28px sans-serif'; c.textAlign = 'center';
    c.fillText('MONTHLY. YEARLY.', w / 2, 46); c.fillText('NO QUESTIONS.', w / 2, 86);
  }), roughness: 0.85,
});

// 1. Interior brick locker tunnel (oriented N-S so x = -1.75..+1.75, z = -3.4..+3.4)
slab(-1.85, 1.85, -0.06, 0, -3.5, 3.5, mat(0x28302e, { roughness: 0.58 }), { cast: false, parent: coreGrp });
slab(-1.85, -1.72, 0, 1.85, -3.5, 3.5, brickMat, { parent: coreGrp });
slab(1.72, 1.85, 0, 1.85, -3.5, 3.5, brickMat, { parent: coreGrp });
slab(-1.85, 1.85, 0, 3.15, -3.62, -3.45, brickMat, { parent: coreGrp }); // north back brick wall
makeBarrelVault(-1.78, 1.78, 1.82, 1.28, -3.5, 3.5, brickMat, { parent: vaultGrp });
// Bare overhead fluorescent strip
box(0.14, 0.06, 1.85, 0, 2.92, -0.4, glow(0xf2ffe8), { parent: vaultGrp });
box(0.14, 0.06, 1.55, 0, 2.92, 2.0, glow(0xf2ffe8), { parent: vaultGrp });
// Back wood door + "MONTHLY. YEARLY. NO QUESTIONS." stencil sign
box(1.06, 2.06, 0.08, -0.15, 1.03, -3.44, 0x322218, { parent: coreGrp });
plane(1.92, 0.56, signMat, -0.15, 2.42, -3.42, 0, 0, coreGrp);
// Sleeping attendant's small desk right of door
box(0.86, 0.04, 0.58, 0.92, 0.72, -2.92, 0x422e1e, { parent: coreGrp });
for (const [lx, lz] of [[0.54, -3.16], [1.30, -3.16], [0.54, -2.68], [1.30, -2.68]]) box(0.05, 0.72, 0.05, lx, 0.36, lz, 0x382618, { parent: coreGrp });
box(0.42, 0.03, 0.30, 0.88, 0.755, -2.92, 0xe8e2cc, { parent: coreGrp }); // open ledger

// Twin steel locker banks (left x = -1.45, right x = +1.45, 2 tiers)
let locker114Door;
for (let i = 0; i < 8; i++) {
  const lz = 2.6 - i * 0.68;
  for (const tier of [0, 1]) {
    const ly = 0.54 + tier * 1.04;
    const numL = 112 + i;
    if (tier === 1 && i === 2) {
      // OPEN LOCKER #114 (left wall, upper tier!)
      box(0.48, 0.98, 0.62, -1.48, ly, lz, 0x1a201e, { parent: coreGrp });
      locker114Door = new THREE.Group(); locker114Door.position.set(-1.24, ly, lz - 0.30); coreGrp.add(locker114Door);
      box(0.03, 0.96, 0.60, 0, 0, 0.30, numLockerMat(114), { parent: locker114Door });
      box(0.28, 0.04, 0.22, -1.46, ly - 0.36, lz, 0xc89e64, { parent: coreGrp }); // manila envelope inside!
    } else {
      box(0.48, 0.98, 0.62, -1.48, ly, lz, [numLockerMat(numL), lockerMat, lockerMat, lockerMat, lockerMat, lockerMat], { parent: coreGrp });
    }
    box(0.48, 0.98, 0.62, 1.48, ly, lz, [lockerMat, numLockerMat(117 - i), lockerMat, lockerMat, lockerMat, lockerMat], { parent: coreGrp });
  }
}

// 2. Exterior wet Ueno brick railway-arch street (s63a/63a-00, 293 — extGrp!)
slab(-6, 16, -0.06, 0, -28, 12, mat(0x162026, { roughness: 0.22, metalness: 0.26 }), { cast: false, parent: extGrp });
slab(-6, -2.0, 0, 4.6, -28, 12, brickMat, { parent: extGrp }); // arch facade wall
box(1.02, 2.08, 0.08, -1.96, 1.04, -3.8, 0x3a281c, { parent: extGrp }); // exit wood door onto street
box(0.18, 2.0, 0.04, -1.90, 1.04, -3.3, glow(0x283430), { parent: extGrp });
// Shuttered arch bays w/ corrugated ribs + glowing warm adjacent shop/pachinko parlour!
const shutterMat = new THREE.MeshStandardMaterial({
  map: makeTex(128, 128, (c, w, h) => {
    c.fillStyle = '#4e585c'; c.fillRect(0, 0, w, h);
    for (let y = 0; y < h; y += 8) { c.fillStyle = '#626c70'; c.fillRect(0, y, w, 3); c.fillStyle = '#363e42'; c.fillRect(0, y + 4, w, 2); }
  }, { repX: 1, repY: 2 }), roughness: 0.62, metalness: 0.36,
});
for (let i = 0; i < 4; i++) {
  const bz = -7.8 - i * 4.8;
  box(0.12, 2.8, 3.6, -1.96, 1.4, bz, i === 1 ? glow(0xffe09c) : shutterMat, { parent: extGrp });
}
box(0.95, 0.08, 1.8, -1.55, 2.28, -3.8, 0x262c30, { rz: -0.18, parent: extGrp }); // exit door awning
slab(-7, 2.2, 4.6, 5.8, -28, 12, 0x242c32, { parent: extGrp }); // viaduct deck overhead
slab(8.5, 16, 0, 12, -28, 12, 0x1a2228, { parent: extGrp });    // opposite dark buildings
addPuddle(2.6, -12, 5.5, 16, 255, 162, 68, 0.30, 0.014, extGrp);
// Waiting black sedan (s63a/293!) w/ wheels, glass & grille
const sedMat = mat(0x161c22, { roughness: 0.24, metalness: 0.56 });
box(1.78, 0.56, 4.5, 4.2, 0.58, -13.5, sedMat, { parent: sedanGrp });
box(1.48, 0.48, 1.9, 4.2, 1.08, -13.8, sedMat, { parent: sedanGrp });
plane(1.36, 0.44, mat(0x1c2e38), 4.2, 1.06, -12.82, -0.45, 0, sedanGrp); // windscreen
box(0.76, 0.16, 0.04, 4.2, 0.60, -11.24, 0x8a9498, { parent: sedanGrp }); // chrome grille
for (const [wx, wz] of [[3.34, -12.1], [5.06, -12.1], [3.34, -14.8], [5.06, -14.8]]) {
  cyl(0.30, 0.30, 0.20, wx, 0.30, wz, 0x101214, { rz: Math.PI / 2, seg: 10, parent: sedanGrp });
  cyl(0.16, 0.16, 0.22, wx, 0.30, wz, 0x8a9296, { rz: Math.PI / 2, seg: 8, parent: sedanGrp });
}
for (const hx of [3.55, 4.85]) box(0.32, 0.14, 0.06, hx, 0.62, -11.22, glow(0xffe8b4), { parent: sedanGrp });
makeRain({ count: 480, x0: -1.8, x1: 8.5, y0: 0.2, y1: 8, z0: -26, z1: 4, parent: extGrp });

// Cast
const attendant = makeChar({ top: 0x625c48, pants: 0x1a1c1e, hair: 0xd0d4d4, h: 1.66, pose: 'slump' });
attendant.position.set(0.92, 0, -2.52); attendant.rotation.y = Math.PI; castGrp.add(attendant);
const jackInt = makeChar({ coat: 0x1a1e24, shirt: 0xdcd4c0, pants: 0x14181c, hair: 0x4c5054, h: 1.82, pose: 'stand' });
box(0.28, 0.34, 0.04, 0.16, 1.12, 0.20, 0xc89e64, { parent: jackInt }); // envelope!
const jackExt = makeChar({ coat: 0x1a1e24, shirt: 0xdcd4c0, pants: 0x14181c, hair: 0x4c5054, h: 1.82, pose: 'walk' });
castGrp.add(jackInt, jackExt);

const hemi = new THREE.HemisphereLight(0x78988e, 0x241810, 0.92); scene.add(hemi);
const ptInt = new THREE.PointLight(0xe4ffd8, 7.5, 9, 1.5); ptInt.position.set(0, 2.65, -0.6); coreGrp.add(ptInt);
const ptInt2 = new THREE.PointLight(0xd8f6cc, 5.2, 8, 1.5); ptInt2.position.set(0, 2.65, 2.0); coreGrp.add(ptInt2);
const ptExt = new THREE.PointLight(0xffa842, 22, 18, 1.5); ptExt.position.set(2.5, 4.2, -12.0); extGrp.add(ptExt);

const CAMS = [
  { id: 'U1', name: 'INT Locker Vault Master (63-00)', mm: 24, pos: [0.0, 1.48, 2.95], target: [0.0, 1.42, -3.4], ext: false, blk: 0 },
  { id: 'U2', name: 'INT Jack Opens #114 (63/230)', mm: 26, pos: [0.08, 1.48, 2.85], target: [-0.15, 1.38, -3.2], ext: false, blk: 1 },
  { id: 'U3', name: 'INT Attendant & Sign CU', mm: 34, pos: [-0.15, 1.38, -0.2], target: [0.25, 1.42, -3.4], ext: false, blk: 0 },
  { id: 'U4', name: 'INT Reverse Looking Out', mm: 24, pos: [0.0, 1.48, -2.5], target: [0.0, 1.35, 3.4], ext: false, blk: 1 },
  { id: 'U5', name: 'EXT Arches Exit (63a-00)', mm: 26, pos: [1.85, 1.48, -0.4], target: [-0.2, 1.42, -16.0], ext: true, blk: 2 },
  { id: 'U6', name: 'EXT Black Sedan Waits (63a/293)', mm: 26, pos: [1.95, 1.48, -0.4], target: [0.8, 1.32, -15.0], ext: true, blk: 3 },
];
const BLOCKS = [
  { id: '63-00', name: '63-00: Quiet Vault', open114: false, sedan: false, ji: false, je: false },
  { id: '230', name: '63/230: Locker #114 Open', open114: true, sedan: false, ji: true, je: false },
  { id: '63a-00', name: '63a-00: Jack Exits Arches', open114: false, sedan: false, ji: false, je: true },
  { id: '293', name: '63a/293: Sedan Waits', open114: false, sedan: true, ji: false, je: true },
];
const state = { light: 'night', open114: true, sedan: true };
function setLight(m = 'night') { state.light = m; hemi.intensity = m === 'plan' ? 3.1 : 1.05; ptInt.intensity = m === 'plan' ? 12 : 7.5; ptInt2.intensity = m === 'plan' ? 10 : 5.2; scene.background.setHex(m === 'plan' ? 0x162024 : 0x0a1418); }
function setState(p = {}) { Object.assign(state, p); if (locker114Door) locker114Door.rotation.y = state.open114 ? -1.95 : 0; sedanGrp.visible = !!state.sedan; }
function applyVis({ showRoof = true, showExt = false } = {}) { coreGrp.visible = !showExt; vaultGrp.visible = showRoof && !showExt; extGrp.visible = showExt; attendant.visible = !showExt; }
function placeBlock(b) {
  jackInt.visible = !!b.ji; jackInt.position.set(-0.62, 0, 1.15); jackInt.rotation.y = -0.35;
  jackExt.visible = !!b.je; jackExt.position.set(-0.95, 0, -4.6); jackExt.rotation.y = 0.25;
  setState({ open114: b.open114, sedan: b.sedan });
}
setLight('night'); placeBlock(BLOCKS[1]); applyVis({ showRoof: true, showExt: false });

let shot = 'plan', lastMeta = {};
function renderFrame(f = 0) {
  let active = cam;
  if (shot === 'plan') {
    aimOrtho(0.0, 0.0, 4.35); active = ortho; placeBlock(BLOCKS[1]); setLight('plan'); applyVis({ showRoof: false, showExt: false });
    const camOff = { U1: [-22, 10], U2: [22, -10], U3: [0, -16], U4: [0, -16] };
    lastMeta = { s0: proj(ortho, -1.6, 0, 3.6), s4: proj(ortho, 1.4, 0, 3.6), scaleM: 3,
      dims: [
        { a: proj(ortho, -1.85, 0, -3.5), b: proj(ortho, -1.85, 0, 3.5), txt: '7.00 m', side: 'L', off: 26 },
        { a: proj(ortho, -1.85, 0, 3.5), b: proj(ortho, 1.85, 0, 3.5), txt: '3.70 m', side: 'B', off: 22 },
      ],
      edgeCams: ['U5 / U6 -> EXT ARCHES STREET (s63a/293)'],
      labels: [['DOOR + SIGN', ...proj(ortho, -0.15, 0, -3.2)], ['ATTENDANT DESK', ...proj(ortho, 0.95, 0, -2.55)], ['LOCKER #114 (OPEN)', ...proj(ortho, -1.1, 0, 1.25)], ['W LOCKERS', ...proj(ortho, -1.45, 0, -1.0)], ['E LOCKERS', ...proj(ortho, 1.45, 0, 0.0)]],
      cams: CAMS.slice(0, 4).map((c) => ({ id: c.id, p: proj(ortho, ...c.pos), t: proj(ortho, ...c.target), kind: 'main', off: camOff[c.id] })) };
  } else if (shot === 'over') {
    const OVS = [
      { pos: [4.2, 4.8, 5.2], target: [0, 0.9, -0.4], mm: 26, blk: 1, roof: false, ext: false, cap: '1. SE Vault-Off Cutaway — Lockers & #114' },
      { pos: [2.2, 1.65, 1.2], target: [0.5, 1.35, -14.0], mm: 26, blk: 3, roof: true, ext: true, cap: '2. EXT Ueno Arches & Waiting Sedan (63a/293)' },
    ];
    const o = OVS[f % OVS.length]; placeBlock(BLOCKS[o.blk]); setLight('night'); applyVis({ showRoof: o.roof, showExt: o.ext });
    setCam(o); lastMeta = { cap: o.cap };
  } else if (shot === 'views' || shot === 'stills') {
    const c = CAMS[f % CAMS.length]; placeBlock(BLOCKS[shot === 'views' ? (c.ext ? 2 : 0) : c.blk]); setLight('night');
    applyVis({ showRoof: true, showExt: !!c.ext }); setCam(c); lastMeta = { id: c.id, name: c.name, mm: c.mm };
  }
  renderer.render(scene, active);
  return renderer.domElement.toDataURL('image/png');
}

window.GB = {
  ready: true, setShot: (s) => { shot = s; }, frame: renderFrame, meta: () => lastMeta,
  info: () => ({ w: W, h: H, cams: CAMS.length, blocks: BLOCKS.length, meshes: K.getMeshCount() }),
  _viewer: {
    THREE, scene, renderer, cam, ortho, CAMS, BLOCKS, state, applyVis, setState, placeBlock, setLight, lensFov, groups,
    title: 'Kato Rental Lockers, Ueno', sub: 's63 & s63a · #114 Vault & Arches · True N',
    lights: [['night', 'Night Rain'], ['plan', 'Plan']], toggles: [['open114', 'Locker #114 Open'], ['sedan', 'Waiting Sedan']],
    ovs: [
      { label: 'INT Cut', pos: [4.2, 4.8, 5.2], target: [-0.4, 0.9, -0.4], mm: 26, vis: { showRoof: false, showExt: false }, lt: 'night', blk: 1 },
      { label: 'EXT Arch', pos: [2.2, 1.65, 1.2], target: [0.5, 1.35, -14.0], mm: 26, vis: { showRoof: true, showExt: true }, lt: 'night', blk: 3 },
    ],
  },
};
