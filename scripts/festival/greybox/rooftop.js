// Scene 98 "The rain has stopped" — Rooftop of Jack's Building (nw_s98)
// Locked to s98/153-the-rain-has-stopped, 154-this-is-yours, 527-they-watch-it-pass.
// Mounted DIRECTLY atop Jack's 2F office in world.js at (18.00, 6.65, -57.50) (x = -3.6..+3.6, z = -2.9..+2.9),
// facing north (-z) straight across the E-W Chuo viaduct!
//   - Flat damp weathered concrete roof slab + galvanised tubular perimeter railing.
//   - Concrete stair penthouse w/ open outward-swinging steel door & rooftop ladder.
//   - Elevated cylindrical stainless water tank on X-braced steel legs.
//   - Twin pipe clothes-drying racks w/ pegs & plastic spinner; chipped rusted potted plant.
//   - Standalone passing orange/red-striped train across the north railing (extGrp — world.js supplies real Chuo!).
//   - Bright crisp overcast post-rain daylight; toggleable red bird clip prop.

import { createKit } from './_gb.js';

const K = createKit({ bg: 0xbfc8cc, fog: 0.008, exposure: 1.15 });
const { THREE, W, H, renderer, scene, cam, ortho, lensFov, makeTex, mat, glow, box, slab, cyl, sph, plane, makeChar, proj, setCam, aimOrtho } = K;

const X0 = -3.60, X1 = 3.60, Z0 = -2.85, Z1 = 2.85;
const coreGrp = new THREE.Group(); scene.add(coreGrp);
const extGrp = new THREE.Group(); scene.add(extGrp);
const trainGrp = new THREE.Group(); extGrp.add(trainGrp);
const castGrp = new THREE.Group(); scene.add(castGrp);
const groups = { coreGrp, extGrp, trainGrp, castGrp };

const roofMat = new THREE.MeshStandardMaterial({
  map: makeTex(256, 256, (c, w, h) => {
    c.fillStyle = '#8b9496'; c.fillRect(0, 0, w, h);
    for (let i = 0; i < 40; i++) {
      c.fillStyle = i % 2 ? 'rgba(62,70,72,0.16)' : 'rgba(128,136,138,0.14)';
      c.fillRect((i * 73) % w, (i * 41) % h, 28 + (i % 4) * 14, 22 + (i % 3) * 16);
    }
  }, { repX: 2, repY: 2 }), roughness: 0.72,
});
const railMat = mat(0x7e888c, { roughness: 0.42, metalness: 0.62 });
const concMat = mat(0xa8aca6, { roughness: 0.88 });

// Roof slab + curb + perimeter galvanised tubular railing
slab(X0, X1, -0.18, 0, Z0, Z1, roofMat, { cast: false, parent: coreGrp });
const addRail = (x0, z0, x1, z1) => {
  const len = Math.hypot(x1 - x0, z1 - z0), mx = (x0 + x1) / 2, mz = (z0 + z1) / 2, ry = -Math.atan2(z1 - z0, x1 - x0);
  box(len, 0.04, 0.04, mx, 1.08, mz, railMat, { ry, parent: coreGrp });
  box(len, 0.03, 0.03, mx, 0.14, mz, railMat, { ry, parent: coreGrp });
  const n = Math.max(4, Math.round(len / 0.28));
  for (let i = 0; i <= n; i++) {
    const t = i / n; box(0.02, 0.94, 0.02, x0 + (x1 - x0) * t, 0.61, z0 + (z1 - z0) * t, railMat, { parent: coreGrp });
  }
};
addRail(X0 + 0.08, Z0 + 0.08, X1 - 0.08, Z0 + 0.08);
addRail(X0 + 0.08, Z1 - 0.08, X1 - 0.08, Z1 - 0.08);
addRail(X0 + 0.08, Z0 + 0.08, X0 + 0.08, Z1 - 0.08);
addRail(X1 - 0.08, Z0 + 0.08, X1 - 0.08, Z1 - 0.08);

