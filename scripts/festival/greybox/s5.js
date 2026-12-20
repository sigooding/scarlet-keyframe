// Grey-box set: scene 5, Kanda Police Station Front Counter / Reception (Nobody's Witness).
// INT. POLICE STATION, FRONT COUNTER - NIGHT (s5; exterior steps/lamp also cover s93-s94).
// Anchored on public/film/img/s5/{43,44,45,48,50}-*.jpg and s93/93-00-down-the-steps.jpg.
//
// Units: metres, x = east, y = up, z = south (north = -z). Zero rotation in world.js,
// mounted inside Kanda Police Station 1F at (-45.80, 0.14, 77.20), directly beneath s6 (2F).
//
// LAYOUT (true compass matching s5/50 & s93 north street entrance):
//   - Public lobby (west): x = -4.60..0.00, z = -3.20..+3.20, H = 2.86 m (green-teal linoleum).
//   - Double sliding frosted-glass entrance doors on NORTH wall (z = -3.20, x = -3.40..-1.00),
//     screen LEFT when standing in the lobby facing EAST at the long front counter (exact s5/50).
//   - Long front counter + 5-bay glazed partition along x = 0.00 (z = -3.20..+3.20):
//       Bay 0 (-3.20..-2.35): side glass, blue binders & brochure racks.
//       Bay 1 (-2.35..-1.05): twin portrait poster, 8-portrait orange grid, flyers.
//       Bay 2 (-1.05..+0.45): OPEN SERVICE HATCH (y=1.04..1.72), round black wall clock above
//                             (10:39, running 1 minute fast), hanging Japanese header sign.
//       Bay 3 (+0.45..+1.95): LCD monitor (MARA VOSS), keyboard, beige fax/copier + looped cord,
//                             single man-in-suit portrait poster, vertical white notice strip.
//       Bay 4 (+1.95..+3.20): side glass, secondary printer, binders & pamphlets.
//   - Back office (east): x = 0.00..+4.20, z = -3.20..+3.20 (officer desk, swivel chair,
//     secondary monitor, corded desk phone, filing cabinets + boxes, inner glazed partition
//     at x = +3.35 with venetian blinds opening into the dim detectives' corridor).
//   - South lobby doorway (z = +3.20, x = -3.30..-2.10) connects to stairs up to 2F s6.
//
// Jobs (window.GB.setShot): 'plan' (0), 'over' (0-1), 'views' (0-7), 'stills' (0-7), 'block' (0-4).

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
scene.background = new THREE.Color(0x0b1214);
const cam = new THREE.PerspectiveCamera(44, W / H, 0.08, 120);
const ortho = new THREE.OrthographicCamera(-6, 6, 6, -6, 0.2, 60);
const lensFov = (mm) => 2 * Math.atan(24 / (2 * mm)) * 180 / Math.PI;

let seed = 50519;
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
const X_LOB = -4.60, X_CNT = 0.00, X_OFF = 4.20, Z_N = -3.20, Z_S = 3.20, RH = 2.86, WT = 0.14;
const BAYS = [-3.20, -2.35, -1.05, 0.45, 1.95, 3.20];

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
const floorMat = new THREE.MeshLambertMaterial({
  map: tex(256, 256, (g, w, h) => {
    g.fillStyle = '#2d5750'; g.fillRect(0, 0, w, h);
    for (let i = 0; i < 650; i++) {
      g.fillStyle = rnd() > 0.5 ? 'rgba(18,38,34,0.22)' : 'rgba(110,162,148,0.14)';
      g.fillRect(rnd() * w, rnd() * h, 2 + rnd() * 4, 2 + rnd() * 3);
    }
    g.strokeStyle = 'rgba(16,32,28,0.35)'; g.lineWidth = 1;
    for (let x = 0; x < w; x += 64) { g.beginPath(); g.moveTo(x, 0); g.lineTo(x, h); g.stroke(); }
    for (let y = 0; y < h; y += 64) { g.beginPath(); g.moveTo(0, y); g.lineTo(w, y); g.stroke(); }
  }, 5.5, 4.0),
});
const wallMat = new THREE.MeshLambertMaterial({
  map: tex(256, 256, (g, w, h) => {
    g.fillStyle = '#a4a694'; g.fillRect(0, 0, w, h);
    for (let i = 0; i < 240; i++) {
      g.fillStyle = rnd() > 0.5 ? 'rgba(65,70,58,0.08)' : 'rgba(220,224,208,0.07)';
      g.fillRect(rnd() * w, rnd() * h, 8 + rnd() * 26, 4 + rnd() * 14);
    }
    const gr = g.createLinearGradient(0, 0, 0, h);
    gr.addColorStop(0, 'rgba(38,44,36,0.16)'); gr.addColorStop(0.2, 'rgba(0,0,0,0)');
    gr.addColorStop(0.85, 'rgba(0,0,0,0)'); gr.addColorStop(1, 'rgba(34,38,30,0.28)');
    g.fillStyle = gr; g.fillRect(0, 0, w, h);
  }, 3, 1),
});
const tileOfficeMat = new THREE.MeshLambertMaterial({
  map: tex(128, 128, (g, w, h) => {
    g.fillStyle = '#aeb09f'; g.fillRect(0, 0, w, h);
    g.strokeStyle = 'rgba(72,76,66,0.28)'; g.lineWidth = 1;
    for (let i = 0; i < w; i += 16) { g.beginPath(); g.moveTo(i, 0); g.lineTo(i, h); g.stroke(); g.beginPath(); g.moveTo(0, i); g.lineTo(w, i); g.stroke(); }
  }, 8, 4),
});
const panelFrontMat = new THREE.MeshLambertMaterial({
  map: tex(512, 128, (g, w, h) => {
    g.fillStyle = '#8b9082'; g.fillRect(0, 0, w, h);
    for (let i = 0; i < 280; i++) {
      g.fillStyle = 'rgba(42,46,38,0.09)';
      g.fillRect(rnd() * w, rnd() * h, 6 + rnd() * 22, 4 + rnd() * 16);
    }
    g.strokeStyle = 'rgba(32,36,30,0.55)'; g.lineWidth = 2;
    for (let x = 0; x <= w; x += 128) { g.beginPath(); g.moveTo(x, 0); g.lineTo(x, h); g.stroke(); }
    g.fillStyle = 'rgba(20,24,20,0.35)'; g.fillRect(0, 0, w, 10);
  }),
});
const woodTopMat = new THREE.MeshLambertMaterial({
  map: tex(256, 64, (g, w, h) => {
    g.fillStyle = '#402c1e'; g.fillRect(0, 0, w, h);
    for (let i = 0; i < 40; i++) {
      g.fillStyle = rnd() > 0.5 ? 'rgba(92,62,38,0.22)' : 'rgba(22,14,8,0.26)';
      g.fillRect(0, rnd() * h, w, 1 + rnd() * 3);
    }
  }, 4, 1),
});
const ceilMat = new THREE.MeshLambertMaterial({
  map: tex(128, 128, (g, w, h) => {
    g.fillStyle = '#9aa092'; g.fillRect(0, 0, w, h);
    g.strokeStyle = '#6d7367'; g.lineWidth = 2; g.strokeRect(1, 1, w - 2, h - 2);
  }, 12, 9),
});
const clearGlass = new THREE.MeshLambertMaterial({ color: 0xbfd4cc, transparent: true, opacity: 0.16, depthWrite: false });
const frostGlass = new THREE.MeshLambertMaterial({
  map: tex(128, 128, (g, w, h) => {
    g.fillStyle = '#8fa49e'; g.fillRect(0, 0, w, h);
    for (let i = 0; i < 400; i++) {
      g.fillStyle = rnd() > 0.5 ? 'rgba(220,235,230,0.18)' : 'rgba(42,58,54,0.18)';
      g.fillRect(rnd() * w, rnd() * h, 2 + rnd() * 5, 2 + rnd() * 5);
    }
  }),
  transparent: true, opacity: 0.62, side: THREE.DoubleSide,
});
const blindMat = new THREE.MeshLambertMaterial({
  map: tex(128, 128, (g, w, h) => {
    g.fillStyle = '#485452'; g.fillRect(0, 0, w, h);
    for (let y = 0; y < h; y += 6) {
      g.fillStyle = '#7c8682'; g.fillRect(0, y, w, 3);
    }
  }, 3, 2),
});
const puddleMat = new THREE.MeshBasicMaterial({
  map: tex(128, 128, (g, w, h) => {
    const gr = g.createRadialGradient(w / 2, h / 2, 4, w / 2, h / 2, w / 2);
    gr.addColorStop(0, 'rgba(12,26,24,0.68)'); gr.addColorStop(0.6, 'rgba(22,46,42,0.38)'); gr.addColorStop(1, 'rgba(22,46,42,0)');
    g.fillStyle = gr; g.fillRect(0, 0, w, h);
  }),
  transparent: true, depthWrite: false,
});

