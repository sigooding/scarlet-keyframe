// Scene 23 "You never call" — Yakitori Stall Under the Tracks (nw_s23, meal w/ Jack & Ishida)
// Locked to s23/197-you-never-call, 198-the-lanterns-sway, 350-the-skewer-turns, 442-he-puts-down-his-chopsticks.
// Mounted in Tokyo world.js in N-S Yamanote bay z = -84 at (67.00, 0.14, -79.00) (east-facing, extGrp hidden).
//   - Facing north (-z) along the wet gado-shita arcade:
//     * LEFT (-x, west): open-front timber yakitori stall under corrugated eaves, vinyl wind-curtain,
//       row of 8 glowing red round paper chochin lanterns, tanzaku menu strips, busy tables w/ salarymen.
//     * HERO TABLE (center foreground): bright red rectangular folding table w/ crossed tubular legs,
//       stainless charcoal shichirin grill w/ glowing red coals & rising smoke + skewers, tall beer mug
//       (nama-biiru), tall brown sake bottle, two square white skewer plates & chopstick saucers.
//       ISHIDA sits LEFT (-x, stall side, tweed jacket, turning skewer); JACK sits RIGHT (+x, street side).
//     * OVERHEAD & RIGHT (+x, east): elevated Chuo Line steel viaduct w/ toggleable orange-striped train,
//       rain-slicked black asphalt street w/ amber reflections, vending machine & neon blade signs.

import { createKit } from './_gb.js';

const K = createKit({ bg: 0x0b161e, fog: 0.014, exposure: 1.24 });
const { THREE, W, H, renderer, scene, cam, ortho, lensFov, makeTex, mat, glow, box, slab, cyl, sph, plane, addPuddle, makeSteamTex, makeBrickMat, makeChar, makeRain, proj, setCam, aimOrtho } = K;

const coreGrp = new THREE.Group(); scene.add(coreGrp);
const roofGrp = new THREE.Group(); scene.add(roofGrp);
const extGrp = new THREE.Group(); scene.add(extGrp);
const deckGrp = new THREE.Group(); extGrp.add(deckGrp);
const trainGrp = new THREE.Group(); deckGrp.add(trainGrp);
const smokeGrp = new THREE.Group(); coreGrp.add(smokeGrp);
const castGrp = new THREE.Group(); scene.add(castGrp);
const rainGrp = new THREE.Group(); extGrp.add(rainGrp);
const groups = { coreGrp, roofGrp, extGrp, trainGrp, smokeGrp, castGrp, rainGrp };

const woodDark = mat(0x2e1f14, { roughness: 0.78 });
const redTableMat = new THREE.MeshStandardMaterial({ color: 0xb82e24, roughness: 0.34, metalness: 0.10 });
const brickMat = makeBrickMat({ repX: 3, repY: 1.6 });
const steamTex = makeSteamTex(228, 232, 238, 0.36);

