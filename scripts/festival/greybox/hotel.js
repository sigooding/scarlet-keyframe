// Grey-box set: The old hotel by the station — lounge bar, marble lobby, staff pantry & street entrance (night, rain).
// Scenes: nw_s66 (491, 492, 233, 278), nw_s72 (497, 69, 1176, 1177, 498, 499, 70),
//         nw_song_bad-guy_01..08 (72-01..72-05, 73-01, 73-02, s73/69-vera-runs), nw_song_bad-guy_43 (75-02 / s75/78).
// Units are metres. x = east, y = up, z = south (north is -z), matching lane.js, bar.js, office.js, s6.js and kaneko.js.
//
// SPATIAL RULES (reconciled from public/film/img/vera_run_new/style-sheets/loc-hotel.jpg [3-panel triptych],
// s66/491, s66/492, s66/233, s66/278, s72/497, s72/69, uncut/1176, 72-04, vera_run_new/73-01, s73/69, s75/78,
// plus director notes locking the east seating bay from 492 and the west-wall piano from 1176):
//   1. THREE CONNECTED ZONES ON A NORTH-EAST CORNER PLOT (interior y = 0.00):
//      - WEST: Hotel lounge bar, 10.60 x 7.30 m (x -4.20..+6.40, z -3.10..+4.20), soffit H 3.05 m,
//        primary coffered tray H 3.42 m with 2-tier cream-amber drum chandelier + secondary east-bay coffer,
//        taupe patterned carpet, olive-sage walls. Includes the east seating bay (x +3.08..+6.40, z -3.10..+0.45)
//        at the right end of the bar so Vera has a seated lounge area directly to her right as she enters
//        through D_LOUNGE (matching s66/492 & 72-04).
//      - EAST: Marble lobby, pulled east to 5.60 x 7.30 m (x +6.40..+12.00, z -3.10..+4.20), H 3.35 m, veined
//        marble tiles. Separates the lounge from the street (rejects 73-02 & 72-05/75-02 triptych fusion).
//      - SOUTH/WEST EXTERIOR: Rusticated grey Showa stone facade (z +4.20..+4.54, x -4.54..-4.20),
//        2 wet stone steps down from y = 0.00 threshold landing (tread y = -0.14) to wet sidewalk (y = -0.28),
//        granite kerb to wet asphalt road (y = -0.42), 3-panel glowing amber marquee canopy, distant elevated railway.
//      - BACK-OF-HOUSE: Dim staff pantry behind D_STAFF (x -2.40..+0.70, z -4.30..-3.10, H 2.65 m).
//   2. LOUNGE BAR, WEST-WALL PIANO & WINDOWS:
//      - Black glossy upright piano rotated 90 deg flush against the WEST wall (x -3.74, z -1.90, keys facing E;
//        pianist sits at x -3.00 facing W toward the rain window, matching 1176-something-slow.jpg).
//      - North wall W -> E along z = -3.10: olive NW corner, brass-framed frosted staff door D_STAFF
//        (x -1.72..-0.66, H 2.36 m) opening N into dim pantry, fluted dark-walnut clock pier (x -0.44..+0.76) with
//        round analog clock (x +0.16, y 2.18, d 0.48 m), backlit recessed bottle shrine (x +0.76..+3.08), and
//        2-bay curtained north rain window N_WIN (x +3.92..+5.56) behind the east seating bay (matching 492 & 72-04).
//      - Straight fluted walnut bar (x -1.28..+3.02, 4.30 m; overhanging top z -1.82..-1.02, y 1.08 m; brass foot
//        rail y 0.19 m; closed fluted-walnut east L-return at x +2.86..+3.02 with wrap-around foot rail separating
//        the 0.84 m behind-bar aisle from the east seating bay; generous ~1.52 m W pass-through past piano bench).
//      - 5 oxblood leather stools on black trumpet bases (z -0.68, y 0.75; x -0.76, -0.02, +0.72, +1.46, +2.20).
//        STOOL 3 (+0.72) = Vera's seat (nudged askew in closed state). STOOL 4 (+1.46) = pale-blue J-handle umbrella.
//      - Main 3-bay rain window on the WEST wall (z -2.30..+2.10, y 0.68..2.78); solid olive-sage south lounge wall
//        with brass pilasters, wall mouldings & 3 ribbed sconces (no south lounge window).
//   3. EAST SEATING BAY & THRESHOLD (x = +6.40, lounge W <-> lobby E):
//      - East seating bay (GRP E, x +3.08..+6.40, z -3.10..+0.45): right at the east end of the bar, directly to
//        Vera's right on entry (4 green club chairs, round walnut lamp table, foreground small round lamp table,
//        slender brass pedestal side lamp against the walnut pier, potted palm by shrine cheek — matching s66/492).
//      - Threshold at x = +6.40: solid olive wall w/ brass-framed mirror (z -3.10..-0.22), dark fluted walnut pier
//        (z -0.22..+0.45) + white-lily pedestal just inside lounge, open brass-glass double doors D_LOUNGE
//        (z +0.45..+2.55, H 2.72 m, swinging E into lobby, dark doormat inside), and open 4-post brass stanchion
//        rail with cone-cap finials (z +2.55..+4.20) bordering SE seating GRP F (matching 73-01 right edge).
//   4. LOBBY & CONTINUOUS EXIT SIGHTLINE (locked by 73-01 & s73/69):
//      - Looking S (V9, 73-01): fluted walnut reception desk + 3 brass dome lamps + pigeonhole key rack + clerk on
//        screen LEFT (E wall, x +12.00); brass stanchions + GRP F lounge seating on screen RIGHT (W, x +6.40);
//        grand brass-glass D_STREET (x +8.35..+10.05, H 2.65 m, swing outward S) + sidelights + 2 palms AHEAD (S).
//      - Looking N (V10): brass elevator double doors (x +7.75..+9.25) + NE recessed side corridor alcove.
//      - Continuous V11 diagonal sightline: past Vera's glass & pale-blue umbrella on stool 4 -> south of the east
//        seating bay -> open D_LOUNGE -> marble lobby -> D_STREET (fixes the impossible duplicated bar in 72-05).
//      - Exiting S through D_STREET and turning E keeps the stone hotel facade on Vera's left; viewing ENE from SW
//        sidewalk (V12) keeps the facade, amber canopy & 2 steps screen LEFT and elevated tracks/signal screen RIGHT.
//
// Jobs (GB.setShot):
//   'stills' — frame i renders STILLS[i]: empty set from V1-V12 across service (10:00) and closed (1:15) = 24 frames.
//   'plan'   — top-down orthographic plan, north UP (lounge left, lobby right, street bottom). No baked text labels;
//              hotel-sheets.py draws all labels, camera cones, compass, scale bar and rules from GB.meta().
//   'block'  — frame i renders BLOCKS[i], top-down, with the cast posed and paths/notes in GB.meta().
//   'over'   — 3D dollhouse cutaways: 0 = south cutaway (service 10:00), 1 = south cutaway (closed 1:15),
//              2 = reverse north cutaway (late 11:52, north wall hidden to show south facade, canopy & street doors).
//   'shots'  — frame i renders SHOTS[i]: 8 staged set cameras with faceless scale mannequins in place.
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
scene.background = new THREE.Color(0x090d11);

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
function cyl(rt, rb, h, x, y, z, m, { cast = true, receive = true, seg = 16, parent = scene } = {}) {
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
let seed = 73;
const rnd = () => ((seed = (seed * 16807) % 2147483647) / 2147483647);

// ---------------------------------------------------------------- dimensions
const EWT = 0.34;                                // exterior stone wall thickness
const IWT = 0.16;                                // interior partition thickness
// Floor levels
const Y_INT = 0.00;
const Y_STEP1 = -0.14;                           // 1st step tread down (2 risers total per loc-hotel R-panel)
const Y_WALK = -0.28;                            // wet sidewalk
const Y_ROAD = -0.42;                            // wet asphalt road (0.14 m kerb drop)
// Lounge (west, including 3.30 m east seating wing right of bar for s66/492 & 72-04)
const LX0 = -4.20, LX1 = 6.40;                   // 10.60 m wide (east-west)
const LZ0 = -3.10, LZ1 = 4.20;                   // 7.30 m deep (north-south)
const LH = 3.05;                                 // soffit height
const LCOFF = 3.42;                              // recessed coffered tray height
// Lobby (east — pulled back +3.30 m east from bar end)
const BX0 = LX1, BX1 = LX1 + 5.60;               // 5.60 m wide (6.40..12.00)
const BZ0 = -3.10, BZ1 = 4.20;                   // 7.30 m deep (north-south)
const BH = 3.35;                                 // lobby ceiling height
const S = BX0 - 3.10;                            // +3.30 m eastward shift for lobby & exterior x coords
// Back-of-house staff pantry (behind D_STAFF)
const PX0 = -2.40, PX1 = 0.70;
const PZ0 = -4.30, PZ1 = LZ0;
const PH = 2.65;
// Key openings
const W_WIN = { z0: -2.30, z1: 2.10, y0: 0.68, y1: 2.78 };
const N_WIN = { x0: 3.92, x1: 5.56, y0: 0.68, y1: 2.78 }; // 2-bay north rain window (east seating bay)
const D_STAFF = { x0: -1.72, x1: -0.66, h: 2.36 };
const D_LOUNGE = { z0: 0.45, z1: 2.55, h: 2.72 };
const D_STREET = { x0: 5.05 + S, x1: 6.75 + S, h: 2.65 }; // 8.35..10.05 (center 9.20)
const S_WIN_W = { x0: 3.32 + S, x1: 3.92 + S, y0: 0.56, y1: 2.76 };
const S_WIN_E = { x0: 7.78 + S, x1: 8.40 + S, y0: 0.56, y1: 2.76 };
// Bar & stools (straight, E-W, closed walnut east L-return at x = 3.02)
const BAR = { x0: -1.28, x1: 3.02, z0: -1.78, z1: -1.10, topZ0: -1.82, topZ1: -1.02, topY: 1.08 };
const BACK_Z1 = -2.62;                           // 0.84 m clear behind-bar aisle (-2.62..-1.78)
const STOOL_X = [-0.76, -0.02, 0.72, 1.46, 2.20];
const STOOL_Z = -0.68;
const STOOL_Y = 0.75;
const CLOCK_POS = [0.16, 2.18, BACK_Z1 + 0.03];
const CLOCK_R = 0.24;                            // 0.48 m diameter

// Visibility / wild-wall cutaway groups
const roof = new THREE.Group(); scene.add(roof);
const southWall = new THREE.Group(); scene.add(southWall);
const northWall = new THREE.Group(); scene.add(northWall);
const westWall = new THREE.Group(); scene.add(westWall);
const eastWall = new THREE.Group(); scene.add(eastWall);
const canopyGrp = new THREE.Group(); scene.add(canopyGrp);
const extDetails = new THREE.Group(); scene.add(extDetails);
const neighborGrp = new THREE.Group(); scene.add(neighborGrp);

// ---------------------------------------------------------------- procedural textures
// 1. Taupe-beige patterned hotel carpet
const carpetTex = canvasTex(512, 512, (g, w, h) => {
  g.fillStyle = '#7d6c56'; g.fillRect(0, 0, w, h);
  for (let i = 0; i < 220; i++) {
    const v = 96 + Math.floor(rnd() * 44);
    g.fillStyle = `rgba(${v},${Math.floor(v * 0.86)},${Math.floor(v * 0.68)},${0.08 + rnd() * 0.10})`;
    g.beginPath(); g.ellipse(rnd() * w, rnd() * h, 14 + rnd() * 52, 12 + rnd() * 44, rnd() * 3, 0, 7); g.fill();
  }
  // subtle geometric Showa diamond weave
  g.strokeStyle = 'rgba(78,64,48,0.22)'; g.lineWidth = 1.5;
  const step = 32;
  for (let y = 0; y <= h; y += step) {
    for (let x = 0; x <= w; x += step) {
      g.beginPath();
      g.moveTo(x + step / 2, y + 3); g.lineTo(x + step - 3, y + step / 2);
      g.lineTo(x + step / 2, y + step - 3); g.lineTo(x + 3, y + step / 2);
      g.closePath(); g.stroke();
      g.fillStyle = 'rgba(154,134,106,0.14)';
      g.fillRect(x + step / 2 - 2, y + step / 2 - 2, 4, 4);
    }
  }
}, [6.5, 4.5]);
const carpetMat = new THREE.MeshLambertMaterial({ map: carpetTex });

// 2. Veined cream-grey marble tiles (lobby)
const marbleTex = canvasTex(512, 512, (g, w, h) => {
  g.fillStyle = '#b4aba0'; g.fillRect(0, 0, w, h);
  const tiles = 4, ts = w / tiles;
  for (let ty = 0; ty < tiles; ty++) {
    for (let tx = 0; tx < tiles; tx++) {
      const x0 = tx * ts, y0 = ty * ts;
      const base = 166 + Math.floor(rnd() * 24);
      g.fillStyle = `rgb(${base + 6},${base},${base - 9})`;
      g.fillRect(x0 + 1, y0 + 1, ts - 2, ts - 2);
      for (let v = 0; v < 5; v++) {
        g.strokeStyle = `rgba(${104 + Math.floor(rnd() * 34)},${98 + Math.floor(rnd() * 30)},${90 + Math.floor(rnd() * 28)},${0.16 + rnd() * 0.22})`;
        g.lineWidth = 0.8 + rnd() * 1.8;
        g.beginPath();
        let px = x0 + rnd() * ts, py = y0;
        g.moveTo(px, py);
        for (let k = 1; k <= 4; k++) {
          px = Math.max(x0 + 2, Math.min(x0 + ts - 2, px + (rnd() - 0.5) * 44));
          py = y0 + (ts * k) / 4;
          g.lineTo(px, py);
        }
        g.stroke();
      }
      g.strokeStyle = 'rgba(72,66,58,0.42)'; g.lineWidth = 1.5;
      g.strokeRect(x0 + 0.75, y0 + 0.75, ts - 1.5, ts - 1.5);
    }
  }
}, [2.2, 2.8]);
const marbleMat = new THREE.MeshLambertMaterial({ map: marbleTex });

// 3. Olive-sage matte plaster walls
const oliveTex = canvasTex(512, 512, (g, w, h) => {
  g.fillStyle = '#3f4a37'; g.fillRect(0, 0, w, h);
  for (let i = 0; i < 140; i++) {
    const d = rnd() > 0.45 ? 10 : -10;
    g.fillStyle = `rgba(${63 + d},${74 + d},${55 + d},${0.08 + rnd() * 0.12})`;
    g.beginPath(); g.ellipse(rnd() * w, rnd() * h, 18 + rnd() * 72, 16 + rnd() * 64, rnd() * 3, 0, 7); g.fill();
  }
  const bgr = g.createLinearGradient(0, h * 0.78, 0, h);
  bgr.addColorStop(0, 'rgba(12,14,10,0)'); bgr.addColorStop(1, 'rgba(12,14,10,0.34)');
  g.fillStyle = bgr; g.fillRect(0, 0, w, h);
});
const oliveMat = new THREE.MeshLambertMaterial({ map: oliveTex });

// 4. Vertical fluted dark walnut (bar front, clock pier, reception desk)
const flutedTex = canvasTex(512, 512, (g, w, h) => {
  const step = 12;
  for (let x = 0; x < w; x += step) {
    const gr = g.createLinearGradient(x, 0, x + step, 0);
    gr.addColorStop(0.0, '#160d07');
    gr.addColorStop(0.32, '#3d2514');
    gr.addColorStop(0.62, '#2d1a0d');
    gr.addColorStop(1.0, '#120a05');
    g.fillStyle = gr; g.fillRect(x, 0, step, h);
  }
  for (let i = 0; i < 40; i++) {
    g.fillStyle = `rgba(88,52,26,${0.05 + rnd() * 0.08})`;
    g.fillRect(rnd() * w, 0, 2 + rnd() * 4, h);
  }
}, [2.4, 1.0]);
const flutedMat = new THREE.MeshLambertMaterial({ map: flutedTex });

const walnutTex = canvasTex(512, 256, (g, w, h) => {
  g.fillStyle = '#362012'; g.fillRect(0, 0, w, h);
  for (let i = 0; i < 95; i++) {
    const s = 34 + Math.floor(rnd() * 34);
    g.strokeStyle = `rgba(${s + 24},${s + 4},${s - 10},0.35)`;
    g.lineWidth = 1 + rnd() * 2.6;
    const y = rnd() * h;
    g.beginPath(); g.moveTo(0, y);
    g.bezierCurveTo(w * 0.35, y + (rnd() - 0.5) * 8, w * 0.65, y + (rnd() - 0.5) * 8, w, y); g.stroke();
  }
}, [2.0, 1.0]);
const walnutMat = new THREE.MeshLambertMaterial({ map: walnutTex });

// 5. Rusticated grey Showa ashlar stone facade
const stoneTex = canvasTex(512, 512, (g, w, h) => {
  g.fillStyle = '#2d3538'; g.fillRect(0, 0, w, h);
  const rows = 8, rh = h / rows;
  for (let r = 0; r < rows; r++) {
    const y0 = r * rh;
    const cols = 4, cw = w / cols, off = (r % 2) * (cw / 2);
    for (let c = -1; c <= cols; c++) {
      const x0 = c * cw + off;
      const v = 50 + Math.floor(rnd() * 22);
      g.fillStyle = `rgb(${v},${v + 8},${v + 10})`;
      g.fillRect(x0 + 3, y0 + 3, cw - 6, rh - 6);
      g.fillStyle = 'rgba(130,154,160,0.14)';
      g.fillRect(x0 + 3, y0 + 3, cw - 6, 4);
      g.strokeStyle = '#14191b'; g.lineWidth = 4;
      g.strokeRect(x0 + 1, y0 + 1, cw - 2, rh - 2);
    }
  }
  for (let i = 0; i < 48; i++) {
    g.fillStyle = `rgba(14,20,22,${0.12 + rnd() * 0.18})`;
    g.fillRect(rnd() * w, 0, 2 + rnd() * 6, h * (0.4 + rnd() * 0.6));
  }
}, [2.6, 1.1]);
const stoneMat = new THREE.MeshLambertMaterial({ map: stoneTex });

// 6. Wet sidewalk paving & wet asphalt
const walkTex = canvasTex(512, 512, (g, w, h) => {
  g.fillStyle = '#232a2e'; g.fillRect(0, 0, w, h);
  const s = 64;
  for (let y = 0; y < h; y += s) {
    for (let x = 0; x < w; x += s) {
      const v = 30 + Math.floor(rnd() * 18);
      g.fillStyle = `rgb(${v},${v + 7},${v + 10})`;
      g.fillRect(x + 2, y + 2, s - 4, s - 4);
    }
  }
  for (let i = 0; i < 36; i++) {
    g.fillStyle = rnd() > 0.5 ? 'rgba(68,128,142,0.14)' : 'rgba(182,132,74,0.10)';
    g.beginPath(); g.ellipse(rnd() * w, rnd() * h, 18 + rnd() * 58, 8 + rnd() * 28, 0, 0, 7); g.fill();
  }
}, [4.5, 2.0]);
const walkMat = new THREE.MeshLambertMaterial({ map: walkTex });

const roadTex = canvasTex(512, 512, (g, w, h) => {
  g.fillStyle = '#14191d'; g.fillRect(0, 0, w, h);
  for (let i = 0; i < 90; i++) {
    const pick = rnd();
    g.fillStyle = pick > 0.65 ? 'rgba(42,108,118,0.16)' : pick > 0.35 ? 'rgba(148,104,58,0.10)' : 'rgba(10,13,16,0.28)';
    g.beginPath(); g.ellipse(rnd() * w, rnd() * h, 24 + rnd() * 90, 8 + rnd() * 26, 0, 0, 7); g.fill();
  }
}, [5.0, 2.5]);
const roadMat = new THREE.MeshLambertMaterial({ map: roadTex });

// 7. Rain-streaked city night glass (west window)
const rainCityTex = canvasTex(768, 512, (g, w, h) => {
  const gr = g.createLinearGradient(0, 0, 0, h);
  gr.addColorStop(0, '#0c1c28'); gr.addColorStop(0.6, '#142c3c'); gr.addColorStop(1, '#10202b');
  g.fillStyle = gr; g.fillRect(0, 0, w, h);
  // distant building silhouettes & glowing windows
  for (let i = 0; i < 14; i++) {
    const bx = i * 58 - 10, bw = 42 + rnd() * 28, bh = 160 + rnd() * 280;
    g.fillStyle = `rgb(${10 + Math.floor(rnd() * 8)},${20 + Math.floor(rnd() * 10)},${28 + Math.floor(rnd() * 12)})`;
    g.fillRect(bx, h - bh, bw, bh);
    for (let wy = h - bh + 18; wy < h - 24; wy += 24) {
      for (let wx = bx + 6; wx < bx + bw - 10; wx += 14) {
        if (rnd() > 0.72) {
          g.fillStyle = rnd() > 0.35 ? 'rgba(208,214,186,0.52)' : 'rgba(228,176,102,0.48)';
          g.fillRect(wx, wy, 7, 11);
        }
      }
    }
  }
  // bokeh highlights
  for (let i = 0; i < 24; i++) {
    g.fillStyle = rnd() > 0.5 ? 'rgba(116,196,216,0.20)' : 'rgba(232,168,94,0.18)';
    g.beginPath(); g.arc(rnd() * w, h * 0.45 + rnd() * h * 0.5, 4 + rnd() * 10, 0, 7); g.fill();
  }
  // vertical rain streaks & droplets
  g.strokeStyle = 'rgba(186,222,238,0.28)'; g.lineWidth = 1.2;
  for (let i = 0; i < 180; i++) {
    const rx = rnd() * w, ry = rnd() * h, rl = 16 + rnd() * 68;
    g.beginPath(); g.moveTo(rx, ry); g.lineTo(rx - 2, ry + rl); g.stroke();
  }
  g.fillStyle = 'rgba(218,240,250,0.45)';
  for (let i = 0; i < 420; i++) {
    g.beginPath(); g.arc(rnd() * w, rnd() * h, 0.8 + rnd() * 1.8, 0, 7); g.fill();
  }
});
const rainCityMat = glow(0xffffff, { map: rainCityTex });

// 8. Pleated beige drape
const drapeTex = canvasTex(256, 512, (g, w, h) => {
  const step = 20;
  for (let x = 0; x < w; x += step) {
    const gr = g.createLinearGradient(x, 0, x + step, 0);
    gr.addColorStop(0.0, '#4f4232');
    gr.addColorStop(0.45, '#8c7a62');
    gr.addColorStop(0.72, '#73634e');
    gr.addColorStop(1.0, '#423628');
    g.fillStyle = gr; g.fillRect(x, 0, step, h);
  }
}, [1.2, 1.0]);
const drapeMat = new THREE.MeshLambertMaterial({ map: drapeTex });

// 9. Frosted glass (D_STAFF)
const frostedTex = canvasTex(256, 512, (g, w, h) => {
  const gr = g.createRadialGradient(w * 0.5, h * 0.42, 16, w * 0.5, h * 0.5, h * 0.62);
  gr.addColorStop(0, '#3a4a52'); gr.addColorStop(0.55, '#253137'); gr.addColorStop(1, '#141a1d');
  g.fillStyle = gr; g.fillRect(0, 0, w, h);
  for (let i = 0; i < 240; i++) {
    const v = 50 + Math.floor(rnd() * 48);
    g.fillStyle = `rgba(${v},${v + 12},${v + 16},0.06)`;
    g.beginPath(); g.arc(rnd() * w, rnd() * h, 6 + rnd() * 24, 0, 7); g.fill();
  }
});
const frostedMat = new THREE.MeshLambertMaterial({ map: frostedTex, transparent: true, opacity: 0.86, side: THREE.DoubleSide });

// 10. Warm mirrored back-bar panel (subtle reflected lamp & amber sheen)
const mirrorTex = canvasTex(512, 320, (g, w, h) => {
  const gr = g.createLinearGradient(0, 0, 0, h);
  gr.addColorStop(0, '#463119'); gr.addColorStop(0.5, '#684822'); gr.addColorStop(1, '#32200f');
  g.fillStyle = gr; g.fillRect(0, 0, w, h);
  // soft diagonal sheen
  g.fillStyle = 'rgba(255,214,142,0.10)';
  g.beginPath(); g.moveTo(w * 0.15, 0); g.lineTo(w * 0.36, 0); g.lineTo(w * 0.18, h); g.lineTo(w * 0.0, h); g.fill();
  g.beginPath(); g.moveTo(w * 0.64, 0); g.lineTo(w * 0.78, 0); g.lineTo(w * 0.62, h); g.lineTo(w * 0.50, h); g.fill();
  // reflected amber table lamp (matches 491/233)
  const rg = g.createRadialGradient(w * 0.38, h * 0.74, 6, w * 0.38, h * 0.74, 62);
  rg.addColorStop(0, 'rgba(255,204,112,0.78)'); rg.addColorStop(0.45, 'rgba(232,148,58,0.28)'); rg.addColorStop(1, 'rgba(0,0,0,0)');
  g.fillStyle = rg; g.fillRect(0, 0, w, h);
  g.fillStyle = 'rgba(255,216,138,0.68)';
  g.beginPath(); g.moveTo(w * 0.34, h * 0.68); g.lineTo(w * 0.42, h * 0.68);
  g.lineTo(w * 0.44, h * 0.80); g.lineTo(w * 0.32, h * 0.80); g.closePath(); g.fill();
});
const mirrorMat = glow(0xffffff, { map: mirrorTex });

// 11. Wooden pigeonhole key rack (reception E wall)
const keyRackTex = canvasTex(512, 256, (g, w, h) => {
  g.fillStyle = '#24140a'; g.fillRect(0, 0, w, h);
  const cols = 12, rows = 6, cw = w / cols, rh = h / rows;
  for (let r = 0; r < rows; r++) {
    for (let c = 0; c < cols; c++) {
      g.fillStyle = '#120a05';
      g.fillRect(c * cw + 4, r * rh + 4, cw - 8, rh - 8);
      if (rnd() > 0.25) {
        g.fillStyle = '#c89e48';
        g.fillRect(c * cw + cw * 0.44, r * rh + rh * 0.36, 4, 14);
        g.beginPath(); g.arc(c * cw + cw * 0.48, r * rh + rh * 0.32, 3.5, 0, 7); g.fill();
      }
      g.fillStyle = '#7e6036';
      g.fillRect(c * cw + cw * 0.32, r * rh + 1, cw * 0.36, 2.5);
    }
  }
  g.strokeStyle = '#3f2412'; g.lineWidth = 8; g.strokeRect(2, 2, w - 4, h - 4);
});
const keyRackMat = new THREE.MeshLambertMaterial({ map: keyRackTex });

// 12. Dynamic analog clock face (512x512 canvas)
const clockCanvas = document.createElement('canvas');
clockCanvas.width = 512; clockCanvas.height = 512;
const clockCtx = clockCanvas.getContext('2d');
const clockTex = new THREE.CanvasTexture(clockCanvas);
clockTex.colorSpace = THREE.SRGBColorSpace;
let clockHour = 10, clockMin = 0;

function setClock(h, m) {
  clockHour = ((h % 12) + 12) % 12;
  clockMin = ((m % 60) + 60) % 60;
  const g = clockCtx, cx = 256, cy = 256, r = 236;
  g.clearRect(0, 0, 512, 512);
  // cream dial
  const rg = g.createRadialGradient(cx - 24, cy - 30, 18, cx, cy, r);
  rg.addColorStop(0, '#ebe1c8'); rg.addColorStop(0.82, '#d8cab0'); rg.addColorStop(1, '#b8a888');
  g.fillStyle = rg; g.beginPath(); g.arc(cx, cy, r, 0, Math.PI * 2); g.fill();
  g.strokeStyle = '#4e422e'; g.lineWidth = 6; g.stroke();
  // minute & hour ticks
  for (let i = 0; i < 60; i++) {
    const a = (i / 60) * Math.PI * 2 - Math.PI / 2;
    const maj = i % 5 === 0;
    const r0 = maj ? r - 24 : r - 13, r1 = r - 6;
    g.strokeStyle = maj ? '#1c1814' : '#4a4134';
    g.lineWidth = maj ? 5 : 2;
    g.beginPath(); g.moveTo(cx + Math.cos(a) * r0, cy + Math.sin(a) * r0);
    g.lineTo(cx + Math.cos(a) * r1, cy + Math.sin(a) * r1); g.stroke();
  }
  // Arabic numerals 1-12
  g.fillStyle = '#181410';
  g.font = 'bold 46px Georgia, serif';
  g.textAlign = 'center'; g.textBaseline = 'middle';
  for (let n = 1; n <= 12; n++) {
    const a = (n / 12) * Math.PI * 2 - Math.PI / 2;
    g.fillText(String(n), cx + Math.cos(a) * (r - 58), cy + Math.sin(a) * (r - 56));
  }
  // hour hand
  const ha = ((clockHour + clockMin / 60) / 12) * Math.PI * 2 - Math.PI / 2;
  g.strokeStyle = '#14110e'; g.lineWidth = 14; g.lineCap = 'round';
  g.beginPath(); g.moveTo(cx - Math.cos(ha) * 24, cy - Math.sin(ha) * 24);
  g.lineTo(cx + Math.cos(ha) * 116, cy + Math.sin(ha) * 116); g.stroke();
  // minute hand
  const ma = (clockMin / 60) * Math.PI * 2 - Math.PI / 2;
  g.lineWidth = 9;
  g.beginPath(); g.moveTo(cx - Math.cos(ma) * 32, cy - Math.sin(ma) * 32);
  g.lineTo(cx + Math.cos(ma) * 172, cy + Math.sin(ma) * 172); g.stroke();
  // center pin
  g.fillStyle = '#2b241c'; g.beginPath(); g.arc(cx, cy, 12, 0, Math.PI * 2); g.fill();
  g.fillStyle = '#c59d4a'; g.beginPath(); g.arc(cx, cy, 5, 0, Math.PI * 2); g.fill();
  clockTex.needsUpdate = true;
}

// 13. Pantry tile floor & clear rain-streaked glass
const tileTex = canvasTex(256, 256, (g, w, h) => {
  g.fillStyle = '#4c5254'; g.fillRect(0, 0, w, h);
  g.strokeStyle = '#2a2f31'; g.lineWidth = 2;
  for (let i = 0; i <= w; i += 32) {
    g.beginPath(); g.moveTo(i, 0); g.lineTo(i, h); g.stroke();
    g.beginPath(); g.moveTo(0, i); g.lineTo(w, i); g.stroke();
  }
}, [2.5, 1.5]);
const tileMat = new THREE.MeshLambertMaterial({ map: tileTex });

const rainGlassTex = canvasTex(256, 512, (g, w, h) => {
  g.fillStyle = 'rgba(130,174,194,0.16)'; g.fillRect(0, 0, w, h);
  g.strokeStyle = 'rgba(196,228,242,0.42)'; g.lineWidth = 1.2;
  for (let i = 0; i < 85; i++) {
    const rx = rnd() * w, ry = rnd() * h;
    g.beginPath(); g.moveTo(rx, ry); g.lineTo(rx - 1, ry + 14 + rnd() * 44); g.stroke();
  }
});
const rainGlassMat = new THREE.MeshBasicMaterial({ map: rainGlassTex, transparent: true, opacity: 0.55, depthWrite: false, side: THREE.DoubleSide });
const clearGlassMat = new THREE.MeshBasicMaterial({ color: 0x9ec4d4, transparent: true, opacity: 0.16, depthWrite: false, side: THREE.DoubleSide });
const brassMat = mat(0xb28a3e);
const brassDarkMat = mat(0x6d5324);
const darkMetalMat = mat(0x1b1e20);
const skirtMat = mat(0x22150c);
const leatherGreenMat = mat(0x173222);
const leatherGreenTopMat = mat(0x1d3d2a);
const oxbloodMat = mat(0x4d1719);
const oxbloodTopMat = mat(0x5f1d20);
const creamCeilMat = mat(0x8e8068);
const lobbyCeilMat = mat(0x9e9584);

// ---------------------------------------------------------------- floors & exterior ground
// Lounge carpet
slab(LX0, LX1, -0.06, Y_INT, LZ0, LZ1, carpetMat);
// Lobby marble
slab(BX0, BX1, -0.06, Y_INT, BZ0, BZ1, marbleMat);
// Brass threshold strip between lounge carpet & lobby marble
slab(LX1 - 0.03, LX1 + 0.03, Y_INT - 0.002, Y_INT + 0.006, -0.22, LZ1, brassMat);
// Dark charcoal woven entrance doormat just inside D_LOUNGE (matches s66/492)
slab(LX1 - 0.96, LX1 - 0.05, Y_INT + 0.001, Y_INT + 0.012, D_LOUNGE.z0 + 0.08, D_LOUNGE.z1 - 0.08, 0x16181a);
// Pantry floor & NE lobby corridor floor
slab(PX0, PX1, -0.06, Y_INT, PZ0, PZ1, tileMat);
slab(6.80 + S, 8.20 + S, -0.06, Y_INT, -4.30, BZ0, marbleMat);
// Elevator shaft threshold floor
slab(4.45 + S, 5.95 + S, -0.06, Y_INT, -3.40, BZ0, 0x3b3834);

// Exterior landing & 2 wet stone steps (matching loc-hotel R-panel & 73-02)
slab(4.26 + S, 7.54 + S, Y_WALK, Y_INT, LZ1, LZ1 + 0.64, stoneMat);            // threshold landing (y = 0)
slab(4.26 + S, 7.54 + S, Y_WALK, Y_STEP1, LZ1 + 0.64, LZ1 + 0.98, stoneMat);   // step 1 tread (y = -0.14)
// Subtle brass/wet step nosings
slab(4.26 + S, 7.54 + S, Y_INT - 0.015, Y_INT + 0.004, LZ1 + 0.62, LZ1 + 0.645, 0x56646a);
slab(4.26 + S, 7.54 + S, Y_STEP1 - 0.015, Y_STEP1 + 0.004, LZ1 + 0.96, LZ1 + 0.985, 0x56646a);

// Wet sidewalk (south & wrapping west corner, plus continuing east)
slab(-7.20, 24.0, Y_ROAD, Y_WALK, LZ1, 7.80, walkMat);
slab(-7.20, LX0 - EWT, Y_ROAD, Y_WALK, -6.0, LZ1, walkMat);
// Granite kerb bevel
slab(-7.20, 24.0, Y_ROAD, Y_WALK + 0.006, 7.66, 7.80, 0x3c474c);
slab(-7.20, -7.06, Y_ROAD, Y_WALK + 0.006, -6.0, 7.80, 0x3c474c);
// Wet asphalt road (south & west)
slab(-16.0, 30.0, Y_ROAD - 0.08, Y_ROAD, 7.80, 18.0, roadMat);
slab(-16.0, -7.20, Y_ROAD - 0.08, Y_ROAD, -8.0, 7.80, roadMat);
// Dashed crosswalk / road lane hints
for (let x = -4; x <= 26; x += 3.2) slab(x, x + 1.6, Y_ROAD + 0.002, Y_ROAD + 0.006, 10.6, 10.74, 0x3a484e, { parent: extDetails });

// ---------------------------------------------------------------- shell walls
// --- WEST WALL (x = LX0 - EWT..LX0, rusticated stone outer + olive plaster inner + sole 3-bay rain window)
slab(LX0 - EWT, LX0 - 0.04, Y_WALK, LH + 0.30, LZ0 - EWT, W_WIN.z0, stoneMat, { parent: westWall });
slab(LX0 - EWT, LX0 - 0.04, Y_WALK, LH + 0.30, W_WIN.z1, LZ1 + EWT, stoneMat, { parent: westWall });
slab(LX0 - EWT, LX0 - 0.04, Y_WALK, W_WIN.y0, W_WIN.z0, W_WIN.z1, stoneMat, { parent: westWall });
slab(LX0 - EWT, LX0 - 0.04, W_WIN.y1, LH + 0.30, W_WIN.z0, W_WIN.z1, stoneMat, { parent: westWall });
// inner olive face
slab(LX0 - 0.04, LX0, 0, LH, LZ0, W_WIN.z0, oliveMat, { parent: westWall });
slab(LX0 - 0.04, LX0, 0, LH, W_WIN.z1, LZ1, oliveMat, { parent: westWall });
slab(LX0 - 0.04, LX0, 0, W_WIN.y0, W_WIN.z0, W_WIN.z1, oliveMat, { parent: westWall });
slab(LX0 - 0.04, LX0, W_WIN.y1, LH, W_WIN.z0, W_WIN.z1, oliveMat, { parent: westWall });
slab(LX0, LX0 + 0.025, 0, 0.13, LZ0, LZ1, skirtMat, { parent: westWall });
// 3-bay rain window frame, sill, mullions & backlit city rain glass
slab(LX0 - 0.32, LX0 + 0.04, W_WIN.y0 - 0.04, W_WIN.y0 + 0.02, W_WIN.z0 - 0.05, W_WIN.z1 + 0.05, 0x261d16, { parent: westWall });
slab(LX0 - 0.24, LX0 - 0.02, W_WIN.y1 - 0.04, W_WIN.y1 + 0.04, W_WIN.z0 - 0.05, W_WIN.z1 + 0.05, darkMetalMat, { parent: westWall });
for (const mz of [W_WIN.z0, -0.83, 0.63, W_WIN.z1]) {
  slab(LX0 - 0.24, LX0 - 0.06, W_WIN.y0, W_WIN.y1, mz - 0.045, mz + 0.045, darkMetalMat, { parent: westWall });
}
const westGlassMesh = plane(W_WIN.z1 - W_WIN.z0, W_WIN.y1 - W_WIN.y0, rainCityMat, LX0 - 0.18, (W_WIN.y0 + W_WIN.y1) / 2, (W_WIN.z0 + W_WIN.z1) / 2, 0, Math.PI / 2, westWall);
// Beige pleated drapes (N & S edges — N drape slimmed so rotated piano clears cleanly) + crisp white sheer strip
box(0.10, W_WIN.y1 - W_WIN.y0 + 0.16, 0.54, LX0 + 0.06, (W_WIN.y0 + W_WIN.y1) / 2 + 0.02, -2.30, drapeMat, { parent: westWall, cast: true });
box(0.04, W_WIN.y1 - W_WIN.y0 + 0.12, 0.18, LX0 + 0.04, (W_WIN.y0 + W_WIN.y1) / 2 + 0.02, -1.96, mat(0xd8d2c4, { transparent: true, opacity: 0.72 }), { parent: westWall });
box(0.14, W_WIN.y1 - W_WIN.y0 + 0.16, 0.66, LX0 + 0.09, (W_WIN.y0 + W_WIN.y1) / 2 + 0.02, 2.04, drapeMat, { parent: westWall, cast: true });
// Curtain pelmet bar
slab(LX0 + 0.02, LX0 + 0.16, W_WIN.y1 + 0.02, W_WIN.y1 + 0.12, -2.56, 2.42, 0x261c14, { parent: westWall });

// --- NORTH WALL (z = LZ0, lounge + lobby + elevator + corridor + pantry)
// Lounge olive plaster W of D_STAFF, above D_STAFF, behind bar, and framing N_WIN in east seating bay
slab(LX0, D_STAFF.x0, 0, LH + 0.30, LZ0 - IWT, LZ0, oliveMat, { parent: northWall });
slab(D_STAFF.x0, D_STAFF.x1, D_STAFF.h, LH + 0.30, LZ0 - IWT, LZ0, oliveMat, { parent: northWall });
slab(D_STAFF.x1, N_WIN.x0, 0, LH + 0.30, LZ0 - IWT, LZ0, oliveMat, { parent: northWall });
slab(N_WIN.x1, LX1, 0, LH + 0.30, LZ0 - IWT, LZ0, oliveMat, { parent: northWall });
slab(N_WIN.x0, N_WIN.x1, 0, N_WIN.y0, LZ0 - EWT, LZ0, oliveMat, { parent: northWall });
slab(N_WIN.x0, N_WIN.x1, N_WIN.y1, LH + 0.30, LZ0 - EWT, LZ0, oliveMat, { parent: northWall });
// Exterior stone outer jacket behind east seating bay north wall (light-well / courtyard face)
slab(3.04, N_WIN.x0, 0, LH + 0.30, LZ0 - EWT, LZ0 - IWT, stoneMat, { parent: northWall });
slab(N_WIN.x1, LX1, 0, LH + 0.30, LZ0 - EWT, LZ0 - IWT, stoneMat, { parent: northWall });
// 2-bay north rain window (east seating bay — reconciles 492 & 72-04)
slab(N_WIN.x0 - 0.05, N_WIN.x1 + 0.05, N_WIN.y0 - 0.04, N_WIN.y0 + 0.02, LZ0 - 0.30, LZ0 + 0.04, 0x261d16, { parent: northWall });
slab(N_WIN.x0 - 0.05, N_WIN.x1 + 0.05, N_WIN.y1 - 0.04, N_WIN.y1 + 0.04, LZ0 - 0.24, LZ0 - 0.02, darkMetalMat, { parent: northWall });
for (const mx of [N_WIN.x0, (N_WIN.x0 + N_WIN.x1) / 2, N_WIN.x1]) {
  slab(mx - 0.04, mx + 0.04, N_WIN.y0, N_WIN.y1, LZ0 - 0.24, LZ0 - 0.06, darkMetalMat, { parent: northWall });
}
const northGlassMesh = plane(N_WIN.x1 - N_WIN.x0, N_WIN.y1 - N_WIN.y0, rainCityMat, (N_WIN.x0 + N_WIN.x1) / 2, (N_WIN.y0 + N_WIN.y1) / 2, LZ0 - 0.16, 0, 0, northWall);
// Flanking beige drapes + white sheer strips & pelmet for N_WIN (matching west window & 72-04)
box(0.42, N_WIN.y1 - N_WIN.y0 + 0.16, 0.11, N_WIN.x0 + 0.04, (N_WIN.y0 + N_WIN.y1) / 2 + 0.02, LZ0 + 0.065, drapeMat, { parent: northWall, cast: true });
box(0.14, N_WIN.y1 - N_WIN.y0 + 0.12, 0.04, N_WIN.x0 + 0.28, (N_WIN.y0 + N_WIN.y1) / 2 + 0.02, LZ0 + 0.04, mat(0xd8d2c4, { transparent: true, opacity: 0.70 }), { parent: northWall });
box(0.42, N_WIN.y1 - N_WIN.y0 + 0.16, 0.11, N_WIN.x1 - 0.04, (N_WIN.y0 + N_WIN.y1) / 2 + 0.02, LZ0 + 0.065, drapeMat, { parent: northWall, cast: true });
box(0.14, N_WIN.y1 - N_WIN.y0 + 0.12, 0.04, N_WIN.x1 - 0.28, (N_WIN.y0 + N_WIN.y1) / 2 + 0.02, LZ0 + 0.04, mat(0xd8d2c4, { transparent: true, opacity: 0.70 }), { parent: northWall });
slab(N_WIN.x0 - 0.22, N_WIN.x1 + 0.22, N_WIN.y1 + 0.02, N_WIN.y1 + 0.12, LZ0 + 0.02, LZ0 + 0.14, 0x261c14, { parent: northWall });
// Low dark-walnut wainscot dado rail behind east seating bay (matches 492)
slab(3.08, LX1 - 0.04, 0, 0.66, LZ0, LZ0 + 0.10, 0x26170d, { parent: northWall });
slab(3.08, LX1 - 0.04, 0.64, 0.68, LZ0, LZ0 + 0.13, walnutMat, { parent: northWall });
// Brass pilasters flanking N_WIN
for (const px of [3.56, 5.92]) slab(px - 0.035, px + 0.035, 0.68, LH, LZ0, LZ0 + 0.035, brassDarkMat, { parent: northWall });

slab(LX0, D_STAFF.x0, 0, 0.13, LZ0, LZ0 + 0.025, skirtMat, { parent: northWall });
slab(D_STAFF.x1, -0.44, 0, 0.13, LZ0, LZ0 + 0.025, skirtMat, { parent: northWall });

// Back-of-house staff pantry walls (behind D_STAFF)
slab(PX0 - IWT, PX0, 0, PH, PZ0 - IWT, PZ1, 0x3b4244, { parent: northWall });
slab(PX1, PX1 + IWT, 0, PH, PZ0 - IWT, PZ1, 0x3b4244, { parent: northWall });
slab(PX0 - IWT, PX1 + IWT, 0, PH, PZ0 - IWT, PZ0, 0x3b4244, { parent: northWall });
// Pantry stainless steel shelf + glassware + small prep sink
slab(PX0 + 0.12, -1.85, 0.0, 0.86, PZ0 + 0.06, PZ0 + 0.56, 0x5c6468, { parent: northWall });
slab(-0.45, PX1 - 0.10, 0.0, 0.86, PZ0 + 0.06, PZ0 + 0.54, 0x6c757a, { parent: northWall });
slab(-0.45, PX1 - 0.10, 1.48, 1.52, PZ0 + 0.06, PZ0 + 0.42, 0x7e888e, { parent: northWall });
slab(-1.60, -0.75, 0.78, 0.86, PZ0 + 0.06, PZ0 + 0.54, 0x7c868c, { parent: northWall });
slab(-1.44, -0.92, 0.85, 0.88, PZ0 + 0.14, PZ0 + 0.46, 0x262c2e, { parent: northWall });

// Lobby north wall (z = BZ0, shifted +S east)
slab(BX0, 4.45 + S, 0, BH, BZ0 - IWT, BZ0, oliveMat, { parent: northWall });
slab(5.95 + S, 6.80 + S, 0, BH, BZ0 - IWT, BZ0, oliveMat, { parent: northWall });
slab(8.20 + S, BX1 + EWT, 0, BH, BZ0 - IWT, BZ0, oliveMat, { parent: northWall });
slab(4.45 + S, 5.95 + S, 2.38, BH, BZ0 - IWT, BZ0, oliveMat, { parent: northWall });
slab(6.80 + S, 8.20 + S, 2.65, BH, BZ0 - IWT, BZ0, oliveMat, { parent: northWall });
// Brass elevator double doors (x 4.45+S..5.95+S, y 0..2.38)
slab(4.41 + S, 4.50 + S, 0, 2.46, BZ0 - 0.06, BZ0 + 0.05, brassDarkMat, { parent: northWall });
slab(5.90 + S, 5.99 + S, 0, 2.46, BZ0 - 0.06, BZ0 + 0.05, brassDarkMat, { parent: northWall });
slab(4.41 + S, 5.99 + S, 2.38, 2.48, BZ0 - 0.06, BZ0 + 0.05, brassDarkMat, { parent: northWall });
slab(4.50 + S, 5.19 + S, 0, 2.38, BZ0 - 0.08, BZ0 - 0.02, brassMat, { parent: northWall });
slab(5.21 + S, 5.90 + S, 0, 2.38, BZ0 - 0.08, BZ0 - 0.02, brassMat, { parent: northWall });
slab(4.92 + S, 5.48 + S, 2.54, 2.74, BZ0, BZ0 + 0.04, darkMetalMat, { parent: northWall });
box(0.14, 0.08, 0.02, 5.20 + S, 2.64, BZ0 + 0.045, glow(0xffc970), { parent: northWall });
box(0.08, 0.16, 0.02, 6.20 + S, 1.15, BZ0 + 0.02, brassMat, { parent: northWall });
// Framed print on lobby N pier
box(0.56, 0.72, 0.03, 3.78 + S, 1.76, BZ0 + 0.02, 0x2a1a0e, { parent: northWall });
box(0.46, 0.62, 0.015, 3.78 + S, 1.76, BZ0 + 0.035, 0x5d5748, { parent: northWall });
// NE recessed corridor alcove walls
slab(6.80 + S - IWT, 6.80 + S, 0, 2.65, -4.30, BZ0, oliveMat, { parent: northWall });
slab(8.20 + S, 8.20 + S + IWT, 0, 2.65, -4.30, BZ0, oliveMat, { parent: northWall });
slab(6.80 + S - IWT, 8.20 + S + IWT, 0, 2.65, -4.42, -4.30, 0x2e3628, { parent: northWall });

// --- EAST WALL (x = BX1..BX1 + EWT)
slab(BX1, BX1 + 0.04, 0, BH, BZ0, BZ1, oliveMat, { parent: eastWall });
slab(BX1 + 0.04, BX1 + EWT, Y_WALK, BH, BZ0 - IWT, BZ1 + EWT, stoneMat, { parent: eastWall });
slab(BX1 - 0.025, BX1, 0, 0.13, BZ0, BZ1, skirtMat, { parent: eastWall });

// --- SOUTH WALL (z = LZ1..LZ1 + EWT, lounge solid olive + lobby grand brass-glass doors + flanking narrow windows)
// Lounge solid olive plaster inner + rusticated stone outer
slab(LX0, LX1, 0, LH + 0.30, LZ1, LZ1 + 0.04, oliveMat, { parent: southWall });
slab(LX0 - EWT, LX1 + 0.18, Y_WALK, LH + 0.30, LZ1 + 0.04, LZ1 + EWT, stoneMat, { parent: southWall });
slab(LX0, LX1, 0, 0.13, LZ1 - 0.025, LZ1, skirtMat, { parent: southWall });
// Lounge south brass pilasters, subtle Showa dado/panel mouldings & 3 ribbed wall sconces
slab(LX0, LX1, 0.86, 0.90, LZ1 - 0.03, LZ1, skirtMat, { parent: southWall });
for (const px of [-2.40, -0.35, 1.75, 3.85, 5.85]) {
  slab(px - 0.04, px + 0.04, 0.13, LH, LZ1 - 0.04, LZ1, brassDarkMat, { parent: southWall });
}
const sconceMeshes = [];
function addSconce(x, y, z, ry, parent) {
  const g = new THREE.Group(); g.position.set(x, y, z); g.rotation.y = ry;
  box(0.11, 0.34, 0.04, 0, 0, 0.02, brassDarkMat, { parent: g });
  const m = box(0.08, 0.28, 0.06, 0, 0, 0.06, glow(0xffc978), { parent: g });
  sconceMeshes.push(m);
  for (const ry0 of [-0.14, 0, 0.14]) box(0.11, 0.015, 0.08, 0, ry0, 0.06, brassMat, { parent: g });
  parent.add(g);
}
addSconce(-1.38, 2.08, LZ1 - 0.01, Math.PI, southWall);
addSconce(0.70, 2.08, LZ1 - 0.01, Math.PI, southWall);
addSconce(2.80, 2.08, LZ1 - 0.01, Math.PI, southWall);
addSconce(4.85, 2.08, LZ1 - 0.01, Math.PI, southWall);
// East bay north-wall sconces (flanking N_WIN, matching 492)
addSconce(3.32, 2.06, LZ0 + 0.01, 0, northWall);
addSconce(6.14, 2.06, LZ0 + 0.01, 0, northWall);

// Lobby south wall piers (around S_WIN_W, grand door+sidelights 4.35+S..7.45+S, S_WIN_E)
const sPiers = [[BX0, S_WIN_W.x0], [S_WIN_W.x1, 4.35 + S], [7.45 + S, S_WIN_E.x0], [S_WIN_E.x1, BX1]];
for (const [x0, x1] of sPiers) {
  slab(x0, x1, 0, BH, BZ1, BZ1 + 0.04, oliveMat, { parent: southWall });
  slab(x0, x1, Y_WALK, BH, BZ1 + 0.04, BZ1 + EWT, stoneMat, { parent: southWall });
  slab(x0, x1, 0, 0.13, BZ1 - 0.025, BZ1, skirtMat, { parent: southWall });
}
// Spandrels & headers for the two narrow flanking lobby windows
for (const sw of [S_WIN_W, S_WIN_E]) {
  slab(sw.x0, sw.x1, 0, sw.y0, BZ1, BZ1 + 0.04, oliveMat, { parent: southWall });
  slab(sw.x0, sw.x1, Y_WALK, sw.y0, BZ1 + 0.04, BZ1 + EWT, stoneMat, { parent: southWall });
  slab(sw.x0, sw.x1, sw.y1, BH, BZ1, BZ1 + 0.04, oliveMat, { parent: southWall });
  slab(sw.x0, sw.x1, sw.y1, BH, BZ1 + 0.04, BZ1 + EWT, stoneMat, { parent: southWall });
  slab(sw.x0 - 0.03, sw.x1 + 0.03, sw.y0 - 0.03, sw.y0 + 0.03, BZ1 - 0.02, BZ1 + EWT + 0.02, brassDarkMat, { parent: southWall });
  plane(sw.x1 - sw.x0, sw.y1 - sw.y0, rainGlassMat, (sw.x0 + sw.x1) / 2, (sw.y0 + sw.y1) / 2, BZ1 + 0.14, 0, 0, southWall);
  slab(sw.x0, sw.x0 + 0.04, sw.y0, sw.y1, BZ1 + 0.08, BZ1 + 0.22, brassDarkMat, { parent: southWall });
  slab(sw.x1 - 0.04, sw.x1, sw.y0, sw.y1, BZ1 + 0.08, BZ1 + 0.22, brassDarkMat, { parent: southWall });
}
// Header above street door transom
slab(4.35 + S, 7.45 + S, 3.16, BH, BZ1, BZ1 + EWT, stoneMat, { parent: southWall });
// Brass-glass street door outer frame, sidelights & transom
slab(4.35 + S, 4.44 + S, 0, 3.16, BZ1 + 0.02, BZ1 + 0.22, brassMat, { parent: southWall });
slab(7.36 + S, 7.45 + S, 0, 3.16, BZ1 + 0.02, BZ1 + 0.22, brassMat, { parent: southWall });
slab(D_STREET.x0 - 0.05, D_STREET.x0 + 0.02, 0, 3.16, BZ1 + 0.02, BZ1 + 0.22, brassMat, { parent: southWall });
slab(D_STREET.x1 - 0.02, D_STREET.x1 + 0.05, 0, 3.16, BZ1 + 0.02, BZ1 + 0.22, brassMat, { parent: southWall });
slab(4.35 + S, 7.45 + S, D_STREET.h, D_STREET.h + 0.08, BZ1 + 0.02, BZ1 + 0.22, brassMat, { parent: southWall });
slab(4.35 + S, 7.45 + S, 3.09, 3.16, BZ1 + 0.02, BZ1 + 0.22, brassMat, { parent: southWall });
// Sidelights & transom panes
plane(D_STREET.x0 - (4.46 + S), D_STREET.h, rainGlassMat, (4.44 + S + D_STREET.x0) / 2, D_STREET.h / 2, BZ1 + 0.12, 0, 0, southWall);
plane(7.36 + S - D_STREET.x1, D_STREET.h, rainGlassMat, (D_STREET.x1 + 7.36 + S) / 2, D_STREET.h / 2, BZ1 + 0.12, 0, 0, southWall);
plane(3.00, 3.10 - D_STREET.h - 0.06, rainGlassMat, 5.90 + S, (D_STREET.h + 3.16) / 2, BZ1 + 0.12, 0, 0, southWall);
// 2 lobby sconces flanking street doors
addSconce(4.14 + S, 2.16, BZ1 - 0.01, Math.PI, southWall);
addSconce(7.62 + S, 2.16, BZ1 - 0.01, Math.PI, southWall);

// --- Animated Double Street Doors D_STREET (swing outward south)
function makeBrassDoorLeaf(w, h, hingeSide, tripleBar = false) {
  const g = new THREE.Group();
  const s = hingeSide === 'left' ? 1 : -1;
  const cx = s * w / 2;
  box(0.065, h, 0.055, s * 0.032, h / 2, 0, brassMat, { parent: g, cast: true });
  box(0.065, h, 0.055, s * (w - 0.032), h / 2, 0, brassMat, { parent: g, cast: true });
  box(w, 0.14, 0.055, cx, 0.07, 0, brassMat, { parent: g });
  box(w, 0.08, 0.055, cx, h - 0.04, 0, brassMat, { parent: g });
  plane(w - 0.12, h - 0.22, tripleBar ? rainGlassMat : clearGlassMat, cx, h / 2 + 0.03, 0, 0, 0, g);
  // squared-off vertical pull handles (both sides)
  const hx = s * (w - 0.12);
  for (const sz of [-0.065, 0.065]) {
    box(0.024, 0.42, 0.024, hx, 1.04, sz, brassMat, { parent: g });
    box(0.024, 0.024, 0.06, hx, 1.24, sz * 0.55, brassMat, { parent: g });
    box(0.024, 0.024, 0.06, hx, 0.84, sz * 0.55, brassMat, { parent: g });
  }
  if (tripleBar) {
    for (const by of [0.92, 1.00, 1.08]) {
      box(w - 0.14, 0.018, 0.018, cx, by, 0.048, brassMat, { parent: g });
      box(w - 0.14, 0.018, 0.018, cx, by, -0.048, brassMat, { parent: g });
    }
  }
  return g;
}
const streetDoorW = (D_STREET.x1 - D_STREET.x0) / 2 - 0.02;
const streetDoorL = makeBrassDoorLeaf(streetDoorW, D_STREET.h, 'left', true);
streetDoorL.position.set(D_STREET.x0 + 0.01, 0, BZ1 + 0.12); southWall.add(streetDoorL);
const streetDoorR = makeBrassDoorLeaf(streetDoorW, D_STREET.h, 'right', true);
streetDoorR.position.set(D_STREET.x1 - 0.01, 0, BZ1 + 0.12); southWall.add(streetDoorR);

// --- EAST THRESHOLD (x = LX1 = 6.40, lounge <-> lobby)
// Solid olive partition backing east seating bay (z -3.10..-0.22)
slab(LX1 - IWT / 2, LX1 + IWT / 2, 0, BH, LZ0, -0.22, oliveMat);
slab(LX1 - IWT / 2 - 0.02, LX1 - IWT / 2, 0, 0.13, LZ0, -0.22, skirtMat);
// Tall narrow brass-framed decorative mirror panel on east seating wall (matches 492 slender vertical glass glint)
slab(LX1 - IWT / 2 - 0.02, LX1 - IWT / 2, 0.72, 2.74, -1.96, -1.40, brassMat);
const eastMirrorMesh = plane(0.46, 1.92, mirrorMat, LX1 - IWT / 2 - 0.025, 1.73, -1.68, 0, -Math.PI / 2);
// Dark fluted walnut pier beside D_LOUNGE north jamb (matches s66/492)
slab(LX1 - 0.12, LX1 + 0.10, 0, 3.05, -0.22, D_LOUNGE.z0 - 0.04, flutedMat, { cast: true });
slab(LX1 - 0.13, LX1 + 0.11, 0, 3.05, -0.25, -0.21, brassDarkMat);
// D_LOUNGE brass jambs & transom (z +0.45..+2.55)
slab(LX1 - 0.06, LX1 + 0.06, 0, 3.05, D_LOUNGE.z0 - 0.05, D_LOUNGE.z0 + 0.02, brassMat);
slab(LX1 - 0.06, LX1 + 0.06, 0, 3.05, D_LOUNGE.z1 - 0.02, D_LOUNGE.z1 + 0.05, brassMat);
slab(LX1 - 0.06, LX1 + 0.06, D_LOUNGE.h, D_LOUNGE.h + 0.07, D_LOUNGE.z0 - 0.05, D_LOUNGE.z1 + 0.05, brassMat);
slab(LX1 - 0.06, LX1 + 0.06, 2.98, 3.05, D_LOUNGE.z0 - 0.05, D_LOUNGE.z1 + 0.05, brassMat);
plane(D_LOUNGE.z1 - D_LOUNGE.z0, 0.22, clearGlassMat, LX1, 2.89, (D_LOUNGE.z0 + D_LOUNGE.z1) / 2, 0, Math.PI / 2);
// Header beam spanning from walnut pier & threshold transom to south wall (in roof group so plan stays open)
slab(LX1 - 0.08, LX1 + 0.08, 3.05, BH, -0.22, LZ1, oliveMat, { parent: roof });

// Animated brass-glass double doors D_LOUNGE (hinged at z0 & z1, swinging EAST into lobby)
const loungeDoorW = (D_LOUNGE.z1 - D_LOUNGE.z0) / 2 - 0.02;
const loungeDoorN = makeBrassDoorLeaf(loungeDoorW, D_LOUNGE.h, 'left', false);
loungeDoorN.position.set(LX1, 0, D_LOUNGE.z0 + 0.01); scene.add(loungeDoorN);
const loungeDoorS = makeBrassDoorLeaf(loungeDoorW, D_LOUNGE.h, 'right', false);
loungeDoorS.position.set(LX1, 0, D_LOUNGE.z1 - 0.01); scene.add(loungeDoorS);

// Open brass stanchion rail with 4 cone-cap posts (z +2.55..+4.20)
const stanchionZ = [2.70, 3.15, 3.60, 4.05];
for (const sz of stanchionZ) {
  cyl(0.085, 0.095, 0.028, LX1, 0.014, sz, brassMat, { seg: 14 });
  cyl(0.022, 0.022, 0.78, LX1, 0.40, sz, brassMat, { seg: 12 });
  // distinctive brass cone-cap finial (loc-hotel center panel)
  cyl(0.016, 0.068, 0.13, LX1, 0.855, sz, brassMat, { seg: 14 });
  cyl(0.018, 0.018, 0.02, LX1, 0.925, sz, brassDarkMat, { seg: 10 });
}
const railBar = cyl(0.018, 0.018, stanchionZ[3] - stanchionZ[0], LX1, 0.72, (stanchionZ[0] + stanchionZ[3]) / 2, brassMat, { seg: 12 });
railBar.rotation.x = Math.PI / 2;

// ---------------------------------------------------------------- D_STAFF frosted door
slab(D_STAFF.x0 - 0.08, D_STAFF.x0, 0, D_STAFF.h + 0.08, LZ0 - 0.06, LZ0 + 0.05, brassMat, { parent: northWall });
slab(D_STAFF.x1, D_STAFF.x1 + 0.08, 0, D_STAFF.h + 0.08, LZ0 - 0.06, LZ0 + 0.05, brassMat, { parent: northWall });
slab(D_STAFF.x0 - 0.08, D_STAFF.x1 + 0.08, D_STAFF.h, D_STAFF.h + 0.08, LZ0 - 0.06, LZ0 + 0.05, brassMat, { parent: northWall });
const staffLeaf = new THREE.Group();
staffLeaf.position.set(D_STAFF.x0, 0, LZ0 - 0.03); northWall.add(staffLeaf);
const swW = D_STAFF.x1 - D_STAFF.x0;
box(0.055, D_STAFF.h, 0.045, 0.027, D_STAFF.h / 2, 0, brassDarkMat, { parent: staffLeaf });
box(0.055, D_STAFF.h, 0.045, swW - 0.027, D_STAFF.h / 2, 0, brassDarkMat, { parent: staffLeaf });
box(swW, 0.14, 0.045, swW / 2, 0.07, 0, brassDarkMat, { parent: staffLeaf });
box(swW, 0.07, 0.045, swW / 2, D_STAFF.h - 0.035, 0, brassDarkMat, { parent: staffLeaf });
plane(swW - 0.10, D_STAFF.h - 0.20, frostedMat, swW / 2, D_STAFF.h / 2 + 0.03, 0, 0, 0, staffLeaf);
box(0.022, 0.22, 0.055, swW - 0.10, 1.04, 0.025, brassMat, { parent: staffLeaf });

// ---------------------------------------------------------------- north wall clock pier, clock & bottle shrine
// Fluted walnut clock pier (x -0.44..+0.76, z -3.10..-2.62, y 0..LH)
slab(-0.44, 0.76, 0, LH, LZ0, BACK_Z1, flutedMat, { cast: true });
// Brass-rimmed dynamic analog clock
const clockGrp = new THREE.Group();
clockGrp.position.set(...CLOCK_POS); scene.add(clockGrp);
const bezel = cyl(CLOCK_R + 0.022, CLOCK_R + 0.026, 0.05, 0, 0, -0.015, brassMat, { parent: clockGrp, seg: 32, cast: true });
bezel.rotation.x = Math.PI / 2;
const dialMat = new THREE.MeshBasicMaterial({ map: clockTex, color: 0xf4efe4 });
const dial = new THREE.Mesh(new THREE.CircleGeometry(CLOCK_R, 36), dialMat);
dial.position.z = 0.014; clockGrp.add(dial);
setClock(10, 0);

// Backlit recessed bottle shrine (x +0.76..+3.04, z -3.10..-2.62)
slab(0.76, 3.04, 0, 1.06, LZ0, BACK_Z1, walnutMat);                     // under-bar credenza
slab(0.76, 3.04, 1.04, 1.08, LZ0, BACK_Z1 + 0.02, 0x24140a);            // credenza counter lip
slab(0.76, 3.04, 2.58, LH, LZ0, BACK_Z1, flutedMat);                    // upper header fascia
slab(0.76, 0.86, 1.06, 2.58, LZ0, BACK_Z1, walnutMat);                  // left cheek
slab(2.94, 3.04, 1.06, 2.58, LZ0, BACK_Z1, walnutMat);                  // right cheek
// Credenza doors + brass pulls
for (let i = 0; i < 4; i++) {
  const cx = 0.82 + i * 0.54 + 0.27;
  box(0.50, 0.90, 0.02, cx, 0.52, BACK_Z1 + 0.01, flutedMat);
  box(0.018, 0.14, 0.025, cx + 0.18, 0.62, BACK_Z1 + 0.025, brassMat);
}
// Warm mirrored back panel
const mirrorMesh = plane(2.08, 1.52, mirrorMat, 1.90, 1.82, LZ0 + 0.08, 0, 0);
// 2 illuminated shelves + LED under-shelf glow strips
const shelfGlowMeshes = [];
for (const sy of [1.56, 2.04]) {
  slab(0.86, 2.94, sy - 0.02, sy, LZ0 + 0.09, BACK_Z1 - 0.02, 0x2b190d);
  slab(0.86, 2.94, sy - 0.022, sy - 0.002, BACK_Z1 - 0.025, BACK_Z1 - 0.01, brassDarkMat);
  shelfGlowMeshes.push(box(2.02, 0.014, 0.04, 1.90, sy - 0.024, LZ0 + 0.26, glow(0xffd284)));
}
shelfGlowMeshes.push(box(2.02, 0.014, 0.04, 1.90, 2.56, LZ0 + 0.26, glow(0xffd284)));

// Populated whisky/spirit bottles on both shelves
const bottleCols = [0x8c4b18, 0x24562c, 0x5c2612, 0xb87624, 0x1d3f24, 0x703414, 0xc88a2e, 0x3b1f14];
for (const sy of [1.56, 2.04]) {
  for (let i = 0; i < 14; i++) {
    const bx = 0.98 + i * 0.142 + (rnd() - 0.5) * 0.025;
    const bz = LZ0 + 0.22 + (rnd() - 0.5) * 0.10;
    const bh = 0.19 + rnd() * 0.09;
    const br = 0.030 + rnd() * 0.010;
    const col = bottleCols[Math.floor(rnd() * bottleCols.length)];
    cyl(br * 0.92, br, bh * 0.68, bx, sy + bh * 0.34, bz, col, { seg: 8, cast: false });
    cyl(br * 0.32, br * 0.38, bh * 0.34, bx, sy + bh * 0.82, bz, col, { seg: 8, cast: false });
    cyl(br * 0.35, br * 0.35, 0.025, bx, sy + bh, bz, 0xc59d4a, { seg: 8, cast: false });
    box(br * 1.4, bh * 0.26, 0.004, bx, sy + bh * 0.38, bz + br + 0.002, 0xe8dec4);
  }
}
// Lower glassware deck (stemmed glasses + rocks tumblers at y = 1.08)
const glassMat = mat(0xd8e0e2, { transparent: true, opacity: 0.52 });
for (let i = 0; i < 18; i++) {
  const gx = 0.96 + i * 0.11;
  const gz = LZ0 + 0.26 + (i % 2) * 0.12;
  cyl(0.026, 0.016, 0.06, gx, 1.18, gz, glassMat, { seg: 8, cast: false });
  cyl(0.004, 0.004, 0.06, gx, 1.12, gz, glassMat, { seg: 6, cast: false });
  cyl(0.024, 0.024, 0.008, gx, 1.084, gz, glassMat, { seg: 8, cast: false });
}

// ---------------------------------------------------------------- the bar (straight, fluted walnut, closed east L-return) & 5 stools
// Finished dark-walnut exterior cheek closing east side of bottle shrine (faces east seating bay)
slab(3.02, 3.10, 0, LH, LZ0, BACK_Z1 + 0.02, flutedMat, { cast: true });
slab(BAR.x0, BAR.x1, 0.08, 1.00, BAR.z0, BAR.z1, flutedMat, { cast: true });           // fluted front & body
slab(BAR.x0 + 0.04, BAR.x1 - 0.02, 0, 0.08, BAR.z0 + 0.04, BAR.z1 + 0.02, 0x160f0a);   // recessed plinth
slab(BAR.x0 - 0.08, BAR.x1 + 0.06, 1.00, BAR.topY, BAR.topZ0, BAR.topZ1, walnutMat, { cast: true }); // overhanging slab
// Closed fluted-walnut east L-return (conceals behind-bar aisle from east seating bay; matches 72-04)
slab(BAR.x1 - 0.16, BAR.x1, 0.08, 1.00, BACK_Z1, BAR.z0, flutedMat, { cast: true });
slab(BAR.x1 - 0.14, BAR.x1 - 0.02, 0, 0.08, BACK_Z1, BAR.z0, 0x160f0a);
slab(BAR.x1 - 0.20, BAR.x1 + 0.06, 1.00, BAR.topY, BACK_Z1, BAR.topZ0, walnutMat, { cast: true });
// Inner behind-bar stainless work shelf & ice well
slab(BAR.x0 + 0.08, BAR.x1 - 0.22, 0.78, 0.84, BAR.z0 - 0.04, BAR.z0 + 0.26, 0x626b70);
slab(0.45, 1.15, 0.83, 0.86, BAR.z0, BAR.z0 + 0.22, 0x2a3134);
// Tubular brass foot rail (y = 0.19, z = -0.94) + brackets + west & east returns
const footRail = cyl(0.020, 0.020, BAR.x1 - BAR.x0 + 0.16, (BAR.x0 + BAR.x1) / 2 + 0.02, 0.19, -0.94, brassMat, { seg: 12 });
footRail.rotation.z = Math.PI / 2;
const footRetW = cyl(0.018, 0.018, 0.42, BAR.x0 - 0.04, 0.19, -1.15, brassMat, { seg: 10 });
footRetW.rotation.x = Math.PI / 2;
const footRetE = cyl(0.018, 0.018, 1.05, BAR.x1 + 0.10, 0.19, -1.46, brassMat, { seg: 10 });
footRetE.rotation.x = Math.PI / 2;
for (const fx of [-1.18, -0.25, 0.68, 1.62, 2.55, 3.04]) {
  const brk = cyl(0.012, 0.012, 0.18, fx, 0.19, -1.03, brassDarkMat, { seg: 8, cast: false });
  brk.rotation.x = Math.PI / 2;
  cyl(0.012, 0.016, 0.19, fx, 0.095, -0.94, brassDarkMat, { seg: 8, cast: false });
}

// 5 oxblood leather stools on glossy black tulip/trumpet bases
const STOOLS = STOOL_X.map((sx) => {
  const g = new THREE.Group(); g.position.set(sx, 0, STOOL_Z);
  cyl(0.20, 0.21, 0.024, 0, 0.012, 0, darkMetalMat, { parent: g, seg: 20 });
  cyl(0.044, 0.145, 0.15, 0, 0.095, 0, darkMetalMat, { parent: g, seg: 18 });
  cyl(0.028, 0.032, 0.50, 0, 0.42, 0, darkMetalMat, { parent: g, seg: 14 });
  cyl(0.175, 0.170, 0.078, 0, STOOL_Y - 0.039, 0, oxbloodMat, { parent: g, seg: 20 });
  cyl(0.162, 0.175, 0.018, 0, STOOL_Y, 0, oxbloodTopMat, { parent: g, seg: 20, cast: false });
  scene.add(g);
  return g;
});

// ---------------------------------------------------------------- black upright piano & bench (NW, flush against WEST wall — matches 1176)
const pianoGrp = new THREE.Group();
pianoGrp.position.set(-3.74, 0, -1.90);
pianoGrp.rotation.y = Math.PI / 2;               // back flush against west wall (-x), keys face east (+x)
scene.add(pianoGrp);
const pianoMat = mat(0x111316);
box(1.50, 1.24, 0.36, 0, 0.62, -0.10, pianoMat, { parent: pianoGrp, cast: true });   // main case
box(1.50, 0.10, 0.34, 0, 0.72, 0.22, pianoMat, { parent: pianoGrp, cast: true });    // keybed
for (const lx of [-0.66, 0.66]) box(0.07, 0.68, 0.07, lx, 0.34, 0.33, pianoMat, { parent: pianoGrp });
// Ivory & ebony keyboard strip
box(1.32, 0.024, 0.15, 0, 0.778, 0.25, mat(0xeee8d8), { parent: pianoGrp });
for (let k = -20; k <= 20; k++) {
  if ([0, 1, 3, 4, 5].includes(((k % 7) + 7) % 7)) {
    box(0.016, 0.016, 0.09, k * 0.030, 0.794, 0.22, 0x0c0c0e, { parent: pianoGrp });
  }
}
// Animated fallboard (hinged lid over keys)
const pianoFall = new THREE.Group();
pianoFall.position.set(0, 0.80, 0.12); pianoGrp.add(pianoFall);
box(1.38, 0.025, 0.22, 0, 0.012, 0.11, pianoMat, { parent: pianoFall });
// Sheet music (visible when open)
const sheetMusic = box(0.38, 0.26, 0.01, 0, 1.00, 0.10, 0xeae2cc, { parent: pianoGrp });
sheetMusic.rotation.x = -0.18;
// 3 brass pedals
for (const px of [-0.10, 0, 0.10]) box(0.026, 0.016, 0.09, px, 0.055, 0.11, brassMat, { parent: pianoGrp });
// Padded black piano bench (east of keys; pianist sits facing west)
const benchGrp = new THREE.Group();
benchGrp.position.set(-3.00, 0, -1.90);
benchGrp.rotation.y = Math.PI / 2;
scene.add(benchGrp);
box(0.78, 0.07, 0.34, 0, 0.455, 0, pianoMat, { parent: benchGrp, cast: true });
for (const lx of [-0.34, 0.34]) for (const lz of [-0.13, 0.13]) box(0.045, 0.42, 0.045, lx, 0.21, lz, pianoMat, { parent: benchGrp });

// ---------------------------------------------------------------- lounge seating (6 groups: A-D west/south, E east bay, F SE stanchions)
function clubChair(x, z, heading) {
  const g = new THREE.Group(); g.position.set(x, 0, z); g.rotation.y = heading;
  // 4 tapered dark wood legs
  for (const lx of [-0.32, 0.32]) for (const lz of [-0.30, 0.30]) cyl(0.024, 0.014, 0.14, lx, 0.07, lz, 0x22140b, { parent: g, seg: 8 });
  box(0.78, 0.14, 0.74, 0, 0.21, 0, leatherGreenMat, { parent: g, cast: true });          // base frame
  box(0.56, 0.15, 0.56, 0, 0.355, 0.05, leatherGreenTopMat, { parent: g, cast: true });   // seat cushion
  for (const ax of [-0.33, 0.33]) box(0.14, 0.32, 0.74, ax, 0.44, 0, leatherGreenMat, { parent: g, cast: true }); // armrests
  const bk = box(0.76, 0.48, 0.16, 0, 0.54, -0.29, leatherGreenMat, { parent: g, cast: true });
  bk.rotation.x = -0.10;
  scene.add(g); return g;
}
const tableShadeMeshes = [];
const tableLights = [];
function lampTable(x, z, addLight = false) {
  const g = new THREE.Group(); g.position.set(x, 0, z);
  box(0.62, 0.04, 0.62, 0, 0.56, 0, walnutMat, { parent: g, cast: true });
  box(0.54, 0.06, 0.54, 0, 0.51, 0, 0x24140a, { parent: g });
  for (const lx of [-0.25, 0.25]) for (const lz of [-0.25, 0.25]) cyl(0.022, 0.014, 0.52, lx, 0.26, lz, 0x24140a, { parent: g, seg: 8 });
  // glass ashtray
  cyl(0.058, 0.048, 0.026, 0.16, 0.593, 0.16, glassMat, { parent: g, seg: 10, cast: false });
  // slender walnut spindle lamp + warm amber tapered-drum shade
  cyl(0.06, 0.075, 0.02, -0.02, 0.59, -0.02, walnutMat, { parent: g, seg: 12 });
  cyl(0.014, 0.026, 0.38, -0.02, 0.79, -0.02, 0x5c361a, { parent: g, seg: 10 });
  const shade = cyl(0.14, 0.19, 0.24, -0.02, 1.07, -0.02, glow(0xffbe62), { parent: g, seg: 18, cast: false });
  tableShadeMeshes.push(shade);
  if (addLight) {
    const L = new THREE.PointLight(0xffa848, 4.2, 7.5, 2);
    L.position.set(x - 0.02, 1.02, z - 0.02); scene.add(L);
    tableLights.push(L);
  }
  scene.add(g); return g;
}

function roundLampTable(x, z, r = 0.30, { brass = false, topY = 0.58, withDrink = false, addLight = false } = {}) {
  const g = new THREE.Group(); g.position.set(x, 0, z);
  cyl(r, r, 0.032, 0, topY, 0, walnutMat, { parent: g, seg: 22, cast: true });
  if (brass) {
    const rim = new THREE.Mesh(new THREE.TorusGeometry(r, 0.012, 8, 24), brassMat);
    rim.rotation.x = Math.PI / 2; rim.position.y = topY; g.add(rim);
    cyl(0.018, 0.022, topY - 0.03, 0, topY / 2, 0, brassMat, { parent: g, seg: 12 });
    cyl(r * 0.62, r * 0.68, 0.022, 0, 0.011, 0, brassMat, { parent: g, seg: 18 });
  } else {
    cyl(r * 0.14, r * 0.18, topY - 0.04, 0, topY / 2, 0, 0x24140a, { parent: g, seg: 12 });
    cyl(r * 0.55, r * 0.66, 0.04, 0, 0.02, 0, 0x24140a, { parent: g, seg: 16 });
  }
  if (withDrink) {
    cyl(0.046, 0.038, 0.022, r * 0.38, topY + 0.027, r * 0.32, glassMat, { parent: g, seg: 10, cast: false });
    cyl(0.028, 0.025, 0.072, r * 0.10, topY + 0.052, r * 0.44, glassMat, { parent: g, seg: 10, cast: false });
  }
  cyl(0.055, 0.068, 0.018, 0, topY + 0.025, 0, brass ? brassMat : walnutMat, { parent: g, seg: 12 });
  cyl(0.013, 0.022, 0.34, 0, topY + 0.20, 0, 0x5c361a, { parent: g, seg: 10 });
  const sr = brass ? 0.16 : 0.15;
  const shade = cyl(sr * 0.72, sr, 0.22, 0, topY + 0.46, 0, glow(0xffbe62), { parent: g, seg: 18, cast: false });
  tableShadeMeshes.push(shade);
  if (addLight) {
    const L = new THREE.PointLight(0xffa848, 3.8, 7.0, 2);
    L.position.set(x, topY + 0.42, z); scene.add(L);
    tableLights.push(L);
  }
  scene.add(g); return g;
}

const HD = { S: 0, SE: Math.PI / 4, E: Math.PI / 2, NE: 3 * Math.PI / 4, N: Math.PI, NW: -3 * Math.PI / 4, W: -Math.PI / 2, SW: -Math.PI / 4 };
const head = (a, b) => Math.atan2(b[0] - a[0], b[1] - a[1]);

// Group A (NW window, shifted south to give rotated west-wall piano full clearance)
lampTable(-3.26, 0.50, true);
clubChair(-3.36, -0.32, HD.S);
clubChair(-2.36, 0.24, head([-2.36, 0.24], [-3.26, 0.50]));
// Group B (mid-W, hero left-of-center in V1 & V2; chair B2 armrest frames V8 bottom-right like 1176)
lampTable(-1.42, 1.62, true);
clubChair(-2.30, 1.34, head([-2.30, 1.34], [-1.42, 1.62]));
clubChair(-0.88, 0.68, head([-0.88, 0.68], [-1.42, 1.62]));
// Group C (SW, near palm)
lampTable(-3.20, 2.34, false);
clubChair(-3.28, 1.56, HD.S);
clubChair(-2.44, 2.86, HD.NW);
// Group D (S-center — D2 backrest borders Vera's exit path)
lampTable(0.55, 2.98, true);
clubChair(-0.26, 2.98, HD.E);
clubChair(1.36, 2.66, head([1.36, 2.66], [0.55, 2.98]));
// Group E (EAST seating bay, right end of bar — directly to Vera's right entering D_LOUNGE; matches 492 & 72-04)
roundLampTable(4.68, -1.68, 0.30, { withDrink: true, addLight: true });       // center round walnut table w/ lamp
clubChair(3.92, -1.00, head([3.92, -1.00], [4.68, -1.68]));                   // man's chair (fg-left in 492)
clubChair(4.48, -2.38, head([4.48, -2.38], [4.68, -1.68]));                   // woman's chair (bg-left in 492)
clubChair(5.42, -1.32, head([5.42, -1.32], [4.68, -1.68]));                   // empty facing chair E1
clubChair(5.38, -2.32, head([5.38, -2.32], [4.68, -1.68]));                   // empty facing chair E2
roundLampTable(6.00, -0.58, 0.19, { brass: true, topY: 0.68 });               // slender brass pedestal lamp by walnut pier (492)
roundLampTable(3.30, -0.22, 0.21, { topY: 0.56, withDrink: true });           // small round fg lamp table (492 bottom-left)
// Group F (SE seating right beside brass stanchions — matches 73-01 right edge)
lampTable(4.85, 3.45, false);
clubChair(4.00, 3.45, HD.E);
clubChair(5.62, 3.40, HD.W);

// ---------------------------------------------------------------- plants & white-lily pedestal
function pottedPalm(x, z, scale = 1.0, parent = scene) {
  const g = new THREE.Group(); g.position.set(x, 0, z); g.scale.setScalar(scale);
  cyl(0.22, 0.18, 0.48, 0, 0.24, 0, brassDarkMat, { parent: g, seg: 14 });
  cyl(0.19, 0.19, 0.02, 0, 0.48, 0, 0x1e1812, { parent: g, seg: 12, cast: false });
  for (let i = 0; i < 11; i++) {
    const a = (i / 11) * Math.PI * 2;
    const h = 0.85 + (i % 3) * 0.32;
    const frond = new THREE.Mesh(new THREE.ConeGeometry(0.16, h, 5), mat(i % 2 ? 0x1c3a20 : 0x244828));
    frond.scale.set(1.0, 1.0, 0.24);
    frond.position.set(Math.cos(a) * 0.22, 0.48 + h * 0.44, Math.sin(a) * 0.22);
    frond.rotation.order = 'YXZ';
    frond.rotation.y = -a + Math.PI / 2;
    frond.rotation.x = 0.42 + (i % 3) * 0.12;
    g.add(frond);
  }
  parent.add(g);
}
pottedPalm(-3.68, 3.30, 1.25);                  // SW lounge corner palm
pottedPalm(3.48, -2.62, 1.15);                  // east seating bay palm beside bottle shrine cheek (492)
pottedPalm(4.14 + S, 3.74, 1.05, southWall);    // lobby S door west palm
pottedPalm(7.62 + S, 3.74, 1.05, southWall);    // lobby S door east palm

// White-lily pedestal just inside lounge beside D_LOUNGE north jamb & walnut pier
const lilyGrp = new THREE.Group(); lilyGrp.position.set(LX1 - 0.30, 0, 0.14); scene.add(lilyGrp);
cyl(0.16, 0.16, 0.025, 0, 0.78, 0, brassMat, { parent: lilyGrp, seg: 16 });
cyl(0.14, 0.14, 0.02, 0, 0.18, 0, brassDarkMat, { parent: lilyGrp, seg: 14 });
for (let i = 0; i < 3; i++) {
  const a = (i / 3) * Math.PI * 2;
  cyl(0.012, 0.012, 0.78, Math.cos(a) * 0.12, 0.39, Math.sin(a) * 0.12, brassMat, { parent: lilyGrp, seg: 8 });
}
cyl(0.085, 0.065, 0.22, 0, 0.90, 0, glassMat, { parent: lilyGrp, seg: 12, cast: false });
for (let i = 0; i < 7; i++) {
  const a = (i / 7) * Math.PI * 2;
  const r = i === 0 ? 0 : 0.085;
  const y = 1.08 + (i % 2) * 0.08;
  const fl = new THREE.Mesh(new THREE.SphereGeometry(0.036, 8, 6), mat(0xe6e0d0));
  fl.position.set(Math.cos(a) * r, y, Math.sin(a) * r); lilyGrp.add(fl);
  const lf = new THREE.Mesh(new THREE.BoxGeometry(0.05, 0.14, 0.015), mat(0x284e2a));
  lf.position.set(Math.cos(a + 0.4) * 0.11, 1.02, Math.sin(a + 0.4) * 0.11);
  lf.rotation.set(0.5, a, 0.3); lilyGrp.add(lf);
}

// ---------------------------------------------------------------- lobby reception desk & key rack (shifted +S east)
// Fluted dark walnut reception desk (x 7.25+S..8.02+S, z -0.75..+2.15, h 1.08)
slab(7.25 + S, 8.02 + S, 0.08, 1.01, -0.75, 2.15, flutedMat, { cast: true });
slab(7.22 + S, 8.04 + S, 0, 0.08, -0.78, 2.18, brassDarkMat);
slab(7.18 + S, 8.06 + S, 1.01, 1.08, -0.82, 2.22, walnutMat, { cast: true });
// 3 brass dome desk lamps (matching 73-01)
const domeMeshes = [];
for (const lz of [-0.25, 0.70, 1.65]) {
  cyl(0.07, 0.08, 0.02, 7.56 + S, 1.09, lz, brassMat, { seg: 12 });
  cyl(0.012, 0.012, 0.24, 7.56 + S, 1.22, lz, brassMat, { seg: 8 });
  const dome = new THREE.Mesh(new THREE.SphereGeometry(0.11, 14, 8, 0, Math.PI * 2, 0, Math.PI * 0.55), brassMat);
  dome.position.set(7.56 + S, 1.32, lz); scene.add(dome);
  const bulb = new THREE.Mesh(new THREE.CircleGeometry(0.095, 12), glow(0xffd284));
  bulb.rotation.x = Math.PI / 2; bulb.position.set(7.56 + S, 1.315, lz); scene.add(bulb);
  domeMeshes.push(bulb);
}
// Leather guest register ledger & brass bell
box(0.36, 0.05, 0.44, 7.66 + S, 1.105, 0.28, 0x3b2214);
cyl(0.045, 0.05, 0.03, 7.42 + S, 1.095, 1.12, brassMat, { seg: 10, cast: false });
// Wooden pigeonhole key rack on east wall (x BX1-0.09, z -0.55..+1.95, y 1.15..2.45)
box(0.16, 1.30, 2.50, BX1 - 0.09, 1.80, 0.70, keyRackMat, { parent: eastWall, cast: true });

// ---------------------------------------------------------------- ceilings, dual coffered trays & chandelier (roof group)
// Lounge soffit framing primary coffer (x -2.90..+2.00, z -1.80..+2.80) + secondary east-bay coffer (x +3.25..+5.70, z -2.00..+2.85)
slab(LX0 - EWT, -2.90, LH, LCOFF + 0.12, LZ0 - IWT, LZ1 + EWT, creamCeilMat, { parent: roof });
slab(2.00, 3.25, LH, LCOFF + 0.12, LZ0 - IWT, LZ1 + EWT, creamCeilMat, { parent: roof });
slab(5.70, LX1 + 0.06, LH, LCOFF + 0.12, LZ0 - IWT, LZ1 + EWT, creamCeilMat, { parent: roof });
// N & S soffit bands around primary coffer
slab(-2.90, 2.00, LH, LCOFF + 0.12, LZ0 - IWT, -1.80, creamCeilMat, { parent: roof });
slab(-2.90, 2.00, LH, LCOFF + 0.12, 2.80, LZ1 + EWT, creamCeilMat, { parent: roof });
slab(-2.96, 2.06, LCOFF, LCOFF + 0.14, -1.86, 2.86, creamCeilMat, { parent: roof });
// N & S soffit bands around secondary east-bay coffer
slab(3.25, 5.70, LH, LCOFF + 0.12, LZ0 - EWT, -2.00, creamCeilMat, { parent: roof });
slab(3.25, 5.70, LH, LCOFF + 0.12, 2.85, LZ1 + EWT, creamCeilMat, { parent: roof });
slab(3.19, 5.76, LCOFF, LCOFF + 0.14, -2.06, 2.91, creamCeilMat, { parent: roof });
// Warm cove glow strips inside both coffer rims
const coveMeshes = [
  box(4.86, 0.05, 0.04, -0.45, LH + 0.08, -1.79, glow(0xffcc7c), { parent: roof }),
  box(4.86, 0.05, 0.04, -0.45, LH + 0.08, 2.79, glow(0xffcc7c), { parent: roof }),
  box(0.04, 0.05, 4.56, -2.89, LH + 0.08, 0.50, glow(0xffcc7c), { parent: roof }),
  box(0.04, 0.05, 4.56, 1.99, LH + 0.08, 0.50, glow(0xffcc7c), { parent: roof }),
  box(2.41, 0.05, 0.04, 4.475, LH + 0.08, -1.99, glow(0xffcc7c), { parent: roof }),
  box(2.41, 0.05, 0.04, 4.475, LH + 0.08, 2.84, glow(0xffcc7c), { parent: roof }),
  box(0.04, 0.05, 4.81, 3.26, LH + 0.08, 0.425, glow(0xffcc7c), { parent: roof }),
  box(0.04, 0.05, 4.81, 5.69, LH + 0.08, 0.425, glow(0xffcc7c), { parent: roof }),
];
// 2-tier cream-amber drum chandelier at (-0.45, 2.78, 0.35)
const chandGrp = new THREE.Group(); chandGrp.position.set(-0.45, 2.78, 0.35); roof.add(chandGrp);
cyl(0.018, 0.018, LCOFF - 2.78, 0, (LCOFF - 2.78) / 2, 0, brassDarkMat, { parent: chandGrp, seg: 10, cast: false });
const chandUpper = cyl(0.52, 0.52, 0.22, 0, 0.08, 0, glow(0xffdf9e), { parent: chandGrp, seg: 28, cast: false });
const chandLower = cyl(0.34, 0.34, 0.14, 0, -0.09, 0, glow(0xffe8b6), { parent: chandGrp, seg: 24, cast: false });
for (const [r, y] of [[0.528, 0.19], [0.528, -0.03], [0.348, -0.02], [0.348, -0.16]]) {
  const ring = new THREE.Mesh(new THREE.TorusGeometry(r, 0.012, 8, 32), darkMetalMat);
  ring.rotation.x = Math.PI / 2; ring.position.y = y; chandGrp.add(ring);
}
for (let i = 0; i < 4; i++) {
  const a = (i / 4) * Math.PI * 2;
  box(0.018, 0.22, 0.018, Math.cos(a) * 0.525, 0.08, Math.sin(a) * 0.525, darkMetalMat, { parent: chandGrp });
}
// Recessed soffit pinpoint downlights
const downMeshes = [];
for (const [dx, dz] of [[-3.5, -1.8], [-3.5, 0.4], [-3.5, 2.6], [-2.0, -2.4], [0.4, -2.4], [2.6, -2.0], [2.6, 0.8], [2.6, 3.4], [4.5, -2.5], [4.5, 3.4], [6.0, -1.2], [6.0, 1.4], [4.5 + S, -1.6], [4.5 + S, 1.4], [6.6 + S, -1.6], [6.6 + S, 1.4]]) {
  const cy = dx > LX1 ? BH - 0.01 : LH - 0.01;
  const dm = new THREE.Mesh(new THREE.CircleGeometry(0.055, 12), glow(0xffdca0));
  dm.rotation.x = Math.PI / 2; dm.position.set(dx, cy, dz); roof.add(dm);
  downMeshes.push(dm);
}
// Lobby & pantry & corridor ceilings
slab(BX0, BX1 + EWT, BH, BH + 0.18, BZ0 - IWT, BZ1 + EWT, lobbyCeilMat, { parent: roof });
slab(PX0 - IWT, PX1 + IWT, PH, PH + 0.12, PZ0 - IWT, PZ1, 0x3b4042, { parent: roof });
slab(6.80 + S - IWT, 8.20 + S + IWT, 2.65, 2.78, -4.42, BZ0, 0x3b4042, { parent: roof });
// Vestibule hanging cylinder lantern inside D_STREET (matches 73-01)
cyl(0.012, 0.012, 0.45, 5.90 + S, BH - 0.22, 3.68, brassDarkMat, { parent: roof, seg: 8, cast: false });
const vestLantern = cyl(0.14, 0.14, 0.28, 5.90 + S, BH - 0.56, 3.68, glow(0xffd284), { parent: roof, seg: 16, cast: false });
// Upper stone hotel story & cornice (exterior, in roof group)
slab(LX0 - EWT - 0.08, BX1 + EWT + 0.08, BH + 0.06, BH + 0.28, LZ1 + EWT - 0.04, LZ1 + EWT + 0.12, 0x384246, { parent: roof });
slab(LX0 - EWT, BX1 + EWT, BH + 0.18, 6.20, LZ1 + 0.02, LZ1 + EWT, stoneMat, { parent: roof });
slab(LX0 - EWT, LX0 - 0.02, BH + 0.18, 6.20, LZ0 - EWT, LZ1 + EWT, stoneMat, { parent: roof });

// ---------------------------------------------------------------- projecting 3-panel glowing amber marquee canopy
slab(4.30 + S, 7.50 + S, 3.06, 3.34, LZ1 + EWT, LZ1 + EWT + 1.40, 0x1a1e20, { parent: canopyGrp, cast: true });
slab(4.24 + S, 7.56 + S, 3.26, 3.38, LZ1 + EWT - 0.02, LZ1 + EWT + 1.46, 0x262c2e, { parent: canopyGrp });
const canopyPanels = [];
for (let i = 0; i < 3; i++) {
  const px0 = 4.42 + S + i * 1.00;
  const pan = plane(0.88, 1.16, glow(0xffc060), px0 + 0.44, 3.05, LZ1 + EWT + 0.70, Math.PI / 2, 0, canopyGrp);
  canopyPanels.push(pan);
}

// ---------------------------------------------------------------- distant street context & elevated railway
// Neighboring buildings continuing east & across street (hidden in cutaway overviews for clarity)
slab(BX1 + EWT, 24.0, Y_WALK, 8.2, 1.5, 4.54, stoneMat, { parent: neighborGrp });
slab(24.0, 30.0, Y_WALK, 9.5, -2.0, 4.54, 0x181f23, { parent: neighborGrp });
for (let i = 0; i < 4; i++) {
  const sx = 10.6 + S + i * 2.3;
  // subtle recessed ground-floor window & slender vertical blade sign
  slab(sx - 0.52, sx + 0.52, 0.85, 2.35, 4.50, 4.58, 0x101518, { parent: neighborGrp });
  plane(0.92, 1.38, glow(i % 2 ? 0x26444e : 0x5c4224), sx, 1.60, 4.59, 0, 0, neighborGrp);
  if (i % 2 === 1) {
    box(0.10, 1.25, 0.34, sx + 0.9, 3.05, 4.74, 0x161c20, { parent: neighborGrp });
    plane(0.30, 1.15, glow(0x7caeb8), sx + 0.84, 3.05, 4.74, 0, -Math.PI / 2, neighborGrp);
  }
}
// Distant elevated railway steel viaduct (south side of street, receding east -> right of V12!)
slab(0.0, 34.0, 4.4, 5.6, 11.4, 14.4, 0x262e36, { parent: extDetails });
slab(0.0, 34.0, 5.6, 6.0, 11.2, 11.48, 0x3a4650, { parent: extDetails });
slab(0.0, 34.0, 4.28, 4.42, 11.25, 11.48, 0x485660, { parent: extDetails });
for (let x = 2.0; x <= 32.0; x += 4.2) {
  slab(x - 0.30, x + 0.30, Y_ROAD, 4.4, 11.5, 12.15, 0x2a333b, { parent: extDetails });
  slab(x - 0.28, x + 0.28, Y_ROAD, 4.4, 13.5, 14.15, 0x20272e, { parent: extDetails });
  const braceA = box(4.2, 0.14, 0.10, x + 2.1, 5.0, 11.34, 0x43515c, { parent: extDetails });
  braceA.rotation.z = 0.22;
  const braceB = box(4.2, 0.12, 0.10, x + 2.1, 5.0, 11.34, 0x38444e, { parent: extDetails });
  braceB.rotation.z = -0.22;
  // subtle warm sodium trackside glow strip
  box(0.42, 0.08, 0.08, x + 1.0, 4.34, 11.22, glow(0xd8a056), { parent: extDetails });
}
// Streetlamps & teal-green traffic signal along east sidewalk edge
for (const lx of [-2.0, 10.8 + S, 17.5 + S]) {
  cyl(0.06, 0.08, 4.8, lx, Y_WALK + 2.4, 7.52, 0x1f2528, { parent: extDetails, seg: 8, cast: false });
  box(0.75, 0.08, 0.12, lx, Y_WALK + 4.78, 7.90, 0x1f2528, { parent: extDetails });
  box(0.28, 0.08, 0.16, lx, Y_WALK + 4.72, 8.20, glow(0xffe0a8), { parent: extDetails });
}
box(0.28, 0.72, 0.22, 10.8 + S, Y_WALK + 3.75, 7.72, 0x14181a, { parent: extDetails });
const sigGreen = new THREE.Mesh(new THREE.SphereGeometry(0.09, 10, 8), glow(0x28f0c8));
sigGreen.position.set(10.8 + S, Y_WALK + 3.56, 7.60); extDetails.add(sigGreen);

// ---------------------------------------------------------------- hero props
const P = {};
// Highball glass (gin & tonic w/ ice + lime) at Vera's stool 3
P.glass = new THREE.Group(); P.glass.position.set(0.96, BAR.topY, -1.18); scene.add(P.glass);
cyl(0.036, 0.032, 0.145, 0, 0.072, 0, glassMat, { parent: P.glass, seg: 12, cast: false });
cyl(0.031, 0.028, 0.095, 0, 0.052, 0, glow(0xc8d8dc, { transparent: true, opacity: 0.42 }), { parent: P.glass, seg: 10, cast: false });
cyl(0.024, 0.024, 0.008, 0.006, 0.088, 0, 0x6ea838, { parent: P.glass, seg: 8, cast: false });

// Silver Zippo lighter (72-03)
P.lighter = box(0.038, 0.058, 0.015, 1.12, BAR.topY + 0.029, -1.14, 0xc8ccd0, { cast: false });

// Black smartphone lying flat on bar (s66 / s72)
P.phone = box(0.075, 0.008, 0.145, 1.32, BAR.topY + 0.004, -1.16, 0x15181c, { cast: false });

// Pale-blue J-handle umbrella leaning against stool 4 (x = 1.46, W/SW side so visible in V2, V3 & V11!)
P.umbrella = new THREE.Group();
P.umbrella.position.set(STOOL_X[3] - 0.20, 0, STOOL_Z + 0.12);
P.umbrella.rotation.z = -0.20;
P.umbrella.rotation.x = -0.10;
scene.add(P.umbrella);
cyl(0.008, 0.008, 0.86, 0, 0.43, 0, 0x9ab8c8, { parent: P.umbrella, seg: 8 });
cyl(0.012, 0.046, 0.56, 0, 0.36, 0, 0x8fb4c8, { parent: P.umbrella, seg: 12 });      // rolled pale-blue canopy
cyl(0.004, 0.008, 0.08, 0, 0.04, 0, 0xc8cfd4, { parent: P.umbrella, seg: 6, cast: false });
const jHook = new THREE.Mesh(new THREE.TorusGeometry(0.058, 0.013, 8, 16, Math.PI * 1.15), mat(0xa8c8d8));
jHook.position.set(0.058, 0.85, 0);
jHook.rotation.z = -0.05;
P.umbrella.add(jHook);

// ---------------------------------------------------------------- lights
const chandLight = new THREE.PointLight(0xffb85e, 14.0, 14, 1.8);
chandLight.position.set(-0.45, 2.45, 0.35);
chandLight.castShadow = true; chandLight.shadow.mapSize.set(1024, 1024); chandLight.shadow.bias = -0.002;
scene.add(chandLight);

const barLight = new THREE.PointLight(0xffb454, 9.5, 9.5, 1.8);
barLight.position.set(1.35, 2.15, -2.05);
barLight.castShadow = true; barLight.shadow.mapSize.set(1024, 1024); barLight.shadow.bias = -0.002;
scene.add(barLight);

const clockSpot = new THREE.PointLight(0xffe0aa, 2.8, 4.0, 1.8);
clockSpot.position.set(0.16, 2.45, -1.65); scene.add(clockSpot);

const pianoLight = new THREE.PointLight(0xffc070, 4.2, 6.5, 1.8);
pianoLight.position.set(-2.90, 2.25, -1.85); scene.add(pianoLight);

const eastLight = new THREE.PointLight(0xffb860, 7.2, 9.5, 1.8);
eastLight.position.set(4.75, 2.38, -0.55); scene.add(eastLight);

const lobbyLight = new THREE.PointLight(0xffc87e, 11.5, 12, 1.8);
lobbyLight.position.set(5.85 + S, 2.85, 0.90);
lobbyLight.castShadow = true; lobbyLight.shadow.mapSize.set(1024, 1024); lobbyLight.shadow.bias = -0.002;
scene.add(lobbyLight);

const deskLight = new THREE.PointLight(0xffbe68, 6.5, 6.5, 1.8);
deskLight.position.set(7.20 + S, 1.65, 0.70); scene.add(deskLight);

const canopyLight = new THREE.PointLight(0xffb656, 8.5, 9.0, 1.8);
canopyLight.position.set(5.90 + S, 2.85, 5.25); scene.add(canopyLight);

const pantryLight = new THREE.PointLight(0x88b4c4, 3.2, 5.0, 1.8);
pantryLight.position.set(-1.10, 2.25, -3.72); scene.add(pantryLight);

const streetLightE = new THREE.PointLight(0x52c4cc, 6.0, 16, 1.6);
streetLightE.position.set(9.8 + S, 3.8, 7.6); scene.add(streetLightE);

const rainFillW = new THREE.PointLight(0x3a6e88, 3.2, 8.5, 1.8);
rainFillW.position.set(-3.4, 1.8, 0.0); scene.add(rainFillW);

const rainFillN = new THREE.PointLight(0x3a6e88, 2.6, 7.0, 1.8);
rainFillN.position.set(4.74, 1.8, -2.45); scene.add(rainFillN);

const hemi = new THREE.HemisphereLight(0x7c96a8, 0x261e16, 0.75); scene.add(hemi);
const fill = new THREE.DirectionalLight(0xffffff, 0.25); fill.position.set(2, 12, 6); scene.add(fill);

function setLight(mode) {
  const isPlan = mode === 'plan';
  const isSvc = mode === 'service';
  const isLate = mode === 'late';
  const isClosed = mode === 'closed';

  chandUpper.material = isClosed ? mat(0x3d362a) : glow(isLate ? 0xf0c278 : 0xffdf9e);
  chandLower.material = isClosed ? mat(0x352f24) : glow(isLate ? 0xf6cf8c : 0xffe8b6);
  chandLight.intensity = isPlan ? 2.5 : isSvc ? 14.5 : isLate ? 10.5 : 0.0;

  for (const m of coveMeshes) m.material = isClosed ? mat(0x2d2820) : glow(isLate ? 0xdc9f52 : 0xffcc7c);
  for (const m of downMeshes) m.material = isClosed ? mat(0x3a362e) : glow(0xffdca0);
  for (const m of shelfGlowMeshes) m.material = isClosed ? glow(0x6e4f28) : glow(0xffd284);
  mirrorMesh.material = isClosed ? glow(0x52463a, { map: mirrorTex }) : mirrorMat;
  eastMirrorMesh.material = isClosed ? glow(0x464e54, { map: mirrorTex }) : mirrorMat;
  for (const m of sconceMeshes) m.material = isClosed ? mat(0x3a3328) : glow(0xffc978);

  tableShadeMeshes.forEach((m, i) => {
    const on = !isClosed || i === 1; // keep hero mid-W lamp dimly lit in closed mode
    m.material = on ? glow(isClosed ? 0xb87a38 : 0xffbe62) : mat(0x3e3224);
  });
  tableLights.forEach((L, i) => {
    L.intensity = isPlan ? 0.6 : isSvc ? 4.2 : isLate ? 3.8 : (i === 1 ? 2.2 : 0.0);
  });

  barLight.intensity = isPlan ? 1.8 : isSvc ? 9.5 : isLate ? 7.8 : 2.0;
  clockSpot.intensity = isPlan ? 0.6 : isClosed ? 1.6 : 2.8;
  pianoLight.intensity = isPlan ? 0.6 : isSvc ? 4.2 : isLate ? 3.2 : 0.3;
  eastLight.intensity = isPlan ? 1.8 : isSvc ? 7.2 : isLate ? 5.2 : 0.0;
  lobbyLight.intensity = isPlan ? 2.5 : isSvc ? 11.5 : isLate ? 9.2 : 3.2;
  deskLight.intensity = isPlan ? 0.8 : isClosed ? 2.0 : 6.5;
  canopyLight.intensity = isPlan ? 1.2 : isClosed ? 4.2 : 8.5;
  pantryLight.intensity = isPlan ? 1.8 : 3.0;
  streetLightE.intensity = isPlan ? 1.0 : 6.5;
  rainFillW.intensity = isPlan ? 0.5 : isClosed ? 7.2 : 3.2;
  rainFillN.intensity = isPlan ? 0.4 : isClosed ? 5.8 : 2.6;

  for (const m of domeMeshes) m.material = glow(isClosed ? 0xa8763e : 0xffd284);
  vestLantern.material = glow(isClosed ? 0x9c6e38 : 0xffd284);
  for (const m of canopyPanels) m.material = glow(isClosed ? 0xb47838 : 0xffc060);
  westGlassMesh.material = isPlan ? mat(0x28485a) : rainCityMat;
  northGlassMesh.material = isPlan ? mat(0x28485a) : rainCityMat;
  dialMat.color.set(isPlan ? 0xffffff : isClosed ? 0x96a6ae : isLate ? 0xe8dec8 : 0xf4ece0);

  if (isPlan) {
    hemi.color.set(0xffffff); hemi.groundColor.set(0x7c766c); hemi.intensity = 2.6;
    fill.intensity = 1.05;
    scene.background.set(0x14181c);
  } else if (isClosed) {
    hemi.color.set(0x4c7a92); hemi.groundColor.set(0x1c2428); hemi.intensity = 0.98;
    fill.intensity = 0.22;
    scene.background.set(0x070c10);
  } else {
    hemi.color.set(0x6e8898); hemi.groundColor.set(0x281f16); hemi.intensity = isSvc ? 0.88 : 0.72;
    fill.intensity = isSvc ? 0.24 : 0.18;
    scene.background.set(0x080c10);
  }
}

// ---------------------------------------------------------------- figures (faceless scale mannequins; no noses or eyes)
function figure({ height, coat, legs, skin, hair, kind, shirt = 0xe4dfd4 }) {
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
    add(new THREE.CapsuleGeometry(0.052 * sc, Math.max(0.02, shinLen - 0.10 * sc), 4, 10), kind === 'vera' ? skin : legs, knee, 0, -shinLen / 2, 0);
    add(new THREE.BoxGeometry(0.088 * sc, 0.05 * sc, 0.22 * sc), kind === 'vera' ? 0x4e1118 : 0x1a1a1c, knee, 0, -shinLen + 0.025 * sc, 0.045 * sc);
  }
  r.spine = new THREE.Group(); r.hips.add(r.spine);
  const torso = add(new THREE.CylinderGeometry((kind === 'vera' ? 0.155 : 0.185) * sc, 0.15 * sc, torsoLen, 14), coat, r.spine, 0, torsoLen / 2, 0);
  torso.scale.z = 0.60;
  if (kind === 'vera') {
    // Deep burgundy satin midi dress skirt + small black clutch strap
    const skirt = add(new THREE.CylinderGeometry(0.145 * sc, 0.22 * sc, 0.56 * sc, 16), coat, r.spine, 0, -0.26 * sc, 0);
    skirt.scale.z = 0.72;
    r.skirt = skirt;
    r.bag = add(new THREE.BoxGeometry(0.06 * sc, 0.14 * sc, 0.18 * sc), 0x121316, r.spine, -0.21 * sc, -0.10 * sc, -0.02 * sc);
    r.bag.visible = false;
  } else if (kind === 'bartender') {
    add(new THREE.BoxGeometry(0.11 * sc, torsoLen * 0.82, 0.04), shirt, r.spine, 0, torsoLen * 0.54, 0.09 * sc);
    add(new THREE.BoxGeometry(0.032 * sc, torsoLen * 0.62, 0.045), 0x161c26, r.spine, 0, torsoLen * 0.44, 0.098 * sc); // tie
  } else if (kind !== 'clerk') {
    add(new THREE.BoxGeometry(0.12 * sc, torsoLen * 0.80, 0.04), shirt, r.spine, 0, torsoLen * 0.52, 0.092 * sc);
  }
  const sleeveMat = kind === 'vera' ? skin : kind === 'bartender' ? shirt : coat;
  for (const [k, s] of [['L', 1], ['R', -1]]) {
    const sh = new THREE.Group(); sh.position.set(s * (kind === 'vera' ? 0.175 : 0.205) * sc, torsoLen - 0.042 * sc, 0); r.spine.add(sh);
    add(new THREE.SphereGeometry(0.048 * sc, 10, 8), sleeveMat, sh);
    add(new THREE.CapsuleGeometry(0.040 * sc, 0.19 * sc, 4, 8), sleeveMat, sh, 0, -0.14 * sc, 0);
    const el = new THREE.Group(); el.position.y = -0.26 * sc; sh.add(el);
    add(new THREE.CapsuleGeometry(0.035 * sc, 0.17 * sc, 4, 8), kind === 'clerk' ? skin : sleeveMat, el, 0, -0.12 * sc, 0);
    const wr = new THREE.Group(); wr.position.y = -0.24 * sc; el.add(wr);
    add(new THREE.BoxGeometry(0.072 * sc, 0.11 * sc, 0.026), skin, wr, 0, -0.055 * sc, 0);
    r['shoulder' + k] = sh; r['elbow' + k] = el; r['wrist' + k] = wr;
  }
  r.neck = new THREE.Group(); r.neck.position.y = torsoLen; r.spine.add(r.neck);
  add(new THREE.CylinderGeometry(0.045 * sc, 0.050 * sc, 0.058 * sc, 10), skin, r.neck, 0, 0.022 * sc, 0);
  r.head = new THREE.Group(); r.head.position.y = 0.026 * sc; r.neck.add(r.head);
  add(new THREE.SphereGeometry(0.110 * sc, 18, 14), skin, r.head, 0, 0.115 * sc, 0);
  // Subtle darker patch indicates facing direction (no nose/eyes/brows)
  const face = add(new THREE.SphereGeometry(0.075 * sc, 12, 10), 0x9c8270, r.head, 0, 0.108 * sc, 0.070 * sc);
  face.scale.set(1, 1.05, 0.45);
  if (kind === 'vera') {
    const top = add(new THREE.SphereGeometry(0.126 * sc, 18, 12), hair, r.head, 0, 0.132 * sc, -0.024 * sc);
    top.scale.set(1.0, 0.96, 1.02);
    const back = add(new THREE.SphereGeometry(0.122 * sc, 16, 12), hair, r.head, 0, 0.025 * sc, -0.042 * sc);
    back.scale.set(1.02, 1.48, 0.72);
    // held umbrella & phone attachments
    r.heldUmb = new THREE.Mesh(new THREE.CylinderGeometry(0.034, 0.008, 0.78, 8), mat(0x94b8cc));
    r.heldUmb.position.set(0.08, -0.34, 0.02); r.heldUmb.rotation.set(0.30, 0, -0.38);
    r.heldUmb.visible = false; r.wristR.add(r.heldUmb);
    r.heldPhone = new THREE.Mesh(new THREE.BoxGeometry(0.065, 0.13, 0.012), glow(0x7ca6c8));
    r.heldPhone.position.set(0, -0.06, 0.02);
    r.heldPhone.visible = false; r.wristL.add(r.heldPhone);
  } else if (kind === 'patronF') {
    add(new THREE.SphereGeometry(0.122 * sc, 16, 12), hair, r.head, 0, 0.13 * sc, -0.02 * sc);
    add(new THREE.SphereGeometry(0.055 * sc, 10, 8), hair, r.head, 0, 0.10 * sc, -0.12 * sc);
  } else {
    const cap = add(new THREE.SphereGeometry(0.118 * sc, 16, 12), hair, r.head, 0, 0.132 * sc, -0.02 * sc);
    cap.rotation.x = -0.22;
  }
  return r;
}

