// The Roadside Inn (s31-s49): the set, its cameras and the raid's escape route.
// The building is in inn-set.js, shared with the coast map (boso.js). Redesigned 22 Dec 2026 so that every
// take already in the film fits ONE building, and Jack has one clear way out of it. See README, "The Roadside Inn".
//
// Shots:  plan 0 (ground floor and yard) / 1 (upstairs), views 0-12 (each camera with its people),
//         empty 0-12 (the same cameras, nobody there), raid 0-7 (the escape, step by step), board 0-48 (every shot of the
//         raid, inn-raid.js: the layout guide its pictures and takes are made from).
import { createKit } from './_gb.js';
import { INN, buildInn, buildTruck } from './inn-set.js';
import { RAID_SHOTS } from './inn-raid.js';

const K = createKit({ bg: 0x101a22, fog: 0.012, exposure: 1.3 });
const { THREE, W, H, renderer, scene, cam, ortho, lensFov, box, slab, cyl, plane, glow, mat, makeChar, makeRain, proj, setCam, aimOrtho } = K;
const F2 = INN.H1 + 0.12;

const inn = buildInn(K);
const G = inn.groups;
const env = new THREE.Group(), cast = new THREE.Group(), rain = new THREE.Group(), line = new THREE.Group(); scene.add(env, cast, rain, line);

// ---- the front: gravel lot, highway, half-dead sign
plane(120, 90, mat(0x2a3028), 0, -0.02, 6, -Math.PI / 2, 0, env); plane(40, 11.5, mat(0x3c4042), 2, 0.004, -10.6, -Math.PI / 2, 0, env);
plane(120, 6.4, mat(0x24282b), 0, 0.008, -19.8, -Math.PI / 2, 0, env); for (let i = -9; i < 10; i++) plane(2.4, 0.14, glow(0xc8c0a0), i * 6, 0.02, -19.8, -Math.PI / 2, 0, env);
cyl(0.1, 0.13, 6.4, 12.4, 3.2, -15.2, 0x3b3530, { parent: env }); box(1.1, 3.0, 0.32, 12.4, 5.1, -15.2, glow(0xb87a48), { parent: env });
function sedan(hex, x, z, ry, lights = false) {
  const g = new THREE.Group(); g.position.set(x, 0, z); g.rotation.y = ry; env.add(g);
  box(1.72, 0.55, 4.4, 0, 0.55, 0, hex, { parent: g }); box(1.5, 0.5, 2.2, 0, 1.06, -0.15, hex, { parent: g }); box(1.52, 0.34, 1.9, 0, 1.08, -0.15, 0x26343c, { parent: g });
  for (const sx of [-0.8, 0.8]) for (const sz of [-1.35, 1.35]) cyl(0.32, 0.32, 0.2, sx, 0.32, sz, 0x121416, { rz: Math.PI / 2, seg: 12, parent: g });
  if (lights) for (const sx of [-0.56, 0.56]) { box(0.3, 0.16, 0.05, sx, 0.62, 2.21, glow(0xfff0cc), { parent: g }); plane(1.2, 5.5, glow(0xffe8b8, { transparent: true, opacity: 0.16, depthWrite: false }), sx, 0.05, 5, -Math.PI / 2, 0, g); }
  return g;
}
const jackCar = sedan(0x8d959a, -7.6, -9.6, 0.05);
const PARKED = [[-2.4, -11.2, 0.05], [1.4, -11.6, 0], [5.2, -11.3, -0.05]];                 // three black cars (the user, 22 Dec 2026)
const raiders = PARKED.map(([x, z, ry]) => sedan(0x111417, x, z, ry, true));
const truck = buildTruck(K, scene);
makeRain({ count: 620, x0: -13, x1: 26, y0: 0.2, y1: 9, z0: -20, z1: 21, parent: rain });

// ---- people
const man = (o) => { const c = makeChar(o); cast.add(c); c.visible = false; return c; };
const masked = () => man({ coat: 0x14161a, top: 0x14161a, hair: 0x0b0c0e, skin: 0x0b0c0e, pants: 0x101215, h: 1.78, armRRx: -1.35 });
const P = {
  JACK: man({ coat: 0x23262b, top: 0xd8d4c8, tie: 0x23262b, h: 1.8 }), 'MRS NODA': man({ top: 0xa8848c, pants: 0x4a4a52, hair: 0x9a9a9c, bun: true, apron: true, h: 1.5 }), 'MR NODA': man({ top: 0x8a7a5c, pants: 0x4a463e, hair: 0xb8b8b8, h: 1.6, pose: 'sit' }),
  L: masked(), G1: masked(), G2: masked(),
};
// L: the leader, the man from the Kanda rain. G1: his gunman in the lobby. They go in first, and are the two Jack sees.
// G2 looks over Jack's car, then comes round the west side of the inn to the back step.

