// Kaneko's New Noodle Bar — Brick Railway Arch near Kanda Station (nw_s100 & final_scene_new)
// "A tiny place in a brick railway arch near the station. Steam. One warm bulb.
//  Above the counter, the old hand-painted sign. Faded. Unmistakable."
//
// Locked to:
//   - public/film/img/s100/{158,159,160,161,320,1676,1678,1679,1682,1685}-*.jpg & gap-1686-beyond-the-curtain.png
//   - public/film/img/final_scene_new/{100-01..100-05}-*.jpg & style-sheets/continuity.md
//
// Units: metres, true compass North = -z, East = +x (street), South = +z, West = -x (zero rotation).
// Clear interior: x = -2.80..+2.80 (5.60 m), z = -2.80..+2.40 (5.20 m, 29.1 m^2), H = 3.15 m.
//   - Kitchen galley (recessed behind red-brick arch at z = -0.85): z = -2.80..-1.06
//   - Counter & seating room (cobblestone floor): z = -0.64..+2.40
//   - East street doorway & sliding glass (x = +2.80..+3.16): open N doorway + closed S frosted panel
// Mounts live inside world.js inside the N-S Yamanote brick-arch gado-shita bay just north of
// Kanda Station at (67.00, 0.14, -49.00) with extGrp hidden (bay x=62.8..70.2, z=-53.4..-44.6).
//
// Jobs (window.GB.setShot):
//   'plan'   — 0 = north-up architectural floor plan
//   'over'   — 0..3 = SW hero cutaway, SE reverse cutaway, NE kitchen cutaway, exterior 3-bay viaduct
//   'views'  — 0..9 = empty set cameras N1-N10
//   'stills' — 0..9 = staged story cameras N1-N10 (covers BOTH shipped s100 & final_scene_new alt ending!)
//   'block'  — 0..7 = annotated top-down blocking stages

import * as THREE from 'three';

const Q = new URLSearchParams(location.search);
const W = +(Q.get('w') || 1280), H = +(Q.get('h') || 720);

// Interior bounds (local origin at center of shop floor, y = 0)
const X0 = -2.80, X1 = 2.80, Z_N = -2.80, Z_S = 2.40, Z_ARCH = -0.85, RH = 3.15, WT = 0.24;
const ARCH_X0 = -2.05, ARCH_X1 = 1.90, ARCH_SPRING = 1.58, ARCH_CROWN = 2.58;
const DOOR_Z0 = -0.45, DOOR_ZM = 0.80, DOOR_Z1 = 2.05, DOOR_H = 2.18;

const renderer = new THREE.WebGLRenderer({ antialias: true, preserveDrawingBuffer: true });
renderer.setSize(W, H);
renderer.setPixelRatio(1);
renderer.shadowMap.enabled = true;
renderer.shadowMap.type = THREE.PCFShadowMap;
renderer.toneMapping = THREE.ACESFilmicToneMapping;
renderer.toneMappingExposure = 1.12;
renderer.outputColorSpace = THREE.SRGBColorSpace;
document.body.appendChild(renderer.domElement);

const scene = new THREE.Scene();
scene.background = new THREE.Color(0x0b151d);
scene.fog = new THREE.FogExp2(0x0d1922, 0.016);

const lensFov = (mm, aspect = W / H) => 2 * Math.atan(18 / (mm * Math.max(aspect, 0.5) / (16 / 9))) * 180 / Math.PI;
const cam = new THREE.PerspectiveCamera(lensFov(28), W / H, 0.06, 180);
const ortho = new THREE.OrthographicCamera(-4.2, 4.2, 3.8, -3.8, 0.1, 80);

// ---------------------------------------------------------------- helpers
let meshCount = 0;
function makeTex(w, h, fn, { repX = 1, repY = 1 } = {}) {
  const c = document.createElement('canvas'); c.width = w; c.height = h;
  fn(c.getContext('2d'), w, h);
  const t = new THREE.CanvasTexture(c);
  t.colorSpace = THREE.SRGBColorSpace;
  t.wrapS = t.wrapT = THREE.RepeatWrapping;
  t.repeat.set(repX, repY);
  return t;
}
const matCache = new Map();
function mat(hex, extra = {}) {
  const k = hex + JSON.stringify(extra);
  if (matCache.has(k)) return matCache.get(k);
  const m = new THREE.MeshStandardMaterial({ color: hex, roughness: 0.78, metalness: 0.05, ...extra });
  matCache.set(k, m); return m;
}
const glow = (hex, extra = {}) => new THREE.MeshBasicMaterial({ color: hex, ...extra });
const toMat = (m) => (typeof m === 'number' ? mat(m) : m);

function box(w, h, d, x, y, z, m, { rx = 0, ry = 0, rz = 0, cast = true, recv = true, parent = scene } = {}) {
  const g = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), Array.isArray(m) ? m : toMat(m));
  g.position.set(x, y, z); g.rotation.set(rx, ry, rz);
  g.castShadow = cast; g.receiveShadow = recv;
  parent.add(g); meshCount++; return g;
}
function slab(x0, x1, y0, y1, z0, z1, m, opts = {}) {
  return box(x1 - x0, y1 - y0, z1 - z0, (x0 + x1) / 2, (y0 + y1) / 2, (z0 + z1) / 2, m, opts);
}
function cyl(rt, rb, h, x, y, z, m, { seg = 14, rx = 0, ry = 0, rz = 0, open = false, cast = true, recv = true, parent = scene } = {}) {
  const g = new THREE.Mesh(new THREE.CylinderGeometry(rt, rb, h, seg, 1, open), toMat(m));
  g.position.set(x, y, z); g.rotation.set(rx, ry, rz);
  g.castShadow = cast; g.receiveShadow = recv;
  parent.add(g); meshCount++; return g;
}
function sph(r, x, y, z, m, { seg = 12, sx = 1, sy = 1, sz = 1, parent = scene } = {}) {
  const g = new THREE.Mesh(new THREE.SphereGeometry(r, seg, Math.max(8, seg - 2)), toMat(m));
  g.position.set(x, y, z); g.scale.set(sx, sy, sz);
  parent.add(g); meshCount++; return g;
}
function plane(w, h, m, x, y, z, rx = 0, ry = 0, parent = scene, { double = false, rz = 0 } = {}) {
  const mm = toMat(m); if (double) mm.side = THREE.DoubleSide;
  const g = new THREE.Mesh(new THREE.PlaneGeometry(w, h), mm);
  g.position.set(x, y, z); g.rotation.set(rx, ry, rz);
  g.receiveShadow = true; parent.add(g); meshCount++; return g;
}
function addWire(a, b, sag, parent, color = 0x181c20, r = 0.008) {
  const va = new THREE.Vector3(...a), vb = new THREE.Vector3(...b);
  const mid = va.clone().lerp(vb, 0.5); mid.y -= sag;
  const curve = new THREE.QuadraticBezierCurve3(va, mid, vb);
  const g = new THREE.Mesh(new THREE.TubeGeometry(curve, 12, r, 4, false), mat(color, { roughness: 0.9 }));
  parent.add(g); meshCount++; return g;
}

// ---------------------------------------------------------------- procedural PBR textures
function makeBrickTex(baseA, baseB, mortar, soot = 0.28) {
  return makeTex(512, 512, (c, w, h) => {
    c.fillStyle = mortar; c.fillRect(0, 0, w, h);
    const rows = 16, cols = 8, rh = h / rows, cw = w / cols;
    let seed = 42;
    const rnd = () => { seed = (seed * 1664525 + 1013904223) >>> 0; return seed / 4294967296; };
    for (let r = 0; r < rows; r++) {
      const off = (r % 2) * (cw * 0.5);
      for (let k = -1; k <= cols; k++) {
        const bx = k * cw + off + 2.2, by = r * rh + 2.2;
        const t = rnd();
        const cr = Math.round(baseA[0] + (baseB[0] - baseA[0]) * t + (rnd() - 0.5) * 18);
        const cg = Math.round(baseA[1] + (baseB[1] - baseA[1]) * t + (rnd() - 0.5) * 14);
        const cb = Math.round(baseA[2] + (baseB[2] - baseA[2]) * t + (rnd() - 0.5) * 12);
        c.fillStyle = `rgb(${cr},${cg},${cb})`;
        c.fillRect(bx, by, cw - 4.4, rh - 4.4);
        // subtle soot patch
        if (rnd() < soot) {
          c.fillStyle = `rgba(14,10,8,${0.18 + rnd() * 0.34})`;
          c.fillRect(bx, by, cw - 4.4, rh - 4.4);
        }
        // top highlight
        c.fillStyle = 'rgba(255,210,175,0.06)';
        c.fillRect(bx, by, cw - 4.4, 2.5);
      }
    }
    // vertical grime streaks
    for (let i = 0; i < 60; i++) {
      c.fillStyle = `rgba(10,12,12,${0.03 + rnd() * 0.06})`;
      c.fillRect(rnd() * w, 0, 2 + rnd() * 14, h);
    }
  });
}
const brickIntTex = makeBrickTex([116, 62, 44], [68, 36, 26], '#26201c', 0.35);
const brickIntMat = new THREE.MeshStandardMaterial({ map: brickIntTex, roughness: 0.88, metalness: 0.02 });
const brickExtTex = makeBrickTex([108, 66, 48], [62, 40, 30], '#22201e', 0.42);
brickExtTex.repeat.set(1.6, 1.2);
const brickExtMat = new THREE.MeshStandardMaterial({ map: brickExtTex, roughness: 0.82, metalness: 0.04 });
const voussoirMat = mat(0x6e3a28, { roughness: 0.85 });
const voussoirDarkMat = mat(0x4c281c, { roughness: 0.88 });

const cobbleTex = makeTex(512, 512, (c, w, h) => {
  c.fillStyle = '#181c20'; c.fillRect(0, 0, w, h);
  let s = 17; const r = () => { s = (s * 1664525 + 1013904223) >>> 0; return s / 4294967296; };
  const rows = 12, cols = 8, rh = h / rows, cw = w / cols;
  for (let i = 0; i < rows; i++) {
    const off = (i % 2) * cw * 0.45;
    for (let j = -1; j <= cols; j++) {
      const v = 42 + Math.round(r() * 34);
      const b = v + 6;
      c.fillStyle = `rgb(${v},${v + 2},${b})`;
      c.fillRect(j * cw + off + 3, i * rh + 3, cw - 6, rh - 6);
      c.fillStyle = `rgba(180,210,235,${0.04 + r() * 0.08})`;
      c.fillRect(j * cw + off + 5, i * rh + 5, (cw - 10) * 0.6, 4);
    }
  }
}, { repX: 2.2, repY: 1.6 });
const cobbleMat = new THREE.MeshStandardMaterial({ map: cobbleTex, roughness: 0.42, metalness: 0.14 });

