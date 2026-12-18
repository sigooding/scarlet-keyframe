// Scene 63A — Pachinko Parlour, Ueno Arch Street & AC-Unit Back Alley (nw_s63a "Not another day")
// Locked to s63a/63a-00-he-comes-out, 293-the-sedan-waits, 294-through-the-parlour,
// 295-they-give-up, and 296-not-another-day.
// Three continuous E-W zones (True North = -z, zero rotation in world.js at [67.00, 0.14, -109.00]):
//   1. INT Pachinko Parlour barrel vault (coreGrp + vaultGrp, x = -4.2..+4.2, z = -2.35..+2.35):
//      Passes straight E-W through the N-S Yamanote viaduct immediately north of Kato Lockers (ueno.js).
//      Twin rows of 11 glowing pachinko cabinets, illuminated topper banners, digital counters,
//      red-backed stools, silver ball buckets, seated salarymen, and west grey fire door + green EXIT sign.
//   2. W Dripping AC-Unit Back Alley (alleyGrp, x = -12.6..-4.2, z = -1.55..+1.55):
//      Narrow wet dark-brick alley lined with stacked wall-mounted & ground-standing AC condensers,
//      conduits, and fluorescent strips, opening onto the west cross-street where 2 shrugging trenchcoat
//      men scan beside the stopped black sedan (s63a/295).
//   3. E Wet Ueno Brick-Arch Street (extGrp, hidden when mounted inside world.js):
//      Continuous wet N-S street outside Kato Lockers wood door, shuttered arch bay, glowing pachinko
//      doorway, waiting black sedan (s63a/293), and glowing white drinks vending machine (s63a/296).

import { createKit } from './_gb.js';

const K = createKit({ bg: 0x091216, fog: 0.012, exposure: 1.24 });
const { THREE, W, H, renderer, scene, cam, ortho, lensFov, makeTex, mat, glow, box, slab, cyl, plane, addPuddle, makeBrickMat, makeBarrelVault, makeChar, makeRain, proj, setCam, aimOrtho } = K;

const coreGrp = new THREE.Group(); scene.add(coreGrp);
const vaultGrp = new THREE.Group(); scene.add(vaultGrp);
const alleyGrp = new THREE.Group(); scene.add(alleyGrp);
const extGrp = new THREE.Group(); scene.add(extGrp);
const sedanEastGrp = new THREE.Group(); extGrp.add(sedanEastGrp);
const sedanWestGrp = new THREE.Group(); alleyGrp.add(sedanWestGrp);
const castGrp = new THREE.Group(); scene.add(castGrp);
const groups = { coreGrp, vaultGrp, alleyGrp, extGrp, sedanEastGrp, sedanWestGrp, castGrp };

const brickMat = makeBrickMat({ base: '#4e2b22', alt: '#5e3428', dark: '#391f18', mortar: '#1b120e', repX: 3.0, repY: 1.8, rough: 0.86 });
const darkBrickMat = makeBrickMat({ base: '#2c2420', alt: '#362c28', dark: '#201a16', mortar: '#120e0c', repX: 3.2, repY: 2.0, rough: 0.62 });
const shutterMat = new THREE.MeshStandardMaterial({
  map: makeTex(128, 128, (c, w, h) => {
    c.fillStyle = '#4e585c'; c.fillRect(0, 0, w, h);
    for (let y = 0; y < h; y += 8) { c.fillStyle = '#667074'; c.fillRect(0, y, w, 3); c.fillStyle = '#343c40'; c.fillRect(0, y + 4, w, 2); }
  }, { repX: 2, repY: 2 }), roughness: 0.56, metalness: 0.34,
});
const acFrontMat = new THREE.MeshStandardMaterial({
  map: makeTex(160, 128, (c, w, h) => {
    c.fillStyle = '#b4b8b4'; c.fillRect(0, 0, w, h);
    c.strokeStyle = '#565c58'; c.lineWidth = 4; c.strokeRect(2, 2, w - 4, h - 4);
    c.fillStyle = '#1c2224'; c.beginPath(); c.arc(54, 64, 42, 0, Math.PI * 2); c.fill();
    c.strokeStyle = '#464e50'; c.lineWidth = 2;
    for (let r = 10; r <= 38; r += 8) { c.beginPath(); c.arc(54, 64, r, 0, Math.PI * 2); c.stroke(); }
    c.fillStyle = '#7c8280'; for (let y = 24; y < 98; y += 9) c.fillRect(108, y, 36, 4);
  }), roughness: 0.58, metalness: 0.24,
});
const exitSignMat = new THREE.MeshBasicMaterial({
  map: makeTex(192, 84, (c, w, h) => {
    c.fillStyle = '#0e7c44'; c.fillRect(0, 0, w, h);
    c.strokeStyle = '#e8fff2'; c.lineWidth = 5; c.strokeRect(4, 4, w - 8, h - 8);
    c.fillStyle = '#e8fff2'; c.font = 'bold 42px sans-serif'; c.textAlign = 'center'; c.textBaseline = 'middle';
    c.fillText('EXIT', w / 2 + 12, h / 2 + 2);
    c.beginPath(); c.arc(38, 28, 7, 0, Math.PI * 2); c.fill();
    c.fillRect(32, 37, 14, 18); c.fillRect(24, 55, 10, 14); c.fillRect(42, 55, 10, 14);
  }),
});

