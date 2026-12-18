// Scene 61 "Nine o'clock" — Under the Expressway in Ishida's Car (nw_s61, jack_ishida_new/)
// 100% locked to public/film/img/jack_ishida_new/style-sheets/continuity.md & car-seating-plan.jpg:
//   - Car faces TRUE NORTH (-z). Japanese RIGHT-HAND DRIVE dark bottle-green 1990s 4-door saloon.
//   - ISHIDA (driver) sits RIGHT (+x = +0.42 m), behind steering wheel & green-backlit gauges.
//   - JACK (passenger) sits LEFT (-x = -0.42 m), bare dashboard in front of him. Rear seats EMPTY.
//   - Seen from the FRONT (windscreen, -z looking +z): ISHIDA is screen-LEFT, JACK is screen-RIGHT!
//   - Plain rear-view mirror with NOTHING hanging from it. Headlights OFF, wipers parked.
//   - Parked at LEFT kerb (-x = west side, Japan LHT) beside steel guardrail & receding row of giant
//     T-cap concrete expressway pillars with warm amber sodium lamps; open service road RIGHT (+x).
//   - Rainwater run-off pours from overhead expressway deck spout straight onto the car roof!
//   - ALL story cameras stay on the windscreen side of the red 180° line (z <= +0.10). NO back-seat shot!

import { createKit } from './_gb.js';

const K = createKit({ bg: 0x0c1820, fog: 0.015, exposure: 1.24, near: 0.04 });
const { THREE, W, H, renderer, scene, cam, ortho, lensFov, makeTex, mat, glow, box, slab, cyl, sph, plane, addPuddle, makeSteamTex, makeChar, makeRain, proj, setCam, aimOrtho } = K;

const carGrp = new THREE.Group(); scene.add(carGrp);
const carRoofGrp = new THREE.Group(); carGrp.add(carRoofGrp);
const extGrp = new THREE.Group(); scene.add(extGrp);
const deckGrp = new THREE.Group(); extGrp.add(deckGrp);
const line180Grp = new THREE.Group(); scene.add(line180Grp);
const castGrp = new THREE.Group(); scene.add(castGrp);
const rainGrp = new THREE.Group(); extGrp.add(rainGrp);
const groups = { carGrp, carRoofGrp, extGrp, deckGrp, line180Grp, castGrp, rainGrp };

