// Grey-box set: Toto Shimbun Newsroom (東都新聞 編集局) — upper-floor NW corner, overcast Tokyo rain.
// Scenes: nw_s53a ("There was no car", beats nw_b906..924),
//         nw_s82  ("Start with my part", beats nw_b1369..1397),
//         nw_s82a ("The notebook photocopied", beats nw_b1398..1414).
// Units are metres. x = east, y = up, z = south (north is -z), matching lane.js, bar.js, office.js, s6.js, kaneko.js, hotel.js.
//
// SPATIAL RULES (reconciled from public/film/img/s82/new-empty-newsroom.jpg [hero master], s82/104, 108,
// new-jack-walks-in-1..4, 105, 106, 509, 510, 511, retakes/107-r1, s53a/297..299, 468, 469, s82a/300..302, 512..514):
//   1. UPPER-FLOOR NW CORNER LAYOUT (floor y = 0.00, suspended acoustic ceiling H = 2.90 m, ~5th/6th floor):
//      - BULLPEN (center-south): 8.80 x 9.60 m (x -4.40..+4.40, z -3.80..+5.80). Speckled grey-teal carpet tile,
//        3 lengthwise rows of twin-tube cool-white fluorescent strips (x = -2.65, 0.00, +2.65).
//      - HARADA'S GLASS OFFICE (north): full-width 8.80 x 3.60 m (x -4.40..+4.40, z -7.40..-3.80). Separated from
//        the bullpen by a 5-bay brushed-aluminum glass partition (z = -3.80) with semi-open horizontal venetian blinds
//        on bays 1, 2, 4, 5 and an open-blind center doorway bay 3 (D_OFFICE, x -0.58..+0.58, hinged E, swings IN north).
//      - EAST SERVICE CORRIDOR: 2.40 m wide (x +4.40..+6.80, z -7.40..+8.20), accessed via single glazed door D_EAST
//        (x +4.40, z -1.75..-0.80, swings E). North end has stairwell door leading to the safe downstairs (nw_b1407).
//      - SOUTH ENTRY / ELEVATOR LOBBY: 2.40 m deep (x -4.40..+6.80, z +5.80..+8.20), interior warm-fluorescent hall
//        with double elevator doors on z = +8.20. Double glass entry doors D_ENTRY (z +5.80, x -1.05..+1.05) separate
//        the lobby from the bullpen — NO rain glass on D_ENTRY (rejects new-jack-walks-in-1 street-rain reflection drift).
//        Crisp black vinyl lettering "東都新聞 / 編集局" sits on the west (left) door leaf.
//   2. EXTERIOR RAIN WINDOWS, 3 CEILING TVs & DESK ISLANDS:
//      - Exterior rain-streaked steel windows line the WEST wall (bullpen + Harada's office, x = -4.40) and the NORTH
//        wall behind Harada's desk (z = -7.40), with overcast grey Tokyo office slabs outside (~5th/6th floor).
//      - 3 evenly spaced ceiling-mounted TVs hang just south of Harada's glass wall (z = -3.42, y 2.12..2.66),
//        facing SOUTH toward the bullpen: WEST = NEWS anchor, CENTER = WEATHER Japan map, EAST = BASEBALL game.
//        (Reverses from Harada's office show TV backs, never impossible mirrored screens facing north.)
//      - Dead-straight 1.56 m central aisle (x -0.78..+0.78) from D_ENTRY to D_OFFICE.
//      - 14 steel desks (1.20 x 0.70 m, H 0.74 m) in 4 classic Japanese shima (back-to-back) pods:
//        POD NW (4), POD NE (4 — inner-north = Kondo's empty desk), POD SW (4), POD SE (2, aisle-side only).
//   3. SE COPY STATION & EAST-EDGE SIGHTLINE (nw_s82a):
//      - Stopping POD SE at x = +2.02 leaves a generous 1.55 m walkway along the glazed east corridor partition
//        in front of the floor-standing Ricoh-style photocopier (x +3.96, z +3.00, facing W, animated scanner lid,
//        glowing scan bar, cork noticeboard behind, paper cabinet beside).
//      - From the SE edge (V10), Vera & Harada have a direct sightline NNW across the bullpen through Harada's
//        glass wall to Jack seated inside the office (locks s82a/300 & 512), while V1 (new-empty-newsroom.jpg)
//        stays completely symmetric and crops the copier outside its right frame edge.
//   4. HARADA'S DESK & THE 180-DEGREE LINE (x = 0):
//      - Harada's steel executive desk sits centered at (0.00, -5.60), E-W axis (1.68 x 0.84 m). Harada sits north
//        (0.00, -6.32) facing SOUTH through D_OFFICE; visitor (Vera s53a / Jack s82) sits south (+0.16, -4.62)
//        facing NORTH. Black nameplate "編集局長" faces south; framed photo of Kondo, cassette player (s82),
//        Kondo's card (s53a), phone & pen cup sit on top.
//      - All office coverage cameras (V7 two-shot, V8 OTS Harada, V9 OTS Visitor) stay EAST of the x = 0 line:
//        visitor is ALWAYS screen LEFT (with glass wall/bullpen/TVs behind in V9), Harada is ALWAYS screen RIGHT
//        (with north rain-blinds window behind in V8; west window behind both in profile V7).
//
// Jobs (window.GB.setShot):
//   'stills' — 24 frames: V1-V12 in overcast day (0..11), V1-V12 in after-hours night (12..23).
//   'plan'   — top-down orthographic plan, north UP (Harada top, bullpen center, lobby bottom, east corridor right).
//              No baked text labels; toto-sheets.py draws all labels, camera cones, compass, scale bar and rules.
//   'block'  — frame i renders BLOCKS[i], top-down, with cast posed and paths/notes in GB.meta().
//   'over'   — 3D dollhouse cutaways: 0 = south overcast day, 1 = south night, 2 = reverse north day.
//   'shots'  — frame i renders SHOTS[i]: 8 staged verification frames with faceless scale mannequins.
// Figures have no noses or eyes (the user: "we don't need noses and such fine details").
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
scene.background = new THREE.Color(0x0b1014);

const mats = {};
const mat = (c, opts = {}) => {
  const k = c + JSON.stringify(opts);
  return mats[k] || (mats[k] = new THREE.MeshLambertMaterial({ color: c, ...opts }));
};
const glow = (c, opts = {}) => new THREE.MeshBasicMaterial({ color: c, ...opts });

function box(w, h, d, x, y, z, m, { cast = false, receive = true, parent = scene } = {}) {
  const b = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), typeof m === 'number' ? mat(m) : m);
  b.position.set(x, y, z);
  b.castShadow = cast; b.receiveShadow = receive;
  parent.add(b);
  return b;
}
function slab(x0, x1, y0, y1, z0, z1, m, o = {}) {
  return box(Math.abs(x1 - x0), Math.abs(y1 - y0), Math.abs(z1 - z0), (x0 + x1) / 2, (y0 + y1) / 2, (z0 + z1) / 2, m, o);
}
function cyl(rt, rb, h, x, y, z, m, { cast = true, receive = true, seg = 14, parent = scene } = {}) {
  const c = new THREE.Mesh(new THREE.CylinderGeometry(rt, rb, h, seg), typeof m === 'number' ? mat(m) : m);
  c.position.set(x, y, z);
  c.castShadow = cast; c.receiveShadow = receive;
  parent.add(c);
  return c;
}
function plane(w, h, m, x, y, z, rx = 0, ry = 0, parent = scene) {
  const p = new THREE.Mesh(new THREE.PlaneGeometry(w, h), typeof m === 'number' ? mat(m, { side: THREE.DoubleSide }) : m);
  p.position.set(x, y, z); p.rotation.set(rx, ry, 0);
  parent.add(p); return p;
}
function canvasTex(w, h, draw, repeat = null) {
  const c = document.createElement('canvas'); c.width = w; c.height = h;
  draw(c.getContext('2d'), w, h);
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace;
  if (repeat) { t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(...repeat); }
  return t;
}
let seed = 82;
const rnd = () => ((seed = (seed * 16807) % 2147483647) / 2147483647);

// ---------------------------------------------------------------- dimensions (metres)
const EWT = 0.28;                                // exterior concrete wall thickness
const IWT = 0.14;                                // interior partition thickness
const CH = 2.90;                                 // suspended acoustic ceiling height
const X0 = -4.40, X1 = 4.40;                     // bullpen & office width = 8.80 m
const BZ0 = -3.80, BZ1 = 5.80;                   // bullpen depth = 9.60 m
const HZ0 = -7.40, HZ1 = BZ0;                    // Harada's glass office depth = 3.60 m
const CX0 = X1, CX1 = 6.80;                      // east service corridor width = 2.40 m
const LZ0 = BZ1, LZ1 = 8.20;                     // south elevator lobby depth = 2.40 m

// Key openings
const D_OFFICE = { x0: -0.58, x1: 0.58, h: 2.24 };          // single glass door, hinged E (+0.58), swings IN north
const D_ENTRY = { x0: -1.05, x1: 1.05, h: 2.24 };           // double glass entry doors, swings IN north
const D_EAST = { z0: -1.75, z1: -0.80, h: 2.18 };           // single glazed corridor door, hinged N, swings E
const D_STAIRS = { x0: 5.05, x1: 6.15, h: 2.16 };           // north stairwell/safe door
const ELEV = { x0: -0.82, x1: 0.82, h: 2.18 };              // south lobby elevator double doors
const GLASS_BAYS = [-4.05, -2.45, -0.85, 0.85, 2.45, 4.05]; // 5 aluminum-framed glass bays on z = -3.80
const TV_X = [-2.65, 0.00, 2.65];
const TV_Z = -3.42;
const TV_Y = 2.40;
const HDESK = { x: 0.00, z: -5.60, w: 1.68, d: 0.84, h: 0.74 };
const COPIER = { x: 3.96, z: 3.00, w: 0.78, d: 1.12, h: 0.98 }; // faces west (-x)

// Visibility / wild-wall cutaway groups
const roof = new THREE.Group(); scene.add(roof);
const southWall = new THREE.Group(); scene.add(southWall);
const northWall = new THREE.Group(); scene.add(northWall);
const westWall = new THREE.Group(); scene.add(westWall);
const eastWall = new THREE.Group(); scene.add(eastWall);
const extCtx = new THREE.Group(); scene.add(extCtx);

// ---------------------------------------------------------------- procedural vector kanji (no CJK font required)
const KANJI = {
  '東': [[[0.18,0.16],[0.82,0.16]], [[0.20,0.30],[0.80,0.30],[0.80,0.58],[0.20,0.58],[0.20,0.30]], [[0.22,0.44],[0.78,0.44]], [[0.50,0.06],[0.50,0.94]], [[0.50,0.58],[0.12,0.90]], [[0.50,0.58],[0.88,0.90]]],
  '都': [[[0.16,0.22],[0.52,0.22]], [[0.34,0.08],[0.34,0.38]], [[0.10,0.38],[0.58,0.38]], [[0.56,0.16],[0.10,0.62]], [[0.22,0.52],[0.52,0.52],[0.52,0.90],[0.22,0.90],[0.22,0.52]], [[0.24,0.70],[0.50,0.70]], [[0.66,0.16],[0.88,0.16],[0.76,0.42],[0.89,0.60],[0.80,0.76],[0.70,0.72]], [[0.66,0.16],[0.66,0.94]]],
  '新': [[[0.29,0.07],[0.29,0.19]], [[0.12,0.20],[0.46,0.20]], [[0.18,0.22],[0.23,0.40]], [[0.40,0.22],[0.35,0.40]], [[0.10,0.42],[0.48,0.42]], [[0.12,0.60],[0.46,0.60]], [[0.29,0.42],[0.29,0.93]], [[0.29,0.60],[0.12,0.85]], [[0.29,0.60],[0.44,0.79]], [[0.84,0.10],[0.58,0.20]], [[0.58,0.20],[0.58,0.58],[0.50,0.90]], [[0.58,0.42],[0.90,0.42]], [[0.76,0.42],[0.76,0.94]]],
  '聞': [[[0.12,0.10],[0.12,0.93]], [[0.12,0.10],[0.42,0.10],[0.42,0.38],[0.12,0.38]], [[0.12,0.24],[0.42,0.24]], [[0.88,0.10],[0.88,0.93],[0.78,0.93]], [[0.58,0.10],[0.88,0.10],[0.88,0.38],[0.58,0.38],[0.58,0.10]], [[0.58,0.24],[0.88,0.24]], [[0.26,0.48],[0.74,0.48]], [[0.34,0.48],[0.34,0.78]], [[0.66,0.48],[0.66,0.90]], [[0.34,0.58],[0.66,0.58]], [[0.34,0.68],[0.66,0.68]], [[0.24,0.80],[0.72,0.76]]],
  '編': [[[0.26,0.10],[0.14,0.32],[0.32,0.32]], [[0.34,0.22],[0.14,0.50],[0.34,0.48]], [[0.32,0.42],[0.38,0.54]], [[0.24,0.50],[0.24,0.92]], [[0.14,0.62],[0.10,0.84]], [[0.34,0.62],[0.38,0.80]], [[0.46,0.12],[0.88,0.12]], [[0.48,0.24],[0.86,0.24],[0.86,0.40],[0.48,0.40]], [[0.48,0.24],[0.48,0.58],[0.40,0.88]], [[0.50,0.52],[0.88,0.52],[0.88,0.92],[0.80,0.92]], [[0.50,0.52],[0.50,0.92]], [[0.50,0.70],[0.88,0.70]], [[0.62,0.52],[0.62,0.90]], [[0.75,0.52],[0.75,0.90]]],
  '集': [[[0.34,0.06],[0.16,0.32]], [[0.26,0.20],[0.26,0.56]], [[0.58,0.07],[0.52,0.18]], [[0.26,0.18],[0.82,0.18]], [[0.54,0.18],[0.54,0.52]], [[0.26,0.30],[0.78,0.30]], [[0.26,0.41],[0.78,0.41]], [[0.26,0.52],[0.84,0.52]], [[0.14,0.68],[0.86,0.68]], [[0.50,0.58],[0.50,0.94]], [[0.50,0.68],[0.14,0.90]], [[0.50,0.68],[0.86,0.90]]],
  '局': [[[0.18,0.12],[0.82,0.12],[0.82,0.28],[0.18,0.28]], [[0.18,0.12],[0.18,0.58],[0.08,0.90]], [[0.18,0.44],[0.86,0.44],[0.82,0.88],[0.68,0.88]], [[0.32,0.56],[0.64,0.56],[0.64,0.78],[0.32,0.78],[0.32,0.56]]],
  '長': [[[0.28,0.12],[0.78,0.12]], [[0.28,0.12],[0.28,0.56]], [[0.28,0.26],[0.74,0.26]], [[0.28,0.40],[0.74,0.40]], [[0.10,0.56],[0.90,0.56]], [[0.26,0.56],[0.26,0.90],[0.50,0.80]], [[0.78,0.58],[0.56,0.72]], [[0.44,0.56],[0.86,0.92]]],
};
function drawKanjiString(g, text, cx, cy, size, gap, color, lineW) {
  g.save();
  g.strokeStyle = color;
  g.lineWidth = lineW;
  g.lineCap = 'round';
  g.lineJoin = 'round';
  const total = text.length * size + (text.length - 1) * gap;
  let x0 = cx - total / 2;
  const y0 = cy - size / 2;
  for (const ch of text) {
    const strokes = KANJI[ch];
    if (strokes) {
      for (const pts of strokes) {
        g.beginPath();
        pts.forEach(([px, py], i) => {
          const x = x0 + px * size, y = y0 + py * size;
          if (i === 0) g.moveTo(x, y); else g.lineTo(x, y);
        });
        g.stroke();
      }
    }
    x0 += size + gap;
  }
  g.restore();
}

// ---------------------------------------------------------------- procedural textures
// 1. Muted blue-grey speckled office carpet tile
const carpetTex = canvasTex(512, 512, (g, w, h) => {
  g.fillStyle = '#536062'; g.fillRect(0, 0, w, h);
  const ts = 128;
  for (let ty = 0; ty < h; ty += ts) {
    for (let tx = 0; tx < w; tx += ts) {
      const d = ((tx / ts + ty / ts) % 2 === 0) ? 4 : -4;
      g.fillStyle = `rgb(${83 + d},${96 + d},${98 + d})`;
      g.fillRect(tx, ty, ts, ts);
      g.strokeStyle = 'rgba(42,50,52,0.28)'; g.lineWidth = 1;
      g.strokeRect(tx + 0.5, ty + 0.5, ts - 1, ts - 1);
    }
  }
  for (let i = 0; i < 1600; i++) {
    const v = 64 + Math.floor(rnd() * 44);
    g.fillStyle = `rgba(${v},${v + 10},${v + 11},0.22)`;
    g.fillRect(rnd() * w, rnd() * h, 2 + rnd() * 3, 2);
  }
}, [7, 8]);