const E = Math.PI / 2, WST = -Math.PI / 2, S = 0, N = Math.PI;                              // which way a person faces
const BLOCKS = [
  { id: 'empty', name: 'Empty', at: {}, set: {} },
  { id: 'check-in', name: 's32: One night', at: { JACK: [-1.75, 0.17, -3.55, S], 'MRS NODA': [-1.75, 0.17, -2.1, N], 'MR NODA': [0.1, 0.17, -4.0, 1.9] }, set: { drinksOn: true } },
  { id: 'step', name: 's37: The back step', at: { JACK: [-3.55, 0.17, 6.2, S], 'MRS NODA': [-3.9, -0.12, 7.35, S] }, set: { asleep: true } },
  { id: 'r1', name: 'R1-R4: They arrive', raid: true, at: { JACK: [-1.6, F2, -4.35, N], 'MR NODA': [-1.75, 0.17, -1.95, N], 'MRS NODA': [-2.6, 0.17, 4.4, S], L: [-0.6, 0, -7.4, S], G1: [0.6, 0, -8.0, S], G2: [3.3, 0, -10.2, S] }, set: { asleep: true } },
  { id: 'r5', name: 'R5-R10: Stairs one side, Jack the other', raid: true, at: { JACK: [-1.9, F2, -0.92, WST], L: [3.5, 2.1, -3.25, E], G1: [-0.4, 0.17, -3.5, S], 'MR NODA': [-1.75, 0.17, -1.95, N], 'MRS NODA': [-2.6, 0.17, 4.4, S], G2: [-6.2, 0, -9.0, WST] }, set: { keys: true, roomDoor: true, coat: false, asleep: true } },
  { id: 'r11', name: 'R11-R15: Bath, window, tin roof', raid: true, at: { JACK: [-3.55, 2.62, 5.7, S], L: [4.75, F2, -0.92, WST], G1: [-0.4, 0.17, -3.5, S], 'MR NODA': [-1.75, 0.17, -1.95, N], 'MRS NODA': [-2.6, 0.17, 4.4, S], G2: [-6.2, 0, -9.0, WST] }, set: { keys: true, roomDoor: true, coat: false, screens: true, bathWindow: true } },
  { id: 'r16', name: 'R16-R19: In by the back door, the pantry', raid: true, at: { JACK: [-2.75, 0.17, 5.05, S], 'MRS NODA': [-2.62, 0.17, 6.05, N], L: [-3.55, F2, 1.1, S], G1: [-0.4, 0.17, -3.5, S], 'MR NODA': [-1.75, 0.17, -1.95, N], G2: [-7.4, 0, -4.0, S] }, set: { keys: true, screens: true, bathWindow: true, pantry: true, spilt: true, coat: false } },
  { id: 'r20', name: 'R20-R24: Lights out, the machine talks', raid: true, at: { JACK: [-0.62, 0.17, -2.1, N], G1: [0.25, 0.17, -3.45, 2.4], 'MR NODA': [-1.75, 0.17, -1.95, N], 'MRS NODA': [-2.62, 0.17, 6.1, N], L: [-3.55, F2, 1.1, S], G2: [-7.8, 0, 1.6, S] }, set: { keys: true, screens: true, bathWindow: true, coat: false, lit: false, asleep: true } },
  { id: 'r25', name: 'R25-R28: The old couple safe, out through the mud', raid: true, at: { JACK: [-1.2, 0, 11.2, 0.9], 'MR NODA': [-2.75, 0.1, 6.1, N], 'MRS NODA': [-2.42, 0.17, 6.15, N], L: [-3.55, F2, 2.0, S], G2: [-5.3, 0, 8.9, 1.15] }, down: ['G1'], set: { keys: true, screens: true, bathWindow: true, coat: false, lit: false, asleep: true, ringing: true } },
  { id: 'r29', name: 'R29-R33: Behind the truck', raid: true, at: { JACK: [2.5, 0, 13.35, N], L: [-3.55, F2, 2.0, S], G2: [-3.4, 0, 9.4, 1.2], 'MR NODA': [-2.75, 0.1, 6.1, N], 'MRS NODA': [-2.42, 0.17, 6.15, N] }, down: ['G1'], set: { keys: true, screens: true, bathWindow: true, coat: false, lit: false, asleep: true, ringing: true } },
  { id: 'r34', name: 'R34-R37: Through the gate', raid: true, away: true, at: { L: [8.0, 0, 9.5, E], G1: [7.3, 0, 8.0, E], G2: [7.6, 0, 11.0, E], 'MR NODA': [-2.75, 0.1, 6.1, N], 'MRS NODA': [-2.42, 0.17, 6.15, N] }, set: { keys: true, screens: true, bathWindow: true, coat: false, lit: false, asleep: true, gate: true, ringing: true } },
];
const RAID = BLOCKS.filter((b) => b.raid);
const blk = (id) => BLOCKS.findIndex((b) => b.id === id);