function makePoster(hdrCol, bodyCol, fn) {
  return new THREE.MeshLambertMaterial({
    map: tex(128, 176, (g, w, h) => {
      g.fillStyle = bodyCol; g.fillRect(0, 0, w, h);
      g.fillStyle = hdrCol; g.fillRect(0, 0, w, 30);
      fn(g, w, h);
      g.strokeStyle = 'rgba(40,40,36,0.35)'; g.lineWidth = 2; g.strokeRect(1, 1, w - 2, h - 2);
    }),
    side: THREE.DoubleSide,
  });
}
const drawKanjiBars = (g, x, y, n, h = 12, col = '#222826', horiz = true) => {
  g.fillStyle = col;
  for (let i = 0; i < n; i++) {
    const cx = horiz ? x + i * (h + 4) : x, cy = horiz ? y : y + i * (h + 5);
    g.fillRect(cx, cy, h, 2.5);
    g.fillRect(cx + 1.5, cy + h * 0.45, h - 3, 2);
    g.fillRect(cx + h * 0.4, cy + 1, 2.2, h - 2);
    g.fillRect(cx, cy + h - 2.5, h, 2);
  }
};
const posterTwin = makePoster('#3874a8', '#e6e8e0', (g) => {
  g.fillStyle = '#fff'; g.font = 'bold 12px sans-serif'; g.fillText('CRIME WATCH', 18, 20);
  for (const x of [34, 94]) {
    g.fillStyle = '#242a30'; g.fillRect(x - 20, 82, 40, 26);
    g.fillStyle = '#c8a68a'; g.beginPath(); g.arc(x, 66, 14, 0, Math.PI * 2); g.fill();
    g.fillStyle = '#1e2022'; g.fillRect(x - 14, 50, 28, 11);
  }
  g.fillStyle = '#2a3236'; g.fillRect(14, 122, 100, 7); g.fillRect(14, 136, 84, 6); g.fillRect(14, 150, 92, 6);
});
const posterGrid = makePoster('#d86c28', '#ecece4', (g) => {
  g.fillStyle = '#fff'; g.font = 'bold 12px sans-serif'; g.fillText('WANTED LIST', 20, 20);
  for (let r = 0; r < 2; r++) for (let c = 0; c < 4; c++) {
    const x = 10 + c * 28, y = 40 + r * 48;
    g.fillStyle = '#d4d8d4'; g.fillRect(x, y, 22, 34);
    g.fillStyle = '#222830'; g.fillRect(x + 3, y + 20, 16, 12);
    g.fillStyle = '#c6a288'; g.beginPath(); g.arc(x + 11, y + 13, 6, 0, Math.PI * 2); g.fill();
  }
  g.fillStyle = '#2e9c4a'; g.fillRect(0, 148, 128, 28);
  g.fillStyle = '#fff'; g.font = 'bold 11px sans-serif'; g.fillText('DIAL 110 / KANDA', 14, 166);
});
const posterOrange = makePoster('#e05428', '#eceae2', (g) => {
  g.fillStyle = '#fff'; g.font = 'bold 12px sans-serif'; g.fillText('PICKPOCKETS', 18, 20);
  g.fillStyle = '#d84a20'; g.fillRect(10, 62, 108, 42);
  g.fillStyle = '#fff'; g.font = 'bold 13px sans-serif'; g.fillText('STAY ALERT', 22, 88);
  g.fillStyle = '#333'; g.fillRect(14, 124, 96, 6); g.fillRect(14, 138, 72, 6);
});
const posterSolo = makePoster('#e4e6e0', '#e4e6e0', (g) => {
  g.fillStyle = '#d0d6d4'; g.fillRect(18, 16, 92, 104);
  g.fillStyle = '#1f2630'; g.fillRect(34, 78, 60, 42);
  g.fillStyle = '#e8eaec'; g.beginPath(); g.moveTo(54, 78); g.lineTo(74, 78); g.lineTo(64, 106); g.fill();
  g.fillStyle = '#c9a68a'; g.beginPath(); g.arc(64, 54, 18, 0, Math.PI * 2); g.fill();
  g.fillStyle = '#1b1d20'; g.fillRect(47, 34, 34, 13);
  g.fillStyle = '#2d3230'; g.fillRect(20, 132, 88, 6); g.fillRect(28, 146, 72, 5);
});
const stripMat = new THREE.MeshLambertMaterial({
  map: tex(48, 220, (g, w, h) => {
    g.fillStyle = '#e8eae2'; g.fillRect(0, 0, w, h);
    drawKanjiBars(g, 16, 14, 9, 16, '#222826', false);
  }),
  side: THREE.DoubleSide,
});
const clockMat = new THREE.MeshBasicMaterial({
  map: tex(160, 160, (g, w, h) => {
    const cx = w / 2, cy = h / 2, r = 74;
    g.fillStyle = '#eef0e8'; g.beginPath(); g.arc(cx, cy, r, 0, Math.PI * 2); g.fill();
    g.strokeStyle = '#1a1e20'; g.lineWidth = 8; g.stroke();
    g.fillStyle = '#181c1e'; g.font = 'bold 14px sans-serif'; g.textAlign = 'center'; g.textBaseline = 'middle';
    for (let i = 1; i <= 12; i++) {
      const a = (i / 12) * Math.PI * 2 - Math.PI / 2;
      g.fillText(String(i), cx + Math.cos(a) * 54, cy + Math.sin(a) * 54);
    }
    // 10:39 (running one minute fast — matching s5 script & still!)
    const drawHand = (ang, len, lw, col) => {
      g.strokeStyle = col; g.lineWidth = lw; g.lineCap = 'round';
      g.beginPath(); g.moveTo(cx, cy); g.lineTo(cx + Math.cos(ang) * len, cy + Math.sin(ang) * len); g.stroke();
    };
    drawHand(((10 + 39 / 60) / 12) * Math.PI * 2 - Math.PI / 2, 34, 5, '#14181a');
    drawHand((39 / 60) * Math.PI * 2 - Math.PI / 2, 52, 3.2, '#14181a');
    drawHand((12 / 60) * Math.PI * 2 - Math.PI / 2, 56, 1.5, '#b82820');
    g.fillStyle = '#14181a'; g.beginPath(); g.arc(cx, cy, 4, 0, Math.PI * 2); g.fill();
  }),
});
function makeScreen(mode) {
  return new THREE.MeshBasicMaterial({
    map: tex(256, 160, (g, w, h) => {
      g.fillStyle = mode === 'off' ? '#101418' : '#1f4e86'; g.fillRect(0, 0, w, h);
      if (mode === 'off') return;
      g.fillStyle = '#dce8f4'; g.fillRect(6, 22, w - 12, h - 28);
      g.fillStyle = '#2d68ad'; g.fillRect(6, 6, w - 12, 16);
      g.fillStyle = '#fff'; g.font = 'bold 10px sans-serif'; g.fillText('KANDA PRECINCT — INTAKE DB', 12, 17);
      if (mode === 'mara') {
        g.fillStyle = '#fff3c4'; g.fillRect(14, 34, w - 28, 28);
        g.strokeStyle = '#c83428'; g.lineWidth = 2; g.strokeRect(14, 34, w - 28, 28);
        g.fillStyle = '#101820'; g.font = 'bold 16px monospace'; g.fillText('MARA VOSS', 22, 54);
        g.fillStyle = '#c02820'; g.font = 'bold 11px sans-serif'; g.fillText('FLAG: NOTIFY DEPT. / KANDA', 22, 78);
        g.fillStyle = '#485868'; g.fillRect(22, 92, 160, 6); g.fillRect(22, 106, 190, 6); g.fillRect(22, 120, 140, 6);
      } else {
        g.fillStyle = '#68829c';
        for (let y = 34; y < 138; y += 16) g.fillRect(16, y, 80 + ((y * 37) % 130), 8);
      }
    }),
  });
}
const screenMats = { idle: makeScreen('idle'), mara: makeScreen('mara'), off: makeScreen('off') };
const headerSignMat = new THREE.MeshBasicMaterial({
  map: tex(220, 56, (g, w, h) => {
    g.fillStyle = '#dfe6e0'; g.fillRect(0, 0, w, h);
    g.strokeStyle = '#6c7670'; g.lineWidth = 3; g.strokeRect(2, 2, w - 4, h - 4);
    g.fillStyle = '#1d2624'; g.font = 'bold 19px sans-serif'; g.textAlign = 'center'; g.textBaseline = 'middle';
    g.fillText('RECEPTION  1F', w / 2, h / 2 + 1);
  }),
  side: THREE.DoubleSide,
});
const stairSignMat = new THREE.MeshBasicMaterial({
  map: tex(220, 52, (g, w, h) => {
    g.fillStyle = '#203848'; g.fillRect(0, 0, w, h);
    g.fillStyle = '#e8f0ec'; g.font = 'bold 15px sans-serif'; g.textAlign = 'center'; g.textBaseline = 'middle';
    g.fillText('2F INTERVIEW / STAIRS', w / 2, h / 2 + 1);
  }),
});
const rosterMat = new THREE.MeshLambertMaterial({
  map: tex(192, 128, (g, w, h) => {
    g.fillStyle = '#e6e8e0'; g.fillRect(0, 0, w, h);
    g.strokeStyle = '#889288'; g.lineWidth = 1;
    for (let x = 0; x < w; x += 24) { g.beginPath(); g.moveTo(x, 0); g.lineTo(x, h); g.stroke(); }
    for (let y = 0; y < h; y += 16) { g.beginPath(); g.moveTo(0, y); g.lineTo(w, y); g.stroke(); }
    g.fillStyle = '#2e5878'; g.fillRect(0, 0, w, 18);
    g.fillStyle = '#d03a2c'; g.fillRect(30, 40, 34, 8); g.fillStyle = '#2a5880'; g.fillRect(88, 72, 46, 8);
  }),
});
const plaqueMat = new THREE.MeshLambertMaterial({
  map: tex(64, 256, (g, w, h) => {
    g.fillStyle = '#2d2016'; g.fillRect(0, 0, w, h);
    g.strokeStyle = '#5c422c'; g.lineWidth = 3; g.strokeRect(2, 2, w - 4, h - 4);
    drawKanjiBars(g, 19, 26, 6, 26, '#e8d8b0', false);
  }),
});