// 2. Corridor / lobby speckled light terrazzo linoleum
const lobbyFloorTex = canvasTex(256, 256, (g, w, h) => {
  g.fillStyle = '#7c837e'; g.fillRect(0, 0, w, h);
  const s = 64;
  for (let y = 0; y < h; y += s) {
    for (let x = 0; x < w; x += s) {
      const d = (rnd() - 0.5) * 10;
      g.fillStyle = `rgb(${124 + d},${131 + d},${126 + d})`;
      g.fillRect(x, y, s, s);
      g.strokeStyle = 'rgba(72,78,74,0.3)'; g.strokeRect(x + 0.5, y + 0.5, s - 1, s - 1);
    }
  }
  for (let i = 0; i < 600; i++) {
    const v = 90 + Math.floor(rnd() * 75);
    g.fillStyle = `rgba(${v},${v},${v - 2},0.25)`;
    g.fillRect(rnd() * w, rnd() * h, 2, 2);
  }
}, [6, 8]);

// 3. Suspended acoustic ceiling tile grid
const ceilingTex = canvasTex(256, 256, (g, w, h) => {
  g.fillStyle = '#8b9490'; g.fillRect(0, 0, w, h);
  for (let i = 0; i < 900; i++) {
    g.fillStyle = 'rgba(58,64,62,0.22)';
    g.fillRect(rnd() * w, rnd() * h, 1.5, 1.5);
  }
  g.strokeStyle = 'rgba(64,70,68,0.45)'; g.lineWidth = 2;
  for (let x = 0; x <= w; x += 64) { g.beginPath(); g.moveTo(x, 0); g.lineTo(x, h); g.stroke(); }
  for (let y = 0; y <= h; y += 64) { g.beginPath(); g.moveTo(0, y); g.lineTo(w, y); g.stroke(); }
}, [8, 12]);

// 4. Translucent horizontal silver venetian blinds
const blindTex = canvasTex(128, 256, (g, w, h) => {
  g.clearRect(0, 0, w, h);
  for (let y = 0; y < h; y += 7) {
    g.fillStyle = 'rgba(176,186,182,0.68)';
    g.fillRect(0, y, w, 3.2);
    g.fillStyle = 'rgba(68,78,76,0.42)';
    g.fillRect(0, y + 3.2, w, 1.0);
  }
  g.strokeStyle = 'rgba(92,102,98,0.35)'; g.lineWidth = 1.5;
  for (const x of [24, 64, 104]) { g.beginPath(); g.moveTo(x, 0); g.lineTo(x, h); g.stroke(); }
}, [1, 2]);
const blindMat = new THREE.MeshBasicMaterial({ map: blindTex, transparent: true, side: THREE.DoubleSide, depthWrite: false });

// 5. Dense translucent blinds for bright north windows behind Harada
const northBlindTex = canvasTex(128, 256, (g, w, h) => {
  g.fillStyle = 'rgba(196,210,208,0.78)'; g.fillRect(0, 0, w, h);
  for (let y = 0; y < h; y += 6) {
    g.fillStyle = 'rgba(116,132,130,0.42)'; g.fillRect(0, y, w, 2.2);
    g.fillStyle = 'rgba(222,234,232,0.55)'; g.fillRect(0, y + 2.2, w, 1.8);
  }
}, [2, 2]);

// 6. Rain-streaked window glass (translucent droplets + streaks)
const rainGlassTex = canvasTex(256, 512, (g, w, h) => {
  g.fillStyle = 'rgba(148,176,180,0.16)'; g.fillRect(0, 0, w, h);
  for (let i = 0; i < 160; i++) {
    const x = rnd() * w, y = rnd() * h, len = 18 + rnd() * 90;
    g.strokeStyle = `rgba(218,236,238,${0.12 + rnd() * 0.22})`;
    g.lineWidth = 0.8 + rnd() * 1.4;
    g.beginPath(); g.moveTo(x, y); g.lineTo(x - 1.5, y + len); g.stroke();
  }
  for (let i = 0; i < 240; i++) {
    g.fillStyle = `rgba(226,240,242,${0.14 + rnd() * 0.26})`;
    g.beginPath(); g.arc(rnd() * w, rnd() * h, 0.8 + rnd() * 2.2, 0, 7); g.fill();
  }
}, [2, 1]);
const rainGlassMat = new THREE.MeshBasicMaterial({ map: rainGlassTex, transparent: true, side: THREE.DoubleSide, depthWrite: false });
const clearGlassMat = new THREE.MeshBasicMaterial({ color: 0xaec4c4, transparent: true, opacity: 0.16, side: THREE.DoubleSide, depthWrite: false });

// 7. Entry door lettering "東都新聞 / 編集局" on clear glass
const entryDoorTex = canvasTex(512, 1024, (g, w, h) => {
  g.fillStyle = 'rgba(168,192,190,0.20)'; g.fillRect(0, 0, w, h);
  // subtle vertical reflection highlight
  const gr = g.createLinearGradient(0, 0, w, h * 0.6);
  gr.addColorStop(0, 'rgba(224,238,236,0.18)');
  gr.addColorStop(0.5, 'rgba(160,180,178,0.04)');
  gr.addColorStop(1, 'rgba(210,228,226,0.14)');
  g.fillStyle = gr; g.fillRect(0, 0, w, h);
  // Subtle crisp outline halo for readability against dark newsroom
  drawKanjiString(g, '東都新聞', w * 0.50, h * 0.28, 92, 16, 'rgba(218,228,226,0.35)', 12);
  drawKanjiString(g, '東都新聞', w * 0.50, h * 0.28, 92, 16, '#141a1c', 7.5);
  drawKanjiString(g, '編集局', w * 0.50, h * 0.37, 50, 12, 'rgba(218,228,226,0.32)', 8);
  drawKanjiString(g, '編集局', w * 0.50, h * 0.37, 50, 12, '#1a2224', 5.0);
});
const entryDoorGlassMat = new THREE.MeshBasicMaterial({ map: entryDoorTex, transparent: true, side: THREE.DoubleSide, depthWrite: false });

// 8. Harada's desk nameplate "編集局長"
const nameplateTex = canvasTex(512, 128, (g, w, h) => {
  g.fillStyle = '#181c1e'; g.fillRect(0, 0, w, h);
  g.strokeStyle = '#9aa4a0'; g.lineWidth = 5; g.strokeRect(4, 4, w - 8, h - 8);
  drawKanjiString(g, '編集局長', w * 0.50, h * 0.52, 72, 22, '#e6ece8', 6.5);
});

// 9. Three TV screens (News / Weather / Baseball)
const tvNewsTex = canvasTex(320, 200, (g, w, h) => {
  const bg = g.createLinearGradient(0, 0, 0, h);
  bg.addColorStop(0, '#164b8a'); bg.addColorStop(1, '#0d2b52');
  g.fillStyle = bg; g.fillRect(0, 0, w, h);
  // studio graphic stripe
  g.fillStyle = 'rgba(110,185,255,0.22)'; g.fillRect(0, 40, w, 58);
  g.fillStyle = 'rgba(220,240,255,0.25)'; g.fillRect(20, 22, 68, 12);
  // anchor silhouette (suit + shirt + head)
  g.fillStyle = '#171d28'; g.beginPath(); g.ellipse(w / 2, h - 18, 48, 52, 0, 0, 7); g.fill();
  g.fillStyle = '#e8edf2'; g.beginPath(); g.moveTo(w / 2 - 14, h - 62); g.lineTo(w / 2 + 14, h - 62); g.lineTo(w / 2, h - 22); g.fill();
  g.fillStyle = '#3c5882'; g.fillRect(w / 2 - 4, h - 54, 8, 32);
  g.fillStyle = '#d4b39c'; g.beginPath(); g.ellipse(w / 2, 86, 20, 25, 0, 0, 7); g.fill();
  g.fillStyle = '#1a1c20'; g.beginPath(); g.arc(w / 2, 77, 21, Math.PI, 0); g.fill();
  // lower-third ticker
  g.fillStyle = '#c8d6e4'; g.fillRect(14, h - 32, w - 28, 18);
  g.fillStyle = '#1c3e6e'; g.fillRect(22, h - 26, w - 80, 6);
  g.fillStyle = '#b42c2c'; g.fillRect(w - 58, 14, 42, 14);
});

const tvWeatherTex = canvasTex(320, 200, (g, w, h) => {
  g.fillStyle = '#0f3d7a'; g.fillRect(0, 0, w, h);
  // green-yellow Japan archipelago shape
  const islands = [
    [[210, 22], [238, 18], [248, 44], [220, 56], [202, 42]],
    [[192, 62], [218, 66], [214, 110], [176, 134], [122, 142], [108, 126], [156, 112], [186, 86]],
    [[118, 148], [148, 144], [150, 160], [122, 162]],
    [[78, 142], [104, 142], [96, 178], [76, 170]],
  ];
  g.fillStyle = '#5eb858';
  for (const poly of islands) {
    g.beginPath(); poly.forEach(([x, y], i) => i ? g.lineTo(x, y) : g.moveTo(x, y)); g.closePath(); g.fill();
  }
  // rain radar clouds
  for (const [cx, cy, rx, ry, col] of [
    [136, 122, 54, 24, 'rgba(92,226,214,0.48)'],
    [172, 108, 46, 20, 'rgba(138,242,102,0.52)'],
    [156, 120, 24, 12, 'rgba(246,214,68,0.56)'],
  ]) {
    g.fillStyle = col; g.beginPath(); g.ellipse(cx, cy, rx, ry, -0.35, 0, 7); g.fill();
  }
  // forecast card
  g.fillStyle = 'rgba(12,30,62,0.82)'; g.fillRect(236, 62, 72, 112);
  g.fillStyle = '#d4e8ff'; g.fillRect(244, 72, 54, 8);
  for (let i = 0; i < 4; i++) {
    g.fillStyle = i % 2 ? '#8ed4ff' : '#e8f2ff';
    g.fillRect(246, 94 + i * 18, 28, 7);
    g.fillStyle = '#ffd26a'; g.fillRect(280, 94 + i * 18, 18, 7);
  }
});

const tvBaseballTex = canvasTex(320, 200, (g, w, h) => {
  // stadium stands
  g.fillStyle = '#1f2b38'; g.fillRect(0, 0, w, 62);
  g.fillStyle = '#2e5d3a'; g.fillRect(0, 44, w, 20);
  // green turf + dirt mound/infield
  g.fillStyle = '#48884c'; g.fillRect(0, 62, w, h - 62);
  g.fillStyle = '#8b7358'; g.beginPath(); g.ellipse(w * 0.56, 132, 126, 48, -0.1, 0, 7); g.fill();
  g.fillStyle = '#4f9152'; g.beginPath(); g.ellipse(w * 0.52, 126, 68, 26, -0.1, 0, 7); g.fill();
  // white base lines
  g.strokeStyle = 'rgba(240,244,240,0.65)'; g.lineWidth = 2;
  g.beginPath(); g.moveTo(40, 180); g.lineTo(290, 96); g.stroke();
  // batter & pitcher figures
  g.fillStyle = '#f0f2f0'; g.fillRect(98, 92, 14, 34); g.fillRect(198, 102, 12, 26);
  g.fillStyle = '#1e2636'; g.beginPath(); g.arc(105, 88, 6, 0, 7); g.fill();
  // scoreboard overlay
  g.fillStyle = 'rgba(14,20,28,0.88)'; g.fillRect(14, h - 38, 118, 24);
  g.fillStyle = '#f0a22e'; g.fillRect(22, h - 31, 34, 10);
  g.fillStyle = '#ffffff'; g.font = 'bold 14px monospace'; g.fillText('2 - 1', 70, h - 21);
});

// 10. Kondo's framed laughing portrait
const kondoPhotoTex = canvasTex(192, 240, (g, w, h) => {
  const bg = g.createLinearGradient(0, 0, 0, h);
  bg.addColorStop(0, '#4f4a3c'); bg.addColorStop(1, '#262420');
  g.fillStyle = bg; g.fillRect(0, 0, w, h);
  // warm blurred party bokeh
  g.fillStyle = 'rgba(232,196,134,0.34)'; g.beginPath(); g.arc(146, 52, 18, 0, 7); g.fill();
  g.fillStyle = 'rgba(186,104,88,0.28)'; g.beginPath(); g.arc(42, 74, 14, 0, 7); g.fill();
  // dark jacket + light collared shirt
  g.fillStyle = '#252c34'; g.beginPath(); g.ellipse(w / 2, h - 10, 62, 68, 0, 0, 7); g.fill();
  g.fillStyle = '#b4b8b2'; g.beginPath(); g.moveTo(w / 2 - 22, h - 76); g.lineTo(w / 2 + 22, h - 76); g.lineTo(w / 2, h - 24); g.fill();
  // warm head + dark tousled hair + subtle round glasses hint (no fine facial features)
  g.fillStyle = '#c89e7e'; g.beginPath(); g.ellipse(w / 2, 114, 34, 42, 0, 0, 7); g.fill();
  g.fillStyle = '#222426'; g.beginPath(); g.ellipse(w / 2, 86, 38, 28, 0, Math.PI, 0); g.fill();
  g.strokeStyle = 'rgba(42,40,38,0.55)'; g.lineWidth = 2;
  g.beginPath(); g.arc(w / 2 - 13, 110, 10, 0, 7); g.arc(w / 2 + 13, 110, 10, 0, 7); g.stroke();
});

// 11. Newspaper page texture
const paperTex = canvasTex(256, 256, (g, w, h) => {
  g.fillStyle = '#c8c4b4'; g.fillRect(0, 0, w, h);
  g.fillStyle = '#383a38'; g.fillRect(16, 16, w - 32, 18);
  g.fillStyle = '#626662'; g.fillRect(16, 44, 96, 68);
  for (let y = 46; y < h - 14; y += 9) {
    const x0 = y < 120 ? 122 : 16;
    g.fillStyle = 'rgba(58,60,56,0.55)';
    g.fillRect(x0, y, w - x0 - 16 - (rnd() * 18), 4);
  }
});
const paperMat = new THREE.MeshLambertMaterial({ map: paperTex });

// 12. Cork noticeboard with pinned memos
const corkTex = canvasTex(512, 256, (g, w, h) => {
  g.fillStyle = '#8b6f4e'; g.fillRect(0, 0, w, h);
  for (let i = 0; i < 600; i++) {
    g.fillStyle = `rgba(62,46,28,${0.12 + rnd() * 0.16})`;
    g.fillRect(rnd() * w, rnd() * h, 3, 2);
  }
  const notes = [
    [22, 24, 96, 116, '#dad6c8'], [134, 18, 118, 86, '#cfd4cf'], [270, 28, 102, 128, '#e2decb'],
    [390, 22, 98, 96, '#d6d4cc'], [42, 148, 88, 82, '#e6dfa8'], [152, 122, 104, 104, '#dad8d0'],
    [388, 134, 96, 94, '#d0d6d2'],
  ];
  for (const [nx, ny, nw, nh, col] of notes) {
    g.fillStyle = col; g.fillRect(nx, ny, nw, nh);
    g.fillStyle = 'rgba(48,52,50,0.45)';
    for (let y = ny + 14; y < ny + nh - 10; y += 10) g.fillRect(nx + 10, y, nw - 22 - rnd() * 12, 3);
    g.fillStyle = '#b4342e'; g.beginPath(); g.arc(nx + nw / 2, ny + 6, 3.5, 0, 7); g.fill();
  }
});

// 13. Tokyo map / editorial wall sheet
const mapTex = canvasTex(320, 240, (g, w, h) => {
  g.fillStyle = '#c8cec4'; g.fillRect(0, 0, w, h);
  g.fillStyle = '#90a8ae'; g.fillRect(180, 140, 140, 100);
  g.strokeStyle = 'rgba(66,78,74,0.45)'; g.lineWidth = 2;
  for (let i = 0; i < 18; i++) {
    g.beginPath(); g.moveTo(rnd() * w, rnd() * h); g.lineTo(rnd() * w, rnd() * h); g.stroke();
  }
  g.strokeStyle = '#9c3a32'; g.lineWidth = 3;
  g.beginPath(); g.moveTo(40, 180); g.lineTo(135, 110); g.lineTo(240, 88); g.stroke();
});