const kitchenTileTex = makeTex(256, 256, (c, w, h) => {
  c.fillStyle = '#252a2e'; c.fillRect(0, 0, w, h);
  for (let y = 0; y < 8; y++) for (let x = 0; x < 8; x++) {
    const v = 64 + ((x * 7 + y * 13) % 16);
    c.fillStyle = `rgb(${v},${v + 4},${v + 6})`;
    c.fillRect(x * 32 + 2, y * 32 + 2, 28, 28);
  }
}, { repX: 3, repY: 1.4 });
const kitchenTileMat = new THREE.MeshStandardMaterial({ map: kitchenTileTex, roughness: 0.48, metalness: 0.08 });

const corrMetalTex = makeTex(256, 256, (c, w, h) => {
  c.fillStyle = '#4c5458'; c.fillRect(0, 0, w, h);
  for (let x = 0; x < w; x += 12) {
    const g = c.createLinearGradient(x, 0, x + 12, 0);
    g.addColorStop(0, '#323a3e'); g.addColorStop(0.4, '#667076'); g.addColorStop(0.75, '#464e52'); g.addColorStop(1, '#2d3438');
    c.fillStyle = g; c.fillRect(x, 0, 12, h);
  }
  for (let i = 0; i < 40; i++) {
    c.fillStyle = 'rgba(20,16,12,0.08)';
    c.fillRect((i * 37) % w, (i * 53) % h, 18, 42);
  }
}, { repX: 2, repY: 1 });
const corrMetalMat = new THREE.MeshStandardMaterial({ map: corrMetalTex, roughness: 0.56, metalness: 0.42 });

const shutterTex = makeTex(256, 256, (c, w, h) => {
  c.fillStyle = '#262c30'; c.fillRect(0, 0, w, h);
  for (let y = 0; y < h; y += 10) {
    c.fillStyle = '#384046'; c.fillRect(0, y, w, 5);
    c.fillStyle = '#1b2024'; c.fillRect(0, y + 5, w, 5);
  }
}, { repX: 1.5, repY: 1.4 });
const shutterMat = new THREE.MeshStandardMaterial({ map: shutterTex, roughness: 0.62, metalness: 0.32 });

const walnutTex = makeTex(512, 256, (c, w, h) => {
  c.fillStyle = '#4e311d'; c.fillRect(0, 0, w, h);
  for (let y = 0; y < h; y += 2) {
    const v = Math.sin(y * 0.14) * 10 + Math.sin(y * 0.037) * 8;
    c.fillStyle = `rgb(${78 + v},${48 + v * 0.65},${28 + v * 0.4})`;
    c.fillRect(0, y, w, 2);
  }
  // oil-worn sheen patches along eating edge
  const g = c.createLinearGradient(0, h * 0.4, 0, h);
  g.addColorStop(0, 'rgba(195,135,78,0.0)'); g.addColorStop(1, 'rgba(195,135,78,0.18)');
  c.fillStyle = g; c.fillRect(0, 0, w, h);
});
const walnutMat = new THREE.MeshStandardMaterial({ map: walnutTex, roughness: 0.38, metalness: 0.04 });
const darkWoodMat = mat(0x2d1e14, { roughness: 0.72 });
const steelMat = mat(0x9aa4a8, { roughness: 0.32, metalness: 0.72 });
const norenMat = mat(0x13264a, { roughness: 0.90, side: THREE.DoubleSide });
const plasterMat = mat(0x887f6d, { roughness: 0.90 });

// Iconic hand-painted wooden sign: 金子 (KANEKO) + lifted chopsticks & noodle bowl (vector strokes — no CJK font!)
const kanekoSignTex = makeTex(360, 440, (c, w, h) => {
  // Aged cream-ochre weathered cedar board
  const bg = c.createLinearGradient(0, 0, w, h);
  bg.addColorStop(0, '#c8b48c'); bg.addColorStop(0.55, '#b8a074'); bg.addColorStop(1, '#8c744c');
  c.fillStyle = bg; c.fillRect(0, 0, w, h);
  // Subtle wood grain & soot border
  for (let x = 0; x < w; x += 3) {
    c.fillStyle = `rgba(62,42,18,${0.04 + Math.sin(x * 0.19) * 0.025})`;
    c.fillRect(x, 0, 2, h);
  }
  const vg = c.createRadialGradient(w * 0.48, h * 0.45, w * 0.2, w * 0.5, h * 0.5, w * 0.72);
  vg.addColorStop(0, 'rgba(0,0,0,0)'); vg.addColorStop(1, 'rgba(26,18,10,0.52)');
  c.fillStyle = vg; c.fillRect(0, 0, w, h);
  c.strokeStyle = '#3a2a18'; c.lineWidth = 5; c.strokeRect(4, 4, w - 8, h - 8);

  // Brush-stroke helper
  const ink = '#1a1b18';
  c.strokeStyle = ink; c.fillStyle = ink; c.lineCap = 'round'; c.lineJoin = 'round';
  const stroke = (pts, lw) => {
    c.lineWidth = lw; c.beginPath();
    c.moveTo(pts[0][0], pts[0][1]);
    for (let i = 1; i < pts.length; i++) c.lineTo(pts[i][0], pts[i][1]);
    c.stroke();
  };
  // 金 (top kanji, x center ~118, y ~48..208)
  stroke([[122, 46], [84, 96], [42, 134]], 15);
  stroke([[120, 50], [160, 92], [198, 124]], 16);
  stroke([[78, 122], [162, 114]], 13);
  stroke([[66, 158], [174, 148]], 13);
  stroke([[120, 120], [119, 198]], 14);
  stroke([[84, 174], [96, 190]], 11);
  stroke([[156, 166], [142, 188]], 11);
  stroke([[48, 206], [120, 198], [192, 194]], 15);

  // 子 (bottom kanji, x center ~118, y ~252..402)
  stroke([[72, 260], [164, 248], [122, 294]], 14);
  stroke([[120, 292], [124, 344], [116, 392], [92, 378]], 15);
  stroke([[46, 336], [122, 326], [196, 318]], 15);

  // Hand-drawn ramen bowl & lifted chopsticks on right side (x ~272)
  c.lineWidth = 4.5;
  // Chopsticks slanted from right
  stroke([[346, 204], [250, 224]], 5.5);
  stroke([[346, 222], [254, 236]], 5.5);
  // Hanging noodles
  c.lineWidth = 2.6;
  for (let i = 0; i < 6; i++) {
    const nx = 264 + i * 6.2;
    c.beginPath(); c.moveTo(nx, 232);
    c.bezierCurveTo(nx - 4, 258, nx + 5, 278, nx - 1, 306);
    c.stroke();
  }
  // Bowl rim & body
  c.lineWidth = 5;
  c.beginPath(); c.ellipse(282, 308, 44, 14, 0, 0, Math.PI * 2); c.stroke();
  c.beginPath(); c.moveTo(238, 308);
  c.quadraticCurveTo(244, 368, 282, 372);
  c.quadraticCurveTo(320, 368, 326, 308);
  c.stroke();
  // Foot ring & bowl wave stripe
  c.beginPath(); c.moveTo(260, 370); c.lineTo(256, 386); c.lineTo(308, 386); c.lineTo(304, 370); c.stroke();
  c.lineWidth = 2.5;
  c.beginPath(); c.moveTo(244, 328); c.quadraticCurveTo(282, 342, 320, 328); c.stroke();
});
const kanekoSignMat = new THREE.MeshStandardMaterial({ map: kanekoSignTex, roughness: 0.68, emissive: 0x6c4c24, emissiveIntensity: 0.56 });

// Taped yellowed handwritten menu sheet on right glass panel
const menuSheetTex = makeTex(192, 240, (c, w, h) => {
  c.fillStyle = '#c8b482'; c.fillRect(0, 0, w, h);
  c.fillStyle = 'rgba(40,30,18,0.68)';
  for (let col = 0; col < 5; col++) {
    const x = 28 + col * 32;
    for (let k = 0; k < 6 + (col % 3); k++) {
      c.fillRect(x, 26 + k * 24 + ((col * 7 + k * 5) % 6), 12 + (k % 2) * 5, 10 + (col % 3) * 3);
    }
  }
  c.fillStyle = 'rgba(230,225,200,0.65)';
  c.fillRect(4, 4, 24, 10); c.fillRect(w - 28, 4, 24, 10);
});
const menuSheetMat = new THREE.MeshStandardMaterial({ map: menuSheetTex, roughness: 0.85, side: THREE.DoubleSide });

// TV screens (Kurose + Ishida inset evening news / weather / off)
const tvNewsMat = glow(0xffffff, {
  map: makeTex(256, 192, (c, w, h) => {
    c.fillStyle = '#5a7082'; c.fillRect(0, 0, w, h);
    // Kurose in dark suit between reporters
    c.fillStyle = '#18222c'; c.fillRect(72, 92, 112, 72);
    c.fillStyle = '#c8a88e'; c.beginPath(); c.arc(128, 66, 20, 0, Math.PI * 2); c.fill();
    c.fillStyle = '#7e868c'; c.fillRect(108, 42, 40, 14); // grey hair
    c.fillStyle = '#eef4f8'; c.fillRect(120, 92, 16, 28); // shirt
    c.fillStyle = '#22384c'; c.fillRect(125, 96, 6, 24);  // tie
    // Camera flash burst
    c.fillStyle = 'rgba(255,255,255,0.85)'; c.beginPath(); c.arc(62, 54, 11, 0, Math.PI * 2); c.fill();
    // Ishida uniform inset box (right)
    c.fillStyle = '#dce6ec'; c.fillRect(192, 44, 52, 68);
    c.fillStyle = '#1d2b3a'; c.fillRect(202, 82, 32, 30);
    c.fillStyle = '#c6a288'; c.beginPath(); c.arc(218, 68, 10, 0, Math.PI * 2); c.fill();
    c.fillStyle = '#14202c'; c.fillRect(204, 52, 28, 10); // police cap
    // News chyron ticker
    c.fillStyle = '#0c1824'; c.fillRect(0, 156, w, 36);
    c.fillStyle = '#e8eef4'; c.fillRect(10, 164, 54, 18);
    c.fillStyle = '#142230'; c.font = 'bold 11px sans-serif'; c.fillText('NEWS', 20, 177);
    c.fillStyle = '#d4e2ec'; c.font = '10px sans-serif'; c.fillText('KUROSE · INQUIRY', 74, 177);
  }),
});
const tvWeatherMat = glow(0xffffff, {
  map: makeTex(256, 192, (c, w, h) => {
    c.fillStyle = '#1c4668'; c.fillRect(0, 0, w, h);
    c.fillStyle = '#5c9678'; c.beginPath(); c.ellipse(128, 102, 56, 36, -0.35, 0, Math.PI * 2); c.fill();
    c.fillStyle = '#9ad2f4'; c.font = 'bold 16px sans-serif'; c.fillText('TOKYO 8C RAIN', 58, 42);
  }),
});
const tvOffMat = mat(0x161b1e, { roughness: 0.28, metalness: 0.2 });