const CAST = {
  vera: figure({ height: 1.70, coat: 0x62141c, legs: 0x62141c, skin: 0xd8bfa8, hair: 0xe0c888, kind: 'vera' }),
  bartender: figure({ height: 1.74, coat: 0x1b2334, legs: 0x161920, skin: 0xbca28c, hair: 0x484a4c, kind: 'bartender', shirt: 0xeae6dc }),
  pianist: figure({ height: 1.68, coat: 0xdcd5c2, legs: 0x1b1d20, skin: 0xb89e88, hair: 0x76787a, kind: 'pianist', shirt: 0xece8de }),
  clerk: figure({ height: 1.72, coat: 0xe8e2d4, legs: 0x1d2024, skin: 0xbca28c, hair: 0x56585a, kind: 'clerk', shirt: 0xe8e2d4 }),
  patronM: figure({ height: 1.76, coat: 0x1e2024, legs: 0x191b1e, skin: 0xb89e88, hair: 0x2c2e30, kind: 'patronM', shirt: 0xd8d2c6 }),
  patronF: figure({ height: 1.62, coat: 0x1a1c20, legs: 0x181a1d, skin: 0xd0b8a2, hair: 0x222020, kind: 'patronF', shirt: 0xd0b8a2 }),
};
for (const r of Object.values(CAST)) { r.root.visible = false; scene.add(r.root); }

