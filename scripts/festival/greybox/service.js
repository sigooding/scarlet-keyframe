// Scene 97A — Mara's Memorial Service Room & Rain Lane (s97a / service_new / nw_song_service_01-35)
// 100% locked to public/film/img/service_new/style-sheets/continuity.md, loc-service-room.jpg & loc-lane-and-door.jpg:
//   - Kaneko's 4.60 x 4.40 m tatami back room (x = -2.30..+2.30, z = -2.20..+2.20), H = 2.55 m.
//   - Central low wooden table w/ L->R: white chrysanthemums, incense bowl + straight rising smoke,
//     Mara's light-wood framed portrait photo, teacup, dried flat drawings (+ toggleable newspaper parcel!).
//   - 6 grey cushions (3 LEFT: Vera nearest door, her mother, Jack in his ONLY black tie;
//     3 RIGHT: three Hive neighbours; Kaneko kneels at foot of table nearest door, host's place!).
//   - LEFT wall: dark stepped tansu chest + warm amber table lamp + framed print + blue frosted slider.
//   - BACK wall (N): double sliding window w/ pale lace curtains & close rainy apartment building beyond.
//   - RIGHT corner: curved arched shoji screen, dark wooden cupboard, genkan step & umbrella stand
//     holding folded black umbrellas + Vera's LONE PALE-BLUE UMBRELLA!
//   - Exterior narrow rain lane (extGrp): worn 3-step wooden doorway, deep eave, warm sconce,
//     umbrella rack, Okada standing late, and concrete railway viaduct crossing the far end!

import { createKit } from './_gb.js';

const K = createKit({ bg: 0x0f2228, fog: 0.015, exposure: 1.24 });
const { THREE, W, H, renderer, scene, cam, ortho, lensFov, makeTex, mat, glow, box, slab, cyl, sph, plane, addPuddle, makeSteamTex, makeTatamiMat, makeChar, makeRain, proj, setCam, aimOrtho } = K;

const X0 = -2.30, X1 = 2.30, Z0 = -2.20, Z1 = 2.20, RH = 2.55, WT = 0.14;
const coreGrp = new THREE.Group(); scene.add(coreGrp);
const northGrp = new THREE.Group(); scene.add(northGrp);
const southGrp = new THREE.Group(); scene.add(southGrp);
const westGrp = new THREE.Group(); scene.add(westGrp);
const eastGrp = new THREE.Group(); scene.add(eastGrp);
const roofGrp = new THREE.Group(); scene.add(roofGrp);
const extGrp = new THREE.Group(); scene.add(extGrp);
const castGrp = new THREE.Group(); scene.add(castGrp);
const groups = { coreGrp, northGrp, southGrp, westGrp, eastGrp, roofGrp, extGrp, castGrp };

const wallMat = mat(0xb2a690, { roughness: 0.88 });
const woodDark = mat(0x281c14, { roughness: 0.62 });
const woodWarm = mat(0x6c4224, { roughness: 0.42 });
const winMat = glow(0x2f6c78);
const maraPhotoMat = glow(0xffffff, {
  map: makeTex(128, 160, (c, w, h) => {
    c.fillStyle = '#3c4044'; c.fillRect(0, 0, w, h);
    c.fillStyle = '#d4b46c'; c.beginPath(); c.arc(64, 58, 30, 0, Math.PI * 2); c.fill(); // blonde hair
    c.fillStyle = '#e0baa2'; c.beginPath(); c.arc(64, 64, 21, 0, Math.PI * 2); c.fill(); // warm smiling face
    c.fillStyle = '#1e2226'; c.fillRect(34, 96, 60, 64);
  }),
});
const shojiMat = new THREE.MeshStandardMaterial({
  map: makeTex(128, 256, (c, w, h) => {
    c.fillStyle = '#c8bca6'; c.fillRect(0, 0, w, h);
    c.strokeStyle = '#5a3a22'; c.lineWidth = 4;
    for (let x = 0; x <= w; x += 32) { c.beginPath(); c.moveTo(x, 0); c.lineTo(x, h); c.stroke(); }
    for (let y = 0; y <= h; y += 32) { c.beginPath(); c.moveTo(0, y); c.lineTo(w, y); c.stroke(); }
  }), roughness: 0.85,
});

