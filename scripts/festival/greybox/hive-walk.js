// Montage 18 — Jack's Cutscene Walk to Kaneko's / The Hive (nw_m18 "after the last train")
// Locked to public/film/img/montage18/02.jpg .. 06.jpg (01.jpg = office.js; 06.jpg enters kaneko.js).
// Continuous N->S linear cutscene strip (True North = -z, mounts in world.js at [15.50, 0.14, 95.00]):
//   Zone A (z = -12.0..-6.0): Enclosed wet concrete stairwell (m18/02) — exits Jack's 2F building
//                             (NOTE: enclosed concrete vs external iron stair on world.js office.js!).
//   Zone B (z =  -6.0.. 0.0): Chuo elevated girder overpass (m18/03) w/ lit orange-striped train & konbini.
//   Zone C (z =   0.0..+7.2): White-tiled pedestrian subway underpass (m18/04) w/ twin fluorescents,
//                             closed roll shutters W, 2 vending machines E, ascending far stairs.
//   Zone D (z =  +7.2..+12.8): Shuttered covered arcade / shotengai (m18/05) w/ corrugated skylight,
//                              exposed HVAC ducts, twin fluorescents, vending machines, bare amber bulb.
//   Zone E (z = +12.8..+14.0): Kaneko's half-raised roll shutter & faded 4-panel indigo noren (m18/06).

import { createKit } from './_gb.js';

const K = createKit({ bg: 0x071014, fog: 0.011, exposure: 1.24 });
const { THREE, W, H, renderer, scene, cam, ortho, lensFov, makeTex, mat, glow, box, slab, cyl, plane, addPuddle, makeTileMat, makeChar, makeRain, proj, setCam, aimOrtho } = K;

const coreGrp = new THREE.Group(); scene.add(coreGrp);
const roofGrp = new THREE.Group(); scene.add(roofGrp);
const southZonesGrp = new THREE.Group(); coreGrp.add(southZonesGrp);
const trainGrp = new THREE.Group(); scene.add(trainGrp);
const extGrp = new THREE.Group(); scene.add(extGrp);
const castGrp = new THREE.Group(); scene.add(castGrp);
const groups = { coreGrp, roofGrp, southZonesGrp, trainGrp, extGrp, castGrp };

const concMat = mat(0x28363a, { roughness: 0.68, metalness: 0.12 });
const wetFloorMat = mat(0x162226, { roughness: 0.22, metalness: 0.28 });
const tileWallMat = makeTileMat({ bg: '#9ca49a', grout: '#323a38', n: 10, repX: 4.5, repY: 2.0, rough: 0.34 });
const tileFloorMat = makeTileMat({ bg: '#5a6666', grout: '#242c2e', n: 6, repX: 3.0, repY: 4.0, rough: 0.26 });
const shutterMat = new THREE.MeshStandardMaterial({
  map: makeTex(128, 128, (c, w, h) => {
    c.fillStyle = '#4a565a'; c.fillRect(0, 0, w, h);
    for (let y = 0; y < h; y += 7) { c.fillStyle = '#606e72'; c.fillRect(0, y, w, 3); c.fillStyle = '#2e383c'; c.fillRect(0, y + 3, w, 2); }
  }, { repX: 2, repY: 2 }), roughness: 0.56, metalness: 0.36,
});
const trainMat = new THREE.MeshBasicMaterial({
  map: makeTex(512, 128, (c, w, h) => {
    c.fillStyle = '#4c5458'; c.fillRect(0, 0, w, h);
    c.fillStyle = '#c86420'; c.fillRect(0, 14, w, 14); c.fillRect(0, 92, w, 12); // Chuo orange stripe!
    for (let x = 18; x < w - 20; x += 64) {
      c.fillStyle = '#e8f6ff'; c.fillRect(x, 34, 48, 48);
      c.fillStyle = 'rgba(180,210,224,0.35)'; c.fillRect(x + 22, 34, 4, 48);
    }
  }, { repX: 2, repY: 1 }),
});
const konbiniMat = new THREE.MeshBasicMaterial({
  map: makeTex(256, 128, (c, w, h) => {
    c.fillStyle = '#d8f4ff'; c.fillRect(0, 0, w, h);
    c.fillStyle = '#22a858'; c.fillRect(0, 0, w, 20);
    c.fillStyle = '#1878cc'; c.fillRect(0, 26, w, 12);
    c.fillStyle = '#92b4c2'; for (let x = 24; x < w; x += 56) c.fillRect(x, 42, 4, h - 42);
  }),
});
const norenMat = new THREE.MeshStandardMaterial({
  map: makeTex(128, 192, (c, w, h) => {
    c.fillStyle = '#1c324e'; c.fillRect(0, 0, w, h);
    c.strokeStyle = 'rgba(198,214,228,0.36)'; c.lineWidth = 4;
    for (let y = 32; y < 140; y += 28) c.strokeRect(30, y, w - 60, 16);
    c.fillStyle = 'rgba(10,16,24,0.28)'; c.fillRect(0, h - 22, w, 22);
  }), roughness: 0.90, side: THREE.DoubleSide,
});

