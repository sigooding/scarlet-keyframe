// Grey-box set: The Hive — Unified 3D Building, 1F Passages & Under-Viaduct Service Road / Carpark
// Scenes: s15-s16, s67-s71 (Mara's ambush in the carpark & death in the 1F passage), and
//         s85-s92 / nw_song_raid_01..35 (the raid, blackout, neighbour sweep, plank & ladder exit).
// Coordinates: x = east, y = up, z = south (north is -z), in metres.
//   Links directly to kaneko.js (1F counter 4.30 x 3.10 m + storeroom 2.65 x 3.60 m) and
//   run.js (The Hive east wall x=8.45 <-> run.js x=49.5; z=0 <-> run.js z=86; closed garages north).
//
// FOUR LOCKED SPATIAL RULES (reconciling hive-service-road-plan.jpg, hive-passages-roof.jpg,
// hive-exterior-night.jpg, hive-section.jpg, kaneko.js, s16/s67/s69/s70/s71 stills, continuity.md,
// and s85-s92 / thehiveescape/ stills):
//   1. ONE SHARED 1F GROUND FLOOR (z = -18.0..0.0, y = 0.0):
//      Kaneko's noodle counter & storeroom (SE), the radio repairman's shop + rusty main breaker switch
//      (E, opening WEST directly onto the 1F central passage — matching s16/186, s69/236, s71/238,
//      s87/124 & hive-passages-roof.jpg; note hive-section.jpg mistakenly duplicated the radio shop and
//      put a second breaker box on 2F), the bolted back door (x = 8.45, z = -11.6), AND the T-junction
//      where Mara dies (s71, slumped against the east wall under the open rainy lightwell canyon) ALL
//      sit on 1F. Opposite on the west side of the 1F central passage: old woman's sumo room (S),
//      family dining flat / father w/ bat (mid, right across from Mara & repairman), and the curtained
//      dentist's chair (N, s16/249) beside the main concrete stairwell ("the stairs by the dentist").
//   2. FULL EAST SERVICE ROAD & UNDER-VIADUCT CARPARK (x = 8.45..25.0, z = -54..+16, matches
//      hive-service-road-plan.jpg to the metre):
//      Bolted back door at z = -11.6 (warm bulb above); green dumpster NORTH of door (z = -15.4..-13.6;
//      Jack & Mara duck on the DOOR side); halfway ambush mark 10 m north (z = -21.6); grey sedan 20 m
//      north (z = -31.6) under sodium lamp, nose angled WSW toward Hive wall, rear-left door open south;
//      shooter in the dark between massive viaduct pillars (x = 17.6, z = -22.2); closed garage shutters
//      north (z = -46..-18), red 8:52 clock sign (z = -39.5), lit security booth at far north (z = -49).
//      Viaduct deck sits at y = 8.6..10.2 m (raised vs run.js's 4.65..6.25 m to match hive-section.jpg).
//   3. ZERO-TELEPORT 3D ESCAPE (s85-s92, ~86 m) + 1F BYPASS:
//      4 full-balaclava men enter the 1F central passage from the south (z = +5 -> -1). Kaneko hits
//      the rusty iron pipe 3x (piped straight north into the 1F radio shop), drops shutter, pushes
//      Vera & Jack out NE indigo noren. The 1F repairman hears the pipe & boots outside his open 1F
//      door and pulls the 1F main switch -> TOTAL BLACKOUT (all bulbs, tubes & TVs OFF; only candles,
//      paper lantern, 4 flashlights & train ON). Vera & Jack slip through the narrow invented 1F rear
//      bypass behind the radio shop (x = 7.4, z = -4.2..-11.6) straight past Mara's death spot & the
//      exposed bolted back door, into the main concrete stairwell by the dentist (s89, unlit lighter).
//      2F West Tower sweeps N->S (old woman -> candlelit kitchen -> dentist upper surgery) -> invented
//      west wooden stair (x = -12.8) 2F->3F -> 3F sweeps S->N (violin -> hollow coat wardrobe -> barber
//      -> wet laundry sheets -> shrine grandmother's lifted-cloth hatch) -> wet plank (z = -10.8) W->E
//      directly ABOVE where Mara died! -> 3F East Annex pipe gallery -> empty exit room & shuttered
//      east window (z = -6.0) -> vertical iron fire ladder down onto the EXACT same s67/s70 carpark /
//      service road under the roaring train -> s92 re-lit aftermath + sirens.
//   4. SCREENPLAY RECONCILIATION NOTE:
//      s16/s69/s71 show the old woman, family, dentist & violin girl on 1F, while s90 visits them after
//      s89's stairwell climb. Both are preserved honestly: canonical 1F doorways stay live for s16/s69/
//      s71, while the s90 sweep uses the upper 2F/3F rooms directly above. Faceless mannequins (no noses/eyes).
//
// Jobs (GB.setShot):
//   'plan'   — 0 = 1F + full carpark/service road (north up); 1 = 1F building zoom; 2 = 2F; 3 = 3F;
//              4 = 4F roof; 5 = north-facing vertical cross-section sliced at z = -9.6 (plank/Mara/back door).
//   'stills' — 24 empty-set frames (0..11 = H1-H12 active/blackout; 12..23 = H1-H12 lit/alarm/relit).
//   'block'  — 6 zoomed blocking stages (s70 carpark, s71 Mara dies, s85-88 1F bypass, 2F, 3F, s91 exit).
//   'over'   — 3 elevated 3D cutaways (1F+carpark roof-off SW, 3F ladder+train SE, s92 re-lit exterior).
//   'shots'  — 8 staged verification frames with faceless scale mannequins.

import * as THREE from 'three';

const Q = new URLSearchParams(location.search);
const W = +(Q.get('w') || 1280), H = +(Q.get('h') || 720);
const renderer = new THREE.WebGLRenderer({ antialias: true, preserveDrawingBuffer: true });
renderer.setSize(W, H);
renderer.shadowMap.enabled = true;
renderer.shadowMap.type = THREE.PCFShadowMap;
document.body.appendChild(renderer.domElement);

const scene = new THREE.Scene();
scene.background = new THREE.Color(0x060b10);
scene.fog = new THREE.FogExp2(0x060b10, 0.0068);

let seed = 707185;
const rnd = () => { seed = (seed * 1664525 + 1013904223) >>> 0; return seed / 4294967296; };

// ---------------------------------------------------------------- key coordinates (metres)
const FH = 2.80, SLAB = 0.20;
const Y1 = 0.0, Y2 = FH, Y3 = FH * 2, Y4 = FH * 3; // 0.0, 2.8, 5.6, 8.4

const WST_X0 = -13.6, WT_X0 = -12.0, WT_X1 = -1.4; // west stair alcove (-13.6..-12), West Tower (-12..-1.4)
const WT_MID = -6.8;                                // inner/outer room split inside West Tower
const GAP_X0 = -1.4, GAP_X1 = 1.4;                  // central N-S 1F passage / open rainy lightwell (2.8 m)
const EA_X0 = 1.4, EA_X1 = 8.45;                    // East Annex (7.05 m wide, matches kaneko.js!)
const KAN_X1 = 5.70;                                // Kaneko counter (1.4..5.7 = 4.30 m); storeroom (5.8..8.45 = 2.65 m)
const BYP_X0 = 6.75;                                // invented 1F rear bypass corridor east of radio shop (6.75..8.30)

const Z_SOUTH = 0.0, Z_NORTH = -18.0;               // The Hive building footprint (18 m deep N-S)
const Z_BACK_DOOR = -11.6;                          // bolted exterior back door (x = 8.45, s70/s71)
const Z_PLANK = -10.8;                              // 3F wet wooden plank right above Mara's lightwell!
const Z_LADDER = -6.0;                              // 3F exit window & vertical iron fire ladder (s91)

const RD_X0 = EA_X1, RD_X1 = 14.8;                  // east service road (6.35 m wide)
const VIA_X0 = 14.8, VIA_X1 = 24.8;                 // elevated viaduct & under-viaduct carpark (10 m wide)
const VIA_Y0 = 8.6, VIA_Y1 = 10.2, RAIL_Y = 10.34;
const Z_CAR = -31.6;                                // grey sedan EXACTLY 20.0 m north of back door (-11.6)!

// ---------------------------------------------------------------- material & geometry helpers
const mats = {};
const mat = (hex, opts = {}) => {
  const k = hex + JSON.stringify(opts);
  return mats[k] || (mats[k] = new THREE.MeshLambertMaterial({ color: hex, ...opts }));
};
const glow = (hex, opts = {}) => new THREE.MeshBasicMaterial({ color: hex, ...opts });
const toMat = (m) => (Array.isArray(m) ? m.map((e) => (typeof e === 'number' ? mat(e) : e)) : typeof m === 'number' ? mat(m) : m);

function box(w, h, d, x, y, z, m, { cast = false, recv = true, parent = scene, rx = 0, ry = 0, rz = 0 } = {}) {
  const o = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), toMat(m));
  o.position.set(x, y, z);
  o.rotation.order = 'YXZ'; o.rotation.set(rx, ry, rz);
  o.castShadow = cast; o.receiveShadow = recv;
  parent.add(o);
  return o;
}
function slab(x0, x1, y0, y1, z0, z1, m, opts = {}) {
  return box(x1 - x0, y1 - y0, z1 - z0, (x0 + x1) / 2, (y0 + y1) / 2, (z0 + z1) / 2, m, opts);
}
function cyl(rt, rb, h, x, y, z, m, { seg = 10, cast = false, parent = scene, rx = 0, ry = 0, rz = 0 } = {}) {
  const o = new THREE.Mesh(new THREE.CylinderGeometry(rt, rb, h, seg), toMat(m));
  o.position.set(x, y, z);
  o.rotation.order = 'YXZ'; o.rotation.set(rx, ry, rz);
  o.castShadow = cast; o.receiveShadow = true;
  parent.add(o);
  return o;
}
function plane(w, h, m, x, y, z, rx = 0, ry = 0, parent = scene) {
  const o = new THREE.Mesh(new THREE.PlaneGeometry(w, h), toMat(m));
  o.position.set(x, y, z);
  o.rotation.order = 'YXZ'; o.rotation.set(rx, ry, 0);
  parent.add(o);
  return o;
}

// Procedural canvas textures (no CJK system fonts required!)
function makeTex(w, h, fn, repX = 1, repY = 1) {
  const cv = document.createElement('canvas'); cv.width = w; cv.height = h;
  fn(cv.getContext('2d'), w, h);
  const t = new THREE.CanvasTexture(cv);
  t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(repX, repY);
  return t;
}
const concMat = new THREE.MeshLambertMaterial({ map: makeTex(256, 256, (g, w, h) => {
  g.fillStyle = '#474f52'; g.fillRect(0, 0, w, h);
  for (let i = 0; i < 420; i++) {
    const v = 56 + ((i * 37) % 34); g.fillStyle = `rgb(${v},${v + 5},${v + 7})`;
    g.fillRect((i * 73) % w, (i * 41) % h, 8 + (i % 14), 5 + (i % 10));
  }
  g.strokeStyle = 'rgba(20,24,26,0.32)'; g.lineWidth = 2;
  for (let y = 0; y < h; y += 64) { g.beginPath(); g.moveTo(0, y); g.lineTo(w, y); g.stroke(); }
  for (let x = 0; x < w; x += 64) { g.beginPath(); g.moveTo(x, 0); g.lineTo(x, h); g.stroke(); }
}, 2, 2), color: 0xb6c0c4 });

const roadMat = new THREE.MeshLambertMaterial({ map: makeTex(256, 256, (g, w, h) => {
  g.fillStyle = '#141b20'; g.fillRect(0, 0, w, h);
  let s = 1337;
  const rnd = () => { s = (s * 1664525 + 1013904223) >>> 0; return s / 4294967296; };
  for (let i = 0; i < 1400; i++) {
    const v = 16 + Math.floor(rnd() * 14); g.fillStyle = `rgb(${v},${v + 4},${v + 7})`;
    g.fillRect(rnd() * w, rnd() * h, 2 + rnd() * 4, 2 + rnd() * 4);
  }
  // Subtle damp asphalt dark patches
  for (let i = 0; i < 10; i++) {
    const px = rnd() * w, py = rnd() * h, pr = 16 + rnd() * 34;
    const gr = g.createRadialGradient(px, py, 2, px, py, pr);
    gr.addColorStop(0, 'rgba(42,60,74,0.22)'); gr.addColorStop(1, 'rgba(42,60,74,0)');
    g.fillStyle = gr; g.beginPath(); g.arc(px, py, pr, 0, Math.PI * 2); g.fill();
  }
}, 6, 9) });

// Soft radial wet-road puddle sheen (never harsh hard-edged boxes!)
function makePuddleMat(r, g, b, a = 0.28) {
  const cv = document.createElement('canvas'); cv.width = 128; cv.height = 128;
  const ctx = cv.getContext('2d');
  const gr = ctx.createRadialGradient(64, 64, 4, 64, 64, 62);
  gr.addColorStop(0, `rgba(${r},${g},${b},${a})`);
  gr.addColorStop(0.55, `rgba(${r},${g},${b},${a * 0.42})`);
  gr.addColorStop(1, `rgba(${r},${g},${b},0)`);
  ctx.fillStyle = gr; ctx.fillRect(0, 0, 128, 128);
  const t = new THREE.CanvasTexture(cv);
  return new THREE.MeshBasicMaterial({ map: t, transparent: true, depthWrite: false });
}

const roofTarMat = new THREE.MeshLambertMaterial({ map: makeTex(256, 256, (g, w, h) => {
  g.fillStyle = '#21282d'; g.fillRect(0, 0, w, h);
  for (let i = 0; i < 650; i++) {
    const v = 26 + ((i * 29) % 18); g.fillStyle = `rgb(${v},${v + 3},${v + 5})`;
    g.fillRect((i * 83) % w, (i * 53) % h, 5 + (i % 9), 5 + (i % 8));
  }
  g.strokeStyle = 'rgba(12,16,18,0.45)'; g.lineWidth = 2;
  for (let y = 0; y < h; y += 32) { g.beginPath(); g.moveTo(0, y); g.lineTo(w, y); g.stroke(); }
  for (let x = 0; x < w; x += 64) { g.beginPath(); g.moveTo(x, 0); g.lineTo(x, h); g.stroke(); }
}, 2, 4) });

const hazardMat = new THREE.MeshLambertMaterial({ map: makeTex(128, 128, (g, w, h) => {
  g.fillStyle = '#d4a62a'; g.fillRect(0, 0, w, h);
  g.fillStyle = '#181a1c';
  for (let i = -h; i < w + h; i += 28) {
    g.beginPath(); g.moveTo(i, 0); g.lineTo(i + 14, 0); g.lineTo(i - h + 14, h); g.lineTo(i - h, h); g.closePath(); g.fill();
  }
}, 1, 1) });

const tatamiMat = new THREE.MeshLambertMaterial({ map: makeTex(128, 128, (g, w, h) => {
  g.fillStyle = '#8b8456'; g.fillRect(0, 0, w, h);
  g.strokeStyle = '#3c3a22'; g.lineWidth = 4; g.strokeRect(2, 2, w - 4, h - 4);
  g.fillStyle = 'rgba(255,255,220,0.06)'; for (let y = 6; y < h; y += 4) g.fillRect(4, y, w - 8, 1);
}, 3, 2) });

const shutterMat = new THREE.MeshLambertMaterial({ map: makeTex(128, 128, (g, w, h) => {
  g.fillStyle = '#4e565a'; g.fillRect(0, 0, w, h);
  for (let y = 0; y < h; y += 8) { g.fillStyle = '#363d40'; g.fillRect(0, y, w, 3); }
}, 2, 2) });

const girderMat = new THREE.MeshLambertMaterial({ map: makeTex(256, 64, (g, w, h) => {
  g.fillStyle = '#323b40'; g.fillRect(0, 0, w, h);
  g.fillStyle = '#465056'; g.fillRect(0, 4, w, 8); g.fillRect(0, h - 12, w, 8);
  g.fillStyle = '#242b2e'; for (let x = 0; x < w; x += 32) g.fillRect(x, 0, 5, h);
}, 14, 1) });

