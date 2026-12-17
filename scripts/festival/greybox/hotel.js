// Grey-box set: the HOTEL LOUNGE BAR — INT. HOTEL LOUNGE (scenes 66 and 72, the song sequence
// nw_song_bad-guy_01–43, and 75-02 "the empty lounge"). Units are metres. x = east, y = up, z = south
// (north is -z), as in bar.js: the lounge's north wall holds the bar, the west wall is all rain window,
// and Vera comes in from the street doors in the foyer on the east.
//
// Built 17 Dec 2026 from the film's own pictures — the crude first pass to make the set's SPATIAL SENSE
// (who is where, what faces what) for future use, as the user asked ("recreate a crude version of the
// hotel bar in 3d to make spatial sense For future use"). Sources, in order of weight:
//   * public/film/img/vera_run_new/75-02-the-empty-lounge.jpg — the wide: windows west, piano at the
//     north-west, the bar along the north wall (mirror, then the wood column with the clock, then the
//     back-bar niche), stools and the blue umbrella on the carpet side, the brass-glass partition and
//     the marble foyer with the street doors on the east.
//   * s66/233-waiting-for-someone.jpg, s72/69-the-wait.jpg, s75/78-the-empty-lounge.jpg — the bar
//     straight on: fluted front, brass foot rail, five oxblood stools, the brass-framed mirror over the
//     west end of the counter, the round clock on the fluted column, the lit bottle shelves, the piano
//     with its bench at the west window, the green leather chairs and table lamps.
//   * s66/492-shaking-the-rain.jpg — Vera just inside the brass street doors, the mat, the lamps and
//     chairs; the seating area is to HER RIGHT as she enters (she faces west, so it is north of the
//     doors): the couple, the armchairs, the lamps, the palm — that group sits by the entrance opening.
//     s72's close-ups fix the clock (9:58 in s66, 10:00, 11:52 in s72) above the bar.
// Inferred, not proven: the street doors are in the EAST wall of the foyer (75-02 puts the marble foyer
// and its doors frame-right of a north-looking camera), and the partition opening is at its south end
// (that is where 491/492-style views stand). The film's stills are AI compositions and disagree at the
// margins — treat the plan as the truth and the stills as approximate.
//
// Jobs (GB.setShot):
//   'stills' — frame i renders STILLS[i]: the empty lounge from one camera, night or day (V1–V8).
//   'plan'   — top-down, NORTH UP. Labels drawn on the frame from GB.meta()'s anchors.
//   'block'  — frame i is the i-th sequence's blocking (BLOCKS), top-down, figures in place, labelled.
//   'over'   — frame 0: the dollhouse from the south-east, roof off (night); frame 1: day.
//   'shots'  — frame i renders SHOTS[i]: a set camera with the cast in place (the layout of one of the
//              film's pictures): 's66-in', 's72-waits', 's72-phone', 'empty'.
// Rough on purpose: layout, sizes, light and where things are. Figures have no noses or eyes (the user:
// "we don't need noses and such fine details"). Vera sits on stool 2 facing the room with her back near
// the counter (that is how every close-up frames her: face to camera, bottles behind), the pianist sits
// at the bench facing west into the keys, the bartender works the east end of the aisle.
import * as THREE from 'three';

const Q = new URLSearchParams(location.search);
const W = +(Q.get('w') || 1280), H = +(Q.get('h') || 720);
const renderer = new THREE.WebGLRenderer({ antialias: true, preserveDrawingBuffer: true });
renderer.setPixelRatio(1);
renderer.setSize(W, H);
renderer.shadowMap.enabled = true;
renderer.shadowMap.type = THREE.PCFShadowMap;
document.body.appendChild(renderer.domElement);

const scene = new THREE.Scene();
scene.background = new THREE.Color(0x101214);

const mats = {};
const mat = (c, opts = {}) => {
  const k = c + JSON.stringify(opts);
  return mats[k] || (mats[k] = new THREE.MeshLambertMaterial({ color: c, ...opts }));
};
const glow = (c, opts = {}) => new THREE.MeshBasicMaterial({ color: c, ...opts });

function box(w, h, d, x, y, z, m, { cast = false, receive = true, parent = scene } = {}) {
  const b = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), typeof m === 'number' ? mat(m) : m);
  b.position.set(x, y, z);
  b.castShadow = cast; b.receiveShadow = receive;
  parent.add(b);
  return b;
}
function slab(x0, x1, y0, y1, z0, z1, m, o = {}) {
  return box(Math.abs(x1 - x0), Math.abs(y1 - y0), Math.abs(z1 - z0), (x0 + x1) / 2, (y0 + y1) / 2, (z0 + z1) / 2, m, o);
}
function cyl(rt, rb, h, x, y, z, m, { cast = true, seg = 16, parent = scene } = {}) {
  const c = new THREE.Mesh(new THREE.CylinderGeometry(rt, rb, h, seg), typeof m === 'number' ? mat(m) : m);
  c.position.set(x, y, z);
  c.castShadow = cast; c.receiveShadow = true;
  parent.add(c);
  return c;
}
function canvasTex(w, h, draw) {
  const c = document.createElement('canvas'); c.width = w; c.height = h;
  draw(c.getContext('2d'), w, h);
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace;
  return t;
}
let seed = 7;
const rnd = () => ((seed = (seed * 16807) % 2147483647) / 2147483647);

// ---------------------------------------------------------------- the room
// Lounge x 0 .. 8.4 (west window wall .. brass partition), z -6.6 (north, the bar) .. 0 (south wall),
// ceiling 2.70. Foyer (marble, street doors) x 8.4 .. 10.6, ceiling 2.50.
const RX0 = 0, RX1 = 8.4, RZ0 = -6.6, RZ1 = 0, RH = 2.70, WT = 0.15;
const FX1 = 10.6, FH = 2.50;
const PART = 8.42;                                    // the brass-glass partition plane (x)
const OPEN_Z = -1.4;                                  // the partition's opening runs south of here
const OLIVE = 0x59604f, WOOD_D = 0x2c2018, WOOD = 0x46301f, WOOD_L = 0x6a4a30;
const FLUTE = 0x33241a, BRASS = 0xb5924f, CARPET = 0xb2a289;

const roof = new THREE.Group(); scene.add(roof);      // ceilings, cords, downlights: hidden from above
const outside = new THREE.Group(); scene.add(outside);
const tall = new THREE.Group(); scene.add(tall);       // the street's buildings: eye-level stills only

// carpet (lounge) and marble (foyer)
const carpetTex = canvasTex(128, 128, (g, w, h) => {
  g.fillStyle = '#b2a289'; g.fillRect(0, 0, w, h);
  for (let i = 0; i < 1400; i++) {
    const v = 150 + Math.floor(rnd() * 50);
    g.fillStyle = `rgba(${v},${v - 14},${v - 40},0.5)`;
    g.fillRect(rnd() * w, rnd() * h, 1.4, 1.4);
  }
});
const carpetMat = new THREE.MeshLambertMaterial({ map: carpetTex });
const marbleTex = canvasTex(256, 256, (g, w, h) => {
  g.fillStyle = '#d8d6d1'; g.fillRect(0, 0, w, h);
  g.strokeStyle = 'rgba(140,142,146,0.5)'; g.lineWidth = 1.4;
  for (let i = 0; i < 14; i++) {
    g.beginPath(); let x = rnd() * w, y = rnd() * h; g.moveTo(x, y);
    for (let k = 0; k < 5; k++) { x += (rnd() - 0.5) * 90; y += (rnd() - 0.5) * 90; g.lineTo(x, y); }
    g.stroke();
  }
  g.strokeStyle = 'rgba(120,122,126,0.35)';
  for (let i = 0; i <= 4; i++) { g.beginPath(); g.moveTo(i * 64, 0); g.lineTo(i * 64, h); g.stroke(); g.beginPath(); g.moveTo(0, i * 64); g.lineTo(w, i * 64); g.stroke(); }
});
const marbleMat = new THREE.MeshLambertMaterial({ map: marbleTex });
{
  const f = new THREE.Mesh(new THREE.PlaneGeometry(RX1 - RX0, RZ1 - RZ0), carpetMat);
  f.rotation.x = -Math.PI / 2; f.position.set((RX0 + RX1) / 2, 0, (RZ0 + RZ1) / 2); f.receiveShadow = true; scene.add(f);
  const m = new THREE.Mesh(new THREE.PlaneGeometry(FX1 - PART, RZ1 - RZ0), marbleMat);
  m.rotation.x = -Math.PI / 2; m.position.set((PART + FX1) / 2, 0.004, (RZ0 + RZ1) / 2); m.receiveShadow = true; scene.add(m);
}
// fluted dark wood (bar front, clock column) and plain wood panelling
const fluteTex = canvasTex(128, 256, (g, w, h) => {
  g.fillStyle = '#31221a'; g.fillRect(0, 0, w, h);
  for (let x = 0; x < w; x += 8) {
    const s = 26 + Math.floor(rnd() * 16);
    g.fillStyle = `rgb(${s + 22},${s + 8},${s})`; g.fillRect(x + 1, 0, 6, h);
    g.fillStyle = '#150e0a'; g.fillRect(x, 0, 1.5, h); g.fillRect(x + 7, 0, 1, h);
  }
}, );
const fluteMat = new THREE.MeshLambertMaterial({ map: fluteTex });
const panelTex = canvasTex(256, 256, (g, w, h) => {
  g.fillStyle = '#3a2a20'; g.fillRect(0, 0, w, h);
  for (let x = 0; x < w; x += 42) {
    const s = 34 + Math.floor(rnd() * 18);
    g.fillStyle = `rgb(${s + 24},${s + 6},${s - 6})`; g.fillRect(x + 2, 0, 38, h);
    g.fillStyle = '#1a120c'; g.fillRect(x, 0, 2, h);
    g.strokeStyle = 'rgba(20,12,8,0.4)'; g.lineWidth = 1;
    for (let k = 0; k < 6; k++) { const gx = x + 4 + rnd() * 34; g.beginPath(); g.moveTo(gx, 0); g.lineTo(gx + (rnd() - 0.5) * 8, h); g.stroke(); }
  }
});
const panelMat = new THREE.MeshLambertMaterial({ map: panelTex });

