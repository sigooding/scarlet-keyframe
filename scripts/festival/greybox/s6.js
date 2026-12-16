// Grey-box set: scene 6, the interview room (Nobody's Witness) — INT. POLICE STATION, INTERVIEW ROOM.
// Rebuilt on 16 Dec 2026 from the film's own pictures (the user: "improve my version of scene 6 - a 3d map has
// been made but not very good"). Units are metres. x = east, y = up, z = south (north is -z).
//
// THE ROOM, as the film's wides show it (b118 /film/img/s6/51-the-interview-room.jpg, b119, b127/b129, b147,
// b148, b149, b163, b173 and the empty set public/film/img/sets/police-interview-night/wide.jpg): a small
// concrete room 3.0 m wide (east-west), 5.0 m deep and 2.4 m high; pale grey-green walls with old stains, a black
// skirting, a dark grey-green floor; a ceiling of acoustic tiles with one fluorescent fitting and a vent. The ONE
// window (1.0 x 1.05 m) is in the north wall, centred, frosted, rain running on it, with a box of tissues on its
// deep sill, and a pilaster stands in the north-west corner. Measured from the film's wide (b118): its camera
// stands 4.8 m from the window wall on the room's centre line, 1.12 m up, a 23.6 mm lens (V1 / setup A). The grey table stands across the room (long axis east-west); Vera
// sits at its WEST end (screen LEFT in the wides, which look north), Ishida at its EAST end (screen RIGHT); her
// pale-blue umbrella leans on the south side of her chair. The door is in the south wall, behind the wide camera:
// she leaves by it (b179), and it closes softly behind her (the sound at 195.83 s).
//
// THE LINE: Vera and Ishida face each other along z = -0.6. Every camera stays SOUTH of that line, the side the
// wides look from, so Vera is always screen left of Ishida. Looking at Vera (from Ishida's side, west) the west
// wall is behind her and the window, if it shows at all, is at the RIGHT edge; looking at Ishida (from Vera's
// side, east) the east wall is behind him and the window is at the LEFT edge. Many of the film's singles break
// this (the window straight behind whoever speaks): takes/greybox-guides/s6-audit.jpg lists them.
//
// Jobs (GB.setShot):
//   'anim'     — the scene animatic, 4,925 frames = 205.21 s at 24 fps, on the Festival Cut's own clock: 35
//                cameras (one per shot, SHOT_SETUPS; b179 cuts to her exit), the blocking continuous, a caption bar per shot.
//   'coverage' — frame i = camera segment i (one per shot; b179 has two) at its middle, no caption bar.
//   'stills'   — frame i = STILLS[i]: the empty room from the eight set cameras V1-V8, no people, no labels
//                (references for remaking the room's pictures: the film only has the north view).
//   'refs'     — frame i = SET_REFS[i]: the empty room looking east (behind Ishida) and west (behind Vera), wide,
//                from the south side of the line: the layouts for the Route 2 pictures of the two side walls.
//   'plan'     — top-down, north up, the cast in place mid-scene: frame 0 the room (PLAN, render it 1400x1620),
//                frame 1 the table and the cameras round it (COVER_WIN, 1400x860). No labels: s6-sheets.py draws
//                them from GB.meta(). 'block' — frame i = BLOCKS[i], the scene's moves, top-down, the cast at that
//                moment (each block has its own window: the table, or her way out to the door).
//   'over'     — a doll's house: the room from above its south-west corner with the ceiling, the south and west
//                walls, the door and the corridor taken away: frame 0 mid-scene, frame 1 empty.
// Rough on purpose: layout, sizes, light and where things are. Figures have no noses or eyes (the user: "we
// don't need noses and such fine details"): the face is the skin side of the head, framed by the hair.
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
scene.background = new THREE.Color(0x15181a);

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
  t.wrapS = t.wrapT = THREE.RepeatWrapping;
  if (repeat) t.repeat.set(...repeat);
  return t;
}
let seed = 11;
const rnd = () => ((seed = (seed * 16807) % 2147483647) / 2147483647);

// ---------------------------------------------------------------- the room
const RX0 = -1.5, RX1 = 1.5, RZ0 = -2.24, RZ1 = 2.76, RH = 2.4, WT = 0.16;    // inside faces; wall thickness
const RW = RX1 - RX0, RD = RZ1 - RZ0;
const room = new THREE.Group(); scene.add(room);
const shell = new THREE.Group(); room.add(shell);                    // wall bodies, seen from above in the plan

// textures: old painted concrete (pale grey-green, stained, drips from the window), a worn grey floor, ceiling tiles
const WALL_PX_M = 1.6;                                               // one wall texture tile = 1.6 m
const wallTex = canvasTex(512, 512, (g, w, h) => {
  g.fillStyle = '#a8b19b'; g.fillRect(0, 0, w, h);
  for (let i = 0; i < 2600; i++) {                                    // fine grain
    const x = rnd() * w, y = rnd() * h, r = 0.6 + rnd() * 2.2, a = 0.03 + rnd() * 0.05;
    g.fillStyle = rnd() < 0.5 ? `rgba(80,90,76,${a})` : `rgba(220,226,210,${a})`;
    g.beginPath(); g.arc(x, y, r, 0, 7); g.fill();
  }
  for (let i = 0; i < 16; i++) {                                      // a few stains running down
    const x = rnd() * w, y0 = rnd() * h * 0.6, len = 40 + rnd() * 220;
    const grd = g.createLinearGradient(0, y0, 0, y0 + len);
    grd.addColorStop(0, 'rgba(70,82,68,0.0)'); grd.addColorStop(0.3, `rgba(70,82,68,${0.05 + rnd() * 0.06})`); grd.addColorStop(1, 'rgba(70,82,68,0)');
    g.fillStyle = grd; g.fillRect(x, y0, 2 + rnd() * 6, len);
  }
});
function wallMat(widthM, heightM) {
  const t = wallTex.clone(); t.needsUpdate = true;
  t.repeat.set(widthM / WALL_PX_M, heightM / WALL_PX_M);
  return new THREE.MeshLambertMaterial({ map: t, side: THREE.DoubleSide });
}
const floorTex = canvasTex(512, 512, (g, w, h) => {
  g.fillStyle = '#4e625c'; g.fillRect(0, 0, w, h);
  for (let i = 0; i < 2200; i++) {
    const x = rnd() * w, y = rnd() * h, r = 1 + rnd() * 10, a = 0.03 + rnd() * 0.06;
    g.fillStyle = rnd() < 0.55 ? `rgba(30,40,40,${a})` : `rgba(150,170,166,${a})`;
    g.beginPath(); g.arc(x, y, r, 0, 7); g.fill();
  }
}, [RW / 1.5, RD / 1.5]);
const ceilTex = canvasTex(256, 256, (g, w, h) => {
  g.fillStyle = '#cfd3cb'; g.fillRect(0, 0, w, h);
  for (let i = 0; i < 1800; i++) { g.fillStyle = `rgba(90,96,92,${0.12 + rnd() * 0.2})`; g.fillRect(rnd() * w, rnd() * h, 1.4, 1.4); }
  g.strokeStyle = '#8e948e'; g.lineWidth = 3; g.strokeRect(0, 0, w, h);
}, [RW / 0.6, RD / 0.6]);

// a wall's inside face, as a flat shape (so a door or window can be cut out of it), facing into the room
function wallFace(width, height, holes, place) {
  const s = new THREE.Shape();
  s.moveTo(-width / 2, 0); s.lineTo(width / 2, 0); s.lineTo(width / 2, height); s.lineTo(-width / 2, height); s.closePath();
  for (const [x0, x1, y0, y1] of holes) {
    const p = new THREE.Path(); p.moveTo(x0, y0); p.lineTo(x0, y1); p.lineTo(x1, y1); p.lineTo(x1, y0); p.closePath(); s.holes.push(p);
  }
  const geo = new THREE.ShapeGeometry(s);
  const t = wallTex.clone(); t.needsUpdate = true; t.repeat.set(1 / WALL_PX_M, 1 / WALL_PX_M);   // UVs are metres
  const m = new THREE.Mesh(geo, new THREE.MeshLambertMaterial({ map: t, side: THREE.DoubleSide }));
  m.receiveShadow = true;
  place(m); room.add(m);
  return m;
}
// the window (north wall, centred) and the door (south wall, toward the west: she passes her chair on the way out)
const WIN = { x0: -0.50, x1: 0.50, y0: 1.08, y1: 2.13 };
const DOOR = { x: -0.55, w: 0.86, h: 2.0 };
const DX0 = DOOR.x - DOOR.w / 2, DX1 = DOOR.x + DOOR.w / 2;
// north wall: seen from the room its local x runs east (+x), so place it unrotated at z = RZ0
wallFace(RW, RH, [[WIN.x0, WIN.x1, WIN.y0, WIN.y1]], (m) => m.position.set(0, 0, RZ0));
// south wall: seen from the room it faces north; rotate it so its local +x runs west
const south = wallFace(RW, RH, [[-DX1, -DX0, 0, DOOR.h]], (m) => { m.position.set(0, 0, RZ1); m.rotation.y = Math.PI; });
const westFace = wallFace(RD, RH, [], (m) => { m.position.set(RX0, 0, (RZ0 + RZ1) / 2); m.rotation.y = Math.PI / 2; });   // west
wallFace(RD, RH, [], (m) => { m.position.set(RX1, 0, (RZ0 + RZ1) / 2); m.rotation.y = -Math.PI / 2; });  // east
// wall bodies (thickness, for the plan and for the window and door reveals)
const BODY = 0x3a3f3d;
for (const [x0, x1, y0, y1] of [[RX0 - WT, WIN.x0, 0, RH], [WIN.x1, RX1 + WT, 0, RH], [WIN.x0, WIN.x1, 0, WIN.y0], [WIN.x0, WIN.x1, WIN.y1, RH]])
  slab(x0, x1, y0, y1, RZ0 - WT, RZ0 - 0.002, BODY, { parent: shell });              // north, round the window
const southBody = [[RX0 - WT, DX0], [DX1, RX1 + WT]].map(([x0, x1]) =>
  slab(x0, x1, 0, RH, RZ1 + 0.002, RZ1 + WT, BODY, { parent: shell }));             // south, either side of the door
const westBody = slab(RX0 - WT, RX0 - 0.002, 0, RH, RZ0, RZ1, BODY, { parent: shell });
slab(RX1 + 0.002, RX1 + WT, 0, RH, RZ0, RZ1, BODY, { parent: shell });
// the north-west pilaster
const PIL = { w: 0.34, d: 0.20 };
const pil = slab(RX0, RX0 + PIL.w, 0, RH, RZ0, RZ0 + PIL.d, wallMat(PIL.w, RH), { parent: room, cast: false });
pil.material.map.repeat.set(PIL.w / WALL_PX_M, RH / WALL_PX_M);
// skirting, dark, all round (gaps at the door)
const SKIRT = 0x141a16;
slab(RX0, RX1, 0, 0.075, RZ0, RZ0 + 0.012, SKIRT, { parent: room });
slab(RX0 + PIL.w, RX0 + PIL.w + 0.012, 0, 0.075, RZ0, RZ0 + PIL.d, SKIRT, { parent: room });
slab(RX0, RX0 + PIL.w, 0, 0.075, RZ0 + PIL.d, RZ0 + PIL.d + 0.012, SKIRT, { parent: room });
slab(RX0, RX0 + 0.012, 0, 0.075, RZ0 + PIL.d, RZ1, SKIRT, { parent: room });
slab(RX1 - 0.012, RX1, 0, 0.075, RZ0, RZ1, SKIRT, { parent: room });
slab(RX0, DX0, 0, 0.075, RZ1 - 0.012, RZ1, SKIRT, { parent: room });
slab(DX1, RX1, 0, 0.075, RZ1 - 0.012, RZ1, SKIRT, { parent: room });
// floor and ceiling
const floor = new THREE.Mesh(new THREE.PlaneGeometry(RW, RD), new THREE.MeshLambertMaterial({ map: floorTex }));
floor.rotation.x = -Math.PI / 2; floor.position.set(0, 0, (RZ0 + RZ1) / 2); floor.receiveShadow = true; room.add(floor);
slab(RX0 - WT, RX1 + WT, -0.06, -0.001, RZ0 - WT, RZ1 + WT, 0x2a2e2d, { parent: shell });
const ceilingGroup = new THREE.Group(); room.add(ceilingGroup);
const ceiling = new THREE.Mesh(new THREE.PlaneGeometry(RW, RD), new THREE.MeshLambertMaterial({ map: ceilTex, emissive: 0x6b7268, emissiveMap: ceilTex, emissiveIntensity: 0.55 }));
ceiling.rotation.x = Math.PI / 2; ceiling.position.set(0, RH, (RZ0 + RZ1) / 2); ceilingGroup.add(ceiling);
// the fluorescent fitting (east-west, 0.95 m out from the window wall) and the vent between it and the wall
const TUBE = { x: 0, z: RZ0 + 0.95, len: 1.28 }, VENT_Z = RZ0 + 0.49;
box(TUBE.len, 0.05, 0.17, TUBE.x, RH - 0.025, TUBE.z, 0xd9ddd6, { parent: ceilingGroup });
box(TUBE.len - 0.06, 0.012, 0.12, TUBE.x, RH - 0.056, TUBE.z, glow(0xf4f8ec), { parent: ceilingGroup });
box(0.30, 0.012, 0.30, 0, RH - 0.006, VENT_Z, 0x9aa09b, { parent: ceilingGroup });
for (let i = -3; i <= 3; i++) box(0.26, 0.008, 0.014, 0, RH - 0.013, VENT_Z + i * 0.035, 0x5d635f, { parent: ceilingGroup });