// Jack's way out. f = floor. The numbers are the steps on the plan.
const ROUTE = [
  [2, -1.6, -4.2, 1], [2, 0.08, -2.2], [2, 0.08, -0.92], [2, -2.2, -0.92, 2], [2, -3.3, -0.4], [2, -3.55, 1.2, 3], [2, -3.55, 2.6], [2, -3.55, 5.0, 4], [2, -3.55, 7.35],
  [1, -3.15, 8.3, 5], [1, -3.45, 6.6], [1, -2.75, 5.0, 6], [1, -2.0, 3.0], [1, -0.4, 2.3], [1, -0.4, -1.1, 7], [1, -0.55, -3.1, 8], [1, -2.55, -3.25], [1, -2.6, -2.0, 9],
  [1, -2.75, -3.4], [1, -0.1, -2.9], [1, -0.05, 2.7], [1, -1.75, 3.3], [1, -2.45, 5.2, 10], [1, -3.65, 6.2], [1, -3.7, 8.0], [1, -1.2, 11.0, 11], [1, 0.0, 13.3], [1, 2.4, 13.4, 12], [1, 2.8, 11.9], [1, 9.0, 9.5, 13], [1, 13.6, 9.5],
];

// c.film: a frame of the film that shows the same view ("clip.mp4@seconds" or a picture), for the sheet.
const V = (n) => `public/film/video/festival/${n}`;
const CAMS = [
  { id: 'I1', name: 'The front, from the road', mm: 26, pos: [0.2, 1.7, -19.5], target: [0.2, 2.5, 0], blk: blk('empty'), ext: true, film: 's31' },
  { id: 'I2', name: 'Lobby, looking EAST', mm: 22, pos: [-4.95, 1.55, -3.75], target: [1.8, 1.2, -3.35], blk: blk('check-in'), film: 's32' },
  { id: 'I3', name: 'The stairs, climbing EAST', mm: 26, pos: [-0.6, 1.25, -3.1], target: [3.6, 2.15, -3.25], blk: blk('empty'), film: 's32b' },
  { id: 'I4', name: 'Corridor, looking SOUTH', mm: 22, pos: [0.12, 1.5, -1.1], target: [-0.7, 1.2, 6.4], blk: blk('empty'), film: 's33' },
  { id: 'I5', name: "Jack's room, looking EAST", mm: 24, pos: [-2.62, F2 + 1.35, -2.55], target: [0.6, F2 + 0.85, -3.25], blk: blk('empty'), film: 's34' },
  { id: 'I6', name: 'Upstairs corridor, looking WEST to the bath', mm: 24, pos: [5.1, F2 + 1.55, -0.92], target: [-2.8, F2 + 1.05, -0.92], blk: blk('r5'), film: 'raid-41' },
  { id: 'I7', name: 'The bath, looking SOUTH to its window', mm: 22, pos: [-3.95, F2 + 1.5, -1.2], target: [-3.7, F2 + 0.95, 2.5], blk: blk('empty'), film: 'raid-42' },
  { id: 'I8', name: 'Kitchen, looking SOUTH to the back door', mm: 22, pos: [-2.2, 1.55, 0.95], target: [-2.95, 1.0, 6.6], blk: blk('r16'), film: 'pantry' },
  { id: 'I9', name: 'The tin roof, from the yard', mm: 28, pos: [-0.9, 1.7, 16.2], target: [-2.9, 2.7, 4.8], blk: blk('r11'), ext: true, film: 'roof' },
  { id: 'I10', name: 'The back step, looking EAST', mm: 24, pos: [-5.35, 1.45, 8.3], target: [6.5, 0.95, 9.4], blk: blk('step'), ext: true, film: 's37' },
  { id: 'I11', name: 'Lobby in the dark, from the corridor', mm: 22, pos: [0.1, 1.5, -0.75], target: [-0.05, 1.15, -4.4], blk: blk('r20'), film: 'dark' },
  { id: 'I12', name: 'From the bath window, down to the yard', mm: 24, pos: [-3.55, 4.62, 2.75], target: [2.4, 0.3, 12.6], blk: blk('r29'), ext: true, film: 'yard' },
  { id: 'I13', name: 'The farm gate, looking EAST along the track', mm: 24, pos: [2.2, 1.7, 9.2], target: [16, 0.7, 9.4], blk: blk('r34'), ext: true, film: 'gate' },
];