// 1. Stall structure (coreGrp — fits inside world.js Yamanote bay x = -3.4..+3.1, z = -4.2..+4.2!)
slab(-3.4, 3.8, -0.06, 0.08, -4.4, 4.4, mat(0x2a3034, { roughness: 0.42 }), { cast: false, parent: coreGrp }); // wet stall pavement
slab(-3.4, -3.15, 0.08, 3.6, -4.4, 4.4, brickMat, { parent: coreGrp }); // back brick wall
slab(-3.4, 0.2, 0.08, 3.6, -4.4, -4.18, brickMat, { parent: coreGrp }); // N bay wall
slab(-3.4, 0.2, 0.08, 3.6, 4.18, 4.4, brickMat, { parent: coreGrp });   // S bay wall
// Open kitchen counter & vertical tanzaku menu strips along x = -1.65
box(0.68, 0.92, 7.6, -1.75, 0.54, 0, woodDark, { parent: coreGrp });
for (let i = 0; i < 10; i++) {
  box(0.02, 0.48, 0.16, -2.98, 2.05, -3.2 + i * 0.68, 0xe4d6b4, { parent: coreGrp });
  box(0.025, 0.28, 0.05, -2.96, 2.05, -3.2 + i * 0.68, 0x241c14, { parent: coreGrp });
}
// Overhead corrugated stall eave & fascia beam (x = -3.4..+0.8, y = 2.65)
box(4.4, 0.12, 8.8, -1.3, 2.75, 0, 0x2c3438, { rz: -0.08, parent: roofGrp });
box(0.14, 0.36, 8.8, 0.68, 2.52, 0, woodDark, { parent: coreGrp });
// White glowing signboard above eave (stylised brush strokes)
plane(3.4, 0.68, glow(0xefe8d6), 0.72, 3.06, 0.8, 0, Math.PI / 2, coreGrp);
plane(2.8, 0.56, glow(0xefe8d6), 0.72, 3.02, -2.4, 0, Math.PI / 2, coreGrp);
// Cool white fluorescent strip under eave
box(0.10, 0.05, 7.8, 0.35, 2.46, 0, glow(0xe8fff6), { parent: coreGrp });
// Clear wrinkled vinyl wind-curtain (south foreground, drawn left)
plane(1.35, 2.42, new THREE.MeshStandardMaterial({ color: 0xbcb8a4, transparent: true, opacity: 0.36, side: THREE.DoubleSide }), 0.10, 1.32, 3.45, 0, 0.25, coreGrp);
// Row of 8 ICONIC glowing red round paper chochin lanterns!
const lanternMat = glow(0xff4c28);
const lanterns = [];
for (let i = 0; i < 8; i++) {
  const lz = 3.1 - i * 0.88;
  const lg = new THREE.Group(); lg.position.set(0.76, 2.18, lz); coreGrp.add(lg);
  cyl(0.006, 0.006, 0.22, 0, 0.24, 0, 0x161616, { seg: 4, parent: lg });
  sph(0.19, 0, 0, 0, lanternMat, { seg: 12, sy: 1.15, parent: lg });
  cyl(0.09, 0.09, 0.04, 0, 0.20, 0, 0x181412, { seg: 8, parent: lg });
  cyl(0.09, 0.09, 0.04, 0, -0.20, 0, 0x181412, { seg: 8, parent: lg });
  lanterns.push(lg);
}

// Folding red tables + tubular stools helper
function addRedTable(x, z, { w = 1.05, d = 0.72, hero = false } = {}) {
  const g = new THREE.Group(); g.position.set(x, 0.08, z); coreGrp.add(g);
  box(w, 0.035, d, 0, 0.72, 0, redTableMat, { parent: g });
  for (const lz of [-d * 0.36, d * 0.36]) {
    cyl(0.014, 0.014, 0.82, 0, 0.36, lz, 0xc4ccd0, { rz: 0.56, seg: 6, parent: g });
    cyl(0.014, 0.014, 0.82, 0, 0.36, lz, 0xc4ccd0, { rz: -0.56, seg: 6, parent: g });
  }
  if (hero) {
    // Stainless tabletop charcoal shichirin grill + glowing red coals + skewers!
    box(0.36, 0.14, 0.22, 0, 0.81, 0, 0x6e767a, { parent: g });
    box(0.30, 0.02, 0.16, 0, 0.875, 0, glow(0xff4218), { parent: g });
    for (let i = 0; i < 4; i++) {
      cyl(0.004, 0.004, 0.20, -0.10 + i * 0.065, 0.90, 0, 0xd8c290, { rx: Math.PI / 2, seg: 5, parent: g });
      sph(0.018, -0.10 + i * 0.065, 0.90, -0.02, 0x6b3a1c, { seg: 6, parent: g });
      sph(0.018, -0.10 + i * 0.065, 0.90, 0.02, 0x6b3a1c, { seg: 6, parent: g });
    }
    // Tall frosted beer mug (nama-biiru, Ishida's left side!)
    cyl(0.048, 0.044, 0.16, -0.34, 0.82, 0.08, glow(0xe8a824), { seg: 10, parent: g });
    cyl(0.049, 0.049, 0.03, -0.34, 0.91, 0.08, 0xf8f4e8, { seg: 10, parent: g });
    // Tall brown sake bottle (far side)
    cyl(0.014, 0.038, 0.26, 0.20, 0.87, -0.18, 0x3b2214, { seg: 10, parent: g });
    // Two square white plates + tiny chopstick saucers
    for (const px of [-0.14, 0.14]) {
      box(0.16, 0.015, 0.12, px, 0.748, 0.20, 0xe8ece8, { parent: g });
      cyl(0.055, 0.045, 0.012, px * 1.9, 0.744, 0.06, 0xe8ece8, { seg: 10, parent: g });
    }
    // Rising charcoal smoke sprites
    for (let i = 0; i < 8; i++) {
      const sp = new THREE.Sprite(new THREE.SpriteMaterial({ map: steamTex, transparent: true, depthWrite: false, opacity: 0.34 }));
      sp.position.set(x - 0.04 + ((i * 3) % 5) * 0.03, 1.15 + i * 0.24, z);
      sp.scale.set(0.35 + i * 0.14, 0.42 + i * 0.16, 1);
      smokeGrp.add(sp);
    }
  }
}
const addStool = (x, z) => { cyl(0.17, 0.17, 0.05, x, 0.50, z, 0x26282a, { seg: 10, parent: coreGrp }); cyl(0.02, 0.02, 0.42, x, 0.29, z, 0x7c8488, { seg: 6, parent: coreGrp }); };