function makePachinkoFace(idx) {
  const palettes = [
    ['#ff2e88', '#ffd24c', '#48e6ff', '#26081a'],
    ['#ff5e28', '#ffe45e', '#ff2a54', '#240b06'],
    ['#28b8ff', '#ff48b0', '#fff078', '#08182a'],
    ['#a638ff', '#ffbe3c', '#58ffd0', '#180826'],
  ];
  const [p1, p2, p3, bg] = palettes[idx % palettes.length];
  return new THREE.MeshBasicMaterial({
    map: makeTex(128, 224, (c, w, h) => {
      c.fillStyle = bg; c.fillRect(0, 0, w, h);
      c.strokeStyle = p1; c.lineWidth = 10; c.strokeRect(5, 5, w - 10, h - 10);
      c.strokeStyle = p2; c.lineWidth = 4; c.strokeRect(12, 12, w - 24, h - 24);
      c.fillStyle = p3; c.beginPath(); c.arc(w / 2, 108, 42, 0, Math.PI * 2); c.fill();
      c.fillStyle = p1; c.beginPath(); c.arc(w / 2, 108, 30, 0, Math.PI * 2); c.fill();
      c.fillStyle = '#fff8dc'; c.fillRect(36, 86, 56, 44);
      c.fillStyle = '#d41838'; c.font = 'bold 24px monospace'; c.textAlign = 'center'; c.fillText(idx % 2 ? '777' : '333', w / 2, 116);
      c.fillStyle = p2; c.fillRect(16, 18, w - 32, 24);
      c.fillStyle = '#180810'; c.font = 'bold 14px sans-serif'; c.fillText('FEVER', w / 2, 35);
      // Glowing LED dots around wheel
      for (let k = 0; k < 10; k++) {
        const a = (k / 10) * Math.PI * 2;
        c.fillStyle = k % 2 ? '#ffffff' : p2;
        c.beginPath(); c.arc(w / 2 + Math.cos(a) * 48, 108 + Math.sin(a) * 48, 3, 0, Math.PI * 2); c.fill();
      }
      c.fillStyle = '#c8d0d4'; c.fillRect(14, 174, w - 28, 30);
    }),
  });
}

function makeTopperTex(side) {
  return new THREE.MeshBasicMaterial({
    map: makeTex(1024, 128, (c, w, h) => {
      const cols = side === 'N'
        ? ['#1e66cc', '#e8a828', '#d62858', '#228c68', '#c84220', '#5832a8']
        : ['#c83220', '#2678b8', '#b81e48', '#d49020', '#285296', '#982238'];
      const labels = side === 'N'
        ? ['OCEAN 777', 'GRAND PRIZE', 'NEW STAGE', 'LUCKY STAR', 'SUPER 7', 'FEVER']
        : ['DRAGON FIST', 'DREAM SPIN', 'GOLDEN 777', 'RISING SUN', 'JACKPOT', 'VICTORY'];
      const bw = w / cols.length;
      for (let i = 0; i < cols.length; i++) {
        c.fillStyle = cols[i]; c.fillRect(i * bw, 0, bw - 4, h);
        c.fillStyle = 'rgba(255,255,255,0.18)'; c.fillRect(i * bw, 0, bw - 4, 28);
        c.strokeStyle = '#ffd86a'; c.lineWidth = 4; c.strokeRect(i * bw + 4, 4, bw - 12, h - 8);
        c.fillStyle = '#fff6d8'; c.font = 'bold 26px sans-serif'; c.textAlign = 'center'; c.textBaseline = 'middle';
        c.fillText(labels[i], i * bw + bw / 2, h / 2 + 2);
      }
    }),
  });
}

function makeVendingMat() {
  return new THREE.MeshBasicMaterial({
    map: makeTex(192, 320, (c, w, h) => {
      c.fillStyle = '#e8f0f4'; c.fillRect(0, 0, w, h);
      const rows = [34, 108, 182];
      const drinks = ['#e23838', '#2890e0', '#38b864', '#f0b828', '#e86e28', '#dce4e8', '#8c48c8', '#28b8b8'];
      for (let r = 0; r < rows.length; r++) {
        c.fillStyle = '#ffffff'; c.fillRect(10, rows[r] - 6, w - 20, 62);
        for (let k = 0; k < 8; k++) {
          c.fillStyle = drinks[(r * 3 + k) % drinks.length];
          c.fillRect(16 + k * 20, rows[r] + 8, 14, 34);
          c.fillStyle = '#20262a'; c.fillRect(16 + k * 20, rows[r] + 45, 14, 7);
        }
      }
      c.fillStyle = '#c4d2da'; c.fillRect(10, 250, w - 20, 58);
      c.fillStyle = '#1c2428'; c.fillRect(22, 266, w - 44, 32);
    }),
  });
}