// 14. Portable silver cassette player front
const cassetteTex = canvasTex(256, 160, (g, w, h) => {
  g.fillStyle = '#a2a6a0'; g.fillRect(0, 0, w, h);
  g.strokeStyle = '#484c48'; g.lineWidth = 6; g.strokeRect(3, 3, w - 6, h - 6);
  // cassette window
  g.fillStyle = '#181c1e'; g.fillRect(22, 34, 142, 92);
  g.fillStyle = '#383e40'; g.fillRect(36, 56, 114, 48);
  for (const rx of [68, 118]) {
    g.fillStyle = '#c8c6bc'; g.beginPath(); g.arc(rx, 80, 16, 0, 7); g.fill();
    g.fillStyle = '#181c1e'; g.beginPath(); g.arc(rx, 80, 6, 0, 7); g.fill();
  }
  // speaker grille
  g.fillStyle = '#242828';
  for (let y = 44; y < 126; y += 10) for (let x = 182; x < 236; x += 10) {
    g.beginPath(); g.arc(x, y, 2.8, 0, 7); g.fill();
  }
});

// 15. Computer monitor screen (muted word-processor / news wire)
const screenTex = canvasTex(192, 144, (g, w, h) => {
  g.fillStyle = '#5278a4'; g.fillRect(0, 0, w, h);
  g.fillStyle = '#d4e0ec'; g.fillRect(10, 18, w - 20, h - 28);
  g.fillStyle = '#324862'; g.fillRect(0, 0, w, 14);
  for (let y = 28; y < h - 18; y += 9) g.fillRect(18, y, w - 42 - rnd() * 26, 3.5);
});
const screenOnMat = new THREE.MeshBasicMaterial({ map: screenTex });
const screenOffMat = mat(0x161c1e);

// 16. Round analog office wall clock (10:15 / 14:20)
const clockTex = canvasTex(256, 256, (g, w, h) => {
  g.fillStyle = '#3c4240'; g.beginPath(); g.arc(128, 128, 126, 0, 7); g.fill();
  g.fillStyle = '#dde0d8'; g.beginPath(); g.arc(128, 128, 112, 0, 7); g.fill();
  g.strokeStyle = '#202424';
  for (let i = 0; i < 12; i++) {
    const a = i * Math.PI / 6;
    g.lineWidth = i % 3 === 0 ? 6 : 3;
    g.beginPath(); g.moveTo(128 + Math.cos(a) * 88, 128 + Math.sin(a) * 88);
    g.lineTo(128 + Math.cos(a) * 104, 128 + Math.sin(a) * 104); g.stroke();
  }
  // 2:10
  g.lineWidth = 7; g.beginPath(); g.moveTo(128, 128); g.lineTo(128 + Math.cos(-0.45) * 56, 128 + Math.sin(-0.45) * 56); g.stroke();
  g.lineWidth = 4.5; g.beginPath(); g.moveTo(128, 128); g.lineTo(128 + Math.cos(-1.05) * 84, 128 + Math.sin(-1.05) * 84); g.stroke();
});

// Shared architectural materials
const wallMat = mat(0x88948e);                   // institutional pale sage-grey plaster
const wallDarkMat = mat(0x6e7a74);
const alumMat = mat(0xa2aea8);                   // brushed aluminum / steel partition mullions
const winFrameMat = mat(0x3b4442);               // dark anodized steel exterior window frames
const steelDeskMat = mat(0x5b6764);              // Showa grey-green steel desks
const deskTopMat = mat(0x6b7773);
const cabinetMat = mat(0x727e7a);
const chairClothMat = mat(0x3a4d5c);             // dusty blue-grey swivel chairs
const beigePlasticMat = mat(0xb8b5a6);           // 90s beige CRT / phone / fax / copier
const copierMat = mat(0xa4a8a0);
const copierDarkMat = mat(0x6d736e);
const skirtMat = mat(0x363e3c);

// ---------------------------------------------------------------- floors & ceiling
slab(X0, X1, -0.06, 0.00, HZ0, BZ1, new THREE.MeshLambertMaterial({ map: carpetTex }));
slab(CX0, CX1, -0.06, 0.00, HZ0, LZ1, new THREE.MeshLambertMaterial({ map: lobbyFloorTex }));
slab(X0, CX0, -0.06, 0.00, LZ0, LZ1, new THREE.MeshLambertMaterial({ map: lobbyFloorTex }));

// Suspended acoustic ceiling + drop perimeter beams
const ceilMat = new THREE.MeshLambertMaterial({ map: ceilingTex });
slab(X0 - EWT, CX1 + IWT, CH, CH + 0.14, HZ0 - EWT, LZ1 + IWT, ceilMat, { parent: roof });
// Structural concrete drop beams along glass partition & window header
slab(X0, X1, CH - 0.18, CH, BZ0 - 0.10, BZ0 + 0.10, wallDarkMat, { parent: roof });
slab(X0, X0 + 0.18, CH - 0.22, CH, HZ0, BZ1, wallDarkMat, { parent: westWall });
slab(X0, X1, CH - 0.22, CH, HZ0, HZ0 + 0.18, wallDarkMat, { parent: northWall });

// Twin-tube fluorescent ceiling fixtures (3 rows in bullpen, 2 strips in office, corridor & lobby)
const fluorMeshes = [];
const fluorNightOff = [];
function addFluor(x, z, len = 1.24, rotY = 0, nightOff = false, parent = roof) {
  const g = new THREE.Group(); g.position.set(x, CH - 0.02, z); g.rotation.y = rotY;
  box(0.22, 0.04, len, 0, 0, 0, 0x525a58, { parent: g });
  for (const tx of [-0.048, 0.048]) {
    const m = glow(0xe8f6f2);
    box(0.032, 0.028, len - 0.06, tx, -0.025, 0, m, { parent: g });
    fluorMeshes.push(m);
    if (nightOff) fluorNightOff.push(m);
  }
  parent.add(g);
}
for (const rx of [-2.65, 0.00, 2.65]) {
  for (const rz of [-2.40, 0.05, 2.45, 4.70]) {
    addFluor(rx, rz, 1.24, 0, !(rx === 0 && rz === -2.40));
  }
}
for (const ox of [-2.55, 0.00, 2.55]) addFluor(ox, -5.55, 1.24, 0, ox !== 0);
for (const cz of [-5.2, -1.6, 2.0, 5.4]) addFluor(5.60, cz, 1.18, 0, cz !== 2.0);
for (const lx of [-2.0, 0.0, 2.0]) addFluor(lx, 7.00, 1.18, Math.PI / 2, false);

// ---------------------------------------------------------------- helper: exterior window band
const northBlindMeshes = [];
function buildWindowWall(axis, pos, s0, s1, y0, y1, bays, parent, { northBlinds = false } = {}) {
  const t = EWT;
  const isX = axis === 'x';
  const put = (a0, a1, b0, b1, c0, c1, m) => isX ? slab(c0, c1, b0, b1, a0, a1, m, { parent }) : slab(a0, a1, b0, b1, c0, c1, m, { parent });
  const c0 = pos - t, c1 = pos;
  // lower knee wall + header + skirting
  put(s0, s1, 0, y0, c0, c1, wallMat);
  put(s0, s1, 0, 0.10, c1 - 0.02, c1 + 0.02, skirtMat);
  put(s0, s1, y0 - 0.04, y0 + 0.01, c0, c1 + 0.06, 0x4c5452); // sill
  put(s0, s1, y1, CH, c0, c1, wallMat);
  // outer & interior mullions
  const step = (s1 - s0) / bays;
  for (let i = 0; i <= bays; i++) {
    const u = s0 + i * step;
    const mw = (i === 0 || i === bays) ? 0.08 : 0.055;
    put(u - mw / 2, u + mw / 2, y0, y1, c0 + 0.04, c1 - 0.04, winFrameMat);
    if (i < bays) {
      // horizontal transom bar near top
      put(u, u + step, y1 - 0.42, y1 - 0.38, c0 + 0.06, c1 - 0.06, winFrameMat);
    }
  }
  // rain-streaked glass
  const len = s1 - s0, mid = (s0 + s1) / 2, midY = (y0 + y1) / 2;
  const gp = isX
    ? plane(len, y1 - y0, rainGlassMat, c0 + 0.14, midY, mid, 0, Math.PI / 2, parent)
    : plane(len, y1 - y0, rainGlassMat, mid, midY, c0 + 0.14, 0, 0, parent);
  gp.renderOrder = 2;
  if (northBlinds) {
    const nbMat = new THREE.MeshBasicMaterial({ map: northBlindTex, side: THREE.DoubleSide });
    const nb = isX
      ? plane(len - 0.08, y1 - y0 - 0.04, nbMat, c1 + 0.04, midY, mid, 0, Math.PI / 2, parent)
      : plane(len - 0.08, y1 - y0 - 0.04, nbMat, mid, midY, c1 + 0.04, 0, 0, parent);
    northBlindMeshes.push(nbMat);
  }
}

// ---------------------------------------------------------------- outer walls
// WEST wall (x = -4.40, exterior rain windows for bullpen + Harada's office + solid lobby return)
slab(X0 - EWT, X0, 0, CH, HZ0 - EWT, -6.90, wallMat, { parent: westWall });
buildWindowWall('x', X0, -6.90, -4.15, 0.90, 2.60, 2, westWall);
slab(X0 - EWT, X0, 0, CH, -4.15, -3.45, wallMat, { parent: westWall }); // pier at glass partition
buildWindowWall('x', X0, -3.45, 5.40, 0.90, 2.60, 5, westWall);
// tucked olive-grey drapes on west bullpen window ends
for (const dz of [-3.30, 5.26]) box(0.14, 1.88, 0.24, X0 + 0.08, 1.66, dz, 0x626e68, { parent: westWall });
slab(X0 - EWT, X0, 0, CH, 5.40, LZ1 + IWT, wallMat, { parent: westWall });

// NORTH wall (z = -7.40, exterior backlit venetian-blind windows behind Harada + corridor stairwell door)
slab(X0 - EWT, -3.85, 0, CH, HZ0 - EWT, HZ0, wallMat, { parent: northWall });
buildWindowWall('z', HZ0, -3.85, 3.85, 0.90, 2.60, 4, northWall, { northBlinds: true });
slab(3.85, CX0 + IWT, 0, CH, HZ0 - EWT, HZ0, wallMat, { parent: northWall });
// East corridor north wall + stairwell fire door ("STAIRS / SAFE downstairs")
slab(CX0 + IWT, D_STAIRS.x0, 0, CH, HZ0 - IWT, HZ0, wallMat, { parent: northWall });
slab(D_STAIRS.x1, CX1 + IWT, 0, CH, HZ0 - IWT, HZ0, wallMat, { parent: northWall });
slab(D_STAIRS.x0, D_STAIRS.x1, D_STAIRS.h, CH, HZ0 - IWT, HZ0, wallMat, { parent: northWall });
slab(D_STAIRS.x0, D_STAIRS.x1, 0, D_STAIRS.h, HZ0 - 0.07, HZ0 - 0.01, 0x5c6662, { parent: northWall });
box(0.08, 0.03, 0.06, D_STAIRS.x1 - 0.14, 1.02, HZ0 + 0.03, 0xb8c0bc, { parent: northWall });
box(0.36, 0.10, 0.04, (D_STAIRS.x0 + D_STAIRS.x1) / 2, D_STAIRS.h + 0.18, HZ0 + 0.03, glow(0x52b86e), { parent: northWall }); // green exit sign

// EAST outer wall of corridor (x = +6.80)
slab(CX1, CX1 + IWT, 0, CH, HZ0 - IWT, LZ1 + IWT, wallMat, { parent: eastWall });
slab(CX1 - 0.02, CX1, 0, 0.10, HZ0, LZ1, skirtMat, { parent: eastWall });

// SOUTH outer wall of elevator lobby (z = +8.20) + elevator double doors
slab(X0 - EWT, ELEV.x0, 0, CH, LZ1, LZ1 + IWT, wallMat, { parent: southWall });
slab(ELEV.x1, CX1 + IWT, 0, CH, LZ1, LZ1 + IWT, wallMat, { parent: southWall });
slab(ELEV.x0, ELEV.x1, ELEV.h, CH, LZ1, LZ1 + IWT, wallMat, { parent: southWall });
slab(ELEV.x0 - 0.08, ELEV.x1 + 0.08, ELEV.h, ELEV.h + 0.08, LZ1 - 0.04, LZ1 + 0.04, 0x626c68, { parent: southWall });
slab(ELEV.x0, -0.01, 0, ELEV.h, LZ1 + 0.01, LZ1 + 0.07, 0x7a827d, { parent: southWall });
slab(0.01, ELEV.x1, 0, ELEV.h, LZ1 + 0.01, LZ1 + 0.07, 0x7a827d, { parent: southWall });
box(0.08, 0.22, 0.02, ELEV.x1 + 0.18, 1.15, LZ1 - 0.01, 0x3e4442, { parent: southWall }); // call panel

// ---------------------------------------------------------------- Harada's 5-bay glass partition (z = -3.80)
const partBlinds = [];
{
  const z = BZ0;
  // narrow solid corner pilasters (matches new-empty-newsroom.jpg)
  slab(X0, GLASS_BAYS[0], 0, CH, z - 0.07, z + 0.07, wallMat);
  slab(GLASS_BAYS[5], X1, 0, CH, z - 0.07, z + 0.07, wallMat);
  // vertical aluminum mullions & floor/ceiling/transom rails
  for (const bx of GLASS_BAYS) box(0.06, CH, 0.08, bx, CH / 2, z, alumMat);
  slab(GLASS_BAYS[0], D_OFFICE.x0, 0, 0.06, z - 0.04, z + 0.04, alumMat);
  slab(D_OFFICE.x1, GLASS_BAYS[5], 0, 0.06, z - 0.04, z + 0.04, alumMat);
  slab(GLASS_BAYS[0], GLASS_BAYS[5], 2.24, 2.30, z - 0.04, z + 0.04, alumMat);
  slab(GLASS_BAYS[0], GLASS_BAYS[5], CH - 0.24, CH - 0.18, z - 0.04, z + 0.04, alumMat);
  for (let i = 0; i < 5; i++) {
    const a = GLASS_BAYS[i] + 0.03, b = GLASS_BAYS[i + 1] - 0.03, bw = b - a, cx = (a + b) / 2;
    // transom glass
    const tg = plane(bw, CH - 0.24 - 2.30, clearGlassMat, cx, (2.30 + CH - 0.24) / 2, z);
    tg.renderOrder = 3;
    if (i === 2) {
      // center bay: D_OFFICE + flanking slim glass sidelights
      for (const sx of [D_OFFICE.x0, D_OFFICE.x1]) box(0.05, 2.24, 0.07, sx, 1.12, z, alumMat);
      for (const [s0, s1] of [[a, D_OFFICE.x0 - 0.025], [D_OFFICE.x1 + 0.025, b]]) {
        const sg = plane(s1 - s0, 2.18, clearGlassMat, (s0 + s1) / 2, 1.15, z);
        sg.renderOrder = 3;
      }
      // hide floor kick rail across doorway
    } else {
      const g = plane(bw, 2.18, clearGlassMat, cx, 1.15, z);
      g.renderOrder = 3;
      // lower translucent venetian blind mesh hanging from y = 2.22 down (scaled dynamically)
      const bg = new THREE.Group();
      bg.position.set(cx, 2.22, z - 0.05);
      const bm = plane(bw - 0.06, 2.08, blindMat, 0, -1.04, 0, 0, 0, bg);
      bm.renderOrder = 4;
      scene.add(bg);
      partBlinds.push({ grp: bg, inner: (i === 1 || i === 3) });
      // blind headbox
      box(bw - 0.04, 0.045, 0.05, cx, 2.21, z - 0.05, 0x9aa4a0);
    }
  }
}

// Animated D_OFFICE glass door (hinged on east jamb x = +0.58, swings IN north via negative rot.y)
const officeDoorPivot = new THREE.Group();
officeDoorPivot.position.set(D_OFFICE.x1, 0, BZ0);
scene.add(officeDoorPivot);
{
  const dw = D_OFFICE.x1 - D_OFFICE.x0;
  box(0.065, D_OFFICE.h, 0.045, -0.032, D_OFFICE.h / 2, 0, alumMat, { parent: officeDoorPivot });
  box(0.065, D_OFFICE.h, 0.045, -dw + 0.032, D_OFFICE.h / 2, 0, alumMat, { parent: officeDoorPivot });
  box(dw, 0.08, 0.045, -dw / 2, D_OFFICE.h - 0.04, 0, alumMat, { parent: officeDoorPivot });
  box(dw, 0.14, 0.045, -dw / 2, 0.07, 0, alumMat, { parent: officeDoorPivot });
  const dg = plane(dw - 0.13, D_OFFICE.h - 0.22, clearGlassMat, -dw / 2, 1.15, 0, 0, 0, officeDoorPivot);
  dg.renderOrder = 3;
  box(0.04, 0.12, 0.09, -dw + 0.11, 1.02, 0, 0x464e4c, { parent: officeDoorPivot }); // lever handle
}

