// The Roadside Inn: the building and its back yard, once, for inn.js (the set) and boso.js (the coast map).
// Redesigned 22 Dec 2026 from the film's own HappyWan takes (s31-s38), so that every take fits one building
// and the raid has one way out of it. Low detail on purpose: it fixes where things are, not how they look.
//
// Metres, local to the inn: x = east, y = up, z = south (the highway is north, -z). { ox, oz } moves it.
//   Main block, two storeys:  x -5.4..5.4, z -4.8..2.6
//   Back kitchen, one storey: x -5.4..0.5, z 2.6..6.6, tin roof falling south to a gutter over the back door
// Ground floor: the lobby lies along the front (its sliding glass doors are in the north wall), the stairs climb
//   EAST out of it. The corridor's mouth is between the television wall and the foot of the stairs; it runs SOUTH to a
//   window, with the kitchen on its west side. The kitchen's back door is in the south wall, under the tin roof's gutter.
// Upstairs: one straight corridor. The stairhead is its east end, the bath its west end, Jack's room between.
//   The bath's window is in the south wall, over the tin roof, straight above the back door.

export const INN = {
  X0: -5.4, X1: 5.4, Z0: -4.8, Z1: 2.6, H1: 2.75, H2: 2.55, KX1: 0.52, KZ1: 6.6, LS: -1.3,
  roofTop: 3.12, roofLow: 2.36, eaveZ: 7.35,
  hall: { x0: -0.9, x1: 0.4 }, up: { z0: -1.55, z1: -0.3 }, stairs: { x0: 1.2, x1: 4.26, z0: -3.75, z1: -2.75 },
  truck: { at: [2.8, 0, 11.9], ry: Math.PI / 2 + 0.37 }, truckOut: { at: [12.4, 0, 9.5], ry: Math.PI / 2 },
};