function resetPose(r) {
  r.root.rotation.set(0, 0, 0);
  r.hips.position.set(0, r.legLen, 0); r.hips.rotation.set(0, 0, 0);
  r.legL.rotation.set(0, 0, 0); r.legR.rotation.set(0, 0, 0);
  r.kneeL.rotation.set(0, 0, 0); r.kneeR.rotation.set(0, 0, 0);
  r.spine.rotation.set(0, 0, 0); r.neck.rotation.set(0, 0, 0); r.head.rotation.set(0, 0, 0);
  for (const s of ['L', 'R']) { r['shoulder' + s].rotation.set(0, 0, s === 'L' ? 0.08 : -0.08); r['elbow' + s].rotation.set(0, 0, 0); }
  if (r.skirt) { r.skirt.rotation.x = 0; r.skirt.scale.set(1, 1, 0.72); r.skirt.position.set(0, -0.26 * (1.70 / 1.72), 0); }
  if (r.bag) r.bag.visible = false;
  if (r.heldUmb) r.heldUmb.visible = false;
  if (r.heldPhone) r.heldPhone.visible = false;
}
function pose(r, kind, x, z, heading, extra = {}) {
  resetPose(r); r.root.visible = true;
  r.root.position.set(x, extra.y || 0, z); r.root.rotation.y = heading;
  if (kind === 'sitStool') {
    r.hips.position.y = STOOL_Y + 0.04;
    r.legL.rotation.set(-1.18, 0.08, 0.05); r.legR.rotation.set(-1.12, -0.10, -0.05);
    r.kneeL.rotation.x = 1.15; r.kneeR.rotation.x = 1.18;
    r.spine.rotation.x = 0.04;
    if (r.skirt) { r.skirt.rotation.x = -0.88; r.skirt.scale.set(1.18, 1.0, 1.12); r.skirt.position.set(0, -0.14, 0.17); }
    r.shoulderR.rotation.set(-0.46, 0.28, -0.10); r.elbowR.rotation.x = -0.92;
    if (extra.armBackL) {
      r.shoulderL.rotation.set(-0.62, -0.88, 0.58); r.elbowL.rotation.x = -0.45;
    } else {
      r.shoulderL.rotation.x = -0.35; r.elbowL.rotation.x = -0.55;
    }
  } else if (kind === 'sitChair' || kind === 'playPiano') {
    r.hips.position.y = kind === 'playPiano' ? 0.52 : 0.44;
    r.legL.rotation.set(-1.42, 0, 0.06); r.legR.rotation.set(-1.42, 0, -0.06);
    r.kneeL.rotation.x = r.kneeR.rotation.x = 1.38;
    r.spine.rotation.x = kind === 'playPiano' ? 0.22 : -0.06;
    if (kind === 'playPiano') {
      for (const s of ['L', 'R']) { r['shoulder' + s].rotation.x = -0.78; r['elbow' + s].rotation.x = -0.86; }
    } else {
      for (const s of ['L', 'R']) { r['shoulder' + s].rotation.x = -0.52; r['elbow' + s].rotation.x = -0.62; }
    }
  } else if (kind === 'call') {
    r.spine.rotation.x = 0.04;
    r.shoulderL.rotation.set(-1.85, 0, -0.32); r.elbowL.rotation.x = -1.75;
    r.shoulderR.rotation.x = -0.25; r.elbowR.rotation.x = -0.45;
  } else if (kind === 'shakeUmb') {
    r.shoulderR.rotation.set(-0.45, -0.18, -0.05); r.elbowR.rotation.x = -0.25;
    r.shoulderL.rotation.set(-0.38, 0.22, 0.05); r.elbowL.rotation.x = -0.28;
  } else if (kind === 'walk' || kind === 'run') {
    const a = kind === 'run' ? 0.62 : 0.30;
    r.spine.rotation.x = kind === 'run' ? 0.18 : 0.04;
    r.legL.rotation.x = -a; r.legR.rotation.x = a * 0.9; r.kneeR.rotation.x = a;
    r.shoulderL.rotation.x = a; r.shoulderR.rotation.x = -a;
    if (kind === 'run') { r.elbowL.rotation.x = -1.1; r.elbowR.rotation.x = -1.0; }
    if (r.skirt && kind === 'run') r.skirt.rotation.x = 0.12;
  } else if (kind === 'leanBar') {
    r.spine.rotation.x = 0.14;
    r.shoulderL.rotation.x = -0.65; r.elbowL.rotation.x = -0.65;
    r.shoulderR.rotation.x = -0.65; r.elbowR.rotation.x = -0.65;
  }
  if (extra.turnHead) r.neck.rotation.y = extra.turnHead;
  if (extra.turnSpine) r.spine.rotation.y = extra.turnSpine;
  if (extra.bag && r.bag) r.bag.visible = true;
  if (extra.heldUmb && r.heldUmb) r.heldUmb.visible = true;
  if (extra.heldPhone && r.heldPhone) r.heldPhone.visible = true;
}