// Weathered Showa concrete tenement facade with emissiveMap (matches hive-exterior-night.jpg & reads cleanly in daylight!)
const makeCrownMat = (lit) => {
  const cDif = document.createElement('canvas'); cDif.width = 512; cDif.height = 512;
  const cEmi = document.createElement('canvas'); cEmi.width = 512; cEmi.height = 512;
  const gd = cDif.getContext('2d'), ge = cEmi.getContext('2d');
  gd.fillStyle = '#2d3234'; gd.fillRect(0, 0, 512, 512);
  ge.fillStyle = '#000000'; ge.fillRect(0, 0, 512, 512);
  // Concrete grime & vertical rain-drip staining (hive-exterior-night.jpg!)
  for (let i = 0; i < 900; i++) {
    const v = 32 + ((i * 31) % 24);
    gd.fillStyle = `rgba(${v},${v + 3},${v + 2},0.45)`;
    gd.fillRect((i * 97) % 512, (i * 61) % 512, 6 + (i % 14), 10 + (i % 24));
  }
  const cols = 4, rows = 4, cw = 512 / cols, rh = 512 / rows;
  for (let r = 0; r < rows; r++) {
    // Horizontal concrete slab band & dark shadow under sill
    gd.fillStyle = '#1f2426'; gd.fillRect(0, r * rh, 512, 10);
    gd.fillStyle = '#3b4142'; gd.fillRect(0, r * rh + 10, 512, 4);
    for (let c = 0; c < cols; c++) {
      const hash = (r * 7 + c * 13 + r * c * 5) % 13;
      const wx = c * cw + 22, wy = r * rh + 24, ww = cw - 44, wh = rh - 44;
      // Rain stain streak down from each window sill
      const sg = gd.createLinearGradient(0, wy + wh, 0, wy + wh + 26);
      sg.addColorStop(0, 'rgba(12,15,16,0.65)'); sg.addColorStop(1, 'rgba(12,15,16,0)');
      gd.fillStyle = sg; gd.fillRect(wx + 2, wy + wh, ww - 4, 26);
      // Dark recessed window frame
      gd.fillStyle = '#13181a'; gd.fillRect(wx - 4, wy - 4, ww + 8, wh + 8);
      const isLit = lit && (hash === 1 || hash === 3 || hash === 5 || hash === 7 || hash === 10);
      const isDim = lit && (hash === 2 || hash === 8 || hash === 11);
      const col = isLit ? (hash === 5 ? '#86b2c8' : hash === 7 ? '#f0be6a' : '#d69848')
        : isDim ? '#5a4a36' : '#0f161b';
      gd.fillStyle = col; gd.fillRect(wx, wy, ww, wh);
      if (isLit || isDim) { ge.fillStyle = isLit ? col : '#4a3a26'; ge.fillRect(wx, wy, ww, wh); }
      // Mullion + sliding-sash + partial curtain silhouette
      gd.fillStyle = '#1c2224'; ge.fillRect(wx + ww / 2 - 2, wy, 4, wh);
      gd.fillRect(wx + ww / 2 - 2, wy, 4, wh);
      gd.fillRect(wx, wy + wh * 0.56, ww, 3); ge.fillRect(wx, wy + wh * 0.56, ww, 3);
      if (hash % 3 === 0) {
        gd.fillStyle = 'rgba(20,22,24,0.52)'; gd.fillRect(wx, wy, ww * 0.34, wh);
        ge.fillStyle = '#000000'; ge.fillRect(wx, wy, ww * 0.34, wh);
      }
      // Subtle iron AC cage box under alternating sills
      if ((r + c) % 2 === 1) {
        gd.fillStyle = '#3a4042'; gd.fillRect(wx + 6, wy + wh + 3, 28, 16);
        gd.fillStyle = '#1e2426'; gd.fillRect(wx + 9, wy + wh + 6, 12, 10);
      }
    }
  }
  const map = new THREE.CanvasTexture(cDif); map.wrapS = map.wrapT = THREE.RepeatWrapping;
  const emissiveMap = new THREE.CanvasTexture(cEmi); emissiveMap.wrapS = emissiveMap.wrapT = THREE.RepeatWrapping;
  return new THREE.MeshLambertMaterial({ map, emissive: lit ? 0xffffff : 0x000000, emissiveMap, emissiveIntensity: lit ? 0.92 : 0 });
};
const crownLitMat = makeCrownMat(true);
const crownDarkMat = makeCrownMat(false);

const glassTowerMat = new THREE.MeshBasicMaterial({ map: makeTex(128, 256, (g, w, h) => {
  g.fillStyle = '#0c1620'; g.fillRect(0, 0, w, h);
  for (let y = 6; y < h; y += 16) for (let x = 4; x < w; x += 12) {
    g.fillStyle = ((x * 7 + y * 13) % 9 === 0) ? '#2f5268' : '#132432';
    g.fillRect(x, y, 8, 10);
  }
}, 2, 3) });

const trainSideMat = new THREE.MeshBasicMaterial({ map: makeTex(256, 64, (g, w, h) => {
  g.fillStyle = '#b4bcc0'; g.fillRect(0, 0, w, h);
  g.fillStyle = '#d95826'; g.fillRect(0, 38, w, 9);
  for (let x = 8; x < w - 12; x += 30) {
    if ((x / 30 | 0) % 3 === 1) { g.fillStyle = '#8e969a'; g.fillRect(x, 12, 22, 48); }
    g.fillStyle = '#ffe59c'; g.fillRect(x + 2, 14, 18, 20);
    g.fillStyle = '#1b1d20'; g.fillRect(x + 7, 22, 5, 11);
  }
}, 2, 1) });

const trainEndMat = new THREE.MeshBasicMaterial({ map: makeTex(128, 128, (g, w, h) => {
  g.fillStyle = '#b4bcc0'; g.fillRect(0, 0, w, h);
  g.fillStyle = '#d95826'; g.fillRect(0, 76, w, 18);
  g.fillStyle = '#222a30'; g.fillRect(14, 18, w - 28, 44);
  g.fillStyle = '#ffd984'; g.fillRect(20, 24, 38, 32); g.fillRect(70, 24, 38, 32);
  g.fillStyle = '#fff3c4'; g.fillRect(18, 98, 18, 10); g.fillRect(w - 36, 98, 18, 10);
}, 1, 1) });

// Vector kanji: 金子 (Kaneko) & ラジオ (Radio sign)
function drawStrokes(g, strokes, cx, cy, sz, col, lw) {
  g.strokeStyle = col; g.lineWidth = lw; g.lineCap = 'round'; g.lineJoin = 'round';
  for (const pts of strokes) {
    g.beginPath();
    pts.forEach((p, i) => {
      const x = cx + (p[0] - 0.5) * sz, y = cy + (p[1] - 0.5) * sz;
      if (i === 0) g.moveTo(x, y); else g.lineTo(x, y);
    });
    g.stroke();
  }
}
const kanekoSignMat = new THREE.MeshBasicMaterial({ map: makeTex(128, 192, (g, w, h) => {
  g.fillStyle = '#d2b484'; g.fillRect(0, 0, w, h);
  g.strokeStyle = '#3c2a18'; g.lineWidth = 6; g.strokeRect(5, 5, w - 10, h - 10);
  drawStrokes(g, [[[0.5,0.08],[0.14,0.40]],[[0.5,0.08],[0.86,0.40]],[[0.28,0.40],[0.72,0.40]],[[0.20,0.58],[0.80,0.58]],[[0.5,0.40],[0.5,0.90]],[[0.28,0.68],[0.36,0.82]],[[0.72,0.68],[0.64,0.82]],[[0.14,0.90],[0.86,0.90]]], w / 2, 58, 56, '#1c140c', 5);
  drawStrokes(g, [[[0.22,0.16],[0.78,0.16],[0.52,0.38]],[[0.52,0.38],[0.52,0.88],[0.38,0.82]],[[0.12,0.54],[0.88,0.54]]], w / 2, 134, 54, '#1c140c', 5);
}) });

const radioSignMatOn = new THREE.MeshBasicMaterial({ map: makeTex(64, 192, (g, w, h) => {
  g.fillStyle = '#d83834'; g.fillRect(0, 0, w, h);
  g.strokeStyle = '#fff0d8'; g.lineWidth = 4; g.strokeRect(4, 4, w - 8, h - 8);
  // Stylized ラ ジ オ strokes
  drawStrokes(g, [[[0.22,0.18],[0.78,0.18]],[[0.16,0.40],[0.82,0.40],[0.60,0.86],[0.34,0.90]]], w / 2, 42, 34, '#fff8e8', 4);
  drawStrokes(g, [[[0.20,0.22],[0.38,0.32]],[[0.18,0.48],[0.36,0.58]],[[0.26,0.84],[0.78,0.56]],[[0.70,0.14],[0.78,0.28]],[[0.82,0.12],[0.90,0.26]]], w / 2, 96, 34, '#fff8e8', 4);
  drawStrokes(g, [[[0.18,0.32],[0.84,0.32]],[[0.58,0.12],[0.58,0.88],[0.42,0.80]],[[0.58,0.32],[0.20,0.74]]], w / 2, 150, 34, '#fff8e8', 4);
}) });
const radioSignMatOff = mat(0x3a1c1a);

const clock852Mat = new THREE.MeshBasicMaterial({ map: makeTex(256, 96, (g, w, h) => {
  g.fillStyle = '#140a0a'; g.fillRect(0, 0, w, h);
  g.strokeStyle = '#682626'; g.lineWidth = 5; g.strokeRect(4, 4, w - 8, h - 8);
  g.fillStyle = '#ff4438'; g.font = 'bold 54px monospace'; g.textAlign = 'center'; g.textBaseline = 'middle';
  g.fillText('8:52', w / 2, h / 2 + 2);
}) });

const radioShelfMat = new THREE.MeshLambertMaterial({ map: makeTex(256, 192, (g, w, h) => {
  g.fillStyle = '#24201c'; g.fillRect(0, 0, w, h);
  for (let r = 0; r < 4; r++) {
    g.fillStyle = '#4a3a2a'; g.fillRect(0, r * 46 + 40, w, 6);
    for (let c = 0; c < 4; c++) {
      g.fillStyle = ['#4e4030', '#383c3e', '#5c462e', '#2f3234'][(r + c) % 4];
      g.fillRect(c * 62 + 6, r * 46 + 10, 50, 30);
      g.fillStyle = ((r + c) % 2 === 0) ? '#e8b658' : '#7ea098';
      g.fillRect(c * 62 + 12, r * 46 + 16, 20, 12);
    }
  }
}) });

const sumoOnMat = new THREE.MeshBasicMaterial({ map: makeTex(128, 96, (g, w, h) => {
  g.fillStyle = '#c8d6dc'; g.fillRect(0, 0, w, h);
  g.fillStyle = '#d4b484'; g.fillRect(0, 58, w, 38);
  g.fillStyle = '#2a221c'; g.beginPath(); g.arc(46, 52, 13, 0, Math.PI * 2); g.arc(82, 52, 13, 0, Math.PI * 2); g.fill();
}) });
const sumoOffMat = mat(0x161c20);

const kuroseMat = new THREE.MeshBasicMaterial({ map: makeTex(512, 192, (g, w, h) => {
  g.fillStyle = '#d4d8dc'; g.fillRect(0, 0, w, h);
  g.strokeStyle = '#606870'; g.lineWidth = 4; g.strokeRect(4, 4, w - 8, h - 8);
  g.fillStyle = '#182430'; g.font = 'bold 42px sans-serif'; g.fillText('KUROSE', 28, 86);
  g.font = 'bold 26px sans-serif'; g.fillText('DEVELOPMENT', 28, 124);
  g.fillStyle = '#8aa8be'; g.fillRect(310, 26, 54, 138); g.fillRect(380, 48, 48, 116); g.fillRect(442, 68, 42, 96);
}) });

const barberPoleMat = new THREE.MeshBasicMaterial({ map: makeTex(64, 128, (g, w, h) => {
  g.fillStyle = '#e8ecee'; g.fillRect(0, 0, w, h);
  g.lineWidth = 10;
  for (let y = -64; y < h + 64; y += 28) {
    g.strokeStyle = '#d63030'; g.beginPath(); g.moveTo(0, y); g.lineTo(w, y + 24); g.stroke();
    g.strokeStyle = '#2658b8'; g.beginPath(); g.moveTo(0, y + 14); g.lineTo(w, y + 38); g.stroke();
  }
}) });

// ---------------------------------------------------------------- wall & light helpers
const electricBulbs = [], candleLights = [], flashlights = [];
function addBulb(x, y, z, hex, intensity, dist, parent, r = 0.065) {
  const m = new THREE.Mesh(new THREE.SphereGeometry(r, 7, 6), glow(hex));
  m.position.set(x, y, z); parent.add(m);
  const l = new THREE.PointLight(hex, intensity, dist, 1.5);
  l.position.set(x, y - 0.14, z); parent.add(l);
  electricBulbs.push({ mesh: m, light: l, onHex: hex, onInt: intensity });
}
function addCandle(x, y, z, hex, intensity, dist, parent, r = 0.055) {
  const m = new THREE.Mesh(new THREE.SphereGeometry(r, 8, 6), glow(hex));
  m.position.set(x, y, z); parent.add(m);
  const l = new THREE.PointLight(hex, intensity, dist, 1.45);
  l.position.set(x, y + 0.08, z); parent.add(l);
  candleLights.push({ mesh: m, light: l, onInt: intensity });
}

function wallX(x, y0, z0, z1, m, { h = FH - SLAB, th = 0.14, doors = [], parent = scene } = {}) {
  const ds = [...doors].sort((a, b) => a.z - b.z);
  let cur = z0;
  for (const d of ds) {
    const a = d.z - (d.w || 0.96) / 2, b = d.z + (d.w || 0.96) / 2, dh = d.h || 2.08, sb = d.yBot || 0;
    if (a > cur + 0.02) slab(x - th / 2, x + th / 2, y0, y0 + h, cur, a, m, { parent });
    if (sb > 0.02) slab(x - th / 2, x + th / 2, y0, y0 + sb, a, b, m, { parent });
    if (dh < h - 0.02) slab(x - th / 2, x + th / 2, y0 + dh, y0 + h, a, b, m, { parent });
    cur = b;
  }
  if (z1 > cur + 0.02) slab(x - th / 2, x + th / 2, y0, y0 + h, cur, z1, m, { parent });
}
function wallZ(z, y0, x0, x1, m, { h = FH - SLAB, th = 0.14, doors = [], parent = scene } = {}) {
  const ds = [...doors].sort((a, b) => a.x - b.x);
  let cur = x0;
  for (const d of ds) {
    const a = d.x - (d.w || 0.96) / 2, b = d.x + (d.w || 0.96) / 2, dh = d.h || 2.08;
    if (a > cur + 0.02) slab(cur, a, y0, y0 + h, z - th / 2, z + th / 2, m, { parent });
    if (dh < h - 0.02) slab(a, b, y0 + dh, y0 + h, z - th / 2, z + th / 2, m, { parent });
    cur = b;
  }
  if (x1 > cur + 0.02) slab(cur, x1, y0, y0 + h, z - th / 2, z + th / 2, m, { parent });
}

// Visibility groups
const floorGrps = { 1: new THREE.Group(), 2: new THREE.Group(), 3: new THREE.Group(), 4: new THREE.Group() };
const floorSlabs = { 2: new THREE.Group(), 3: new THREE.Group(), 4: new THREE.Group() };
const crownGrp = new THREE.Group();
const southWildGrp = new THREE.Group(); // wild south front wall (hides for cutaway section!)
const stairGrp = new THREE.Group();
const viaductGrp = new THREE.Group();
const farGrp = new THREE.Group();
const carGrp = new THREE.Group();       // s67/s70 grey sedan + driver + muzzle flash
const maraPropsGrp = new THREE.Group(); // s71 split bag & soaking sketchbook pages
const rainGrp = new THREE.Group();
[...Object.values(floorGrps), ...Object.values(floorSlabs), crownGrp, southWildGrp, stairGrp, viaductGrp, farGrp, carGrp, maraPropsGrp, rainGrp].forEach((g) => scene.add(g));

// ---------------------------------------------------------------- GROUND, ROADS & UNDER-VIADUCT CARPARK
slab(-44, 46, -0.3, Y1, -68, 30, roadMat);
// South street sidewalk & wet passage pavement
slab(-18, EA_X1, Y1, 0.08, Z_SOUTH, 4.0, 0x222a30);
// Central 1F passage floor + thin shining water stream down the middle (s16/433, s71/313!)
slab(GAP_X0, GAP_X1, Y1, 0.06, Z_NORTH, 4.0, 0x1b2429);
slab(-0.18, 0.18, 0.062, 0.068, -14.2, 2.0, 0x3b5868); // wet trickle
// East service road dashed curb/centreline & under-viaduct carpark painted parking bays!
for (let z = -50; z <= 14; z += 4.2) slab(11.5, 11.65, 0.01, 0.02, z, z + 2.0, 0x566268);
slab(VIA_X0, VIA_X1, 0.005, 0.015, -54, 18, 0x181f24); // darker concrete under-viaduct carpark bay
for (let z = -48; z <= 12; z += 3.2) slab(VIA_X0 + 0.4, VIA_X1 - 0.6, 0.016, 0.022, z, z + 0.10, 0x3e484e); // bay lines
// KUROSE DEVELOPMENT white construction hoarding + metal crowd-control railing (SW south street, hive-exterior-night.jpg)
box(7.4, 2.85, 0.14, -17.0, 1.42, 0.85, 0x363e44, { ry: 0.16, parent: farGrp });
plane(7.2, 2.7, kuroseMat, -16.98, 1.42, 0.94, 0, 0.16, farGrp);
slab(-20.8, -13.2, Y1, 0.12, 0.55, 1.45, 0x3c4448, { ry: 0.16, parent: farGrp });
for (let i = -2; i <= 2; i++) {
  const rx = -17.0 + i * 1.45, rz = 1.65 - i * 0.23;
  box(1.32, 0.05, 0.04, rx, 0.86, rz, 0x6c767c, { ry: 0.16, parent: farGrp });
  box(1.32, 0.04, 0.04, rx, 0.44, rz, 0x6c767c, { ry: 0.16, parent: farGrp });
  for (const s of [-0.62, 0.62]) cyl(0.025, 0.025, 0.90, rx + s, 0.45, rz - s * 0.16, 0x5c666c, { seg: 6, parent: farGrp });
}
// Soft feathered wet-asphalt reflection pools along the east service road (sodium, back door, 8:52 clock!)
plane(7.6, 9.5, makePuddleMat(255, 156, 62, 0.26), 12.6, 0.022, Z_CAR, -Math.PI / 2, 0, scene);
plane(4.6, 5.2, makePuddleMat(255, 198, 108, 0.24), 10.1, 0.022, Z_BACK_DOOR, -Math.PI / 2, 0, scene);
plane(4.2, 4.8, makePuddleMat(255, 68, 56, 0.18), 10.2, 0.022, -39.5, -Math.PI / 2, 0, scene);
plane(5.2, 6.0, makePuddleMat(255, 224, 150, 0.22), 11.4, 0.022, -46.0, -Math.PI / 2, 0, scene);
plane(2.4, 14.0, makePuddleMat(86, 128, 148, 0.18), 0.0, 0.066, -7.2, -Math.PI / 2, 0, scene);