// the window: a deep reveal in the north wall, a frosted pane wet with rain set near its outer face, a crescent
// latch, and the tissue box on the sill ("a box of tissues nobody has touched in years")
const rainTex = canvasTex(256, 256, (g, w, h) => {
  const grd = g.createLinearGradient(0, 0, 0, h);
  grd.addColorStop(0, '#c6d6dc'); grd.addColorStop(0.55, '#a3bcc7'); grd.addColorStop(1, '#8fabb8');
  g.fillStyle = grd; g.fillRect(0, 0, w, h);
  for (let i = 0; i < 90; i++) {                                      // runs
    const x = rnd() * w, y0 = rnd() * 150, len = 40 + rnd() * 130;
    g.strokeStyle = `rgba(${200 + rnd() * 40 | 0},${222 + rnd() * 30 | 0},236,${0.25 + rnd() * 0.4})`;
    g.lineWidth = 1 + rnd() * 2.4;
    g.beginPath(); g.moveTo(x, y0); g.lineTo(x + (rnd() - 0.5) * 5, y0 + len); g.stroke();
  }
  for (let i = 0; i < 300; i++) { g.fillStyle = `rgba(236,245,248,${0.25 + rnd() * 0.5})`; g.beginPath(); g.arc(rnd() * w, rnd() * h, 0.8 + rnd() * 1.8, 0, 7); g.fill(); }
});
const REVEAL = 0xa2a99c;
const winGroup = new THREE.Group(); room.add(winGroup);
slab(WIN.x0 - 0.01, WIN.x0, WIN.y0, WIN.y1, RZ0 - WT, RZ0, REVEAL, { parent: winGroup });
slab(WIN.x1, WIN.x1 + 0.01, WIN.y0, WIN.y1, RZ0 - WT, RZ0, REVEAL, { parent: winGroup });
slab(WIN.x0, WIN.x1, WIN.y1, WIN.y1 + 0.01, RZ0 - WT, RZ0, REVEAL, { parent: winGroup });
slab(WIN.x0 - 0.04, WIN.x1 + 0.04, WIN.y0 - 0.03, WIN.y0, RZ0 - WT, RZ0 + 0.03, 0x9aa197, { parent: winGroup });   // the sill
const WFRAME = 0x9ea4a3, GZ = RZ0 - WT + 0.045;                      // the aluminium frame and the glass plane
slab(WIN.x0, WIN.x1, WIN.y0, WIN.y0 + 0.045, GZ - 0.02, GZ + 0.03, WFRAME, { parent: winGroup });
slab(WIN.x0, WIN.x1, WIN.y1 - 0.045, WIN.y1, GZ - 0.02, GZ + 0.03, WFRAME, { parent: winGroup });
slab(WIN.x0, WIN.x0 + 0.045, WIN.y0, WIN.y1, GZ - 0.02, GZ + 0.03, WFRAME, { parent: winGroup });
slab(WIN.x1 - 0.045, WIN.x1, WIN.y0, WIN.y1, GZ - 0.02, GZ + 0.03, WFRAME, { parent: winGroup });
const glass = new THREE.Mesh(new THREE.PlaneGeometry(WIN.x1 - WIN.x0 - 0.09, WIN.y1 - WIN.y0 - 0.09), new THREE.MeshBasicMaterial({ map: rainTex, color: 0xdfe9ec }));
glass.position.set((WIN.x0 + WIN.x1) / 2, (WIN.y0 + WIN.y1) / 2, GZ); winGroup.add(glass);
box(0.06, 0.02, 0.025, (WIN.x0 + WIN.x1) / 2, WIN.y0 + 0.07, GZ + 0.035, 0x4b5150, { parent: winGroup });           // latch
const tissueBox = new THREE.Group(); tissueBox.position.set(0.08, WIN.y0, RZ0 - 0.075); room.add(tissueBox);
box(0.24, 0.085, 0.12, 0, 0.0425, 0, 0xe6e2d6, { parent: tissueBox, cast: true });
box(0.24, 0.02, 0.122, 0, 0.03, 0, 0x9fb7c8, { parent: tissueBox });                                                // a pale-blue band
const tuft = box(0.09, 0.05, 0.04, 0, 0.1, 0, 0xf4f2ec, { parent: tissueBox }); tuft.rotation.z = 0.22;

// the door: steel, painted the walls' colour a shade darker, a small wired-glass window, a lever handle; hinged on its
// west edge and opening OUT into the corridor (she pushes it open, b179); a lit corridor wall beyond
const doorFrame = 0x707873;
const doorParts = [
  slab(DX0 - 0.05, DX0, 0, DOOR.h + 0.05, RZ1 - 0.02, RZ1 + 0.02, doorFrame, { parent: room }),
  slab(DX1, DX1 + 0.05, 0, DOOR.h + 0.05, RZ1 - 0.02, RZ1 + 0.02, doorFrame, { parent: room }),
  slab(DX0 - 0.05, DX1 + 0.05, DOOR.h, DOOR.h + 0.05, RZ1 - 0.02, RZ1 + 0.02, doorFrame, { parent: room }),
  slab(DX0, DX1, DOOR.h, RH, RZ1 + 0.002, RZ1 + WT, BODY, { parent: shell }),
];
const doorPivot = new THREE.Group(); doorPivot.position.set(DX0 + 0.01, 0, RZ1 + 0.03); room.add(doorPivot);
const leaf = box(DOOR.w - 0.02, DOOR.h - 0.01, 0.045, (DOOR.w - 0.02) / 2, (DOOR.h - 0.01) / 2, 0, 0x8d978f, { parent: doorPivot, cast: true });
box(0.2, 0.3, 0.05, DOOR.w * 0.62, 1.5, 0, 0x7a8a92, { parent: doorPivot });                    // wired glass
box(0.13, 0.025, 0.03, DOOR.w - 0.16, 1.02, -0.04, 0xc2c6c4, { parent: doorPivot });            // lever (room side)
box(0.06, 0.06, 0.012, DOOR.w - 0.12, 1.02, -0.027, 0xa9aeac, { parent: doorPivot });
const lightSwitch = slab(DX0 + 0.66 - 0.035, DX0 + 0.66 + 0.035, 1.18, 1.3, RZ1 - 0.012, RZ1, 0xe4e4dc, { parent: room });
lightSwitch.position.x = DX1 + 0.28;                                // the light switch, east of the door
const corridor = new THREE.Group(); room.add(corridor);
slab(DX0 - 1.4, DX1 + 1.6, 0, RH, RZ1 + 1.7, RZ1 + 1.8, 0xc9cec6, { parent: corridor });
slab(DX0 - 1.4, DX1 + 1.6, -0.01, 0, RZ1 + WT, RZ1 + 1.8, 0x8a908c, { parent: corridor });
const corridorCeil = slab(DX0 - 1.4, DX1 + 1.6, RH, RH + 0.02, RZ1 + WT, RZ1 + 1.8, 0xd2d6cf, { parent: corridor });
const corridorLight = new THREE.PointLight(0xf1f5ea, 2.4, 5, 1.4); corridorLight.position.set(DOOR.x, 2.2, RZ1 + 0.9); corridor.add(corridorLight);
function setDoor(open) { doorPivot.rotation.y = -1.45 * open; }      // 0 shut, 1 wide open (swings out, south)
// the overview is a doll's house: the south and west walls, the door and the corridor come away
const CUTAWAY = [south, westFace, ...southBody, westBody, ...doorParts, lightSwitch, doorPivot];

// ---------------------------------------------------------------- light
// The film's light: the fluorescent fitting overhead (cold, a little green), grey rain light through the frosted
// window, and the pale walls bouncing it about (a soft fill). Figures and props cast shadows.
const hemi = new THREE.HemisphereLight(0xe6ece6, 0x4f5552, 1.3); scene.add(hemi);
const tubeKey = new THREE.DirectionalLight(0xf2f6ea, 1.0);
tubeKey.position.set(TUBE.x + 0.15, RH - 0.06, TUBE.z + 0.2); tubeKey.target.position.set(0.05, 0, -0.2);
tubeKey.castShadow = true;
tubeKey.shadow.mapSize.set(2048, 2048);
Object.assign(tubeKey.shadow.camera, { left: -3.2, right: 3.2, top: 3.2, bottom: -3.2, near: 0.05, far: 4 });
tubeKey.shadow.bias = -0.0006; tubeKey.shadow.radius = 3;
scene.add(tubeKey, tubeKey.target);
const tubeFill = new THREE.PointLight(0xeef3e6, 3.2, 8, 1.4); tubeFill.position.set(TUBE.x, RH - 0.15, TUBE.z + 0.4); scene.add(tubeFill);
const winLight = new THREE.DirectionalLight(0xb9cfe0, 0.5);
winLight.position.set(0, 1.6, RZ0 - 2); winLight.target.position.set(0, 0.6, 0.5);
scene.add(winLight, winLight.target);
const planLight = new THREE.DirectionalLight(0xffffff, 1.6); planLight.position.set(0.6, 8, 0.4); planLight.target.position.set(0, 0, -0.2);
planLight.castShadow = false; scene.add(planLight, planLight.target);
function setLight(mode) {
  const plan = mode === 'plan';
  planLight.visible = plan;
  hemi.intensity = plan ? 1.7 : 1.3;
  tubeKey.intensity = plan ? 0.0 : 1.0; tubeFill.intensity = plan ? 0 : 3.2; winLight.intensity = plan ? 0 : 0.5;
}

// ---------------------------------------------------------------- the table, chairs, umbrella
// The table and seats keep the positions the blocking was timed on (the cup, the form, the photo, the card).
const TABLE = { x: 0, z: -0.6, w: 1.38, d: 0.72, top: 0.735 };    // measured from the film's wide: 1.37 m long
const TY = TABLE.top + 0.024;                                        // table top surface
box(TABLE.w, 0.032, TABLE.d, TABLE.x, TABLE.top + 0.008, TABLE.z, 0x8e9488, { cast: true });   // grey laminate
box(TABLE.w + 0.006, 0.05, TABLE.d + 0.006, TABLE.x, TABLE.top - 0.03, TABLE.z, 0x242a26);       // the black apron
for (const sx of [-1, 1]) for (const sz of [-1, 1])
  box(0.034, TABLE.top - 0.05, 0.034, TABLE.x + sx * (TABLE.w / 2 - 0.05), (TABLE.top - 0.05) / 2, TABLE.z + sz * (TABLE.d / 2 - 0.05), 0x33393a, { cast: true });
box(TABLE.w - 0.1, 0.02, 0.02, TABLE.x, 0.14, TABLE.z - TABLE.d / 2 + 0.05, 0x33393a);          // the stretcher at the back

const CHROME = 0xa7adb0, VINYL = 0xa39a7a;
function chair(x, z, ry) {
  const g = new THREE.Group(); g.position.set(x, 0, z); g.rotation.y = ry; scene.add(g);
  // local: the sitter faces +z, the back is at -z
  box(0.42, 0.055, 0.42, 0, 0.455, 0, VINYL, { cast: true, parent: g });
  const back = box(0.4, 0.24, 0.045, 0, 0.75, -0.205, VINYL, { cast: true, parent: g }); back.rotation.x = 0.12;
  for (const sx of [-0.19, 0.19]) for (const sz of [-0.18, 0.18]) {
    const leg = box(0.022, 0.46, 0.022, sx, 0.23, sz, CHROME, { parent: g, cast: true });
    leg.rotation.x = sz > 0 ? -0.06 : 0.06;
  }
  for (const sx of [-0.19, 0.19]) box(0.022, 0.42, 0.022, sx, 0.64, -0.2, CHROME, { parent: g, cast: true }).rotation.x = 0.12;
  box(0.4, 0.018, 0.018, 0, 0.16, -0.18, CHROME, { parent: g });
  return g;
}
const VERA_SEAT = new THREE.Vector3(-0.88, 0, TABLE.z);
const ISH_SEAT = new THREE.Vector3(0.88, 0, TABLE.z);
const veraChair = chair(VERA_SEAT.x, VERA_SEAT.z, Math.PI / 2);     // faces east (she pushes it back as she rises, b179)
const ishChair = chair(ISH_SEAT.x, ISH_SEAT.z, -Math.PI / 2);       // faces west
// in the empty room (b118, and the set views) the chairs stand pulled out a little, turned toward the door, as in the film
function chairsEmpty(on) {
  veraChair.position.set(VERA_SEAT.x - (on ? 0.02 : 0), 0, on ? -0.38 : VERA_SEAT.z); veraChair.rotation.y = Math.PI / 2 - (on ? 0.3 : 0);
  ishChair.position.set(ISH_SEAT.x + (on ? 0.05 : 0), 0, on ? -0.38 : ISH_SEAT.z); ishChair.rotation.y = -Math.PI / 2 + (on ? 0.3 : 0);
}

// her pale-blue umbrella, furled, a crook handle; it leans on the south side of her chair (as in every wide)
const umb = new THREE.Group(); scene.add(umb);
{
  const fabric = cyl(0.02, 0.05, 0.76, 0, 0.46, 0, 0xa8c7dd, { parent: umb });
  fabric.scale.z = 0.7;
  cyl(0.006, 0.006, 0.08, 0, 0.04, 0, 0x8b9196, { parent: umb, seg: 8 });
  cyl(0.011, 0.011, 0.2, 0, 0.93, 0, 0x7a5236, { parent: umb, seg: 8 });
  box(0.075, 0.022, 0.022, 0.032, 1.02, 0, 0x7a5236, { parent: umb });
  box(0.016, 0.05, 0.016, 0.07, 0.995, 0, 0x7a5236, { parent: umb });
}
const UMB_REST = { pos: [-0.85, 0.0, -0.05], rot: [-0.36, 0, 0.27] };  // tip on the floor, crook at her chair's back (b119)
umb.position.set(...UMB_REST.pos); umb.rotation.set(...UMB_REST.rot);