// HERO TABLE (x = 1.65, z = 1.65, just under edge of stall overhang!)
addRedTable(1.65, 1.65, { w: 1.08, d: 0.76, hero: true });
addStool(0.95, 1.65); addStool(2.35, 1.65);
// Background red tables
for (const [tx, tz] of [[-0.25, 0.8], [-0.25, -0.9], [1.65, -0.5], [1.65, -2.4], [-0.25, -2.7]]) {
  addRedTable(tx, tz, { w: 0.92, d: 0.64 });
  addStool(tx - 0.58, tz); addStool(tx + 0.58, tz);
}

// 2. Standalone wet street, elevated Chuo viaduct & passing orange-striped train (extGrp!)
slab(3.8, 16, -0.06, 0.0, -36, 20, mat(0x16222a, { roughness: 0.22, metalness: 0.26 }), { cast: false, parent: extGrp });
slab(3.9, 4.04, 0.002, 0.01, -36, 20, 0x8ea0aa, { cast: false, parent: extGrp });
slab(10.5, 16, 0, 0.12, -36, 20, 0x283238, { parent: extGrp });
slab(-4.2, 4.2, 4.55, 5.65, -36, 20, 0x222c32, { cast: false, parent: deckGrp }); // viaduct deck
slab(3.8, 12.0, 4.55, 5.65, -24, -14, 0x263238, { cast: false, parent: deckGrp }); // crossing girder span
for (const z of [-28, -16, -4, 8]) box(0.60, 4.55, 0.60, 4.2, 2.28, z, 0x364046, { parent: extGrp });
addPuddle(5.8, 1.0, 5.5, 8.5, 255, 152, 62, 0.34, 0.014, extGrp);
addPuddle(6.2, -10.0, 5.0, 9.0, 255, 148, 56, 0.26, 0.014, extGrp);
// Opposite street vending machine & neon sign
box(0.88, 1.82, 0.68, 11.2, 1.02, -8.5, 0xd8eef4, { parent: extGrp });
plane(0.72, 1.15, glow(0xe8faff), 10.74, 1.24, -8.5, 0, -Math.PI / 2, extGrp);
box(0.24, 2.6, 0.62, 10.8, 3.4, -4.5, glow(0x52e0c4), { parent: extGrp });
// Passing orange-striped Chuo Line train (198-the-lanterns-sway.jpg!)
const chuoMat = glow(0xffffff, {
  map: makeTex(256, 96, (c, w, h) => {
    c.fillStyle = '#aeb6bc'; c.fillRect(0, 0, w, h);
    c.fillStyle = '#e86820'; c.fillRect(0, 52, w, 12); // Chuo orange stripe!
    for (let x = 14; x < w - 14; x += 48) { c.fillStyle = '#ffe8b4'; c.fillRect(x, 16, 32, 26); }
  }, { repX: 4, repY: 1 }),
});
box(28, 3.0, 2.8, 4.8, 7.15, -18.5, [chuoMat, chuoMat, mat(0x5c6468), mat(0x3a4044), chuoMat, chuoMat], { parent: trainGrp });
makeRain({ count: 520, x0: 1, x1: 12, y0: 0.2, y1: 9, z0: -26, z1: 12, parent: rainGrp });

