// Kanda Police Station — 3F Detectives' Room / Ishida's Office (s7, s80, s96)
// Locked to s7/63-68, s80/94-99 & s96/143-145 stills.
// Mounted on Kanda Police Station 3F (y = 5.80 m) in world.js at (-48.00, 5.80, 82.00)
// directly above s6 (2F interview) and s5 (1F front counter).
//   - Clear room: 11.40 x 10.60 m (x = -5.70..+5.70, z = -5.30..+5.30), H = 2.95 m, true N = -z.
//   - North back wall (-z): twin square concrete columns, low half-wall counter, frosted inner office
//     window (W), single glass-inset door (E), and iconic round white wall clock (1 minute fast!).
//   - West wall (-x): double cream-panelled corridor doors w/ glass panes, dark windows, taped notices.
//   - East wall (+x): tall rain-streaked steel-mullion windows w/ curtains & grey filing cabinets.
//   - Center aisle + steel-grey shima desks piled with manila folders, document trays & beige phones.
//   - Ishida's warm wood-top metal desk sits aisle-right foreground (x = +1.45, z = +1.85, facing +z,
//     per s80/94 & s96/143; note minor s7/63 continuity drift centering desk between wing desks).
//     Holds vintage wood-cabinet radio w/ glowing green tuning dial, toggleable open bottom drawer
//     with plastic-bagged brown leather handbag (s7/64), and toggleable s96 cardboard packing box.

import { createKit } from './_gb.js';

const K = createKit({ bg: 0x0e1819, fog: 0.012, exposure: 1.18 });
const { THREE, W, H, renderer, scene, cam, ortho, lensFov, makeTex, mat, glow, box, slab, cyl, sph, plane, makeClockMat, makeChar, proj, setCam, aimOrtho } = K;

const X0 = -5.70, X1 = 5.70, Z0 = -5.30, Z1 = 5.30, RH = 2.95, WT = 0.22;

const coreGrp = new THREE.Group(); scene.add(coreGrp);
const northGrp = new THREE.Group(); scene.add(northGrp);
const southGrp = new THREE.Group(); scene.add(southGrp);
const westGrp = new THREE.Group(); scene.add(westGrp);
const eastGrp = new THREE.Group(); scene.add(eastGrp);
const roofGrp = new THREE.Group(); scene.add(roofGrp);
const extGrp = new THREE.Group(); scene.add(extGrp);
const castGrp = new THREE.Group(); scene.add(castGrp);
const groups = { coreGrp, northGrp, southGrp, westGrp, eastGrp, roofGrp, extGrp, castGrp };

