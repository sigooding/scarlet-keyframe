// Scene 77A — Black Glass Avenue: Jack & Kurose in the Street (nw_s77a "The black glass")
// Locked to s77a/1290-predawn-avenue, 1293-sedan-keeps-pace, 1294-hand-and-watch-on-sill,
// 1296-everyone-is-allowed-one, and 1304-sedan-turns-off.
// Wide pre-dawn steel-blue Tokyo financial avenue (True North = -z).
// Core strip (x = -4.9..+4.9, z = -11.5..+11.5) mounts flush inside Kanda Ave's existing 10 m
// northern glass-tower canyon at [-29.00, 0.00, -89.00] in world.js (with extGrp facades hidden).
// Includes long black chauffeur-driven Kurose sedan (openable rear window, tan-leather cabin,
// Kurose hand & gold wristwatch on the lowered sill, headlights, & twin crimson taillight streaks).

import { createKit } from './_gb.js';

const K = createKit({ bg: 0x243e4c, fog: 0.011, exposure: 1.28, near: 0.05, far: 180 });
const { THREE, W, H, renderer, scene, cam, ortho, lensFov, makeTex, mat, glow, box, slab, cyl, plane, addPuddle, makeChar, makeRain, proj, setCam, aimOrtho } = K;

const coreGrp = new THREE.Group(); scene.add(coreGrp);
const extGrp = new THREE.Group(); scene.add(extGrp);
const sedanGrp = new THREE.Group(); coreGrp.add(sedanGrp);
const tailGlowGrp = new THREE.Group(); coreGrp.add(tailGlowGrp);
const headGlowGrp = new THREE.Group(); coreGrp.add(headGlowGrp);
const castGrp = new THREE.Group(); coreGrp.add(castGrp);
const groups = { coreGrp, extGrp, sedanGrp, tailGlowGrp, headGlowGrp, castGrp };

const asphaltMat = mat(0x16242c, { roughness: 0.18, metalness: 0.34 });
const stoneMat = mat(0x4a5a62, { roughness: 0.72, metalness: 0.08 });
const shutterMat = new THREE.MeshStandardMaterial({
  map: makeTex(128, 128, (c, w, h) => {
    c.fillStyle = '#38464e'; c.fillRect(0, 0, w, h);
    for (let y = 0; y < h; y += 7) { c.fillStyle = '#4c5c64'; c.fillRect(0, y, w, 3); c.fillStyle = '#242e34'; c.fillRect(0, y + 3, w, 2); }
  }, { repX: 2, repY: 2 }), roughness: 0.56, metalness: 0.36,
});
const bankUpperMat = new THREE.MeshStandardMaterial({
  map: makeTex(256, 256, (c, w, h) => {
    c.fillStyle = '#465862'; c.fillRect(0, 0, w, h);
    c.strokeStyle = '#2a363e'; c.lineWidth = 3;
    for (let y = 0; y < h; y += 64) { c.beginPath(); c.moveTo(0, y); c.lineTo(w, y); c.stroke(); }
    for (let x = 18; x < w - 12; x += 62) {
      for (let y = 12; y < h - 10; y += 64) {
        c.fillStyle = '#18242c'; c.fillRect(x, y, 42, 42);
        c.strokeStyle = '#34424a'; c.lineWidth = 2; c.strokeRect(x, y, 42, 42);
      }
    }
  }, { repX: 5, repY: 3 }), roughness: 0.68, metalness: 0.14,
});

function addLedPole(x, z, side, parent) {
  cyl(0.065, 0.085, 6.2, x, 3.1, z, 0x3a4850, { seg: 8, parent });
  box(0.09, 2.25, 0.09, x - side * 0.06, 3.85, z, glow(0xdcf6ff), { parent }); // signature vertical LED strip!
  box(0.95, 0.07, 0.07, x - side * 0.48, 6.18, z, 0x3a4850, { parent });
  box(0.38, 0.09, 0.18, x - side * 0.88, 6.12, z, glow(0xe8fbff), { parent });
}

