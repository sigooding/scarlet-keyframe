// Grey-box set: Jack's office — INT. JACK'S OFFICE (scenes 10, 11, 18, 21).
// Units are metres. x = east, y = up, z = south (north is -z), as in lane.js and bar.js.
//
// THE MAIN ARRANGEMENT (164-depends-whos-calling.jpg, 165-face-up.jpg, 415-four-days.jpg): the desk's long
// axis runs NORTH-SOUTH (0.90 m E-W x 1.80 m N-S, narrow end facing south). Vera sits on its WEST long side
// and Jack sits on its EAST long side facing west (3-drawer pedestal on his right, NE). From Jack's seat:
// the green banker's lamp is on his LEFT (SW, closer to the south camera) and the black rotary phone is on
// his RIGHT (the north end, just east of the centre line, toward the window). North is the window wall: the big rain window with venetian blinds,
// the elevated railway passing behind it, and the grey steel cupboard (the sideboard) under it with the
// binders, the papers and the tape machine. The frosted-glass door with JACK on it is in the WEST wall
// near the north-west corner, with the light switch and the fixed frosted sidelight south of it. The
// four-drawer filing cabinet with the muted CRT television on it stands in the north-east, and the sofa
// he has clearly slept on runs along the EAST wall, blanket and all.
//
// OUTSIDE (412-pressed-against-the-railway.jpg): the window looks out over the street in front of the building,
// and the elevated railway runs along the building's side, past the stairwell and away in front of the window.
// So a train crosses the window high at the left and lower to the right (189, 435).
// THE STAIRS (242-down-the-stairs.jpg, 193-footsteps-on-the-stairs.jpg): indoors. A flight drops straight from
// the JACK door to a half-landing and turns back down to the street door, which is beside the shop's shutter.
// The room's pictures (164, 415, 417) and the stairs' pictures (242, 193) are mirror images: from outside the
// door, the sidelight, the handrail and the well are on the LEFT in 242 and on the RIGHT here. The set follows
// the room. A take on the stairs should follow 242, and never show the room and the stairs in one shot.
//
// THE TWO CHAIRS: brown leather chairs along the two long sides of the desk —
// CHAIR 1 on the west side for Vera (facing east), CHAIR 2 on the east side for Jack (facing west). They are
// the only chairs in the room; the sofa is separate, against the east wall.
//
// Jobs (GB.setShot):
//   'stills' — frame i renders STILLS[i]: the empty room from eight set cameras V1-V8, by night
//              (scenes 10, 11, 18) and by day (scene 21); references for the set pictures, no people.
//   'plan'   — top-down, north UP, with the labels drawn in the frame (the two chairs called out,
//              the door's swing, the railway). No people.
//   'block'  — frame i is the i-th scene's blocking (BLOCKS): the figures in place, her way in drawn
//              on the floor, the notes labelled.
//   'over'   — a doll's house: roof and south wall away, the whole room from above the south-west.
//   'stairs' — 0 = the stairwell from the half-landing at night, Vera coming down (242); 1 = by day, Vera
//              going up with two coffees (193). Both pictures are the mirror of this.
//   'shots'  — frame i renders SHOTS[i]: a set camera with the cast in place, the layout of one of the
//              film's pictures (or of the user's main arrangement), to remake it.
// Rough on purpose: layout, sizes, light and where things are. Figures have no noses or eyes (the user:
// "we don't need noses and such fine details"); a darker patch on the front of the head shows where
// they look.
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
let seed = 7;
const rnd = () => ((seed = (seed * 16807) % 2147483647) / 2147483647);

// ---------------------------------------------------------------- the room
// Interior x -1.9 .. 1.9 (3.8 m), z -2.5 (north, window wall) .. 2.1 (south, blank), ceiling 2.6.
const RX0 = -1.9, RX1 = 1.9, RZ0 = -2.5, RZ1 = 2.1, RH = 2.6, WT = 0.15;
const DOOR = { z0: -2.32, z1: -1.42, h: 2.05 };                 // the door opening, west wall, north end
const SIDE = { z0: -1.10, z1: -0.30, y0: 0.95, y1: 1.95 };      // the fixed frosted sidelight, south of it
const WIN = { x0: -1.0, x1: 0.95, y0: 0.98, y1: 2.18 };         // the window, north wall
const WALL = 0x75786f, WALL_S = 0x6b6e66, CEIL = 0x8f918b, WOOD_D = 0x2e2119, WOOD = 0x4a3324;

const roof = new THREE.Group(); scene.add(roof);               // ceiling: hidden from above
const southWall = new THREE.Group(); scene.add(southWall);     // hidden in the doll's house
const outside = new THREE.Group(); scene.add(outside);
const tall = new THREE.Group(); scene.add(tall);               // the storey above, the neighbours: eye-level only

const wallTex = canvasTex(256, 256, (g, w, h) => {
  g.fillStyle = '#7b7e75'; g.fillRect(0, 0, w, h);
  for (let i = 0; i < 60; i++) {                               // stains and patches
    g.fillStyle = `rgba(${90 + rnd() * 50 | 0},${95 + rnd() * 50 | 0},${85 + rnd() * 45 | 0},${0.06 + rnd() * 0.12})`;
    g.beginPath(); g.ellipse(rnd() * w, rnd() * h, 8 + rnd() * 40, 6 + rnd() * 30, rnd() * 3, 0, 7); g.fill();
  }
  for (let i = 0; i < 240; i++) { g.fillStyle = `rgba(40,42,38,${rnd() * 0.1})`; g.fillRect(rnd() * w, rnd() * h, 1.5, 1.5); }
}, [3.8 / 1.6, 2.6 / 1.6]);
const wallMat = new THREE.MeshLambertMaterial({ map: wallTex });
const wallS = wallMat;
const floorTex = canvasTex(256, 256, (g, w, h) => {
  g.fillStyle = '#3f4143'; g.fillRect(0, 0, w, h);
  for (let i = 0; i < 900; i++) { g.fillStyle = `rgba(${150 + rnd() * 60 | 0},${150 + rnd() * 60 | 0},${155 + rnd() * 60 | 0},${rnd() * 0.14})`; g.fillRect(rnd() * w, rnd() * h, 1 + rnd() * 2, 1 + rnd() * 2); }
  for (let i = 0; i < 14; i++) {                               // scuffs and wet-looking patches
    g.fillStyle = `rgba(20,22,26,${0.08 + rnd() * 0.16})`;
    g.beginPath(); g.ellipse(rnd() * w, rnd() * h, 12 + rnd() * 46, 6 + rnd() * 22, rnd() * 3, 0, 7); g.fill();
  }
}, [3.8 / 2.2, 4.6 / 2.2]);
const floorMat = new THREE.MeshLambertMaterial({ map: floorTex });
{
  const f = new THREE.Mesh(new THREE.PlaneGeometry(RX1 - RX0, RZ1 - RZ0), floorMat);
  f.rotation.x = -Math.PI / 2; f.position.set((RX0 + RX1) / 2, 0, (RZ0 + RZ1) / 2); f.receiveShadow = true; scene.add(f);
}
// ceiling
slab(RX0 - WT, RX1 + WT, RH, RH + 0.08, RZ0 - WT, RZ1 + WT, CEIL, { parent: roof, cast: true });

// west wall: door opening, switch pillar, sidelight opening, then solid to the south
slab(RX0 - WT, RX0, 0, RH, RZ0 - WT, DOOR.z0, WALL_S);
slab(RX0 - WT, RX0, DOOR.h, RH, DOOR.z0, DOOR.z1, WALL_S);
slab(RX0 - WT, RX0, 0, RH, DOOR.z1, SIDE.z0, WALL_S);
slab(RX0 - WT, RX0, 0, SIDE.y0, SIDE.z0, SIDE.z1, WALL_S);
slab(RX0 - WT, RX0, SIDE.y1, RH, SIDE.z0, SIDE.z1, WALL_S);
slab(RX0 - WT, RX0, 0, RH, SIDE.z1, RZ1 + WT, WALL_S);
// north wall: window opening
slab(RX0 - WT, WIN.x0, 0, RH, RZ0 - WT, RZ0, wallMat);
slab(WIN.x1, RX1 + WT, 0, RH, RZ0 - WT, RZ0, wallMat);
slab(WIN.x0, WIN.x1, 0, WIN.y0, RZ0 - WT, RZ0, wallMat);
slab(WIN.x0, WIN.x1, WIN.y1, RH, RZ0 - WT, RZ0, wallMat);
// east wall
slab(RX1, RX1 + WT, 0, RH, RZ0 - WT, RZ1 + WT, wallMat);
// south wall (the camera side; away in the doll's house)
slab(RX0 - WT, RX1 + WT, 0, RH, RZ1, RZ1 + WT, WALL_S, { parent: southWall, cast: true });

// ---------------------------------------------------------------- the window: rain glass and venetian blinds
const rainTex = canvasTex(256, 256, (g, w, h) => {
  g.clearRect(0, 0, w, h);
  for (let i = 0; i < 110; i++) {                              // runs on the glass
    const x = rnd() * w, y0 = rnd() * 150, len = 40 + rnd() * 140;
    g.strokeStyle = `rgba(226,238,246,${0.22 + rnd() * 0.4})`;
    g.lineWidth = 1 + rnd() * 2.2;
    g.beginPath(); g.moveTo(x, y0); g.lineTo(x + (rnd() - 0.5) * 5, y0 + len); g.stroke();
  }
  for (let i = 0; i < 320; i++) { g.fillStyle = `rgba(236,245,250,${0.2 + rnd() * 0.45})`; g.beginPath(); g.arc(rnd() * w, rnd() * h, 0.7 + rnd() * 1.7, 0, 7); g.fill(); }
});
const winGroup = new THREE.Group(); scene.add(winGroup);
const REVEAL = 0x9aa096;
slab(WIN.x0 - 0.01, WIN.x0, WIN.y0, WIN.y1, RZ0 - WT, RZ0, REVEAL, { parent: winGroup });
slab(WIN.x1, WIN.x1 + 0.01, WIN.y0, WIN.y1, RZ0 - WT, RZ0, REVEAL, { parent: winGroup });
slab(WIN.x0, WIN.x1, WIN.y1, WIN.y1 + 0.01, RZ0 - WT, RZ0, REVEAL, { parent: winGroup });
slab(WIN.x0 - 0.05, WIN.x1 + 0.05, WIN.y0 - 0.04, WIN.y0, RZ0 - WT, RZ0 + 0.04, 0x8f958b, { parent: winGroup });  // the sill
const WFRAME = 0x8d9391, GZ = RZ0 - WT + 0.05;
slab(WIN.x0, WIN.x1, WIN.y0, WIN.y0 + 0.04, GZ - 0.02, GZ + 0.03, WFRAME, { parent: winGroup });
slab(WIN.x0, WIN.x1, WIN.y1 - 0.04, WIN.y1, GZ - 0.02, GZ + 0.03, WFRAME, { parent: winGroup });
slab(WIN.x0, WIN.x0 + 0.04, WIN.y0, WIN.y1, GZ - 0.02, GZ + 0.03, WFRAME, { parent: winGroup });
slab(WIN.x1 - 0.04, WIN.x1, WIN.y0, WIN.y1, GZ - 0.02, GZ + 0.03, WFRAME, { parent: winGroup });
slab((WIN.x0 + WIN.x1) / 2 - 0.02, (WIN.x0 + WIN.x1) / 2 + 0.02, WIN.y0, WIN.y1, GZ - 0.02, GZ + 0.03, WFRAME, { parent: winGroup });  // the meeting stile
const glassM = new THREE.MeshBasicMaterial({ map: rainTex, transparent: true, depthWrite: false, color: 0xcfdde8, side: THREE.DoubleSide });
const glass = new THREE.Mesh(new THREE.PlaneGeometry(WIN.x1 - WIN.x0 - 0.08, WIN.y1 - WIN.y0 - 0.08), glassM);
glass.position.set((WIN.x0 + WIN.x1) / 2, (WIN.y0 + WIN.y1) / 2, GZ); winGroup.add(glass);
// the venetian blinds: slats from the head rail down to just above the sill, tilted closed
const BLINDS = new THREE.Group(); scene.add(BLINDS);
{
  const slatMat = mat(0x969a92, { side: THREE.DoubleSide });
  const w = WIN.x1 - WIN.x0 - 0.1;
  slab(WIN.x0 + 0.03, WIN.x1 - 0.03, WIN.y1 - 0.07, WIN.y1 - 0.02, RZ0 + 0.06, RZ0 + 0.13, 0xa8aaa3, { parent: BLINDS });   // head rail
  for (let y = WIN.y1 - 0.10; y > WIN.y0 + 0.04; y -= 0.031) {
    const s = box(w, 0.006, 0.045, (WIN.x0 + WIN.x1) / 2, y, RZ0 + 0.10, slatMat, { parent: BLINDS });
    s.rotation.x = 0.42;
  }
  for (const x of [WIN.x0 + 0.16, (WIN.x0 + WIN.x1) / 2 + 0.28, WIN.x1 - 0.16])                 // the three cords
    box(0.006, WIN.y1 - WIN.y0 - 0.1, 0.006, x, (WIN.y0 + WIN.y1) / 2, RZ0 + 0.135, 0x9d9f98, { parent: BLINDS });
}

