// Grey-box set: Okada's small bar, Kanda — INT. SMALL BAR, KANDA (scenes 2, 8, 27a, 64, 81).
// Units are metres. x = east, y = up, z = south (north is -z), as in lane.js: the bar's street door is in
// its south wall and faces down the lane (lane.js puts the bar at the lane's north end).
//
// THE MIRROR LAW, kept from the scene 2 sheets (public/film/img/s2_new, s2_new2) and the scene 2 clips in the
// film: looking IN from the street door, the counter, its six stools and the bottle shelves are on the LEFT
// of frame and the rain windows on the RIGHT; looking OUT at the door they swap (windows LEFT, counter RIGHT).
// So the door is in the south wall, the counter and the back bar run along the west wall, the shopfront
// windows along the east wall, and the far (north) end holds the back doorway (noren), the CRT on its high
// shelf, the counter flap, and the gap between the crates and the ice bin where Mara hides (scene 2,
// "Behind the counter, Mara folds herself into the gap between the crates and the ice bin") and where Vera
// crouches (scene 27a). The user settled it on 16 Dec 2026: "mara hides behind bar by the crates. because
// okada says he found clip there" (scene 27a: Okada was in the back moving crates and gave Vera the clip;
// scene 64: "Behind the counter. Like the girl's clip."). Scene 2's clips 04 and 06 stage it by the door: remake them.
//
// Jobs (GB.setShot):
//   'stills' — frame i renders STILLS[i]: the empty bar from one camera, night or day (references for
//              regenerating the bar's pictures; no people, no labels).
//   'plan'   — top-down, north to the RIGHT (so "looking in" reads left to right: counter at the top,
//              windows at the bottom). No labels: the plan sheet's labels are drawn from GB.meta().
//   'block'  — frame i is the i-th scene's blocking (BLOCKS), top-down, with the figures in place.
//   'over'   — frame 0: the whole bar from above the street corner, roof off (night); frame 1: day.
//   'shots'  — frame i renders SHOTS[i]: a set camera with the cast in place (the layout of one of the
//              film's pictures, to remake it), e.g. 's2-waits': the journalist on the far stool.
// Rough on purpose: layout, sizes, light and where things are. Figures have no noses or eyes (the user:
// "we don't need noses and such fine details").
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
// a box given by its two corners (x0..x1, y0..y1, z0..z1), any order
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
function canvasTex(w, h, draw, repeat = null) {
  const c = document.createElement('canvas'); c.width = w; c.height = h;
  draw(c.getContext('2d'), w, h);
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace;
  if (repeat) { t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(...repeat); }
  return t;
}
let seed = 11;
const rnd = () => ((seed = (seed * 16807) % 2147483647) / 2147483647);

// ---------------------------------------------------------------- the room
// Main room x -1.85 .. 1.85 (3.7 m), z -8.0 (north, far end) .. 0 (south, street wall), ceiling 2.55.
const RX0 = -1.85, RX1 = 1.85, RZ0 = -8.0, RZ1 = 0, RH = 2.55, WT = 0.15;
// the back room behind the north wall: x -0.6 .. 1.85, z -10.6 .. -8.15
const BKX0 = -0.6, BKZ0 = -10.6, BKZ1 = RZ0 - WT;
const SD = { x0: 0.55, x1: 1.45, h: 2.0 };          // the street door (south wall), hinged on its west edge
const DB = { x0: 0.45, x1: 1.25, h: 1.95 };         // the back doorway (north wall), with a noren
const WOOD_D = 0x2e2119, WOOD = 0x4a3324, WOOD_L = 0x6b4a32, WALL = 0x3b322b, CEIL = 0x2a221c;

const roof = new THREE.Group(); scene.add(roof);   // ceiling, lamps' cords: hidden from above
const outside = new THREE.Group(); scene.add(outside);
const tall = new THREE.Group(); scene.add(tall);      // neighbours, the passage wall, the storey above: eye-level stills only

const boardsTex = canvasTex(256, 1024, (g, w, h) => {
  g.fillStyle = '#3d2a1d'; g.fillRect(0, 0, w, h);
  for (let i = 0; i < 4; i++) {
    const x = i * 64;
    const shade = 40 + Math.floor(rnd() * 22);
    g.fillStyle = `rgb(${shade + 22},${shade + 6},${shade - 8})`; g.fillRect(x + 1, 0, 62, h);
    for (let k = 0; k < 18; k++) {                                   // grain
      g.strokeStyle = `rgba(20,12,6,${0.15 + rnd() * 0.2})`; g.lineWidth = 1;
      const gx = x + 4 + rnd() * 56; g.beginPath(); g.moveTo(gx, 0); g.lineTo(gx + (rnd() - 0.5) * 6, h); g.stroke();
    }
    g.fillStyle = '#17100a'; g.fillRect(x, 0, 2, h);                 // seam
    let y = rnd() * 300; while (y < h) { g.fillRect(x, y, 64, 2); y += 300 + rnd() * 400; }
  }
}, [3.7 / 0.9, 8 / 3.0]);
const floorMat = new THREE.MeshLambertMaterial({ map: boardsTex });
{
  const f = new THREE.Mesh(new THREE.PlaneGeometry(RX1 - RX0, RZ1 - RZ0), floorMat);
  f.rotation.x = -Math.PI / 2; f.position.set((RX0 + RX1) / 2, 0, (RZ0 + RZ1) / 2); f.receiveShadow = true; scene.add(f);
  const fb = new THREE.Mesh(new THREE.PlaneGeometry(RX1 - BKX0, BKZ1 - BKZ0), mat(0x4a4744));   // back room: concrete
  fb.rotation.x = -Math.PI / 2; fb.position.set((BKX0 + RX1) / 2, 0, (BKZ0 + BKZ1) / 2); fb.receiveShadow = true; scene.add(fb);
}
// ceiling with two beams
slab(RX0 - WT, RX1 + WT, RH, RH + 0.08, RZ0 - WT, RZ1 + WT, CEIL, { parent: roof, cast: true });
for (const z of [-2.7, -5.4]) slab(RX0, RX1, RH - 0.16, RH, z - 0.09, z + 0.09, WOOD_D, { parent: roof });
slab(BKX0 - WT, RX1 + WT, RH, RH + 0.08, BKZ0 - WT, BKZ1, 0x3a3836, { parent: roof });
// a duct along the ceiling over the customer aisle (s2_new2's bar has one)
cyl(0.09, 0.09, RZ1 - RZ0, 1.2, RH - 0.14, (RZ0 + RZ1) / 2, 0x5d5a55, { parent: roof }).rotation.x = Math.PI / 2;

// west wall (behind the back bar) — dark wood
slab(RX0 - WT, RX0, 0, RH, RZ0 - WT, RZ1 + WT, WALL);
// north wall with the back doorway
slab(RX0 - WT, DB.x0, 0, RH, RZ0 - WT, RZ0, WALL);
slab(DB.x1, RX1 + WT, 0, RH, RZ0 - WT, RZ0, WALL);
slab(DB.x0, DB.x1, DB.h, RH, RZ0 - WT, RZ0, WALL);
for (const x of [DB.x0, DB.x1]) slab(x - 0.04, x + 0.04, 0, DB.h + 0.04, RZ0 - WT - 0.01, RZ0 + 0.03, WOOD_D);   // door posts
slab(DB.x0 - 0.04, DB.x1 + 0.04, DB.h, DB.h + 0.06, RZ0 - WT - 0.01, RZ0 + 0.03, WOOD_D);
// the noren: three indigo panels with a pale band at the hem
const noren = new THREE.Group(); scene.add(noren);
for (let i = 0; i < 3; i++) {
  const pw = (DB.x1 - DB.x0 - 0.06) / 3;
  const x = DB.x0 + 0.04 + pw * (i + 0.5);
  slab(x - pw / 2 + 0.008, x + pw / 2 - 0.008, 1.28, DB.h - 0.02, RZ0 - 0.06, RZ0 - 0.05, 0x22314d, { parent: noren });
  slab(x - pw / 2 + 0.008, x + pw / 2 - 0.008, 1.32, 1.36, RZ0 - 0.045, RZ0 - 0.04, 0x8d96a6, { parent: noren });
}
// south (street) wall with the door
slab(RX0 - WT, SD.x0, 0, RH, RZ1, RZ1 + WT, WALL);
slab(SD.x1, RX1 + WT, 0, RH, RZ1, RZ1 + WT, WALL);
slab(SD.x0, SD.x1, SD.h, RH, RZ1, RZ1 + WT, WALL);
for (const x of [SD.x0, SD.x1]) slab(x - 0.04, x + 0.04, 0, SD.h + 0.04, RZ1 - 0.03, RZ1 + WT + 0.01, WOOD_D);
slab(SD.x0 - 0.04, SD.x1 + 0.04, SD.h, SD.h + 0.06, RZ1 - 0.03, RZ1 + WT + 0.01, WOOD_D);

// the street door: wooden, four glass panes in its upper half; a pivot on its west edge (opens inward, north)
const door = new THREE.Group(); door.position.set(SD.x0 + 0.02, 0, RZ1 + 0.05); scene.add(door);
const glassMats = [];                                   // every pane of glass to the outside: night blue / day grey
function glassMat() {
  const m = new THREE.MeshBasicMaterial({ color: 0xffffff, side: THREE.DoubleSide });
  glassMats.push(m); return m;
}
{
  const dw = SD.x1 - SD.x0 - 0.04;
  slab(0, dw, 0, 0.95, -0.025, 0.025, WOOD, { parent: door, cast: true });
  slab(0, dw, SD.h - 0.1, SD.h - 0.02, -0.025, 0.025, WOOD, { parent: door });
  slab(0, 0.08, 0.95, SD.h - 0.1, -0.025, 0.025, WOOD, { parent: door });
  slab(dw - 0.08, dw, 0.95, SD.h - 0.1, -0.025, 0.025, WOOD, { parent: door });
  slab(dw / 2 - 0.02, dw / 2 + 0.02, 0.95, SD.h - 0.1, -0.025, 0.025, WOOD, { parent: door });
  slab(0.08, dw - 0.08, 1.44, 1.48, -0.025, 0.025, WOOD, { parent: door });
  const pane = new THREE.Mesh(new THREE.PlaneGeometry(dw - 0.16, SD.h - 1.05 - 0.1), glassMat());
  pane.position.set(dw / 2, (0.95 + SD.h - 0.1) / 2, 0); door.add(pane);
  cyl(0.012, 0.012, 0.14, dw - 0.12, 1.02, -0.05, 0xb59a5a, { parent: door });       // handle
}