// 3. Cast — Ishida LEFT (x=0.95, facing +x toward Jack), Jack RIGHT (x=2.35, facing -x toward Ishida) + salarymen + cook
const ishida = makeChar({ coat: 0x3b4042, shirt: 0xc4ced2, pants: 0x22262a, hair: 0x5c6266, h: 1.74, pose: 'sit', armRRx: -0.95 });
const jack = makeChar({ coat: 0x181c22, shirt: 0xe0d8c4, pants: 0x14181c, hair: 0x4c5054, h: 1.82, pose: 'sit', armLRx: -0.35, armRRx: -0.35 });
const cook = makeChar({ top: 0xe8ece8, apron: true, cap: true, hair: 0x242628, h: 1.68, pose: 'stand' });
const crowd = [
  [-0.82, 0.8, Math.PI / 2], [0.32, 0.8, -Math.PI / 2], [-0.82, -0.9, Math.PI / 2],
  [1.06, -0.5, Math.PI / 2], [2.22, -0.5, -Math.PI / 2], [1.06, -2.4, Math.PI / 2],
].map(([cx, cz, ry]) => {
  const m = makeChar({ top: 0xe2e4e0, tie: 0x242c38, pants: 0x1a1e22, hair: 0x181a1c, h: 1.70, pose: 'sit' });
  m.position.set(cx, 0.08, cz); m.rotation.y = ry; castGrp.add(m); return m;
});
castGrp.add(ishida, jack, cook);

// 4. Lighting
const hemi = new THREE.HemisphereLight(0x4c7490, 0x321c10, 0.92); scene.add(hemi);
const dir = new THREE.DirectionalLight(0x98c2de, 0.55); dir.position.set(10, 14, 8); scene.add(dir);
const ptLant1 = new THREE.PointLight(0xff6432, 16, 10, 1.6); ptLant1.position.set(1.2, 2.05, 1.8); coreGrp.add(ptLant1);
const ptLant2 = new THREE.PointLight(0xff6432, 12, 10, 1.6); ptLant2.position.set(1.2, 2.05, -1.6); coreGrp.add(ptLant2);
const ptEave = new THREE.PointLight(0xe4fff4, 8, 9, 1.7); ptEave.position.set(0.2, 2.32, 0.5); coreGrp.add(ptEave);
const ptGrill = new THREE.PointLight(0xff5218, 4.5, 4.2, 1.8); ptGrill.position.set(1.65, 1.05, 1.65); coreGrp.add(ptGrill);
const ptStreet = new THREE.PointLight(0xffa43c, 16, 16, 1.6); ptStreet.position.set(6.5, 4.5, -4.0); extGrp.add(ptStreet);

const CAMS = [
  { id: 'Y1', name: 'Hero Table Two-Shot (s23/197)', mm: 28, pos: [1.75, 1.18, 3.65], target: [1.45, 1.12, -1.8], blk: 1 },
  { id: 'Y2', name: 'Chuo Train Passes (s23/198)', mm: 26, pos: [1.85, 1.16, 3.85], target: [1.35, 1.65, -3.5], blk: 2 },
  { id: 'Y3', name: 'Skewer Turns Grill CU (s23/350)', mm: 42, pos: [1.65, 1.12, 2.55], target: [1.65, 0.96, 1.62], blk: 1 },
  { id: 'Y4', name: 'Jack OTS -> Ishida (s23/442)', mm: 34, pos: [2.62, 1.24, 2.42], target: [0.95, 1.16, 1.25], blk: 3 },
  { id: 'Y5', name: 'Ishida OTS -> Jack (s23/351)', mm: 34, pos: [0.68, 1.24, 2.42], target: [2.35, 1.16, 1.25], blk: 1 },
  { id: 'Y6', name: 'Street Reverse Wide', mm: 24, pos: [6.8, 1.85, 4.8], target: [0.2, 1.45, -1.2], ext: true, blk: 2 },
  { id: 'Y7', name: 'Inside Stall Looking Out', mm: 24, pos: [-2.4, 1.48, 0.8], target: [2.5, 1.15, 1.6], blk: 1 },
  { id: 'Y8', name: 'North Arcade Looking S', mm: 26, pos: [2.2, 1.48, -4.6], target: [1.4, 1.15, 2.5], ext: true, blk: 2 },
];