export function buildInn(K, { ox = 0, oz = 0, parent } = {}) {
  const { THREE, box, slab, cyl, sph, plane, mat, glow, makeTex } = K;
  const { X0, X1, Z0, Z1, H1, H2, KX1, KZ1, LS, hall, up, stairs: ST } = INN;
  const root = new THREE.Group(); root.position.set(ox, 0, oz); (parent || K.scene).add(root);
  const G = {};
  for (const n of ['f1', 'f1N', 'f1Ceil', 'kRoof', 'f2', 'f2N', 'f2S', 'f2W', 'roof', 'yard', 'gateOk', 'gateBroken']) { G[n] = new THREE.Group(); root.add(G[n]); }
  const F2 = H1 + 0.12;

  const wood = mat(0x5a3c26), dark = mat(0x3e2a1c), plank = mat(0x6a4a30), plaster = mat(0xb5a27c), tin = mat(0x66747a);
  const clad = mat(0x5f6460), tile = mat(0xb8ac90), steel = mat(0x9aa4a8, { metalness: 0.35, roughness: 0.4 });
  const tatami = mat(0x9c9468), shoji = new THREE.MeshStandardMaterial({
    map: makeTex(256, 128, (c, w, h) => {
      c.fillStyle = '#d9ceb0'; c.fillRect(0, 0, w, h); c.strokeStyle = '#4a3422'; c.lineWidth = 3;
      for (let x = 0; x <= w; x += 32) { c.beginPath(); c.moveTo(x, 0); c.lineTo(x, h); c.stroke(); }
      for (let y = 0; y <= h; y += 26) { c.beginPath(); c.moveTo(0, y); c.lineTo(w, y); c.stroke(); }
    }), roughness: 0.9, side: THREE.DoubleSide });
  const frosted = () => glow(0xc9b98e, { transparent: true, opacity: 0.72 });
  const wall = (g, x0, x1, z0, z1, m = plaster, y0 = 0.14, y1 = H1) => slab(x0, x1, y0, y1, z0, z1, m, { parent: g });
  const T = 0.12, KH = 2.42;                                                              // KH: the kitchen wing's wall height, under its sloping roof

  // ---- ground floor: floors
  slab(X0, X1, 0, 0.14, Z0, Z1, 0x3a4144, { parent: G.f1 });
  slab(X0, KX1, 0, 0.14, Z1, KZ1, 0x3a4144, { parent: G.f1 });
  slab(X0 + T, 1.2, 0.14, 0.17, Z0 + T, LS, 0x6b6f5e, { parent: G.f1 });                   // lobby
  slab(hall.x0, hall.x1, 0.14, 0.17, LS, KZ1 - T, plank, { parent: G.f1 });                // corridor
  slab(X0 + T, hall.x0, 0.14, 0.17, 0.6, KZ1 - T, 0x59646a, { parent: G.f1 });             // kitchen
  slab(X0 + T, hall.x0, 0.14, 0.17, LS + T, 0.5, plank, { parent: G.f1 });                 // store, behind the lobby
  slab(hall.x1, X1 - T, 0.14, 0.17, LS, Z1 - T, tatami, { parent: G.f1 });                 // the Nodas' rooms, east
  // outside walls
  wall(G.f1, X0, X0 + T, Z0, Z1, clad); wall(G.f1, X0, X0 + T, Z1, KZ1, clad, 0.14, KH); wall(G.f1, X1 - T, X1, Z0, Z1, clad);
  wall(G.f1, KX1, X1, Z1 - T, Z1, clad); wall(G.f1, KX1 - T, KX1, Z1, KZ1, clad, 0.14, KH);
  // south wall: the back door x -4.0..-3.1, the corridor's end window x -0.7..0.2
  wall(G.f1, X0, -4.0, KZ1 - T, KZ1, clad, 0.14, KH); wall(G.f1, -3.1, -0.7, KZ1 - T, KZ1, clad, 0.14, KH); wall(G.f1, 0.2, KX1, KZ1 - T, KZ1, clad, 0.14, KH);
  wall(G.f1, -4.0, -3.1, KZ1 - T, KZ1, clad, 2.18, KH); wall(G.f1, -0.7, 0.2, KZ1 - T, KZ1, clad, 0.14, 0.95); wall(G.f1, -0.7, 0.2, KZ1 - T, KZ1, clad, 2.1, KH);
  const hallWindow = plane(0.9, 1.15, glow(0x8a7a52, { transparent: true, opacity: 0.55 }), -0.25, 1.52, KZ1 - 0.05, 0, 0, G.f1, { double: true });
  const backDoor = new THREE.Group(); backDoor.position.set(-3.1, 0.17, KZ1 - 0.02); G.f1.add(backDoor);
  box(0.88, 1.98, 0.05, -0.44, 0.99, 0, 0x8b979c, { parent: backDoor }); plane(0.7, 0.85, glow(0x1a242a), -0.44, 1.45, -0.03, 0, Math.PI, backDoor); plane(0.7, 0.85, glow(0x8f9a90), -0.44, 1.45, 0.03, 0, 0, backDoor);
  // north wall: from the road, the red drinks machine (east), the glass front with its sliding doors, a barred window (west).
  // Inside, the west part of that glass is backed by the wall the pink phone and the keyring case hang on.
  wall(G.f1N, X0, -4.95, Z0, Z0 + T, clad); wall(G.f1N, -3.95, -3.0, Z0, Z0 + T, clad); wall(G.f1N, 2.85, X1, Z0, Z0 + T, clad);
  wall(G.f1N, -3.0, -1.25, Z0 + 0.1, Z0 + 0.1 + T);
  wall(G.f1N, -4.95, -3.95, Z0, Z0 + T, clad, 0.14, 0.95); wall(G.f1N, -4.95, -3.95, Z0, Z0 + T, clad, 2.1); wall(G.f1N, -3.0, 2.85, Z0, Z0 + T, clad, 2.3);
  const barred = plane(1.0, 1.15, glow(0xf0b258, { transparent: true, opacity: 0.8 }), -4.45, 1.52, Z0 + 0.03, 0, Math.PI, G.f1N, { double: true });
  for (let i = 0; i < 6; i++) cyl(0.012, 0.012, 1.15, -4.9 + i * 0.18, 1.52, Z0 - 0.05, 0x22282b, { seg: 5, parent: G.f1N });
  const glass = plane(5.85, 2.12, glow(0xf0c67e, { transparent: true, opacity: 0.32, depthWrite: false }), -0.075, 1.24, Z0 + 0.04, 0, Math.PI, G.f1N, { double: true });
  for (const x of [-3.0, -2.1, -1.25, -0.48, 0.3, 1.2, 2.0, 2.85]) box(0.06, 2.16, 0.08, x, 1.22, Z0 + 0.05, dark, { parent: G.f1N });
  for (const y of [0.95, 1.86]) box(5.85, 0.06, 0.08, -0.075, y, Z0 + 0.05, dark, { parent: G.f1N });
  const front = new THREE.Group(); front.position.set(3.35, 0.02, Z0 - 0.38); G.f1N.add(front);
  box(0.9, 1.84, 0.62, 0, 0.92, 0, 0xa83028, { parent: front }); plane(0.74, 1.0, glow(0xdcf6ff), 0, 1.24, -0.32, 0, Math.PI, front);
  slab(X0 - 0.3, X1 + 0.3, 2.62, 2.7, Z0 - 1.1, Z0 + 0.1, tin, { parent: G.f1N });         // front awning
  // the lobby's back wall, with the corridor's mouth between the television wall and the foot of the stairs
  wall(G.f1, X0 + T, hall.x0, LS, LS + T); wall(G.f1, hall.x1, X1 - T, LS, LS + T); wall(G.f1, hall.x0, hall.x1, LS, LS + T, plaster, 2.2);
  wall(G.f1, hall.x0 - T, hall.x0, -2.85, LS);                                              // the television wall: hides the mouth from the front
  wall(G.f1, 1.2, 5.3, ST.z1, ST.z1 + T); wall(G.f1, 1.2, 5.3, ST.z0 - T, ST.z0); wall(G.f1, 1.2, 1.2 + T, ST.z1, LS); wall(G.f1, 1.2, 1.2 + T, Z0 + T, ST.z0);
  // corridor: its west side opens to the kitchen, z 1.2..3.8; its east side has two frosted doors
  wall(G.f1, hall.x0 - T, hall.x0, LS, 1.2, wood); wall(G.f1, hall.x0 - T, hall.x0, 3.8, KZ1 - T, wood, 0.14, KH); wall(G.f1, hall.x0 - T, hall.x0, 1.2, 3.8, wood, 2.25, KH);
  wall(G.f1, hall.x1, hall.x1 + T, LS, Z1, wood); wall(G.f1, hall.x1, hall.x1 + T, Z1, KZ1 - T, wood, 0.14, KH);
  for (const z of [0.0, 1.6]) plane(1.05, 1.75, frosted(), hall.x1 - 0.01, 1.15, z, 0, -Math.PI / 2, G.f1);
  wall(G.f1, X0 + T, hall.x0, 0.6 - T, 0.6);
  box(0.04, 0.16, 0.10, hall.x1 - 0.02, 1.3, LS + 0.35, glow(0xf4ecd0), { parent: G.f1 }); // the light switch, just inside the corridor's mouth

  // ---- lobby
  const phone = new THREE.Group(); phone.position.set(-2.6, 1.42, Z0 + 0.33); G.f1.add(phone);
  box(0.26, 0.34, 0.2, 0, 0.1, 0, 0xe07a92, { parent: phone }); box(0.24, 0.2, 0.18, 0, -0.17, 0, 0xa8a49c, { parent: phone });
  cyl(0.075, 0.075, 0.02, 0, 0.1, 0.11, 0xf0e8e0, { rx: Math.PI / 2, seg: 14, parent: phone });
  const ringing = sph(0.3, -2.6, 1.45, Z0 + 0.4, glow(0xff7a98, { transparent: true, opacity: 0.35, depthWrite: false }), { parent: G.f1 });
  const keysOk = box(0.8, 1.0, 0.09, -1.75, 1.62, Z0 + 0.27, 0x7a5a36, { parent: G.f1 });
  for (let i = 0; i < 15; i++) box(0.05, 0.1, 0.02, -2.03 + (i % 5) * 0.14, 1.95 - Math.floor(i / 5) * 0.28, Z0 + 0.325, [0xc8b060, 0x6a9ab0, 0xb86a50][i % 3], { parent: G.f1 });
  const keysBroken = new THREE.Group(); G.f1.add(keysBroken);
  for (let i = 0; i < 9; i++) box(0.12, 0.01, 0.09, -2.1 + (i * 37 % 100) / 90, 0.18, -4.35 + (i * 53 % 100) / 160, 0xcfe0e4, { ry: i, parent: keysBroken });
  box(0.6, 1.72, 0.62, 0.8, 1.03, -4.33, 0xd2d6ce, { parent: G.f1 });                       // the indoor drinks machine: "Thank you very much"
  const drinksGlow = plane(0.5, 1.2, glow(0x9ef0c0), 0.8, 1.12, -4.01, 0, 0, G.f1);   // its front faces south, into the room, as in the lobby take (27 Dec 2026)
  box(0.42, 0.34, 0.36, 0.8, 2.08, -4.33, 0x2a3034, { parent: G.f1 }); plane(0.3, 0.24, glow(0x9cc8ea), 0.585, 2.08, -4.33, 0, -Math.PI / 2, G.f1);
  slab(-2.25, -1.15, 0.17, 1.02, -2.95, -2.4, wood, { parent: G.f1 }); slab(-2.3, -1.12, 1.02, 1.07, -3.0, -2.35, 0x7a5232, { parent: G.f1 }); // the counter
  slab(-1.75, -1.05, 0.17, 0.95, LS - 0.4, LS, dark, { parent: G.f1 }); box(0.5, 0.32, 0.32, -1.4, 1.11, LS - 0.2, 0xc4c2b8, { parent: G.f1 });
  box(0.42, 0.05, 0.95, -1.24, 1.78, -2.1, dark, { parent: G.f1 }); box(0.46, 0.5, 0.62, -1.26, 2.06, -2.1, 0x3c4246, { parent: G.f1 });   // the big television, over the counter
  const tv = plane(0.5, 0.4, glow(0x9cc8ea), -1.50, 2.06, -2.1, 0, -Math.PI / 2, G.f1);
  const seat = (x, z, ry) => { const s = new THREE.Group(); s.position.set(x, 0.17, z); s.rotation.y = ry; G.f1.add(s); box(0.52, 0.1, 0.52, 0, 0.42, 0, 0xb0a282, { parent: s }); box(0.52, 0.5, 0.08, 0, 0.7, -0.24, 0xa39474, { parent: s }); for (const u of [-0.22, 0.22]) box(0.03, 0.42, 0.44, u, 0.21, 0, 0x8a9092, { parent: s }); return s; };
  for (const x of [-3.5, -2.9, -2.3]) seat(x, -4.15, 0);                                    // waiting chairs under the phone and the keys
  seat(0.1, -4.0, 1.9);                                                                     // his chair by the drinks machine (evening)
  seat(-1.75, -1.95, Math.PI);                                                              // and the one behind the counter (night)
  // stairs, climbing east
  for (let i = 0; i < 13; i++) slab(1.2 + i * 0.235, 1.2 + (i + 1) * 0.235, 0.14 + i * 0.2, 0.14 + (i + 1) * 0.206, ST.z0, ST.z1, i % 2 ? 0x54381f : 0x462e1a, { parent: G.f1 });
  box(3.6, 0.05, 0.05, 2.75, 2.35, ST.z1 - 0.07, 0xa8773e, { rz: 0.72, parent: G.f1 });

  // ---- kitchen, 27 Dec 2026, from the corridor clip (scene 33): the sink along the corridor wall; on the back wall the stove under
  // its steel hood with the pans, right beside it the grey back door with frosted glass in its upper half, and in the corner the pantry
  slab(-1.62, hall.x0 - T, 0.17, 1.02, 3.95, KZ1 - T, steel, { parent: G.f1 }); box(0.42, 0.04, 0.7, -1.32, 1.03, 4.6, 0x3a4246, { parent: G.f1 });
  slab(-2.95, -1.62, 0.17, 1.0, 5.88, KZ1 - T, 0x4a5256, { parent: G.f1 }); for (const x of [-2.6, -2.05]) cyl(0.17, 0.17, 0.04, x, 1.02, 6.15, 0x22282a, { parent: G.f1 });
  slab(-3.0, -1.62, 1.02, 1.95, KZ1 - T - 0.02, KZ1 - T, steel, { parent: G.f1 }); slab(-3.0, -1.62, 1.95, 2.38, 5.8, KZ1 - T, 0xb4bcbe, { parent: G.f1 });
  for (let i = 0; i < 3; i++) cyl(0.15, 0.15, 0.05, -2.75 + i * 0.36, 1.55, KZ1 - 0.19, 0x24282a, { rx: Math.PI / 2, parent: G.f1 });
  slab(X0 + T, -4.75, 0.17, 1.0, 1.0, 4.2, steel, { parent: G.f1 }); box(0.35, 0.05, 3.0, -5.05, 1.7, 2.6, wood, { parent: G.f1 });
  wall(G.f1, -4.5, -4.44, 5.75, KZ1 - T, wood, 0.14, KH); wall(G.f1, X0 + T, -5.22, 5.72, 5.78, wood, 0.14, KH); wall(G.f1, X0 + T, -4.44, 5.72, 5.78, wood, 2.1, KH);
  for (const y of [0.6, 1.1, 1.6]) { box(0.74, 0.04, 0.24, -4.88, y, 6.34, wood, { parent: G.f1 }); for (let i = 0; i < 4; i++) cyl(0.055, 0.055, 0.15, -5.13 + i * 0.17, y + 0.1, 6.33, i % 2 ? 0xb8b0a0 : 0xa04030, { seg: 8, parent: G.f1 }); }
  const pantryDoor = new THREE.Group(); pantryDoor.position.set(-5.22, 0.17, 5.75); G.f1.add(pantryDoor);
  box(0.72, 1.93, 0.05, 0.36, 0.97, 0, wood, { parent: pantryDoor });
  const spilt = cyl(0.16, 0.15, 0.16, -2.2, 0.27, 4.6, 0x8a9094, { rz: Math.PI / 2, ry: 0.5, parent: G.f1 });

  // ---- ceilings (hidden in the cutaways)
  slab(X0 + T, 1.2, H1 - 0.05, H1, Z0 + T, LS, 0x8c836c, { parent: G.f1Ceil }); slab(hall.x0, hall.x1, H1 - 0.05, H1, LS, Z1, dark, { parent: G.f1Ceil });
  slab(hall.x0, hall.x1, 2.42, 2.46, Z1, KZ1 - 0.1, dark, { parent: G.f1Ceil }); slab(X0 + T, hall.x0, 2.42, 2.46, 0.6, KZ1 - 0.1, 0x7e8a8c, { parent: G.f1Ceil });
  const lamps = [
    cyl(0.17, 0.13, 0.09, -0.9, H1 - 0.1, -3.4, glow(0xffe6a6), { seg: 14, parent: G.f1Ceil }),
    sph(0.1, -0.25, 2.3, 1.7, glow(0xffe29e), { parent: G.f1Ceil }), sph(0.09, -3.2, 2.32, 4.0, glow(0xe8f4ee), { parent: G.f1Ceil }),
  ];

  // ---- the kitchen's tin roof, its gutter, the shed beside the step
  const len = Math.hypot(INN.eaveZ - Z1, INN.roofTop - INN.roofLow), pitch = Math.atan2(INN.roofTop - INN.roofLow, INN.eaveZ - Z1);
  box(6.25, 0.07, len, -2.42, (INN.roofTop + INN.roofLow) / 2, (Z1 + INN.eaveZ) / 2, tin, { rx: pitch, parent: G.kRoof });
  for (let i = 0; i < 21; i++) box(0.04, 0.05, len, -5.5 + i * 0.308, (INN.roofTop + INN.roofLow) / 2 + 0.05, (Z1 + INN.eaveZ) / 2, 0x7d8b90, { rx: pitch, parent: G.kRoof });
  box(6.35, 0.12, 0.14, -2.42, INN.roofLow - 0.06, INN.eaveZ + 0.05, 0x3b4448, { parent: G.kRoof }); cyl(0.045, 0.045, 2.2, 0.66, 1.15, INN.eaveZ, 0x3b4448, { parent: G.kRoof });
  slab(-4.6, -2.7, 0, 0.17, KZ1, 7.6, plank, { parent: G.yard });                          // Mrs. Noda's step
  slab(-6.9, -5.5, 0, 2.1, 5.7, 8.0, 0x2c3a42, { parent: G.yard });                          // corrugated shed, west of it

  // ---- upstairs. Floor with the stairwell cut out (x 1.2..4.26, z -3.75..-2.75)
  const deck = (x0, x1, z0, z1, m = plank, y0 = H1, y1 = H1 + 0.1, g = G.f2) => slab(x0, x1, y0, y1, z0, z1, m, { cast: false, parent: g });
  deck(X0, X1, Z0, ST.z0); deck(X0, ST.x0, ST.z0, ST.z1); deck(ST.x1, X1, ST.z0, ST.z1); deck(X0, X1, ST.z1, Z1);
  deck(-2.8, 0.6, Z0 + T, up.z0 - T, tatami, H1 + 0.1, F2); deck(X0 + T, -2.95, Z0 + T, up.z0 - T, tatami, H1 + 0.1, F2);
  deck(-2.82, X1 - T, up.z1 + T, Z1 - T, tatami, H1 + 0.1, F2); deck(X0 + T, -2.87, up.z0, Z1 - T, tile, H1 + 0.1, F2 + 0.02);
  const w2 = (g, x0, x1, z0, z1, m = plaster, y0 = F2, y1 = H1 + H2) => slab(x0, x1, y0, y1, z0, z1, m, { parent: g });
  w2(G.f2W, X0, X0 + T, Z0, Z1, clad, H1); w2(G.f2, X1 - T, X1, Z0, Z1, clad, H1);
  // front wall and its four windows, left to right from the road: stair lamp, linen room, JACK'S ROOM, spare room
  const wins = [[2.75, 4.5], [0.15, 1.4], [-2.5, -0.75], [-4.95, -3.6]]; let px = X1;
  for (const [a, b] of wins) { w2(G.f2N, b, px, Z0, Z0 + T, clad, H1); w2(G.f2N, a, b, Z0, Z0 + T, clad, H1, H1 + 0.85); w2(G.f2N, a, b, Z0, Z0 + T, clad, H1 + 1.95); px = a; }
  w2(G.f2N, X0, px, Z0, Z0 + T, clad, H1);
  const winGlow = wins.map(([a, b], i) => plane(b - a, 1.1, glow([0xf0bc66, 0x25323a, 0xf0bc66, 0x25323a][i], { transparent: true, opacity: i % 2 ? 0.9 : 0.5, depthWrite: false }), (a + b) / 2, H1 + 1.4, Z0 + 0.04, 0, Math.PI, G.f2N, { double: true }));
  for (const x of [-2.3, -0.95]) plane(0.42, 1.25, mat(0xd8d2be, { side: THREE.DoubleSide }), x, H1 + 1.4, Z0 + 0.2, 0, 0, G.f2N);
  // back wall: the bath's window, x -4.1..-3.0, straight above the back door
  w2(G.f2S, X0, -4.1, Z1 - T, Z1, clad, H1); w2(G.f2S, -3.0, X1, Z1 - T, Z1, clad, H1); w2(G.f2S, -4.1, -3.0, Z1 - T, Z1, clad, H1, 4.12); w2(G.f2S, -4.1, -3.0, Z1 - T, Z1, clad, 4.86);
  const bathShut = plane(1.1, 0.74, glow(0x9cc0c8, { transparent: true, opacity: 0.85 }), -3.55, 4.49, Z1 - 0.05, 0, 0, G.f2S, { double: true });
  const bathOpen = new THREE.Group(); G.f2S.add(bathOpen);
  box(1.1, 0.05, 0.05, -3.55, 4.3, Z1 + 0.1, wood, { rz: 0.6, parent: bathOpen }); box(1.1, 0.7, 0.04, -3.8, 3.12, Z1 + 0.9, wood, { rx: -1.4, ry: 0.3, parent: bathOpen });
  // rooms: spare (north-west), Jack's (its sliding door at the east end), linen; bath at the corridor's west end
  w2(G.f2, -2.95, -2.8, Z0 + T, up.z0); w2(G.f2, 0.6, 0.72, Z0 + T, up.z0); w2(G.f2, X0 + T, -0.35, up.z0 - T, up.z0, wood); w2(G.f2, 0.5, ST.x1, up.z0 - T, up.z0, wood);
  w2(G.f2, -0.35, 0.5, up.z0 - T, up.z0, wood, H1 + 2.0); w2(G.f2, ST.x0, ST.x1, ST.z1, ST.z1 + 0.06, plaster); w2(G.f2, ST.x0, X1 - T, ST.z0 - 0.06, ST.z0, plaster);
  const roomDoor = box(0.85, 1.85, 0.04, -0.78, H1 + 1.04, up.z0 + 0.02, 0xcabf9c, { parent: G.f2 });
  for (const x of [-1.9, 2.2]) box(0.8, 1.85, 0.03, x, H1 + 1.04, up.z0 + 0.02, dark, { parent: G.f2 });
  w2(G.f2, -2.92, -2.82, up.z1 - 0.2, Z1 - T, tile); w2(G.f2, -2.92, -2.82, up.z0, up.z0 + 0.2, tile); w2(G.f2, -2.92, -2.82, up.z0 + 0.2, up.z1 - 0.2, tile, H1 + 2.1);
  const bathDoor = new THREE.Group(); bathDoor.position.set(-2.87, F2, up.z0 + 0.2); G.f2.add(bathDoor); box(0.05, 1.95, 0.82, 0, 0.98, 0.41, 0x8a7a5c, { parent: bathDoor });
  w2(G.f2, X0 + T, -2.92, up.z0 - 0.02, up.z0 + 0.02, tile);
  // shoji all along the corridor's south side
  const screens = plane(8.05, H2 - 0.25, shoji, 1.22, H1 + H2 / 2, up.z1 + 0.03, 0, 0, G.f2);
  slab(-2.82, X1 - T, H1 + H2 - 0.2, H1 + H2, up.z1, up.z1 + 0.06, wood, { parent: G.f2 });
  const holes = new THREE.Group(); G.f2.add(holes);
  for (let i = 0; i < 11; i++) { const s = 0.1 + (i * 7 % 5) * 0.03; box(s, s, 0.03, 3.4 - i * 0.58, H1 + 1.25 + (i * 3 % 4) * 0.13, up.z1 - 0.0, 0x1a140e, { rz: i, parent: holes }); }
  // Jack's room
  box(1.15, 0.34, 0.7, -1.45, F2 + 0.17, -3.35, wood, { parent: G.f2 }); cyl(0.12, 0.17, 0.22, -1.85, F2 + 0.62, -3.5, glow(0xffd888), { parent: G.f2 }); cyl(0.03, 0.04, 0.2, -1.85, F2 + 0.42, -3.5, dark, { parent: G.f2 });
  for (let i = 0; i < 5; i++) box(0.13, 0.005, 0.2, -1.6 + i * 0.13, F2 + 0.35, -3.35 + (i % 2) * 0.1, 0xe8dbb4, { ry: i * 0.4, parent: G.f2 });
  box(1.8, 0.14, 0.9, -0.55, F2 + 0.07, -2.35, 0xd8d2c2, { parent: G.f2 }); const coat = box(0.75, 0.1, 0.5, -2.3, F2 + 0.05, -3.0, 0x1c1f24, { parent: G.f2 });
  // the bath: the deep wooden tub stands under the window
  box(1.6, 0.62, 0.95, -3.75, F2 + 0.33, 1.95, 0x7a5634, { parent: G.f2 }); plane(1.44, 0.8, glow(0x6d8f92, { transparent: true, opacity: 0.8 }), -3.75, F2 + 0.65, 1.95, -Math.PI / 2, 0, G.f2);
  cyl(0.02, 0.02, 0.25, -4.5, F2 + 0.95, 1.9, steel, { rz: Math.PI / 2, seg: 6, parent: G.f2 }); box(0.32, 0.24, 0.24, -4.6, F2 + 0.13, 0.9, 0x8a6a44, { parent: G.f2 });

  // ---- roof
  const ridge = 1.35, half = (Z1 - Z0) / 2, sl = Math.hypot(half, ridge) + 0.35, a = Math.atan2(ridge, half), cz = (Z0 + Z1) / 2;
  box(11.5, 0.08, sl, 0, H1 + H2 + ridge / 2, cz - half / 2, tin, { rx: -a, parent: G.roof }); box(11.5, 0.08, sl, 0, H1 + H2 + ridge / 2, cz + half / 2, tin, { rx: a, parent: G.roof });
  const gable = new THREE.Shape(); gable.moveTo(-half, 0); gable.lineTo(half, 0); gable.lineTo(0, ridge); gable.closePath();
  for (const x of [X0, X1 - 0.12]) { const m = new THREE.Mesh(new THREE.ExtrudeGeometry(gable, { depth: 0.12, bevelEnabled: false }), clad); m.position.set(x, H1 + H2, cz); m.rotation.y = Math.PI / 2; G.roof.add(m); }
  slab(X0, X1, H1 + H2 - 0.05, H1 + H2, Z0, Z1, 0x8c836c, { parent: G.roof });
  box(2.9, 0.7, 0.1, 0.2, 3.15, Z0 - 0.35, 0x6c6052, { parent: G.roof });                    // the faded board over the doors
  const upLamps = [sph(0.06, 0.9, H1 + H2 - 0.3, -0.92, glow(0xffe29c), { parent: G.roof }), sph(0.06, 4.8, H1 + H2 - 0.3, -3.2, glow(0xffe29c), { parent: G.roof })];

  // ---- back yard: mud, fence, lamp, the farm gate in its EAST side, the track running east from it, then north to the highway
  plane(18.5, 13.5, mat(0x3c3226), -0.2, 0.012, 13.2, -Math.PI / 2, 0, G.yard); plane(16.4, 3.4, mat(0x453a2c), 17.2, 0.014, 9.5, -Math.PI / 2, 0, G.yard); plane(3.4, 25.5, mat(0x453a2c), 23.7, 0.016, -1.6, -Math.PI / 2, 0, G.yard);
  for (const [x, z, s] of [[-1.5, 10.2, 2.6], [5.8, 9.8, 3.2], [1.2, 15.2, 2.4], [14, 9.4, 2.2]]) plane(s, s * 0.55, glow(0x5c8896, { transparent: true, opacity: 0.35 }), x, 0.02, z, -Math.PI / 2, 0, G.yard);
  const fence = (x0, z0, x1, z1) => { const L = Math.hypot(x1 - x0, z1 - z0), n = Math.max(1, Math.round(L / 2.4)); for (let i = 0; i <= n; i++) box(0.13, 1.25, 0.13, x0 + (x1 - x0) * i / n, 0.62, z0 + (z1 - z0) * i / n, 0x5c4a38, { parent: G.yard }); for (const y of [0.45, 0.82, 1.14]) box(0.06, 0.1, L, (x0 + x1) / 2, y, (z0 + z1) / 2, 0x6c5842, { ry: Math.atan2(x1 - x0, z1 - z0), parent: G.yard }); };
  fence(X1, 2.6, 9, 2.6); fence(9, 2.6, 9, 7.7); fence(9, 11.3, 9, 20); fence(9, 20, -9.4, 20); fence(-9.4, 20, -9.4, 5.6);                  // open between the fence and the shed: the way round from the front
  // 27 Dec 2026, from the truck take and the porch clip: the truck points at the gate, the lamp stands one bay south of the gate,
  // inside the fence, and the gate is two leaves with crossed braces
  cyl(0.06, 0.09, 5.4, 8.5, 2.7, 12.8, 0x4a5256, { seg: 6, parent: G.yard }); const yardLamp = box(0.5, 0.1, 0.24, 8.3, 5.4, 12.8, glow(0xd4f4ff), { parent: G.yard });
  for (const z of [7.7, 11.3]) box(0.18, 1.45, 0.18, 9, 0.72, z, 0x7a6248, { parent: G.yard });
  for (const c of [8.6, 10.4]) { for (const y of [0.3, 0.55, 0.8, 1.05, 1.25]) box(0.06, 0.09, 1.72, 9, y, c, 0x9a8060, { parent: G.gateOk }); for (const e of [-0.84, 0.84]) box(0.07, 1.1, 0.09, 9, 0.76, c + e, 0x9a8060, { parent: G.gateOk }); for (const r of [0.5, -0.5]) box(0.05, 0.08, 1.9, 8.96, 0.77, c, 0xa88c68, { rx: r, parent: G.gateOk }); }
  for (const [x, y, z, ry, rz] of [[10.6, 0.7, 7.6, 0.6, 0.5], [10.9, 0.5, 11.6, -0.7, -0.5], [12.6, 0.12, 8.4, 0.3, 0], [9.4, 0.8, 7.9, 1.2, 0.8]]) box(1.7, 0.12, 0.08, x, y, z, 0x8e7456, { ry, rz, parent: G.gateBroken });

  // ---- what changes in the story
  const swing = (door, shut, open) => (v) => { door.rotation.y = v ? open : shut; };
  const setBack = swing(backDoor, 0, 1.75), setPantry = swing(pantryDoor, 0, 1.75), setBath = swing(bathDoor, 0, -1.45);
  function set(s) {
    if ('backDoor' in s) setBack(s.backDoor); if ('pantry' in s) setPantry(s.pantry); if ('bathDoor' in s) setBath(s.bathDoor);
    if ('bathWindow' in s) { bathShut.visible = !s.bathWindow; bathOpen.visible = !!s.bathWindow; }
    if ('screens' in s) holes.visible = !!s.screens; if ('keys' in s) { keysBroken.visible = !!s.keys; keysOk.material = s.keys ? mat(0x3a2c1e) : mat(0x7a5a36); }
    if ('ringing' in s) ringing.visible = !!s.ringing; if ('spilt' in s) spilt.visible = !!s.spilt; if ('coat' in s) coat.visible = !!s.coat;
    if ('gate' in s) { G.gateOk.visible = !s.gate; G.gateBroken.visible = !!s.gate; }
    if ('roomDoor' in s) roomDoor.position.x = s.roomDoor ? -0.78 : 0.075;
    if ('lit' in s) {                                                                       // false: Jack has killed the ground floor's lights
      lamps.forEach((l) => { l.visible = !!s.lit; }); glass.material.opacity = s.lit ? 0.32 : 0.1; barred.material.opacity = s.lit ? 0.8 : 0.08; hallWindow.material.opacity = s.lit ? 0.55 : 0.1;
    }
    if ('asleep' in s) { winGlow[0].material.opacity = winGlow[2].material.opacity = s.asleep ? 0.06 : 0.5; }
  }
  set({ backDoor: true, pantry: false, bathDoor: true, bathWindow: false, screens: false, keys: false, ringing: false, spilt: false, coat: true, gate: false, roomDoor: false, lit: true, asleep: false });
  return { root, groups: G, set, refs: { tv, drinksGlow, yardLamp, upLamps, winGlow, glass, screens } };
}