// Floor slabs (2F..4F leave central lightwell GAP_X0..GAP_X1 OPEN TO RAIN!)
slab(WST_X0, WT_X1, Y1, Y1 + 0.10, Z_NORTH, Z_SOUTH, 0x2b3236, { parent: floorGrps[1] });
slab(EA_X0, EA_X1, Y1, Y1 + 0.10, Z_NORTH, Z_SOUTH, 0x2b3236, { parent: floorGrps[1] });
for (const [k, y] of [[2, Y2], [3, Y3], [4, Y4]]) {
  const x0 = k === 3 ? WT_X0 : WST_X0; // leave west wooden stair opening WST_X0..WT_X0 on 3F!
  slab(x0, WT_X1, y - SLAB, y, Z_NORTH, Z_SOUTH, 0x30383d, { parent: floorSlabs[k] });
  if (k === 3) slab(WST_X0, WT_X0, y - SLAB, y, Z_NORTH, -4.6, 0x30383d, { parent: floorSlabs[k] });
  slab(EA_X0, EA_X1, y - SLAB, y, Z_NORTH, Z_SOUTH, k === 4 ? 0x394348 : 0x30383d, { parent: floorSlabs[k] });
  // Rear enclosed stairwell landing bridge at north end (z = -18..-14)
  slab(WT_X1, EA_X0, y - SLAB, y, Z_NORTH, -16.0, 0x30383d, { parent: floorSlabs[k] });
}

// Outer perimeter north & west walls (sliced per floor so 1F roof-off exposes the carpark cleanly!)
for (const [k, y] of [[1, Y1], [2, Y2], [3, Y3]]) {
  slab(WST_X0, EA_X1, y, y + FH, Z_NORTH - 0.18, Z_NORTH, concMat, { parent: floorGrps[k] });
  slab(WST_X0 - 0.18, WST_X0, y, y + FH, Z_NORTH, Z_SOUTH, concMat, { parent: floorGrps[k] });
}
// Wild south front facade (hidden during cutaway section!)
const southWMat = [concMat, concMat, mat(0x283138), mat(0x283138), crownLitMat, concMat];
const southWinPanels = [];
southWinPanels.push(slab(WST_X0, WT_X1, Y1, Y4, Z_SOUTH, Z_SOUTH + 0.18, southWMat, { parent: southWildGrp }));
southWinPanels.push(slab(EA_X0, EA_X1, Y2, Y4, Z_SOUTH, Z_SOUTH + 0.18, [concMat, concMat, mat(0x283138), mat(0x283138), crownLitMat, concMat], { parent: southWildGrp }));
// 1F ground-floor closed steel shutters on West Tower south face + warm entrance portal light (hive-exterior-night.jpg!)
for (const sx of [-10.8, -6.2, -3.0]) {
  box(2.7, 2.35, 0.12, sx, Y1 + 1.18, Z_SOUTH + 0.22, shutterMat, { parent: southWildGrp });
}
box(3.1, 0.18, 0.55, 0.0, Y1 + 2.68, Z_SOUTH + 0.34, 0x2a3236, { parent: southWildGrp }); // entrance lintel canopy
box(0.18, 1.45, 0.42, WT_X1 + 0.02, Y1 + 4.1, Z_SOUTH + 0.42, radioSignMatOn, { parent: southWildGrp }); // vertical red neon corner sign
// Projecting narrow balconies on West Tower 2F & 3F south face (matches hive-exterior-night.jpg!)
for (const by of [Y2, Y3]) {
  slab(WT_X0 + 0.4, WT_X1 - 0.6, by - 0.08, by + 0.06, Z_SOUTH + 0.18, Z_SOUTH + 0.86, 0x2b3236, { parent: southWildGrp });
  box(WT_X1 - WT_X0 - 1.0, 0.06, 0.05, (WT_X0 + WT_X1 - 0.2) / 2, by + 0.92, Z_SOUTH + 0.82, 0x1e2428, { parent: southWildGrp });
  for (let bx = WT_X0 + 0.8; bx <= WT_X1 - 0.8; bx += 0.9) box(0.04, 0.88, 0.04, bx, by + 0.48, Z_SOUTH + 0.82, 0x1e2428, { parent: southWildGrp });
}
// Vertical rain drainpipes on West Tower south corners
for (const px of [WST_X0 + 0.15, WT_X1 - 0.15]) cyl(0.06, 0.06, Y4, px, Y4 / 2, Z_SOUTH + 0.24, 0x242a2e, { seg: 6, parent: southWildGrp });
slab(KAN_X1, EA_X1, Y1, Y2, Z_SOUTH, Z_SOUTH + 0.18, concMat, { parent: floorGrps[1] }); // blind storeroom south wall!
southWildGrp.visible = false;
scene.userData.southWildGrp = southWildGrp;
scene.userData.southWinPanels = southWinPanels;

// ---------------------------------------------------------------- MAIN CONCRETE STAIRWELL (z = -18..-14, x = -1.4..+1.4)
{
  const flight = (yBot, zA, zB, xC, parent, steps = 8) => {
    const dz = (zB - zA) / steps, dy = (FH / 2) / steps;
    for (let i = 0; i < steps; i++) {
      box(1.12, dy * 0.6 + 0.14, Math.abs(dz) + 0.05, xC, yBot + dy * (i + 0.5), zA + dz * (i + 0.5), 0x4b5458, { parent });
    }
  };
  for (const yb of [Y1, Y2, Y3]) {
    const fg = floorGrps[Math.round(yb / FH) + 1];
    flight(yb, -14.1, -16.6, -0.58, fg);
    slab(GAP_X0, GAP_X1, yb + FH / 2 - 0.12, yb + FH / 2, Z_NORTH, -16.5, 0x444d52, { parent: fg }); // half-landing!
    flight(yb + FH / 2, -16.6, -14.1, 0.58, fg);
    addBulb(0.0, yb + 2.42, -15.6, 0xffc876, 4.0, 5.5, fg, 0.06);
  }
  slab(GAP_X0, GAP_X1, Y4, Y4 + 2.4, Z_NORTH, -14.0, concMat, { parent: floorGrps[4] }); // roof bulkhead
}
// Invented west interior wooden stair alcove (x = -13.6..-12.0, z = -4.4..-0.6, 2F -> 3F)
{
  const steps = 12, dy = FH / steps, dz = 3.4 / steps;
  for (let i = 0; i < steps; i++) {
    box(1.36, 0.12, dz + 0.06, -12.8, Y2 + dy * (i + 0.5), -0.8 - dz * i, 0x624a34, { parent: floorGrps[2] });
  }
  wallX(WT_X0, Y2, Z_NORTH, Z_SOUTH, 0x3b4446, { doors: [{ z: -1.4, w: 0.96 }], parent: floorGrps[2] });
  wallX(WT_X0, Y3, Z_NORTH, Z_SOUTH, 0x3b4446, { doors: [{ z: -3.2, w: 0.96 }], parent: floorGrps[3] });
}

// ================================================================ FLOOR 1 (y = 0.0) — SHARED BY KANEKO, RADIO SHOP, MARA & RAID!
{
  const g = floorGrps[1];
  // --- Central passage hanging bare bulbs + parked bicycle + AC units ---
  for (const bz of [-2.2, -6.2, -10.2, -13.4]) addBulb(0.0, Y1 + 2.45, bz, 0xffc876, 4.8, 6.2, g, 0.055);
  // Glowing red vertical ラジオ sign hanging on EAST wall above 1F radio repair shop (s69/236, s71/238, s85/120!)
  const radioSign = box(0.14, 1.08, 0.36, EA_X0 - 0.14, Y1 + 2.38, -7.1, radioSignMatOn, { parent: g });
  const radioSignL = new THREE.PointLight(0xff4238, 4.5, 5.5, 1.6); radioSignL.position.set(EA_X0 - 0.45, Y1 + 2.3, -7.1); g.add(radioSignL);
  scene.userData.radioSign = { mesh: radioSign, light: radioSignL };
  // Parked bicycle against west wall (s16/433, s71/400, s85/120!)
  cyl(0.28, 0.28, 0.05, WT_X1 + 0.24, 0.32, -8.8, 0x22282a, { rz: Math.PI / 2, parent: g });
  cyl(0.28, 0.28, 0.05, WT_X1 + 0.24, 0.32, -9.8, 0x22282a, { rz: Math.PI / 2, parent: g });
  box(0.08, 0.42, 1.05, WT_X1 + 0.24, 0.56, -9.3, 0x363e42, { parent: g });

  // --- Lightwell 1F side walls ---
  wallX(WT_X1, Y1, Z_NORTH, Z_SOUTH, concMat, {
    doors: [
      { z: -2.8, w: 0.96 },  // Old woman's 1F sumo room (s16/186, s71)
      { z: -9.8, w: 1.02 },  // Family flat / father w/ bat right opposite Mara! (s69/236, s71/238)
      { z: -14.0, w: 1.05 }, // 1F Dentist's chair behind olive curtain — right by stairs! (s16/249, s86)
    ],
    parent: g,
  });
  wallX(EA_X0, Y1, Z_NORTH, Z_SOUTH, concMat, {
    doors: [
      { z: -4.1, w: 0.98 },  // Kaneko's rear service passage (kaneko.js!)
      { z: -7.6, w: 1.04 },  // 1F RADIO REPAIRMAN'S SHOP — opens right onto 1F passage! (s87/124!)
      { z: Z_BACK_DOOR, w: 1.95 }, // 1F Back-door cross-passage (Mara's death T-junction!)
    ],
    parent: g,
  });
  // East exterior Hive wall (x = 8.45) with BOLTED BACK DOOR at z = -11.6 (s70/389, 397, s71/399!)
  wallX(EA_X1, Y1, Z_NORTH, Z_SOUTH, concMat, { doors: [{ z: Z_BACK_DOOR, w: 1.12, h: 2.15 }], parent: g });
  // Steel doorframe, threshold, heavy slide-bolt plate & hooded bulkhead lamp above back door
  box(0.22, 2.22, 0.10, EA_X1 + 0.02, Y1 + 1.11, Z_BACK_DOOR - 0.58, 0x262c2e, { parent: g });
  box(0.22, 2.22, 0.10, EA_X1 + 0.02, Y1 + 1.11, Z_BACK_DOOR + 0.58, 0x262c2e, { parent: g });
  box(0.24, 0.12, 1.28, EA_X1 + 0.02, Y1 + 2.19, Z_BACK_DOOR, 0x262c2e, { parent: g });
  const backDoor = new THREE.Group();
  box(0.08, 2.10, 1.06, 0, 0, 0, 0x3b2c20, { cast: true, parent: backDoor });
  box(0.10, 0.06, 0.88, 0, -0.58, 0, 0x24282a, { parent: backDoor }); // lower kickplate brace
  box(0.10, 0.14, 0.34, -0.02, 0.08, 0.28, 0x586266, { parent: backDoor }); // iron slide bolt (s71/399!)
  box(0.12, 0.18, 0.06, 0.02, -0.08, 0.42, 0x7a8286, { parent: backDoor }); // steel handle
  backDoor.position.set(EA_X1 + 0.42, Y1 + 1.06, Z_BACK_DOOR - 0.54);
  backDoor.rotation.y = -1.15;
  g.add(backDoor);
  scene.userData.backDoor = backDoor;
  slab(EA_X1, EA_X1 + 0.48, Y1, 0.14, Z_BACK_DOOR - 0.78, Z_BACK_DOOR + 0.78, 0x485054, { parent: g }); // concrete step
  box(0.32, 0.10, 0.38, EA_X1 + 0.24, Y1 + 2.48, Z_BACK_DOOR, 0x22282a, { parent: g }); // hooded bulkhead cage
  addBulb(EA_X1 + 0.28, Y1 + 2.38, Z_BACK_DOOR, 0xffcc78, 7.5, 7.5, g, 0.06); // warm lamp above back door!
  // Ribbed green steel dumpster hugging Hive wall NORTH of back door (z = -15.4..-13.6, s70/395!)
  const dump = new THREE.Group(); dump.position.set(EA_X1 + 0.68, Y1, -14.5); g.add(dump);
  box(1.16, 1.16, 1.84, 0, 0.68, 0, 0x234430, { cast: true, parent: dump });
  box(1.24, 0.10, 1.92, 0, 1.24, 0, 0x1a3222, { parent: dump }); // rolled rim
  box(1.20, 0.06, 1.88, -0.02, 1.32, 0, 0x15221a, { rz: 0.08, parent: dump }); // sloped black lid
  for (const rz of [-0.62, 0, 0.62]) box(1.22, 0.98, 0.06, 0, 0.66, rz, 0x1c3626, { parent: dump }); // vertical ribs
  for (const [wx, wz] of [[-0.44, -0.72], [0.44, -0.72], [-0.44, 0.72], [0.44, 0.72]]) cyl(0.08, 0.08, 0.08, wx, 0.08, wz, 0x14181a, { rz: Math.PI / 2, seg: 6, parent: dump });
  // Vertical conduit pipes & downspout along exterior back wall
  cyl(0.055, 0.055, FH, EA_X1 + 0.08, Y1 + FH / 2, -12.6, 0x2a3034, { seg: 6, parent: g });
  // 1F central passage overhead fluorescent tube housing (switches OFF in blackout!) & bundled wall pipes
  const fluo = box(0.08, 0.08, 1.25, EA_X0 - 0.10, Y1 + 2.38, -9.0, glow(0xdcf6ff), { parent: g });
  const fluoL = new THREE.PointLight(0xc8ecff, 3.6, 5.2, 1.6); fluoL.position.set(EA_X0 - 0.35, Y1 + 2.28, -9.0); g.add(fluoL);
  electricBulbs.push({ mesh: fluo, light: fluoL, onHex: 0xdcf6ff, onInt: 3.6 });
  for (const pz of [-1.2, -5.2, -10.8, -13.1]) cyl(0.032, 0.032, FH, WT_X1 + 0.06, Y1 + FH / 2, pz, 0x283034, { seg: 6, parent: g });
  // Doorway timber casings along 1F passage (s69/236, s71/238!)
  for (const dz of [-2.8, -9.8, -14.0]) {
    box(0.18, 2.12, 0.07, WT_X1 + 0.02, Y1 + 1.06, dz - 0.52, 0x3b2c1e, { parent: g });
    box(0.18, 2.12, 0.07, WT_X1 + 0.02, Y1 + 1.06, dz + 0.52, 0x3b2c1e, { parent: g });
    box(0.20, 0.08, 1.12, WT_X1 + 0.02, Y1 + 2.10, dz, 0x3b2c1e, { parent: g });
  }

  // --- 1. KANEKO'S NOODLE COUNTER (x = 1.4..5.7, z = -3.1..0.0) & STOREROOM (5.8..8.45, z = -3.6..0.0) ---
  wallZ(-3.1, Y1, EA_X0, KAN_X1, 0x3c4440, { doors: [{ x: 4.95, w: 0.85 }], parent: g }); // NE indigo noren!
  wallZ(-3.6, Y1, KAN_X1, EA_X1, 0x3c4440, { parent: g }); // solid plywood storeroom north wall!
  wallX(KAN_X1, Y1, -3.6, Z_SOUTH, 0x443a30, { th: 0.10, doors: [{ z: -1.1, w: 0.92 }], parent: g }); // linen curtain!
  // Split 3-panel dark indigo noren (s86/122) + faded linen storeroom curtain
  for (let i = 0; i < 3; i++) plane(0.25, 1.25, mat(0x1b2b4a, { side: THREE.DoubleSide }), 4.68 + i * 0.27, Y1 + 1.48, -3.02, 0, 0, g);
  cyl(0.015, 0.015, 0.90, 4.95, Y1 + 2.10, -3.02, 0x5c462c, { rz: Math.PI / 2, seg: 5, parent: g });
  plane(0.90, 1.82, mat(0xb6a88a, { side: THREE.DoubleSide }), KAN_X1 + 0.07, Y1 + 1.05, -1.1, 0, Math.PI / 2, g); // faded linen curtain
  // 2-tier straight 3.42 m counter + 6 stools + condiment jars (stool 3 accented)
  box(3.42, 0.88, 0.54, 3.11, Y1 + 0.54, -1.25, 0x5a3c24, { cast: true, parent: g });
  box(3.44, 0.055, 0.62, 3.11, Y1 + 1.00, -1.22, 0x805a36, { parent: g }); // lower eating ledge
  box(3.42, 0.14, 0.22, 3.11, Y1 + 1.09, -1.44, 0x724e2e, { parent: g }); // upper serving riser
  for (const cx of [2.1, 3.1, 4.1]) {
    cyl(0.04, 0.04, 0.14, cx, Y1 + 1.23, -1.44, 0xc8b896, { seg: 6, parent: g }); // chopstick cup
    cyl(0.025, 0.025, 0.11, cx + 0.12, Y1 + 1.21, -1.44, 0x3b1a12, { seg: 6, parent: g }); // soy bottle
  }
  for (let i = 0; i < 6; i++) {
    cyl(0.16, 0.16, 0.06, 1.75 + i * 0.54, Y1 + 0.66, -0.68, i === 2 ? 0x9c6230 : 0x6c4c2e, { parent: g });
    cyl(0.03, 0.04, 0.54, 1.75 + i * 0.54, Y1 + 0.36, -0.68, 0x26282a, { seg: 6, parent: g });
  }
  box(0.85, 0.82, 0.56, 2.15, Y1 + 0.51, -2.72, 0x3a4042, { parent: g }); // stove
  cyl(0.20, 0.20, 0.34, 2.15, Y1 + 1.10, -2.72, 0x8e969a, { parent: g }); // stock pot
  cyl(0.18, 0.18, 0.03, 2.15, Y1 + 0.93, -2.72, glow(0x349eff), { parent: g }); // blue gas flame
  // Rusty iron alarm pipe split per floor (so 1F cutaways stay clean!) + horizontal run straight into 1F radio shop
  for (let k = 1; k <= 3; k++) {
    cyl(0.052, 0.052, FH - 0.12, 1.82, (k - 1) * FH + (FH - 0.12) / 2, -2.92, 0x7c4026, { seg: 8, parent: floorGrps[k] });
  }
  cyl(0.048, 0.048, 7.6, 1.82, Y1 + 2.38, -6.5, 0x7c4026, { seg: 8, rx: Math.PI / 2, parent: g });
  plane(0.58, 0.80, kanekoSignMat, 3.35, Y1 + 1.84, -3.01, 0, 0, g);
  // Hanging wooden tanzaku menu slips along back wall
  for (let i = 0; i < 6; i++) plane(0.12, 0.36, mat(0xc4ab7c), 3.88 + i * 0.14, Y1 + 1.78, -3.01, 0, 0, g);
  // Storeroom props (folded futon, flour sacks, crates)
  box(1.15, 0.28, 0.78, 7.55, Y1 + 0.24, -2.85, 0x627284, { parent: g });
  for (let i = 0; i < 3; i++) box(0.42, 0.26, 0.56, 6.45 + i * 0.48, Y1 + 0.23, -2.95, 0xb8a87e, { parent: g });
  box(0.55, 0.48, 0.55, 7.6, Y1 + 0.34, -0.75, 0x5c462e, { parent: g });
  // Kaneko roll-down south steel shutter
  const kanekoShutter = box(KAN_X1 - EA_X0, FH - SLAB, 0.08, (EA_X0 + KAN_X1) / 2, Y1 + (FH - SLAB) / 2, Z_SOUTH + 0.04, shutterMat, { parent: g });
  kanekoShutter.visible = false; scene.userData.kanekoShutter = kanekoShutter;
  addBulb(3.45, Y1 + 2.38, -1.65, 0xffd084, 7.5, 6.8, g);
  addBulb(7.1, Y1 + 2.38, -1.8, 0xffc472, 3.5, 4.5, g);

  // --- 2. 1F RADIO REPAIRMAN'S WORKSHOP (x = 1.4..6.75, z = -10.4..-5.0) — SAME FLOOR AS KANEKO & MARA! ---
  wallZ(-5.0, Y1, EA_X0, BYP_X0, 0x3a3e38, { parent: g });
  wallZ(-10.4, Y1, EA_X0, BYP_X0, 0x3a3e38, { parent: g });
  wallX(BYP_X0, Y1, -10.4, -5.0, 0x3c403a, { doors: [{ z: -7.6, w: 0.86 }], parent: g }); // rear service door into bypass
  plane(4.6, 1.95, radioShelfMat, 4.05, Y1 + 1.42, -10.28, 0, 0, g); // shelves of vintage radios
  box(3.8, 0.82, 0.72, 4.35, Y1 + 0.51, -9.65, 0x563f2a, { parent: g }); // soldering workbench
  box(0.46, 0.28, 0.34, 4.65, Y1 + 1.06, -9.65, 0x3b352e, { parent: g }); // open radio chassis
  box(0.38, 0.24, 0.28, 3.35, Y1 + 1.04, -9.72, 0x4e3c28, { parent: g }); // second vintage tube radio
  box(0.34, 0.28, 0.30, 5.55, Y1 + 1.06, -9.70, 0x384644, { parent: g }); // oscilloscope box
  plane(0.16, 0.14, glow(0x5ae890), 5.55, Y1 + 1.08, -9.54, 0, 0, g);     // oscilloscope CRT dial
  cyl(0.16, 0.16, 0.05, 4.45, Y1 + 0.56, -8.85, 0x62462c, { parent: g }); // repairman wooden stool
  cyl(0.03, 0.04, 0.44, 4.45, Y1 + 0.32, -8.85, 0x382818, { seg: 6, parent: g });
  // Conical green enamel banker/bench lampshade (s87/124!)
  const gShade = new THREE.Mesh(new THREE.ConeGeometry(0.24, 0.14, 14, 1, true), mat(0x20683c, { side: THREE.DoubleSide }));
  gShade.position.set(4.65, Y1 + 1.62, -9.55); g.add(gShade);
  cyl(0.014, 0.014, 0.72, 4.65, Y1 + 1.98, -9.55, 0x1a1e20, { seg: 5, parent: g });
  // RUSTY MAIN BREAKER SWITCH BOX on east wall right beside workbench + steel conduits (s87/124 & 125!)
  box(0.24, 0.86, 0.62, BYP_X0 - 0.16, Y1 + 1.56, -8.35, 0x4b5452, { parent: g });
  for (const cz of [-8.52, -8.35, -8.18]) cyl(0.022, 0.022, 0.72, BYP_X0 - 0.12, Y1 + 2.28, cz, 0x343c3c, { seg: 6, parent: g });
  const breakerLever = box(0.18, 0.42, 0.08, BYP_X0 - 0.30, Y1 + 1.58, -8.35, 0xd83228, { rz: 0.45, parent: g });
  scene.userData.breakerLever = breakerLever;
  addBulb(4.65, Y1 + 1.52, -9.55, 0xd4ff9a, 6.5, 5.8, g, 0.08); // green-shaded bench lamp!
  addBulb(3.6, Y1 + 2.38, -7.2, 0xffd088, 3.8, 5.0, g);

  // --- Invented 1F rear bypass corridor (x = 6.75..8.45, z = -10.6..-3.6) linking Kaneko's back exit to back-door hall ---
  addBulb(7.55, Y1 + 2.36, -6.8, 0xffb866, 2.2, 3.8, g, 0.05);

  // --- 1F Back-door cross-passage north wall & NE neighbour flat (z = -18..-12.8) ---
  wallZ(-12.8, Y1, EA_X0, EA_X1, concMat, { doors: [{ x: 3.8, w: 0.92 }], parent: g });
  addBulb(5.0, Y1 + 2.38, Z_BACK_DOOR, 0xffc876, 4.5, 5.5, g, 0.055);
  box(1.8, 0.55, 1.0, 5.2, Y1 + 0.38, -15.8, 0x4a4238, { parent: g });

  // --- 1F WEST TOWER (opening east onto 1F central passage, matching s16/s69/s71!) ---
  wallZ(-5.4, Y1, WT_X0, WT_X1, 0x3a403e, { parent: g });
  wallZ(-11.8, Y1, WT_X0, WT_X1, 0x3a403e, { parent: g });
  // 1F-S: Old woman's sumo room (z = -5.4..0)
  slab(-6.6, -1.6, Y1 + 0.10, Y1 + 0.14, -5.2, -0.2, tatamiMat, { parent: g });
  box(0.85, 0.72, 0.82, -4.2, Y1 + 0.48, -2.6, 0x5c4c3a, { parent: g }); // armchair (s16/186!)
  box(0.55, 0.48, 0.62, -6.1, Y1 + 0.56, -2.8, 0x24282a, { parent: g });
  const sumo1 = plane(0.48, 0.36, sumoOnMat, -5.81, Y1 + 0.58, -2.8, 0, Math.PI / 2, g);
  addBulb(-4.0, Y1 + 2.38, -2.7, 0xffcf82, 4.5, 5.5, g);
  // 1F-M: Family dining flat / father w/ bat right opposite Mara! (z = -11.8..-5.4)
  slab(-6.6, -1.6, Y1 + 0.10, Y1 + 0.14, -11.6, -5.6, tatamiMat, { parent: g });
  box(1.55, 0.38, 0.95, -4.2, Y1 + 0.32, -8.8, 0x624428, { parent: g }); // low dining table (s16/186, s69/236!)
  addBulb(-4.0, Y1 + 2.38, -8.8, 0xffd088, 5.2, 6.0, g);
  // 1F-N: Dentist's curtained chair right beside stairwell! (s16/249, s86 "stairs by the dentist"!)
  plane(1.05, 1.88, mat(0x526244, { side: THREE.DoubleSide }), -1.55, Y1 + 1.04, -14.0, 0, Math.PI / 2, g); // olive curtain
  box(1.45, 0.58, 0.72, -3.6, Y1 + 0.44, -14.4, 0x5c3e2c, { ry: 0.25, parent: g }); // worn brown dental chair
  box(0.55, 0.78, 0.14, -4.15, Y1 + 0.88, -14.5, 0x523626, { ry: 0.25, rz: -0.25, parent: g });
  addBulb(-3.5, Y1 + 2.38, -14.4, 0xc8eee8, 4.8, 5.5, g);
  // s71 Mara split cloth bag, white rice balls & soaking sketchbook pages in the 1F floor stream!
  box(0.36, 0.18, 0.28, 0.62, 0.15, -12.15, 0xb09f7c, { ry: 0.4, parent: maraPropsGrp });
  for (const [rx, rz] of [[0.22, -12.05], [0.36, -12.32]]) {
    const rb = new THREE.Mesh(new THREE.OctahedronGeometry(0.065, 0), mat(0xf0ece2));
    rb.position.set(rx, 0.11, rz); maraPropsGrp.add(rb);
  }
  for (let i = 0; i < 6; i++) plane(0.28, 0.21, mat(0xe8e0ce, { side: THREE.DoubleSide }), -0.22 + (i % 3) * 0.30, 0.082, -12.55 + Math.floor(i / 3) * 0.36, -Math.PI / 2, i * 0.5, maraPropsGrp);
  scene.userData.sumoScreens = [sumo1];
}