// Continuous dark base slab spanning the entire 26 m cutscene strip
slab(-3.0, 3.0, -0.08, 0, -12.2, 14.2, wetFloorMat, { cast: false, parent: coreGrp });

// ---------------------------------------------------------------- Zone A: Concrete Stairwell (z = -12.0..-6.0, m18/02)
slab(-1.45, -1.30, 0, 3.55, -12.0, -6.0, concMat, { parent: coreGrp }); // E/W walls (left looking S is +x!)
slab(1.30, 1.45, 0, 3.55, -12.0, -6.0, concMat, { parent: coreGrp });
slab(-1.45, 1.45, 0, 3.55, -12.15, -12.0, concMat, { parent: coreGrp });
// Descending steps from z = -11.4 (y = 1.9) down to z = -8.0 (y = 0.0)
for (let i = 0; i < 10; i++) {
  const sy = 1.80 - i * 0.19, sz = -11.2 + i * 0.32;
  slab(-1.30, 1.30, Math.max(0, sy - 0.22), sy, sz - 0.17, sz + 0.17, 0x263236, { parent: coreGrp });
}
// Upper return flight stub & black iron railing on W side (-x, screen-right when facing S!)
for (let i = 0; i < 6; i++) slab(-1.30, -0.58, 1.9 + i * 0.24, 2.1 + i * 0.24, -11.0 + i * 0.30, -10.7 + i * 0.30, 0x1c2428, { parent: coreGrp });
cyl(0.025, 0.025, 4.2, -1.16, 1.45, -9.6, 0x182024, { rx: 0.52, seg: 6, parent: coreGrp });
for (let i = 0; i < 8; i++) cyl(0.015, 0.015, 0.92, -1.16, 2.1 - i * 0.20, -11.0 + i * 0.38, 0x182024, { seg: 6, parent: coreGrp });
// Side apartment wood door on E wall (+x, screen-left facing S!)
box(0.08, 2.05, 0.92, 1.28, 1.05, -7.2, 0x2a1e18, { parent: coreGrp });
// South exit wall (z = -6.0) w/ open inward glass/wood door framing neon glow
slab(-1.45, -0.62, 0, 3.55, -6.12, -5.98, concMat, { parent: coreGrp });
slab(0.62, 1.45, 0, 3.55, -6.12, -5.98, concMat, { parent: coreGrp });
slab(-0.62, 0.62, 2.25, 3.55, -6.12, -5.98, concMat, { parent: coreGrp });
box(0.06, 2.18, 1.02, 0.54, 1.10, -6.58, 0x3a2c22, { ry: 0.16, parent: coreGrp }); // propped-open door
// Ceiling slab + glowing fluorescent tube (roofGrp)
slab(-1.45, 1.45, 3.45, 3.60, -12.0, -6.0, concMat, { parent: roofGrp });
box(0.12, 0.06, 1.45, 0, 3.38, -7.6, glow(0xe8fff6), { parent: roofGrp });
addPuddle(0.0, -6.8, 1.6, 1.6, 255, 178, 102, 0.22, 0.01, coreGrp);