// 1. Expressway & wet service road (extGrp — pruned when mounted in world.js!)
const asphaltMat = new THREE.MeshStandardMaterial({ color: 0x162028, roughness: 0.24, metalness: 0.26 });
const concMat = new THREE.MeshStandardMaterial({ color: 0x4c5458, roughness: 0.86 });
slab(-10, 14, -0.06, 0, -48, 36, asphaltMat, { cast: false, parent: extGrp });
slab(-10, -1.65, 0, 0.16, -48, 36, concMat, { parent: extGrp }); // left kerb (Jack's side!)
slab(2.6, 2.74, 0.002, 0.01, -48, 36, 0x8ea0aa, { cast: false, parent: extGrp }); // road edge
for (let z = -44; z < 34; z += 5.5) slab(5.2, 5.34, 0.002, 0.01, z, z + 2.4, 0x8ea0aa, { cast: false, parent: extGrp });
// Continuous steel W-beam guardrail on left kerb (-x = -1.78)
box(0.10, 0.28, 84, -1.78, 0.56, -6, 0x8a969c, { parent: extGrp });
for (let z = -44; z <= 34; z += 2.2) cyl(0.05, 0.05, 0.72, -1.86, 0.42, z, 0x626c72, { seg: 8, parent: extGrp });
// Receding row of giant T-cap concrete expressway pillars + warm amber sodium lamps
for (let z = -42; z <= 30; z += 8.0) {
  cyl(0.95, 1.02, 5.4, -3.55, 2.86, z, concMat, { seg: 16, parent: extGrp });
  box(3.8, 1.05, 1.9, -2.55, 5.95, z, concMat, { parent: deckGrp }); // T-cap beam
  // Amber sodium lamp mounted on east face of pillar
  box(0.58, 0.18, 0.30, -2.35, 4.95, z, 0x363e42, { parent: extGrp });
  box(0.46, 0.08, 0.22, -2.30, 4.88, z, glow(0xffa944), { parent: extGrp });
  addPuddle(2.8, z, 7.5, 6.2, 255, 148, 48, 0.26, 0.014, extGrp);
}
// Massive overhead concrete expressway deck (edge stops right above the car at x = +0.55 so run-off pours onto roof!)
slab(-10.5, 0.55, 6.45, 7.95, -48, 36, 0x3c4448, { cast: false, parent: deckGrp });
slab(0.35, 0.65, 7.95, 8.95, -48, 36, 0x485258, { parent: deckGrp }); // parapet
// Distant background dark building wall west
slab(-12.5, -10.5, 0, 14, -48, 36, 0x1a262c, { parent: extGrp });
// Rainwater run-off stream pouring straight from deck drain spout (x = -0.10, y = 6.45, z = 0.05) onto car roof!
const runoffGrp = new THREE.Group(); extGrp.add(runoffGrp);
cyl(0.06, 0.06, 0.45, -0.10, 6.25, 0.05, 0x2e363c, { seg: 8, parent: runoffGrp });
for (let i = 0; i < 16; i++) {
  const a = (i / 16) * Math.PI * 2, r = 0.05 + (i % 4) * 0.05;
  cyl(0.008, 0.014, 4.95, -0.10 + Math.cos(a) * r, 3.88, 0.05 + Math.sin(a) * r, glow(0x98c4d8, { transparent: true, opacity: 0.34 }), { seg: 5, parent: runoffGrp });
}
const splashTex = makeSteamTex(190, 224, 240, 0.36);
for (let i = 0; i < 5; i++) {
  const sp = new THREE.Sprite(new THREE.SpriteMaterial({ map: splashTex, transparent: true, depthWrite: false, opacity: 0.42 }));
  sp.position.set(-0.2 + i * 0.1, 1.48, -0.1 + (i % 2) * 0.2); sp.scale.set(0.65, 0.32, 1); runoffGrp.add(sp);
}
makeRain({ count: 540, x0: -4, x1: 12, y0: 0.2, y1: 8.5, z0: -26, z1: 18, parent: rainGrp });

