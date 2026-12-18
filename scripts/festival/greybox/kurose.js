// Chairman Kurose's 40th-Floor Penthouse Office — Kurose Development HQ (s51, s83)
// Matched to public/film/img/s83/{109,110,112,113,114,317,515}-*.jpg,
// retakes_2026_10_20/{310,311}-*.jpg, and style-sheets/kurose-plaza-model.jpg.
//
// True compass: North = -z, East = +x, South = +z, West = -x (zero rotation).
// Interior: 11.00 x 8.80 m (x = -5.50..+5.50, z = -4.40..+4.40), H = 3.40 m.
// Glass curtain walls on THREE sides (East, South, West); solid dark-walnut
// entry wall on North (z = -4.40) with double doors at x = +2.20 so Vera passes
// the scale model on her way out (s83/113), while Tokyo Tower lies due south.
// Mounted inside world.js atop the Kurose Development glass highrise at
// (30.0, 26.0, -88.0) (compressed 40F elevation for readable world overview).

import * as THREE from 'three';

const params = new URLSearchParams(location.search);
const W = +(params.get('w') || 1280), H = +(params.get('h') || 720);
const X0 = -5.50, X1 = 5.50, Z0 = -4.40, Z1 = 4.40, RH = 3.40, WT = 0.16;

const renderer = new THREE.WebGLRenderer({ antialias: true, preserveDrawingBuffer: true });
renderer.setSize(W, H);
renderer.setPixelRatio(1);
renderer.toneMapping = THREE.ACESFilmicToneMapping;
renderer.toneMappingExposure = 1.08;
renderer.outputColorSpace = THREE.SRGBColorSpace;
document.body.appendChild(renderer.domElement);

const scene = new THREE.Scene();
scene.background = new THREE.Color(0x9cb0ba);

const lensFov = (mm) => 2 * Math.atan(24 / (2 * mm)) * 180 / Math.PI;
const cam = new THREE.PerspectiveCamera(lensFov(28), W / H, 0.1, 220);
const ortho = new THREE.OrthographicCamera(-7, 7, 5, -5, 0.1, 60);

// ---------------------------------------------------------------- materials & helpers
const mats = {};
const mat = (hex, opts = {}) => {
  const k = hex + JSON.stringify(opts);
  return mats[k] || (mats[k] = new THREE.MeshLambertMaterial({ color: hex, ...opts }));
};
const glow = (hex, opts = {}) => new THREE.MeshBasicMaterial({ color: hex, ...opts });

function tex(w, h, fn, rx = 1, ry = 1) {
  const c = document.createElement('canvas'); c.width = w; c.height = h;
  fn(c.getContext('2d'), w, h);
  const t = new THREE.CanvasTexture(c);
  t.colorSpace = THREE.SRGBColorSpace;
  t.wrapS = t.wrapT = THREE.RepeatWrapping;
  t.repeat.set(rx, ry);
  return t;
}

const carpetMat = new THREE.MeshLambertMaterial({
  map: tex(256, 256, (g, w, h) => {
    g.fillStyle = '#c8c4b8'; g.fillRect(0, 0, w, h);
    let s = 41;
    const r = () => ((s = (s * 16807) % 2147483647) - 1) / 2147483646;
    for (let i = 0; i < 6500; i++) {
      const v = 182 + Math.floor(r() * 30);
      g.fillStyle = `rgb(${v},${v - 3},${v - 11})`;
      g.fillRect(r() * w, r() * h, 2 + r() * 3, 2);
    }
    // Subtle plush carpet pile shading
    g.fillStyle = 'rgba(130,126,114,0.06)';
    for (let y = 0; y < h; y += 28) g.fillRect(0, y, w, 10);
  }, 5, 4),
});

const walnutMat = new THREE.MeshLambertMaterial({
  map: tex(256, 256, (g, w, h) => {
    g.fillStyle = '#332218'; g.fillRect(0, 0, w, h);
    for (let x = 0; x < w; x += 2) {
      const d = Math.sin(x * 0.24) * 7 + ((x * 13) % 9);
      g.fillStyle = `rgb(${46 + d},${30 + d * 0.7},${21 + d * 0.5})`;
      g.fillRect(x, 0, 2, h);
    }
    g.fillStyle = 'rgba(12,7,4,0.28)';
    for (let x = 0; x < w; x += 64) g.fillRect(x, 0, 2, h);
  }, 4, 1),
});

const deskTopMat = new THREE.MeshPhongMaterial({
  color: 0x4a3020, specular: 0x7c8e98, shininess: 38,
});
const deskGlassMat = new THREE.MeshPhongMaterial({
  color: 0x5c727c, specular: 0xcce4ee, shininess: 80, transparent: true, opacity: 0.08, depthWrite: false,
});
const stonePlinthMat = new THREE.MeshLambertMaterial({
  map: tex(128, 128, (g, w, h) => {
    g.fillStyle = '#a8a296'; g.fillRect(0, 0, w, h);
    g.fillStyle = 'rgba(80,76,68,0.08)';
    for (let i = 0; i < 420; i++) g.fillRect((i * 37) % w, (i * 53) % h, 5, 2);
  }, 2, 1),
});
const leatherMat = new THREE.MeshPhongMaterial({ color: 0x4b3122, specular: 0x705646, shininess: 22 });
const mullionMat = mat(0x2c3338);
const curtainGlassMat = new THREE.MeshBasicMaterial({
  color: 0xaec4cf, transparent: true, opacity: 0.14, depthWrite: false, side: THREE.DoubleSide,
});
const vitrineGlassMat = new THREE.MeshBasicMaterial({
  color: 0x9ec8c8, transparent: true, opacity: 0.17, depthWrite: false, side: THREE.DoubleSide,
});

const artMat = new THREE.MeshLambertMaterial({
  map: tex(256, 128, (g, w, h) => {
    g.fillStyle = '#d8d4ca'; g.fillRect(0, 0, w, h);
    g.fillStyle = 'rgba(38,44,48,0.72)';
    g.beginPath(); g.moveTo(0, 96); g.quadraticCurveTo(68, 42, 140, 74);
    g.quadraticCurveTo(200, 92, 256, 52); g.lineTo(256, 128); g.lineTo(0, 128); g.fill();
    g.fillStyle = 'rgba(72,80,84,0.36)';
    g.beginPath(); g.moveTo(0, 110); g.quadraticCurveTo(100, 62, 190, 94);
    g.lineTo(256, 82); g.lineTo(256, 128); g.lineTo(0, 128); g.fill();
  }),
});