// ---------------------------------------------------------------- Zone B: Chuo Overpass (z = -6.0..0.0, m18/03)
slab(-2.95, 2.95, -0.02, 0.01, -6.0, 0.0, wetFloorMat, { cast: false, parent: coreGrp });
slab(-2.95, -1.65, 0, 0.16, -6.0, 0.0, 0x323e42, { parent: coreGrp }); // raised W kerb (screen-left looking N!)
slab(1.65, 2.95, 0, 0.16, -6.0, 0.0, 0x323e42, { parent: coreGrp });
// White steel guardrail along E kerb (+x)
for (const gz of [-5.2, -3.6, -2.0, -0.5]) cyl(0.03, 0.03, 0.72, 1.72, 0.42, gz, 0x9aa4a8, { seg: 6, parent: coreGrp });
box(0.06, 0.20, 5.2, 1.72, 0.62, -2.85, 0xbec8cc, { parent: coreGrp });
// Steel girder railway bridge overhead (y = 3.25..4.15, z = -4.2..-1.8)
box(6.2, 0.88, 2.35, 0, 3.70, -3.0, mat(0x465256, { roughness: 0.62, metalness: 0.42 }), { parent: roofGrp });
box(6.2, 0.06, 0.06, 0, 4.72, -1.86, 0x384246, { parent: roofGrp }); // railing top
for (let rx = -2.8; rx <= 2.8; rx += 0.4) box(0.04, 0.56, 0.04, rx, 4.44, -1.86, 0x384246, { parent: roofGrp });
for (const [px, pz] of [[-2.4, -3.8], [-2.4, -2.2], [2.4, -3.8], [2.4, -2.2]]) {
  box(0.38, 3.30, 0.38, px, 1.65, pz, 0x2c363a, { parent: coreGrp });
}
// Lit orange-striped Chuo commuter train passing overhead (trainGrp!)
box(9.8, 1.48, 1.85, 0, 4.92, -3.0, 0x384246, { parent: trainGrp });
plane(9.8, 1.42, trainMat, 0, 4.92, -2.06, 0, 0, trainGrp);
plane(9.8, 1.42, trainMat, 0, 4.92, -3.94, 0, Math.PI, trainGrp);
// Reflective rain puddle in foreground + distant convenience store (extGrp for W2!)
addPuddle(0.45, -1.1, 2.4, 2.2, 168, 224, 240, 0.30, 0.015, coreGrp);
plane(3.2, 1.6, konbiniMat, 2.1, 1.15, -5.85, 0, 0, extGrp);
box(0.24, 0.14, 0.10, -0.85, 0.52, -5.8, glow(0xff2c28), { parent: extGrp }); // distant taillights
box(0.24, 0.14, 0.10, -0.35, 0.52, -5.8, glow(0xff2c28), { parent: extGrp });