// Soft radial glow & steam sprites
const haloTex = makeTex(128, 128, (c, w, h) => {
  const g = c.createRadialGradient(w / 2, h / 2, 2, w / 2, h / 2, w / 2);
  g.addColorStop(0, 'rgba(255,214,132,0.72)');
  g.addColorStop(0.28, 'rgba(255,176,82,0.28)');
  g.addColorStop(1, 'rgba(255,140,40,0)');
  c.fillStyle = g; c.fillRect(0, 0, w, h);
});
const steamTex = makeTex(128, 128, (c, w, h) => {
  const g = c.createRadialGradient(w / 2, h / 2, 6, w / 2, h / 2, w / 2);
  g.addColorStop(0, 'rgba(235,232,226,0.34)');
  g.addColorStop(0.55, 'rgba(218,220,224,0.12)');
  g.addColorStop(1, 'rgba(210,215,220,0)');
  c.fillStyle = g; c.fillRect(0, 0, w, h);
});
function addPuddle(x, z, rw, rd, r, g, b, a, y, parent) {
  const m = new THREE.MeshBasicMaterial({
    map: makeTex(128, 128, (c, w, h) => {
      const gr = c.createRadialGradient(w / 2, h / 2, 4, w / 2, h / 2, w / 2);
      gr.addColorStop(0, `rgba(${r},${g},${b},${a})`); gr.addColorStop(1, `rgba(${r},${g},${b},0)`);
      c.fillStyle = gr; c.fillRect(0, 0, w, h);
    }), transparent: true, depthWrite: false,
  });
  return plane(rw, rd, m, x, y, z, -Math.PI / 2, 0, parent);
}

// ---------------------------------------------------------------- visibility groups
const coreGrp = new THREE.Group(); scene.add(coreGrp);
const roofGrp = new THREE.Group(); scene.add(roofGrp);
const westGrp = new THREE.Group(); scene.add(westGrp);
const southGrp = new THREE.Group(); scene.add(southGrp);
const eastGrp = new THREE.Group(); scene.add(eastGrp);
const northGrp = new THREE.Group(); scene.add(northGrp);
const extGrp = new THREE.Group(); scene.add(extGrp);
const castGrp = new THREE.Group(); scene.add(castGrp);
const rainGrp = new THREE.Group(); extGrp.add(rainGrp);
const trainGrp = new THREE.Group(); extGrp.add(trainGrp);
const steamGrp = new THREE.Group(); coreGrp.add(steamGrp);
const groups = { coreGrp, roofGrp, westGrp, southGrp, eastGrp, northGrp, extGrp, castGrp, rainGrp, trainGrp };

// ---------------------------------------------------------------- 1. Floors & Ceiling
slab(X0 - 0.1, X1 + 0.36, -0.14, 0.0, Z_N - 0.1, Z_S + 0.1, 0x1a1e22, { parent: coreGrp });
slab(X0, X1, 0.0, 0.016, Z_ARCH, Z_S, cobbleMat, { cast: false, parent: coreGrp });       // seating cobblestone
slab(X0, X1, 0.0, 0.014, Z_N, Z_ARCH, kitchenTileMat, { cast: false, parent: coreGrp });   // kitchen tiles
addPuddle(2.15, 0.18, 2.2, 2.1, 96, 152, 210, 0.18, 0.020, coreGrp);  // cool street bounce inside door
addPuddle(0.45, 0.85, 3.6, 2.0, 255, 178, 92, 0.14, 0.020, coreGrp);  // warm bulb bounce on cobbles
// Exposed dark-timber + concrete railway-arch ceiling
slab(X0 - 0.1, X1 + 0.36, RH, RH + 0.16, Z_N - 0.1, Z_S + 0.1, 0x1f2224, { parent: roofGrp });
for (let x = X0 + 0.35; x < X1; x += 0.92) {
  box(0.10, 0.12, Z_S - Z_N, x, RH - 0.06, (Z_N + Z_S) / 2, 0x261f1a, { parent: roofGrp });
}

// ---------------------------------------------------------------- 2. Real 3D Red-Brick Arch Counter Wall (z = -0.85)
{
  const archT = 0.44, z0 = Z_ARCH - archT / 2, z1 = Z_ARCH + archT / 2;
  // Flanking solid red-brick piers
  slab(X0, ARCH_X0, 0, RH, z0, z1, brickIntMat, { parent: coreGrp });
  slab(ARCH_X1, X1, 0, RH, z0, z1, brickIntMat, { parent: coreGrp });
  // Segmental arch math: passes through (ARCH_X0, ARCH_SPRING), (cx, ARCH_CROWN), (ARCH_X1, ARCH_SPRING)
  const cx = (ARCH_X0 + ARCH_X1) / 2;
  const half = (ARCH_X1 - ARCH_X0) / 2;
  const rise = ARCH_CROWN - ARCH_SPRING;
  const R = (half * half + rise * rise) / (2 * rise);
  const cy = ARCH_CROWN - R;
  const angMax = Math.asin(half / R);
  const segs = 25;
  const dAng = (angMax * 2) / segs;
  const ringThick = 0.24;
  for (let i = 0; i < segs; i++) {
    const a = -angMax + (i + 0.5) * dAng;
    const rm = R + ringThick / 2;
    const vx = cx + Math.sin(a) * rm;
    const vy = cy + Math.cos(a) * rm;
    const vw = R * dAng * 0.94;
    box(vw, ringThick, archT + 0.04, vx, vy, Z_ARCH, i % 2 ? voussoirMat : voussoirDarkMat, { rz: -a, parent: coreGrp });
    // Second outer header course
    const rm2 = R + ringThick + 0.09;
    box(vw * 1.04, 0.14, archT + 0.01, cx + Math.sin(a) * rm2, cy + Math.cos(a) * rm2, Z_ARCH, i % 2 ? voussoirDarkMat : voussoirMat, { rz: -a, parent: coreGrp });
    // Brick spandrel infill column from arch outer ring up to RH
    const xL = cx + Math.sin(a - dAng / 2) * (R + ringThick * 0.85);
    const xR = cx + Math.sin(a + dAng / 2) * (R + ringThick * 0.85);
    const yBot = cy + Math.cos(a) * (R + ringThick * 0.88);
    if (yBot < RH) slab(Math.min(xL, xR) - 0.02, Math.max(xL, xR) + 0.02, yBot, RH, z0, z1, brickIntMat, { parent: coreGrp });
  }
  // Exposed brick springer stone impost blocks
  box(0.32, 0.08, archT + 0.06, ARCH_X0 - 0.12, ARCH_SPRING, Z_ARCH, 0x383430, { parent: coreGrp });
  box(0.32, 0.08, archT + 0.06, ARCH_X1 + 0.12, ARCH_SPRING, Z_ARCH, 0x383430, { parent: coreGrp });
}

// Iconic faded hand-painted 金子 sign suspended off the arch face on twin wires (s100/1676!)
{
  const sg = new THREE.Group(); sg.position.set(-0.48, 2.28, Z_ARCH + 0.27); coreGrp.add(sg);
  box(0.76, 0.92, 0.028, 0, 0, 0, [darkWoodMat, darkWoodMat, darkWoodMat, darkWoodMat, kanekoSignMat, darkWoodMat], { parent: sg });
  cyl(0.005, 0.005, 0.42, -0.28, 0.65, -0.01, 0x222222, { seg: 6, parent: sg });
  cyl(0.005, 0.005, 0.42, 0.28, 0.65, -0.01, 0x222222, { seg: 6, parent: sg });
}

// Single bare warm incandescent Edison bulb dangling on twisted cord from arch crown
const bulbGrp = new THREE.Group(); bulbGrp.position.set(0.38, 2.18, Z_ARCH + 0.02); coreGrp.add(bulbGrp);
cyl(0.006, 0.006, 0.46, 0, 0.26, 0, 0x161616, { seg: 6, parent: bulbGrp });
cyl(0.024, 0.020, 0.05, 0, 0.04, 0, 0x5c4228, { seg: 10, parent: bulbGrp }); // brass socket
const bulbMesh = sph(0.042, 0, -0.015, 0, glow(0xffe6a8), { sy: 1.25, parent: bulbGrp });
const bulbHalo = new THREE.Sprite(new THREE.SpriteMaterial({ map: haloTex, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending }));
bulbHalo.scale.set(0.78, 0.78, 1); bulbHalo.position.set(0, -0.02, 0); bulbGrp.add(bulbHalo);

// ---------------------------------------------------------------- 3. Enclosure Walls (N, W, S) & East Doorway
// North kitchen rear wall: corrugated metal (W half) + dark slatted roll-up shutter (E half, s100/158!)
slab(X0 - WT, 0.20, 0, RH, Z_N - WT, Z_N, corrMetalMat, { parent: northGrp });
slab(0.20, X1 + WT, 0, RH, Z_N - WT, Z_N, brickIntMat, { parent: northGrp });
plane(2.15, 2.15, shutterMat, 1.38, 1.08, Z_N + 0.02, 0, 0, northGrp);
// West wall: corrugated metal inside kitchen, raw dark brick in seating room
slab(X0 - WT, X0, 0, RH, Z_N, Z_ARCH, corrMetalMat, { parent: westGrp });
slab(X0 - WT, X0, 0, RH, Z_ARCH, Z_S, brickIntMat, { parent: westGrp });
// Hanging menu strips & coat hooks on west seating wall
for (let i = 0; i < 4; i++) {
  box(0.015, 0.56, 0.16, X0 + 0.02, 1.72, 0.35 + i * 0.26, i % 2 ? 0xc2ae7c : 0xb49f6c, { parent: westGrp });
}
box(0.04, 0.06, 0.72, X0 + 0.02, 1.65, 1.72, darkWoodMat, { parent: westGrp });
// South wall: dark timber wainscoting + cream-ochre plaster above (gap-1686 right edge!)
slab(X0 - WT, X1 + WT, 0, 1.05, Z_S, Z_S + WT, darkWoodMat, { parent: southGrp });
slab(X0 - WT, X1 + WT, 1.05, RH, Z_S, Z_S + WT, plasterMat, { parent: southGrp });
box(X1 - X0, 0.05, 0.05, 0, 1.06, Z_S - 0.02, 0x3e2a1b, { parent: southGrp }); // dado rail
for (let x = X0 + 0.2; x < X1; x += 0.95) box(0.06, RH, 0.04, x, RH / 2, Z_S - 0.02, darkWoodMat, { parent: southGrp });