// ---------------------------------------------------------------- outside: the elevated railway and the rain
let trainM;
const rail = new THREE.Group(); outside.add(rail);             // a stand-in: the city map (world.js) has the real one
{
  // The railway, along the building's side and away past the window. [x, z] of its near face.
  const RAIL = [[-5.75, 4], [-5.75, -6], [-5.6, -12], [-4.9, -18], [-3.4, -24], [-0.8, -30], [3.2, -35.5], [9, -40], [16, -43]];
  // an upright band along that line, y0..y1; the texture repeats every `rep` metres
  const band = (y0, y1, m, off = 0, rep = 14) => {
    const pos = [], uv = [], idx = []; let d = 0;
    RAIL.forEach(([x, z], i) => {
      if (i) d += Math.hypot(x - RAIL[i - 1][0], z - RAIL[i - 1][1]);
      pos.push(x - off, y0, z, x - off, y1, z); uv.push(d / rep, 0, d / rep, 1);
      if (i) { const k = i * 2; idx.push(k - 2, k - 1, k, k - 1, k + 1, k); }
    });
    const g = new THREE.BufferGeometry();
    g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
    g.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2));
    g.setIndex(idx); g.computeVertexNormals();
    const o = new THREE.Mesh(g, m); rail.add(o); return o;
  };
  band(0.95, 2.55, mat(0x23262b, { side: THREE.DoubleSide }));                   // the deck's girder
  band(2.55, 3.2, mat(0x2c3036, { side: THREE.DoubleSide }), 0.05);              // the parapet
  {                                                                              // the top of the deck
    const pos = [], idx = [];
    RAIL.forEach(([x, z], i) => { pos.push(x - 0.05, 2.56, z, x - 6, 2.56, z - 2); if (i) { const k = i * 2; idx.push(k - 2, k - 1, k, k - 1, k + 1, k); } });
    const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setIndex(idx); g.computeVertexNormals();
    rail.add(new THREE.Mesh(g, mat(0x3a4046, { side: THREE.DoubleSide })));
  }
  // the train: lit windows on a dark body
  const trainTex = canvasTex(512, 96, (g, w, h) => {
    g.fillStyle = '#1a1e24'; g.fillRect(0, 0, w, h);
    for (let x = 8; x < w - 20; x += 44) {
      g.fillStyle = rnd() < 0.85 ? '#e8d9a8' : '#57534a';
      g.fillRect(x, 18, 30, 42);
      g.fillStyle = 'rgba(30,34,40,0.55)'; g.fillRect(x + 14, 18, 2, 42);
    }
    g.fillStyle = '#12151a'; g.fillRect(0, 66, w, 30);
  }, [1, 1]);
  trainM = glow(0xffffff, { side: THREE.DoubleSide }); trainM.map = trainTex;
  band(2.65, 5.2, trainM, 0.6);
  for (let z = 2; z > -12; z -= 6) slab(-6.6, -5.9, -3.56, 0.95, z - 0.35, z + 0.35, 0x1d2024, { parent: rail });   // piers
  // rain, over the street and the railway
  const rain = new THREE.Group(); scene.add(rain);
  const pts = [];
  for (let i = 0; i < 700; i++) {
    const x = -6 + rnd() * 12, z = -4.9 + rnd() * 2.0, y = rnd() * 4.5, l = 0.25 + rnd() * 0.3;
    pts.push(x, y, z, x + 0.01, y - l, z);
  }
  const geo = new THREE.BufferGeometry(); geo.setAttribute('position', new THREE.Float32BufferAttribute(pts, 3));
  rain.add(new THREE.LineSegments(geo, new THREE.LineBasicMaterial({ color: 0x9ab8d0, transparent: true, opacity: 0.4 })));
  // the storey above, for eye-level stills only (412 has a third floor; the map puts scene 98's roof here)
  slab(RX0 - WT, RX1 + WT, RH + 0.08, 5.6, RZ0 - WT, RZ1 + WT, 0x4a4d51, { parent: tall, cast: true }).userData.standIn = true;
}
rail.traverse((o) => { o.userData.standIn = true; });

// ---------------------------------------------------------------- the stairwell outside the door (242, 193)
const STREET = -3.56;                                           // the street, one floor down
const WELL = { x0: -5.55, x1: RX0 - WT, z0: RZ0, z1: -0.25 };   // inside faces: west, east (the office wall), front, back
const HALF = STREET / 2 - 0.05;                                 // the half-landing
const FLT = { x0: WELL.x1 - 0.5, tread: 0.24, a: [WELL.z0, -1.42], b: [-1.28, WELL.z1], n: 9 };   // flight a: door to half-landing; b: on down
const stepX = (i) => FLT.x0 - FLT.tread * i;                    // the front edge of step i, going down from the door
const stepY = (i) => HALF / FLT.n * i;
let bulbM;
{
  const PLASTER = 0x7d8478, STEP = 0x5b5f58, STEP_D = 0x484c47, o = { parent: outside };
  const xh = stepX(FLT.n - 1);                                  // where the half-landing starts
  slab(FLT.x0, WELL.x1, -0.14, 0, WELL.z0, WELL.z1, STEP, o);                                        // the top landing
  slab(WELL.x0, xh, HALF - 0.14, HALF, WELL.z0, WELL.z1, STEP, o);                                   // the half-landing
  for (let i = 1; i < FLT.n; i++) {
    slab(stepX(i), stepX(i - 1), stepY(i) - 0.24, stepY(i), ...FLT.a, i % 2 ? STEP : STEP_D, o);     // down from the door
    const y = HALF + (STREET - HALF) / FLT.n * i;
    slab(xh + FLT.tread * (i - 1), xh + FLT.tread * i, y - 0.24, y, ...FLT.b, i % 2 ? STEP : STEP_D, o);   // and back down
  }
  slab(WELL.x0, WELL.x1, STREET - 0.1, STREET, WELL.z0, WELL.z1, STEP_D, o);                         // the street floor
  // the walls: the front one has the street door; the far end is under the railway's edge, so it is only that high
  const door = { x0: -3.15, x1: -2.3, h: 2.05 }, zf = [WELL.z0 - WT, WELL.z0], LOW = 0.9, xl = -4.5;
  slab(door.x1, WELL.x1, STREET, RH, ...zf, PLASTER, o);
  slab(door.x0, door.x1, STREET + door.h, RH, ...zf, PLASTER, o);
  slab(xl, door.x0, STREET, RH, ...zf, PLASTER, o);
  slab(WELL.x0 - WT, xl, STREET, LOW, ...zf, PLASTER, o);
  slab(xl, WELL.x1, STREET, RH, WELL.z1, WELL.z1 + WT, PLASTER, o);                                  // the back wall
  slab(WELL.x0 - WT, xl, STREET, LOW, WELL.z1, WELL.z1 + WT, PLASTER, o);
  slab(WELL.x0 - WT, WELL.x0, STREET, LOW, WELL.z0 - WT, WELL.z1 + WT, PLASTER, o);                  // the far end
  slab(WELL.x0 - WT, xl, LOW, LOW + 0.05, WELL.z0 - WT, WELL.z1 + WT, PLASTER, { parent: roof });
  slab(xl - 0.1, xl, LOW, RH, WELL.z0 - WT, WELL.z1 + WT, PLASTER, o);
  slab(xl - 0.1, WELL.x1, RH, RH + 0.08, WELL.z0 - WT, WELL.z1 + WT, CEIL, { parent: roof });
  slab(WELL.x1, WELL.x1 + 0.05, STREET, -0.14, WELL.z0, WELL.z1, PLASTER, o);                        // under the office floor
  // the street door, seen from outside in 412: a narrow metal door under a strip light
  slab(door.x0, door.x1, STREET, STREET + door.h, WELL.z0 - 0.1, WELL.z0 - 0.05, 0x555c59, o);
  slab(door.x0 + 0.12, door.x1 - 0.12, STREET + 0.25, STREET + 1.8, WELL.z0 - 0.115, WELL.z0 - 0.1, 0x3b4341, o);
  box(0.6, 0.06, 0.1, (door.x0 + door.x1) / 2, STREET + door.h + 0.14, WELL.z0 - WT - 0.06, glow(0xe9f2dc), o);
  // the wet little window under the landing (242: beyond the handrail, one level down)
  slab(WELL.x1 - 0.03, WELL.x1, -1.55, -0.75, -1.05, -0.45, 0x5d615e, o);
  { const w = new THREE.Mesh(new THREE.PlaneGeometry(0.5, 0.7), new THREE.MeshBasicMaterial({ map: rainTex, color: 0x7f9cb4 }));
    w.rotation.y = -Math.PI / 2; w.position.set(WELL.x1 - 0.035, -1.15, -0.75); outside.add(w); }
  // the wooden handrail on white balusters, between the two flights
  const zr = (FLT.a[1] + FLT.b[0]) / 2, top = [FLT.x0 + 0.05, 0.92], bot = [xh, HALF + 0.92];
  const len = Math.hypot(top[0] - bot[0], top[1] - bot[1]);
  box(len + 0.1, 0.06, 0.07, (top[0] + bot[0]) / 2, (top[1] + bot[1]) / 2, zr, 0x7a5230, o).rotation.z = Math.atan2(top[1] - bot[1], top[0] - bot[0]);
  box(0.08, 1.0, 0.08, bot[0] - 0.02, HALF + 0.5, zr, 0xb9bbb0, o);                                  // the newel at the bottom
  for (let i = 1; i < FLT.n; i++) box(0.025, 0.86, 0.025, stepX(i) + 0.12, stepY(i) + 0.45, zr, 0xb9bbb0, o);
  slab(FLT.x0 - 0.02, FLT.x0 + 0.04, 0.9, 0.96, zr, WELL.z1, 0x7a5230, o);                           // and across the top, over the lower flight
  for (let z = zr + 0.15; z < WELL.z1; z += 0.16) box(0.025, 0.9, 0.025, FLT.x0 + 0.01, 0.45, z, 0xb9bbb0, o);
  // the electric meter and the bare bulb, on the wall across from the handrail
  slab(-4.05, -3.6, -0.35, 0.45, WELL.z0, WELL.z0 + 0.03, 0x8d8f80, o);
  slab(-3.96, -3.69, -0.15, 0.25, WELL.z0 + 0.03, WELL.z0 + 0.17, 0x6b7274, o);
  slab(-3.9, -3.75, -0.32, -0.15, WELL.z0 + 0.03, WELL.z0 + 0.13, 0x25282a, o);
  for (const x of [-3.88, -3.78]) slab(x - 0.012, x + 0.012, 0.25, RH, WELL.z0, WELL.z0 + 0.03, 0x9a9f96, o);
  bulbM = glow(0xffd9a0);
  const bulb = new THREE.Mesh(new THREE.SphereGeometry(0.05, 12, 8), bulbM); bulb.position.set(-3.5, 0.95, WELL.z0 + 0.12); outside.add(bulb);
}