// ceiling with a dropped soffit over the bar (roof group)
slab(RX0 - WT, RX1 + WT, RH, RH + 0.1, RZ0 - WT, RZ1 + WT, 0x2b2620, { parent: roof, cast: true });
slab(RX0, RX1, 2.48, 2.62, RZ0, -5.0, 0x302822, { parent: roof, cast: true });     // the bar soffit
slab(PART, FX1 + WT, FH, FH + 0.1, RZ0 - WT, RZ1 + WT, 0x2b2620, { parent: roof, cast: true });
// recessed downlights (glow discs, lit at night)
const downMats = [];
for (const [x, z] of [[2.5, -5.05], [3.7, -5.05], [4.9, -5.05], [6.1, -5.05], [7.3, -5.05],
  [1.6, -1.1], [3.2, -1.1], [4.8, -1.1], [6.4, -1.1], [9.3, -3.3], [9.3, -1.0]]) {
  const m = glow(0x2a2622); downMats.push(m);
  const d = new THREE.Mesh(new THREE.CircleGeometry(0.055, 12), m);
  d.rotation.x = Math.PI / 2; d.position.set(x, (x > PART ? FH : RH) - 0.012, z); roof.add(d);
}

// north wall: olive (west) — mirror — fluted column with the clock — back-bar niche — panelling (east)
slab(RX0 - WT, 3.4, 0, RH, RZ0 - WT, RZ0, OLIVE);
slab(3.4, 4.4, 0, RH, RZ0 - WT, -6.45, fluteMat);                            // the proud column
slab(7.6, RX1 + WT, 0, RH, RZ0 - WT, RZ0, panelMat);
// the niche: back at z -6.95, bottom ledge, top, side returns
slab(4.6, 7.6, 0.9, 2.5, -7.1, -6.95, panelMat);
slab(4.6, 7.6, 0.86, 0.9, -6.95, -6.6, WOOD_D);
slab(4.6, 7.6, 2.5, 2.56, -6.95, -6.6, WOOD_D);
slab(4.6, 4.66, 0.9, 2.5, -6.95, -6.6, panelMat);
slab(7.54, 7.6, 0.9, 2.5, -6.95, -6.6, panelMat);
slab(RX0 - WT, 4.6, 0, 0.9, RZ0 - WT, RZ0, OLIVE);
slab(4.6, RX1 + WT, 2.5, RH, RZ0 - WT, RZ0, OLIVE);

// west wall: floor-to-ceiling rain windows in four bays, a solid end at each corner
const glassMats = [];
function glassMat() {
  const m = new THREE.MeshBasicMaterial({ color: 0xffffff, side: THREE.DoubleSide, transparent: true, opacity: 0.96 });
  glassMats.push(m); return m;
}
const WZ0 = -6.1, WZ1 = -0.7;                          // the glazing runs z WZ0..WZ1
slab(RX0 - WT, RX0, 0, RH, RZ0 - WT, WZ0, 0x4a4a44);
slab(RX0 - WT, RX0, 0, RH, WZ1, RZ1 + WT, 0x4a4a44);
slab(RX0 - WT, RX0, 2.5, RH, WZ0, WZ1, 0x4a4a44);      // over the glass
slab(RX0 - WT, RX0, 0, 0.1, WZ0, WZ1, 0x54524c);       // the low sill
for (const z of [WZ0, -4.6, -3.1, -1.6, WZ1]) slab(RX0 - 0.05, RX0 + 0.02, 0.1, 2.5, z - 0.045, z + 0.045, 0x3a3a36, { cast: true });
{
  const g = new THREE.Mesh(new THREE.PlaneGeometry(WZ1 - WZ0, 2.4), glassMat());
  g.rotation.y = Math.PI / 2; g.position.set(RX0 + 0.01, 1.3, (WZ0 + WZ1) / 2); scene.add(g);
}
// the beige curtain at the north end of the glazing
slab(0.08, 0.16, 0.03, 2.56, WZ0 + 0.02, -5.15, 0xb5a488, { cast: true });
for (const z of [-5.95, -5.7, -5.45, -5.2]) cyl(0.035, 0.035, 2.5, 0.15, 1.28, z, 0xa8977c, { cast: false });

// south wall (lounge + foyer) and the foyer's east wall with the street doors
slab(RX0 - WT, FX1 + WT, 0, RH, RZ1, RZ1 + WT, 0x4a4740);
slab(FX1, FX1 + WT, 0, RH, RZ0 - WT, -4.2, 0x4a4740);
slab(FX1, FX1 + WT, 0, RH, -2.4, RZ1 + WT, 0x4a4740);
slab(FX1, FX1 + WT, 2.2, RH, -4.2, -2.4, 0x4a4740);
// the brass double doors (closed), glass to the rain
{
  const dz0 = -4.2, dz1 = -2.4, dh = 2.2;
  for (const z of [dz0, dz1, -3.3]) slab(FX1 + 0.02, FX1 + 0.09, 0, dh, z - 0.05, z + 0.05, BRASS, { cast: true });
  slab(FX1 + 0.02, FX1 + 0.09, dh - 0.1, dh, dz0, dz1, BRASS);
  slab(FX1 + 0.02, FX1 + 0.09, 0, 0.12, dz0, dz1, BRASS);
  const g = new THREE.Mesh(new THREE.PlaneGeometry(dz1 - dz0 - 0.2, dh - 0.3), glassMat());
  g.rotation.y = -Math.PI / 2; g.position.set(FX1 + 0.055, (dh + 0.12) / 2, -3.3); scene.add(g);
  for (const z of [-3.75, -2.85]) cyl(0.02, 0.02, 0.9, FX1 + 0.11, 1.05, z, BRASS);   // pull handles
}
// the dark mat inside the doors
slab(PART + 0.6, FX1 - 0.05, 0.006, 0.016, -4.35, -2.25, 0x1d1f20);

// ---------------------------------------------------------------- the partition (brass + glass)
{
  const posts = [RZ0, -5.5, -4.4, -3.3, -2.2, OPEN_Z];
  for (const z of posts) slab(PART - 0.04, PART + 0.04, 0, 2.5, z - 0.05, z + 0.05, BRASS, { cast: true });
  slab(PART - 0.05, PART + 0.05, 2.5, 2.6, RZ0, OPEN_Z, BRASS);
  slab(PART - 0.05, PART + 0.05, 0, 0.1, RZ0, OPEN_Z, BRASS);
  // clear glass: you look straight through the partition into the foyer (only the street doors carry rain)
  const clear = new THREE.MeshBasicMaterial({ color: 0xdfeef2, transparent: true, opacity: 0.1, side: THREE.DoubleSide, depthWrite: false });
  for (let i = 0; i < posts.length - 1; i++) {
    const za = posts[i] + 0.05, zb = posts[i + 1] - 0.05;
    const g = new THREE.Mesh(new THREE.PlaneGeometry(zb - za, 2.3), clear);
    g.rotation.y = Math.PI / 2; g.position.set(PART, 1.3, (za + zb) / 2); scene.add(g);
  }
}

// ---------------------------------------------------------------- the back bar (niche in the north wall)
const bottleGlow = [];
const SHELVES = [1.45, 1.8, 2.15];
{
  for (const y of SHELVES) {
    slab(4.66, 7.54, y - 0.025, y, -6.94, -6.66, 0x8a7a5c, { cast: true });          // shelf + brass edge
    slab(4.66, 7.54, y - 0.03, y - 0.02, -6.68, -6.66, BRASS);
  }
  // bottles: a body and a neck, one InstancedMesh per tone
  const tones = [0xa8641f, 0x6e3a17, 0x3f5a2a, 0xb7b09a];
  const placements = tones.map(() => []);
  for (const y of SHELVES) {
    let x = 4.78;
    while (x < 7.45) {
      const k = rnd() < 0.5 ? Math.floor(rnd() * tones.length) : 0;
      const h = 0.2 + rnd() * 0.1, r = 0.03 + rnd() * 0.012;
      placements[k].push([x, y, -6.82, r, h]);
      x += 2 * r + 0.03;
    }
  }
  tones.forEach((c, k) => {
    const m = new THREE.MeshLambertMaterial({ color: c });
    bottleGlow.push({ m, c });
    const geo = new THREE.CylinderGeometry(0.5, 0.5, 1, 10);
    for (const part of ['body', 'neck']) {
      const inst = new THREE.InstancedMesh(geo, m, placements[k].length);
      const o = new THREE.Object3D();
      placements[k].forEach(([x, y, z, r, h], i) => {
        if (part === 'body') { o.position.set(x, y + h * 0.33, z); o.scale.set(2 * r, h * 0.66, 2 * r); }
        else { o.position.set(x, y + h * 0.66 + h * 0.17, z); o.scale.set(0.8 * r, h * 0.34, 0.8 * r); }
        o.updateMatrix(); inst.setMatrixAt(i, o.matrix);
      });
      inst.castShadow = true; scene.add(inst);
    }
  });
  // stemware standing on the ledge, east half (the films' rows of wine glasses)
  for (let x = 6.2; x < 7.5; x += 0.14) {
    cyl(0.032, 0.014, 0.08, x, 0.945, -6.78, mat(0xdfe4e6, { transparent: true, opacity: 0.55 }), { cast: false, seg: 8 });
    cyl(0.008, 0.008, 0.045, x, 0.885, -6.78, mat(0xdfe4e6, { transparent: true, opacity: 0.55 }), { cast: false, seg: 6 });
  }
}
// warm strip lights under the top shelf (lit at night)
const stripMats = [];
{
  const m = glow(0xffc277); stripMats.push(m);
  slab(4.7, 7.5, 2.11, 2.125, -6.9, -6.7, m);
}

