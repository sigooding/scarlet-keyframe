// Grey-box set: Vera's Apartment (3F, Nobody's Witness).
// INT./EXT. VERA'S APARTMENT (s3, s4, s36, s52, s53 bathroom, s65, s76, s78 walkway, s79).
// Anchored on public/film/img/{s3/29-30, s4/33-42, s36/208, s52/218,541, s53/219, s65/232, s76/82, s78/88}.
//
// Units: metres, x = east, y = up, z = south (north = -z). Zero rotation in world.js,
// mounted on 3F (y = 5.80 m) at (-10.80, 5.80, -52.80) inside her 4-storey Showa block,
// squeezed between two newer buildings right in front of the E-W Chuo elevated line.
// Note on canon continuity: s3 script & s3/29 establish a 4-storey block with her lit window
// on the 3rd floor; s52/541 door still reads "502". Placed at 3F (y=5.80 m) matching s3.
//
// LAYOUT (reconciles s4/33, s36/208, s52/218 & 541, s53/219, s65/232, s76/82, s78/88):
//   - Main room: x = -2.20..+2.20 (4.4 m), z = -2.50..+2.10 (4.6 m), H = 2.48 m.
//     * North wall (z = -2.50): full-height double sliding aluminium glass door/window
//       (frosted lower half, rain-streaked clear upper half), sheer white & beige drapes,
//       opening onto a narrow north balcony (z = -3.35..-2.50) w/ laundry in the rain.
//     * West wall (screen LEFT facing N, s4/33 & s36/208): louvered walnut sideboard
//       (tapered-shade lamp, stereo/answerphone, framed family photo), white ceramic umbrella
//       stand w/ pale-blue umbrella (bone dry in s4; empty in s76), tufted grey-beige sofa-bed.
//     * Centre: pale woven rug + low wooden table (2 cream mugs: cold tea W, empty E; phone;
//       ashtray; zabuton cushion W).
//     * East wall (screen RIGHT facing N): boxy vintage CRT TV on metal stand w/ rabbit-ear
//       antennas (weather map / news / static / off), olive wooden armchair, grey steel front
//       entrance door (z = +0.35..+1.25) opening onto the EAST open-air walkway!
//   - SE Tiled Bathroom (s53/219): x = +0.20..+2.20, z = +2.10..+3.90 (white square tiles,
//     compact tub, toilet, bare warm sconce, frosted south window, mirror, pink-water basin).
//   - SW Wardrobe & Kitchenette (s65/232): x = -2.20..+0.20, z = +2.10..+3.90 (tall wardrobe,
//     cardboard box + wine-red silk dress, dressing mirror, mini-sink, kettle, rice cooker,
//     warm south end-wall 3F window matching s3/29).
//   - East open-air exterior walkway (s52/541, s78/88): x = +2.20..+3.45, z = -2.50..+3.90.
//
// Jobs (window.GB.setShot): 'plan' (0), 'over' (0-1), 'views' (0-7), 'stills' (0-7), 'block' (0-6).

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
scene.background = new THREE.Color(0x16222c);
const cam = new THREE.PerspectiveCamera(44, W / H, 0.08, 140);
const ortho = new THREE.OrthographicCamera(-5, 5, 5, -5, 0.2, 60);
const lensFov = (mm) => 2 * Math.atan(24 / (2 * mm)) * 180 / Math.PI;

let seed = 30479;
const rnd = () => { seed = (seed * 1664525 + 1013904223) >>> 0; return seed / 4294967296; };

const mats = {};
const mat = (hex, opts = {}) => {
  const k = hex + JSON.stringify(opts);
  return mats[k] || (mats[k] = new THREE.MeshLambertMaterial({ color: hex, ...opts }));
};
const glow = (hex, opts = {}) => new THREE.MeshBasicMaterial({ color: hex, ...opts });
const toMat = (m) => (typeof m === 'number' ? mat(m) : m);

function tex(w, h, draw, rx = 1, ry = 1) {
  const c = document.createElement('canvas'); c.width = w; c.height = h;
  draw(c.getContext('2d'), w, h);
  const t = new THREE.CanvasTexture(c);
  t.colorSpace = THREE.SRGBColorSpace;
  if (rx !== 1 || ry !== 1) { t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(rx, ry); }
  return t;
}
function box(w, h, d, x, y, z, m, { cast = false, recv = true, parent = scene, rx = 0, ry = 0, rz = 0 } = {}) {
  const o = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), toMat(m));
  o.position.set(x, y, z); o.rotation.order = 'YXZ'; o.rotation.set(rx, ry, rz);
  o.castShadow = cast; o.receiveShadow = recv; parent.add(o); return o;
}
function slab(x0, x1, y0, y1, z0, z1, m, opts = {}) {
  return box(x1 - x0, y1 - y0, z1 - z0, (x0 + x1) / 2, (y0 + y1) / 2, (z0 + z1) / 2, m, opts);
}
function plane(w, h, m, x, y, z, rx = 0, ry = 0, parent = scene) {
  const o = new THREE.Mesh(new THREE.PlaneGeometry(w, h), toMat(m));
  o.position.set(x, y, z); o.rotation.order = 'YXZ'; o.rotation.set(rx, ry, 0);
  o.receiveShadow = true; parent.add(o); return o;
}
function cyl(rt, rb, h, x, y, z, m, { seg = 10, parent = scene, rx = 0, ry = 0, rz = 0 } = {}) {
  const o = new THREE.Mesh(new THREE.CylinderGeometry(rt, rb, h, seg), toMat(m));
  o.position.set(x, y, z); o.rotation.order = 'YXZ'; o.rotation.set(rx, ry, rz);
  o.receiveShadow = true; parent.add(o); return o;
}

// ---------------------------------------------------------------- dimensions & groups
const X0 = -2.20, X1 = 2.20, Z_N = -2.50, Z_MID = 2.10, Z_S = 3.90, RH = 2.48, WT = 0.14;
const X_WALK = 3.45, Z_BALC = -3.35;

const coreGrp = new THREE.Group(); scene.add(coreGrp);
const northGrp = new THREE.Group(); scene.add(northGrp);
const southGrp = new THREE.Group(); scene.add(southGrp);
const westGrp = new THREE.Group(); scene.add(westGrp);
const eastGrp = new THREE.Group(); scene.add(eastGrp);
const roofGrp = new THREE.Group(); scene.add(roofGrp);
const extGrp = new THREE.Group(); scene.add(extGrp);
const castGrp = new THREE.Group(); scene.add(castGrp);
scene.userData.groups = { coreGrp, northGrp, southGrp, westGrp, eastGrp, roofGrp, extGrp, castGrp };