// Textures & materials
const floorMat = new THREE.MeshStandardMaterial({
  map: makeTex(256, 256, (c, w, h) => {
    c.fillStyle = '#62706b'; c.fillRect(0, 0, w, h);
    for (let i = 0; i < 64; i++) {
      c.fillStyle = (i + Math.floor(i / 8)) % 2 ? '#66746e' : '#5e6c67';
      c.fillRect((i % 8) * 32, Math.floor(i / 8) * 32, 31, 31);
    }
    let s = 1337;
    const rnd = () => ((s = (s * 16807) % 2147483647) / 2147483647);
    for (let i = 0; i < 240; i++) {
      c.fillStyle = 'rgba(28,36,34,0.035)';
      c.fillRect(rnd() * w, rnd() * h, 10 + rnd() * 14, 10 + rnd() * 14);
    }
  }, { repX: 4, repY: 4 }), roughness: 0.64,
});
const wallMat = mat(0x9ca494, { roughness: 0.88 });
const colMat = mat(0xa6ad9e, { roughness: 0.86 });
const steelDesk = mat(0x364348, { roughness: 0.56, metalness: 0.26 });
const steelTopMat = new THREE.MeshStandardMaterial({
  map: makeTex(256, 128, (c, w, h) => {
    c.fillStyle = '#38464c'; c.fillRect(0, 0, w, h);
    c.strokeStyle = '#6f8288'; c.lineWidth = 6; c.strokeRect(3, 3, w - 6, h - 6);
    c.strokeStyle = '#253035'; c.lineWidth = 2; c.strokeRect(8, 8, w - 16, h - 16);
  }), roughness: 0.48, metalness: 0.22,
});
const woodTop = mat(0x7c4f28, { roughness: 0.42 });
const boardMat = new THREE.MeshStandardMaterial({
  map: makeTex(384, 160, (c, w, h) => {
    c.fillStyle = '#d4d8d2'; c.fillRect(0, 0, w, h);
    c.strokeStyle = '#4c5658'; c.lineWidth = 6; c.strokeRect(3, 3, w - 6, h - 6);
    c.strokeStyle = '#9aa6a4'; c.lineWidth = 1.5;
    for (let x = 48; x < w - 16; x += 48) { c.beginPath(); c.moveTo(x, 10); c.lineTo(x, h - 10); c.stroke(); }
    for (let y = 36; y < h - 10; y += 28) { c.beginPath(); c.moveTo(10, y); c.lineTo(w - 10, y); c.stroke(); }
    c.fillStyle = '#b83228'; c.fillRect(18, 16, 86, 10);
    c.fillStyle = '#284c7c'; c.fillRect(60, 44, 34, 8); c.fillRect(156, 72, 36, 8); c.fillRect(252, 44, 32, 8);
    c.fillStyle = '#e6c864'; c.fillRect(306, 98, 28, 24);
  }), roughness: 0.45,
});
const blindMat = new THREE.MeshStandardMaterial({
  map: makeTex(128, 256, (c, w, h) => {
    c.fillStyle = '#5e6a68'; c.fillRect(0, 0, w, h);
    for (let y = 0; y < h; y += 8) { c.fillStyle = '#828e88'; c.fillRect(0, y, w, 4); c.fillStyle = '#3c4644'; c.fillRect(0, y + 4, w, 2); }
  }, { repX: 4, repY: 1 }), roughness: 0.65,
});
const ceilMat = new THREE.MeshStandardMaterial({
  map: makeTex(256, 256, (c, w, h) => {
    c.fillStyle = '#9aa296'; c.fillRect(0, 0, w, h);
    c.strokeStyle = '#6e766b'; c.lineWidth = 2;
    for (let i = 0; i <= 256; i += 32) { c.beginPath(); c.moveTo(i, 0); c.lineTo(i, 256); c.stroke(); c.beginPath(); c.moveTo(0, i); c.lineTo(256, i); c.stroke(); }
  }, { repX: 5, repY: 5 }), roughness: 0.92,
});
const radioDialMat = glow(0xffffff, {
  map: makeTex(192, 96, (c, w, h) => {
    c.fillStyle = '#1b281c'; c.fillRect(0, 0, w, h);
    c.fillStyle = '#287a42'; c.fillRect(8, 12, w - 52, h - 24);
    c.strokeStyle = '#a8ffb8'; c.lineWidth = 1.5;
    for (let x = 16; x < w - 50; x += 10) { c.beginPath(); c.moveTo(x, 22); c.lineTo(x, x % 20 === 0 ? 48 : 36); c.stroke(); }
    c.strokeStyle = '#ff6a42'; c.lineWidth = 2.5; c.beginPath(); c.moveTo(76, 16); c.lineTo(76, h - 16); c.stroke();
    c.fillStyle = '#56645a'; c.beginPath(); c.arc(w - 22, h / 2, 14, 0, Math.PI * 2); c.fill();
  }),
});
const clockNightMat = makeClockMat(11, 41); // 1 min fast
const winGlassMat = glow(0x1b2d34, { transparent: true, opacity: 0.72 });

// Shell
slab(X0 - WT, X1 + WT, -0.14, 0, Z0 - WT, Z1 + WT, floorMat, { cast: false, parent: coreGrp });
slab(X0 - WT, X1 + WT, 0, RH, Z0 - WT, Z0, wallMat, { parent: northGrp });
slab(X0 - WT, X1 + WT, 0, RH, Z1, Z1 + WT, wallMat, { parent: southGrp });
slab(X0 - WT, X0, 0, RH, Z0, Z1, wallMat, { parent: westGrp });
// East wall w/ tall window bays
slab(X1, X1 + WT, 0, 1.02, Z0, Z1, wallMat, { parent: eastGrp });
slab(X1, X1 + WT, 2.48, RH, Z0, Z1, wallMat, { parent: eastGrp });
for (const ez of [-5.2, -2.1, 0.8, 3.6, 5.2]) box(WT, 1.48, 0.34, X1 + WT / 2, 1.75, ez, wallMat, { parent: eastGrp });
plane(Z1 - Z0 - 0.6, 1.46, winGlassMat, X1 + 0.04, 1.75, 0, 0, -Math.PI / 2, eastGrp);
plane(Z1 - Z0 - 0.6, 0.52, blindMat, X1 - 0.01, 2.22, 0, 0, -Math.PI / 2, eastGrp); // upper venetian blinds
for (const ez of [-4.6, -1.6, 1.3, 4.1]) box(0.08, 1.65, 0.32, X1 - 0.06, 1.75, ez, 0x626c64, { parent: eastGrp }); // curtains