// ---------------------------------------------------------------- 1. Core Avenue Strip (x = -4.9..+4.9, z = -11.5..+11.5)
slab(-4.95, 4.95, -0.02, 0.02, -11.5, 11.5, asphaltMat, { cast: false, parent: coreGrp });
slab(-3.88, -3.72, 0.015, 0.028, -11.5, 11.5, mat(0xa8bcc4), { cast: false, parent: coreGrp });
slab(3.72, 3.88, 0.015, 0.028, -11.5, 11.5, mat(0xa8bcc4), { cast: false, parent: coreGrp });
for (let z = -10.5; z <= 10.0; z += 3.8) slab(-0.08, 0.08, 0.015, 0.028, z, z + 1.9, mat(0x98aeb8), { cast: false, parent: coreGrp });
slab(-4.95, -4.45, 0, 0.16, -11.5, 11.5, stoneMat, { parent: coreGrp });
slab(4.45, 4.95, 0, 0.16, -11.5, 11.5, stoneMat, { parent: coreGrp });
for (const pz of [-8.0, 0.0, 8.0]) {
  addLedPole(-4.68, pz, -1, coreGrp);
  addLedPole(4.68, pz, 1, coreGrp);
}
addPuddle(-1.2, 1.5, 5.2, 18.0, 152, 214, 232, 0.24, 0.032, coreGrp);
addPuddle(1.8, -2.5, 4.8, 16.0, 152, 214, 232, 0.22, 0.032, coreGrp);