// Stair penthouse (west-north side, open outward steel door facing +x east!)
const ph = new THREE.Group(); ph.position.set(2.35, 0, 0.05); ph.rotation.y = Math.PI; coreGrp.add(ph);
box(1.55, 2.38, 1.72, 0, 1.19, 0, concMat, { parent: ph });
box(1.70, 0.10, 1.88, 0.05, 2.42, 0, 0x909490, { parent: ph }); // parapet cap
box(0.08, 1.98, 0.92, 0.78, 0.99, 0, 0x1c2022, { parent: ph }); // dark stairwell opening
box(0.05, 1.96, 0.88, 1.18, 0.98, -0.44, 0x727a7e, { ry: -1.42, parent: ph }); // open steel door!
// Steel access ladder w/ rungs on side of penthouse
for (const lx of [-0.25, 0.25]) cyl(0.018, 0.018, 2.85, lx, 1.42, 0.94, railMat, { seg: 6, parent: ph });
for (let ry = 0.28; ry <= 2.65; ry += 0.34) cyl(0.012, 0.012, 0.50, 0, ry, 0.94, railMat, { rz: Math.PI / 2, seg: 5, parent: ph });

// Elevated cylindrical stainless water tank on X-braced steel legs (south-east corner)
const wt = new THREE.Group(); wt.position.set(1.65, 0, 1.75); coreGrp.add(wt);
for (const [lx, lz] of [[-0.42, -0.42], [0.42, -0.42], [-0.42, 0.42], [0.42, 0.42]]) cyl(0.03, 0.03, 1.38, lx, 0.69, lz, railMat, { seg: 6, parent: wt });
// X-brace diagonal struts on north & west faces
for (const sgn of [-1, 1]) {
  cyl(0.012, 0.012, 1.56, 0, 0.69, -0.42, railMat, { rz: sgn * 0.54, seg: 5, parent: wt });
  cyl(0.012, 0.012, 1.56, -0.42, 0.69, 0, railMat, { rx: sgn * 0.54, seg: 5, parent: wt });
}
cyl(0.56, 0.56, 1.05, 0, 1.88, 0, mat(0x9ca4a8, { roughness: 0.36, metalness: 0.72 }), { seg: 18, parent: wt });
// Rooftop AC condenser unit beside penthouse
box(0.76, 0.58, 0.32, 2.55, 0.29, -1.25, 0xb6bab6, { parent: coreGrp });
cyl(0.18, 0.18, 0.02, 2.38, 0.30, -1.42, 0x2c3234, { rx: Math.PI / 2, seg: 12, parent: coreGrp });

// Twin pipe clothes-drying racks (south-east side) + rusted potted plant
for (const rx of [-2.55, -0.85]) {
  cyl(0.025, 0.025, 1.65, rx, 0.82, 1.85, railMat, { seg: 6, parent: coreGrp });
  box(0.28, 0.22, 0.28, rx, 0.11, 1.85, 0x6c7274, { parent: coreGrp });
}
cyl(0.018, 0.018, 2.4, -1.7, 1.62, 1.85, railMat, { rz: Math.PI / 2, seg: 6, parent: coreGrp });
cyl(0.018, 0.018, 2.4, -1.7, 1.62, 2.18, railMat, { rz: Math.PI / 2, seg: 6, parent: coreGrp });
cyl(0.18, 0.14, 0.28, 0.35, 0.14, 1.85, 0x8e6248, { seg: 10, parent: coreGrp }); // chipped pot
sph(0.18, 0.35, 0.36, 1.85, 0x4c583c, { seg: 8, parent: coreGrp });

// Red bird clip prop (toggleable!)
const birdClip = sph(0.045, -1.35, 1.15, -2.1, glow(0xd82824), { sx: 1.4, sy: 0.7, sz: 0.8, parent: coreGrp });