// North back wall: twin structural columns, low half-wall, inner office frosted window, whiteboard, door & clock!
for (const cx of [-2.45, 2.45]) box(0.66, RH, 0.62, cx, RH / 2, -2.75, colMat, { parent: coreGrp });
slab(-2.45, 2.45, 0, 1.08, -2.92, -2.68, wallMat, { parent: coreGrp });
slab(-2.45, 2.45, 1.08, 1.13, -2.96, -2.64, mat(0x6a6e66), { parent: coreGrp }); // half-wall ledge cap
box(2.15, 1.18, 0.06, -1.25, 1.65, Z0 + 0.05, 0x202a2a, { parent: northGrp }); // frosted inner office window
box(1.68, 0.92, 0.04, -3.95, 1.78, Z0 + 0.04, boardMat, { parent: northGrp }); // duty-roster whiteboard
box(1.05, 2.08, 0.08, 1.05, 1.04, Z0 + 0.05, 0xb8beb0, { parent: northGrp });  // back single door
box(0.54, 0.86, 0.09, 1.05, 1.38, Z0 + 0.06, 0x243030, { parent: northGrp });  // door glass inset
cyl(0.24, 0.24, 0.06, 1.98, 2.38, Z0 + 0.06, clockNightMat, { rx: Math.PI / 2, seg: 20, parent: northGrp }); // CLOCK (1 min fast!)

// West wall: double cream corridor doors, bulletin board + coat rack
box(0.08, 2.12, 1.68, X0 + 0.04, 1.06, -1.55, 0xbec4b4, { parent: westGrp });
for (const dz of [-1.96, -1.14]) box(0.10, 0.96, 0.42, X0 + 0.05, 1.44, dz, 0x202a2c, { parent: westGrp });
box(0.04, 1.05, 1.65, X0 + 0.03, 1.68, 0.72, 0x846848, { parent: westGrp }); // cork bulletin frame
for (let i = 0; i < 6; i++) box(0.015, 0.30, 0.22, X0 + 0.055, 1.48 + (i % 2) * 0.38, 0.22 + Math.floor(i / 2) * 0.38, i === 2 ? 0xf2d888 : 0xd8dcd2, { parent: westGrp });
cyl(0.025, 0.03, 1.72, X0 + 0.42, 0.86, -2.75, 0x383e3e, { seg: 8, parent: coreGrp }); // coat rack pole
cyl(0.22, 0.26, 0.05, X0 + 0.42, 0.03, -2.75, 0x2c3232, { seg: 8, parent: coreGrp });
// East filing cabinets w/ drawer pulls & cardboard archive boxes
for (let i = 0; i < 4; i++) {
  const fz = -3.4 + i * 2.1;
  box(0.54, 0.96, 1.25, X1 - 0.30, 0.48, fz, 0x3c4848, { parent: coreGrp });
  for (const dy of [0.22, 0.50, 0.78]) for (const dz of [-0.30, 0.30]) box(0.02, 0.04, 0.14, X1 - 0.58, dy, fz + dz, 0xa8b2ae, { parent: coreGrp });
  box(0.38, 0.26, 0.72, X1 - 0.30, 1.10, fz, 0xcab892, { parent: coreGrp });
}

// Ceiling & suspended twin-tube fluorescents w/ metal troffer housings
slab(X0, X1, RH - 0.05, RH, Z0, Z1, ceilMat, { parent: roofGrp });
const tubeMats = [];
for (const [fx, fz] of [[-1.65, 1.4], [1.65, 1.4], [-1.35, -1.8], [1.35, -1.8]]) {
  const tm = glow(0xe8fff2); tubeMats.push(tm);
  box(1.62, 0.05, 0.28, fx, RH - 0.29, fz, 0x6c7470, { parent: roofGrp }); // metal housing
  box(1.52, 0.04, 0.18, fx, RH - 0.33, fz, tm, { parent: roofGrp });
  cyl(0.012, 0.012, 0.26, fx - 0.62, RH - 0.14, fz, 0x5c6460, { seg: 6, parent: roofGrp });
  cyl(0.012, 0.012, 0.26, fx + 0.62, RH - 0.14, fz, 0x5c6460, { seg: 6, parent: roofGrp });
}

// Steel detective desk helper
function addDesk(x, z, ry = 0, { wood = false, files = true, phone = true, parent = coreGrp } = {}) {
  const g = new THREE.Group(); g.position.set(x, 0, z); g.rotation.y = ry; parent.add(g);
  box(1.38, 0.05, 0.78, 0, 0.74, 0, wood ? woodTop : steelTopMat, { parent: g });
  box(0.42, 0.70, 0.72, 0.44, 0.35, 0, steelDesk, { parent: g }); // right drawer pedestal
  box(0.05, 0.70, 0.70, -0.64, 0.35, 0, steelDesk, { parent: g });
  box(1.32, 0.44, 0.03, 0, 0.48, 0.34, 0x3b4845, { parent: g }); // modesty panel
  for (const dy of [0.56, 0.40, 0.18]) box(0.14, 0.03, 0.03, 0.44, dy, -0.37, 0x262e2c, { parent: g });
  if (files) {
    box(0.32, 0.10, 0.24, -0.38, 0.81, -0.10, 0xd8c69e, { ry: 0.12, parent: g });
    box(0.30, 0.28, 0.26, -0.44, 0.90, 0.20, 0x54625e, { parent: g }); // letter tray
    box(0.28, 0.06, 0.22, -0.44, 1.06, 0.20, 0xe0d2b0, { parent: g });
  }
  if (phone) {
    box(0.20, 0.08, 0.22, -0.02, 0.80, -0.12, 0xd8dcd2, { parent: g });
    box(0.06, 0.05, 0.20, -0.08, 0.85, -0.12, 0xe2e6dc, { parent: g });
  }
  return g;
}