// ---------------------------------------------------------------- Zone C: White-Tiled Underpass (z = 0.0..+7.2, m18/04)
slab(-2.45, 2.45, 0, 0.02, 0.0, 7.2, tileFloorMat, { cast: false, parent: southZonesGrp });
slab(-2.60, -2.42, 0, 3.20, 0.0, 7.2, tileWallMat, { parent: southZonesGrp });
slab(2.42, 2.60, 0, 3.20, 0.0, 7.2, tileWallMat, { parent: southZonesGrp });
const underpassRoof = slab(-2.60, 2.60, 3.12, 3.28, 0.0, 7.2, mat(0x8a928e, { roughness: 0.78 }), { parent: roofGrp });
// Central row of 5 twin fluorescent ceiling troffers (exact m18/04 perspective!)
const underpassFluors = new THREE.Group(); roofGrp.add(underpassFluors);
for (let fz = 1.0; fz <= 6.2; fz += 1.25) {
  box(0.36, 0.08, 0.86, 0, 3.08, fz, glow(0xe4fffc), { parent: underpassFluors });
}
// 3 blank poster frames + 2 closed grey roll shutters on E wall (+x, screen-left looking S!)
for (const pz of [1.1, 2.1, 3.1]) {
  box(0.06, 1.18, 0.78, 2.38, 1.48, pz, 0x363e40, { parent: southZonesGrp });
  box(0.04, 1.08, 0.68, 2.35, 1.48, pz, 0x8a9290, { parent: southZonesGrp });
}
for (const sz of [4.2, 5.1]) box(0.08, 2.25, 0.82, 2.38, 1.12, sz, shutterMat, { parent: southZonesGrp });
// 2 grey vending machines on W wall (-x, screen-right looking S!)
for (const vz of [3.8, 4.75]) {
  box(0.68, 1.82, 0.86, -2.06, 0.91, vz, 0x768286, { parent: coreGrp });
  box(0.04, 1.05, 0.72, -1.70, 1.16, vz, glow(0x98b4be), { parent: coreGrp });
}
// Wide ascending far stairs (z = 5.6..7.2)
for (let i = 0; i < 8; i++) slab(-2.35, 2.35, 0, 0.16 * (i + 1), 5.6 + i * 0.20, 5.8 + i * 0.20, 0x1e262a, { parent: coreGrp });
addPuddle(0.85, 2.4, 1.6, 2.2, 130, 168, 178, 0.20, 0.025, coreGrp);

// ---------------------------------------------------------------- Zone D: Shuttered Covered Arcade (z = 7.2..12.8, m18/05)
slab(-2.05, 2.05, 0, 0.02, 7.2, 12.8, wetFloorMat, { cast: false, parent: coreGrp });
for (const s of [-1, 1]) {
  slab(s * 2.04 - (s > 0 ? 0 : 0.16), s * 2.04 + (s > 0 ? 0.16 : 0), 0, 4.15, 7.2, 12.8, concMat, { parent: coreGrp });
  for (let sz = 7.9; sz <= 12.1; sz += 1.4) {
    box(0.10, 2.65, 1.24, s * 1.98, 1.32, sz, shutterMat, { parent: coreGrp });
  }
  box(0.62, 1.72, 0.78, s * 1.68, 0.86, 11.4, s > 0 ? 0x9aa4a0 : 0x86908c, { parent: coreGrp });
}
// Chunky round overhead HVAC metal ducting along W upper wall (-x, screen-right looking S!)
cyl(0.32, 0.32, 5.5, -1.68, 3.05, 10.0, mat(0x526064, { roughness: 0.42, metalness: 0.56 }), { rx: Math.PI / 2, seg: 10, parent: coreGrp });
// Pitched translucent corrugated skylight roof + trusses + twin fluorescents (roofGrp)
slab(-2.15, 0.05, 4.25, 4.35, 7.2, 12.8, mat(0x3a5258, { transparent: true, opacity: 0.65 }), { rz: 0.32, parent: roofGrp });
slab(-0.05, 2.15, 4.25, 4.35, 7.2, 12.8, mat(0x3a5258, { transparent: true, opacity: 0.65 }), { rz: -0.32, parent: roofGrp });
for (const tz of [8.6, 10.6, 12.2]) box(4.1, 0.10, 0.10, 0, 3.88, tz, 0x1c2428, { parent: roofGrp });
box(0.14, 0.06, 1.15, 0, 3.52, 9.2, glow(0xe8fff2), { parent: roofGrp });
box(1.10, 0.06, 0.10, 0, 3.35, 11.3, glow(0xe8fff2), { parent: roofGrp });
// Back wall grey service door + bare glowing warm amber bulb (m18/05!)
slab(-2.05, -0.75, 0, 4.15, 12.68, 12.82, concMat, { parent: coreGrp });
box(0.08, 0.08, 0.08, -1.35, 2.28, 12.64, glow(0xffb458), { parent: coreGrp });
box(0.86, 1.98, 0.06, -1.35, 0.99, 12.66, 0x626c68, { parent: coreGrp });