// ---------------------------------------------------------------- room state & dynamic toggles
function setDoors({ lounge = 'open', street = 'closed', staff = 'closed' } = {}) {
  loungeDoorN.rotation.y = lounge === 'open' ? 0.0 : lounge === 'ajar' ? -0.95 : -Math.PI / 2;
  loungeDoorS.rotation.y = lounge === 'open' ? -Math.PI : lounge === 'ajar' ? -Math.PI + 0.95 : -Math.PI / 2;
  // D_STREET leaves swing OUTWARD south (+z)
  const sAng = street === 'open' ? Math.PI * 0.48 : street === 'ajar' ? Math.PI * 0.18 : 0.0;
  streetDoorL.rotation.y = -sAng;
  streetDoorR.rotation.y = sAng;
  // D_STAFF swings NORTH (-z) into pantry
  const stAng = staff === 'open' ? Math.PI * 0.48 : staff === 'ajar' ? Math.PI * 0.16 : 0.0;
  staffLeaf.rotation.y = stAng;
}
function setState(s) {
  setDoors({ lounge: s.loungeDoor || 'open', street: s.streetDoor || 'closed', staff: s.staffDoor || 'closed' });
  const pOpen = s.pianoOpen !== false;
  pianoFall.rotation.x = pOpen ? -Math.PI * 0.56 : 0.0;
  sheetMusic.visible = pOpen;
  benchGrp.position.set(pOpen ? -3.00 : -3.20, 0, -1.90);
  // Stool 3 nudged slightly back/askew in closed state
  if (s.stool3Nudged) {
    STOOLS[2].position.set(STOOL_X[2] - 0.10, 0, STOOL_Z + 0.14);
  } else {
    STOOLS[2].position.set(STOOL_X[2], 0, STOOL_Z);
  }
  if (s.clock) setClock(s.clock[0], s.clock[1]);
  const propList = s.props || [];
  P.glass.visible = propList.includes('glass');
  P.lighter.visible = propList.includes('lighter');
  P.phone.visible = propList.includes('phone');
  P.umbrella.visible = s.umbrella !== false && propList.includes('umbrella');
  for (const r of Object.values(CAST)) r.root.visible = false;
}