// ---------------------------------------------------------------- shell & architecture
const MULL = 0xb4ac96, SKIRT = 0x181c1a, ALUM = 0x8e9692;
// Floor & black skirting
plane(X_OFF - X_LOB, Z_S - Z_N, floorMat, (X_LOB + X_OFF) / 2, 0, 0, -Math.PI / 2, 0, coreGrp);
slab(X_LOB - WT, X_OFF + WT, -0.10, -0.002, Z_N - WT, Z_S + WT, 0x262c2a, { parent: coreGrp });

// Wet umbrella drip puddle at Vera's feet
const puddle = plane(0.62, 0.56, puddleMat, -0.78, 0.005, -0.45, -Math.PI / 2, 0, coreGrp);

// North wall (z = -3.20): double sliding frosted-glass entrance doors x = -3.40..-1.00!
slab(X_LOB - WT, -3.40, 0, RH, Z_N - WT, Z_N, wallMat, { parent: northGrp });
slab(-1.00, X_CNT, 0, RH, Z_N - WT, Z_N, wallMat, { parent: northGrp });
slab(X_CNT, X_OFF + WT, 0, RH, Z_N - WT, Z_N, tileOfficeMat, { parent: northGrp });
slab(X_LOB, X_OFF, 0, 0.11, Z_N, Z_N + 0.02, SKIRT, { parent: northGrp });
// Sliding glass door frame & two leaves (matching s5/50!)
box(2.44, 0.08, 0.10, -2.20, 2.12, Z_N - 0.04, ALUM, { parent: northGrp });
box(2.44, 0.06, 0.10, -2.20, RH - 0.03, Z_N - 0.04, ALUM, { parent: northGrp });
for (const x of [-3.38, -2.20, -1.02]) box(0.06, RH, 0.08, x, RH / 2, Z_N - 0.04, ALUM, { parent: northGrp });
plane(2.34, 0.70, frostGlass, -2.20, 2.48, Z_N - 0.04, 0, 0, northGrp); // transom
const doorL = new THREE.Group(), doorR = new THREE.Group();
const buildDoorLeaf = (grp, cx) => {
  box(1.16, 0.90, 0.04, cx, 0.45, Z_N - 0.04, 0x7c8682, { parent: grp }); // solid lower kick panel
  box(1.16, 0.06, 0.05, cx, 0.92, Z_N - 0.04, ALUM, { parent: grp });
  box(1.16, 0.06, 0.05, cx, 2.06, Z_N - 0.04, ALUM, { parent: grp });
  box(0.05, 2.08, 0.05, cx - 0.56, 1.04, Z_N - 0.04, ALUM, { parent: grp });
  box(0.05, 2.08, 0.05, cx + 0.56, 1.04, Z_N - 0.04, ALUM, { parent: grp });
  plane(1.04, 1.08, frostGlass, cx, 1.49, Z_N - 0.04, 0, 0, grp);
  northGrp.add(grp);
};
buildDoorLeaf(doorL, -2.79);
buildDoorLeaf(doorR, -1.61);