// ================================================================ FLOOR 2 (y = 2.8) — s90 WEST TOWER SWEEP (N -> S)
{
  const g = floorGrps[2];
  wallX(WT_X1, Y2, Z_NORTH, Z_SOUTH, concMat, { doors: [{ z: -15.0, w: 1.02 }], parent: g }); // from 2F stair landing!
  wallX(EA_X0, Y2, Z_NORTH, Z_SOUTH, concMat, { parent: g });
  wallX(EA_X1, Y2, Z_NORTH, Z_SOUTH, concMat, { parent: g });
  wallZ(-12.0, Y2, WT_X0, WT_X1, 0x3a403e, { doors: [{ x: -4.2, w: 0.96 }], parent: g });
  wallZ(-6.0, Y2, WT_X0, WT_X1, 0x344644, { doors: [{ x: -4.2, w: 0.96 }], parent: g });
  // #5 Old woman's 2F flat (z = -18..-12)
  slab(-6.6, -1.6, Y2, Y2 + 0.04, -17.6, -12.2, tatamiMat, { parent: g });
  box(0.55, 0.48, 0.62, -6.1, Y2 + 0.48, -15.0, 0x24282a, { parent: g });
  const sumo2 = plane(0.48, 0.36, sumoOnMat, -5.81, Y2 + 0.50, -15.0, 0, Math.PI / 2, g);
  scene.userData.sumoScreens.push(sumo2);
  addBulb(-4.0, Y2 + 2.38, -15.0, 0xffcc7e, 4.5, 5.5, g);
  // #6 Family's 2F candlelit kitchen (z = -12..-6, directly above 1F dining flat!)
  box(1.65, 0.07, 1.05, -4.4, Y2 + 0.74, -9.0, 0x6c4c2e, { parent: g }); // tabletop
  for (const [lx, lz] of [[-5.12, -9.42], [-3.68, -9.42], [-5.12, -8.58], [-3.68, -8.58]]) box(0.08, 0.72, 0.08, lx, Y2 + 0.36, lz, 0x4c341e, { parent: g });
  for (const [cx, cz, ry] of [[-5.45, -9.0, Math.PI / 2], [-3.35, -9.0, -Math.PI / 2], [-4.4, -9.75, 0], [-4.4, -8.25, Math.PI]]) {
    box(0.40, 0.44, 0.40, cx, Y2 + 0.22, cz, 0x4a3420, { ry, parent: g });
    box(0.40, 0.46, 0.06, cx - Math.sin(ry) * 0.18, Y2 + 0.66, cz - Math.cos(ry) * 0.18, 0x4a3420, { ry, parent: g });
  }
  box(2.4, 0.84, 0.56, -5.2, Y2 + 0.42, -11.65, 0x444c4a, { parent: g }); // counter & steel sink
  box(0.75, 0.04, 0.40, -4.6, Y2 + 0.86, -11.65, 0x7e888a, { parent: g });
  box(2.2, 0.58, 0.32, -5.2, Y2 + 1.88, -11.78, 0x3e3226, { parent: g }); // upper dish cupboard
  cyl(0.09, 0.09, 0.02, -4.4, Y2 + 0.79, -9.0, 0xc8c4b8, { seg: 8, parent: g }); // saucer
  cyl(0.024, 0.028, 0.12, -4.4, Y2 + 0.85, -9.0, 0xf2ead6, { seg: 8, parent: g }); // wax pillar
  addCandle(-4.4, Y2 + 0.94, -9.0, 0xffaa3c, 12.0, 7.2, g, 0.055); // stays LIT in blackout!
  addBulb(-4.0, Y2 + 2.38, -9.0, 0xffd088, 4.5, 5.5, g);
  // #7 Dentist's 2F upper surgery (z = -6..0, teal wall!)
  slab(-6.6, -1.6, Y2, Y2 + 0.04, -5.8, -0.2, 0x5c7274, { parent: g });
  box(1.55, 0.56, 0.74, -4.2, Y2 + 0.42, -3.0, 0x3b6a6c, { ry: 0.2, parent: g });
  addBulb(-4.2, Y2 + 2.38, -3.0, 0xc8f0ec, 5.0, 5.8, g);
  // 2F East Annex: ordinary quiet tenant flats (NOT the radio shop — radio shop is on 1F!)
  wallZ(-9.0, Y2, EA_X0, EA_X1, 0x3a403e, { doors: [{ x: 4.5, w: 0.92 }], parent: g });
  box(1.6, 0.72, 0.95, 4.6, Y2 + 0.36, -4.5, 0x524030, { parent: g });
  box(1.8, 0.52, 1.2, 4.8, Y2 + 0.26, -13.5, 0x46525c, { parent: g });
  addBulb(4.6, Y2 + 2.38, -4.5, 0xffc87a, 3.8, 5.0, g);
  addBulb(4.8, Y2 + 2.38, -13.5, 0xffc87a, 3.8, 5.0, g);
}