// ---- light
const hemi = new THREE.HemisphereLight(0xbcd0dc, 0x3a342c, 1.0); scene.add(hemi);
const sky = new THREE.DirectionalLight(0xa8c4dc, 0.9); sky.position.set(-9, 16, 14); scene.add(sky);
const pt = (hex, k, x, y, z, d = 9) => { const l = new THREE.PointLight(hex, k, d, 1.6); l.position.set(x, y, z); scene.add(l); return l; };
const warm = [pt(0xffd89a, 9, -0.9, 2.3, -3.3), pt(0xffd89a, 5, -0.25, 2.1, 1.8, 6), pt(0xdcefe6, 7, -3.2, 2.1, 3.6, 7)];
const upstairs = [pt(0xffcf8a, 5, -1.7, F2 + 1.1, -3.3, 6), pt(0xffd89a, 4, 1.2, F2 + 1.9, -0.92, 8), pt(0xe8e0c8, 5, -4.0, F2 + 1.9, 0.6, 6)];
const yardLight = pt(0xbfe4ff, 26, 8.1, 5.1, 12.8, 26), frontLight = pt(0xffcf8a, 12, 0.2, 2.1, -6.0, 10);
const state = { light: 'night', backDoor: true, pantry: false, bathWindow: false, screens: false, keys: false, gate: false, ringing: false, route: false, rain: true };
function setLight(m = 'night') {
  state.light = m; const flat = m === 'plan';
  scene.background.setHex(flat ? 0x131c22 : 0x0d161d); hemi.intensity = flat ? 2.6 : 1.05; sky.intensity = flat ? 0.6 : 0.8;
  const lit = m !== 'dark'; warm.forEach((l, i) => { l.intensity = flat ? 0 : lit ? [9, 5, 7][i] : 0; }); upstairs.forEach((l) => { l.intensity = flat ? 0 : l.intensity || 4; }); yardLight.intensity = flat ? 0 : 26; frontLight.intensity = flat ? 0 : lit ? 12 : 3;
}
const DEFAULT = { backDoor: true, pantry: false, bathDoor: true, bathWindow: false, screens: false, keys: false, ringing: false, spilt: false, coat: true, gate: false, roomDoor: false, lit: true, asleep: false };
function setState(p = {}) { Object.assign(state, p); inn.set(p); line.visible = !!state.route; rain.visible = !!state.rain && state.light !== 'plan'; }
function applyVis({ showRoof = true, showNorth = true, showSouth = true, showWest = true, showDeck = true, floor = 0, kitchenRoof = true, screens = true } = {}) {
  const up = floor !== 1 && showDeck;
  G.roof.visible = showRoof && floor === 0; G.f1Ceil.visible = showRoof && floor !== 1; G.kRoof.visible = kitchenRoof && floor !== 1;
  G.f2.visible = up; G.f2N.visible = up && showNorth; G.f2S.visible = up && showSouth; G.f2W.visible = up && showWest; G.f1N.visible = showNorth; inn.refs.screens.visible = screens;
}
let current = BLOCKS[0];
function placeBlock(b) {
  current = b; const down = b.down || [];
  for (const [n, c] of Object.entries(P)) {
    const q = b.at[n]; c.visible = !!q || down.includes(n); c.rotation.set(0, 0, 0);
    if (q) { c.position.set(q[0], q[1], q[2]); c.rotation.y = q[3]; }
    else if (down.includes(n)) { c.position.set(0.6, 0.34, -3.3); c.rotation.set(-Math.PI / 2, 0, 0.7); }
  }
  setState({ ...DEFAULT, ...b.set });
  raiders.forEach((r) => { r.visible = !!b.raid; });
  const t = b.away ? INN.truckOut : INN.truck; truck.position.set(...t.at); truck.rotation.y = t.ry; truck.userData.setLights(!!b.away || b.id === 'r29');
  if (state.light !== 'plan') setLight(b.set.lit === false ? 'dark' : 'night');
}
// Jack's route as a line, a little above each floor
for (let i = 0; i < ROUTE.length - 1; i++) {
  const [fa, xa, za] = ROUTE[i], [fb, xb, zb] = ROUTE[i + 1]; const roofY = (z) => INN.roofTop + (INN.roofLow - INN.roofTop) * (z - INN.Z1) / (INN.eaveZ - INN.Z1) + 0.12;
  const y = (f, z) => f === 2 ? (z > INN.Z1 + 0.05 ? roofY(z) : F2 + 0.12) : 0.32; const a = new THREE.Vector3(xa, y(fa, za), za), b = new THREE.Vector3(xb, y(fb, zb), zb), d = b.clone().sub(a);
  const m = new THREE.Mesh(new THREE.CylinderGeometry(0.05, 0.05, d.length(), 6), glow(0xff7a4a)); m.position.copy(a).add(b).multiplyScalar(0.5); m.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), d.normalize()); line.add(m);
}
line.visible = false; setLight('night'); placeBlock(BLOCKS[1]); applyVis();