// South wall (z = +3.20): door to 2F s6 stairs at x = -3.30..-2.10
slab(X_LOB - WT, -3.30, 0, RH, Z_S, Z_S + WT, wallMat, { parent: southGrp });
slab(-2.10, X_CNT, 0, RH, Z_S, Z_S + WT, wallMat, { parent: southGrp });
slab(-3.30, -2.10, 2.08, RH, Z_S, Z_S + WT, wallMat, { parent: southGrp });
slab(X_CNT, X_OFF + WT, 0, RH, Z_S, Z_S + WT, tileOfficeMat, { parent: southGrp });
box(1.16, 2.04, 0.05, -2.70, 1.02, Z_S + 0.02, 0x5c6662, { parent: southGrp });
plane(0.74, 0.86, frostGlass, -2.70, 1.42, Z_S - 0.01, 0, Math.PI, southGrp);
plane(1.05, 0.24, stairSignMat, -2.70, 2.34, Z_S - 0.01, 0, Math.PI, southGrp);
plane(1.45, 0.96, rosterMat, 1.85, 1.68, Z_S - 0.01, 0, Math.PI, southGrp);

// West wall (x = -4.60, public lobby waiting side)
slab(X_LOB - WT, X_LOB, 0, RH, Z_N, Z_S, wallMat, { parent: westGrp });
slab(X_LOB, X_LOB + 0.02, 0, 0.11, Z_N, Z_S, SKIRT, { parent: westGrp });
plane(2.1, 1.05, rosterMat, X_LOB + 0.02, 1.62, 0.35, 0, Math.PI / 2, westGrp);
// Waiting bench & metal umbrella stand
box(0.48, 0.08, 2.15, X_LOB + 0.34, 0.44, 0.55, 0x543c2a, { parent: westGrp });
box(0.08, 0.44, 2.15, X_LOB + 0.14, 0.72, 0.55, 0x543c2a, { parent: westGrp });
for (const z of [-0.35, 0.55, 1.45]) box(0.42, 0.44, 0.05, X_LOB + 0.34, 0.22, z, 0x3a4042, { parent: westGrp });
box(0.32, 0.52, 0.58, X_LOB + 0.30, 0.26, -2.55, 0x4b5456, { parent: westGrp }); // umbrella rack
for (const [uz, uc, rx] of [[-2.70, 0x1a2024, 0.08], [-2.52, 0xc8dce2, -0.06], [-2.38, 0x223446, 0.05]]) {
  cyl(0.028, 0.012, 0.72, X_LOB + 0.30, 0.42, uz, uc, { rx, seg: 8, parent: westGrp }); // closed umbrellas in rack
}
cyl(0.09, 0.09, 0.48, X_LOB + 0.22, 0.24, 2.45, 0xb82c24, { parent: westGrp }); // fire extinguisher
// Municipal public-lobby dressing (outside s5/43 sightline): trash bin, potted plant, safety poster & wet-floor sign
box(0.30, 0.54, 0.36, X_LOB + 0.28, 0.27, -1.65, 0x626c6e, { parent: westGrp }); // waste bin
box(0.28, 0.06, 0.32, X_LOB + 0.28, 0.56, -1.65, 0x2e3638, { parent: westGrp });
cyl(0.16, 0.12, 0.32, X_LOB + 0.34, 0.16, 2.88, 0x6b4832, { seg: 10, parent: westGrp }); // ceramic pot
for (let i = 0; i < 5; i++) box(0.05, 0.52 + (i % 2) * 0.12, 0.015, X_LOB + 0.34 + (i - 2) * 0.03, 0.52, 2.88 + ((i % 3) - 1) * 0.03, 0x2f5a3c, { ry: i * 0.7, rz: (i - 2) * 0.08, parent: westGrp });
box(0.58, 0.80, 0.025, -1.15, 1.56, Z_S - 0.04, 0x2c3438, { parent: southGrp }); // framed public-safety notice
box(0.50, 0.72, 0.01, -1.15, 1.56, Z_S - 0.055, 0xd8dfd6, { parent: southGrp });
box(0.42, 0.14, 0.01, -1.15, 1.76, Z_S - 0.062, 0xc8382e, { parent: southGrp });
box(0.26, 0.54, 0.03, -3.55, 0.26, -2.65, 0xe8c434, { rx: 0.22, parent: coreGrp }); // yellow wet-floor A-frame
box(0.26, 0.54, 0.03, -3.55, 0.26, -2.42, 0xe8c434, { rx: -0.22, parent: coreGrp });