// Left & right shima desk pods flanking the wide center aisle (x = -0.95..+0.95)
for (const [dx, dz] of [[-2.15, 2.2], [-3.65, 2.2], [-2.15, 0.35], [-3.65, 0.35], [-2.15, -1.25], [3.25, 2.2], [2.15, 0.05], [3.65, 0.05], [2.15, -1.55], [0.0, -3.55], [-1.5, -3.55]]) {
  addDesk(dx, dz, dz < 0 ? 0 : Math.PI, { files: true, phone: dx > -3 });
}
// Swivel chairs around desks
function addChair(x, z, ry = 0) {
  const g = new THREE.Group(); g.position.set(x, 0, z); g.rotation.y = ry; coreGrp.add(g);
  cyl(0.025, 0.025, 0.42, 0, 0.21, 0, 0x262c2c, { seg: 8, parent: g });
  cyl(0.24, 0.24, 0.04, 0, 0.04, 0, 0x222828, { seg: 6, parent: g });
  box(0.42, 0.07, 0.40, 0, 0.44, 0, 0x3b484c, { parent: g });
  box(0.40, 0.34, 0.06, 0, 0.68, -0.18, 0x3b484c, { parent: g });
}
for (const [cx, cz, r] of [[-2.15, 1.55, 0], [-3.65, 1.55, 0], [1.72, 1.48, 0], [3.25, 1.55, 0], [2.15, -0.62, 0], [0.0, -4.15, 0], [1.25, -4.15, 0]]) addChair(cx, cz, r);

// ISHIDA'S HERO DESK (warm wood top, aisle-right foreground, facing south +z toward Jack's walk!)
const ishDesk = addDesk(1.72, 2.22, 0, { wood: true, files: false, phone: true });
box(0.62, 0.01, 0.42, -0.02, 0.77, 0.02, 0x243e34, { parent: ishDesk }); // dark-green desk blotter
box(0.32, 0.08, 0.24, 0.46, 0.80, -0.05, 0xd8c69e, { ry: -0.1, parent: ishDesk });
box(0.18, 0.05, 0.07, -0.42, 0.79, 0.16, 0x5c3c22, { parent: ishDesk }); // small wooden pen box
cyl(0.04, 0.04, 0.10, -0.18, 0.81, 0.10, 0x4c321c, { seg: 8, parent: ishDesk });
// Banker's desk lamp (left corner)
cyl(0.07, 0.085, 0.03, -0.50, 0.78, -0.16, 0x8c7238, { seg: 10, parent: ishDesk });
cyl(0.012, 0.012, 0.28, -0.50, 0.92, -0.16, 0x8c7238, { seg: 6, parent: ishDesk });
box(0.18, 0.07, 0.10, -0.48, 1.06, -0.14, 0x266242, { rz: -0.22, parent: ishDesk });
// Iconic vintage wood-cabinet radio w/ glowing green tuning dial (s7, s80, s96!)
const radio = new THREE.Group(); radio.position.set(0.32, 0.87, 0.18); ishDesk.add(radio);
box(0.40, 0.21, 0.18, 0, 0, 0, 0x54341c, { parent: radio });
plane(0.34, 0.15, radioDialMat, 0, 0, 0.094, 0, 0, radio);
// Toggleable open bottom-right drawer w/ recessed dark cavity, handle & plastic-bagged brown leather handbag (s7/64!)
const openDrawer = new THREE.Group(); openDrawer.position.set(-0.44, 0.18, 0.52); ishDesk.add(openDrawer);
box(0.38, 0.24, 0.04, 0, 0, 0.25, 0x3b484c, { parent: openDrawer }); // front face
box(0.14, 0.025, 0.03, 0, 0.02, 0.28, 0xb8c2be, { parent: openDrawer }); // metal pull handle
box(0.38, 0.22, 0.48, 0, -0.01, -0.01, 0x1a2020, { parent: openDrawer }); // recessed cavity
for (const dx of [-0.18, 0.18]) box(0.025, 0.23, 0.50, dx, 0, 0, 0x465456, { parent: openDrawer }); // side rails
box(0.24, 0.14, 0.22, 0, 0.05, 0.02, 0x5e3418, { parent: openDrawer }); // rich brown leather handbag
box(0.20, 0.06, 0.03, 0, 0.13, 0.02, 0x4a2610, { parent: openDrawer }); // bag handle strap
box(0.31, 0.21, 0.34, 0, 0.08, 0.03, glow(0xd2e2e0, { transparent: true, opacity: 0.30 }), { parent: openDrawer }); // evidence bag
openDrawer.visible = false;
// Toggleable s96 cardboard packing box
const packBox = new THREE.Group(); packBox.position.set(0.05, 0.94, 0.04); ishDesk.add(packBox);
box(0.46, 0.36, 0.36, 0, 0, 0, 0x8c6c46, { parent: packBox });
box(0.46, 0.02, 0.18, 0, 0.22, -0.22, 0x9c7a52, { rx: -0.65, parent: packBox });
box(0.46, 0.02, 0.18, 0, 0.22, 0.22, 0x9c7a52, { rx: 0.65, parent: packBox });
packBox.visible = false;