// ================================================================ FLOOR 3 (y = 5.6) — s90 SWEEP (S -> N -> PLANK -> PIPE -> LADDER)
{
  const g = floorGrps[3];
  wallX(WT_X1, Y3, Z_NORTH, Z_SOUTH, concMat, { doors: [{ z: Z_PLANK, w: 1.0, h: 1.18 }], parent: g }); // LOW HATCH!
  wallX(EA_X0, Y3, Z_NORTH, Z_SOUTH, concMat, { doors: [{ z: Z_PLANK, w: 1.05, h: 2.08 }], parent: g });
  // East exterior wall with SHUTTERED EXIT WINDOW at z = Z_LADDER (-6.0)!
  wallX(EA_X1, Y3, Z_NORTH, Z_SOUTH, concMat, { doors: [{ z: Z_LADDER, w: 0.96, yBot: 0.74, h: 2.05 }], parent: g });
  box(0.06, 1.25, 0.50, EA_X1 + 0.18, Y3 + 1.38, Z_LADDER - 0.62, 0x4a3422, { ry: 0.55, parent: g }); // open shutter

  // #8 Violin girl (x = -12..-6.8, z = -4.2..0) -> #9 HOLLOW COAT WARDROBE (x = -6.8, z = -2.2) -> #10 Barber (x = -6.8..-1.4)
  wallZ(-4.2, Y3, WT_X0, WT_X1, 0x384042, { doors: [{ x: -4.0, w: 1.08 }], parent: g });
  wallX(WT_MID, Y3, -4.2, Z_SOUTH, 0x463a2e, { doors: [{ z: -2.2, w: 1.15, h: 1.98 }], parent: g }); // hollow wardrobe!
  box(1.9, 0.45, 1.1, -9.8, Y3 + 0.24, -1.2, 0x5c5246, { parent: g }); // bed
  box(0.68, 2.05, 0.24, WT_MID, Y3 + 1.02, -2.82, 0x3b2616, { parent: g }); // wardrobe jamb N
  box(0.68, 2.05, 0.24, WT_MID, Y3 + 1.02, -1.58, 0x3b2616, { parent: g }); // wardrobe jamb S
  box(0.72, 0.16, 1.52, WT_MID, Y3 + 2.04, -2.20, 0x3b2616, { parent: g }); // wardrobe crown
  // #10 Barber's shop (z = -4.2..0, x = -6.8..-1.4) + counter, mirror & bottles (s90/378)
  cyl(0.28, 0.34, 0.14, -3.2, Y3 + 0.07, -1.6, 0x869094, { seg: 12, parent: g }); // chrome swivel base
  box(0.76, 0.42, 0.68, -3.2, Y3 + 0.48, -1.6, 0x722220, { ry: Math.PI, parent: g });
  box(0.76, 0.56, 0.16, -3.2, Y3 + 0.88, -1.30, 0x641c1a, { ry: Math.PI, parent: g }); // red chair backrest turned to wall!
  box(0.18, 0.78, 2.2, -1.56, Y3 + 0.39, -1.9, 0x3b2c1e, { parent: g }); // barber mirror shelf
  plane(1.8, 1.05, mat(0x52646c), -1.49, Y3 + 1.42, -1.9, 0, -Math.PI / 2, g); // mirror
  cyl(0.11, 0.11, 0.88, -2.1, Y3 + 1.52, -0.4, barberPoleMat, { parent: g });
  for (let i = 0; i < 9; i++) cyl(0.012, 0.012, 1.85, -4.44 + i * 0.11, Y3 + 1.08, -4.2, 0x8e724e, { seg: 5, parent: g }); // beads
  // #11 Wet hanging laundry gallery (z = -8.4..-4.2) on taut overhead clotheslines (s90/379!)
  wallZ(-8.4, Y3, WT_X0, WT_X1, 0x363e40, { doors: [{ x: -4.0, w: 1.02 }], parent: g });
  const sheetMat = new THREE.MeshLambertMaterial({ color: 0xd0d8da, transparent: true, opacity: 0.86, side: THREE.DoubleSide });
  for (const [idx, sz] of [-5.0, -5.8, -6.6, -7.4].entries()) {
    cyl(0.01, 0.01, 4.9, -4.0, Y3 + 2.20, sz, 0x363e42, { rz: Math.PI / 2, seg: 5, parent: g });
    plane(1.55, 1.72 + (idx % 2) * 0.18, sheetMat, -5.45, Y3 + 1.28, sz, 0.04, 0.05 * (idx - 1.5), g);
    plane(1.55, 1.80 - (idx % 2) * 0.14, sheetMat, -2.55, Y3 + 1.26, sz, -0.04, -0.05 * (idx - 1.5), g);
  }
  // #12 Shrine grandmother's alcove (z = -13.2..-8.4) — bridged altar over OPEN low hatch!
  wallZ(-13.2, Y3, WT_X0, WT_X1, 0x383c38, { parent: g });
  slab(-6.6, -1.6, Y3, Y3 + 0.04, -13.0, -8.6, tatamiMat, { parent: g });
  box(0.52, 0.08, 1.28, -1.72, Y3 + 1.12, Z_PLANK, 0x422a18, { parent: g });
  box(0.50, 1.08, 0.14, -1.72, Y3 + 0.54, Z_PLANK - 0.56, 0x382214, { parent: g });
  box(0.50, 1.08, 0.14, -1.72, Y3 + 0.54, Z_PLANK + 0.56, 0x382214, { parent: g });
  box(0.06, 0.24, 0.98, -1.96, Y3 + 0.98, Z_PLANK, 0x7a2a24, { rz: 0.45, parent: g }); // lifted altar cloth!
  box(0.52, 0.72, 0.44, -1.75, Y3 + 1.52, Z_PLANK, 0x2c1b0e, { parent: g });
  addCandle(-1.75, Y3 + 1.28, Z_PLANK, 0xffaa38, 13.0, 6.8, g, 0.085); // shrine candle stays lit!
  addBulb(-4.0, Y3 + 2.38, -2.2, 0xc8ecee, 4.2, 5.2, g);
  addBulb(-4.0, Y3 + 2.38, -6.2, 0xc8ecee, 4.2, 5.2, g);

  // #13 SAGGING WET PLANK ACROSS LIGHTWELL + iron balcony railings flanking landings (s90/381!)
  slab(GAP_X0, GAP_X0 + 0.58, Y3 - 0.08, Y3 + 0.02, Z_PLANK - 1.15, Z_PLANK + 1.15, 0x384044, { parent: g });
  slab(GAP_X1 - 0.58, GAP_X1, Y3 - 0.08, Y3 + 0.02, Z_PLANK - 1.15, Z_PLANK + 1.15, 0x384044, { parent: g });
  for (const sx of [GAP_X0 + 0.54, GAP_X1 - 0.54]) for (const dz of [-0.72, 0.72]) {
    box(0.04, 0.92, 0.04, sx, Y3 + 0.46, Z_PLANK + dz, 0x1e2428, { parent: g });
    box(0.04, 0.04, 0.68, sx, Y3 + 0.90, Z_PLANK + Math.sign(dz) * 0.82, 0x1e2428, { parent: g });
  }
  // 5-segment gently bowed wet timber plank with underside grip cleats
  for (let i = 0; i < 5; i++) {
    const u = (i - 2) / 2; // -1..+1
    const segW = 2.98 / 5, px = u * 1.18, sag = -0.055 * (1 - u * u), tilt = u * 0.048;
    box(segW + 0.02, 0.075, 0.46, px, Y3 + 0.06 + sag, Z_PLANK, 0x6f4d2c, { rz: tilt, cast: true, parent: g });
    box(0.06, 0.025, 0.44, px, Y3 + 0.105 + sag, Z_PLANK, 0x4e341c, { rz: tilt, parent: g });
  }

  // #14 Pipe gallery (3F East Annex, x = 1.4..5.4, z = -13.0..-4.2) + #15 Empty exit room (5.4..8.45)
  wallZ(-13.0, Y3, EA_X0, EA_X1, 0x2a3032, { parent: g });
  wallZ(-4.2, Y3, EA_X0, EA_X1, 0x2a3032, { parent: g });
  wallX(5.4, Y3, -13.0, -4.2, 0x303638, { doors: [{ z: Z_LADDER, w: 0.96 }], parent: g });
  for (let py = Y3 + 0.35; py <= Y3 + 2.35; py += 0.32) {
    cyl(0.08, 0.08, 4.0, 3.4, py, -12.65, py % 0.64 < 0.32 ? 0x74442c : 0x4c5456, { seg: 8, rz: Math.PI / 2, parent: g });
    cyl(0.075, 0.075, 8.2, 1.75, py, -8.6, py % 0.64 < 0.32 ? 0x6e422c : 0x485052, { seg: 8, rx: Math.PI / 2, parent: g });
  }
  // Valve handwheels & flange collars inside pipe gallery (s90/382)
  for (const [vx, vy, vz] of [[2.6, Y3 + 1.31, -12.50], [4.2, Y3 + 0.99, -12.50]]) {
    cyl(0.16, 0.16, 0.03, vx, vy, vz, 0x9c2e28, { seg: 10, rx: Math.PI / 2, parent: g });
  }
  cyl(0.14, 0.14, 0.34, 3.4, Y3 + 0.44, -10.8, glow(0xffc66e), { seg: 12, parent: g }); // ribbed cylindrical paper lantern
  cyl(0.11, 0.11, 0.03, 3.4, Y3 + 0.62, -10.8, 0x2a1c12, { seg: 10, parent: g });
  cyl(0.11, 0.11, 0.03, 3.4, Y3 + 0.26, -10.8, 0x2a1c12, { seg: 10, parent: g });
  addCandle(3.4, Y3 + 0.44, -10.8, 0xffb856, 11.0, 7.2, g, 0.05); // warm low paper lantern stays lit!
  addBulb(3.4, Y3 + 2.38, -8.6, 0xc0e4e8, 3.8, 5.2, g);
  // #16 VERTICAL IRON FIRE LADDER down East Annex rear wall (x = 8.67, z = -6.0, s91!)
  for (const lz of [Z_LADDER - 0.22, Z_LADDER + 0.22]) cyl(0.026, 0.026, 8.6, EA_X1 + 0.22, 4.3, lz, 0x242a2c, { seg: 6, parent: scene });
  for (let ly = 0.35; ly <= 8.2; ly += 0.36) cyl(0.017, 0.017, 0.46, EA_X1 + 0.22, ly, Z_LADDER, 0x384044, { seg: 6, rx: Math.PI / 2, parent: scene });
}

// ================================================================ FLOOR 4 ROOF & UPPER 7F WEST CROWN
{
  const g = floorGrps[4];
  slab(EA_X0, EA_X1, Y4, Y4 + 0.42, Z_NORTH, Z_NORTH + 0.20, 0x485256, { parent: g });
  slab(EA_X0, EA_X1, Y4, Y4 + 0.42, Z_SOUTH - 0.20, Z_SOUTH, 0x485256, { parent: g });
  for (const tz of [-6.0, -7.8]) {
    box(1.1, 0.62, 1.1, 3.8, Y4 + 0.31, tz, 0x363e42, { parent: g });
    cyl(0.58, 0.58, 1.55, 3.8, Y4 + 1.40, tz, 0x727e82, { parent: g });
  }
  box(1.5, 1.15, 1.5, 6.2, Y4 + 0.58, -10.5, mat(0x525c5e, { wireframe: true }), { parent: g }); // pigeon cage
  for (const lx of [5.4, 6.8]) cyl(0.025, 0.025, 1.65, lx, Y4 + 0.82, -3.5, 0x5c6466, { seg: 6, parent: g });
  box(1.4, 0.03, 0.03, 6.1, Y4 + 1.52, -3.5, 0x7c8486, { parent: g });
  // 7F West Tower upper crown + projecting balconies + twin roof water tanks & aerials (hive-exterior-night.jpg!)
  const cMats = [crownLitMat, crownLitMat, roofTarMat, mat(0x222a30), crownLitMat, crownLitMat];
  scene.userData.crownMesh = slab(WST_X0, WT_X1, Y4, Y4 + 11.2, Z_NORTH, Z_SOUTH, cMats, { cast: true, parent: crownGrp });
  const topY = Y4 + 11.2;
  // Rooftop perimeter parapet + stairwell penthouse + twin elevated water tanks + TV aerials
  slab(WST_X0 - 0.1, WT_X1 + 0.1, topY, topY + 0.55, Z_NORTH - 0.1, Z_NORTH + 0.25, 0x3a4246, { parent: crownGrp });
  slab(WST_X0 - 0.1, WT_X1 + 0.1, topY, topY + 0.55, Z_SOUTH - 0.25, Z_SOUTH + 0.1, 0x3a4246, { parent: crownGrp });
  slab(WST_X0 - 0.1, WST_X0 + 0.25, topY, topY + 0.55, Z_NORTH, Z_SOUTH, 0x3a4246, { parent: crownGrp });
  slab(WT_X1 - 0.25, WT_X1 + 0.1, topY, topY + 0.55, Z_NORTH, Z_SOUTH, 0x3a4246, { parent: crownGrp });
  slab(-9.6, -4.4, topY, topY + 2.4, -13.4, -6.2, 0x30383c, { parent: crownGrp });
  for (const [tx, tz] of [[-5.6, -3.2], [-8.0, -3.2]]) {
    for (const [lx, lz] of [[-0.5, -0.5], [0.5, -0.5], [-0.5, 0.5], [0.5, 0.5]]) box(0.08, 1.0, 0.08, tx + lx, topY + 0.5, tz + lz, 0x2a3236, { parent: crownGrp });
    cyl(0.68, 0.68, 1.75, tx, topY + 1.85, tz, 0x626e72, { seg: 12, parent: crownGrp });
    cyl(0.72, 0.72, 0.08, tx, topY + 2.74, tz, 0x465054, { seg: 12, parent: crownGrp });
  }
  for (const [ax, az, ah] of [[-12.2, -1.8, 3.6], [-2.8, -15.6, 3.2]]) {
    cyl(0.03, 0.05, ah, ax, topY + ah / 2, az, 0x5c666a, { seg: 6, parent: crownGrp });
    box(1.4, 0.04, 0.04, ax, topY + ah - 0.4, az, 0x6c767a, { ry: 0.4, parent: crownGrp });
    box(0.9, 0.04, 0.04, ax, topY + ah - 0.85, az, 0x6c767a, { ry: -0.3, parent: crownGrp });
  }
  // Projecting balconies & railings on 4F–6F south + east lightwell face of West Tower
  for (let fl = 0; fl < 3; fl++) {
    const by = Y4 + fl * 2.8;
    slab(WT_X0 + 0.4, WT_X1 - 0.6, by - 0.08, by + 0.06, Z_SOUTH, Z_SOUTH + 0.78, 0x2a3135, { parent: crownGrp });
    box(WT_X1 - WT_X0 - 1.0, 0.06, 0.05, (WT_X0 + WT_X1 - 0.2) / 2, by + 0.90, Z_SOUTH + 0.74, 0x1d2327, { parent: crownGrp });
    for (let bx = WT_X0 + 0.8; bx <= WT_X1 - 0.8; bx += 0.95) box(0.04, 0.86, 0.04, bx, by + 0.46, Z_SOUTH + 0.74, 0x1d2327, { parent: crownGrp });
    // Narrow cantilevered east lightwell balcony rails (s71/402 canyon!)
    slab(WT_X1, WT_X1 + 0.42, by - 0.06, by + 0.04, -13.6, -1.6, 0x2b3236, { parent: crownGrp });
    box(0.04, 0.05, 12.0, WT_X1 + 0.39, by + 0.88, -7.6, 0x1d2327, { parent: crownGrp });
  }
  // AC condensers, narrow cantilevered walkways, vertical pipes & crisscrossing clotheslines in open lightwell (s71/402!)
  for (const y of [Y2, Y3]) {
    const fg = floorGrps[Math.round(y / FH) + 1];
    for (const z of [-4, -8, -12]) {
      box(0.32, 0.48, 0.68, GAP_X0 + 0.18, y + 1.85, z, 0x5a6264, { parent: fg });
      box(0.30, 0.46, 0.64, GAP_X1 - 0.17, y + 1.1, z, 0x50585a, { parent: fg });
    }
    // Overhead wires/clotheslines spanning the narrow lightwell
    for (const wz of [-2.4, -5.8, -9.2, -12.6]) cyl(0.012, 0.012, 2.8, 0.0, y + 2.32, wz, 0x22282c, { rz: Math.PI / 2, seg: 5, parent: fg });
    // Bundled vertical rusty pipes along both lightwell walls
    for (const pz of [-3.4, -7.2, -11.4]) {
      cyl(0.036, 0.036, FH, GAP_X0 + 0.06, y + FH / 2, pz, 0x623b26, { seg: 6, parent: fg });
      cyl(0.036, 0.036, FH, GAP_X1 - 0.06, y + FH / 2, pz + 0.4, 0x3a4246, { seg: 6, parent: fg });
    }
    // Glowing doorway transom strips on 2F/3F lightwell walls
    for (const wz of [-3.0, -9.0]) {
      const tw = plane(0.95, 0.42, glow(0xdca85c), GAP_X0 + 0.09, y + 1.65, wz, 0, Math.PI / 2, fg);
      electricBulbs.push({ mesh: tw, light: { intensity: 0 }, onHex: 0xdca85c, onInt: 0 });
    }
  }
}