// East street wall (x = X1..X1+0.36) — framed glass doorway + outer brick viaduct arch ring!
{
  const ex0 = X1, ex1 = X1 + 0.36;
  slab(ex0, ex1, 0, RH, Z_N, DOOR_Z0, brickExtMat, { parent: eastGrp });
  slab(ex0, ex1, 0, RH, DOOR_Z1, Z_S, brickExtMat, { parent: eastGrp });
  slab(ex0, ex1, DOOR_H, RH, DOOR_Z0, DOOR_Z1, brickExtMat, { parent: eastGrp });
  // Dark bronze-brown aluminum sliding door surround frame
  const fm = mat(0x28211b, { roughness: 0.45, metalness: 0.35 });
  box(0.10, DOOR_H, 0.06, X1 + 0.14, DOOR_H / 2, DOOR_Z0, fm, { parent: eastGrp });
  box(0.10, DOOR_H, 0.06, X1 + 0.14, DOOR_H / 2, DOOR_ZM, fm, { parent: eastGrp });
  box(0.10, DOOR_H, 0.06, X1 + 0.14, DOOR_H / 2, DOOR_Z1, fm, { parent: eastGrp });
  box(0.12, 0.06, DOOR_Z1 - DOOR_Z0 + 0.08, X1 + 0.14, DOOR_H - 0.02, (DOOR_Z0 + DOOR_Z1) / 2, fm, { parent: eastGrp });
  box(0.14, 0.04, DOOR_Z1 - DOOR_Z0 + 0.08, X1 + 0.14, 0.02, (DOOR_Z0 + DOOR_Z1) / 2, 0x3b4044, { parent: eastGrp });
  // Closed south sliding panel (z = DOOR_ZM..DOOR_Z1): kickplate + condensation frosted glass + taped menu sheet!
  const pw = DOOR_Z1 - DOOR_ZM, pz = (DOOR_ZM + DOOR_Z1) / 2;
  box(0.03, 0.88, pw - 0.06, X1 + 0.16, 0.46, pz, 0x26323a, { parent: eastGrp });
  box(0.05, 0.05, pw - 0.04, X1 + 0.16, 0.90, pz, fm, { parent: eastGrp });
  box(0.015, 1.24, pw - 0.08, X1 + 0.16, 1.54, pz, mat(0x7ca2ba, { transparent: true, opacity: 0.34, roughness: 0.25 }), { cast: false, parent: eastGrp });
  plane(0.52, 0.64, menuSheetMat, X1 + 0.13, 1.58, pz, 0, -Math.PI / 2, eastGrp, { double: true });
  // Slightly offset inner slid-back left door edge tucked behind south panel
  box(0.03, DOOR_H - 0.08, 0.06, X1 + 0.10, DOOR_H / 2, DOOR_ZM + 0.06, fm, { parent: eastGrp });

  // Outer brick arch facade ring + timber eaves canopy + 2 warm glowing paper chochin lanterns (100-03!)
  box(0.52, 0.10, 3.15, ex1 + 0.24, 2.38, (DOOR_Z0 + DOOR_Z1) / 2, 0x261c14, { rz: -0.18, parent: eastGrp });
  for (const lz of [DOOR_Z0 - 0.22, DOOR_Z1 + 0.22]) {
    cyl(0.008, 0.008, 0.18, ex1 + 0.40, 2.26, lz, 0x1a1a1a, { seg: 6, parent: eastGrp });
    sph(0.14, ex1 + 0.40, 2.02, lz, glow(0xffe0a2), { sy: 1.48, parent: eastGrp });
    cyl(0.08, 0.08, 0.03, ex1 + 0.40, 2.22, lz, 0x1e1610, { seg: 10, parent: eastGrp });
    cyl(0.08, 0.08, 0.03, ex1 + 0.40, 1.82, lz, 0x1e1610, { seg: 10, parent: eastGrp });
  }
  // Exterior outer segmental brick arch trim around shopfront (clamped cleanly inside RH)
  const oc = (DOOR_Z0 + DOOR_Z1) / 2, oR = 2.05, oCy = 1.18;
  for (let i = 0; i < 15; i++) {
    const a = -0.82 + (i / 14) * 1.64;
    const vy = oCy + Math.cos(a) * oR;
    if (vy > 2.38 && vy < RH - 0.08) {
      box(0.08, 0.22, 0.22, ex1 + 0.04, vy, oc + Math.sin(a) * oR, i % 2 ? voussoirMat : voussoirDarkMat, { rx: a, parent: eastGrp });
    }
  }
}

// 3-panel dark navy-indigo split noren curtain (states: 'hang' | 'part' | 'off')
const norenGrp = new THREE.Group(); eastGrp.add(norenGrp);
cyl(0.014, 0.014, DOOR_ZM - DOOR_Z0 - 0.04, X1 + 0.04, DOOR_H - 0.08, (DOOR_Z0 + DOOR_ZM) / 2, 0x5c462e, { rx: Math.PI / 2, seg: 8, parent: norenGrp });
const norenPanels = [];
for (let i = 0; i < 3; i++) {
  const pw = 0.36, pz = DOOR_Z0 + 0.22 + i * 0.40;
  const piv = new THREE.Group(); piv.position.set(X1 + 0.04, DOOR_H - 0.09, pz); norenGrp.add(piv);
  const ph = i === 1 ? 0.56 : 0.96; // classic slightly higher center gap per gap-1686!
  plane(pw, ph, norenMat, 0, -ph / 2, 0, 0, -Math.PI / 2, piv, { double: true });
  // Top hanging tabs
  for (const tz of [-0.11, 0.11]) plane(0.05, 0.08, norenMat, 0, 0.01, tz, 0, -Math.PI / 2, piv, { double: true });
  norenPanels.push(piv);
}

// High timber shelf above the doorway (y = 2.24): CRT TV (left) + box/VHS (mid) + exhaust fan (right)
{
  slab(X1 - 0.44, X1, 2.22, 2.27, -0.62, 2.15, 0x3a281a, { parent: eastGrp });
  for (const bz of [-0.45, 0.72, 1.92]) box(0.32, 0.16, 0.04, X1 - 0.18, 2.14, bz, 0x261a10, { rz: -0.45, parent: eastGrp });
  // Vintage dark Panasonic CRT TV (z = -0.05, angled inward toward counter!)
  const tv = new THREE.Group(); tv.position.set(X1 - 0.24, 2.48, -0.05); tv.rotation.y = -0.52; eastGrp.add(tv);
  box(0.36, 0.40, 0.48, 0, 0, 0, 0x1e2226, { parent: tv });
  box(0.04, 0.06, 0.42, -0.17, -0.14, 0, 0x141618, { parent: tv }); // speaker/buttons strip
  const tvScreen = plane(0.38, 0.28, tvNewsMat, -0.185, 0.03, 0, 0, -Math.PI / 2, tv);
  tv.userData.screen = tvScreen;
  eastGrp.userData.tvScreen = tvScreen;
  // Cardboard supply box + stacked VHS tapes
  box(0.30, 0.34, 0.56, X1 - 0.20, 2.44, 0.62, 0x7c6444, { parent: eastGrp });
  for (let i = 0; i < 3; i++) box(0.24, 0.035, 0.34, X1 - 0.20, 2.29 + i * 0.038, 1.08, 0x24282c, { ry: i * 0.08, parent: eastGrp });
  // Square black wall exhaust fan (z = 1.62)
  const fan = new THREE.Group(); fan.position.set(X1 - 0.05, 2.58, 1.62); eastGrp.add(fan);
  box(0.10, 0.48, 0.48, 0, 0, 0, 0x161a1e, { parent: fan });
  cyl(0.18, 0.18, 0.08, -0.02, 0, 0, 0x0e1012, { rz: Math.PI / 2, seg: 16, parent: fan });
  cyl(0.05, 0.05, 0.12, -0.03, 0, 0, 0x2c3238, { rz: Math.PI / 2, seg: 10, parent: fan });
  for (let i = 0; i < 5; i++) {
    const a = (i / 5) * Math.PI * 2;
    box(0.012, 0.15, 0.06, -0.04, Math.sin(a) * 0.09, Math.cos(a) * 0.09, 0x2a3036, { rx: a + 0.35, parent: fan });
  }
}