// ---------------------------------------------------------------- the door (frosted glass, JACK) and the sidelight
const doorPivot = new THREE.Group(); doorPivot.position.set(RX0 + 0.02, 0, DOOR.z0); scene.add(doorPivot);
window.__door = doorPivot;                                      // a debug handle
const frostTex = canvasTex(256, 256, (g, w, h) => {
  g.fillStyle = '#aeb6b8'; g.fillRect(0, 0, w, h);
  for (let i = 0; i < 1800; i++) { g.fillStyle = `rgba(${i % 2 ? '255,255,255' : '80,92,98'},${rnd() * 0.22})`; g.fillRect(rnd() * w, rnd() * h, 1 + rnd() * 2, 1 + rnd() * 2); }
});
const jackGlassTex = canvasTex(256, 448, (g, w, h) => {
  g.fillStyle = '#aeb6b8'; g.fillRect(0, 0, w, h);
  for (let i = 0; i < 1600; i++) { g.fillStyle = `rgba(255,255,255,${rnd() * 0.22})`; g.fillRect(rnd() * w, rnd() * h, 1 + rnd() * 2, 1 + rnd() * 2); }
  for (let i = 0; i < 900; i++) { g.fillStyle = `rgba(80,92,98,${rnd() * 0.28})`; g.fillRect(rnd() * w, rnd() * h, 1 + rnd() * 2, 1 + rnd() * 2); }
  g.fillStyle = '#181a1c'; g.font = '700 66px "DejaVu Sans", sans-serif'; g.textAlign = 'center'; g.textBaseline = 'middle';
  g.fillText('JACK', w / 2, h * 0.30);
});
const jackGlassM = new THREE.MeshBasicMaterial({ map: jackGlassTex, side: THREE.DoubleSide, color: 0xdfe7e9 });
{
  const leaf = slab(-0.022, 0.022, 0, DOOR.h - 0.02, 0, (DOOR.z1 - DOOR.z0 - 0.04), WOOD, { parent: doorPivot, cast: true });
  leaf.material = mat(0x6a6f6b);                              // painted a shade darker than the wall
  // the glazed upper panel
  const gw = (DOOR.z1 - DOOR.z0) - 0.16;
  const dw = DOOR.z1 - DOOR.z0;
  const pane = new THREE.Mesh(new THREE.PlaneGeometry(gw, 0.86), jackGlassM);
  pane.rotation.y = Math.PI / 2; pane.position.set(0.024, 1.5, gw / 2 + 0.06); doorPivot.add(pane);
  const pane2 = pane.clone(); pane2.rotation.y = -Math.PI / 2; pane2.position.x = -0.024; doorPivot.add(pane2);
  // rails round the glass
  slab(-0.026, 0.026, 1.0, 1.06, 0, dw - 0.04, 0x6a6f6b, { parent: doorPivot });
  slab(-0.026, 0.026, 1.94, DOOR.h - 0.02, 0, dw - 0.04, 0x6a6f6b, { parent: doorPivot });
  slab(-0.026, 0.026, 1.0, 1.94, 0.04, 0.09, 0x6a6f6b, { parent: doorPivot });
  slab(-0.026, 0.026, 1.0, 1.94, dw - 0.09, dw - 0.04, 0x6a6f6b, { parent: doorPivot });
  // the lever handle, room side (south latch edge, matching 415/417)
  box(0.05, 0.03, 0.16, 0.05, 1.0, dw - 0.14, 0xb9bcbd, { parent: doorPivot });
  box(0.02, 0.1, 0.03, 0.03, 0.95, dw - 0.10, 0x8f9294, { parent: doorPivot });
}
// the door frame
for (const z of [DOOR.z0, DOOR.z1]) slab(RX0 - 0.03, RX0 + 0.02, 0, DOOR.h + 0.05, z - 0.04, z + 0.04, 0x5d615e);
slab(RX0 - 0.03, RX0 + 0.02, DOOR.h, DOOR.h + 0.05, DOOR.z0 - 0.04, DOOR.z1 + 0.04, 0x5d615e);
// the light switch, south of the door
slab(RX0 - 0.012, RX0 + 0.012, 1.16, 1.3, DOOR.z1 - 0.24, DOOR.z1 - 0.1, 0xdcdcd2);
// the fixed frosted sidelight
{
  const sideM = new THREE.MeshBasicMaterial({ map: frostTex, color: 0xb9c9d6, side: THREE.DoubleSide });   // frosted: the stairwell is indoors, so no rain on it
  const pane = new THREE.Mesh(new THREE.PlaneGeometry(SIDE.z1 - SIDE.z0 - 0.1, SIDE.y1 - SIDE.y0 - 0.1), sideM);
  pane.rotation.y = Math.PI / 2; pane.position.set(RX0 + 0.005, (SIDE.y0 + SIDE.y1) / 2, (SIDE.z0 + SIDE.z1) / 2); scene.add(pane);
  for (const z of [SIDE.z0, SIDE.z1]) slab(RX0 - 0.03, RX0 + 0.02, 0, RH, z - 0.04, z + 0.04, 0x5d615e);
  slab(RX0 - 0.03, RX0 + 0.02, SIDE.y0 - 0.05, SIDE.y0, SIDE.z0 - 0.04, SIDE.z1 + 0.04, 0x5d615e);
  slab(RX0 - 0.03, RX0 + 0.02, SIDE.y1, SIDE.y1 + 0.05, SIDE.z0 - 0.04, SIDE.z1 + 0.04, 0x5d615e);
  slab(RX0 - 0.03, RX0 + 0.02, 0, SIDE.y0, SIDE.z0 - 0.04, SIDE.z1 + 0.04, WALL_S);
  slab(RX0 - 0.03, RX0 + 0.02, SIDE.y1 + 0.05, RH, SIDE.z0 - 0.04, SIDE.z1 + 0.04, WALL_S);
  window.__sideM = sideM;
}

// ---------------------------------------------------------------- the grey steel cupboard under the window
const CUP = { x0: -0.92, x1: 1.05, z0: RZ0 + 0.1, z1: -1.98, h: 0.78 };
const cupboard = new THREE.Group(); scene.add(cupboard);
{
  const steel = 0x878c8d, steelTop = 0x9aa0a1;
  slab(CUP.x0, CUP.x1, 0, CUP.h, CUP.z0, CUP.z1, steel, { parent: cupboard, cast: true });
  slab(CUP.x0 - 0.01, CUP.x1 + 0.01, CUP.h, CUP.h + 0.03, CUP.z0 - 0.01, CUP.z1 + 0.01, steelTop, { parent: cupboard });
  slab(CUP.x0 + 0.04, CUP.x1 - 0.04, 0.05, CUP.h - 0.05, CUP.z1 + 0.005, CUP.z1 + 0.02, 0x767b7c, { parent: cupboard });  // the front recess
  // the west door, hinged at its west edge, swings out into the room (scene 11: "pulls its door open")
  const cdoor = new THREE.Group(); cdoor.position.set(CUP.x0 + 0.05, 0, CUP.z1 + 0.01); cupboard.add(cdoor);
  window.__cdoor = cdoor;
  slab(0, 0.93, 0.07, CUP.h - 0.06, -0.02, 0.02, 0x8d9294, { parent: cdoor, cast: true });
  box(0.14, 0.03, 0.03, 0.8, (CUP.h - 0.06) / 2 + 0.07, 0.03, 0x5f6466, { parent: cdoor });           // the handle
  slab(0.08, CUP.x1 - 0.05, 0.07, CUP.h - 0.06, CUP.z1 - 0.01, CUP.z1 + 0.03, 0x8d9294, { parent: cupboard }); // the east door, flush with the west leaf
  box(0.04, 0.16, 0.03, 0.14, 0.39, CUP.z1 + 0.04, 0x5f6466, { parent: cupboard });                       // its pull, at the seam
  // inside: the cardboard box he has kept behind the files (scene 11)
  slab(CUP.x0 + 0.1, CUP.x0 + 0.6, 0.07, 0.4, CUP.z0 + 0.04, CUP.z0 + 0.42, 0xa38b62, { parent: cupboard, cast: true });
  slab(CUP.x0 + 0.09, CUP.x0 + 0.61, 0.4, 0.43, CUP.z0 + 0.03, CUP.z0 + 0.43, 0x8d7752, { parent: cupboard });
}
// on the cupboard top: the tape machine, the papers, the binders and the card tray
{
  const top = CUP.h + 0.03;
  box(0.3, 0.13, 0.24, -0.35, top + 0.065, -2.2, 0x8f8a80, { cast: true });                            // the tape calculator
  box(0.05, 0.05, 0.05, -0.35, top + 0.15, -2.31, 0xd8d4c8);
  box(0.02, 0.1, 0.14, -0.2, top + 0.1, -2.2, 0x6f6a60);
  for (let i = 0; i < 5; i++) box(0.26, 0.02, 0.2, -0.02, top + 0.012 + i * 0.021, -2.22, i % 2 ? 0xb7a98d : 0xc6bda6);  // the stacked papers
  const binders = [0x39424e, 0x2f3a44, 0x4a5560, 0x39424e, 0x57616c];
  binders.forEach((c, i) => {                                                                          // the ring binders, standing
    const b = box(0.06, 0.32, 0.24, 0.34 + i * 0.075, top + 0.16, -2.26, c, { cast: true });
    b.rotation.z = (rnd() - 0.5) * 0.06;
    box(0.062, 0.05, 0.1, 0.34 + i * 0.075, top + 0.28, -2.14, 0xd9d6ca);
  });
  slab(0.78, 0.98, top, top + 0.16, -2.34, -2.12, 0x4d545a, { cast: true });                           // the card tray
  for (let i = 0; i < 5; i++) slab(0.79, 0.97, top + 0.03 + i * 0.026, top + 0.045 + i * 0.026, -2.33, -2.13, 0xb0a58a);
  box(0.2, 0.1, 0.15, -0.72, top + 0.05, -2.24, 0x6d675c, { cast: true });                            // a box file at the west end
}