// ================================================================ EAST SERVICE ROAD, CLOSED GARAGES, VIADUCT & CARPARK (s67/s70!)
{
  // Closed garages continuing north of The Hive (z = -46..-18, x = 1.4..8.45) — weathered Showa roof, parapet, pilasters & shutters!
  const garMats = [concMat, concMat, roofTarMat, mat(0x222a2e), concMat, concMat];
  slab(EA_X0, EA_X1, Y1, 4.8, -46.0, Z_NORTH, garMats, { parent: scene });
  // Raised concrete roof parapet coping + rooftop AC units & exhaust vents (no bare grey box!)
  slab(EA_X0 - 0.08, EA_X1 + 0.08, 4.8, 5.18, -46.08, -45.78, 0x343c40, { parent: scene });
  slab(EA_X0 - 0.08, EA_X1 + 0.08, 4.8, 5.18, Z_NORTH - 0.30, Z_NORTH, 0x343c40, { parent: scene });
  slab(EA_X0 - 0.08, EA_X0 + 0.22, 4.8, 5.18, -46.0, Z_NORTH, 0x343c40, { parent: scene });
  slab(EA_X1 - 0.22, EA_X1 + 0.08, 4.8, 5.18, -46.0, Z_NORTH, 0x343c40, { parent: scene });
  for (const [gx, gz, gw, gh, gd] of [[3.6, -24, 1.3, 0.72, 1.0], [5.8, -27, 1.0, 0.58, 0.8], [4.2, -35, 1.8, 0.85, 1.4], [5.6, -42, 1.1, 0.62, 0.9]]) {
    box(gw, gh, gd, gx, 4.8 + gh / 2, gz, 0x424c50, { parent: scene });
  }
  box(0.45, 0.32, 14.0, 3.0, 4.98, -32.0, 0x363e42, { parent: scene }); // roof exhaust duct
  for (let z = -44.0; z <= -20.0; z += 4.0) {
    box(0.14, 2.85, 3.25, EA_X1 + 0.04, 1.42, z, shutterMat, { parent: scene });
    box(0.24, 0.16, 3.45, EA_X1 + 0.08, 2.90, z, 0x283034, { parent: scene }); // shutter lintel hood
    plane(2.4, 0.52, mat(0x1f2b32), EA_X1 + 0.06, 3.72, z, 0, Math.PI / 2, scene); // dark transom window
    box(0.22, 4.8, 0.42, EA_X1 + 0.06, 2.4, z + 2.0, 0x343c40, { parent: scene }); // concrete pilaster
  }
  // West-side garage wall trim & vertical drainpipes (visible from world-map SW/NW views!)
  for (let z = -42.0; z <= -22.0; z += 8.0) cyl(0.055, 0.055, 4.8, EA_X0 - 0.06, 2.4, z, 0x242a2e, { seg: 6, parent: scene });
  box(0.18, 1.15, 0.22, EA_X1 + 0.10, 0.58, -18.1, hazardMat, { parent: scene }); // corner hazard bumper
  // Glowing red 8:52 clock sign above closed garage (z = -39.5, s67/234 & hive-service-road-plan.jpg!)
  box(0.22, 0.88, 2.15, EA_X1 + 0.08, 4.15, -39.5, 0x221010, { parent: scene });
  plane(2.0, 0.76, clock852Mat, EA_X1 + 0.21, 4.15, -39.5, 0, Math.PI / 2, scene);
  // Projecting south-facing 8:52 blade so the red time reads down the service road from Cam A (H4)
  box(1.38, 0.62, 0.14, EA_X1 + 0.72, 4.15, -39.5, 0x221010, { parent: scene });
  plane(1.30, 0.54, clock852Mat, EA_X1 + 0.72, 4.15, -39.42, 0, 0, scene);
  const clkL = new THREE.PointLight(0xff382c, 6.0, 10.0, 1.5); clkL.position.set(EA_X1 + 0.9, 4.1, -39.5); scene.add(clkL);
  // Far-north LIT SECURITY BOOTH (z = -50.2..-47.4, hive-service-road-plan.jpg!)
  box(2.6, 2.75, 2.8, 11.4, 1.38, -48.8, 0x3b4448, { parent: scene });
  plane(1.9, 1.25, glow(0xffe6a8), 11.4, 1.65, -47.38, 0, 0, scene);
  addBulb(11.4, 2.2, -46.8, 0xffe4a0, 8.0, 12.0, scene, 0.07);

  // Elevated viaduct deck & massive concrete pillars (z = -62..+46, x = 14.8..24.8)
  slab(VIA_X0, VIA_X1, VIA_Y0, VIA_Y1, -62, 46, 0x2e363a, { cast: true, parent: viaductGrp });
  plane(108, VIA_Y1 - VIA_Y0, girderMat, VIA_X0 - 0.04, (VIA_Y0 + VIA_Y1) / 2, -8, 0, -Math.PI / 2, viaductGrp);
  for (let z = -50; z <= 38; z += 8.0) {
    for (const px of [VIA_X0 + 0.82, VIA_X1 - 0.82]) {
      box(1.32, VIA_Y0, 1.32, px, VIA_Y0 / 2, z, 0x3a4246, { cast: true, parent: viaductGrp });
      box(1.56, 0.42, 1.56, px, VIA_Y0 - 0.72, z, 0x30383c, { parent: viaductGrp }); // flared capital collar
      box(1.48, 0.36, 1.48, px, 0.18, z, 0x2b3236, { parent: viaductGrp });          // concrete plinth
      box(1.38, 0.92, 1.38, px, 0.88, z, hazardMat, { parent: viaductGrp });         // yellow-black hazard band (hive-exterior-night.jpg!)
    }
    box(9.2, 0.54, 0.68, (VIA_X0 + VIA_X1) / 2, VIA_Y0 - 0.27, z, 0x2c3438, { parent: viaductGrp });
  }
  // Caged vertical ladder on viaduct pillar z = -2.0 (reconciles s92/135!)
  for (const lz of [-2.22, -1.78]) cyl(0.022, 0.022, VIA_Y0, VIA_X0 + 0.12, VIA_Y0 / 2, lz, 0x242a2c, { seg: 6, parent: viaductGrp });
  for (let ly = 0.4; ly <= VIA_Y0 - 0.3; ly += 0.38) cyl(0.014, 0.014, 0.46, VIA_X0 + 0.12, ly, -2.0, 0x343c40, { rx: Math.PI / 2, seg: 5, parent: viaductGrp });
  for (let hy = 2.4; hy <= VIA_Y0 - 0.4; hy += 1.05) {
    box(0.56, 0.04, 0.68, VIA_X0 - 0.14, hy, -2.0, mat(0x283034, { wireframe: true }), { parent: viaductGrp }); // safety cage hoops
  }
  // West grated catwalk (x = 13.6..14.8, y = 10.2, reconciles s91/134!)
  slab(13.6, VIA_X0, VIA_Y1 - 0.08, VIA_Y1 + 0.04, -56, 42, 0x4c565a, { parent: viaductGrp });
  slab(13.6, 13.66, VIA_Y1 + 0.95, VIA_Y1 + 1.02, -56, 42, 0x606c70, { parent: viaductGrp });
  // Catenary portals
  for (let z = -48; z <= 36; z += 14) {
    for (const cx of [VIA_X0 + 0.15, VIA_X1 - 0.15]) box(0.22, 4.8, 0.22, cx, VIA_Y1 + 2.4, z, 0x283034, { parent: viaductGrp });
    box(10.2, 0.36, 0.20, (VIA_X0 + VIA_X1) / 2, VIA_Y1 + 4.5, z, 0x283034, { parent: viaductGrp });
  }
  // Sodium lamp above the grey sedan at z = Z_CAR (-31.6, 20 m north of back door!)
  box(0.55, 0.12, 0.28, VIA_X0 - 0.85, 6.2, Z_CAR, 0x363e42, { parent: viaductGrp });
  const sodM = new THREE.Mesh(new THREE.SphereGeometry(0.14, 8, 6), glow(0xff9e38)); sodM.position.set(VIA_X0 - 0.85, 6.1, Z_CAR); scene.add(sodM);
  const sodL = new THREE.PointLight(0xff9430, 32, 22, 1.35); sodL.position.set(VIA_X0 - 1.2, 5.8, Z_CAR); scene.add(sodL);
  scene.userData.sodium = { mesh: sodM, light: sodL };

  // 4-car lit commuter train (x = 16.8)
  const trainGrp = new THREE.Group();
  const cMats = [trainSideMat, trainSideMat, mat(0x32383c), mat(0x32383c), trainEndMat, trainEndMat];
  for (let i = -2; i <= 1; i++) box(2.75, 3.25, 15.0, 16.8, RAIL_Y + 1.75, i * 15.6 + 7.5, cMats, { parent: trainGrp });
  viaductGrp.add(trainGrp); scene.userData.trainGrp = trainGrp;

  // s67/s70 GREY SEDAN parked 20 m north of back door (z = -31.6), nose angled WSW toward Hive wall!
  const sedan = new THREE.Group();
  sedan.position.set(13.2, Y1, Z_CAR);
  sedan.rotation.y = -1.28; // nose points WSW toward Hive wall! (+z local = forward; +x local = LEFT in RH coords!)
  box(1.82, 0.56, 4.55, 0, 0.56, 0, 0x6c7478, { cast: true, parent: sedan }); // main body
  box(1.86, 0.14, 0.16, 0, 0.38, 2.28, 0x24282c, { parent: sedan });          // front bumper
  box(1.86, 0.14, 0.16, 0, 0.38, -2.28, 0x24282c, { parent: sedan });         // rear bumper
  box(0.86, 0.18, 0.06, 0, 0.62, 2.28, 0x3a4044, { parent: sedan });          // front grille
  box(1.62, 0.48, 2.05, 0, 1.08, -0.15, 0x5c6468, { cast: true, parent: sedan }); // cabin roof
  plane(1.48, 0.54, mat(0x16222a), 0, 1.08, 0.96, -0.52, 0, sedan);           // angled windshield
  plane(1.48, 0.50, mat(0x16222a), 0, 1.08, -1.26, 0.54, Math.PI, sedan);     // angled rear glass
  plane(1.82, 0.36, mat(0x142028), -0.82, 1.08, -0.15, 0, -Math.PI / 2, sedan); // right tinted glass
  plane(0.82, 0.36, mat(0x142028), 0.82, 1.08, 0.34, 0, Math.PI / 2, sedan);  // front-left tinted glass
  for (const s of [-1, 1]) box(0.18, 0.10, 0.12, s * 0.92, 0.88, 0.62, 0x4a5256, { parent: sedan }); // wing mirrors
  for (const [wx, wz] of [[-0.86, 1.35], [0.86, 1.35], [-0.86, -1.35], [0.86, -1.35]]) {
    cyl(0.32, 0.32, 0.22, wx, 0.32, wz, 0x16181a, { rz: Math.PI / 2, parent: sedan });
    cyl(0.17, 0.17, 0.24, wx, 0.32, wz, 0x7e868a, { rz: Math.PI / 2, seg: 8, parent: sedan }); // silver hubcap
  }
  // Headlights (front +z) & taillights (-z) & glowing dome light
  box(0.36, 0.14, 0.06, -0.62, 0.62, 2.28, glow(0xffe8a8), { parent: sedan });
  box(0.36, 0.14, 0.06, 0.62, 0.62, 2.28, glow(0xffe8a8), { parent: sedan });
  box(0.42, 0.14, 0.06, -0.60, 0.64, -2.28, glow(0xc82824), { parent: sedan });
  box(0.42, 0.14, 0.06, 0.60, 0.64, -2.28, glow(0xc82824), { parent: sedan });
  // Open rear-LEFT door (+x side in RH coords when facing +z) hinged at (+0.91,-0.15), swung outward SOUTH toward Jack & Mara!
  box(0.08, 0.88, 0.92, 1.28, 0.72, -0.42, 0x7c868c, { ry: -0.95, parent: sedan });
  plane(0.76, 0.42, glow(0xffcf78), 0.86, 1.06, -0.52, 0, Math.PI / 2, sedan); // warm lit rear doorway
  const domeL = new THREE.PointLight(0xffbe64, 7.5, 5.5, 1.5); domeL.position.set(0.95, 1.10, -0.45); sedan.add(domeL);
  carGrp.add(sedan);
  // Dual shooter muzzle flashes in the dark between viaduct pillars z = -26 & -18 (s70/394!)
  const flashGrp = new THREE.Group();
  for (const [fx, fz] of [[16.30, -21.5], [16.75, -20.4]]) {
    const sp = new THREE.Mesh(new THREE.OctahedronGeometry(0.38, 0), glow(0xffea9c));
    sp.position.set(fx, 1.52, fz); flashGrp.add(sp);
  }
  const flL = new THREE.PointLight(0xffc258, 28, 14, 1.35); flL.position.set(16.1, 1.55, -21.0); flashGrp.add(flL);
  carGrp.add(flashGrp); scene.userData.muzzleFlash = flashGrp;

  // Flanking modern glass office towers & s92 distant sirens
  slab(-34, -20, Y1, 28, -32, 4, [glassTowerMat, glassTowerMat, mat(0x202a32), mat(0x202a32), glassTowerMat, glassTowerMat], { parent: farGrp });
  slab(26, 38, Y1, 26, -42, 12, [glassTowerMat, glassTowerMat, mat(0x202a32), mat(0x202a32), glassTowerMat, glassTowerMat], { parent: farGrp });
  const sirenR = new THREE.PointLight(0xff2030, 0, 28, 1.4); sirenR.position.set(12.0, 2.2, -44.0); farGrp.add(sirenR);
  const sirenB = new THREE.PointLight(0x2068ff, 0, 28, 1.4); sirenB.position.set(14.0, 2.2, -45.5); farGrp.add(sirenB);
  const sirenRm = new THREE.Mesh(new THREE.SphereGeometry(0.36, 8, 6), glow(0xff2838)); sirenRm.position.copy(sirenR.position); farGrp.add(sirenRm);
  const sirenBm = new THREE.Mesh(new THREE.SphereGeometry(0.36, 8, 6), glow(0x2874ff)); sirenBm.position.copy(sirenB.position); farGrp.add(sirenBm);
  scene.userData.sirens = { sirenR, sirenB, sirenRm, sirenBm };
}

// Rain streaks (lightwell + service road)
{
  const pts = [];
  for (let i = 0; i < 520; i++) {
    const inGap = i < 160;
    const rx = inGap ? GAP_X0 + rnd() * (GAP_X1 - GAP_X0) : EA_X1 + rnd() * 14;
    const ry = 0.4 + rnd() * 14, rz = inGap ? -15 + rnd() * 18 : -46 + rnd() * 58;
    pts.push(rx, ry, rz, rx - 0.08, ry - 0.72, rz + 0.05);
  }
  const geo = new THREE.BufferGeometry();
  geo.setAttribute('position', new THREE.Float32BufferAttribute(pts, 3));
  rainGrp.add(new THREE.LineSegments(geo, new THREE.LineBasicMaterial({ color: 0x9ec0cc, transparent: true, opacity: 0.22 })));
}

// ---------------------------------------------------------------- global lighting
const hemi = new THREE.HemisphereLight(0x6c92ae, 0x1a2228, 1.0); scene.add(hemi);
const key = new THREE.DirectionalLight(0xa8cae0, 0.62); key.position.set(14, 30, 20);
key.castShadow = true; key.shadow.mapSize.set(2048, 2048); scene.add(key);
const fill = new THREE.DirectionalLight(0x7ca2b8, 0.40); fill.position.set(-18, 14, 16); scene.add(fill);
const trainL = new THREE.PointLight(0xffe09c, 26, 24, 1.35); trainL.position.set(12.2, 10.6, -8.0); scene.add(trainL);

function setLight(mode) {
  const isPlan = mode === 'plan', isBlack = mode === 'blackout', isRelit = mode === 'relit';
  roadMat.color.setHex(isBlack ? 0x3b4852 : 0xffffff);
  scene.background.setHex(isPlan ? 0x151f28 : isBlack ? 0x04080c : isRelit ? 0x071018 : 0x070e14);
  scene.fog.density = isPlan ? 0.0 : isBlack ? 0.0075 : 0.0052;
  scene.fog.color.copy(scene.background);
  hemi.intensity = isPlan ? 3.2 : isBlack ? 0.78 : isRelit ? 1.15 : 1.20;
  hemi.color.setHex(isPlan ? 0xe0f0f8 : isBlack ? 0x5c86a4 : 0x769cb6);
  key.intensity = isPlan ? 1.45 : isBlack ? 0.40 : 0.68;
  fill.intensity = isPlan ? 1.35 : isBlack ? 0.34 : 0.46;
  for (const b of electricBulbs) {
    const on = !isBlack;
    b.mesh.material.color.setHex(on ? b.onHex : 0x1a2024);
    b.light.intensity = isPlan ? b.onInt * 0.22 : on ? (isRelit ? b.onInt * 1.15 : b.onInt) : 0;
  }
  for (const c of candleLights) c.light.intensity = isPlan ? c.onInt * 0.32 : c.onInt;
  for (const f of flashlights) { f.cone.visible = isBlack || f.forceOn; f.bulb.visible = isBlack || f.forceOn; f.light.intensity = (isBlack || f.forceOn) ? 4.2 : 0; }
  scene.userData.radioSign.mesh.material = isBlack ? radioSignMatOff : radioSignMatOn;
  scene.userData.radioSign.light.intensity = isBlack ? 0 : 4.5;
  scene.userData.sumoScreens.forEach((s) => { s.material = isBlack ? sumoOffMat : sumoOnMat; });
  scene.userData.breakerLever.rotation.z = isBlack ? -0.55 : 0.45;
  const wc = isBlack ? crownDarkMat : crownLitMat;
  const cm = scene.userData.crownMesh.material; cm[0] = cm[1] = cm[4] = cm[5] = wc;
  scene.userData.southWinPanels.forEach((ch) => { ch.material[4] = wc; });
  scene.userData.sodium.light.intensity = isPlan ? 4 : 32; // municipal street sodium stays on in carpark
  const { sirenR, sirenB, sirenRm, sirenBm } = scene.userData.sirens;
  sirenR.intensity = sirenB.intensity = isRelit ? 20 : 0;
  sirenRm.visible = sirenBm.visible = isRelit;
  rainGrp.visible = !isPlan;
}

// ---------------------------------------------------------------- faceless scale mannequins (no noses or eyes)
function makeFig(height, coatHex, headHex, hairHex, { torch = false, shoes = 0x161a1e } = {}) {
  const g = new THREE.Group(), sc = height / 1.72;
  const torso = box(0.34 * sc, 0.72 * sc, 0.20 * sc, 0, 1.05 * sc, 0, coatHex, { cast: true, parent: g });
  box(0.46 * sc, 0.14 * sc, 0.22 * sc, 0, 1.34 * sc, 0, coatHex, { parent: g }); // shoulders
  box(0.095 * sc, 0.56 * sc, 0.10 * sc, -0.22 * sc, 1.04 * sc, 0, coatHex, { parent: g }); // left arm
  box(0.095 * sc, 0.56 * sc, 0.10 * sc, 0.22 * sc, 1.04 * sc, torch ? 0.08 * sc : 0, coatHex, { rx: torch ? -0.55 : 0, parent: g }); // right arm
  const legs = box(0.115 * sc, 0.66 * sc, 0.14 * sc, -0.075 * sc, 0.35 * sc, 0, 0x161a1e, { cast: true, parent: g });
  box(0.115 * sc, 0.66 * sc, 0.14 * sc, 0.075 * sc, 0.35 * sc, 0, 0x161a1e, { cast: true, parent: g });
  box(0.12 * sc, 0.08 * sc, 0.22 * sc, -0.075 * sc, 0.04 * sc, 0.02, shoes, { parent: g });
  box(0.12 * sc, 0.08 * sc, 0.22 * sc, 0.075 * sc, 0.04 * sc, 0.02, shoes, { parent: g });
  const hd = new THREE.Mesh(new THREE.SphereGeometry(0.115 * sc, 10, 8), mat(headHex));
  hd.position.y = 1.56 * sc; hd.castShadow = true; g.add(hd);
  if (hairHex !== null) {
    const hr = new THREE.Mesh(new THREE.SphereGeometry(0.122 * sc, 10, 8, 0, Math.PI * 2, 0, Math.PI * 0.58), mat(hairHex));
    hr.position.y = 1.58 * sc; g.add(hr);
  }
  let flObj = null;
  if (torch) {
    cyl(0.026, 0.022, 0.18, 0.18 * sc, 1.18 * sc, 0.22 * sc, 0x20262a, { rx: Math.PI / 2, seg: 6, parent: g }); // flashlight barrel
    const cone = new THREE.Mesh(
      new THREE.ConeGeometry(0.42, 3.2, 12, 1, true),
      new THREE.MeshBasicMaterial({ color: 0xbfe8ff, transparent: true, opacity: 0.11, depthWrite: false, side: THREE.DoubleSide })
    );
    cone.rotation.x = -Math.PI / 2 + 0.16; cone.position.set(0.14, 1.04 * sc, 1.72); g.add(cone);
    const bulb = new THREE.Mesh(new THREE.SphereGeometry(0.045, 6, 6), glow(0xeaf8ff));
    bulb.position.set(0.14, 1.24 * sc, 0.16); g.add(bulb);
    const l = new THREE.PointLight(0xd8f4ff, 0, 5.8, 1.9); l.position.set(0.14, 1.1 * sc, 1.5); g.add(l);
    flObj = { cone, light: l, bulb, forceOn: false };
    flashlights.push(flObj);
  }
  g.userData = { torso, legs, flObj };
  scene.add(g);
  return g;
}

const CAST = {
  vera: makeFig(1.70, 0x182b46, 0xd9b393, 0xd8c28a),             // navy coat, black shoes!
  mara: makeFig(1.68, 0x1b2434, 0xdcb898, 0xdac48c, { shoes: 0xc8c4b6 }), // Mara in borrowed coat + pale sneakers (s70/s71!)
  jack: makeFig(1.80, 0x14181c, 0xc9a080, 0x4c4e52),
  kaneko: makeFig(1.56, 0x523c2a, 0xd4b092, 0x9aa0a2),
  repair: makeFig(1.68, 0x3e4842, 0xc8a488, 0x525658, { torch: true }), // carries flashlight in s71/238!
  father: makeFig(1.74, 0x3a403c, 0xc6a082, 0x222426),
  oldWoman: makeFig(1.54, 0x5a4c3e, 0xd2ae92, 0xb0b4b6),
  dentist: makeFig(1.72, 0xd4dcde, 0xc8a488, 0x26282a),
  violin: makeFig(1.42, 0xb8a898, 0xd6b498, 0x1c1e20),
  barber: makeFig(1.68, 0xcfd6d8, 0xc8a488, 0x767a7e),
  shrine: makeFig(1.52, 0x7a6852, 0xd4b092, 0xc8ccce),
  vestW: makeFig(1.74, 0x5a4430, 0xc49e80, 0x222426),
  vestE: makeFig(1.74, 0x523e2c, 0xc49e80, 0x222426),
  pipeW: makeFig(1.60, 0x2e3438, 0xd0ac8e, 0x282a2c),
  driver: makeFig(1.78, 0x161a1e, 0xc8a284, 0x1c1e20),
  shooter: makeFig(1.80, 0x101418, 0x101418, null),
  m1: makeFig(1.82, 0x0e1216, 0x0e1216, null, { torch: true }),
  m2: makeFig(1.79, 0x0e1216, 0x0e1216, null, { torch: true }),
  m3: makeFig(1.80, 0x0e1216, 0x0e1216, null, { torch: true }),
  m4: makeFig(1.78, 0x0e1216, 0x0e1216, null, { torch: true }),
};
// Baseball bat held by father
box(0.05, 0.78, 0.05, 0.22, 0.62, 0.14, 0xc49a62, { rz: -0.15, parent: CAST.father });