// east wall: the shopfront windows, in three bays between wooden posts
const POSTS = [RZ1, -2.65, -5.35, RZ0];
for (const z of POSTS) slab(RX1 - 0.02, RX1 + WT, 0, RH, z - 0.07, z + 0.07, WOOD_D, { cast: true });
for (let i = 0; i < 3; i++) {
  const za = POSTS[i] - 0.07, zb = POSTS[i + 1] + 0.07;
  slab(RX1, RX1 + WT, 0, 0.75, zb, za, WOOD, { cast: true });           // panel below the glass
  slab(RX1 - 0.12, RX1 + 0.02, 0.73, 0.77, zb, za, WOOD_L);              // sill
  slab(RX1, RX1 + WT, 2.18, RH, zb, za, WOOD, { cast: true });          // transom
  const g = new THREE.Mesh(new THREE.PlaneGeometry(za - zb, 2.18 - 0.77), glassMat());
  g.rotation.y = -Math.PI / 2; g.position.set(RX1 + 0.06, (0.77 + 2.18) / 2, (za + zb) / 2); scene.add(g);
  const zm = (za + zb) / 2;                                              // mullions
  slab(RX1 + 0.03, RX1 + 0.09, 0.77, 2.18, zm - 0.025, zm + 0.025, WOOD_D, { cast: true });
  slab(RX1 + 0.03, RX1 + 0.09, 1.62, 1.66, zb, za, WOOD_D, { cast: true });
}
// coats on hooks on the window posts (the journalist's place has his own raincoat on)
for (const z of [-2.65, -5.35]) {
  box(0.04, 0.04, 0.12, RX1 - 0.06, 1.86, z, 0x8a7b62);
  const coat = box(0.1, 0.92, 0.34, RX1 - 0.1, 1.38, z, 0x5c5a50, { cast: true }); coat.rotation.x = 0.04;
}
// umbrella stand by the door, east side
cyl(0.11, 0.1, 0.48, 1.66, 0.24, -0.32, 0x6d6a64);