// ---------------------------------------------------------------- the filing cabinet and the CRT
const FC = { x0: 1.12, x1: 1.74, z0: RZ0 + 0.08, z1: -1.84, h: 1.34 };
{
  slab(FC.x0, FC.x1, 0, FC.h, FC.z0, FC.z1, 0x565b5c, { cast: true });
  for (let i = 0; i < 4; i++) {
    const y0 = 0.05 + i * 0.32;
    slab(FC.x0 + 0.02, FC.x1 - 0.02, y0, y0 + 0.3, FC.z1 - 0.01, FC.z1 + 0.01, 0x5f6566);            // the drawer front
    box(0.16, 0.04, 0.03, (FC.x0 + FC.x1) / 2, y0 + 0.24, FC.z1 + 0.02, 0x9aa0a1);                    // the handle
    box(0.11, 0.05, 0.012, (FC.x0 + FC.x1) / 2, y0 + 0.13, FC.z1 + 0.018, 0xc9c6b8);                  // the label
  }
  slab(FC.x0 - 0.01, FC.x1 + 0.01, FC.h, FC.h + 0.03, FC.z0 - 0.01, FC.z1 + 0.01, 0x616768);
}
// the small CRT on the cabinet, angled towards the desk, playing the samurai film (muted)
const TV = { x: 1.43, y: FC.h + 0.03, z: -2.12 };
const tvGroup = new THREE.Group(); tvGroup.position.set(TV.x, TV.y + 0.2, TV.z); tvGroup.rotation.y = -0.38; scene.add(tvGroup);
const tvFilmTex = canvasTex(160, 120, (g, w, h) => {
  g.fillStyle = '#8d9298'; g.fillRect(0, 0, w, h);
  g.fillStyle = '#b9bec4'; g.fillRect(0, 0, w, 46);
  g.fillStyle = '#3c4046';                                                   // two swordsmen, mid-duel
  g.fillRect(52, 34, 16, 52); g.beginPath(); g.arc(60, 28, 9, 0, 7); g.fill();
  g.fillRect(94, 40, 15, 48); g.beginPath(); g.arc(101, 34, 8, 0, 7); g.fill();
  g.strokeStyle = '#23262a'; g.lineWidth = 3; g.beginPath(); g.moveTo(68, 44); g.lineTo(112, 26); g.stroke();
  g.fillStyle = '#5a5f66'; g.fillRect(0, 86, w, 34);
});
const tvStaticTex = canvasTex(64, 48, (g, w, h) => {
  const d = g.createImageData(w, h);
  for (let i = 0; i < d.data.length; i += 4) { const v = 40 + Math.random() * 180; d.data[i] = d.data[i + 1] = d.data[i + 2] = v; d.data[i + 3] = 255; }
  g.putImageData(d, 0, 0);
});
const tvScreenM = new THREE.MeshBasicMaterial({ map: tvFilmTex });
{
  box(0.54, 0.42, 0.46, 0, 0, 0, 0x232527, { parent: tvGroup, cast: true });                          // the body
  box(0.44, 0.32, 0.03, 0, 0.01, 0.235, 0x15171a, { parent: tvGroup });                               // the bezel
  const scr = new THREE.Mesh(new THREE.PlaneGeometry(0.4, 0.29), tvScreenM);
  scr.position.set(0, 0.01, 0.252); tvGroup.add(scr);
  box(0.1, 0.05, 0.04, 0.17, -0.16, 0.24, 0x3a3d40, { parent: tvGroup });                             // the dial
  box(0.5, 0.04, 0.4, 0, -0.23, 0, 0x1b1d1f, { parent: tvGroup });                                    // the feet
}

// ---------------------------------------------------------------- the sofa he has slept on (east wall)
{
  const upholstery = 0x6f675d;
  slab(1.50, 1.94, 0.12, 0.45, -0.20, 1.40, upholstery, { cast: true });                              // the base
  slab(1.84, 1.94, 0.45, 0.92, -0.20, 1.40, upholstery, { cast: true });                              // the back, at the wall
  slab(1.50, 1.94, 0.45, 0.64, -0.20, -0.06, upholstery, { cast: true });                             // the arms
  slab(1.50, 1.94, 0.45, 0.64, 1.26, 1.40, upholstery, { cast: true });
  slab(1.52, 1.86, 0.45, 0.53, -0.04, 1.24, 0x7a7268);                                               // the seat cushions
  slab(1.86, 1.93, 0.55, 0.86, -0.1, 1.3, 0x776f65);                                                 // the back cushion
  for (const z of [0.4, 0.9]) slab(1.86, 1.93, 0.55, 0.86, z - 0.01, z + 0.01, 0x55504a);            // the seams
  for (const z of [-0.16, 1.36]) for (const x of [1.56, 1.88]) box(0.05, 0.12, 0.05, x, 0.06, z, 0x33302b);
  // the blanket, thrown back and rumpled
  const blanket = 0x9c9484;
  slab(1.53, 1.85, 0.53, 0.60, 0.55, 1.30, blanket, { cast: true });
  slab(1.55, 1.83, 0.58, 0.66, 0.7, 1.1, blanket, { cast: true });
  const fold = slab(1.58, 1.8, 0.6, 0.7, 0.8, 1.0, 0x8f8878, { cast: true }); fold.rotation.x = 0.12;
  slab(1.6, 1.86, 0.45, 0.55, 1.15, 1.38, 0x938c7c, { cast: true });
}

// ---------------------------------------------------------------- the desk, the lamp and the phone
// Rotated 90 deg so the long axis runs NORTH-SOUTH (0.90 m E-W x 1.80 m N-S), narrow end facing south
// (164-depends-whos-calling.jpg, 165-face-up.jpg, 415-four-days.jpg). Shifted slightly west for sofa clearance.
const DESK = { x0: -0.56, x1: 0.34, z0: -0.98, z1: 0.82, y: 0.75 };
const DESK_CX = (DESK.x0 + DESK.x1) / 2, DESK_CZ = (DESK.z0 + DESK.z1) / 2;
const deskWoodTex = canvasTex(256, 512, (g, w, h) => {
  g.fillStyle = '#5b4028'; g.fillRect(0, 0, w, h);
  for (let i = 0; i < 24; i++) {                               // planks and grain running N-S
    const x = i * 11 + rnd() * 3;
    g.fillStyle = `rgba(${60 + rnd() * 40 | 0},${40 + rnd() * 26 | 0},${22 + rnd() * 16 | 0},${0.35 + rnd() * 0.4})`;
    g.fillRect(x, 0, 8, h);
    g.strokeStyle = `rgba(30,20,10,${0.2 + rnd() * 0.3})`; g.lineWidth = 1;
    g.beginPath(); g.moveTo(x + 9, 0); g.lineTo(x + 9, h); g.stroke();
  }
  for (let i = 0; i < 200; i++) {                              // the scratches of twenty years
    g.strokeStyle = `rgba(210,180,140,${0.05 + rnd() * 0.14})`; g.lineWidth = 1;
    const x = rnd() * w, y = rnd() * h; g.beginPath(); g.moveTo(x, y); g.lineTo(x + (rnd() - 0.5) * 8, y + (rnd() - 0.5) * 60); g.stroke();
  }
}, [0.9 / 0.45, 1.8 / 0.9]);
const deskMat = new THREE.MeshLambertMaterial({ map: deskWoodTex });
{
  // Thick overhanging top slab with slim chamfer shadow lip
  const top = new THREE.Mesh(new THREE.BoxGeometry(DESK.x1 - DESK.x0, 0.05, DESK.z1 - DESK.z0), deskMat);
  top.position.set(DESK_CX, DESK.y - 0.025, DESK_CZ);
  top.castShadow = true; top.receiveShadow = true; scene.add(top);
  slab(DESK.x0 + 0.02, DESK.x1 - 0.02, DESK.y - 0.068, DESK.y - 0.05, DESK.z0 + 0.02, DESK.z1 - 0.02, WOOD_D);
  // Solid panelled south narrow end (facing camera in 164 / 415)
  const sEnd = box(0.84, DESK.y - 0.05, 0.06, DESK_CX, (DESK.y - 0.05) / 2, DESK.z1 - 0.05, deskMat, { cast: true });
  sEnd.receiveShadow = true;
  for (const sx of [-0.34, 0.34]) box(0.06, DESK.y - 0.06, 0.072, DESK_CX + sx, (DESK.y - 0.06) / 2, DESK.z1 - 0.05, WOOD_D); // corner stiles
  slab(DESK_CX - 0.31, DESK_CX + 0.31, 0.08, DESK.y - 0.14, DESK.z1 - 0.025, DESK.z1 - 0.014, WOOD_D); // recessed panel shadow
  // 3-drawer wooden pedestal at north end (Jack's right knee, 165-face-up.jpg), drawers facing east (+x)
  const pedZ0 = DESK.z0 + 0.03, pedZ1 = DESK.z0 + 0.46;
  const ped = slab(DESK.x0 + 0.04, DESK.x1 - 0.04, 0.06, DESK.y - 0.05, pedZ0, pedZ1, deskMat, { cast: true });
  ped.receiveShadow = true;
  for (const [px, pz] of [[DESK.x0 + 0.07, pedZ0 + 0.03], [DESK.x1 - 0.07, pedZ0 + 0.03], [DESK.x0 + 0.07, pedZ1 - 0.03], [DESK.x1 - 0.07, pedZ1 - 0.03]]) {
    box(0.05, 0.06, 0.05, px, 0.03, pz, WOOD_D);
  }
  for (let i = 0; i < 3; i++) {
    const dy0 = 0.09 + i * 0.195;
    slab(DESK.x1 - 0.045, DESK.x1 - 0.024, dy0, dy0 + 0.175, pedZ0 + 0.03, pedZ1 - 0.03, WOOD, { cast: true });
    box(0.018, 0.024, 0.09, DESK.x1 - 0.016, dy0 + 0.088, (pedZ0 + pedZ1) / 2, 0xb5924f); // brass drawer pull
  }
  // Recessed central modesty stretcher & slim upper apron (leaves knee-wells open on both E and W sides)
  slab(DESK_CX - 0.018, DESK_CX + 0.018, 0.24, DESK.y - 0.07, pedZ1, DESK.z1 - 0.08, WOOD_D);
  slab(DESK.x0 + 0.05, DESK.x1 - 0.05, DESK.y - 0.13, DESK.y - 0.07, pedZ1, DESK.z1 - 0.08, WOOD_D);
}
// the green banker's lamp — SW corner: on JACK'S LEFT (facing west) & foreground-left in 164 / 415 / 417
const LAMP = { x: -0.34, z: 0.44 };
const lampGroup = new THREE.Group(); lampGroup.position.set(LAMP.x, DESK.y, LAMP.z); lampGroup.rotation.y = Math.PI * 0.46; scene.add(lampGroup);
const shadeM = glow(0x7fbf4a); shadeM.side = THREE.DoubleSide;
const shadeInM = glow(0xfff0c8); shadeInM.side = THREE.BackSide;
{
  cyl(0.082, 0.108, 0.024, 0, 0.012, 0, 0xa9854a, { parent: lampGroup });                              // stepped brass base
  cyl(0.058, 0.078, 0.018, 0, 0.032, 0, 0xba9654, { parent: lampGroup });
  cyl(0.022, 0.036, 0.048, 0, 0.064, 0, 0xb5924f, { parent: lampGroup });
  const stem = cyl(0.010, 0.012, 0.22, 0, 0.18, -0.02, 0xc09a55, { parent: lampGroup }); stem.rotation.x = -0.32;
  const stem2 = cyl(0.010, 0.010, 0.18, 0, 0.34, 0.01, 0xc09a55, { parent: lampGroup }); stem2.rotation.x = 0.52;
  const arm = cyl(0.010, 0.010, 0.16, 0, 0.41, 0.10, 0xc09a55, { parent: lampGroup }); arm.rotation.x = 1.48;
  // Double-sided emerald cased-glass trough shade + warm inner liner + closed end caps
  const shade = new THREE.Mesh(new THREE.CylinderGeometry(0.115, 0.115, 0.25, 18, 1, true, 0, Math.PI), shadeM);
  shade.rotation.set(0, 0, Math.PI / 2); shade.position.set(0, 0.39, 0.16); shade.scale.set(0.78, 1, 0.88);
  lampGroup.add(shade);
  const inner = new THREE.Mesh(new THREE.CylinderGeometry(0.108, 0.108, 0.242, 16, 1, true, 0, Math.PI), shadeInM);
  inner.rotation.copy(shade.rotation); inner.position.copy(shade.position); inner.scale.copy(shade.scale);
  lampGroup.add(inner);
  for (const sx of [-0.125, 0.125]) {
    const cap = new THREE.Mesh(new THREE.CircleGeometry(0.115, 16, 0, Math.PI), shadeM);
    cap.rotation.y = Math.PI / 2; cap.position.set(sx, 0.39, 0.16); cap.scale.set(0.88, 0.78, 1);
    lampGroup.add(cap);
    cyl(0.010, 0.010, 0.018, sx * 1.04, 0.42, 0.16, 0xc9a45c, { parent: lampGroup }).rotation.z = Math.PI / 2; // pivot thumb screws
  }
  box(0.28, 0.008, 0.009, 0, 0.42, 0.16, 0xc9a45c, { parent: lampGroup });                             // brass swivel bar
  cyl(0.0035, 0.0035, 0.11, 0.01, 0.31, 0.17, 0xd8c890, { parent: lampGroup, seg: 6 });                // pull chain
  const cord = box(0.012, 0.008, 0.22, 0.0, 0.005, -0.14, 0x1c1c1c, { parent: lampGroup });            // cord tucked toward west desk edge
}
// the black rotary phone — the north end, just east of the centre line: on JACK'S RIGHT (facing west), dial angled toward Jack (164 / 165 / 415)
const PHONE = { x: -0.06, z: -0.44 };
const phoneGroup = new THREE.Group(); phoneGroup.position.set(PHONE.x, DESK.y, PHONE.z); phoneGroup.rotation.y = Math.PI * 0.40; scene.add(phoneGroup);
{
  box(0.22, 0.065, 0.21, 0, 0.0325, 0, 0x17181a, { parent: phoneGroup, cast: true });
  box(0.18, 0.048, 0.17, 0, 0.078, -0.01, 0x1d1e21, { parent: phoneGroup });
  const dial = cyl(0.052, 0.052, 0.012, 0, 0.095, 0.055, 0xdcdcd4, { parent: phoneGroup }); dial.rotation.x = 0.62; // tilted rotary dial
  const hub = cyl(0.020, 0.020, 0.016, 0, 0.099, 0.058, 0x1d1e21, { parent: phoneGroup }); hub.rotation.x = 0.62;
  const rest = box(0.23, 0.046, 0.065, 0, 0.128, -0.06, 0x141517, { parent: phoneGroup, cast: true }); // handset
  box(0.058, 0.05, 0.085, -0.095, 0.118, -0.06, 0x141517, { parent: phoneGroup });
  box(0.058, 0.05, 0.085, 0.095, 0.118, -0.06, 0x141517, { parent: phoneGroup });
  const coil = []; for (let i = 0; i < 40; i++) coil.push(-0.11 - i * 0.003, 0.07 - i * 0.0012, -0.02 + Math.sin(i * 0.9) * 0.018);
  const cg = new THREE.BufferGeometry(); cg.setAttribute('position', new THREE.Float32BufferAttribute(coil, 3));
  phoneGroup.add(new THREE.Line(cg, new THREE.LineBasicMaterial({ color: 0x101113 })));               // curled handset cord
}