// ---------------------------------------------------------------- textures
const woodFloorMat = new THREE.MeshLambertMaterial({
  map: tex(256, 256, (g, w, h) => {
    g.fillStyle = '#3d2c20'; g.fillRect(0, 0, w, h);
    for (let x = 0; x < w; x += 24) {
      g.fillStyle = `rgb(${54 + Math.floor(rnd() * 20)}, ${38 + Math.floor(rnd() * 14)}, ${26 + Math.floor(rnd() * 10)})`;
      g.fillRect(x, 0, 22, h);
      g.fillStyle = 'rgba(18,12,8,0.55)'; g.fillRect(x + 22, 0, 2, h);
    }
  }, 3.5, 4.0),
});
const wallMat = new THREE.MeshLambertMaterial({
  map: tex(256, 256, (g, w, h) => {
    g.fillStyle = '#8b816d'; g.fillRect(0, 0, w, h);
    for (let i = 0; i < 320; i++) {
      g.fillStyle = rnd() > 0.5 ? 'rgba(60,52,40,0.08)' : 'rgba(218,208,184,0.07)';
      g.fillRect(rnd() * w, rnd() * h, 4 + rnd() * 18, 4 + rnd() * 16);
    }
  }, 3, 1.5),
});
const bathTileMat = new THREE.MeshLambertMaterial({
  map: tex(128, 128, (g, w, h) => {
    g.fillStyle = '#dadad0'; g.fillRect(0, 0, w, h);
    g.strokeStyle = '#7e827a'; g.lineWidth = 2;
    for (let i = 0; i < w; i += 32) {
      g.beginPath(); g.moveTo(i, 0); g.lineTo(i, h); g.stroke();
      g.beginPath(); g.moveTo(0, i); g.lineTo(w, i); g.stroke();
    }
  }, 4, 4),
});
const concMat = new THREE.MeshLambertMaterial({
  map: tex(256, 256, (g, w, h) => {
    g.fillStyle = '#4c565a'; g.fillRect(0, 0, w, h);
    for (let i = 0; i < 280; i++) {
      g.fillStyle = rnd() > 0.5 ? 'rgba(22,28,32,0.18)' : 'rgba(130,142,146,0.10)';
      g.fillRect(rnd() * w, rnd() * h, 2 + rnd() * 6, 12 + rnd() * 48); // vertical rain streaks!
    }
  }, 2, 2),
});
const curtainBeige = new THREE.MeshLambertMaterial({
  map: tex(128, 256, (g, w, h) => {
    g.fillStyle = '#8b7e62'; g.fillRect(0, 0, w, h);
    for (let x = 0; x < w; x += 12) {
      g.fillStyle = 'rgba(42,36,24,0.32)'; g.fillRect(x, 0, 5, h);
      g.fillStyle = 'rgba(210,196,162,0.16)'; g.fillRect(x + 6, 0, 4, h);
    }
  }, 1.5, 1),
});
const curtainSheer = new THREE.MeshLambertMaterial({ color: 0xd8dcd6, transparent: true, opacity: 0.42, side: THREE.DoubleSide });
const rainGlass = new THREE.MeshLambertMaterial({
  map: tex(128, 128, (g, w, h) => {
    g.fillStyle = 'rgba(102,130,148,0.45)'; g.fillRect(0, 0, w, h);
    g.fillStyle = 'rgba(210,232,244,0.35)';
    for (let i = 0; i < 160; i++) g.fillRect(rnd() * w, rnd() * h, 1.5, 3 + rnd() * 8);
  }),
  transparent: true, opacity: 0.58, side: THREE.DoubleSide,
});
const frostGlass = new THREE.MeshLambertMaterial({ color: 0x6f8592, transparent: true, opacity: 0.80, side: THREE.DoubleSide });
const photoMat = new THREE.MeshLambertMaterial({
  map: tex(96, 72, (g, w, h) => {
    g.fillStyle = '#a89070'; g.fillRect(0, 0, w, h);
    g.fillStyle = '#3b4a54'; g.fillRect(0, 0, w, 24); // warm vintage street & noodle shop
    g.fillStyle = '#d49a4c'; g.fillRect(28, 6, 40, 14);
    for (const [x, r, y] of [[48, 8, 36], [30, 5, 48], [66, 5, 48]]) {
      g.fillStyle = '#342c24'; g.fillRect(x - r, y + r - 2, r * 2, 22);
      g.fillStyle = '#e0be96'; g.beginPath(); g.arc(x, y, r, 0, Math.PI * 2); g.fill();
    }
    g.strokeStyle = '#d8dce0'; g.lineWidth = 4; g.strokeRect(2, 2, w - 4, h - 4);
  }),
});
const louverMat = new THREE.MeshLambertMaterial({
  map: tex(128, 128, (g, w, h) => {
    g.fillStyle = '#4e2c18'; g.fillRect(0, 0, w, h);
    for (let y = 0; y < h; y += 6) { g.fillStyle = '#2c160a'; g.fillRect(0, y, w, 2); }
  }, 2, 2),
});
function makeTV(mode) {
  return new THREE.MeshBasicMaterial({
    map: tex(192, 144, (g, w, h) => {
      g.fillStyle = mode === 'off' ? '#14181a' : '#8aa2b0'; g.fillRect(0, 0, w, h);
      if (mode === 'off') return;
      if (mode === 'static') {
        for (let i = 0; i < 1800; i++) {
          const v = 70 + Math.floor(rnd() * 140);
          g.fillStyle = `rgb(${v},${v + 4},${v + 8})`; g.fillRect(rnd() * w, rnd() * h, 3, 2);
        }
        return;
      }
      if (mode === 'weather') {
        // Japan weather map + presenter (exact match to s4/33!)
        g.fillStyle = '#708ea0'; g.fillRect(0, 0, w, h);
        g.fillStyle = '#9db4c0'; g.fillRect(92, 18, 86, 108);
        g.fillStyle = '#4b6656'; // Japan archipelago silhouette
        g.beginPath(); g.moveTo(154, 30); g.lineTo(166, 48); g.lineTo(148, 72); g.lineTo(126, 94); g.lineTo(106, 108); g.lineTo(102, 98); g.lineTo(122, 82); g.lineTo(140, 58); g.closePath(); g.fill();
        g.fillStyle = '#2c3d4a'; g.fillRect(28, 74, 48, 66);
        g.fillStyle = '#8fa4b0'; g.beginPath(); g.arc(52, 54, 14, 0, Math.PI * 2); g.fill();
      } else {
        g.fillStyle = '#4e687c'; g.fillRect(0, 0, w, h);
        g.fillStyle = '#1c242e'; g.fillRect(68, 76, 56, 62);
        g.fillStyle = '#d8e0e6'; g.fillRect(88, 76, 16, 26);
        g.fillStyle = '#c8a68a'; g.beginPath(); g.arc(96, 54, 14, 0, Math.PI * 2); g.fill();
        g.fillStyle = '#183c6c'; g.fillRect(10, 120, w - 20, 16);
      }
    }),
  });
}
const tvMats = { weather: makeTV('weather'), news: makeTV('news'), static: makeTV('static'), off: makeTV('off') };
const plaqueMat = new THREE.MeshLambertMaterial({
  map: tex(64, 32, (g, w, h) => {
    g.fillStyle = '#b4b8b4'; g.fillRect(0, 0, w, h);
    g.fillStyle = '#1a1e20'; g.font = 'bold 20px monospace'; g.textAlign = 'center'; g.textBaseline = 'middle';
    g.fillText('302', w / 2, h / 2 + 1);
  }),
});