const HD = { S: 0, N: Math.PI, E: Math.PI / 2, W: -Math.PI / 2 };
const setFig = (f, x, y, z, ry = 0, vis = true, sy = 1.0) => { f.position.set(x, y, z); f.rotation.y = ry; f.scale.y = sy; f.visible = vis; };
function hideAllCast() {
  Object.values(CAST).forEach((f) => { f.visible = false; if (f.userData.flObj) f.userData.flObj.forceOn = false; });
}

// ---------------------------------------------------------------- continuous 3D paths
// 1. s85-s92 ESCAPE (Vera & Jack, ~84 m, includes invented 1F rear bypass behind radio shop!)
const ESCAPE_PTS = [
  [3.4, Y1 + 0.10, -0.8],      // 0: Kaneko's counter (s86)
  [4.95, Y1 + 0.10, -2.5],     // 1: toward NE indigo noren
  [4.95, Y1 + 0.10, -4.1],     // 2: Kaneko rear passage
  [7.45, Y1 + 0.10, -4.2],     // 3: enter invented 1F rear bypass (behind radio shop!)
  [7.45, Y1 + 0.10, Z_BACK_DOOR], // 4: exit bypass into back-door hall (skipping exposed back door!)
  [0.2, Y1 + 0.08, Z_BACK_DOOR],  // 5: cross 1F central passage RIGHT PAST Mara's death spot!
  [-0.58, Y1 + 0.08, -14.2],   // 6: stairwell base by the dentist ("stairs by the dentist"!)
  [0.0, Y1 + 1.42, -16.9],     // 7: half-landing unlit lighter pause (s89/319)
  [0.0, Y2 + 0.02, -15.0],     // 8: 2F landing
  [-4.2, Y2 + 0.04, -15.0],    // 9: #5 Old woman's 2F flat (90-01)
  [-4.2, Y2, -9.0],            // 10: #6 Candlelit family kitchen (90-02)
  [-4.2, Y2 + 0.04, -1.8],     // 11: #7 Dentist's 2F upper surgery (90-03)
  [-12.8, Y2, -1.2],           // 12: west wooden stair bottom (invented connector!)
  [-12.8, Y3, -3.4],           // 13: west wooden stair top
  [-9.6, Y3, -2.2],            // 14: #8 Violin girl's bedroom (90-04)
  [-6.8, Y3, -2.2],            // 15: #9 Hollow coat wardrobe (90-05)
  [-4.0, Y3, -2.2],            // 16: #10 Barber's shop (90-06)
  [-4.0, Y3, -6.4],            // 17: #11 Wet hanging laundry sheets (90-07)
  [-3.2, Y3 + 0.04, Z_PLANK],  // 18: #12 Shrine grandmother hatch (90-08)
  [0.0, Y3 + 0.10, Z_PLANK],   // 19: #13 PLANK across lightwell ABOVE Mara's death spot! (90-09)
  [3.4, Y3, Z_PLANK],          // 20: #14 Pipe gallery (90-10)
  [3.4, Y3, Z_LADDER],         // 21: turn into exit room
  [7.0, Y3, Z_LADDER],         // 22: #15 Last empty rear room (91-01)
  [8.75, Y3 + 1.05, Z_LADDER], // 23: out shuttered east window onto ladder
  [8.75, Y1, Z_LADDER],        // 24: #16 Down iron fire ladder under train (91-02..03)
  [10.8, Y1, Z_LADDER],        // 25: #17 Empty wet service road / carpark (s92!)
];
// 2. s69-s71 MARA'S LAST WALK & AMBUSH (Kaneko -> 1F passage -> back door -> 10 m -> dumpster -> dies!)
const MARA_PTS = [
  [7.2, Y1 + 0.10, -2.0], [4.95, Y1 + 0.10, -1.8], [4.95, Y1 + 0.10, -4.1], [0.0, Y1 + 0.08, -4.1],
  [0.0, Y1 + 0.08, Z_BACK_DOOR], [9.2, Y1, Z_BACK_DOOR], [10.6, Y1, -21.6], [9.9, Y1, -13.2],
  [9.2, Y1, Z_BACK_DOOR], [0.95, Y1 + 0.08, Z_BACK_DOOR],
];
// 3. 4 MASKED MEN PURSUIT (enter south mouth of 1F central passage, walk north past radio shop!)
const MASK_PTS = [
  [0.0, Y1 + 0.08, 6.2], [0.0, Y1 + 0.08, -1.2], [0.0, Y1 + 0.08, -7.6], [0.0, Y1 + 0.08, -13.8],
  [-0.58, Y1 + 0.08, -14.2], [0.0, Y1 + 1.42, -16.9], [0.0, Y2 + 0.02, -15.0], [-4.2, Y2, -11.0],
  [0.0, Y3, -15.0], [2.5, Y4, -12.0],
];

function samplePath(pts, t) {
  const segs = []; let total = 0;
  for (let i = 0; i < pts.length - 1; i++) {
    const a = pts[i], b = pts[i + 1], l = Math.hypot(b[0] - a[0], b[1] - a[1], b[2] - a[2]);
    segs.push({ a, b, l, s: total }); total += l;
  }
  const d = Math.max(0, Math.min(total, t * total));
  for (const s of segs) {
    if (d <= s.s + s.l + 1e-6) {
      const u = s.l > 1e-6 ? (d - s.s) / s.l : 0;
      const x = s.a[0] + (s.b[0] - s.a[0]) * u, y = s.a[1] + (s.b[1] - s.a[1]) * u, z = s.a[2] + (s.b[2] - s.a[2]) * u;
      const hd = Math.hypot(s.b[0] - s.a[0], s.b[2] - s.a[2]) > 0.05 ? Math.atan2(s.b[0] - s.a[0], s.b[2] - s.a[2]) : HD.E;
      return { x, y, z, hd, dist: d, total };
    }
  }
  const L = pts[pts.length - 1]; return { x: L[0], y: L[1], z: L[2], hd: HD.E, dist: total, total };
}

// ---------------------------------------------------------------- scene state setters
function setSceneMode(kind, t = 0.04) {
  hideAllCast();
  carGrp.visible = kind === 's70' || kind === 's69';
  scene.userData.muzzleFlash.visible = kind === 's70';
  maraPropsGrp.visible = kind === 's71';
  scene.userData.backDoor.rotation.y = kind === 's71' ? 0.0 : -1.15;
  scene.userData.backDoor.position.set(kind === 's71' ? EA_X1 + 0.02 : EA_X1 + 0.42, Y1 + 1.06, kind === 's71' ? Z_BACK_DOOR : Z_BACK_DOOR - 0.54);
  scene.userData.trainGrp.visible = true;

  if (kind === 's70') {
    setLight('alarm');
    scene.userData.kanekoShutter.visible = true;
    scene.userData.trainGrp.position.z = -18;
    // Jack & Mara ducking on the DOOR (south) side of the green dumpster (s70/395!)
    setFig(CAST.jack, 9.8, Y1, -13.1, HD.N, true, 0.58);
    setFig(CAST.mara, 9.5, Y1, -12.7, HD.N, true, 0.54);
    setFig(CAST.driver, 13.0, Y1, -30.2, HD.S + 0.25, true);
    setFig(CAST.shooter, 17.3, Y1, -21.0, HD.W + 0.45, true);
    return { mode: 'alarm', label: 's70 · Carpark ambush' };
  }
  if (kind === 's71') {
    setLight('relit'); // waking windows across the whole Hive (s71/402)!
    scene.userData.kanekoShutter.visible = true;
    scene.userData.trainGrp.position.z = -8;
    // Mara slumped against EAST wall at the 1F back-door junction under the open rainy lightwell!
    setFig(CAST.mara, 1.04, Y1 + 0.06, Z_BACK_DOOR + 0.05, HD.W, true, 0.40);
    setFig(CAST.jack, 0.50, Y1 + 0.06, Z_BACK_DOOR + 0.25, HD.E, true, 0.54);
    setFig(CAST.kaneko, -0.32, Y1 + 0.06, Z_BACK_DOOR + 0.65, HD.E - 0.3, true, 0.58);
    setFig(CAST.repair, 1.02, Y1 + 0.06, -8.8, HD.N - 0.25, true); // walks out of 1F shop w/ flashlight!
    CAST.repair.userData.flObj.forceOn = true;
    setFig(CAST.father, -1.05, Y1 + 0.08, -9.9, HD.E + 0.4, true); // opposite west doorway w/ bat!
    setFig(CAST.oldWoman, -0.85, Y1 + 0.08, -5.2, HD.N, true);
    setLight('relit'); // refresh repairman flashlight forceOn
    return { mode: 'relit', label: 's71 · Mara dies (1F)' };
  }
  if (kind === 's69') {
    setLight('alarm');
    scene.userData.kanekoShutter.visible = false;
    scene.userData.trainGrp.position.z = -20;
    setFig(CAST.jack, -0.35, Y1 + 0.08, -6.8, HD.N, true);
    setFig(CAST.mara, 0.35, Y1 + 0.08, -7.0, HD.N, true);
    setFig(CAST.kaneko, 2.8, Y1 + 0.10, -2.05, HD.S, true);
    setFig(CAST.repair, 3.8, Y1 + 0.10, -8.8, HD.W, true);
    setFig(CAST.father, -3.5, Y1 + 0.12, -8.8, HD.E, true);
    setFig(CAST.driver, 13.0, Y1, -30.2, HD.S, true);
    return { mode: 'alarm', label: 's69 · Walk to car (1F)' };
  }

  // Default: s85-s92 ESCAPE (auto shutter, auto 1F blackout, passing train, s92 re-lit!)
  const shutterClosed = t >= 0.05;
  const isBlack = t >= 0.09 && t < 0.975;
  const isRelit = t >= 0.975;
  setLight(isRelit ? 'relit' : isBlack ? 'blackout' : 'alarm');
  scene.userData.kanekoShutter.visible = shutterClosed;
  scene.userData.backDoor.rotation.y = 0.0;
  scene.userData.backDoor.position.set(EA_X1 + 0.02, Y1 + 1.06, Z_BACK_DOOR);
  const tz = isRelit ? 95.0 : t < 0.72 ? -18 : t > 0.97 ? 14 : -18 + ((t - 0.72) / 0.25) * 32;
  scene.userData.trainGrp.position.z = tz; trainL.position.z = tz;
  scene.userData.trainGrp.visible = !isRelit;
  // Residents
  setFig(CAST.kaneko, 2.6, Y1 + 0.10, -2.05, HD.S, true);
  setFig(CAST.repair, 6.0, Y1 + 0.10, -8.4, HD.E, true); // ON 1F reaching for main breaker switch!
  setFig(CAST.oldWoman, -5.2, Y2 + 0.04, -15.4, HD.E, true);
  setFig(CAST.father, -5.2, Y2, -9.2, HD.E, true);
  setFig(CAST.dentist, -5.0, Y2 + 0.04, -2.6, HD.E, true);
  setFig(CAST.violin, -10.2, Y3, -2.8, HD.E, true);
  setFig(CAST.barber, -3.2, Y3, -2.6, HD.N, true);
  setFig(CAST.shrine, -3.2, Y3 + 0.04, Z_PLANK - 0.75, HD.E, true);
  setFig(CAST.vestW, -1.05, Y3, Z_PLANK - 0.55, HD.E, true);
  setFig(CAST.vestE, 1.05, Y3, Z_PLANK - 0.55, HD.W, true);
  setFig(CAST.pipeW, 3.8, Y3, Z_PLANK - 0.85, HD.S, true);
  // Vera & Jack
  const vp = samplePath(ESCAPE_PTS, t);
  const jp = samplePath(ESCAPE_PTS, Math.max(0, t - 0.025));
  setFig(CAST.vera, vp.x, vp.y, vp.z, vp.hd, true);
  setFig(CAST.jack, jp.x, jp.y, jp.z, jp.hd, true);
  // 4 full-balaclava masked men trailing behind in the 1F central passage -> stairwell!
  const mt = Math.max(0, Math.min(0.95, t * 0.74));
  const stag = [-0.28, 0.26, -0.20, 0.24];
  for (const [idx, k] of [[0, 'm1'], [1, 'm2'], [2, 'm3'], [3, 'm4']]) {
    const mp = samplePath(MASK_PTS, Math.max(0, mt - idx * 0.032));
    const sx = mp.y < 1.0 && mp.z > -13.0 ? stag[idx] : 0;
    setFig(CAST[k], mp.x + sx, mp.y, mp.z, mp.hd, true);
  }
  return { vp, jp, mode: isRelit ? 'relit' : isBlack ? 'blackout' : 'alarm', shutterClosed, tz };
}

// ---------------------------------------------------------------- cameras (H1-H12)
const cam = new THREE.PerspectiveCamera(45, W / H, 0.1, 240);
const ortho = new THREE.OrthographicCamera(-20, 20, 12, -12, 0.1, 240);
const lensFov = (mm) => 2 * Math.atan(12 / mm) * 180 / Math.PI;
function aimCam(c) { cam.fov = lensFov(c.mm || 24); cam.position.set(...c.pos); cam.lookAt(...c.target); cam.updateProjectionMatrix(); }

const CAMS = [
  { id: 'H1', name: 'passage-1f-raid', mm: 26, pos: [0.30, 1.58, -6.2], target: [0.0, 1.18, 4.5],
    what: '1F CENTRAL PASSAGE (S — s16/186, s85/119-120, s88/126): open-sky narrow passage; 4 masked men advance north (radio shop L, family R).' },
  { id: 'H2', name: 'kaneko-counter', mm: 24, pos: [3.55, 1.42, 1.85], target: [3.55, 1.25, -2.8],
    what: '1F KANEKO COUNTER (N — s68, s86): straight 3.42 m counter, 6 stools, stove & alarm pipe L, Kaneko kanji sign, NE indigo noren R.' },
  { id: 'H3', name: 'radio-shop-1f', mm: 18, pos: [4.20, 1.48, -5.18], target: [3.60, 1.38, -10.2],
    what: '1F RADIO SHOP (N — s87/124-125): SAME FLOOR as Kaneko & Mara! Open door to wet 1F passage L, radio shelves & green lamp C, main breaker R.' },
  { id: 'H4', name: 'carpark-cam-a', mm: 24, pos: [11.0, 1.62, -8.2], target: [11.4, 1.58, -32.0],
    what: 'SERVICE ROAD / CARPARK CAM A (N — s67/234, s70/389,395): back door & dumpster L, 8:52 clock, viaduct pillars & sodium lamp R, grey sedan 20 m ahead.' },
  { id: 'H5', name: 'carpark-cam-b', mm: 24, pos: [10.0, 2.25, -36.8], target: [12.8, 1.28, -15.0],
    what: 'CARPARK AMBUSH CAM B (S — s70/394,396): pillars & shooter muzzle flashes L, angled sedan foreground, Hive wall, dumpster & back door R.' },
  { id: 'H6', name: 'mara-dies-1f', mm: 24, pos: [-0.28, 1.38, -14.1], target: [0.30, 0.88, -6.2],
    what: 'WHERE MARA DIES — 1F PASSAGE (S — s71/238,400): Mara slumped against east wall L under open lightwell, 1F radio shop w/ red sign behind, father R.' },
  { id: 'H7', name: 'stairwell-up', mm: 20, pos: [0.55, 1.25, -13.4], target: [-0.35, 2.05, -16.8],
    what: 'MAIN STAIRWELL (N up — s89/128,319): right beside 1F dentist; steep dark concrete flight to half-landing unlit lighter pause.' },
  { id: 'H8', name: 'kitchen-2f-candle', mm: 24, pos: [-2.4, 4.15, -6.5], target: [-5.0, 3.85, -10.4],
    what: '2F CANDLE KITCHEN (NW — s90/90-02): directly above 1F family flat; single warm candle lit in blackout.' },
  { id: 'H9', name: 'barber-laundry-3f', mm: 24, pos: [-4.0, 6.95, -1.0], target: [-4.0, 6.75, -8.2],
    what: '3F BARBER -> LAUNDRY (N — s90/378-379): turned red chair & barber pole, beaded curtain, parted wet hanging white sheets.' },
  { id: 'H10', name: 'plank-over-mara', mm: 22, pos: [0.0, 6.95, -6.2], target: [0.0, 6.35, -12.0],
    what: '3F SHRINE -> PLANK (N — s90/90-08..09, 381): candlelit shrine & open low hatch L, wet plank bridging lightwell ABOVE Mara\'s death spot!' },
  { id: 'H11', name: 'pipe-gallery-3f', mm: 22, pos: [3.2, 6.95, -5.2], target: [3.2, 6.65, -12.6],
    what: '3F PIPE GALLERY (N — s90/90-10, 382): rusty steam pipes & warm low paper lantern (1 rap = clear).' },
  { id: 'H12', name: 'ladder-carpark', mm: 18, pos: [12.8, 10.6, 8.8], target: [11.8, 6.8, -14.0],
    what: 'REAR LADDER & CARPARK (N canyon — s91, s92/135): iron fire ladder L down to s70 back door/dumpster & carpark, roaring lit train R.' },
];

const SOUTH_WALL_CAMS = new Set(['H1', 'H3', 'H4', 'H5', 'H6', 'H7', 'H8', 'H9', 'H10', 'H11', 'H12']);