// ---------------------------------------------------------------- 4. Serving Counter, Stools & Tabletop Props
{
  // Eating ledge slab & raised pass-shelf
  slab(-2.14, 2.02, 0.78, 0.85, -0.68, 0.02, walnutMat, { parent: coreGrp });
  slab(-2.06, 1.94, 0.92, 0.98, -1.04, -0.64, walnutMat, { parent: coreGrp });
  // Vertical riser & dark-slat front apron recessed under knee overhang
  slab(-2.06, 1.94, 0.84, 0.93, -0.68, -0.62, darkWoodMat, { parent: coreGrp });
  slab(-2.04, 1.92, 0.0, 0.78, -0.66, -0.46, 0x1e1510, { parent: coreGrp });
  for (let x = -2.00; x <= 1.88; x += 0.12) box(0.03, 0.76, 0.02, x, 0.38, -0.45, 0x2c1f16, { parent: coreGrp });
  // Footrail bar
  cyl(0.016, 0.016, 3.85, -0.06, 0.18, -0.26, 0x4e4842, { rz: Math.PI / 2, seg: 8, parent: coreGrp });

  // Helpers for ramen bowls, chopstick cups & condiment bottles
  const addBowl = (x, y, z, { broth = false, stacked = 1, parent = coreGrp } = {}) => {
    for (let i = 0; i < stacked; i++) {
      const by = y + i * 0.055;
      cyl(0.115, 0.055, 0.09, x, by + 0.045, z, i % 2 ? 0xc8c2b4 : 0x5c6468, { seg: 14, parent });
      cyl(0.118, 0.118, 0.012, x, by + 0.088, z, 0x2d3f52, { seg: 14, parent });
    }
    if (broth) cyl(0.102, 0.102, 0.01, x, y + 0.082, z, 0xc88a3c, { seg: 12, parent });
  };
  const addCondimentSet = (x) => {
    cyl(0.042, 0.038, 0.13, x, 0.915, -0.48, steelMat, { seg: 10, parent: coreGrp }); // chopstick cup
    for (let i = 0; i < 9; i++) {
      const a = (i / 9) * Math.PI * 2;
      cyl(0.004, 0.003, 0.21, x + Math.cos(a) * 0.022, 0.99, -0.48 + Math.sin(a) * 0.022, 0xd4b682, { seg: 4, rz: Math.cos(a) * 0.12, rx: Math.sin(a) * 0.12, parent: coreGrp });
    }
    // Soy sauce (red cap), vinegar, shichimi, pepper
    const items = [[0.09, 0.11, 0x241410, 0xb62820], [0.15, 0.10, 0x863a24, 0xc89a38], [-0.08, 0.10, 0x9c8e78, 0xb2b8bc], [0.21, 0.09, 0x3a261c, 0x8e241c]];
    for (const [dx, bh, bc, cc] of items) {
      cyl(0.022, 0.024, bh, x + dx, 0.85 + bh / 2, -0.46, bc, { seg: 8, parent: coreGrp });
      cyl(0.018, 0.020, 0.025, x + dx, 0.85 + bh + 0.01, -0.46, cc, { seg: 8, parent: coreGrp });
    }
  };
  addCondimentSet(-1.42);
  addCondimentSet(-0.08);
  addCondimentSet(1.22);
  // Stacked bowls on raised pass-shelf
  addBowl(-1.55, 0.98, -0.82, { stacked: 3 });
  addBowl(-1.26, 0.98, -0.84, { stacked: 3 });
  addBowl(-0.98, 0.98, -0.82, { stacked: 1 });
  addBowl(0.86, 0.98, -0.82, { stacked: 2 });
  addBowl(1.48, 0.98, -0.84, { stacked: 2 });
  // Small wooden napkin/toothpick box near east end (s100/1682)
  box(0.18, 0.11, 0.13, 1.82, 0.905, -0.42, 0x4e321e, { parent: coreGrp });

  // Toggleable active customer bowls, teacup & yen banknotes (s100/1685!)
  const bowlS3 = new THREE.Group(); coreGrp.add(bowlS3);
  addBowl(0.00, 0.85, -0.22, { broth: true, parent: bowlS3 });
  cyl(0.036, 0.028, 0.075, -0.18, 0.888, -0.20, 0xbec6c4, { seg: 10, parent: bowlS3 }); // teacup
  const bowlS4 = new THREE.Group(); coreGrp.add(bowlS4);
  addBowl(0.76, 0.85, -0.22, { broth: true, parent: bowlS4 });
  cyl(0.036, 0.028, 0.075, 0.56, 0.888, -0.20, 0xbec6c4, { seg: 10, parent: bowlS4 });
  const cashGrp = new THREE.Group(); coreGrp.add(cashGrp);
  for (let i = 0; i < 3; i++) box(0.15, 0.004, 0.075, -0.02 + i * 0.014, 0.854 + i * 0.004, -0.18 + i * 0.01, 0xc8c0a2, { ry: 0.18 + i * 0.11, parent: cashGrp });
  coreGrp.userData.props = { bowlS3, bowlS4, cashGrp };
}

// 5 counter stools (S1..S5) + 1 spare SE corner stool (S6)
function makeStool(x, z, parent = coreGrp) {
  const g = new THREE.Group(); g.position.set(x, 0, z); parent.add(g);
  cyl(0.205, 0.195, 0.042, 0, 0.50, 0, walnutMat, { seg: 16, parent: g });
  for (let i = 0; i < 4; i++) {
    const a = (i / 4) * Math.PI * 2 + Math.PI / 4;
    const lx = Math.cos(a) * 0.135, lz = Math.sin(a) * 0.135;
    box(0.032, 0.49, 0.032, lx, 0.245, lz, darkWoodMat, { rx: Math.sin(a) * 0.11, rz: -Math.cos(a) * 0.11, parent: g });
  }
  box(0.26, 0.024, 0.024, 0, 0.16, 0.13, darkWoodMat, { parent: g });
  box(0.26, 0.024, 0.024, 0, 0.16, -0.13, darkWoodMat, { parent: g });
  box(0.024, 0.024, 0.26, 0.13, 0.16, 0, darkWoodMat, { parent: g });
  box(0.024, 0.024, 0.26, -0.13, 0.16, 0, darkWoodMat, { parent: g });
  return g;
}
const STOOL_XS = [-1.52, -0.76, 0.00, 0.76, 1.52];
STOOL_XS.forEach((sx) => makeStool(sx, 0.44));
makeStool(2.38, 1.98); // spare corner stool (s100/158, 100-02, 100-05!)

// ---------------------------------------------------------------- 5. Recessed Tiny Kitchen Galley (z = -2.80..-1.06)
{
  // West stainless sink counter & splashback
  slab(X0 + 0.02, -2.14, 0.0, 0.86, Z_N + 0.02, -1.08, steelMat, { parent: coreGrp });
  box(0.46, 0.04, 0.56, -2.44, 0.85, -1.86, 0x3c4448, { parent: coreGrp }); // sink basin
  cyl(0.014, 0.014, 0.24, -2.68, 0.98, -1.86, steelMat, { seg: 8, parent: coreGrp }); // faucet
  cyl(0.012, 0.012, 0.16, -2.60, 1.08, -1.86, steelMat, { rz: Math.PI / 2, seg: 8, parent: coreGrp });
  // North stainless prep & 2-burner gas range
  slab(-2.14, 1.45, 0.0, 0.86, Z_N + 0.02, -2.10, steelMat, { parent: coreGrp });
  box(1.15, 0.10, 0.56, -0.45, 0.91, -2.38, 0x2a3034, { parent: coreGrp }); // hob
  // Large steaming noodle stockpot + 2nd broth pot + side pot (s100/1676!)
  cyl(0.24, 0.22, 0.34, -0.78, 1.12, -2.34, steelMat, { seg: 18, parent: coreGrp });
  cyl(0.21, 0.21, 0.02, -0.78, 1.28, -2.34, 0xc8a468, { seg: 14, parent: coreGrp }); // simmering broth
  cyl(0.18, 0.17, 0.24, -0.14, 1.07, -2.38, steelMat, { seg: 16, parent: coreGrp });
  cyl(0.16, 0.15, 0.20, -1.62, 0.96, -2.28, steelMat, { seg: 14, parent: coreGrp });
  // Angled stainless range hood overhead
  slab(-1.25, 0.78, 2.02, 2.18, -2.76, -1.78, 0x768086, { parent: coreGrp });
  slab(-1.10, 0.62, 2.18, RH, -2.76, -2.15, 0x5c666c, { parent: coreGrp });
  // Rising layered steam clouds above stockpot (s100/158, 1676!)
  for (let i = 0; i < 9; i++) {
    const sp = new THREE.Sprite(new THREE.SpriteMaterial({ map: steamTex, transparent: true, depthWrite: false, opacity: 0.42 - i * 0.03 }));
    sp.position.set(-0.62 + Math.sin(i * 1.4) * 0.36 + i * 0.08, 1.38 + i * 0.14, -2.05 + Math.cos(i * 1.1) * 0.22);
    const sc = 0.65 + i * 0.14; sp.scale.set(sc, sc * 1.25, 1);
    steamGrp.add(sp);
  }
  // West/left wall wooden shelves + stacked bowls + ceramic teapot + SILVER SHOWA BOOMBOX RADIO (s100/158, 1676!)
  slab(-2.78, -2.28, 1.38, 1.42, -2.72, -1.18, 0x543c26, { parent: westGrp });
  slab(-2.78, -2.28, 1.88, 1.92, -2.72, -1.18, 0x543c26, { parent: westGrp });
  for (let i = 0; i < 5; i++) {
    cyl(0.11, 0.06, 0.22, -2.52, 1.53, -2.42 + i * 0.28, i % 2 ? 0xd2ccc0 : 0x62727e, { seg: 12, parent: westGrp });
  }
  sph(0.10, -2.50, 1.50, -1.32, 0xdce0de, { sy: 0.85, parent: westGrp }); // ceramic teapot
  // Iconic silver cassette boombox radio on upper shelf (facing SE into kitchen)
  const rad = new THREE.Group(); rad.position.set(-2.50, 2.08, -1.96); rad.rotation.y = Math.PI / 2; westGrp.add(rad);
  box(0.52, 0.28, 0.18, 0, 0, 0, 0xaab2b6, { parent: rad });
  box(0.48, 0.06, 0.02, 0, 0.08, 0.09, 0x1e2428, { parent: rad }); // tuner dial
  for (const sx of [-0.16, 0.16]) cyl(0.085, 0.085, 0.02, sx, -0.04, 0.09, 0x2a3034, { rx: Math.PI / 2, seg: 14, parent: rad });
  box(0.12, 0.10, 0.02, 0, -0.04, 0.09, 0x181c20, { parent: rad }); // cassette door
  box(0.40, 0.02, 0.02, 0, 0.19, 0, 0x7c8488, { parent: rad }); // chrome carry handle
  // Right kitchen crates & under-counter fridge
  box(0.68, 1.12, 0.62, 1.98, 0.56, -2.38, 0x8e9694, { parent: coreGrp });
  for (let i = 0; i < 3; i++) box(0.46, 0.22, 0.36, 2.24, 0.11 + i * 0.23, -1.52, 0x6b4e30, { parent: coreGrp });
}