// 2. Dark bottle-green metallic 1990s Japanese RHD 4-door saloon (facing -z NORTH!)
const bodyMat = new THREE.MeshStandardMaterial({ color: 0x163c30, roughness: 0.36, metalness: 0.44 });
const bodyTrimMat = new THREE.MeshStandardMaterial({ color: 0x12181a, roughness: 0.68, metalness: 0.12 });
const chromeMat = new THREE.MeshStandardMaterial({ color: 0xc2ced2, roughness: 0.20, metalness: 0.88 });
const dashMat = mat(0x282d30, { roughness: 0.78 });
const velourMat = mat(0x5a6062, { roughness: 0.92 });
const glassMat = new THREE.MeshStandardMaterial({ color: 0x1c3038, roughness: 0.10, metalness: 0.12, transparent: true, opacity: 0.22, side: THREE.DoubleSide });
const grilleMat = new THREE.MeshStandardMaterial({
  map: makeTex(256, 64, (c, w, h) => {
    c.fillStyle = '#0e1214'; c.fillRect(0, 0, w, h);
    c.strokeStyle = '#c8d2d6'; c.lineWidth = 4; c.strokeRect(2, 2, w - 4, h - 4);
    for (let y = 14; y < h - 8; y += 10) { c.fillStyle = '#8e9aa0'; c.fillRect(8, y, w - 16, 3); }
    for (let x = 28; x < w - 16; x += 28) { c.fillStyle = '#20262a'; c.fillRect(x, 6, 3, h - 12); }
  }), roughness: 0.28, metalness: 0.78,
});
const gaugeMat = glow(0xffffff, {
  map: makeTex(256, 96, (c, w, h) => {
    c.fillStyle = '#0b130f'; c.fillRect(0, 0, w, h);
    for (const [cx, nr] of [[76, 52], [178, 30]]) {
      c.strokeStyle = '#56f29a'; c.lineWidth = 3; c.beginPath(); c.arc(cx, 54, 33, Math.PI * 0.78, Math.PI * 2.22); c.stroke();
      for (let t = 0; t <= 8; t++) {
        const a = Math.PI * (0.78 + (1.44 * t) / 8);
        c.strokeStyle = t >= 7 ? '#ff6444' : '#96ffc2'; c.lineWidth = t % 2 === 0 ? 2 : 1;
        c.beginPath(); c.moveTo(cx + Math.cos(a) * 24, 54 + Math.sin(a) * 24);
        c.lineTo(cx + Math.cos(a) * 32, 54 + Math.sin(a) * 32); c.stroke();
      }
      c.strokeStyle = '#ff6c48'; c.lineWidth = 2.5; c.beginPath(); c.moveTo(cx, 54); c.lineTo(cx + (nr - 40) * 0.6, 34); c.stroke();
      c.fillStyle = '#222a26'; c.beginPath(); c.arc(cx, 54, 4, 0, Math.PI * 2); c.fill();
    }
    c.fillStyle = '#42d882'; c.fillRect(114, 70, 28, 10); // odometer strip
  }),
});
const stackMat = glow(0xffffff, {
  map: makeTex(128, 128, (c, w, h) => {
    c.fillStyle = '#181c1e'; c.fillRect(0, 0, w, h);
    for (const vx of [14, 72]) {
      c.fillStyle = '#262c30'; c.fillRect(vx, 14, 42, 22);
      c.fillStyle = '#101416'; for (let y = 18; y < 34; y += 4) c.fillRect(vx + 3, y, 36, 1.5);
    }
    c.fillStyle = '#0a1810'; c.fillRect(38, 48, 52, 22);
    c.strokeStyle = '#58f098'; c.lineWidth = 2; c.strokeRect(40, 50, 48, 18); // green clock
    c.fillStyle = '#68ffaa'; c.font = 'bold 12px monospace'; c.textAlign = 'center'; c.fillText('21:00', 64, 63);
    c.fillStyle = '#20262a'; c.fillRect(16, 82, 96, 32); // radio-cassette
    c.fillStyle = '#42d882'; c.fillRect(26, 90, 40, 9);
    c.fillStyle = '#0e1214'; c.fillRect(72, 92, 32, 6);
  }),
});