// ---------------------------------------------------------------- Zone E: Kaneko's Half-Raised Shutter (z = 12.8..14.0, m18/06!)
slab(-0.75, 2.05, 0, 4.15, 13.85, 14.02, 0x222624, { parent: coreGrp });
slab(-0.75, 2.05, 1.95, 3.25, 12.70, 12.84, shutterMat, { parent: coreGrp }); // half-raised corrugated roll shutter!
slab(-0.75, 2.05, 3.25, 4.15, 12.68, 12.84, concMat, { parent: coreGrp });
// Faded 4-panel indigo noren hanging beneath shutter (exact m18/06!)
for (let i = 0; i < 4; i++) {
  plane(0.56, 0.98, norenMat, -0.32 + i * 0.60, 1.44, 12.92, 0, Math.PI, coreGrp);
}
// Interior pale linen curtain + counter + 3 round stools + warm amber bulb
plane(1.35, 1.45, mat(0xbcb6a2, { roughness: 0.92 }), 0.72, 0.72, 13.78, 0, Math.PI, coreGrp);
box(0.48, 0.88, 1.05, -0.45, 0.44, 13.38, 0x362418, { parent: coreGrp });
for (let s = 0; s < 3; s++) cyl(0.14, 0.14, 0.05, -0.10, 0.56, 13.08 + s * 0.30, 0x483020, { seg: 8, parent: coreGrp });
box(0.08, 0.08, 0.08, -0.12, 1.78, 13.18, glow(0xffc268), { parent: coreGrp });

makeRain({ count: 280, x0: -3.2, x1: 3.2, y0: 0.2, y1: 6.5, z0: -6.2, z1: 0.2, opacity: 0.24, parent: extGrp });

// ---------------------------------------------------------------- Cast (Jack with optional closed umbrella)
const jack = makeChar({ coat: 0x22282c, shirt: 0xe2d8c4, pants: 0x161a1e, hair: 0x222428, h: 1.78, pose: 'walk' });
const umbrella = cyl(0.02, 0.025, 0.86, -0.28, 0.58, 0.08, 0x14181c, { seg: 6, parent: jack });
castGrp.add(jack);

// ---------------------------------------------------------------- Lighting
const hemi = new THREE.HemisphereLight(0x6c909c, 0x161e22, 0.95); scene.add(hemi);
const ptA = new THREE.PointLight(0xd8fff2, 8.5, 8.0, 1.4); ptA.position.set(0, 2.8, -7.8); scene.add(ptA);
const ptB = new THREE.PointLight(0xa8d8ee, 10.0, 10.0, 1.4); ptB.position.set(0, 2.8, -2.5); scene.add(ptB);
const ptC1 = new THREE.PointLight(0xd4f8f4, 6.2, 8.5, 1.4); ptC1.position.set(0, 2.6, 2.2); scene.add(ptC1);
const ptC2 = new THREE.PointLight(0xd4f8f4, 6.2, 8.5, 1.4); ptC2.position.set(0, 2.6, 4.8); scene.add(ptC2);
const ptD = new THREE.PointLight(0xc8f0e4, 8.5, 8.5, 1.4); ptD.position.set(0, 2.9, 10.2); scene.add(ptD);
const ptE = new THREE.PointLight(0xffb85c, 9.0, 5.5, 1.5); ptE.position.set(0.3, 1.85, 13.15); scene.add(ptE);
const dir = new THREE.DirectionalLight(0x8cb8ca, 0.48); dir.position.set(14, 24, 18); scene.add(dir);