// Standalone passing Chuo train & Showa skyline (extGrp — pruned when mounted in world.js!)
slab(-28, 28, -0.65, 0.25, -10.5, -5.2, 0x7c8488, { parent: extGrp });
const tMat = glow(0xffffff, {
  map: makeTex(256, 96, (c, w, h) => {
    c.fillStyle = '#c4c8ca'; c.fillRect(0, 0, w, h);
    c.fillStyle = '#c84232'; c.fillRect(0, 56, w, 10);
    for (let x = 14; x < w - 14; x += 46) { c.fillStyle = '#485258'; c.fillRect(x, 18, 30, 28); }
  }, { repX: 5, repY: 1 }),
});
box(38, 3.0, 2.7, 0, 1.75, -7.8, tMat, { parent: trainGrp });
for (let i = -24; i <= 24; i += 7) box(5.8, 7 + (Math.abs(i * 3) % 5), 5, i, 1.5, -19, 0x9aa2a4, { parent: extGrp });

// Cast (Vera in cream fleece jacket & blue jeans!)
const jack = makeChar({ coat: 0x1a1e24, shirt: 0xe0d8c4, pants: 0x14181c, hair: 0x4c5054, h: 1.82, pose: 'stand' });
const vera = makeChar({ top: 0xd4ccbc, pants: 0x2a4e7a, hair: 0xc2aa7c, bob: true, h: 1.68, pose: 'stand' });
castGrp.add(jack, vera);

const hemi = new THREE.HemisphereLight(0xf0f6f8, 0x6c7274, 1.55); scene.add(hemi);
const dir = new THREE.DirectionalLight(0xffffff, 0.85); dir.position.set(10, 16, 10); scene.add(dir);

const CAMS = [
  { id: 'RT1', name: 'Vera Exits Penthouse (s98/153)', mm: 28, pos: [-2.85, 1.48, -1.55], target: [2.1, 1.25, 0.15], blk: 1 },
  { id: 'RT2', name: 'Red Bird Clip Exchange (s98/154)', mm: 45, pos: [-1.35, 1.22, -1.05], target: [-1.35, 1.15, -2.5], blk: 2 },
  { id: 'RT3', name: 'Watch Train Pass (s98/527)', mm: 30, pos: [-2.45, 1.48, -0.75], target: [0.8, 1.38, -2.8], blk: 3 },
  { id: 'RT4', name: 'Wide From Penthouse West', mm: 24, pos: [1.15, 1.52, -0.25], target: [-2.6, 1.15, -1.8], blk: 3 },
  { id: 'RT5', name: 'North Railing Reverse South', mm: 26, pos: [-0.85, 1.48, -2.45], target: [0.6, 1.25, 1.95], blk: 1 },
  { id: 'RT6', name: 'High SW Roof Overview', mm: 24, pos: [-5.5, 4.8, 5.2], target: [0.5, 0.8, -0.5], blk: 3 },
];
const BLOCKS = [
  { id: 'empty', name: 'Empty Rooftop', bird: false, train: false, show: [] },
  { id: '153', name: 's98/153: Vera Emerges', bird: false, train: true, show: [[jack, -1.35, 0, -2.15, 2.2], [vera, 1.35, 0, 0.05, -1.45]] },
  { id: '154', name: 's98/154: Red Bird Clip', bird: true, train: true, show: [[jack, -1.75, 0, -2.15, 1.55], [vera, -0.92, 0, -2.15, -1.55]] },
  { id: '527', name: 's98/527: Watch Train Pass', bird: false, train: true, show: [[jack, -1.65, 0, -2.35, Math.PI], [vera, -0.95, 0, -2.35, Math.PI]] },
];
const state = { light: 'day', train: true, bird: false };
function setLight(m = 'day') { state.light = m; scene.background.setHex(m === 'plan' ? 0x1e262a : 0xbfc8cc); hemi.intensity = m === 'plan' ? 1.85 : 1.55; }
function setState(p = {}) { Object.assign(state, p); trainGrp.visible = !!state.train; birdClip.visible = !!state.bird; }
function applyVis({ showExt = false } = {}) { extGrp.visible = showExt; }
function placeBlock(b) {
  [jack, vera].forEach((p) => (p.visible = false));
  for (const [o, x, y, z, ry] of (b.show || [])) { o.position.set(x, y, z); o.rotation.y = ry; o.visible = true; }
  setState({ train: b.train, bird: b.bird });
}
setLight('day'); placeBlock(BLOCKS[3]); applyVis({ showExt: false });

