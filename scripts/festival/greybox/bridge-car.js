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
const bodyMat = new THREE.MeshStandardMaterial({ color: 0x0f2a22, roughness: 0.26, metalness: 0.58 });
const chromeMat = new THREE.MeshStandardMaterial({ color: 0xb8c4c8, roughness: 0.22, metalness: 0.86 });
const dashMat = mat(0x282d30, { roughness: 0.72 });
const velourMat = mat(0x525658, { roughness: 0.92 });
const glassMat = new THREE.MeshStandardMaterial({ color: 0x1c3038, roughness: 0.08, metalness: 0.12, transparent: true, opacity: 0.26, side: THREE.DoubleSide });
const gaugeMat = glow(0xffffff, {
  map: makeTex(256, 96, (c, w, h) => {
    c.fillStyle = '#0e1612'; c.fillRect(0, 0, w, h);
    for (const cx of [78, 176]) {
      c.strokeStyle = '#62ffaa'; c.lineWidth = 3; c.beginPath(); c.arc(cx, 54, 34, Math.PI * 0.8, Math.PI * 2.2); c.stroke();
      c.strokeStyle = '#ff6c48'; c.lineWidth = 2.5; c.beginPath(); c.moveTo(cx, 54); c.lineTo(cx + 12, 34); c.stroke();
    }
  }),
});
const stackMat = glow(0xffffff, {
  map: makeTex(128, 128, (c, w, h) => {
    c.fillStyle = '#1c2022'; c.fillRect(0, 0, w, h);
    c.fillStyle = '#2c3236'; c.fillRect(14, 14, 42, 22); c.fillRect(72, 14, 42, 22); // 2 vents
    c.fillStyle = '#0e1c14'; c.fillRect(40, 48, 48, 22);
    c.strokeStyle = '#68ffaa'; c.lineWidth = 2; c.strokeRect(42, 50, 44, 18); // green clock
    c.fillStyle = '#242a2e'; c.fillRect(18, 82, 92, 32); // radio-cassette
    c.fillStyle = '#4ae08c'; c.fillRect(28, 92, 36, 8);
  }),
});