// Cast
const ishidaSit = makeChar({ coat: 0x383d40, shirt: 0xc2ccd0, pants: 0x24282c, hair: 0x5a6064, h: 1.74, pose: 'sit' });
const jackWalk = makeChar({ coat: 0x1a1e24, shirt: 0xdcd4c0, pants: 0x14181c, hair: 0x4c5054, h: 1.82, pose: 'walk' });
const jackStand = makeChar({ coat: 0x1a1e24, shirt: 0xdcd4c0, pants: 0x14181c, hair: 0x4c5054, h: 1.82, pose: 'stand' });
const jackPunch = makeChar({ coat: 0x1a1e24, shirt: 0xdcd4c0, pants: 0x14181c, hair: 0x4c5054, h: 1.82, pose: 'stand', armRRx: -1.35 });
const det1 = makeChar({ coat: 0x262c32, shirt: 0xd8dce0, tie: 0x1e2838, hair: 0x181a1c, h: 1.70, pose: 'sit' });
const det2 = makeChar({ coat: 0x262c32, shirt: 0xd8dce0, tie: 0x1e2838, hair: 0x1c1e22, h: 1.70, pose: 'sit' });
const detPack = makeChar({ top: 0xe2e6e4, tie: 0x1c2836, pants: 0x1e2226, hair: 0x141618, h: 1.72, pose: 'stand', armLRx: -0.75, armRRx: -0.75 });
const ALL = [ishidaSit, jackWalk, jackStand, jackPunch, det1, det2, detPack];
ALL.forEach((p) => { p.visible = false; castGrp.add(p); });

// Lighting
const hemi = new THREE.HemisphereLight(0xd4f0e4, 0x36423e, 1.05); scene.add(hemi);
const dir = new THREE.DirectionalLight(0xe4f6ee, 0.55); dir.position.set(6, 12, 4); scene.add(dir);
const ptFront = new THREE.PointLight(0xd8f6e8, 3.6, 14, 1.5); ptFront.position.set(0.4, 2.45, 2.2); scene.add(ptFront);
const ptBack = new THREE.PointLight(0xcceee0, 2.8, 13, 1.5); ptBack.position.set(0.0, 2.45, -1.8); scene.add(ptBack);
const ptIsh = new THREE.PointLight(0xdcf8ec, 3.0, 10, 1.5); ptIsh.position.set(1.75, 2.35, 2.25); scene.add(ptIsh);
const ptRadio = new THREE.PointLight(0x48e878, 1.4, 3.2, 1.8); ptRadio.position.set(2.05, 0.92, 2.52); scene.add(ptRadio);

