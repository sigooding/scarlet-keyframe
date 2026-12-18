// The Roadside Inn — Standalone Flagship 3D Grey-Box Set (s30–s49, nw_cut_inn-raid_01–37)
// Locked to public/film/img/roadside/style-sheets/continuity.md & loc-{inn-front,lobby,
// corridor-kitchen,upstairs-bath,back-yard,vehicles}.jpg + roadside/s30..s49 stills.
//
// Units: metres, true compass North = -z (country highway & gravel lot), East = +x,
// South = +z (muddy yard & farm gate), West = -x. Matches boso.js orientation (zero rotation).
//   - Main 2-storey block: x = -5.40..+5.40 (10.80 m), z = -4.80..+4.80 (9.60 m)
//     * 1F H1 = 2.75 m: Lobby (front), steep stairs (E rear), corridor, pantry (E), kitchen (W), parlour (NW)
//     * 2F H2 = 2.55 m: Jack's tatami room (NW front), spare rooms (NE, SW), corridor w/ shoji wall (W),
//       2-step threshold & deep hinoki bath (S end) w/ high swollen frosted window over tin roof
//   - 1F rear kitchen extension: x = -5.40..+1.40 (6.80 m), z = +4.80..+8.00 (3.20 m)
//     * Shallow sloping corrugated-tin roof (y = 2.95 -> 2.26 m) + south gutter + downspout
//     * Open bolted heavy wooden back door (x = -0.55..+0.55, z = +8.00) onto back porch step
//   - Front pitched gabled entrance porch + west lean-to shed + cold-cyan vending machine (W) +
//     tall rusty pole sign w/ half its bulbs dead (NE, screen-LEFT looking south, per loc-inn-front.jpg)
//
// Note on facing south (from highway looking IN):
//   screen LEFT = EAST (+x)  -> pole sign, lobby counter + keyring case, stairs, pantry door, 2F room doors
//   screen RIGHT = WEST (-x) -> vending machine, pink payphone + CRT baseball TV, kitchen, 2F shoji screens
//
// Jobs (window.GB.setShot):
//   'plan'   — 0 = 1F + gravel lot + muddy yard (north up); 1 = 2F + sloping tin roof (north up)
//   'over'   — 0..3 = front storm exterior, SW 1F+2F cutaway w/ escape ribbon, 1F-only lobby/kitchen, back yard s43
//   'views'  — 0..11 = empty set cameras I1-I12
//   'stills' — 0..11 = staged story cameras I1-I12
//   'block'  — 0..9 = annotated top-down blocking & escape stages (1F/2F auto-selected)

import * as THREE from 'three';

const Q = new URLSearchParams(location.search);
const W = +(Q.get('w') || 1280), H = +(Q.get('h') || 720);

const IX0 = -5.40, IX1 = 5.40, IZ0 = -4.80, IZ1 = 4.80, H1 = 2.75, H2 = 2.55;
const EXT_X0 = -5.40, EXT_X1 = 1.40, EXT_Z1 = 8.00;
const HALL_X0 = -0.80, HALL_X1 = 0.80;

const renderer = new THREE.WebGLRenderer({ antialias: true, preserveDrawingBuffer: true });
renderer.setSize(W, H);
renderer.setPixelRatio(1);
renderer.shadowMap.enabled = true;
renderer.shadowMap.type = THREE.PCFShadowMap;
renderer.toneMapping = THREE.ACESFilmicToneMapping;
renderer.toneMappingExposure = 1.16;
renderer.outputColorSpace = THREE.SRGBColorSpace;
document.body.appendChild(renderer.domElement);

const scene = new THREE.Scene();
scene.background = new THREE.Color(0x0c1922);
scene.fog = new THREE.FogExp2(0x0d1b24, 0.014);