const box = (w, h, d, x, y, z, m, { parent = scene, rx = 0, ry = 0, rz = 0 } = {}) => {
  const o = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), typeof m === 'number' ? mat(m) : m);
  o.position.set(x, y, z); o.rotation.set(rx, ry, rz); parent.add(o); return o;
};
const cyl = (rt, rb, h, x, y, z, m, { parent = scene, seg = 12, rx = 0, ry = 0, rz = 0 } = {}) => {
  const o = new THREE.Mesh(new THREE.CylinderGeometry(rt, rb, h, seg), typeof m === 'number' ? mat(m) : m);
  o.position.set(x, y, z); o.rotation.set(rx, ry, rz); parent.add(o); return o;
};
const slab = (x0, x1, y0, y1, z0, z1, m, opts = {}) =>
  box(x1 - x0, y1 - y0, z1 - z0, (x0 + x1) / 2, (y0 + y1) / 2, (z0 + z1) / 2, m, opts);
const plane = (w, h, m, x, y, z, rx = 0, ry = 0, parent = scene) => {
  const o = new THREE.Mesh(new THREE.PlaneGeometry(w, h), typeof m === 'number' ? mat(m, { side: THREE.DoubleSide }) : m);
  o.position.set(x, y, z); o.rotation.set(rx, ry, 0); parent.add(o); return o;
};

// ---------------------------------------------------------------- groups (world.js compatible!)
const coreGrp = new THREE.Group();
const northGrp = new THREE.Group();
const southGrp = new THREE.Group();
const westGrp = new THREE.Group();
const eastGrp = new THREE.Group();
const roofGrp = new THREE.Group();
const extGrp = new THREE.Group();
const castGrp = new THREE.Group();
scene.add(coreGrp, northGrp, southGrp, westGrp, eastGrp, roofGrp, extGrp, castGrp);
scene.userData.groups = { coreGrp, northGrp, southGrp, westGrp, eastGrp, roofGrp, extGrp, castGrp };

// ---------------------------------------------------------------- 1. Floor, ceiling & 3-sided glass curtain wall
slab(X0 - WT, X1 + WT, -0.14, 0.0, Z0 - WT, Z1 + WT, [mat(0x283036), mat(0x283036), carpetMat, mat(0x20262c), mat(0x283036), mat(0x283036)], { parent: coreGrp });

// Helper for sleek curtain wall along X or Z
function buildCurtainX(z, grp) {
  slab(X0, X1, 0, 0.24, z - 0.09, z + 0.09, mullionMat, { parent: grp }); // low sill
  slab(X0, X1, RH - 0.14, RH, z - 0.09, z + 0.09, mullionMat, { parent: grp }); // transom header
  const xs = [-5.46, -3.62, -1.80, 0.0, 1.80, 3.62, 5.46];
  for (const x of xs) box(0.11, RH, 0.18, x, RH / 2, z, mullionMat, { parent: grp });
  box(X1 - X0, RH - 0.38, 0.02, 0, 0.24 + (RH - 0.38) / 2, z, curtainGlassMat, { parent: grp });
}
function buildCurtainZ(x, grp) {
  slab(x - 0.09, x + 0.09, 0, 0.24, Z0, Z1, mullionMat, { parent: grp });
  slab(x - 0.09, x + 0.09, RH - 0.14, RH, Z0, Z1, mullionMat, { parent: grp });
  const zs = [-4.36, -2.18, 0.0, 2.18, 4.36];
  for (const z of zs) box(0.18, RH, 0.11, x, RH / 2, z, mullionMat, { parent: grp });
  box(0.02, RH - 0.38, Z1 - Z0, x, 0.24 + (RH - 0.38) / 2, 0, curtainGlassMat, { parent: grp });
}
buildCurtainX(Z1, southGrp); // South glass (faces Tokyo Tower & The Hive)
buildCurtainZ(X1, eastGrp);  // East glass (behind orchid & model)
buildCurtainZ(X0, westGrp);  // West glass (behind Kurose's desk)

// Corner structural steel columns (SE & SW crisp dark piers matching s83/109)
for (const [cx, cz, grp] of [[X1, Z1, eastGrp], [X0, Z1, westGrp], [X1, Z0, eastGrp], [X0, Z0, westGrp]]) {
  box(0.24, RH, 0.24, cx, RH / 2, cz, mullionMat, { parent: grp });
}

// Solid North wall (z = Z0) — fluted/panelled dark walnut + double entry doors (x = +1.35..+3.05) + credenza
slab(X0 - WT, 1.35, 0, RH, Z0 - WT, Z0, walnutMat, { parent: northGrp });
slab(3.05, X1 + WT, 0, RH, Z0 - WT, Z0, walnutMat, { parent: northGrp });
slab(1.35, 3.05, 2.48, RH, Z0 - WT, Z0, walnutMat, { parent: northGrp });
slab(X0, X1, 0, 0.10, Z0, Z0 + 0.03, 0x1e2226, { parent: northGrp }); // shadow-gap skirting
// Flush double walnut entry doors (Vera enters/exits past the scale model!)
box(1.76, 2.54, 0.04, 2.20, 1.27, Z0 + 0.01, 0x22262a, { parent: northGrp });
box(0.82, 2.44, 0.06, 1.78, 1.22, Z0 + 0.03, 0x3b281c, { parent: northGrp });
box(0.82, 2.44, 0.06, 2.62, 1.22, Z0 + 0.03, 0x3b281c, { parent: northGrp });
box(0.025, 0.68, 0.05, 2.11, 1.15, Z0 + 0.08, 0x9aa2a6, { parent: northGrp }); // brushed steel pull L
box(0.025, 0.68, 0.05, 2.29, 1.15, Z0 + 0.08, 0x9aa2a6, { parent: northGrp }); // brushed steel pull R
// Low sleek walnut credenza west of doors + monochrome sumi-e ink artwork
box(3.20, 0.72, 0.52, -2.05, 0.36, Z0 + 0.30, 0x2d1e15, { parent: northGrp });
box(3.24, 0.04, 0.54, -2.05, 0.74, Z0 + 0.30, 0x463224, { parent: northGrp });
// Extra tea caddy & folded document binder on credenza
cyl(0.065, 0.065, 0.14, -2.95, 0.83, Z0 + 0.28, 0x26282a, { parent: northGrp });
box(0.32, 0.05, 0.24, -1.25, 0.78, Z0 + 0.30, 0x1c2024, { parent: northGrp });
// Minimalist framed ink landscape painting above credenza
box(2.38, 1.20, 0.04, -2.05, 1.98, Z0 + 0.03, 0x1e1814, { parent: northGrp });
plane(2.26, 1.08, artMat, -2.05, 1.98, Z0 + 0.055, 0, 0, northGrp);