// ---------------------------------------------------------------- 6. Standalone Exterior Viaduct Arcade (extGrp)
{
  // Wet rainy asphalt street & kerb running N-S (x = 3.16..14.0, z = -34..+22)
  slab(3.16, 15.0, -0.08, 0.0, -38, 26, mat(0x18222a, { roughness: 0.28, metalness: 0.22 }), { cast: false, parent: extGrp });
  slab(3.16, 4.35, -0.02, 0.10, -38, 26, 0x28323a, { cast: false, parent: extGrp }); // narrow west pavement
  slab(12.2, 15.0, -0.02, 0.12, -38, 26, 0x28323a, { cast: false, parent: extGrp }); // east viaduct kerb
  // White road edge lines
  slab(4.45, 4.58, 0.002, 0.01, -38, 26, 0x6e7e88, { cast: false, parent: extGrp });
  slab(11.95, 12.08, 0.002, 0.01, -38, 26, 0x6e7e88, { cast: false, parent: extGrp });
  // Warm amber doorway reflection smear on wet street (100-03!)
  addPuddle(5.8, 0.2, 5.2, 5.6, 255, 174, 78, 0.34, 0.018, extGrp);
  addPuddle(8.2, -7.5, 4.2, 8.0, 128, 178, 224, 0.18, 0.018, extGrp);
  addPuddle(7.6, -15.5, 3.6, 6.0, 255, 166, 72, 0.20, 0.018, extGrp);

  // Adjacent N & S brick railway-arch gado-shita bays (shuttered)
  for (const [z0, z1] of [[-12.0, Z_N], [Z_S, 11.6], [-21.2, -12.0], [11.6, 20.8]]) {
    slab(X0 - 3.0, X1 + 0.36, 0, RH + 1.05, z0, z1, brickExtMat, { parent: extGrp });
    const zm = (z0 + z1) / 2;
    plane(3.4, 2.3, shutterMat, X1 + 0.39, 1.15, zm, 0, Math.PI / 2, extGrp);
    box(0.42, 0.08, 3.6, X1 + 0.56, 2.40, zm, 0x383e42, { rz: -0.15, parent: extGrp });
  }
  // Brick spandrel parapet above Kaneko's own bay (hidden in top-down block[7]) + coping cornice
  const spandrelTop = slab(X0 - 3.0, X1 + 0.36, RH + 0.16, RH + 1.05, Z_N, Z_S, brickExtMat, { parent: extGrp });
  extGrp.userData.spandrelTop = spandrelTop;
  slab(X1 + 0.26, X1 + 0.54, RH + 0.95, RH + 1.18, -38, 26, 0x423832, { parent: extGrp });

  // Overhead concrete elevated viaduct deck + bay spandrel (hidden in top-down block[7]!)
  const viaductRoofGrp = new THREE.Group(); extGrp.add(viaductRoofGrp);
  extGrp.userData.viaductRoofGrp = viaductRoofGrp;
  slab(X0 - 3.2, 16.0, RH + 1.15, RH + 2.65, -38, 26, 0x2c3a44, { cast: false, parent: viaductRoofGrp });
  // Massive concrete viaduct piers opposite along east edge (x = 12.6, 100-03 frame right!)
  for (let z = -30; z <= 18; z += 6.2) {
    box(1.5, RH + 1.2, 1.5, 13.0, (RH + 1.2) / 2, z, 0x4e606c, { cast: false, parent: extGrp });
    box(1.7, 0.35, 1.7, 13.0, 0.25, z, 0x3b4954, { cast: false, parent: extGrp });
    box(1.65, 0.35, 1.65, 13.0, RH + 0.98, z, 0x3f4e5a, { cast: false, parent: extGrp });
  }
  // Passing lit 4-car Yamanote train on overhead tracks
  for (let i = 0; i < 4; i++) {
    const tz = -12 + i * 8.4;
    box(2.7, 2.4, 7.9, 1.2, RH + 3.9, tz, 0x5c666c, { parent: trainGrp });
    plane(7.4, 0.9, glow(0xffeab8), 2.58, RH + 4.1, tz, 0, Math.PI / 2, trainGrp);
    plane(7.4, 0.18, glow(0x52a840), 2.59, RH + 3.45, tz, 0, Math.PI / 2, trainGrp);
  }
  // Opposite low grey building with ONE glowing warm upstairs window (gap-1686 through the noren!)
  const oppWin = new THREE.Group(); extGrp.add(oppWin);
  slab(14.8, 21.0, 0, 8.5, -5.0, 5.5, 0x465a68, { cast: false, parent: oppWin });
  plane(2.15, 1.42, glow(0xffc068), 14.74, 1.72, 0.22, 0, -Math.PI / 2, oppWin);
  box(0.10, 0.10, 2.30, 14.70, 2.46, 0.22, 0x26323a, { parent: oppWin }); // lintel
  for (let i = -8; i <= 8; i++) box(0.025, 0.36, 0.025, 14.66, 1.20, 0.22 + i * 0.13, 0x1e2830, { parent: oppWin }); // guard rail

  // Soft cool-blue rainy sky/horizon glow behind Jack so his silhouette reads cleanly in N9 (100-03!)
  plane(32, 16, new THREE.MeshBasicMaterial({
    map: makeTex(128, 128, (c, w, h) => {
      const g = c.createLinearGradient(0, h, 0, 0);
      g.addColorStop(0, '#5a8eb2'); g.addColorStop(0.55, '#2b4f6c'); g.addColorStop(1, '#10202e');
      c.fillStyle = g; c.fillRect(0, 0, w, h);
    }),
  }), 8.0, 4.2, -39.5, 0, 0, extGrp);
  addPuddle(8.0, -18.0, 7.6, 26.0, 118, 174, 216, 0.34, 0.019, extGrp);

  // Warm sodium streetlamp down the wet road + illuminated vertical blade sign
  cyl(0.07, 0.10, 4.1, 4.0, 2.05, -10.5, 0x283036, { seg: 8, parent: extGrp });
  box(1.1, 0.08, 0.16, 4.5, 4.02, -10.5, 0x283036, { parent: extGrp });
  sph(0.14, 4.95, 3.92, -10.5, glow(0xffb44c), { parent: extGrp });
  box(0.18, 1.6, 0.56, 3.55, 2.9, -8.2, glow(0x8ecce0), { parent: extGrp });

  // Distant soft glowing Tokyo city towers at north end (z = -36..-58)
  for (const [bx, bz, bw, bh, c] of [[2, -42, 6, 18, 0x182632], [10, -48, 8, 26, 0x14222e], [18, -44, 6, 22, 0x1a2834], [-4, -48, 7, 24, 0x162430]]) {
    box(bw, bh, 5, bx, bh / 2, bz, c, { parent: extGrp });
    for (let k = 0; k < 8; k++) {
      box(0.8, 0.5, 0.1, bx - bw * 0.3 + (k % 3) * bw * 0.3, 3 + Math.floor(k / 3) * 4.5, bz + 2.55, glow(k % 2 ? 0x9ed4f0 : 0xffcc78), { parent: extGrp });
    }
  }
  // Slanted falling rain streaks in the street
  const pts = [];
  for (let i = 0; i < 420; i++) {
    const rx = 3.4 + ((i * 73) % 100) * 0.105;
    const ry = 0.2 + ((i * 41) % 100) * 0.042;
    const rz = -22 + ((i * 97) % 100) * 0.34;
    pts.push(rx, ry, rz, rx - 0.04, ry - 0.42, rz + 0.02);
  }
  const rGeo = new THREE.BufferGeometry();
  rGeo.setAttribute('position', new THREE.Float32BufferAttribute(pts, 3));
  const rLines = new THREE.LineSegments(rGeo, new THREE.LineBasicMaterial({ color: 0x9cc0d8, transparent: true, opacity: 0.28 }));
  rainGrp.add(rLines);
}

// ---------------------------------------------------------------- 7. Articulated Cast Figures
function makePerson({ coat, top, pants, hair, bun = false, redClip = false, apron = false, h = 1.72, pose = 'stand', ladle = false } = {}) {
  const g = new THREE.Group();
  const s = h / 1.72;
  const skin = 0xc9a388;
  const seated = pose === 'sit';
  const hipY = seated ? 0.54 * s : 0.90 * s;
  const torsoH = 0.48 * s;
  // Legs
  if (seated) {
    for (const lx of [-0.09, 0.09]) {
      box(0.11 * s, 0.10 * s, 0.40 * s, lx * s, hipY, 0.16 * s, pants, { parent: g });
      box(0.10 * s, 0.46 * s, 0.11 * s, lx * s, 0.24 * s, 0.34 * s, pants, { parent: g });
    }
  } else {
    const stride = pose === 'walk' ? 0.14 : 0;
    box(0.12 * s, 0.88 * s, 0.13 * s, -0.09 * s, 0.44 * s, stride * s, pants, { rx: stride ? -0.18 : 0, parent: g });
    box(0.12 * s, 0.88 * s, 0.13 * s, 0.09 * s, 0.44 * s, -stride * s, pants, { rx: stride ? 0.18 : 0, parent: g });
  }
  // Torso / Coat
  const lean = pose === 'lean' ? 0.14 : 0;
  const body = new THREE.Group(); body.position.set(0, hipY, 0); body.rotation.x = lean; g.add(body);
  box(0.36 * s, torsoH, 0.20 * s, 0, torsoH / 2, 0, coat || top, { parent: body });
  if (coat && !seated) box(0.38 * s, 0.44 * s, 0.22 * s, 0, -0.18 * s, -0.01 * s, coat, { parent: body });
  if (top && coat) box(0.14 * s, 0.36 * s, 0.21 * s, 0, torsoH / 2 + 0.04 * s, 0.01 * s, top, { parent: body });
  if (apron) box(0.30 * s, 0.56 * s, 0.02 * s, 0, 0.10 * s, 0.11 * s, 0x262c38, { parent: body });
  // Arms
  for (const side of [-1, 1]) {
    const ax = side * 0.23 * s;
    const raise = (pose === 'part' && side === 1) ? -0.95 : (pose === 'ladle' && side === 1) ? -0.68 : (pose === 'sit' ? -0.45 : pose === 'hand' && side === -1 ? -0.85 : 0.04);
    box(0.095 * s, 0.46 * s, 0.095 * s, ax, torsoH - 0.22 * s, raise < -0.3 ? 0.18 * s : 0, coat || top, { rx: raise, rz: side * 0.06, parent: body });
  }
  if (ladle) {
    cyl(0.008, 0.008, 0.36, 0.18 * s, torsoH - 0.12 * s, 0.42 * s, steelMat, { rx: 0.72, seg: 6, parent: body });
    sph(0.045, 0.14 * s, torsoH - 0.26 * s, 0.56 * s, steelMat, { sy: 0.5, parent: body });
  }
  // Head & hair
  const hy = torsoH + 0.14 * s;
  sph(0.115 * s, 0, hy, 0, skin, { sy: 1.12, parent: body });
  sph(0.122 * s, 0, hy + 0.03 * s, -0.02 * s, hair, { sy: 1.05, parent: body });
  if (bun) sph(0.055 * s, 0, hy + 0.01 * s, -0.14 * s, hair, { parent: body });
  if (redClip) box(0.048, 0.024, 0.024, -0.105 * s, hy + 0.02 * s, -0.04 * s, glow(0xd62420), { ry: 0.3, parent: body });
  return g;
}
const kaneko = makePerson({ top: 0x7c4a2a, pants: 0x24282c, hair: 0x9fa4a8, bun: true, apron: true, h: 1.56, pose: 'ladle', ladle: true });
const veraSit = makePerson({ coat: 0x2b3628, top: 0xdcd4be, pants: 0x1e2228, hair: 0xc8a464, redClip: true, h: 1.66, pose: 'sit' });
const veraPart = makePerson({ coat: 0x2b3628, top: 0xdcd4be, pants: 0x1e2228, hair: 0xc8a464, redClip: true, h: 1.66, pose: 'part' });
const jackSit = makePerson({ coat: 0x1b2026, top: 0xd8d0be, pants: 0x161a1e, hair: 0x4e5256, h: 1.82, pose: 'sit' });
const jackDoor = makePerson({ coat: 0x1b2026, top: 0xd8d0be, pants: 0x161a1e, hair: 0x4e5256, h: 1.82, pose: 'hand' });
const jackWalk = makePerson({ coat: 0x1b2026, top: 0xd8d0be, pants: 0x161a1e, hair: 0x4e5256, h: 1.82, pose: 'walk' });
const ALL_CAST = [kaneko, veraSit, veraPart, jackSit, jackDoor, jackWalk];
ALL_CAST.forEach((p) => { p.visible = false; castGrp.add(p); });