// ---- the raid's cutaway cameras: from the south-west, roofs off as needed
const RCAM = {
  r1: { pos: [-15, 11.5, -21], target: [-0.5, 1.2, -5.5], mm: 34, vis: { showRoof: false } },
  r5: { pos: [0.2, 17.5, 3.6], target: [0.2, 2.6, -1.35], mm: 40, vis: { showRoof: false, showSouth: false, screens: false } },
  r11: { pos: [-10.5, 9.5, 14.5], target: [-1.0, 3.0, 1.4], mm: 34, vis: { showRoof: false, showWest: false } },
  r16: { pos: [-8.5, 9.5, 14.0], target: [-2.4, 1.6, 3.4], mm: 32, vis: { showRoof: false, floor: 1, kitchenRoof: false } },
  r20: { pos: [-4.6, 9.0, -11.6], target: [-0.7, 0.5, -2.5], mm: 38, vis: { showRoof: false, floor: 1, showNorth: false } },
  r25: { pos: [-11, 11.5, 21], target: [-0.6, 0.8, 6.6], mm: 32, vis: { showRoof: false, kitchenRoof: false } },
  r29: { pos: [-7.5, 10.5, 24], target: [2.6, 0.8, 8.4], mm: 30, vis: { showRoof: true } },
  r34: { pos: [0.6, 7.6, 18.4], target: [10.2, 0.3, 8.6], mm: 32, vis: { showRoof: true } },
};
const people = (c) => Object.entries(P).filter(([, o]) => o.visible).map(([n, o]) => [n, ...proj(c, o.position.x, o.position.y + (o.rotation.x ? 0.5 : 2.0), o.position.z)]);