// ---------------------------------------------------------------- the counter
// One straight run along the north wall: x 1.9 .. 7.9, top at 1.10, front (customer face) at z -5.25,
// 0.75 deep; the aisle behind it is z -6.6 .. -6.0 for the bartender.
const C = { x0: 1.9, x1: 7.9, zBack: -6.0, zFront: -5.25, y: 1.10, t: 0.05 };
const topMat = new THREE.MeshLambertMaterial({ color: 0x54381f, transparent: true, opacity: 1 });
{
  const zc0 = C.zBack, zc1 = C.zFront;
  slab(C.x0, C.x1, 0, C.y - C.t, zc0, zc1, topMat, { cast: true });                    // the top
  slab(C.x0, C.x1, C.y - C.t - 0.035, C.y, zc1 - 0.005, zc1 + 0.055, 0x6a4a30);        // rounded front edge
  const front = new THREE.Mesh(new THREE.BoxGeometry(C.x1 - C.x0, C.y - C.t, 0.07), fluteMat);
  front.position.set((C.x0 + C.x1) / 2, (C.y - C.t) / 2, zc1 - 0.035); front.castShadow = true; front.receiveShadow = true; scene.add(front);
  slab(C.x0, C.x1, 0, 0.1, zc1 - 0.07, zc1, 0x1f1710);                                 // kick plate
  slab(C.x0, C.x0 + 0.06, 0, C.y, zc0 - 0.03, zc1, WOOD_D, { cast: true });             // west end panel
  slab(C.x1 - 0.06, C.x1, 0, C.y, zc0 - 0.03, zc1, WOOD_D, { cast: true });             // east end panel
  slab(C.x0 + 0.06, C.x1 - 0.06, 0.8, 0.84, zc0, zc0 + 0.06, WOOD_L);                  // the work ledge
}
// brass foot rail on the customer side, with posts
cyl(0.02, 0.02, C.x1 - C.x0 - 0.5, (C.x0 + C.x1) / 2, 0.18, -5.13, BRASS, { cast: false }).rotation.z = Math.PI / 2;
for (const x of [C.x0 + 0.3, (C.x0 + C.x1) / 2, C.x1 - 0.3]) cyl(0.015, 0.015, 0.14, x, 0.11, -5.17, BRASS, { cast: false });

// ---------------------------------------------------------------- the stools
const STOOLS = [2.55, 3.35, 4.15, 5.75, 6.65];        // west .. east; stool 2 (x 3.35) is Vera's
const STOOL_Z = -4.85;
const stoolGroups = STOOLS.map((x) => {
  const g = new THREE.Group(); g.position.set(x, 0, STOOL_Z); scene.add(g);
  cyl(0.19, 0.21, 0.03, 0, 0.015, 0, 0x17181a, { parent: g });
  cyl(0.035, 0.05, 0.66, 0, 0.36, 0, 0x17181a, { parent: g });
  const ring = new THREE.Mesh(new THREE.TorusGeometry(0.15, 0.011, 6, 20), mat(0x17181a));
  ring.rotation.x = Math.PI / 2; ring.position.y = 0.28; g.add(ring);
  cyl(0.18, 0.17, 0.1, 0, 0.73, 0, 0x6b2f2e, { parent: g });                            // oxblood leather
  return g;
});

// ---------------------------------------------------------------- the piano (north-west, keys east)
{
  const pg = new THREE.Group(); pg.position.set(0, 0, -5.25); scene.add(pg);
  box(0.6, 1.3, 1.5, 0.48, 0.65, 0, 0x1b1b1f, { parent: pg, cast: true });               // the upright body
  box(0.62, 0.05, 1.54, 0.48, 1.32, 0, 0x232327, { parent: pg });                        // the lid
  box(0.17, 0.06, 1.46, 0.86, 0.73, 0, 0x141416, { parent: pg, cast: true });            // the keybed
  const keys = new THREE.Mesh(new THREE.BoxGeometry(0.13, 0.022, 1.38), mat(0xf2efe6));
  keys.position.set(0.87, 0.77, 0); pg.add(keys);
  box(0.03, 0.16, 1.44, 0.8, 0.86, 0, 0x141416, { parent: pg });                         // the fallboard
  box(0.5, 0.4, 0.06, 0.45, 0.95, 0.75, 0x141416, { parent: pg });                       // cheek blocks
  for (const z of [-0.6, 0.6]) box(0.5, 0.12, 0.1, 0.45, 0.06, z, 0x141416, { parent: pg });
}
// the bench, east of the piano, facing west into the keys
{
  box(0.42, 0.07, 0.9, 1.24, 0.45, -5.25, 0x141416, { cast: true });
  for (const [dx, dz] of [[-0.16, -0.38], [0.16, -0.38], [-0.16, 0.38], [0.16, 0.38]])
    box(0.05, 0.42, 0.05, 1.24 + dx, 0.21, -5.25 + dz, 0x141416);
}

// ---------------------------------------------------------------- chairs, tables, lamps
function armchair(x, z, ry) {
  const g = new THREE.Group(); g.position.set(x, 0, z); g.rotation.y = ry; scene.add(g);
  const LE = 0x2e4a40;
  box(0.78, 0.3, 0.72, 0, 0.33, 0, LE, { parent: g, cast: true });                      // seat cushion
  box(0.78, 0.5, 0.16, 0, 0.6, -0.3, LE, { parent: g, cast: true });                     // back
  for (const s of [-1, 1]) box(0.14, 0.24, 0.72, s * 0.35, 0.56, 0, LE, { parent: g, cast: true });  // arms
  for (const [dx, dz] of [[-0.32, -0.3], [0.32, -0.3], [-0.32, 0.3], [0.32, 0.3]])
    box(0.05, 0.2, 0.05, dx, 0.1, dz, 0x4a3324, { parent: g });
  return g;
}
function spindleChair(x, z, ry) {
  const g = new THREE.Group(); g.position.set(x, 0, z); g.rotation.y = ry; scene.add(g);
  box(0.44, 0.05, 0.44, 0, 0.44, 0, WOOD, { parent: g, cast: true });
  for (const [dx, dz] of [[-0.19, -0.19], [0.19, -0.19], [-0.19, 0.19], [0.19, 0.19]])
    box(0.045, 0.44, 0.045, dx, 0.22, dz, WOOD_D, { parent: g });
  for (const s of [-0.19, 0.19]) box(0.05, 0.5, 0.05, s, 0.69, -0.19, WOOD, { parent: g });   // back stiles
  for (const dx of [-0.1, 0, 0.1]) box(0.045, 0.42, 0.035, dx, 0.71, -0.19, WOOD, { parent: g }); // three slats
  box(0.46, 0.06, 0.06, 0, 0.94, -0.19, WOOD, { parent: g });
  return g;
}
const CHAIRS = [
  armchair(1.15, -4.15, Math.PI / 2),        // window group, facing east into the room
  armchair(2.45, -4.45, Math.PI / 2),
  armchair(1.2, -2.7, Math.PI / 2),
  armchair(2.6, -2.45, -Math.PI / 2),
  armchair(3.45, -1.7, Math.PI / 2),
  armchair(4.9, -1.6, -Math.PI / 2),
];
const SPINDLES = [
  spindleChair(1.55, -2.15, Math.PI),        // the woman's chair in 492, facing south
  spindleChair(2.85, -3.75, Math.PI),
  spindleChair(3.05, -0.95, 0),
  spindleChair(4.65, -0.7, 0),
];
// tables: square, round, and the big one with the foreground lamp
const TBL = [];
function squareTable(x, z) {
  slab(x - 0.35, x + 0.35, 0.69, 0.73, z - 0.35, z + 0.35, WOOD_L, { cast: true });
  box(0.5, 0.66, 0.05, x, 0.35, z - 0.28, WOOD_D); box(0.5, 0.66, 0.05, x, 0.35, z + 0.28, WOOD_D);
  box(0.05, 0.66, 0.5, x - 0.28, 0.35, z, WOOD_D); box(0.05, 0.66, 0.5, x + 0.28, 0.35, z, WOOD_D);
  TBL.push([x, z]);
}
function roundTable(x, z) {
  cyl(0.34, 0.34, 0.04, x, 0.71, z, WOOD_L, { seg: 20 });
  cyl(0.04, 0.04, 0.67, x, 0.35, z, WOOD_D);
  cyl(0.2, 0.22, 0.03, x, 0.015, z, WOOD_D);
  TBL.push([x, z]);
}
squareTable(1.8, -4.62);
roundTable(1.92, -2.57);
squareTable(4.2, -1.52);
// table lamps: cream shades on tapered wooden bases (the amber pools in every still)
const lampShades = [];
function lamp(x, z, big = false) {
  const g = new THREE.Group(); g.position.set(x, 0.73, z); scene.add(g);
  const bh = big ? 0.34 : 0.24, r = big ? 0.24 : 0.16;
  cyl(0.05, 0.07, bh, 0, bh / 2, 0, 0x7a5232, { parent: g });
  const shadeM = glow(0xffe6b8); lampShades.push(shadeM);
  const sh = new THREE.Mesh(new THREE.ConeGeometry(r, big ? 0.26 : 0.2, 18, 1, true), shadeM);
  sh.material.side = THREE.DoubleSide; sh.position.y = bh + 0.09; g.add(sh);
  const bulb = new THREE.Mesh(new THREE.SphereGeometry(0.035, 10, 8), glow(0xfff2d0));
  bulb.position.y = bh + 0.04; g.add(bulb);
  return g;
}
lamp(1.8, -4.62);
lamp(1.92, -2.57);
const BIGLAMP = lamp(4.2, -1.52, true);
// the dark wood console against the south wall, the ottoman, the palms, the foyer console
slab(6.6, 8.1, 0, 0.78, -0.62, -0.14, 0x3a2a1e, { cast: true });
slab(6.55, 8.15, 0.78, 0.82, -0.66, -0.1, 0x54381f);
cyl(0.27, 0.27, 0.4, 4.75, 0.2, -1.02, 0x6b2f2e, { seg: 20 });                          // the leather ottoman
function palm(x, z) {
  const g = new THREE.Group(); g.position.set(x, 0, z); scene.add(g);
  cyl(0.06, 0.09, 1.1, 0, 0.55, 0, 0x6a4a32, { parent: g });
  for (let i = 0; i < 7; i++) {
    const leaf = box(0.9, 0.02, 0.16, 0, 0, 0, 0x2c4a30, { parent: g });
    leaf.position.set(Math.cos(i * 0.9) * 0.38, 1.16 + (i % 3) * 0.1, Math.sin(i * 0.9) * 0.38);
    leaf.rotation.y = i * 0.9; leaf.rotation.z = 0.35; leaf.rotation.x = (i % 2 ? 0.2 : -0.15);
  }
  cyl(0.16, 0.13, 0.24, 0, 0.12, 0, 0x4a3a2a, { parent: g });
  return g;
}
palm(0.62, -3.5);                                                                // by the west window
palm(9.9, -5.6);                                                                 // in the foyer corner, just right of the doors