// ---------------------------------------------------------------- figures
// A figure faces +z in its own space; its left is +x. The head has no nose or eyes: the face is the skin side,
// and the hair (a cap tilted back, and for Vera a bob with a fringe) frames it, so the eyeline reads from any side.
function figure({ height, coat, legs, skin, hair, kind, shirt, shoes }) {
  const r = { root: new THREE.Group(), kind };
  const legLen = 0.46 * height, torsoLen = 0.29 * height;
  r.legLen = legLen;
  r.hips = new THREE.Group(); r.hips.position.y = legLen; r.root.add(r.hips);
  const add = (geo, m, parent, x = 0, y = 0, z = 0) => {
    const o = new THREE.Mesh(geo, typeof m === 'number' ? mat(m) : m); o.position.set(x, y, z);
    o.castShadow = true; o.receiveShadow = true; parent.add(o); return o;
  };
  const thighLen = 0.53 * legLen, shinLen = legLen - thighLen;
  r.thighLen = thighLen; r.shinLen = shinLen; r.torsoLen = torsoLen;
  for (const [k, x] of [['legL', 0.095], ['legR', -0.095]]) {
    r[k] = new THREE.Group(); r[k].position.x = x; r.hips.add(r[k]);
    add(new THREE.CapsuleGeometry(0.07, thighLen - 0.14, 4, 10), legs, r[k], 0, -thighLen / 2, 0);
    const knee = new THREE.Group(); knee.position.y = -thighLen; r[k].add(knee); r[k.replace('leg', 'knee')] = knee;
    add(new THREE.CapsuleGeometry(0.062, shinLen - 0.124, 4, 10), legs, knee, 0, -shinLen / 2, 0);
    add(new THREE.BoxGeometry(0.1, 0.07, 0.26), shoes, knee, 0, -shinLen + 0.035, 0.055);   // shoe, toe forward
  }
  r.spine = new THREE.Group(); r.hips.add(r.spine);
  const torso = add(new THREE.CylinderGeometry(0.19, 0.17, torsoLen, 16), coat, r.spine, 0, torsoLen / 2, 0);
  torso.scale.z = 0.62;
  const skirtLen = kind === 'vera' ? 0.42 : 0.12;                    // her coat to the knee; his jacket to the hip
  const skirt = add(new THREE.CylinderGeometry(0.17, 0.21, skirtLen, 16), coat, r.spine, 0, -skirtLen / 2 + 0.02, 0);
  skirt.scale.z = 0.72;
  if (kind === 'vera') {                                             // cream turtleneck showing at the front
    add(new THREE.BoxGeometry(0.15, torsoLen * 0.8, 0.04), shirt, r.spine, 0, torsoLen * 0.52, 0.098);
    add(new THREE.CylinderGeometry(0.066, 0.078, 0.1, 14), shirt, r.spine, 0, torsoLen + 0.02, 0.0);
  } else {                                                           // pale-blue shirt, open collar, the jacket's lapels
    add(new THREE.BoxGeometry(0.13, torsoLen * 0.86, 0.04), shirt, r.spine, 0, torsoLen * 0.52, 0.098);
    for (const s of [-1, 1]) add(new THREE.BoxGeometry(0.05, 0.06, 0.03), shirt, r.spine, s * 0.035, torsoLen + 0.005, 0.078).rotation.z = s * 0.5;
    for (const s of [-1, 1]) add(new THREE.BoxGeometry(0.045, torsoLen * 0.7, 0.03), coat, r.spine, s * 0.088, torsoLen * 0.56, 0.104).rotation.z = -s * 0.22;
  }
  for (const [k, s] of [['L', 1], ['R', -1]]) {
    const sh = new THREE.Group(); sh.position.set(s * 0.215, torsoLen - 0.045, 0); r.spine.add(sh);
    add(new THREE.SphereGeometry(0.062, 12, 8), coat, sh);
    add(new THREE.CapsuleGeometry(0.052, 0.2, 4, 10), coat, sh, 0, -0.15, 0);
    const el = new THREE.Group(); el.position.y = -0.29; sh.add(el);
    add(new THREE.CapsuleGeometry(0.046, 0.18, 4, 10), coat, el, 0, -0.13, 0);
    const wr = new THREE.Group(); wr.position.y = -0.255; el.add(wr);
    add(new THREE.CylinderGeometry(0.05, 0.054, 0.035, 10), shirt, wr, 0, 0.005, 0);           // cuff
    add(new THREE.BoxGeometry(0.085, 0.13, 0.03), skin, wr, 0, -0.065, 0);                     // flat hand, fingers along -y
    add(new THREE.BoxGeometry(0.024, 0.05, 0.028), skin, wr, s * 0.05, -0.035, 0).rotation.z = s * 0.5;   // thumb
    r['shoulder' + k] = sh; r['elbow' + k] = el; r['wrist' + k] = wr;
  }
  r.neck = new THREE.Group(); r.neck.position.y = torsoLen; r.spine.add(r.neck);
  add(new THREE.CylinderGeometry(0.048, 0.054, 0.07, 12), skin, r.neck, 0, 0.02, 0);
  r.head = new THREE.Group(); r.head.position.y = 0.025; r.neck.add(r.head);
  // the head: one egg-shaped skull, all skin; the face is its front (+z). No eyes or nose: the hair frames the face,
  // so which way someone looks reads from any side.
  const HC = 0.12, SK = [0.86, 1.16, 0.98];                          // skull centre (head space) and its scale on r 0.1
  add(new THREE.SphereGeometry(0.1, 28, 20), skin, r.head, 0, HC, 0.006).scale.set(...SK);
  const hairMat = new THREE.MeshLambertMaterial({ color: hair, side: THREE.DoubleSide });
  // a piece of hair: part of a shell just outside the skull. phi runs round from -x (0) through the face (+z, pi/2),
  // +x (pi) and the back (-z, 3pi/2); theta runs down from the crown.
  const hairPiece = (phi0, phiLen, thetaLen, grow = [1.08, 1.06, 1.09]) => {
    const g = new THREE.Mesh(new THREE.SphereGeometry(0.1, 36, 20, phi0, phiLen, 0, thetaLen), hairMat);
    g.position.set(0, HC, 0.004); g.scale.set(SK[0] * grow[0], SK[1] * grow[1], SK[2] * grow[2]);
    g.castShadow = true; r.head.add(g); return g;
  };
  const FACE = Math.PI / 2;
  if (kind === 'vera') {
    // a blonde bob with a fringe to the brows; the sides fall to the jaw and frame the face
    hairPiece(0, Math.PI * 2, 1.08);                                  // the crown
    hairPiece(FACE - 0.85, 1.7, 1.36);                                // the fringe
    hairPiece(FACE + 0.95, Math.PI * 2 - 1.9, 2.32, [1.16, 1.06, 1.13]);   // the bob, sides and back
  } else {
    // short dark-grey hair, the hairline a little high; the sides above the ears, the back to the nape
    hairPiece(0, Math.PI * 2, 1.02);
    hairPiece(FACE + 1.15, Math.PI * 2 - 2.3, 1.62);
    hairPiece(3 * Math.PI / 2 - 0.95, 1.9, 2.02);
    for (const sx of [-1, 1]) add(new THREE.SphereGeometry(0.024, 10, 8), skin, r.head, sx * 0.088, HC - 0.01, 0.0).scale.set(0.45, 1, 0.8);   // ears
  }
  return r;
}

const vera = figure({ height: 1.70, coat: 0x2b2e33, legs: 0x22252a, skin: 0xdcc0aa, hair: 0xd3bd86, kind: 'vera', shirt: 0xe2dac4, shoes: 0x4a3426 });
const ishida = figure({ height: 1.78, coat: 0x4a4f55, legs: 0x3f4348, skin: 0xc4a38b, hair: 0x4b4e52, kind: 'ishida', shirt: 0xb8c8d6, shoes: 0x262426 });
scene.add(vera.root, ishida.root);

const ease = (t, e) => e === 'lin' ? t : e === 'o' ? 1 - (1 - t) * (1 - t) : e === 'i' ? t * t : t * t * (3 - 2 * t);
function track(keys) {
  return (f) => {
    if (f <= keys[0][0]) return keys[0][1];
    for (let i = 1; i < keys.length; i++) {
      const [f1, v1, e] = keys[i], [f0, v0] = keys[i - 1];
      if (f <= f1) return v0 + (v1 - v0) * ease((f - f0) / (f1 - f0), e);
    }
    return keys[keys.length - 1][1];
  };
}
const clamp01 = (t) => Math.max(0, Math.min(1, t));
const span = (f, a, b, e = 'io') => ease(clamp01((f - a) / (b - a)), e);
const mixv = (a, b, t) => a + (b - a) * t;

function sit(r) {                                                    // seated on the chair
  r.hips.position.set(0, 0.50, 0);
  r.hips.rotation.set(0, 0, 0);
  r.legL.rotation.set(-1.5, 0, 0.05); r.legR.rotation.set(-1.5, 0, -0.05);
  r.kneeL.rotation.x = r.kneeR.rotation.x = 1.5;
}
function stand(r) {
  r.hips.position.set(0, r.legLen, 0);
  r.legL.rotation.set(0, 0, 0); r.legR.rotation.set(0, 0, 0);
  r.kneeL.rotation.x = r.kneeR.rotation.x = 0;
}
function arm(r, side, sx, sz, ex, wx = 0, wz = 0, sy = 0) {
  const s = side === 'L' ? 1 : -1;
  r['shoulder' + side].rotation.set(sx, sy, sz * s);
  r['elbow' + side].rotation.x = ex;
  r['wrist' + side].rotation.set(wx, 0, wz * s);
}

// ---------------------------------------------------------------- props
// the form: MISSING PERSON, in Japanese with an English line beneath, ruled lines below
const formTex = canvasTex(256, 362, (g) => {
  g.fillStyle = '#ece9de'; g.fillRect(0, 0, 256, 362);
  g.fillStyle = '#3a3a38'; g.font = 'bold 20px sans-serif'; g.fillText('行方不明者届', 58, 30);
  g.font = '11px sans-serif'; g.fillText('MISSING PERSON', 76, 46);
  g.strokeStyle = '#8b897e'; g.lineWidth = 1;
  for (let i = 0; i < 9; i++) { g.strokeRect(24, 70 + i * 30, 208, 22); g.beginPath(); g.moveTo(72, 70 + i * 30); g.lineTo(72, 92 + i * 30); g.stroke(); }
  g.strokeStyle = '#3e3c38'; g.lineWidth = 2;
  for (let i = 0; i < 4; i++) { g.beginPath(); g.moveTo(80, 80 + i * 30); g.lineTo(150 + i * 14, 82 + i * 30); g.stroke(); }  // her fast, square hand
});
const form = new THREE.Mesh(new THREE.PlaneGeometry(0.21, 0.297), new THREE.MeshLambertMaterial({ map: formTex, side: THREE.DoubleSide }));
form.rotation.set(-Math.PI / 2, 0, 0.12); form.receiveShadow = true; scene.add(form);

// the passport photo of Mara: a young blonde woman
const photoTex = canvasTex(100, 128, (g) => {
  g.fillStyle = '#dfe4e6'; g.fillRect(0, 0, 100, 128);
  g.fillStyle = '#d9c48d'; g.beginPath(); g.ellipse(50, 52, 30, 38, 0, 0, 7); g.fill();         // hair
  g.fillStyle = '#c9b09d'; g.beginPath(); g.ellipse(50, 56, 19, 25, 0, 0, 7); g.fill();         // face
  g.fillStyle = '#d9c48d'; g.beginPath(); g.ellipse(50, 34, 24, 14, 0, 0, Math.PI * 2); g.fill();
  g.fillStyle = '#4a4f58'; g.beginPath(); g.ellipse(50, 108, 34, 26, 0, 0, 7); g.fill();        // coat
  g.fillStyle = '#e6e1d2'; g.fillRect(38, 84, 24, 16);                                          // collar
  g.fillStyle = '#6b6f74'; g.fillRect(40, 52, 5, 3); g.fillRect(55, 52, 5, 3);                 // eyes
  g.fillStyle = '#a06a62'; g.fillRect(46, 70, 8, 2);                                            // mouth
});
const photo = new THREE.Mesh(new THREE.PlaneGeometry(0.064, 0.08), new THREE.MeshLambertMaterial({ map: photoTex, side: THREE.DoubleSide }));
photo.castShadow = true; scene.add(photo);

// his card
const cardTex = canvasTex(180, 100, (g) => {
  g.fillStyle = '#f0efe9'; g.fillRect(0, 0, 180, 100);
  g.fillStyle = '#2f3237'; g.font = '600 22px sans-serif'; g.fillText('ISHIDA', 52, 52);
  g.fillStyle = '#7a7d80'; g.fillRect(20, 26, 38, 3); g.fillRect(20, 68, 60, 2); g.fillRect(112, 68, 44, 2);
});
const card = new THREE.Mesh(new THREE.PlaneGeometry(0.09, 0.05), new THREE.MeshLambertMaterial({ map: cardTex, side: THREE.DoubleSide }));
scene.add(card);

// the pen
const pen = new THREE.Group(); scene.add(pen);
cyl(0.0045, 0.0045, 0.13, 0, 0, 0, 0x2f5fb5, { parent: pen, seg: 8 });
cyl(0.0052, 0.0052, 0.022, 0, 0.072, 0.004, 0x2452a3, { parent: pen, seg: 8 });
box(0.004, 0.05, 0.005, 0.008, 0.055, 0, 0x2f5fb5, { parent: pen });

// the paper cup of tea, and its crushed self
const cup = new THREE.Group(); scene.add(cup);
{
  cyl(0.037, 0.027, 0.095, 0, 0.0475, 0, 0xe8e1cc, { parent: cup });              // standing on its base
  const tea = new THREE.Mesh(new THREE.CircleGeometry(0.032, 16), mat(0x8b5a22));
  tea.rotation.x = -Math.PI / 2; tea.position.y = 0.0885; cup.add(tea);
  const rim = new THREE.Mesh(new THREE.TorusGeometry(0.037, 0.003, 6, 18), mat(0xe8e1cc));
  rim.rotation.x = Math.PI / 2; rim.position.y = 0.095; cup.add(rim);
}
const cupCrushed = new THREE.Group(); scene.add(cupCrushed);
{
  // the paper cup crushed in a fist: squeezed flat toward the rim, dented and split, the base still round
  const g = new THREE.CylinderGeometry(0.037, 0.027, 0.085, 18, 6, true);
  const p = g.attributes.position;
  for (let i = 0; i < p.count; i++) {
    const x = p.getX(i), y = p.getY(i), z = p.getZ(i);
    const h = (y + 0.0425) / 0.085, a = Math.atan2(z, x);
    const dent = 1 - 0.22 * h * Math.max(0, Math.sin(3 * a + 1.3)) - 0.1 * h * Math.max(0, Math.sin(5 * a + 0.4));
    p.setXYZ(i, x * (1 + 0.3 * h) * dent, y + 0.0425 - 0.012 * h * (1 + Math.cos(2 * a)), z * (1 - 0.62 * h) * dent);
  }
  g.computeVertexNormals();
  const paper = new THREE.MeshLambertMaterial({ color: 0xe2dac4, side: THREE.DoubleSide });
  const c = new THREE.Mesh(g, paper); c.castShadow = true; c.receiveShadow = true; cupCrushed.add(c);
  const base = new THREE.Mesh(new THREE.CircleGeometry(0.027, 16), paper); base.rotation.x = -Math.PI / 2; base.position.y = 0.001; cupCrushed.add(base);
}

// the wet patch of spilled tea
const puddle = new THREE.Mesh(new THREE.CircleGeometry(1, 28), new THREE.MeshLambertMaterial({ color: 0x8a5a22, transparent: true, opacity: 0.78 }));
puddle.rotation.x = -Math.PI / 2; puddle.receiveShadow = false; scene.add(puddle);