// ---------------------------------------------------------------- THE TWO CHAIRS
// Brown leather with a dark frame: one at each end of the desk. Chair 1 is Vera's (west, facing east),
// chair 2 is Jack's (east, facing west). Built facing +z, then turned.
const LEATHER = 0x6b4a33, FRAME = 0x2a2622;
function chair() {
  const g = new THREE.Group(); scene.add(g);
  slab(-0.21, 0.21, 0.42, 0.47, -0.20, 0.22, LEATHER, { parent: g, cast: true });                     // the seat
  const back = slab(-0.21, 0.21, 0.47, 0.88, -0.245, -0.20, LEATHER, { parent: g, cast: true });       // the back
  back.rotation.x = -0.1;
  slab(-0.19, 0.19, 0.49, 0.85, -0.26, -0.235, 0x5e3f2c, { parent: g });                              // the back's cushion face
  for (const sx of [-0.185, 0.185]) for (const sz of [-0.18, 0.2])
    slab(sx - 0.016, sx + 0.016, 0, 0.43, sz - 0.016, sz + 0.016, FRAME, { parent: g, cast: true });   // the legs
  for (const sx of [-0.185, 0.185]) slab(sx - 0.014, sx + 0.014, 0.14, 0.17, -0.18, 0.2, FRAME, { parent: g });  // the rails
  for (const sz of [-0.18, 0.2]) slab(-0.185, 0.185, 0.15, 0.18, sz - 0.014, sz + 0.014, FRAME, { parent: g });
  slab(-0.2, 0.2, 0.86, 0.9, -0.27, -0.19, FRAME, { parent: g });                                     // the top rail
  return g;
}
const CHAIR1 = chair();                                                             // Vera's chair, west long side
CHAIR1.position.set(-0.84, 0, 0.10); CHAIR1.rotation.y = Math.PI / 2;
const CHAIR2 = chair();                                                             // Jack's chair, east long side
CHAIR2.position.set(0.66, 0, 0.10); CHAIR2.rotation.y = -Math.PI / 2;

// ---------------------------------------------------------------- props on the desk (state-driven, N-S desk)
const props = new THREE.Group(); scene.add(props);
const P = {};
window.__P = P;                                                 // a debug handle for the props
P.riceball = new THREE.Group(); props.add(P.riceball);
slab(-0.18, 0.02, DESK.y, DESK.y + 0.01, 0.06, 0.22, 0xe8e4d8, { parent: P.riceball });                // wrapper
const ball = new THREE.Mesh(new THREE.SphereGeometry(0.052, 14, 10), mat(0xf2efe6)); ball.position.set(-0.08, DESK.y + 0.048, 0.14); ball.castShadow = true; P.riceball.add(ball);
slab(-0.13, -0.03, DESK.y + 0.028, DESK.y + 0.068, 0.10, 0.18, 0x1d1d1f, { parent: P.riceball });      // nori
P.cup = new THREE.Group(); props.add(P.cup);                                                           // empty cup and spoon (near Jack's left)
cyl(0.042, 0.035, 0.095, 0.14, DESK.y + 0.048, 0.36, 0xdcd9d0, { parent: P.cup });
const spoon = cyl(0.006, 0.006, 0.13, 0.18, DESK.y + 0.095, 0.34, 0xb9bcbe, { parent: P.cup, seg: 6 }); spoon.rotation.z = 0.5;
P.clip = box(0.085, 0.008, 0.045, -0.14, DESK.y + 0.005, -0.06, 0xd8262b, { parent: props, cast: true }); // red bird clip
P.photos = new THREE.Group(); props.add(P.photos);                                                     // envelope & photographs (165)
slab(-0.24, 0.04, DESK.y, DESK.y + 0.012, -0.08, 0.10, 0xcfc4a8, { parent: P.photos });
slab(-0.20, 0.00, DESK.y + 0.012, DESK.y + 0.018, -0.06, 0.08, 0xe6e2d4, { parent: P.photos });
slab(-0.14, 0.00, DESK.y + 0.018, DESK.y + 0.023, -0.04, 0.09, 0xd8d2c0, { parent: P.photos });
P.sketchbook = new THREE.Group(); props.add(P.sketchbook);                                             // sketchbook between them
slab(-0.24, 0.04, DESK.y, DESK.y + 0.032, -0.08, 0.16, 0xcfc8b2, { parent: P.sketchbook, cast: true });
slab(-0.23, 0.03, DESK.y + 0.032, DESK.y + 0.038, -0.07, 0.15, 0xb7ae95, { parent: P.sketchbook });
P.letter = box(0.18, 0.006, 0.14, -0.06, DESK.y + 0.04, 0.08, 0xe4dfcd, { parent: props });            // letter unfolded (s18)
P.cups = new THREE.Group(); props.add(P.cups);                                                         // two paper coffees (s21)
for (const [x, z] of [[-0.28, -0.14], [0.16, -0.10]]) {
  cyl(0.038, 0.030, 0.115, x, DESK.y + 0.058, z, 0xd9d2c0, { parent: P.cups });
  cyl(0.040, 0.040, 0.014, x, DESK.y + 0.12, z, 0x3a3a3c, { parent: P.cups });
}
P.box = box(0.36, 0.24, 0.28, -0.10, DESK.y + 0.12, -0.04, 0xa38b62, { parent: props, cast: true });   // cardboard box (s11)

// ---------------------------------------------------------------- figures (as in bar.js and s6.js)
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
    add(new THREE.BoxGeometry(0.1, 0.06, 0.25), 0x1f1c1a, knee, 0, -shinLen + 0.03, 0.055);
  }
  r.spine = new THREE.Group(); r.hips.add(r.spine);
  const torso = add(new THREE.CylinderGeometry(0.19, 0.17, torsoLen, 16), coat, r.spine, 0, torsoLen / 2, 0);
  torso.scale.z = 0.62;
  const skirtLen = 0.42;                                                              // the coat, to the knee
  const skirt = add(new THREE.CylinderGeometry(0.17, 0.21, skirtLen, 16), coat, r.spine, 0, -skirtLen / 2 + 0.02, 0);
  skirt.scale.z = 0.72;
  add(new THREE.BoxGeometry(0.14, torsoLen * 0.86, 0.04), shirt, r.spine, 0, torsoLen * 0.52, 0.098);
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
  const face = add(new THREE.SphereGeometry(0.08, 16, 10), 0x9c8371, r.head, 0, 0.11, 0.075);           // where they look
  face.scale.set(1, 1.05, 0.5);
  if (kind === 'vera') {                                                             // the blonde bob
    const top = add(new THREE.SphereGeometry(0.131, 24, 14), hair, r.head, 0, 0.132, -0.028); top.scale.set(1, 0.95, 1.02);
    const back = add(new THREE.SphereGeometry(0.128, 20, 14), hair, r.head, 0, 0.035, -0.045); back.scale.set(1.0, 1.5, 0.72);
    const fringe = add(new THREE.SphereGeometry(0.085, 16, 10), hair, r.head, 0, 0.212, 0.07); fringe.scale.set(1.26, 0.34, 0.5);
  } else {                                                                            // Jack's dark hair, swept back
    const cap = add(new THREE.SphereGeometry(0.122, 24, 14), hair, r.head, 0, 0.132, -0.02);
    cap.rotation.x = -0.22;
  }
  return r;
}
const CAST = {
  vera: figure({ height: 1.70, coat: 0x272b31, legs: 0x23262a, skin: 0xc9b29f, hair: 0xd8c58e, kind: 'vera', shirt: 0xd9d2bd }),
  jack: figure({ height: 1.80, coat: 0x26272b, legs: 0x1f2023, skin: 0xb8a08d, hair: 0x2a2624, kind: 'jack', shirt: 0xb9c1c8 }),
};
for (const r of Object.values(CAST)) { r.root.visible = false; scene.add(r.root); }
window.__CAST = CAST;                                           // a debug handle