// ---------------------------------------------------------------- the seating by the entrance (492)
// "As she enters through the entrance there's a seating area to her right" (the user, from 492): Vera comes
// in at the east doors facing west, so her right is north — the strip between the partition opening and the
// bar's east end: two green armchairs across a lamp table, a spindle chair, a palm, and the tall brass lamp
// at the opening (the slender-stand lamp in 492); the couple sit here in scene 66 and turn to look at her.
function tallLamp(x, z) {
  const g = new THREE.Group(); g.position.set(x, 0, z); scene.add(g);
  cyl(0.09, 0.12, 0.03, 0, 0.015, 0, BRASS, { parent: g });
  cyl(0.018, 0.022, 1.06, 0, 0.55, 0, BRASS, { parent: g });
  const m = glow(0xffe6b8); lampShades.push(m);
  const sh = new THREE.Mesh(new THREE.ConeGeometry(0.15, 0.18, 18, 1, true), m);
  sh.material.side = THREE.DoubleSide; sh.position.y = 1.18; g.add(sh);
  const bulb = new THREE.Mesh(new THREE.SphereGeometry(0.03, 10, 8), glow(0xfff2d0));
  bulb.position.y = 1.12; g.add(bulb);
  return g;
}
armchair(6.85, -3.2, Math.PI / 2);          // the man's chair, facing east across the table
armchair(7.95, -3.2, -Math.PI / 2);         // the woman's, back to the partition
squareTable(7.4, -3.2);                     // + lamp + ashtray (TBL feeds the ashtrays)
lamp(7.4, -3.2);
spindleChair(6.55, -4.0, Math.PI / 2);
tallLamp(8.08, -1.75);                      // by the opening, where she comes through
palm(7.75, -4.55);
// the foyer's own waiting seat: a console against the east wall north of the doors, one armchair facing in
slab(10.15, 10.58, 0, 0.78, -5.85, -4.6, 0x3a2a1e, { cast: true });
slab(10.1, 10.6, 0.78, 0.82, -5.9, -4.55, 0x54381f);
armchair(9.55, -5.15, -Math.PI / 2);
// foyer console with the white lilies (491's right edge)
slab(9.0, 10.2, 0, 0.8, -0.66, -0.24, 0x3a2a1e, { cast: true });
cyl(0.09, 0.07, 0.2, 9.6, 0.9, -0.45, 0x8f9aa2, { cast: false });
for (const [dx, dz] of [[0, 0], [0.07, 0.04], [-0.06, 0.05], [0.02, -0.06]]) {
  const b = new THREE.Mesh(new THREE.SphereGeometry(0.045, 10, 8), mat(0xf2f0e6));
  b.position.set(9.6 + dx, 1.06 + (dx === 0 ? 0.04 : 0), -0.45 + dz); scene.add(b);
}
cyl(0.008, 0.008, 0.2, 9.6, 0.98, -0.45, 0x3f5a2a, { cast: false, seg: 6 });

// ---------------------------------------------------------------- the mirror and the clock
slab(1.85, 2.95, 1.1, 2.5, -6.6, -6.56, BRASS);                                      // brass frame
slab(1.94, 2.86, 1.19, 2.41, -6.565, -6.555, 0x39434e);                              // dark glass (crude: no reflection)
// the round clock on the fluted column — its face is redrawn by setClock(h, m)
const clockCanvas = document.createElement('canvas'); clockCanvas.width = clockCanvas.height = 256;
const clockTex = new THREE.CanvasTexture(clockCanvas); clockTex.colorSpace = THREE.SRGBColorSpace;
function setClock(h, m) {
  const g = clockCanvas.getContext('2d'), w = 256, cx = w / 2, cy = w / 2;
  g.fillStyle = '#f4f1e6'; g.fillRect(0, 0, w, w);
  g.fillStyle = '#17181a'; g.textAlign = 'center'; g.textBaseline = 'middle';
  g.font = 'bold 30px system-ui, sans-serif';
  for (let n = 1; n <= 12; n++) {
    const a = (n / 12) * Math.PI * 2;
    g.fillText(String(n), cx + Math.sin(a) * 96, cy - Math.cos(a) * 96);
  }
  g.strokeStyle = '#17181a'; g.lineCap = 'round';
  const hand = (ang, len, wd) => { g.lineWidth = wd; g.beginPath(); g.moveTo(cx, cy); g.lineTo(cx + Math.sin(ang) * len, cy - Math.cos(ang) * len); g.stroke(); };
  hand(((h % 12) + m / 60) / 12 * Math.PI * 2, 52, 9);
  hand((m / 60) * Math.PI * 2, 84, 6);
  g.beginPath(); g.arc(cx, cy, 7, 0, 7); g.fill();
  clockTex.needsUpdate = true;
}
{
  const face = new THREE.Mesh(new THREE.CircleGeometry(0.21, 32), new THREE.MeshBasicMaterial({ map: clockTex }));
  face.position.set(3.9, 2.15, -6.435); scene.add(face);
  const rim = new THREE.Mesh(new THREE.TorusGeometry(0.21, 0.022, 8, 32), mat(BRASS));
  rim.position.set(3.9, 2.15, -6.43); scene.add(rim);
  setClock(9, 58);
}

// ---------------------------------------------------------------- props
const props = new THREE.Group(); scene.add(props);
const P = {};
// Vera's gin and tonic (with the lime), her steel lighter and her phone, on the counter at stool 2
P.gin = new THREE.Group(); props.add(P.gin);
cyl(0.033, 0.028, 0.115, 0, 0.058, 0, mat(0xdfe8ea, { transparent: true, opacity: 0.55 }), { parent: P.gin, cast: false });
cyl(0.031, 0.027, 0.07, 0, 0.038, 0, mat(0xd9e2b8, { transparent: true, opacity: 0.7 }), { parent: P.gin, cast: false });
const lime = new THREE.Mesh(new THREE.SphereGeometry(0.016, 8, 6), mat(0x8fae3f));
lime.position.set(0.012, 0.02, 0); P.gin.add(lime);
P.gin.position.set(3.66, C.y, -5.45);
P.lighter = box(0.024, 0.055, 0.015, 3.95, C.y + 0.028, -5.44, 0xb9bdc0, { parent: props, cast: true });
P.phone = box(0.075, 0.014, 0.15, 3.4, C.y + 0.008, -5.42, 0x17181a, { parent: props });
// the pale blue umbrella, leaning on the counter at the east end (it stays:72-05, song b35)
P.umbrella = new THREE.Group(); props.add(P.umbrella);
cyl(0.017, 0.05, 0.82, 0, 0.43, 0, 0xa8c4d8, { parent: P.umbrella });
cyl(0.01, 0.01, 0.14, 0, 0.9, 0, 0x8a6242, { parent: P.umbrella, seg: 8 });
{
  const hook = new THREE.Mesh(new THREE.TorusGeometry(0.05, 0.011, 6, 12, Math.PI), mat(0x8a6242));
  hook.position.set(0.05, 0.96, 0); hook.rotation.z = Math.PI; P.umbrella.add(hook);
}
P.umbrella.position.set(7.3, 0, -5.16); P.umbrella.rotation.x = -0.3; P.umbrella.rotation.z = 0.1;
// ashtrays on the tables
P.ashtrays = new THREE.Group(); props.add(P.ashtrays);
for (const [x, z] of TBL) cyl(0.06, 0.05, 0.025, x, 0.75, z, mat(0xc9cfd2, { transparent: true, opacity: 0.7 }), { parent: P.ashtrays, cast: false, seg: 12 });