// Lower body: bonnet (-z front), boot (+z rear), floor pan, sills, doors, bumpers & chrome beltline
box(1.78, 0.56, 1.56, 0, 0.56, -1.58, bodyMat, { parent: carGrp }); // bonnet (NORTH -z!)
box(1.78, 0.58, 1.24, 0, 0.58, 1.72, bodyMat, { parent: carGrp });  // boot (SOUTH +z)
box(1.86, 0.22, 0.14, 0, 0.36, -2.40, bodyTrimMat, { parent: carGrp }); // front bumper
box(1.86, 0.22, 0.14, 0, 0.38, 2.38, bodyTrimMat, { parent: carGrp });  // rear bumper
box(1.66, 0.14, 2.24, 0, 0.30, 0.18, 0x1c2022, { parent: carGrp }); // floor pan
for (const sx of [-0.84, 0.84]) {
  box(0.10, 0.58, 2.26, sx, 0.58, 0.18, bodyMat, { parent: carGrp }); // side doors
  box(0.02, 0.03, 4.56, sx + Math.sign(sx) * 0.055, 0.86, 0.0, chromeMat, { parent: carGrp }); // chrome beltline trim
  box(0.02, 0.04, 4.50, sx + Math.sign(sx) * 0.052, 0.50, 0.0, bodyTrimMat, { parent: carGrp }); // rub strip
  box(0.06, 0.10, 0.62, sx - Math.sign(sx) * 0.06, 0.66, -0.02, dashMat, { parent: carGrp }); // door armrest
  box(0.18, 0.10, 0.12, sx + Math.sign(sx) * 0.13, 0.94, -0.66, bodyMat, { parent: carGrp }); // wing mirror
}
box(0.84, 0.22, 0.05, 0, 0.62, -2.37, grilleMat, { parent: carGrp }); // slatted chrome front grille
for (const hx of [-0.64, 0.64]) {
  box(0.36, 0.16, 0.04, hx, 0.62, -2.37, mat(0x5a6864, { roughness: 0.22, metalness: 0.38 }), { parent: carGrp }); // headlights OFF!
  box(0.10, 0.14, 0.045, hx + Math.sign(hx) * 0.19, 0.62, -2.365, 0x7c481c, { parent: carGrp }); // amber corner lens
  box(0.42, 0.18, 0.04, hx, 0.64, 2.35, 0x521818, { parent: carGrp });  // tail lights
}
// Parked wipers on lower windscreen
for (const wx of [-0.36, 0.28]) box(0.54, 0.02, 0.02, wx, 0.86, -0.84, 0x121416, { rz: 0.04, parent: carGrp });
// 4 alloy wheels
for (const [wx, wz] of [[-0.86, -1.42], [0.86, -1.42], [-0.86, 1.38], [0.86, 1.38]]) {
  cyl(0.32, 0.32, 0.22, wx, 0.32, wz, 0x141618, { rz: Math.PI / 2, seg: 14, parent: carGrp });
  cyl(0.20, 0.20, 0.24, wx, 0.32, wz, chromeMat, { rz: Math.PI / 2, seg: 10, parent: carGrp });
}
// Cabin roof, pillars & glass (toggleable in cutaway!)
box(1.48, 0.07, 1.88, 0, 1.40, 0.22, bodyMat, { parent: carRoofGrp });
for (const sx of [-0.74, 0.74]) {
  box(0.06, 0.66, 0.08, sx, 1.12, -0.78, bodyMat, { rx: 0.55, parent: carRoofGrp }); // A-pillar
  box(0.06, 0.58, 0.08, sx, 1.12, 0.24, bodyMat, { parent: carRoofGrp });           // B-pillar
  box(0.07, 0.64, 0.14, sx, 1.12, 1.18, bodyMat, { rx: -0.52, parent: carRoofGrp }); // C-pillar
}
plane(1.48, 0.62, glassMat, 0, 1.12, -0.78, -0.55, Math.PI, carRoofGrp); // windscreen
plane(1.46, 0.56, glassMat, 0, 1.12, 1.18, 0.52, 0, carRoofGrp);         // rear glass
// Plain rear-view mirror + roof mounting stalk (NOTHING hanging from it!)
box(0.26, 0.065, 0.03, 0, 1.28, -0.62, 0x181c1e, { parent: carRoofGrp });
cyl(0.008, 0.008, 0.11, 0, 1.34, -0.63, 0x141618, { rx: 0.28, seg: 6, parent: carRoofGrp });

// Interior: dashboard, binnacle hood, RIGHT-HAND DRIVE steering wheel (+x = +0.42!), green gauges, centre stack, velour seats!
box(1.56, 0.28, 0.42, 0, 0.80, -0.68, dashMat, { parent: carGrp });
box(0.42, 0.06, 0.30, 0.42, 0.945, -0.58, dashMat, { parent: carGrp }); // instrument binnacle hood
box(0.28, 0.42, 1.25, 0, 0.50, -0.18, dashMat, { parent: carGrp }); // centre console tunnel
plane(0.32, 0.13, gaugeMat, 0.42, 0.84, -0.465, -0.18, 0, carGrp);  // GREEN GAUGES (RIGHT / Ishida!)
plane(0.24, 0.24, stackMat, 0, 0.78, -0.465, -0.14, 0, carGrp);     // centre stack
cyl(0.018, 0.022, 0.22, 0, 0.72, -0.22, 0x181a1c, { rx: -0.2, seg: 6, parent: carGrp }); // auto selector
box(0.07, 0.035, 0.05, 0, 0.83, -0.20, 0x101214, { parent: carGrp }); // T-handle shifter
cyl(0.014, 0.016, 0.26, -0.06, 0.66, 0.06, 0x16181a, { rx: -1.15, seg: 6, parent: carGrp }); // handbrake
// Steering wheel (RIGHT side, x = +0.42, facing +z toward Ishida!) with 3-spoke hub
const wheelGrp = new THREE.Group(); wheelGrp.position.set(0.42, 0.86, -0.32); wheelGrp.rotation.x = 0.34; carGrp.add(wheelGrp);
const wheel = new THREE.Mesh(new THREE.TorusGeometry(0.185, 0.020, 8, 24), mat(0x141618, { roughness: 0.46 }));
wheelGrp.add(wheel);
box(0.11, 0.075, 0.04, 0, 0, 0.01, 0x1c2022, { parent: wheelGrp }); // horn pad
box(0.34, 0.028, 0.02, 0, -0.005, 0, 0x161a1c, { parent: wheelGrp }); // horizontal spokes
box(0.032, 0.17, 0.02, 0, -0.09, 0, 0x161a1c, { parent: wheelGrp });  // lower spoke
cyl(0.048, 0.058, 0.18, 0.42, 0.82, -0.42, 0x181c1e, { rx: 1.22, seg: 8, parent: carGrp }); // column
// Front mouse-grey velour seats + headrests (Jack LEFT -0.42, Ishida RIGHT +0.42)
for (const sx of [-0.42, 0.42]) {
  box(0.48, 0.14, 0.50, sx, 0.44, 0.02, velourMat, { parent: carGrp });
  box(0.46, 0.58, 0.12, sx, 0.76, 0.24, velourMat, { rx: -0.16, parent: carGrp });
  box(0.22, 0.18, 0.09, sx, 1.14, 0.28, velourMat, { parent: carGrp });
}
// Rear bench seat (ALWAYS EMPTY!)
box(1.42, 0.16, 0.48, 0, 0.48, 0.86, velourMat, { parent: carGrp });
box(1.42, 0.54, 0.14, 0, 0.78, 1.08, velourMat, { rx: -0.18, parent: carGrp });