// 1. Interior tatami room shell
slab(X0 - WT, X1 + WT, -0.10, 0, Z0 - WT, Z1 + WT, makeTatamiMat(1, 1), { cast: false, parent: coreGrp });
slab(X0 - WT, X1 + WT, 0, RH, Z0 - WT, Z0, wallMat, { parent: northGrp });
slab(X0 - WT, X1 + WT, 0, RH, Z1, Z1 + WT, wallMat, { parent: southGrp });
slab(X0 - WT, X0, 0, RH, Z0, Z1, wallMat, { parent: westGrp });
slab(X1, X1 + WT, 0, RH, Z0, Z1, wallMat, { parent: eastGrp });
slab(X0, X1, RH - 0.04, RH, Z0, Z1, mat(0x8c806c), { parent: roofGrp });
// North big window + pale lace & beige drapes
plane(2.05, 2.08, winMat, 0, 1.06, Z0 + 0.02, 0, 0, northGrp);
box(0.04, 2.10, 0.04, 0, 1.06, Z0 + 0.03, 0x626a6c, { parent: northGrp });
box(2.08, 0.04, 0.04, 0, 0.96, Z0 + 0.03, 0x626a6c, { parent: northGrp });
for (const cx of [-1.06, 1.06]) box(0.32, 2.25, 0.10, cx, 1.15, Z0 + 0.08, 0xc2b6a0, { parent: northGrp });
// Left wall: dark stepped tansu chest + warm amber lamp + framed print + blue frosted slider
box(0.56, 0.92, 0.52, -1.96, 0.46, -1.65, 0x16181a, { parent: coreGrp });
box(0.56, 0.48, 0.42, -1.96, 0.24, -1.16, 0x16181a, { parent: coreGrp });
cyl(0.03, 0.05, 0.28, -1.96, 1.06, -1.65, woodWarm, { seg: 8, parent: coreGrp });
cyl(0.11, 0.20, 0.22, -1.96, 1.28, -1.65, glow(0xffa43c), { seg: 12, parent: coreGrp }); // warm lamp!
box(0.03, 0.44, 0.34, X0 + 0.02, 1.82, -1.15, woodWarm, { parent: westGrp });
box(0.035, 0.34, 0.24, X0 + 0.025, 1.82, -1.15, 0xd8d2c2, { parent: westGrp }); // framed print art
// Rainy dusk apartment building silhouette visible outside north window
slab(-2.4, 2.4, -0.5, 4.8, Z0 - 3.6, Z0 - 2.4, 0x16242a, { parent: northGrp });
for (const wx of [-0.95, 0.0, 0.95]) for (const wy of [0.85, 2.15]) box(0.42, 0.56, 0.04, wx, wy, Z0 - 2.38, glow(wx === 0 && wy > 1 ? 0x6c8878 : 0x20343c), { parent: northGrp });
plane(0.95, 2.12, winMat, X0 + 0.02, 1.06, 0.35, 0, Math.PI / 2, westGrp);
// Right corner: curved arched-top shoji screen + dark cupboard + genkan step + umbrella stand w/ LONE PALE-BLUE UMBRELLA!
box(0.92, 1.62, 0.05, 1.56, 0.81, -1.95, shojiMat, { parent: coreGrp });
cyl(0.46, 0.46, 0.05, 1.56, 1.62, -1.95, shojiMat, { rx: Math.PI / 2, seg: 14, sz: 0.62, parent: coreGrp });
box(0.56, 1.02, 0.48, 1.72, 0.51, -1.55, woodDark, { parent: coreGrp });
slab(1.55, 2.28, -0.02, 0.02, 0.05, 0.98, 0x5c6264, { parent: coreGrp }); // genkan stone step
cyl(0.14, 0.14, 0.52, 1.98, 0.26, -0.15, 0x26282a, { seg: 10, open: true, parent: coreGrp });
for (const ox of [-0.04, 0.0]) cyl(0.02, 0.02, 0.82, 1.98 + ox, 0.42, -0.18, 0x16181a, { seg: 6, parent: coreGrp }); // black umbrellas
cyl(0.026, 0.026, 0.84, 2.04, 0.44, -0.12, glow(0x7cc8e8), { seg: 8, parent: coreGrp }); // LONE PALE-BLUE UMBRELLA!