// ---------------------------------------------------------------- outside: the street in the rain
const wetM = new THREE.MeshLambertMaterial({ color: 0x2d3338 });
{
  const g = new THREE.Mesh(new THREE.PlaneGeometry(46, 46), wetM);
  g.rotation.x = -Math.PI / 2; g.position.set(4, -0.03, -4); outside.add(g);
}
const farWallM = new THREE.MeshLambertMaterial({ color: 0x363b42 });
{
  slab(-7.5, -0.3, 0, 15, -16, 8, farWallM, { parent: tall });                          // across the street, west
  slab(FX1 + 0.15, 19, 0, 15, -16, 8, farWallM, { parent: tall });                      // across the street, east
  const winM = glow(0xffd9a0);
  for (let i = 0; i < 14; i++) {
    const z = -14 + rnd() * 20, y = 2 + rnd() * 10;
    slab(-0.32, -0.28, y, y + 0.9, z, z + 1.1, winM, { parent: tall });
  }
  const winM2 = glow(0x6d93b5);
  for (let i = 0; i < 10; i++) {
    const z = -14 + rnd() * 20, y = 2 + rnd() * 11;
    slab(FX1 + 0.1, FX1 + 0.14, y, y + 0.9, z, z + 1.1, winM2, { parent: tall });
  }
}
// rain: streaks west of the windows and east of the doors
const rain = new THREE.Group(); scene.add(rain);
{
  const pts = [];
  for (let i = 0; i < 700; i++) {
    let x, z;
    if (i % 2) { x = -4.5 + rnd() * 4.4; z = -14 + rnd() * 20; } else { x = FX1 + 0.3 + rnd() * 5; z = -14 + rnd() * 20; }
    const y = rnd() * 5, l = 0.25 + rnd() * 0.3;
    pts.push(x, y, z, x + 0.01, y - l, z);
  }
  const geo = new THREE.BufferGeometry(); geo.setAttribute('position', new THREE.Float32BufferAttribute(pts, 3));
  rain.add(new THREE.LineSegments(geo, new THREE.LineBasicMaterial({ color: 0x9ab8d0, transparent: true, opacity: 0.45 })));
}
// rain on the glass: streaks and drops on a cool ground — night blue or day grey
function glassTex(base, streak) {
  return canvasTex(256, 256, (g, w, h) => {
    const grd = g.createLinearGradient(0, 0, 0, h);
    grd.addColorStop(0, base[0]); grd.addColorStop(1, base[1]);
    g.fillStyle = grd; g.fillRect(0, 0, w, h);
    for (let i = 0; i < 70; i++) {
      const x = rnd() * w, y0 = rnd() * 140, len = 40 + rnd() * 120;
      g.strokeStyle = streak.replace('A', (0.18 + rnd() * 0.3).toFixed(2)); g.lineWidth = 1 + rnd() * 2;
      g.beginPath(); g.moveTo(x, y0); g.lineTo(x + (rnd() - 0.5) * 4, y0 + len); g.stroke();
    }
    for (let i = 0; i < 260; i++) { g.fillStyle = streak.replace('A', (0.2 + rnd() * 0.4).toFixed(2)); g.beginPath(); g.arc(rnd() * w, rnd() * h, 0.7 + rnd() * 1.6, 0, 7); g.fill(); }
  });
}
const glassNight = glassTex(['#16304a', '#0c1c2e'], 'rgba(150,190,225,A)');
const glassDay = glassTex(['#b4bec7', '#97a3ad'], 'rgba(236,241,245,A)');

// ---------------------------------------------------------------- light
const hemi = new THREE.HemisphereLight(0xffffff, 0x222222, 1); scene.add(hemi);
const sunWin = new THREE.DirectionalLight(0xffffff, 1);            // daylight through the west windows
sunWin.position.set(-7, 4, -3); sunWin.target.position.set(4, 0, -3.5);
sunWin.castShadow = true; sunWin.shadow.mapSize.set(2048, 2048);
Object.assign(sunWin.shadow.camera, { left: -10, right: 10, top: 10, bottom: -10, near: 0.5, far: 30 });
sunWin.shadow.bias = -0.0006;
scene.add(sunWin, sunWin.target);
const fill = new THREE.DirectionalLight(0xffffff, 0.3);
fill.position.set(4, 7, -1); fill.target.position.set(4, 0, -3.5); scene.add(fill, fill.target);
const pendantPos = [[3.0, 2.4, -3.3], [6.6, 2.4, -1.55]];
const pendLights = pendantPos.map(([x, y, z]) => {
  const L = new THREE.PointLight(0xffb866, 0, 0, 2); L.position.set(x, y - 0.1, z); scene.add(L); return L;
});
const shelfLight = new THREE.PointLight(0xffa64d, 0, 0, 2); shelfLight.position.set(6.1, 1.7, -6.4); scene.add(shelfLight);
const lampLights = [[1.8, 1.05, -4.62], [1.92, 1.05, -2.57], [4.2, 1.2, -1.52], [7.4, 1.05, -3.2], [8.08, 1.15, -1.75]].map(([x, y, z]) => {
  const L = new THREE.PointLight(0xffc07a, 0, 0, 2); L.position.set(x, y, z); scene.add(L); return L;
});
const winLight = new THREE.PointLight(0x7aa5d6, 0, 0, 2); winLight.position.set(-1.4, 2.2, -3.4); scene.add(winLight);
const doorLight = new THREE.PointLight(0xffc98a, 0, 0, 2); doorLight.position.set(9.5, 2.1, -3.3); scene.add(doorLight);

// the drum pendants (two-tier fabric shades)
const drumGlows = [];
for (const [x, y, z] of pendantPos) {
  const g = new THREE.Group(); g.position.set(x, y, z); roof.add(g);
  cyl(0.006, 0.006, RH - y, 0, (RH - y) / 2 + 0.05, 0, 0x111111, { parent: g, cast: false });
  const m = glow(0xe8dcc0); drumGlows.push(m);
  const d1 = new THREE.Mesh(new THREE.CylinderGeometry(0.4, 0.4, 0.17, 20, 1, true), m); d1.material.side = THREE.DoubleSide; g.add(d1);
  const d2 = new THREE.Mesh(new THREE.CylinderGeometry(0.27, 0.27, 0.13, 20, 1, true), m); d2.material.side = THREE.DoubleSide; d2.position.y = -0.14; g.add(d2);
}

let LIGHT = 'night';
function setLight(mode) {
  LIGHT = mode;
  const planMode = mode === 'plan';
  if (planMode) mode = 'day';
  const night = mode === 'night';
  topMat.opacity = planMode ? 0.45 : 1; topMat.depthWrite = !planMode;
  hemi.color.set(night ? 0x5c6b80 : 0xd5dde6); hemi.groundColor.set(night ? 0x1b140e : 0x4a443e);
  hemi.intensity = night ? 0.5 : 1.9;
  sunWin.color.set(night ? 0x5d86b8 : 0xe4ebf2); sunWin.intensity = night ? 0.22 : 1.5;
  fill.intensity = night ? 0.17 : 0.55;
  pendLights.forEach((L) => (L.intensity = night ? 2.4 : 0));
  drumGlows.forEach((m) => m.color.set(night ? 0xffe6bd : 0x9a948a));
  shelfLight.intensity = night ? 1.6 : 0.5;
  lampLights.forEach((L) => (L.intensity = night ? 1.3 : 0));
  lampShades.forEach((m) => m.color.set(night ? 0xffe6b8 : 0xe8dcc4));
  downMats.forEach((m) => m.color.set(night ? 0xfff0cf : 0x2a2622));
  stripMats.forEach((m) => m.color.set(night ? 0xffc277 : 0x5a4a3a));
  bottleGlow.forEach(({ m, c }) => { m.emissive.set(night ? c : 0x000000); m.emissiveIntensity = night ? 0.35 : 0; });
  winLight.intensity = night ? 1.4 : 0;
  doorLight.intensity = night ? 1.4 : 0.4;
  glassMats.forEach((m) => { m.map = night ? glassNight : glassDay; m.needsUpdate = true; });
  wetM.color.set(night ? 0x1e252c : 0x5b6166);
  farWallM.color.set(night ? 0x363b42 : 0x7d8186);
  scene.background.set(night ? 0x090b0e : 0xb7bec5);
  if (planMode) {
    hemi.color.set(0xffffff); hemi.groundColor.set(0x6d6760); hemi.intensity = 2.3;
    sunWin.intensity = 0; fill.intensity = 0.9; shelfLight.intensity = 0.4; doorLight.intensity = 0.4;
    scene.background.set(0x1b1d21);
  }
}