const CAMS = [
  { id: 'W1', name: 'Office Stairwell (m18/02)', mm: 24, pos: [0.0, 2.48, -10.85], target: [0.0, 0.98, -5.8], blk: 1, ext: false },
  { id: 'W2', name: 'Chuo Overpass & Train (m18/03)', mm: 24, pos: [-0.85, 0.68, 2.85], target: [0.15, 2.45, -3.6], blk: 2, ext: true, hideSouth: true },
  { id: 'W3', name: 'Tiled Underpass (m18/04)', mm: 24, pos: [0.0, 1.48, 0.48], target: [0.0, 1.38, 6.8], blk: 3, ext: false },
  { id: 'W4', name: 'Shuttered Arcade (m18/05)', mm: 24, pos: [0.0, 1.48, 7.62], target: [0.0, 1.42, 12.6], blk: 4, ext: false },
  { id: 'W5', name: "Kaneko's Shutter (m18/06)", mm: 30, pos: [-0.32, 1.48, 10.65], target: [0.42, 1.18, 13.85], blk: 5, ext: false },
  { id: 'W6', name: 'Underpass Reverse', mm: 26, pos: [0.25, 1.72, 6.05], target: [0.0, 1.35, 0.8], blk: 3, ext: false },
];
const BLOCKS = [
  { name: 'Empty Set (All 4 Stages)', pos: null, ry: 0, umb: false },
  { name: 'm18/02: Down the Stairwell', pos: [-0.08, 0.36, -8.35], ry: 0, umb: false },
  { name: 'm18/03: Under the Chuo Train', pos: [-1.18, 0.16, -3.55], ry: -Math.PI / 2, umb: false },
  { name: 'm18/04: Subway Underpass', pos: [0.0, 0.02, 3.85], ry: 0, umb: true },
  { name: 'm18/05: Shuttered Arcade', pos: [-0.05, 0.02, 10.65], ry: 0, umb: false },
  { name: "m18/06: Kaneko's Noren", pos: [-0.62, 0.02, 11.45], ry: 0.42, umb: false },
];

const state = { light: 'night', train: true };
function setLight(m = 'night') {
  state.light = m;
  const p = m === 'plan';
  hemi.intensity = p ? 3.2 : 0.95;
  ptA.intensity = p ? 11 : 8.5; ptB.intensity = p ? 12 : 10.0;
  ptC1.intensity = p ? 10 : 6.2; ptC2.intensity = p ? 10 : 6.2; ptD.intensity = p ? 11 : 8.5;
  scene.background.setHex(p ? 0x162024 : 0x071014);
}
function setState(p = {}) { Object.assign(state, p); trainGrp.visible = !!state.train; }
function applyVis({ showRoof = true, showExt = false, hideSouth = false } = {}) {
  roofGrp.visible = showRoof;
  underpassRoof.visible = showRoof && !hideSouth;
  underpassFluors.visible = showRoof && !hideSouth;
  southZonesGrp.visible = !hideSouth;
  trainGrp.visible = showRoof && state.train;
  extGrp.visible = showExt;
}
function placeBlock(b) {
  if (!b.pos) { jack.visible = false; return; }
  jack.visible = true; jack.position.set(...b.pos); jack.rotation.y = b.ry;
  umbrella.visible = !!b.umb;
}
setLight('night'); placeBlock(BLOCKS[3]); applyVis({ showRoof: true, showExt: false });