const BLOCKS = [
  { id: 'empty', name: 'Empty Stall', show: false, crowd: false, train: false, sway: 0, smoke: false, badges: ['EMPTY'] },
  { id: 's23-meal', name: 's23: Skewer & Beer (197)', show: true, crowd: true, train: false, sway: 0, smoke: true, badges: ['197', 'MEAL'] },
  { id: 's23-train', name: 's23: Chuo Train (198)', show: true, crowd: true, train: true, sway: 0.14, smoke: true, badges: ['198', 'TRAIN'] },
  { id: 's23-talk', name: 's23: Chopsticks Down (442)', show: true, crowd: true, train: false, sway: 0.04, smoke: true, badges: ['442', 'TALK'] },
];

const state = { light: 'night', train: true, smoke: true, rain: true, sway: 0 };
function setLight(m = 'night') {
  state.light = m;
  if (m === 'plan') { scene.background.setHex(0x141c22); scene.fog.density = 0; hemi.intensity = 2.05; dir.intensity = 0.95; }
  else { scene.background.setHex(0x0b161e); scene.fog.density = 0.014; hemi.intensity = 1.05; dir.intensity = 0.62; }
}
function setState(p = {}) {
  Object.assign(state, p);
  trainGrp.visible = !!state.train; smokeGrp.visible = !!state.smoke; rainGrp.visible = !!state.rain;
  lanterns.forEach((l, i) => { l.rotation.z = Math.sin(i * 0.9) * (state.sway || 0); });
}
function applyVis({ showRoof = true, showExt = true, showDeck = true } = {}) { roofGrp.visible = showRoof; extGrp.visible = showExt; deckGrp.visible = showExt && showDeck; }
function placeBlock(b) {
  ishida.visible = jack.visible = cook.visible = !!b.show;
  ishida.position.set(0.95, 0.08, 1.65); ishida.rotation.y = Math.PI / 2;
  jack.position.set(2.35, 0.08, 1.65); jack.rotation.y = -Math.PI / 2;
  cook.position.set(-2.45, 0.08, 0.2); cook.rotation.y = Math.PI / 2;
  crowd.forEach((m) => (m.visible = !!b.crowd));
  setState({ train: b.train, smoke: b.smoke, sway: b.sway });
  setLight('night');
}

setLight('night'); placeBlock(BLOCKS[2]); applyVis({ showRoof: true, showExt: false });