// Off-white recessed ceiling + soft square architectural downlights (hidden in cutaway)
slab(X0 - WT, X1 + WT, RH, RH + 0.16, Z0 - WT, Z1 + WT, 0xd8dcd8, { parent: roofGrp });
const ceilLights = [];
for (const lx of [-2.4, 0.0, 2.4]) for (const lz of [-1.4, 1.6]) {
  const m = glow(0xf2f6f8);
  box(0.28, 0.02, 0.28, lx, RH - 0.01, lz, m, { parent: roofGrp });
  ceilLights.push(m);
}

// ---------------------------------------------------------------- 2. Kurose's executive desk & seating (SW-centre)
const DX = -2.15, DZ = 1.55;
// Dark walnut pedestal desk (0.98 m deep E-W x 2.24 m long N-S, H 0.76 m) with subtle reflective glass overlay
box(0.98, 0.06, 2.24, DX, 0.73, DZ, deskTopMat, { parent: coreGrp });
box(0.94, 0.012, 2.18, DX, 0.768, DZ, deskGlassMat, { parent: coreGrp });
box(0.76, 0.70, 0.56, DX, 0.35, DZ - 0.74, 0x2a1b12, { parent: coreGrp }); // N drawer pedestal
box(0.76, 0.70, 0.56, DX, 0.35, DZ + 0.74, 0x2a1b12, { parent: coreGrp }); // S drawer pedestal
box(0.06, 0.58, 1.20, DX + 0.28, 0.41, DZ, 0x24170f, { parent: coreGrp }); // modesty panel facing Vera

// Desk props: black leather blotter, cast-iron tetsubin teapot, ceramic teacup & saucer, pen holder, phone, cash envelope
box(0.46, 0.012, 0.72, DX - 0.16, 0.78, DZ, 0x181a1c, { parent: coreGrp }); // leather blotter
box(0.24, 0.03, 0.34, DX - 0.18, 0.79, DZ - 0.58, 0x1c2024, { parent: coreGrp }); // closed binder
const teapotGrp = new THREE.Group();
const tpot = new THREE.Mesh(new THREE.SphereGeometry(0.075, 12, 10), mat(0x2d241f));
tpot.scale.set(1, 0.72, 1); tpot.position.set(0, 0.055, 0); teapotGrp.add(tpot);
const thandle = new THREE.Mesh(new THREE.TorusGeometry(0.072, 0.008, 6, 14, Math.PI), mat(0x201a16));
thandle.position.set(0, 0.085, 0); teapotGrp.add(thandle);
teapotGrp.position.set(DX + 0.16, 0.775, DZ - 0.18); coreGrp.add(teapotGrp);
const cupDeskGrp = new THREE.Group();
cyl(0.062, 0.044, 0.012, 0, 0.006, 0, 0x422a1e, { parent: cupDeskGrp }); // saucer
cyl(0.042, 0.028, 0.056, 0, 0.038, 0, 0xcac6bc, { parent: cupDeskGrp }); // teacup
cupDeskGrp.position.set(DX + 0.24, 0.775, DZ + 0.10); coreGrp.add(cupDeskGrp);
box(0.08, 0.11, 0.08, DX + 0.18, 0.83, DZ - 0.42, 0x2d1e15, { parent: coreGrp }); // dark wood pen cup
// Desk intercom phone (s83/114 "Follow her")
const phoneGrp = new THREE.Group();
box(0.18, 0.08, 0.22, 0, 0.04, 0, 0x1e2226, { parent: phoneGrp });
box(0.05, 0.09, 0.20, -0.05, 0.095, 0, 0x161a1d, { rx: 0.12, parent: phoneGrp }); // handset
box(0.09, 0.05, 0.08, 0.03, 0.085, -0.04, glow(0x5a707a), { parent: phoneGrp }); // LCD
phoneGrp.position.set(DX - 0.08, 0.775, DZ + 0.36); coreGrp.add(phoneGrp);
// Thick plain white envelope of cash (s83/317, toggleable)
const envelope = box(0.16, 0.024, 0.26, DX + 0.06, 0.788, DZ - 0.02, 0xe8e4da, { ry: 0.14, parent: coreGrp });
envelope.visible = false;

// Kurose's high-back dark-brown leather swivel executive chair (west of desk, facing +x)
function buildExecChair(x, z, ry) {
  const g = new THREE.Group();
  cyl(0.03, 0.035, 0.42, 0, 0.21, 0, 0x22262a, { parent: g });
  for (let i = 0; i < 5; i++) {
    const a = (i * Math.PI * 2) / 5;
    box(0.04, 0.04, 0.34, Math.sin(a) * 0.15, 0.05, Math.cos(a) * 0.15, 0x22262a, { ry: a, parent: g });
  }
  box(0.62, 0.12, 0.60, 0, 0.48, 0, leatherMat, { parent: g });
  box(0.60, 0.80, 0.14, 0, 0.90, -0.24, leatherMat, { rx: -0.10, parent: g });
  for (const sx of [-0.30, 0.30]) {
    box(0.06, 0.24, 0.06, sx, 0.62, 0.08, 0x2a1c14, { parent: g });
    box(0.07, 0.05, 0.42, sx, 0.73, -0.02, leatherMat, { parent: g });
  }
  g.position.set(x, 0, z); g.rotation.y = ry; coreGrp.add(g); return g;
}
buildExecChair(DX - 0.92, DZ, Math.PI / 2);