// the tissue
const tissue = new THREE.Group(); scene.add(tissue);
{
  const t1 = box(0.09, 0.02, 0.06, 0, 0, 0, 0xf0efe9, { parent: tissue, cast: true }); t1.rotation.y = 0.3;
  const t2 = box(0.07, 0.018, 0.05, 0.02, 0.014, 0.01, 0xf6f5ef, { parent: tissue, cast: true }); t2.rotation.y = -0.4;
}
const tissueDry = mat(0xf0efe9), tissueWet = mat(0xd8cfba);

// the wallet
const wallet = new THREE.Group(); scene.add(wallet);
box(0.105, 0.016, 0.078, 0, 0.008, 0, 0x23262a, { parent: wallet, cast: true });
box(0.105, 0.006, 0.03, 0, 0.018, -0.024, 0x2d3035, { parent: wallet });

// ---------------------------------------------------------------- the shot table (from the Festival Cut)
const LABELS = [
  'b118 empty room: a table, two chairs, rain on a frosted window',
  'b119 Ishida sets a paper cup of tea before Vera, then sits',
  'b120 Ishida: "You must be cold."',
  'b121 Vera watches him: his English is excellent',
  'b122 Vera: "I speak Japanese." — the officer phoned at once; she came',
  'b127 he slides a form across the table, and a pen',
  'b128 Ishida: "Name. Height. What she was wearing, if you know."',
  'b129 she fills it in; Ishida reads it upside down: "Voss. You grew up here?"',
  'b129 "And your parents? They are in America?" — "My father died." — "Here?"',
  'b129 "Here. When I was a child." — "Did your sister ever talk about him?"',
  'b137 the pen stops',
  'b137 Vera: "She was four. She doesn\'t remember him."',
  'b137 Ishida: "A recent photograph?"',
  'b141 Vera takes her wallet out, and a photograph from it',
  'b141 "She gave me two when she renewed. In case." — "In case."',
  'b145 he takes the photo, looks, sets it on the form, squares it',
  'b147 wide: "Thursday. At my apartment. We had dinner."',
  'b148 Ishida: "And how did she seem?"',
  'b149 Vera hesitates. "Normal."',
  'b151 Ishida: "Did she ever speak of your family?" — "No."',
  'b151 Ishida: "Did she mention Kanda? Friends there? Work?"',
  'b155 over Ishida\'s shoulder: "Kanda? No. Why —"',
  'b157 "The shootings. In Kanda. It was on the news."',
  'b157 "Is she hurt?"',
  'b157 "We have no reason to believe she is hurt."',
  'b157 "That\'s not the same as saying she isn\'t."',
  'b157 "Miss Voss —"',
  'b163 wide: "Is she dead?" — "Stop saying what you have no reason to believe"',
  'b167 the cup crumples in her fist; the tea runs across the table',
  'b168 "What I know is that two men were killed in Kanda..." — "May be."',
  'b173 "She is my sister. I have been calling her for days." — "Tell me."',
  'b176 rain on the window; the cup, the spill: "Go home, Miss Voss..."',
  'b179 he slides his card across the wet table; she takes it and goes',
  'b184 alone: he wipes the spilled tea, until there is no trace',
  'b185 the passport photo, dry at the edges, into his inside pocket',
];

let TRACK = null;                                                    // s6/nw_s6.json
const A_FRAMES = () => (TRACK ? TRACK.frames : 0);

// The speaking: 1 while a line of that speaker is sounding, with short ramps, from the track's lines.
function speakerAt(who) {
  return (F) => {
    const ms = F * (1000 / 24);
    let v = 0;
    for (const l of TRACK.lines) {
      if (l.speaker !== who) continue;
      const a = clamp01((ms - (l.startMs - 60)) / 120) * clamp01((l.endMs + 40 - ms) / 120);
      if (a > v) v = a;
    }
    return v;
  };
}
let sayVera = () => 0, sayIshida = () => 0;

// ---------------------------------------------------------------- what is on the table, frame by frame
// Every prop has its own path (the film's own pictures say where it is); a hand that holds or moves it is put on it
// by reach(). Seated, a hand reaches about x = 0 across the table from her chair and x = -0.1 from his, leaning in.
const V3 = (x, y, z) => new THREE.Vector3(x, y, z);
const lerp3 = (a, b, t) => a.clone().lerp(b, t);
const lerpxz = (a, b, t) => ({ x: mixv(a.x, b.x, t), z: mixv(a.z, b.z, t) });
const win = (f, a, b, r = 10) => span(f, a - r, a) * (1 - span(f, b, b + r));   // up over r frames to a, down after b
const CUP_AT = V3(-0.27, TY, -0.60);                                // where he sets the tea, before her (b119-b163)
const CUP_CRUSH = V3(-0.34, TY, -0.58);                             // drawn in a little and crushed in her fist (b167)
const CUP_FALLEN = V3(-0.46, TY, -0.66);                            // knocked over as she rises, lying on its side (b184)
const FORM_IN = { x: 0.42, z: -0.48 }, FORM_MID = { x: -0.06, z: -0.42 };   // slid across to her under his hand (b127)
const FORM_AT = { x: -0.34, z: -0.40 };                              // drawn in to sign (b128-b137); its top to the east
const FORM_BACK = { x: -0.04, z: -0.44 }, FORM_HIS = { x: 0.22, z: -0.46 };  // pushed back (b137); drawn to him (b141)
const FORM_UP = V3(-0.49, 0.93, -0.50);                             // held up a little between her hands, read (b137)
const PHOTO_ON_FORM = { x: 0.13, z: -0.52 };                         // squared to the form's corner (b145)
const PH_UP = V3(-0.45, 1.02, -0.45), P_PASS = V3(-0.07, 0.95, -0.52), PH_LOOK = V3(0.57, 1.0, -0.68);
const WALLET_AT = { x: -0.52, z: -0.40 }, PEN_DOWN = { x: -0.58, z: -0.74 };
const TIS_IN = { x: 0.36, z: -0.42 }, TISSUE_AT = { x: -0.02, z: -0.36 }, TIS_WET = { x: -0.06, z: -0.52 };
const CARD_IN = { x: 0.42, z: -0.66 }, CARD_OUT = { x: 0.0, z: -0.46 }, CARD_LIFT = V3(-0.36, 0.92, -0.42);
const PUDDLE = { x: -0.27, z: -0.62 };
const onT = (p, y = 0.03) => V3(p.x, TY + y, p.z);                   // a hand flat on the table over a point
// where a hand holds the photo: below it while it is held up, on it while it lies on the form
const photoGripV = (Fr) => photoAt(Fr).pos.add(V3(-0.01, mixv(0.03, -0.075, span(Fr, 1640, 1654)), 0.005));
const photoGripI = (Fr) => photoAt(Fr).pos.add(V3(0.06, Fr < 4850 ? mixv(-0.03, 0.03, span(Fr, 1806, 1846)) : mixv(0.03, -0.03, span(Fr, 4850, 4866)), 0));

function cupAt(Fr) {                                                 // the tea, until she crushes it
  if (Fr < 66) { const k = span(Fr, 53, 66); const p = lerp3(V3(0.0, 0.98, -0.22), CUP_AT, k); p.y += 0.05 * Math.sin(Math.PI * k); return p; }
  return lerp3(CUP_AT, CUP_CRUSH, span(Fr, 3110, 3150));
}
function formAt(Fr) {                                                // the form lying flat
  if (Fr < 750) return lerpxz(FORM_IN, FORM_MID, span(Fr, 726, 746));
  if (Fr < 1592) return lerpxz(FORM_MID, FORM_AT, span(Fr, 750, 768));
  if (Fr < 1700) return lerpxz(FORM_AT, FORM_BACK, span(Fr, 1592, 1610));
  return lerpxz(FORM_BACK, FORM_HIS, span(Fr, 1700, 1730));
}
const formUp = (Fr) => span(Fr, 1455, 1467) * (1 - span(Fr, 1580, 1592));
const FORM_FLAT = new THREE.Quaternion().setFromEuler(new THREE.Euler(-Math.PI / 2, 0, -Math.PI / 2 + 0.12));   // its top to the east, for her
function formPose(Fr) {
  const p = formAt(Fr), u = formUp(Fr);
  const q = FORM_FLAT.clone().premultiply(new THREE.Quaternion().setFromAxisAngle(V3(0, 0, 1), 1.0 * u));   // far end up, toward her
  return { pos: V3(p.x, TY + 0.002, p.z).lerp(FORM_UP, u), q };
}
const formPt = (fp, lx, ly, up = 0.03) => V3(lx, ly, 0).applyQuaternion(fp.q).add(fp.pos).add(V3(0, up, 0));   // lx: south, ly: east
function photoAt(Fr) {                                               // the passport photo: { pos, rot }
  if (Fr < 1656) { const k = span(Fr, 1640, 1656); return { pos: lerp3(onT(WALLET_AT, 0.012), PH_UP, k), rot: [mixv(-Math.PI / 2, 0, k), 0.55 * k, 0] }; }
  if (Fr < 1790) return { pos: PH_UP.clone().add(V3(0, 0.004 * Math.sin(Fr / 5), 0)), rot: [0, 0.55, 0] };
  if (Fr < 1806) { const k = span(Fr, 1790, 1806); return { pos: lerp3(PH_UP, P_PASS, k), rot: [0, mixv(0.55, 1.1, k), 0] }; }
  const sq = span(Fr, 1846, 1900);
  const on = V3(PHOTO_ON_FORM.x - 0.012 * sq, TY + 0.005, PHOTO_ON_FORM.z - 0.008 * sq);
  if (Fr < 1846) { const k = span(Fr, 1806, 1846); return { pos: lerp3(P_PASS, on, k), rot: [mixv(0, -Math.PI / 2, k), mixv(1.1, 0, k), mixv(0, -Math.PI / 2 + 0.3, k)] }; }
  const rz = -Math.PI / 2 + 0.3 - 0.18 * sq;
  if (Fr < 4850) return { pos: on, rot: [-Math.PI / 2, 0, rz] };
  const k = span(Fr, 4850, 4866);
  return { pos: lerp3(on, PH_LOOK, k), rot: [mixv(-Math.PI / 2, 0, k), mixv(0, Math.PI / 2, k), mixv(rz, 0, k)] };
}
function cardAt(Fr) {                                                // the card on the table (4458-4532), in her hand to 4548
  if (Fr < 4505) return onT(lerpxz(CARD_IN, CARD_OUT, span(Fr, 4462, 4505)), 0.002);
  if (Fr < 4532) return onT(CARD_OUT, 0.002);
  return lerp3(onT(CARD_OUT, 0.002), CARD_LIFT, span(Fr, 4532, 4548));
}
function tissueAt(Fr) {                                              // the tissue, from 3274: his place, pushed to her, the wipe
  if (Fr < 3730) return onT(TIS_IN, 0.012);
  if (Fr < 4740) return onT(lerpxz(TIS_IN, TISSUE_AT, span(Fr, 3730, 3770)), 0.012);
  if (Fr < 4805) {
    const u = clamp01((Fr - 4740) / 65), a = 2 * Math.PI * 3 * u;
    const c = lerpxz({ x: PUDDLE.x + 0.05, z: PUDDLE.z }, TIS_WET, u);
    const into = span(Fr, 4740, 4750);                               // from where it lay, into the spill
    return onT(lerpxz(TISSUE_AT, { x: c.x + 0.05 * Math.cos(a) * (1 - u), z: c.z + 0.04 * Math.sin(a) * (1 - u) }, into), 0.014);
  }
  return onT(TIS_WET, 0.012);
}

// ----- the arms: a two-bone reach puts a hand (the middle of the palm) on a point in the room. The elbow falls
// down, back and a little out; w blends from the pose already set (0) to the reach (1). Returns how far short it falls.
const UPPER = 0.29, FORE = 0.255 + 0.09;
function reach(r, side, target, w = 1) {
  if (!(w > 0)) return 0;
  const s = side === 'L' ? 1 : -1;
  const sh = r['shoulder' + side], el = r['elbow' + side], wr = r['wrist' + side];
  r.root.updateMatrixWorld(true);
  const T = sh.parent.worldToLocal(target.clone());                  // in the spine's space
  const S = sh.position.clone();
  const D = T.clone().sub(S), want = D.length();
  const d = Math.min(Math.max(want, 0.1), UPPER + FORE - 1e-3);
  D.normalize();
  const P = V3(s * 0.35, -1, -0.45); P.sub(D.clone().multiplyScalar(P.dot(D))).normalize();
  const a = Math.acos(Math.max(-1, Math.min(1, (UPPER * UPPER + d * d - FORE * FORE) / (2 * UPPER * d))));
  const u = D.clone().multiplyScalar(Math.cos(a)).add(P.clone().multiplyScalar(Math.sin(a)));
  const E = S.clone().add(u.clone().multiplyScalar(UPPER));
  const f = S.clone().add(D.clone().multiplyScalar(d)).sub(E).normalize();
  let z = f.clone().sub(u.clone().multiplyScalar(f.dot(u)));
  if (z.lengthSq() < 1e-8) z = P.clone().negate();
  z.normalize();
  const y = u.clone().negate(), x = V3(0, 0, 0).crossVectors(y, z);
  const q = new THREE.Quaternion().setFromRotationMatrix(new THREE.Matrix4().makeBasis(x, y, z));
  const ex = -(Math.PI - Math.acos(Math.max(-1, Math.min(1, (UPPER * UPPER + FORE * FORE - d * d) / (2 * UPPER * FORE)))));
  sh.quaternion.slerp(q, Math.min(1, w));
  el.rotation.x = mixv(el.rotation.x, ex, Math.min(1, w));
  wr.rotation.set(mixv(wr.rotation.x, 0, Math.min(1, w)), 0, mixv(wr.rotation.z, 0, Math.min(1, w)));
  return want - d;
}
const SHORT = {};                                                    // the last reach's shortfall, for the probe

// ---------------------------------------------------------------- blocking
// The scene's own clock, F = 0 .. 4924 (frame of the Festival Cut's scene 6, from b118).
// Key frames used below are the Festival Cut's: shot starts from the track, line starts from the sound.
const F = (s) => Math.round(s * 24);                                 // seconds on the scene clock -> frame

vera.root.rotation.y = Math.PI / 2;                                  // facing east
ishida.root.rotation.y = -Math.PI / 2;                               // facing west
vera.root.position.copy(VERA_SEAT);
ishida.root.position.copy(ISH_SEAT);