// Red dashed 180° camera line across the front seats (z = +0.08)
for (let x = -4.0; x <= 4.2; x += 0.48) box(0.26, 0.02, 0.04, x, 0.04, 0.08, glow(0xff4242), { parent: line180Grp });

// 3. Cast — ISHIDA (RIGHT +0.42, tweed, NO tie, facing -z NORTH) & JACK (LEFT -0.42, charcoal coat, facing -z NORTH)
const ishida = makeChar({ coat: 0x3b4042, shirt: 0xc0cad0, pants: 0x22262a, hair: 0x5c6266, h: 1.74, pose: 'sit', armLRx: -0.92, armRRx: -0.92 });
const jack = makeChar({ coat: 0x181c22, shirt: 0xe0d8c4, pants: 0x14181c, hair: 0x4c5054, h: 1.82, pose: 'sit', armLRx: -0.55, armRRx: -0.55 });
ishida.position.set(0.42, 0.08, 0.04); ishida.rotation.y = Math.PI; // faces NORTH (-z)!
jack.position.set(-0.42, 0.06, 0.04); jack.rotation.y = Math.PI;   // faces NORTH (-z)!
castGrp.add(ishida, jack);

// 4. Lighting (kept tight inside cabin so green gauges never bleed onto exterior bonnet!)
const hemi = new THREE.HemisphereLight(0x527a92, 0x241a10, 0.92); scene.add(hemi);
const dir = new THREE.DirectionalLight(0xffb45c, 0.85); dir.position.set(-4, 12, -8); scene.add(dir);
const ptSodium1 = new THREE.PointLight(0xff9e38, 22, 16, 1.5); ptSodium1.position.set(-1.8, 4.4, -2.0); extGrp.add(ptSodium1);
const ptSodium2 = new THREE.PointLight(0xff9e38, 18, 16, 1.5); ptSodium2.position.set(-1.8, 4.4, -10.0); extGrp.add(ptSodium2);
const ptGauge = new THREE.PointLight(0x54e892, 0.44, 0.90, 2.2); ptGauge.position.set(0.42, 0.88, -0.24); carGrp.add(ptGauge);
const ptCabin = new THREE.PointLight(0xffd292, 1.35, 1.65, 2.0); ptCabin.position.set(0.0, 1.18, -0.06); carGrp.add(ptCabin);