// Vera's sleek walnut-frame leather visitor chair (east of desk, facing -x)
function buildVisitorChair(x, z, ry) {
  const g = new THREE.Group();
  for (const [lx, lz] of [[-0.25, -0.24], [0.25, -0.24], [-0.25, 0.24], [0.25, 0.24]]) {
    box(0.045, 0.64, 0.045, lx, 0.32, lz, 0x3b2619, { parent: g });
  }
  box(0.54, 0.10, 0.52, 0, 0.46, 0, leatherMat, { parent: g });
  box(0.52, 0.44, 0.09, 0, 0.72, -0.22, leatherMat, { rx: -0.08, parent: g });
  for (const sx of [-0.26, 0.26]) box(0.05, 0.045, 0.52, sx, 0.64, 0, 0x3b2619, { parent: g });
  g.position.set(x, 0, z); g.rotation.y = ry; coreGrp.add(g); return g;
}
buildVisitorChair(DX + 0.98, DZ, -Math.PI / 2);

// ---------------------------------------------------------------- 3. Architectural Redevelopment Scale Model (SE-centre!)
const MX = 2.35, MZ = 2.05;
const modelGrp = new THREE.Group(); modelGrp.position.set(MX, 0, MZ); coreGrp.add(modelGrp);
// Cantilevered pale-taupe stone pedestal plinth (matching s83/109 & s51/310!)
box(1.16, 0.70, 0.72, 0, 0.35, 0, stonePlinthMat, { parent: modelGrp }); // recessed base
box(1.92, 0.16, 1.24, 0, 0.78, 0, stonePlinthMat, { parent: modelGrp }); // cantilevered slab (top y = 0.86)
// White foam-core architectural plaza base
box(1.68, 0.04, 1.02, 0, 0.88, 0, 0xe8ecea, { parent: modelGrp });
// Green park lawns (east/right side in kurose-plaza-model.jpg)
box(0.72, 0.014, 0.44, -0.34, 0.905, -0.10, 0x5c8048, { parent: modelGrp });
box(0.42, 0.014, 0.24, -0.46, 0.905, 0.26, 0x668a52, { parent: modelGrp });
// Cream park walkways slicing across the lawn
box(0.05, 0.018, 0.52, -0.36, 0.907, -0.08, 0xe4e6e0, { ry: 0.42, parent: modelGrp });
box(0.76, 0.018, 0.04, -0.32, 0.907, -0.04, 0xe4e6e0, { ry: -0.22, parent: modelGrp });
// Circular pale-blue fountain on the broad white plaza
cyl(0.11, 0.12, 0.024, 0.36, 0.912, 0.04, 0xd8dedc, { seg: 16, parent: modelGrp });
cyl(0.085, 0.085, 0.028, 0.36, 0.914, 0.04, 0x8cc0d0, { seg: 16, parent: modelGrp });
cyl(0.012, 0.018, 0.07, 0.36, 0.955, 0.04, 0xeef6f8, { seg: 8, parent: modelGrp }); // water jet
// 3 sleek white acrylic redevelopment towers (back/south edge of model, matching kurose-plaza-model.jpg!)
const modTowerMat = mat(0xe6ecee);
box(0.24, 0.52, 0.24, 0.42, 1.16, -0.28, modTowerMat, { parent: modelGrp });
box(0.26, 0.58, 0.26, -0.02, 1.19, -0.28, modTowerMat, { parent: modelGrp });
box(0.18, 0.36, 0.18, -0.36, 1.08, -0.30, modTowerMat, { parent: modelGrp });
box(0.68, 0.08, 0.16, 0.20, 0.94, -0.28, modTowerMat, { parent: modelGrp }); // low podium connector
// Miniature white cherry-blossom & dark-green sponge trees
for (let i = 0; i < 20; i++) {
  const tx = -0.72 + (i % 5) * 0.36 + (i % 2) * 0.06;
  const tz = i < 10 ? 0.38 : (i % 3 === 0 ? 0.14 : -0.10);
  if (Math.abs(tx - 0.36) < 0.18 && Math.abs(tz - 0.04) < 0.18) continue;
  const isGreen = tx < -0.08 && tz < 0.20;
  cyl(0.006, 0.008, 0.045, tx, 0.925, tz, 0x5c5044, { seg: 6, parent: modelGrp });
  const crown = new THREE.Mesh(new THREE.SphereGeometry(0.028 + (i % 3) * 0.006, 7, 6), mat(isGreen ? 0x3b602e : 0xebe8e4));
  crown.position.set(tx, 0.96, tz); modelGrp.add(crown);
}
// Tiny painted miniature people crossing the finished white plaza underneath!
for (const [px, pz] of [[0.18, 0.02], [0.22, -0.04], [0.50, 0.08], [0.30, 0.20], [0.44, -0.12], [0.10, 0.18]]) {
  cyl(0.006, 0.007, 0.038, px, 0.92, pz, 0x22262a, { seg: 6, parent: modelGrp });
}
// Removable dark grimy 11-storey miniature HIVE block (toggled between model plaza & silver tea tray!)
const miniHiveMat = new THREE.MeshLambertMaterial({
  map: tex(64, 96, (g, w, h) => {
    g.fillStyle = '#484238'; g.fillRect(0, 0, w, h);
    for (let y = 4; y < h - 4; y += 8) for (let x = 4; x < w - 4; x += 10) {
      g.fillStyle = (x + y) % 3 === 0 ? '#26221c' : '#3a342c';
      g.fillRect(x, y, 7, 5);
    }
  }),
});
const miniHive = new THREE.Group();
box(0.22, 0.44, 0.18, 0, 0.22, 0, miniHiveMat, { parent: miniHive });
box(0.14, 0.18, 0.12, -0.14, 0.09, 0.02, miniHiveMat, { parent: miniHive }); // East Annex miniature
cyl(0.028, 0.028, 0.055, -0.04, 0.47, 0, 0x706c64, { seg: 8, parent: miniHive }); // rooftop water tank
cyl(0.024, 0.024, 0.045, 0.04, 0.46, 0, 0x706c64, { seg: 8, parent: miniHive });
miniHive.position.set(MX + 0.19, 0.90, MZ - 0.14); coreGrp.add(miniHive);