// ---------------------------------------------------------------- FLOORS & STRUCTURE
plane(X1 - X0, Z_MID - Z_N, woodFloorMat, 0, 0, (Z_N + Z_MID) / 2, -Math.PI / 2, 0, coreGrp);
plane(2.4, Z_S - Z_MID, woodFloorMat, -1.0, 0, (Z_MID + Z_S) / 2, -Math.PI / 2, 0, coreGrp);
plane(2.0, Z_S - Z_MID, bathTileMat, 1.2, 0.004, (Z_MID + Z_S) / 2, -Math.PI / 2, 0, coreGrp);
slab(X0 - WT, X1 + WT, -0.10, -0.002, Z_N - WT, Z_S + WT, 0x2c3234, { parent: coreGrp });

// North wall (z = -2.50): wide double sliding aluminium glass balcony door x = -1.25..+1.25
slab(X0 - WT, -1.25, 0, RH, Z_N - WT, Z_N, wallMat, { parent: northGrp });
slab(1.25, X1 + WT, 0, RH, Z_N - WT, Z_N, wallMat, { parent: northGrp });
slab(-1.25, 1.25, 2.34, RH, Z_N - WT, Z_N, wallMat, { parent: northGrp });
// Aluminium frame + frosted lower panes + rain-streaked upper panes
const ALUM = 0x9aa09a;
for (const x of [-1.24, 0.0, 1.24]) box(0.055, 2.34, 0.06, x, 1.17, Z_N - 0.04, ALUM, { parent: northGrp });
for (const y of [0.03, 1.16, 2.32]) box(2.52, 0.055, 0.06, 0, y, Z_N - 0.04, ALUM, { parent: northGrp });
plane(2.42, 1.10, frostGlass, 0, 0.60, Z_N - 0.04, 0, 0, northGrp);
plane(2.42, 1.12, rainGlass, 0, 1.74, Z_N - 0.04, 0, 0, northGrp);
// Sheer white lace & pleated beige drapes flanking window
box(0.56, 2.38, 0.05, -1.22, 1.19, Z_N + 0.06, curtainBeige, { parent: northGrp });
box(0.56, 2.38, 0.05, 1.22, 1.19, Z_N + 0.06, curtainBeige, { parent: northGrp });
plane(0.46, 2.34, curtainSheer, -0.82, 1.19, Z_N + 0.03, 0, 0, northGrp);
plane(0.46, 2.34, curtainSheer, 0.82, 1.19, Z_N + 0.03, 0, 0, northGrp);
// Structural drop-beam across north & east ceiling edge (s36/208)
slab(X0, X1, RH - 0.24, RH, Z_N, Z_N + 0.26, 0x766e5e, { parent: roofGrp });
slab(X1 - 0.24, X1, RH - 0.24, RH, Z_N, Z_MID, 0x766e5e, { parent: roofGrp });

// West wall (x = -2.20)
slab(X0 - WT, X0, 0, RH, Z_N, Z_S, wallMat, { parent: westGrp });

// East wall (x = +2.20): front entrance door opening z = +0.35..+1.25
slab(X1, X1 + WT, 0, RH, Z_N, 0.35, wallMat, { parent: eastGrp });
slab(X1, X1 + WT, 0, RH, 1.25, Z_S, wallMat, { parent: eastGrp });
slab(X1, X1 + WT, 2.02, RH, 0.35, 1.25, wallMat, { parent: eastGrp });
// Bathroom east tiled inner liner
plane(Z_S - Z_MID, RH, bathTileMat, X1 - 0.01, RH / 2, (Z_MID + Z_S) / 2, 0, -Math.PI / 2, eastGrp);
// Grey steel entrance door (pivots inward at z = 0.35!)
const entryPivot = new THREE.Group(); entryPivot.position.set(X1 + 0.02, 0, 0.35); eastGrp.add(entryPivot);
box(0.05, 2.00, 0.88, 0, 1.00, 0.44, 0x525c62, { parent: entryPivot });
cyl(0.025, 0.025, 0.08, -0.05, 0.96, 0.78, 0xb8bcc0, { rz: Math.PI / 2, parent: entryPivot }); // knob
box(0.02, 0.06, 0.26, 0.03, 0.56, 0.44, 0x868c90, { parent: entryPivot }); // mail slot
plane(0.14, 0.07, plaqueMat, 0.032, 1.62, 0.44, 0, Math.PI / 2, entryPivot);
// Thin warm amber light crack around closed door (s76/82!)
const doorGlow = box(0.02, 2.02, 0.03, X1 - 0.01, 1.01, 1.24, glow(0xffb45c), { parent: eastGrp });