// Central low wooden memorial table (x = -0.58..+0.58, z = -0.68..+0.78, y = 0.36)
box(1.16, 0.04, 1.46, 0, 0.36, 0.05, woodWarm, { parent: coreGrp });
for (const [lx, lz] of [[-0.50, -0.58], [0.50, -0.58], [-0.50, 0.68], [0.50, 0.68]]) box(0.06, 0.36, 0.06, lx, 0.18, lz, woodWarm, { parent: coreGrp });
// Table props L->R: white chrysanthemums, incense bowl + straight smoke, Mara photo, teacup, drawings!
cyl(0.06, 0.045, 0.18, -0.32, 0.47, -0.28, 0xc2b8a4, { seg: 10, parent: coreGrp });
sph(0.11, -0.32, 0.64, -0.28, 0xf6f6f0, { seg: 10, parent: coreGrp }); // chrysanthemums
cyl(0.07, 0.055, 0.07, -0.02, 0.415, -0.22, 0x727068, { seg: 10, parent: coreGrp }); // incense bowl
const sTex = makeSteamTex(228, 236, 240, 0.34);
for (let i = 0; i < 4; i++) {
  const sp = new THREE.Sprite(new THREE.SpriteMaterial({ map: sTex, transparent: true, depthWrite: false, opacity: 0.38 }));
  sp.position.set(-0.02, 0.62 + i * 0.22, -0.22); sp.scale.set(0.10 + i * 0.04, 0.28, 1); coreGrp.add(sp);
}
box(0.24, 0.30, 0.03, 0.24, 0.53, -0.26, 0xb8844c, { rx: -0.18, parent: coreGrp }); // light-wood frame
plane(0.19, 0.24, maraPhotoMat, 0.24, 0.53, -0.242, -0.18, 0, coreGrp);            // Mara's photo!
cyl(0.04, 0.032, 0.08, 0.42, 0.42, -0.12, 0x8c7c66, { seg: 8, parent: coreGrp });   // teacup
box(0.32, 0.01, 0.24, -0.22, 0.385, 0.28, 0xe8e4d8, { parent: coreGrp });           // dried drawings
box(0.34, 0.01, 0.24, 0.20, 0.385, 0.34, 0xe8e4d8, { parent: coreGrp });
const parcel = new THREE.Group(); parcel.position.set(0.02, 0.42, 0.54); coreGrp.add(parcel); // newspaper parcel w/ twine (562!)
box(0.26, 0.08, 0.20, 0, 0, 0, 0xc8c0a8, { parent: parcel });
box(0.27, 0.086, 0.012, 0, 0, 0, 0xede8dc, { parent: parcel });
box(0.012, 0.086, 0.21, 0, 0, 0, 0xede8dc, { parent: parcel });
parcel.visible = false;

// 6 grey cushions (3 left, 3 right) + Kaneko host cushion at foot (+z)
for (const cz of [-0.42, 0.08, 0.58]) {
  box(0.46, 0.06, 0.46, -0.96, 0.03, cz, 0x72787c, { parent: coreGrp });
  box(0.46, 0.06, 0.46, 0.96, 0.03, cz, 0x72787c, { parent: coreGrp });
}
box(0.46, 0.06, 0.46, 0.0, 0.03, 1.18, 0x72787c, { parent: coreGrp });