// ---------------------------------------------------------------- interior east wall (x = +4.40)
{
  const x = X1;
  // Harada's office east wall (solid, no door)
  slab(x, x + IWT, 0, CH, HZ0, BZ0, wallMat);
  // Bullpen NE solid segment (-3.80..-1.75) + wall clock + pinned map
  slab(x, x + IWT, 0, CH, BZ0, D_EAST.z0, wallMat);
  const clk = new THREE.Mesh(new THREE.CylinderGeometry(0.18, 0.18, 0.04, 24), [mat(0x3a403e), new THREE.MeshLambertMaterial({ map: clockTex }), mat(0x3a403e)]);
  clk.rotation.z = Math.PI / 2; clk.position.set(x - 0.02, 2.22, -2.55); scene.add(clk);
  // D_EAST doorframe (-1.75..-0.80, matches right edge of new-empty-newsroom.jpg)
  slab(x, x + IWT, D_EAST.h, CH, D_EAST.z0, D_EAST.z1, wallMat);
  plane(D_EAST.z1 - D_EAST.z0 - 0.08, 0.44, clearGlassMat, x + 0.05, D_EAST.h + 0.28, (D_EAST.z0 + D_EAST.z1) / 2, 0, Math.PI / 2);
  box(0.09, CH, 0.06, x + 0.05, CH / 2, D_EAST.z0, alumMat);
  box(0.09, CH, 0.06, x + 0.05, CH / 2, D_EAST.z1, alumMat);
  // Short solid pier (-0.80..+0.00)
  slab(x, x + IWT, 0, CH, D_EAST.z1, 0.00, wallMat);
  // Glazed corridor partition (+0.00..+5.80) with solid copier backing bay (+1.95..+3.85) for s82a corkboard
  const eastSegs = [
    { z0: 0.00, z1: 1.95, glass: true },
    { z0: 1.95, z1: 3.85, glass: false },
    { z0: 3.85, z1: 5.80, glass: true },
  ];
  for (const s of eastSegs) {
    if (!s.glass) {
      slab(x, x + IWT, 0, CH, s.z0, s.z1, wallMat);
      // cork noticeboard above copier (matches s82a/301)
      box(0.03, 0.94, 1.56, x - 0.015, 1.62, (s.z0 + s.z1) / 2, 0x5c4630);
      plane(1.48, 0.86, new THREE.MeshLambertMaterial({ map: corkTex }), x - 0.032, 1.62, (s.z0 + s.z1) / 2, 0, -Math.PI / 2);
    } else {
      slab(x, x + 0.08, 0, 0.92, s.z0, s.z1, wallMat);
      box(0.07, 0.05, s.z1 - s.z0, x + 0.04, 0.94, (s.z0 + s.z1) / 2, alumMat);
      box(0.07, 0.05, s.z1 - s.z0, x + 0.04, 2.26, (s.z0 + s.z1) / 2, alumMat);
      box(0.07, 0.05, s.z1 - s.z0, x + 0.04, CH - 0.04, (s.z0 + s.z1) / 2, alumMat);
      const midZ = (s.z0 + s.z1) / 2;
      box(0.06, CH, 0.05, x + 0.04, CH / 2, midZ, alumMat);
      box(0.06, CH, 0.05, x + 0.04, CH / 2, s.z1, alumMat);
      const eg = plane(s.z1 - s.z0 - 0.06, 1.28, clearGlassMat, x + 0.04, 1.60, midZ, 0, Math.PI / 2);
      eg.renderOrder = 3;
      const eb = plane(s.z1 - s.z0 - 0.08, 1.20, blindMat, x + 0.08, 1.60, midZ, 0, Math.PI / 2);
      eb.renderOrder = 4;
      const et = plane(s.z1 - s.z0 - 0.06, CH - 2.34, clearGlassMat, x + 0.04, (2.28 + CH - 0.04) / 2, midZ, 0, Math.PI / 2);
      et.renderOrder = 3;
    }
  }
}

// Animated D_EAST single glazed door (hinged N at z = -1.75, swings E via +rot.y)
const eastDoorPivot = new THREE.Group();
eastDoorPivot.position.set(X1 + 0.05, 0, D_EAST.z0);
scene.add(eastDoorPivot);
{
  const dw = D_EAST.z1 - D_EAST.z0;
  box(0.045, 0.92, dw, 0, 0.46, dw / 2, 0x828e88, { parent: eastDoorPivot });
  box(0.045, D_EAST.h, 0.09, 0, D_EAST.h / 2, 0.045, 0x828e88, { parent: eastDoorPivot });
  box(0.045, D_EAST.h, 0.09, 0, D_EAST.h / 2, dw - 0.045, 0x828e88, { parent: eastDoorPivot });
  box(0.045, 0.14, dw, 0, D_EAST.h - 0.07, dw / 2, 0x828e88, { parent: eastDoorPivot });
  plane(dw - 0.18, D_EAST.h - 1.06, clearGlassMat, 0, 1.48, dw / 2, 0, Math.PI / 2, eastDoorPivot).renderOrder = 3;
  box(0.09, 0.03, 0.10, 0, 1.02, dw - 0.11, 0x3c4442, { parent: eastDoorPivot });
}

// ---------------------------------------------------------------- south entry wall (z = +5.80) + "東都新聞 編集局" doors
const entryWallGrp = new THREE.Group();
southWall.add(entryWallGrp);
{
  const z = BZ1;
  slab(X0, -1.78, 0, CH, z - 0.07, z + 0.07, wallMat, { parent: entryWallGrp });
  slab(1.78, X1 + IWT, 0, CH, z - 0.07, z + 0.07, wallMat, { parent: entryWallGrp });
  // framed entry glass portal (-1.78..+1.78)
  for (const px of [-1.78, D_ENTRY.x0, D_ENTRY.x1, 1.78]) box(0.07, CH, 0.09, px, CH / 2, z, alumMat, { parent: entryWallGrp });
  slab(-1.78, 1.78, D_ENTRY.h, D_ENTRY.h + 0.06, z - 0.05, z + 0.05, alumMat, { parent: entryWallGrp });
  slab(-1.78, 1.78, CH - 0.14, CH, z - 0.07, z + 0.07, wallMat, { parent: entryWallGrp });
  // flanking narrow sidelights + transom
  for (const [s0, s1] of [[-1.74, D_ENTRY.x0 - 0.03], [D_ENTRY.x1 + 0.03, 1.74]]) {
    slab(s0, s1, 0, 0.12, z - 0.03, z + 0.03, alumMat, { parent: entryWallGrp });
    plane(s1 - s0, D_ENTRY.h - 0.12, clearGlassMat, (s0 + s1) / 2, 1.18, z, 0, 0, entryWallGrp).renderOrder = 3;
  }
  plane(3.48, CH - 0.14 - (D_ENTRY.h + 0.06), clearGlassMat, 0, (D_ENTRY.h + 0.06 + CH - 0.14) / 2, z, 0, 0, entryWallGrp).renderOrder = 3;
}
// Animated D_ENTRY double doors (hinged at outer jambs, swing IN north)
const entryDoorL = new THREE.Group(); entryDoorL.position.set(D_ENTRY.x0, 0, BZ1); southWall.add(entryDoorL);
const entryDoorR = new THREE.Group(); entryDoorR.position.set(D_ENTRY.x1, 0, BZ1); southWall.add(entryDoorR);
{
  const lw = (D_ENTRY.x1 - D_ENTRY.x0) / 2;
  const buildLeaf = (parent, dir, hasSign) => {
    const cx = dir * lw / 2;
    box(0.065, D_ENTRY.h, 0.048, dir * 0.032, D_ENTRY.h / 2, 0, alumMat, { parent });
    box(0.065, D_ENTRY.h, 0.048, dir * (lw - 0.032), D_ENTRY.h / 2, 0, alumMat, { parent });
    box(lw, 0.08, 0.048, cx, D_ENTRY.h - 0.04, 0, alumMat, { parent });
    box(lw, 0.16, 0.048, cx, 0.08, 0, alumMat, { parent });
    const gm = hasSign ? entryDoorGlassMat : clearGlassMat;
    const gp = plane(lw - 0.13, D_ENTRY.h - 0.24, gm, cx, 1.16, 0, 0, 0, parent);
    gp.renderOrder = 5;
    box(0.03, 0.42, 0.09, dir * (lw - 0.12), 1.04, 0, 0x3b4442, { parent }); // vertical pull bar
  };
  buildLeaf(entryDoorL, 1, true);   // west/left leaf carries "東都新聞 / 編集局"
  buildLeaf(entryDoorR, -1, false); // east/right leaf
}
// Tokyo map pinned on inside of south-west bay & glass partition lower-left (echoes new-jack-walks-in-4)
plane(0.92, 0.68, new THREE.MeshLambertMaterial({ map: mapTex }), -1.58, 0.66, BZ0 + 0.05);
plane(1.10, 0.78, new THREE.MeshLambertMaterial({ map: mapTex }), 4.38, 1.62, -3.05, 0, -Math.PI / 2);

// ---------------------------------------------------------------- exterior rainy Tokyo skyline (upper floor)
const skyMat = glow(0x9cb0b0);
const extBldgMats = [];
const extWinMats = [];
{
  // West skyline
  plane(36, 18, skyMat, -18, 4, 0, 0, Math.PI / 2, extCtx);
  // North skyline
  plane(36, 18, skyMat, 0, 4, -20, 0, 0, extCtx);
  const bldgCols = [0x6e8082, 0x5c6e72, 0x7b8d8e, 0x506064, 0x66787a];
  for (let i = 0; i < 12; i++) {
    const bw = 2.8 + rnd() * 3.6, bh = 10 + rnd() * 14, bd = 2.6 + rnd() * 3.0;
    const col = bldgCols[i % bldgCols.length];
    const bm = glow(col); extBldgMats.push({ m: bm, day: col });
    const b = box(bw, bh, bd, -11.5 - rnd() * 5.0, bh / 2 - 8, -14 + i * 2.8, bm, { parent: extCtx });
    // realistic grid of small Tokyo office windows (subtle muted daytime, softly lit at night)
    for (let wy = -3; wy < 6.5; wy += 1.05) {
      for (let wz = -bd / 2 + 0.45; wz <= bd / 2 - 0.45; wz += 0.72) {
        if (rnd() > 0.45) {
          const lit = rnd() > 0.52;
          const wm = glow(0x7c8e90);
          extWinMats.push({ m: wm, lit, warm: rnd() > 0.45 });
          box(0.04, 0.34, 0.38, bw / 2 + 0.02, wy, wz, wm, { parent: b });
        }
      }
    }
  }
  for (let i = 0; i < 10; i++) {
    const bw = 3.0 + rnd() * 3.8, bh = 10 + rnd() * 14, bd = 2.8;
    const col = bldgCols[(i + 2) % bldgCols.length];
    const bm = glow(col); extBldgMats.push({ m: bm, day: col });
    box(bw, bh, bd, -13 + i * 3.1, bh / 2 - 8, -13.5 - rnd() * 4.5, bm, { parent: extCtx });
  }
}

// ---------------------------------------------------------------- 3 ceiling-mounted TVs (News / Weather / Baseball)
const tvScreenMats = [];
function buildTV(x, tex) {
  const g = new THREE.Group(); g.position.set(x, TV_Y, TV_Z);
  // dual ceiling mount brackets
  for (const bx of [-0.14, 0.14]) cyl(0.016, 0.016, CH - TV_Y + 0.1, bx, (CH - TV_Y) / 2, -0.04, 0x1a1e20, { cast: false, parent: g });
  box(0.42, 0.03, 0.14, 0, CH - TV_Y - 0.02, -0.04, 0x1a1e20, { parent: g });
  // tilted CRT/LCD monitor housing
  const tilt = new THREE.Group(); tilt.rotation.x = 0.14; g.add(tilt);
  box(0.88, 0.54, 0.18, 0, 0, 0, 0x161a1c, { cast: true, parent: tilt });
  box(0.62, 0.38, 0.14, 0, 0.01, -0.14, 0x121618, { parent: tilt }); // rear CRT housing bulge (visible in V6 reverse!)
  const sm = new THREE.MeshBasicMaterial({ map: tex });
  plane(0.76, 0.44, sm, 0, 0, 0.095, 0, 0, tilt); // faces SOUTH (+z) toward bullpen
  tvScreenMats.push({ mat: sm, tex });
  scene.add(g);
}
buildTV(TV_X[0], tvNewsTex);
buildTV(TV_X[1], tvWeatherTex);
buildTV(TV_X[2], tvBaseballTex);

// ---------------------------------------------------------------- furniture builders
function paperStack(x, y, z, h = 0.10, w = 0.28, d = 0.34, rot = 0, parent = scene) {
  const g = new THREE.Group(); g.position.set(x, y, z); g.rotation.y = rot;
  box(w, h, d, 0, h / 2, 0, 0xbab6a6, { cast: true, parent: g });
  plane(w - 0.01, d - 0.01, paperMat, 0, h + 0.002, 0, -Math.PI / 2, 0, g);
  parent.add(g);
}

function binderRow(x, y, z, count = 6, rot = 0, parent = scene) {
  const cols = [0x3d5248, 0x4b5c6e, 0x8b7e62, 0x624e42, 0x4e5250, 0x726e58];
  const g = new THREE.Group(); g.position.set(x, y, z); g.rotation.y = rot;
  for (let i = 0; i < count; i++) {
    const bh = 0.26 + (i % 3) * 0.03;
    box(0.042, bh, 0.22, (i - (count - 1) / 2) * 0.046, bh / 2, 0, cols[i % cols.length], { cast: true, parent: g });
  }
  parent.add(g);
}

function officePhone(x, y, z, rot = 0, parent = scene) {
  const g = new THREE.Group(); g.position.set(x, y, z); g.rotation.y = rot;
  box(0.19, 0.055, 0.21, 0, 0.028, 0, beigePlasticMat, { cast: true, parent: g });
  box(0.05, 0.04, 0.19, -0.06, 0.065, 0, 0xc8c4b4, { parent: g }); // handset
  box(0.09, 0.015, 0.12, 0.03, 0.058, 0.01, 0x8d8b7e, { parent: g }); // keypad
  parent.add(g);
}

function crtMonitor(x, y, z, rot = 0, isOn = false, parent = scene) {
  const g = new THREE.Group(); g.position.set(x, y, z); g.rotation.y = rot;
  cyl(0.09, 0.11, 0.05, 0, 0.025, 0, 0xa8a596, { cast: false, parent: g });
  box(0.38, 0.34, 0.22, 0, 0.22, 0.04, beigePlasticMat, { cast: true, parent: g });
  box(0.28, 0.24, 0.18, 0, 0.21, -0.14, 0x9e9b8c, { cast: true, parent: g });
  plane(0.31, 0.24, isOn ? screenOnMat : screenOffMat, 0, 0.22, 0.156, 0, 0, g);
  // keyboard in front
  box(0.42, 0.025, 0.15, 0, 0.013, 0.24, 0xc0bdb0, { parent: g });
  parent.add(g);
}

function lcdMonitor(x, y, z, rot = 0, isOn = false, parent = scene) {
  const g = new THREE.Group(); g.position.set(x, y, z); g.rotation.y = rot;
  box(0.18, 0.02, 0.14, 0, 0.01, 0, 0x222628, { parent: g });
  box(0.05, 0.14, 0.04, 0, 0.08, -0.02, 0x222628, { parent: g });
  box(0.40, 0.33, 0.05, 0, 0.29, 0, 0x1a1e20, { cast: true, parent: g });
  plane(0.34, 0.26, isOn ? screenOnMat : screenOffMat, 0, 0.29, 0.032, 0, 0, g);
  box(0.40, 0.02, 0.14, 0, 0.01, 0.20, 0x24282a, { parent: g });
  parent.add(g);
}