// South wall (z = +3.90): lit 3F window SW (s3/29) + frosted bath window SE (s53/219)
slab(X0 - WT, -1.55, 0, RH, Z_S, Z_S + WT, concMat, { parent: southGrp });
slab(-0.45, 0.72, 0, RH, Z_S, Z_S + WT, concMat, { parent: southGrp });
slab(1.68, X1 + WT, 0, RH, Z_S, Z_S + WT, concMat, { parent: southGrp });
slab(-1.55, -0.45, 0, 1.05, Z_S, Z_S + WT, concMat, { parent: southGrp });
slab(-1.55, -0.45, 2.18, RH, Z_S, Z_S + WT, concMat, { parent: southGrp });
slab(0.72, 1.68, 0, 1.15, Z_S, Z_S + WT, concMat, { parent: southGrp });
slab(0.72, 1.68, 2.25, RH, Z_S, Z_S + WT, concMat, { parent: southGrp });
// Warm amber glowing 3F south window pane (iconic single lit window in s3/29!)
const southLitWin = plane(1.06, 1.08, glow(0xffb24c), -1.00, 1.62, Z_S + 0.08, 0, 0, southGrp);
plane(0.92, 1.06, frostGlass, 1.20, 1.70, Z_S + 0.06, 0, 0, southGrp);
plane(2.0, RH, bathTileMat, 1.20, RH / 2, Z_S - 0.01, 0, Math.PI, southGrp);

// Interior bathroom partition (x = +0.20, z = +2.10..+3.90) & north bath wall (z = +2.10, x = +0.20..+2.20 w/ door)
slab(0.14, 0.24, 0, RH, Z_MID, Z_S, wallMat, { parent: coreGrp });
plane(Z_S - Z_MID, RH, bathTileMat, 0.245, RH / 2, (Z_MID + Z_S) / 2, 0, Math.PI / 2, coreGrp);
slab(0.20, 0.85, 0, RH, Z_MID - 0.06, Z_MID + 0.06, wallMat, { parent: coreGrp });
slab(1.60, X1, 0, RH, Z_MID - 0.06, Z_MID + 0.06, wallMat, { parent: coreGrp });
slab(0.85, 1.60, 2.00, RH, Z_MID - 0.06, Z_MID + 0.06, wallMat, { parent: coreGrp });
box(0.72, 1.98, 0.04, 1.22, 0.99, Z_MID, 0x3b2618, { parent: coreGrp }); // dark wood bath door

// ---------------------------------------------------------------- MAIN ROOM FURNITURE (exact s4/33!)
// 1. Louvered walnut sideboard (west wall near NW corner)
box(0.50, 0.82, 1.02, -1.92, 0.48, -1.86, 0x522e18, { cast: true, parent: coreGrp });
plane(0.92, 0.56, louverMat, -1.665, 0.56, -1.86, 0, Math.PI / 2, coreGrp);
for (const [lx, lz] of [[-2.10, -2.28], [-1.74, -2.28], [-2.10, -1.44], [-1.74, -1.44]]) {
  cyl(0.018, 0.012, 0.14, lx, 0.07, lz, 0x3a2010, { parent: coreGrp });
}
// Warm amber tapered-shade table lamp on sideboard
cyl(0.05, 0.08, 0.24, -1.92, 1.01, -2.14, 0x58321c, { parent: coreGrp });
const lampShade = cyl(0.11, 0.20, 0.24, -1.92, 1.24, -2.14, glow(0xc87434), { seg: 14, parent: coreGrp });
// Vintage black cassette deck / answerphone + red LED
box(0.28, 0.14, 0.34, -1.88, 0.96, -1.78, 0x1c1e20, { parent: coreGrp });
box(0.02, 0.02, 0.02, -1.73, 0.99, -1.72, glow(0xff3828), { parent: coreGrp });
// Silver-framed faded family photograph (father + Vera + Mara)
box(0.03, 0.17, 0.22, -1.84, 0.98, -1.48, 0xb8bcc0, { ry: -0.35, parent: coreGrp });
plane(0.20, 0.15, photoMat, -1.82, 0.98, -1.48, 0, Math.PI / 2 - 0.35, coreGrp);

// 2. White ceramic umbrella stand + bone-dry pale-blue umbrella!
cyl(0.10, 0.10, 0.44, -1.80, 0.22, -1.14, 0xb4b6aa, { seg: 14, parent: coreGrp });
const standUmb = new THREE.Group(); standUmb.position.set(-1.80, 0.44, -1.14); coreGrp.add(standUmb);
cyl(0.065, 0.035, 0.46, 0, 0.12, 0, 0x8cc8dc, { seg: 8, parent: standUmb });
cyl(0.014, 0.014, 0.22, 0.02, 0.42, 0.02, 0x6b3e1e, { seg: 6, rz: -0.18, parent: standUmb });
box(0.025, 0.025, 0.09, 0.04, 0.52, 0.06, 0x6b3e1e, { parent: standUmb });

// 3. Tufted grey-beige low sofa-bed along west wall (s36/208 & s76/82)
box(0.96, 0.14, 1.94, -1.68, 0.24, 0.55, 0x6c4c2c, { parent: coreGrp }); // wooden frame
box(0.94, 0.22, 1.90, -1.68, 0.42, 0.55, 0x949084, { cast: true, parent: coreGrp }); // mattress
box(0.18, 0.46, 1.88, -2.06, 0.72, 0.55, 0x868276, { rz: -0.12, parent: coreGrp }); // backrest cushion
box(0.36, 0.12, 0.52, -1.68, 0.56, -0.05, 0x323e4a, { parent: coreGrp }); // dark pillow
box(0.68, 0.10, 0.78, -1.66, 0.56, 0.98, 0x202a36, { ry: 0.15, parent: coreGrp }); // crumpled blanket

// 4. Pale woven rug + low wooden chabudai coffee table + 2 cream mugs + phone + zabuton
plane(1.88, 1.48, 0xa29c8a, -0.08, 0.005, -0.45, -Math.PI / 2, 0, coreGrp);
box(0.98, 0.04, 0.66, -0.08, 0.40, -0.45, 0x6c4628, { cast: true, parent: coreGrp });
for (const [lx, lz] of [[-0.48, -0.70], [0.32, -0.70], [-0.48, -0.20], [0.32, -0.20]]) {
  cyl(0.022, 0.014, 0.38, lx, 0.19, lz, 0x52341c, { parent: coreGrp });
}
// Two cream ceramic mugs (west = cold tea, east = empty & clean!)
cyl(0.048, 0.038, 0.085, -0.34, 0.46, -0.40, 0xd4ccb4, { seg: 12, parent: coreGrp });
cyl(0.040, 0.040, 0.01, -0.34, 0.495, -0.40, 0x4c2e16, { seg: 10, parent: coreGrp }); // cold tea
cyl(0.048, 0.038, 0.085, 0.18, 0.46, -0.40, 0xd4ccb4, { seg: 12, parent: coreGrp }); // empty
// Smartphone face-up + glass ashtray + zabuton cushion
box(0.075, 0.01, 0.145, -0.18, 0.425, -0.58, 0x161a20, { ry: 0.4, parent: coreGrp });
cyl(0.055, 0.05, 0.028, -0.06, 0.435, -0.44, 0xa8b4b8, { seg: 12, parent: coreGrp });
box(0.52, 0.07, 0.52, -0.82, 0.035, -0.45, 0x8e846c, { ry: 0.1, parent: coreGrp });
// Father's notebook & smoothed letter (s79)
const papersGrp = new THREE.Group(); papersGrp.position.set(-0.08, 0.425, -0.42); coreGrp.add(papersGrp);
box(0.22, 0.006, 0.16, 0, 0, 0.08, 0xe8e4d8, { ry: -0.12, parent: papersGrp });
box(0.18, 0.022, 0.12, 0.06, 0.008, -0.08, 0x2c3438, { ry: 0.25, parent: papersGrp });
papersGrp.visible = false;

