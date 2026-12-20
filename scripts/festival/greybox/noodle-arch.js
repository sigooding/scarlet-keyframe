// Scene 22 "Somewhere like this" — All-Night Noodle Counter Under the Tracks (nw_s22)
// Locked to s22/195-somewhere-like-this: barrel-vaulted dark-brick railway arch, pale-green subway tile
// dado, warm amber wall bulkhead lamps + twin suspended fluorescents, L-shaped pale-laminate stainless
// counter, vintage brown radio + yellow menu sheets left, cook in white cap, ticket vending machine right,
// dark-wood rear door w/ round wall clock, Vera (L) & Jack (R) sitting across the corner!

import { createKit } from './_gb.js';

const K = createKit({ bg: 0x0b1616, fog: 0.015, exposure: 1.24 });
const { THREE, W, H, renderer, scene, cam, ortho, lensFov, makeTex, mat, glow, box, slab, cyl, sph, plane, makeSteamTex, makeBrickMat, makeTileMat, makeBarrelVault, makeClockMat, makeChar, proj, setCam, aimOrtho } = K;

const coreGrp = new THREE.Group(); scene.add(coreGrp);
const vaultGrp = new THREE.Group(); scene.add(vaultGrp);
const castGrp = new THREE.Group(); scene.add(castGrp);
const groups = { coreGrp, vaultGrp, castGrp };

const tileMat = makeTileMat({ bg: '#74988e', grout: '#283c36', n: 8, repX: 2.8, repY: 1.6 });
// Dark soot-stained charcoal-brown railway-arch brick (matching s22/195!)
const brickMat = makeBrickMat({ base: '#2c221d', alt: '#382b24', dark: '#1b1411', mortar: '#120e0c', repX: 3.6, repY: 2.0, rough: 0.92 });
const lamMat = mat(0xd6d2c6, { roughness: 0.32, metalness: 0.16 });
const steelLip = mat(0x98a4a6, { roughness: 0.28, metalness: 0.78 });
const menuMat = new THREE.MeshStandardMaterial({
  map: makeTex(128, 224, (c, w, h) => {
    c.fillStyle = '#ddd096'; c.fillRect(0, 0, w, h);
    c.strokeStyle = '#9c8c58'; c.lineWidth = 4; c.strokeRect(2, 2, w - 4, h - 4);
    c.fillStyle = '#262018';
    for (let y = 18; y < h - 18; y += 16) {
      c.fillRect(14, y, 52 + ((y * 7) % 28), 5);
      c.fillRect(w - 30, y, 16, 4);
    }
    c.fillStyle = '#8c281c'; c.fillRect(14, 10, 42, 4);
  }), roughness: 0.88,
});
const radioMat = new THREE.MeshStandardMaterial({
  map: makeTex(192, 128, (c, w, h) => {
    c.fillStyle = '#523018'; c.fillRect(0, 0, w, h);
    c.strokeStyle = '#2e1a0c'; c.lineWidth = 6; c.strokeRect(3, 3, w - 6, h - 6);
    c.fillStyle = '#b8ac8e'; c.fillRect(16, 18, 102, 72); // woven speaker grille
    c.fillStyle = '#6c624c';
    for (let y = 22; y < 86; y += 6) for (let x = 20; x < 114; x += 6) c.fillRect(x, y, 3, 3);
    c.fillStyle = '#1e2820'; c.fillRect(128, 18, 48, 38); // tuning dial
    c.fillStyle = '#a8c89c'; c.fillRect(134, 30, 36, 6);
    c.fillStyle = '#24201c';
    for (const cy of [74, 100]) { c.beginPath(); c.arc(152, cy, 10, 0, Math.PI * 2); c.fill(); }
  }), roughness: 0.62,
});
const ticketMat = glow(0xffffff, {
  map: makeTex(192, 256, (c, w, h) => {
    c.fillStyle = '#3c4846'; c.fillRect(0, 0, w, h);
    c.fillStyle = '#202826'; c.fillRect(12, 14, w - 24, 32);
    c.fillStyle = '#d4eee6'; c.font = 'bold 17px monospace'; c.textAlign = 'center'; c.fillText('TICKET MACH', w / 2, 36);
    c.fillStyle = '#8ec4b6'; c.fillRect(14, 56, w - 28, 104); // lit button panel
    for (let r = 0; r < 4; r++) for (let k = 0; k < 5; k++) {
      c.fillStyle = r === 0 ? '#f2d888' : '#e6ebe8';
      c.fillRect(20 + k * 30, 64 + r * 22, 24, 16);
    }
    c.fillStyle = '#141a18'; c.fillRect(20, 174, 54, 48); // ticket slot
    c.fillStyle = '#1e2624'; c.fillRect(102, 174, 68, 22); // bill acceptor
    c.fillStyle = '#9aa8a4'; c.fillRect(108, 206, 26, 26); // coin tray
  }),
});
const fanMat = new THREE.MeshStandardMaterial({
  map: makeTex(96, 96, (c, w, h) => {
    c.fillStyle = '#5c6662'; c.fillRect(0, 0, w, h);
    c.strokeStyle = '#262e2c'; c.lineWidth = 4; c.strokeRect(2, 2, w - 4, h - 4);
    c.fillStyle = '#1c2220'; c.beginPath(); c.arc(w / 2, h / 2, 34, 0, Math.PI * 2); c.fill();
  }), roughness: 0.72,
});