const STATE_SERVICE = { loungeDoor: 'open', streetDoor: 'closed', staffDoor: 'closed', pianoOpen: true, stool3Nudged: false, clock: [10, 0], props: [] };
const STATE_LATE = { loungeDoor: 'open', streetDoor: 'closed', staffDoor: 'closed', pianoOpen: true, stool3Nudged: false, clock: [11, 52], props: ['glass', 'umbrella'] };
const STATE_CLOSED = { loungeDoor: 'open', streetDoor: 'closed', staffDoor: 'closed', pianoOpen: false, stool3Nudged: true, clock: [1, 15], props: ['umbrella'] };

// ---------------------------------------------------------------- cameras (V1-V12)
const lensFov = (mm) => 2 * Math.atan(10.125 / mm) * 180 / Math.PI;   // 36 x 20.25 mm (16:9)
const cam = new THREE.PerspectiveCamera(lensFov(24), W / H, 0.04, 90);
const CAMS = [
  { id: 'V1', name: 'lounge-master', mm: 28, pos: [7.02, 1.48, 1.92], target: [-0.85, 1.28, -1.10],
    what: 'LOUNGE MASTER (WNW, through open D_LOUNGE — s66/491): brass jambs & white-lily pedestal frame the edges; 3-bay rain window & west-wall piano W, 2-tier chandelier in coffered tray, D_STAFF, clock pier, straight bar, 5 stools & east seating bay edge.' },
  { id: 'V2', name: 'bar-hero', mm: 29, pos: [2.96, 1.36, 1.98], target: [-0.15, 1.24, -1.92],
    what: 'BAR HERO (NNW — s66/233, s72/69, 72-01, s75/78): west-wall piano & pianist left, mid-W club chair & amber lamp lower-left, D_STAFF, clock pier, bar, stools 1-4 (Vera on 3, umbrella on 4), backlit bottle shrine & finished east bar return right.' },
  { id: 'V3', name: 'lounge-north', mm: 21, pos: [2.15, 1.46, 3.25], target: [1.15, 1.24, -2.80],
    what: 'LOUNGE NORTH (straight N — verifies 72-04): west-wall piano left, full straight 4.30 m bar & all 5 stools (umbrella on 4), closed walnut east return, and the open east seating bay (GRP E) + 2-bay north rain window right of the bar.' },
  { id: 'V4', name: 'bar-reverse', mm: 22, pos: [0.25, 1.48, -2.26], target: [0.45, 1.18, 3.80],
    what: 'BAR REVERSE (S/SW, from behind bar): across the walnut counter & stools over seating groups A-D toward the solid olive-sage south wall (dado rail, brass pilasters & 4 sconces) and 3-bay rain window right (W).' },
  { id: 'V5', name: 'lounge-entry-rev', mm: 22, pos: [1.95, 1.38, 2.05], target: [5.25, 1.16, 0.05],
    what: 'LOUNGE ENTRY REVERSE (ENE — matches s66/492): from lounge center toward D_LOUNGE & dark doormat right, dark fluted walnut pier + brass pedestal lamp center, and the new east seating bay (GRP E, 4 chairs + couple) to Vera’s right on screen left.' },
  { id: 'V6', name: 'clock-cu', mm: 55, pos: [0.16, 2.08, 0.05], target: [0.16, 2.18, -2.59],
    what: 'CLOCK CLOSE-UP (N — s66/278 at 10:00, s72/497 at 11:52, s75 at 1:15): brass-rimmed round analog clock centered on the fluted dark-walnut pier between D_STAFF (L) and the backlit bottle shrine (R).' },
  { id: 'V7', name: 'stool3-front', mm: 38, pos: [0.92, 1.38, -2.28], target: [0.68, 1.26, 0.55],
    what: 'STOOL 3 REVERSE (S, behind bar — bartender POV on Vera at stool 3): across the bar, highball glass, lighter & phone, with the green club chairs, amber lamps & solid olive S wall behind.' },
  { id: 'V8', name: 'piano-to-bar', mm: 19, pos: [-2.05, 1.38, 1.48], target: [-0.75, 1.16, -2.50],
    what: 'PIANO TO BAR (NNW — matches uncut/1176): upright piano flush against west wall, pianist in left profile facing W, frosted D_STAFF center, clock pier, bottle shrine, bar & Vera on stool 3 right.' },
  { id: 'V9', name: 'lobby-south', mm: 22, pos: [5.65 + S, 1.48, -2.55], target: [5.75 + S, 1.24, 4.40],
    what: 'LOBBY SOUTH (S, from elevator — locks 73-01): reception desk, 3 dome lamps & key rack LEFT (E); brass cone-cap stanchions & GRP F lounge seating RIGHT (W); grand brass-glass D_STREET, sidelights, lantern & 2 palms AHEAD (S).' },
  { id: 'V10', name: 'lobby-north', mm: 22, pos: [5.65 + S, 1.48, 3.62], target: [5.45 + S, 1.28, -2.85],
    what: 'LOBBY NORTH (N, from inside D_STREET — loc-hotel center panel): open D_LOUNGE & stanchions LEFT (W) peeking into the lounge; brass elevator doors & NE corridor AHEAD (N); reception desk & key rack RIGHT (E).' },
  { id: 'V11', name: 'umbrella-to-exit', mm: 20, pos: [0.52, 1.38, -1.24], target: [7.60, 0.88, 3.50],
    what: 'UMBRELLA TO EXIT (SE — fixes 72-05 triptych fusion): continuous sightline past Vera’s glass on the bar & pale-blue umbrella leaning on stool 4, south of the east seating bay, straight through open D_LOUNGE across the lobby to D_STREET.' },
  { id: 'V12', name: 'exterior-street', mm: 24, pos: [2.05 + S, 1.36, 7.25], target: [8.65 + S, 1.38, 5.15],
    what: 'EXTERIOR STREET (ENE, from SW sidewalk — loc-hotel R-panel / 73-02 / s73/69): rusticated grey stone facade, 3-panel amber canopy, 2 wet steps & D_STREET LEFT; wet sidewalk, green signal & elevated railway RIGHT.' },
];
const OVERS = [
  { pos: [3.90, 14.2, 15.6], target: [3.90, 0.45, 0.55], mm: 24, hide: { showRoof: false, showSouth: false, showNorth: true, showWest: true, showEast: true, showCanopy: false, showNeighbors: false } },
  { pos: [3.90, 14.2, 15.6], target: [3.90, 0.45, 0.55], mm: 24, hide: { showRoof: false, showSouth: false, showNorth: true, showWest: true, showEast: true, showCanopy: false, showNeighbors: false } },
  { pos: [3.60, 13.6, -14.2], target: [4.20, 0.45, 2.05], mm: 24, hide: { showRoof: false, showSouth: true, showNorth: false, showWest: true, showEast: true, showCanopy: true, showNeighbors: false } },
];