function resetPose(r) {
  r.root.rotation.set(0, 0, 0);
  r.hips.position.set(0, r.legLen, 0); r.hips.rotation.set(0, 0, 0);
  r.legL.rotation.set(0, 0, 0); r.legR.rotation.set(0, 0, 0);
  r.kneeL.rotation.set(0, 0, 0); r.kneeR.rotation.set(0, 0, 0);
  r.spine.rotation.set(0, 0, 0); r.neck.rotation.set(0, 0, 0); r.head.rotation.set(0, 0, 0);
  for (const s of ['L', 'R']) { r['shoulder' + s].rotation.set(0, 0, s === 'L' ? 0.08 : -0.08); r['elbow' + s].rotation.set(0, 0, 0); r['wrist' + s].rotation.set(0, 0, 0); }
}
// 'stand' | 'walk' | 'sit' (on a chair, feet on the floor) | 'crouch' (at the cupboard) | 'reach' (the phone)
function pose(r, kind, x, z, heading, extra = {}) {
  resetPose(r);
  r.root.visible = true;
  r.root.position.set(x, extra.y || 0, z);
  r.root.rotation.y = heading;
  if (kind === 'walk') {
    r.legL.rotation.x = -0.35; r.legR.rotation.x = 0.3; r.kneeR.rotation.x = 0.35;
    r.shoulderL.rotation.x = 0.3; r.shoulderR.rotation.x = -0.3; r.spine.rotation.x = 0.06;
  } else if (kind === 'sit') {
    r.hips.position.y = 0.60;                                   // the chair seat, 0.45, plus the thigh
    r.legL.rotation.set(-1.2, 0, 0.06); r.legR.rotation.set(-1.2, 0, -0.06);
    r.kneeL.rotation.x = r.kneeR.rotation.x = 1.35;
    r.spine.rotation.x = 0.1;
    for (const s of ['L', 'R']) { r['shoulder' + s].rotation.x = -0.75; r['elbow' + s].rotation.x = -0.9; }
  } else if (kind === 'crouch') {
    r.hips.position.y = 0.2;
    r.legL.rotation.set(-2.25, 0, 0.18); r.legR.rotation.set(-2.25, 0, -0.18);
    r.kneeL.rotation.x = r.kneeR.rotation.x = 2.45;
    r.spine.rotation.x = 0.35;
    for (const s of ['L', 'R']) { r['shoulder' + s].rotation.x = -1.1; r['elbow' + s].rotation.x = -1.2; }
    r.head.rotation.x = 0.1;
  } else if (kind === 'reach') {                                 // one arm out: the receiver, the box
    r.shoulderR.rotation.x = -1.35; r.elbowR.rotation.x = -0.1;
  }
  if (extra.armOut) { r.shoulderR.rotation.x = -1.35; r.elbowR.rotation.x = -0.1; }
  if (extra.lookUp) r.head.rotation.x = -0.5;
  if (extra.turnHead) r.neck.rotation.y = extra.turnHead;
}
const head = (a, b) => Math.atan2(b[0] - a[0], b[1] - a[1]);
const HD = { N: Math.PI, S: 0, E: Math.PI / 2, W: -Math.PI / 2 };
// the chair seats, for the figures: Vera's chair faces east, Jack's west
const SEAT1 = [-0.84, 0.10], SEAT2 = [0.66, 0.10];

// ---------------------------------------------------------------- light
const hemi = new THREE.HemisphereLight(0xffffff, 0x222222, 1); scene.add(hemi);
const fill = new THREE.DirectionalLight(0xffffff, 0.3);                             // a soft top light, for shapes
fill.position.set(0.5, 6, -3); fill.target.position.set(0, 0, -1); scene.add(fill, fill.target);
const greyDay = new THREE.DirectionalLight(0xe4ebf2, 0);                            // the grey daylight through the window
greyDay.position.set(0.6, 4.5, -9); greyDay.target.position.set(-0.2, 0.8, 1.5);
greyDay.castShadow = true; greyDay.shadow.mapSize.set(2048, 2048);
Object.assign(greyDay.shadow.camera, { left: -6, right: 6, top: 6, bottom: -6, near: 0.5, far: 22 });
greyDay.shadow.bias = -0.0006;
scene.add(greyDay, greyDay.target);
const lampLight = new THREE.PointLight(0xffd9a0, 0, 4.2, 2); lampLight.position.set(LAMP.x + 0.14, DESK.y + 0.36, LAMP.z - 0.02);
lampLight.castShadow = true; lampLight.shadow.mapSize.set(1024, 1024); lampLight.shadow.bias = -0.004;
scene.add(lampLight);
const tvLight = new THREE.PointLight(0x9fc4ff, 0, 3.5, 2); tvLight.position.set(TV.x - 0.2, TV.y + 0.4, TV.z + 0.5); scene.add(tvLight);
const landingLight = new THREE.PointLight(0xffdca8, 0, 6, 1.6); landingLight.position.set(-3.5, 1.0, -2.1); scene.add(landingLight);   // the stairwell's bulb
const trainLight = new THREE.PointLight(0xffe2b0, 0, 6, 1.6); trainLight.position.set(-1.6, 2.4, -3.6); scene.add(trainLight);

let LIGHT = 'night';
function setLight(mode) {
  LIGHT = mode;
  const planMode = mode === 'plan';
  if (planMode) mode = 'day';
  const night = mode === 'night';
  hemi.color.set(night ? 0x5c6b80 : 0xd5dde6); hemi.groundColor.set(night ? 0x1b140e : 0x4a443e);
  hemi.intensity = night ? 0.5 : 1.85;
  fill.intensity = night ? 0.1 : 0.55;
  greyDay.intensity = night ? 0 : 2.4;
  lampLight.intensity = night ? 2.6 : 1.2;
  shadeM.color.set(night ? 0x8fcf55 : 0x74b046);
  landingLight.intensity = night ? 1.4 : 0.5; bulbM.color.set(night ? 0xffd9a0 : 0x8f8a7c);
  trainLight.intensity = night ? 0.9 : 0.15;
  trainM.color.set(night ? 0xffffff : 0x99a3ab);
  glassM.color.set(night ? 0x9db8cc : 0xdfe7ea);
  window.__sideM.color.set(night ? 0x587697 : 0xdde5e8);
  jackGlassM.color.set(night ? 0xc9d4d8 : 0xe8eef0);
  scene.background.set(night ? 0x090b0e : 0xb6bec4);
  if (planMode) {
    hemi.color.set(0xffffff); hemi.groundColor.set(0x6d6760); hemi.intensity = 2.3;
    fill.intensity = 0.9; greyDay.intensity = 0; lampLight.intensity = 0; landingLight.intensity = 0; trainLight.intensity = 0;
    tvLight.intensity = 0;
    scene.background.set(0x1b1d21);
  }
}
function setTV(on) {
  tvScreenM.map = on === 'static' ? tvStaticTex : tvFilmTex; tvScreenM.needsUpdate = true;
  tvLight.intensity = LIGHT === 'plan' ? 0 : on === 'off' ? 0 : on === 'static' ? 0.8 : 1.2;
  tvScreenM.color.set(on === 'off' ? 0x2a2c2e : 0xffffff);
}

// ---------------------------------------------------------------- state of the room
function setState(s) {
  doorPivot.rotation.y = 1.15 * (s.doorOpen || 0);                                  // 1.35 = flat against the north wall, as in wide-stairs.jpg
  window.__cdoor.rotation.y = -0.95 * (s.cupboard ? 1 : 0);
  setTV(s.tv || 'off');
  Object.assign(window.__sideM, { transparent: (s.frost || 1) < 1, opacity: s.frost || 1 }); window.__sideM.needsUpdate = true;
  for (const k of ['riceball', 'cup', 'clip', 'photos', 'sketchbook', 'letter', 'cups', 'box']) P[k].visible = !!(s.props || []).includes(k);
  for (const r of Object.values(CAST)) r.root.visible = false;
}
const EMPTY_NIGHT = { doorOpen: 0, cupboard: 0, tv: 'film', props: [] };            // the room before anyone comes in
const EMPTY_DAY = { doorOpen: 0, cupboard: 0, tv: 'film', props: [] };

// ---------------------------------------------------------------- cameras
const lensFov = (mm) => 2 * Math.atan(10.125 / mm) * 180 / Math.PI;                 // 36 x 20.25 mm (16:9) frame
const cam = new THREE.PerspectiveCamera(lensFov(24), W / H, 0.03, 80);
// The set cameras, one per direction the film looks (the empty-set references and the film's own framings).
const CAMS = [
  { id: 'V1', name: 'wide', mm: 19, pos: [-0.08, 1.30, 1.92], target: [-0.04, 1.05, -2.40],
    what: 'THE WIDE (164, 415): from south of the N-S desk looking north. Narrow desk end in foreground, door LEFT, window/cupboard centre, filing cabinet and CRT RIGHT, sofa at right edge.' },
  { id: 'V2', name: 'door', mm: 26, pos: [0.76, 1.32, 0.96], target: [-1.85, 1.28, -1.78],
    what: 'THE DOOR (417): from the desk looking NW at Vera in the doorway, the JACK glass, switch and sidelight; banker lamp (foreground-left) and rotary phone (right) across the desk.' },
  { id: 'V3', name: 'two-shot', mm: 24, pos: [-0.10, 1.18, 1.96], target: [-0.10, 1.02, -0.40],
    what: 'THE TWO-SHOT (415, main arrangement): both seated on the long sides of the N-S desk (Vera W, Jack E), lamp on Jack left (SW), phone on Jack right (the north end).' },
  { id: 'V4', name: 'at-jack', mm: 32, pos: [-1.52, 1.40, 0.22], target: [0.75, 1.05, 0.08],
    what: "AT JACK: over Vera's chair on the west long side, sofa and cabinet behind him." },
  { id: 'V5', name: 'at-vera', mm: 32, pos: [1.36, 1.42, 0.22], target: [-0.90, 1.05, 0.08],
    what: "AT VERA: over Jack's chair on the east long side, door and sidelight behind her." },
  { id: 'V6', name: 'window', mm: 24, pos: [-0.12, 1.25, 1.1], target: [0.08, 1.15, -2.5],
    what: 'THE WINDOW (249): the cupboard with its binders and papers, the rain window and the train passing behind the blinds.' },
  { id: 'V7', name: 'tv-corner', mm: 28, pos: [-0.9, 1.3, 0.75], target: [1.45, 1.35, -2.15],
    what: 'THE CORNER (164): the filing cabinet with the muted CRT above it, the window at the left edge.' },
  { id: 'V8', name: 'sofa', mm: 26, pos: [-0.5, 1.35, -0.6], target: [1.9, 0.75, 0.6],
    what: "THE SOFA (slept on): along the east wall with its blanket, Jack's chair at the desk in the foreground." },
];
// the stairwell from the half-landing, looking up at the door (242 and 193 are its mirror)
const STAIRCAM = { id: 'V9', name: 'stairs', mm: 19, pos: [-5.4, -0.36, -1.6], target: [-2.4, 0.12, -1.66],
  what: 'THE STAIRS (242, 193): from the half-landing up the flight to the JACK door; meter and bulb on the front wall, handrail and the lower flight on the other side. The pictures are mirrored.' };