const CAMS = [
  { id: 'D1', name: 'Long Room Master (s7/63)', mm: 24, pos: [-0.36, 1.46, 4.95], target: [0.0, 1.32, -4.5], blk: 0 },
  { id: 'D2', name: 'Ishida Bottom Drawer (s7/64)', mm: 30, pos: [0.15, 1.15, 3.25], target: [1.55, 0.62, 1.95], blk: 1 },
  { id: 'D3', name: 'Jack Walks Aisle (s80/94)', mm: 26, pos: [0.32, 1.46, 4.85], target: [0.15, 1.32, -3.5], blk: 2 },
  { id: 'D4', name: "Ishida Doesn't Look Up (s80/95)", mm: 26, pos: [0.55, 1.44, 4.35], target: [0.85, 1.26, -1.5], blk: 3 },
  { id: 'D5', name: 'Jack Confronts Desk (s80)', mm: 28, pos: [-0.85, 1.42, 3.45], target: [1.72, 1.22, 2.05], blk: 3 },
  { id: 'D6', name: 'Jack Hits Ishida (s80)', mm: 28, pos: [-0.65, 1.40, 3.65], target: [1.65, 1.25, 2.00], blk: 4 },
  { id: 'D7', name: 'Past the Clock Reverse (s80/98)', mm: 28, pos: [0.25, 1.38, -2.15], target: [0.85, 1.35, 4.5], blk: 3 },
  { id: 'D8', name: 'Packing the Radio (s96/143)', mm: 26, pos: [0.15, 1.46, 4.85], target: [0.35, 1.30, -2.5], blk: 5 },
  { id: 'D9', name: 'Wall Clock 1 Min Fast (s96/145)', mm: 50, pos: [1.82, 1.92, -1.55], target: [1.98, 2.34, -5.2], blk: 5 },
  { id: 'D10', name: 'High Corner Wide (East)', mm: 22, pos: [4.85, 2.35, 4.65], target: [-1.2, 1.0, -2.2], blk: 2 },
];

const BLOCKS = [
  { id: 'empty', name: 'Empty Squad Room (s7)', lt: 'night', drawer: false, box: false, radioIn: false, show: [], badges: ['EMPTY', 'NIGHT'] },
  { id: 's7-drawer', name: 's7: Bottom Drawer', lt: 'night', drawer: true, box: false, radioIn: false, show: [[ishidaSit, 1.72, 0.24, 1.55, 0.35, 'I']], badges: ['s7', 'DRAWER'] },
  { id: 's80-walk', name: 's80: Jack Enters Aisle', lt: 'day', drawer: false, box: false, radioIn: false, show: [[ishidaSit, 1.72, 0.24, 1.55, 0, 'I'], [jackWalk, 0.0, 0, 0.25, 0, 'J'], [det1, 1.25, 0.16, -2.1, 0, 'D1'], [det2, 0.55, 0.16, -2.1, 0, 'D2']], badges: ['s80', 'DAY'] },
  { id: 's80-stand', name: "s80: At Ishida's Desk", lt: 'day', drawer: false, box: false, radioIn: false, show: [[ishidaSit, 1.72, 0.24, 1.55, 0, 'I'], [jackStand, 0.15, 0, 2.15, 0.55, 'J'], [det1, 0.1, 0.16, -3.9, 0, 'D1'], [det2, 0.9, 0.16, -3.9, 0, 'D2']], badges: ['s80', 'CONFRONT'] },
  { id: 's80-hit', name: 's80: Jack Hits Ishida', lt: 'day', drawer: false, box: false, radioIn: false, show: [[ishidaSit, 1.82, 0.24, 1.50, -0.35, 'I'], [jackPunch, 0.92, 0, 2.10, 1.25, 'J'], [det1, 0.1, 0.16, -3.9, 0, 'D1'], [det2, 0.9, 0.16, -3.9, 0, 'D2']], badges: ['s80', 'STRIKE'] },
  { id: 's96-box', name: 's96: Packing the Box', lt: 'morning', drawer: false, box: true, radioIn: true, show: [[detPack, 1.72, 0.08, 1.55, 0, 'DP']], badges: ['s96', 'BOXED'] },
];