// ----- Vera: seated at the west end, then at the end she stands, takes her umbrella and goes
function poseVera(Fr) {
  const v = vera;
  const sv = sayVera(Fr);
  // ---- how far she leans across (her right hand: the form, the pushed-back form, the photo, the cup, the card)
  const reachV = Math.max(win(Fr, 750, 768), win(Fr, 1594, 1610, 8), win(Fr, 1792, 1806, 8), win(Fr, 3070, 3150, 14), win(Fr, 4510, 4532, 10));
  const leanIn = 0.06 + 0.10 * span(Fr, 2879, 2999) * (1 - span(Fr, 3268, 3320)) + 0.05 * span(Fr, 3713, 3800) * (1 - span(Fr, 4280, 4400))
    + 0.08 * span(Fr, 776, 800) * (1 - span(Fr, 1440, 1460));         // over the form, writing
  v.hips.position.set(0, 0.50, 0.1 * reachV);
  v.legL.rotation.set(-1.5, 0, 0.05); v.legR.rotation.set(-1.5, 0, -0.05);
  v.kneeL.rotation.x = v.kneeR.rotation.x = 1.5;
  v.spine.rotation.set(leanIn + 0.28 * reachV, 0.1 * span(Fr, 245, 300) * (1 - span(Fr, 720, 760)) + 0.25 * reachV, 0);
  v.neck.rotation.set(0, 0, 0); v.head.rotation.set(0, 0, 0);

  // ---- the arms' own poses (where no reach holds them): hands in her lap, the coat pocket, standing and walking
  let L = { sx: -0.5, sz: -0.1, ex: -1.25, wx: 0.2 }, R = { sx: -0.5, sz: -0.1, ex: -1.25, wx: 0.2 };
  const coat = win(Fr, 1616, 1622, 6);                               // b137: the wallet out of her coat as he asks for a photograph
  if (coat > 0) R = blendArm(R, { sx: -0.35, sz: 0.25, ex: -1.5, wx: 0.5 }, coat);
  if (Fr > 4548) R = blendArm(R, { sx: -0.2, sz: -0.08, ex: -0.35, wx: 0.0 }, span(Fr, 4548, 4562));   // the card into her coat pocket
  if (Fr > 4552) L = blendArm(L, { sx: -0.12, sz: 0.06, ex: -0.3, wx: 0.0 }, span(Fr, 4552, 4566));
  const grabUmb = span(Fr, 4588, 4598) * (1 - span(Fr, 4600, 4610));  // the umbrella: taken as she passes it
  if (grabUmb > 0) R = blendArm(R, { sx: -0.55, sz: 0.3, ex: -0.35, wx: 0.0 }, grabUmb);
  const carry = clamp01((Fr - 4600) / 10);
  if (carry > 0) R = blendArm(R, { sx: -0.15, sz: 0.22, ex: -0.25, wx: 0.0 }, carry);
  arm(v, 'L', L.sx, L.sz, L.ex, L.wx, 0);
  arm(v, 'R', R.sx, R.sz, R.ex, R.wx, 0);

  // ---- where she is: seated until 4560; then stands, turns south, walks past her chair and the umbrella, out
  if (Fr < 4560) {
    v.root.position.set(VERA_SEAT.x, 0, VERA_SEAT.z);
    v.root.rotation.y = Math.PI / 2 - 0.45 * span(Fr, 2900, 3000) * (1 - span(Fr, 3250, 3300));  // turns to him across the table
    v.root.rotation.y -= 0.25 * span(Fr, 4530, 4560);                                            // turns toward the door side
  } else {
    const up = span(Fr, 4560, 4588);
    stand(v);
    v.hips.position.y = mixv(0.50, v.legLen, up);
    v.legL.rotation.x = mixv(-1.5, 0, up); v.legR.rotation.x = mixv(-1.5, 0, up);
    v.kneeL.rotation.x = v.kneeR.rotation.x = mixv(1.5, 0, up);
    // the door is in the south wall (z = 2.76); she passes it at 4684 and is out of sight at 4694
    const path = [[4588, -0.85, -0.55], [4600, -0.86, -0.25], [4625, -0.80, 0.60], [4648, -0.66, 1.50], [4668, DOOR.x, 2.25], [4684, DOOR.x, 2.85], [4694, DOOR.x + 0.15, 3.25]];
    let i = 1; while (i < path.length - 1 && Fr > path[i][0]) i++;
    const [t0, x0, z0] = path[i - 1], [t1, x1, z1] = path[i];
    const u = clamp01((Fr - t0) / (t1 - t0));
    v.root.position.set(mixv(x0, x1, u), 0, mixv(z0, z1, u));
    if (x1 !== x0 || z1 !== z0) v.root.rotation.y = smoothAngle(Math.PI / 2 - 0.25, Math.atan2(x1 - x0, z1 - z0), clamp01((Fr - 4566) / 26));
    let d = 0; for (let j = 1; j < i; j++) d += Math.hypot(path[j][1] - path[j - 1][1], path[j][2] - path[j - 1][2]);
    d += u * Math.hypot(x1 - x0, z1 - z0);
    const walk = clamp01((Fr - 4590) / 10) * clamp01((4694 - Fr) / 8);
    const ph = 2 * Math.PI * d / 1.15;
    v.legL.rotation.x = -0.4 * walk * Math.sin(ph); v.legR.rotation.x = 0.4 * walk * Math.sin(ph);
    v.kneeL.rotation.x = 0.5 * walk * Math.max(0, Math.sin(ph + 1.2)); v.kneeR.rotation.x = 0.5 * walk * Math.max(0, -Math.sin(ph + 1.2));
    v.hips.position.y = v.legLen + 0.014 * walk * (Math.abs(Math.cos(ph)) - 0.5);
    v.spine.rotation.set(0.05, 0, 0);
  }

  // ---- her hands on what they hold
  const seated = 1 - span(Fr, 4548, 4562);
  const lapR = V3(-0.66, 0.60, -0.53), lapL = V3(-0.66, 0.60, -0.67);
  let tR = lapR.clone();
  tR.lerp(V3(-0.50, TY + 0.03, -0.42), span(Fr, 190, 206));                                     // her arm on the table, by the tea she leaves (b121)
  tR.lerp(formPt(formPose(Fr), 0.03, -0.14), win(Fr, 750, 768));                               // draws the form in by its near edge (b127)
  const write = span(Fr, 776, 792) * (1 - span(Fr, 1580, 1592));                                // the pen: she writes, a small fast hand
  const wr = clamp01((Fr - 782) / 20) * clamp01((1447 - Fr) / 12);
  tR.lerp(V3(FORM_AT.x + 0.02 + 0.012 * wr * Math.sin(Fr * 1.9), TY + 0.035 + 0.006 * wr * Math.max(0, Math.sin(Fr * 1.9 + 0.5)), FORM_AT.z + 0.05 - 0.05 * Math.sin((Fr - 790) / 140)), write);
  tR.lerp(formPt(formPose(Fr), 0.09, -0.13, 0.0), formUp(Fr));                                  // the form up, her right hand at its near corner (b137)
  tR.lerp(formPt(formPose(Fr), 0.03, -0.14), win(Fr, 1596, 1610, 8));                           // pushes it back across to him
  tR.lerp(onT(WALLET_AT), span(Fr, 1624, 1636) * (1 - span(Fr, 1640, 1650)));                   // the wallet down on the table, opened
  tR.lerp(photoGripV(Fr), span(Fr, 1640, 1654) * (1 - span(Fr, 1806, 1818)));                  // the photo, held by its edge
  tR.lerp(V3(-0.48, TY + 0.03, -0.44), span(Fr, 1806, 1822));                                    // lets it go to him; her hand on the table
  tR.lerp(cupAt(Fr).add(V3(-0.05, 0.05, 0.0)), span(Fr, 3066, 3104) * (1 - span(Fr, 3178, 3190)));   // closes on the cup, draws it in
  tR.lerp(CUP_CRUSH.clone().add(V3(-0.035, 0.05, 0.0)), span(Fr, 3178, 3190) * (1 - span(Fr, 3236, 3256)));   // the fist round the crushed cup
  tR.lerp(CUP_CRUSH.clone().add(V3(-0.08, 0.035, 0.06)), span(Fr, 3236, 3256));                 // beside it (b168)
  tR.lerp(CUP_CRUSH.clone().add(V3(-0.045, 0.05, 0.035)), span(Fr, 3700, 3720));                // both hands round it (b173)
  tR.lerp(CUP_CRUSH.clone().add(V3(-0.11, 0.035, 0.02)), span(Fr, 4205, 4225));                 // her fist on the table beside it (b176)
  tR.lerp(cardAt(Fr).add(V3(-0.05, 0.03, 0.0)), span(Fr, 4502, 4522));                          // the card: her fingers on its end, takes it
  tR.y += 0.012 * sv * Math.sin(Fr / 4.5) * (1 - write);
  SHORT.veraR = reach(v, 'R', tR, seated * (1 - coat));
  let tL = lapL.clone();
  tL.lerp(V3(FORM_AT.x - 0.06, TY + 0.03, FORM_AT.z - 0.12), span(Fr, 776, 792));               // flat on the form's far corner, writing
  tL.lerp(formPt(formPose(Fr), -0.09, -0.13, 0.0), formUp(Fr));                                 // the form up
  tL.lerp(V3(-0.52, TY + 0.03, -0.72), span(Fr, 1584, 1598));                                    // on the table
  tL.lerp(V3(WALLET_AT.x - 0.02, TY + 0.03, WALLET_AT.z - 0.07), win(Fr, 1636, 1652, 8));       // holds the wallet open
  tL.lerp(CUP_CRUSH.clone().add(V3(-0.05, 0.05, -0.05)), win(Fr, 3720, 4200, 16));               // both hands round the cup (b173)
  tL.lerp(lapL, span(Fr, 4200, 4220));                                                           // in her lap (b176)
  tL.lerp(onT(WALLET_AT), win(Fr, 4540, 4548, 10));                                              // takes up the wallet
  SHORT.veraL = reach(v, 'L', tL, 1 - span(Fr, 4552, 4566));

  // ---- head: where she looks
  const down = 0.5 * clamp01((Fr - 803) / 30) * (1 - clamp01((Fr - 1436) / 14))                 // at the form
    + 0.42 * span(Fr, 1447, 1460) * (1 - span(Fr, 1560, 1575))                                   // the pen stops: still looking down
    + 0.5 * span(Fr, 1640, 1660) * (1 - span(Fr, 1795, 1820))                                    // the photo in her hands
    + 0.3 * span(Fr, 3090, 3110) * (1 - span(Fr, 3190, 3230))                                    // the cup in her fist
    + 0.25 * span(Fr, 4500, 4515) * (1 - span(Fr, 4535, 4550))                                   // the card
    + 0.25 * span(Fr, 4560, 4580);                                                               // finding her feet
  const atCamSide = 0.25 * span(Fr, 2879, 2910) * (1 - span(Fr, 3260, 3300));                     // leaning in, to him
  v.neck.rotation.y = 0.35 * span(Fr, 1612, 1636) * (1 - span(Fr, 1820, 1850));
  v.head.rotation.x = down + 0.05 * sv * Math.sin(Fr / 6);
  v.head.rotation.z = 0.06 * span(Fr, 2093, 2105) * (1 - span(Fr, 2130, 2150));                  // a small tilt on "Normal."
  v.neck.rotation.x = atCamSide * 0.4;
  v.root.visible = Fr >= 53 && Fr < 4694;
}
function smoothAngle(a, b, t) {
  let d = ((b - a + Math.PI) % (2 * Math.PI) + 2 * Math.PI) % (2 * Math.PI) - Math.PI;
  return a + d * t;
}
function blendArm(a, b, t) {
  return { sx: mixv(a.sx, b.sx, t), sz: mixv(a.sz, b.sz, t), ex: mixv(a.ex, b.ex, t), wx: mixv(a.wx, b.wx, t) };
}