// 2. Exterior narrow rain lane w/ worn 3-step doorway & railway viaduct crossing far end (extGrp!)
slab(2.4, 8.2, -0.06, 0, -24, 6, mat(0x16242a, { roughness: 0.22, metalness: 0.28 }), { cast: false, parent: extGrp });
slab(2.4, 2.75, 0, 5.2, -24, 6, 0x383228, { parent: extGrp });
for (let i = 0; i < 3; i++) box(0.55 - i * 0.14, 0.16, 1.15, 2.95 + i * 0.12, 0.08 + (2 - i) * 0.14, 0.45, 0x5c605c, { parent: extGrp }); // 3 stone steps
box(0.08, 1.98, 0.92, 2.78, 1.42, 0.45, 0x74502e, { parent: extGrp }); // wooden door
box(1.15, 0.10, 2.25, 3.32, 2.58, 0.45, 0x26282a, { rz: -0.22, parent: extGrp }); // deep eave
sph(0.10, 3.12, 2.25, 0.05, glow(0xffb44c), { parent: extGrp }); // warm sconce
slab(6.4, 8.2, 0, 6.2, -24, 6, 0x1e2c30, { parent: extGrp });    // opposite lane wall
slab(1.5, 9.0, 4.6, 7.2, -16.5, -13.0, 0x243438, { parent: extGrp }); // concrete railway viaduct at far end!
addPuddle(4.2, 0.0, 2.8, 4.5, 255, 162, 68, 0.34, 0.014, extGrp);
makeRain({ count: 420, x0: 2.5, x1: 6.4, y0: 0.2, y1: 6.5, z0: -20, z1: 4, parent: extGrp });

// 3. Cast — ALWAYS THE SAME 7 PEOPLE inside + Okada outside late!
const vera = makeChar({ coat: 0x181c20, shirt: 0xe6e6e4, hair: 0xc2aa7c, bun: true, h: 1.68, pose: 'kneel' });
const mother = makeChar({ coat: 0x121416, hair: 0xc8c4b8, bun: true, h: 1.65, pose: 'kneel' });
const jack = makeChar({ coat: 0x161a1e, shirt: 0xf0f0ec, tie: 0x0e1012, hair: 0x4c5054, h: 1.82, pose: 'kneel' }); // ONLY black tie!
const kaneko = makeChar({ coat: 0x141618, hair: 0x9c9e9c, bun: true, h: 1.54, pose: 'kneel' });
const n1 = makeChar({ coat: 0x181a1c, shirt: 0xe6e6e4, tie: 0x101214, hair: 0xd4d6d4, h: 1.64, pose: 'kneel' });
const n2 = makeChar({ coat: 0x181a1c, shirt: 0xe6e6e4, tie: 0x101214, hair: 0x7c7e80, h: 1.66, pose: 'kneel' });
const n3 = makeChar({ coat: 0x26282a, hair: 0x929492, bun: true, h: 1.52, pose: 'kneel' });
const okada = makeChar({ coat: 0x121416, shirt: 0xeeeeea, tie: 0x0e1012, hair: 0xb6b8ba, h: 1.70, pose: 'stand' });
const ALL = [vera, mother, jack, kaneko, n1, n2, n3, okada];
ALL.forEach((p) => castGrp.add(p));

const hemi = new THREE.HemisphereLight(0x528894, 0x382818, 0.96); scene.add(hemi);
const ptLamp = new THREE.PointLight(0xffa43c, 9.5, 6.5, 1.5); ptLamp.position.set(-1.65, 1.48, -1.45); coreGrp.add(ptLamp);
const ptRoom = new THREE.PointLight(0xffcf88, 3.8, 7.5, 1.6); ptRoom.position.set(0.2, 2.25, 0.4); coreGrp.add(ptRoom);
const ptLane = new THREE.PointLight(0xffa842, 14, 12, 1.5); ptLane.position.set(3.4, 2.35, 0.2); extGrp.add(ptLane);
const ptLaneTeal = new THREE.PointLight(0x52b8c8, 18, 26, 1.2); ptLaneTeal.position.set(4.5, 4.2, -10.0); extGrp.add(ptLaneTeal);