// ---------------------------------------------------------------- 8. Lighting (5 PointLights, world.js pool friendly)
const hemi = new THREE.HemisphereLight(0x527696, 0x2a1d12, 0.55); scene.add(hemi);
const dir = new THREE.DirectionalLight(0x7ca6cc, 0.45); dir.position.set(14, 18, 10); dir.castShadow = true;
dir.shadow.mapSize.set(1024, 1024); dir.shadow.camera.near = 2; dir.shadow.camera.far = 45;
dir.shadow.camera.left = -10; dir.shadow.camera.right = 10; dir.shadow.camera.top = 10; dir.shadow.camera.bottom = -10;
scene.add(dir);

const ptBulb = new THREE.PointLight(0xffb45c, 16, 10.5, 1.8); ptBulb.position.set(0.38, 2.08, -0.72); ptBulb.castShadow = true; scene.add(ptBulb);
const ptKitch = new THREE.PointLight(0xffe0b8, 7.5, 7.5, 1.8); ptKitch.position.set(-0.95, 2.25, -1.95); scene.add(ptKitch);
const ptDoor = new THREE.PointLight(0x64a8e0, 9.0, 9.5, 1.8); ptDoor.position.set(3.85, 1.85, 0.18); scene.add(ptDoor);
const ptTv = new THREE.PointLight(0x7ebce6, 2.4, 4.2, 2.0); ptTv.position.set(2.25, 2.38, -0.10); scene.add(ptTv);
const ptLant = new THREE.PointLight(0xffc068, 11.0, 12.0, 1.7); ptLant.position.set(4.15, 2.15, 0.78); scene.add(ptLant);

// ---------------------------------------------------------------- 9. Cameras (N1-N10) & Blocking (BLOCKS[0..7])
const CAMS = [
  { id: 'N1', name: 'Counter Master (s100/158, 161)', mm: 27, pos: [-2.22, 1.44, 1.98], target: [0.85, 1.32, -0.35], blk: 2 },
  { id: 'N2', name: 'Sign & Steam (s100/1676)', mm: 36, pos: [-1.88, 1.50, 1.45], target: [0.05, 1.52, -0.92], blk: 1 },
  { id: 'N3', name: 'Doorway Noren (s100/1682)', mm: 28, pos: [1.05, 1.48, 0.14], target: [2.88, 1.45, 0.22], blk: 2 },
  { id: 'N4', name: 'TV News & Counter (s100/320)', mm: 18, pos: [1.48, 2.48, 1.62], target: [1.38, 2.28, -0.85], blk: 1 },
  { id: 'N5', name: 'Beyond Curtain (gap-1686)', mm: 34, pos: [1.32, 1.40, 0.48], target: [14.6, 1.66, 0.22], blk: 0 },
  { id: 'N6', name: 'Alt: Empty Stool (100-01)', mm: 27, pos: [-2.22, 1.44, 1.98], target: [0.85, 1.32, -0.35], blk: 5 },
  { id: 'N7', name: 'Alt: Jack Silhouette (100-02)', mm: 30, pos: [0.58, 1.36, 0.72], target: [3.02, 1.32, 0.30], blk: 6 },
  { id: 'N8', name: 'Alt: Empty Doorway OTS (100-05)', mm: 32, pos: [0.22, 1.46, 0.76], target: [3.10, 1.36, 0.30], blk: 5 },
  { id: 'N9', name: 'Alt: Walks Into Rain (100-03)', mm: 24, pos: [7.6, 1.68, 9.2], target: [7.4, 1.65, -20.0], ext: true, blk: 7 },
  { id: 'N10', name: 'Reverse: Kitchen Galley -> Door', mm: 24, pos: [-1.15, 1.56, -2.18], target: [1.35, 1.15, 1.10], blk: 3 },
];

const BLOCKS = [
  { id: 'empty', name: 'Empty Set', noren: 'hang', tv: 'news', s3: false, s4: false, cash: false, light: 'night', show: [], badges: ['EMPTY', 'NOREN:ON', 'TV:NEWS'] },
  { id: 's100-jack', name: 's100: Jack Alone (1676)', noren: 'hang', tv: 'news', s3: false, s4: true, cash: false, light: 'night', show: [[kaneko, -0.68, 0, -1.52, 0.25, 'K', 'Kaneko'], [jackSit, 0.76, 0, 0.44, Math.PI - 0.15, 'J', 'Jack']], badges: ['SHIPPED', 'JACK S4', 'STEAM'] },
  { id: 's100-enter', name: 's100: Vera Enters (158)', noren: 'part', tv: 'news', s3: false, s4: true, cash: false, light: 'night', show: [[kaneko, -0.68, 0, -1.52, 0.25, 'K', 'Kaneko'], [jackSit, 0.76, 0, 0.44, Math.PI - 0.35, 'J', 'Jack'], [veraPart, 2.52, 0, 0.20, -Math.PI / 2, 'V', 'Vera']], badges: ['SHIPPED', 'NOREN PART', 'S3 EMPTY'] },
  { id: 's100-three', name: 's100: Three in Steam (161)', noren: 'hang', tv: 'news', s3: true, s4: true, cash: false, light: 'night', show: [[kaneko, -0.68, 0, -1.52, 0.25, 'K', 'Kaneko'], [veraSit, 0.00, 0, 0.44, Math.PI + 0.12, 'V', 'Vera'], [jackSit, 0.76, 0, 0.44, Math.PI - 0.22, 'J', 'Jack']], badges: ['SHIPPED', 'S3 VERA', 'S4 JACK'] },
  { id: 's100-cash', name: 's100: Money Left (1685)', noren: 'hang', tv: 'weather', s3: false, s4: true, cash: true, light: 'night', show: [[kaneko, -0.68, 0, -1.52, 0.20, 'K', 'Kaneko'], [jackSit, 0.76, 0, 0.44, Math.PI - 0.25, 'J', 'Jack']], badges: ['SHIPPED', 'YEN LEFT', '1685'] },
  { id: 'alt-empty', name: 'Alt: Empty Stool (100-01)', noren: 'off', tv: 'news', s3: false, s4: true, cash: false, light: 'night', show: [[kaneko, -0.68, 0, -1.52, 0.25, 'K', 'Kaneko'], [veraSit, 0.76, 0, 0.44, Math.PI - 0.30, 'V', 'Vera']], badges: ['ALT END', 'VERA S4', 'S3 EMPTY'] },
  { id: 'alt-door', name: 'Alt: Jack Hesitates (100-02)', noren: 'off', tv: 'off', s3: false, s4: true, cash: false, light: 'night', show: [[kaneko, -0.68, 0, -1.52, 0.15, 'K', 'Kaneko'], [veraSit, 0.00, 0, 0.44, Math.PI + 0.08, 'V', 'Vera'], [jackDoor, 3.05, 0, 0.28, -Math.PI / 2, 'J', 'Jack']], badges: ['ALT END', 'SILHOUETTE', 'DOORWAY'] },
  { id: 'alt-rain', name: 'Alt: Into the Rain (100-03)', noren: 'hang', tv: 'off', s3: false, s4: true, cash: false, light: 'ext', show: [[kaneko, -0.68, 0, -1.52, 0.25, 'K', 'Kaneko'], [veraSit, 0.76, 0, 0.44, Math.PI, 'V', 'Vera'], [jackWalk, 7.85, 0, 1.40, Math.PI, 'J', 'Jack']], badges: ['ALT END', 'VIADUCT', 'RAIN'] },
];

// ---------------------------------------------------------------- state & controls
const state = { light: 'night', tv: 'news', noren: 'hang', s3: false, s4: true, cash: false, steam: true, train: true, rain: true, blockIdx: 1 };

function setLight(mode) {
  state.light = mode;
  if (mode === 'plan') {
    scene.background.setHex(0x13191f); scene.fog.density = 0;
    hemi.color.setHex(0xd8e2ec); hemi.groundColor.setHex(0x4a4640); hemi.intensity = 1.95;
    dir.color.setHex(0xffffff); dir.intensity = 1.05; dir.position.set(4, 24, 6);
    ptBulb.intensity = 6; ptKitch.intensity = 4; ptDoor.intensity = 3; ptLant.intensity = 0;
    renderer.toneMappingExposure = 1.08;
  } else if (mode === 'ext') {
    scene.background.setHex(0x162b3c); scene.fog.density = 0.011;
    hemi.color.setHex(0x96c4e8); hemi.groundColor.setHex(0x3a4854); hemi.intensity = 1.95;
    dir.color.setHex(0xaed4f0); dir.intensity = 1.15; dir.position.set(10, 14, 18);
    ptBulb.intensity = 28; ptKitch.intensity = 10; ptDoor.intensity = 16; ptLant.intensity = 24;
    renderer.toneMappingExposure = 1.32;
  } else if (mode === 'dawn') {
    scene.background.setHex(0x203240); scene.fog.density = 0.012;
    hemi.color.setHex(0x8ab2cc); hemi.groundColor.setHex(0x3a2e22); hemi.intensity = 1.05;
    dir.color.setHex(0xb8d4e6); dir.intensity = 0.65;
    ptBulb.intensity = 14; ptKitch.intensity = 6; ptDoor.intensity = 7; ptLant.intensity = 5;
    renderer.toneMappingExposure = 1.15;
  } else {
    scene.background.setHex(0x0b151d); scene.fog.density = 0.016;
    hemi.color.setHex(0x6692b8); hemi.groundColor.setHex(0x342416); hemi.intensity = 0.78;
    dir.color.setHex(0x8eb8dc); dir.intensity = 0.55; dir.position.set(14, 18, 10);
    ptBulb.intensity = 18; ptKitch.intensity = 8.5; ptDoor.intensity = 14.0; ptLant.intensity = 13.0;
    renderer.toneMappingExposure = 1.18;
  }
}