// ---------------------------------------------------------------- 2. Long Black Chauffeur Sedan (Kurose, 4.95 x 1.84 x 1.44 m)
const bodyM = mat(0x0b0f14, { roughness: 0.18, metalness: 0.68 });
const tintM = mat(0x0c161e, { roughness: 0.12, metalness: 0.52, transparent: true, opacity: 0.78 });
const tanM = mat(0x7c5432, { roughness: 0.78 }); // Toyota Century tan-leather interior (also s94!)
// Lower hull
box(1.84, 0.58, 4.95, 0, 0.56, 0, bodyM, { parent: sedanGrp });
// Tan-leather interior floor & rear bench (visible through open rear window!)
box(1.48, 0.10, 2.25, 0, 0.42, -0.15, 0x2a1c12, { parent: sedanGrp });
box(1.46, 0.18, 0.52, 0, 0.62, -0.78, tanM, { parent: sedanGrp });
box(1.46, 0.48, 0.18, 0, 0.92, -1.02, tanM, { rx: -0.18, parent: sedanGrp });
// Front seats + chauffeur silhouette (RHD)
for (const sx of [-0.40, 0.40]) {
  box(0.48, 0.50, 0.16, sx, 0.88, 0.12, tanM, { parent: sedanGrp });
}
const driver = makeChar({ coat: 0x101418, shirt: 0xd8dce0, hair: 0x121416, h: 1.72, pose: 'sit' });
driver.position.set(-0.40, 0.16, 0.35); sedanGrp.add(driver);
// Kurose seated in dark shadow on rear-left (+x facing +z) + clean hand & gold watch on lowered sill!
const kurose = makeChar({ coat: 0x101418, shirt: 0xe6e4dc, tie: 0x181c22, hair: 0xc8ccd0, h: 1.74, pose: 'sit' });
kurose.position.set(0.36, 0.18, -0.58); sedanGrp.add(kurose);
const handProp = new THREE.Group(); handProp.position.set(0.84, 0.88, -0.52); sedanGrp.add(handProp);
box(0.08, 0.04, 0.18, 0, 0, 0, 0xd4b296, { parent: handProp }); // clean pale hand resting on sill
box(0.095, 0.045, 0.035, 0, 0.005, -0.055, mat(0xd8b25c, { roughness: 0.22, metalness: 0.86 }), { parent: handProp }); // gold watch!
// Cabin pillars + roof (leave +x rear window OPEN when windowDown = true!)
box(1.62, 0.08, 2.38, 0, 1.38, -0.18, bodyM, { parent: sedanGrp });
for (const sx of [-0.78, 0.78]) {
  box(0.08, 0.56, 0.12, sx, 1.12, 0.92, bodyM, { rx: -0.34, parent: sedanGrp }); // A-pillar
  box(0.08, 0.56, 0.14, sx, 1.12, -0.02, bodyM, { parent: sedanGrp }); // B-pillar
  box(0.10, 0.56, 0.32, sx, 1.12, -1.24, bodyM, { rx: 0.32, parent: sedanGrp }); // C-pillar
}
plane(1.52, 0.52, tintM, 0, 1.12, 1.00, -0.44, 0, sedanGrp, { double: true }); // windshield
plane(1.52, 0.52, tintM, 0, 1.12, -1.36, 0.44, Math.PI, sedanGrp, { double: true }); // rear glass
plane(2.05, 0.44, tintM, -0.80, 1.10, -0.15, 0, -Math.PI / 2, sedanGrp, { double: true }); // far side tinted
plane(0.86, 0.44, tintM, 0.80, 1.10, 0.44, 0, Math.PI / 2, sedanGrp, { double: true }); // front +x tinted
const rearGlass = plane(1.06, 0.44, tintM, 0.80, 1.10, -0.58, 0, Math.PI / 2, sedanGrp, { double: true });
// Chrome grille, plate, wheels, side mirror, headlights & crimson taillights
box(0.68, 0.22, 0.06, 0, 0.60, 2.49, mat(0xaeb8bc, { roughness: 0.25, metalness: 0.85 }), { parent: sedanGrp });
box(0.36, 0.14, 0.04, 0, 0.40, 2.49, 0xe8ece8, { parent: sedanGrp });
box(0.18, 0.11, 0.14, 0.92, 0.94, 0.68, bodyM, { parent: sedanGrp }); // wing mirror
for (const [wx, wz] of [[-0.88, 1.52], [0.88, 1.52], [-0.88, -1.52], [0.88, -1.52]]) {
  cyl(0.33, 0.33, 0.24, wx, 0.33, wz, 0x14181c, { rz: Math.PI / 2, seg: 12, parent: sedanGrp });
  cyl(0.19, 0.19, 0.26, wx, 0.33, wz, 0x9aa4a8, { rz: Math.PI / 2, seg: 10, parent: sedanGrp });
}
for (const sx of [-0.66, 0.66]) {
  box(0.40, 0.17, 0.06, sx, 0.62, 2.49, glow(0xfff0c8), { parent: sedanGrp });
  box(0.48, 0.16, 0.06, sx, 0.64, -2.49, glow(0xff2c24), { parent: sedanGrp });
}
box(0.42, 0.06, 0.05, 0, 0.92, -2.02, glow(0xff2820), { parent: sedanGrp }); // high brake strip
// Wet-asphalt reflection pools for taillights (1304!) & headlights (1293!)
addPuddle(-0.55, 0, 0.85, 11.5, 255, 42, 32, 0.42, 0.036, tailGlowGrp);
addPuddle(0.55, 0, 0.85, 11.5, 255, 42, 32, 0.42, 0.036, tailGlowGrp);
addPuddle(0, 0, 2.8, 7.5, 255, 224, 152, 0.28, 0.036, headGlowGrp);