// East wall (x = +4.20) + inner glazed partition (x = +3.35) with venetian blinds
slab(X_OFF, X_OFF + WT, 0, RH, Z_N, Z_S, 0x2a3434, { parent: eastGrp });
for (const z of [-3.15, -1.60, 0.0, 1.60, 3.15]) box(0.06, RH, 0.06, 3.35, RH / 2, z, ALUM, { parent: coreGrp });
box(0.06, 0.06, Z_S - Z_N, 3.35, 1.05, 0, ALUM, { parent: coreGrp });
box(0.06, 0.06, Z_S - Z_N, 3.35, 2.18, 0, ALUM, { parent: coreGrp });
slab(3.32, 3.38, 0, 1.05, Z_N, Z_S, 0x626a64, { parent: coreGrp });
plane(Z_S - Z_N, 1.10, clearGlass, 3.35, 1.62, 0, 0, -Math.PI / 2, coreGrp);
plane(2.4, 0.52, blindMat, 3.32, 1.92, -0.8, 0, -Math.PI / 2, coreGrp);
plane(2.4, 0.38, blindMat, 3.32, 1.98, 1.4, 0, -Math.PI / 2, coreGrp);
// Faint glow of detectives' corridor beyond inner glass
plane(4.5, 0.14, glow(0xc8ece0), 3.78, 2.74, 0, Math.PI / 2, 0, roofGrp);

// ---------------------------------------------------------------- HERO: LONG FRONT COUNTER & 5-BAY GLAZED PARTITION
slab(-0.26, 0.26, 0.11, 0.98, Z_N, Z_S, panelFrontMat, { cast: true, parent: coreGrp });
slab(-0.27, 0.27, 0.00, 0.11, Z_N, Z_S, SKIRT, { parent: coreGrp });
slab(-0.36, 0.34, 0.98, 1.04, Z_N, Z_S, woodTopMat, { cast: true, parent: coreGrp });

// Vertical mullions, transom rail & top beam
for (const z of BAYS) box(0.09, RH - 1.04, 0.09, 0.0, 1.04 + (RH - 1.04) / 2, z, MULL, { parent: coreGrp });
box(0.08, 0.07, Z_S - Z_N, 0.0, 1.74, 0, MULL, { parent: coreGrp });
box(0.09, 0.08, Z_S - Z_N, 0.0, RH - 0.04, 0, MULL, { parent: coreGrp });

// Glass panes (Bay 2 lower is OPEN SERVICE HATCH!)
for (let i = 0; i < 5; i++) {
  const za = BAYS[i] + 0.04, zb = BAYS[i + 1] - 0.04, zw = zb - za, zc = (za + zb) / 2;
  plane(zw, RH - 1.78, clearGlass, 0.0, 1.78 + (RH - 1.78) / 2, zc, 0, -Math.PI / 2, coreGrp);
  if (i !== 2) plane(zw, 0.66, clearGlass, 0.0, 1.04 + 0.34, zc, 0, -Math.PI / 2, coreGrp);
}

// Posters taped on the partition glass (exact match to s5/43!)
plane(0.56, 0.72, posterTwin, -0.02, 1.98, -1.96, 0, -Math.PI / 2, coreGrp);
plane(0.56, 0.72, posterGrid, -0.02, 1.98, -1.36, 0, -Math.PI / 2, coreGrp);
plane(0.42, 0.48, posterOrange, -0.02, 1.38, -1.80, 0, -Math.PI / 2, coreGrp);
plane(0.38, 0.46, posterSolo, -0.02, 1.38, -1.30, 0, -Math.PI / 2, coreGrp);
plane(0.42, 0.52, posterSolo, -0.02, 1.72, 1.32, 0, -Math.PI / 2, coreGrp);
// Vertical white notice strips beside the open hatch (mullions z = -1.05 & +0.45)
plane(0.14, 0.72, stripMat, -0.055, 1.66, -1.05, 0, -Math.PI / 2, coreGrp);
plane(0.14, 0.68, stripMat, -0.055, 1.54, 0.45, 0, -Math.PI / 2, coreGrp);

// Round black analogue wall clock above open hatch (10:39, 1 minute fast!)
cyl(0.24, 0.24, 0.05, -0.05, 2.52, -0.56, 0x161a1c, { seg: 20, rz: Math.PI / 2, parent: coreGrp });
const clockFace = new THREE.Mesh(new THREE.CircleGeometry(0.215, 20), clockMat);
clockFace.rotation.y = -Math.PI / 2; clockFace.position.set(-0.078, 2.52, -0.56); coreGrp.add(clockFace);

// Hanging header sign protruding behind/above hatch
plane(0.58, 0.16, headerSignMat, 0.18, 2.40, 0.30, 0, 0, coreGrp);

// Countertop equipment: LCD monitor (Bay 3), keyboard, beige fax/copier, looped cord, pamphlets
const monGrp = new THREE.Group(); monGrp.position.set(0.08, 1.04, 0.90); coreGrp.add(monGrp);
box(0.06, 0.38, 0.50, 0.08, 0.30, 0, 0x181c20, { parent: monGrp });
const monScreen = plane(0.44, 0.30, screenMats.mara, 0.048, 0.30, 0, 0, -Math.PI / 2, monGrp);
box(0.18, 0.03, 0.24, 0.08, 0.015, 0, 0x1c2024, { parent: monGrp });
box(0.06, 0.14, 0.08, 0.08, 0.08, 0, 0x1c2024, { parent: monGrp });
box(0.16, 0.025, 0.44, -0.14, 1.052, 0.90, 0x1a1e22, { parent: coreGrp }); // keyboard on lobby ledge