function swivelChair(x, z, rot = 0, color = chairClothMat, parent = scene) {
  const g = new THREE.Group(); g.position.set(x, 0, z); g.rotation.y = rot;
  cyl(0.025, 0.025, 0.36, 0, 0.22, 0, 0x222628, { cast: false, parent: g });
  for (let i = 0; i < 5; i++) {
    const a = i * Math.PI * 2 / 5;
    const leg = box(0.035, 0.03, 0.26, Math.sin(a) * 0.13, 0.05, Math.cos(a) * 0.13, 0x202426, { cast: false, parent: g });
    leg.rotation.y = a;
  }
  box(0.46, 0.075, 0.44, 0, 0.44, 0, color, { cast: true, parent: g });      // seat
  box(0.44, 0.38, 0.065, 0, 0.68, -0.20, color, { cast: true, parent: g });  // backrest (at -z, chair faces +z)
  box(0.05, 0.20, 0.03, 0, 0.50, -0.21, 0x222628, { cast: false, parent: g });
  parent.add(g);
  return g;
}

function filingCabinet(x, z, rot = 0, tall = true, parent = scene) {
  const h = tall ? 1.38 : 0.84;
  const g = new THREE.Group(); g.position.set(x, 0, z); g.rotation.y = rot;
  box(0.46, h, 0.56, 0, h / 2, 0, cabinetMat, { cast: true, parent: g });
  const rows = tall ? 4 : 2;
  const dh = (h - 0.10) / rows;
  for (let i = 0; i < rows; i++) {
    const cy = 0.05 + (i + 0.5) * dh;
    box(0.40, dh - 0.03, 0.02, 0, cy, 0.285, 0x64706c, { parent: g });
    box(0.10, 0.02, 0.03, 0, cy + dh * 0.16, 0.295, 0xb4bcb8, { parent: g });
  }
  parent.add(g);
}

function bookshelf(x, z, w, h, d, rot = 0, parent = scene) {
  const g = new THREE.Group(); g.position.set(x, 0, z); g.rotation.y = rot;
  box(w, h, d, 0, h / 2, 0, 0x5c6864, { cast: true, parent: g });
  const shelves = Math.floor(h / 0.36);
  for (let i = 0; i < shelves; i++) {
    const sy = 0.08 + i * 0.36;
    box(w - 0.06, 0.025, d - 0.02, 0, sy, 0.01, 0x4b5552, { parent: g });
    binderRow(0, sy + 0.012, 0.04, Math.min(14, Math.floor((w - 0.12) / 0.05)), 0, g);
  }
  parent.add(g);
}

// Reporter desk (1.20 x 0.70 m, H 0.74 m; faces +z when rot = 0, i.e., user sits on +z side looking -z)
function reporterDesk(x, z, rot = 0, { crt = true, on = false, kondo = false, aisleRight = true, chairOff = 0.56, chairRot = 0 } = {}) {
  const g = new THREE.Group(); g.position.set(x, 0, z); g.rotation.y = rot;
  const w = 1.20, d = 0.70, h = 0.74;
  box(w, 0.04, d, 0, h - 0.02, 0, deskTopMat, { cast: true, parent: g });
  box(w - 0.08, h - 0.14, 0.03, 0, (h - 0.14) / 2 + 0.08, -d / 2 + 0.06, steelDeskMat, { parent: g }); // modesty panel
  // right drawer pedestal + left steel leg
  const px = aisleRight ? 0.38 : -0.38;
  box(0.38, h - 0.10, d - 0.08, px, (h - 0.10) / 2 + 0.06, 0, steelDeskMat, { cast: true, parent: g });
  box(0.05, h - 0.04, d - 0.10, aisleRight ? -0.54 : 0.54, (h - 0.04) / 2, 0, 0x4c5654, { parent: g });
  if (crt) crtMonitor(aisleRight ? -0.16 : 0.16, h, -0.08, 0.06, on, g);
  else lcdMonitor(aisleRight ? -0.16 : 0.16, h, -0.10, -0.04, on, g);
  officePhone(aisleRight ? 0.34 : -0.34, h, 0.06, aisleRight ? -0.25 : 0.25, g);
  if (kondo) {
    // Kondo's cleared/empty desk: cardboard archive box + small neat stack
    box(0.34, 0.22, 0.26, 0.32, h + 0.11, -0.14, 0x9c8868, { cast: true, parent: g });
    paperStack(-0.42, h, 0.12, 0.04, 0.24, 0.30, 0.04, g);
  } else {
    paperStack(aisleRight ? 0.34 : -0.34, h, -0.16, 0.10 + rnd() * 0.09, 0.28, 0.32, (rnd() - 0.5) * 0.2, g);
    paperStack(aisleRight ? -0.44 : 0.44, h, 0.12, 0.05 + rnd() * 0.06, 0.26, 0.30, (rnd() - 0.5) * 0.25, g);
    if (rnd() > 0.35) binderRow(aisleRight ? -0.42 : 0.42, h, -0.20, 4 + Math.floor(rnd() * 3), 0, g);
  }
  cyl(0.036, 0.032, 0.09, aisleRight ? 0.14 : -0.14, h + 0.045, 0.06, 0x5c3e2a, { cast: false, parent: g }); // pen cup
  scene.add(g);
  // chair on +z side facing -z (so local rot = PI)
  const wx = x + Math.sin(rot) * chairOff;
  const wz = z + Math.cos(rot) * chairOff;
  swivelChair(wx, wz, rot + Math.PI + chairRot);
}

// ---------------------------------------------------------------- populate bullpen (14 desks in 4 shima pods)
// POD NW (4 desks: x -2.58, -1.38; z -1.30 facing S [rot PI], z -0.60 facing N [rot 0])
reporterDesk(-2.58, -1.30, Math.PI, { crt: true, on: false, aisleRight: false, chairRot: 0.18 });
reporterDesk(-1.38, -1.30, Math.PI, { crt: false, on: false, aisleRight: false, chairRot: -0.12 });
reporterDesk(-2.58, -0.60, 0, { crt: true, on: true, aisleRight: false, chairRot: -0.15 });
reporterDesk(-1.38, -0.60, 0, { crt: false, on: true, aisleRight: true, chairRot: 0.08 });   // NW reporter sits here

// POD NE (4 desks: x +1.38, +2.58; z -1.30 facing S, z -0.60 facing N)
reporterDesk(1.38, -1.30, Math.PI, { crt: true, on: false, kondo: true, aisleRight: true, chairOff: 0.42 }); // KONDO'S EMPTY DESK
reporterDesk(2.58, -1.30, Math.PI, { crt: false, on: true, aisleRight: true, chairRot: -0.16 });
reporterDesk(1.38, -0.60, 0, { crt: false, on: true, aisleRight: false, chairRot: -0.06 }); // NE reporter sits here
reporterDesk(2.58, -0.60, 0, { crt: true, on: false, aisleRight: true, chairRot: 0.22 });

// POD SW (4 desks: x -2.58, -1.38; z +2.40 facing S, z +3.10 facing N)
reporterDesk(-2.58, 2.40, Math.PI, { crt: true, on: false, aisleRight: false, chairRot: 0.10 });
reporterDesk(-1.38, 2.40, Math.PI, { crt: false, on: false, aisleRight: false, chairRot: -0.08 });
reporterDesk(-2.58, 3.10, 0, { crt: true, on: false, aisleRight: false, chairRot: 0.14 });
reporterDesk(-1.38, 3.10, 0, { crt: true, on: false, aisleRight: true, chairRot: -0.10 });

// POD SE (2 desks, aisle-side only: x +1.38; z +2.40 facing S, z +3.10 facing N — leaves SE copy walkway clear!)
reporterDesk(1.38, 2.40, Math.PI, { crt: false, on: false, aisleRight: true, chairRot: 0.15 });
reporterDesk(1.38, 3.10, 0, { crt: false, on: false, aisleRight: false, chairRot: -0.12 });

// Low window-sill credenzas, fax machine & stacks along WEST wall (x = -4.40..-3.90)
for (const cz of [-2.85, -1.85, -0.85, 0.35, 1.45, 2.65, 3.85]) {
  filingCabinet(-4.10, cz, Math.PI / 2, false);
}
// Grey fax machine on west credenza (echoes new-empty-newsroom.jpg mid-left)
box(0.38, 0.18, 0.44, -4.10, 0.93, 0.45, beigePlasticMat, { cast: true });
box(0.28, 0.12, 0.04, -4.02, 1.06, 0.25, 0x9e9b8c);
paperStack(-4.10, 0.84, -0.80, 0.18, 0.32, 0.38, 0.06);
paperStack(-4.10, 0.84, 1.45, 0.22, 0.30, 0.36, -0.05);
binderRow(-4.10, 0.84, -1.85, 7, Math.PI / 2);
binderRow(-4.10, 0.84, 2.65, 6, Math.PI / 2);
// Low filing cabinet & archive shelf on NE east wall (north of D_EAST)
filingCabinet(4.10, -3.20, -Math.PI / 2, false);
filingCabinet(4.10, -2.55, -Math.PI / 2, false);
binderRow(4.10, 0.84, -3.20, 6, Math.PI / 2);
// Small wastebin beside POD NE
cyl(0.14, 0.11, 0.34, 3.38, 0.17, 0.05, 0x6c726e, { cast: false });
// Side credenza near SW entry (wall clock/papers)
bookshelf(-3.10, 5.56, 1.50, 1.15, 0.36, Math.PI);

// ---------------------------------------------------------------- SE copy station (floor-standing photocopier, s82a)
const copierGrp = new THREE.Group();
copierGrp.position.set(COPIER.x, 0, COPIER.z);
scene.add(copierGrp);
// Lower paper tray base + main body (faces WEST -x)
box(COPIER.w, 0.52, COPIER.d, 0, 0.26, 0, copierDarkMat, { cast: true, parent: copierGrp });
for (const ty of [0.14, 0.28, 0.42]) box(0.02, 0.10, COPIER.d - 0.14, -COPIER.w / 2 - 0.005, ty, 0, 0x5c625e, { parent: copierGrp });
box(COPIER.w, 0.44, COPIER.d, 0, 0.74, 0, copierMat, { cast: true, parent: copierGrp });
// Sloped control panel on west front + green START button
box(0.14, 0.06, 0.56, -COPIER.w / 2 + 0.08, 0.98, 0.05, 0xc2c4ba, { parent: copierGrp });
box(0.05, 0.015, 0.12, -COPIER.w / 2 + 0.08, 1.015, -0.06, glow(0x528294), { parent: copierGrp }); // LCD
cyl(0.024, 0.024, 0.018, -COPIER.w / 2 + 0.08, 1.015, 0.16, 0x26925c, { cast: false, parent: copierGrp }); // START
// Glass platen
box(0.46, 0.02, 0.62, 0.06, 0.96, 0, 0x202628, { parent: copierGrp });
// Glowing white-cyan scanning bar (visible when scanning in s82a!)
const scanBarMat = glow(0xd8f8ff);
const scanBar = box(0.42, 0.012, 0.08, 0.06, 0.974, 0.06, scanBarMat, { parent: copierGrp });
const scanLight = new THREE.PointLight(0xc8f4ff, 0, 2.2, 2.0);
scanLight.position.set(0.02, 1.18, 0); copierGrp.add(scanLight);
// Dark-green notebook lying open face-down on platen (s82a)
const copierNotebook = box(0.18, 0.024, 0.24, 0.06, 0.984, -0.04, 0x223828, { parent: copierGrp });
// Animated hinged platen lid (hinged along EAST rear edge x = +COPIER.w/2 - 0.08)
const copierLidPivot = new THREE.Group();
copierLidPivot.position.set(COPIER.w / 2 - 0.08, 0.97, 0);
copierGrp.add(copierLidPivot);
box(0.56, 0.07, 0.72, -0.28, 0.035, 0, 0xb8bab0, { cast: true, parent: copierLidPivot });
plane(0.50, 0.64, mat(0xdcded8), -0.28, -0.002, 0, Math.PI / 2, 0, copierLidPivot); // white lid underside
box(0.32, 0.08, 0.56, -0.24, 0.10, 0, 0xa8aca2, { parent: copierLidPivot });       // ADF feeder bump
// North-side output tray + warm stack of photocopies (z = -COPIER.d/2 - 0.18)
box(0.42, 0.025, 0.36, 0.02, 0.78, -COPIER.d / 2 - 0.16, 0x626864, { parent: copierGrp });
const copierOutput = box(0.28, 0.035, 0.22, 0.02, 0.81, -COPIER.d / 2 - 0.16, 0xe8e6dc, { parent: copierGrp });
// Paper supply cabinet + stack of reams south of copier
filingCabinet(4.06, 4.08, -Math.PI / 2, false);
paperStack(4.06, 0.84, 4.08, 0.16, 0.30, 0.36, 0.02);

// ---------------------------------------------------------------- Harada's glass office furniture & props
// Harada's executive desk (centered at 0, -5.60; E-W 1.68 x 0.84 m, H 0.74 m)
{
  const { x, z, w, d, h } = HDESK;
  box(w, 0.045, d, x, h - 0.022, z, deskTopMat, { cast: true });
  box(w - 0.12, h - 0.12, 0.04, x, (h - 0.12) / 2 + 0.08, z + d / 2 - 0.06, steelDeskMat); // modesty panel S
  for (const sx of [-0.62, 0.62]) {
    box(0.40, h - 0.08, d - 0.08, x + sx, (h - 0.08) / 2 + 0.04, z, steelDeskMat, { cast: true });
  }
  // Nameplate "編集局長" facing SOUTH (+z)
  const npDark = mat(0x1a1e20);
  const np = box(0.32, 0.075, 0.028, x, h + 0.038, z + d / 2 - 0.05, [npDark, npDark, npDark, npDark, new THREE.MeshLambertMaterial({ map: nameplateTex }), npDark]);
  np.rotation.x = -0.18;
  // Standard desk dressing: phone, pen cup, newspaper & folder stacks
  officePhone(x + 0.56, h, z - 0.12, Math.PI + 0.35);
  cyl(0.036, 0.032, 0.10, x - 0.32, h + 0.05, z - 0.18, 0x523420, { cast: false });
  paperStack(x - 0.56, h, z + 0.12, 0.07, 0.28, 0.34, 0.12);
  paperStack(x + 0.52, h, z + 0.18, 0.05, 0.26, 0.32, -0.08);
  box(0.30, 0.014, 0.22, x - 0.22, h + 0.007, z + 0.22, 0xcab88c); // manila folder
}
// Harada's swivel chair (north side, facing south +z)
swivelChair(0.00, -6.32, 0, 0x2c3438);
// Visitor's swivel chair (south side, facing north -z, movable slightly per scene)
const visitorChair = swivelChair(0.22, -4.62, Math.PI - 0.16, chairClothMat);

// Toggleable story props on Harada's desk
const PROP = {};
// Framed dark-wood photo of Kondo (always on desk, facing angled SW toward Harada & slightly E for V7)
{
  const g = new THREE.Group(); g.position.set(0.36, HDESK.h, HDESK.z - 0.08); g.rotation.y = 0.65;
  box(0.16, 0.20, 0.022, 0, 0.10, 0, 0x3b281c, { cast: true, parent: g });
  plane(0.125, 0.165, new THREE.MeshLambertMaterial({ map: kondoPhotoTex }), 0, 0.10, 0.012, 0, 0, g);
  // Also display photo on -z side for reverse POV? Keep solid easel back so photo direction stays honest!
  const easel = box(0.07, 0.14, 0.01, 0, 0.07, -0.04, 0x2a1c14, { parent: g }); easel.rotation.x = 0.42;
  g.rotation.x = -0.14;
  scene.add(g);
  PROP.kondoPhoto = g;
}
// Portable silver cassette player (s82, upright facing E toward V7 camera)
{
  const g = new THREE.Group(); g.position.set(0.00, HDESK.h, HDESK.z + 0.02); g.rotation.y = Math.PI / 2;
  box(0.18, 0.115, 0.042, 0, 0.058, 0, 0x8e928c, { cast: true, parent: g });
  plane(0.172, 0.108, new THREE.MeshLambertMaterial({ map: cassetteTex }), 0, 0.058, 0.022, 0, 0, g);
  box(0.024, 0.014, 0.018, -0.02, 0.12, 0, 0xb82e2a, { parent: g }); // red REC button
  box(0.045, 0.014, 0.018, 0.025, 0.12, 0, 0x1c2022, { parent: g }); // PLAY/STOP
  scene.add(g);
  PROP.cassette = g;
}
// Kondo's business card (s53a end beat, beside framed photo)
{
  const m = box(0.09, 0.004, 0.055, 0.22, HDESK.h + 0.002, HDESK.z + 0.08, 0xede4c4);
  m.rotation.y = 0.24;
  PROP.card = m;
}
// Harada's open reporter notebook (s82 confession)
{
  const m = box(0.18, 0.014, 0.24, -0.04, HDESK.h + 0.007, HDESK.z - 0.22, 0xe4e2d8);
  m.rotation.y = -0.08;
  PROP.notebook = m;
}