function buildSedan(parent, { lightsOn = true, redTail = false } = {}) {
  const g = new THREE.Group(); parent.add(g);
  const bodyM = mat(0x0c1014, { roughness: 0.22, metalness: 0.62 });
  const glassM = mat(0x0e1820, { roughness: 0.14, metalness: 0.45 });
  box(1.80, 0.56, 4.65, 0, 0.56, 0, bodyM, { parent: g });
  box(1.56, 0.50, 2.25, 0, 1.06, -0.18, bodyM, { parent: g });
  box(1.58, 0.36, 1.98, 0, 1.06, -0.18, glassM, { parent: g });
  box(1.42, 0.34, 0.04, 0, 1.06, 0.94, glassM, { rx: -0.42, parent: g });
  box(1.42, 0.34, 0.04, 0, 1.06, -1.30, glassM, { rx: 0.42, parent: g });
  for (const [wx, wz] of [[-0.86, 1.42], [0.86, 1.42], [-0.86, -1.42], [0.86, -1.42]]) {
    cyl(0.32, 0.32, 0.22, wx, 0.32, wz, 0x14181c, { rz: Math.PI / 2, seg: 12, parent: g });
    cyl(0.18, 0.18, 0.24, wx, 0.32, wz, 0x9ca4a8, { rz: Math.PI / 2, seg: 10, parent: g });
  }
  box(0.54, 0.16, 0.05, 0, 0.58, 2.34, 0x9aa4a8, { parent: g }); // chrome grille
  box(0.34, 0.13, 0.04, 0, 0.40, 2.34, 0xe8ece8, { parent: g }); // plate
  const hl = [];
  for (const sx of [-0.62, 0.62]) {
    hl.push(box(0.36, 0.15, 0.06, sx, 0.60, 2.34, lightsOn ? glow(0xffeab8) : 0x383e42, { parent: g }));
    box(0.42, 0.14, 0.06, sx, 0.62, -2.34, redTail ? glow(0xff2c28) : 0x421616, { parent: g });
  }
  g.userData.headlights = hl;
  return g;
}

// ---------------------------------------------------------------- 1. Pachinko Parlour (x = -4.2..+4.2, z = -2.35..+2.35)
slab(-4.25, 4.25, -0.06, 0, -2.42, 2.42, mat(0x281e1a, { roughness: 0.34, metalness: 0.20 }), { cast: false, parent: coreGrp });
slab(-4.25, 4.25, 0, 2.15, -2.48, -2.34, brickMat, { parent: coreGrp }); // N wall
slab(-4.25, 4.25, 0, 2.15, 2.34, 2.48, brickMat, { parent: coreGrp });   // S wall
// West back brick wall w/ fire door opening (z = -0.60..+0.60, y = 0..2.12)
slab(-4.28, -4.12, 0, 3.65, -2.48, -0.60, brickMat, { parent: coreGrp });
slab(-4.28, -4.12, 0, 3.65, 0.60, 2.48, brickMat, { parent: coreGrp });
slab(-4.28, -4.12, 2.12, 3.65, -0.60, 0.60, brickMat, { parent: coreGrp });
// East entrance wall (x = +4.2) w/ wide arched opening (z = -1.15..+1.15)
slab(4.12, 4.28, 0, 3.65, -2.48, -1.15, brickMat, { parent: coreGrp });
slab(4.12, 4.28, 0, 3.65, 1.15, 2.48, brickMat, { parent: coreGrp });
slab(4.12, 4.28, 2.45, 3.65, -1.15, 1.15, brickMat, { parent: coreGrp });

// E-W barrel vault (rotated 90 deg around Y so arch spans z = -2.38..+2.38)
const vaultRot = new THREE.Group(); vaultRot.rotation.y = Math.PI / 2; vaultGrp.add(vaultRot);
makeBarrelVault(-2.40, 2.40, 2.10, 1.48, -4.25, 4.25, brickMat, { segs: 16, thick: 0.14, parent: vaultRot });
// Overhead central steel lamp track + 3 recessed warm circular downlights (s63a/294)
box(8.1, 0.08, 0.36, 0, 3.50, 0, 0x1a1e20, { parent: vaultGrp });
for (const lx of [-2.4, 0.0, 2.4]) {
  cyl(0.14, 0.16, 0.05, lx, 3.45, 0, glow(0xffe8b8), { seg: 12, parent: vaultGrp });
}
// Overhead dark steel structural ducting brackets on N wall (s63a/294 right)
box(8.0, 0.24, 0.34, 0, 2.55, -2.18, 0x1e2428, { parent: vaultGrp });

// West grey steel fire door + green EXIT sign + electrical breaker box (exact s63a/294!)
const fireDoorPivot = new THREE.Group(); fireDoorPivot.position.set(-4.22, 0, 0.58); coreGrp.add(fireDoorPivot);
box(0.06, 2.08, 1.14, 0, 1.04, -0.57, mat(0xa2a8a4, { roughness: 0.46, metalness: 0.28 }), { parent: fireDoorPivot });
box(0.04, 0.08, 0.88, 0.05, 1.02, -0.57, 0x383e40, { parent: fireDoorPivot }); // panic bar
plane(0.56, 0.25, exitSignMat, -4.10, 2.34, 0.0, 0, Math.PI / 2, coreGrp);
box(0.18, 0.62, 0.44, -4.04, 2.15, 1.08, 0x42484a, { parent: coreGrp }); // breaker box

// Illuminated topper banner strips above both banks
plane(7.55, 0.52, makeTopperTex('N'), 0, 2.18, -1.66, 0, 0, coreGrp);
plane(7.55, 0.52, makeTopperTex('S'), 0, 2.18, 1.66, 0, Math.PI, coreGrp);