// Chunky beige multifunction fax/copier (z = 1.48)
box(0.48, 0.44, 0.50, 0.04, 1.26, 1.48, 0xc4c6bc, { parent: coreGrp });
box(0.42, 0.08, 0.44, 0.04, 1.50, 1.48, 0xa8aca2, { parent: coreGrp }); // scanner lid
box(0.28, 0.06, 0.34, -0.06, 1.38, 1.48, 0x2e3438, { parent: coreGrp }); // output recess
// Looped power cord below fax
const cordCurve = new THREE.QuadraticBezierCurve3(new THREE.Vector3(-0.27, 0.98, 1.36), new THREE.Vector3(-0.29, 0.80, 1.48), new THREE.Vector3(-0.27, 0.98, 1.60));
coreGrp.add(new THREE.Line(new THREE.BufferGeometry().setFromPoints(cordCurve.getPoints(10)), new THREE.LineBasicMaterial({ color: 0x121416 })));

// Brochure stands & binders on counter
for (const [z, col] of [[-2.75, 0x3b6c94], [-2.55, 0xd8dcd4], [-2.12, 0xdcded6], [0.36, 0xe2e4dc], [1.90, 0xd4dcd8], [2.42, 0xc8a432], [2.78, 0xdcded6]]) {
  box(0.12, 0.24, 0.14, -0.14, 1.16, z, col, { parent: coreGrp });
}
box(0.14, 0.18, 0.12, -0.10, 1.13, -0.92, 0xdcded4, { parent: coreGrp }); // pamphlet stand left of hatch

// ---------------------------------------------------------------- BACK OFFICE FURNITURE
// Officer's desk & swivel chair behind open hatch
box(0.92, 0.72, 1.65, 0.84, 0.36, -0.32, 0x747c78, { parent: coreGrp });
box(0.96, 0.04, 1.70, 0.84, 0.73, -0.32, 0x9aa096, { parent: coreGrp });
box(0.05, 0.34, 0.44, 0.68, 0.96, 0.18, 0x181c20, { ry: 0.45, parent: coreGrp }); // officer monitor
box(0.16, 0.02, 0.38, 0.56, 0.76, -0.28, 0x1a1e22, { parent: coreGrp }); // officer keyboard
// Corded desk phone (z = -0.80)
box(0.20, 0.08, 0.18, 0.56, 0.78, -0.80, 0xb8bcb4, { parent: coreGrp });
const handsetDesk = box(0.06, 0.05, 0.22, 0.50, 0.83, -0.80, 0xc8ccc4, { parent: coreGrp });
// Swivel chair
box(0.46, 0.08, 0.46, 1.48, 0.44, -0.30, 0x26425c, { parent: coreGrp });
box(0.08, 0.44, 0.44, 1.68, 0.68, -0.30, 0x26425c, { parent: coreGrp });
cyl(0.03, 0.03, 0.40, 1.48, 0.22, -0.30, 0x24282a, { parent: coreGrp });

// Filing cabinets, cardboard archive boxes & ring binders
for (const z of [-2.45, -1.75, -1.05, 1.95, 2.55]) {
  box(0.56, 1.28, 0.62, 2.38, 0.64, z, 0x7a8480, { parent: coreGrp });
  for (let d = 0; d < 4; d++) box(0.02, 0.24, 0.54, 2.09, 0.20 + d * 0.30, z, 0x8d9692, { parent: coreGrp });
  if (z < 0) box(0.46, 0.34, 0.50, 2.38, 1.45, z, 0x9c825c, { parent: coreGrp }); // cardboard box on top
}
// Secondary rear desk & printer
box(0.75, 0.72, 1.40, 2.35, 0.36, 0.65, 0x6f7774, { parent: coreGrp });
box(0.44, 0.34, 0.48, 2.30, 0.89, 0.85, 0xc2c4ba, { parent: coreGrp });

// ---------------------------------------------------------------- CEILING & FLUORESCENT TUBES
plane(X_OFF - X_LOB, Z_S - Z_N, ceilMat, (X_LOB + X_OFF) / 2, RH, 0, Math.PI / 2, 0, roofGrp);
const fluoMeshes = [];
const addFluo = (x, z, len = 1.45, dim = false) => {
  box(0.22, 0.06, len, x, RH - 0.03, z, 0x78807a, { parent: roofGrp });
  const fm = glow(dim ? 0x92aba0 : 0xe4fff2);
  const m = box(0.14, 0.04, len - 0.08, x, RH - 0.065, z, fm, { parent: roofGrp });
  fluoMeshes.push({ mesh: m, dim });
};
addFluo(-2.4, -1.4); addFluo(-2.4, 1.4, 1.45, true);
addFluo(1.0, -1.8); addFluo(1.0, -0.2); addFluo(1.0, 1.4);
addFluo(2.4, -1.8); addFluo(2.4, 0.0); addFluo(2.4, 1.8);

// ---------------------------------------------------------------- STANDALONE EXTERIOR (s93, hidden in world.js)
{
  slab(-14, 14, -0.60, -0.02, -16, 12, 0x161e22, { parent: extGrp });
  slab(-5.5, 5.0, 0, 0.14, -5.8, -3.2, 0x363e40, { parent: extGrp });
  // Recessed entrance canopy, 4 concrete steps, glowing RED police lamp & precinct plaque!
  box(3.4, 0.36, 1.45, -2.20, 2.75, -3.92, 0x424a4c, { parent: extGrp });
  cyl(0.11, 0.11, 0.18, -2.20, 2.86, -4.68, glow(0xff2c24), { seg: 10, parent: extGrp }); // RED globe lamp!
  plane(0.22, 0.92, plaqueMat, -0.65, 1.68, -3.36, 0, Math.PI, extGrp);
  for (let i = 0; i < 4; i++) slab(-3.6, -0.8, -0.02, 0.14 - i * 0.03, -4.6 - i * 0.32, -4.28 - i * 0.32, 0x4c5456, { parent: extGrp });
  slab(-6.5, 5.5, 2.86, 6.2, -3.4, -3.2, 0x3c4444, { parent: extGrp }); // upper facade hint
}