let shot = 'plan', lastMeta = {};
function renderFrame(f = 0) {
  let active = cam; lastMeta = { shot, f };
  if (shot === 'plan') {
    aimOrtho(1.8, 0.0, 5.4); active = ortho;
    placeBlock(BLOCKS[1]); setLight('plan'); setState({ rain: false, smoke: false, train: false });
    applyVis({ showRoof: false, showExt: true, showDeck: false });
    lastMeta = {
      s0: proj(ortho, -2.5, 0, 4.6), s4: proj(ortho, 1.5, 0, 4.6), scaleM: 4,
      labels: [
        ['STALL KITCHEN (W)', ...proj(ortho, -2.1, 0, -0.5)],
        ['8 RED LANTERNS', ...proj(ortho, 0.8, 0, -2.2)],
        ['HERO RED TABLE', ...proj(ortho, 1.65, 0, 1.65)],
        ['ISHIDA (L)', ...proj(ortho, 0.65, 0, 1.95)],
        ['JACK (R)', ...proj(ortho, 2.75, 0, 1.95)],
        ['WET STREET (E)', ...proj(ortho, 5.4, 0, 0.0)],
      ],
      cams: CAMS.filter((c) => ['Y1', 'Y3', 'Y4', 'Y5', 'Y6', 'Y7'].includes(c.id)).map((c) => ({ id: c.id, p: proj(ortho, ...c.pos), t: proj(ortho, ...c.target) })),
    };
  } else if (shot === 'over') {
    const OVS = [
      { pos: [6.8, 2.2, 5.2], target: [0.4, 1.8, -1.2], mm: 26, blk: 2, roof: true, ext: true, cap: '1. SE Street Hero — Red Lanterns & Chuo Train' },
      { pos: [6.5, 6.2, 6.5], target: [0.2, 0.8, 0.4], mm: 28, blk: 1, roof: false, ext: false, cap: '2. SE Eave-Off Cutaway — Kitchen & Red Tables' },
      { pos: [5.5, 5.8, -6.2], target: [0.2, 0.8, 0.6], mm: 28, blk: 3, roof: false, ext: false, cap: '3. NE Eave-Off Cutaway — Arcade Seating' },
      { pos: [1.8, 1.25, 4.2], target: [1.4, 1.45, -2.0], mm: 26, blk: 2, roof: true, ext: true, cap: '4. Hero Two-Shot w/ Passing Chuo Train (s23/198)' },
    ];
    const o = OVS[f % OVS.length];
    placeBlock(BLOCKS[o.blk]); setState({ rain: o.ext }); applyVis({ showRoof: o.roof, showExt: o.ext });
    setCam(o); lastMeta = { cap: o.cap };
  } else if (shot === 'views' || shot === 'stills') {
    const c = CAMS[f % CAMS.length]; const bi = shot === 'views' ? 0 : c.blk;
    placeBlock(BLOCKS[bi]); setState({ rain: true }); applyVis({ showRoof: true, showExt: true });
    setCam(c); lastMeta = { id: c.id, name: c.name, mm: c.mm, block: BLOCKS[bi].name };
  } else if (shot === 'block') {
    const b = BLOCKS[f % BLOCKS.length];
    aimOrtho(0.8, 0.4, 4.2); active = ortho;
    placeBlock(b); setLight('plan'); setState({ rain: false, smoke: false, train: false }); applyVis({ showRoof: false, showExt: false });
    lastMeta = { id: b.id, name: b.name, badges: b.badges, chars: b.show ? [{ tag: 'I', p: proj(ortho, 0.95, 1, 1.65) }, { tag: 'J', p: proj(ortho, 2.35, 1, 1.65) }, { tag: 'C', p: proj(ortho, -2.45, 1, 0.2) }] : [] };
  }
  renderer.render(scene, active);
  return renderer.domElement.toDataURL('image/png');
}

window.GB = {
  ready: true, setShot: (s) => { shot = s; }, frame: renderFrame, meta: () => lastMeta,
  info: () => ({ w: W, h: H, cams: CAMS.length, blocks: BLOCKS.length, meshes: K.getMeshCount() }),
  _viewer: {
    THREE, scene, renderer, cam, ortho, CAMS, BLOCKS, state, applyVis, setState, placeBlock, setLight, lensFov, groups,
    title: 'Yakitori Stall Under Tracks', sub: 's23 · Jack & Ishida Meal · True N',
    lights: [['night', 'Night Rain'], ['plan', 'Plan']],
    toggles: [['train', 'Chuo Train'], ['smoke', 'Grill Smoke'], ['rain', 'Rain']],
    ovs: [
      { label: 'Street Hero', pos: [6.8, 2.2, 5.2], target: [0.0, 1.8, -1.2], mm: 26, vis: { showRoof: true, showExt: true }, lt: 'night', blk: 2 },
      { label: 'Cutaway', pos: [6.5, 6.2, 6.5], target: [-0.4, 0.8, 0.4], mm: 28, vis: { showRoof: false, showExt: false }, lt: 'night', blk: 1 },
      { label: 'Two-Shot', pos: [1.75, 1.18, 3.65], target: [1.45, 1.12, -1.8], mm: 28, vis: { showRoof: true, showExt: true }, lt: 'night', blk: 1 },
      { label: 'Grill CU', pos: [1.65, 1.12, 2.55], target: [1.65, 0.96, 1.62], mm: 42, vis: { showRoof: true, showExt: true }, lt: 'night', blk: 1 },
    ],
  },
};