// Twin rows of 11 glowing pachinko cabinets + red stools + ball buckets + seated salarymen
const faceMats = [0, 1, 2, 3].map(makePachinkoFace);
const suitCols = [0x1c2028, 0x363c42, 0x222a38, 0x4e4842, 0x181c22, 0x8c8a86, 0x2c3440];
const patronGrp = new THREE.Group(); coreGrp.add(patronGrp);
for (let i = 0; i < 11; i++) {
  const mx = -3.30 + i * 0.66;
  for (const s of [-1, 1]) {
    const mz = s * 1.98;
    box(0.60, 0.72, 0.62, mx, 0.36, mz, 0x181c20, { parent: coreGrp }); // plinth
    box(0.58, 1.02, 0.48, mx, 1.24, mz, 0x161a1e, { parent: coreGrp }); // cabinet body
    plane(0.52, 0.92, faceMats[(i + (s > 0 ? 2 : 0)) % 4], mx, 1.24, mz - s * 0.25, 0, s > 0 ? Math.PI : 0, coreGrp);
    box(0.52, 0.14, 0.22, mx, 0.76, mz - s * 0.32, 0x8e969a, { parent: coreGrp }); // chrome ball tray
    box(0.50, 0.16, 0.16, mx, 1.84, mz - s * 0.24, glow(i % 2 ? 0xff4c28 : 0x38e8ff), { parent: coreGrp }); // data counter
    // Red-backed swivel stool
    cyl(0.035, 0.035, 0.46, mx, 0.23, s * 1.18, 0x282e32, { seg: 8, parent: coreGrp });
    cyl(0.18, 0.18, 0.07, mx, 0.48, s * 1.18, 0x721c22, { seg: 10, parent: coreGrp });
    box(0.30, 0.34, 0.06, mx, 0.72, s * 1.02, 0x62161c, { parent: coreGrp });
    // Seated salarymen (nearly full aisle like s63a/294!)
    if ((i * 5 + (s > 0 ? 1 : 0)) % 7 !== 3) {
      const ch = makeChar({ top: suitCols[(i + (s > 0 ? 3 : 0)) % suitCols.length], shirt: 0xe6e4dc, pants: 0x161a20, hair: 0x1c1e22, h: 1.70, pose: 'sit', armLRx: -0.78, armRRx: -0.82, headRx: 0.14 });
      ch.position.set(mx, 0.02, s * 1.18);
      ch.rotation.y = s > 0 ? 0 : Math.PI;
      patronGrp.add(ch);
    }
    // Silver steel ball buckets tucked beside aisle (s63a/294!)
    if (i % 3 === (s > 0 ? 1 : 0)) {
      cyl(0.11, 0.09, 0.18, mx + 0.14, 0.09, s * 0.78, mat(0xaeb6bc, { roughness: 0.26, metalness: 0.82 }), { seg: 10, parent: coreGrp });
    }
  }
}
// Neon reflection puddles down the dark brick centre aisle
addPuddle(-1.8, 0.0, 2.2, 0.95, 255, 72, 148, 0.26, 0.01, coreGrp);
addPuddle(0.6, 0.0, 2.6, 1.05, 255, 198, 72, 0.26, 0.01, coreGrp);
addPuddle(2.6, 0.0, 2.2, 0.95, 72, 224, 255, 0.24, 0.01, coreGrp);

// ---------------------------------------------------------------- 2. West AC-Unit Back Alley (x = -12.6..-4.2, z = -1.55..+1.55)
slab(-19.5, -4.2, -0.06, 0, -2.2, 2.2, mat(0x141a1e, { roughness: 0.20, metalness: 0.28 }), { cast: false, parent: alleyGrp });
slab(-12.6, -4.2, 0, 5.2, -1.72, -1.52, darkBrickMat, { parent: alleyGrp }); // N alley brick wall (right when looking W)
const alleySouthWall = slab(-12.6, -4.2, 0, 5.2, 1.52, 1.72, darkBrickMat, { parent: alleyGrp });   // S alley brick wall (left when looking W)
// Raised narrow wet drainage kerbs
slab(-12.6, -4.2, 0, 0.10, -1.52, -1.24, 0x22282c, { parent: alleyGrp });
slab(-12.6, -4.2, 0, 0.10, 1.24, 1.52, 0x22282c, { parent: alleyGrp });
// Recessed brick doorway jamb on N side for Jack to watch from (s63a/295!)
box(0.55, 5.0, 0.68, -4.48, 2.5, -1.18, darkBrickMat, { parent: alleyGrp });
box(0.18, 0.16, 3.08, -11.6, 3.25, 0, 0x262c30, { parent: alleyGrp }); // overhead steel tie-bar
// Stacked wall-mounted & ground-standing dripping AC condenser units (s63a/295!)
const acSpecs = [
  [-6.8, 0.48, 1.26, 0.92, 0.86, 0.42, 1],
  [-8.0, 0.56, 1.26, 0.96, 1.02, 0.42, 1],
  [-6.4, 2.85, 1.24, 0.98, 0.78, 0.44, 1],
  [-8.2, 2.75, 1.24, 0.92, 0.72, 0.44, 1],
  [-7.2, 0.68, -1.24, 0.86, 1.18, 0.44, -1],
  [-6.8, 3.15, -1.24, 1.02, 1.08, 0.46, -1],
  [-8.6, 2.82, -1.24, 0.94, 0.76, 0.44, -1],
];
for (const [ax, ay, az, aw, ah, ad, s] of acSpecs) {
  const m = [mat(0x9ca29e), mat(0x9ca29e), mat(0x8c928e), mat(0x6e7470), s > 0 ? mat(0x8e9490) : acFrontMat, s > 0 ? acFrontMat : mat(0x8e9490)];
  box(aw, ah, ad, ax, ay, az, m, { parent: alleyGrp });
  if (ay > 1.5) {
    for (const dx of [-aw * 0.36, aw * 0.36]) box(0.05, 0.32, ad + 0.08, ax + dx, ay - ah / 2 - 0.14, az, 0x262c30, { parent: alleyGrp });
  }
}
// Vertical conduit pipes + cool fluorescent strip lamps along S wall
for (const px of [-5.4, -7.6, -9.8, -11.4]) cyl(0.03, 0.03, 4.8, px, 2.4, 1.48, 0x384044, { seg: 6, parent: alleyGrp });
for (const fx of [-6.0, -9.2]) box(0.75, 0.06, 0.08, fx, 2.38, 1.48, glow(0xc8f0ff), { parent: alleyGrp });
addPuddle(-8.8, 0.0, 6.2, 2.1, 255, 186, 98, 0.24, 0.01, alleyGrp);
addPuddle(-12.2, 0.2, 3.6, 2.2, 255, 206, 132, 0.30, 0.01, alleyGrp);