const OVER = { pos: [-1.6, 5.2, 4.6], target: [0.1, 0.4, -1.0], mm: 24 };
function aimCam(c) {
  cam.up.set(0, 1, 0);
  cam.fov = lensFov(c.mm); cam.position.set(...c.pos); cam.lookAt(...c.target); cam.updateProjectionMatrix();
}
const STILLS = [];
for (const light of ['night', 'day']) for (const c of CAMS) STILLS.push({ name: `${c.id}-${c.name}-${light}`, cam: c, light });

// ---------------------------------------------------------------- the plan (top-down, north UP) and labels
const PLAN = { x0: -5.9, x1: 2.6, z0: -3.3, z1: 2.9 };
const ortho = new THREE.OrthographicCamera(-1, 1, 1, -1, 0.1, 60);
function aimPlan() {
  const wz = PLAN.z1 - PLAN.z0, hx = PLAN.x1 - PLAN.x0;
  const s = Math.max(wz, hx / (W / H));                                             // fit both
  ortho.left = -s * (W / H) / 2; ortho.right = s * (W / H) / 2; ortho.top = s / 2; ortho.bottom = -s / 2;
  ortho.position.set((PLAN.x0 + PLAN.x1) / 2, 24, (PLAN.z0 + PLAN.z1) / 2);
  ortho.up.set(0, 0, -1);                                                           // screen up = north
  ortho.lookAt((PLAN.x0 + PLAN.x1) / 2, 0, (PLAN.z0 + PLAN.z1) / 2);
  ortho.updateProjectionMatrix();
  ortho.updateMatrixWorld(true);
}
const annot = new THREE.Group(); annot.visible = false; scene.add(annot);
// Labels for the plan and the blocking are drawn in 2D over the rendered frame (fixed pixel font sizes,
// as the sheet tools do), composited into the PNG that GB.frame() returns.
const tags = [];
function tag(text, w, dx, dy, color = '#ffffff', opts = {}) { tags.push({ text, w, dx, dy, color, ...opts }); }
function fixedTag(text, x, y, color = '#ffffff', opts = {}) { tags.push({ text, x, y, dx: 0, dy: 0, fixed: true, color, ...opts }); }
function drawTags(g) {
  const c = current.camera;
  g.textBaseline = 'top';
  for (const t of tags) {
    let px, py;
    if (t.fixed) { px = t.x; py = t.y; } else [px, py] = project([t.w[0], 0.12, t.w[1]], c);
    const x = Math.round(px + t.dx), y = Math.round(py + t.dy);
    g.font = t.font || '600 15px "DejaVu Sans", sans-serif';
    const tw = Math.round(g.measureText(t.text).width), pad = 5, th = 20;
    if (!t.fixed && (t.dx || t.dy)) {                                            // the leader, under the box
      g.strokeStyle = 'rgba(216,218,221,0.85)'; g.lineWidth = 1;
      g.beginPath(); g.moveTo(px, py);
      g.lineTo(Math.min(Math.max(x + tw / 2, px - 90), px + 90), y + th / 2); g.stroke();
    }
    g.fillStyle = t.bg || 'rgba(20,22,26,0.86)';
    g.fillRect(x - pad, y - 3, tw + pad * 2, th);
    g.fillStyle = t.color; g.fillText(t.text, x, y);
  }
}
function ribbon(a, b, width, color, y = 0.02) {                                      // a path drawn on the floor
  const A = new THREE.Vector3(a[0], y, a[1]), B = new THREE.Vector3(b[0], y, b[1]);
  const len = A.distanceTo(B); if (len < 0.05) return;
  const m = new THREE.MeshBasicMaterial({ color, depthWrite: false });
  const strip = new THREE.Mesh(new THREE.BoxGeometry(width, 0.012, Math.max(len - 0.2, 0.02)), m);
  strip.position.copy(A).lerp(B, Math.max(len - 0.2, 0.02) / len / 2); strip.lookAt(B.x, y, B.z);
  strip.renderOrder = 5; annot.add(strip);
  const headC = new THREE.Mesh(new THREE.ConeGeometry(width * 2.4, 0.3, 3), m);
  headC.position.copy(B).addScaledVector(B.clone().sub(A).normalize(), -0.14);
  headC.rotation.order = 'YXZ'; headC.rotation.set(Math.PI / 2, Math.atan2(B.x - A.x, B.z - A.z), 0);
  headC.renderOrder = 5; annot.add(headC);
}
function clearAnnot() { for (const c of [...annot.children]) annot.remove(c); tags.length = 0; }
// the door's swing arc, on the floor
function doorArc() {
  const pts = [];
  const open = 1.15, r = (DOOR.z1 - DOOR.z0) - 0.06;
  for (let i = 0; i <= 16; i++) {
    const t = (i / 16) * open;
    pts.push(new THREE.Vector3(RX0 + 0.02 + Math.sin(t) * r, 0.015, DOOR.z0 + Math.cos(t) * r));
  }
  annot.add(new THREE.Line(new THREE.BufferGeometry().setFromPoints(pts), new THREE.LineBasicMaterial({ color: 0xffd166 })));
}
function planLabels() {
  clearAnnot();
  fixedTag("JACK'S OFFICE — the floor plan, north up", 18, 14, '#ffd166', { font: '700 17px "DejaVu Sans", sans-serif', bg: 'rgba(0,0,0,0)' });
  fixedTag('N', 26, 46, '#ffffff', { font: '700 24px "DejaVu Sans", sans-serif', bg: 'rgba(190,60,60,0.92)' });
  tag('window + venetian blinds: rain; the street below, the train going away', [0, -2.62], -170, -48, '#dfe9f5');
  tag('door: frosted glass, JACK', [RX0, -1.9], -236, 14, '#ffd166');
  tag('the door swings in', [-1.34, -2.06], -60, 66, '#ffd166');
  tag('light switch', [RX0, -1.32], -140, 6, '#e8e8e0');
  tag('the stairwell (indoors): down from the door', [-3.4, -2.0], -210, -52, '#bcd6ee');
  tag('street door (one floor down)', [-2.72, RZ0 - 0.2], -20, -44, '#bcd6ee');
  tag('half-landing', [-5.0, -1.4], -60, -40, '#bcd6ee');
  tag('and back down to the street door', [-3.6, -0.75], -190, 60, '#bcd6ee');
  tag('CHAIR 1 — Vera (west side, faces E)', [-0.84, 0.10], -340, -18, '#ffd166');
  tag('CHAIR 2 — Jack (east side, faces W)', [0.66, 0.10], 54, -22, '#7bdff2');
  fixedTag('Desk 0.9 x 1.8 m N-S (per 164/165/415): Jack faces W — lamp on LEFT (SW), phone on RIGHT (N end), 3 drawers NE', 290, H - 36, '#ffffff', { bg: 'rgba(30,52,74,0.92)' });
  tag('DESK 0.9 x 1.8 m (N-S)', [DESK_CX, DESK_CZ], -84, 158, '#ffe9a8');
  tag("3-drawer pedestal", [DESK.x1 - 0.08, DESK.z0 + 0.24], 54, -26, '#e8d9a8');
  tag("banker's lamp (Jack's LEFT)", [LAMP.x, LAMP.z], -260, 48, '#c8f0a8');
  tag("rotary phone (Jack's RIGHT)", [PHONE.x, PHONE.z], -270, -34, '#e8e8e0');
  tag('grey steel cupboard', [-0.6, -2.2], -120, 34, '#e8e8e0');
  tag('filing cabinet + muted CRT', [1.43, -2.1], 40, -58, '#b9e6ff');
  tag('sofa — he has slept on it', [1.72, 0.8], 34, 44, '#e8ded0');
  tag('the elevated railway, along this side', [-5.95, 1.2], 24, 20, '#e8d9a8');
}

// ---------------------------------------------------------------- blocking: each scene's positions
// Positions in metres; heading = the way the figure faces (atan2 of dx, dz). Paths and notes are drawn
// on the floor in the render and returned in GB.meta() for the sheets.
const CHAIR1_IN = [-0.84, 0.10], CHAIR2_IN = [0.66, 0.10];
const BLOCKS = [
  { id: 's10', title: 'Scene 10 — night: Jack at the desk; Vera comes in, wets the floor, and sits at the west side',
    state: { doorOpen: 0.9, cupboard: 0, tv: 'film', props: ['riceball', 'cup'] },
    figures: [
      ['jack', 'sit', SEAT2[0], SEAT2[1], HD.W, { turnHead: -0.5 }],
      ['vera', 'sit', SEAT1[0], SEAT1[1], HD.E],
    ],
    paths: [
      { who: 'vera', color: '#ffd166', pts: [[-4.5, -1.95], [-1.95, -1.85], [-1.30, -0.95], [-1.15, 0.10], CHAIR1_IN], label: '1 Vera in, wet, the blue umbrella; "Sit down."' },
    ],
    notes: [[-0.84, 0.10, 'VERA sits (chair 1)'], [0.66, 0.10, 'JACK at the desk (chair 2)'], [-0.14, -0.06, 'the red bird clip on the desk'], [1.43, -2.1, 'the samurai film, muted']],
  },
  { id: 's11', title: 'Scene 11 — night, past midnight: the cupboard under the window, the box, then the long dial to Ishida',
    state: { doorOpen: 0, cupboard: 1, tv: 'static', props: ['box'] },
    figures: [
      ['jack', 'crouch', -0.45, -1.5, HD.N],
    ],
    paths: [
      { who: 'jack', color: '#7bdff2', pts: [[0.66, 0.10], [0.76, -1.25], [0.15, -1.45], [-0.45, -1.5]], label: '1 around desk to cupboard, box behind files' },
      { who: 'jack', color: '#7bdff2', pts: [[-0.45, -1.5], [0.05, -1.35], [0.64, -1.15], [0.66, 0.10]], label: '2 back to the desk: he dials', dashed: true },
    ],
    notes: [[-0.45, -1.5, 'JACK crouches at the cupboard'], [-0.6, -2.1, 'the box he has kept for years'], [1.43, -2.1, 'static']],
  },
  { id: 's18', title: 'Scene 18 — night, after the last train: the sketchbook, the letter, the phone rings',
    state: { doorOpen: 0, cupboard: 0, tv: 'static', props: ['sketchbook', 'letter'] },
    figures: [
      ['jack', 'sit', SEAT2[0], SEAT2[1], HD.W],
    ],
    paths: [
      { who: 'jack', color: '#7bdff2', pts: [[1.35, 0.90], [1.10, 0.35], CHAIR2_IN], label: '1 off the sofa, back to the desk' },
    ],
    notes: [[-0.06, 0.08, 'the letter, unfolded under the lamp'], [PHONE.x, PHONE.z, 'the phone RINGS'], [0.66, 0.10, 'JACK sits very still']],
  },
  { id: 's21', title: 'Scene 21 — day: Vera brings two coffees; the sketchbook between them; she goes',
    state: { doorOpen: 0.5, cupboard: 0, tv: 'film', props: ['cups', 'sketchbook'] },
    figures: [
      ['jack', 'sit', SEAT2[0], SEAT2[1], HD.W, { turnHead: -0.4 }],
      ['vera', 'sit', SEAT1[0], SEAT1[1], HD.E],
    ],
    paths: [
      { who: 'vera', color: '#ffd166', pts: [[-4.5, -1.95], [-1.95, -1.85], [-1.30, -0.95], [-1.15, 0.10], CHAIR1_IN], label: '1 Vera in with two coffees; one goes on the desk' },
    ],
    notes: [[-0.28, -0.14, 'her coffee'], [0.16, -0.10, 'his coffee'], [-0.10, 0.04, 'the sketchbook between them'], [-0.84, 0.10, 'she sits, coat on']],
  },
];
function placeBlock(b) {
  setState(b.state);
  for (const [who, kind, x, z, hd, extra] of b.figures) pose(CAST[who], kind, x, z, hd, extra || {});
  clearAnnot();
  planLabels();
  for (const p of b.paths) {
    for (let i = 0; i + 1 < p.pts.length; i++) ribbon(p.pts[i], p.pts[i + 1], 0.07, p.color);
    const mid = p.pts[Math.floor(p.pts.length / 2)];
    tag(p.label, mid, 14, -30, '#ffffff');
  }
  for (const [x, z, t] of b.notes) tag(t, [x, z], 14, 16, '#cfe6ff');
  for (const [who, , x, z] of b.figures) tag(who.toUpperCase(), [x, z], 14, -30, '#ffffff');
}