// ---------------------------------------------------------------- CAST FIGURES
function makeFig({ h = 1.68, coat = 0x222c30, hair = 0xd6ba82, skin = 0xdec0a4, trousers = 0x161a20, top = null, seat = false } = {}) {
  const g = new THREE.Group();
  const ty = seat ? 1.00 : 1.04, th = seat ? 0.56 : 0.74;
  if (!seat) {
    cyl(0.065, 0.055, 0.78, -0.09, 0.39, 0, trousers, { parent: g });
    cyl(0.065, 0.055, 0.78, 0.09, 0.39, 0, trousers, { parent: g });
  } else {
    box(0.34, 0.16, 0.44, 0, 0.58, 0.10, trousers, { parent: g });
  }
  box(0.38, th, 0.22, 0, ty, 0, coat, { cast: true, parent: g });
  const topY = ty + th / 2;
  if (top) box(0.16, 0.18, 0.23, 0, topY - 0.10, 0.005, top, { parent: g });
  cyl(0.048, 0.052, 0.12, 0, topY + 0.05, 0, skin, { seg: 8, parent: g }); // neck
  const armL = cyl(0.05, 0.04, 0.52, -0.23, topY - 0.24, 0.06, coat, { parent: g });
  const armR = cyl(0.05, 0.04, 0.52, 0.23, topY - 0.24, 0.06, coat, { parent: g });
  const hy = topY + 0.16;
  const head = new THREE.Mesh(new THREE.SphereGeometry(0.115, 12, 10), mat(skin));
  head.position.set(0, hy, 0); g.add(head);
  const hairM = new THREE.Mesh(new THREE.SphereGeometry(0.122, 12, 10, 0, Math.PI * 2, 0, Math.PI * 0.62), mat(hair));
  hairM.position.set(0, hy + 0.015, -0.015); g.add(hairM);
  if (hair === 0xd6ba82) box(0.24, 0.24, 0.16, 0, hy - 0.09, -0.06, hair, { parent: g }); // Vera's blonde bob
  g.userData = { armL, armR, head };
  castGrp.add(g);
  return g;
}
const vera = makeFig({ h: 1.70, coat: 0x202a2e, hair: 0xd6ba82, top: 0xe6dec8 });
// Closed pale-blue umbrella with curved wooden J-handle
const umbGrp = new THREE.Group();
cyl(0.045, 0.008, 0.72, 0, -0.36, 0, 0x8cc8dc, { seg: 8, parent: umbGrp });
cyl(0.012, 0.012, 0.16, 0, 0.08, 0, 0x6b3e1e, { seg: 6, parent: umbGrp });
box(0.07, 0.025, 0.025, 0, 0.15, -0.03, 0x6b3e1e, { parent: umbGrp });
vera.add(umbGrp); umbGrp.position.set(-0.24, 0.74, 0.10);

const officer = makeFig({ h: 1.74, coat: 0x162238, hair: 0x181a1e, top: 0xe8ecef, seat: true });
const handsetEar = box(0.05, 0.20, 0.05, 0.15, 1.40, 0.04, 0xc8ccc4, { parent: officer });
handsetEar.visible = false;

const ishida = makeFig({ h: 1.74, coat: 0x484e52, hair: 0x2a2d30, top: 0xd0d4d0 });

// ---------------------------------------------------------------- LIGHTING
const hemi = new THREE.HemisphereLight(0xdcf6ea, 0x2e4640, 1.18); scene.add(hemi);
const dir = new THREE.DirectionalLight(0xeafaf2, 0.58); dir.position.set(-4, 10, -2); scene.add(dir);
const ptLobby = new THREE.PointLight(0xdcf8ec, 2.9, 10.0, 1.5); ptLobby.position.set(-2.0, 2.55, -0.3); scene.add(ptLobby);
const ptOffice = new THREE.PointLight(0xe6fff2, 3.4, 11.0, 1.5); ptOffice.position.set(1.3, 2.55, -0.2); scene.add(ptOffice);
const ptBack = new THREE.PointLight(0xc8f0e2, 2.2, 9.0, 1.5); ptBack.position.set(2.4, 2.55, 1.4); scene.add(ptBack);
const ptRed = new THREE.PointLight(0xff382c, 3.0, 8.0, 1.6); ptRed.position.set(-2.2, 2.65, -4.4); scene.add(ptRed);

// ---------------------------------------------------------------- CAMERAS & BLOCKING
const CAMS = [
  { id: 'R1', name: 'Front Counter Master (s5/43-44)', pos: [-3.85, 1.38, -0.20], target: [0.20, 1.42, -0.15], mm: 26 },
  { id: 'R2', name: 'Vera OTS -> Officer (s5/45-48)', pos: [-1.52, 1.62, -1.42], target: [0.75, 1.32, -0.18], mm: 34 },
  { id: 'R3', name: 'Officer Reverse -> Vera', pos: [1.10, 1.44, -0.18], target: [-1.20, 1.46, -0.95], mm: 30 },
  { id: 'R4', name: 'Lobby Wide + Doors (s5/50)', pos: [-3.95, 1.35, 2.15], target: [-0.40, 1.32, -1.20], mm: 24 },
  { id: 'R5', name: 'Monitor & Fax Detail (s5/46)', pos: [-1.25, 1.42, 0.92], target: [0.10, 1.28, 1.05], mm: 42 },
  { id: 'R6', name: 'Behind-Counter Office', pos: [1.95, 1.65, -2.65], target: [0.95, 1.10, 1.40], mm: 28 },
  { id: 'R7', name: 'North Entrance Steps (s93)', pos: [-2.20, 1.50, -10.20], target: [-2.20, 1.98, -3.20], mm: 24 },
  { id: 'R8', name: 'SW Cutaway Overview', pos: [-6.80, 6.20, 6.60], target: [-0.20, 0.95, -0.10], mm: 32 },
];

const BLOCKS = [
  { id: 's5-empty', name: 'Empty Set', vera: null, off: null, ish: null, call: false, screen: 'idle', puddle: false, door: 0 },
  { id: 's5-report', name: 's5: Vera Reports', vera: [-0.72, 0, -0.58, Math.PI / 2], off: [1.12, 0, -0.28, -Math.PI / 2], ish: null, call: false, screen: 'mara', puddle: true, door: 0 },
  { id: 's5-call', name: 's5: Quiet Phone Call', vera: [-0.72, 0, -0.58, Math.PI / 2], off: [1.16, 0, -0.28, -Math.PI * 0.85], ish: null, call: true, screen: 'mara', puddle: true, door: 0 },
  { id: 's5-wait', name: 's5: Please Wait', vera: [-1.05, 0, -0.62, Math.PI * 0.42], off: [1.12, 0, -0.28, -Math.PI / 2], ish: null, call: false, screen: 'mara', puddle: true, door: 0 },
  { id: 's5-ishida', name: 's5->s6: Ishida Arrives', vera: [-1.15, 0, -0.40, Math.PI * 0.85], off: [1.12, 0, -0.28, -Math.PI / 2], ish: [-2.65, 0, 2.25, 0.45], call: false, screen: 'mara', puddle: true, door: 0 },
];