// West cross-street black sedan stopped at kerb (s63a/295!)
const sedanW = buildSedan(sedanWestGrp, { lightsOn: true, redTail: false });
sedanW.position.set(-15.4, 0, -1.65);
sedanW.rotation.y = 0; // nose pointing +z (south, across alley mouth from right to left in s63a/295!)
// Far tiled cross-street building facade behind 2 shrugging men (standalone extGrp)
slab(-20.4, -18.8, 0, 12.0, -14.0, 14.0, mat(0x6e6a62, { roughness: 0.78 }), { parent: extGrp });
slab(-19.5, -12.6, -0.06, 0, -14.0, 14.0, mat(0x161c20, { roughness: 0.22, metalness: 0.24 }), { cast: false, parent: extGrp });
for (const sz of [-5.5, 0.8, 6.2]) box(0.14, 2.8, 3.6, -18.72, 1.4, sz, shutterMat, { parent: extGrp });
for (const wz of [-4.8, 0.8, 5.8]) box(0.12, 1.7, 2.4, -18.72, 4.6, wz, glow(wz === 0.8 ? 0x625036 : 0x242a2e), { parent: extGrp });
cyl(0.08, 0.10, 7.2, -16.8, 3.6, -0.5, 0x262c30, { seg: 8, parent: extGrp });
box(0.45, 0.12, 0.24, -16.5, 6.8, -0.5, glow(0xffd084), { parent: extGrp });
box(0.45, 0.12, 0.24, -16.5, 6.8, 1.4, glow(0xffc470), { parent: extGrp });

// ---------------------------------------------------------------- 3. East Wet Ueno Arch Street (extGrp, hidden in world.js)
slab(4.2, 13.5, -0.06, 0, -24, 18, mat(0x141e24, { roughness: 0.20, metalness: 0.28 }), { cast: false, parent: extGrp });
slab(5.85, 5.98, -0.01, 0.01, -24, 18, mat(0x9ca6aa), { cast: false, parent: extGrp }); // white kerb line
slab(11.35, 11.48, -0.01, 0.01, -24, 18, mat(0x9ca6aa), { cast: false, parent: extGrp });
// Viaduct brick facade running N-S at x = 4.2 (south to north)
for (const [bz, kind] of [[10.0, 'kato'], [5.0, 'shut'], [-5.5, 'shut'], [-10.8, 'warm'], [-16.2, 'shut']]) {
  slab(2.6, 4.25, 0, 4.5, bz - 2.4, bz + 2.4, brickMat, { parent: extGrp });
  if (kind === 'kato') {
    box(0.10, 2.25, 1.25, 4.26, 1.12, bz, 0x3a281c, { parent: extGrp }); // Kato Locker wood exit door!
    box(0.12, 0.58, 0.96, 4.26, 3.05, bz + 0.6, 0x242c30, { parent: extGrp }); // wall louvre
  } else if (kind === 'shut') {
    box(0.14, 2.65, 3.1, 4.26, 1.32, bz, shutterMat, { parent: extGrp });
    box(0.28, 0.42, 3.25, 4.34, 2.86, bz, 0x868e90, { parent: extGrp });
  } else {
    box(0.10, 2.55, 2.9, 4.26, 1.28, bz, glow(0xffe0a4), { parent: extGrp });
    box(0.28, 0.55, 1.6, 4.38, 3.1, bz, glow(0xf2d8a8), { parent: extGrp });
  }
}
// Overhead viaduct parapet + catenary steel masts along east arch edge
slab(2.4, 4.35, 4.45, 5.95, -24, 18, 0x283036, { parent: extGrp });
for (let cz = -20; cz <= 14; cz += 7.5) {
  box(0.20, 3.8, 0.20, 4.18, 7.8, cz, 0x20282e, { parent: extGrp });
  box(4.2, 0.18, 0.14, 2.2, 9.4, cz, 0x20282e, { parent: extGrp });
}
// Glowing white pachinko/arch doorway glow box + storefront sign on E side (z = 0)
box(0.32, 0.62, 2.35, 4.38, 2.85, 0, glow(0xffd480), { parent: extGrp });
// Opposite east shuttered shopfronts
slab(12.2, 14.5, 0, 10.5, -24, 18, mat(0x283036, { roughness: 0.78 }), { parent: extGrp });
for (let sz = -18; sz <= 14; sz += 5.2) box(0.14, 2.6, 3.6, 12.16, 1.3, sz, shutterMat, { parent: extGrp });
for (const lz of [-18, -6, 6]) {
  cyl(0.08, 0.10, 5.6, 11.75, 2.8, lz, 0x283034, { seg: 8, parent: extGrp });
  box(0.95, 0.12, 0.24, 11.2, 5.55, lz, glow(0xffc268), { parent: extGrp });
}
// Glowing white drinks vending machine outside arch (s63a/296!)
box(0.72, 1.88, 1.12, 4.66, 0.94, -3.55, mat(0xd8e0e4, { roughness: 0.35 }), { parent: extGrp });
plane(1.04, 1.72, makeVendingMat(), 5.04, 0.96, -3.55, 0, Math.PI / 2, extGrp);
addPuddle(7.6, 5.0, 4.2, 12.0, 255, 188, 104, 0.20, 0.01, extGrp);
addPuddle(9.4, -4.5, 2.8, 9.0, 255, 174, 88, 0.22, 0.01, extGrp);
// Waiting black sedan down the Ueno arch street (s63a/293!)
const sedanE = buildSedan(sedanEastGrp, { lightsOn: true, redTail: false });
sedanE.position.set(9.25, 0, -4.5);
sedanE.rotation.y = 0; // faces +z toward Jack
makeRain({ count: 520, x0: -20, x1: 14, y0: 0.2, y1: 10, z0: -22, z1: 16, opacity: 0.22, parent: extGrp });