// ---------------------------------------------------------------- 3. Extended Avenue & Shuttered Banks (extGrp, hidden in world.js)
slab(-5.0, 5.0, -0.02, 0.02, -78, 30, asphaltMat, { cast: false, parent: extGrp });
slab(-3.88, -3.72, 0.014, 0.026, -78, 30, mat(0x9cb0b8), { cast: false, parent: extGrp });
slab(3.72, 3.88, 0.014, 0.026, -78, 30, mat(0x9cb0b8), { cast: false, parent: extGrp });
for (let z = -74; z <= 28; z += 3.8) slab(-0.08, 0.08, 0.014, 0.026, z, z + 1.9, mat(0x889ea8), { cast: false, parent: extGrp });
for (const s of [-1, 1]) {
  slab(s > 0 ? 4.45 : -14.0, s > 0 ? 14.0 : -4.45, 0, 0.16, -78, 30, stoneMat, { parent: extGrp });
  // Towering monumental shuttered concrete bank facades
  slab(s > 0 ? 6.2 : -15.5, s > 0 ? 15.5 : -6.2, 3.4, 19.5, -76, 28, bankUpperMat, { parent: extGrp });
  for (let bz = -70; bz <= 22; bz += 6.2) {
    box(1.15, 3.55, 1.15, s * 6.55, 1.78, bz - 3.1, stoneMat, { parent: extGrp }); // ground-floor pier
    box(0.18, 3.25, 4.85, s * 6.95, 1.62, bz, shutterMat, { parent: extGrp }); // closed bank roll shutter!
  }
  // Receding vertical LED light poles vanishing into mist
  for (let pz = -72; pz <= 24; pz += 8.0) {
    if (Math.abs(pz) <= 8.5) continue;
    addLedPole(s * 4.68, pz, s, extGrp);
  }
  // Bare winter street trees (s77a/1290!)
  for (let tz = -48; tz <= 16; tz += 11.5) {
    cyl(0.08, 0.12, 3.6, s * 5.05, 1.8, tz, 0x1a2226, { seg: 6, parent: extGrp });
    for (const [bx, by, bz, rz, rx] of [[-0.35, 3.5, 0.1, 0.65, 0.2], [0.35, 3.7, -0.1, -0.62, -0.2], [0.0, 4.1, 0.25, 0.15, 0.55]]) {
      cyl(0.025, 0.045, 1.8, s * 5.05 + bx, by, tz + bz, 0x1a2226, { rx, rz, seg: 5, parent: extGrp });
    }
  }
}
makeRain({ count: 620, x0: -7.5, x1: 7.5, y0: 0.2, y1: 11, z0: -36, z1: 18, col: 0xa8d0e2, opacity: 0.24, parent: extGrp });

// ---------------------------------------------------------------- Cast (Jack w/ envelope)
const jack = makeChar({ coat: 0x1c2226, shirt: 0xe2d8c4, pants: 0x12161a, hair: 0x202224, h: 1.78, pose: 'walk' });
const envelope = box(0.24, 0.30, 0.03, -0.06, 1.08, 0.16, 0xc8a46c, { ry: -0.22, parent: jack });
castGrp.add(jack);

// ---------------------------------------------------------------- Lighting
const hemi = new THREE.HemisphereLight(0x9ad0e8, 0x243844, 2.1); scene.add(hemi);
const dir = new THREE.DirectionalLight(0xc2e6f6, 0.95); dir.position.set(12, 26, 16); scene.add(dir);
const ptHead = new THREE.PointLight(0xffe8b4, 14.0, 12.0, 1.4); ptHead.position.set(-1.6, 0.9, 4.2); scene.add(ptHead);
const ptTail = new THREE.PointLight(0xff3028, 12.0, 11.0, 1.4); ptTail.position.set(1.2, 0.9, -4.5); scene.add(ptTail);
const ptCab = new THREE.PointLight(0xb8dcf0, 3.8, 3.5, 1.6); ptCab.position.set(0.2, 1.15, -0.5); sedanGrp.add(ptCab);