const state = { light: 'night', block: 1, screen: 'mara', door: 0 };
function applyVis({ showRoof = true, showNorth = true, showSouth = true, showWest = true, showEast = true, showExt = true } = {}) {
  roofGrp.visible = showRoof; northGrp.visible = showNorth; southGrp.visible = showSouth;
  westGrp.visible = showWest; eastGrp.visible = showEast; extGrp.visible = showExt;
  ptRed.visible = showExt;
}
function setState({ screen, door, puddleOn } = {}) {
  if (screen && screenMats[screen]) { state.screen = screen; monScreen.material = screenMats[screen]; }
  if (typeof door === 'number') {
    state.door = door;
    doorL.position.x = -door * 0.95;
    doorR.position.x = door * 0.95;
  }
  if (typeof puddleOn === 'boolean') puddle.visible = puddleOn;
}
function placeBlock(b) {
  const idx = BLOCKS.indexOf(b); if (idx >= 0) state.block = idx;
  const setF = (f, p) => { f.visible = !!p; if (p) { f.position.set(p[0], p[1], p[2]); f.rotation.y = p[3]; } };
  setF(vera, b.vera); setF(officer, b.off); setF(ishida, b.ish);
  handsetDesk.visible = !b.call;
  handsetEar.visible = !!b.call;
  officer.userData.armR.rotation.x = b.call ? -2.2 : -0.8;
  officer.userData.armL.rotation.x = -0.8;
  setState({ screen: b.screen, door: b.door, puddleOn: b.puddle });
}
function setLight(mode) {
  state.light = mode;
  const isPlan = mode === 'plan';
  scene.background.setHex(isPlan ? 0x162022 : 0x0b1214);
  hemi.intensity = isPlan ? 2.1 : 0.95;
  dir.intensity = isPlan ? 1.1 : 0.45;
  ptLobby.intensity = isPlan ? 0.5 : 2.2;
  ptOffice.intensity = isPlan ? 0.6 : 2.8;
  ptBack.intensity = isPlan ? 0.4 : 1.6;
}
placeBlock(BLOCKS[1]);
setLight('night');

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
    setLight('plan');
    applyVis({ showRoof: false, showNorth: true, showSouth: true, showWest: true, showEast: true, showExt: false });
    placeBlock(BLOCKS[1]);
    const crop = [-5.4, 5.0, -4.4, 4.2];
    const cx = (crop[0] + crop[1]) / 2, cz = (crop[2] + crop[3]) / 2;
    const cw = crop[1] - crop[0], ch = crop[3] - crop[2], asp = W / H;
    let hw = cw / 2, hh = ch / 2; if (cw / ch > asp) hh = hw / asp; else hw = hh * asp;
    ortho.left = -hw; ortho.right = hw; ortho.top = hh; ortho.bottom = -hh; ortho.updateProjectionMatrix();
    ortho.position.set(cx, 22, cz); ortho.up.set(0, 0, -1); ortho.lookAt(cx, 0, cz);
    renderer.render(scene, ortho);
    const a = proj([0, 0, 0], ortho), b = proj([1, 0, 0], ortho);
    lastMeta = {
      w: W, h: H, pxPerM: Math.hypot(b[0] - a[0], b[1] - a[1]),
      cams: CAMS.map((c) => ({ id: c.id, name: c.name, p: proj(c.pos, ortho), t: proj(c.target, ortho) })),
      labels: [
        ['PUBLIC LOBBY', [-2.6, 0, 0.2]], ['FRONT COUNTER', [0.0, 0, -2.6]], ['OPEN HATCH', [0.0, 0, -0.3]],
        ['MONITOR + FAX', [0.0, 0, 1.35]], ['OFFICER DESK', [1.1, 0, -0.82]], ['FILING / BOXES', [2.4, 0, -1.7]],
        ['BLINDS -> DETECTIVES', [3.35, 0, 0.2]], ['SLIDING DOORS (N)', [-2.2, 0, -3.2]], ['2F -> s6 STAIRS', [-2.7, 0, 3.2]],
        ['BENCH', [-4.2, 0, 0.6]], ['VERA + UMBRELLA', [-0.72, 0, -0.58]],
      ].map(([txt, pt]) => ({ txt, p: proj(pt, ortho) })),
    };
  } else if (curShot === 'over') {
    setLight('night');
    applyVis({ showRoof: false, showNorth: true, showSouth: f === 1, showWest: false, showEast: true, showExt: false });
    placeBlock(BLOCKS[f === 0 ? 1 : 0]);
    const p = f === 0 ? [-7.2, 6.4, 6.8] : [-6.8, 5.8, -6.4];
    aim(p, [-0.1, 0.9, 0.0], 32);
    renderer.render(scene, cam);
    lastMeta = { title: f === 0 ? 'SW Cutaway (s5 Active)' : 'NW Cutaway (Empty Set)' };
  } else if (curShot === 'views' || curShot === 'stills') {
    const c = CAMS[f % CAMS.length];
    setLight('night');
    const isCut = c.id === 'R8';
    applyVis({ showRoof: !isCut, showNorth: true, showSouth: !isCut, showWest: !isCut, showEast: true, showExt: c.id === 'R7' });
    placeBlock(BLOCKS[curShot === 'stills' ? 0 : (c.id === 'R2' ? 2 : c.id === 'R4' ? 3 : 1)]);
    aim(c.pos, c.target, c.mm);
    renderer.render(scene, cam);
    lastMeta = { id: c.id, name: c.name, mm: c.mm };
  } else if (curShot === 'block') {
    const b = BLOCKS[f % BLOCKS.length];
    setLight('night');
    applyVis({ showRoof: false, showNorth: true, showSouth: true, showWest: false, showEast: true, showExt: false });
    placeBlock(b);
    aim([-5.4, 4.8, 4.6], [-0.4, 0.9, 0.0], 34);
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