const CAMS = [
  { id: 'SV1', name: 'Room Master (561)', mm: 24, pos: [0.0, 1.05, 1.98], target: [0.0, 0.85, -2.1], blk: 1 },
  { id: 'SV2', name: 'Kaneko Parcel CU (562)', mm: 38, pos: [0.24, 1.12, 0.88], target: [0.0, 0.42, 0.25], blk: 2 },
  { id: 'SV3', name: 'Overhead 7 Seated (564)', mm: 24, pos: [0.0, 2.42, 0.25], target: [0.0, 0.32, 0.05], blk: 1 },
  { id: 'SV4', name: 'All Seven Bow (565)', mm: 24, pos: [-0.25, 1.02, 1.95], target: [0.0, 0.72, -1.8], blk: 3 },
  { id: 'SV5', name: 'Okada at Doorway (567)', mm: 28, pos: [4.2, 1.42, 3.4], target: [3.0, 1.32, -8.5], ext: true, blk: 4 },
  { id: 'SV6', name: 'Rain Lane & Viaduct (569)', mm: 26, pos: [4.6, 1.48, 4.2], target: [4.1, 1.42, -16.0], ext: true, blk: 4 },
];
const BLOCKS = [
  { id: 'empty', name: 'Empty Room', parcel: false, okada: false, show7: false, bow: false },
  { id: '561', name: '561: The Small Service (7)', parcel: false, okada: false, show7: true, bow: false },
  { id: '562', name: '562: Newspaper Parcel', parcel: true, okada: false, show7: true, bow: false },
  { id: '565', name: '565: All Seven Bow', parcel: false, okada: false, show7: true, bow: true },
  { id: '567', name: '567: Okada in Rain Lane', parcel: false, okada: true, show7: true, bow: false },
];
const state = { light: 'dusk', parcel: false };
function setLight(m = 'dusk') { state.light = m; scene.background.setHex(m === 'plan' ? 0x162024 : 0x0f2228); hemi.intensity = m === 'plan' ? 2.05 : 1.02; }
function setState(p = {}) { Object.assign(state, p); parcel.visible = !!state.parcel; }
function applyVis({ showRoof = false, showNorth = true, showSouth = true, showWest = true, showEast = true, showExt = false } = {}) {
  roofGrp.visible = showRoof; northGrp.visible = showNorth; southGrp.visible = showSouth; westGrp.visible = showWest; eastGrp.visible = showEast; extGrp.visible = showExt;
}
function placeBlock(b) {
  const seat = [[vera, -0.96, 0, 0.58, Math.PI / 2], [mother, -0.96, 0, 0.08, Math.PI / 2], [jack, -0.96, 0, -0.42, Math.PI / 2], [kaneko, 0, 0, 1.18, Math.PI], [n1, 0.96, 0, -0.42, -Math.PI / 2], [n2, 0.96, 0, 0.08, -Math.PI / 2], [n3, 0.96, 0, 0.58, -Math.PI / 2]];
  for (const [o, x, y, z, ry] of seat) {
    o.visible = !!b.show7; o.position.set(x, y, z); o.rotation.y = ry;
    o.userData.body.rotation.x = b.bow ? 0.55 : 0;
  }
  okada.visible = !!b.okada; okada.position.set(3.85, 0, 0.65); okada.rotation.y = -Math.PI / 2;
  setState({ parcel: b.parcel });
}
setLight('dusk'); placeBlock(BLOCKS[1]); applyVis({ showRoof: false, showSouth: false, showExt: false });