slab(-2.4, 2.4, -0.06, 0, -3.4, 3.4, mat(0x2e3c3a, { roughness: 0.48 }), { cast: false, parent: coreGrp });
slab(-2.4, -2.28, 0, 1.85, -3.4, 3.4, tileMat, { parent: coreGrp });
slab(2.28, 2.4, 0, 1.85, -3.4, 3.4, tileMat, { parent: coreGrp });
slab(-2.4, 2.4, 0, 3.15, -3.52, -3.38, tileMat, { parent: coreGrp });
makeBarrelVault(-2.34, 2.34, 1.82, 1.32, -3.4, 3.4, brickMat, { parent: vaultGrp });
// Twin parallel suspended fluorescent tubes along right-of-crown arch (matching s22/195!)
for (const [fx, fz] of [[0.22, -1.35], [0.22, 1.15]]) {
  box(0.20, 0.04, 1.48, fx, 2.86, fz, 0x5c6460, { parent: vaultGrp });
  box(0.14, 0.04, 1.42, fx, 2.82, fz, glow(0xfff8e4), { parent: vaultGrp });
  cyl(0.01, 0.01, 0.34, fx, 3.02, fz - 0.56, 0x3c4440, { seg: 5, parent: vaultGrp });
  cyl(0.01, 0.01, 0.34, fx, 3.02, fz + 0.56, 0x3c4440, { seg: 5, parent: vaultGrp });
}
// Warm amber wall bulkhead lamps + steel conduit pipe along west arch springline
cyl(0.018, 0.018, 6.4, -2.22, 1.80, 0, 0x464e4a, { rx: Math.PI / 2, seg: 6, parent: coreGrp });
for (const lz of [-2.2, -0.6, 1.0]) {
  box(0.08, 0.14, 0.24, -2.22, 1.76, lz, 0x2c322e, { parent: coreGrp });
  sph(0.09, -2.14, 1.76, lz, glow(0xff7426), { sx: 0.65, sy: 0.65, sz: 1.35, parent: coreGrp });
}
// Textured yellow menu sheets + vintage brown radio w/ grille & antenna
for (let i = 0; i < 3; i++) box(0.015, 0.56, 0.34, -2.25, 1.35, 1.35 - i * 0.48, menuMat, { parent: coreGrp });
box(0.20, 0.32, 0.42, -1.96, 0.96, 0.95, [radioMat, mat(0x4a2c16), mat(0x523018), mat(0x4a2c16), mat(0x4a2c16), mat(0x4a2c16)], { parent: coreGrp });
cyl(0.004, 0.006, 0.52, -1.98, 1.34, 0.80, steelLip, { rz: -0.06, seg: 5, parent: coreGrp }); // telescoping antenna
// L-shaped pale-laminate counter w/ stainless drip-edge lip
box(0.58, 0.78, 4.6, -0.45, 0.39, -0.8, 0x9ca49e, { parent: coreGrp });
box(0.68, 0.04, 4.72, -0.45, 0.80, -0.8, lamMat, { parent: coreGrp });
box(0.02, 0.045, 4.74, -0.105, 0.80, -0.8, steelLip, { parent: coreGrp });
box(1.92, 0.78, 0.56, -1.32, 0.39, 1.24, 0x9ca49e, { parent: coreGrp });
box(2.04, 0.04, 0.66, -1.32, 0.80, 1.24, lamMat, { parent: coreGrp });
box(2.06, 0.045, 0.02, -1.32, 0.80, 1.575, steelLip, { parent: coreGrp });
// Ramen bowls w/ dark broth, chopsticks, subtle steam & 2 paper cups
const sTex = makeSteamTex(235, 240, 238, 0.28);
for (const [bx, bz] of [[-0.95, 1.22], [-0.42, 0.65]]) {
  cyl(0.11, 0.06, 0.09, bx, 0.86, bz, 0xe8e4d8, { seg: 12, parent: coreGrp });
  cyl(0.098, 0.098, 0.01, bx, 0.895, bz, 0x5c361a, { seg: 12, parent: coreGrp }); // dark broth
  cyl(0.003, 0.004, 0.22, bx + 0.14, 0.825, bz, 0xd8be88, { rx: Math.PI / 2, seg: 4, parent: coreGrp });
  const sp = new THREE.Sprite(new THREE.SpriteMaterial({ map: sTex, transparent: true, depthWrite: false, opacity: 0.30 }));
  sp.position.set(bx, 1.06, bz); sp.scale.set(0.28, 0.36, 1); coreGrp.add(sp);
}
for (const [cx, cz] of [[-0.68, 1.05], [-0.52, 0.96]]) {
  cyl(0.042, 0.030, 0.11, cx, 0.87, cz, 0xb88c5c, { seg: 8, parent: coreGrp });
  cyl(0.044, 0.044, 0.012, cx, 0.928, cz, 0xf2f0e8, { seg: 8, parent: coreGrp }); // cup lid/rim
}
// Rear dark-wood door w/ glass inset, exhaust fan, round wall clock & textured ticket vending machine
box(0.96, 2.02, 0.08, 1.15, 1.01, -3.34, 0x362216, { parent: coreGrp });
box(0.54, 0.72, 0.09, 1.15, 1.46, -3.33, 0x1c2826, { parent: coreGrp });
box(0.42, 0.42, 0.06, 0.35, 2.34, -3.34, fanMat, { parent: coreGrp }); // rear exhaust fan
cyl(0.24, 0.24, 0.06, 1.15, 2.38, -3.32, makeClockMat(2, 18), { rx: Math.PI / 2, seg: 18, parent: coreGrp });
box(0.52, 1.48, 0.78, 1.98, 0.74, -1.65, 0x424e4c, { parent: coreGrp });
plane(0.68, 1.32, ticketMat, 1.71, 0.78, -1.65, 0, -Math.PI / 2, coreGrp);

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
function setLight(m = 'night') { state.light = m; hemi.intensity = m === 'plan' ? 2.85 : 1.02; scene.background.setHex(m === 'plan' ? 0x162024 : 0x0b1616); }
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
    aimOrtho(0, 0, 4.15); active = ortho; placeBlock(BLOCKS[1]); setLight('plan'); applyVis({ showRoof: false });
    const camOff = { A1: [0, -16], A2: [18, -12], A3: [-16, 14], A4: [0, -16], A5: [-14, -18], A6: [0, -16] };
    lastMeta = { s0: proj(ortho, -2.0, 0, 3.2), s4: proj(ortho, 1.0, 0, 3.2), scaleM: 3,
      dims: [
        { a: proj(ortho, -2.4, 0, -3.4), b: proj(ortho, -2.4, 0, 3.4), txt: '6.80 m', side: 'L', off: 26 },
        { a: proj(ortho, -2.4, 0, 3.4), b: proj(ortho, 2.4, 0, 3.4), txt: '4.80 m CLEAR', side: 'B', off: 22 },
      ],
      labels: [['COOK BEHIND BAR', ...proj(ortho, -1.35, 0, -0.95)], ['L-COUNTER', ...proj(ortho, -0.45, 0, -0.25)], ['VERA (L)', ...proj(ortho, -0.98, 0, 2.25)], ['JACK (R)', ...proj(ortho, 0.68, 0, 0.55)], ['TICKET MACHINE', ...proj(ortho, 1.75, 0, -1.65)], ['DOOR + CLOCK', ...proj(ortho, 1.15, 0, -3.15)]],
      cams: CAMS.map((c) => ({ id: c.id, p: proj(ortho, ...c.pos), t: proj(ortho, ...c.target), kind: 'main', off: camOff[c.id] })) };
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