let shot = 'plan', lastMeta = {};
function renderFrame(f = 0) {
  let active = cam;
  if (shot === 'plan') {
    aimOrtho(0, 0, 3.65); active = ortho; placeBlock(BLOCKS[3]); setLight('plan'); applyVis({ showExt: false });
    const camOff = { RT1: [0, -16], RT2: [0, 16], RT3: [0, 16], RT4: [0, -16], RT5: [24, 14] };
    lastMeta = { s0: proj(ortho, -3.2, 0, 2.5), s4: proj(ortho, 0.8, 0, 2.5), scaleM: 4,
      dims: [
        { a: proj(ortho, X0, 0, Z0), b: proj(ortho, X0, 0, Z1), txt: '5.70 m', side: 'L', off: 26 },
        { a: proj(ortho, X0, 0, Z1), b: proj(ortho, X1, 0, Z1), txt: '7.20 m CLEAR', side: 'B', off: 22 },
      ],
      edgeCams: ['RT6 -> HIGH SW OVERVIEW'],
      labels: [['N RAILING (TO CHUO TRACKS)', ...proj(ortho, 0.55, 0, -2.65)], ['STAIR PENTHOUSE', ...proj(ortho, 2.35, 0, 0.05)], ['WATER TANK', ...proj(ortho, 1.65, 0, 1.75)], ['DRYING RACKS', ...proj(ortho, -1.7, 0, 1.95)]],
      cams: CAMS.map((c) => ({ id: c.id, p: proj(ortho, ...c.pos), t: proj(ortho, ...c.target), kind: 'main', off: camOff[c.id] })) };
  } else if (shot === 'over') {
    const OVS = [
      { pos: [-6.4, 4.8, 5.4], target: [0.3, 1.0, -1.0], mm: 26, blk: 3, ext: true, cap: '1. SW Hero — Rooftop, Cast & Passing Chuo Train' },
      { pos: [-5.8, 4.5, -5.0], target: [0.4, 0.9, 0.2], mm: 26, blk: 1, ext: false, cap: '2. NW View — Penthouse Door & Water Tank' },
    ];
    const o = OVS[f % OVS.length]; placeBlock(BLOCKS[o.blk]); setLight('day'); applyVis({ showExt: o.ext });
    setCam(o); lastMeta = { cap: o.cap };
  } else if (shot === 'views' || shot === 'stills') {
    const c = CAMS[f % CAMS.length]; placeBlock(BLOCKS[shot === 'views' ? 0 : c.blk]); setLight('day');
    applyVis({ showExt: true }); setCam(c); lastMeta = { id: c.id, name: c.name, mm: c.mm };
  }
  renderer.render(scene, active);
  return renderer.domElement.toDataURL('image/png');
}

window.GB = {
  ready: true, setShot: (s) => { shot = s; }, frame: renderFrame, meta: () => lastMeta,
  info: () => ({ w: W, h: H, cams: CAMS.length, blocks: BLOCKS.length, meshes: K.getMeshCount() }),
  _viewer: {
    THREE, scene, renderer, cam, ortho, CAMS, BLOCKS, state, applyVis, setState, placeBlock, setLight, lensFov, groups,
    title: "Jack's Building Rooftop", sub: 's98 · 7.2 × 5.7 m · Above office.js · True N',
    lights: [['day', 'Post-Rain Day'], ['plan', 'Plan']], toggles: [['train', 'Passing Train'], ['bird', 'Red Bird Clip']],
    ovs: [
      { label: 'SW Hero', pos: [-6.4, 4.8, 5.4], target: [0.3, 1.0, -1.0], mm: 26, vis: { showExt: true }, lt: 'day', blk: 3 },
      { label: 'NW View', pos: [-5.8, 4.5, -5.0], target: [0.4, 0.9, 0.2], mm: 26, vis: { showExt: false }, lt: 'day', blk: 1 },
    ],
  },
};