// ----- Ishida: stands at the table in b119 with the tea, sits, then all the interview, and is alone at the end
const ISH_STAND = new THREE.Vector3(0.15, 0, -0.05);               // b119: at the near side of the table, east of centre
const ISH_WAY = [[94, 0.15, -0.05], [110, 0.72, 0.04], [126, 1.08, -0.26]];   // round the table's corner to his chair
function poseIshida(Fr) {
  const m = ishida;
  const si = sayIshida(Fr);
  // how far he leans across the table (right hand: the photo, the card; left hand: the form, the tissue), and the wipe
  const farR = Math.max(win(Fr, 1792, 1846, 10), 0.6 * win(Fr, 1846, 1900, 10), win(Fr, 4458, 4532, 10), 0.5 * win(Fr, 4836, 4850, 10));
  const farL = Math.max(win(Fr, 728, 748, 10), win(Fr, 1702, 1730, 10), 0.85 * win(Fr, 3732, 4150, 16), win(Fr, 4742, 4805, 12));
  const rise = win(Fr, 4740, 4805, 12);                              // b184: half out of his chair, reaching the spill
  const far = Math.max(farR, farL);
  if (Fr < 133) {
    // ---- standing at the near side in b119: sets the cup down before her, straightens, walks round to his chair
    stand0(m);
    let i = 1; while (i < ISH_WAY.length - 1 && Fr > ISH_WAY[i][0]) i++;
    const [t0, x0, z0] = ISH_WAY[i - 1], [t1, x1, z1] = ISH_WAY[i];
    const u = span(Fr, t0, t1, 'lin');
    m.root.position.set(mixv(x0, x1, u), 0, mixv(z0, z1, u));
    const heading = Math.atan2(x1 - x0, z1 - z0);
    m.root.rotation.y = smoothAngle(-Math.PI / 2 - 0.7, heading, span(Fr, 86, 100));   // to her and the cup, then away
    m.root.rotation.y = smoothAngle(m.root.rotation.y, -Math.PI / 2, span(Fr, 122, 132));
    const wk = clamp01((Fr - 92) / 6) * clamp01((128 - Fr) / 6), ph = (Fr - 94) * 0.42;
    m.legL.rotation.x = -0.4 * wk * Math.sin(ph); m.legR.rotation.x = 0.4 * wk * Math.sin(ph);
    m.kneeL.rotation.x = 0.5 * wk * Math.max(0, Math.sin(ph + 1.2)); m.kneeR.rotation.x = 0.5 * wk * Math.max(0, -Math.sin(ph + 1.2));
    const bend = clamp01((Fr - 53) / 16) * (1 - clamp01((Fr - 74) / 18));
    m.spine.rotation.set(0.58 * bend, 0, 0);
    arm(m, 'R', -0.5 - 0.55 * bend, 0.1, -0.9 - 0.3 * bend, -0.3 * bend, 0);
    arm(m, 'L', -0.1, -0.12, -0.2, 0, 0);
    m.neck.rotation.set(0, 0.2 * bend, 0); m.head.rotation.x = 0.3 * bend;
    SHORT.ishR = reach(m, 'R', cupAt(Fr).add(V3(0.035, 0.05, 0.03)), Fr < 66 ? 1 : 1 - span(Fr, 66, 80));
  } else {
    sit(m);
    m.root.position.set(ISH_SEAT.x, 0, ISH_SEAT.z);
    m.root.rotation.y = -Math.PI / 2;
    m.hips.position.set(0, 0.50 + 0.12 * rise, 0.12 * far + 0.13 * rise);
    m.legL.rotation.x = m.legR.rotation.x = -1.5 + 0.4 * rise;
    m.kneeL.rotation.x = m.kneeR.rotation.x = 1.5 - 0.4 * rise;
    const forward = (Fr) => 0.05 + 0.08 * span(Fr, 300, 340) * (1 - span(Fr, 720, 740))      // the long first answer
      + 0.08 * span(Fr, 803, 830) * (1 - span(Fr, 1440, 1460))                                // reading her form upside down
      + 0.07 * span(Fr, 1580, 1600) * (1 - span(Fr, 1635, 1660))                              // "A recent photograph?"
      + 0.1 * span(Fr, 2146, 2170) * (1 - span(Fr, 2330, 2360))
      + 0.06 * span(Fr, 2879, 2905) * (1 - span(Fr, 2950, 2990))
      + 0.16 * span(Fr, 3253, 3290) * (1 - span(Fr, 3640, 3690))                              // what I know
      + 0.1 * span(Fr, 4420, 4445) * (1 - span(Fr, 4460, 4480))                               // the card
      + 0.06 * span(Fr, 4835, 4860) * (1 - span(Fr, 4900, 4925));                              // the photo in his pocket
    m.spine.rotation.set(forward(Fr) + 0.42 * far + 0.3 * rise + 0.012 * si * Math.sin(Fr / 7), 0.3 * farR - 0.3 * farL, 0);
    m.hips.rotation.set(0, 0, 0);
    // ---- the arms' own poses: resting on the table; the hand up; the talking hand; the inside pocket
    let L = { sx: -0.84, sz: -0.14, ex: -0.86, wx: 0.12 }, R = { sx: -0.84, sz: -0.14, ex: -0.86, wx: 0.12 };
    const halt = span(Fr, 2836, 2850) * (1 - span(Fr, 2872, 2890));                         // b163: a hand up, "Miss Voss —"
    if (halt > 0) R = blendArm(R, { sx: -0.75, sz: 0.05, ex: -1.25, wx: -0.7 }, halt);
    const talkHand = win(Fr, 3300, 3620, 20);                                                // b168: the long speech, an open hand
    if (talkHand > 0) R = blendArm(R, { sx: -0.95, sz: 0.12, ex: -0.95 - 0.12 * Math.sin(Fr / 9), wx: -0.2 }, talkHand);
    const goHome = win(Fr, 4290, 4395, 22);                                                  // b176: "Go home, Miss Voss..."
    if (goHome > 0) R = blendArm(R, { sx: -0.98, sz: 0.16, ex: -0.9, wx: -0.35 }, goHome);
    const pocket = Math.max(win(Fr, 3256, 3262, 6), win(Fr, 4432, 4446, 8), span(Fr, 4888, 4904));   // the tissue, the card; the photo goes in
    if (pocket > 0) R = blendArm(R, { sx: -0.62, sz: -0.42, ex: -1.85, wx: 0.2 }, pocket);
    arm(m, 'L', L.sx, L.sz, L.ex, L.wx, 0);
    arm(m, 'R', R.sx, R.sz, R.ex, R.wx, 0);
    // ---- his hands on what they hold
    let tR = V3(0.42, TY + 0.03, -0.74);
    tR.lerp(onT(TIS_IN), win(Fr, 3268, 3276, 6));                                                // lays the tissue by his place
    tR.lerp(photoGripI(Fr), span(Fr, 1794, 1806) * (1 - span(Fr, 1900, 1916)));               // takes the photo, lays it, squares it
    tR.lerp(cardAt(Fr).add(V3(0.05, 0.03, 0.0)), span(Fr, 4446, 4458) * (1 - span(Fr, 4532, 4548)));   // lays the card down, slides it across, holds it
    tR.lerp(photoGripI(Fr), span(Fr, 4834, 4848));                                              // b185: takes up the photo, looks at it
    SHORT.ishR = reach(m, 'R', tR, (1 - halt) * (1 - talkHand) * (1 - goHome) * (1 - pocket));
    let tL = V3(0.42, TY + 0.03, -0.46);
    tL.lerp(formPt(formPose(Fr), 0.02, 0.12), win(Fr, 726, 748, 10));                             // slides the form across to her (b127)
    tL.lerp(formPt(formPose(Fr), 0.04, -0.03), win(Fr, 1702, 1730, 12));                          // draws it to him (b141)
    tL.lerp(onT({ x: FORM_HIS.x + 0.07, z: FORM_HIS.z + 0.09 }), win(Fr, 1846, 1900, 12));         // flat on it while he squares the photo
    tL.lerp(tissueAt(Fr).add(V3(0, 0.02, 0)), win(Fr, 3732, 4150, 16));                           // pushes the tissue to her, his hand on it (b173)
    tL.lerp(tissueAt(Fr).add(V3(0, 0.02, 0)), win(Fr, 4742, 4805, 12));                           // b184: wipes the spill with it
    SHORT.ishL = reach(m, 'L', tL, 1);
  }
  // ---- head: tends to look at Vera; reads the form; the beats
  if (Fr >= 140) {
    let down = 0, turn = 0;
    down += 0.12 * span(Fr, 133, 150) * (1 - span(Fr, 186, 206));                         // "You must be cold."
    down += 0.34 * span(Fr, 803, 830) * (1 - span(Fr, 1440, 1470));                       // reading her form upside down
    down += 0.24 * span(Fr, 1580, 1600) * (1 - span(Fr, 1635, 1655));
    down += 0.36 * span(Fr, 1825, 1850) * (1 - span(Fr, 1895, 1915));                     // the photo on the form
    down += 0.22 * span(Fr, 2015, 2035) * (1 - span(Fr, 2050, 2075));
    down += 0.3 * span(Fr, 2694, 2710) * (1 - span(Fr, 2760, 2790));                      // eyes lowered when she cries out
    down += 0.25 * span(Fr, 2879, 2905) * (1 - span(Fr, 3010, 3040));
    down += 0.3 * span(Fr, 3060, 3100) * (1 - span(Fr, 3260, 3300));                      // looking at the spill
    down += 0.3 * span(Fr, 4424, 4442) * (1 - span(Fr, 4456, 4470));                      // the card
    down += 0.4 * span(Fr, 4723, 4745) * (1 - span(Fr, 4800, 4818));                      // the wiping hand
    down += 0.3 * span(Fr, 4832, 4850) * (1 - span(Fr, 4886, 4904));                      // the photo
    turn = 0.18 * span(Fr, 726, 745) * (1 - span(Fr, 790, 815));
    turn += 0.2 * span(Fr, 2329, 2350) * (1 - span(Fr, 2410, 2430));                      // Kanda?
    turn -= 0.12 * span(Fr, 2836, 2850) * (1 - span(Fr, 2880, 2900));
    turn += 0.1 * span(Fr, 3253, 3290) * (1 - span(Fr, 3640, 3680));
    turn += 0.18 * span(Fr, 3901, 3940) * (1 - span(Fr, 4210, 4260));
    turn -= 0.3 * farR - 0.3 * farL;                                                        // the head stays on her as the shoulders turn
    m.neck.rotation.set(0, turn, 0);
    m.head.rotation.set(down + 0.04 * si * Math.sin(Fr / 6.5), 0.06 * span(Fr, 2329, 2350) * (1 - span(Fr, 2410, 2430)), 0.05 * span(Fr, 2015, 2035) * (1 - span(Fr, 2060, 2080)));
  } else {
    m.neck.rotation.set(0, 0, 0); m.head.rotation.set(0, 0, 0);
  }
  m.root.visible = Fr >= 53;
}
function stand0(r) {
  r.hips.position.set(0, r.legLen, 0); r.hips.rotation.set(0, 0, 0);
  r.legL.rotation.set(0, 0, 0); r.legR.rotation.set(0, 0, 0);
  r.kneeL.rotation.x = r.kneeR.rotation.x = 0;
  r.spine.rotation.set(0, 0, 0); r.neck.rotation.set(0, 0, 0); r.head.rotation.set(0, 0, 0);
  r.root.visible = true;
}

// ---------------------------------------------------------------- the props, placed frame by frame
const wOf = (o, x = 0, y = 0, z = 0) => new THREE.Vector3(x, y, z).applyMatrix4(o.matrixWorld);
const handR = (r) => wOf(r.wristR, 0, -0.09, 0.02);
const handL = (r) => wOf(r.wristL, 0, -0.09, 0.02);

function placeProps(Fr) {
  const v = vera, m = ishida;
  vera.root.updateMatrixWorld(true); ishida.root.updateMatrixWorld(true);

  // ---- the tea: carried in and set down before her (53-66), there untouched until she takes it (3066),
  //      draws it in and crushes it (3178); the crushed cup goes over as she rises (4562-4580)
  cup.visible = Fr >= 53 && Fr < 3178;
  if (cup.visible) { cup.position.copy(cupAt(Fr)); cup.rotation.set(0, 0, 0.12 * span(Fr, 3150, 3178)); }
  cupCrushed.visible = Fr >= 3178;
  if (cupCrushed.visible) {
    const k = span(Fr, 4562, 4580);
    cupCrushed.position.copy(lerp3(CUP_CRUSH, CUP_FALLEN, k)).add(V3(0, 0.03 * k, 0));
    cupCrushed.rotation.set(0, 0.5 * k, (Math.PI / 2) * k);
  }

  // ---- the form: slid across (726-746), drawn in (750-768), held up (1455-1592), pushed back (1592-1610),
  //      drawn to him (1700-1730); there to the end, the photo on it
  form.visible = Fr >= 726;
  if (form.visible) { const fp = formPose(Fr); form.position.copy(fp.pos); form.quaternion.copy(fp.q); }

  // ---- the pen: on the form as it comes (726-768), into her hand (768-782), writing; down on the table at 1588
  pen.visible = Fr >= 726;
  if (pen.visible) {
    const fp = formPose(Fr);
    const onForm = formPt(fp, 0.16, -0.02, 0.012);
    if (Fr < 768) { pen.position.copy(onForm); pen.rotation.set(Math.PI / 2, 0, 0.65); }
    else {
      const h = handR(v).add(V3(0.01, -0.02, -0.02)), down = span(Fr, 1580, 1588);
      pen.position.copy(lerp3(lerp3(onForm, h, span(Fr, 768, 782)), onT(PEN_DOWN, 0.012), down));
      pen.rotation.set(mixv(0.35 * span(Fr, 768, 782), Math.PI / 2, down), mixv(0.15, 0, down), mixv(0.25, 0.9, down));
    }
  }

  // ---- the wallet: out of her coat in her right hand (1616), down on the table (1636); her left hand takes it (4546)
  if (Fr < 1616) wallet.visible = false;
  else if (Fr < 1636) { wallet.visible = true; const h = handR(v); wallet.position.set(h.x, Math.max(TY + 0.004, h.y - 0.01), h.z); wallet.rotation.set(0, 0.5, 0); }
  else if (Fr < 4546) { wallet.visible = true; wallet.position.copy(onT(WALLET_AT, 0.002)); wallet.rotation.set(0, 0.4, 0); }
  else if (Fr < 4566) { wallet.visible = true; wallet.position.copy(handL(v)); wallet.rotation.set(0, 0.5, 0.4); }
  else wallet.visible = false;

  // ---- the photo: from the wallet (1640), held up (1656), handed across (1806), laid on the form and squared
  //      (1846-1900); there until he takes it up (4850), looks at it, into his inside pocket (4888-4908)
  photo.visible = Fr >= 1640 && Fr < 4908;
  if (photo.visible) {
    if (Fr < 4886) { const p = photoAt(Fr); photo.position.copy(p.pos); photo.rotation.set(...p.rot); }
    else { const k = span(Fr, 4886, 4900); photo.position.copy(lerp3(PH_LOOK, handR(m).add(V3(0, 0.05, 0)), k)); photo.rotation.set(0, mixv(Math.PI / 2, -Math.PI / 2, k), 0); }
  }

  // ---- the card: from his inside pocket (4432), laid down (4458), slid across (4462-4505), she takes it (4532), gone (4566)
  if (Fr < 4432) card.visible = false;
  else if (Fr < 4458) { card.visible = true; const k = span(Fr, 4446, 4458); card.position.copy(handR(m).add(V3(-0.05 * k, 0.01 - 0.038 * k, 0))); card.rotation.set(-Math.PI / 2 * k, 0.3 * (1 - k), 0.1 * k); }
  else if (Fr < 4548) { card.visible = true; card.position.copy(cardAt(Fr)); card.rotation.set(mixv(-Math.PI / 2, -0.4, span(Fr, 4532, 4548)), 0, 0.1); }
  else if (Fr < 4566) { card.visible = true; card.position.copy(handR(v).add(V3(0.05, -0.03, 0))); card.rotation.set(-0.4, 0, 0.1); }
  else card.visible = false;

  // ---- the spill: runs out round the crushed cup (3172-3253); wiped away (4745-4805)
  puddle.visible = Fr >= 3172 && Fr < 4806;
  if (puddle.visible) {
    const rad = (0.03 + 0.13 * span(Fr, 3172, 3253, 'o')) * (1 - 0.97 * span(Fr, 4745, 4805));
    puddle.scale.set(rad * 1.25, rad * 0.92, 1);
    puddle.position.set(PUDDLE.x, TY + 0.003, PUDDLE.z);
    puddle.rotation.z = 0.5;
  }

  // ---- the tissue: from his pocket (3256), laid by his place (3274), pushed to her (3730-3770), the wipe (4740-4805)
  tissue.traverse((o) => { if (o.isMesh) o.material = Fr > 4770 ? tissueWet : tissueDry; });
  tissue.visible = Fr >= 3258;
  if (tissue.visible) {
    if (Fr < 3274) { const h = handR(m); tissue.position.set(h.x, Math.max(TY + 0.012, h.y - 0.018), h.z); }
    else tissue.position.copy(tissueAt(Fr));
    tissue.rotation.set(0, 0.3 + (Fr > 4740 ? 2 * clamp01((Fr - 4740) / 65) : 0), 0);
  }

  // ---- umbrella: leaning on her chair until she takes it (4600) as she passes, carried in her right hand, gone at 4694
  if (Fr < 4600) {
    umb.visible = Fr >= 53;
    umb.position.set(...UMB_REST.pos); umb.rotation.set(...UMB_REST.rot);
  } else if (Fr < 4694) {
    umb.visible = true;
    const h = handR(v);
    umb.position.set(h.x, h.y - 0.62, h.z);
    umb.rotation.set(0.08, v.root.rotation.y, -0.12);
  } else umb.visible = false;
}