// ---------------------------------------------------------------- figures (as in bar.js)
function figure({ height, coat, legs, skin, hair, kind, shirt = 0xb9c1c8 }) {
  const r = { root: new THREE.Group(), kind };
  const legLen = 0.46 * height, torsoLen = 0.29 * height;
  r.legLen = legLen;
  r.hips = new THREE.Group(); r.hips.position.y = legLen; r.root.add(r.hips);
  const add = (geo, m, parent, x = 0, y = 0, z = 0) => {
    const o = new THREE.Mesh(geo, typeof m === 'number' ? mat(m) : m); o.position.set(x, y, z);
    o.castShadow = true; o.receiveShadow = true; parent.add(o); return o;
  };
  const thighLen = 0.53 * legLen, shinLen = legLen - thighLen;
  for (const [k, x] of [['legL', 0.095], ['legR', -0.095]]) {
    r[k] = new THREE.Group(); r[k].position.x = x; r.hips.add(r[k]);
    add(new THREE.CapsuleGeometry(0.07, thighLen - 0.14, 4, 10), legs, r[k], 0, -thighLen / 2, 0);
    const knee = new THREE.Group(); knee.position.y = -thighLen; r[k].add(knee); r[k.replace('leg', 'knee')] = knee;
    add(new THREE.CapsuleGeometry(0.062, shinLen - 0.124, 4, 10), legs, knee, 0, -shinLen / 2, 0);
    add(new THREE.BoxGeometry(0.1, 0.06, 0.25), 0x2e2a28, knee, 0, -shinLen + 0.03, 0.055);
  }
  r.spine = new THREE.Group(); r.hips.add(r.spine);
  const torso = add(new THREE.CylinderGeometry(0.19, 0.17, torsoLen, 16), coat, r.spine, 0, torsoLen / 2, 0);
  torso.scale.z = 0.62;
  const long = ['vera', 'patronF'].includes(kind);
  const skirtLen = long ? 0.55 : 0.12;
  const skirt = add(new THREE.CylinderGeometry(0.17, long ? 0.23 : 0.2, skirtLen, 16), coat, r.spine, 0, -skirtLen / 2 + 0.02, 0);
  skirt.scale.z = 0.72;
  add(new THREE.BoxGeometry(0.14, torsoLen * 0.86, 0.04), shirt, r.spine, 0, torsoLen * 0.52, 0.098);
  if (kind === 'bartender') {                                          // navy waistcoat over the white shirt
    add(new THREE.BoxGeometry(0.28, torsoLen * 0.8, 0.03), 0x232a3a, r.spine, 0, torsoLen * 0.4, 0.105);
    add(new THREE.BoxGeometry(0.3, 0.1, 0.035), 0x232a3a, r.spine, 0, -0.04, 0.1);
  }
  for (const [k, s] of [['L', 1], ['R', -1]]) {
    const sh = new THREE.Group(); sh.position.set(s * 0.215, torsoLen - 0.045, 0); r.spine.add(sh);
    add(new THREE.SphereGeometry(0.06, 12, 8), coat, sh);
    add(new THREE.CapsuleGeometry(0.052, 0.2, 4, 10), coat, sh, 0, -0.15, 0);
    const el = new THREE.Group(); el.position.y = -0.29; sh.add(el);
    add(new THREE.CapsuleGeometry(0.046, 0.18, 4, 10), coat, el, 0, -0.13, 0);
    const wr = new THREE.Group(); wr.position.y = -0.255; el.add(wr);
    add(new THREE.BoxGeometry(0.085, 0.13, 0.03), skin, wr, 0, -0.065, 0);
    r['shoulder' + k] = sh; r['elbow' + k] = el; r['wrist' + k] = wr;
  }
  r.neck = new THREE.Group(); r.neck.position.y = torsoLen; r.spine.add(r.neck);
  add(new THREE.CylinderGeometry(0.05, 0.056, 0.06, 12), skin, r.neck, 0, 0.02, 0);
  r.head = new THREE.Group(); r.head.position.y = 0.025; r.neck.add(r.head);
  add(new THREE.SphereGeometry(0.115, 24, 18), skin, r.head, 0, 0.118, 0);
  const face = add(new THREE.SphereGeometry(0.08, 16, 10), 0x9c8371, r.head, 0, 0.11, 0.075);   // which way the face points
  face.scale.set(1, 1.05, 0.5);
  if (kind === 'vera') {                                              // blonde bob with a fringe
    const top = add(new THREE.SphereGeometry(0.131, 24, 14), hair, r.head, 0, 0.132, -0.028); top.scale.set(1, 0.95, 1.02);
    const back = add(new THREE.SphereGeometry(0.128, 20, 14), hair, r.head, 0, 0.035, -0.045); back.scale.set(1.0, 1.5, 0.72);
    const fringe = add(new THREE.SphereGeometry(0.085, 16, 10), hair, r.head, 0, 0.212, 0.07); fringe.scale.set(1.26, 0.34, 0.5);
  } else if (kind === 'patronF') {                                     // dark hair pinned up
    const top = add(new THREE.SphereGeometry(0.13, 24, 14), hair, r.head, 0, 0.135, -0.03); top.scale.set(1, 0.9, 1.02);
    add(new THREE.SphereGeometry(0.07, 12, 10), hair, r.head, 0, 0.17, -0.11);
  } else {                                                             // short hair: grey (pianist), dark (others)
    const cap = add(new THREE.SphereGeometry(0.122, 24, 14), hair, r.head, 0, 0.132, -0.02);
    cap.rotation.x = -0.22;
  }
  return r;
}
const CAST = {
  vera: figure({ height: 1.70, coat: 0x71263a, legs: 0x2a2126, skin: 0xc9b29f, hair: 0xd8c58e, kind: 'vera', shirt: 0x71263a }),
  bartender: figure({ height: 1.74, coat: 0xf2f0ea, legs: 0x1c1d20, skin: 0xb59d8b, hair: 0x2a2624, kind: 'bartender', shirt: 0xf2f0ea }),
  pianist: figure({ height: 1.68, coat: 0xece5d4, legs: 0x26262a, skin: 0xb59d8b, hair: 0xbdb9b2, kind: 'pianist', shirt: 0xece5d4 }),
  patron: figure({ height: 1.78, coat: 0x1d1e22, legs: 0x17181b, skin: 0x8a7464, hair: 0x111111, kind: 'patron', shirt: 0x9aa2ab }),
  patronF: figure({ height: 1.64, coat: 0x141416, legs: 0x1a1a1c, skin: 0xc4a992, hair: 0x1b1712, kind: 'patronF', shirt: 0x141416 }),
};
for (const r of Object.values(CAST)) { r.root.visible = false; scene.add(r.root); }

function resetPose(r) {
  r.root.rotation.set(0, 0, 0);
  r.hips.position.set(0, r.legLen, 0); r.hips.rotation.set(0, 0, 0);
  r.legL.rotation.set(0, 0, 0); r.legR.rotation.set(0, 0, 0);
  r.kneeL.rotation.set(0, 0, 0); r.kneeR.rotation.set(0, 0, 0);
  r.spine.rotation.set(0, 0, 0); r.neck.rotation.set(0, 0, 0); r.head.rotation.set(0, 0, 0);
  for (const s of ['L', 'R']) { r['shoulder' + s].rotation.set(0, 0, s === 'L' ? 0.08 : -0.08); r['elbow' + s].rotation.set(0, 0, 0); r['wrist' + s].rotation.set(0, 0, 0); }
}
// pose: 'stand' | 'walk' | 'sit' (a stool or a chair; extra.seatH) | 'bench' (the piano bench)
function pose(r, kind, x, z, heading, extra = {}) {
  resetPose(r);
  r.root.visible = true;
  r.root.position.set(x, 0, z);
  r.root.rotation.y = heading;
  const seatH = extra.seatH ?? 0.8;
  if (kind === 'walk') {
    r.legL.rotation.x = -0.35; r.legR.rotation.x = 0.3; r.kneeR.rotation.x = 0.35;
    r.shoulderL.rotation.x = 0.3; r.shoulderR.rotation.x = -0.3; r.spine.rotation.x = 0.06;
  } else if (kind === 'sit') {
    r.hips.position.y = seatH;
    r.legL.rotation.set(-1.35, 0, 0.06); r.legR.rotation.set(-1.35, 0, -0.06);
    r.kneeL.rotation.x = r.kneeR.rotation.x = 1.05;
    r.spine.rotation.x = 0.1;
    for (const s of ['L', 'R']) { r['shoulder' + s].rotation.x = -0.7; r['elbow' + s].rotation.x = -0.95; }
  } else if (kind === 'bench') {                                      // the pianist at the keys, facing west
    r.hips.position.y = 0.5;
    r.legL.rotation.set(-1.25, 0, 0.08); r.legR.rotation.set(-1.25, 0, -0.08);
    r.kneeL.rotation.x = r.kneeR.rotation.x = 1.15;
    r.spine.rotation.x = 0.17;
    r.shoulderL.rotation.x = -0.95; r.elbowL.rotation.x = -0.55;
    r.shoulderR.rotation.x = -0.9; r.elbowR.rotation.x = -0.6;
    r.head.rotation.x = 0.2;
  }
  if (extra.armOut) { r.shoulderR.rotation.x = -1.35; r.elbowR.rotation.x = -0.1; }
  if (extra.turnHead) r.neck.rotation.y = extra.turnHead;
}

// ---------------------------------------------------------------- state of the room
function setState(s) {
  setClock(...(s.clock || [9, 58]));
  for (const k of ['gin', 'lighter', 'phone', 'umbrella', 'ashtrays']) if (P[k]) P[k].visible = (s.props || []).includes(k);
  P.umbrella.position.set(7.3, 0, -5.16); P.umbrella.rotation.set(-0.3, 0, 0.1);   // leaning on the counter (its home)
  for (const r of Object.values(CAST)) r.root.visible = false;
}
const EMPTY_NIGHT = { clock: [9, 58], props: ['umbrella', 'ashtrays'] };       // scene 66's room before anyone comes in
const EMPTY_DAY = { clock: [9, 58], props: ['umbrella', 'ashtrays'] };

// ---------------------------------------------------------------- cameras
const lensFov = (mm) => 2 * Math.atan(10.125 / mm) * 180 / Math.PI;   // 36 x 20.25 mm (16:9) frame
const cam = new THREE.PerspectiveCamera(lensFov(24), W / H, 0.03, 90);
const CAMS = [
  { id: 'V1', name: 'in', mm: 18, pos: [7.85, 1.55, -1.15], target: [3.4, 1.05, -5.5],
    what: 'IN: from the entrance opening, looking north-west. Windows and the piano LEFT; the bar with the mirror, clock and bottles RIGHT.' },
  { id: 'V2', name: 'bar', mm: 26, pos: [3.4, 1.42, -2.2], target: [4.0, 0.95, -6.4],
    what: "THE BAR straight on (the film's 233/69 view): counter and stools, the mirror, the clock above, the bottles." },
  { id: 'V3', name: 'piano', mm: 20, pos: [4.6, 1.55, -2.5], target: [0.7, 0.95, -5.45],
    what: 'THE PIANO corner: the upright at the rain window, its bench to the east, the curtain, the green chairs.' },
  { id: 'V4', name: 'doors', mm: 20, pos: [7.3, 1.5, -1.8], target: [10.45, 1.15, -3.6],
    what: 'THE STREET DOORS: looking east through the brass-glass partition at the marble foyer and the east doors with the rain on them.' },
  { id: 'V5', name: 'lobby', mm: 20, pos: [9.75, 1.5, -3.3], target: [3.2, 1.05, -4.7],
    what: 'FROM THE FOYER, through the partition glass: the lounge, the bar, the piano (Vera walks this way in).' },
  { id: 'V6', name: 'serving', mm: 20, pos: [7.1, 1.5, -6.32], target: [2.0, 1.0, -5.5],
    what: 'BEHIND THE COUNTER, the bartender\u2019s side, looking west along the aisle: bottles RIGHT, counter LEFT, mirror ahead.' },
  { id: 'V7', name: 'wide', mm: 16, pos: [5.5, 1.55, -1.05], target: [2.9, 1.1, -5.7],
    what: 'THE WIDE (75-02): the whole room from the south — chairs and the big lamp in front, piano left, bar right, partition east.' },
  { id: 'V8', name: 'seats', mm: 18, pos: [4.9, 1.45, -5.75], target: [2.0, 0.85, -0.9],
    what: 'ACROSS THE SEATING from the bar: the armchairs, table lamps, the console on the south wall, the opening to the foyer right.' },
];
const OVER = { pos: [14.5, 9.5, 4.5], target: [4.4, 0, -3.2], mm: 20 };
function aimCam(c) {
  cam.up.set(0, 1, 0);
  cam.fov = lensFov(c.mm); cam.position.set(...c.pos); cam.lookAt(...c.target); cam.updateProjectionMatrix();
}
// every camera at night, then by day
const STILLS = [];
for (const light of ['night', 'day']) for (const c of CAMS) STILLS.push({ name: `${c.id}-${c.name}-${light}`, cam: c, light });