// Harada's office perimeter cabinets & archive shelves
for (const fx of [-3.30, -2.55, 2.55, 3.30]) filingCabinet(fx, -7.06, 0, false);
filingCabinet(-4.04, -6.92, Math.PI / 4, true);    // NW tall 4-drawer cabinet (seen through blinds in V1)
filingCabinet(4.04, -6.92, -Math.PI / 4, true);    // NE tall 4-drawer cabinet
for (const fz of [-6.00, -5.20, -4.55]) filingCabinet(-4.10, fz, Math.PI / 2, false); // W window sill
bookshelf(4.18, -5.50, 2.40, 1.88, 0.38, -Math.PI / 2); // E wall tall bound-issue bookcase
// Low archival side table in west corner of office
box(1.10, 0.70, 0.56, -2.75, 0.35, -5.60, steelDeskMat, { cast: true });
paperStack(-2.90, 0.70, -5.60, 0.14, 0.30, 0.34, 0.08);
binderRow(-2.48, 0.70, -5.60, 6, 0);
// Small warm-neutral desk lamp on Harada's NW credenza (for after-hours night state)
const officeLampGrp = new THREE.Group(); officeLampGrp.position.set(-0.62, HDESK.h, HDESK.z - 0.24);
cyl(0.06, 0.08, 0.025, 0, 0.012, 0, 0x262c2e, { cast: false, parent: officeLampGrp });
cyl(0.01, 0.01, 0.30, 0, 0.16, 0, 0x363e40, { cast: false, parent: officeLampGrp });
const officeLampShade = glow(0xffe0a4);
box(0.20, 0.06, 0.09, 0.04, 0.31, 0.02, 0x2c4c3c, { parent: officeLampGrp });
plane(0.18, 0.07, officeLampShade, 0.04, 0.278, 0.02, Math.PI / 2, 0, officeLampGrp);
scene.add(officeLampGrp);

// ---------------------------------------------------------------- lighting
const hemi = new THREE.HemisphereLight(0xd6ece8, 0x384444, 0.95);
scene.add(hemi);
const key = new THREE.DirectionalLight(0xe4f2f2, 0.85);
key.position.set(-6.0, 9.0, 2.0); key.castShadow = true;
key.shadow.mapSize.set(2048, 2048);
key.shadow.camera.left = -9; key.shadow.camera.right = 10;
key.shadow.camera.top = 10; key.shadow.camera.bottom = -10;
key.shadow.camera.near = 1; key.shadow.camera.far = 28;
key.shadow.bias = -0.0005;
scene.add(key);
const fill = new THREE.DirectionalLight(0xbfd6d4, 0.38);
fill.position.set(6.0, 5.0, 6.0); scene.add(fill);

const bullpenL1 = new THREE.PointLight(0xdaf0ea, 3.2, 11.0, 1.4); bullpenL1.position.set(0, 2.55, -1.2); scene.add(bullpenL1);
const bullpenL2 = new THREE.PointLight(0xdaf0ea, 2.8, 11.0, 1.4); bullpenL2.position.set(0, 2.55, 3.2); scene.add(bullpenL2);
const officeL = new THREE.PointLight(0xe2f4f0, 3.6, 9.5, 1.4); officeL.position.set(0, 2.55, -5.55); scene.add(officeL);
const deskLampL = new THREE.PointLight(0xffcf82, 0, 4.2, 1.7); deskLampL.position.set(-0.56, 1.18, -5.78); scene.add(deskLampL);
const copyL = new THREE.PointLight(0xd8eee8, 2.2, 6.5, 1.5); copyL.position.set(3.25, 2.55, 3.00); scene.add(copyL);
const lobbyL = new THREE.PointLight(0xefe4cc, 2.8, 8.5, 1.5); lobbyL.position.set(0, 2.55, 7.00); scene.add(lobbyL);
const corrL = new THREE.PointLight(0xe0ece6, 2.0, 10.0, 1.5); corrL.position.set(5.60, 2.55, 0.80); scene.add(corrL);
const westWinL = new THREE.PointLight(0xbcd4d8, 2.2, 8.5, 1.6); westWinL.position.set(-3.40, 1.85, 0.80); scene.add(westWinL);

function setLight(mode) {
  const isPlan = mode === 'plan', isOver = mode === 'overcast', isLate = mode === 'late', isNight = mode === 'night';
  scene.background.setHex(isNight ? 0x06090d : 0x0b1014);
  hemi.intensity = isPlan ? 1.55 : isOver ? 0.92 : isLate ? 0.72 : 0.28;
  hemi.color.setHex(isNight ? 0x5c7896 : isLate ? 0xc2d8d6 : 0xd8eeea);
  key.intensity = isPlan ? 0.55 : isOver ? 0.85 : isLate ? 0.60 : 0.16;
  fill.intensity = isPlan ? 0.55 : isOver ? 0.36 : isLate ? 0.28 : 0.12;
  bullpenL1.intensity = isPlan ? 0.6 : isOver ? 3.4 : isLate ? 2.8 : 0.85;
  bullpenL2.intensity = isPlan ? 0.6 : isOver ? 2.8 : isLate ? 2.1 : 0.20;
  officeL.intensity = isPlan ? 0.6 : isOver ? 3.8 : isLate ? 3.2 : 1.15;
  deskLampL.intensity = isNight ? 2.4 : isLate ? 0.45 : 0.0;
  officeLampShade.color.setHex(isNight ? 0xffe09e : isLate ? 0xd2c4a0 : 0x626c68);
  copyL.intensity = isPlan ? 0.5 : isOver ? 2.2 : isLate ? 2.6 : 0.18;
  lobbyL.intensity = isPlan ? 0.5 : isOver ? 2.8 : isLate ? 2.4 : 0.65;
  corrL.intensity = isPlan ? 0.5 : isOver ? 2.0 : isLate ? 1.6 : 0.50;
  westWinL.intensity = isPlan ? 0.2 : isOver ? 2.6 : isLate ? 1.3 : 0.45;
  westWinL.color.setHex(isNight ? 0x3b6490 : isLate ? 0x8ea8b0 : 0xc0d8dc);
  skyMat.color.setHex(isNight ? 0x101c2a : isLate ? 0x6d8488 : 0xa0b4b4);
  for (const eb of extBldgMats) eb.m.color.setHex(isNight ? 0x15202c : eb.day).multiplyScalar(isLate ? 0.72 : 1.0);
  for (const ew of extWinMats) {
    ew.m.color.setHex(isNight ? (ew.lit ? (ew.warm ? 0xd2c496 : 0x8eaac4) : 0x1c2836) : (isLate ? (ew.lit ? 0x7e9498 : 0x4c5e62) : (ew.lit ? 0x788b8e : 0x56686c)));
  }
  for (const nb of northBlindMeshes) nb.color.setHex(isNight ? 0x2b3e52 : isLate ? 0x98b0b2 : 0xd0e2e0);
  for (const fm of fluorMeshes) {
    const off = isNight && fluorNightOff.includes(fm);
    fm.color.setHex(off ? 0x323a3a : isLate ? 0xdcece6 : 0xeaf8f4);
  }
  for (const tv of tvScreenMats) tv.mat.color.setHex(isPlan ? 0x999999 : isNight ? 0xc8d8e4 : 0xffffff);
}

// ---------------------------------------------------------------- animated set state
function setDoors({ office = 'open', entry = 'open', east = 'closed' } = {}) {
  const oa = office === 'open' ? 2.86 : office === 'ajar' ? 0.42 : 0; // open folds flat against bay 4 glass, clear of V7/V8/V9
  officeDoorPivot.rotation.y = -oa; // hinged E, swings IN north
  if (entry === 'open') { entryDoorL.rotation.y = 1.42; entryDoorR.rotation.y = -1.42; }
  else if (entry === 'half') { entryDoorL.rotation.y = 0.0; entryDoorR.rotation.y = -1.46; } // left kanji leaf flat!
  else if (entry === 'ajar') { entryDoorL.rotation.y = 0.0; entryDoorR.rotation.y = -0.45; }
  else { entryDoorL.rotation.y = 0; entryDoorR.rotation.y = 0; }
  const ea = east === 'open' ? 1.42 : east === 'ajar' ? 0.45 : 0;
  eastDoorPivot.rotation.y = ea; // hinged N, swings E
}
function setBlinds(level = 0.72) {
  for (const b of partBlinds) {
    const v = Math.max(0.06, Math.min(1.0, b.inner ? level * 0.78 : level));
    b.grp.scale.y = v;
  }
}
function setCopier({ open = false, scanning = false, notebook = false, output = false } = {}) {
  copierLidPivot.rotation.z = open ? -0.78 : 0; // hinged E (+x), negative rot.z lifts -x edge UP (+y)
  scanBar.visible = scanning;
  scanLight.intensity = scanning ? 2.6 : 0;
  copierNotebook.visible = notebook;
  copierOutput.visible = output;
}

const STATE_DAY = { doors: { office: 'open', entry: 'half', east: 'closed' }, blinds: 0.74, copier: { open: false, scanning: false, notebook: false, output: false }, props: ['kondoPhoto'], visitorAngle: -0.14 };
const STATE_NIGHT = { doors: { office: 'ajar', entry: 'closed', east: 'closed' }, blinds: 0.85, copier: { open: false, scanning: false, notebook: false, output: false }, props: ['kondoPhoto'], visitorAngle: -0.10 };
const STATE_S53A = { doors: { office: 'open', entry: 'half', east: 'closed' }, blinds: 0.72, copier: { open: false, scanning: false, notebook: false, output: false }, props: ['kondoPhoto', 'card'], visitorAngle: 0.0 };
const STATE_S82 = { doors: { office: 'open', entry: 'half', east: 'closed' }, blinds: 0.70, copier: { open: false, scanning: false, notebook: false, output: false }, props: ['kondoPhoto', 'cassette', 'notebook'], visitorAngle: -0.22 };
// In s82a blinds stay higher (0.44) so Jack stays unmistakably visible from V10
const STATE_S82A = { doors: { office: 'closed', entry: 'half', east: 'closed' }, blinds: 0.44, copier: { open: true, scanning: true, notebook: true, output: true }, props: ['kondoPhoto', 'cassette', 'notebook'], visitorAngle: -0.18 };

function setState(st = STATE_DAY) {
  setDoors(st.doors || STATE_DAY.doors);
  setBlinds(st.blinds ?? 0.74);
  setCopier(st.copier || STATE_DAY.copier);
  const ps = new Set(st.props || ['kondoPhoto']);
  for (const [k, m] of Object.entries(PROP)) m.visible = ps.has(k);
  visitorChair.rotation.y = Math.PI + (st.visitorAngle || 0);
  visitorChair.position.set(st.visitorX ?? 0.16, 0, -4.62);
  for (const r of Object.values(CAST)) r.root.visible = false;
}

// ---------------------------------------------------------------- figures (faceless scale mannequins; no noses or eyes)
function figure({ height, coat, legs, skin, hair, kind, shirt = 0xe4e2da, longCoat = false, hairStyle = 'short' }) {
  const r = { root: new THREE.Group(), kind };
  const legLen = 0.45 * height, torsoLen = 0.29 * height;
  r.legLen = legLen;
  r.hips = new THREE.Group(); r.hips.position.y = legLen; r.root.add(r.hips);
  const add = (geo, m, parent, x = 0, y = 0, z = 0) => {
    const o = new THREE.Mesh(geo, typeof m === 'number' ? mat(m) : m); o.position.set(x, y, z);
    o.castShadow = true; o.receiveShadow = true; parent.add(o); return o;
  };
  const thighLen = 0.53 * legLen, shinLen = legLen - thighLen;
  const sc = height / 1.72;
  for (const [k, x] of [['legL', 0.088 * sc], ['legR', -0.088 * sc]]) {
    r[k] = new THREE.Group(); r[k].position.x = x; r.hips.add(r[k]);
    add(new THREE.CapsuleGeometry(0.062 * sc, Math.max(0.02, thighLen - 0.12 * sc), 4, 10), legs, r[k], 0, -thighLen / 2, 0);
    const knee = new THREE.Group(); knee.position.y = -thighLen; r[k].add(knee); r[k.replace('leg', 'knee')] = knee;
    add(new THREE.CapsuleGeometry(0.052 * sc, Math.max(0.02, shinLen - 0.10 * sc), 4, 10), legs, knee, 0, -shinLen / 2, 0);
    add(new THREE.BoxGeometry(0.088 * sc, 0.05 * sc, 0.22 * sc), 0x1a1c1e, knee, 0, -shinLen + 0.025 * sc, 0.045 * sc);
  }
  r.spine = new THREE.Group(); r.hips.add(r.spine);
  const torso = add(new THREE.CylinderGeometry((hairStyle === 'short' ? 0.185 : 0.158) * sc, 0.152 * sc, torsoLen, 14), coat, r.spine, 0, torsoLen / 2, 0);
  torso.scale.z = 0.62;
  if (longCoat) {
    const skirt = add(new THREE.CylinderGeometry(0.165 * sc, 0.205 * sc, (kind === 'vera' ? 0.50 : 0.34) * sc, 14), coat, r.spine, 0, (kind === 'vera' ? -0.22 : -0.14) * sc, 0);
    skirt.scale.z = 0.72;
    r.coatSkirt = skirt;
  }
  if (shirt !== null) {
    add(new THREE.BoxGeometry(0.115 * sc, torsoLen * 0.80, 0.042), shirt, r.spine, 0, torsoLen * 0.54, 0.092 * sc);
    if (kind === 'vera') add(new THREE.CylinderGeometry(0.052 * sc, 0.058 * sc, 0.06 * sc, 10), shirt, r.spine, 0, torsoLen + 0.015 * sc, 0); // turtleneck
  }
  const sleeveMat = coat;
  for (const [k, s] of [['L', 1], ['R', -1]]) {
    const sh = new THREE.Group(); sh.position.set(s * (hairStyle === 'short' ? 0.205 : 0.178) * sc, torsoLen - 0.042 * sc, 0); r.spine.add(sh);
    add(new THREE.SphereGeometry(0.048 * sc, 10, 8), sleeveMat, sh);
    add(new THREE.CapsuleGeometry(0.040 * sc, 0.19 * sc, 4, 8), sleeveMat, sh, 0, -0.14 * sc, 0);
    const el = new THREE.Group(); el.position.y = -0.26 * sc; sh.add(el);
    add(new THREE.CapsuleGeometry(0.035 * sc, 0.17 * sc, 4, 8), kind === 'harada' ? skin : sleeveMat, el, 0, -0.12 * sc, 0); // rolled sleeves
    const wr = new THREE.Group(); wr.position.y = -0.24 * sc; el.add(wr);
    add(new THREE.BoxGeometry(0.072 * sc, 0.11 * sc, 0.026), skin, wr, 0, -0.055 * sc, 0);
    r['shoulder' + k] = sh; r['elbow' + k] = el; r['wrist' + k] = wr;
  }
  r.neck = new THREE.Group(); r.neck.position.y = torsoLen; r.spine.add(r.neck);
  add(new THREE.CylinderGeometry(0.045 * sc, 0.050 * sc, 0.058 * sc, 10), skin, r.neck, 0, 0.022 * sc, 0);
  r.head = new THREE.Group(); r.head.position.y = 0.026 * sc; r.neck.add(r.head);
  add(new THREE.SphereGeometry(0.110 * sc, 18, 14), skin, r.head, 0, 0.115 * sc, 0);
  // Subtle darker patch indicates facing direction (no nose/eyes/brows)
  const face = add(new THREE.SphereGeometry(0.075 * sc, 12, 10), 0x9b8270, r.head, 0, 0.108 * sc, 0.070 * sc);
  face.scale.set(1, 1.05, 0.45);
  if (hairStyle === 'bob' || hairStyle === 'vera') {
    const top = add(new THREE.SphereGeometry(0.126 * sc, 18, 12), hair, r.head, 0, 0.132 * sc, -0.022 * sc);
    top.scale.set(1.02, 0.96, 1.02);
    const back = add(new THREE.SphereGeometry(0.122 * sc, 16, 12), hair, r.head, 0, hairStyle === 'vera' ? 0.022 * sc : 0.048 * sc, -0.036 * sc);
    back.scale.set(1.06, hairStyle === 'vera' ? 1.44 : 1.10, 0.78);
  } else {
    const cap = add(new THREE.SphereGeometry(0.120 * sc, 16, 12), hair, r.head, 0, 0.132 * sc, -0.022 * sc);
    cap.rotation.x = -0.22;
  }
  // Held props
  r.heldFolder = new THREE.Mesh(new THREE.BoxGeometry(0.24, 0.02, 0.30), mat(0xd2c092));
  r.heldFolder.position.set(0.04, -0.06, 0.10); r.heldFolder.visible = false; r.wristL.add(r.heldFolder);
  r.heldBook = new THREE.Mesh(new THREE.BoxGeometry(0.14, 0.022, 0.19), mat(0x223828));
  r.heldBook.position.set(0, -0.05, 0.06); r.heldBook.visible = false; r.wristR.add(r.heldBook);
  r.heldCard = new THREE.Mesh(new THREE.BoxGeometry(0.08, 0.005, 0.05), mat(0xf0e8cc));
  r.heldCard.position.set(0, -0.05, 0.05); r.heldCard.visible = false; r.wristR.add(r.heldCard);
  r.heldHandset = new THREE.Mesh(new THREE.BoxGeometry(0.04, 0.17, 0.04), mat(0xc8c4b4));
  r.heldHandset.position.set(0, -0.06, 0.03); r.heldHandset.visible = false; r.wristR.add(r.heldHandset);
  return r;
}