const state = { light: 'day', drawer: false, box: false, radioIn: false };
function setLight(m = 'day') {
  state.light = m;
  if (m === 'plan') {
    scene.background.setHex(0x141e22); scene.fog.density = 0;
    hemi.intensity = 2.05; dir.intensity = 0.95; ptFront.intensity = 2.2; ptBack.intensity = 2.0; ptIsh.intensity = 2.2;
  } else if (m === 'night') {
    scene.background.setHex(0x0b1618); scene.fog.density = 0.014;
    hemi.color.setHex(0x9ec8b8); hemi.intensity = 0.92; dir.intensity = 0.32;
    ptFront.intensity = 3.8; ptBack.intensity = 2.8; ptIsh.intensity = 3.2; ptRadio.intensity = state.radioIn ? 0.12 : 0.78;
    winGlassMat.color.setHex(0x14242c);
  } else if (m === 'morning') {
    scene.background.setHex(0x52646c); scene.fog.density = 0.008;
    hemi.color.setHex(0xdcf0ec); hemi.intensity = 1.38; dir.intensity = 0.82;
    ptFront.intensity = 3.0; ptBack.intensity = 2.6; ptIsh.intensity = 2.6; ptRadio.intensity = state.radioIn ? 0.0 : 0.32;
    winGlassMat.color.setHex(0x9cb4bc);
  } else {
    scene.background.setHex(0x3e4e54); scene.fog.density = 0.009;
    hemi.color.setHex(0xd4ece4); hemi.intensity = 1.25; dir.intensity = 0.72;
    ptFront.intensity = 3.4; ptBack.intensity = 2.8; ptIsh.intensity = 3.0; ptRadio.intensity = state.radioIn ? 0.0 : 0.95;
    winGlassMat.color.setHex(0x7e969e);
  }
}
function setState(p = {}) {
  Object.assign(state, p);
  openDrawer.visible = !!state.drawer;
  packBox.visible = !!state.box;
  radio.position.set(state.radioIn ? 0.05 : 0.32, state.radioIn ? 1.12 : 0.87, state.radioIn ? 0.04 : 0.18);
  radio.rotation.z = state.radioIn ? 0.22 : 0;
  ptRadio.position.set(state.radioIn ? 1.77 : 2.05, state.radioIn ? 1.18 : 0.92, state.radioIn ? 2.26 : 2.52);
  ptRadio.intensity = state.radioIn ? 0.0 : (state.light === 'morning' ? 0.32 : state.light === 'night' ? 0.78 : 0.95);
}
function applyVis({ showRoof = false, showNorth = true, showSouth = true, showWest = true, showEast = true, showExt = false } = {}) {
  roofGrp.visible = showRoof; northGrp.visible = showNorth; southGrp.visible = showSouth;
  westGrp.visible = showWest; eastGrp.visible = showEast; extGrp.visible = showExt;
}
function placeBlock(b) {
  ALL.forEach((p) => (p.visible = false));
  for (const [o, x, y, z, ry] of (b.show || [])) { o.position.set(x, y, z); o.rotation.y = ry || 0; o.visible = true; }
  setState({ drawer: b.drawer, box: b.box, radioIn: b.radioIn });
  setLight(b.lt || 'day');
}

setLight('day'); placeBlock(BLOCKS[3]);
applyVis({ showRoof: false, showSouth: false, showEast: true, showWest: true, showNorth: true });