// ---------------------------------------------------------------- Cast
const jackParlour = makeChar({ coat: 0x242a2e, shirt: 0xe2d8c4, pants: 0x161a1e, hair: 0x242628, h: 1.78, pose: 'walk' });
const jackAlley = makeChar({ coat: 0x242a2e, shirt: 0xe2d8c4, pants: 0x161a1e, hair: 0x242628, h: 1.78, pose: 'stand', headRy: -0.18 });
const jackStreet = makeChar({ coat: 0x242a2e, shirt: 0xe2d8c4, pants: 0x161a1e, hair: 0x242628, h: 1.78, pose: 'walk' });
// Flat manila envelope + SHIOHAMA cassette tape
const envProp = box(0.28, 0.34, 0.04, 0.06, 1.18, 0.14, 0xc89e64, { ry: 0.25, parent: jackStreet });
const tapeProp = box(0.14, 0.09, 0.025, 0.0, 1.24, 0.26, 0xe8e0c4, { rx: 0.42, parent: jackStreet });
// Two shrugging trenchcoat thugs on west cross-street (s63a/295!)
const thug1 = makeChar({ coat: 0x3a362e, shirt: 0xd0c8b8, pants: 0x181c20, hair: 0x1e2022, h: 1.76, pose: 'stand', armLRx: -0.95, armRRx: -0.95, headRy: 0.5 });
const thug2 = makeChar({ coat: 0x2c2a26, shirt: 0xd0c8b8, pants: 0x181c20, hair: 0x1e2022, h: 1.75, pose: 'stand', armLRx: -0.92, armRRx: -0.92, headRy: -0.4 });
thug1.userData.armL.rotation.z = 0.72; thug1.userData.armR.rotation.z = -0.72;
thug2.userData.armL.rotation.z = 0.68; thug2.userData.armR.rotation.z = -0.68;
castGrp.add(jackParlour, jackAlley, jackStreet, thug1, thug2);

// ---------------------------------------------------------------- Lighting
const hemi = new THREE.HemisphereLight(0x648090, 0x1c1412, 0.95); scene.add(hemi);
const ptP1 = new THREE.PointLight(0xff4e98, 9.5, 9.0, 1.4); ptP1.position.set(-2.2, 2.2, 0.0); scene.add(ptP1);
const ptP2 = new THREE.PointLight(0xffc662, 10.5, 9.5, 1.4); ptP2.position.set(0.6, 2.3, 0.0); scene.add(ptP2);
const ptP3 = new THREE.PointLight(0x52dcff, 8.5, 8.5, 1.4); ptP3.position.set(2.9, 2.1, 0.0); scene.add(ptP3);
const ptAlley = new THREE.PointLight(0xa4d8f0, 7.5, 10.0, 1.5); ptAlley.position.set(-7.6, 2.6, 0.0); scene.add(ptAlley);
const ptCross = new THREE.PointLight(0xffc272, 16.0, 18.0, 1.3); ptCross.position.set(-14.8, 4.6, 0.2); scene.add(ptCross);
const ptVend = new THREE.PointLight(0xd8f4ff, 9.0, 6.5, 1.5); ptVend.position.set(5.8, 1.4, -3.55); scene.add(ptVend);
const ptArch = new THREE.PointLight(0xffca7a, 18.0, 20.0, 1.25); ptArch.position.set(6.8, 3.8, 0.5); scene.add(ptArch);
const ptArch2 = new THREE.PointLight(0xffbe68, 16.0, 18.0, 1.25); ptArch2.position.set(7.2, 3.8, 8.2); scene.add(ptArch2);
const dir = new THREE.DirectionalLight(0x8cb4ca, 0.42); dir.position.set(14, 24, 18); scene.add(dir);