function aimCam(c) {
  cam.up.set(0, 1, 0);
  cam.fov = lensFov(c.mm); cam.position.set(...c.pos); cam.lookAt(...c.target); cam.updateProjectionMatrix();
}

// 12 service (10:00) + 12 closed (1:15) = 24 empty-set stills
const STILLS = [];
for (const c of CAMS) {
  const st = c.id === 'V11' ? { ...STATE_SERVICE, props: ['umbrella', 'glass'] } : { ...STATE_SERVICE };
  STILLS.push({ name: `${c.id}-${c.name}-service`, cam: c, light: 'service', state: st });
}
for (const c of CAMS) {
  STILLS.push({ name: `${c.id}-${c.name}-closed`, cam: c, light: 'closed', state: { ...STATE_CLOSED } });
}

// ---------------------------------------------------------------- plan (top-down, north UP)
const PLAN = { x0: -5.4, x1: 13.5, z0: -4.9, z1: 8.6 };
const ortho = new THREE.OrthographicCamera(-1, 1, 1, -1, 0.1, 60);
function aimPlan() {
  const wx = PLAN.x1 - PLAN.x0, wz = PLAN.z1 - PLAN.z0;
  const s = Math.max(wx / (W / H), wz);
  ortho.left = -s * (W / H) / 2; ortho.right = s * (W / H) / 2; ortho.top = s / 2; ortho.bottom = -s / 2;
  ortho.position.set((PLAN.x0 + PLAN.x1) / 2, 24, (PLAN.z0 + PLAN.z1) / 2);
  ortho.up.set(0, 0, -1);                                             // north (-z) UP
  ortho.lookAt((PLAN.x0 + PLAN.x1) / 2, 0, (PLAN.z0 + PLAN.z1) / 2);
  ortho.updateProjectionMatrix();
}