const CAST = {
  harada: figure({ height: 1.63, coat: 0xe6e4dc, legs: 0x363a3e, skin: 0xd0b69e, hair: 0x7e8488, kind: 'harada', shirt: null, hairStyle: 'bob' }),
  jack: figure({ height: 1.80, coat: 0x262a2c, legs: 0x1e2022, skin: 0xc8aa92, hair: 0x36322e, kind: 'jack', shirt: 0xe2dfd4, longCoat: true }),
  vera: figure({ height: 1.70, coat: 0x24292c, legs: 0x181a1c, skin: 0xdac2aa, hair: 0xd6c086, kind: 'vera', shirt: 0xe2dac8, longCoat: true, hairStyle: 'vera' }),
  clerk: figure({ height: 1.69, coat: 0x787e80, legs: 0x282c30, skin: 0xcab098, hair: 0x202022, kind: 'clerk', shirt: 0xe4e2da }),
  rep1: figure({ height: 1.70, coat: 0x565a58, legs: 0x2a2e30, skin: 0xc2a890, hair: 0x8c9092, kind: 'rep', shirt: 0xe2e0d8 }),
  rep2: figure({ height: 1.72, coat: 0x4c504e, legs: 0x262a2c, skin: 0xbca28a, hair: 0x787c7e, kind: 'rep', shirt: 0xe2e0d8 }),
  rep3: figure({ height: 1.68, coat: 0xd8dad6, legs: 0x282c30, skin: 0xc0a68e, hair: 0x666a6c, kind: 'rep', shirt: null }),
  rep4: figure({ height: 1.71, coat: 0xd6d8d4, legs: 0x2a2e30, skin: 0xc4aa92, hair: 0x505254, kind: 'rep', shirt: null }),
};
for (const r of Object.values(CAST)) { r.root.visible = false; scene.add(r.root); }

function resetPose(r) {
  r.root.rotation.set(0, 0, 0);
  r.hips.position.set(0, r.legLen, 0); r.hips.rotation.set(0, 0, 0);
  r.legL.rotation.set(0, 0, 0); r.legR.rotation.set(0, 0, 0);
  r.kneeL.rotation.set(0, 0, 0); r.kneeR.rotation.set(0, 0, 0);
  r.spine.rotation.set(0, 0, 0); r.neck.rotation.set(0, 0, 0); r.head.rotation.set(0, 0, 0);
  for (const s of ['L', 'R']) { r['shoulder' + s].rotation.set(0, 0, s === 'L' ? 0.08 : -0.08); r['elbow' + s].rotation.set(0, 0, 0); }
  if (r.coatSkirt) { r.coatSkirt.rotation.x = 0; r.coatSkirt.position.set(0, r.kind === 'vera' ? -0.22 : -0.14, 0); }
  r.heldFolder.visible = r.heldBook.visible = r.heldCard.visible = r.heldHandset.visible = false;
}
function pose(r, kind, x, z, heading, extra = {}) {
  resetPose(r); r.root.visible = true;
  r.root.position.set(x, extra.y || 0, z); r.root.rotation.y = heading;
  if (kind === 'sit' || kind === 'sitPhone' || kind === 'sitType' || kind === 'sitTalk') {
    r.hips.position.y = 0.45;
    r.legL.rotation.set(-1.42, 0, 0.06); r.legR.rotation.set(-1.42, 0, -0.06);
    r.kneeL.rotation.x = r.kneeR.rotation.x = 1.38;
    if (r.coatSkirt) { r.coatSkirt.rotation.x = -0.78; r.coatSkirt.position.set(0, -0.08, 0.14); }
    r.spine.rotation.x = kind === 'sitType' ? 0.16 : 0.04;
    if (kind === 'sitPhone') {
      r.shoulderR.rotation.set(-1.75, 0, 0.30); r.elbowR.rotation.x = -1.75;
      r.shoulderL.rotation.x = -0.58; r.elbowL.rotation.x = -0.72;
    } else if (kind === 'sitType') {
      for (const s of ['L', 'R']) { r['shoulder' + s].rotation.x = -0.68; r['elbow' + s].rotation.x = -0.88; }
    } else if (kind === 'sitTalk') {
      r.shoulderL.rotation.set(-0.78, -0.20, 0.14); r.elbowL.rotation.x = -1.05;
      r.shoulderR.rotation.set(-0.62, 0.18, -0.10); r.elbowR.rotation.x = -0.82;
    } else {
      for (const s of ['L', 'R']) { r['shoulder' + s].rotation.x = -0.58; r['elbow' + s].rotation.x = -0.78; }
    }
  } else if (kind === 'walk') {
    r.legL.rotation.x = -0.44; r.kneeL.rotation.x = 0.18;
    r.legR.rotation.x = 0.38; r.kneeR.rotation.x = 0.28;
    r.shoulderL.rotation.x = 0.28; r.elbowL.rotation.x = -0.18;
    r.shoulderR.rotation.x = -0.32; r.elbowR.rotation.x = -0.22;
    r.spine.rotation.x = 0.05;
  } else if (kind === 'offer') {
    r.shoulderR.rotation.set(-1.05, 0.12, -0.05); r.elbowR.rotation.x = -0.32;
    r.shoulderL.rotation.x = -0.12;
  } else if (kind === 'holdFiles') {
    r.shoulderL.rotation.set(-0.62, -0.28, 0.10); r.elbowL.rotation.x = -1.25;
    r.shoulderR.rotation.set(-0.56, 0.34, -0.10); r.elbowR.rotation.x = -1.22;
  } else if (kind === 'handoff') {
    r.shoulderL.rotation.set(-0.88, -0.18, 0.05); r.elbowL.rotation.x = -0.48;
    r.shoulderR.rotation.set(-0.88, 0.18, -0.05); r.elbowR.rotation.x = -0.48;
  } else if (kind === 'copy') {
    r.spine.rotation.x = 0.14;
    r.shoulderL.rotation.set(-0.82, -0.15, 0.10); r.elbowL.rotation.x = -0.65;
    r.shoulderR.rotation.set(-0.92, 0.12, -0.08); r.elbowR.rotation.x = -0.48;
  }
  if (extra.turnHead) r.head.rotation.y = extra.turnHead;
  if (extra.nod) r.head.rotation.x = extra.nod;
  if (extra.folder) r.heldFolder.visible = true;
  if (extra.book) r.heldBook.visible = true;
  if (extra.card) r.heldCard.visible = true;
  if (extra.handset) r.heldHandset.visible = true;
}

const HD = { S: 0, N: Math.PI, E: Math.PI / 2, W: -Math.PI / 2 };
const head = (a, b) => Math.atan2(b[0] - a[0], b[1] - a[1]);

// ---------------------------------------------------------------- cameras (V1-V12)
const lensFov = (mm) => 2 * Math.atan(10.125 / mm) * 180 / Math.PI;
const cam = new THREE.PerspectiveCamera(lensFov(26), W / H, 0.08, 90);
function aimCam({ pos, target, mm }) {
  cam.fov = lensFov(mm || 26);
  cam.position.set(...pos);
  cam.lookAt(...target);
  cam.updateProjectionMatrix();
}

const CAMS = [
  { id: 'V1', name: 'bullpen-master', mm: 25, pos: [0.00, 1.38, 5.40], target: [0.00, 1.32, -5.60],
    what: 'BULLPEN MASTER (straight N — locks s82/new-empty-newsroom, 104, 108): west rain windows L, 4 desk pods flanking 1.56 m aisle, D_EAST door R, 3 TVs (News / Weather / Baseball), 5-bay glass wall & Harada centered in D_OFFICE.' },
  { id: 'V2', name: 'entry-doors', mm: 24, pos: [0.58, 1.44, 7.55], target: [-0.28, 1.30, -5.60],
    what: 'ENTRY DOORS (NNW from south lobby — locks new-jack-walks-in-1): left glass door leaf with 東都新聞 / 編集局 flat on screen L, right leaf swung open north, straight sightline down aisle to Harada.' },
  { id: 'V3', name: 'aisle-reverse', mm: 25, pos: [0.00, 1.42, -2.55], target: [0.00, 1.30, 7.20],
    what: 'AISLE REVERSE (straight S — locks new-jack-walks-in-2): east glazed corridor partition L, 4 desk pods, double glass D_ENTRY opening to warm south elevator lobby ahead, west rain windows R.' },
  { id: 'V4', name: 'harada-doorway', mm: 30, pos: [0.00, 1.40, 0.95], target: [0.00, 1.28, -5.80],
    what: 'HARADA DOORWAY (closer N — locks new-jack-walks-in-3/4 & s53a/297): POD NW/NE foreground, open D_OFFICE hinged E, center Weather TV above, Harada behind executive desk & north rain blinds.' },
  { id: 'V5', name: 'bullpen-east', mm: 22, pos: [-3.40, 1.46, 4.35], target: [4.40, 1.24, 1.65],
    what: 'BULLPEN EAST (ESE across floor): POD SW & NW foreground, central aisle, POD SE & NE, east glazed corridor partition, D_EAST, and the open SE copy station bay.' },
  { id: 'V6', name: 'office-from-desk', mm: 24, pos: [0.00, 1.32, -6.55], target: [0.00, 1.26, 5.80],
    what: 'OFFICE REVERSE / HARADA POV (S, through glass wall — checks s53a/468 & s82/107-r1): across desk out into bullpen; east corridor wall L, 3 TV BACKS overhead, D_ENTRY ahead, west rain windows R.' },
  { id: 'V7', name: 'office-twoshot', mm: 26, pos: [2.95, 1.24, -5.45], target: [-1.80, 1.16, -5.45],
    what: 'OFFICE TWO-SHOT (W, east of 180° line — locks s53a/298 & s82/105): visitor ALWAYS screen L (glass wall edge behind), Harada ALWAYS screen R (north blinds behind), west rain window behind desk.' },
  { id: 'V8', name: 'office-ots-harada', mm: 40, pos: [0.80, 1.28, -4.12], target: [-0.02, 1.18, -6.32],
    what: 'OTS HARADA (NNW, east of 180° line — locks s53a/469 & s82/510): past visitor’s right shoulder onto Harada, nameplate, Kondo photo & cassette; backlit north rain-blinds window behind.' },
  { id: 'V9', name: 'office-ots-visitor', mm: 40, pos: [0.58, 1.28, -6.94], target: [0.04, 1.18, -4.62],
    what: 'OTS VISITOR (SSW, east of 180° line — locks s82/511, 106, 509): past Harada’s left shoulder onto Jack/Vera with cassette player; 5-bay glass wall, blinds, bullpen desks & TV backs behind.' },
  { id: 'V10', name: 'copy-edge-north', mm: 21, pos: [3.28, 1.46, 5.40], target: [-0.05, 1.26, -5.20],
    what: 'SE COPY EDGE NORTH (NNW — locks s82a/300 & 512): photocopier right foreground, west rain windows & desks left, direct sightline across bullpen through Harada’s glass wall to Jack inside.' },
  { id: 'V11', name: 'copier-closeup', mm: 34, pos: [2.62, 1.38, 1.48], target: [4.04, 1.04, 3.30],
    what: 'COPIER CLOSE-UP (SSE — locks s82a/301): cork noticeboard & open photocopier lid left, green notebook on glowing scan bar, copy output tray center-right, east walkway & south lobby behind.' },
  { id: 'V12', name: 'copy-handoff', mm: 26, pos: [2.88, 1.40, 5.10], target: [2.98, 1.26, 2.00],
    what: 'COPY HANDOFF (N across copy walkway — locks s82a/302): Vera L, Harada R exchanging manila folder of copies, open photocopier & copy clerk behind R, glazed corridor & bullpen behind L.' },
];

const STILLS = [
  ...CAMS.map((c) => ({ cam: c, light: 'overcast', state: STATE_DAY, name: `${c.id}-${c.name}-day` })),
  ...CAMS.map((c) => ({ cam: c, light: 'night', state: STATE_NIGHT, name: `${c.id}-${c.name}-night` })),
];

const OVERS = [
  { pos: [0.9, 13.0, 14.8], target: [0.9, 0.7, 0.3], mm: 28, hide: { showRoof: false, showSouth: false, showNorth: true, showWest: true, showEast: true, showExt: false } },
  { pos: [0.9, 13.0, 14.8], target: [0.9, 0.7, 0.3], mm: 28, hide: { showRoof: false, showSouth: false, showNorth: true, showWest: true, showEast: true, showExt: false } },
  { pos: [1.0, 12.6, -14.6], target: [0.9, 0.7, 0.6], mm: 28, hide: { showRoof: false, showSouth: true, showNorth: false, showWest: true, showEast: true, showExt: false } },
];

const PLAN = { x0: -9.4, x1: 11.6, z0: -8.9, z1: 9.6 };
const ortho = new THREE.OrthographicCamera(-1, 1, 1, -1, 0.1, 60);
function aimPlan() {
  const cx = (PLAN.x0 + PLAN.x1) / 2, cz = (PLAN.z0 + PLAN.z1) / 2;
  const pw = PLAN.x1 - PLAN.x0, ph = PLAN.z1 - PLAN.z0;
  const a = W / H;
  let hw = pw / 2, hh = ph / 2;
  if (a > pw / ph) hw = hh * a; else hh = hw / a;
  ortho.left = -hw; ortho.right = hw; ortho.top = hh; ortho.bottom = -hh;
  ortho.position.set(cx, 28, cz);
  ortho.up.set(0, 0, -1); // NORTH UP (-z)
  ortho.lookAt(cx, 0, cz);
  ortho.updateProjectionMatrix();
}

// ---------------------------------------------------------------- blocking sequences (6) & staged shots (8)
const REPS_BASE = [
  ['rep1', 'sitType', -1.38, -0.04, HD.N],
  ['rep2', 'sitType', 1.38, -0.04, HD.N],
  ['rep3', 'sitType', -2.58, -0.04, HD.N],
  ['rep4', 'sitType', 2.58, -1.86, HD.S],
];