const CAMS = [
  { id: 'P1', name: 'Through the Parlour (s63a/294)', mm: 26, pos: [3.65, 1.50, 0.0], target: [-4.25, 1.36, 0.0], blk: 3, ext: false },
  { id: 'P2', name: 'AC Alley — They Give Up (s63a/295)', mm: 30, pos: [-4.85, 1.54, -0.18], target: [-15.8, 1.38, -0.05], blk: 4, ext: true },
  { id: 'P3', name: 'Fire Door & Green EXIT', mm: 28, pos: [-1.45, 1.45, 0.48], target: [-4.3, 1.48, -0.15], blk: 3, ext: false },
  { id: 'P4', name: 'Alley Reverse -> Fire Door', mm: 28, pos: [-10.8, 1.52, 0.22], target: [-4.1, 1.44, -0.08], blk: 4, ext: false },
  { id: 'P5', name: 'The Sedan Waits (s63a/293)', mm: 28, pos: [7.65, 1.56, 10.6], target: [6.05, 1.62, -6.5], blk: 2, ext: true },
  { id: 'P6', name: 'SHIOHAMA Cassette (s63a/296)', mm: 38, pos: [6.45, 1.44, -5.65], target: [5.25, 1.38, -3.45], blk: 5, ext: true },
];
const BLOCKS = [
  { name: 'Empty Set (Parlour + Alley)', jp: false, ja: false, js: false, thugs: false, sedan: false, door: false, env: false, tape: false },
  { name: 's63a/63a-00: Exits Kato Lockers', jp: false, ja: false, js: true, thugs: false, sedan: false, door: false, env: true, tape: false },
  { name: 's63a/293: The Sedan Waits', jp: false, ja: false, js: true, thugs: false, sedan: true, door: false, env: false, tape: false },
  { name: 's63a/294: Through the Parlour', jp: true, ja: false, js: false, thugs: false, sedan: true, door: false, env: false, tape: false },
  { name: 's63a/295: Alley — They Give Up', jp: false, ja: true, js: false, thugs: true, sedan: true, door: true, env: false, tape: false },
  { name: 's63a/296: SHIOHAMA Cassette', jp: false, ja: false, js: true, thugs: false, sedan: false, door: false, env: false, tape: true },
];

const state = { light: 'night', sedan: true, fireDoor: false, patrons: true };
function setLight(m = 'night') {
  state.light = m;
  const p = m === 'plan';
  hemi.intensity = p ? 3.2 : 0.95;
  ptP1.intensity = p ? 11 : 9.5; ptP2.intensity = p ? 12 : 10.5; ptP3.intensity = p ? 10 : 8.5;
  ptAlley.intensity = p ? 12 : 7.5; ptCross.intensity = p ? 18 : 16.0;
  scene.background.setHex(p ? 0x162024 : 0x091216);
}
function setState(p = {}) {
  Object.assign(state, p);
  sedanEastGrp.visible = !!state.sedan;
  sedanWestGrp.visible = !!state.sedan;
  fireDoorPivot.rotation.y = state.fireDoor ? 1.75 : 0;
  patronGrp.visible = !!state.patrons;
}
function applyVis({ showRoof = true, showExt = false, showSouth = true } = {}) {
  vaultGrp.visible = showRoof;
  extGrp.visible = showExt;
  alleySouthWall.visible = showSouth;
  coreGrp.visible = true;
  alleyGrp.visible = true;
}
function placeBlock(b) {
  jackParlour.visible = !!b.jp;
  jackParlour.position.set(0.35, 0, 0.0); jackParlour.rotation.y = -Math.PI / 2;
  jackAlley.visible = !!b.ja;
  jackAlley.position.set(-5.65, 0, -0.78); jackAlley.rotation.y = -Math.PI / 2 - 0.14;
  jackStreet.visible = !!b.js;
  if (b.tape) {
    jackStreet.position.set(5.55, 0, -3.55); jackStreet.rotation.y = Math.PI - 0.42;
  } else if (b.env) {
    jackStreet.position.set(4.85, 0, 9.65); jackStreet.rotation.y = 0.28;
  } else {
    jackStreet.position.set(5.15, 0, 5.85); jackStreet.rotation.y = 0.18;
  }
  envProp.visible = !!b.env; tapeProp.visible = !!b.tape;
  thug1.visible = !!b.thugs; thug2.visible = !!b.thugs;
  thug1.position.set(-14.2, 0, 1.45); thug1.rotation.y = -Math.PI / 2;
  thug2.position.set(-13.8, 0, 0.65); thug2.rotation.y = Math.PI / 2;
  setState({ sedan: b.sedan, fireDoor: b.door });
}
setLight('night'); placeBlock(BLOCKS[3]); applyVis({ showRoof: true, showExt: false });