const CAMS = [
  { id: 'KS1', name: 'Predawn Avenue (s77a/1290)', mm: 28, pos: [0.0, 1.50, 10.6], target: [0.0, 1.62, -24.0], blk: 0, ext: true },
  { id: 'KS2', name: 'Sedan Keeps Pace (s77a/1293)', mm: 32, pos: [0.85, 1.48, 8.8], target: [-0.25, 1.38, -16.0], blk: 1, ext: true },
  { id: 'KS3', name: 'Rear-Window POV (s77a/1296)', mm: 32, pos: [0.18, 1.16, -0.44], target: [3.2, 1.38, -2.6], blk: 2, ext: true, hideKurose: true },
  { id: 'KS4', name: 'Hand & Watch on Sill (s77a/1294)', mm: 45, pos: [1.38, 1.12, 0.28], target: [0.49, 0.90, -0.62], blk: 2, ext: true },
  { id: 'KS5', name: 'Sedan Pulls Away (s77a/1304)', mm: 32, pos: [-2.15, 1.50, 9.2], target: [0.25, 1.42, -18.0], blk: 3, ext: true },
  { id: 'KS6', name: 'High Street 3/4', mm: 26, pos: [5.4, 6.2, 13.8], target: [-0.3, 1.0, -1.8], blk: 1, ext: true },
];
const BLOCKS = [
  { name: 's77a/1290: Alone on Avenue', jPos: [-1.15, 0.02, 4.4], jRy: 0, env: true, car: false, cPos: [0, 0, 0], cRy: 0, win: false, tail: false, head: false },
  { name: 's77a/1293: Sedan Keeps Pace', jPos: [1.85, 0.02, 5.2], jRy: Math.PI, env: false, car: true, cPos: [-1.65, 0.02, -0.8], cRy: 0, win: false, tail: false, head: true },
  { name: 's77a/1296: Window Down — Talk', jPos: [2.35, 0.02, -0.85], jRy: Math.PI + 0.25, env: false, car: true, cPos: [-0.35, 0.02, -0.10], cRy: 0, win: true, tail: false, head: true },
  { name: 's77a/1304: Taillights Pull Away', jPos: [-2.25, 0.02, 5.6], jRy: Math.PI, env: false, car: true, cPos: [1.05, 0.02, -8.5], cRy: Math.PI, win: false, tail: true, head: false },
];

const state = { light: 'predawn', sedan: true, windowDown: true };
function setLight(m = 'predawn') {
  state.light = m;
  const p = m === 'plan';
  hemi.intensity = p ? 3.2 : 2.1;
  scene.background.setHex(p ? 0x162228 : 0x243e4c);
  scene.fog.color.setHex(p ? 0x162228 : 0x243e4c);
}
function setState(p = {}) {
  Object.assign(state, p);
  sedanGrp.visible = !!state.sedan;
  rearGlass.visible = !state.windowDown;
  handProp.visible = !!state.windowDown;
}
function applyVis({ showExt = false } = {}) { extGrp.visible = showExt; coreGrp.visible = true; }
function placeBlock(b) {
  jack.visible = true; jack.position.set(...b.jPos); jack.rotation.y = b.jRy;
  envelope.visible = !!b.env;
  sedanGrp.position.set(...b.cPos); sedanGrp.rotation.y = b.cRy;
  tailGlowGrp.visible = !!b.tail;
  tailGlowGrp.position.set(b.cPos[0], 0, b.cPos[2] + 7.2);
  headGlowGrp.visible = !!b.head;
  headGlowGrp.position.set(b.cPos[0], 0, b.cPos[2] + 5.2);
  ptHead.position.set(b.cPos[0], 0.9, b.cPos[2] + 3.8);
  ptHead.intensity = b.head ? 14.0 : 0.0;
  ptTail.position.set(b.cPos[0], 0.9, b.cPos[2] + 3.8);
  ptTail.intensity = b.tail ? 13.0 : 0.0;
  setState({ sedan: b.car, windowDown: b.win });
}
setLight('predawn'); placeBlock(BLOCKS[2]); applyVis({ showExt: false });