// ---- every shot of the raid (inn-raid.js), with its people posed: the layout guide for its pictures and takes
const acts = new THREE.Group(); scene.add(acts); const fire = pt(0xffc060, 0, 0, 0, 0, 5);
const LOOK = {
  JACK: { coat: 0x23262b, top: 0xe6e2d6, h: 1.82 }, 'MRS NODA': { top: 0x3f6a5c, pants: 0x5a5046, hair: 0x9a9a9c, bun: true, apron: true, h: 1.5 }, 'MR NODA': { top: 0x7a5c40, pants: 0x4a463e, hair: 0xb8b8b8, h: 1.6 },
  L: { coat: 0x14161a, top: 0x14161a, hair: 0x0b0c0e, skin: 0x0b0c0e, pants: 0x101215, h: 1.8 }, G1: { top: 0x1a1d22, hair: 0x0b0c0e, skin: 0x0b0c0e, pants: 0x101215, h: 1.78 },
}; LOOK.G2 = LOOK.G1;
function placeShot(s) {
  placeBlock(BLOCKS[0]); acts.clear(); setState({ ...DEFAULT, ...s.set, ringing: false, rain: !!s.ext && !s.noRain }); setLight(s.set.lit === false ? 'dark' : 'night');
  for (const [n, x, y, z, ry, o] of s.who) {
    const c = makeChar({ ...LOOK[n], pose: o.pose || 'stand', armRRx: o.arm || { aim: -1.45, up: -2.75, low: -0.7 }[o.gun] || 0, armLRx: o.armL || (o.gun === 'aim' ? -1.3 : 0) }); acts.add(c);
    c.position.set(x, y, z); c.rotation.order = 'YXZ'; c.rotation.y = ry; c.rotation.x = 'lie' in o ? -Math.PI / 2 + o.lie : o.lean || 0;
    if (o.gun) { const h = o.gun === 'up' ? [0.22, 2.05, 0.3, -1.2] : o.gun === 'aim' ? [0.18, 1.38, 0.62, 0] : [0.18, 0.98, 0.42, 0.6]; const g = box(0.06, 0.12, 0.5, h[0], h[1], h[2], 0x050607, { rx: h[3], parent: c }); g.castShadow = false; }
  }
  if (s.burst) for (let i = 0; i < 26; i++) { const r = 0.1 + (i * 37 % 11) * 0.055, a = i * 2.4, q = 0.05 + (i % 4) * 0.02; box(q, q, 0.02, s.burst[0] + Math.cos(a) * r, s.burst[1] + Math.sin(a * 1.7) * r, s.burst[2] + Math.sin(a) * r, 0xe8e2cc, { rx: i, ry: i * 2, parent: acts }); }
  for (const [w, h, d, x, y, z] of s.black || []) box(w, h, d, x, y, z, 0x05070a, { parent: acts });   // a dark room behind an opening
  fire.intensity = s.flash ? 14 : 0; if (s.flash) { fire.position.set(...s.flash); K.sph(0.13, ...s.flash, glow(0xffe08a), { parent: acts }); }
  raiders.forEach((r, i) => { const at = (s.cars || PARKED)[i]; r.visible = !!at; if (at) { r.position.set(at[0], 0, at[1]); r.rotation.y = at[2]; } });   // cars: [] = none
  if (s.truck) { truck.position.set(s.truck[0], 0, s.truck[1]); truck.rotation.y = s.truck[2] ?? Math.PI / 2; } truck.userData.setLights(!!s.lights);
}
function clearShot() { acts.clear(); fire.intensity = 0; raiders.forEach((r, i) => { r.visible = true; r.position.set(PARKED[i][0], 0, PARKED[i][1]); r.rotation.y = PARKED[i][2]; }); }