// ---------------------------------------------------------------- the plan (top-down, north UP)
const PLAN = { x0: -1.0, x1: 11.6, z0: -7.8, z1: 1.2 };
const ortho = new THREE.OrthographicCamera(-1, 1, 1, -1, 0.1, 60);
function aimPlan() {
  const wx = PLAN.x1 - PLAN.x0, wz = PLAN.z1 - PLAN.z0;
  const s = Math.max(wx / (W / H), wz);
  ortho.left = -s * (W / H) / 2; ortho.right = s * (W / H) / 2; ortho.top = s / 2; ortho.bottom = -s / 2;
  ortho.position.set((PLAN.x0 + PLAN.x1) / 2, 24, (PLAN.z0 + PLAN.z1) / 2);
  ortho.up.set(0, 0, -1);                                           // north (-z) UP
  ortho.lookAt((PLAN.x0 + PLAN.x1) / 2, 0, (PLAN.z0 + PLAN.z1) / 2);
  ortho.updateProjectionMatrix();
}

// ---------------------------------------------------------------- blocking: the sequences, top-down
// Positions in metres; heading = the way the figure faces (atan2 of dx, dz). Paths are drawn on the sheet
// from BLOCKS[i].paths; notes are short labels next to points.
const HD = { N: Math.PI, S: 0, E: Math.PI / 2, W: -Math.PI / 2 };
const head = (a, b) => Math.atan2(b[0] - a[0], b[1] - a[1]);
const VERAS_STOOL = [3.35, STOOL_Z];
const BLOCKS = [
  { id: 's66', title: 'Scene 66 — 9:58: Vera comes in shaking the rain, the room looks up, she takes stool 2',
    state: { clock: [9, 58], props: ['umbrella', 'ashtrays', 'gin'] },
    figures: [
      ['vera', 'sit', VERAS_STOOL[0], VERAS_STOOL[1], -0.45, { turnHead: 0.35 }],
      ['bartender', 'stand', 6.3, -6.3, HD.S],
      ['pianist', 'bench', 1.24, -5.25, HD.W],
      ['patron', 'sit', 6.85, -3.2, HD.E, { seatH: 0.56, turnHead: -0.5 }],
      ['patronF', 'sit', 7.95, -3.2, HD.W, { seatH: 0.52, turnHead: 0.6 }],
    ],
    paths: [
      { who: 'vera', color: '#ffd166', pts: [[9.7, -3.3], [8.1, -1.15], [6.0, -2.1], [4.3, -3.5], [3.35, -4.5]],
        label: '1 Vera in through the street doors with the blue umbrella; the couple by the entrance turn' },
      { who: 'vera', color: '#ffd166', pts: [[3.35, -4.5], [3.35, -4.85]], label: '2 she sits at stool 2, facing the room', dashed: true },
      { who: 'bartender', color: '#e0e0e0', pts: [[6.3, -6.3], [5.4, -6.3]], label: 'he nods at her from the east end', dashed: true },
    ],
    notes: [[9.7, -3.3, 'the street doors'], [7.6, -4.6, 'the umbrella leans here'], [1.24, -5.25, 'the pianist, standards to almost no one'],
      [3.9, -2.6, 'the clock reads 9:58'], [3.66, -5.45, 'her gin and tonic'], [7.4, -2.6, 'the seating to her right as she enters']],
  },
  { id: 's72', title: 'Scene 72 — 11:52: the gin untouched, the phone, the lighter; \u201cAnother?\u201d',
    state: { clock: [11, 52], props: ['umbrella', 'ashtrays', 'gin', 'lighter', 'phone'] },
    figures: [
      ['vera', 'sit', VERAS_STOOL[0], VERAS_STOOL[1], -0.45, { turnHead: 0.6 }],
      ['bartender', 'stand', 6.3, -6.3, HD.S],
      ['pianist', 'bench', 1.24, -5.25, HD.W],
    ],
    paths: [
      { who: 'bartender', color: '#e0e0e0', pts: [[6.3, -6.3], [4.7, -6.3]], label: '\u201cAnother?\u201d — he slides down the aisle', dashed: true },
      { who: 'vera', color: '#ffd166', pts: [[3.35, -4.85], [3.5, -4.75]], label: 'she shakes her head, eyes on the door', dashed: true },
    ],
    notes: [[3.66, -5.45, 'the ice has melted, the lime sunk'], [3.95, -5.44, 'the old steel lighter, open, shut'],
      [3.9, -2.6, 'the clock reads 11:52'], [9.7, -3.3, 'she keeps looking at the doors']],
  },
  { id: 'song', title: 'Song — after the call: she does not move, the piano plays on; then she goes out into the rain (b1–b6)',
    state: { clock: [0, 15], props: ['umbrella', 'ashtrays', 'gin'] },
    figures: [
      ['vera', 'walk', 9.5, -3.3, HD.E],
      ['pianist', 'bench', 1.24, -5.25, HD.W],
    ],
    paths: [
      { who: 'vera', color: '#ffd166', pts: [[3.35, -4.85], [4.6, -3.3], [7.0, -1.9], [8.5, -2.4], [9.5, -3.3]],
        label: 'the lighter goes in her bag; she crosses the lounge and is gone into the rain' },
    ],
    notes: [[3.9, -2.6, 'the clock after midnight'], [7.6, -4.6, 'the umbrella stays, leaning on the stool']],
  },
  { id: 'empty', title: 'After — the lounge empty, the blue umbrella still leans on the stool (song b35)',
    state: { clock: [0, 40], props: ['umbrella', 'ashtrays'] },
    figures: [],
    paths: [],
    notes: [[7.6, -4.6, 'the umbrella still leans here'], [3.35, -4.85, 'stool 2, empty'],
      [1.24, -5.25, 'the piano, no one at it'], [9.7, -3.3, 'the doors, the rain outside']],
  },
];
function placeBlock(b) {
  setState(b.state);
  for (const [who, kind, x, z, hd, extra] of b.figures) pose(CAST[who], kind, x, z, hd, extra || {});
}

// ---------------------------------------------------------------- shots: a set camera with the cast in place
const SHOTS = [
  { id: 's66-in', title: 'Scene 66: Vera just inside the street doors, shaking the rain off the blue umbrella',
    cam: { pos: [7.7, 1.48, -4.6], target: [9.9, 1.28, -3.3], mm: 26 }, light: 'night',
    state: { clock: [9, 58], props: ['umbrella', 'ashtrays'] },
    figures: [['vera', 'stand', 9.7, -3.3, HD.W, { armOut: true }], ['patron', 'sit', 6.85, -3.2, HD.E, { seatH: 0.56, turnHead: -0.4 }],
      ['patronF', 'sit', 7.95, -3.2, HD.W, { seatH: 0.52, turnHead: 0.6 }]] },
  { id: 's66-seats', title: 'Scene 66 (the 492 layout): Vera at the doors, the seating area to her right with the couple and the lamps',
    cam: { pos: [7.7, 1.5, -0.75], target: [10.0, 1.3, -4.9], mm: 22 }, light: 'night',
    state: { clock: [9, 58], props: ['umbrella', 'ashtrays'] },
    figures: [['vera', 'stand', 9.7, -3.3, HD.W, { armOut: true }],
      ['patron', 'sit', 6.85, -3.2, HD.E, { seatH: 0.56, turnHead: -0.4 }],
      ['patronF', 'sit', 7.95, -3.2, HD.W, { seatH: 0.52, turnHead: 0.6 }]] },
  { id: 's72-waits', title: 'Scene 72 (the 233 layout): Vera at the bar with the gin, the bartender behind her, the pianist in the corner',
    cam: 'V2', light: 'night',
    state: { clock: [11, 52], props: ['umbrella', 'ashtrays', 'gin', 'lighter'] },
    figures: [['vera', 'sit', VERAS_STOOL[0], VERAS_STOOL[1], -0.45], ['bartender', 'stand', 6.3, -6.3, HD.S],
      ['pianist', 'bench', 1.24, -5.25, HD.W]] },
  { id: 's72-phone', title: 'Scene 72 close: Vera at the phone, face to the room, bottles and the clock behind her',
    cam: { pos: [2.98, 1.46, -3.05], target: [3.45, 1.42, -4.9], mm: 40 }, light: 'night',
    state: { clock: [11, 52], props: ['umbrella', 'ashtrays', 'gin', 'lighter', 'phone'] },
    figures: [['vera', 'sit', VERAS_STOOL[0], VERAS_STOOL[1], -0.45, { turnHead: 0.2 }],
      ['bartender', 'stand', 6.3, -6.3, HD.S], ['pianist', 'bench', 1.24, -5.25, HD.W]] },
  { id: 'empty', title: 'The empty lounge (75-02 / song b35): the umbrella on stool 2\u2019s side, no one at the piano',
    cam: 'V7', light: 'night',
    state: { clock: [0, 40], props: ['umbrella', 'ashtrays'] },
    figures: [] },
];
function drawShot(s) {
  setLight(s.light);
  setState(s.state);
  for (const [who, kind, x, z, hd, extra] of s.figures) pose(CAST[who], kind, x, z, hd, extra || {});
  if (s.id === 's66-in' || s.id === 's66-seats') {                    // the umbrella comes off the counter into her hand
    P.umbrella.visible = true;
    P.umbrella.position.set(9.15, 0.16, -3.3); P.umbrella.rotation.set(0.1, 0, 0.42);
  }
  roof.visible = true; outside.visible = true; rain.visible = true; tall.visible = true;
  const c = typeof s.cam === 'string' ? CAMS.find((v) => v.id === s.cam) : s.cam;
  aimCam(c);
  renderer.render(scene, cam);
  current = { kind: 'shot', name: s.id, light: s.light, cam: c, camera: cam };
}