// Frameless clear glass vitrine hood + crisp thin green-glass edges
const vitrineGrp = new THREE.Group();
const vw = 1.72, vh = 0.72, vd = 1.06, vy = 0.86 + vh / 2;
box(vw, vh, vd, 0, vy, 0, vitrineGlassMat, { parent: vitrineGrp });
const edgeM = mat(0x5d8282);
for (const [ex, ez] of [[-vw/2, -vd/2], [vw/2, -vd/2], [-vw/2, vd/2], [vw/2, vd/2]]) {
  box(0.012, vh, 0.012, ex, vy, ez, edgeM, { parent: vitrineGrp });
}
for (const ey of [0.865, 0.86 + vh]) {
  box(vw, 0.012, 0.012, 0, ey, -vd/2, edgeM, { parent: vitrineGrp });
  box(vw, 0.012, 0.012, 0, ey, vd/2, edgeM, { parent: vitrineGrp });
  box(0.012, 0.012, vd, -vw/2, ey, 0, edgeM, { parent: vitrineGrp });
  box(0.012, 0.012, vd, vw/2, ey, 0, edgeM, { parent: vitrineGrp });
}
modelGrp.add(vitrineGrp);

// Low dark-walnut side tray table (s51/310 dawn — silver tray + white porcelain teacup beside the model!)
const TX = 1.05, TZ = 0.72;
const trayTable = new THREE.Group(); trayTable.position.set(TX, 0, TZ); coreGrp.add(trayTable);
box(0.76, 0.05, 0.54, 0, 0.62, 0, 0x261a12, { parent: trayTable });
for (const [lx, lz] of [[-0.33, -0.22], [0.33, -0.22], [-0.33, 0.22], [0.33, 0.22]]) {
  box(0.04, 0.60, 0.04, lx, 0.30, lz, 0x1e140e, { parent: trayTable });
}
box(0.46, 0.012, 0.34, 0, 0.652, 0, 0xc2c8cc, { parent: trayTable }); // brushed silver tray
cyl(0.055, 0.038, 0.01, -0.11, 0.662, 0.02, 0xf2f4f2, { parent: trayTable });
cyl(0.042, 0.026, 0.058, -0.11, 0.695, 0.02, 0xf2f4f2, { parent: trayTable });

// Small dark-wood side table + potted white phalaenopsis orchid (SE near East glass wall, matching s83/109!)
const OX = 4.55, OZ = 1.85;
box(0.56, 0.04, 0.56, OX, 0.72, OZ, 0x3b2619, { parent: coreGrp });
for (const [lx, lz] of [[-0.24, -0.24], [0.24, -0.24], [-0.24, 0.24], [0.24, 0.24]]) {
  box(0.038, 0.70, 0.038, OX + lx, 0.35, OZ + lz, 0x3b2619, { parent: coreGrp });
}
cyl(0.11, 0.09, 0.18, OX, 0.83, OZ, 0xd8dad6, { parent: coreGrp }); // ceramic pot
cyl(0.008, 0.01, 0.52, OX, 1.14, OZ, 0x365432, { seg: 6, rz: -0.22, parent: coreGrp });
for (let i = 0; i < 6; i++) {
  const fl = new THREE.Mesh(new THREE.SphereGeometry(0.042, 7, 6), mat(0xf6f6f2));
  fl.scale.set(1.2, 0.8, 0.5);
  fl.position.set(OX + 0.04 + i * 0.035, 1.38 - Math.abs(i - 2) * 0.055, OZ + (i % 2) * 0.03);
  coreGrp.add(fl);
}
for (let i = 0; i < 3; i++) {
  box(0.22, 0.015, 0.08, OX + (i - 1) * 0.08, 0.94, OZ + (i % 2) * 0.04, 0x2c4a2a, { ry: i * 1.9, rz: 0.28, parent: coreGrp });
}