// 5. Cameras (C1-C10 matching jack_ishida_new 61-01..61-11 — ALL windscreen side!)
// C3/C4 hide the POV speaker so the camera never clips into their own shoulder box.
const CAMS = [
  { id: 'C1', name: 'EXT Wide Front 3/4 (61-01)', mm: 28, pos: [4.85, 1.38, -6.45], target: [-0.45, 0.95, 1.0], ext: true, blk: 1 },
  { id: 'C2', name: 'Front Two-Shot (61-02)', mm: 38, pos: [0.0, 1.12, -1.78], target: [0.0, 1.06, 0.12], blk: 1 },
  { id: 'C3', name: 'Jack POV -> Ishida (61-03)', mm: 34, pos: [-0.30, 1.14, -0.18], target: [0.42, 1.10, 0.02], hide: 'jack', blk: 2 },
  { id: 'C4', name: 'Ishida POV -> Jack (61-04)', mm: 34, pos: [0.30, 1.14, -0.18], target: [-0.42, 1.10, 0.02], hide: 'ishida', blk: 1 },
  { id: 'C5', name: 'Dash Over Wheel -> Ishida (61-05)', mm: 36, pos: [0.42, 1.12, -0.68], target: [0.42, 1.08, 0.14], blk: 1 },
  { id: 'C6', name: 'Dash -> Jack Earnest (61-06)', mm: 36, pos: [-0.42, 1.12, -0.68], target: [-0.42, 1.08, 0.14], blk: 2 },
  { id: 'C7', name: 'Two-Shot: Jack Looks L (61-08)', mm: 38, pos: [0.0, 1.12, -1.78], target: [0.0, 1.06, 0.12], blk: 2 },
  { id: 'C8', name: 'Hands on Wheel (61-09)', mm: 42, pos: [-0.26, 1.08, -0.14], target: [0.42, 0.85, -0.32], hide: 'jack', blk: 1 },
  { id: 'C9', name: 'Two-Shot: Ishida Turns (61-10)', mm: 38, pos: [0.0, 1.12, -1.78], target: [0.0, 1.06, 0.12], blk: 3 },
  { id: 'C10', name: 'Thru Jack Side Window (61-11)', mm: 34, pos: [-1.45, 1.12, -0.45], target: [0.05, 1.06, 0.08], ext: true, blk: 4 },
];

const BLOCKS = [
  { id: 'empty', name: 'Empty RHD Saloon', showCast: false, iRy: 0, iRx: 0, jRy: 0, badges: ['EMPTY', 'RHD'] },
  { id: '61-02', name: '61-02: Neither Looks', showCast: true, iRy: 0, iRx: 0, jRy: 0, badges: ['02', 'STRAIGHT'] },
  { id: '61-08', name: '61-08: Jack Looks at Ishida', showCast: true, iRy: 0, iRx: 0, jRy: -0.78, badges: ['08', 'JACK->I'] },
  { id: '61-10', name: '61-10: Ishida Turns Smile', showCast: true, iRy: 0.72, iRx: 0.05, jRy: 0, badges: ['10', 'ISHIDA->J'] },
  { id: '61-11', name: '61-11: Jack Looks Out Rain', showCast: true, iRy: 0, iRx: 0.08, jRy: 0.55, badges: ['11', 'RELIEF'] },
];

const state = { light: 'night', runoff: true, rain: true, line180: true, roof: true };
let curShowCast = true;
function setLight(m = 'night') {
  state.light = m;
  if (m === 'plan') {
    scene.background.setHex(0x18242c); scene.fog.density = 0; asphaltMat.color.setHex(0x3a4c58);
    hemi.intensity = 2.45; dir.intensity = 1.25; ptSodium1.intensity = 6; ptSodium2.intensity = 4; ptCabin.intensity = 2.6; ptGauge.intensity = 0.85;
  } else {
    scene.background.setHex(0x0e1c26); scene.fog.density = 0.013; asphaltMat.color.setHex(0x1c2832);
    hemi.intensity = 1.38; dir.intensity = 1.05; ptSodium1.intensity = 26; ptSodium2.intensity = 22; ptCabin.intensity = 1.35; ptGauge.intensity = 0.44;
  }
}
function setState(p = {}) {
  Object.assign(state, p);
  runoffGrp.visible = !!state.runoff;
  rainGrp.visible = !!state.rain;
  line180Grp.visible = !!state.line180;
  carRoofGrp.visible = !!state.roof;
}
function applyVis({ showRoof = true, showExt = true, showDeck = true } = {}) {
  state.roof = showRoof; carRoofGrp.visible = showRoof;
  extGrp.visible = showExt; deckGrp.visible = showExt && showDeck;
}
function placeBlock(b) {
  curShowCast = !!b.showCast;
  ishida.visible = jack.visible = curShowCast;
  ishida.userData.head.rotation.set(b.iRx || 0, b.iRy || 0, 0);
  jack.userData.head.rotation.set(0, b.jRy || 0, 0);
  setLight('night');
}
function onCam(c) {
  if (!curShowCast) return;
  jack.visible = c?.hide !== 'jack';
  ishida.visible = c?.hide !== 'ishida';
}