// ---------------------------------------------------------------- the back bar (west wall)
const BB = { x0: RX0, x1: -1.43, z0: -6.6, z1: -0.85 };
const bottleGlow = [];                                   // bottle materials: lit amber at night, plain by day
const SHELVES = [1.15, 1.5, 1.85];
{
  // base cabinet on short legs: the gap under it is "under the shelf" (the clip skitters under it)
  slab(BB.x0, BB.x1, 0.12, 0.86, BB.z0, BB.z1, WOOD, { cast: true });
  for (const z of [BB.z0 + 0.05, BB.z1 - 0.05, (BB.z0 + BB.z1) / 2]) slab(BB.x1 - 0.06, BB.x1, 0, 0.12, z - 0.03, z + 0.03, WOOD_D);
  for (let z = BB.z0 + 0.05; z < BB.z1 - 0.1; z += 0.6) slab(BB.x1, BB.x1 + 0.005, 0.18, 0.8, z + 0.02, z + 0.56, WOOD_D);   // doors
  slab(BB.x0, BB.x1 + 0.03, 0.86, 0.9, BB.z0 - 0.02, BB.z1 + 0.02, WOOD_L);   // the ledge
  // shelves, 0.35 apart
  for (const y of SHELVES) slab(BB.x0, BB.x0 + 0.27, y - 0.02, y, BB.z0, BB.z1, WOOD_L, { cast: true });
  for (const z of [BB.z0, BB.z1]) slab(BB.x0, BB.x0 + 0.28, 0.9, 2.08, z - 0.02, z + 0.02, WOOD_D);
  // bottles: a body and a neck; amber, dark amber, green, clear (one InstancedMesh per tone and part)
  const tones = [0xa8641f, 0x6e3a17, 0x3f5a2a, 0xb7b09a];
  const placements = tones.map(() => []);
  for (const y of [0.9, ...SHELVES]) {
    let z = BB.z0 + 0.08;
    while (z < BB.z1 - 0.05) {
      if (y === 0.9 && (z > -4.9 && z < -4.2)) { z += 0.1; continue; }   // room for the radio on the ledge
      const k = rnd() < 0.55 ? 0 : Math.floor(rnd() * tones.length);
      const h = 0.2 + rnd() * 0.1, r = 0.03 + rnd() * 0.012;
      placements[k].push([y === 0.9 ? BB.x0 + 0.14 : BB.x0 + 0.13, y, z, r, h]);
      z += 2 * r + 0.022 + (y === 0.9 ? 0.07 : 0);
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
  // the menu tags: tall wooden plaques with brushed (unreadable) characters, above the top shelf
  const tagTex = canvasTex(64, 256, (g, w, h) => {
    g.fillStyle = '#c7ae82'; g.fillRect(0, 0, w, h);
    g.fillStyle = '#2a1c12';
    for (let y = 18; y < h - 40; y += 34) { g.fillRect(22, y, 20, 6 + rnd() * 6); g.fillRect(28 + (rnd() - 0.5) * 8, y + 8, 6, 16); }
    g.fillRect(16, h - 34, 32, 18);                                  // the price
  });
  const tagMat = new THREE.MeshLambertMaterial({ map: tagTex });
  for (let z = BB.z1 - 0.12; z > -6.3; z -= 0.17) {
    const t = new THREE.Mesh(new THREE.PlaneGeometry(0.11, 0.36), tagMat);
    t.rotation.y = Math.PI / 2; t.position.set(RX0 + 0.012, 2.33, z); scene.add(t);
  }
  // the radio on the ledge
  box(0.18, 0.16, 0.3, BB.x0 + 0.16, 0.98, -4.55, 0x9a9283, { cast: true });
  box(0.005, 0.09, 0.12, BB.x0 + 0.252, 0.99, -4.6, 0x3a3631);
}
// warm strip lights under the shelves (lit at night)
const stripMats = [];
for (const y of [1.5, 1.85, 2.08]) {
  const m = glow(0xffc277); stripMats.push(m);
  slab(BB.x0 + 0.2, BB.x0 + 0.21, y - 0.03, y - 0.022, BB.z0 + 0.05, BB.z1 - 0.05, m);
}

// the CRT television on its high shelf at the far end, angled down the room towards the stools and the door
const TV = { x: -1.5, y: 2.21, z: -7.05 };
slab(RX0, -1.42, 1.97, 2.0, -7.45, -6.65, WOOD_L, { cast: true });
for (const z of [-7.35, -6.75]) { const br = box(0.03, 0.3, 0.03, -1.6, 1.84, z, WOOD_D); br.rotation.z = 0.7; }
const tv = new THREE.Group(); tv.position.set(TV.x, TV.y, TV.z); tv.rotation.set(0.26, 0.95, 0, 'YXZ'); scene.add(tv);
box(0.5, 0.4, 0.44, 0, 0, 0, 0x8a857a, { parent: tv, cast: true });
box(0.36, 0.26, 0.2, 0, 0, -0.26, 0x7a756b, { parent: tv, cast: true });
const tvShowTex = canvasTex(128, 96, (g, w, h) => {              // a late-night variety show: a lit studio, a host
  const grd = g.createLinearGradient(0, 0, 0, h); grd.addColorStop(0, '#5aa6d8'); grd.addColorStop(1, '#2d5e8c');
  g.fillStyle = grd; g.fillRect(0, 0, w, h);
  g.fillStyle = '#e8c35a'; g.fillRect(0, 62, w, 34);
  g.fillStyle = '#f2d9b8'; g.beginPath(); g.arc(64, 38, 11, 0, 7); g.fill();
  g.fillStyle = '#3b3f6a'; g.fillRect(50, 49, 28, 30);
  g.fillStyle = '#ffffff'; g.fillRect(8, 82, 60, 8);
});
const tvScreenOn = new THREE.MeshBasicMaterial({ map: tvShowTex });
const tvScreenOff = new THREE.MeshLambertMaterial({ color: 0x1e2224 });
const tvScreen = new THREE.Mesh(new THREE.PlaneGeometry(0.4, 0.3), tvScreenOn);
tvScreen.position.set(-0.02, 0.0, 0.223); tv.add(tvScreen);

// ---------------------------------------------------------------- the counter (one straight run, west side)
// body x -0.62 .. -0.12 (serving side .. customer face); top x -0.66 .. 0.10 at 1.05 m. South end at z -0.9;
// the FLAP is the section z -6.45 .. -7.15 (hinged on its north edge, folds up and back), with a slatted
// gate below it; north of the flap a short fixed end runs to the north wall.
const C = { bx0: -0.62, bx1: -0.12, tx0: -0.66, tx1: 0.10, y: 1.05, t: 0.055, zS: -0.9, f0: -6.45, f1: -7.15, zN: RZ0 };
const topMat = new THREE.MeshLambertMaterial({ color: WOOD, transparent: true, opacity: 1 });
const topEdgeMat = new THREE.MeshLambertMaterial({ color: WOOD_L, transparent: true, opacity: 1 });
const SERVE = { x0: -1.43, x1: C.bx0 };                              // the serving aisle, behind the counter
function counterRun(zA, zB) {                                          // zA south end, zB north end (zA > zB)
  const zc = (zA + zB) / 2, len = zA - zB;
  slab(C.bx1 - 0.06, C.bx1, 0, C.y - C.t, zB, zA, WOOD, { cast: true });       // the customer-face panel
  slab(C.bx1 - 0.02, C.bx1 + 0.005, 0.0, 0.12, zB, zA, WOOD_D);                  // kick plate
  slab(C.bx0, C.bx1 - 0.06, 0.8, 0.84, zB, zA, WOOD_L);                         // the work ledge (serving side)
  slab(C.bx0, C.bx1 - 0.06, 0, 0.05, zB, zA, WOOD_D);
  slab(C.tx0, C.tx1, C.y - C.t, C.y, zB, zA, topMat, { cast: true });           // the top
  slab(C.tx1 - 0.03, C.tx1, C.y - C.t - 0.03, C.y, zB, zA, topEdgeMat);          // its rounded front edge
  return { zc, len };
}
counterRun(C.zS, C.f0);
counterRun(C.f1, C.zN);
slab(C.tx0, C.tx1, 0, C.y - C.t, C.zS - 0.03, C.zS, WOOD);                       // closed south end
// foot rail on the customer side
cyl(0.018, 0.018, C.zS - C.f0, C.bx1 + 0.1, 0.22, (C.zS + C.f0) / 2, 0xb8a46a, { cast: false }).rotation.x = Math.PI / 2;
// the flap (top) on a pivot at its north edge
const flap = new THREE.Group(); flap.position.set((C.tx0 + C.tx1) / 2, C.y, C.f1); scene.add(flap);
const flapMat = new THREE.MeshLambertMaterial({ color: 0x5a3d29, transparent: true, opacity: 1 });
slab(C.tx0 - (C.tx0 + C.tx1) / 2, C.tx1 - (C.tx0 + C.tx1) / 2, -C.t, 0, 0.005, C.f0 - C.f1 - 0.005, flapMat, { parent: flap, cast: true });
box(0.02, 0.01, 0.12, 0.0, 0.004, 0.05, 0xb8a46a, { parent: flap });             // hinge plate
// the gate under it: a slatted half-gate on the customer face, hinged at its north end, opens west
const gate = new THREE.Group(); gate.position.set(C.bx1 - 0.03, 0, C.f1 + 0.02); scene.add(gate);
{
  const gl = C.f0 - C.f1 - 0.04;
  slab(-0.02, 0.02, 0.22, 0.28, 0, gl, WOOD, { parent: gate, cast: true });
  slab(-0.02, 0.02, 0.88, 0.95, 0, gl, WOOD, { parent: gate, cast: true });
  for (let i = 0; i < 6; i++) { const zz = 0.04 + i * (gl - 0.08) / 5; slab(-0.018, 0.018, 0.28, 0.88, zz - 0.025, zz + 0.025, WOOD, { parent: gate, cast: true }); }
}
// under the counter, serving side: the ice bin (south of the gap), the crates (north of it and in the far corner)
const ICE = { z0: -5.72, z1: -6.42 };
slab(C.bx0 + 0.02, C.bx1 - 0.08, 0, 0.78, ICE.z1, ICE.z0, 0xa9adb0, { cast: true });
slab(C.bx0 + 0.05, C.bx1 - 0.11, 0.7, 0.79, ICE.z1 + 0.03, ICE.z0 - 0.03, 0xe8eef2);   // the ice
function crate(x, y, z, ry = 0, c = 0xc9a03c) {
  const g = new THREE.Group(); g.position.set(x, y, z); g.rotation.y = ry; scene.add(g);
  slab(-0.22, 0.22, 0, 0.3, -0.17, 0.17, c, { parent: g, cast: true });
  for (let i = 0; i < 6; i++) cyl(0.03, 0.03, 0.05, -0.15 + (i % 3) * 0.15, 0.32, -0.08 + Math.floor(i / 3) * 0.16, 0x5a3a1c, { parent: g, seg: 8 });
  return g;
}
const CRATES = [];
// under the fixed end of the counter, two high
for (const [z, k] of [[-7.4, 0], [-7.8, 1]]) for (let j = 0; j < 2; j++) CRATES.push(crate(-0.38, j * 0.31, z, Math.PI / 2, k ? 0xb53a2e : 0xc9a03c));
// the far corner of the serving aisle and against the north wall, three high
for (const [x, z] of [[-1.08, -7.75], [-1.08, -7.35], [-1.6, -7.75], [-1.6, -7.3], [-1.6, -6.85]])
  for (let j = 0; j < (z > -7.0 ? 2 : 3); j++) CRATES.push(crate(x, j * 0.31, z, 0, (j + Math.round(x * 10)) % 2 ? 0xb53a2e : 0xc9a03c));
// the old wooden cash drawer (s64/231-232, s81): weathered hollow wooden box on brass under-counter rails
// with a removable 6-bay dark-metal coin/note tray, yen bills, coins, round metal coin saucer, and the
// cracked cream SHIOHAMA cassette hidden inside (pulled open in s64/s81; peeking slightly ajar at rest)
const DRAWER = { x: -0.44, z: -3.45 };
const drawerWoodTex = canvasTex(256, 256, (g, w, h) => {
  g.fillStyle = '#5c3f28'; g.fillRect(0, 0, w, h);
  for (let i = 0; i < 32; i++) {
    g.fillStyle = `rgba(${50 + rnd() * 48 | 0},${32 + rnd() * 30 | 0},${18 + rnd() * 18 | 0},0.42)`;
    g.fillRect(0, i * 8, w, 6);
  }
  for (let i = 0; i < 120; i++) {
    g.fillStyle = `rgba(22,14,8,${0.08 + rnd() * 0.18})`;
    g.fillRect(rnd() * w, rnd() * h, 14 + rnd() * 36, 1.5);
  }
});
const drawerWoodMat = new THREE.MeshLambertMaterial({ map: drawerWoodTex });
const drawer = new THREE.Group(); drawer.position.set(DRAWER.x, 0.85, DRAWER.z); scene.add(drawer);
// Under-counter brass slide rails (fixed to the underside of the counter top)
for (const rz of [-0.26, 0.26]) slab(C.bx0 - 0.01, C.bx1 - 0.08, 0.975, 0.995, DRAWER.z + rz - 0.012, DRAWER.z + rz + 0.012, 0x9e8348);
{
  const dw = 0.36, dh = 0.125, dl = 0.48, t = 0.016;
  // Hollow open-top wooden box (floor + 4 plank walls)
  slab(-dw / 2, dw / 2, 0, t, -dl / 2, dl / 2, drawerWoodMat, { parent: drawer });
  slab(-dw / 2, -dw / 2 + t, 0, dh, -dl / 2, dl / 2, drawerWoodMat, { parent: drawer, cast: true }); // front (west, faces Okada)
  slab(dw / 2 - t, dw / 2, 0, dh, -dl / 2, dl / 2, drawerWoodMat, { parent: drawer });
  slab(-dw / 2, dw / 2, 0, dh, -dl / 2, -dl / 2 + t, drawerWoodMat, { parent: drawer });
  slab(-dw / 2, dw / 2, 0, dh, dl / 2 - t, dl / 2, drawerWoodMat, { parent: drawer });
  // Brass cup pull handle & keyhole escutcheon on the west face (serving aisle)
  box(0.022, 0.032, 0.085, -dw / 2 - 0.011, dh * 0.56, 0, 0xc2a258, { parent: drawer });
  box(0.010, 0.022, 0.018, -dw / 2 - 0.005, dh * 0.56, 0.11, 0x8f7438, { parent: drawer });
  // Internal wooden divider (separates front coin tray bay from hidden rear/bottom bay)
  slab(-dw / 2 + t, dw / 2 - t, t, dh * 0.62, -0.02, -0.008, 0x472f1c, { parent: drawer });
  // Cracked cream SHIOHAMA cassette resting in the bottom hidden compartment (s64/232, s81)
  const hiddenCass = new THREE.Group(); hiddenCass.position.set(0.02, t + 0.008, -0.14); hiddenCass.rotation.y = 0.24; drawer.add(hiddenCass);
  box(0.10, 0.013, 0.064, 0, 0, 0, 0xd8d2c0, { parent: hiddenCass });
  box(0.072, 0.002, 0.036, 0, 0.007, -0.004, 0xeae5d6, { parent: hiddenCass }); // paper label
  box(0.044, 0.002, 0.014, 0, 0.008, 0.010, 0x262420, { parent: hiddenCass }); // tape window
  // Removable dark-metal 6-compartment coin & bill tray
  const tray = new THREE.Group(); tray.position.set(0, 0.042, 0); drawer.add(tray);
  window.__barTray = tray;
  slab(-0.155, 0.155, 0, 0.008, -0.215, 0.215, 0x3b4042, { parent: tray });
  for (const tz of [-0.215, 0.0, 0.215]) slab(-0.155, 0.155, 0, 0.056, tz - 0.005, tz + 0.005, 0x4a5054, { parent: tray });
  for (const tx of [-0.155, -0.052, 0.052, 0.155]) slab(tx - 0.005, tx + 0.005, 0, 0.056, -0.215, 0.215, 0x4a5054, { parent: tray });
  // Folded yen notes (1,000-yen slate-blue & 10,000-yen ochre) + tiny brass/silver coin stacks
  for (const [bx, col] of [[-0.10, 0x6f8596], [0.0, 0xb89c68], [0.10, 0x7c8e82]]) {
    box(0.078, 0.012, 0.145, bx, 0.014, 0.108, col, { parent: tray });
    box(0.012, 0.014, 0.06, bx, 0.022, 0.125, 0xc2a868, { parent: tray }); // brass bill clip
  }
  for (const [cx, cz, col, ch] of [
    [-0.11, -0.11, 0xc9cdd0, 0.018], [-0.08, -0.14, 0xd4b262, 0.012],
    [0.0, -0.10, 0xc9cdd0, 0.022], [0.02, -0.15, 0xa8643c, 0.014],
    [0.09, -0.12, 0xd4b262, 0.016], [0.11, -0.08, 0xc9cdd0, 0.010],
  ]) cyl(0.014, 0.014, ch, cx, 0.008 + ch / 2, cz, col, { parent: tray, seg: 10 });
}
const drawerLid = new THREE.Group(); drawerLid.position.set(-0.18, 0.125, 0); drawer.add(drawerLid); // kept for legacy compat (open-top under counter)
// Round brushed-steel coin saucer (katorai) beside Okada's spot on the serving lip (s64/231)
cyl(0.068, 0.056, 0.014, -0.46, 0.848, -3.10, 0xa4aab0, { seg: 16 });
cyl(0.054, 0.054, 0.006, -0.46, 0.854, -3.10, 0x7b8288, { seg: 14 });
for (const [dx, dz, col] of [[-0.015, 0.008, 0xd4b262], [0.016, -0.006, 0xc9cdd0]]) cyl(0.012, 0.012, 0.004, -0.46 + dx, 0.859, -3.10 + dz, col, { seg: 10 });

// Compact vintage Showa mechanical cash register / till on the south end of the counter (between beer tap & stool 1)
const TILL = { x: -0.34, y: C.y, z: -1.72 };
const till = new THREE.Group(); till.position.set(TILL.x, TILL.y, TILL.z); till.rotation.y = -Math.PI / 2; scene.add(till); // front faces west toward Okada
{
  const bodyM = mat(0x28322c);                                         // weathered dark Showa hammer-tone green-black enamel
  const brassM = mat(0xb8964c);
  const chromeM = mat(0xbcc2c6);
  // Lower plinth & built-in small cash drawer
  box(0.32, 0.075, 0.34, 0, 0.0375, 0, 0x3b2a1c, { parent: till, cast: true });
  box(0.28, 0.052, 0.014, 0, 0.038, 0.172, 0x4c3624, { parent: till });
  cyl(0.014, 0.014, 0.018, 0, 0.038, 0.184, brassM, { parent: till, seg: 10 }).rotation.x = Math.PI / 2;
  // Stepped cast-metal upper housing
  box(0.30, 0.16, 0.22, 0, 0.155, -0.04, bodyM, { parent: till, cast: true });
  box(0.29, 0.095, 0.14, 0, 0.12, 0.08, bodyM, { parent: till, cast: true });
  // Brass trim strip & angled 4x4 cream/red mechanical key bank facing Okada (+z)
  box(0.31, 0.014, 0.014, 0, 0.078, 0.168, brassM, { parent: till });
  for (let r = 0; r < 4; r++) for (let c = 0; c < 4; c++) {
    const kc = (c === 3 && r === 0) ? 0xb4382c : (r === 3 ? 0xc2a258 : 0xe4dfd0);
    cyl(0.012, 0.012, 0.012, -0.084 + c * 0.056, 0.105 + r * 0.024, 0.132 - r * 0.026, kc, { parent: till, seg: 8 });
  }
  // Raised dual-sided glass price-flag hood reading "0" / "¥0"
  box(0.26, 0.072, 0.095, 0, 0.27, -0.06, bodyM, { parent: till, cast: true });
  box(0.268, 0.012, 0.102, 0, 0.308, -0.06, brassM, { parent: till });
  const flagTex = canvasTex(128, 40, (g, w, h) => {
    g.fillStyle = '#181c1a'; g.fillRect(0, 0, w, h);
    g.fillStyle = '#ece6d4'; g.font = '700 22px "DejaVu Sans", sans-serif'; g.textAlign = 'center'; g.textBaseline = 'middle';
    g.fillText('Y  0  0  0', w / 2, h / 2);
  });
  const flagM = new THREE.MeshBasicMaterial({ map: flagTex });
  const fp1 = new THREE.Mesh(new THREE.PlaneGeometry(0.21, 0.048), flagM); fp1.position.set(0, 0.27, -0.011); till.add(fp1);
  const fp2 = fp1.clone(); fp2.rotation.y = Math.PI; fp2.position.z = -0.109; till.add(fp2);
  // Chrome side crank handle & white receipt paper roll stub
  cyl(0.007, 0.007, 0.045, 0.165, 0.145, -0.02, chromeM, { parent: till, seg: 8 }).rotation.z = Math.PI / 2;
  box(0.012, 0.085, 0.016, 0.186, 0.175, -0.02, chromeM, { parent: till });
  cyl(0.010, 0.010, 0.036, 0.205, 0.212, -0.02, 0x1e1a18, { parent: till, seg: 8 }).rotation.z = Math.PI / 2;
  box(0.052, 0.032, 0.006, -0.105, 0.248, -0.01, 0xebe6d8, { parent: till }); // paper receipt tongue
}
// the sink and a glass rack on the work ledge; the beer tap on the counter at the near end
slab(C.bx0 + 0.04, C.bx1 - 0.1, 0.84, 0.86, -2.35, -2.95, 0xa9adb0);
slab(C.bx0 + 0.04, C.bx1 - 0.1, 0.84, 0.9, -4.6, -5.1, 0x6a6e70);
cyl(0.03, 0.03, 0.34, -0.42, C.y + 0.17, -1.35, 0xc4c7c9);
box(0.1, 0.04, 0.04, -0.37, C.y + 0.3, -1.35, 0xc4c7c9);
// the beer fridge closes the serving aisle at the near end
slab(SERVE.x0 + 0.02, SERVE.x1 - 0.02, 0, 1.75, -0.04, -0.72, 0x8d9092, { cast: true });
const fridgeMat = glow(0xd7e6ea);
slab(SERVE.x0 + 0.08, SERVE.x1 - 0.08, 0.2, 1.65, -0.725, -0.73, fridgeMat);

// ---------------------------------------------------------------- stools, tables, chairs
const STOOL_X = 0.34, STOOLS = [-2.1, -2.82, -3.54, -4.26, -4.98, -5.7];   // stool 1 nearest the door .. 6 the far stool
const stoolGroups = STOOLS.map((z) => {
  const g = new THREE.Group(); g.position.set(STOOL_X, 0, z); scene.add(g);
  cyl(0.2, 0.22, 0.03, 0, 0.015, 0, 0xa8acae, { parent: g });
  cyl(0.03, 0.03, 0.7, 0, 0.37, 0, 0xa8acae, { parent: g });
  const ring = new THREE.Mesh(new THREE.TorusGeometry(0.17, 0.012, 6, 24), mat(0xa8acae));
  ring.rotation.x = Math.PI / 2; ring.position.y = 0.3; g.add(ring);
  cyl(0.19, 0.18, 0.09, 0, 0.74, 0, 0x7d2a22, { parent: g });
  return g;
});
const TABLES = [-1.95, -4.1];                                          // window tables, against the east wall
const TBL = { x: 1.55, w: 0.55, d: 0.62, y: 0.72 };
for (const z of TABLES) {
  slab(TBL.x - TBL.w / 2, TBL.x + TBL.w / 2, TBL.y - 0.03, TBL.y, z - TBL.d / 2, z + TBL.d / 2, WOOD_L, { cast: true });
  cyl(0.035, 0.035, TBL.y - 0.03, TBL.x, (TBL.y - 0.03) / 2, z, 0x3a3836);
  cyl(0.2, 0.22, 0.03, TBL.x, 0.015, z, 0x3a3836);
}
function chair() {
  const g = new THREE.Group(); scene.add(g);
  slab(-0.19, 0.19, 0.44, 0.48, -0.19, 0.19, WOOD, { parent: g, cast: true });
  slab(-0.19, 0.19, 0.48, 0.86, -0.2, -0.17, WOOD, { parent: g, cast: true });
  for (const sx of [-0.17, 0.17]) for (const sz of [-0.17, 0.17]) slab(sx - 0.015, sx + 0.015, 0, 0.44, sz - 0.015, sz + 0.015, WOOD_D, { parent: g });
  return g;
}
const CHAIRS = [];
for (const z of TABLES) for (const s of [-1, 1]) CHAIRS.push({ g: chair(), z, s });
function placeChairs(up) {
  for (const c of CHAIRS) {
    if (!up) { c.g.position.set(TBL.x - 0.02, 0, c.z + c.s * 0.5); c.g.rotation.set(0, c.s > 0 ? Math.PI : 0, 0); }
    else {                                                            // upside down on the table, the back over its end
      c.g.position.set(TBL.x, TBL.y + 0.48 + (c.s > 0 ? 0.05 : 0), c.z + c.s * 0.125);
      c.g.rotation.set(Math.PI, c.s > 0 ? 0 : Math.PI, 0);
    }
  }
}
// the new rubber mat where the journalist fell (scene 8 on)
const mat0 = slab(0.2, 1.6, 0.006, 0.014, -7.15, -5.55, 0x1d1f20);

// ---------------------------------------------------------------- lamps
const pendants = [];
for (const z of [-2.0, -3.9, -5.8]) {
  const g = new THREE.Group(); g.position.set(-0.28, 2.06, z); roof.add(g);
  cyl(0.004, 0.004, RH - 2.2, 0, (RH - 2.06) / 2 + 0.07, 0, 0x111111, { parent: g, cast: false });
  const shade = new THREE.Mesh(new THREE.ConeGeometry(0.17, 0.15, 18, 1, true), mat(0x3b3a36, { side: THREE.DoubleSide }));
  shade.position.y = 0.0; g.add(shade);
  const bulbM = glow(0xffe0a8);
  const bulb = new THREE.Mesh(new THREE.SphereGeometry(0.04, 12, 8), bulbM); bulb.position.y = -0.06; g.add(bulb);
  pendants.push({ g, bulbM });
}

// ---------------------------------------------------------------- the back room
{
  slab(BKX0 - WT, BKX0, 0, RH, BKZ0 - WT, BKZ1, 0x55524e);
  slab(BKX0 - WT, RX1 + WT, 0, RH, BKZ0 - WT, BKZ0, 0x55524e);
  slab(RX1, RX1 + WT, 0, RH, BKZ0 - WT, BKZ1, 0x55524e);
  // the steel back door to the rear alley
  slab(0.5, 1.35, 0, 2.0, BKZ0 + 0.0, BKZ0 + 0.04, 0x6d7276);
  // crates stacked along the west wall and in the corner; a steel shelf of stock on the east wall; a sink
  for (const [x, z, n] of [[-0.3, -8.7, 4], [-0.3, -9.1, 4], [-0.3, -9.5, 3], [-0.3, -9.9, 4], [0.15, -10.3, 3]])
    for (let j = 0; j < n; j++) CRATES.push(crate(x, j * 0.31, z, Math.PI / 2, (j + Math.round(z * 10)) % 2 ? 0xb53a2e : 0xc9a03c));
  slab(1.45, 1.85, 0, 1.9, -9.9, -8.5, 0x8d9092, { cast: true });
  for (const y of [0.45, 0.95, 1.45]) slab(1.45, 1.85, y, y + 0.03, -9.9, -8.5, 0x6a6e70);
  slab(1.3, 1.85, 0.8, 0.86, -10.5, -10.0, 0xa9adb0);
}
const backBulbM = glow(0xffe0a8);
{ const b = new THREE.Mesh(new THREE.SphereGeometry(0.05, 12, 8), backBulbM); b.position.set(0.7, 2.25, -9.4); roof.add(b); }

// ---------------------------------------------------------------- outside: the side passage (east) and the lane (south)
const wetM = new THREE.MeshLambertMaterial({ color: 0x2d3338 });
{
  const g = new THREE.Mesh(new THREE.PlaneGeometry(30, 30), wetM);
  g.rotation.x = -Math.PI / 2; g.position.set(0, -0.02, 0); outside.add(g);
}
// outer skin of the bar (seen from the street), the passage's far wall, the houses across the lane
const farWallM = new THREE.MeshLambertMaterial({ color: 0x4a4e52 });
slab(RX0 - WT, RX1 + WT, RH + 0.08, 6.2, BKZ0 - WT, RZ1 + WT, 0x45403a, { parent: tall, cast: true });   // the storey above
slab(-7.5, RX0 - WT, 0, 6.8, -12, RZ1 + WT, 0x3f4246, { parent: tall });                              // the neighbour, west
slab(4.2, 4.5, 0, 6, -12, 3.5, farWallM, { parent: tall });
slab(-6, 6, 0, 6, 7.0, 7.3, farWallM, { parent: tall });
slab(-6, 6, 0.0, 2.6, 6.95, 7.0, 0x5d6064, { parent: tall });        // shutters across the lane
const signM = glow(0xffb45c);
slab(SD.x0 - 0.5, SD.x1 + 0.5, 2.25, 2.75, RZ1 + WT + 0.02, RZ1 + WT + 0.1, signM, { parent: outside });   // the amber sign
const passageSignM = glow(0xd2584a), passageWinM = glow(0xffd9a0);
slab(4.18, 4.2, 1.6, 2.4, -4.6, -3.9, passageSignM, { parent: tall });    // a small red sign across the passage
slab(4.18, 4.2, 3.2, 4.2, -2.2, -1.2, passageWinM, { parent: tall });     // a lit window up there
const lanternM = glow(0xd8402e);
cyl(0.15, 0.15, 0.42, SD.x1 + 0.28, 2.05, RZ1 + WT + 0.22, lanternM, { parent: outside });
const laneLamp = new THREE.PointLight(0xbcd2ff, 0, 0, 2); laneLamp.position.set(2.8, 3.6, 3.4); scene.add(laneLamp);
// the noren outside the street door
const outNoren = new THREE.Group(); outside.add(outNoren);
for (let i = 0; i < 2; i++) slab(SD.x0 + 0.02 + i * 0.44, SD.x0 + 0.44 + i * 0.44, 1.55, 2.0, RZ1 + WT + 0.05, RZ1 + WT + 0.06, 0x22314d, { parent: outNoren });
// rain: streaks in the passage and the lane (night and day — it rains in every bar scene but 64's is unsaid)
const rain = new THREE.Group(); scene.add(rain);
{
  const pts = [];
  for (let i = 0; i < 900; i++) {
    let x, z;
    if (i % 2) { x = 1.95 + rnd() * 2.2; z = -11 + rnd() * 14; } else { x = -5 + rnd() * 10; z = 0.25 + rnd() * 6.6; }
    const y = rnd() * 4.5, l = 0.25 + rnd() * 0.3;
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
const glassNight = glassTex(['#1d3a58', '#0f2236'], 'rgba(150,190,225,A)');
const glassDay = glassTex(['#b4bec7', '#97a3ad'], 'rgba(236,241,245,A)');

// ---------------------------------------------------------------- props
const props = new THREE.Group(); scene.add(props);
const P = {};
// the journalist's notebook (brown leather), pen and flat beer, in front of the far stool
P.notebook = slab(-0.02, 0.2, C.y, C.y + 0.02, -5.82, -5.58, 0x5b3622, { parent: props, cast: true });
P.beer = cyl(0.035, 0.032, 0.12, -0.06, C.y + 0.06, -5.95, mat(0xd6a548, { transparent: true, opacity: 0.85 }), { parent: props });
// Vera's blue umbrella, left leaning against stool 1 (scene 8)
P.umbrella = new THREE.Group(); props.add(P.umbrella);
cyl(0.02, 0.06, 0.8, 0, 0.42, 0, 0x6fa8d6, { parent: P.umbrella });
cyl(0.011, 0.011, 0.16, 0, 0.88, 0, 0x8a6242, { parent: P.umbrella, seg: 8 });
P.umbrella.position.set(STOOL_X + 0.23, 0.0, STOOLS[0] + 0.05); P.umbrella.rotation.set(0, 0, 0.22);
// the journalist's card on the counter (27a), the cassette (64, 81), two small glasses (81)
P.card = slab(-0.25, -0.16, C.y, C.y + 0.004, -6.1, -6.05, 0xf0efe9, { parent: props });
P.cassette = slab(-0.3, -0.2, C.y, C.y + 0.018, -3.55, -3.49, 0xd9d4c4, { parent: props, cast: true });
P.glasses = new THREE.Group(); props.add(P.glasses);
for (const z of [-3.35, -3.6]) cyl(0.025, 0.022, 0.06, -0.05, C.y + 0.03, z, mat(0xd8c47a, { transparent: true, opacity: 0.8 }), { parent: P.glasses });
P.stoolOver = null;                                    // set by state: the far stool knocked over (scene 2 after the shots)

// ---------------------------------------------------------------- figures (as in s6.js, more kinds)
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
    add(new THREE.BoxGeometry(0.1, 0.06, 0.25), kind === 'mara' ? 0xe9e6dc : 0x2e2a28, knee, 0, -shinLen + 0.03, 0.055);
  }
  r.spine = new THREE.Group(); r.hips.add(r.spine);
  const torso = add(new THREE.CylinderGeometry(0.19, 0.17, torsoLen, 16), coat, r.spine, 0, torsoLen / 2, 0);
  torso.scale.z = 0.62;
  const skirtLen = ['vera', 'journalist', 'man', 'jack'].includes(kind) ? 0.42 : 0.12;   // coats to the knee
  const skirt = add(new THREE.CylinderGeometry(0.17, 0.21, skirtLen, 16), coat, r.spine, 0, -skirtLen / 2 + 0.02, 0);
  skirt.scale.z = 0.72;
  add(new THREE.BoxGeometry(0.14, torsoLen * 0.86, 0.04), shirt, r.spine, 0, torsoLen * 0.52, 0.098);
  if (kind === 'okada') {                                            // navy apron from chest to knee
    add(new THREE.BoxGeometry(0.3, torsoLen * 0.7, 0.03), 0x1f2a44, r.spine, 0, torsoLen * 0.38, 0.11);
    add(new THREE.BoxGeometry(0.34, 0.42, 0.03), 0x1f2a44, r.spine, 0, -0.2, 0.12);
  }
  for (const [k, s] of [['L', 1], ['R', -1]]) {
    const sh = new THREE.Group(); sh.position.set(s * 0.215, torsoLen - 0.045, 0); r.spine.add(sh);
    add(new THREE.SphereGeometry(0.06, 12, 8), coat, sh);
    add(new THREE.CapsuleGeometry(0.052, 0.2, 4, 10), coat, sh, 0, -0.15, 0);
    const el = new THREE.Group(); el.position.y = -0.29; sh.add(el);
    add(new THREE.CapsuleGeometry(0.046, 0.18, 4, 10), coat, el, 0, -0.13, 0);
    const wr = new THREE.Group(); wr.position.y = -0.255; el.add(wr);
    add(new THREE.BoxGeometry(0.085, 0.13, 0.03), kind === 'man' ? 0x15161a : skin, wr, 0, -0.065, 0);
    r['shoulder' + k] = sh; r['elbow' + k] = el; r['wrist' + k] = wr;
  }
  r.neck = new THREE.Group(); r.neck.position.y = torsoLen; r.spine.add(r.neck);
  add(new THREE.CylinderGeometry(0.05, 0.056, 0.06, 12), kind === 'man' ? 0x1b1c1f : skin, r.neck, 0, 0.02, 0);
  r.head = new THREE.Group(); r.head.position.y = 0.025; r.neck.add(r.head);
  if (kind === 'man') {                                              // balaclava, an eye slit
    add(new THREE.SphereGeometry(0.118, 24, 18), 0x1b1c1f, r.head, 0, 0.118, 0);
    add(new THREE.BoxGeometry(0.11, 0.026, 0.04), 0x8d9095, r.head, 0, 0.142, 0.1);
    return r;
  }
  add(new THREE.SphereGeometry(0.115, 24, 18), skin, r.head, 0, 0.118, 0);
  const face = add(new THREE.SphereGeometry(0.08, 16, 10), 0x9c8371, r.head, 0, 0.11, 0.075);   // which way the face points
  face.scale.set(1, 1.05, 0.5);
  if (kind === 'vera') {                                             // blonde bob with a fringe
    const top = add(new THREE.SphereGeometry(0.131, 24, 14), hair, r.head, 0, 0.132, -0.028); top.scale.set(1, 0.95, 1.02);
    const back = add(new THREE.SphereGeometry(0.128, 20, 14), hair, r.head, 0, 0.035, -0.045); back.scale.set(1.0, 1.5, 0.72);
    const fringe = add(new THREE.SphereGeometry(0.085, 16, 10), hair, r.head, 0, 0.212, 0.07); fringe.scale.set(1.26, 0.34, 0.5);
  } else if (kind === 'mara') {                                      // long wet blonde hair, the red clip at her left temple
    const top = add(new THREE.SphereGeometry(0.13, 24, 14), hair, r.head, 0, 0.13, -0.03); top.scale.set(1, 0.95, 1.02);
    const back = add(new THREE.BoxGeometry(0.24, 0.36, 0.08), hair, r.head, 0, -0.02, -0.08); back.rotation.x = 0.08;
    r.clip = add(new THREE.BoxGeometry(0.05, 0.022, 0.03), 0xd8262b, r.head, 0.118, 0.17, -0.01);
  } else {                                                           // short hair: grey/white (Okada), dark (others)
    const cap = add(new THREE.SphereGeometry(0.122, 24, 14), hair, r.head, 0, 0.132, -0.02);
    cap.rotation.x = -0.22;
  }
  return r;
}
const CAST = {
  mara: figure({ height: 1.66, coat: 0x2b3a5c, legs: 0x1c1d20, skin: 0xd8bfab, hair: 0xd9c48d, kind: 'mara', shirt: 0x8d9094 }),
  journalist: figure({ height: 1.72, coat: 0x5d5e4c, legs: 0x3a3b3e, skin: 0xb59d8b, hair: 0x2a2624, kind: 'journalist', shirt: 0xa9c0d4 }),
  man1: figure({ height: 1.8, coat: 0x17181b, legs: 0x141518, skin: 0x8a7464, hair: 0x111111, kind: 'man' }),
  man2: figure({ height: 1.76, coat: 0x1d1e22, legs: 0x141518, skin: 0x8a7464, hair: 0x111111, kind: 'man' }),
  okada: figure({ height: 1.66, coat: 0xe9e7e1, legs: 0x2c2d31, skin: 0xb59d8b, hair: 0xe6e4df, kind: 'okada', shirt: 0xf2f0ea }),
  vera: figure({ height: 1.70, coat: 0x272b31, legs: 0x23262a, skin: 0xc9b29f, hair: 0xd8c58e, kind: 'vera', shirt: 0xd9d2bd }),
  jack: figure({ height: 1.8, coat: 0x26272b, legs: 0x1f2023, skin: 0xb8a08d, hair: 0x2a2624, kind: 'jack', shirt: 0xb9c1c8 }),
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
// pose: 'stand' | 'walk' | 'sit' (on a stool) | 'crouch' (knees up, in the gap) | 'lie' (on his back) | 'mop' | 'carry'
function pose(r, kind, x, z, heading, extra = {}) {
  resetPose(r);
  r.root.visible = true;
  r.root.position.set(x, 0, z);
  r.root.rotation.y = heading;
  if (kind === 'walk') {
    r.legL.rotation.x = -0.35; r.legR.rotation.x = 0.3; r.kneeR.rotation.x = 0.35;
    r.shoulderL.rotation.x = 0.3; r.shoulderR.rotation.x = -0.3; r.spine.rotation.x = 0.06;
  } else if (kind === 'sit') {
    r.hips.position.y = 0.8;
    r.legL.rotation.set(-1.35, 0, 0.06); r.legR.rotation.set(-1.35, 0, -0.06);
    r.kneeL.rotation.x = r.kneeR.rotation.x = 1.05;
    r.spine.rotation.x = 0.12;
    for (const s of ['L', 'R']) { r['shoulder' + s].rotation.x = -0.75; r['elbow' + s].rotation.x = -0.9; }
  } else if (kind === 'crouch') {
    r.hips.position.y = 0.2;
    r.legL.rotation.set(-2.25, 0, 0.18); r.legR.rotation.set(-2.25, 0, -0.18);
    r.kneeL.rotation.x = r.kneeR.rotation.x = 2.45;
    r.spine.rotation.x = 0.35;
    for (const s of ['L', 'R']) { r['shoulder' + s].rotation.x = -1.1; r['elbow' + s].rotation.x = -1.2; }
    r.head.rotation.x = extra.lookUp ? -0.6 : 0.1;
  } else if (kind === 'lie') {
    r.root.position.y = 0.12;                                        // on his back; heading = where his head points
    r.root.rotation.set(-Math.PI / 2, heading + Math.PI, 0, 'YXZ');
    r.shoulderL.rotation.z = 0.6; r.shoulderR.rotation.z = -0.9; r.legR.rotation.z = -0.15;
  } else if (kind === 'mop') {
    r.spine.rotation.x = 0.22;
    r.shoulderL.rotation.x = -0.8; r.elbowL.rotation.x = -0.4; r.shoulderR.rotation.x = -0.5; r.elbowR.rotation.x = -0.9;
  } else if (kind === 'carry') {
    r.shoulderL.rotation.x = -0.6; r.elbowL.rotation.x = -1.2; r.shoulderR.rotation.x = -0.6; r.elbowR.rotation.x = -1.2;
  } else if (kind === 'reach') {                                     // one arm out (gun, phone, card, cassette)
    r.shoulderR.rotation.x = -1.35; r.elbowR.rotation.x = -0.1;
  }
  if (extra.armOut) { r.shoulderR.rotation.x = -1.35; r.elbowR.rotation.x = -0.1; }
  if (extra.turnHead) r.neck.rotation.y = extra.turnHead;
}
const mop = new THREE.Group(); scene.add(mop);
cyl(0.012, 0.012, 1.3, 0, 0.65, 0, 0x9a8a6a, { parent: mop });
box(0.32, 0.06, 0.08, 0, 0.03, 0, 0xd9d6cf, { parent: mop });
mop.visible = false;
const crateCarry = crate(0, 0, 0, 0); crateCarry.visible = false;

// ---------------------------------------------------------------- light
const hemi = new THREE.HemisphereLight(0xffffff, 0x222222, 1); scene.add(hemi);
const sunEast = new THREE.DirectionalLight(0xffffff, 1);            // daylight through the east windows
sunEast.position.set(8, 3.6, -2.5); sunEast.target.position.set(-1, 0, -4.2);
sunEast.castShadow = true; sunEast.shadow.mapSize.set(2048, 2048);
Object.assign(sunEast.shadow.camera, { left: -8, right: 8, top: 8, bottom: -8, near: 0.5, far: 25 });
sunEast.shadow.bias = -0.0006;
scene.add(sunEast, sunEast.target);
const fill = new THREE.DirectionalLight(0xffffff, 0.3);              // a soft top light, for shapes
fill.position.set(0.5, 6, -3); fill.target.position.set(0, 0, -4); scene.add(fill, fill.target);
const pendLights = pendants.map((p) => {
  const L = new THREE.PointLight(0xffb866, 0, 0, 2); L.position.copy(p.g.position).add(new THREE.Vector3(0, -0.1, 0));
  scene.add(L); return L;
});
pendLights[1].castShadow = true; pendLights[1].shadow.mapSize.set(1024, 1024); pendLights[1].shadow.bias = -0.002;
const shelfLights = [-1.7, -3.7, -5.7].map((z) => { const L = new THREE.PointLight(0xffa64d, 0, 0, 2); L.position.set(-1.2, 1.5, z); scene.add(L); return L; });
const tvLight = new THREE.PointLight(0x8ec3ff, 0, 0, 2); tvLight.position.set(-1.0, 2.0, -6.6); scene.add(tvLight);
const backLight = new THREE.PointLight(0xffc98a, 0, 0, 2); backLight.position.set(0.7, 2.1, -9.4); scene.add(backLight);
const streetLight = new THREE.PointLight(0x7aa5d6, 0, 0, 2); streetLight.position.set(3.2, 2.6, -3.6); scene.add(streetLight);
const fridgeLight = new THREE.PointLight(0xd7e6ea, 0, 0, 2); fridgeLight.position.set(-1.0, 1.0, -1.1); scene.add(fridgeLight);

let LIGHT = 'night';
function setLight(mode) {
  LIGHT = mode;
  const planMode = mode === 'plan';
  if (planMode) mode = 'day';
  const night = mode === 'night';
  for (const m of [topMat, topEdgeMat, flapMat]) { m.opacity = planMode ? 0.38 : 1; m.depthWrite = !planMode; }
  hemi.color.set(night ? 0x5c6b80 : 0xd5dde6); hemi.groundColor.set(night ? 0x1b140e : 0x4a443e);
  hemi.intensity = night ? 0.55 : 1.9;
  sunEast.color.set(night ? 0x5d86b8 : 0xe4ebf2); sunEast.intensity = night ? 0.25 : 1.6;
  fill.intensity = night ? 0.12 : 0.6;
  pendLights.forEach((L) => (L.intensity = night ? 2.6 : 0));
  pendants.forEach((p) => p.bulbM.color.set(night ? 0xffe0a8 : 0x6a655c));
  shelfLights.forEach((L) => (L.intensity = night ? 1.3 : 0));
  stripMats.forEach((m) => m.color.set(night ? 0xd99a55 : 0x5a4a3a));
  bottleGlow.forEach(({ m, c }) => { m.emissive.set(night ? c : 0x000000); m.emissiveIntensity = night ? 0.4 : 0; });
  backLight.intensity = night ? 2.2 : 1.0;
  backBulbM.color.set(night ? 0xffe0a8 : 0xfff2d8);
  streetLight.intensity = night ? 1.6 : 0;
  fridgeLight.intensity = night ? 0.5 : 0.2;
  glassMats.forEach((m) => { m.map = night ? glassNight : glassDay; m.needsUpdate = true; });
  wetM.color.set(night ? 0x1e252c : 0x5b6166);
  farWallM.color.set(night ? 0x262b31 : 0x7d8186);
  signM.color.set(night ? 0xffb45c : 0x8a6a4a);
  passageSignM.color.set(night ? 0xd2584a : 0x7a4a44);
  passageWinM.color.set(night ? 0xffd9a0 : 0x8f969c);
  scene.background.set(night ? 0x090b0e : 0xb7bec5);
  laneLamp.intensity = night ? 6 : 0;
  lanternM.color.set(night ? 0xd8402e : 0x8a3a30);
  if (planMode) {                                                     // flat and even, from straight above
    hemi.color.set(0xffffff); hemi.groundColor.set(0x6d6760); hemi.intensity = 2.3;
    sunEast.intensity = 0; fill.intensity = 0.9; backLight.intensity = 0.4;
    scene.background.set(0x1b1d21);
  }
}
function setTV(on) { tvScreen.material = on ? tvScreenOn : tvScreenOff; tvLight.intensity = on ? 1.6 : 0; }

// ---------------------------------------------------------------- state of the room
// what each scene needs: chairs up (closed, day), the mat (after the shooting), the flap and the gate, the props
function setState(s) {
  placeChairs(!!s.chairsUp);
  mat0.visible = !!s.mat;
  flap.rotation.x = s.flapUp ? -1.72 : 0;
  gate.rotation.y = s.gateOpen ? 1.25 : 0;
  door.rotation.y = s.doorOpen ? -1.2 * s.doorOpen : 0;
  drawer.position.x = DRAWER.x - 0.24 * (s.drawerOpen ?? 0.55);          // slides west into serving aisle
  if (window.__barTray) {
    window.__barTray.position.y = 0.042 + 0.065 * (s.trayOut || 0);
    window.__barTray.position.x = -0.14 * (s.trayOut || 0);
  }
  setTV(!!s.tv);
  for (const k of ['notebook', 'beer', 'umbrella', 'card', 'cassette', 'glasses']) if (P[k]) P[k].visible = !!(s.props || []).includes(k);
  // the far stool: knocked over after the shots
  const g = stoolGroups[5];
  if (s.stoolOver) { g.position.set(0.95, 0.2, -5.6); g.rotation.set(0, 0.6, Math.PI / 2); }
  else { g.position.set(STOOL_X, 0, STOOLS[5]); g.rotation.set(0, 0, 0); }
  for (const r of Object.values(CAST)) r.root.visible = false;
  mop.visible = false; crateCarry.visible = false;
}
const EMPTY_NIGHT = { tv: true, flapUp: true, gateOpen: true, props: [] };   // scene 2's room before anyone comes in: the flap
// up and the gate open at the far end (Okada went through to the back), so the way behind the counter shows from the
// door (the user, 15 Dec 2026, choosing the set picture that shows it: "thats got no entry to back of bar")
const EMPTY_DAY = { chairsUp: true, mat: true, tv: false, props: [] };        // scenes 8, 27a, 81: closed, the mat down

// ---------------------------------------------------------------- cameras
const lensFov = (mm) => 2 * Math.atan(10.125 / mm) * 180 / Math.PI;   // 36 x 20.25 mm (16:9) frame
const cam = new THREE.PerspectiveCamera(lensFov(24), W / H, 0.03, 80);
// The set's camera positions, one per direction the film looks (the empty-set references), with a job each.
const CAMS = [
  { id: 'V1', name: 'in', mm: 20, pos: [1.12, 1.52, -0.32], target: [-0.45, 1.12, -7.6],
    what: 'IN: from the street door, looking in (north). Counter, stools, bottles LEFT; windows RIGHT; the TV high at the far end, the noren beyond.' },
  { id: 'V2', name: 'out', mm: 20, pos: [0.85, 1.52, -7.72], target: [-0.1, 1.15, 0.0],
    what: 'OUT: from the far end by the back doorway, looking back at the street door (south). Windows LEFT; counter, stools, bottles RIGHT.' },
  { id: 'V3', name: 'serving', mm: 20, pos: [-1.02, 1.5, -1.05], target: [-0.95, 1.0, -7.9],
    what: 'SERVING SIDE: behind the counter at the near end, looking along it to the far end: bottles LEFT, counter RIGHT; the ice bin, the gap, the crates, the TV above.' },
  { id: 'V4', name: 'far-end', mm: 22, pos: [1.38, 1.55, -3.75], target: [-0.85, 1.0, -7.25],
    what: 'THE FAR END from the customer side: the far stool, the counter flap and its gate, the crates and the ice bin behind it, the TV on its high shelf, the noren.' },
  { id: 'V5', name: 'gap', mm: 16, pos: [-1.05, 0.62, -6.82], target: [1.8, 0.48, -6.0],
    what: "THE GAP, Mara's eye-line: low, between the crates and the ice bin, out through the slatted gate to the far stool and the aisle." },
  { id: 'V6', name: 'gap-up', mm: 16, pos: [-0.9, 0.66, -6.74], target: [-1.45, 2.2, -7.05],
    what: 'THE GAP, looking up: the underside of the counter and the dark screen of the television on its shelf above her (27a).' },
  { id: 'V7', name: 'counter-west', mm: 26, pos: [1.25, 1.45, -3.5], target: [-1.85, 1.32, -3.75],
    what: "ACROSS THE COUNTER from the stools, looking west at Okada's place: the counter top, the back bar, the bottles, the menu tags." },
  { id: 'V8', name: 'counter-east', mm: 26, pos: [-1.25, 1.5, -3.55], target: [1.85, 1.2, -3.35],
    what: "FROM BEHIND THE COUNTER, Okada's side, looking east: the counter top, the stools, the window tables, the rain on the windows." },
  { id: 'V9', name: 'back-room', mm: 20, pos: [0.95, 1.5, -10.35], target: [0.8, 1.2, -5.0],
    what: 'THE BACK ROOM: crates and stock, looking south through the noren into the bar (Okada stood here with a crate in his arms).' },
  { id: 'V10', name: 'street', mm: 26, pos: [2.2, 1.6, 4.6], target: [0.9, 1.4, 0.0],
    what: 'THE STREET DOOR from the lane, in the rain: the amber sign, the door with its glass, the noren; the side windows run up the passage on the right.' },
];
const OVER = { pos: [5.0, 6.6, 2.0], target: [-0.35, 0.2, -4.9], mm: 20 };
function aimCam(c) {
  cam.up.set(0, 1, 0);
  cam.fov = lensFov(c.mm); cam.position.set(...c.pos); cam.lookAt(...c.target); cam.updateProjectionMatrix();
}

// the stills: every camera at night (scene 2's room, TV on) then by day (closed, chairs up, the mat)
const STILLS = [];
for (const light of ['night', 'day']) for (const c of CAMS) STILLS.push({ name: `${c.id}-${c.name}-${light}`, cam: c, light });

// ---------------------------------------------------------------- the plan (top-down, north to the RIGHT)
const PLAN = { z0: -11.6, z1: 3.4, x0: -4.0, x1: 4.45 };              // world window: 15 m across, 8.45 m tall
const ortho = new THREE.OrthographicCamera(-1, 1, 1, -1, 0.1, 50);
function aimPlan() {
  const wz = PLAN.z1 - PLAN.z0, hx = PLAN.x1 - PLAN.x0;
  const s = Math.max(wz / (W / H), hx);                               // fit both
  ortho.left = -s * (W / H) / 2; ortho.right = s * (W / H) / 2; ortho.top = s / 2; ortho.bottom = -s / 2;
  ortho.position.set((PLAN.x0 + PLAN.x1) / 2, 20, (PLAN.z0 + PLAN.z1) / 2);
  ortho.up.set(-1, 0, 0);                                             // screen up = west, so north (-z) is to the right
  ortho.lookAt((PLAN.x0 + PLAN.x1) / 2, 0, (PLAN.z0 + PLAN.z1) / 2);
  ortho.updateProjectionMatrix();
  ortho.updateMatrixWorld(true);
}

// ---------------------------------------------------------------- blocking: each scene's positions, top-down
// Positions in metres; heading = the way the figure faces (atan2 of dx, dz). Paths are drawn on the sheet from
// BLOCKS[i].paths (lists of [x, z]); notes are short labels next to points.
const HD = { N: Math.PI, S: 0, E: Math.PI / 2, W: -Math.PI / 2 };
const head = (a, b) => Math.atan2(b[0] - a[0], b[1] - a[1]);
const BLOCKS = [
  { id: 's2', title: 'Scene 2 — night: Mara in, the men in, two shots, the men out',
    state: { tv: true, props: ['notebook', 'beer'], stoolOver: true, flapUp: true, gateOpen: true },
    figures: [
      ['journalist', 'lie', 0.3, -6.15, Math.atan2(0.85, -0.5)],
      ['mara', 'crouch', -0.95, -6.8, HD.E],
      ['man1', 'stand', 0.92, -4.25, head([0.92, -4.25], [-0.2, -6.8])],
      ['man2', 'stand', 1.15, -1.25, head([1.15, -1.25], [0.9, -5.0])],
      ['okada', 'carry', 0.9, -9.0, HD.S],
    ],
    paths: [
      { who: 'mara', color: '#ff6b6b', pts: [[1.0, 0.9], [0.95, -0.6], [0.95, -3.2], [0.95, -4.6]], label: '1 Mara in, stops by him ("Miss Voss?")' },
      { who: 'mara', color: '#ff6b6b', pts: [[0.95, -4.6], [0.55, -6.35], [0.0, -6.8], [-0.95, -6.8]], label: '2 the door opens: through the flap, into the gap' },
      { who: 'man1', color: '#8fb6ff', pts: [[1.0, 0.9], [0.95, -1.6], [0.92, -4.25]], label: '3 man 1 up the aisle: two shots' },
      { who: 'man1', color: '#8fb6ff', pts: [[0.92, -4.25], [0.6, -4.75]], label: '4 one step toward the counter; earpiece; he goes' },
      { who: 'man2', color: '#b9a6ff', pts: [[1.2, 0.9], [1.15, -1.25]], label: 'man 2 holds inside the door' },
    ],
    notes: [[1.0, -6.0, 'the journalist, off the far stool'], [-0.95, -6.8, 'MARA in the gap'], [0.9, -9.0, 'OKADA in the back, a crate in his arms'], [-1.55, -7.05, 'TV laughing']],
  },
  { id: 's8', title: "Scene 8 — day: Okada mops round the new mat; Vera at the door; his eyes go to the far end",
    state: { chairsUp: true, mat: true, props: ['umbrella'] },
    figures: [
      ['okada', 'mop', 0.75, -5.4, head([0.75, -5.4], [0.85, -2.3])],
      ['vera', 'stand', 0.95, -2.35, HD.N],
    ],
    paths: [
      { who: 'vera', color: '#ffd166', pts: [[1.0, 0.9], [0.95, -0.6], [0.95, -2.35]], label: '1 Vera in with the blue umbrella' },
      { who: 'okada', color: '#e0e0e0', pts: [[0.75, -5.4], [-0.25, -6.8]], label: "2 his eyes go once to the far end of the counter", dashed: true },
      { who: 'vera', color: '#ffd166', pts: [[0.95, -2.35], [1.0, -0.4], [1.0, 0.9]], label: '3 she bows and goes; the umbrella stays at stool 1' },
    ],
    notes: [[0.75, -5.4, 'OKADA mops round the mat'], [STOOL_X + 0.23, STOOLS[0] + 0.05, 'umbrella left at stool 1']],
  },
  { id: 's27a', title: "Scene 27a — day: Okada polishes; Vera at the counter; the flap; she crouches where Mara hid",
    state: { chairsUp: true, mat: true, flapUp: true, gateOpen: true, props: ['card'] },
    figures: [
      ['okada', 'stand', -1.0, -6.1, head([-1.0, -6.1], [-0.95, -6.85])],
      ['vera', 'crouch', -0.95, -6.85, HD.S, { lookUp: true }],
    ],
    paths: [
      { who: 'vera', color: '#ffd166', pts: [[1.0, 0.9], [0.95, -0.8], [0.62, -3.6]], label: '1 Vera in (no umbrella), to the counter at stool 3' },
      { who: 'okada', color: '#e0e0e0', pts: [[-1.0, -3.6], [-1.0, -6.1]], label: '2 Okada polishing at stool 3, walks to the flap, lifts it' },
      { who: 'vera', color: '#ffd166', pts: [[0.62, -3.6], [0.55, -6.3], [0.05, -6.8], [-0.95, -6.85]], label: '3 "Show me where": through the gate, down in the gap' },
    ],
    notes: [[-0.95, -6.85, 'VERA where Mara crouched, looks up at the TV'], [-1.0, -6.1, 'OKADA'], [0.5, -9.0, '"I was in the back. Moving crates."'], [-0.2, -6.07, 'the card on the counter']],
  },
  { id: 's64', title: 'Scene 64 — night, late, TV off: Jack slides the cassette over; the cash drawer',
    state: { mat: true, tv: false, drawerOpen: 1, trayOut: 0.7, props: ['cassette', 'glasses'] },
    figures: [
      ['jack', 'sit', STOOL_X, STOOLS[2], HD.W],
      ['okada', 'reach', -0.95, -3.5, HD.E],
    ],
    paths: [
      { who: 'jack', color: '#7bdff2', pts: [[1.0, 0.9], [0.95, -0.8], [0.9, -3.3], [STOOL_X, STOOLS[2]]], label: '1 Jack in, to stool 3' },
      { who: 'okada', color: '#e0e0e0', pts: [[-0.95, -3.5], [DRAWER.x, DRAWER.z]], label: '2 the tape goes under the tray of the old cash drawer', dashed: true },
    ],
    notes: [[DRAWER.x, DRAWER.z, 'cash drawer'], [-1.55, -7.05, 'TV off']],
  },
  { id: 's81', title: 'Scene 81 — day, chairs on the tables: the cassette back out of the drawer; two glasses',
    state: { chairsUp: true, mat: true, drawerOpen: 1, trayOut: 1.0, props: ['cassette', 'glasses'] },
    figures: [
      ['jack', 'stand', 0.72, -3.55, HD.W],
      ['okada', 'reach', -0.95, -3.5, HD.E],
    ],
    paths: [
      { who: 'jack', color: '#7bdff2', pts: [[1.0, 0.9], [0.95, -0.8], [0.72, -3.55]], label: '1 Jack in, stands at the counter at stool 3' },
      { who: 'okada', color: '#e0e0e0', pts: [[DRAWER.x, DRAWER.z], [-0.1, -3.5]], label: '2 drawer, tray out, the cassette to Jack; two small glasses', dashed: true },
    ],
    notes: [[DRAWER.x, DRAWER.z, 'cash drawer']],
  },
];
function placeBlock(b) {
  setState(b.state);
  for (const [who, kind, x, z, hd, extra] of b.figures) pose(CAST[who], kind, x, z, hd, extra || {});
  if (b.id === 's8') { mop.visible = true; mop.position.set(0.95, 0, -5.05); mop.rotation.set(0.35, 0, -0.25); }
  if (b.id === 's2') { crateCarry.visible = true; crateCarry.position.set(0.9, 1.0, -8.72); }
}

// ---------------------------------------------------------------- shots: a set camera with the cast in place
// The layout of one of the film's pictures, to remake it: who is where, from which camera, by which light
// (the user, 15 Dec 2026: "maybe we need to add location for reporter for this image").
const SHOTS = [
  { id: 's2-waits', title: 'Scene 2 (nw_b49): the journalist waits on the far stool, his notebook and a flat beer in front of him',
    cam: 'V1', light: 'night', state: { tv: true, flapUp: true, gateOpen: true, props: ['notebook', 'beer'] },
    figures: [['journalist', 'sit', STOOL_X, STOOLS[5], HD.W]] },
  // The remake of Mara's part (planned 29 Dec 2026, takes/plans-and-sketches/bar-mara-hides/): one camera per shot of the take.
  ...[
    ['1-bursts-in', 'nw_b53: she bursts in from the rain, the key in her fist', 28, [0.42, 1.4, -3.75], [1.0, 1.2, -0.2],
      [['mara', 'walk', 0.98, -1.25, Math.PI + 0.08]], { doorOpen: 1 }],
    ['2-miss-voss', 'nw_b53~fc1: the journalist turns on the far stool: "Miss Voss?"', 50, [0.72, 1.32, -3.95], [0.36, 1.22, -5.7],
      [['journalist', 'sit', STOOL_X, STOOLS[5], 0.35]]],
    ['3-where-is-sakai', "nw_b55: she has come up beside him: \"Are you okay? Where's Sakai?\"", 35, [0.72, 1.36, -3.45], [0.66, 1.16, -6.0],
      [['journalist', 'sit', STOOL_X, STOOLS[5], 1.25], ['mara', 'stand', 1.1, -5.72, -Math.PI / 2 + 0.12]]],
    ['4-the-door', 'nw_b57, first half: her face, and far behind her the street door opens', 50, [0.5, 1.46, -6.9], [0.86, 1.36, -5.0],
      [['mara', 'stand', 1.02, -5.78, Math.PI + 0.75], ['man1', 'stand', 1.05, -0.55, Math.PI], ['man2', 'stand', 1.25, 0.35, Math.PI]], { doorOpen: 1 }],
    ['5-the-gap', 'nw_b57, second half: behind the counter, she folds into the gap between the crates and the ice bin', 28, [-1.12, 0.92, -5.0], [-0.92, 0.42, -6.9],
      [['mara', 'crouch', -0.95, -6.8, -0.1]]],
    ['6-from-the-floor', "nw_b60: from the floor by the counter's end: the men come up the aisle, the journalist does not get up", 28, [0.62, 0.34, -7.55], [0.72, 0.92, -3.4],
      [['journalist', 'sit', STOOL_X, STOOLS[5], 0.25], ['man1', 'walk', 1.05, -3.9, Math.PI], ['man2', 'stand', 1.22, -1.2, Math.PI]], { doorOpen: 0.6 }],
    ['7-two-shots', 'nw_b61: close on her in the gap while two shots are fired on the other side of the counter', 50, [-1.2, 0.84, -5.55], [-0.95, 0.76, -6.75],
      [['mara', 'crouch', -0.95, -6.8, -0.1]]],
    // The redo of 30 Dec 2026: in the first take she came THROUGH the counter, so now she runs down the serving aisle from its far end.
    ['8-down-the-passage', 'redo, shot 2: she has come round the far end and runs towards us behind the counter; the journalist sits on beyond it', 28, [-0.98, 1.08, -1.35], [-0.86, 0.94, -7.0],
      [['journalist', 'sit', STOOL_X, STOOLS[5], HD.W], ['mara', 'walk', -0.75, -6.75, 0]]],
    ['9-by-the-crates', 'redo, the end of shot 2: down on the floor by the near crates, two steps from us', 28, [-0.98, 1.08, -1.35], [-0.86, 0.94, -7.0],
      [['journalist', 'sit', STOOL_X, STOOLS[5], HD.W], ['mara', 'crouch', -1.0, -3.35, 0]]],
    // The whole scene as one take (30 Dec 2026, the third version): only the views the earlier shots don't give. Two crane moves.
    ['10-crane-down-start', 'whole scene, shot 1: the crane starts high under the ceiling, looking along the bar at the one guest', 28, [0.95, 2.25, -1.5], [0.1, 1.0, -6.2],
      [['journalist', 'sit', STOOL_X, STOOLS[5], 0.35]]],
    ['11-crane-down-end', 'whole scene, the end of shot 1: down at the height of his face; behind him the way behind the counter and the crates', 35, [0.95, 1.35, -3.9], [0.2, 1.15, -6.2],
      [['journalist', 'sit', STOOL_X, STOOLS[5], 0.35]]],
    ['12-two-at-the-window', 'whole scene, shots 4 and 6: from the counter to the windows: he sits left, she stands right', 28, [-0.75, 1.5, -5.35], [1.2, 1.25, -5.4],
      [['journalist', 'sit', STOOL_X, STOOLS[5], 0.9], ['mara', 'stand', 1.05, -4.9, -2.35]]],
    ['13-she-runs-left', 'whole scene, shot 6: she runs to the left behind his back, to the end of the counter', 28, [-0.75, 1.5, -5.35], [1.2, 1.25, -5.4],
      [['journalist', 'sit', STOOL_X, STOOLS[5], 0.9], ['mara', 'walk', 1.1, -6.35, Math.PI]]],
    ['14-crane-up-hand', 'whole scene, shot 10: she sits by the crates; on the other side the man stops and lays his hand on the counter', 24, [-1.1, 0.72, -2.15], [-0.5, 0.92, -3.9],
      [['mara', 'crouch', -1.0, -3.35, 0.1, { lookUp: true }], ['man1', 'stand', 0.42, -3.18, -Math.PI / 2, { armOut: true }]]],
    ['15-crane-up-middle', 'whole scene, shot 10: the camera rises past the edge of the counter', 24, [-1.05, 1.45, -2.15], [-0.45, 0.95, -4.9],
      [['mara', 'crouch', -1.0, -3.35, 0.1]]],
    ['16-crane-up-end', 'whole scene, the end of shot 10: high over the counter: his place is empty, and the television laughs', 24, [-0.85, 2.05, -3.0], [-0.55, 1.5, -6.6],
      [['mara', 'crouch', -1.0, -3.35, 0.1]]],
  ].map(([id, title, mm, pos, target, figures, extra = {}]) => ({ id: `s2-hides-${id}`, title: `Scene 2 (${title})`, light: 'night',
    cam: { id, name: id, mm, pos, target, what: title }, state: { tv: true, flapUp: true, gateOpen: true, props: ['notebook', 'beer'], ...extra }, figures })),
];
function drawShot(s) {
  setLight(s.light);
  setState(s.state);
  for (const [who, kind, x, z, hd, extra] of s.figures) pose(CAST[who], kind, x, z, hd, extra || {});
  roof.visible = true; outside.visible = true; rain.visible = true; tall.visible = true;
  const c = typeof s.cam === 'string' ? CAMS.find((v) => v.id === s.cam) : s.cam;
  aimCam(c);
  renderer.render(scene, cam);
  current = { kind: 'shot', name: s.id, light: s.light, cam: c, camera: cam };
}

// ---------------------------------------------------------------- jobs
let shot = 'stills';
const LABELLED = [];   // anchors the sheet tools label (world points)
const ANCHORS = {
  'street door': [(SD.x0 + SD.x1) / 2, 1.0, RZ1], 'windows (rain)': [RX1, 1.5, -4.0], 'window table A': [TBL.x, TBL.y, TABLES[0]],
  'window table B': [TBL.x, TBL.y, TABLES[1]], 'counter': [-0.27, C.y, -3.0], 'stool 1': [STOOL_X, 0.78, STOOLS[0]],
  'stool 6 (the far stool)': [STOOL_X, 0.78, STOOLS[5]], 'counter flap + gate': [-0.27, C.y, (C.f0 + C.f1) / 2],
  'ice bin': [-0.4, 0.78, (ICE.z0 + ICE.z1) / 2], 'crates': [-1.1, 0.9, -7.55], 'THE GAP': [-0.95, 0.4, -6.8],
  'back bar: bottles': [-1.7, 1.5, -3.6], 'menu tags': [RX0, 2.24, -2.5], 'TV (high shelf)': [TV.x, TV.y, TV.z],
  'back doorway (noren)': [(DB.x0 + DB.x1) / 2, 1.6, RZ0], 'back room': [0.6, 1.0, -9.4], 'back door': [0.92, 1.0, BKZ0],
  'cash drawer': [DRAWER.x, 0.9, DRAWER.z], 'till / register': [TILL.x, TILL.y + 0.22, TILL.z], 'sink': [-0.4, 0.86, -2.65], 'beer fridge': [-1.03, 1.0, -0.4],
  'beer tap': [-0.42, 1.3, -1.35], 'serving aisle': [-1.03, 0.5, -4.2], 'customer aisle': [0.98, 0.1, -3.0],
  'side passage': [3.0, 0.2, -4.5], 'the lane': [0.5, 0.2, 2.5], 'mat (scene 8 on)': [0.55, 0.01, -5.8],
  'umbrella stand': [1.66, 0.48, -0.32], 'radio': [-1.69, 1.0, -4.55], 'pendant lamps': [-0.28, 2.06, -3.9],
};
function project(p, c) {
  const v = new THREE.Vector3(...p).project(c);
  return [Math.round((v.x + 1) / 2 * W), Math.round((1 - v.y) / 2 * H), v.z < 1 && v.z > -1];
}
let current = null;     // what frame() last drew, for meta()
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
  if (block) placeBlock(block); else setState({ tv: true, props: [] });
  roof.visible = false; rain.visible = false; outside.visible = true; tall.visible = false;
  aimPlan();
  renderer.render(scene, ortho);
  current = { kind: block ? 'block' : 'plan', block, camera: ortho };
}
function drawOver(light) {
  setLight(light);
  setState(light === 'night' ? EMPTY_NIGHT : EMPTY_DAY);
  roof.visible = false; rain.visible = false; outside.visible = true; tall.visible = false;
  aimCam(OVER);
  renderer.render(scene, cam);
  current = { kind: 'over', light, camera: cam };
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
    return renderer.domElement.toDataURL('image/png');
  },
  // what the sheet tools need to label the last frame: the anchors and the cameras projected to pixels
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
    // one metre on the plan, in pixels (for the scale bar)
    if (current.kind === 'plan' || current.kind === 'block') {
      const a = project([0, 0, 0], c), b2 = project([0, 0, -1], c);
      out.pxPerM = Math.hypot(b2[0] - a[0], b2[1] - a[1]);
      out.room = { corners: [[RX0, RZ1], [RX1, RZ1], [RX1, RZ0], [RX0, RZ0]].map(([x, z]) => project([x, 0, z], c)) };
    }
    return out;
  },
  stills: () => STILLS.map((s, i) => ({ i, name: s.name, what: s.cam.what })),
  blocks: () => BLOCKS.map((b, i) => ({ i, id: b.id, title: b.title })),
  shots: () => SHOTS.map((s, i) => ({ i, id: s.id, title: s.title, cam: s.cam, light: s.light })),
  info: () => ({ w: W, h: H, stills: STILLS.length, blocks: BLOCKS.length, shots: SHOTS.length, cams: CAMS.map((c) => c.id + ' ' + c.name) }),
};
setLight('night'); setState(EMPTY_NIGHT);
window.GB.ready = true;