const lensFov = (mm, aspect = W / H) => 2 * Math.atan(18 / (mm * Math.max(aspect, 0.5) / (16 / 9))) * 180 / Math.PI;
const cam = new THREE.PerspectiveCamera(lensFov(28), W / H, 0.08, 220);
const ortho = new THREE.OrthographicCamera(-12, 12, 12, -12, 0.1, 100);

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
  const m = new THREE.MeshStandardMaterial({ color: hex, roughness: 0.78, metalness: 0.04, ...extra });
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
function cyl(rt, rb, h, x, y, z, m, { seg = 12, rx = 0, ry = 0, rz = 0, cast = true, recv = true, parent = scene } = {}) {
  const g = new THREE.Mesh(new THREE.CylinderGeometry(rt, rb, h, seg), toMat(m));
  g.position.set(x, y, z); g.rotation.set(rx, ry, rz);
  g.castShadow = cast; g.receiveShadow = recv;
  parent.add(g); meshCount++; return g;
}
function sph(r, x, y, z, m, { seg = 10, sx = 1, sy = 1, sz = 1, parent = scene } = {}) {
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
function addGableRoof(w, d, rise, cx, y0, cz, m, parent, axis = 'x') {
  const g = new THREE.Group(); g.position.set(cx, y0, cz); parent.add(g);
  const half = (axis === 'x' ? d : w) / 2;
  const slopeLen = Math.hypot(half, rise) + 0.35;
  const ang = Math.atan2(rise, half);
  const ridgeLen = axis === 'x' ? w : d;
  if (axis === 'x') {
    box(ridgeLen, 0.09, slopeLen, 0, rise / 2, -half / 2, m, { rx: -ang, parent: g });
    box(ridgeLen, 0.09, slopeLen, 0, rise / 2, half / 2, m, { rx: ang, parent: g });
    box(ridgeLen + 0.08, 0.12, 0.18, 0, rise + 0.02, 0, 0x262e34, { parent: g });
    const sh = new THREE.Shape(); sh.moveTo(-half, 0); sh.lineTo(half, 0); sh.lineTo(0, rise); sh.closePath();
    const eg = new THREE.ExtrudeGeometry(sh, { depth: 0.16, bevelEnabled: false });
    for (const sx of [-w / 2 + 0.02, w / 2 - 0.18]) {
      const msh = new THREE.Mesh(eg, clapMat);
      msh.position.set(sx, 0, 0); msh.rotation.y = Math.PI / 2; g.add(msh); meshCount++;
    }
  } else {
    box(slopeLen, 0.09, ridgeLen, -half / 2, rise / 2, 0, m, { rz: ang, parent: g });
    box(slopeLen, 0.09, ridgeLen, half / 2, rise / 2, 0, m, { rz: -ang, parent: g });
    box(0.18, 0.12, ridgeLen + 0.08, 0, rise + 0.02, 0, 0x262e34, { parent: g });
    const sh = new THREE.Shape(); sh.moveTo(-half, 0); sh.lineTo(half, 0); sh.lineTo(0, rise); sh.closePath();
    const eg = new THREE.ExtrudeGeometry(sh, { depth: 0.14, bevelEnabled: false });
    for (const sz of [-d / 2, d / 2 - 0.14]) {
      const msh = new THREE.Mesh(eg, clapMat);
      msh.position.set(0, 0, sz); g.add(msh); meshCount++;
    }
  }
  return g;
}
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

// ---------------------------------------------------------------- procedural PBR textures
const clapTex = makeTex(256, 256, (c, w, h) => {
  c.fillStyle = '#2d3130'; c.fillRect(0, 0, w, h);
  for (let y = 0; y < h; y += 16) {
    c.fillStyle = (y / 16) % 2 ? '#3a3f3c' : '#313634'; c.fillRect(0, y, w, 13);
    c.fillStyle = '#1d201f'; c.fillRect(0, y + 13, w, 3);
  }
  for (let i = 0; i < 45; i++) {
    c.fillStyle = 'rgba(12,16,16,0.14)'; c.fillRect((i * 29) % w, 0, 3 + (i % 7), h);
  }
}, { repX: 2.5, repY: 1.4 });
const clapMat = new THREE.MeshStandardMaterial({ map: clapTex, roughness: 0.86 });

const tinTex = makeTex(256, 256, (c, w, h) => {
  c.fillStyle = '#3f4b52'; c.fillRect(0, 0, w, h);
  for (let x = 0; x < w; x += 8) {
    c.fillStyle = '#5a6a72'; c.fillRect(x, 0, 3, h);
    c.fillStyle = '#2a3338'; c.fillRect(x + 4, 0, 4, h);
  }
  for (let i = 0; i < 16; i++) {
    c.fillStyle = 'rgba(110,68,42,0.16)'; c.fillRect((i * 47) % w, (i * 31) % h, 26, 52);
  }
}, { repX: 3.5, repY: 1.5 });
const tinMat = new THREE.MeshStandardMaterial({ map: tinTex, roughness: 0.36, metalness: 0.48 });

const plasterTex = makeTex(256, 256, (c, w, h) => {
  c.fillStyle = '#9a8c6e'; c.fillRect(0, 0, w, h);
  let s = 31; const r = () => { s = (s * 1664525 + 1013904223) >>> 0; return s / 4294967296; };
  for (let i = 0; i < 600; i++) {
    c.fillStyle = `rgba(68,54,36,${0.015 + r() * 0.02})`;
    c.fillRect(r() * w, r() * h, 6 + r() * 20, 4 + r() * 14);
  }
  const g = c.createLinearGradient(0, h * 0.72, 0, h);
  g.addColorStop(0, 'rgba(38,28,16,0)'); g.addColorStop(1, 'rgba(38,28,16,0.22)');
  c.fillStyle = g; c.fillRect(0, 0, w, h);
}, { repX: 1, repY: 1 });
const plasterMat = new THREE.MeshStandardMaterial({ map: plasterTex, roughness: 0.90 });

const tatamiTex = makeTex(512, 512, (c, w, h) => {
  c.fillStyle = '#243024'; c.fillRect(0, 0, w, h);
  const drawMat = (x, y, mw, mh, horiz) => {
    c.fillStyle = horiz ? '#a89f72' : '#9c9368'; c.fillRect(x + 5, y + 5, mw - 10, mh - 10);
    c.strokeStyle = 'rgba(72,62,38,0.16)'; c.lineWidth = 1;
    if (horiz) for (let yy = y + 8; yy < y + mh - 6; yy += 4) { c.beginPath(); c.moveTo(x + 5, yy); c.lineTo(x + mw - 5, yy); c.stroke(); }
    else for (let xx = x + 8; xx < x + mw - 6; xx += 4) { c.beginPath(); c.moveTo(xx, y + 5); c.lineTo(xx, y + mh - 5); c.stroke(); }
  };
  drawMat(0, 0, 256, 170, true); drawMat(256, 0, 256, 170, true);
  drawMat(0, 170, 170, 342, false); drawMat(170, 170, 172, 170, true);
  drawMat(170, 340, 172, 172, true); drawMat(342, 170, 170, 342, false);
});
const tatamiMat = new THREE.MeshStandardMaterial({ map: tatamiTex, roughness: 0.88 });

const plankTex = makeTex(256, 256, (c, w, h) => {
  c.fillStyle = '#402c1c'; c.fillRect(0, 0, w, h);
  for (let x = 0; x < w; x += 28) {
    c.fillStyle = (x / 28) % 2 ? '#4d3623' : '#432e1e'; c.fillRect(x, 0, 26, h);
    c.fillStyle = '#24170d'; c.fillRect(x + 26, 0, 2, h);
  }
}, { repX: 1.5, repY: 2.5 });
const plankMat = new THREE.MeshStandardMaterial({ map: plankTex, roughness: 0.56 });

const lobbyFloorTex = makeTex(256, 256, (c, w, h) => {
  c.fillStyle = '#5e625c'; c.fillRect(0, 0, w, h);
  for (let i = 0; i < 80; i++) {
    c.fillStyle = 'rgba(32,30,24,0.12)';
    c.beginPath(); c.arc((i * 43) % w, (i * 71) % h, 10 + (i % 16), 0, Math.PI * 2); c.fill();
  }
}, { repX: 2, repY: 2 });
const lobbyFloorMat = new THREE.MeshStandardMaterial({ map: lobbyFloorTex, roughness: 0.62 });

const kitchTileTex = makeTex(256, 256, (c, w, h) => {
  c.fillStyle = '#323a3e'; c.fillRect(0, 0, w, h);
  for (let y = 0; y < 8; y++) for (let x = 0; x < 8; x++) {
    const v = 96 + ((x * 5 + y * 11) % 18);
    c.fillStyle = `rgb(${v},${v + 8},${v + 10})`; c.fillRect(x * 32 + 2, y * 32 + 2, 28, 28);
  }
}, { repX: 2.8, repY: 3.6 });
const kitchTileMat = new THREE.MeshStandardMaterial({ map: kitchTileTex, roughness: 0.44 });

const bathTileTex = makeTex(256, 256, (c, w, h) => {
  c.fillStyle = '#584e3e'; c.fillRect(0, 0, w, h);
  for (let y = 0; y < 10; y++) for (let x = 0; x < 10; x++) {
    const v = 178 + ((x * 7 + y * 3) % 16);
    c.fillStyle = `rgb(${v + 8},${v - 2},${v - 24})`; c.fillRect(x * 25.6 + 1.6, y * 25.6 + 1.6, 22.8, 22.8);
  }
}, { repX: 2.2, repY: 1.6 });
const bathTileMat = new THREE.MeshStandardMaterial({ map: bathTileTex, roughness: 0.34, metalness: 0.06 });

const ceilGridTex = makeTex(256, 256, (c, w, h) => {
  c.fillStyle = '#7e7660'; c.fillRect(0, 0, w, h);
  c.strokeStyle = '#4e4838'; c.lineWidth = 2;
  for (let i = 0; i <= 256; i += 32) {
    c.beginPath(); c.moveTo(i, 0); c.lineTo(i, 256); c.stroke();
    c.beginPath(); c.moveTo(0, i); c.lineTo(256, i); c.stroke();
  }
}, { repX: 3, repY: 3 });
const ceilGridMat = new THREE.MeshStandardMaterial({ map: ceilGridTex, roughness: 0.92 });

// Shoji screen textures (intact vs s41 bullet-riddled!)
function makeShojiMat(shot = false) {
  return new THREE.MeshStandardMaterial({
    map: makeTex(512, 512, (c, w, h) => {
      c.fillStyle = '#d6d2c2'; c.fillRect(0, 0, w, h);
      // Warm backlit falloff
      const g = c.createRadialGradient(w * 0.5, h * 0.5, 40, w * 0.5, h * 0.5, w * 0.65);
      g.addColorStop(0, 'rgba(255,244,218,0.35)'); g.addColorStop(1, 'rgba(90,82,66,0.22)');
      c.fillStyle = g; c.fillRect(0, 0, w, h);
      // Lattice bars (4 sliding panels x 6 rows)
      c.strokeStyle = '#2d2014'; c.lineWidth = 5;
      for (let x = 0; x <= w; x += w / 12) { c.beginPath(); c.moveTo(x, 0); c.lineTo(x, h); c.stroke(); }
      for (let y = 0; y <= h; y += h / 8) { c.beginPath(); c.moveTo(0, y); c.lineTo(w, y); c.stroke(); }
      c.lineWidth = 14;
      for (let x = 0; x <= w; x += w / 3) { c.beginPath(); c.moveTo(x, 0); c.lineTo(x, h); c.stroke(); }
      if (shot) {
        // Horizontal burst of jagged torn bullet holes (s41/41-02!)
        for (const [hx, hy, hr] of [[92, 260, 26], [176, 248, 30], [262, 258, 28], [348, 244, 34], [430, 262, 24]]) {
          c.fillStyle = '#141210'; c.beginPath();
          for (let i = 0; i < 10; i++) {
            const a = (i / 10) * Math.PI * 2, rr = hr * (0.55 + ((i * 7 + hx) % 5) * 0.16);
            if (i === 0) c.moveTo(hx + Math.cos(a) * rr, hy + Math.sin(a) * rr);
            else c.lineTo(hx + Math.cos(a) * rr, hy + Math.sin(a) * rr);
          }
          c.closePath(); c.fill();
          c.strokeStyle = '#ece6d4'; c.lineWidth = 3; c.stroke();
        }
      }
    }),
    roughness: 0.72, emissive: 0x5c523c, emissiveIntensity: 0.36, side: THREE.DoubleSide,
  });
}
const shojiIntactMat = makeShojiMat(false);
const shojiShotMat = makeShojiMat(true);

// Keyring glass cabinet (intact vs shattered s40!)
function makeKeyCaseMat(broken = false) {
  return new THREE.MeshStandardMaterial({
    map: makeTex(256, 256, (c, w, h) => {
      c.fillStyle = '#b49464'; c.fillRect(0, 0, w, h);
      c.strokeStyle = '#4e3018'; c.lineWidth = 14; c.strokeRect(7, 7, w - 14, h - 14);
      const cols = ['#d84038', '#3c8c5c', '#e0b03c', '#3c6ea8', '#d8d0be', '#8e4c2a'];
      for (let r = 0; r < 5; r++) for (let k = 0; k < 7; k++) {
        if (broken && (r + k) % 3 === 0) continue;
        const kx = 32 + k * 31, ky = 38 + r * 40;
        c.fillStyle = '#d4b464'; c.beginPath(); c.arc(kx, ky, 4, 0, Math.PI * 2); c.fill();
        c.fillStyle = cols[(r * 7 + k) % cols.length]; c.fillRect(kx - 5, ky + 6, 10, 18);
      }
      if (broken) {
        c.strokeStyle = 'rgba(230,242,248,0.85)'; c.lineWidth = 2;
        for (let i = 0; i < 14; i++) {
          const a = (i / 14) * Math.PI * 2;
          c.beginPath(); c.moveTo(128, 128); c.lineTo(128 + Math.cos(a) * 140, 128 + Math.sin(a) * 140); c.stroke();
        }
      }
    }),
    roughness: 0.35,
  });
}
const keyCaseOkMat = makeKeyCaseMat(false);
const keyCaseBrokenMat = makeKeyCaseMat(true);

// Corkboard pinned with 12 yellowing receipts (s34/34-01!)
const corkMat = new THREE.MeshStandardMaterial({
  map: makeTex(320, 180, (c, w, h) => {
    c.fillStyle = '#9c7848'; c.fillRect(0, 0, w, h);
    c.strokeStyle = '#563c20'; c.lineWidth = 10; c.strokeRect(5, 5, w - 10, h - 10);
    for (let r = 0; r < 2; r++) for (let k = 0; k < 6; k++) {
      const rx = 24 + k * 46 + (r % 2) * 8, ry = 22 + r * 72 + ((k * 5) % 8);
      c.save(); c.translate(rx, ry); c.rotate(((k - 2.5) * 0.05));
      c.fillStyle = '#e6d8b4'; c.fillRect(0, 0, 26, 54);
      c.fillStyle = '#564c38'; for (let y = 10; y < 46; y += 6) c.fillRect(4, y, 18, 2);
      c.fillStyle = '#c43228'; c.beginPath(); c.arc(13, 4, 2.5, 0, Math.PI * 2); c.fill();
      c.restore();
    }
  }),
  roughness: 0.85,
});

// Baseball CRT screen (stays ON during s45 blackout!)
const tvBaseballMat = glow(0xffffff, {
  map: makeTex(256, 192, (c, w, h) => {
    c.fillStyle = '#2d4c5c'; c.fillRect(0, 0, w, h);
    c.fillStyle = '#5e827c'; c.fillRect(0, 72, w, 120);
    c.fillStyle = '#b4b29e'; c.beginPath(); c.ellipse(128, 138, 92, 42, 0, 0, Math.PI * 2); c.fill();
    c.fillStyle = '#eef4f8'; c.fillRect(92, 102, 10, 26); c.fillRect(156, 98, 10, 28); c.fillRect(124, 118, 10, 20);
    c.fillStyle = 'rgba(200,234,255,0.22)'; for (let y = 0; y < h; y += 4) c.fillRect(0, y, w, 1);
  }),
});

// Wet gravel, mud & paddy ground
const gravelTex = makeTex(256, 256, (c, w, h) => {
  c.fillStyle = '#243038'; c.fillRect(0, 0, w, h);
  let s = 9; const r = () => { s = (s * 1664525 + 1013904223) >>> 0; return s / 4294967296; };
  for (let i = 0; i < 1600; i++) {
    const v = 32 + Math.round(r() * 44);
    c.fillStyle = `rgb(${v},${v + 8},${v + 12})`; c.fillRect(r() * w, r * h, 2 + r() * 3, 2 + r() * 2);
  }
}, { repX: 5, repY: 3 });
const gravelMat = new THREE.MeshStandardMaterial({ map: gravelTex, roughness: 0.34, metalness: 0.16 });

const mudTex = makeTex(256, 256, (c, w, h) => {
  c.fillStyle = '#262822'; c.fillRect(0, 0, w, h);
  let s = 23; const r = () => { s = (s * 1664525 + 1013904223) >>> 0; return s / 4294967296; };
  for (let i = 0; i < 900; i++) {
    const v = 28 + Math.round(r() * 36);
    c.fillStyle = `rgb(${v + 6},${v + 4},${v - 2})`; c.fillRect(r() * w, r * h, 4 + r() * 8, 2 + r() * 4);
  }
  // Tyre ruts
  c.fillStyle = 'rgba(14,18,16,0.45)'; c.fillRect(72, 0, 22, h); c.fillRect(162, 0, 22, h);
}, { repX: 3, repY: 3 });
const mudMat = new THREE.MeshStandardMaterial({ map: mudTex, roughness: 0.30, metalness: 0.18 });

const paddyTex = makeTex(512, 512, (c, w, h) => {
  c.fillStyle = '#14201c'; c.fillRect(0, 0, w, h);
  for (let i = 0; i < 240; i++) {
    c.fillStyle = `rgba(34,54,46,${0.08 + (i % 4) * 0.04})`;
    c.fillRect((i * 71) % w, (i * 43) % h, 28 + (i % 34), 4 + (i % 6));
  }
}, { repX: 8, repY: 8 });
const paddyMat = new THREE.MeshStandardMaterial({ map: paddyTex, roughness: 0.62 });

// Half-dead vertical pole sign texture (procedural weathered kanji-like shape, NO CJK font!)
const poleSignMat = glow(0xffffff, {
  map: makeTex(128, 360, (c, w, h) => {
    const g = c.createLinearGradient(0, 0, w, 0);
    g.addColorStop(0, '#5a6266'); g.addColorStop(0.5, '#c2d0d6'); g.addColorStop(1, '#dceef4');
    c.fillStyle = g; c.fillRect(0, 0, w, h);
    c.strokeStyle = '#383028'; c.lineWidth = 10; c.strokeRect(5, 5, w - 10, h - 10);
    // Rust patches
    c.fillStyle = 'rgba(98,52,28,0.48)';
    c.fillRect(10, 18, 42, 68); c.fillRect(68, 220, 48, 82); c.fillRect(14, 150, 32, 46);
    // Stylised dark vertical brush strokes (宿 silhouette)
    c.strokeStyle = '#181c1e'; c.lineWidth = 10; c.lineCap = 'round';
    const st = (a, b) => { c.beginPath(); c.moveTo(a[0], a[1]); c.lineTo(b[0], b[1]); c.stroke(); };
    st([64, 52], [64, 72]); st([34, 76], [94, 76]); st([34, 76], [28, 96]); st([94, 76], [98, 96]);
    st([44, 112], [86, 112]); st([65, 112], [65, 162]); st([40, 162], [90, 162]);
    st([64, 206], [64, 222]); st([32, 226], [96, 226]); st([46, 246], [84, 246]);
    st([46, 246], [46, 304]); st([84, 246], [84, 304]); st([46, 274], [84, 274]); st([46, 304], [84, 304]);
  }),
});
const steamTex = makeTex(128, 128, (c, w, h) => {
  const g = c.createRadialGradient(w / 2, h / 2, 4, w / 2, h / 2, w / 2);
  g.addColorStop(0, 'rgba(224,232,236,0.34)'); g.addColorStop(1, 'rgba(210,220,226,0)');
  c.fillStyle = g; c.fillRect(0, 0, w, h);
});

const darkWood = mat(0x3a2618, { roughness: 0.72 });
const timberTrim = mat(0x2a1c12, { roughness: 0.78 });
const steelMat = mat(0x9aa6aa, { roughness: 0.34, metalness: 0.68 });
const hinokiMat = mat(0x664424, { roughness: 0.42 });

// ---------------------------------------------------------------- groups
const envGrp = new THREE.Group(); scene.add(envGrp);
const inn1F = new THREE.Group(); scene.add(inn1F);
const inn1FN = new THREE.Group(); scene.add(inn1FN);
const inn1FS = new THREE.Group(); scene.add(inn1FS);
const inn1FCeil = new THREE.Group(); scene.add(inn1FCeil);
const innExtRoof = new THREE.Group(); scene.add(innExtRoof);
const inn2F = new THREE.Group(); scene.add(inn2F);
const inn2FN = new THREE.Group(); scene.add(inn2FN);
const inn2FW = new THREE.Group(); scene.add(inn2FW);
const innRoof = new THREE.Group(); scene.add(innRoof);
const ribbonGrp = new THREE.Group(); scene.add(ribbonGrp);
const castGrp = new THREE.Group(); scene.add(castGrp);
const raidGrp = new THREE.Group(); scene.add(raidGrp);
const rainGrp = new THREE.Group(); envGrp.add(rainGrp);
const groups = { envGrp, inn1F, inn1FN, inn1FS, inn1FCeil, innExtRoof, inn2F, inn2FN, inn2FW, innRoof, ribbonGrp, castGrp, raidGrp, rainGrp };

// ---------------------------------------------------------------- 1. Surrounding Ground, Highway, Lot, Yard & Pole Sign
plane(180, 180, paddyMat, 0, -0.02, 0, -Math.PI / 2, 0, envGrp);
// 2-lane country highway (z = -22.5..-16.2)
slab(-90, 90, -0.01, 0.018, -22.5, -16.2, mat(0x16222a, { roughness: 0.28, metalness: 0.22 }), { cast: false, parent: envGrp });
slab(-90, 90, 0.018, 0.024, -16.5, -16.35, 0x8ea0aa, { cast: false, parent: envGrp });
slab(-90, 90, 0.018, 0.024, -22.35, -22.20, 0x8ea0aa, { cast: false, parent: envGrp });
for (let x = -80; x < 80; x += 6.5) slab(x, x + 3.0, 0.018, 0.024, -19.42, -19.28, 0x7e909a, { cast: false, parent: envGrp });
// Wet gravel front lot (x = -14..+14, z = -16.2..-4.8)
plane(29, 12.2, gravelMat, 0, 0.022, -10.5, -Math.PI / 2, 0, envGrp);
addPuddle(0.0, -7.8, 7.6, 5.2, 255, 186, 98, 0.30, 0.032, envGrp);   // amber lobby glow
addPuddle(-2.85, -8.2, 4.4, 5.8, 152, 232, 255, 0.34, 0.033, envGrp); // cyan vending glow
addPuddle(0.0, -14.8, 15, 3.8, 255, 92, 64, 0.20, 0.032, envGrp);
// Low concrete lot edging kerbs
slab(-14.5, -14.2, 0, 0.16, -16.2, -4.8, 0x3b4448, { parent: envGrp });
slab(14.2, 14.5, 0, 0.16, -16.2, -4.8, 0x3b4448, { parent: envGrp });

// Tall rusty pole sign with INDIVIDUAL BULBS — LEFT column DEAD, RIGHT column LIT (loc-inn-front.jpg!)
{
  const sg = new THREE.Group(); sg.position.set(8.6, 0, -14.2); sg.rotation.y = -0.32; envGrp.add(sg);
  cyl(0.11, 0.15, 6.6, 0, 3.3, 0, 0x42362c, { seg: 10, parent: sg });
  box(0.45, 0.18, 0.45, 0, 0.09, 0, 0x32383c, { parent: sg });
  const sm = [mat(0x2a2e32), mat(0x2a2e32), mat(0x2a2e32), mat(0x2a2e32), poleSignMat, poleSignMat];
  box(1.12, 3.35, 0.32, 0, 4.95, 0, sm, { parent: sg });
  for (let i = 0; i < 12; i++) {
    const by = 3.45 + i * 0.27;
    const deadL = i !== 2 && i !== 9; // almost all left bulbs dead!
    const deadR = i === 6;            // right column mostly glowing bright cyan-white!
    sph(0.055, -0.52, by, -0.19, deadL ? 0x262a2c : glow(0xeaf8ff), { seg: 6, parent: sg });
    sph(0.055, 0.52, by, -0.19, deadR ? 0x262a2c : glow(0xeaf8ff), { seg: 6, parent: sg });
  }
}

// Muddy back yard, fence, farm gate & looping track (z = +8.0..+24.0)
plane(23, 16, mudMat, -1.0, 0.022, 16.0, -Math.PI / 2, 0, envGrp);
addPuddle(-2.4, 14.5, 6.2, 5.2, 112, 164, 202, 0.34, 0.032, envGrp);
addPuddle(-4.2, 19.8, 5.4, 4.2, 128, 186, 224, 0.30, 0.032, envGrp);
// Wooden back porch step & Mrs. Noda's milk crate (s37/loc-back-yard.jpg)
slab(-3.0, 1.4, 0, 0.24, 8.0, 9.25, 0x4c3a28, { parent: envGrp });
slab(-3.0, 1.4, 0, 0.12, 9.25, 9.65, 0x403020, { parent: envGrp });
box(0.36, 0.28, 0.30, -1.65, 0.38, 8.85, 0x8a2c24, { ry: 0.2, parent: envGrp });
// Lone tall cold-blue yard lamp post + drooping wire to eaves
cyl(0.07, 0.10, 5.6, -5.8, 2.8, 19.4, 0x424a50, { seg: 8, parent: envGrp });
box(0.55, 0.10, 0.24, -5.5, 5.56, 19.4, 0x2e363c, { parent: envGrp });
box(0.42, 0.06, 0.18, -5.45, 5.50, 19.4, glow(0xd8f4ff), { parent: envGrp });
// Wooden post-and-rail fence
function addFence(x0, z0, x1, z1) {
  const dx = x1 - x0, dz = z1 - z0, L = Math.hypot(dx, dz), ry = Math.atan2(dx, dz), n = Math.max(2, Math.round(L / 2.2));
  for (let i = 0; i <= n; i++) {
    const t = i / n;
    box(0.14, 1.32, 0.14, x0 + dx * t, 0.66, z0 + dz * t, 0x564636, { parent: envGrp });
  }
  for (const h of [0.38, 0.76, 1.12]) box(0.07, 0.09, L, (x0 + x1) / 2, h, (z0 + z1) / 2, 0x6a5642, { ry, parent: envGrp });
}
addFence(-11.5, 8.0, -11.5, 22.0);
addFence(9.5, 4.8, 9.5, 22.0);
addFence(-11.5, 22.0, -6.8, 22.0);
addFence(-2.2, 22.0, 9.5, 22.0);
// Intact vs smashed double X-braced farm gate (x = -6.8..-2.2, z = 22.0)
const gateOk = new THREE.Group(); envGrp.add(gateOk);
for (const h of [0.32, 0.72, 1.12]) box(4.5, 0.12, 0.08, -4.5, h, 22.0, 0x7c6448, { parent: gateOk });
box(0.14, 1.38, 0.14, -4.5, 0.69, 22.0, 0x6a543c, { parent: gateOk });
box(2.3, 0.10, 0.07, -5.65, 0.72, 22.04, 0x745c42, { rz: 0.38, parent: gateOk });
box(2.3, 0.10, 0.07, -3.35, 0.72, 22.04, 0x745c42, { rz: -0.38, parent: gateOk });
const gateSmashed = new THREE.Group(); envGrp.add(gateSmashed); gateSmashed.visible = false;
box(2.1, 0.12, 0.09, -7.4, 0.62, 23.2, 0x866c4e, { ry: 0.9, rz: 0.45, parent: gateSmashed });
box(2.1, 0.12, 0.09, -1.6, 0.55, 23.4, 0x866c4e, { ry: -1.0, rz: -0.5, parent: gateSmashed });
box(1.5, 0.10, 0.08, -5.6, 0.12, 25.0, 0x7c6448, { ry: 0.3, rz: 0.08, parent: gateSmashed });
box(1.4, 0.10, 0.08, -2.9, 0.14, 25.3, 0x7c6448, { ry: -0.4, rz: -0.08, parent: gateSmashed });
// Rutted farm track
plane(4.6, 18, mudMat, -4.5, 0.024, 31.0, -Math.PI / 2, 0, envGrp);
// Distant layered pine treeline silhouettes
for (const [tx, tz, sc] of [[-22,-28,1.2],[-14,-30,1.0],[-6,-32,1.3],[4,-30,1.1],[14,-29,1.25],[24,-28,1.15],[-22,-4,1.2],[-20,12,1.1],[20,-2,1.2],[22,14,1.0],[-16,28,1.3],[6,28,1.2],[16,29,1.1]]) {
  cyl(0.18 * sc, 0.28 * sc, 3.0 * sc, tx, 1.5 * sc, tz, 0x221c16, { seg: 6, parent: envGrp });
  for (let k = 0; k < 3; k++) {
    cyl(0.05, (2.2 - k * 0.45) * sc, (3.2 - k * 0.4) * sc, tx, (3.4 + k * 1.8) * sc, tz, 0x101c18, { seg: 7, parent: envGrp });
  }
}

// ---------------------------------------------------------------- 2. 1F Ground Floor (y = 0..2.75 m)
slab(IX0, IX1, 0, 0.14, IZ0, IZ1, 0x282e30, { parent: inn1F });
slab(EXT_X0, EXT_X1, 0, 0.14, IZ1, EXT_Z1, 0x282e30, { parent: inn1F });
// West lean-to shed (seen on far right of loc-inn-front.jpg!)
slab(-6.9, IX0, 0, 0.12, -3.2, 2.2, 0x262c2e, { parent: inn1F });
slab(-6.9, -6.76, 0.12, 2.05, -3.2, 2.2, clapMat, { parent: inn1F });
slab(-6.9, IX0, 0.12, 2.05, -3.2, -3.06, clapMat, { parent: inn1F });
slab(-6.9, IX0, 0.12, 2.05, 2.06, 2.2, clapMat, { parent: inn1F });
box(1.85, 0.08, 5.7, -6.15, 2.25, -0.5, tinMat, { rz: 0.28, parent: innExtRoof });

// 1F Floor surfaces
slab(-2.2, IX1 - 0.1, 0.14, 0.18, IZ0 + 0.1, -0.2, lobbyFloorMat, { cast: false, parent: inn1F }); // lobby
slab(-5.3, -2.2, 0.14, 0.18, IZ0 + 0.1, -0.2, tatamiMat, { cast: false, parent: inn1F });         // west parlour
slab(HALL_X0, HALL_X1, 0.14, 0.18, -0.2, EXT_Z1 - 0.05, plankMat, { cast: false, parent: inn1F }); // corridor
slab(-5.3, HALL_X0, 0.14, 0.18, -0.2, EXT_Z1 - 0.05, kitchTileMat, { cast: false, parent: inn1F }); // kitchen
slab(HALL_X1, IX1 - 0.1, 0.14, 0.18, -0.2, IZ1 - 0.1, plankMat, { cast: false, parent: inn1F });    // pantry/rear
// Genkan step inside front entrance + 2 neat rows of guest slippers (32-01!)
slab(-1.8, 2.2, 0.14, 0.23, -3.35, -0.2, lobbyFloorMat, { cast: false, parent: inn1F });
for (let i = 0; i < 4; i++) {
  const sx = -0.75 + i * 0.42;
  box(0.11, 0.03, 0.24, sx - 0.07, 0.245, -3.52, 0x3e3428, { parent: inn1F });
  box(0.11, 0.03, 0.24, sx + 0.07, 0.245, -3.52, 0x3e3428, { parent: inn1F });
  box(0.11, 0.03, 0.24, sx - 0.02, 0.195, -3.95, i % 2 ? 0x8e8672 : 0x5c646c, { parent: inn1F });
  box(0.11, 0.03, 0.24, sx + 0.12, 0.195, -3.95, i % 2 ? 0x8e8672 : 0x5c646c, { parent: inn1F });
}

// Exterior 1F walls
slab(IX0, IX0 + 0.16, 0.14, H1, IZ0, EXT_Z1, clapMat, { parent: inn1F });
slab(IX1 - 0.16, IX1, 0.14, H1, IZ0, IZ1, clapMat, { parent: inn1F });
slab(EXT_X1, IX1, 0.14, H1, IZ1 - 0.16, IZ1, clapMat, { parent: inn1F });
slab(EXT_X1 - 0.16, EXT_X1, 0.14, H1, IZ1, EXT_Z1, clapMat, { parent: inn1F });
// South extension wall w/ open bolted heavy wooden back door (x = -0.58..+0.58, z = 8.00)
slab(EXT_X0, -0.58, 0.14, H1, EXT_Z1 - 0.16, EXT_Z1, clapMat, { parent: inn1FS });
slab(0.58, EXT_X1, 0.14, H1, EXT_Z1 - 0.16, EXT_Z1, clapMat, { parent: inn1FS });
slab(-0.58, 0.58, 2.20, H1, EXT_Z1 - 0.16, EXT_Z1, clapMat, { parent: inn1FS });
const backDoorPivot = new THREE.Group(); backDoorPivot.position.set(0.56, 0.18, EXT_Z1 - 0.14); inn1FS.add(backDoorPivot);
box(1.10, 2.00, 0.07, -0.55, 1.00, 0, darkWood, { parent: backDoorPivot });
for (const by of [0.35, 1.0, 1.65]) box(1.06, 0.12, 0.10, -0.55, by, 0.01, timberTrim, { parent: backDoorPivot });
box(0.28, 0.06, 0.10, -0.92, 1.02, -0.05, 0x2a2e30, { parent: backDoorPivot }); // iron slide-bolt!
backDoorPivot.rotation.y = 1.48; // bolted wide open into corridor (loc-corridor-kitchen.jpg!)

// North 1F front facade: sliding warm glass entrance + PITCHED GABLED PORCH + cold-cyan vending machine!
slab(IX0, -1.85, 0.14, H1, IZ0, IZ0 + 0.16, clapMat, { parent: inn1FN });
slab(1.95, IX1, 0.14, H1, IZ0, IZ0 + 0.16, clapMat, { parent: inn1FN });
slab(-1.85, 1.95, 2.24, H1, IZ0, IZ0 + 0.16, clapMat, { parent: inn1FN });
const lobbyGlass = plane(3.76, 2.08, glow(0xf2be68, { transparent: true, opacity: 0.48 }), 0.05, 1.20, IZ0 + 0.08, 0, Math.PI, inn1FN);
for (const mx of [-1.82, -0.55, 0.68, 1.92]) box(0.06, 2.08, 0.08, mx, 1.20, IZ0 + 0.08, timberTrim, { parent: inn1FN });
box(3.78, 0.06, 0.08, 0.05, 1.68, IZ0 + 0.08, timberTrim, { parent: inn1FN }); // transom rail
// Flanking 1F front windows (parlour W, east office E)
plane(1.75, 1.10, glow(0x28343c), -4.15, 1.48, IZ0 - 0.02, 0, Math.PI, inn1FN);
plane(1.95, 1.15, glow(0x28343c), 3.65, 1.48, IZ0 - 0.02, 0, Math.PI, inn1FN);
// ICONIC PITCHED GABLED FRONT ENTRANCE PORCH (loc-inn-front.jpg!)
addGableRoof(7.4, 2.4, 1.38, 1.35, 2.42, IZ0 - 1.05, tinMat, innExtRoof, 'z');
for (const px of [-2.15, 4.85]) box(0.16, 2.38, 0.16, px, 1.22, IZ0 - 2.08, timberTrim, { parent: inn1FN });
// Glowing unbranded cold-cyan vending machine + tiny grey trash bin (WEST = screen RIGHT, loc-inn-front.jpg!)
const vend = new THREE.Group(); vend.position.set(-2.55, 0.14, IZ0 - 0.36); inn1FN.add(vend);
box(0.98, 1.84, 0.64, 0, 0.92, 0, 0xc8d4d8, { parent: vend });
const vendGlow = plane(0.80, 1.08, glow(0xdcf8ff), 0, 1.26, -0.33, 0, Math.PI, vend);
for (let r = 0; r < 3; r++) box(0.76, 0.03, 0.02, 0, 0.92 + r * 0.32, -0.335, 0x3a4c54, { parent: vend });
box(0.36, 0.62, 0.32, -0.74, 0.31, -0.05, 0x7c868a, { parent: vend }); // trash bin beside vending machine!

// 1F Interior partitions (stained ochre plaster + dark timber shin-kabe posts!)
const addPart = (x0, x1, z0, z1, m = plasterMat, parent = inn1F) => {
  slab(x0, x1, 0.14, H1, z0, z1, m, { parent });
};
addPart(-2.26, -2.14, IZ0 + 0.16, -0.2);
addPart(-5.24, HALL_X0, -0.26, -0.14);
addPart(HALL_X1, 1.20, -0.26, -0.14);
addPart(2.62, IX1 - 0.16, -0.26, -0.14);
addPart(HALL_X1 - 0.06, HALL_X1 + 0.06, -0.2, 3.1);   // corridor E wall
addPart(HALL_X1 - 0.06, HALL_X1 + 0.06, 4.05, IZ1);   // pantry door gap 3.1..4.05!
addPart(HALL_X0 - 0.06, HALL_X0 + 0.06, -0.2, 1.4);   // corridor W wall (wide open to kitchen 1.4..5.0!)
addPart(HALL_X0 - 0.06, HALL_X0 + 0.06, 5.0, EXT_Z1 - 0.16);
// Low latched wooden pantry door (EAST/LEFT of corridor, loc-corridor-kitchen.jpg!)
const pantryDoor = new THREE.Group(); pantryDoor.position.set(HALL_X1, 0.18, 3.58); inn1F.add(pantryDoor);
box(0.08, 1.48, 0.90, 0, 0.74, 0, darkWood, { parent: pantryDoor });
box(0.10, 0.08, 0.28, -0.04, 0.92, -0.26, 0x262a2c, { parent: pantryDoor }); // heavy iron latch!
// Shin-kabe dark timber framing posts along lobby walls
for (const lz of [-4.2, -2.9, -1.6, -0.3]) {
  box(0.08, H1 - 0.14, 0.08, 5.20, H1 / 2 + 0.07, lz, timberTrim, { parent: inn1F });
  box(0.08, H1 - 0.14, 0.08, -2.10, H1 / 2 + 0.07, lz, timberTrim, { parent: inn1F });
}
box(0.08, H1 - 0.14, 0.08, 1.22, H1 / 2 + 0.07, -0.20, timberTrim, { parent: inn1F });
box(0.08, H1 - 0.14, 0.08, 2.60, H1 / 2 + 0.07, -0.20, timberTrim, { parent: inn1F });
// Gridded acoustic-tile ceiling for 1F lobby (hidden in plan/cutaway, visible in interior cams!)
slab(-2.2, IX1 - 0.1, H1 - 0.06, H1, IZ0 + 0.1, -0.15, ceilGridMat, { parent: inn1FCeil });
slab(HALL_X0, HALL_X1, H1 - 0.06, H1, -0.2, EXT_Z1 - 0.1, ceilGridMat, { parent: inn1FCeil });
slab(-5.3, HALL_X0, H1 - 0.06, H1, -0.2, EXT_Z1 - 0.1, 0x6e7878, { parent: inn1FCeil });
// Warm lobby dome ceiling lamp + bare corridor Edison bulb
const lobbyLamp = cyl(0.18, 0.14, 0.10, 0.95, H1 - 0.10, -2.2, glow(0xffe6a6), { seg: 14, parent: inn1FCeil });
const corrBulb = sph(0.05, 0, H1 - 0.52, 4.4, glow(0xffe29e), { parent: inn1FCeil });
cyl(0.006, 0.006, 0.46, 0, H1 - 0.28, 4.4, 0x161616, { seg: 6, parent: inn1FCeil });

// 1F Lobby Furnishings (EAST/left = counter + keyring + fridge; WEST/right = pink payphone + baseball CRT + chairs!)
// Panelled dark-wood L-shaped reception counter
box(0.68, 0.96, 2.35, 3.15, 0.66, -2.25, darkWood, { parent: inn1F });
box(0.74, 0.06, 2.42, 3.15, 1.16, -2.25, 0x5c3c24, { parent: inn1F }); // scuffed wood top
box(1.15, 0.96, 0.52, 3.72, 0.66, -1.32, darkWood, { parent: inn1F });
box(0.32, 0.04, 0.42, 3.12, 1.21, -2.45, 0xd8ceb2, { ry: 0.15, parent: inn1F }); // guest register
cyl(0.055, 0.06, 0.05, 3.05, 1.21, -2.95, 0xc8a448, { seg: 10, parent: inn1F }); // brass desk bell
// Framed glass-front keyring cabinet (east wall)
const keyCase = box(0.12, 0.98, 1.22, 5.16, 1.68, -2.35, keyCaseOkMat, { parent: inn1F });
// Tall indoor vintage white cooler + 2nd small CRT beside rear stair (loc-lobby.jpg!)
box(0.66, 1.68, 0.62, 3.18, 1.02, -0.68, 0xc8ccc4, { parent: inn1F });
box(0.46, 0.36, 0.36, 3.18, 2.04, -0.68, 0x262c30, { parent: inn1F });
plane(0.36, 0.24, tvBaseballMat, 3.18, 2.04, -0.87, 0, Math.PI, inn1F);
// NTT vintage pink rotary payphone (WEST/right wall, loc-lobby.jpg!)
const pinkPhone = new THREE.Group(); pinkPhone.position.set(-2.02, 1.46, -2.65); inn1F.add(pinkPhone);
box(0.24, 0.28, 0.22, 0, 0.10, 0, 0xe87b92, { parent: pinkPhone });
cyl(0.065, 0.065, 0.02, 0.125, 0.08, 0, 0xf2ece6, { rz: Math.PI / 2, seg: 12, parent: pinkPhone }); // rotary dial
box(0.20, 0.18, 0.18, 0, -0.11, 0, 0xa8a49c, { parent: pinkPhone }); // beige coin box
const phoneRingGlow = sph(0.16, 0.08, 0.12, 0, glow(0xff6b8a, { transparent: true, opacity: 0.45 }), { parent: pinkPhone });
phoneRingGlow.visible = false;
// Angled wooden wall shelf + vintage silver-bezel CRT TV playing BASEBALL (WEST/right wall!)
box(0.46, 0.05, 0.92, -1.92, 1.72, -1.35, darkWood, { parent: inn1F });
box(0.44, 0.44, 0.56, -1.90, 1.96, -1.35, 0x363c40, { parent: inn1F });
plane(0.44, 0.34, tvBaseballMat, -1.67, 1.96, -1.35, 0, Math.PI / 2, inn1F);
// Low credenza + microwave/tin box + Mr. Noda's worn armchair + 3 beige waiting chairs (35-01!)
box(0.48, 0.72, 1.15, -1.90, 0.54, -1.25, darkWood, { parent: inn1F });
box(0.36, 0.24, 0.46, -1.88, 1.02, -1.35, 0xc2c0b6, { parent: inn1F });
for (const cz of [-3.65, -2.95, -2.25]) {
  box(0.56, 0.40, 0.56, -1.42, 0.38, cz, 0x9e8c6e, { parent: inn1F });
  box(0.12, 0.46, 0.56, -1.66, 0.72, cz, 0x8e7c5e, { parent: inn1F });
}
box(0.72, 0.44, 0.72, -1.05, 0.40, -1.15, 0x827158, { ry: 0.55, parent: inn1F }); // Mr. Noda's armchair
// Light switch box at corridor mouth (s45)
box(0.06, 0.16, 0.10, -0.74, 1.32, -0.18, glow(0xeee8d2), { parent: inn1F });

// Steep narrow 14-riser dark-wood staircase (x = +1.2..+2.6, z = -1.2..+2.15, y = 0.18 -> 2.75)
for (let i = 0; i < 14; i++) {
  const sy = 0.16 + i * 0.185, sz = -1.2 + i * 0.24;
  slab(1.22, 2.58, sy, sy + 0.185, sz, sz + 0.26, i % 2 ? 0x4c3422 : 0x402a1a, { parent: inn1F });
}
box(0.06, 0.06, 3.85, 2.50, 2.15, 0.45, timberTrim, { rx: -0.66, parent: inn1F }); // handrail

// 1F Kitchen: stainless deep utility sink, 2-burner range, 5 hanging pans & ladles, shelves, stacked bowls!
box(0.76, 0.86, 5.4, -4.85, 0.61, 3.4, steelMat, { parent: inn1F });
box(0.52, 0.04, 0.64, -4.82, 1.03, 3.1, 0x3a4246, { parent: inn1F }); // sink basin
cyl(0.014, 0.014, 0.26, -5.12, 1.16, 3.1, steelMat, { seg: 8, parent: inn1F }); // faucet
box(2.9, 0.86, 0.74, -3.2, 0.61, 7.35, 0x848e92, { parent: inn1F }); // south stove counter
box(1.1, 0.09, 0.56, -2.9, 1.08, 7.35, 0x262c30, { parent: inn1F });
// Upper shelves + hanging pan rail (loc-corridor-kitchen.jpg & 44-01!)
box(0.42, 0.05, 4.2, -4.98, 1.82, 3.4, 0x6e543a, { parent: inn1F });
box(0.42, 0.05, 4.2, -4.98, 2.24, 3.4, 0x6e543a, { parent: inn1F });
cyl(0.012, 0.012, 3.2, -4.95, 1.66, 3.4, steelMat, { rx: Math.PI / 2, seg: 6, parent: inn1F });
for (let i = 0; i < 6; i++) {
  cyl(0.14, 0.14, 0.04, -4.92, 1.44, 2.1 + i * 0.48, i % 2 ? 0x222628 : 0x667074, { rz: Math.PI / 2, parent: inn1F });
  cyl(0.014, 0.014, 0.22, -4.92, 1.58, 2.1 + i * 0.48, 0x1c1e20, { seg: 6, parent: inn1F });
  cyl(0.11, 0.07, 0.16, -4.96, 1.92, 1.8 + i * 0.52, i % 2 ? 0xd4cec0 : 0x5c6e76, { seg: 10, parent: inn1F });
}
// Overturned saucepan (s44/44-01 toggle!)
const spilledPan = cyl(0.13, 0.12, 0.12, -2.55, 0.30, 3.85, 0x6c6658, { rz: Math.PI / 2, ry: 0.4, parent: inn1F });
spilledPan.visible = false;
// Pantry timber shelves & rice sacks
box(0.55, 1.85, 2.6, 3.65, 1.10, 3.0, 0x5a422c, { parent: inn1F });
for (let i = 0; i < 3; i++) box(0.45, 0.28, 0.36, 2.2 + i * 0.5, 0.32, 4.1, 0xb8a478, { parent: inn1F });

// 1F Shallow sloping corrugated-tin kitchen extension roof + gutter + downspout (loc-back-yard.jpg & 43-01!)
{
  const roofLen = 3.95, roofW = 7.4, rise = 0.68;
  const extRoof = box(roofW, 0.09, Math.hypot(roofLen, rise), -2.0, 2.62, 6.68, tinMat, { rx: Math.atan2(rise, roofLen), parent: innExtRoof });
  box(roofW + 0.12, 0.12, 0.14, -2.0, 2.26, 8.64, 0x3b4448, { parent: innExtRoof }); // south gutter
  cyl(0.05, 0.05, 2.22, 1.55, 1.15, 8.62, 0x3b4448, { parent: innExtRoof }); // downspout
}

// ---------------------------------------------------------------- 3. 2F Upper Floor (y = 2.75..5.30 m)
slab(IX0, 1.20, H1, H1 + 0.10, IZ0, IZ1, plankMat, { cast: false, parent: inn2F });
slab(1.20, IX1, H1, H1 + 0.10, IZ0, -1.20, plankMat, { cast: false, parent: inn2F });
slab(2.60, IX1, H1, H1 + 0.10, -1.20, 2.15, plankMat, { cast: false, parent: inn2F });
slab(1.20, IX1, H1, H1 + 0.10, 2.15, IZ1, plankMat, { cast: false, parent: inn2F });
// 2F Floor finishes: Jack's room tatami, SW tatami, NE tatami, 2F bath cream tile
slab(-5.25, 0.75, H1 + 0.09, H1 + 0.13, -4.65, -0.85, tatamiMat, { cast: false, parent: inn2F });
slab(-5.25, -0.85, H1 + 0.09, H1 + 0.13, -0.75, 2.75, tatamiMat, { cast: false, parent: inn2F });
slab(0.85, 5.25, H1 + 0.09, H1 + 0.13, -4.65, -1.25, tatamiMat, { cast: false, parent: inn2F });
slab(-2.5, 1.5, H1 + 0.22, H1 + 0.26, 2.85, 4.65, bathTileMat, { cast: false, parent: inn2F });
// 2-step raised wooden threshold into 2F bath (loc-upstairs-bath.jpg!)
slab(HALL_X0, HALL_X1, H1 + 0.08, H1 + 0.16, 2.25, 2.55, darkWood, { parent: inn2F });
slab(HALL_X0, HALL_X1, H1 + 0.16, H1 + 0.24, 2.55, 2.85, darkWood, { parent: inn2F });
// Stairwell safety balustrade
box(0.08, 0.90, 2.25, 1.24, H1 + 0.55, -0.05, darkWood, { parent: inn2F });
box(0.08, 0.90, 3.35, 2.58, H1 + 0.55, 0.45, darkWood, { parent: inn2F });

// 2F Exterior walls
slab(IX0, IX0 + 0.16, H1, H1 + H2, IZ0, IZ1, clapMat, { parent: inn2FW });
slab(IX1 - 0.16, IX1, H1, H1 + H2, IZ0, IZ1, clapMat, { parent: inn2F });
// 2F North wall w/ Jack's wide front window (x = -3.4..-0.6), center hall window & NE dark window (loc-inn-front.jpg!)
slab(IX0, -3.4, H1, H1 + H2, IZ0, IZ0 + 0.16, clapMat, { parent: inn2FN });
slab(-0.6, IX1, H1, H1 + H2, IZ0, IZ0 + 0.16, clapMat, { parent: inn2FN });
slab(-3.4, -0.6, H1, H1 + 0.85, IZ0, IZ0 + 0.16, clapMat, { parent: inn2FN });
slab(-3.4, -0.6, H1 + 2.05, H1 + H2, IZ0, IZ0 + 0.16, clapMat, { parent: inn2FN });
const curtL = plane(0.65, 1.18, mat(0xd8d2be, { side: THREE.DoubleSide }), -3.05, H1 + 1.45, IZ0 + 0.19, 0, 0, inn2FN);
const curtR = plane(0.65, 1.18, mat(0xd8d2be, { side: THREE.DoubleSide }), -0.95, H1 + 1.45, IZ0 + 0.19, 0, 0, inn2FN);
box(0.05, 1.18, 0.06, -2.0, H1 + 1.45, IZ0 + 0.08, timberTrim, { parent: inn2FN });
const jackWinGlow = plane(2.75, 1.18, glow(0xf2be68, { transparent: true, opacity: 0.36 }), -2.0, H1 + 1.45, IZ0 + 0.06, 0, Math.PI, inn2FN);
plane(0.95, 0.72, glow(0x1f2a32), 0.15, H1 + 1.55, IZ0 - 0.02, 0, Math.PI, inn2FN);
plane(1.85, 0.95, glow(0x1f2a32), 3.25, H1 + 1.48, IZ0 - 0.02, 0, Math.PI, inn2FN);

// 2F South wall w/ high frosted bath window swollen shut (x = -0.68..+0.68, y = 4.05..4.82, directly over tin roof!)
slab(IX0, -0.68, H1, H1 + H2, IZ1 - 0.16, IZ1, clapMat, { parent: inn2F });
slab(0.68, IX1, H1, H1 + H2, IZ1 - 0.16, IZ1, clapMat, { parent: inn2F });
slab(-0.68, 0.68, H1, 4.05, IZ1 - 0.16, IZ1, clapMat, { parent: inn2F });
slab(-0.68, 0.68, 4.82, H1 + H2, IZ1 - 0.16, IZ1, clapMat, { parent: inn2F });
// Outer wooden rain hood above 2F bath window (loc-back-yard.jpg!)
box(1.75, 0.10, 0.42, 0, 4.92, IZ1 + 0.16, clapMat, { rx: 0.25, parent: inn2F });
const bathWinClosed = box(1.30, 0.72, 0.08, 0, 4.44, IZ1 - 0.06, glow(0x88b4c4, { transparent: true, opacity: 0.82 }), { parent: inn2F });
const bathWinBroken = new THREE.Group(); bathWinBroken.position.set(0, 4.44, IZ1 + 0.12); inn2F.add(bathWinBroken); bathWinBroken.visible = false;
box(1.22, 0.07, 0.05, 0, -0.18, 0.08, 0x5c4630, { rz: 0.72, parent: bathWinBroken }); // snapped X wood bar (43-01!)
box(1.22, 0.07, 0.05, 0, -0.18, 0.08, 0x5c4630, { rz: -0.72, parent: bathWinBroken });
box(1.30, 0.72, 0.06, 0, 0.34, 0.36, 0x4c3a28, { rx: -1.15, parent: bathWinBroken });

// 2F Interior partitions + RIGHT-hand (west) backlit SHOJI wall!
const addP2 = (x0, x1, z0, z1, m = plasterMat) => slab(x0, x1, H1 + 0.1, H1 + H2, z0, z1, m, { parent: inn2F });
addP2(-5.24, -0.45, -0.88, -0.76); addP2(0.45, 5.24, -0.88, -0.76);
addP2(0.74, 0.86, IZ0 + 0.16, -0.85);
addP2(0.74, 0.86, -0.8, 0.65, 0x4c3422); // corridor E wall (landing gap 0.65..2.05!)
addP2(0.74, 0.86, 2.05, 2.85, 0x4c3422);
addP2(2.60, 5.24, 1.75, 1.87, 0x4c3422);
addP2(-5.24, -0.52, 2.78, 2.90, bathTileMat); addP2(0.52, 5.24, 2.78, 2.90, bathTileMat);
addP2(-2.56, -2.44, 2.8, 4.65, bathTileMat); addP2(1.44, 1.56, 2.8, 4.65, bathTileMat);
const shojiWall = plane(3.60, H2 - 0.14, shojiIntactMat, HALL_X0, H1 + H2 / 2, 1.00, 0, Math.PI / 2, inn2F);
// Hinged half-glass 2F bath door (loc-upstairs-bath.jpg)
const bathDoor2F = new THREE.Group(); bathDoor2F.position.set(-0.50, H1 + 0.24, 2.86); inn2F.add(bathDoor2F);
box(0.96, 1.98, 0.06, 0.48, 0.99, 0, darkWood, { parent: bathDoor2F });
bathDoor2F.rotation.y = -1.42; // open by default
// 2F Corridor bare warm bulbs
sph(0.05, 0, H1 + H2 - 0.42, 0.4, glow(0xffe29c), { parent: innRoof });
sph(0.05, 0, H1 + H2 - 0.42, 2.1, glow(0xffe29c), { parent: innRoof });

// Jack's 2F Room Furnishings (s34/34-01 & s39/39-02!)
box(1.18, 0.34, 0.72, -2.25, H1 + 0.30, -2.75, darkWood, { parent: inn2F }); // low chabudai table
cyl(0.03, 0.04, 0.18, -2.68, H1 + 0.56, -2.85, 0x5c3c22, { seg: 8, parent: inn2F });
cyl(0.10, 0.17, 0.22, -2.68, H1 + 0.72, -2.85, glow(0xffd888), { seg: 12, parent: inn2F }); // warm lamp!
// Scattered receipts on table + silver flip phone on tatami + wall corkboard w/ 12 pinned receipts (34-01!)
for (let i = 0; i < 6; i++) box(0.14, 0.004, 0.22, -2.42 + i * 0.15, H1 + 0.475, -2.72 + ((i * 7) % 3 - 1) * 0.14, 0xe8dbb4, { ry: i * 0.35, parent: inn2F });
box(0.08, 0.02, 0.13, -1.65, H1 + 0.14, -2.15, 0x7c848a, { ry: 0.4, parent: inn2F }); // flip phone
box(1.55, 0.88, 0.05, -2.25, H1 + 1.48, -0.92, corkMat, { parent: inn2F }); // pinned receipts corkboard!
// Crumpled laid-out cream futon + duvet + pillow + folded charcoal overcoat
box(1.08, 0.14, 1.95, -4.05, H1 + 0.20, -2.65, 0xd8d2c2, { parent: inn2F });
box(1.02, 0.12, 1.25, -4.05, H1 + 0.28, -2.35, 0xcac2b0, { parent: inn2F });
box(0.48, 0.12, 0.28, -4.05, H1 + 0.30, -3.42, 0xe8e4da, { parent: inn2F });
box(0.56, 0.09, 0.62, -1.25, H1 + 0.17, -2.45, 0x1a1e24, { parent: inn2F });
// Lightly furnished NE & SW spare tatami rooms (so cutaways feel authentic, never hollow!)
box(1.02, 0.28, 0.72, 3.85, H1 + 0.26, -3.05, darkWood, { parent: inn2F });
box(1.05, 0.28, 1.15, 4.35, H1 + 0.26, -4.05, 0xc8c2b4, { parent: inn2F }); // folded futon stack
box(1.05, 0.28, 1.15, -4.35, H1 + 0.26, 1.45, 0xc2bcb0, { parent: inn2F });

// 2F Bath: deep square wooden HINOKI tub + steaming water + wooden bath stool + blue bucket + mirror + shower hose (33-02!)
box(1.52, 0.68, 1.02, -0.02, H1 + 0.58, 4.02, hinokiMat, { parent: inn2F });
plane(1.36, 0.86, glow(0x527278, { transparent: true, opacity: 0.78 }), -0.02, H1 + 0.93, 4.02, -Math.PI / 2, 0, inn2F);
cyl(0.015, 0.015, 0.18, 0.82, H1 + 1.08, 4.25, steelMat, { rz: Math.PI / 2, seg: 6, parent: inn2F }); // faucet left
// Low wooden bath stool (left) & pale-blue plastic wash bucket (right)
box(0.38, 0.05, 0.24, 0.62, H1 + 0.50, 3.22, hinokiMat, { ry: 0.2, parent: inn2F });
box(0.05, 0.22, 0.22, 0.48, H1 + 0.37, 3.22, hinokiMat, { parent: inn2F });
box(0.05, 0.22, 0.22, 0.76, H1 + 0.37, 3.22, hinokiMat, { parent: inn2F });
cyl(0.16, 0.12, 0.26, -0.78, H1 + 0.39, 3.30, 0x769eb2, { seg: 14, parent: inn2F }); // pale-blue bucket!
// Fogged mirror + shower mixer on west/right tile wall
box(0.04, 0.62, 0.44, -2.40, H1 + 1.48, 3.65, 0x8ea4ac, { parent: inn2F });
box(0.12, 0.10, 0.24, -2.36, H1 + 0.96, 3.65, steelMat, { parent: inn2F });
sph(0.06, -0.78, H1 + 2.18, 4.52, glow(0xffe6a6), { parent: inn2F }); // bath wall bulb
for (let i = 0; i < 4; i++) {
  const sp = new THREE.Sprite(new THREE.SpriteMaterial({ map: steamTex, transparent: true, depthWrite: false, opacity: 0.34 }));
  sp.position.set(-0.2 + i * 0.18, H1 + 1.25 + i * 0.14, 3.98); sp.scale.set(0.85, 0.95, 1); inn2F.add(sp);
}

// Main 2F pitched corrugated-tin gable roof (ridge E-W) + flat ceiling backing
addGableRoof(11.4, 10.2, 1.85, 0, H1 + H2, 0, tinMat, innRoof, 'x');
slab(IX0, IX1, H1 + H2 - 0.06, H1 + H2, IZ0, IZ1, ceilGridMat, { parent: innRoof });

// ---------------------------------------------------------------- 4. Detailed Vehicles (loc-vehicles.jpg!)
function makeSedan(hex, { dimRight = false } = {}) {
  const g = new THREE.Group();
  box(1.76, 0.58, 4.38, 0, 0.54, 0, hex, { parent: g });
  box(1.56, 0.52, 2.22, 0, 1.08, -0.14, hex, { parent: g });
  box(1.48, 0.40, 0.06, 0, 1.06, 0.98, 0x1a2834, { rx: -0.22, parent: g });
  box(1.48, 0.38, 0.06, 0, 1.06, -1.25, 0x1a2834, { rx: 0.22, parent: g });
  box(1.58, 0.38, 1.92, 0, 1.06, -0.14, 0x1e2c38, { parent: g });
  for (const [wx, wz] of [[-0.86, 1.34], [0.86, 1.34], [-0.86, -1.34], [0.86, -1.34]]) {
    cyl(0.32, 0.32, 0.24, wx, 0.32, wz, 0x141618, { rz: Math.PI / 2, seg: 12, parent: g });
    cyl(0.18, 0.18, 0.26, wx, 0.32, wz, 0x7c848a, { rz: Math.PI / 2, seg: 8, parent: g });
  }
  const hlL = box(0.36, 0.18, 0.06, -0.56, 0.60, 2.20, glow(0xfff4d4), { parent: g });
  const hlR = box(0.36, 0.18, 0.06, 0.56, 0.60, 2.20, glow(dimRight ? 0x7a6842 : 0xfff4d4), { parent: g });
  box(0.38, 0.16, 0.06, -0.56, 0.60, -2.20, glow(0xff2c24), { parent: g });
  box(0.38, 0.16, 0.06, 0.56, 0.60, -2.20, glow(0xff2c24), { parent: g });
  const beam = (xOff, alpha) => plane(dimRight ? 2.0 : 2.8, 8.6, new THREE.MeshBasicMaterial({
    map: makeTex(64, 64, (c) => {
      const gr = c.createLinearGradient(0, 0, 0, 64);
      gr.addColorStop(0, `rgba(255,244,206,${alpha})`); gr.addColorStop(1, 'rgba(255,244,206,0)');
      c.fillStyle = gr; c.fillRect(0, 0, 64, 64);
    }), transparent: true, depthWrite: false,
  }), xOff, 0.06, 6.4, -Math.PI / 2, 0, g);
  g.userData.beams = [beam(-0.56, 0.30), beam(0.56, dimRight ? 0.10 : 0.30)];
  return g;
}
function makePickup() {
  const g = new THREE.Group();
  const body = mat(0xbcc0b6, { roughness: 0.62 });
  const mud = mat(0x463a2a, { roughness: 0.88 });
  box(1.66, 0.56, 4.32, 0, 0.56, 0, body, { parent: g });
  box(1.68, 0.20, 4.34, 0, 0.38, 0, mud, { parent: g }); // mud-spattered lower sills!
  box(1.52, 0.72, 1.52, 0, 1.18, 0.56, body, { parent: g }); // cab
  const ws = box(1.42, 0.54, 0.06, 0, 1.22, 1.32, 0x20303a, { rx: -0.14, parent: g });
  const wsCrack = plane(0.65, 0.48, glow(0xdceef6, { transparent: true, opacity: 0.72 }), 0.28, 1.24, 1.36, -0.14, 0, g);
  wsCrack.visible = false; g.userData.wsCrack = wsCrack;
  box(1.46, 0.12, 2.08, 0, 0.54, -1.04, 0x3c362e, { parent: g }); // bed floor
  // WOODEN-SLAT STAKE-SIDE BED (loc-vehicles.jpg!)
  for (const sx of [-0.79, 0.79]) {
    box(0.06, 0.42, 2.12, sx, 0.96, -1.04, body, { parent: g });
    for (const pz of [-1.95, -1.35, -0.75, -0.15]) box(0.05, 0.62, 0.06, sx, 1.28, pz, 0x5c442c, { parent: g });
    for (const ry of [1.18, 1.36, 1.54]) box(0.04, 0.08, 2.08, sx, ry, -1.04, 0x725638, { parent: g });
  }
  box(1.62, 0.42, 0.06, 0, 0.96, -2.08, body, { parent: g });
  for (const [wx, wz] of [[-0.82, 1.36], [0.82, 1.36], [-0.82, -1.32], [0.82, -1.32]]) {
    cyl(0.34, 0.34, 0.24, wx, 0.34, wz, 0x16181a, { rz: Math.PI / 2, seg: 12, parent: g });
    cyl(0.18, 0.18, 0.26, wx, 0.34, wz, 0x6c7276, { rz: Math.PI / 2, seg: 8, parent: g });
  }
  box(0.32, 0.18, 0.06, -0.52, 0.62, 2.18, glow(0xfff0c4), { parent: g });
  box(0.32, 0.18, 0.06, 0.52, 0.62, 2.18, glow(0xfff0c4), { parent: g });
  box(0.32, 0.16, 0.06, -0.56, 0.62, -2.18, glow(0xff2c24), { parent: g }); // single bright red taillight (s49!)
  return g;
}
const jackCar = makeSedan(0x283644, { dimRight: true }); jackCar.position.set(-10.2, 0, -9.8); jackCar.rotation.y = 0.08; envGrp.add(jackCar);
const pickup = makePickup(); pickup.position.set(-2.6, 0, 15.8); pickup.rotation.y = -0.34; envGrp.add(pickup);
const sedans = [-6.2, -2.2, 2.0, 6.2].map((sx, i) => {
  const s = makeSedan(0x111518); s.position.set(sx, 0, -13.2 + (i % 2) * 0.4); s.rotation.y = (i - 1.5) * 0.05;
  raidGrp.add(s); return s;
});

// ---------------------------------------------------------------- 5. Escape Route Ribbons (s39-s49)
function addRibbon(pts, hex, r = 0.09) {
  const curve = new THREE.CatmullRomCurve3(pts.map((p) => new THREE.Vector3(...p)), false, 'catmullrom', 0.1);
  ribbonGrp.add(new THREE.Mesh(new THREE.TubeGeometry(curve, pts.length * 10, r, 6, false), glow(hex)));
}
// Red: Jack's complete escape route (2F room -> 2F hall -> bath -> tin roof -> back door -> lobby -> pickup -> gate!)
addRibbon([
  [-2.2, 3.05, -2.7], [0.0, 3.05, -1.6], [0.0, 3.05, 1.5], [0.0, 3.25, 3.6], [0.0, 4.45, 4.95],
  [-0.2, 2.95, 5.4], [-0.2, 2.38, 8.6], [0.0, 0.55, 8.4], [0.0, 0.55, 4.2], [0.0, 0.55, -0.2],
  [2.2, 0.55, -1.8], [0.0, 0.55, 0.2], [0.0, 0.55, 8.6], [-2.6, 0.65, 15.8], [-4.5, 0.65, 22.8],
], 0xff4c46, 0.09);
// Cyan: Raid gunmen entering front door -> up stairs -> landing -> firing down 2F hall
addRibbon([
  [0.0, 0.55, -7.8], [0.0, 0.55, -2.2], [1.9, 0.55, -1.2], [1.9, 3.05, 2.1], [0.4, 3.05, 1.4],
], 0x58ccf4, 0.08);

// ---------------------------------------------------------------- 6. Articulated Cast (continuity.md locked!)
function makeChar({ coat, top, pants, hair, bun = false, apron = false, smg = false, h = 1.72, pose = 'stand' } = {}) {
  const g = new THREE.Group(), s = h / 1.72, skin = 0xc9a388;
  const sit = pose === 'sit', crouch = pose === 'crouch', slide = pose === 'slide';
  const hipY = sit ? 0.52 * s : crouch ? 0.56 * s : slide ? 0.26 * s : 0.90 * s;
  if (sit) {
    for (const lx of [-0.09, 0.09]) {
      box(0.11 * s, 0.10 * s, 0.40 * s, lx * s, hipY, 0.16 * s, pants, { parent: g });
      box(0.10 * s, 0.44 * s, 0.11 * s, lx * s, 0.24 * s, 0.34 * s, pants, { parent: g });
    }
  } else {
    box(0.12 * s, hipY, 0.13 * s, -0.09 * s, hipY / 2, 0.06, pants, { rx: pose === 'run' ? -0.35 : 0, parent: g });
    box(0.12 * s, hipY, 0.13 * s, 0.09 * s, hipY / 2, -0.06, pants, { rx: pose === 'run' ? 0.35 : 0, parent: g });
  }
  const body = new THREE.Group(); body.position.set(0, hipY, 0); body.rotation.x = crouch ? 0.42 : slide ? -0.35 : pose === 'run' ? 0.16 : 0; g.add(body);
  box(0.36 * s, 0.48 * s, 0.20 * s, 0, 0.24 * s, 0, coat || top, { parent: body });
  if (coat && !sit) box(0.38 * s, 0.42 * s, 0.22 * s, 0, -0.18 * s, -0.01, coat, { parent: body });
  if (apron) box(0.30 * s, 0.44 * s, 0.02 * s, 0, 0.08 * s, 0.11 * s, 0xcabca0, { parent: body });
  for (const side of [-1, 1]) {
    const rx = smg ? -0.78 : pose === 'run' ? side * 0.48 : 0.05;
    box(0.09 * s, 0.44 * s, 0.09 * s, side * 0.23 * s, 0.26 * s, smg ? 0.18 * s : 0, coat || top, { rx, parent: body });
  }
  if (smg) {
    box(0.06, 0.09, 0.46, 0.06, 0.18 * s, 0.46 * s, 0x16181a, { parent: body });
    cyl(0.026, 0.026, 0.20, 0.06, 0.18 * s, 0.78 * s, 0x121416, { rx: Math.PI / 2, seg: 6, parent: body }); // fat suppressor!
    box(0.035, 0.22, 0.05, 0.06, 0.06 * s, 0.50 * s, 0x16181a, { parent: body }); // long magazine!
  }
  sph(0.11 * s, 0, 0.62 * s, 0, smg ? 0x141618 : skin, { sy: 1.12, parent: body });
  if (!smg) sph(0.118 * s, 0, 0.65 * s, -0.02, hair, { sy: 1.04, parent: body });
  if (bun) sph(0.052 * s, 0, 0.63 * s, -0.14, hair, { parent: body });
  return g;
}
const jackCoat = makeChar({ coat: 0x1a1e24, top: 0xd8d0be, pants: 0x14181c, hair: 0x4e5256, h: 1.82 });
const jackRun = makeChar({ coat: 0x1a1e24, top: 0xd8d0be, pants: 0x14181c, hair: 0x4e5256, h: 1.82, pose: 'run' });
const jackShirt = makeChar({ top: 0xd8ceb4, pants: 0x161a1e, hair: 0x4e5256, h: 1.82, pose: 'sit' });
const jackSlide = makeChar({ top: 0xd8ceb4, pants: 0x161a1e, hair: 0x4e5256, h: 1.82, pose: 'slide' });
// Mrs. Noda: DARK TEAL work shirt + beige canvas apron + grey bun (per 23 Oct 2026 continuity lock!)
const mrsNoda = makeChar({ top: 0x224c4a, pants: 0x202426, hair: 0x9fa4a8, bun: true, apron: true, h: 1.54 });
const mrsCrouch = makeChar({ top: 0x224c4a, pants: 0x202426, hair: 0x9fa4a8, bun: true, apron: true, h: 1.54, pose: 'crouch' });
const mrNoda = makeChar({ top: 0x6c5a44, pants: 0x2a2c2e, hair: 0x9a9e9e, h: 1.66, pose: 'sit' });
const gunmen = Array.from({ length: 8 }, () => makeChar({ coat: 0x121518, pants: 0x101214, smg: true, h: 1.78 }));
const ALL_CAST = [jackCoat, jackRun, jackShirt, jackSlide, mrsNoda, mrsCrouch, mrNoda, ...gunmen];
ALL_CAST.forEach((p) => { p.visible = false; castGrp.add(p); });

// Falling rain streaks
{
  const pts = [];
  for (let i = 0; i < 650; i++) {
    const rx = -16 + ((i * 73) % 100) * 0.34;
    const ry = 0.2 + ((i * 41) % 100) * 0.12;
    const rz = -18 + ((i * 97) % 100) * 0.44;
    pts.push(rx, ry, rz, rx - 0.08, ry - 0.58, rz + 0.04);
  }
  const rg = new THREE.BufferGeometry(); rg.setAttribute('position', new THREE.Float32BufferAttribute(pts, 3));
  rainGrp.add(new THREE.LineSegments(rg, new THREE.LineBasicMaterial({ color: 0x9cc2dc, transparent: true, opacity: 0.26 })));
}

// ---------------------------------------------------------------- 7. Lighting
const hemi = new THREE.HemisphereLight(0x527a98, 0x282018, 0.72); scene.add(hemi);
const dir = new THREE.DirectionalLight(0x88b4d6, 0.65); dir.position.set(16, 26, -18); dir.castShadow = true;
dir.shadow.mapSize.set(1024, 1024); dir.shadow.camera.left = -22; dir.shadow.camera.right = 22;
dir.shadow.camera.top = 22; dir.shadow.camera.bottom = -22; dir.shadow.camera.far = 70; scene.add(dir);

const ptLobby = new THREE.PointLight(0xffb85e, 18, 13, 1.7); ptLobby.position.set(0.95, 2.38, -2.15); scene.add(ptLobby);
const ptKitch = new THREE.PointLight(0x9ee0ea, 13, 10, 1.8); ptKitch.position.set(-2.9, 2.35, 3.6); scene.add(ptKitch);
const ptCorr = new THREE.PointLight(0xffb862, 10, 8.5, 1.8); ptCorr.position.set(0, 2.15, 4.4); scene.add(ptCorr);
const ptRoom = new THREE.PointLight(0xffc068, 14, 9.5, 1.8); ptRoom.position.set(-2.4, 3.72, -2.75); scene.add(ptRoom);
const ptBath = new THREE.PointLight(0xffc878, 12, 8.0, 1.8); ptBath.position.set(-0.2, 4.65, 3.85); scene.add(ptBath);
const ptVend = new THREE.PointLight(0x9ee8ff, 12, 10, 1.7); ptVend.position.set(-2.65, 1.45, -5.9); scene.add(ptVend);
const ptYard = new THREE.PointLight(0xa4deff, 18, 22, 1.6); ptYard.position.set(-5.2, 5.1, 18.8); scene.add(ptYard);
const ptTv = new THREE.PointLight(0x6ec0f2, 5.5, 6.5, 1.8); ptTv.position.set(-1.35, 1.92, -1.35); scene.add(ptTv);

// ---------------------------------------------------------------- 8. Cameras (I1-I12) & Blocking (10 stages)
const CAMS = [
  { id: 'I1', name: 'Inn Front & Pole Sign (loc-front)', mm: 26, pos: [1.8, 1.95, -24.5], target: [0.6, 2.6, -4.8], ext: true, blk: 1 },
  { id: 'I2', name: '1F Lobby Master (loc-lobby)', mm: 22, pos: [0.35, 1.46, -4.35], target: [0.85, 1.32, 0.25], blk: 2 },
  { id: 'I3', name: 'Pink Payphone & Mr. Noda (s35)', mm: 24, pos: [2.15, 1.44, -4.25], target: [-1.45, 1.28, -1.65], blk: 3 },
  { id: 'I4', name: '1F Corridor & Back Door (loc-kitch)', mm: 22, pos: [0.0, 1.40, 2.85], target: [-0.25, 1.24, 8.6], blk: 6 },
  { id: 'I5', name: 'Kitchen & Back Door (s44/44-01)', mm: 24, pos: [-3.45, 1.35, 1.85], target: [-0.85, 1.15, 6.8], blk: 6 },
  { id: 'I6', name: 'Jack 2F Room & Corkboard (s34)', mm: 24, pos: [-3.85, 3.85, -3.95], target: [-2.15, 3.62, -1.25], blk: 3 },
  { id: 'I7', name: 'Jack Window -> 4 Sedans (s39)', mm: 26, pos: [-1.35, 4.35, -3.45], target: [-0.4, 1.1, -13.8], ext: true, blk: 4 },
  { id: 'I8', name: '2F Corridor & Shoji -> Bath (s41)', mm: 22, pos: [0.0, 4.15, -0.55], target: [0.0, 3.95, 4.8], blk: 5 },
  { id: 'I9', name: '2F Hinoki Bath & Tub (s33/33-02)', mm: 18, pos: [0.0, 3.92, 2.98], target: [-0.05, 3.55, 4.55], blk: 2 },
  { id: 'I10', name: 'Back Yard & Tin Roof (loc-yard)', mm: 24, pos: [-8.8, 5.2, 16.5], target: [-1.5, 2.4, 8.2], ext: true, blk: 6 },
  { id: 'I11', name: 'Lobby Blackout & TV Glow (s45)', mm: 22, pos: [0.35, 1.46, -4.35], target: [0.65, 1.28, 0.25], blk: 7 },
  { id: 'I12', name: 'Pickup Smashes Gate (s49)', mm: 24, pos: [-10.2, 2.6, 27.5], target: [-2.8, 1.4, 14.5], ext: true, blk: 9 },
];

const BLOCKS = [
  { id: 'empty', name: 'Empty Set', fl: 1, lt: 'night', raid: false, shotShoji: false, brokenKey: false, openBath: false, smashed: false, crack: false, ring: false, spilled: false, show: [], badges: ['EMPTY', '1F'] },
  { id: 's31-arrive', name: 's31: Jack Pulls In', fl: 1, lt: 'night', raid: false, shotShoji: false, brokenKey: false, openBath: false, smashed: false, crack: false, ring: false, spilled: false, show: [[jackCoat, -6.5, 0, -7.8, 0.3, 'J'], [mrsNoda, 2.3, 0.18, -2.2, -1.5, 'MN']], badges: ['s31', 'ARRIVAL', '1F'] },
  { id: 's32-lobby', name: 's32: Check-In (Lobby)', fl: 1, lt: 'night', raid: false, shotShoji: false, brokenKey: false, openBath: false, smashed: false, crack: false, ring: false, spilled: false, show: [[jackCoat, 1.85, 0.23, -2.35, 1.5, 'J'], [mrsNoda, 4.05, 0.23, -2.25, -1.5, 'MN'], [mrNoda, -1.05, 0.23, -1.15, 0.55, 'N']], badges: ['s32', 'CHECK-IN', '1F'] },
  { id: 's34-room', name: 's34–35: Receipts & Call', fl: 2, lt: 'night', raid: false, shotShoji: false, brokenKey: false, openBath: false, smashed: false, crack: false, ring: false, spilled: false, show: [[jackShirt, -2.15, 2.88, -2.15, Math.PI, 'J'], [mrNoda, -1.05, 0.23, -1.15, 0.55, 'N'], [mrsNoda, -1.65, 0.24, 9.1, 0, 'MN']], badges: ['s34', 'RECEIPTS', '2F'] },
  { id: 's39-raid', name: 's38–39: 4 Black Sedans', fl: 2, lt: 'storm', raid: true, shotShoji: false, brokenKey: false, openBath: false, smashed: false, crack: false, ring: false, spilled: false, show: [[jackCoat, -2.18, 2.88, -4.18, Math.PI, 'J'], [gunmen[0], -5.8, 0, -9.8, 0.2, 'G'], [gunmen[1], -1.8, 0, -9.2, 0.1, 'G'], [gunmen[2], 1.8, 0, -9.4, -0.1, 'G'], [gunmen[3], 5.6, 0, -9.8, -0.2, 'G'], [gunmen[4], -4.2, 0, -10.8, 0.1, 'G'], [gunmen[5], 3.8, 0, -10.8, -0.1, 'G']], badges: ['s39', '4 SEDANS', '2F'] },
  { id: 's41-hall', name: 's41: Burst Down 2F Hall', fl: 2, lt: 'storm', raid: true, shotShoji: true, brokenKey: true, openBath: false, smashed: false, crack: false, ring: false, spilled: false, show: [[jackRun, 0.0, 2.88, 2.15, 0, 'J'], [gunmen[0], 0.35, 2.88, 0.25, -0.15, 'G'], [gunmen[1], 1.9, 1.85, 1.1, 0, 'G']], badges: ['s41', 'SHOJI BURST', '2F'] },
  { id: 's43-roof', name: 's43–44: Tin Roof & Kitchen', fl: 1, lt: 'storm', raid: true, shotShoji: true, brokenKey: true, openBath: true, smashed: false, crack: false, ring: false, spilled: true, show: [[jackSlide, -0.25, 2.76, 6.85, -0.25, 'J'], [mrsCrouch, -2.25, 0.18, 3.25, 0.4, 'MN'], [mrNoda, 4.05, 0.23, -1.85, -1.4, 'N'], [gunmen[0], 0.2, 0.23, -2.2, 0.2, 'G']], badges: ['s43', 'TIN ROOF', '1F'] },
  { id: 's45-dark', name: 's45: Lights Out & TV Glow', fl: 1, lt: 'blackout', raid: true, shotShoji: true, brokenKey: true, openBath: true, smashed: false, crack: false, ring: true, spilled: true, show: [[jackCoat, -0.45, 0.23, -0.35, 3.1, 'J'], [gunmen[0], 0.85, 0.23, -2.35, -0.3, 'G'], [mrNoda, 4.05, 0.23, -1.95, -1.4, 'N'], [mrsCrouch, 2.35, 0.18, 3.25, 0, 'MN']], badges: ['s45', 'BLACKOUT', 'RING'] },
  { id: 's46-pantry', name: 's46–47: Pantry & Mud Yard', fl: 1, lt: 'storm', raid: true, shotShoji: true, brokenKey: true, openBath: true, smashed: false, crack: false, ring: true, spilled: true, show: [[jackRun, -2.2, 0, 12.6, -0.2, 'J'], [mrsCrouch, 2.15, 0.18, 3.25, 0.5, 'MN'], [mrNoda, 2.85, 0.18, 3.25, -0.5, 'N'], [gunmen[0], -7.8, 0, 11.2, 0.6, 'G'], [gunmen[1], 5.2, 0, 10.4, -0.6, 'G']], badges: ['s47', 'MUD YARD', '1F'] },
  { id: 's49-gate', name: 's49: Through Farm Gate', fl: 1, lt: 'storm', raid: true, shotShoji: true, brokenKey: true, openBath: true, smashed: true, crack: true, ring: true, spilled: true, show: [[gunmen[0], -1.8, 0, 15.2, -0.3, 'G'], [gunmen[1], 2.2, 0, 14.8, -0.5, 'G'], [gunmen[2], -6.5, 0, 14.5, 0.2, 'G']], badges: ['s49', 'GATE SMASH', 'ESCAPE'] },
];

// ---------------------------------------------------------------- state & controls
const state = { light: 'night', floor: 0, roof: false, extRoof: true, ribbon: true, raid: false, shotShoji: false, brokenKey: false, openBath: false, smashed: false, crack: false, ring: false, spilled: false, rain: true, blockIdx: 2 };

function setLight(mode) {
  state.light = mode;
  if (mode === 'plan') {
    scene.background.setHex(0x131b21); scene.fog.density = 0;
    hemi.color.setHex(0xe0e8f0); hemi.groundColor.setHex(0x4c4840); hemi.intensity = 2.05;
    dir.color.setHex(0xffffff); dir.intensity = 1.05; dir.position.set(8, 34, 6);
    ptLobby.intensity = 5; ptKitch.intensity = 5; ptCorr.intensity = 4; ptRoom.intensity = 5; ptBath.intensity = 5; ptVend.intensity = 2; ptYard.intensity = 4;
    renderer.toneMappingExposure = 1.08;
  } else if (mode === 'blackout') {
    scene.background.setHex(0x060d14); scene.fog.density = 0.018;
    hemi.color.setHex(0x28445c); hemi.groundColor.setHex(0x0a1016); hemi.intensity = 0.36;
    dir.color.setHex(0x467298); dir.intensity = 0.35;
    ptLobby.intensity = 0; ptKitch.intensity = 0; ptCorr.intensity = 0; ptRoom.intensity = 0; ptBath.intensity = 0;
    ptVend.intensity = 14; ptYard.intensity = 16; ptTv.intensity = 11.0; // ONLY blue CRT baseball TV & vending glow!
    lobbyLamp.material = mat(0x3a3830); corrBulb.material = mat(0x3a3830);
    lobbyGlass.material.opacity = 0.14;
    renderer.toneMappingExposure = 1.24;
  } else if (mode === 'storm') {
    scene.background.setHex(0x162c3a); scene.fog.density = 0.011;
    hemi.color.setHex(0x9ec8e4); hemi.groundColor.setHex(0x36444c); hemi.intensity = 1.55;
    dir.color.setHex(0xb8dcf4); dir.intensity = 1.15; dir.position.set(-14, 24, -18);
    ptLobby.intensity = 22; ptKitch.intensity = 18; ptCorr.intensity = 13; ptRoom.intensity = 16; ptBath.intensity = 14; ptVend.intensity = 18; ptYard.intensity = 32; ptTv.intensity = 5.5;
    lobbyLamp.material = glow(0xffe6a6); corrBulb.material = glow(0xffe29e); lobbyGlass.material.opacity = 0.52;
    renderer.toneMappingExposure = 1.32;
  } else if (mode === 'dawn') {
    scene.background.setHex(0x283c4c); scene.fog.density = 0.010;
    hemi.color.setHex(0x9ec0d8); hemi.groundColor.setHex(0x3c3428); hemi.intensity = 1.25;
    dir.color.setHex(0xc8deee); dir.intensity = 0.75;
    ptLobby.intensity = 12; ptKitch.intensity = 8; ptCorr.intensity = 7; ptRoom.intensity = 8; ptBath.intensity = 8; ptVend.intensity = 8; ptYard.intensity = 6;
    lobbyLamp.material = glow(0xffe6a6); corrBulb.material = glow(0xffe29e); lobbyGlass.material.opacity = 0.36;
    renderer.toneMappingExposure = 1.16;
  } else {
    scene.background.setHex(0x132632); scene.fog.density = 0.011;
    hemi.color.setHex(0x88b4d0); hemi.groundColor.setHex(0x3a3228); hemi.intensity = 1.28;
    dir.color.setHex(0xaed2ea); dir.intensity = 0.92; dir.position.set(16, 26, -18);
    ptLobby.intensity = 22; ptKitch.intensity = 16; ptCorr.intensity = 12; ptRoom.intensity = 16; ptBath.intensity = 14; ptVend.intensity = 16; ptYard.intensity = 28; ptTv.intensity = 5.5;
    lobbyLamp.material = glow(0xffe6a6); corrBulb.material = glow(0xffe29e); lobbyGlass.material.opacity = 0.50;
    renderer.toneMappingExposure = 1.28;
  }
}

function setState(patch = {}) {
  Object.assign(state, patch);
  raidGrp.visible = state.raid;
  shojiWall.material = state.shotShoji ? shojiShotMat : shojiIntactMat;
  keyCase.material = state.brokenKey ? keyCaseBrokenMat : keyCaseOkMat;
  bathWinClosed.visible = !state.openBath;
  bathWinBroken.visible = state.openBath;
  gateOk.visible = !state.smashed;
  gateSmashed.visible = state.smashed;
  pickup.userData.wsCrack.visible = state.crack;
  pickup.position.set(state.smashed ? -4.5 : -2.6, 0, state.smashed ? 22.8 : 15.8);
  pickup.rotation.y = state.smashed ? -0.18 : -0.34;
  phoneRingGlow.visible = state.ring;
  spilledPan.visible = state.spilled;
  rainGrp.visible = state.rain;
  ribbonGrp.visible = state.ribbon;
}

function applyVis({ floor = 0, roof = false, extRoof = true, cutN = false, cutW = false, ceil1 = false } = {}) {
  state.floor = floor; state.roof = roof; state.extRoof = extRoof;
  const show1 = floor === 0 || floor === 1;
  const show2 = floor === 0 || floor === 2;
  inn1F.visible = show1; inn1FN.visible = show1 && !cutN; inn1FS.visible = show1;
  inn1FCeil.visible = ceil1 || (floor === 0 && roof);
  innExtRoof.visible = extRoof;
  inn2F.visible = show2; inn2FN.visible = show2 && !cutN; inn2FW.visible = show2 && !cutW;
  innRoof.visible = roof;
}

function placeBlock(b) {
  if (!b) return;
  const idx = BLOCKS.indexOf(b); if (idx >= 0) state.blockIdx = idx;
  ALL_CAST.forEach((p) => (p.visible = false));
  for (const [obj, x, y, z, ry] of (b.show || [])) {
    obj.position.set(x, y, z); obj.rotation.y = ry || 0; obj.visible = true;
  }
  setState({ raid: b.raid, shotShoji: b.shotShoji, brokenKey: b.brokenKey, openBath: b.openBath, smashed: b.smashed, crack: b.crack, ring: b.ring, spilled: b.spilled });
  setLight(b.lt || 'night');
}

function proj(c, x, y, z) {
  const v = new THREE.Vector3(x, y, z).project(c);
  return [+(W * (v.x + 1) / 2).toFixed(1), +(H * (1 - v.y) / 2).toFixed(1)];
}
const setCam = (c) => {
  cam.fov = lensFov(c.mm); cam.updateProjectionMatrix();
  cam.position.set(...c.pos); cam.lookAt(...c.target);
};

setLight('night'); placeBlock(BLOCKS[2]); applyVis({ floor: 0, roof: false, extRoof: true });

// ---------------------------------------------------------------- render.cjs harness
let shot = 'plan', lastMeta = {};
function renderFrame(f = 0) {
  let active = cam; lastMeta = { shot, f };
  if (shot === 'plan') {
    const is2F = f === 1;
    const aspect = W / H, halfH = is2F ? 7.8 : 23.8, halfW = halfH * aspect;
    const cx = is2F ? -0.4 : -0.6, cz = is2F ? 1.8 : 1.8;
    ortho.left = -halfW; ortho.right = halfW; ortho.top = halfH; ortho.bottom = -halfH;
    ortho.position.set(cx, 38, cz); ortho.up.set(0, 0, -1); ortho.lookAt(cx, 0, cz);
    ortho.updateProjectionMatrix(); ortho.updateMatrixWorld(true); active = ortho;
    placeBlock(is2F ? BLOCKS[5] : BLOCKS[4]);
    setLight('plan'); setState({ rain: false, ribbon: true });
    if (is2F) {
      applyVis({ floor: 2, roof: false, extRoof: true, cutN: false, cutW: false });
      lastMeta = {
        floor: 2,
        s0: proj(ortho, -5.0, 2.8, 9.6), s5: proj(ortho, 0.0, 2.8, 9.6),
        labels: [
          ['JACK ROOM (s34)', ...proj(ortho, -2.5, 3, -2.8)],
          ['CORKBOARD', ...proj(ortho, -2.2, 3, -0.95)],
          ['SPARE ROOM', ...proj(ortho, 3.2, 3, -2.8)],
          ['STAIR LANDING', ...proj(ortho, 2.2, 3, 1.0)],
          ['SHOJI WALL (W)', ...proj(ortho, -1.5, 3, 1.0)],
          ['2F HALL', ...proj(ortho, 0.0, 3, 0.5)],
          ['2F BATH + HINOKI TUB', ...proj(ortho, -0.2, 3, 3.8)],
          ['SWOLLEN WINDOW', ...proj(ortho, 0.0, 3, 4.95)],
          ['SLOPING TIN ROOF (s43)', ...proj(ortho, -2.0, 2.6, 6.9)],
          ['GUTTER -> DROP', ...proj(ortho, -1.8, 2.2, 8.7)],
        ],
        cams: CAMS.filter((c) => ['I6', 'I7', 'I8', 'I9'].includes(c.id)).map((c) => ({ id: c.id, p: proj(ortho, ...c.pos), t: proj(ortho, ...c.target) })),
      };
    } else {
      applyVis({ floor: 1, roof: false, extRoof: false, cutN: false, cutW: false });
      lastMeta = {
        floor: 1,
        s0: proj(ortho, -12.0, 0, 24.0), s10: proj(ortho, -2.0, 0, 24.0),
        labels: [
          ['COUNTRY HIGHWAY', ...proj(ortho, 0.0, 0, -19.2)],
          ['HALF-DEAD SIGN (E)', ...proj(ortho, 8.6, 0, -14.2)],
          ['WET GRAVEL LOT (4 SEDANS)', ...proj(ortho, 0.0, 0, -11.0)],
          ['VENDING (W)', ...proj(ortho, -2.6, 0, -5.6)],
          ['LOBBY', ...proj(ortho, 0.7, 0, -3.55)],
          ['COUNTER + KEYS (E)', ...proj(ortho, 4.9, 0, -2.55)],
          ['PINK PHONE / CRT (W)', ...proj(ortho, -4.4, 0, -2.05)],
          ['1F KITCHEN (W)', ...proj(ortho, -3.1, 0, 3.8)],
          ['PANTRY (E)', ...proj(ortho, 3.0, 0, 3.2)],
          ['BACK DOOR (OPEN)', ...proj(ortho, 0.0, 0, 8.1)],
          ['PICKUP (CROOKED)', ...proj(ortho, -2.6, 0, 15.8)],
          ['YARD LAMP', ...proj(ortho, -6.2, 0, 19.4)],
          ['FARM GATE -> TRACK', ...proj(ortho, -4.5, 0, 22.0)],
        ],
        cams: CAMS.filter((c) => ['I1', 'I2', 'I4', 'I5', 'I10', 'I12'].includes(c.id)).map((c) => ({ id: c.id, p: proj(ortho, ...c.pos), t: proj(ortho, ...c.target) })),
      };
    }
  } else if (shot === 'over') {
    const OVS = [
      { pos: [1.6, 2.2, -23.5], target: [0.4, 2.7, -4.8], mm: 26, fl: 0, roof: true, er: true, cutN: false, cutW: false, blk: 4, lt: 'storm', rib: false, cap: '1. Front Storm Exterior — Gable Porch, Half-Dead Sign & 4 Sedans (s38)' },
      { pos: [-14.8, 12.2, 13.5], target: [-0.8, 2.0, 1.2], mm: 28, fl: 0, roof: false, er: true, cutN: false, cutW: true, blk: 6, lt: 'night', rib: true, cap: '2. SW 1F+2F Cutaway — Complete Escape Route (s39–s49)' },
      { pos: [13.5, 11.4, -12.8], target: [-0.2, 1.0, 1.0], mm: 28, fl: 1, roof: false, er: false, cutN: true, cutW: false, blk: 2, lt: 'night', rib: true, cap: '3. NE 1F-Only Cutaway — Lobby, Stairs, Pantry & Kitchen' },
      { pos: [-9.8, 5.8, 17.5], target: [-1.4, 2.2, 8.2], mm: 26, fl: 0, roof: true, er: true, cutN: false, cutW: false, blk: 6, lt: 'storm', rib: true, cap: '4. Back Yard & Sloping Tin Roof Escape (s43 / loc-back-yard)' },
    ];
    const o = OVS[f % OVS.length];
    placeBlock(BLOCKS[o.blk]); setLight(o.lt); setState({ ribbon: o.rib, rain: o.roof });
    applyVis({ floor: o.fl, roof: o.roof, extRoof: o.er, cutN: o.cutN, cutW: o.cutW, ceil1: o.roof });
    setCam(o); lastMeta = { cap: o.cap };
  } else if (shot === 'views' || shot === 'stills') {
    const c = CAMS[f % CAMS.length];
    const bi = shot === 'views' ? 0 : c.blk;
    placeBlock(BLOCKS[bi]);
    if (shot === 'views') setLight(c.id === 'I11' ? 'blackout' : c.ext ? 'storm' : 'night');
    setState({ ribbon: false, rain: !!c.ext || ['I4', 'I5'].includes(c.id) });
    applyVis({ floor: 0, roof: true, extRoof: true, cutN: false, cutW: false, ceil1: true });
    setCam(c);
    lastMeta = { id: c.id, name: c.name, mm: c.mm, block: BLOCKS[bi].name };
  } else if (shot === 'block') {
    const b = BLOCKS[f % BLOCKS.length];
    const aspect = W / H, halfH = b.fl === 2 ? 7.0 : (b.id === 's49-gate' || b.id === 's46-pantry' ? 14.5 : 9.8);
    const halfW = halfH * aspect;
    const cx = -0.4, cz = b.fl === 2 ? 0.6 : (b.id === 's49-gate' ? 14.0 : b.id === 's46-pantry' ? 9.5 : 1.0);
    ortho.left = -halfW; ortho.right = halfW; ortho.top = halfH; ortho.bottom = -halfH;
    ortho.position.set(cx, 32, cz); ortho.up.set(0, 0, -1); ortho.lookAt(cx, 0, cz);
    ortho.updateProjectionMatrix(); ortho.updateMatrixWorld(true); active = ortho;
    placeBlock(b); setLight('plan'); setState({ rain: false, ribbon: true });
    applyVis({ floor: b.fl, roof: false, extRoof: b.fl === 2, cutN: false, cutW: false });
    lastMeta = {
      id: b.id, name: b.name, badges: b.badges,
      chars: (b.show || []).filter(([, , y]) => b.fl === 2 ? y >= 2.0 : y < 2.2).map(([, x, y, z, , tag]) => ({ tag, p: proj(ortho, x, y + 0.8, z) })),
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