// ---------------------------------------------------------------- jobs
let shot = 'stills';
const LABELLED = [];
const ANCHORS = {
  'rain windows (west)': [RX0, 1.5, -3.4], 'curtain': [0.14, 1.4, -5.6], 'piano': [0.5, 1.0, -5.25],
  'piano bench': [1.24, 0.5, -5.25], 'brass mirror': [2.4, 1.8, -6.55], 'clock above the bar': [3.9, 2.15, -6.4],
  'back bar: bottles': [6.1, 1.8, -6.85], 'counter': [4.6, C.y, -5.6], 'foot rail': [4.6, 0.18, -5.13],
  'stool 1': [STOOLS[0], 0.78, STOOL_Z], "Vera's stool": [STOOLS[1], 0.78, STOOL_Z],
  'blue umbrella': [7.3, 0.5, -5.16], 'armchair (window)': [1.15, 0.5, -4.15], 'big lamp': [4.2, 1.2, -1.52],
  'round table': [1.92, 0.73, -2.57], 'ottoman': [4.75, 0.4, -1.02], 'console (south wall)': [7.35, 0.8, -0.4],
  'partition (brass)': [PART, 1.4, -3.6], 'entrance opening': [PART, 1.4, -0.7],
  'street doors (east)': [FX1, 1.3, -3.3], 'foyer (marble)': [9.5, 0.02, -3.3], 'foyer lilies': [9.6, 1.0, -0.45],
  'palm': [0.62, 1.2, -3.5],
  'seating by the entrance': [7.4, 0.7, -3.2], 'tall lamp (entry)': [8.08, 1.2, -1.75],
  'waiting chair (foyer)': [9.55, 0.5, -5.15],
};
function project(p, c) {
  const v = new THREE.Vector3(...p).project(c);
  return [Math.round((v.x + 1) / 2 * W), Math.round((1 - v.y) / 2 * H), v.z < 1 && v.z > -1];
}
let current = null;
function drawStill(i) {
  const s = STILLS[i];
  setLight(s.light);
  setState(s.light === 'night' ? EMPTY_NIGHT : EMPTY_DAY);
  roof.visible = true; outside.visible = true; rain.visible = true; tall.visible = true;
  aimCam(s.cam);
  renderer.render(scene, cam);
  current = { kind: 'still', i, name: s.name, light: s.light, cam: s.cam, camera: cam };
}
function drawPlan(light = 'plan', block = null) {
  setLight(light);
  if (block) placeBlock(block); else setState(EMPTY_NIGHT);
  roof.visible = false; rain.visible = false; outside.visible = false; tall.visible = false;
  aimPlan();
  renderer.render(scene, ortho);
  current = { kind: block ? 'block' : 'plan', block, camera: ortho };
}
function drawOver(light) {
  setLight(light);
  setState(light === 'day' ? EMPTY_DAY : EMPTY_NIGHT);
  roof.visible = false; rain.visible = false; outside.visible = true; tall.visible = false;
  aimCam(OVER);
  renderer.render(scene, cam);
  current = { kind: 'over', light, camera: cam };
}

// labels drawn on the plan and block frames (anchors, cameras, notes, figures, paths)
function composite(meta) {
  const out = document.createElement('canvas'); out.width = W; out.height = H;
  const g = out.getContext('2d');
  g.drawImage(renderer.domElement, 0, 0);
  const tag = (x, y, text, color, align = 'left') => {
    g.font = 'bold 13px system-ui, sans-serif'; g.textAlign = align; g.textBaseline = 'middle';
    g.lineWidth = 3.5; g.strokeStyle = 'rgba(8,9,11,0.85)'; g.strokeText(text, x, y);
    g.fillStyle = color; g.fillText(text, x, y);
  };
  let ai = 0;
  for (const [k, p] of Object.entries(meta.anchors)) {
    if (!p[2]) continue;
    const dy = ai++ % 2 ? 14 : -9;                                    // stagger neighbours so labels do not stack
    g.fillStyle = '#f2c666'; g.beginPath(); g.arc(p[0], p[1], 3, 0, 7); g.fill();
    tag(p[0] + 6, p[1] + dy, k, '#f2c666');
  }
  if (meta.kind === 'plan') {
    for (const c of meta.cams) {
      if (!c.pos[2]) continue;
      tag(c.pos[0] + 6, c.pos[1] + 10, c.id, '#76d6ea');
      g.strokeStyle = 'rgba(118,214,234,0.8)'; g.lineWidth = 1.5;
      g.beginPath(); g.moveTo(c.pos[0], c.pos[1]); g.lineTo(c.target[0], c.target[1]); g.stroke();
    }
    // north arrow + scale bar
    tag(W - 74, 34, 'N', '#eb5c52', 'center');
    g.strokeStyle = '#eb5c52'; g.lineWidth = 3; g.beginPath(); g.moveTo(W - 74, 64); g.lineTo(W - 74, 42);
    g.moveTo(W - 80, 50); g.lineTo(W - 74, 42); g.lineTo(W - 68, 50); g.stroke();
    const m = meta.pxPerM || 60;
    g.strokeStyle = '#eae8e0'; g.lineWidth = 3; g.beginPath(); g.moveTo(30, H - 26); g.lineTo(30 + m, H - 26); g.stroke();
    tag(30, H - 42, '1 m', '#eae8e0');
  }
  if (meta.block) {
    for (const p of meta.block.paths) {
      if (!p.px || p.px.length < 2) continue;
      g.strokeStyle = p.color; g.lineWidth = 2.5; g.setLineDash(p.dashed ? [6, 5] : []);
      g.beginPath(); p.px.forEach(([x, y], i) => (i ? g.lineTo(x, y) : g.moveTo(x, y))); g.stroke();
      g.setLineDash([]);
      const a = p.px[0];
      if (a[2] !== false) tag(a[0] + 6, a[1] - 10, p.label, p.color);
    }
    meta.block.notes.forEach((n, i) => tag(n.px[0] + 6, n.px[1] + (i % 2 ? 26 : 10), n.text, '#eae8e0'));
    for (const f of meta.block.figures) {
      if (!f.px[2]) continue;
      g.fillStyle = '#76d6ea'; g.beginPath(); g.arc(f.px[0], f.px[1], 4, 0, 7); g.fill();
      tag(f.px[0] + 6, f.px[1] + 12, f.who, '#76d6ea');
    }
    tag(18, 24, meta.block.title, '#f2c666');
  }
  return out.toDataURL('image/png');
}

window.GB = {
  ready: false,
  setShot(name) { shot = name; },
  frame(f) {
    if (shot === 'stills') drawStill(f);
    else if (shot === 'plan') drawPlan('plan');
    else if (shot === 'block') drawPlan('plan', BLOCKS[f]);
    else if (shot === 'over') drawOver(f === 1 ? 'day' : 'night');
    else if (shot === 'shots') drawShot(SHOTS[f]);
    if (shot === 'plan' || shot === 'block') return composite(this.meta());
    return renderer.domElement.toDataURL('image/png');
  },
  meta() {
    const c = current.camera;
    const out = { w: W, h: H, kind: current.kind, anchors: {}, cams: [] };
    for (const [k, p] of Object.entries(ANCHORS)) out.anchors[k] = project(p, c);
    for (const v of CAMS) out.cams.push({ id: v.id, name: v.name, what: v.what, mm: v.mm, pos: project(v.pos, c), target: project(v.target, c), world: { pos: v.pos, target: v.target } });
    if (current.kind === 'still' || current.kind === 'shot') Object.assign(out, { name: current.name, light: current.light, cam: current.cam.id, what: current.cam.what });
    if (current.block) {
      const b = current.block;
      out.block = { id: b.id, title: b.title,
        paths: b.paths.map((p) => ({ ...p, px: p.pts.map(([x, z]) => project([x, 0.02, z], c)) })),
        notes: b.notes.map(([x, z, t]) => ({ text: t, px: project([x, 0.02, z], c) })),
        figures: b.figures.map(([who, kind, x, z]) => ({ who, kind, px: project([x, 0.02, z], c) })) };
    }
    if (current.kind === 'plan' || current.kind === 'block') {
      const a = project([0, 0, 0], c), b2 = project([0, 0, -1], c);
      out.pxPerM = Math.hypot(b2[0] - a[0], b2[1] - a[1]);
      out.room = { corners: [[RX0, RZ1], [RX1, RZ1], [RX1, RZ0], [RX0, RZ0]].map(([x, z]) => project([x, 0, z], c)) };
    }
    return out;
  },
  stills: () => STILLS.map((s, i) => ({ i, name: s.name, what: s.cam.what })),
  blocks: () => BLOCKS.map((b, i) => ({ i, id: b.id, title: b.title })),
  shots: () => SHOTS.map((s, i) => ({ i, id: s.id, title: s.title })),
  info: () => ({ w: W, h: H, stills: STILLS.length, blocks: BLOCKS.length, shots: SHOTS.length, cams: CAMS.map((c) => c.id + ' ' + c.name) }),
  _viewer: { scene, renderer, cam, ortho, CAMS, OVER, BLOCKS, SHOTS, STILLS, setLight, setState, placeBlock, drawShot, aimCam, pose, CAST, lensFov, roof, outside, rain, tall, hemi, fill },
};
setLight('night'); setState(EMPTY_NIGHT);
window.GB.ready = true;