const BLOCKS = [
  {
    id: 's53a-arrive', title: 's53a: Vera arrives with Kondo’s card (297)',
    state: STATE_S53A,
    figures: [
      ['harada', 'sitPhone', 0.00, -6.32, HD.S, { handset: true }],
      ['vera', 'offer', 0.18, -3.55, HD.N, { card: true }],
      ...REPS_BASE,
    ],
    paths: [
      { who: 'vera', color: '#eb5c52', pts: [[0.45, 7.20], [0.45, 5.20], [0.10, 0.20], [0.18, -3.55]], label: '1 Vera enters D_ENTRY, walks straight up central aisle to D_OFFICE holding Kondo’s card' },
    ],
    notes: [[0.00, -6.70, 'HARADA (phone)'], [0.35, -3.00, 'VERA (card)'], [0.00, 7.45, 'D_ENTRY (lobby)']],
  },
  {
    id: 's53a-talk', title: 's53a: Office interview & card on desk (468 / 469 / 298 / 299)',
    state: STATE_S53A,
    figures: [
      ['harada', 'sit', 0.00, -6.32, HD.S],
      ['vera', 'sit', 0.14, -4.62, HD.N],
      ['rep1', 'sitType', -1.38, -0.04, HD.N],
      ['rep2', 'sitType', 1.38, -0.04, HD.N],
    ],
    paths: [
      { who: 'line', color: '#eb5c52', pts: [[0.00, -7.10], [0.00, -3.95]], label: '1 180° axis (x = 0): V7, V8, V9 stay EAST — Vera always LEFT, Harada always RIGHT', dashed: true },
      { who: 'vera', color: '#f2c666', pts: [[0.18, -3.55], [0.14, -4.62]], label: '2 Vera sits south of desk; writes number on back of Kondo’s card beside photo (299)' },
    ],
    notes: [[0.00, -6.75, 'HARADA'], [0.18, -4.18, 'VERA'], [2.60, -5.45, 'V7/V8/V9 (EAST)']],
  },
  {
    id: 's82-walkin', title: 's82: Jack strides straight in (new-jack-walks-in-1..4)',
    state: STATE_S82,
    figures: [
      ['harada', 'sit', 0.00, -6.32, HD.S],
      ['jack', 'walk', 0.12, 1.80, HD.N],
      ...REPS_BASE,
    ],
    paths: [
      { who: 'jack', color: '#76d6ea', pts: [[0.48, 7.35], [0.48, 5.55], [0.05, 1.80], [0.16, -4.62]], label: '1 Jack pushes right leaf of D_ENTRY, walks straight north without stopping into D_OFFICE' },
    ],
    notes: [[0.00, -6.70, 'HARADA'], [0.05, 2.35, 'JACK (stride)'], [-0.65, 6.25, 'KANJI leaf (L)']],
  },
  {
    id: 's82-tape', title: 's82: The cassette tape & confession (104..108 / 509..511)',
    state: STATE_S82,
    figures: [
      ['harada', 'sit', 0.00, -6.32, HD.S],
      ['jack', 'sitTalk', 0.18, -4.62, head([0.18, -4.62], [0.00, -6.32])],
      ['rep1', 'sitType', -1.38, -0.04, HD.N],
      ['rep2', 'sitType', 1.38, -0.04, HD.N],
    ],
    paths: [
      { who: 'line', color: '#eb5c52', pts: [[0.00, -7.10], [0.00, -3.95]], label: '1 180° axis (x = 0): Jack LEFT (glass/TVs behind in V9), Harada RIGHT (blinds in V8)', dashed: true },
    ],
    notes: [[-1.70, -5.60, 'TAPE + PHOTO'], [2.55, -5.45, 'V7/V8/V9 (EAST)']],
  },
  {
    id: 's82a-copy', title: 's82a: Two hours later — notebook photocopied (300 / 301 / 512)',
    state: STATE_S82A,
    figures: [
      ['jack', 'sitTalk', 0.18, -4.62, head([0.18, -4.62], [0.00, -6.32]), { turnHead: -0.25 }],
      ['vera', 'holdFiles', 2.82, 2.25, head([2.82, 2.25], [0.18, -4.62]), { folder: true, book: true }],
      ['harada', 'stand', 2.18, 2.10, head([2.18, 2.10], [0.18, -4.62])],
      ['clerk', 'copy', 3.44, 3.00, HD.E],
      ['rep1', 'sitType', -1.38, -0.04, HD.N],
      ['rep3', 'sitType', -2.58, -0.04, HD.N],
    ],
    paths: [
      { who: 'sight', color: '#76d6ea', pts: [[2.82, 2.25], [1.45, -3.80], [0.18, -4.62]], label: '1 V10 sightline: Vera watches Jack through glass bay 4 while clerk scans notebook', dashed: true },
      { who: 'harada', color: '#f2c666', pts: [[0.00, -6.32], [0.00, -3.30], [3.55, -2.50], [3.55, 1.40], [2.18, 2.10]], label: '2 Harada exits D_OFFICE, pulls door shut behind her, walks down east walkway to copier' },
    ],
    notes: [[0.18, -5.05, 'JACK (talking)'], [2.50, 1.65, 'HARADA + VERA'], [3.96, 3.72, 'COPIER (ON)']],
  },
  {
    id: 's82a-handoff', title: 's82a: Copies handed over; original to safe downstairs (302)',
    state: { ...STATE_S82A, copier: { open: true, scanning: false, notebook: false, output: true } },
    figures: [
      ['jack', 'sitTalk', 0.18, -4.62, head([0.18, -4.62], [0.00, -6.32])],
      ['vera', 'handoff', 2.22, 2.95, HD.E],
      ['harada', 'handoff', 3.02, 2.95, HD.W, { folder: true }],
      ['clerk', 'stand', 3.48, 2.12, HD.S, { book: true }],
    ],
    paths: [
      { who: 'safe', color: '#66cc80', pts: [[3.48, 2.12], [3.80, -1.28], [5.60, -1.28], [5.60, -6.80]], label: '1 Original notebook goes via D_EAST north corridor to stairwell & safe downstairs (b1407)', dashed: true },
      { who: 'vera', color: '#eb5c52', pts: [[2.22, 2.95], [2.22, 4.90], [0.48, 4.90], [0.48, 7.40]], label: '2 Vera exits D_ENTRY with warm folder of photocopies to confront Kurose (s83)' },
    ],
    notes: [[2.62, 3.50, 'FOLDER'], [5.60, -6.35, 'SAFE (stairs)']],
  },
];

const SHOTS = [
  { id: 's53a-door', cam: 'V4', light: 'overcast', state: STATE_S53A,
    title: 's53a-door (V4): Vera stands at D_OFFICE with Kondo’s card; Harada on phone (297)',
    figures: [['harada', 'sitPhone', 0.00, -6.32, HD.S, { handset: true }], ['vera', 'offer', 0.24, -3.55, head([0.24, -3.55], [0.00, -6.32]), { card: true }], ...REPS_BASE] },
  { id: 's53a-twoshot', cam: 'V7', light: 'overcast', state: STATE_S53A,
    title: 's53a-twoshot (V7): 180° lock — Vera L (glass wall edge), Harada R (north blinds), photo & card (298)',
    figures: [['harada', 'sit', 0.00, -6.32, HD.S], ['vera', 'sit', 0.14, -4.62, HD.N]] },
  { id: 's82-entry', cam: 'V2', light: 'overcast', state: STATE_S82,
    title: 's82-entry (V2): Jack enters past Toto Shimbun kanji glass door (no street rain — lobby behind)',
    figures: [['harada', 'sit', 0.00, -6.32, HD.S], ['jack', 'walk', 0.34, 5.25, HD.N, { turnHead: -0.06 }], ...REPS_BASE] },
  { id: 's82-master', cam: 'V1', light: 'overcast', state: STATE_S82,
    title: 's82-master (V1): hero wide matching new-empty-newsroom / 104 / 108 — 2 reporters, Jack & Harada centered',
    figures: [['harada', 'sit', 0.00, -6.32, HD.S], ['jack', 'sitTalk', 0.24, -4.62, head([0.24, -4.62], [0.00, -6.32])], ['rep1', 'sitType', -1.38, -0.04, HD.N], ['rep2', 'sitType', 1.38, -0.04, HD.N]] },
  { id: 's82-reverse', cam: 'V3', light: 'overcast', state: STATE_S82,
    title: 's82-reverse (V3): Jack strides north down central aisle from D_ENTRY (matches new-jack-walks-in-2)',
    figures: [['jack', 'walk', 0.02, 1.35, HD.N], ['rep1', 'sitType', -1.38, -0.04, HD.N], ['rep2', 'sitType', 1.38, -0.04, HD.N]] },
  { id: 's82-ots-jack', cam: 'V9', light: 'overcast', state: STATE_S82,
    title: 's82-ots-jack (V9): past Harada onto Jack & cassette; glass wall, bullpen & TV backs behind (511)',
    figures: [['harada', 'sit', 0.00, -6.32, HD.S], ['jack', 'sitTalk', 0.14, -4.62, head([0.14, -4.62], [0.00, -6.32])], ['rep1', 'sitType', -1.38, -0.04, HD.N], ['rep2', 'sitType', 1.38, -0.04, HD.N]] },
  { id: 's82a-edge', cam: 'V10', light: 'late', state: STATE_S82A,
    title: 's82a-edge (V10): Harada & Vera at SE edge beside copier watching Jack through glass wall (300 / 512)',
    figures: [['jack', 'sitTalk', 0.18, -4.62, head([0.18, -4.62], [0.00, -6.32]), { turnHead: -0.20 }], ['vera', 'holdFiles', 2.86, 2.35, head([2.86, 2.35], [0.18, -4.62]), { folder: true, book: true }], ['harada', 'stand', 2.22, 2.20, head([2.22, 2.20], [0.18, -4.62])], ['rep1', 'sitType', -1.38, -0.04, HD.N], ['rep3', 'sitType', -2.58, -0.04, HD.N]] },
  { id: 's82a-handoff', cam: 'V12', light: 'late', state: { ...STATE_S82A, copier: { open: true, scanning: false, notebook: false, output: true } },
    title: 's82a-handoff (V12): Harada hands Vera folder of copies; clerk & open copier right (302)',
    figures: [['vera', 'handoff', 2.22, 2.95, HD.E], ['harada', 'handoff', 3.02, 2.95, HD.W, { folder: true }], ['clerk', 'stand', 3.48, 2.15, HD.S, { book: true }]] },
];

function placeBlock(b) {
  setState(b.state);
  for (const [who, kind, x, z, hd, extra] of b.figures) pose(CAST[who], kind, x, z, hd || 0, extra || {});
}

// ---------------------------------------------------------------- plan metadata anchors
const ANCHORS = {
  'office': [0.00, 0.05, -5.60],
  'harada desk': [0.00, 0.74, -5.60],
  'office door': [0.00, 1.1, BZ0],
  'glass wall': [0.00, 1.4, BZ0],
  'north win': [0.00, 1.6, HZ0],
  'west win': [X0, 1.6, 0.98],
  'tv1': [TV_X[0], TV_Y, TV_Z],
  'tv2': [TV_X[1], TV_Y, TV_Z],
  'tv3': [TV_X[2], TV_Y, TV_Z],
  'pod nw': [-1.98, 0.74, -0.95],
  'pod ne': [1.98, 0.74, -0.95],
  'kondo desk': [1.38, 0.74, -1.30],
  'pod sw': [-1.98, 0.74, 2.75],
  'pod se': [1.38, 0.74, 2.75],
  'aisle': [0.00, 0.05, 0.90],
  'east door': [X1, 1.1, -1.28],
  'copier': [COPIER.x, 1.0, COPIER.z],
  'entry doors': [0.00, 1.1, BZ1],
  'lobby': [0.00, 0.05, 7.00],
  'elevator': [0.00, 1.1, LZ1],
  'corridor': [5.60, 0.05, 0.40],
  'stairs': [5.60, 1.1, HZ0],
  'bullpen': [0.00, 0.05, 4.40],
  'fax': [-4.10, 0.95, 0.45],
  'bookcase': [4.18, 1.0, -5.50],
};

function project(p, c) {
  const v = new THREE.Vector3(...p).project(c);
  return [Math.round((v.x + 1) / 2 * W), Math.round((1 - v.y) / 2 * H), v.z < 1 && v.z > -1];
}

let shot = 'stills', current = null;

function applyVis({ showRoof = true, showSouth = true, showNorth = true, showWest = true, showEast = true, showExt = true } = {}) {
  roof.visible = showRoof;
  southWall.visible = showSouth;
  northWall.visible = showNorth;
  westWall.visible = showWest;
  eastWall.visible = showEast;
  extCtx.visible = showExt;
}

function drawStill(i) {
  const s = STILLS[i];
  setLight(s.light); setState(s.state);
  applyVis({ showRoof: true, showSouth: true, showNorth: true, showWest: true, showEast: true, showExt: true });
  aimCam(s.cam);
  renderer.render(scene, cam);
  current = { kind: 'still', i, name: s.name, light: s.light, cam: s.cam, camera: cam };
}
function drawPlan(block = null) {
  setLight('plan');
  if (block) placeBlock(block);
  else setState(STATE_DAY);
  applyVis({ showRoof: false, showSouth: true, showNorth: true, showWest: true, showEast: true, showExt: false });
  aimPlan();
  renderer.render(scene, ortho);
  current = { kind: block ? 'block' : 'plan', block, camera: ortho };
}
function drawOver(i) {
  const ov = OVERS[i] || OVERS[0];
  if (i === 0) { setLight('overcast'); setState(STATE_DAY); hemi.intensity = 1.35; fill.intensity = 0.50; }
  else if (i === 1) { setLight('night'); setState(STATE_NIGHT); hemi.intensity = 0.85; fill.intensity = 0.30; }
  else { setLight('overcast'); setState(STATE_S82A); hemi.intensity = 1.30; fill.intensity = 0.48; }
  applyVis(ov.hide);
  aimCam(ov);
  renderer.render(scene, cam);
  current = { kind: 'over', i, light: i === 1 ? 'night' : 'overcast', camera: cam };
}
function drawShot(i) {
  const s = SHOTS[i];
  setLight(s.light); setState(s.state);
  for (const [who, kind, x, z, hd, extra] of s.figures) pose(CAST[who], kind, x, z, hd || 0, extra || {});
  const c = CAMS.find((v) => v.id === s.cam);
  applyVis({ showRoof: true, showSouth: true, showNorth: true, showWest: true, showEast: true, showExt: true });
  aimCam(c);
  renderer.render(scene, cam);
  current = { kind: 'shot', i, name: s.id, title: s.title, light: s.light, cam: c, camera: cam };
}

window.GB = {
  ready: false,
  setShot(name) { shot = name; },
  frame(f) {
    if (shot === 'stills') drawStill(f);
    else if (shot === 'plan') drawPlan();
    else if (shot === 'block') drawPlan(BLOCKS[f]);
    else if (shot === 'over') drawOver(f);
    else if (shot === 'shots') drawShot(f);
    return renderer.domElement.toDataURL('image/png');
  },
  meta() {
    const c = current.camera;
    const out = { w: W, h: H, kind: current.kind, anchors: {}, cams: [] };
    for (const [k, p] of Object.entries(ANCHORS)) out.anchors[k] = project(p, c);
    for (const v of CAMS) out.cams.push({ id: v.id, name: v.name, what: v.what, mm: v.mm, pos: project(v.pos, c), target: project(v.target, c) });
    if (current.kind === 'still' || current.kind === 'shot') Object.assign(out, { name: current.name, title: current.title || '', light: current.light, cam: current.cam.id, what: current.cam.what });
    if (current.block) {
      const b = current.block;
      out.block = {
        id: b.id, title: b.title,
        paths: b.paths.map((p) => ({ ...p, px: p.pts.map(([x, z]) => project([x, 0.04, z], c)) })),
        notes: b.notes.map(([x, z, t]) => ({ text: t, px: project([x, 0.04, z], c) })),
      };
    }
    if (current.kind === 'plan' || current.kind === 'block') {
      const a = project([0, 0, 0], c), b2 = project([1, 0, 0], c);
      out.pxPerM = Math.hypot(b2[0] - a[0], b2[1] - a[1]);
      out.bullpen = [[X0, BZ0], [X1, BZ0], [X1, BZ1], [X0, BZ1]].map(([x, z]) => project([x, 0, z], c));
      out.office = [[X0, HZ0], [X1, HZ0], [X1, HZ1], [X0, HZ1]].map(([x, z]) => project([x, 0, z], c));
      out.corridor = [[CX0, HZ0], [CX1, HZ0], [CX1, LZ1], [CX0, LZ1]].map(([x, z]) => project([x, 0, z], c));
      out.lobby = [[X0, LZ0], [CX0, LZ0], [CX0, LZ1], [X0, LZ1]].map(([x, z]) => project([x, 0, z], c));
      out.sightline = [[2.82, 1.45, 2.25], [0.18, 1.25, -4.62]].map((p) => project(p, c));
      out.axis180 = [[0.00, 0.04, -7.25], [0.00, 0.04, -3.90]].map((p) => project(p, c));
    }
    return out;
  },
  stills: () => STILLS.map((s, i) => ({ i, name: s.name, what: s.cam.what })),
  blocks: () => BLOCKS.map((b, i) => ({ i, id: b.id, title: b.title })),
  shots: () => SHOTS.map((s, i) => ({ i, id: s.id, title: s.title, cam: s.cam, light: s.light })),
  info: () => ({ w: W, h: H, stills: STILLS.length, blocks: BLOCKS.length, shots: SHOTS.length, cams: CAMS.map((c) => c.id + ' ' + c.name) }),
  _viewer: {
    scene, renderer, cam, ortho, CAMS, OVERS, BLOCKS, SHOTS,
    STATE_DAY, STATE_NIGHT, STATE_S53A, STATE_S82, STATE_S82A,
    setLight, setState, setDoors, setBlinds, setCopier, applyVis, aimCam, placeBlock, pose, CAST, lensFov,
    hemi, fill,
  },
};
setLight('overcast'); setState(STATE_DAY);
window.GB.ready = true;