let shot = 'plan', lastMeta = {};
function renderFrame(f = 0) {
  let active = cam;
  if (shot === 'plan') {
    aimOrtho(0.0, 0.0, 12.6); active = ortho; placeBlock(BLOCKS[2]);
    tailGlowGrp.visible = true; tailGlowGrp.position.set(1.05, 0, -4.5);
    setLight('plan'); applyVis({ showExt: false });
    const camOff = { KS1: [24, 0], KS2: [24, 0], KS3: [-26, -12], KS4: [24, 14], KS5: [-24, 0], KS6: [0, -18] };
    lastMeta = {
      s0: proj(ortho, -4.0, 0, 12.0), s4: proj(ortho, 4.0, 0, 12.0), scaleM: 8,
      dims: [
        { a: proj(ortho, -4.95, 0, -11.5), b: proj(ortho, -4.95, 0, 11.5), txt: '23.0 m CORE', side: 'L', off: 28 },
        { a: proj(ortho, -4.95, 0, -11.6), b: proj(ortho, 4.95, 0, -11.6), txt: '9.90 m (KANDA AVE)', side: 'T', off: 24 },
      ],
      edgeCams: ['MOUNTS FLUSH ON KANDA AVE (-29, 0, -89)', 'E (+59 m) -> KUROSE 40F HQ (kurose.js)'],
      labels: [
        ['KUROSE SEDAN (4.95 m)', ...proj(ortho, -0.35, 0, -3.2)],
        ['OPEN REAR WIN + HAND', ...proj(ortho, 0.85, 0, -0.6)],
        ['JACK WALKING N', ...proj(ortho, 2.9, 0, -0.6)],
        ['W KERB + LED POLES', ...proj(ortho, -4.7, 0, 0.0)],
        ['E KERB + LED POLES', ...proj(ortho, 4.7, 0, 4.0)],
      ],
      cams: CAMS.map((c) => ({ id: c.id, p: proj(ortho, ...c.pos), t: proj(ortho, ...c.target), kind: c.id === 'KS6' ? 'alt' : 'main', off: camOff[c.id] })),
    };
  } else if (shot === 'over') {
    const OVS = [
      { pos: [5.4, 6.2, 13.8], target: [-0.3, 1.0, -1.8], mm: 26, blk: 1, ext: true, cap: '1. SE High 3/4 — Sedan Pacing Jack on Wet Avenue' },
      { pos: [-4.6, 5.2, 13.2], target: [0.4, 1.0, -4.5], mm: 26, blk: 3, ext: true, cap: '2. SW High 3/4 — Taillights Pulling Away (s77a/1304)' },
    ];
    kurose.visible = true;
    const o = OVS[f % OVS.length]; placeBlock(BLOCKS[o.blk]); setLight('predawn'); applyVis({ showExt: o.ext });
    setCam(o); lastMeta = { cap: o.cap };
  } else if (shot === 'views' || shot === 'stills') {
    const c = CAMS[f % CAMS.length]; placeBlock(BLOCKS[c.blk]);
    kurose.visible = !c.hideKurose;
    if (shot === 'views' && c.id === 'KS1') jack.visible = false;
    setLight('predawn'); applyVis({ showExt: !!c.ext });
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
    title: 'Black Glass Avenue (s77a)', sub: 'nw_s77a · Jack & Kurose Sedan · True N',
    onCam: (c) => { kurose.visible = !c?.hideKurose; },
    lights: [['predawn', 'Pre-Dawn Rain'], ['plan', 'Plan']],
    toggles: [['sedan', 'Kurose Sedan'], ['windowDown', 'Rear Window Down']],
    ovs: [
      { label: 'SE 3/4', pos: [5.4, 6.2, 13.8], target: [-0.3, 1.0, -1.8], mm: 26, vis: { showExt: true }, lt: 'predawn', blk: 1 },
      { label: 'In Car', pos: [-0.18, 1.14, -0.58], target: [2.85, 1.38, -0.70], mm: 34, vis: { showExt: true }, lt: 'predawn', blk: 2 },
    ],
  },
};