// ---------------------------------------------------------------- cameras
// The coverage, as a camera crew would set it: every camera south of the line z = -0.6, at seated eye height for
// the singles, close to the other actor's eyeline so the faces read (the old model put the singles behind the
// speaker's shoulder, so it showed the backs of heads). SETUPS are the camera positions; each shot uses one.
const lensFov = (mm) => 2 * Math.atan(10.125 / mm) * 180 / Math.PI;   // 36 x 20.25 mm (16:9) frame
const cam = new THREE.PerspectiveCamera(lensFov(35), W / H, 0.03, 60);
const SETUPS = {
  A: { name: 'WIDE from the door wall', pos: [0.0, 1.12, 2.54], target: [0.0, 1.005, RZ0], mm: 23.6,
    what: 'The film\'s wide (b118, b119, b147-b149, b163): the window centred, Vera LEFT, Ishida RIGHT.' },
  B: { name: 'SOUTH-WEST, across Vera', pos: [-1.12, 1.45, 0.62], target: [0.12, 0.98, -1.05], mm: 26,
    what: 'Over Vera\'s right shoulder from behind her, across the table to Ishida; the window on the far wall (b127, b129).' },
  C: { name: 'ISHIDA single', pos: [-0.5, 1.16, -0.2], target: [0.85, 1.14, -0.62], mm: 55,
    what: 'From beside Vera\'s right shoulder: Ishida 3/4, looking frame LEFT at her; the bare east wall behind him (b120, b129, b151).' },
  D: { name: 'OVER VERA onto Ishida', pos: [-1.28, 1.24, -0.24], target: [0.85, 1.12, -0.6], mm: 48,
    what: 'Over her right shoulder (she is frame LEFT, soft): Ishida facing us (b128, b168).' },
  E: { name: 'VERA single', pos: [0.52, 1.15, -0.22], target: [-0.85, 1.08, -0.6], mm: 52,
    what: 'From beside Ishida\'s left shoulder: Vera 3/4, looking frame RIGHT at him; the bare west wall behind her (b137).' },
  F: { name: 'OVER ISHIDA onto Vera', pos: [1.3, 1.24, -0.24], target: [-0.86, 1.1, -0.6], mm: 50,
    what: 'Over his left shoulder (he is frame RIGHT, soft): Vera facing us (b122, b141).' },
  K: { name: 'OVER ISHIDA, wider', pos: [1.38, 1.3, -0.02], target: [-0.8, 0.98, -0.62], mm: 38,
    what: 'The same side, wider: Vera at the table with her cup, the umbrella at her chair (b155).' },
  G: { name: 'VERA close-up', pos: [0.45, 1.13, -0.32], target: [-0.86, 1.12, -0.6], mm: 60,
    what: 'Her face, from Ishida\'s side of the table: looking frame RIGHT (b157).' },
  H: { name: 'SOUTH-EAST, across Ishida', pos: [1.12, 1.42, 0.45], target: [-0.35, 0.98, -1.0], mm: 28,
    what: 'From behind Ishida\'s left shoulder: Vera across the table, the window right of centre (b173).' },
  J: { name: 'ISHIDA alone, wider', pos: [-0.9, 1.22, 0.35], target: [0.85, 1.1, -0.8], mm: 33,
    what: 'From the south-west corner: Ishida alone at the table, the window wall at the LEFT edge (b185).' },
  I1: { name: 'insert: the tea before her', pos: [-0.02, 1.24, -0.14], target: [-0.30, 0.80, -0.56], mm: 45, what: 'b121: the cup steaming, her arm on the table at the left' },
  I2: { name: 'insert: the photo in her hand', pos: [-0.30, 1.04, 0.10], target: [-0.42, 0.98, -1.5], mm: 40, what: 'b141: the photo held up, the wallet below, the form at the right, the window far behind' },
  I3: { name: 'insert: the photo squared to the form', pos: [0.40, 1.38, -0.12], target: [0.14, 0.77, -0.50], mm: 40, what: 'b145: his hands square the photo to the form\'s corner' },
  I4: { name: 'insert: the cup crushed', pos: [-0.14, 1.08, 0.0], target: [-0.34, 0.80, -0.58], mm: 40, what: 'b167: her fist, the cup, the tea running' },
  I5: { name: 'insert: the spill, the window', pos: [-0.18, 0.92, 0.22], target: [-0.25, 0.95, -1.6], mm: 28, what: 'b176: low on the table: her fist, the crushed cup, the spill, the tissue; the window behind' },
  I6: { name: 'insert: the card across the wet table', pos: [0.0, 1.34, -0.02], target: [-0.12, 0.76, -0.54], mm: 36, what: 'b179: her hand left, his right, the card between; the crushed cup top left' },
  I7: { name: 'insert: he wipes the tea away', pos: [-0.5, 0.84, 0.0], target: [-0.1, 0.84, -1.6], mm: 32, what: 'b184: low on the table: the cup on its side at the left, his hand from the right; the window behind' },
  X: { name: 'HER EXIT, from the south-east corner', pos: [1.4, 1.5, 2.6], target: [-0.87, 1.0, 1.54], mm: 22,
    what: 'b179, a cut the remake could add: Vera rises, takes the umbrella and goes out by the door at the LEFT; Ishida off frame right.' },
};
// one per shot of the cut: [setup, lens mm (or null: the setup's), and optionally a cut inside the shot: [frame, setup, mm]].
// b179 holds the card for 12.7 s in the film while she rises and goes; the grey box cuts to her exit as she stands.
const SHOT_SETUPS = [
  ['A'], ['A'], ['C', 40], ['I1'], ['F'], ['B'], ['D'], ['B', 28], ['C'], ['B'],
  ['E', 50], ['E', 55], ['E', 50], ['I2'], ['F', 52], ['I3'], ['A'], ['A', 26], ['A'], ['C'],
  ['C', 58], ['K'], ['G'], ['G', 66], ['G'], ['G', 66], ['G'], ['A'], ['I4'], ['D', 45],
  ['H'], ['I5'], ['I6', null, [4556, 'X']], ['I7'], ['J'],
];
let SCAMS = [];                                                      // camera segments: one per shot, two for a cut shot
function buildCams() {
  SCAMS = [];
  TRACK.shots.forEach((s, i) => {
    const [id, mm, cut] = SHOT_SETUPS[i];
    const seg = (frame, frames, sid, smm, part) => {
      const st = SETUPS[sid];
      SCAMS.push({ shot: i, part, frame, frames, setup: sid, pos: st.pos, target: st.target, mm: smm || st.mm,
        label: LABELS[i] ?? `${s.beatId} ${s.board}`, beatId: s.beatId });
    };
    if (cut) {
      seg(s.startFrame, cut[0] - s.startFrame, id, mm, 'a');
      seg(cut[0], s.startFrame + s.frames - cut[0], cut[1], cut[2], 'b');
    } else seg(s.startFrame, s.frames, id, mm, '');
  });
}
function aim(pos, target, mm) {
  cam.up.set(0, 1, 0);
  cam.fov = lensFov(mm); cam.position.set(...pos); cam.lookAt(...target); cam.updateProjectionMatrix();
}

// the set cameras: the empty room from every side (the film has only the north view)
const STILL_CAMS = [
  { id: 'V1', name: 'north', mm: 23.6, pos: [0.0, 1.12, 2.54], target: [0.0, 1.005, RZ0],
    what: 'NORTH, the film\'s wide: from the door wall, looking at the window wall. The window and its tissue box centred, the fitting above; Vera\'s chair LEFT, Ishida\'s RIGHT.' },
  { id: 'V2', name: 'south', mm: 22, pos: [0.25, 1.4, -2.0], target: [-0.15, 1.05, RZ1],
    what: 'SOUTH, the reverse (never seen in the film): from under the window, looking at the door wall. Ishida\'s chair LEFT, Vera\'s RIGHT; the door right of centre, the light switch beside it.' },
  { id: 'V3', name: 'west', mm: 24, pos: [1.3, 1.2, -0.45], target: [-1.5, 1.05, -0.68],
    what: 'WEST, behind Vera: from Ishida\'s place. Her chair against the bare west wall (in the scene her umbrella leans on its LEFT, south, side); the window wall and the pilaster at the RIGHT edge.' },
  { id: 'V4', name: 'east', mm: 24, pos: [-1.3, 1.2, -0.45], target: [1.5, 1.08, -0.68],
    what: 'EAST, behind Ishida: from Vera\'s place. His chair against the bare east wall; the window wall at the LEFT edge.' },
  { id: 'V5', name: 'south-west', mm: 24, pos: [-1.12, 1.45, 0.62], target: [0.12, 0.98, -1.05],
    what: 'From the south-west corner, across Vera\'s place: the table, Ishida\'s chair, the window on the far wall (setup B).' },
  { id: 'V6', name: 'south-east', mm: 24, pos: [1.12, 1.42, 0.45], target: [-0.35, 0.98, -1.0],
    what: 'From the south-east corner, across Ishida\'s place: the table, Vera\'s chair, the window right of centre (setup H).' },
  { id: 'V7', name: 'table', mm: 28, pos: [0.05, 1.75, 0.15], target: [0.0, 0.76, -0.6],
    what: 'The table top from above its south side: where the cup, the form, the photo and the card lie (the inserts).' },
  { id: 'V8', name: 'door', mm: 26, pos: [0.6, 1.4, -0.4], target: [-0.55, 1.0, RZ1],
    what: 'The door from the far side of the table: her way out past her chair (b179). It opens out, into the corridor.' },
];
const STILLS = STILL_CAMS.map((c) => ({ name: `${c.id}-${c.name}`, cam: c }));
const OVER = { pos: [-3.1, 4.3, 3.3], target: [0.15, 0.3, -0.45], mm: 20 };

// ---------------------------------------------------------------- the animatic
let animOn = false;
let curShot = 0;
function frameAnim(F) {
  animOn = true;
  let i = 0;
  for (let k = 0; k < SCAMS.length; k++) if (F >= SCAMS[k].frame) i = k;
  curShot = i;
  const c = SCAMS[i];
  poseAll(F);
  aim(c.pos, c.target, c.mm);
}
function poseAll(F) {
  chairsEmpty(F < 53);
  veraChair.position.x = VERA_SEAT.x - 0.16 * span(F, 4558, 4584);   // she pushes her chair back as she rises
  poseVera(F);
  poseIshida(F);
  placeProps(F);
  // the door: she pushes it open as she reaches it, it closes softly behind her (the sound at 195.83 s = 4700)
  setDoor(span(F, 4640, 4656) * (1 - span(F, 4684, 4700)));
}

// the caption bar under each shot (bottom-left, black, white text as in the scene 1 animatic)
const overlay = document.createElement('canvas'); overlay.width = W; overlay.height = H;
const octx = overlay.getContext('2d');
function drawOverlay() {
  octx.drawImage(renderer.domElement, 0, 0);
  if (!animOn || !SCAMS.length) return;
  const text = SCAMS[curShot].label;
  let px = Math.round(38 * W / 1280);
  octx.font = `600 ${px}px DejaVu Sans, sans-serif`;
  let tw = octx.measureText(text).width;
  while (tw > W - 56 && px > 20) { px -= 2; octx.font = `600 ${px}px DejaVu Sans, sans-serif`; tw = octx.measureText(text).width; }
  const padX = 18, h = px + 22, x0 = 18, y1 = H - 18, y0 = y1 - h;
  octx.fillStyle = 'rgba(20,22,26,0.82)';
  octx.fillRect(x0, y0, tw + padX * 2, h);
  octx.fillStyle = '#ffffff';
  octx.textBaseline = 'middle';
  octx.fillText(text, x0 + padX, y0 + h / 2 + 1);
}

// ---------------------------------------------------------------- the plan (top-down, north up)
// world windows: plan 0 the room (render it 1400x1620), plan 1 the table and the cameras round it (1400x860);
// the blocks at the table share TABLE_WIN, her exit (b179) takes EXIT_WIN (both 1920x1080)
const PLAN = { x0: -2.7, x1: 2.7, z0: -2.6, z1: 4.35 };
const COVER_WIN = { x0: -1.65, x1: 1.65, z0: -1.25, z1: 0.8 };
const TABLE_WIN = { x0: -1.75, x1: 1.75, z0: -1.35, z1: 0.6 };
const EXIT_WIN = { x0: -1.75, x1: 1.75, z0: -1.3, z1: 3.4 };
const PLAN_WINS = [PLAN, COVER_WIN];
const ortho = new THREE.OrthographicCamera(-1, 1, 1, -1, 0.1, 50);
function aimPlan(win = PLAN) {
  const wx = win.x1 - win.x0, hz = win.z1 - win.z0;
  const s = Math.max(wx / (W / H), hz);
  ortho.left = -s * (W / H) / 2; ortho.right = s * (W / H) / 2; ortho.top = s / 2; ortho.bottom = -s / 2;
  ortho.position.set((win.x0 + win.x1) / 2, 20, (win.z0 + win.z1) / 2);
  ortho.up.set(0, 0, -1);                                             // screen up = north
  ortho.lookAt((win.x0 + win.x1) / 2, 0, (win.z0 + win.z1) / 2);
  ortho.updateProjectionMatrix();
}