setLight('night'); placeBlock(BLOCKS[1]); applyVis({ showRoof: true, showExt: false });

let shot = 'plan', lastMeta = {};
function renderFrame(f = 0) {
  let active = cam; lastMeta = { shot, f };
  if (shot === 'plan') {
    aimOrtho(-0.15, 0.05, 4.9); active = ortho;
    placeBlock(BLOCKS[1]); setLight('plan'); setState({ rain: false, runoff: false, line180: true });
    applyVis({ showRoof: false, showExt: true, showDeck: false });
    const camOff = { C2: [0, -18], C3: [-24, 14], C4: [24, 14], C5: [24, -18], C6: [-24, -18], C8: [-24, -6], C10: [-20, -16] };
    lastMeta = {
      s0: proj(ortho, -3.5, 0, 4.4), s4: proj(ortho, 0.5, 0, 4.4), scaleM: 4,
      dims: [
        { a: proj(ortho, -0.89, 0, -2.4), b: proj(ortho, -0.89, 0, 2.38), txt: '4.78 m SALOON', side: 'L', off: 54 },
        { a: proj(ortho, -0.89, 0, 2.55), b: proj(ortho, 0.89, 0, 2.55), txt: '1.78 m', side: 'B', off: 20 },
      ],
      edgeCams: ['C1 -> 6.5m NE (EXT FRONT 3/4, 61-01)', 'C7 / C9 -> SAME FRONT MOUNT AS C2'],
      labels: [
        ['PILLARS + SODIUM (W)', ...proj(ortho, -3.45, 0, -2.4)],
        ['GUARDRAIL / KERB', ...proj(ortho, -2.15, 0, 2.25)],
        ['JACK (LEFT / PASS)', ...proj(ortho, -2.15, 1.0, 0.55)],
        ['ISHIDA (RIGHT / WHEEL)', ...proj(ortho, 2.25, 1.0, -0.65)],
        ['REAR SEATS (EMPTY)', ...proj(ortho, 0.0, 0.8, 1.15)],
        ['180-DEG LINE (NO BACK CAM)', ...proj(ortho, 2.75, 0, 0.35)],
        ['OPEN SERVICE ROAD (E)', ...proj(ortho, 3.65, 0, -2.2)],
      ],
      cams: CAMS.filter((c) => ['C1', 'C2', 'C3', 'C4', 'C5', 'C6', 'C8', 'C10'].includes(c.id))
        .map((c) => ({ id: c.id, p: proj(ortho, ...c.pos), t: proj(ortho, ...c.target), kind: c.ext ? 'ext' : 'main', off: camOff[c.id] })),
    };
  } else if (shot === 'over') {
    const OVS = [
      { pos: [4.2, 1.6, -5.6], target: [-0.4, 1.1, 0.0], mm: 28, blk: 1, roof: true, deck: true, cap: '1. EXT Front 3/4 — Expressway, Sodium Lamps & Run-Off (61-01)' },
      { pos: [2.8, 2.9, -2.6], target: [0.0, 0.75, 0.1], mm: 28, blk: 2, roof: false, deck: false, cap: '2. NE Roof-Off Cutaway — RHD Lock & 180-Deg Line' },
      { pos: [-2.6, 2.5, -2.8], target: [0.0, 0.75, 0.1], mm: 28, blk: 3, roof: false, deck: false, cap: '3. NW Roof-Off Cutaway — Jack Left, Ishida Right' },
      { pos: [8.5, 4.2, -10.5], target: [-1.0, 2.2, 0.0], mm: 28, blk: 1, roof: true, deck: true, cap: '4. Wide Expressway Span & Receding T-Cap Pillars' },
    ];
    const o = OVS[f % OVS.length];
    placeBlock(BLOCKS[o.blk]); setState({ rain: o.deck, runoff: o.deck, line180: !o.roof });
    applyVis({ showRoof: o.roof, showExt: true, showDeck: o.deck });
    setCam(o); lastMeta = { cap: o.cap };
  } else if (shot === 'views' || shot === 'stills') {
    const c = CAMS[f % CAMS.length]; const bi = shot === 'views' ? 0 : c.blk;
    placeBlock(BLOCKS[bi]); onCam(c); setState({ rain: true, runoff: !!c.ext, line180: false });
    applyVis({ showRoof: true, showExt: true, showDeck: true });
    setCam(c); lastMeta = { id: c.id, name: c.name, mm: c.mm, block: BLOCKS[bi].name, kind: c.ext ? 'ext' : 'main' };
  } else if (shot === 'block') {
    const b = BLOCKS[f % BLOCKS.length];
    aimOrtho(0.0, -0.05, 2.7); active = ortho;
    placeBlock(b); setLight('plan'); setState({ rain: false, runoff: false, line180: true });
    applyVis({ showRoof: false, showExt: true, showDeck: false });
    const arrows = [];
    if (b.showCast) {
      // Forward is -z (rotY = PI); local headRy rotates around +Y so world dir = (-sin(ry), -cos(ry))
      const jx = -0.42, jz = 0.04, ix = 0.42, iz = 0.04, L = 1.05;
      const ja = b.jRy || 0, ia = b.iRy || 0;
      arrows.push({ a: proj(ortho, jx, 1.1, jz), b: proj(ortho, jx - Math.sin(ja) * L, 1.1, jz - Math.cos(ja) * L), col: 'cyan', label: 'J' });
      arrows.push({ a: proj(ortho, ix, 1.1, iz), b: proj(ortho, ix - Math.sin(ia) * L, 1.1, iz - Math.cos(ia) * L), col: 'gold', label: 'I' });
    }
    lastMeta = { id: b.id, name: b.name, badges: b.badges, arrows, chars: b.showCast ? [{ tag: 'J', p: proj(ortho, -0.42, 1, 0.04), col: 'cyan' }, { tag: 'I', p: proj(ortho, 0.42, 1, 0.04), col: 'gold' }] : [] };
  }
  renderer.render(scene, active);
  return renderer.domElement.toDataURL('image/png');
}