// ---------------------------------------------------------------- 4. Standalone rainy 40F Tokyo skyline exterior (hidden in world.js)
{
  const skyMat = new THREE.MeshBasicMaterial({
    map: tex(1024, 256, (g, w, h) => {
      const gr = g.createLinearGradient(0, 0, 0, h);
      gr.addColorStop(0, '#9cb0ba'); gr.addColorStop(0.55, '#b8c8cf'); gr.addColorStop(1, '#7a8e98');
      g.fillStyle = gr; g.fillRect(0, 0, w, h);
      let s = 17;
      const r = () => ((s = (s * 16807) % 2147483647) - 1) / 2147483646;
      for (let i = 0; i < 140; i++) {
        const bx = r() * w, bw = 6 + r() * 22, bh = 18 + r() * 92;
        const sh = 104 + Math.floor(r() * 44);
        g.fillStyle = `rgba(${sh},${sh + 10},${sh + 15},0.55)`;
        g.fillRect(bx, h - bh, bw, bh);
      }
      // Subtle rain mist horizon band
      const mg = g.createLinearGradient(0, h * 0.52, 0, h * 0.85);
      mg.addColorStop(0, 'rgba(200,214,220,0)'); mg.addColorStop(1, 'rgba(180,196,204,0.38)');
      g.fillStyle = mg; g.fillRect(0, h * 0.52, w, h * 0.35);
    }),
    side: THREE.BackSide, fog: false,
  });
  const sky = new THREE.Mesh(new THREE.CylinderGeometry(85, 85, 48, 36, 1, true), skyMat);
  sky.position.set(0, 2, 0); extGrp.add(sky);
  // Faint misty Tokyo Tower silhouette due SOUTH (+z, matching s83/113!)
  const tt = new THREE.Group(); tt.position.set(1.8, -8, 48);
  cyl(0.24, 2.2, 20, 0, 10, 0, glow(0xc86e60, { transparent: true, opacity: 0.62, fog: false }), { seg: 4, parent: tt });
  box(3.4, 1.0, 3.4, 0, 9.5, 0, glow(0xe4dcda, { transparent: true, opacity: 0.66, fog: false }), { parent: tt });
  box(1.7, 0.75, 1.7, 0, 15.2, 0, glow(0xe4dcda, { transparent: true, opacity: 0.66, fog: false }), { parent: tt });
  cyl(0.06, 0.14, 4.5, 0, 21.8, 0, glow(0xc86e60, { transparent: true, opacity: 0.62, fog: false }), { seg: 6, parent: tt });
  extGrp.add(tt);
  // Nearby modern highrise silhouettes in misty distance + faint red aviation beacons (matching s83/317)
  const beaconMat = glow(0xff4238, { transparent: true, opacity: 0.78, fog: false });
  cyl(0.18, 0.18, 0.28, 0, 24.1, 0, beaconMat, { seg: 8, parent: tt });
  for (const [bx, bz, bw, bh, bcn] of [
    [-28, 32, 11, 40, true], [34, 28, 12, 34, true], [-18, 48, 14, 32, false], [22, 52, 10, 28, false],
    [-38, -6, 12, 36, true], [44, 14, 14, 42, true], [-46, 22, 10, 30, false], [10, 62, 16, 38, true],
    [-8, 66, 12, 34, false], [40, -18, 11, 32, false], [-32, -32, 14, 38, true],
  ]) {
    const col = bh > 36 ? 0x6f8590 : 0x7e929c;
    box(bw, bh, bw, bx, -12 + bh / 2, bz, glow(col, { transparent: true, opacity: bh > 36 ? 0.52 : 0.40 }), { parent: extGrp });
    if (bcn) box(0.48, 0.48, 0.48, bx, -12 + bh + 0.35, bz, beaconMat, { parent: extGrp });
  }
  // Subtle recessed architectural north-wall cove wash & brushed-steel desk accents (austere canon intact)
  box(0.28, 0.015, 0.10, DX - 0.14, 0.782, DZ - 0.62, 0x3a322a, { parent: coreGrp }); // brass-lined pen tray
  cyl(0.13, 0.10, 0.30, DX - 0.28, 0.15, DZ - 1.32, 0x1c2024, { seg: 12, parent: coreGrp }); // brushed-metal wastebasket
  box(9.6, 0.04, 0.12, 0, RH - 0.06, Z0 + 0.18, glow(0xffe8c6, { transparent: true, opacity: 0.72 }), { parent: roofGrp });
}

// ---------------------------------------------------------------- 5. Faceless scale mannequins (with neck joints!)
function makeFig({ h = 1.72, coat = 0x182434, hair = 0xd6ba82, skin = 0xdec0a4, trousers = 0x161a20, shirt = 0xe8ecee, pose = 'stand', bob = false } = {}) {
  const g = new THREE.Group();
  const isSit = pose === 'sit';
  const yOff = isSit ? -0.24 : 0;
  if (!isSit) {
    cyl(0.062, 0.052, 0.80, -0.09, 0.40, 0, trousers, { parent: g });
    cyl(0.062, 0.052, 0.80, 0.09, 0.40, 0, trousers, { parent: g });
  } else {
    box(0.34, 0.14, 0.44, 0, 0.48, 0.14, trousers, { parent: g });
    cyl(0.055, 0.048, 0.44, -0.09, 0.24, 0.30, trousers, { parent: g });
    cyl(0.055, 0.048, 0.44, 0.09, 0.24, 0.30, trousers, { parent: g });
  }
  const ty = 1.05 + yOff, th = 0.64;
  box(0.38, th, 0.21, 0, ty, 0, coat, { parent: g });
  const topY = ty + th / 2;
  if (shirt) box(0.14, 0.20, 0.22, 0, topY - 0.11, 0.005, shirt, { parent: g });
  cyl(0.046, 0.050, 0.11, 0, topY + 0.045, 0, skin, { seg: 8, parent: g });
  const armL = cyl(0.048, 0.040, 0.50, -0.23, topY - 0.25, 0.05, coat, { parent: g });
  const armR = cyl(0.048, 0.040, 0.50, 0.23, topY - 0.25, 0.05, coat, { parent: g });
  const hy = topY + 0.155;
  const head = new THREE.Mesh(new THREE.SphereGeometry(0.11, 12, 10), mat(skin));
  head.position.set(0, hy, 0); g.add(head);
  const hairM = new THREE.Mesh(new THREE.SphereGeometry(0.118, 12, 10, 0, Math.PI * 2, 0, Math.PI * 0.62), mat(hair));
  hairM.position.set(0, hy + 0.015, -0.015); g.add(hairM);
  if (bob) { // Vera's low blonde bun (s83)
    const bun = new THREE.Mesh(new THREE.SphereGeometry(0.068, 10, 8), mat(hair));
    bun.position.set(0, hy - 0.04, -0.13); g.add(bun);
  }
  g.userData = { armL, armR, head };
  castGrp.add(g);
  return g;
}
const kuroseSit = makeFig({ coat: 0x16202e, hair: 0xbfc4c8, shirt: 0xf0f2f4, pose: 'sit' });
const kuroseStand = makeFig({ coat: 0x16202e, hair: 0xbfc4c8, shirt: 0xf0f2f4, pose: 'stand' });
const veraSit = makeFig({ coat: 0x182230, hair: 0xd6ba82, shirt: 0xd8dce0, pose: 'sit', bob: true });
const veraStand = makeFig({ coat: 0x182230, hair: 0xd6ba82, shirt: 0xd8dce0, pose: 'stand', bob: true });
const folderProp = box(0.24, 0.02, 0.32, 0, 0.60, 0.24, 0xc4bca8, { parent: veraSit });
const notebookHand = box(0.20, 0.28, 0.025, 0.0, 1.32, 0.30, 0x8d8876, { rx: -0.18, parent: veraStand });
const allFigs = [kuroseSit, kuroseStand, veraSit, veraStand];