// Lower body: bonnet (-z front), boot (+z rear), floor pan, sills, doors
box(1.78, 0.56, 1.56, 0, 0.56, -1.58, bodyMat, { parent: carGrp }); // bonnet (NORTH -z!)
box(1.78, 0.58, 1.24, 0, 0.58, 1.72, bodyMat, { parent: carGrp });  // boot (SOUTH +z)
box(1.66, 0.14, 2.24, 0, 0.30, 0.18, 0x1c2022, { parent: carGrp }); // floor pan
for (const sx of [-0.84, 0.84]) box(0.10, 0.58, 2.26, sx, 0.58, 0.18, bodyMat, { parent: carGrp }); // side doors
box(0.84, 0.22, 0.05, 0, 0.62, -2.37, chromeMat, { parent: carGrp }); // chrome front grille
for (const hx of [-0.64, 0.64]) {
  box(0.36, 0.16, 0.04, hx, 0.62, -2.37, 0x62706c, { parent: carGrp }); // headlights OFF!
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
// Plain rear-view mirror (NOTHING hanging from it!)
box(0.26, 0.065, 0.03, 0, 1.28, -0.62, 0x181c1e, { parent: carRoofGrp });

// Interior: dashboard, RIGHT-HAND DRIVE steering wheel (+x = +0.42!), green gauges, centre stack, velour seats!
box(1.56, 0.28, 0.42, 0, 0.80, -0.68, dashMat, { parent: carGrp });
box(0.28, 0.42, 1.25, 0, 0.50, -0.18, dashMat, { parent: carGrp }); // centre console tunnel
plane(0.32, 0.13, gaugeMat, 0.42, 0.84, -0.465, -0.18, 0, carGrp);  // GREEN GAUGES (RIGHT / Ishida!)
plane(0.24, 0.24, stackMat, 0, 0.78, -0.465, -0.14, 0, carGrp);     // centre stack
cyl(0.018, 0.022, 0.22, 0, 0.72, -0.22, 0x181a1c, { rx: -0.2, seg: 6, parent: carGrp }); // auto selector
// Steering wheel (RIGHT side, x = +0.42, facing +z toward Ishida!)
const wheel = new THREE.Mesh(new THREE.TorusGeometry(0.185, 0.020, 8, 22), mat(0x141618, { roughness: 0.42 }));
wheel.position.set(0.42, 0.86, -0.32); wheel.rotation.x = 0.34; carGrp.add(wheel);
cyl(0.05, 0.06, 0.18, 0.42, 0.82, -0.42, 0x181c1e, { rx: 1.22, seg: 8, parent: carGrp }); // hub/column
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

// 4. Lighting
const hemi = new THREE.HemisphereLight(0x527a92, 0x241a10, 0.92); scene.add(hemi);
const dir = new THREE.DirectionalLight(0xffb45c, 0.85); dir.position.set(-4, 12, -8); scene.add(dir);
const ptSodium1 = new THREE.PointLight(0xff9e38, 22, 16, 1.5); ptSodium1.position.set(-1.8, 4.4, -2.0); extGrp.add(ptSodium1);
const ptSodium2 = new THREE.PointLight(0xff9e38, 18, 16, 1.5); ptSodium2.position.set(-1.8, 4.4, -10.0); extGrp.add(ptSodium2);
const ptGauge = new THREE.PointLight(0x58ff9c, 2.2, 1.9, 1.8); ptGauge.position.set(0.42, 0.96, -0.34); carGrp.add(ptGauge);
const ptCabin = new THREE.PointLight(0xffcf88, 1.8, 2.8, 1.7); ptCabin.position.set(0.0, 1.24, -0.82); carGrp.add(ptCabin);

// 5. Cameras (C1-C10 matching jack_ishida_new 61-01..61-11 — ALL windscreen side!)
const CAMS = [
  { id: 'C1', name: 'EXT Wide Front 3/4 (61-01)', mm: 28, pos: [4.85, 1.38, -6.45], target: [-0.45, 0.95, 1.0], ext: true, blk: 1 },
  { id: 'C2', name: 'Front Two-Shot (61-02)', mm: 38, pos: [0.0, 1.12, -1.78], target: [0.0, 1.06, 0.12], blk: 1 },
  { id: 'C3', name: 'Jack POV -> Ishida (61-03)', mm: 34, pos: [-0.46, 1.10, -0.02], target: [0.46, 1.06, 0.02], blk: 2 },
  { id: 'C4', name: 'Ishida POV -> Jack (61-04)', mm: 34, pos: [0.46, 1.10, 0.02], target: [-0.46, 1.06, 0.0], blk: 1 },
  { id: 'C5', name: 'Dash Over Wheel -> Ishida (61-05)', mm: 38, pos: [0.42, 1.08, -0.58], target: [0.42, 1.08, 0.12], blk: 1 },
  { id: 'C6', name: 'Dash -> Jack Earnest (61-06)', mm: 36, pos: [-0.42, 1.08, -0.58], target: [-0.42, 1.08, 0.12], blk: 2 },
  { id: 'C7', name: 'Two-Shot: Jack Looks L (61-08)', mm: 38, pos: [0.0, 1.12, -1.78], target: [0.0, 1.06, 0.12], blk: 2 },
  { id: 'C8', name: 'Hands on Wheel (61-09)', mm: 42, pos: [-0.36, 1.06, -0.04], target: [0.42, 0.84, -0.32], blk: 1 },
  { id: 'C9', name: 'Two-Shot: Ishida Turns (61-10)', mm: 38, pos: [0.0, 1.12, -1.78], target: [0.0, 1.06, 0.12], blk: 3 },
  { id: 'C10', name: 'Thru Jack Side Window (61-11)', mm: 34, pos: [-1.45, 1.12, -0.45], target: [0.05, 1.06, 0.08], ext: true, blk: 4 },
];

const BLOCKS = [
  { id: 'empty', name: 'Empty RHD Saloon', showCast: false, iRy: 0, iRx: 0, jRy: 0, badges: ['EMPTY', 'RHD'] },
  { id: '61-02', name: '61-02: Neither Looks', showCast: true, iRy: 0, iRx: 0, jRy: 0, badges: ['02', 'STRAIGHT'] },
  { id: '61-08', name: '61-08: Jack Looks at Ishida', showCast: true, iRy: 0, iRx: 0, jRy: -0.78, badges: ['08', 'JACK->L'] },
  { id: '61-10', name: '61-10: Ishida Turns Smile', showCast: true, iRy: 0.72, iRx: 0.05, jRy: 0, badges: ['10', 'ISHIDA->R'] },
  { id: '61-11', name: '61-11: Jack Looks Out Rain', showCast: true, iRy: 0, iRx: 0.08, jRy: 0.55, badges: ['11', 'RELIEF'] },
];

const state = { light: 'night', runoff: true, rain: true, line180: true, roof: true };
function setLight(m = 'night') {
  state.light = m;
  if (m === 'plan') {
    scene.background.setHex(0x18242c); scene.fog.density = 0; asphaltMat.color.setHex(0x364652);
    hemi.intensity = 2.15; dir.intensity = 1.05; ptSodium1.intensity = 6; ptSodium2.intensity = 4; ptCabin.intensity = 3.6;
  } else {
    scene.background.setHex(0x0e1c26); scene.fog.density = 0.013; asphaltMat.color.setHex(0x1c2832);
    hemi.intensity = 1.36; dir.intensity = 1.05; ptSodium1.intensity = 26; ptSodium2.intensity = 22; ptCabin.intensity = 3.8;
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
  ishida.visible = jack.visible = !!b.showCast;
  ishida.userData.head.rotation.set(b.iRx || 0, b.iRy || 0, 0);
  jack.userData.head.rotation.set(0, b.jRy || 0, 0);
  setLight('night');
}

setLight('night'); placeBlock(BLOCKS[1]); applyVis({ showRoof: true, showExt: false });

let shot = 'plan', lastMeta = {};
function renderFrame(f = 0) {
  let active = cam; lastMeta = { shot, f };
  if (shot === 'plan') {
    aimOrtho(-0.2, 0.0, 5.2); active = ortho;
    placeBlock(BLOCKS[1]); setLight('plan'); setState({ rain: false, runoff: false, line180: true });
    applyVis({ showRoof: false, showExt: true, showDeck: false });
    lastMeta = {
      s0: proj(ortho, -3.5, 0, 4.4), s4: proj(ortho, 0.5, 0, 4.4), scaleM: 4,
      labels: [
        ['PILLARS + SODIUM (W)', ...proj(ortho, -3.55, 0, -2.5)],
        ['GUARDRAIL / KERB', ...proj(ortho, -1.9, 0, 2.2)],
        ['JACK (LEFT / PASS)', ...proj(ortho, -1.85, 1.0, 0.45)],
        ['ISHIDA (RIGHT / WHEEL)', ...proj(ortho, 1.95, 1.0, -0.45)],
        ['REAR SEATS (EMPTY)', ...proj(ortho, 0.0, 0.8, 0.92)],
        ['180-DEG LINE (NO BACK CAM)', ...proj(ortho, 2.35, 0, 0.25)],
        ['OPEN SERVICE ROAD (E)', ...proj(ortho, 3.3, 0, -2.2)],
      ],
      cams: CAMS.filter((c) => ['C1', 'C2', 'C3', 'C4', 'C5', 'C6', 'C10'].includes(c.id)).map((c) => ({ id: c.id, p: proj(ortho, ...c.pos), t: proj(ortho, ...c.target) })),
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
    placeBlock(BLOCKS[bi]); setState({ rain: true, runoff: !!c.ext, line180: false });
    applyVis({ showRoof: true, showExt: true, showDeck: true });
    setCam(c); lastMeta = { id: c.id, name: c.name, mm: c.mm, block: BLOCKS[bi].name };
  } else if (shot === 'block') {
    const b = BLOCKS[f % BLOCKS.length];
    aimOrtho(0.0, 0.0, 2.8); active = ortho;
    placeBlock(b); setLight('plan'); setState({ rain: false, runoff: false, line180: true });
    applyVis({ showRoof: false, showExt: true, showDeck: false });
    lastMeta = { id: b.id, name: b.name, badges: b.badges, chars: b.showCast ? [{ tag: 'J', p: proj(ortho, -0.42, 1, 0.04) }, { tag: 'I', p: proj(ortho, 0.42, 1, 0.04) }] : [] };
  }
  renderer.render(scene, active);
  return renderer.domElement.toDataURL('image/png');
}

window.GB = {
  ready: true, setShot: (s) => { shot = s; }, frame: renderFrame, meta: () => lastMeta,
  info: () => ({ w: W, h: H, cams: CAMS.length, blocks: BLOCKS.length, meshes: K.getMeshCount() }),
  _viewer: {
    THREE, scene, renderer, cam, ortho, CAMS, BLOCKS, state, applyVis, setState, placeBlock, setLight, lensFov, groups,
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