let shot = 'plan', lastMeta = {};
function renderFrame(f = 0) {
  let active = cam;
  if (shot === 'plan') {
    const two = f === 1; setLight('plan'); placeBlock(BLOCKS[0]); setLight('plan'); setState({ backDoor: true, pantry: false }); rain.visible = false;
    if (two) aimOrtho(0, 1.35, 7.55); else aimOrtho(1.4, 4.0, 16.6);
    applyVis(two ? { showRoof: false } : { floor: 1 }); active = ortho; const q = (x, z) => proj(ortho, x, 0, z);
    lastMeta = {
      labels: (two ? [["JACK'S ROOM", -1.1, -3.9], ['SPARE ROOM', -4.2, -3.2], ['LINEN', 0.95, -4.2], ['STAIRHEAD', 4.8, -2.4], ['CORRIDOR', 1.6, -0.92], ['SPARE ROOMS (SHOJI)', 1.3, 1.1], ['BATH', -4.6, 0.3], ['TUB', -4.2, 1.95], ['TIN ROOF', -1.2, 5.0], ['GUTTER', -1.2, 7.5]]
        : [['PHONE', -2.65, -5.15], ['KEYS', -1.75, -5.15], ['FRONT DOORS', -0.3, -5.5], ['DRINKS', 0.8, -5.15], ['COUNTER', -1.75, -2.65], ['LOBBY', -3.9, -2.4], ['STAIRS UP', 2.8, -3.25], ['CORRIDOR', -0.25, 3.9], ['KITCHEN', -3.7, 2.6], ['PANTRY', -2.1, 6.95], ["THE NODAS' ROOMS", 2.9, 0.6], ['BACK DOOR', -4.6, 6.95], ['TRUCK', 2.8, 11.9], ['FARM GATE', 10.3, 7.2], ['SHED', -6.2, 6.8], ['YARD LAMP', 7.4, 13.5], ["JACK'S CAR", -7.6, -9.6], ['GRAVEL LOT', 1.0, -9.4], ['TRACK, NORTH TO THE HIGHWAY', 11.6, 12.0]]).map(([t, x, z]) => [t, ...q(x, z)]),
      route: ROUTE.map(([fl, x, z, n]) => ({ f: fl, p: q(x, z), n: n || 0 })), cams: CAMS.map((c) => ({ id: c.id, up: c.pos[1] > 3.5 && c.pos[2] < 3, p: q(c.pos[0], c.pos[2]), t: q(c.target[0], c.target[2]) })), m1: [q(0, 0), q(1, 0)],
    };
  } else if (shot === 'views' || shot === 'empty') {
    const c = CAMS[f % CAMS.length]; setLight('night'); placeBlock(shot === 'empty' ? BLOCKS[0] : BLOCKS[c.blk]); applyVis(); setCam(c); renderer.render(scene, cam);
    lastMeta = { id: c.id, name: c.name, film: c.film, mm: c.mm, people: people(cam) };
  } else if (shot === 'board' || shot === 'boardempty') {
    let s = RAID_SHOTS[f % RAID_SHOTS.length]; if (shot === 'boardempty') s = { ...s, who: [], burst: null, flash: null, noRain: true, ...s.before, set: { ...s.set, ...s.before?.set } }; /* before: how the place is before the shot's action */ placeShot(s); truck.visible = !(shot === 'boardempty' && s.truck && s.truck[0] > 20); applyVis(); setCam(s); hemi.intensity = 1.35;
    lastMeta = { id: s.id, name: s.name, mm: s.mm, film: s.film, people: s.who.map(([n, x, y, z]) => [n, ...proj(cam, x, y + 1.0, z)]) };
    renderer.render(scene, cam); const url = renderer.domElement.toDataURL('image/png'); clearShot(); truck.visible = true; return url;
  } else if (shot === 'raid') {
    const b = RAID[f % RAID.length], c = RCAM[b.id]; setLight('night'); placeBlock(b); setState({ route: false, rain: false }); applyVis(c.vis); if (c.vis.floor === 1) Object.values(P).forEach((o) => { if (o.position.y > 2.5) o.visible = false; }); setCam(c); hemi.intensity = 1.7; renderer.render(scene, cam);
    lastMeta = { id: b.id, name: b.name, people: people(cam) };
  }
  renderer.render(scene, active);
  return renderer.domElement.toDataURL('image/png');
}

window.GB = {
  ready: true, setShot: (s) => { shot = s; }, frame: renderFrame, meta: () => lastMeta,
  info: () => ({ w: W, h: H, cams: CAMS.length, blocks: BLOCKS.length, raid: RAID.length, meshes: K.getMeshCount() }),
  _viewer: {
    THREE, scene, renderer, cam, ortho, CAMS, BLOCKS, state, applyVis, setState, placeBlock, setLight, lensFov, groups: G,
    title: 'The Roadside Inn', sub: 's31-s49 · one building, one way out · True N',
    lights: [['night', 'Night'], ['dark', 'Lights out'], ['plan', 'Plan']],
    toggles: [['route', "Jack's way out"], ['bathWindow', 'Bath window broken'], ['pantry', 'Pantry open'], ['gate', 'Gate broken'], ['rain', 'Rain']],
    ovs: [
      { label: 'Whole inn', pos: [-15, 13, 24], target: [0, 1.5, 4], mm: 30, vis: {}, lt: 'night', blk: 0 },
      { label: 'Upstairs', pos: [-9, 13, 10], target: [-0.3, 3, -1], mm: 32, vis: { showRoof: false }, lt: 'night', blk: 0 },
      { label: 'Ground', pos: [-9, 13, 13], target: [-0.6, 0.6, 1], mm: 32, vis: { showRoof: false, floor: 1 }, lt: 'night', blk: 0 },
      { label: 'Yard', pos: [-9, 9, 24], target: [2.5, 0.8, 9], mm: 30, vis: {}, lt: 'night', blk: 9 },
    ],
  },
};