// ---------------------------------------------------------------- shots: a set camera with the cast in place
// The layout of one of the film's pictures (or of the user's main arrangement), to remake it.
const SHOTS = [
  { id: 's10-at-door', title: 'Scene 10 (164): Vera at the open door, Jack at the desk with the rice ball',
    cam: 'V1', light: 'night', state: { doorOpen: 0.9, cupboard: 0, tv: 'film', props: ['riceball', 'cup'] },
    figures: [['jack', 'sit', SEAT2[0], SEAT2[1], HD.W, { turnHead: -0.6 }], ['vera', 'stand', -1.78, -1.8, head([-1.78, -1.8], [0.9, 0.0])]] },
  { id: 's10-twoshot', title: 'Scene 10 (415): the two of them at the desk, the clip between them',
    cam: 'V3', light: 'night', state: { doorOpen: 0, cupboard: 0, tv: 'film', props: ['riceball', 'cup', 'clip'] },
    figures: [['vera', 'sit', SEAT1[0], SEAT1[1], HD.E], ['jack', 'sit', SEAT2[0], SEAT2[1], HD.W]] },
  { id: 's10-door', title: 'Scene 10 (417): from the desk, Vera stopped at the door on her way out',
    cam: 'V2', light: 'night', state: { doorOpen: 0.95, cupboard: 0, tv: 'film', props: [] },
    figures: [['vera', 'stand', -1.8, -1.85, head([-1.8, -1.85], [1.0, 0.0])], ['jack', 'sit', SEAT2[0], SEAT2[1], HD.W, { turnHead: -0.7 }]] },
  { id: 's21-main', title: 'THE MAIN ARRANGEMENT (N-S desk): day, Vera W & Jack E, two coffees and the sketchbook',
    cam: 'V3', light: 'day', state: { doorOpen: 0, cupboard: 0, tv: 'film', props: ['cups', 'sketchbook'] },
    figures: [['vera', 'sit', SEAT1[0], SEAT1[1], HD.E], ['jack', 'sit', SEAT2[0], SEAT2[1], HD.W]] },
  // The Dec 2026 HappyWan takes over scene 10's stills. The camera stays south of the desk's centre line; the door stands open.
  ...[
    ['A1-clip', 'her hand sets the clip down, his hand and the lighter stop', { mm: 40, pos: [-0.16, 0.98, 0.98], target: [-0.08, 0.76, -0.05] }, ['riceball', 'clip'], 'sit'],
    ['AB-vera', "VERA's close-up: lamp at the left edge, sidelight and the open doorway behind", { mm: 55, pos: [0.50, 1.14, 0.24], target: [-0.84, 1.10, 0.16] }, ['clip'], 'sit'],
    ['AB-jack', "JACK's close-up: lamp at the right edge, blinds and TV behind", { mm: 50, pos: [-0.86, 1.20, 0.46], target: [0.62, 1.12, 0.12] }, ['clip'], 'sit'],
    ['AB-desk', 'the desk from above: envelope, photograph', { mm: 35, pos: [-0.06, 1.75, 0.35], target: [-0.08, 0.75, 0.02] }, ['photos', 'clip'], 'sit'],
    ['C1-door', 'she stops in the open doorway and turns back', { mm: 40, pos: [0.50, 1.30, 0.75], target: [-1.75, 1.35, -1.45] }, [], 'door'],
    ['C2-jack', 'JACK alone at the desk, looking to her at the door', { mm: 40, pos: [-1.05, 1.25, 0.10], target: [0.62, 1.08, 0.12] }, [], 'door'],
    ['C3-goes', 'the wide: her shape behind the frosted sidelight going down, JACK still', { mm: 21, pos: [0.42, 1.32, 1.98], target: [-0.86, 1.05, -0.9] }, [], 'stairs'],
    ['D1-alone', 'JACK alone before the knock', { mm: 40, pos: [-0.45, 1.10, 1.25], target: [0.42, 1.02, -0.05] }, ['riceball', 'cup'], 'none'],
    ['W-empty', 'the empty room looking west, for the set picture', { mm: 26, pos: [1.05, 1.30, 0.95], target: [-1.75, 1.15, -0.95] }, [], 'empty'],
  ].map(([id, title, c, props, v]) => ({ id: 's10-' + id, title: 'Scene 10: ' + title, camera: { id, name: id, what: title, ...c }, light: 'night',
    state: { doorOpen: 1.35, cupboard: 0, tv: 'film', props, frost: v === 'stairs' ? 0.55 : 1 },
    figures: v === 'empty' ? [] : [
      ['jack', 'sit', SEAT2[0], SEAT2[1], HD.W, v === 'door' || v === 'stairs' ? { turnHead: -0.7 } : {}],
      ...(v === 'sit' ? [['vera', 'sit', SEAT1[0], SEAT1[1], HD.E]] : []),
      ...(v === 'door' ? [['vera', 'stand', -1.72, -1.78, head([-1.72, -1.78], [0.66, 0.1])]] : []),
      ...(v === 'stairs' ? [['vera', 'walk', stepX(3) + 0.12, -1.75, HD.W, { y: stepY(3) }]] : []),
    ] })),
];
function drawShot(s) {
  setLight(s.light);
  setState(s.state);
  for (const [who, kind, x, z, hd, extra] of s.figures) pose(CAST[who], kind, x, z, hd, extra || {});
  roof.visible = true; southWall.visible = true; outside.visible = true; tall.visible = true;
  annot.visible = false;
  const c = s.camera || CAMS.find((v) => v.id === s.cam);
  aimCam(c);
  renderer.render(scene, cam);
  current = { kind: 'shot', name: s.id, light: s.light, cam: c, camera: cam };
}

// ---------------------------------------------------------------- the stairs: Vera on the flight, 0 = 242 (night, down), 1 = 193 (day, up)
function drawStairs(i) {
  const day = i === 1, k = day ? 4 : 5;
  setLight(day ? 'day' : 'night'); setState(EMPTY_NIGHT);
  if (!day) hemi.intensity = 1.5;
  pose(CAST.vera, 'walk', stepX(k) + 0.12, -1.95, day ? HD.E : HD.W, { y: stepY(k) });
  roof.visible = true; southWall.visible = true; outside.visible = true; tall.visible = true; annot.visible = false;
  aimCam(STAIRCAM);
  renderer.render(scene, cam);
  current = { kind: 'shot', name: day ? 'stairs-day' : 'stairs-night', light: day ? 'day' : 'night', cam: STAIRCAM, camera: cam };
}

// ---------------------------------------------------------------- jobs
let shot = 'stills';
const LABELLED = [];
const ANCHORS = {
  'desk': [DESK_CX, DESK.y, DESK_CZ], "chair 1 (Vera's)": [SEAT1[0], 0.5, SEAT1[1]], "chair 2 (Jack's)": [SEAT2[0], 0.5, SEAT2[1]],
  "banker's lamp": [LAMP.x, DESK.y + 0.4, LAMP.z], 'rotary phone': [PHONE.x, DESK.y + 0.1, PHONE.z],
  'window': [(WIN.x0 + WIN.x1) / 2, 1.6, RZ0], 'blinds': [(WIN.x0 + WIN.x1) / 2, 1.6, RZ0 + 0.1],
  'cupboard (grey steel)': [-0.6, CUP.h, -2.2], 'filing cabinet': [1.43, 0.9, -2.1], 'CRT (samurai)': [TV.x, TV.y + 0.4, TV.z],
  'sofa': [1.72, 0.6, 0.6], 'blanket': [1.7, 0.65, 0.95], 'door (JACK)': [RX0, 1.5, (DOOR.z0 + DOOR.z1) / 2],
  'light switch': [RX0, 1.23, DOOR.z1 - 0.17], 'sidelight': [RX0, 1.45, (SIDE.z0 + SIDE.z1) / 2],
  'the landing': [RX0 - 0.4, 0.1, -1.9], 'the stairs': [-3.5, -0.8, -1.95], 'the railway': [-5.75, 1.7, -8],
  'the train': [-5.2, 3.8, -18],
};
function project(p, c) {
  const v = new THREE.Vector3(...p).project(c);
  return [Math.round((v.x + 1) / 2 * W), Math.round((1 - v.y) / 2 * H), v.z < 1 && v.z > -1];
}
let current = null;                                             // what frame() last drew, for meta()
function drawStill(i) {
  const s = STILLS[i];
  setLight(s.light);
  setState(s.light === 'night' ? EMPTY_NIGHT : EMPTY_DAY);
  roof.visible = true; southWall.visible = true; outside.visible = true; tall.visible = true;
  annot.visible = false;
  aimCam(s.cam);
  renderer.render(scene, cam);
  current = { kind: 'still', i, name: s.name, light: s.light, cam: s.cam, camera: cam };
}
function drawPlan(light = 'plan', block = null) {
  setLight(light);
  if (block) placeBlock(block); else { setState(EMPTY_NIGHT); planLabels(); }
  roof.visible = false; southWall.visible = false; outside.visible = true; tall.visible = false;
  annot.visible = true;
  aimPlan();
  renderer.render(scene, ortho);
  current = { kind: block ? 'block' : 'plan', block, camera: ortho, tags: true };
}
// the rendered frame with the 2D labels drawn over it
function composite() {
  const c = document.createElement('canvas'); c.width = W; c.height = H;
  const g = c.getContext('2d');
  g.drawImage(renderer.domElement, 0, 0);
  drawTags(g);
  return c.toDataURL('image/png');
}
function drawOver(light = 'night') {
  setLight(light);
  setState(light === 'day' ? EMPTY_DAY : EMPTY_NIGHT);
  roof.visible = false; southWall.visible = false; outside.visible = true; tall.visible = false;
  annot.visible = false;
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
    else if (shot === 'stairs') drawStairs(f);
    return current.tags ? composite() : renderer.domElement.toDataURL('image/png');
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