let shot = 'plan', lastMeta = {};
function renderFrame(f = 0) {
  let active = cam; lastMeta = { shot, f };
  if (shot === 'plan') {
    aimOrtho(0, 0, 6.2); active = ortho;
    placeBlock(BLOCKS[3]); setLight('plan');
    applyVis({ showRoof: false, showNorth: true, showSouth: true, showWest: true, showEast: true });
    const camOff = { D1: [-18, 16], D2: [20, 12], D3: [24, 16], D4: [24, -14], D5: [-22, -14], D6: [-22, 14], D7: [0, -18], D8: [0, -18], D9: [0, -18], D10: [0, -18] };
    lastMeta = {
      s0: proj(ortho, -4, 0, 4.9), s4: proj(ortho, 0, 0, 4.9), scaleM: 4,
      dims: [
        { a: proj(ortho, X0, 0, Z0), b: proj(ortho, X0, 0, Z1), txt: '10.60 m', side: 'L', off: 28 },
        { a: proj(ortho, X0, 0, Z1), b: proj(ortho, X1, 0, Z1), txt: '11.40 m CLEAR', side: 'B', off: 24 },
      ],
      labels: [
        ['CLOCK (1 MIN FAST)', ...proj(ortho, 2.0, 0, -5.0)],
        ['INNER OFFICE WIN', ...proj(ortho, -1.3, 0, -5.0)],
        ['WHITEBOARD', ...proj(ortho, -3.95, 0, -5.0)],
        ['BACK HALF-WALL', ...proj(ortho, 0.0, 0, -2.8)],
        ['DOUBLE ENTRY DOORS', ...proj(ortho, -5.1, 0, -1.55)],
        ['SHIMA DESKS (W)', ...proj(ortho, -2.9, 0, 1.3)],
        ['CENTER AISLE (s80)', ...proj(ortho, 0.0, 0, 0.4)],
        ['ISHIDA DESK + RADIO', ...proj(ortho, 1.72, 0, 2.68)],
        ['E RAIN WINDOWS', ...proj(ortho, 4.95, 0, 0.5)],
      ],
      cams: CAMS.map((c) => ({ id: c.id, p: proj(ortho, ...c.pos), t: proj(ortho, ...c.target), kind: c.id === 'D8' || c.id === 'D9' ? 'alt' : 'main', off: camOff[c.id] })),
    };
  } else if (shot === 'over') {
    const OVS = [
      { pos: [-8.2, 7.6, 8.2], target: [0, 0.8, 0], mm: 28, blk: 3, lt: 'day', s: false, w: false, cap: '1. SW Cutaway — s80 Day Confrontation' },
      { pos: [8.0, 7.4, 7.8], target: [0, 0.8, 0], mm: 28, blk: 1, lt: 'night', s: false, e: false, cap: '2. SE Cutaway — s7 Night Drawer & Green Radio' },
      { pos: [-7.8, 7.2, -7.8], target: [0, 0.8, 0.4], mm: 28, blk: 5, lt: 'morning', n: false, w: false, cap: '3. NW Cutaway — s96 Morning Packing Box' },
      { pos: [0.0, 10.6, 9.8], target: [0, 0.6, -0.3], mm: 30, blk: 2, lt: 'day', s: false, cap: '4. High South Cutaway — Full Squad Room Aisle' },
    ];
    const o = OVS[f % OVS.length];
    placeBlock(BLOCKS[o.blk]); setLight(o.lt);
    applyVis({ showRoof: false, showNorth: o.n !== false, showSouth: o.s !== false, showWest: o.w !== false, showEast: o.e !== false });
    setCam(o); lastMeta = { cap: o.cap };
  } else if (shot === 'views' || shot === 'stills') {
    const c = CAMS[f % CAMS.length]; const bi = shot === 'views' ? 0 : c.blk;
    placeBlock(BLOCKS[bi]); applyVis({ showRoof: true, showNorth: true, showSouth: true, showWest: true, showEast: true });
    setCam(c); lastMeta = { id: c.id, name: c.name, mm: c.mm, block: BLOCKS[bi].name, kind: c.id === 'D8' || c.id === 'D9' ? 'alt' : 'main' };
  } else if (shot === 'block') {
    const b = BLOCKS[f % BLOCKS.length];
    aimOrtho(0, 0, 6.0); active = ortho;
    placeBlock(b); setLight('plan'); applyVis({ showRoof: false, showNorth: true, showSouth: true, showWest: true, showEast: true });
    const arrows = [];
    if (b.id === 's80-walk') {
      arrows.push({ a: proj(ortho, -5.0, 1, -1.55), b: proj(ortho, -0.2, 1, 0.10), col: 'cyan', dash: true });
    } else if (b.id === 's80-stand') {
      arrows.push({ a: proj(ortho, 0.0, 1, 0.25), b: proj(ortho, 0.15, 1, 2.00), col: 'cyan', dash: true });
      arrows.push({ a: proj(ortho, 0.25, 1, 2.15), b: proj(ortho, 1.45, 1, 1.72), col: 'cyan' });
    } else if (b.id === 's80-hit') {
      arrows.push({ a: proj(ortho, 0.20, 1, 2.15), b: proj(ortho, 0.85, 1, 2.10), col: 'red' });
      arrows.push({ a: proj(ortho, 1.00, 1, 2.05), b: proj(ortho, 1.65, 1, 1.60), col: 'red' });
    }
    const tagCol = (t) => t === 'J' ? 'cyan' : t === 'I' ? 'gold' : 'green';
    lastMeta = { id: b.id, name: b.name, badges: b.badges, arrows, chars: (b.show || []).map(([, x, y, z, , tag]) => ({ tag, p: proj(ortho, x, y + 1, z), col: tagCol(tag) })) };
  }
  renderer.render(scene, active);
  return renderer.domElement.toDataURL('image/png');
}

window.GB = {
  ready: true, setShot: (s) => { shot = s; }, frame: renderFrame, meta: () => lastMeta,
  info: () => ({ w: W, h: H, cams: CAMS.length, blocks: BLOCKS.length, meshes: K.getMeshCount() }),
  _viewer: {
    THREE, scene, renderer, cam, ortho, CAMS, BLOCKS, state, applyVis, setState, placeBlock, setLight, lensFov, groups,
    title: "Ishida's Detectives' Room (3F)", sub: 's7, s80, s96 · 11.4 × 10.6 m · Police 3F · True N',
    lights: [['night', 's7 Night'], ['day', 's80 Day'], ['morning', 's96 Morning'], ['plan', 'Plan']],
    toggles: [['drawer', 'Open Drawer (s7)'], ['box', 'Packing Box (s96)'], ['radioIn', 'Radio in Box']],
    ovs: [
      { label: 'SW Day', pos: [-11.5, 10.2, 11.2], target: [-1.5, 0.8, 0], mm: 28, vis: { showRoof: false, showSouth: false, showWest: false }, lt: 'day', blk: 3 },
      { label: 'SE Night', pos: [11.2, 9.8, 10.8], target: [0.5, 0.8, 0], mm: 28, vis: { showRoof: false, showSouth: false, showEast: false }, lt: 'night', blk: 1 },
      { label: 'NW s96', pos: [-10.8, 9.6, -10.8], target: [-1.0, 0.8, 0.5], mm: 28, vis: { showRoof: false, showNorth: false, showWest: false }, lt: 'morning', blk: 5 },
      { label: 'Shell', pos: [0, 1.46, 4.9], target: [0, 1.32, -4.5], mm: 24, vis: { showRoof: true }, lt: 'day', blk: 2 },
    ],
  },
};