// 5. Boxy vintage CRT TV + black metal stand + V-shaped rabbit-ear antennas (NE corner)
const tvGrp = new THREE.Group(); tvGrp.position.set(1.68, 0, -1.86); tvGrp.rotation.y = -0.32; coreGrp.add(tvGrp);
box(0.66, 0.03, 0.44, 0, 0.52, 0, 0x1c2024, { parent: tvGrp });
for (const [lx, lz] of [[-0.30, -0.18], [0.30, -0.18], [-0.30, 0.18], [0.30, 0.18]]) {
  cyl(0.014, 0.014, 0.52, lx, 0.26, lz, 0x1a1e22, { parent: tvGrp });
}
box(0.68, 0.50, 0.42, 0, 0.78, 0, 0x3b2a1e, { cast: true, parent: tvGrp }); // wood cabinet
const tvScreen = plane(0.46, 0.36, tvMats.weather, -0.06, 0.78, 0.214, 0, 0, tvGrp);
box(0.12, 0.36, 0.02, 0.24, 0.78, 0.21, 0x1c1e20, { parent: tvGrp }); // tuner panel
// Rabbit ears
cyl(0.045, 0.055, 0.06, 0.18, 1.06, 0.02, 0x16181a, { parent: tvGrp });
cyl(0.006, 0.008, 0.62, 0.02, 1.32, 0.02, 0x9aa0a4, { rz: 0.48, parent: tvGrp });
cyl(0.006, 0.008, 0.62, 0.34, 1.32, 0.02, 0x9aa0a4, { rz: -0.48, parent: tvGrp });

// Olive wooden armchair (east side near TV, s4/33 bottom-right)
box(0.64, 0.18, 0.64, 1.56, 0.34, -0.78, 0x5c6638, { ry: -0.42, parent: coreGrp });
box(0.64, 0.50, 0.14, 1.72, 0.62, -0.60, 0x5c6638, { ry: -0.42, parent: coreGrp });

// ---------------------------------------------------------------- SE BATHROOM (s53/219)
box(1.86, 0.52, 0.68, 1.20, 0.26, 3.52, 0xe2e4dc, { parent: coreGrp }); // compact tub
box(1.70, 0.04, 0.52, 1.20, 0.52, 3.52, 0xb8c4c0, { parent: coreGrp }); // inner basin
box(0.22, 0.08, 0.08, 0.38, 0.72, 3.48, 0xb4b8bc, { parent: coreGrp }); // chrome faucet
// Toilet (east tiled wall, facing west — Jack sits here!)
box(0.22, 0.46, 0.42, 2.02, 0.68, 2.66, 0xe6e8e2, { parent: coreGrp }); // cistern
cyl(0.18, 0.14, 0.40, 1.72, 0.20, 2.66, 0xe8eae4, { seg: 12, parent: coreGrp }); // bowl
// Warm bare Edison bulb sconce + mirror + pink-water enamel basin!
cyl(0.035, 0.035, 0.06, 2.06, 2.12, 3.05, glow(0xffd284), { seg: 10, parent: coreGrp });
box(0.03, 0.62, 0.44, 0.27, 1.56, 2.86, 0xaab8bc, { parent: coreGrp }); // mirror
const basinGrp = new THREE.Group(); basinGrp.position.set(1.12, 0.05, 2.66); coreGrp.add(basinGrp);
cyl(0.17, 0.13, 0.09, 0, 0, 0, 0xeceee8, { seg: 14, parent: basinGrp });
cyl(0.145, 0.145, 0.01, 0, 0.032, 0, 0xd87c86, { seg: 12, parent: basinGrp }); // pink bloody water!

// ---------------------------------------------------------------- SW WARDROBE & KITCHENETTE (s65/232)
box(0.62, 2.02, 1.18, -1.84, 1.01, 3.16, 0x3e2616, { cast: true, parent: coreGrp }); // wardrobe
box(0.46, 0.18, 0.36, -1.82, 2.11, 3.16, 0x9c7c50, { parent: coreGrp }); // cardboard box on top
// Wine-red silk dress hanging on front hook/door!
const dressMesh = box(0.05, 0.88, 0.34, -1.50, 1.24, 3.16, 0x721420, { parent: coreGrp });
box(0.03, 1.48, 0.46, 0.10, 0.78, 2.88, 0xa8b4b8, { rz: 0.06, parent: coreGrp }); // tall dressing mirror
// Compact kitchenette counter along south wall
box(1.18, 0.84, 0.56, -0.52, 0.42, 3.58, 0x4e4a40, { parent: coreGrp });
box(1.20, 0.04, 0.58, -0.52, 0.86, 3.58, 0x9ea4a4, { parent: coreGrp });
cyl(0.12, 0.12, 0.22, -0.18, 0.99, 3.56, 0xe2e4dc, { seg: 12, parent: coreGrp }); // white rice cooker
cyl(0.09, 0.10, 0.16, -0.68, 0.96, 3.54, 0xb8c0c4, { seg: 10, parent: coreGrp }); // kettle