// ---------------------------------------------------------------- 6. Lighting (captured by world.js 28-slot pool)
const hemi = new THREE.HemisphereLight(0xdceaf2, 0x928e84, 1.12); scene.add(hemi);
const dir = new THREE.DirectionalLight(0xf2f8fc, 0.96); dir.position.set(-4, 9, 10); scene.add(dir);
const ptDesk = new THREE.PointLight(0xdceaf2, 2.8, 12, 1.5); ptDesk.position.set(DX + 0.2, 2.85, DZ); scene.add(ptDesk);
const ptModel = new THREE.PointLight(0xe8f2f6, 3.0, 11, 1.5); ptModel.position.set(MX, 2.85, MZ); scene.add(ptModel);
const ptWarm = new THREE.PointLight(0xffe0b8, 1.9, 11, 1.6); ptWarm.position.set(-1.6, 2.6, Z0 + 1.4); scene.add(ptWarm);
const ptNorth = new THREE.PointLight(0xd4e4ec, 2.0, 12, 1.6); ptNorth.position.set(2.2, 2.8, Z0 + 1.6); scene.add(ptNorth);

// ---------------------------------------------------------------- 7. Cameras, blocking & state
const CAMS = [
  { id: 'K1', name: '40F Master Wide (s83/109)', pos: [0.35, 1.46, -3.45], target: [-0.25, 1.12, 2.05], mm: 24 },
  { id: 'K2', name: 'Vera OTS -> Kurose (s83/110)', pos: [-0.25, 1.30, 0.55], target: [-3.10, 1.10, 1.65], mm: 38 },
  { id: 'K3', name: 'Vera Stands w/ Notebook (s83/112)', pos: [-1.45, 1.34, -0.55], target: [-2.05, 1.18, 1.65], mm: 30 },
  { id: 'K4', name: 'Model & Tokyo Tower (s83/113)', pos: [3.25, 1.36, -1.65], target: [0.40, 1.14, 2.05], mm: 28 },
  { id: 'K5', name: 'Desk Phone "Follow Her" (s83/114)', pos: [-1.95, 1.24, -0.45], target: [-2.45, 1.02, 1.65], mm: 34 },
  { id: 'K6', name: 'Envelope on Glass Desk (s83/317)', pos: [-2.10, 1.06, 3.15], target: [-2.10, 0.90, 0.45], mm: 36 },
  { id: 'K7', name: 'Model at Dawn (s51/310)', pos: [-0.25, 1.54, -1.05], target: [2.05, 0.88, 1.75], mm: 26 },
  { id: 'K8', name: 'SW Cutaway Overview', pos: [-9.2, 8.8, 9.6], target: [0.1, 1.0, 0.2], mm: 30 },
];

const BLOCKS = [
  { id: 'empty', name: 'Empty Set', light: 'day', hiveIn: false, vitrine: true, tray: false, env: false, show: [] },
  { id: 's51-dawn', name: 's51: Model at Dawn', light: 'dawn', hiveIn: true, vitrine: true, tray: true, env: false, show: [] },
  { id: 's51-lift', name: 's51: Hive on Tray', light: 'dawn', hiveIn: false, vitrine: false, tray: true, env: false, show: [[kuroseStand, 1.35, 0, 1.48, -Math.PI * 0.8]] },
  { id: 's83-tea', name: 's83: Pours Tea', light: 'day', hiveIn: false, vitrine: true, tray: false, env: false, show: [[kuroseSit, DX - 0.84, 0, DZ, Math.PI / 2], [veraSit, DX + 0.88, 0, DZ, -Math.PI / 2]] },
  { id: 's83-env', name: 's83: Cash Envelope', light: 'day', hiveIn: false, vitrine: true, tray: false, env: true, show: [[kuroseSit, DX - 0.84, 0, DZ, Math.PI / 2], [veraSit, DX + 0.88, 0, DZ, -Math.PI / 2]] },
  { id: 's83-notes', name: 's83: Notebook Page', light: 'day', hiveIn: false, vitrine: true, tray: false, env: true, show: [[kuroseSit, DX - 0.84, 0, DZ, Math.PI / 2], [veraStand, DX + 0.88, 0, DZ + 0.08, -Math.PI / 2]], note: true },
  { id: 's83-model', name: 's83: "Very Clean"', light: 'day', hiveIn: false, vitrine: true, tray: false, env: false, show: [[kuroseSit, DX - 0.84, 0, DZ, Math.PI / 2], [veraStand, MX - 1.28, 0, MZ - 0.35, Math.PI * 0.36]] },
  { id: 's83-call', name: 's83: "Follow Her"', light: 'day', hiveIn: false, vitrine: true, tray: false, env: false, show: [[kuroseSit, DX - 0.84, 0, DZ + 0.12, Math.PI / 2]] },
];

const state = { light: 'day', hiveIn: false, vitrine: true, tray: false, env: false };

function setState(patch = {}) {
  Object.assign(state, patch);
  vitrineGrp.visible = state.vitrine;
  trayTable.visible = !!state.tray;
  envelope.visible = state.env;
  if (state.hiveIn) {
    miniHive.visible = true;
    miniHive.position.set(MX + 0.19, 0.90, MZ - 0.14);
  } else if (state.tray) {
    miniHive.visible = true;
    miniHive.position.set(TX + 0.11, 0.658, TZ - 0.01);
  } else {
    miniHive.visible = false; // already removed & hidden before s83
  }
}

function applyVis({ showRoof = false, showNorth = true, showSouth = true, showWest = true, showEast = true, showExt = true } = {}) {
  roofGrp.visible = showRoof;
  northGrp.visible = showNorth;
  southGrp.visible = showSouth;
  westGrp.visible = showWest;
  eastGrp.visible = showEast;
  extGrp.visible = showExt;
}