window.GB = {
  ready: true, setShot: (s) => { shot = s; }, frame: renderFrame, meta: () => lastMeta,
  info: () => ({ w: W, h: H, cams: CAMS.length, blocks: BLOCKS.length, meshes: K.getMeshCount() }),
  _viewer: {
    THREE, scene, renderer, cam, ortho, CAMS, BLOCKS, state, applyVis, setState, placeBlock, setLight, onCam, lensFov, groups,
    title: "Ishida's Car — Under Expressway", sub: 's61 · RHD Bottle-Green Saloon · True N',
    lights: [['night', 'Night Rain'], ['plan', 'Plan']],
    toggles: [['runoff', 'Roof Run-Off'], ['rain', 'Rain'], ['line180', '180° Line'], ['roof', 'Car Roof']],
    ovs: [
      { label: 'EXT 3/4', pos: [4.2, 1.6, -5.6], target: [-0.8, 1.0, 0], mm: 28, vis: { showRoof: true, showExt: true, showDeck: true }, lt: 'night', blk: 1 },
      { label: 'Roof Off', pos: [2.8, 2.9, -2.6], target: [-0.3, 0.75, 0.1], mm: 28, vis: { showRoof: false, showExt: true, showDeck: false }, lt: 'night', blk: 2 },
      { label: 'Two-Shot', pos: [0.0, 1.12, -1.78], target: [0.0, 1.06, 0.12], mm: 38, vis: { showRoof: true, showExt: true, showDeck: true }, lt: 'night', blk: 1 },
      { label: 'Wide', pos: [8.5, 4.2, -10.5], target: [-1.8, 2.2, 0], mm: 28, vis: { showRoof: true, showExt: true, showDeck: true }, lt: 'night', blk: 1 },
    ],
  },
};