const STILLS = [
  ...CAMS.map((c, i) => ({
    cam: c, name: `${c.id}-${c.name}-esc`,
    mode: (i === 3 || i === 4) ? 'alarm' : (i === 5 ? 'relit' : 'blackout'),
    kind: (i === 3 || i === 4) ? 's70' : (i === 5 ? 's71' : 'escape'),
    shutterClosed: i !== 1, trainZ: -8.0,
  })),
  ...CAMS.map((c, i) => ({
    cam: c, name: `${c.id}-${c.name}-lit`,
    mode: i === 11 ? 'relit' : 'alarm',
    kind: 'escape',
    shutterClosed: i === 11, trainZ: i === 11 ? 95.0 : -16.0, trainVisible: i !== 11,
  })),
];

function applyVis({ floor = 0, showSouth = false, showCrown = true, showViaduct = true, showFar = true } = {}) {
  for (let k = 1; k <= 4; k++) floorGrps[k].visible = floor === 0 || floor === k;
  for (let k = 2; k <= 4; k++) floorSlabs[k].visible = floor === 0 || floor === k;
  southWildGrp.visible = showSouth && floor === 0;
  crownGrp.visible = showCrown && (floor === 0 || floor === 4);
  viaductGrp.visible = showViaduct;
  farGrp.visible = showFar && floor === 0;
  stairGrp.visible = floor === 0 || floor >= 1;
}

const SHOTS = [
  { id: 's70-carpark', cam: 'H4', kind: 's70', t: 0, title: 's70-carpark (H4 / Cam A): Back door & dumpster L, viaduct & sodium lamp R, angled grey sedan 20 m ahead' },
  { id: 's70-ambush', cam: 'H5', kind: 's70', t: 0, title: 's70-ambush (H5 / Cam B): Pillars & shooter muzzle flashes L, sedan fg, Hive wall & lit back door R' },
  { id: 's71-mara', cam: 'H6', kind: 's71', t: 0, title: 's71-mara (H6): Mara dies on 1F east wall under open lightwell; 1F radio repairman w/ torch, Kaneko, father R' },
  { id: 's85-alley', cam: 'H1', kind: 'escape', t: 0.16, title: 's85/s88 (H1): Same 1F passage in blackout — 4 full-balaclava men advance north w/ flashlights' },
  { id: 's86-kaneko', cam: 'H2', kind: 'escape', t: 0.025, title: 's86-kaneko (H2): 1F straight counter, 6 stools, rusty alarm pipe L (runs to 1F radio shop), NE noren R' },
  { id: 's87-switch', cam: 'H3', kind: 'escape', t: 0.075, title: 's87-switch (H3): 1F radio shop — open door to wet 1F passage L, radios C, main breaker switch R' },
  { id: 's90-plank', cam: 'H10', kind: 'escape', t: 0.725, title: 's90-plank (H10): 3F shrine candle & open low hatch L -> wet plank directly ABOVE Mara\'s death spot!' },
  { id: 's91-ladder', cam: 'H12', kind: 'escape', t: 0.92, title: 's91-ladder (H12): Iron fire ladder L down into the EXACT s67/s70 carpark/service road under roaring train R' },
];

const BLOCKS = [
  { id: '1-s70-carpark', title: '1. s67/s70 Carpark ambush (service road)', crop: [0, 25, -52, -6], floor: 1, kind: 's70', t: 0,
    note: 'Matches hive-service-road-plan.jpg: back door, dumpster N, halfway 10 m, angled sedan 20 m, shooter, 8:52.' },
  { id: '2-s71-mara', title: '2. s71 Where Mara dies (1F same floor!)', crop: [-7.5, 11.5, -17.5, 1.5], floor: 1, kind: 's71', t: 0,
    note: 'Bolted back door E -> Mara on 1F lightwell wall; 1F radio shop, Kaneko & father w/ bat right around her.' },
  { id: '3-s85-88-1f', title: '3. s85-s88 Raid & 1F blackout bypass', crop: [-7.5, 11.5, -17.5, 4.5], floor: 1, kind: 'escape', t: 0.14,
    note: '4 men enter S; 1F repairman pulls switch; Vera & Jack slip rear bypass past Mara\'s spot to dentist stairs.' },
  { id: '4-s90-2f', title: '4. s90 2F West Tower sweep (N -> S)', crop: [-14.2, 2.5, -18.5, 0.8], floor: 2, kind: 'escape', t: 0.40,
    note: 'Stair landing -> Old woman (90-01) -> Candlelit kitchen (90-02) -> Dentist (90-03) -> west wooden stair.' },
  { id: '5-s90-3f', title: '5. s90 3F sweep & plank over Mara', crop: [-13.0, 9.2, -14.5, 0.8], floor: 3, kind: 'escape', t: 0.725,
    note: 'Violin -> Wardrobe -> Barber -> Laundry -> Shrine hatch -> Plank above Mara\'s spot -> Pipe gallery.' },
  { id: '6-s91-exit', title: '6. s91-s92 Ladder exit into carpark', crop: [4.5, 22.0, -24.0, 2.0], floor: 1, kind: 'escape', t: 0.99,
    note: 'Down east iron ladder (z=-6) onto the same s67/s70 service road 5.6 m south of the bolted back door.' },
];

const OVERS = [
  { pos: [-5, 25, 21], target: [10.5, 0.5, -20], mm: 20, floor: 1, kind: 's70', t: 0, mode: 'alarm' },
  { pos: [12.4, 11.6, 18.0], target: [3.5, 5.2, -9.0], mm: 22, floor: 0, kind: 'escape', t: 0.92, mode: 'blackout' },
  { pos: [12.0, 4.2, 18.0], target: [1.0, 7.6, -10.0], mm: 24, floor: 0, kind: 'escape', t: 0.99, mode: 'relit', showSouth: true },
];

// ---------------------------------------------------------------- projection & GB harness
function proj(v3, c) {
  const p = new THREE.Vector3(v3[0], v3[1] || 0, v3[2] || 0).project(c);
  return [(p.x * 0.5 + 0.5) * W, (-p.y * 0.5 + 0.5) * H];
}
function aimOrthoPlan(x0, x1, z0, z1) {
  const cx = (x0 + x1) / 2, cz = (z0 + z1) / 2, pw = x1 - x0, ph = z1 - z0, a = W / H;
  let hw = pw / 2, hh = ph / 2;
  if (a > pw / ph) hw = hh * a; else hh = hw / a;
  ortho.left = -hw; ortho.right = hw; ortho.top = hh; ortho.bottom = -hh;
  ortho.position.set(cx, 72, cz); ortho.up.set(0, 0, -1); ortho.lookAt(cx, 0, cz); ortho.updateProjectionMatrix();
}
function aimOrthoSection(x0, x1, y0, y1) {
  const cx = (x0 + x1) / 2, cy = (y0 + y1) / 2, pw = x1 - x0, ph = y1 - y0, a = W / H;
  let hw = pw / 2, hh = ph / 2;
  if (a > pw / ph) hw = hh * a; else hh = hw / a;
  ortho.left = -hw; ortho.right = hw; ortho.top = hh; ortho.bottom = -hh;
  ortho.position.set(cx, cy, 48); ortho.up.set(0, 1, 0); ortho.lookAt(cx, cy, -10); ortho.updateProjectionMatrix();
}

const ANCHORS = {
  kaneko: [3.55, 0.5, -1.6], store: [7.1, 0.5, -1.8], radio: [4.1, 0.5, -7.7], bypass: [7.55, 0.5, -7.2],
  backDoor: [8.45, 0.5, Z_BACK_DOOR], maraDies: [0.9, 0.5, Z_BACK_DOOR], dumpster: [9.1, 0.5, -14.5],
  halfway: [10.8, 0.5, -21.6], sedan: [13.2, 0.5, Z_CAR], shooter: [17.3, 0.5, -21.0],
  garages: [4.9, 0.5, -32.0], clock852: [8.6, 0.5, -39.5], booth: [11.4, 0.5, -48.8],
  oldW1: [-4.2, 0.5, -2.7], fam1: [-4.2, 0.5, -8.8], dent1: [-4.2, 0.5, -14.5],
  stair: [0.0, 0.5, -16.0], passage: [0.0, 0.5, -4.5], men4: [0.0, 0.5, 3.2],
  ladder: [8.8, 0.5, Z_LADDER], viaduct: [19.8, 0.5, -10.0], carpark: [19.8, 0.5, -38.0],
  oldW2: [-4.2, 3.3, -15.0], kit2: [-4.2, 3.3, -9.0], dent2: [-4.2, 3.3, -3.0], wStair: [-12.8, 3.3, -2.5],
  violin3: [-9.5, 6.1, -2.1], ward3: [-6.8, 6.1, -2.2], barber3: [-4.0, 6.1, -2.1],
  laundry3: [-4.0, 6.1, -6.3], shrine3: [-4.0, 6.1, Z_PLANK], plank3: [0.0, 6.1, Z_PLANK],
  pipe3: [3.4, 6.1, -8.8], exit3: [7.0, 6.1, Z_LADDER],
  roof4: [4.8, 9.0, -7.2], crown4: [-6.8, 12.0, -9.0], catwalk4: [14.2, 10.4, -8.0],
};

let curShot = 'stills', lastMeta = null;

function renderFrame(f) {
  renderer.localClippingEnabled = false;
  if (curShot === 'plan') {
    if (f === 0) {
      // Master 1F + Full East Service Road / Under-Viaduct Carpark (north up!)
      hideAllCast(); carGrp.visible = true; scene.userData.muzzleFlash.visible = false; maraPropsGrp.visible = true;
      applyVis({ floor: 1, showSouth: false, showCrown: false, showViaduct: false, showFar: false });
      setLight('plan'); scene.userData.kanekoShutter.visible = false;
      aimOrthoPlan(-14.6, 25.4, -52.5, 7.5);
      renderer.render(scene, ortho);
      const pxPerM = Math.abs(proj([10, 0, 0], ortho)[0] - proj([0, 0, 0], ortho)[0]) / 10;
      lastMeta = {
        w: W, h: H, pxPerM, kind: 'master1f',
        anchors: Object.fromEntries(Object.entries(ANCHORS).map(([k, v]) => [k, proj(v, ortho)])),
        escape: ESCAPE_PTS.map((p) => ({ px: proj(p, ortho), y: p[1] })),
        mara: MARA_PTS.map((p) => proj(p, ortho)),
        masked: MASK_PTS.slice(0, 5).map((p) => proj(p, ortho)),
        pillars: [-50, -42, -34, -26, -18, -10, -2, 6].map((z) => [proj([VIA_X0 + 0.82, 0, z], ortho), proj([VIA_X1 - 0.82, 0, z], ortho)]),
        cams: CAMS.map((c) => ({ id: c.id, pos: proj(c.pos, ortho) })),
        bounds: { x0: proj([-13.8, 0, 0], ortho)[0], x1: proj([24.8, 0, 0], ortho)[0], y0: proj([0, 0, -51.5], ortho)[1], y1: proj([0, 0, 6.2], ortho)[1] },
        escapeMetres: Math.round(samplePath(ESCAPE_PTS, 1).total),
      };
    } else if (f >= 1 && f <= 4) {
      hideAllCast(); carGrp.visible = f === 1; maraPropsGrp.visible = f === 1;
      applyVis({ floor: f, showSouth: false, showCrown: f === 4, showViaduct: f === 4, showFar: false });
      setLight('plan'); scene.userData.kanekoShutter.visible = false;
      aimOrthoPlan(-14.6, 17.6, -20.5, 2.5);
      renderer.render(scene, ortho);
      lastMeta = {
        w: W, h: H, kind: 'floor', floor: f,
        anchors: Object.fromEntries(Object.entries(ANCHORS).map(([k, v]) => [k, proj(v, ortho)])),
        escape: ESCAPE_PTS.map((p) => ({ px: proj(p, ortho), y: p[1] })),
        mara: MARA_PTS.map((p) => proj(p, ortho)),
      };
    } else {
      // f === 5: North-facing vertical cross-section clipped cleanly at z = -7.0 (exposing Mara's lightwell, 1F radio shop, 3F plank & viaduct!)
      hideAllCast(); carGrp.visible = false;
      applyVis({ floor: 0, showSouth: false, showCrown: true, showViaduct: true, showFar: false });
      setLight('plan'); scene.userData.kanekoShutter.visible = false;
      scene.userData.trainGrp.visible = true;
      scene.userData.trainGrp.position.z = -9.2; // places car i=-1 front end-cap cleanly at z = -9.8 <= -9.6!
      renderer.localClippingEnabled = true;
      renderer.clippingPlanes = [new THREE.Plane(new THREE.Vector3(0, 0, -1), -9.6)]; // keeps z <= -9.6!
      aimOrthoSection(-15.0, 26.0, -1.2, 21.8);
      renderer.render(scene, ortho);
      renderer.clippingPlanes = []; renderer.localClippingEnabled = false;
      const pxPerM = Math.abs(proj([10, 0, 0], ortho)[0] - proj([0, 0, 0], ortho)[0]) / 10;
      lastMeta = {
        w: W, h: H, pxPerM, kind: 'section',
        anchors: Object.fromEntries(Object.entries(ANCHORS).map(([k, v]) => [k, proj(v, ortho)])),
        escape: ESCAPE_PTS.map((p) => proj(p, ortho)),
      };
    }
  } else if (curShot === 'block') {
    const b = BLOCKS[f % BLOCKS.length];
    applyVis({ floor: b.floor, showSouth: false, showCrown: false, showViaduct: false, showFar: false });
    setSceneMode(b.kind, b.t);
    setLight('plan');
    if (b.kind === 's70') scene.userData.muzzleFlash.visible = true;
    aimOrthoPlan(...b.crop);
    renderer.render(scene, ortho);
    lastMeta = {
      w: W, h: H, block: {
        id: b.id, title: b.title, note: b.note, floor: b.floor, kind: b.kind,
        escape: ESCAPE_PTS.map((p) => ({ px: proj(p, ortho), y: p[1] })),
        mara: MARA_PTS.map((p) => proj(p, ortho)),
        masked: MASK_PTS.slice(0, 5).map((p) => proj(p, ortho)),
        anchors: Object.fromEntries(Object.entries(ANCHORS).map(([k, v]) => [k, proj(v, ortho)])),
      },
    };
  } else if (curShot === 'over') {
    const ov = OVERS[f % OVERS.length];
    applyVis({ floor: ov.floor, showSouth: !!ov.showSouth, showCrown: ov.floor === 0, showViaduct: ov.floor === 0, showFar: true });
    setSceneMode(ov.kind, ov.t);
    setLight(ov.mode);
    scene.background.setHex(ov.mode === 'blackout' ? 0x0a131c : 0x0f1a24);
    scene.fog.color.copy(scene.background); scene.fog.density = 0.0028;
    hemi.intensity = Math.max(hemi.intensity, ov.mode === 'blackout' ? 1.55 : 2.15);
    key.intensity = Math.max(key.intensity, 1.05); fill.intensity = Math.max(fill.intensity, 0.85);
    aimCam(ov);
    renderer.render(scene, cam);
    lastMeta = { w: W, h: H, over: f };
  } else if (curShot === 'shots') {
    const s = SHOTS[f % SHOTS.length];
    const c = CAMS.find((x) => x.id === s.cam);
    applyVis({ floor: 0, showSouth: SOUTH_WALL_CAMS.has(s.cam), showCrown: true, showViaduct: true, showFar: true });
    setSceneMode(s.kind, s.t);
    if (s.cam === 'H2') { scene.userData.kanekoShutter.visible = false; CAST.jack.position.x = 2.05; }
    if (s.cam === 'H1') { hemi.intensity = Math.max(hemi.intensity, 1.38); fill.intensity = 0.62; }
    if (s.cam === 'H12' || s.cam === 'H7') { hemi.intensity = Math.max(hemi.intensity, 1.15); fill.intensity = 0.52; }
    aimCam(c);
    renderer.render(scene, cam);
    lastMeta = { w: W, h: H, name: s.id, title: s.title, cam: c.id };
  } else {
    const st = STILLS[f % STILLS.length];
    applyVis({ floor: 0, showSouth: SOUTH_WALL_CAMS.has(st.cam.id), showCrown: true, showViaduct: true, showFar: true });
    hideAllCast();
    carGrp.visible = st.kind === 's70'; scene.userData.muzzleFlash.visible = false; maraPropsGrp.visible = st.kind === 's71';
    scene.userData.backDoor.rotation.y = st.kind === 's71' ? 0.0 : -1.15;
    scene.userData.backDoor.position.set(st.kind === 's71' ? EA_X1 + 0.02 : EA_X1 + 0.42, Y1 + 1.06, st.kind === 's71' ? Z_BACK_DOOR : Z_BACK_DOOR - 0.54);
    setLight(st.mode);
    scene.userData.kanekoShutter.visible = st.cam.id === 'H2' ? false : st.shutterClosed;
    scene.userData.trainGrp.visible = st.trainVisible !== false;
    scene.userData.trainGrp.position.z = st.trainZ; trainL.position.z = st.trainZ;
    if (st.mode === 'blackout') { hemi.intensity = st.cam.id === 'H1' ? 1.28 : 1.05; fill.intensity = 0.50; }
    aimCam(st.cam);
    renderer.render(scene, cam);
    lastMeta = { w: W, h: H, cam: st.cam.id, name: st.name, mode: st.mode };
  }
  return renderer.domElement.toDataURL('image/png');
}

window.GB = {
  ready: true,
  setShot: (s) => { curShot = s; },
  frame: renderFrame,
  meta: () => lastMeta,
  info: () => ({ w: W, h: H, stills: STILLS.length, blocks: BLOCKS.length, shots: SHOTS.length, escapeMetres: Math.round(samplePath(ESCAPE_PTS, 1).total), cams: CAMS.map((c) => `${c.id} ${c.name}`) }),
  _viewer: {
    scene, renderer, cam, ortho, CAMS, OVERS, BLOCKS, SHOTS, ESCAPE_PTS, MARA_PTS, MASK_PTS, SOUTH_WALL_CAMS,
    setLight, setSceneMode, applyVis, aimCam, samplePath, lensFov, hideAllCast, hemi, key, fill, trainL,
  },
};