// The truck the takes show: a dark, old, muddy American pickup, left-hand drive. +z is its nose.
export function buildTruck(K, parent) {
  const { THREE, box, cyl, plane, glow } = K; const g = new THREE.Group(); parent.add(g);
  const body = 0x2b3336;
  box(1.86, 0.5, 5.1, 0, 0.72, 0, body, { parent: g }); box(1.7, 0.62, 1.45, 0, 1.28, 0.45, body, { parent: g }); box(1.6, 0.44, 0.04, 0, 1.3, 1.2, 0x8fb0bc, { rx: -0.25, parent: g }); box(1.5, 0.36, 0.04, 0, 1.32, -0.3, 0x5e7a86, { parent: g });
  for (const s of [-1, 1]) { box(0.05, 0.4, 1.2, s * 0.86, 1.3, 0.45, 0x5e7a86, { parent: g }); box(0.1, 0.42, 2.2, s * 0.88, 1.1, -1.42, body, { parent: g }); for (const z of [1.6, -1.55]) cyl(0.4, 0.4, 0.26, s * 0.86, 0.4, z, 0x141618, { rz: Math.PI / 2, seg: 14, parent: g }); }
  box(1.8, 0.42, 0.08, 0, 1.1, -2.5, body, { parent: g });
  const heads = [-0.65, 0.65].map((x) => box(0.26, 0.18, 0.05, x, 0.82, 2.56, glow(0xfff0c8), { parent: g }));
  [-0.75, 0.75].forEach((x) => box(0.16, 0.26, 0.05, x, 0.95, -2.56, glow(0xd02a20), { parent: g }));
  const beam = plane(2.4, 7, glow(0xffeec0, { transparent: true, opacity: 0.16, depthWrite: false }), 0, 0.05, 6, -Math.PI / 2, 0, g);
  g.userData.setLights = (on) => { beam.visible = !!on; heads.forEach((h) => h.material.color.setHex(on ? 0xfff0c8 : 0x4a5054)); };
  g.userData.setLights(false); return g;
}