function setLight(mode = 'day') {
  state.light = mode;
  const isDawn = mode === 'dawn', isNight = mode === 'night', isPlan = mode === 'plan';
  scene.background.setHex(isDawn ? 0x2c4a5e : isNight ? 0x0d1720 : isPlan ? 0x161d22 : 0x9cb0ba);
  hemi.intensity = isPlan ? 1.55 : isDawn ? 0.55 : isNight ? 0.35 : 0.98;
  hemi.color.setHex(isDawn ? 0x6ea0be : isNight ? 0x4c6c84 : 0xdbe8f0);
  dir.intensity = isPlan ? 1.05 : isDawn ? 0.45 : isNight ? 0.25 : 0.85;
  dir.color.setHex(isDawn ? 0x8cc0dc : isNight ? 0x6e90a8 : 0xeef6fa);
  ptDesk.intensity = isPlan ? 1.8 : isDawn ? 1.1 : isNight ? 2.8 : 2.1;
  ptModel.intensity = isPlan ? 1.8 : isDawn ? 1.6 : isNight ? 3.2 : 2.3;
  ptWarm.intensity = isPlan ? 1.2 : isDawn ? 0.9 : isNight ? 2.6 : 1.4;
  ptNorth.intensity = isPlan ? 1.2 : isDawn ? 0.8 : isNight ? 2.2 : 1.5;
  ceilLights.forEach((m) => m.color.setHex(isDawn ? 0x708a98 : isNight ? 0xfff0d6 : 0xf2f6f8));
}

function placeBlock(b) {
  allFigs.forEach((f) => { f.visible = false; });
  notebookHand.visible = !!b.note;
  folderProp.visible = !b.note;
  for (const [fig, x, y, z, ry] of b.show) {
    fig.visible = true; fig.position.set(x, y, z); fig.rotation.y = ry;
  }
  // Reach arm forward when pouring tea or pressing desk phone
  kuroseSit.userData.armR.rotation.x = (b.id === 's83-tea' || b.id === 's83-call') ? -0.95 : -0.18;
  kuroseSit.userData.armL.rotation.x = -0.18;
  veraStand.userData.armR.rotation.x = b.note ? -0.78 : -0.10;
  setLight(b.light);
  setState({ hiveIn: b.hiveIn, vitrine: b.vitrine, tray: b.tray, env: b.env });
}

const aim = (p, t, mm = 28) => {
  cam.fov = lensFov(mm); cam.aspect = W / H; cam.updateProjectionMatrix();
  cam.position.set(...p); cam.lookAt(...t);
};
const proj = (pt, c) => {
  const v = new THREE.Vector3(...pt).project(c);
  return [(v.x + 1) * W / 2, (1 - v.y) * H / 2];
};

let curShot = 'views', lastMeta = {};
function frame(f = 0) {
  if (curShot === 'plan') {
    placeBlock(BLOCKS[3]); setLight('plan');
    setState({ tray: true, hiveIn: true, env: true, vitrine: true });
    applyVis({ showRoof: false, showNorth: true, showSouth: true, showWest: true, showEast: true, showExt: false });
    const asp = W / H, hh = 5.4, hw = hh * asp;
    ortho.left = -hw; ortho.right = hw; ortho.top = hh; ortho.bottom = -hh;
    ortho.updateProjectionMatrix();
    ortho.position.set(0, 22, 0); ortho.up.set(0, 0, -1); ortho.lookAt(0, 0, 0);
    renderer.render(scene, ortho);
    const a = proj([0, 0, 0], ortho), b = proj([2, 0, 0], ortho);
    lastMeta = {
      w: W, h: H, pxPerM: Math.hypot(b[0] - a[0], b[1] - a[1]) / 2,
      cams: CAMS.map((c) => ({ id: c.id, name: c.name, p: proj(c.pos, ortho), t: proj(c.target, ortho) })),
      labels: [
        ['DOUBLE ENTRY DOORS (N)', [2.2, 0, -4.4]], ['CREDENZA + INK ART', [-2.05, 0, -4.0]],
        ['KUROSE DESK + TEA/PHONE', [DX, 0, DZ - 1.38]], ['KUROSE', [DX - 1.25, 0, DZ + 0.55]],
        ['VERA CHAIR', [DX + 1.25, 0, DZ + 0.55]], ['SCALE MODEL (VITRINE)', [MX, 0, MZ]],
        ['TRAY TABLE (s51)', [TX, 0, TZ]], ['ORCHID', [OX, 0, OZ]],
        ['SOUTH GLASS (-> TOKYO TOWER)', [0, 0, 4.4]], ['WEST GLASS', [-5.5, 0, 0]], ['EAST GLASS', [5.5, 0, 0]],
      ].map(([txt, pt]) => ({ txt, p: proj(pt, ortho) })),
    };
  } else if (curShot === 'over') {
    placeBlock(BLOCKS[f === 0 ? 3 : 1]);
    setLight(f === 0 ? 'day' : 'dawn');
    applyVis({ showRoof: false, showNorth: f === 0, showSouth: f === 1, showWest: false, showEast: true, showExt: false });
    aim(f === 0 ? [-9.2, 8.6, 9.4] : [-8.8, 7.8, -8.8], [0.1, 1.0, 0.2], 30);
    renderer.render(scene, cam);
    lastMeta = { title: f === 0 ? 'SW Cutaway (s83 Day — Vera & Kurose)' : 'NW Cutaway (s51 Dawn — Model & Hive)' };
  } else if (curShot === 'views' || curShot === 'stills') {
    const c = CAMS[f % CAMS.length];
    const blkIdx = curShot === 'stills' ? 0 : { K1: 3, K2: 3, K3: 5, K4: 6, K5: 7, K6: 4, K7: 1, K8: 3 }[c.id] ?? 3;
    placeBlock(BLOCKS[blkIdx]);
    const isCut = c.id === 'K8';
    applyVis({ showRoof: !isCut, showNorth: true, showSouth: true, showWest: !isCut, showEast: true, showExt: !isCut });
    aim(c.pos, c.target, c.mm);
    renderer.render(scene, cam);
    lastMeta = { id: c.id, name: c.name, mm: c.mm };
  }
  return renderer.domElement.toDataURL('image/png');
}

// Default standalone view
placeBlock(BLOCKS[3]);
applyVis({ showRoof: false, showNorth: true, showSouth: true, showWest: false, showEast: true, showExt: true });

window.GB = {
  ready: true,
  setShot: (s) => { curShot = s; },
  frame,
  meta: () => lastMeta,
  info: () => ({ w: W, h: H, cams: CAMS.length, blocks: BLOCKS.length }),
  _viewer: { THREE, scene, renderer, cam, ortho, CAMS, BLOCKS, state, applyVis, setState, placeBlock, setLight, lensFov },
};