// ---------------------------------------------------------------- blocking (6 key sequences)
const BLOCKS = [
  { id: 's66-arrive', title: '1. s66-arrive (10:00) — Vera enters via D_STREET & lobby, shakes umbrella at D_LOUNGE; couple seated to her right (492)',
    light: 'service',
    state: { loungeDoor: 'open', streetDoor: 'ajar', staffDoor: 'closed', pianoOpen: true, stool3Nudged: false, clock: [10, 0], props: [], umbrella: false },
    figures: [
      ['vera', 'shakeUmb', 5.58, 1.38, HD.W, { heldUmb: true, turnHead: -0.25 }],
      ['bartender', 'leanBar', 1.35, -2.18, HD.S],
      ['pianist', 'playPiano', -3.00, -1.90, HD.W],
      ['clerk', 'stand', 8.32 + S, 0.65, HD.W],
      ['patronM', 'sitChair', 3.92, -1.00, head([3.92, -1.00], [4.68, -1.68]), { turnHead: -0.85 }],
      ['patronF', 'sitChair', 4.48, -2.38, head([4.48, -2.38], [4.68, -1.68]), { turnHead: 0.45 }],
    ],
    paths: [
      { who: 'vera', color: '#ff8a80', pts: [[6.2, 6.2], [5.90 + S, 6.2], [5.90 + S, 4.3], [5.90 + S, 1.45], [5.58, 1.38]], label: '1 Vera climbs 2 steps, enters D_STREET, crosses lobby, shakes umbrella on doormat inside D_LOUNGE' },
      { who: 'patrons', color: '#7bdff2', pts: [[4.20, -1.55], [5.48, 1.25]], label: '2 Seated couple in east seating bay (GRP E, right of bar) look right toward Vera as she enters (492)', dashed: true },
    ],
    notes: [[5.45, 2.35, 'VERA (umbrella)'], [4.68, -1.68, 'COUPLE (492)'], [5.90 + S, 5.55, '2 steps up']],
  },
  { id: 's66-wait', title: '2. s66-wait (10:00) — Vera on stool 3 (highball, lighter, phone); umbrella on stool 4; bartender present (491 / 233)',
    light: 'service',
    state: { loungeDoor: 'open', streetDoor: 'closed', staffDoor: 'closed', pianoOpen: true, stool3Nudged: false, clock: [10, 0], props: ['glass', 'lighter', 'phone', 'umbrella'] },
    figures: [
      ['vera', 'sitStool', STOOL_X[2], STOOL_Z, 0.55, { turnSpine: -0.45, turnHead: -0.65, armBackL: true }],
      ['bartender', 'leanBar', 1.48, -2.18, HD.S, { turnHead: -0.25 }],
      ['pianist', 'playPiano', -3.00, -1.90, HD.W],
      ['clerk', 'stand', 8.32 + S, 0.65, HD.W],
      ['patronM', 'sitChair', -3.28, 1.56, HD.S],
      ['patronF', 'sitChair', -2.44, 2.86, HD.NW],
    ],
    paths: [
      { who: 'vera', color: '#ff8a80', pts: [[5.58, 1.38], [2.45, 0.85], [1.46, 0.25], [STOOL_X[2], STOOL_Z]], label: '1 Vera crosses past east seating bay, leans umbrella on stool 4, sits on stool 3' },
      { who: 'bartender', color: '#ffd166', pts: [[1.48, -2.18], [0.96, -1.25]], label: '2 Bartender in navy waistcoat serves from 0.84 m aisle (present in 233)' },
    ],
    notes: [[STOOL_X[2] - 0.95, -0.02, 'VERA (stool 3)'], [STOOL_X[3] + 1.05, -0.02, 'umbrella (4)'], [-2.65, -2.55, 'PIANIST (W)']],
  },
  { id: 's72-call', title: '3. s72-call (11:52) — Lounge empties; bartender away in pantry; Vera stands to take the call (497 / 69 / 70 / 1176)',
    light: 'late',
    state: { loungeDoor: 'open', streetDoor: 'closed', staffDoor: 'closed', pianoOpen: true, stool3Nudged: false, clock: [11, 52], props: ['glass', 'lighter', 'umbrella'] },
    figures: [
      ['vera', 'call', STOOL_X[2], STOOL_Z + 0.34, HD.SW, { heldPhone: true }],
      ['pianist', 'playPiano', -3.00, -1.90, HD.W],
      ['clerk', 'stand', 8.32 + S, 0.65, HD.W],
    ],
    paths: [
      { who: 'vera', color: '#ff8a80', pts: [[STOOL_X[2], STOOL_Z], [STOOL_X[2], STOOL_Z + 0.34]], label: '1 Clock 11:52; Vera steps off stool 3 to answer phone; umbrella stays on stool 4' },
      { who: 'bartender', color: '#9fa7af', pts: [[1.35, -2.18], [-1.18, -2.18], [-1.18, -3.55]], label: '2 Bartender absent behind bar in s72/69 & 72-01 (exits via D_STAFF into pantry)', dashed: true },
    ],
    notes: [[STOOL_X[2], 0.30, 'VERA (call)'], [-1.18, -3.65, 'pantry (off-stage)'], [0.16, -2.72, '11:52']],
  },
  { id: 's72-leave', title: '4. s72-leave (11:53) — Vera walks past chair D2 & east bay toward D_LOUNGE; V11 umbrella-to-exit sightline (72-04 / 72-05)',
    light: 'late',
    state: { loungeDoor: 'open', streetDoor: 'closed', staffDoor: 'closed', pianoOpen: true, stool3Nudged: true, clock: [11, 53], props: ['glass', 'umbrella'] },
    figures: [
      ['vera', 'walk', 5.85, 1.55, HD.E, { bag: true }],
      ['pianist', 'playPiano', -3.00, -1.90, HD.W],
      ['clerk', 'stand', 8.32 + S, 0.65, HD.W, { turnHead: -0.25 }],
    ],
    paths: [
      { who: 'vera', color: '#ff8a80', pts: [[STOOL_X[2], STOOL_Z + 0.34], [2.40, 1.40], [5.85, 1.55], [5.75 + S, 2.25]], label: '1 Lighter into bag; Vera walks past chair D2 & east seating bay through D_LOUNGE' },
      { who: 'v11', color: '#7bdff2', pts: [[0.52, -1.24], [STOOL_X[3], STOOL_Z], [LX1, 2.18], [5.75 + S, 4.20]], label: '2 V11 sightline: glass + umbrella on stool 4 -> south of GRP E -> D_LOUNGE -> D_STREET', dashed: true },
    ],
    notes: [[STOOL_X[3], -0.05, 'umbrella left'], [1.36, 3.25, 'chair D2'], [5.45, 0.90, 'VERA']],
  },
  { id: 's73-exit', title: '5. s73-exit (11:54) — Vera crosses lobby past clerk, pushes D_STREET out S, descends 2 steps & turns E (73-01 / s73/69)',
    light: 'late',
    state: { loungeDoor: 'open', streetDoor: 'open', staffDoor: 'closed', pianoOpen: true, stool3Nudged: true, clock: [11, 54], props: ['glass', 'umbrella'] },
    figures: [
      ['vera', 'run', 6.08 + S, 5.28, HD.E, { bag: true, heldPhone: true, y: Y_WALK }],
      ['clerk', 'stand', 8.32 + S, 0.65, HD.SW, { turnHead: -0.35 }],
    ],
    paths: [
      { who: 'vera', color: '#ff8a80', pts: [[LX1 + 0.15, 1.55], [5.75 + S, 1.65], [5.90 + S, 4.25], [5.90 + S, 5.35], [9.60 + S, 5.35]], label: '1 Crosses marble lobby S -> pushes D_STREET outward -> 2 steps -> runs E (facade on her left)' },
      { who: 'clerk', color: '#7bdff2', pts: [[8.32 + S, 0.65], [5.90 + S, 3.60]], label: '2 Clerk watches her leave; elevated railway lies S/E across the wet street', dashed: true },
    ],
    notes: [[5.95 + S, 6.20, 'VERA runs E ->'], [8.05 + S, -0.35, 'CLERK']],
  },
  { id: 's75-empty', title: '6. s75-empty (1:15) — Closed: chandelier off, piano shut, stool 3 nudged askew, umbrella alone on stool 4 (s75/78)',
    light: 'closed',
    state: { loungeDoor: 'open', streetDoor: 'closed', staffDoor: 'closed', pianoOpen: false, stool3Nudged: true, clock: [1, 15], props: ['umbrella'] },
    figures: [],
    paths: [
      { who: 'v2', color: '#ffd166', pts: [[2.96, 1.98], [0.85, -1.10]], label: '1 V2 hero angle (s75/78): empty lounge, single dim lamp, blue rain wash, piano fallboard shut', dashed: true },
      { who: 'note', color: '#7bdff2', pts: [[STOOL_X[2], STOOL_Z], [STOOL_X[2] - 0.10, STOOL_Z + 0.14]], label: '2 Stool 3 stays nudged askew; pale-blue umbrella still waits against stool 4' },
    ],
    notes: [[-2.65, -2.55, 'piano shut'], [STOOL_X[2] - 1.05, -0.02, 'stool 3 nudged'], [STOOL_X[3] + 1.05, -0.02, 'umbrella (4)'], [0.16, -2.72, '1:15']],
  },
];
function placeBlock(b) {
  setState(b.state);
  for (const [who, kind, x, z, hd, extra] of b.figures) pose(CAST[who], kind, x, z, hd || 0, extra || {});
}