// ---------------------------------------------------------------- EAST WALKWAY & NORTH BALCONY
// East open-air exterior walkway (x = +2.20..+3.45, z = -2.50..+3.90)
slab(X1, X_WALK, -0.10, 0.0, Z_N, Z_S, concMat, { parent: coreGrp });
slab(X_WALK - 0.10, X_WALK, 0, 0.20, Z_N, Z_S, 0x404a4e, { parent: coreGrp }); // low knee curb
box(0.05, 0.05, Z_S - Z_N, X_WALK - 0.05, 1.08, (Z_N + Z_S) / 2, 0x4c423a, { parent: coreGrp }); // rusty top rail
for (let z = Z_N; z <= Z_S; z += 0.26) box(0.02, 0.88, 0.02, X_WALK - 0.05, 0.64, z, 0x4a4642, { parent: coreGrp });
for (const z of [-2.4, -0.3, 1.8, 3.8]) box(0.08, RH, 0.08, X_WALK - 0.05, RH / 2, z, 0x5c5852, { parent: coreGrp });
box(0.08, 0.08, 0.56, X1 + 0.18, 2.18, 0.10, glow(0xd8f0ea), { parent: coreGrp }); // walkway fluorescent bulkhead
box(0.42, 0.015, 0.68, X1 + 0.42, 0.008, 0.80, 0x6b4e34, { parent: coreGrp }); // coir doormat
cyl(0.06, 0.06, RH + 0.1, X1 + 0.10, RH / 2, Z_S + 0.10, 0x9ca6aa, { seg: 8, parent: coreGrp }); // silver drainpipe
// North narrow balcony (z = -3.35..-2.50) + wet laundry in the rain!
slab(X0, X1, -0.10, 0.0, Z_BALC, Z_N, concMat, { parent: coreGrp });
box(X1 - X0, 0.05, 0.05, 0, 1.02, Z_BALC + 0.04, 0x3a4044, { parent: coreGrp });
for (let x = X0; x <= X1; x += 0.28) box(0.02, 1.02, 0.02, x, 0.51, Z_BALC + 0.04, 0x3e4448, { parent: coreGrp });
box(0.72, 0.54, 0.28, 1.48, 0.27, Z_BALC + 0.24, 0x8a9290, { parent: coreGrp }); // AC condenser
cyl(0.015, 0.015, 2.2, -0.35, 1.72, Z_BALC + 0.36, 0x8c9498, { rz: Math.PI / 2, parent: coreGrp });
for (const [x, col] of [[-0.95, 0x9ca8b0], [-0.45, 0x485666], [0.05, 0xb8b6aa]]) {
  box(0.38, 0.62, 0.04, x, 1.38, Z_BALC + 0.36, col, { parent: coreGrp }); // damp shirts hanging!
}

// Ceiling slab & roof (toggleable)
plane(X1 - X0, Z_S - Z_N, 0x7c7464, 0, RH, (Z_N + Z_S) / 2, Math.PI / 2, 0, roofGrp);
slab(X1, X_WALK, RH - 0.06, RH + 0.04, Z_N, Z_S, concMat, { parent: roofGrp });

// ---------------------------------------------------------------- STANDALONE EXTERIOR (s3/29, hidden in world.js)
{
  slab(-18, 18, -6.2, -5.8, -14, 18, 0x121a20, { parent: extGrp });
  slab(X0 - WT, X1 + WT, -5.8, -0.1, Z_N - WT, Z_S + WT, concMat, { parent: extGrp }); // 1F-2F
  slab(X0 - WT, X1 + WT, RH, RH + 2.8, Z_N - WT, Z_S + WT, concMat, { parent: extGrp }); // 4F
  // Black external steel dog-leg staircase on west flank (x = -3.6..-2.2)
  for (let fl = 0; fl < 3; fl++) {
    const y0 = -5.8 + fl * 2.8;
    slab(-3.6, X0 - WT, y0 + 1.3, y0 + 1.4, -0.8, 0.8, 0x20262a, { parent: extGrp });
    for (let s = 0; s < 6; s++) box(0.65, 0.06, 0.28, -2.6, y0 + s * 0.22, 3.0 - s * 0.4, 0x20262a, { parent: extGrp });
  }
  for (const x of [-3.55, -2.35]) box(0.08, 11.2, 0.08, x, -0.2, 3.6, 0x1c2226, { parent: extGrp });
  // Two newer taller beige-tiled flanking apartment blocks (s3/29!)
  slab(-10.5, -5.0, -5.8, 8.2, -3.5, 4.2, 0x5c5850, { parent: extGrp });
  slab(5.2, 11.0, -5.8, 7.6, -3.5, 4.2, 0x5c5850, { parent: extGrp });
  // Elevated Chuo viaduct behind (z = -9.5)
  slab(-18, 18, -1.2, 0.4, -12.0, -6.5, 0x283238, { parent: extGrp });
}

// ---------------------------------------------------------------- CAST FIGURES
function makeFig({ h = 1.70, coat = 0xe4dcc6, hair = 0xd6ba82, skin = 0xdec0a4, trousers = 0x181c22, pose = 'stand' } = {}) {
  const g = new THREE.Group();
  const isSit = pose === 'sit', isFloor = pose === 'floor', isKneel = pose === 'kneel';
  const yOff = isFloor ? -0.62 : isKneel ? -0.36 : isSit ? -0.26 : 0;
  if (!isFloor && !isSit && !isKneel) {
    cyl(0.06, 0.05, 0.78, -0.09, 0.39, 0, trousers, { parent: g });
    cyl(0.06, 0.05, 0.78, 0.09, 0.39, 0, trousers, { parent: g });
  } else {
    box(0.32, 0.16, 0.46, 0, (isFloor ? 0.12 : isKneel ? 0.24 : 0.48), 0.14, trousers, { parent: g });
  }
  const ty = 1.06 + yOff, th = 0.62;
  const torso = box(0.36, th, 0.20, 0, ty, 0, coat, { cast: true, parent: g });
  const topY = ty + th / 2;
  cyl(0.045, 0.05, 0.11, 0, topY + 0.045, 0, skin, { seg: 8, parent: g }); // neck
  const armL = cyl(0.045, 0.038, 0.48, -0.22, topY - 0.24, 0.04, coat, { parent: g });
  const armR = cyl(0.045, 0.038, 0.48, 0.22, topY - 0.24, 0.04, coat, { parent: g });
  const hy = topY + 0.155;
  const head = new THREE.Mesh(new THREE.SphereGeometry(0.11, 12, 10), mat(skin));
  head.position.set(0, hy, 0); g.add(head);
  const hairM = new THREE.Mesh(new THREE.SphereGeometry(0.118, 12, 10, 0, Math.PI * 2, 0, Math.PI * 0.64), mat(hair));
  hairM.position.set(0, hy + 0.015, -0.015); g.add(hairM);
  if (hair === 0xd6ba82) box(0.23, 0.22, 0.15, 0, hy - 0.09, -0.05, hair, { parent: g });
  g.userData = { torso, armL, armR, head };
  castGrp.add(g);
  return g;
}
const veraStand = makeFig({});
const veraSit = makeFig({ pose: 'floor' });
const veraRed = makeFig({ coat: 0x761422, trousers: 0x761422, pose: 'floor' });
const veraKneel = makeFig({ pose: 'kneel' });
const jackStand = makeFig({ h: 1.80, coat: 0x181c20, hair: 0x262422, trousers: 0x121418 });
const jackSit = makeFig({ h: 1.80, coat: 0x2a3438, hair: 0x262422, trousers: 0x121418, pose: 'sit' });