// ---------------------------------------------------------------- blocking: the scene's moves, top-down
// Each block poses the cast and props at one frame of the scene clock; paths are drawn by the sheet tool.
const BLOCKS = [
  { id: 'b119', win: TABLE_WIN, title: 'b119: Ishida sets the tea before Vera, then sits', frame: 100,
    paths: [{ who: 'ishida', pts: [[0.15, -0.05], [0.72, 0.04], [1.08, -0.26], [0.88, -0.56]] }],
    notes: [[-1.62, 0.12, 'Vera seated, coat on, hands in her lap', 'vera'], [0.25, -1.22, 'the tea, set by her right hand', 'cup']] },
  { id: 'b127', win: TABLE_WIN, title: 'b127-b137: he slides the form and the pen across; she draws it in and writes; he reads it upside down', frame: 1000,
    paths: [{ who: 'form', pts: [[0.42, -0.48], [-0.06, -0.42], [-0.34, -0.40]] }],
    notes: [[-1.62, 0.12, 'her right hand writes', 'pen'], [0.3, 0.28, 'he reads it upside down', 'ishida']] },
  { id: 'b141', win: TABLE_WIN, title: 'b137-b145: she pushes the form back; the photo from her wallet, held up, across to him; he squares it to the form', frame: 1716,
    paths: [{ who: 'form', pts: [[-0.34, -0.40], [-0.04, -0.44], [0.22, -0.46]] }, { who: 'photo', pts: [[-0.52, -0.40], [-0.45, -0.45], [-0.07, -0.52], [0.13, -0.52]] }],
    notes: [[-1.62, 0.12, 'the wallet stays open on the table', 'wallet'], [0.1, 0.32, 'the form, back on his side: the photo goes to its corner', 'form']] },
  { id: 'b167', win: TABLE_WIN, title: 'b163-b176: she takes the cup and crushes it; the tea runs; his tissue, pushed to her', frame: 3964,
    paths: [{ who: 'cup', pts: [[-0.27, -0.60], [-0.34, -0.58]] }, { who: 'tissue', pts: [[0.36, -0.42], [-0.02, -0.36]] }],
    notes: [[-1.62, 0.12, 'the crushed cup in her hands, the spill', 'cupCrushed'], [0.25, 0.3, 'a tissue from his pocket, pushed to her', 'tissue']] },
  { id: 'b179', win: EXIT_WIN, title: 'b179: his card across the wet table; she takes it, stands, takes the umbrella and goes', frame: 4610,
    paths: [{ who: 'card', pts: [[0.42, -0.66], [0.0, -0.46]] }, { who: 'vera', pts: [[-0.85, -0.55], [-0.86, -0.25], [-0.8, 0.6], [-0.66, 1.5], [-0.55, 2.25], [-0.55, 2.85], [-0.40, 3.25]] }],
    notes: [[0.05, 2.25, 'out by the door; it closes behind her', 'door'], [-1.62, -1.18, 'the crushed cup goes over as she rises', 'cupCrushed']] },
  { id: 'b184', win: TABLE_WIN, title: 'b184-b185: alone; half out of his chair he wipes the tea away, then the photo goes into his inside pocket', frame: 4770,
    paths: [{ who: 'tissue', pts: [[-0.02, -0.36], [-0.22, -0.62], [-0.06, -0.52]] }],
    notes: [[-1.62, 0.12, 'the tea wiped away', 'puddle'], [0.2, 0.32, 'the photo, dry at the edges (into his pocket, b185)', 'photo']] },
];

// ---------------------------------------------------------------- jobs
let shot = 'anim';
let current = null;     // what frame() last drew, for meta()
const ANCHORS = {
  'window (frosted, rain)': [0, (WIN.y0 + WIN.y1) / 2, RZ0 - 0.08], 'tissue box': [0.08, WIN.y0 + 0.06, RZ0 - 0.075], 'pilaster': [RX0 + PIL.w / 2, 1.2, RZ0 + PIL.d / 2],
  'fluorescent fitting': [TUBE.x, RH - 0.05, TUBE.z], 'vent': [0, RH - 0.01, VENT_Z], 'table': [0, TY, TABLE.z],
  "Vera's chair": [VERA_SEAT.x, 0.48, VERA_SEAT.z], "Ishida's chair": [ISH_SEAT.x, 0.48, ISH_SEAT.z],
  'umbrella': [-0.97, 0.45, -0.22], 'door (opens out)': [DOOR.x, 1.0, RZ1 + 0.02], 'light switch': [DX1 + 0.28, 1.24, RZ1],
  'corridor': [DOOR.x + 0.8, 0.0, RZ1 + 0.95], 'VERA': [VERA_SEAT.x + 0.05, 1.14, VERA_SEAT.z], 'ISHIDA': [ISH_SEAT.x - 0.05, 1.17, ISH_SEAT.z],
};
// what a block's note points at: a prop or a figure where it is at the block's frame, or the door
function noteTarget(name) {
  if (name === 'door') return [DOOR.x, 1.0, RZ1];
  const o = { cup, cupCrushed, form, pen, photo, card, wallet, tissue, puddle, umbrella: umb, vera: vera.root, ishida: ishida.root }[name];
  const v = o.getWorldPosition(new THREE.Vector3());
  return [v.x, v.y, v.z];
}
function project(p, c) {
  const v = new THREE.Vector3(...p).project(c);
  return [Math.round((v.x + 1) / 2 * W), Math.round((1 - v.y) / 2 * H), v.z < 1 && v.z > -1];
}
function viewMode(kind) {
  const top = kind === 'plan' || kind === 'block';
  ceilingGroup.visible = !(top || kind === 'over');
  corridor.visible = !(top || kind === 'over');       // the plans and the overview show the room alone
  for (const o of CUTAWAY) o.visible = kind !== 'over';
  shell.visible = true;
  setLight(top ? 'plan' : 'film');
}
function emptyRoom() {
  viewMode('still');
  vera.root.visible = false; ishida.root.visible = false;
  for (const p of [cup, cupCrushed, form, pen, photo, card, puddle, tissue, wallet]) p.visible = false;
  umb.visible = false; setDoor(0); chairsEmpty(true);
}
function drawStill(i) {
  const s = STILLS[i];
  emptyRoom();
  aim(s.cam.pos, s.cam.target, s.cam.mm);
  renderer.render(scene, cam);
  current = { kind: 'still', i, name: s.name, cam: s.cam, camera: cam };
}
// Route 2 references (16 Dec 2026, the scene 6 remakes): the empty room in the two directions the singles look,
// from the south side of the line, wide. Ishida's singles look east, past him to the bare east wall (the window
// only ever at the LEFT); Vera's look west, to the bare west wall (the window only ever at the RIGHT).
const SET_REFS = [
  { name: 'east-behind-ishida', mm: 22, pos: [-1.25, 1.4, 0.5], target: [1.5, 0.95, -0.75],
    what: 'Looking east, the way Ishida\'s singles look: his chair at the east end of the table against the bare east wall; the window at the LEFT edge.' },
  { name: 'west-behind-vera', mm: 22, pos: [1.25, 1.4, 0.5], target: [-1.5, 0.95, -0.75],
    what: 'Looking west, the way Vera\'s singles look: her chair at the west end of the table against the bare west wall; the window and the pilaster at the RIGHT edge.' },
];
function drawRef(i) {
  const r = SET_REFS[i];
  emptyRoom();
  aim(r.pos, r.target, r.mm);
  renderer.render(scene, cam);
  current = { kind: 'still', i, name: r.name, cam: { id: r.name, what: r.what }, camera: cam };
}
function drawPlan(block = null, win = PLAN) {
  viewMode(block ? 'block' : 'plan');
  poseAll(block ? block.frame : 2200);
  aimPlan(block ? block.win : win);
  renderer.render(scene, ortho);
  current = { kind: block ? 'block' : 'plan', block, camera: ortho, win: block ? block.win : win };
}
function drawOver(empty) {
  viewMode('over');
  poseAll(2200);
  if (empty) { vera.root.visible = false; ishida.root.visible = false; chairsEmpty(true); for (const p of [cup, cupCrushed, form, pen, photo, card, puddle, tissue, wallet, umb]) p.visible = false; }
  aim(OVER.pos, OVER.target, OVER.mm);
  renderer.render(scene, cam);
  current = { kind: 'over', camera: cam };
}
// the frame each coverage still shows: the shot's middle, or its key moment (b119 the cup set down; b179 the card between them)
const COVER_KEY = { 'nw_b119': 62, 'nw_b179a': 4525 };
function drawCoverage(i) {
  viewMode('anim');
  const c = SCAMS[i];
  const mid = COVER_KEY[c.beatId + c.part] ?? c.frame + Math.floor(c.frames / 2);
  frameAnim(mid);
  renderer.render(scene, cam);
  current = { kind: 'coverage', i, frame: mid, cam: c, camera: cam };
}

async function boot() {
  const res = await fetch('./s6/nw_s6.json');
  TRACK = await res.json();
  if (TRACK.shots.length !== LABELS.length || TRACK.shots.length !== SHOT_SETUPS.length)
    throw new Error(`labels ${LABELS.length}, setups ${SHOT_SETUPS.length}, shots ${TRACK.shots.length}`);
  sayVera = speakerAt('VERA'); sayIshida = speakerAt('ISHIDA');
  buildCams();
  window.GB.ready = true;
}

window.GB = {
  ready: false,
  setShot(name) { shot = name; },
  frame(f) {
    if (shot === 'stills') drawStill(f);
    else if (shot === 'refs') drawRef(f);
    else if (shot === 'plan') drawPlan(null, PLAN_WINS[f] || PLAN);
    else if (shot === 'block') drawPlan(BLOCKS[f]);
    else if (shot === 'over') drawOver(f === 1);
    else if (shot === 'coverage') drawCoverage(f);
    else {
      viewMode('anim');
      frameAnim(f);
      renderer.render(scene, cam);
      drawOverlay();
      current = { kind: 'anim', i: curShot, frame: f, cam: SCAMS[curShot], camera: cam };
      return overlay.toDataURL('image/png');
    }
    return renderer.domElement.toDataURL('image/png');
  },
  // what the sheet tools need to label the last frame: anchors, set cameras and shot setups projected to pixels
  meta() {
    const c = current.camera;
    c.updateMatrixWorld(); if (c.isPerspectiveCamera || c.isOrthographicCamera) c.updateProjectionMatrix();
    const out = { w: W, h: H, kind: current.kind, anchors: {}, cams: [], setups: [] };
    for (const [k, p] of Object.entries(ANCHORS)) out.anchors[k] = project(p, c);
    for (const v of STILL_CAMS) out.cams.push({ id: v.id, name: v.name, what: v.what, mm: v.mm, pos: project(v.pos, c), target: project(v.target, c), world: { pos: v.pos, target: v.target } });
    for (const [id, s] of Object.entries(SETUPS)) {
      const shots = SCAMS.filter((x) => x.setup === id).map((x) => ({ i: x.shot, part: x.part, beat: x.beatId, mm: x.mm }));
      out.setups.push({ id, name: s.name, what: s.what, mm: s.mm, pos: project(s.pos, c), target: project(s.target, c), world: { pos: s.pos, target: s.target }, shots });
    }
    if (current.kind === 'still') Object.assign(out, { name: current.name, cam: current.cam.id, what: current.cam.what });
    if (current.kind === 'coverage' || current.kind === 'anim') Object.assign(out, { seg: current.i, shot: current.cam.shot, part: current.cam.part, frame: current.frame, setup: current.cam.setup, mm: current.cam.mm, label: current.cam.label, beat: current.cam.beatId });
    if (current.block) {
      const b = current.block;
      out.block = { id: b.id, title: b.title, frame: b.frame,
        paths: b.paths.map((p) => ({ ...p, px: p.pts.map(([x, z]) => project([x, 0.02, z], c)) })),
        notes: b.notes.map(([x, z, t, tgt]) => ({ text: t, px: project([x, 0.02, z], c), to: tgt ? project(noteTarget(tgt), c) : null })) };
    }
    if (current.kind === 'plan' || current.kind === 'block') {
      const a = project([0, 0, 0], c), b2 = project([1, 0, 0], c);
      out.pxPerM = Math.hypot(b2[0] - a[0], b2[1] - a[1]);
      out.win = current.win;
      out.table = [[TABLE.x - TABLE.w / 2, TABLE.z - TABLE.d / 2], [TABLE.x + TABLE.w / 2, TABLE.z + TABLE.d / 2]].map(([x, z]) => project([x, TY, z], c));
      out.room = { corners: [[RX0, RZ1], [RX1, RZ1], [RX1, RZ0], [RX0, RZ0]].map(([x, z]) => project([x, 0, z], c)) };
      out.line = [project([RX0, 0, TABLE.z], c), project([RX1, 0, TABLE.z], c)];
      out.door = { hinge: project([DX0, 0, RZ1], c), free: project([DX1, 0, RZ1], c), open: project([DX0, 0, RZ1 + DOOR.w], c) };
    }
    return out;
  },
  // where the hands and props are at frame f (for checking that hands meet what they hold)
  probe(f) {
    poseAll(f); scene.updateMatrixWorld(true);
    const r3 = (v) => [+v.x.toFixed(3), +v.y.toFixed(3), +v.z.toFixed(3)];
    const out = { f, veraR: r3(handR(vera)), veraL: r3(handL(vera)), ishR: r3(handR(ishida)), ishL: r3(handL(ishida)), short: Object.fromEntries(Object.entries(SHORT).map(([k, v]) => [k, +v.toFixed(3)])) };
    for (const [k, o] of Object.entries({ cup, cupCrushed, form, pen, photo, card, wallet, tissue, umb })) if (o.visible) out[k] = r3(o.getWorldPosition(new THREE.Vector3()));
    return out;
  },
  stills: () => STILLS.map((s, i) => ({ i, name: s.name, what: s.cam.what })),
  refs: () => SET_REFS.map((r, i) => ({ i, name: r.name, mm: r.mm, what: r.what })),
  blocks: () => BLOCKS.map((b, i) => ({ i, id: b.id, title: b.title, frame: b.frame })),
  animCams: () => SCAMS.map((c, i) => ({ i, shot: c.shot, part: c.part, frame: c.frame, frames: c.frames, t: c.frame / 24, setup: c.setup, mm: c.mm, label: c.label, beat: c.beatId })),
  setups: () => Object.entries(SETUPS).map(([id, s]) => ({ id, name: s.name, what: s.what, mm: s.mm, pos: s.pos, target: s.target })),
  animFrames: () => A_FRAMES(),
  info: () => ({ w: W, h: H, frames: A_FRAMES(), shots: TRACK.shots.length, segments: SCAMS.length, stills: STILLS.length, blocks: BLOCKS.length, setups: Object.keys(SETUPS).length }),
};

boot().catch((e) => { console.error('boot failed: ' + (e && e.stack || e)); });