let shot = 'plan', lastMeta = {};
function renderFrame(f = 0) {
  let active = cam;
  if (shot === 'plan') {
    aimOrtho(0.0, 1.0, 14.8); active = ortho; placeBlock(BLOCKS[3]);
    setLight('plan'); applyVis({ showRoof: false, showExt: false });
    const camOff = { W1: [-22, 0], W2: [-24, 12], W3: [-24, 0], W4: [-24, 0], W5: [24, 0], W6: [24, 0] };
    lastMeta = {
      s0: proj(ortho, -3.2, 0, 14.6), s4: proj(ortho, 2.8, 0, 14.6), scaleM: 6,
      dims: [
        { a: proj(ortho, -3.05, 0, -12.0), b: proj(ortho, -3.05, 0, 14.0), txt: '26.0 m CONTINUOUS WALK', side: 'L', off: 30 },
        { a: proj(ortho, -3.0, 0, -12.2), b: proj(ortho, 3.0, 0, -12.2), txt: '6.00 m', side: 'T', off: 22 },
      ],
      edgeCams: ['N -> m18/01 OFFICE (office.js)', 'S -> m18/06 KANEKO SHUTTER (kaneko.js)'],
      labels: [
        ['A: STAIRWELL (m18/02)', ...proj(ortho, 3.6, 0, -9.0)],
        ['B: CHUO OVERPASS (m18/03)', ...proj(ortho, 3.6, 0, -3.0)],
        ['C: TILED UNDERPASS (m18/04)', ...proj(ortho, 3.6, 0, 3.4)],
        ['D: SHUTTERED ARCADE (m18/05)', ...proj(ortho, 3.6, 0, 10.0)],
        ['E: KANEKO NOREN (m18/06)', ...proj(ortho, 3.6, 0, 13.4)],
        ['VENDING x2', ...proj(ortho, -2.0, 0, 4.3)],
      ],
      cams: CAMS.map((c) => ({ id: c.id, p: proj(ortho, ...c.pos), t: proj(ortho, ...c.target), kind: c.id === 'W6' ? 'alt' : c.ext ? 'ext' : 'main', off: camOff[c.id] })),
    };
  } else if (shot === 'over') {
    const OVS = [
      { pos: [14.5, 13.5, 16.5], target: [0.0, 1.0, 1.0], mm: 28, blk: 3, roof: false, ext: false, cap: '1. SE Roof-Off Cutaway — All 4 Montage Stages (N->S)' },
      { pos: [-11.5, 8.8, -14.5], target: [0.0, 1.5, -2.0], mm: 28, blk: 2, roof: true, ext: false, cap: '2. NW Cutaway — Stairwell, Chuo Girder & Train' },
    ];
    const o = OVS[f % OVS.length]; placeBlock(BLOCKS[o.blk]); setLight('night'); hemi.intensity = 1.65; applyVis({ showRoof: o.roof, showExt: o.ext });
    setCam(o); lastMeta = { cap: o.cap };
  } else if (shot === 'views' || shot === 'stills') {
    const c = CAMS[f % CAMS.length]; placeBlock(BLOCKS[shot === 'views' ? 0 : c.blk]);
    setLight('night'); applyVis({ showRoof: true, showExt: !!c.ext, hideSouth: !!c.hideSouth });
    setCam(c); lastMeta = { id: c.id, name: c.name, mm: c.mm };
  }
  renderer.render(scene, active);
  return renderer.domElement.toDataURL('image/png');
}

window.GB = {
  ready: true, setShot: (s) => { shot = s; }, frame: renderFrame, meta: () => lastMeta,
  info: () => ({ w: W, h: H, cams: CAMS.length, blocks: BLOCKS.length, meshes: K.getMeshCount() }),
  _viewer: {
    THREE, scene, renderer, cam, ortho, CAMS, BLOCKS, state, applyVis, setState, placeBlock, setLight, lensFov, groups,
    title: "Jack's Walk to Kaneko's (m18)", sub: 'nw_m18 Cutscene · 4 Stages + Noren · True N',
    onCam: (c) => { applyVis({ showRoof: true, showExt: !!c?.ext, hideSouth: !!c?.hideSouth }); },
    lights: [['night', 'Night Rain'], ['plan', 'Plan']],
    toggles: [['train', 'Chuo Train Overhead']],
    ovs: [
      { label: 'Cutaway', pos: [14.5, 13.5, 16.5], target: [0.0, 1.0, 1.0], mm: 28, vis: { showRoof: false, showExt: false }, lt: 'night', blk: 3 },
      { label: 'Chuo NW', pos: [-11.5, 8.8, -14.5], target: [0.0, 1.5, -2.0], mm: 28, vis: { showRoof: true, showExt: false }, lt: 'night', blk: 2 },
    ],
  },
};