// ---------------------------------------------------------------- LIGHTING
const hemi = new THREE.HemisphereLight(0x88a4b8, 0x2a241c, 0.72); scene.add(hemi);
const dir = new THREE.DirectionalLight(0xaec6d8, 0.55); dir.position.set(-4, 10, 12); scene.add(dir);
const ptLamp = new THREE.PointLight(0xffb45c, 2.4, 7.5, 1.7); ptLamp.position.set(-1.65, 1.28, -2.02); scene.add(ptLamp);
const ptWin = new THREE.PointLight(0x88aec6, 1.3, 8.0, 1.6); ptWin.position.set(0.0, 1.45, -1.90); scene.add(ptWin);
const ptBath = new THREE.PointLight(0xffce84, 1.6, 5.0, 1.8); ptBath.position.set(1.35, 1.95, 2.95); scene.add(ptBath);
const ptWalk = new THREE.PointLight(0xc4e6de, 1.2, 5.5, 1.7); ptWalk.position.set(2.65, 2.05, 0.45); scene.add(ptWalk);

// ---------------------------------------------------------------- CAMERAS & BLOCKING
const CAMS = [
  { id: 'V1', name: 'Main Room Master (s4/33)', pos: [-0.05, 1.06, 1.55], target: [-0.05, 1.02, -2.40], mm: 28 },
  { id: 'V2', name: 'Bed & Phone Call (s36/76)', pos: [0.55, 0.88, 1.92], target: [-0.65, 0.90, -2.00], mm: 26 },
  { id: 'V3', name: 'Entry Door Open (s52/218)', pos: [-1.10, 1.24, 0.80], target: [2.60, 1.15, 0.80], mm: 28 },
  { id: 'V4', name: 'Walkway Knock (s52/541)', pos: [2.90, 1.38, -1.65], target: [2.35, 1.24, 1.20], mm: 30 },
  { id: 'V5', name: 'Bathroom Pink Water (s53/219)', pos: [1.18, 1.02, 1.52], target: [1.22, 0.72, 3.30], mm: 20 },
  { id: 'V6', name: 'Wardrobe & Red Dress (s65)', pos: [-0.08, 1.24, 2.25], target: [-1.65, 1.18, 3.25], mm: 26 },
  { id: 'V7', name: 'Exterior 4F Block (s3/29)', pos: [-0.20, 0.40, 17.5], target: [-0.20, -0.40, 1.0], mm: 28 },
  { id: 'V8', name: 'SW Cutaway Overview', pos: [-5.40, 6.20, 6.80], target: [0.10, 0.85, 0.50], mm: 32 },
];

const BLOCKS = [
  { id: 'vera-empty', name: 'Empty Set', light: 'dusk', tv: 'weather', umb: true, dress: true, papers: false, door: 0, show: [] },
  { id: 's4-tea', name: 's4: Cold Tea & Phone', light: 'dusk', tv: 'weather', umb: true, dress: true, papers: false, door: 0, show: [[veraSit, -0.82, 0, -0.45, Math.PI / 2]] },
  { id: 's36-call', name: 's36: Night Phone Call', light: 'night', tv: 'off', umb: false, dress: true, papers: false, door: 0, show: [[veraSit, -1.04, 0, 0.62, Math.PI / 2]] },
  { id: 's52-door', name: 's52: Pulls Jack In', light: 'dawn', tv: 'off', umb: false, dress: true, papers: false, door: -1.45, show: [[veraStand, 1.80, 0, 0.62, -Math.PI / 2], [jackStand, 2.38, 0, 0.98, -Math.PI / 2]] },
  { id: 's53-bath', name: 's53: Pink Water', light: 'dawn', tv: 'off', umb: false, dress: true, papers: false, door: 0, show: [[jackSit, 1.66, 0, 2.66, -Math.PI / 2], [veraKneel, 0.86, 0, 2.66, Math.PI / 2]] },
  { id: 's65-dress', name: 's65: Wine-Red Dress', light: 'dusk', tv: 'off', umb: false, dress: true, papers: false, door: 0, show: [[veraStand, -1.02, 0, 3.55, Math.PI * 0.85]] },
  { id: 's76-floor', name: 's76: Red Dress Floor', light: 'night', tv: 'off', umb: false, dress: false, papers: false, door: 0, show: [[veraRed, -1.02, 0, 0.58, Math.PI * 0.42]] },
];

const allFigs = [veraStand, veraSit, veraRed, veraKneel, jackStand, jackSit];
const state = { light: 'dusk', tv: 'weather', umb: true, dress: true, door: 0 };

function applyVis({ showRoof = true, showNorth = true, showSouth = true, showWest = true, showEast = true, showExt = true } = {}) {
  roofGrp.visible = showRoof; northGrp.visible = showNorth; southGrp.visible = showSouth;
  westGrp.visible = showWest; eastGrp.visible = showEast; extGrp.visible = showExt;
}
function setState({ tv, umb, dress, papers, door } = {}) {
  if (tv && tvMats[tv]) { state.tv = tv; tvScreen.material = tvMats[tv]; }
  if (typeof umb === 'boolean') { state.umb = umb; standUmb.visible = umb; }
  if (typeof dress === 'boolean') { state.dress = dress; dressMesh.visible = dress; }
  if (typeof papers === 'boolean') papersGrp.visible = papers;
  if (typeof door === 'number') { state.door = door; entryPivot.rotation.y = door; doorGlow.visible = Math.abs(door) < 0.05 && state.light === 'night'; }
}
function setLight(mode) {
  state.light = mode;
  const isPlan = mode === 'plan', isNight = mode === 'night', isDawn = mode === 'dawn';
  scene.background.setHex(isPlan ? 0x1b2228 : isNight ? 0x0a1016 : isDawn ? 0x2a3846 : 0x1c2a34);
  hemi.intensity = isPlan ? 2.1 : isNight ? 0.28 : isDawn ? 0.88 : 0.72;
  dir.intensity = isPlan ? 1.0 : isNight ? 0.16 : isDawn ? 0.58 : 0.45;
  ptLamp.intensity = isPlan ? 0.6 : isNight ? 0.55 : isDawn ? 1.0 : 2.6;
  ptWin.intensity = isPlan ? 0.4 : isNight ? 0.85 : isDawn ? 1.6 : 1.3;
  ptBath.intensity = isPlan ? 0.4 : 1.6;
  lampShade.material.color.setHex(isNight ? 0x483020 : 0xd8823c);
  southLitWin.material.color.setHex(isNight ? 0x4c4034 : 0xffb24c);
  doorGlow.visible = state.door < 0.05 && isNight;
}
function placeBlock(b) {
  allFigs.forEach((f) => { f.visible = false; });
  for (const [f, x, y, z, ry] of b.show) { f.visible = true; f.position.set(x, y, z); f.rotation.y = ry; }
  setLight(b.light);
  setState({ tv: b.tv, umb: b.umb, dress: b.dress, papers: b.papers, door: b.door });
}
placeBlock(BLOCKS[1]);