function setState({ tv, noren, s3, s4, cash, steam, train, rain } = {}) {
  if (tv) {
    state.tv = tv;
    eastGrp.userData.tvScreen.material = tv === 'news' ? tvNewsMat : tv === 'weather' ? tvWeatherMat : tvOffMat;
    ptTv.intensity = tv === 'off' ? 0 : 2.6;
  }
  if (noren) {
    state.noren = noren;
    norenGrp.visible = noren !== 'off';
    norenPanels[0].rotation.set(noren === 'part' ? -0.52 : 0, 0, noren === 'part' ? 0.36 : 0);
    norenPanels[1].rotation.set(0, 0, noren === 'part' ? 0.14 : 0);
    norenPanels[2].rotation.set(noren === 'part' ? 0.18 : 0, 0, 0);
  }
  const p = coreGrp.userData.props;
  if (typeof s3 === 'boolean') { state.s3 = s3; p.bowlS3.visible = s3; }
  if (typeof s4 === 'boolean') { state.s4 = s4; p.bowlS4.visible = s4; }
  if (typeof cash === 'boolean') { state.cash = cash; p.cashGrp.visible = cash; }
  if (typeof steam === 'boolean') { state.steam = steam; steamGrp.visible = steam; }
  if (typeof train === 'boolean') { state.train = train; trainGrp.visible = train; }
  if (typeof rain === 'boolean') { state.rain = rain; rainGrp.visible = rain; }
}

function applyVis({ showRoof = false, showWest = false, showSouth = false, showEast = true, showNorth = true, showExt = false } = {}) {
  roofGrp.visible = showRoof; westGrp.visible = showWest; southGrp.visible = showSouth;
  eastGrp.visible = showEast; northGrp.visible = showNorth; extGrp.visible = showExt;
  if (extGrp.userData.spandrelTop) extGrp.userData.spandrelTop.visible = showRoof;
  bulbHalo.visible = state.light !== 'plan';
}

function placeBlock(b) {
  if (!b) return;
  const idx = BLOCKS.indexOf(b); if (idx >= 0) state.blockIdx = idx;
  ALL_CAST.forEach((p) => (p.visible = false));
  for (const [obj, x, y, z, ry] of (b.show || [])) {
    obj.position.set(x, y, z); obj.rotation.y = ry || 0; obj.visible = true;
  }
  setState({ noren: b.noren, tv: b.tv, s3: b.s3, s4: b.s4, cash: b.cash });
  setLight(b.light || 'night');
}

function proj(c, x, y, z) {
  const v = new THREE.Vector3(x, y, z).project(c);
  return [+(W * (v.x + 1) / 2).toFixed(1), +(H * (1 - v.y) / 2).toFixed(1)];
}
const setCam = (c) => {
  cam.fov = lensFov(c.mm); cam.updateProjectionMatrix();
  cam.position.set(...c.pos); cam.lookAt(...c.target);
};

// Default state for world.js mount (s100: Three in Steam!)
setLight('night');
placeBlock(BLOCKS[3]);
applyVis({ showRoof: false, showWest: false, showSouth: false, showEast: true, showNorth: true, showExt: false });

// ---------------------------------------------------------------- render.cjs job harness
let shot = 'plan', lastMeta = {};
function renderFrame(f = 0) {
  let active = cam;
  lastMeta = { shot, f };
  if (shot === 'plan') {
    const aspect = W / H, halfH = 3.55, halfW = halfH * aspect;
    ortho.left = -halfW; ortho.right = halfW; ortho.top = halfH; ortho.bottom = -halfH;
    ortho.position.set(0.35, 18, -0.15); ortho.up.set(0, 0, -1); ortho.lookAt(0.35, 0, -0.15);
    ortho.updateProjectionMatrix(); ortho.updateMatrixWorld(true); active = ortho;
    placeBlock(BLOCKS[0]); setLight('plan');
    applyVis({ showRoof: false, showWest: true, showSouth: true, showEast: true, showNorth: true, showExt: false });
    lastMeta = {
      bounds: { X0, X1, Z_N, Z_S, Z_ARCH, DOOR_Z0, DOOR_ZM, DOOR_Z1 },
      p: {
        nw: proj(ortho, X0, 0, Z_N), ne: proj(ortho, X1, 0, Z_N),
        sw: proj(ortho, X0, 0, Z_S), se: proj(ortho, X1, 0, Z_S),
        archW: proj(ortho, X0, 0, Z_ARCH), archE: proj(ortho, X1, 0, Z_ARCH),
        s0: proj(ortho, -2.5, 0, 2.95), s2: proj(ortho, -0.5, 0, 2.95),
        door0: proj(ortho, X1, 0, DOOR_Z0), doorM: proj(ortho, X1, 0, DOOR_ZM), door1: proj(ortho, X1, 0, DOOR_Z1),
      },
      labels: [
        ['KITCHEN GALLEY', ...proj(ortho, -0.05, 0, -1.72)],
        ['STOCKPOT', ...proj(ortho, -0.78, 0, -2.38)],
        ['RADIO', ...proj(ortho, -2.42, 0, -1.96)],
        ['SHUTTER', ...proj(ortho, 1.38, 0, -2.52)],
        ['BRICK ARCH + SIGN', ...proj(ortho, -0.08, 0, -0.88)],
        ['COUNTER', ...proj(ortho, -0.06, 0, -0.32)],
        ['S3', ...proj(ortho, 0.00, 0, 0.44)],
        ['S4', ...proj(ortho, 0.76, 0, 0.44)],
        ['NOREN DOOR', ...proj(ortho, 2.86, 0, 0.18)],
        ['GLASS + MENU', ...proj(ortho, 2.86, 0, 1.44)],
        ['TV / FAN (HIGH)', ...proj(ortho, 2.15, 0, -0.35)],
        ['SPARE S6', ...proj(ortho, 2.38, 0, 1.98)],
      ],
      cams: CAMS.filter((c) => c.id !== 'N9').map((c) => ({
        id: c.id, p: proj(ortho, ...c.pos), t: proj(ortho, ...c.target),
      })),
    };
  } else if (shot === 'over') {
    const OVS = [
      { pos: [-5.2, 4.4, 4.3], target: [0.15, 0.95, -0.15], mm: 30, vis: [0, 0, 0, 1, 1, 0], blk: 3, lt: 'night', cap: '1. SW Hero Cutaway (s100: Three in Steam)' },
      { pos: [5.4, 4.2, 4.2], target: [-0.15, 0.95, -0.25], mm: 30, vis: [0, 1, 0, 0, 1, 0], blk: 5, lt: 'night', cap: '2. SE Reverse Cutaway (Alt: Empty Stool)' },
      { pos: [-4.9, 4.1, -4.4], target: [0.25, 0.95, 0.05], mm: 30, vis: [0, 0, 1, 1, 0, 0], blk: 1, lt: 'dawn', cap: '3. NW Kitchen Cutaway (Galley & Arch)' },
      { pos: [7.6, 1.85, 9.6], target: [7.2, 1.75, -18.0], mm: 24, vis: [1, 1, 1, 1, 1, 1], blk: 7, lt: 'ext', cap: '4. Brick Railway Arch & Viaduct Street (100-03)' },
    ];
    const o = OVS[f % OVS.length];
    placeBlock(BLOCKS[o.blk]); setLight(o.lt);
    const [r, w, s, e, n, x] = o.vis;
    if (extGrp.userData.viaductRoofGrp) extGrp.userData.viaductRoofGrp.visible = true;
    applyVis({ showRoof: !!r, showWest: !!w, showSouth: !!s, showEast: !!e, showNorth: !!n, showExt: !!x });
    setCam(o); lastMeta = { cap: o.cap };
  } else if (shot === 'views' || shot === 'stills') {
    const c = CAMS[f % CAMS.length];
    const bi = shot === 'views' ? 0 : c.blk;
    placeBlock(BLOCKS[bi]);
    setLight(c.ext ? 'ext' : 'night');
    if (extGrp.userData.viaductRoofGrp) extGrp.userData.viaductRoofGrp.visible = true;
    applyVis({ showRoof: true, showWest: true, showSouth: true, showEast: true, showNorth: true, showExt: true });
    // Keep rain only on exterior / open-doorway shots for clarity
    setState({ rain: !!c.ext || ['N3', 'N5', 'N7', 'N8'].includes(c.id), train: !!c.ext });
    setCam(c);
    lastMeta = { id: c.id, name: c.name, mm: c.mm, block: BLOCKS[bi].name };
  } else if (shot === 'block') {
    const b = BLOCKS[f % BLOCKS.length];
    const aspect = W / H, halfH = b.id === 'alt-rain' ? 6.2 : 3.25, halfW = halfH * aspect;
    const cx = b.id === 'alt-rain' ? 3.2 : 0.25, cz = b.id === 'alt-rain' ? 0.0 : -0.15;
    ortho.left = -halfW; ortho.right = halfW; ortho.top = halfH; ortho.bottom = -halfH;
    ortho.position.set(cx, 18, cz); ortho.up.set(0, 0, -1); ortho.lookAt(cx, 0, cz);
    ortho.updateProjectionMatrix(); ortho.updateMatrixWorld(true); active = ortho;
    placeBlock(b); setLight('plan');
    if (extGrp.userData.viaductRoofGrp) extGrp.userData.viaductRoofGrp.visible = false;
    if (extGrp.userData.spandrelTop) extGrp.userData.spandrelTop.visible = false;
    setState({ train: false, rain: false });
    applyVis({ showRoof: false, showWest: true, showSouth: true, showEast: true, showNorth: true, showExt: b.id === 'alt-rain' });
    lastMeta = {
      id: b.id, name: b.name, badges: b.badges,
      chars: (b.show || []).map(([, x, y, z, , tag, nm]) => ({ tag, nm, p: proj(ortho, x, y + 0.8, z) })),
    };
  }
  renderer.render(scene, active);
  return renderer.domElement.toDataURL('image/png');
}

window.GB = {
  ready: true,
  setShot: (s) => { shot = s; },
  frame: renderFrame,
  meta: () => lastMeta,
  info: () => ({ w: W, h: H, cams: CAMS.length, blocks: BLOCKS.length, meshes: meshCount }),
  _viewer: { THREE, scene, renderer, cam, ortho, CAMS, BLOCKS, state, applyVis, setState, placeBlock, setLight, lensFov, groups },
};