// ---------------------------------------------------------------- staged shots (8 3D verification frames with cast)
const SHOTS = [
  { id: 's66-master', title: 's66-master (V1, 10:00): matches 491 — through D_LOUNGE jambs; west-wall piano, bartender, 2 window patrons, east bay edge',
    cam: 'V1', light: 'service',
    state: { loungeDoor: 'open', streetDoor: 'closed', staffDoor: 'closed', pianoOpen: true, clock: [10, 0], props: [], umbrella: false },
    figures: [['pianist', 'playPiano', -3.00, -1.90, HD.W], ['bartender', 'leanBar', 1.55, -2.18, HD.S], ['patronM', 'sitChair', -3.28, 1.56, HD.S], ['patronF', 'sitChair', -2.44, 2.86, HD.NW]] },
  { id: 's66-arrive', title: 's66-arrive (V5, 10:00): matches 492 — Vera shakes umbrella inside D_LOUNGE; couple in new east seating bay to her right',
    cam: 'V5', light: 'service',
    state: { loungeDoor: 'ajar', streetDoor: 'closed', staffDoor: 'closed', pianoOpen: true, clock: [10, 0], props: [], umbrella: false },
    figures: [['vera', 'shakeUmb', 5.48, 1.25, HD.W, { heldUmb: true, turnHead: -0.22 }], ['patronM', 'sitChair', 3.92, -1.00, head([3.92, -1.00], [4.68, -1.68]), { turnHead: -0.85 }], ['patronF', 'sitChair', 4.48, -2.38, head([4.48, -2.38], [4.68, -1.68]), { turnHead: 0.72 }], ['clerk', 'stand', 8.32 + S, 0.65, HD.W]] },
  { id: 's66-wait', title: 's66-wait (V2, 10:00): matches 233 — Vera on stool 3, umbrella on 4, bartender in waistcoat, west-wall pianist',
    cam: 'V2', light: 'service',
    state: { loungeDoor: 'open', streetDoor: 'closed', staffDoor: 'closed', pianoOpen: true, clock: [10, 0], props: ['glass', 'lighter', 'phone', 'umbrella'] },
    figures: [['vera', 'sitStool', STOOL_X[2], STOOL_Z, 0.55, { turnSpine: -0.45, turnHead: -0.65, armBackL: true }], ['bartender', 'leanBar', 1.48, -2.18, HD.S, { turnHead: -0.25 }], ['pianist', 'playPiano', -3.00, -1.90, HD.W]] },
  { id: 's72-piano', title: 's72-piano (V8, 11:52): matches 1176 — piano flush against W wall, pianist left profile, D_STAFF, clock & Vera (no bartender)',
    cam: 'V8', light: 'late',
    state: { loungeDoor: 'open', streetDoor: 'closed', staffDoor: 'closed', pianoOpen: true, clock: [11, 52], props: ['glass', 'lighter', 'phone', 'umbrella'] },
    figures: [['pianist', 'playPiano', -3.00, -1.90, HD.W], ['vera', 'sitStool', STOOL_X[2], STOOL_Z, 0.55, { turnSpine: -0.45, turnHead: -0.85, armBackL: true }]] },
  { id: 's72-walk', title: 's72-walk (V3, 11:53): verifies 72-04 — full 5-stool bar + umbrella on 4, closed walnut return & east seating bay (GRP E) right',
    cam: 'V3', light: 'late',
    state: { loungeDoor: 'open', streetDoor: 'closed', staffDoor: 'closed', pianoOpen: true, stool3Nudged: true, clock: [11, 53], props: ['glass', 'umbrella'] },
    figures: [['vera', 'walk', 1.45, 0.72, HD.SE, { bag: true }], ['pianist', 'playPiano', -3.00, -1.90, HD.W]] },
  { id: 's72-umbrella', title: 's72-umbrella (V11, 11:53): fixes 72-05 — glass + umbrella on 4 -> south of east bay -> Vera through D_LOUNGE -> D_STREET',
    cam: 'V11', light: 'late',
    state: { loungeDoor: 'open', streetDoor: 'closed', staffDoor: 'closed', pianoOpen: true, stool3Nudged: true, clock: [11, 53], props: ['glass', 'umbrella'] },
    figures: [['vera', 'walk', 5.85, 1.55, HD.SE, { bag: true }], ['clerk', 'stand', 8.32 + S, 0.65, HD.W]] },
  { id: 's73-lobby', title: 's73-lobby (V9, 11:54): matches 73-01 — Vera crossing marble lobby S toward D_STREET; clerk L (E), stanchions + GRP F R (W)',
    cam: 'V9', light: 'late',
    state: { loungeDoor: 'open', streetDoor: 'closed', staffDoor: 'closed', pianoOpen: true, stool3Nudged: true, clock: [11, 54], props: ['umbrella'] },
    figures: [['vera', 'walk', 5.75 + S, 1.42, HD.S, { bag: true }], ['clerk', 'stand', 8.32 + S, 0.65, HD.SW, { turnHead: -0.35 }]] },
  { id: 's73-street', title: 's73-street (V12, 11:54): matches 73-02 / s73/69 — Vera exits D_STREET down 2 wet steps; canopy L, elevated railway R',
    cam: 'V12', light: 'late',
    state: { loungeDoor: 'open', streetDoor: 'open', staffDoor: 'closed', pianoOpen: true, stool3Nudged: true, clock: [11, 54], props: ['umbrella'] },
    figures: [['vera', 'run', 5.98 + S, 5.18, HD.E, { bag: true, heldPhone: true, y: Y_WALK }]] },
];

// ---------------------------------------------------------------- anchors & rendering jobs
const ANCHORS = {
  'west window': [LX0, 1.5, -0.10],
  'north window': [(N_WIN.x0 + N_WIN.x1) / 2, 1.5, LZ0],
  'sw palm': [-3.68, 0.8, 3.30],
  'ne palm': [3.48, 0.8, -2.62],
  'piano': [-3.55, 0.8, -1.90],
  'staff door': [(D_STAFF.x0 + D_STAFF.x1) / 2, 1.2, LZ0],
  'pantry': [-0.85, 0.5, -3.70],
  'clock pier': [0.16, 1.8, -2.84],
  'bottle shrine': [1.90, 1.5, -2.84],
  'bar': [0.88, BAR.topY, -1.42],
  'bar return': [BAR.x1, BAR.topY, -1.90],
  'pass-through': [-2.05, 0.1, -1.42],
  'aisle': [0.88, 0.1, -2.20],
  'stool 1': [STOOL_X[0], STOOL_Y, STOOL_Z],
  'stool 3': [STOOL_X[2], STOOL_Y, STOOL_Z],
  'stool 4': [STOOL_X[3], STOOL_Y, STOOL_Z],
  'stool 5': [STOOL_X[4], STOOL_Y, STOOL_Z],
  'chandelier': [-0.45, 2.5, 0.35],
  'group A': [-3.26, 0.4, 0.50],
  'group B': [-1.42, 0.4, 1.62],
  'group C': [-3.20, 0.4, 2.34],
  'group D': [0.55, 0.4, 2.98],
  'group E': [4.68, 0.4, -1.68],
  'group F': [4.85, 0.4, 3.45],
  'lounge south': [1.10, 0.5, LZ1 + 0.18],
  'lily': [LX1 - 0.30, 0.8, 0.14],
  'walnut pier': [LX1, 1.2, 0.10],
  'lounge doors': [LX1, 1.2, (D_LOUNGE.z0 + D_LOUNGE.z1) / 2],
  'stanchions': [LX1, 0.7, 3.38],
  'elevator': [5.20 + S, 1.2, BZ0],
  'ne corridor': [7.50 + S, 0.5, -3.70],
  'reception': [7.62 + S, 1.0, 0.70],
  'key rack': [BX1, 1.6, 0.70],
  'street doors': [5.90 + S, 1.2, BZ1 + 0.12],
  'steps': [5.90 + S, -0.1, BZ1 + 0.80],
  'sidewalk': [3.40, Y_WALK, 6.45],
  'lounge': [1.10, 0.05, 0.55],
  'lobby': [5.80 + S, 0.05, 0.55],
};

function project(p, c) {
  const v = new THREE.Vector3(...p).project(c);
  return [Math.round((v.x + 1) / 2 * W), Math.round((1 - v.y) / 2 * H), v.z < 1 && v.z > -1];
}

let shot = 'stills', current = null;

function applyVis({ showRoof = true, showSouth = true, showNorth = true, showWest = true, showEast = true, showCanopy = true, showExt = true, showNeighbors = true } = {}) {
  roof.visible = showRoof;
  southWall.visible = showSouth;
  northWall.visible = showNorth;
  westWall.visible = showWest;
  eastWall.visible = showEast;
  canopyGrp.visible = showCanopy;
  extDetails.visible = showExt;
  neighborGrp.visible = showNeighbors && showExt;
}

function drawStill(i) {
  const s = STILLS[i];
  setLight(s.light); setState(s.state);
  applyVis({ showRoof: true, showSouth: true, showNorth: true, showWest: true, showEast: true, showCanopy: true, showExt: true });
  aimCam(s.cam);
  renderer.render(scene, cam);
  current = { kind: 'still', i, name: s.name, light: s.light, cam: s.cam, camera: cam };
}
function drawPlan(block = null) {
  setLight('plan');
  if (block) placeBlock(block);
  else setState({ loungeDoor: 'open', streetDoor: 'closed', staffDoor: 'closed', pianoOpen: true, stool3Nudged: false, clock: [10, 0], props: ['umbrella', 'glass'] });
  applyVis({ showRoof: false, showSouth: true, showNorth: true, showWest: true, showEast: true, showCanopy: false, showExt: false });
  aimPlan();
  renderer.render(scene, ortho);
  current = { kind: block ? 'block' : 'plan', block, camera: ortho };
}
function drawOver(i) {
  const ov = OVERS[i] || OVERS[0];
  if (i === 0) { setLight('service'); setState({ ...STATE_SERVICE, props: ['glass', 'umbrella'] }); hemi.intensity = 1.45; fill.intensity = 0.55; }
  else if (i === 1) { setLight('closed'); setState(STATE_CLOSED); hemi.intensity = 1.05; fill.intensity = 0.34; }
  else { setLight('late'); setState({ ...STATE_LATE, streetDoor: 'ajar' }); hemi.intensity = 1.35; fill.intensity = 0.50; }
  applyVis({ ...ov.hide, showExt: true });
  aimCam(ov);
  renderer.render(scene, cam);
  current = { kind: 'over', i, light: i === 0 ? 'service' : i === 1 ? 'closed' : 'late', camera: cam };
}
function drawShot(i) {
  const s = SHOTS[i];
  setLight(s.light); setState(s.state);
  for (const [who, kind, x, z, hd, extra] of s.figures) pose(CAST[who], kind, x, z, hd || 0, extra || {});
  const c = CAMS.find((v) => v.id === s.cam);
  applyVis({ showRoof: true, showSouth: true, showNorth: true, showWest: true, showEast: true, showCanopy: true, showExt: true });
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
      out.lounge = [[LX0, LZ0], [LX1, LZ0], [LX1, LZ1], [LX0, LZ1]].map(([x, z]) => project([x, 0, z], c));
      out.lobby = [[BX0, BZ0], [BX1, BZ0], [BX1, BZ1], [BX0, BZ1]].map(([x, z]) => project([x, 0, z], c));
      out.pantry = [[PX0, PZ0], [PX1, PZ0], [PX1, PZ1], [PX0, PZ1]].map(([x, z]) => project([x, 0, z], c));
      out.sightline = [[0.52, 1.38, -1.24], [5.75 + S, 1.15, 4.20]].map((p) => project(p, c));
    }
    return out;
  },
  stills: () => STILLS.map((s, i) => ({ i, name: s.name, what: s.cam.what })),
  blocks: () => BLOCKS.map((b, i) => ({ i, id: b.id, title: b.title })),
  shots: () => SHOTS.map((s, i) => ({ i, id: s.id, title: s.title, cam: s.cam, light: s.light })),
  info: () => ({ w: W, h: H, stills: STILLS.length, blocks: BLOCKS.length, shots: SHOTS.length, cams: CAMS.map((c) => c.id + ' ' + c.name) }),
  _viewer: {
    scene, renderer, cam, ortho, CAMS, OVERS, BLOCKS, SHOTS,
    STATE_SERVICE, STATE_LATE, STATE_CLOSED,
    setLight, setState, setDoors, setClock, applyVis, aimCam, placeBlock, pose, CAST, lensFov,
    hemi, fill, canopyLight, STOOL_X, STOOL_Z,
  },
};
setLight('service'); setState(STATE_SERVICE);
window.GB.ready = true;