// ---------------------------------------------------------------- render.cjs driver
function aim(p, t, mm = 32) {
  cam.fov = lensFov(mm); cam.aspect = W / H; cam.updateProjectionMatrix();
  cam.position.set(...p); cam.up.set(0, 1, 0); cam.lookAt(...t);
}
function proj(p, c) {
  const v = new THREE.Vector3(...p).project(c);
  return [(v.x + 1) * W / 2, (1 - v.y) * H / 2];
}
let curShot = 'views', lastMeta = {};
function frame(f = 0) {
  if (curShot === 'plan') {
    placeBlock(BLOCKS[1]); setLight('plan');
    applyVis({ showRoof: false, showNorth: true, showSouth: true, showWest: true, showEast: true, showExt: false });
    const crop = [-3.2, 4.4, -4.1, 4.8];
    const cx = (crop[0] + crop[1]) / 2, cz = (crop[2] + crop[3]) / 2;
    const cw = crop[1] - crop[0], ch = crop[3] - crop[2], asp = W / H;
    let hw = cw / 2, hh = ch / 2; if (cw / ch > asp) hh = hw / asp; else hw = hh * asp;
    ortho.left = -hw; ortho.right = hw; ortho.top = hh; ortho.bottom = -hh; ortho.updateProjectionMatrix();
    ortho.position.set(cx, 20, cz); ortho.up.set(0, 0, -1); ortho.lookAt(cx, 0, cz);
    renderer.render(scene, ortho);
    const a = proj([0, 0, 0], ortho), b = proj([1, 0, 0], ortho);
    lastMeta = {
      w: W, h: H, pxPerM: Math.hypot(b[0] - a[0], b[1] - a[1]),
      cams: CAMS.map((c) => ({ id: c.id, name: c.name, p: proj(c.pos, ortho), t: proj(c.target, ortho) })),
      labels: [
        ['BALCONY + LAUNDRY', [0, 0, -2.95]], ['SLIDING GLASS', [0, 0, -2.42]], ['SIDEBOARD + PHOTO', [-1.8, 0, -1.86]],
        ['BLUE UMBRELLA', [-1.75, 0, -1.14]], ['SOFA-BED', [-1.55, 0, 0.55]], ['LOW TABLE (2 MUGS)', [-0.08, 0, -0.45]],
        ['CRT TV', [1.55, 0, -1.86]], ['ENTRY DOOR 302', [2.2, 0, 0.80]], ['EAST WALKWAY', [2.85, 0, -0.50]],
        ['BATHROOM (s53)', [1.20, 0, 3.00]], ['WARDROBE + DRESS', [-1.45, 0, 3.05]], ['KITCHENETTE', [-0.45, 0, 3.60]],
      ].map(([txt, pt]) => ({ txt, p: proj(pt, ortho) })),
    };
  } else if (curShot === 'over') {
    placeBlock(BLOCKS[f === 0 ? 1 : 0]); setLight('dusk');
    applyVis({ showRoof: false, showNorth: true, showSouth: f === 1, showWest: false, showEast: true, showExt: false });
    aim(f === 0 ? [-5.6, 6.2, 6.8] : [-5.4, 5.8, -5.8], [0.1, 0.8, 0.5], 32);
    renderer.render(scene, cam);
    lastMeta = { title: f === 0 ? 'SW Cutaway (s4 Dusk)' : 'NW Cutaway (Empty)' };
  } else if (curShot === 'views' || curShot === 'stills') {
    const c = CAMS[f % CAMS.length];
    const blkIdx = curShot === 'stills' ? 0 : { V1: 1, V2: 2, V3: 3, V4: 3, V5: 4, V6: 5, V7: 0, V8: 1 }[c.id] ?? 1;
    placeBlock(BLOCKS[blkIdx]);
    if (c.id === 'V4') { setState({ door: 0 }); jackStand.position.set(2.74, 0, 1.05); veraStand.visible = false; }
    if (c.id === 'V7') { setLight('dawn'); southLitWin.material.color.setHex(0xffb852); scene.background.setHex(0x3a5264); }
    const isCut = c.id === 'V8', isExt = c.id === 'V7', isBath = c.id === 'V5';
    applyVis({ showRoof: !isCut, showNorth: true, showSouth: !isCut, showWest: !isCut, showEast: true, showExt: isExt });
    if (isBath) coreGrp.children.forEach((o) => { if (o.geometry?.parameters?.depth === 0.04) o.visible = false; });
    aim(c.pos, c.target, c.mm);
    renderer.render(scene, cam);
    if (isBath) coreGrp.children.forEach((o) => { if (o.geometry?.parameters?.depth === 0.04) o.visible = true; });
    lastMeta = { id: c.id, name: c.name, mm: c.mm };
  } else if (curShot === 'block') {
    const b = BLOCKS[f % BLOCKS.length];
    placeBlock(b);
    applyVis({ showRoof: false, showNorth: true, showSouth: false, showWest: false, showEast: true, showExt: false });
    aim([-4.6, 4.8, 5.4], [0.0, 0.8, 0.6], 34);
    renderer.render(scene, cam);
    lastMeta = { id: b.id, name: b.name };
  }
  return renderer.domElement.toDataURL('image/png');
}

window.GB = {
  ready: true,
  setShot: (s) => { curShot = s; },
  frame,
  meta: () => lastMeta,
  info: () => ({ w: W, h: H, cams: CAMS.length, blocks: BLOCKS.length }),
  _viewer: { THREE, scene, renderer, cam, ortho, CAMS, BLOCKS, state, applyVis, setState, placeBlock, setLight, lensFov },
};