let shot = 'plan', lastMeta = {};
function renderFrame(f = 0) {
  let active = cam;
  if (shot === 'plan') {
    aimOrtho(-4.2, -0.2, 9.2); active = ortho; placeBlock(BLOCKS[4]);
    jackParlour.visible = true; setState({ sedan: true, fireDoor: true });
    setLight('plan'); applyVis({ showRoof: false, showExt: false });
    const camOff = { P1: [24, -10], P2: [16, -22], P3: [0, 18], P4: [-18, -16] };
    lastMeta = {
      s0: proj(ortho, -12.0, 0, 4.8), s4: proj(ortho, -4.0, 0, 4.8), scaleM: 8,
      dims: [
        { a: proj(ortho, -12.6, 0, 2.5), b: proj(ortho, -4.2, 0, 2.5), txt: '8.40 m ALLEY', side: 'B', off: 26 },
        { a: proj(ortho, -4.2, 0, 2.5), b: proj(ortho, 4.2, 0, 2.5), txt: '8.40 m PARLOUR', side: 'B', off: 26 },
        { a: proj(ortho, 4.25, 0, -2.4), b: proj(ortho, 4.25, 0, 2.4), txt: '4.80 m', side: 'R', off: 26 },
      ],
      edgeCams: ['P5 / P6 -> E UENO ARCH STREET (s63a/293, 296)', 'S (-10 m) -> KATO LOCKERS (ueno.js)'],
      labels: [
        ['BLACK SEDAN', ...proj(ortho, -15.4, 0, -2.6)],
        ['2 MEN (SHRUG)', ...proj(ortho, -14.0, 0, 1.8)],
        ['AC-UNIT ALLEY', ...proj(ortho, -8.4, 0, 0.0)],
        ['FIRE DOOR + EXIT', ...proj(ortho, -4.2, 0, -2.0)],
        ['PACHINKO VAULT', ...proj(ortho, 0.0, 0, 0.0)],
        ['N MACHINES (x11)', ...proj(ortho, 0.0, 0, -2.1)],
        ['S MACHINES (x11)', ...proj(ortho, 0.0, 0, 2.1)],
        ['E STREET ENTRY', ...proj(ortho, 4.2, 0, 0.0)],
      ],
      cams: CAMS.slice(0, 4).map((c) => ({ id: c.id, p: proj(ortho, ...c.pos), t: proj(ortho, ...c.target), kind: c.ext ? 'ext' : 'main', off: camOff[c.id] })),
    };
  } else if (shot === 'over') {
    const OVS = [
      { pos: [6.8, 9.2, 9.6], target: [-3.2, 0.9, 0.0], mm: 26, blk: 3, roof: false, ext: false, south: false, cap: '1. SE Vault-Off Cutaway — Pachinko Hall & W AC Alley' },
      { pos: [-16.8, 6.2, 8.2], target: [-8.6, 1.2, -0.4], mm: 26, blk: 4, roof: true, ext: false, south: false, cap: '2. SW Alley Mouth (S Wall Cut) — 2 Men, Sedan & AC Units' },
    ];
    const o = OVS[f % OVS.length]; placeBlock(BLOCKS[o.blk]); setLight('night'); hemi.intensity = 1.65; applyVis({ showRoof: o.roof, showExt: o.ext, showSouth: o.south });
    setCam(o); lastMeta = { cap: o.cap };
  } else if (shot === 'views' || shot === 'stills') {
    const c = CAMS[f % CAMS.length];
    placeBlock(BLOCKS[shot === 'views' ? (c.ext ? c.blk : 0) : c.blk]);
    if (shot === 'views' && c.ext) { jackStreet.visible = false; jackAlley.visible = false; }
    setLight('night'); applyVis({ showRoof: true, showExt: !!c.ext });
    setCam(c); lastMeta = { id: c.id, name: c.name, mm: c.mm };
  }
  renderer.render(scene, active);
  return renderer.domElement.toDataURL('image/png');
}

window.GB = {
  ready: true, setShot: (s) => { shot = s; }, frame: renderFrame, meta: () => lastMeta,
  info: () => ({ w: W, h: H, cams: CAMS.length, blocks: BLOCKS.length, meshes: K.getMeshCount() }),
  _viewer: {
    THREE, scene, renderer, cam, ortho, CAMS, BLOCKS, state, applyVis, setState, placeBlock, setLight, lensFov, groups,
    title: 'Pachinko Parlour & AC Alley', sub: 's63a "Not another day" · Ueno Arch -> Alley · True N',
    lights: [['night', 'Night Rain'], ['plan', 'Plan']],
    toggles: [['sedan', 'Black Sedan'], ['fireDoor', 'Fire Door Open'], ['patrons', 'Seated Patrons']],
    ovs: [
      { label: 'Cutaway', pos: [6.8, 9.2, 9.6], target: [-3.2, 0.9, 0.0], mm: 26, vis: { showRoof: false, showExt: false }, lt: 'night', blk: 3 },
      { label: 'Alley W', pos: [-4.25, 1.56, -0.78], target: [-15.8, 1.38, 0.15], mm: 30, vis: { showRoof: true, showExt: true }, lt: 'night', blk: 4 },
      { label: 'E Street', pos: [8.45, 1.58, 13.6], target: [5.95, 1.68, -7.5], mm: 28, vis: { showRoof: true, showExt: true }, lt: 'night', blk: 2 },
    ],
  },
};