let shot = 'plan', lastMeta = {};
function renderFrame(f = 0) {
  let active = cam;
  if (shot === 'plan') {
    aimOrtho(0.0, 0.0, 2.95); active = ortho; placeBlock(BLOCKS[1]); setLight('plan'); applyVis({ showRoof: false, showExt: false });
    const camOff = { SV1: [18, -14], SV2: [0, 16], SV3: [0, 16], SV4: [-18, -14] };
    lastMeta = { s0: proj(ortho, -2.0, 0, 2.0), s4: proj(ortho, 0.0, 0, 2.0), scaleM: 2,
      dims: [
        { a: proj(ortho, X0, 0, Z0), b: proj(ortho, X0, 0, Z1), txt: '4.40 m', side: 'L', off: 26 },
        { a: proj(ortho, X0, 0, Z1), b: proj(ortho, X1, 0, Z1), txt: '4.60 m CLEAR', side: 'B', off: 22 },
      ],
      edgeCams: ['SV5 -> OKADA AT DOORWAY (EXT)', 'SV6 -> RAIN LANE & VIADUCT (EXT)'],
      labels: [['TANSU + LAMP', ...proj(ortho, -1.78, 0, -1.68)], ['MARA ALTAR TABLE', ...proj(ortho, 0.0, 0, -0.58)], ['VERA / MOM / JACK', ...proj(ortho, -1.68, 0, 0.08)], ['3 NEIGHBOURS', ...proj(ortho, 1.68, 0, 0.08)], ['KANEKO (HOST)', ...proj(ortho, 0.0, 0, 1.56)], ['BLUE UMBRELLA', ...proj(ortho, 1.98, 0, -0.15)]],
      cams: CAMS.slice(0, 4).map((c) => ({ id: c.id, p: proj(ortho, ...c.pos), t: proj(ortho, ...c.target), kind: 'main', off: camOff[c.id] })) };
  } else if (shot === 'over') {
    const OVS = [
      { pos: [-4.6, 4.4, 4.8], target: [0, 0.6, 0], mm: 26, blk: 1, s: false, w: false, ext: false, cap: '1. SW Cutaway — 7 Seated Around Altar' },
      { pos: [4.8, 1.55, 4.4], target: [4.0, 1.45, -14.0], mm: 26, blk: 4, s: true, w: true, ext: true, cap: '2. EXT Rain Lane, Doorway & Viaduct (567/569)' },
    ];
    const o = OVS[f % OVS.length]; placeBlock(BLOCKS[o.blk]); setLight('dusk');
    applyVis({ showRoof: o.ext, showNorth: true, showSouth: o.s, showWest: o.w, showEast: true, showExt: o.ext });
    setCam(o); lastMeta = { cap: o.cap };
  } else if (shot === 'views' || shot === 'stills') {
    const c = CAMS[f % CAMS.length]; placeBlock(BLOCKS[shot === 'views' ? 0 : c.blk]); setLight('dusk');
    applyVis({ showRoof: true, showExt: !!c.ext }); setCam(c); lastMeta = { id: c.id, name: c.name, mm: c.mm, kind: c.ext ? 'ext' : 'main' };
  }
  renderer.render(scene, active);
  return renderer.domElement.toDataURL('image/png');
}

window.GB = {
  ready: true, setShot: (s) => { shot = s; }, frame: renderFrame, meta: () => lastMeta,
  info: () => ({ w: W, h: H, cams: CAMS.length, blocks: BLOCKS.length, meshes: K.getMeshCount() }),
  _viewer: {
    THREE, scene, renderer, cam, ortho, CAMS, BLOCKS, state, applyVis, setState, placeBlock, setLight, lensFov, groups,
    title: "Mara's Service Room & Lane", sub: 's97a · 4.6 × 4.4 m · 7 Locked Cast · True N',
    lights: [['dusk', 'Rain Dusk'], ['plan', 'Plan']], toggles: [['parcel', 'Newspaper Parcel']],
    ovs: [
      { label: 'Room Cut', pos: [-4.6, 4.4, 4.8], target: [-0.4, 0.6, 0], mm: 26, vis: { showRoof: false, showSouth: false, showWest: false, showExt: false }, lt: 'dusk', blk: 1 },
      { label: 'Rain Lane', pos: [4.8, 1.55, 4.4], target: [4.0, 1.45, -14.0], mm: 26, vis: { showRoof: true, showExt: true }, lt: 'dusk', blk: 4 },
    ],
  },
};
