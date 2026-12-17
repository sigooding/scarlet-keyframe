// Grey-box set: Kaneko's noodle counter and storeroom, The Hive (ground floor).
// Scenes: s16, s17, s19, s20, s25, s55, s56, s57, s58, s60, s68, s84, and the raid (s86 / nw_song_raid_03..09).
// Units are metres. x = east, y = up, z = south (north is -z), matching lane.js, bar.js, office.js and s6.js.
//
// SPATIAL RULES (reconciled from public/film/img/sheets/hive-counter.jpg, hive-storeroom.jpg, hive-section.jpg,
// public/film/img/props/kaneko-sign-board.jpg, and the film's 70+ stills across s16–s86):
//   1. TWO ADJOINING ROOMS ON THE NORTH SIDE OF THE HIVE'S FRONT PASSAGE (z = 0.00):
//      - WEST: Kaneko's noodle counter stall, 4.30 m wide (x -2.20..2.10) x 3.10 m deep (z -3.10..0.00), H 2.45 m.
//        Opens south onto the narrow damp Hive passage via a full-width roll-down steel shutter.
//      - EAST: The storeroom, 2.65 m wide (x 2.20..4.85) x 3.60 m deep (z -3.60..0.00), H 2.35 m (under a heavy
//        riveted steel viaduct I-beam). Its south wall is a BLIND wall to the passage: nobody outside sees a room.
//      - Between them: ONE thin 0.10 m partition wall (x 2.10..2.20) so Mara can hear Vera's voice right through it.
//   2. THE COUNTER (straight, east-west, 3.42 m long, x -2.20..1.22):
//      - Six round wooden stools, numbered 1 (west/left) to 6 (east/right). STOOL 3 (x -0.77) is the third stool
//        (Jack in s17, Vera in s56/s58). Two old regulars sit at the far east end (stools 5 & 6).
//      - Looking IN (north) from the passage: gas stove, steaming stock pot, exhaust fan and the rusty vertical
//        iron alarm pipe on the LEFT (west); canonical Kaneko sign (金子 + bowl) and 3 ladles CENTRE; stainless
//        prep cabinet and 3 stacks of noodle bowls on the RIGHT (east); 0.88 m pass-through gap at the far right.
//      - Note: s17/187 and s17/359 bent the counter into a U-shape in the old boards; this plan locks the straight
//        counter from hive-counter.jpg, s55/221 and s56/223.
//   3. TWO DISTINCT CURTAINED DOORWAYS (never swap them):
//      - STOREROOM CURTAIN (faded split linen/canvas, full height): in the shared EAST wall of the counter
//        (x 2.10..2.20, z -1.52..-0.58), right beside the pass-through gap. Looking west through its south gap
//        (camera V10) gives a real, unobstructed line right behind the hunched customers on stools 5–6 to the
//        back of Vera's head on stool 3 (s57, "Three feet away").
//      - BACK EXIT (dark indigo split noren + bolted door): in the NORTH-EAST corner of the counter stall
//        (x 1.32..2.04, z -3.10), opening into the narrow rear service passage that runs west to the concrete
//        stairwell up ("Up. Through the back. The stairs by the dentist.", s86).
//   4. THE STOREROOM (one way in/out: the west linen curtain):
//      - Looking NORTH (master wide V7: s20/191, s20/344, s84/115, s84/522): faded linen curtain on the LEFT
//        (west wall, front); futon along the west wall north of the curtain (unrolled flat s17–s68; folded
//        upright in s84); stained plywood north wall with centre vertical stud, green onion crate + stacked
//        yellow crates topped with fresh negi (left of stud), Mara's two taped sketches above (from s60 on:
//        the counter from inside, and the back of Vera's head), and two tall stacks of brown FLOUR sacks on the
//        RIGHT (NE corner); low 3-sack sitting stack along the east wall (Jack's seat in s20/s25).
//      - Looking SOUTH (reverse V9: s57/224, s58/276): flour sacks on the LEFT (east wall), parted linen curtain
//        on the RIGHT (west wall), blind plywood south wall ahead.
//      - Note: s68/235 placed an indigo noren in the storeroom's north wall; the plan keeps the north wall solid
//        (matching s20/s25/s60/s84) and puts the entrance curtain on the west wall (camera V11).
//
// Jobs (GB.setShot):
//   'stills' — frame i renders STILLS[i]: empty set from V1–V12 across day, midnight (half shutter) and raid (shut).
//   'plan'   — top-down orthographic plan, north UP (counter left, storeroom right, passage bottom). No text labels;
//              kaneko-sheets.py draws all labels, camera cones, compass, scale bar and rules from GB.meta().
//   'block'  — frame i renders BLOCKS[i], top-down, with the cast posed and paths/notes in GB.meta().
//   'over'   — 3D dollhouse cutaway from south above (roofs, viaduct beam & front outer passage wall hidden):
//              0 = day (open), 1 = midnight (half shutter), 2 = raid (shut, folded futon, storeroom south cut).
//   'shots'  — frame i renders SHOTS[i]: staged set cameras with cast in place (e.g. s57-peek, s56-front, s84-wide).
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
scene.background = new THREE.Color(0x0c0e10);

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
function cyl(rt, rb, h, x, y, z, m, { cast = true, seg = 16, parent = scene } = {}) {
  const c = new THREE.Mesh(new THREE.CylinderGeometry(rt, rb, h, seg), typeof m === 'number' ? mat(m) : m);
  c.position.set(x, y, z);
  c.castShadow = cast; c.receiveShadow = true;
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
let seed = 29;
const rnd = () => ((seed = (seed * 16807) % 2147483647) / 2147483647);

// ---------------------------------------------------------------- dimensions
const WT = 0.14;                                 // exterior / structural wall thickness
const PT = 0.10;                                 // thin partition wall between counter and storeroom
// Noodle counter stall (west)
const CX0 = -2.20, CX1 = 2.10;                   // 4.30 m wide (east-west)
const CZ0 = -3.10, CZ1 = 0.00;                   // 3.10 m deep (north-south)
const CH = 2.45;                                 // ceiling height
// Storeroom (east)
const SX0 = CX1 + PT, SX1 = 4.85;                // 2.20..4.85 = 2.65 m wide
const SZ0 = -3.60, SZ1 = 0.00;                   // 3.60 m deep (flush with front passage at z = 0)
const SH = 2.35;                                 // ceiling height (viaduct beam dips below)
// Doorways
const D_STORE = { z0: -1.52, z1: -0.58, h: 1.94 };     // shared partition wall (faded split linen curtain)
const D_BACK = { x0: 1.32, x1: 2.04, h: 1.92 };        // counter north-east wall (dark indigo noren)
const SHUTTER = { x0: -2.08, x1: 1.98, h: 2.08 };      // counter south roll-down shutter opening
// Surrounding passages
const PASS_Z1 = 2.25;                            // front Hive passage opposite wall
const PASS_X0 = -4.60, PASS_X1 = 6.00;
const REAR_Z0 = -4.40, REAR_Z1 = CZ0 - WT;       // rear service passage (1.16 m clear behind counter)
const REAR_X0 = -3.60, REAR_X1 = 3.00;
// Counter & stools
const CNT = { x0: CX0, x1: 1.22, z0: -1.78, z1: -1.16, yTop: 0.88, lipZ1: -1.58, lipY: 1.03 };
const STOOL_X = [-1.91, -1.34, -0.77, -0.20, 0.37, 0.94];
const STOOL_Z = -0.84;
const STOOL_Y = 0.58;

// Visibility groups
const roof = new THREE.Group(); scene.add(roof);
const beamGrp = new THREE.Group(); scene.add(beamGrp);
const frontOuter = new THREE.Group(); scene.add(frontOuter);   // south wall of Hive passage
const storeSouth = new THREE.Group(); scene.add(storeSouth);   // blind south wall of storeroom (wild-wall toggle)
const passDetails = new THREE.Group(); scene.add(passDetails);
const steamGrp = new THREE.Group(); scene.add(steamGrp);

// ---------------------------------------------------------------- procedural textures
// 1. Olive-green corrugated metal sheeting (トタン) for noodle counter walls
const corrugTex = canvasTex(512, 512, (g, w, h) => {
  g.fillStyle = '#334232'; g.fillRect(0, 0, w, h);
  const step = 16;
  for (let x = 0; x < w; x += step) {
    const gr = g.createLinearGradient(x, 0, x + step, 0);
    gr.addColorStop(0.0, '#1e281d');
    gr.addColorStop(0.35, '#465842');
    gr.addColorStop(0.65, '#3b4b38');
    gr.addColorStop(1.0, '#1a2219');
    g.fillStyle = gr; g.fillRect(x, 0, step, h);
  }
  for (let i = 0; i < 45; i++) {
    g.fillStyle = `rgba(32,26,18,${0.08 + rnd() * 0.16})`;
    g.beginPath(); g.arc(rnd() * w, rnd() * h, 14 + rnd() * 48, 0, 7); g.fill();
  }
  // grime along bottom and subtle rust streaks
  const bgr = g.createLinearGradient(0, h * 0.72, 0, h);
  bgr.addColorStop(0, 'rgba(15,12,8,0)'); bgr.addColorStop(1, 'rgba(15,12,8,0.52)');
  g.fillStyle = bgr; g.fillRect(0, 0, w, h);
  for (let i = 0; i < 24; i++) {
    g.fillStyle = `rgba(88,52,28,${0.08 + rnd() * 0.12})`;
    g.fillRect(rnd() * w, rnd() * h * 0.5, 3 + rnd() * 5, 60 + rnd() * 200);
  }
}, [2.4, 1.0]);
const corrugMat = new THREE.MeshLambertMaterial({ map: corrugTex });

// 2. Stained weathered plywood for storeroom walls
const plyTex = canvasTex(512, 512, (g, w, h) => {
  g.fillStyle = '#736044'; g.fillRect(0, 0, w, h);
  for (let i = 0; i < 140; i++) {
    const shade = 82 + Math.floor(rnd() * 38);
    g.strokeStyle = `rgba(${shade},${Math.floor(shade * 0.82)},${Math.floor(shade * 0.56)},${0.18 + rnd() * 0.22})`;
    g.lineWidth = 1 + rnd() * 2.2;
    const x = rnd() * w;
    g.beginPath(); g.moveTo(x, 0);
    g.bezierCurveTo(x + (rnd() - 0.5) * 18, h * 0.33, x + (rnd() - 0.5) * 18, h * 0.66, x + (rnd() - 0.5) * 10, h);
    g.stroke();
  }
  // damp mottled stains
  for (let i = 0; i < 65; i++) {
    const dark = rnd() > 0.3;
    g.fillStyle = dark ? `rgba(38,29,18,${0.07 + rnd() * 0.16})` : `rgba(165,146,114,${0.06 + rnd() * 0.12})`;
    g.beginPath(); g.ellipse(rnd() * w, rnd() * h, 18 + rnd() * 68, 22 + rnd() * 84, rnd() * 3, 0, 7); g.fill();
  }
  const edge = g.createLinearGradient(0, h * 0.78, 0, h);
  edge.addColorStop(0, 'rgba(22,16,10,0)'); edge.addColorStop(1, 'rgba(22,16,10,0.45)');
  g.fillStyle = edge; g.fillRect(0, 0, w, h);
});
const plyMat = new THREE.MeshLambertMaterial({ map: plyTex });

// 3. Damp concrete floor
const concTex = canvasTex(512, 512, (g, w, h) => {
  g.fillStyle = '#3f3d39'; g.fillRect(0, 0, w, h);
  for (let i = 0; i < 180; i++) {
    const v = 36 + Math.floor(rnd() * 44);
    g.fillStyle = `rgba(${v},${v - 1},${v - 3},${0.10 + rnd() * 0.16})`;
    g.beginPath(); g.ellipse(rnd() * w, rnd() * h, 10 + rnd() * 52, 8 + rnd() * 40, rnd() * 3, 0, 7); g.fill();
  }
  for (let i = 0; i < 900; i++) {
    const v = rnd() > 0.5 ? 95 : 22;
    g.fillStyle = `rgba(${v},${v},${v},0.16)`;
    g.fillRect(rnd() * w, rnd() * h, 2, 2);
  }
}, [2.5, 2.5]);
const concMat = new THREE.MeshLambertMaterial({ map: concTex });

const passConcTex = canvasTex(512, 256, (g, w, h) => {
  g.fillStyle = '#303437'; g.fillRect(0, 0, w, h);
  for (let i = 0; i < 140; i++) {
    const v = 28 + Math.floor(rnd() * 40);
    g.fillStyle = `rgba(${v},${v + 4},${v + 7},${0.14 + rnd() * 0.18})`;
    g.beginPath(); g.ellipse(rnd() * w, rnd() * h, 12 + rnd() * 64, 6 + rnd() * 28, rnd() * 3, 0, 7); g.fill();
  }
}, [4.5, 1.0]);
const passConcMat = new THREE.MeshLambertMaterial({ map: passConcTex });

// 4. Worn dark timber for counter top & front
const woodTex = canvasTex(512, 256, (g, w, h) => {
  g.fillStyle = '#4a3220'; g.fillRect(0, 0, w, h);
  for (let i = 0; i < 90; i++) {
    const s = 42 + Math.floor(rnd() * 36);
    g.strokeStyle = `rgba(${s + 18},${s + 2},${s - 10},0.35)`;
    g.lineWidth = 1 + rnd() * 3;
    const y = rnd() * h;
    g.beginPath(); g.moveTo(0, y); g.bezierCurveTo(w * 0.3, y + (rnd() - 0.5) * 8, w * 0.7, y + (rnd() - 0.5) * 8, w, y); g.stroke();
  }
  for (let i = 0; i < 30; i++) {
    g.fillStyle = `rgba(22,12,6,${0.12 + rnd() * 0.16})`;
    g.beginPath(); g.ellipse(rnd() * w, rnd() * h, 24 + rnd() * 60, 8 + rnd() * 18, 0, 0, 7); g.fill();
  }
}, [2.2, 1.0]);
const woodTopMat = new THREE.MeshLambertMaterial({ map: woodTex });

// 5. Horizontal corrugated roll-down steel shutter
const shutterTex = canvasTex(256, 512, (g, w, h) => {
  const slat = 14;
  for (let y = 0; y < h; y += slat) {
    const gr = g.createLinearGradient(0, y, 0, y + slat);
    gr.addColorStop(0.0, '#2c3236');
    gr.addColorStop(0.28, '#667178');
    gr.addColorStop(0.62, '#4f585e');
    gr.addColorStop(1.0, '#202528');
    g.fillStyle = gr; g.fillRect(0, y, w, slat);
  }
  for (let i = 0; i < 28; i++) {
    g.fillStyle = `rgba(92,60,36,${0.10 + rnd() * 0.14})`;
    g.fillRect(rnd() * w, rnd() * h, 10 + rnd() * 35, 16 + rnd() * 48);
  }
}, [3.0, 1.8]);
const shutterMat = new THREE.MeshLambertMaterial({ map: shutterTex });

// 6. Canonical Kaneko sign board (matching public/film/img/props/kaneko-sign-board.jpg:
//    weathered pale cream wood, vertical black brushed 金子 on left, hand-drawn noodle bowl + chopsticks right)
const signTex = canvasTex(512, 360, (g, w, h) => {
  g.fillStyle = '#d7c299'; g.fillRect(0, 0, w, h);
  for (let i = 0; i < 70; i++) {
    g.strokeStyle = `rgba(120,92,52,${0.08 + rnd() * 0.12})`;
    g.lineWidth = 1 + rnd() * 3;
    const x = rnd() * w;
    g.beginPath(); g.moveTo(x, 0); g.lineTo(x + (rnd() - 0.5) * 10, h); g.stroke();
  }
  // chipped weathered border
  g.strokeStyle = '#6f512c'; g.lineWidth = 18; g.strokeRect(4, 4, w - 8, h - 8);
  g.strokeStyle = '#9c7848'; g.lineWidth = 5; g.strokeRect(14, 14, w - 28, h - 28);
  // 金 (top) — crisp brush strokes
  g.strokeStyle = '#181410'; g.fillStyle = '#181410'; g.lineCap = 'round'; g.lineJoin = 'round';
  const stroke = (pts, lw) => {
    g.lineWidth = lw; g.beginPath(); g.moveTo(pts[0][0], pts[0][1]);
    for (let i = 1; i < pts.length; i++) g.lineTo(pts[i][0], pts[i][1]); g.stroke();
  };
  // roof of 金 (high 人 chevron clearly overhanging the 3 horizontal bars + 2 inward ticks)
  stroke([[195, 36], [108, 108]], 16);
  stroke([[195, 36], [284, 104]], 16);
  stroke([[154, 100], [236, 97]], 11);
  stroke([[138, 132], [252, 128]], 12);
  stroke([[196, 100], [195, 174]], 13);
  stroke([[148, 144], [168, 166]], 10);
  stroke([[242, 142], [222, 166]], 10);
  stroke([[118, 178], [274, 172]], 15);
  // 子 (bottom)
  stroke([[146, 206], [242, 200], [198, 240]], 14);
  g.lineWidth = 15; g.beginPath(); g.moveTo(198, 238);
  g.quadraticCurveTo(212, 286, 194, 326); g.lineTo(164, 308); g.stroke();
  stroke([[114, 266], [280, 256]], 14);
  // noodle bowl + chopsticks (right)
  g.lineWidth = 4; g.strokeStyle = '#2b241c'; g.fillStyle = '#b9a37e';
  g.beginPath(); g.ellipse(394, 214, 48, 16, 0, 0, 7); g.fill(); g.stroke();
  g.fillStyle = '#9b8d74';
  g.beginPath(); g.moveTo(348, 216); g.quadraticCurveTo(356, 280, 394, 280);
  g.quadraticCurveTo(432, 280, 440, 216); g.closePath(); g.fill(); g.stroke();
  g.fillStyle = '#73654e'; g.fillRect(364, 280, 60, 14); g.strokeRect(364, 280, 60, 14);
  // lifted noodles
  g.strokeStyle = '#efe2c2'; g.lineWidth = 5;
  for (let i = -1; i <= 1; i++) {
    g.beginPath(); g.moveTo(392 + i * 7, 152);
    g.quadraticCurveTo(398 + i * 7, 182, 390 + i * 8, 216); g.stroke();
  }
  g.strokeStyle = '#2b241c'; g.lineWidth = 2;
  for (let i = -1; i <= 1; i++) {
    g.beginPath(); g.moveTo(392 + i * 7, 152);
    g.quadraticCurveTo(398 + i * 7, 182, 390 + i * 8, 216); g.stroke();
  }
  // chopsticks
  stroke([[366, 150], [478, 128]], 6);
  stroke([[368, 160], [480, 144]], 6);
});
const signMat = new THREE.MeshLambertMaterial({ map: signTex });

// 7. Handwritten paper menu strip
function menuTex() {
  return canvasTex(96, 180, (g, w, h) => {
    g.fillStyle = '#cfc096'; g.fillRect(0, 0, w, h);
    g.strokeStyle = '#9a8a62'; g.lineWidth = 3; g.strokeRect(2, 2, w - 4, h - 4);
    g.fillStyle = '#2a241c';
    for (let col = 0; col < 4; col++) {
      const cx = 16 + col * 20;
      const rows = 5 + Math.floor(rnd() * 4);
      for (let r = 0; r < rows; r++) {
        const cy = 20 + r * 17;
        g.fillRect(cx - 5 + rnd() * 2, cy, 8 + rnd() * 3, 4 + rnd() * 3);
        g.fillRect(cx - 2, cy + 5, 4, 5);
      }
    }
  });
}

// 8. Flour sack kraft paper texture (stamped FLOUR)
const flourTex = canvasTex(256, 256, (g, w, h) => {
  g.fillStyle = '#9d7c52'; g.fillRect(0, 0, w, h);
  for (let i = 0; i < 60; i++) {
    g.fillStyle = `rgba(60,42,22,${0.05 + rnd() * 0.10})`;
    g.fillRect(rnd() * w, rnd() * h, 18 + rnd() * 40, 6 + rnd() * 16);
  }
  g.strokeStyle = '#5a4124'; g.lineWidth = 3; g.strokeRect(18, 28, w - 36, h - 56);
  g.fillStyle = '#332414'; g.font = 'bold 42px sans-serif'; g.textAlign = 'center';
  g.fillText('FLOUR', w / 2, h / 2 + 12);
  g.font = '16px sans-serif'; g.fillText('25 KG · NO.1', w / 2, h / 2 + 44);
});
const flourMat = new THREE.MeshLambertMaterial({ map: flourTex });
const flourSideTex = canvasTex(256, 96, (g, w, h) => {
  g.fillStyle = '#8b6c46'; g.fillRect(0, 0, w, h);
  g.fillStyle = '#2d1f11'; g.font = 'bold 34px sans-serif'; g.textAlign = 'center';
  g.fillText('FLOUR', w / 2, h / 2 + 12);
  g.strokeStyle = '#5b4225'; g.lineWidth = 4; g.beginPath(); g.moveTo(0, 10); g.lineTo(w, 10); g.moveTo(0, h - 10); g.lineTo(w, h - 10); g.stroke();
});
const flourSideMat = new THREE.MeshLambertMaterial({ map: flourSideTex });

// 9. Fabric curtain textures (faded linen for storeroom, deep indigo for NE back exit)
function curtainTex(base, dark, light) {
  return canvasTex(256, 512, (g, w, h) => {
    g.fillStyle = base; g.fillRect(0, 0, w, h);
    for (let x = 0; x < w; x += 28) {
      const gr = g.createLinearGradient(x, 0, x + 28, 0);
      gr.addColorStop(0, dark); gr.addColorStop(0.45, light); gr.addColorStop(1, dark);
      g.fillStyle = gr; g.fillRect(x, 0, 28, h);
    }
    const bgr = g.createLinearGradient(0, h * 0.65, 0, h);
    bgr.addColorStop(0, 'rgba(0,0,0,0)'); bgr.addColorStop(1, 'rgba(10,8,6,0.35)');
    g.fillStyle = bgr; g.fillRect(0, 0, w, h);
  });
}
const linenMat = new THREE.MeshLambertMaterial({ map: curtainTex('#9c8e73', '#6e624c', '#b4a589'), side: THREE.DoubleSide });
const indigoMat = new THREE.MeshLambertMaterial({ map: curtainTex('#23324a', '#162030', '#314563'), side: THREE.DoubleSide });

// 10. Mara's taped pencil sketches (with rice-paper masking tape corners)
function sketchTex(kind) {
  return canvasTex(256, 256, (g, w, h) => {
    g.fillStyle = '#ddd3bd'; g.fillRect(0, 0, w, h);
    g.strokeStyle = '#3b362e'; g.lineWidth = 3;
    if (kind === 'vera') {
      // counter horizon + 3 stools + back of Vera's head with blonde hair
      g.strokeRect(20, 96, 216, 12);
      g.strokeRect(86, 40, 84, 34);
      g.fillStyle = '#8b806d';
      g.beginPath(); g.ellipse(128, 88, 22, 26, 0, 0, 7); g.fill(); g.stroke();
      g.fillRect(112, 100, 32, 30); g.strokeRect(112, 100, 32, 30);
      g.beginPath(); g.moveTo(86, 168); g.quadraticCurveTo(92, 124, 128, 124);
      g.quadraticCurveTo(164, 124, 170, 168); g.stroke();
      g.beginPath(); g.ellipse(128, 186, 28, 10, 0, 0, 7); g.stroke();
      g.beginPath(); g.moveTo(110, 194); g.lineTo(106, 238); g.moveTo(146, 194); g.lineTo(150, 238); g.stroke();
    } else if (kind === 'counter') {
      g.strokeRect(18, 124, 220, 16);
      g.strokeRect(88, 38, 80, 42);
      g.beginPath(); g.arc(62, 110, 14, 0, 7); g.stroke();
      for (const sx of [52, 102, 154, 204]) {
        g.beginPath(); g.ellipse(sx, 178, 16, 6, 0, 0, 7); g.stroke();
        g.beginPath(); g.moveTo(sx - 10, 184); g.lineTo(sx - 12, 226); g.moveTo(sx + 10, 184); g.lineTo(sx + 12, 226); g.stroke();
      }
    } else {
      for (let i = 0; i < 14; i++) {
        g.beginPath(); g.moveTo(30 + rnd() * 196, 30 + rnd() * 196);
        g.lineTo(30 + rnd() * 196, 30 + rnd() * 196); g.stroke();
      }
    }
    // masking tape corners
    g.fillStyle = 'rgba(224,210,174,0.88)';
    for (const [tx, ty, ang] of [[12, 12, -0.7], [w - 12, 12, 0.7], [12, h - 12, 0.7], [w - 12, h - 12, -0.7]]) {
      g.save(); g.translate(tx, ty); g.rotate(ang); g.fillRect(-16, -6, 32, 12); g.restore();
    }
  });
}

// 11. Steam puff
const steamTex = canvasTex(128, 256, (g, w, h) => {
  for (let i = 0; i < 12; i++) {
    const cx = w * 0.5 + (rnd() - 0.5) * 44;
    const cy = h * 0.15 + rnd() * h * 0.75;
    const r = 24 + rnd() * 34;
    const gr = g.createRadialGradient(cx, cy, 2, cx, cy, r);
    gr.addColorStop(0, 'rgba(225,232,235,0.22)');
    gr.addColorStop(1, 'rgba(225,232,235,0)');
    g.fillStyle = gr; g.fillRect(0, 0, w, h);
  }
});
const steamMat = new THREE.MeshBasicMaterial({ map: steamTex, transparent: true, depthWrite: false, side: THREE.DoubleSide });

// ---------------------------------------------------------------- floors & ceilings
const floorCounter = new THREE.Mesh(new THREE.PlaneGeometry(CX1 - CX0, CZ1 - CZ0), concMat);
floorCounter.rotation.x = -Math.PI / 2; floorCounter.position.set((CX0 + CX1) / 2, 0, (CZ0 + CZ1) / 2); floorCounter.receiveShadow = true; scene.add(floorCounter);

const floorStore = new THREE.Mesh(new THREE.PlaneGeometry(SX1 - SX0, SZ1 - SZ0), concMat);
floorStore.rotation.x = -Math.PI / 2; floorStore.position.set((SX0 + SX1) / 2, 0, (SZ0 + SZ1) / 2); floorStore.receiveShadow = true; scene.add(floorStore);

const floorFront = new THREE.Mesh(new THREE.PlaneGeometry(PASS_X1 - PASS_X0, PASS_Z1 - CZ1 + 0.15), passConcMat);
floorFront.rotation.x = -Math.PI / 2; floorFront.position.set((PASS_X0 + PASS_X1) / 2, -0.002, (CZ1 + PASS_Z1) / 2); floorFront.receiveShadow = true; scene.add(floorFront);

// Thin shining water trickle along the front Hive passage
const trickle = new THREE.Mesh(new THREE.PlaneGeometry(PASS_X1 - PASS_X0, 0.13), mat(0x526b7a, { transparent: true, opacity: 0.46 }));
trickle.rotation.x = -Math.PI / 2; trickle.position.set((PASS_X0 + PASS_X1) / 2, 0.002, 1.18); scene.add(trickle);

const floorRear = new THREE.Mesh(new THREE.PlaneGeometry(REAR_X1 - REAR_X0, REAR_Z1 - REAR_Z0 + 0.1), passConcMat);
floorRear.rotation.x = -Math.PI / 2; floorRear.position.set((REAR_X0 + REAR_X1) / 2, -0.002, (REAR_Z0 + REAR_Z1) / 2); floorRear.receiveShadow = true; scene.add(floorRear);

// Ceilings (hidden in plan & over)
slab(CX0 - WT, CX1 + PT, CH, CH + 0.10, CZ0 - WT, CZ1 + WT, 0x262925, { parent: roof });
slab(SX0 - PT, SX1 + WT, SH, SH + 0.10, SZ0 - WT, SZ1 + WT, 0x382f24, { parent: roof });
slab(PASS_X0, PASS_X1, 3.10, 3.22, CZ1, PASS_Z1 + WT, 0x1b1e20, { parent: roof });
slab(REAR_X0, REAR_X1, 2.45, 2.55, REAR_Z0 - WT, REAR_Z1 + WT, 0x1c1f21, { parent: roof });

// Overhead riveted steel railway viaduct I-beam in the storeroom
{
  const bz = -1.62;
  const beamM = mat(0x28353b);
  slab(SX0, SX1, 2.08, 2.13, bz - 0.15, bz + 0.15, beamM, { parent: beamGrp, cast: true });   // bottom flange
  slab(SX0, SX1, 2.13, 2.34, bz - 0.03, bz + 0.03, beamM, { parent: beamGrp, cast: true });   // web
  slab(SX0, SX1, 2.30, 2.35, bz - 0.15, bz + 0.15, beamM, { parent: beamGrp });               // top flange
  for (let x = SX0 + 0.12; x < SX1 - 0.05; x += 0.20) {
    cyl(0.014, 0.014, 0.02, x, 2.075, bz - 0.10, 0x3e4f57, { parent: beamGrp, cast: false, seg: 6 });
    cyl(0.014, 0.014, 0.02, x, 2.075, bz + 0.10, 0x3e4f57, { parent: beamGrp, cast: false, seg: 6 });
  }
}

// ---------------------------------------------------------------- walls: noodle counter
const WALL_DARK = 0x2a2f2b, TRIM = 0x2b2016;
// West wall
slab(CX0 - WT, CX0, 0, CH, CZ0 - WT, CZ1 + WT, WALL_DARK);
plane(CZ1 - CZ0, CH, corrugMat, CX0 + 0.004, CH / 2, (CZ0 + CZ1) / 2, 0, Math.PI / 2);

// North wall (with NE back exit doorway D_BACK)
slab(CX0 - WT, D_BACK.x0, 0, CH, CZ0 - WT, CZ0, WALL_DARK);
slab(D_BACK.x1, CX1 + PT, 0, CH, CZ0 - WT, CZ0, WALL_DARK);
slab(D_BACK.x0, D_BACK.x1, D_BACK.h, CH, CZ0 - WT, CZ0, WALL_DARK);
plane(D_BACK.x0 - CX0, CH, corrugMat, (CX0 + D_BACK.x0) / 2, CH / 2, CZ0 + 0.004, 0, 0);
plane(D_BACK.x1 - D_BACK.x0, CH - D_BACK.h, corrugMat, (D_BACK.x0 + D_BACK.x1) / 2, (D_BACK.h + CH) / 2, CZ0 + 0.004, 0, 0);
// Back exit door frame
slab(D_BACK.x0 - 0.04, D_BACK.x0 + 0.02, 0, D_BACK.h, CZ0 - WT, CZ0 + 0.02, TRIM);
slab(D_BACK.x1 - 0.02, D_BACK.x1 + 0.04, 0, D_BACK.h, CZ0 - WT, CZ0 + 0.02, TRIM);
slab(D_BACK.x0 - 0.04, D_BACK.x1 + 0.04, D_BACK.h, D_BACK.h + 0.05, CZ0 - WT, CZ0 + 0.02, TRIM);
// Dark indigo split noren on the back exit (two panels, rod across)
cyl(0.014, 0.014, D_BACK.x1 - D_BACK.x0 + 0.14, (D_BACK.x0 + D_BACK.x1) / 2, D_BACK.h - 0.02, CZ0 + 0.025, 0x3b2c1d, { cast: false, seg: 8 }).rotation.z = Math.PI / 2;
const backNorenL = new THREE.Mesh(new THREE.BoxGeometry(0.35, 1.50, 0.018), indigoMat);
const backNorenR = new THREE.Mesh(new THREE.BoxGeometry(0.35, 1.50, 0.018), indigoMat);
backNorenL.position.set(D_BACK.x0 + 0.18, D_BACK.h - 0.78, CZ0 + 0.02);
backNorenR.position.set(D_BACK.x1 - 0.18, D_BACK.h - 0.78, CZ0 + 0.02);
scene.add(backNorenL, backNorenR);

// South front piers + shutter housing box (roll-down shutter opening)
slab(CX0 - WT, SHUTTER.x0, 0, CH, CZ1, CZ1 + WT, WALL_DARK);
slab(SHUTTER.x1, CX1 + PT, 0, CH, CZ1, CZ1 + WT, WALL_DARK);
slab(SHUTTER.x0, SHUTTER.x1, SHUTTER.h, CH, CZ1, CZ1 + WT + 0.06, 0x23282a, { parent: roof });
// Steel shutter guide channels
slab(SHUTTER.x0 - 0.03, SHUTTER.x0 + 0.02, 0, SHUTTER.h, CZ1 + 0.02, CZ1 + 0.09, 0x1c2022);
slab(SHUTTER.x1 - 0.02, SHUTTER.x1 + 0.03, 0, SHUTTER.h, CZ1 + 0.02, CZ1 + 0.09, 0x1c2022);
// Roll-down shutter mesh (pivot at top SHUTTER.h, scaled in Y)
const shutterPivot = new THREE.Group();
shutterPivot.position.set((SHUTTER.x0 + SHUTTER.x1) / 2, SHUTTER.h, CZ1 + 0.055);
scene.add(shutterPivot);
const shutterMesh = new THREE.Mesh(new THREE.BoxGeometry(SHUTTER.x1 - SHUTTER.x0, SHUTTER.h, 0.025), shutterMat);
shutterMesh.position.y = -SHUTTER.h / 2;
shutterMesh.castShadow = true; shutterMesh.receiveShadow = true;
shutterPivot.add(shutterMesh);
const shutterBar = new THREE.Mesh(new THREE.BoxGeometry(SHUTTER.x1 - SHUTTER.x0, 0.045, 0.055), mat(0x2a3033));
shutterBar.position.set((SHUTTER.x0 + SHUTTER.x1) / 2, SHUTTER.h, CZ1 + 0.055);
scene.add(shutterBar);
function setShutter(frac) {
  // frac: 0 = fully rolled up (open), 0.52 = half down (s19), 1.0 = closed to floor (s20–s86)
  const f = Math.max(0.03, Math.min(1.0, frac));
  shutterPivot.scale.y = f;
  shutterBar.position.y = SHUTTER.h * (1 - f) + 0.02;
}

// Shared thin east partition wall (x = 2.10..2.20) with storeroom doorway D_STORE
slab(CX1, SX0, 0, CH, CZ0 - WT, D_STORE.z0, 0x3a3228);
slab(CX1, SX0, 0, CH, D_STORE.z1, CZ1 + WT, 0x3a3228);
slab(CX1, SX0, D_STORE.h, CH, D_STORE.z0, D_STORE.z1, 0x3a3228);
// Counter side (west face) is olive corrugated metal
plane(D_STORE.z0 - CZ0, CH, corrugMat, CX1 - 0.004, CH / 2, (CZ0 + D_STORE.z0) / 2, 0, -Math.PI / 2);
plane(CZ1 - D_STORE.z1, CH, corrugMat, CX1 - 0.004, CH / 2, (D_STORE.z1 + CZ1) / 2, 0, -Math.PI / 2);
plane(D_STORE.z1 - D_STORE.z0, CH - D_STORE.h, corrugMat, CX1 - 0.004, (D_STORE.h + CH) / 2, (D_STORE.z0 + D_STORE.z1) / 2, 0, -Math.PI / 2);
// Storeroom side (east face) extends north to SZ0 (-3.60) and is stained plywood
slab(CX1, SX0, 0, SH, SZ0 - WT, CZ0 - WT, 0x3a3228);
plane(D_STORE.z0 - SZ0, SH, plyMat, SX0 + 0.004, SH / 2, (SZ0 + D_STORE.z0) / 2, 0, Math.PI / 2);
plane(SZ1 - D_STORE.z1, SH, plyMat, SX0 + 0.004, SH / 2, (D_STORE.z1 + SZ1) / 2, 0, Math.PI / 2);
plane(D_STORE.z1 - D_STORE.z0, SH - D_STORE.h, plyMat, SX0 + 0.004, (D_STORE.h + SH) / 2, (D_STORE.z0 + D_STORE.z1) / 2, 0, Math.PI / 2);

// Storeroom doorway wooden frame + faded split linen curtain (two panels, rod across)
slab(CX1 - 0.015, SX0 + 0.025, 0, D_STORE.h, D_STORE.z0 - 0.04, D_STORE.z0 + 0.02, TRIM);
slab(CX1 - 0.015, SX0 + 0.025, 0, D_STORE.h, D_STORE.z1 - 0.02, D_STORE.z1 + 0.04, TRIM);
slab(CX1 - 0.015, SX0 + 0.025, D_STORE.h, D_STORE.h + 0.055, D_STORE.z0 - 0.04, D_STORE.z1 + 0.04, TRIM);
cyl(0.014, 0.014, D_STORE.z1 - D_STORE.z0 + 0.14, SX0 + 0.02, D_STORE.h - 0.02, (D_STORE.z0 + D_STORE.z1) / 2, 0x4b3826, { cast: false, seg: 8 }).rotation.x = Math.PI / 2;
const storeCurtN = new THREE.Mesh(new THREE.BoxGeometry(0.02, 1.84, 0.45), linenMat);
const storeCurtS = new THREE.Mesh(new THREE.BoxGeometry(0.02, 1.84, 0.45), linenMat);
storeCurtN.position.set(SX0 + 0.015, D_STORE.h - 0.96, D_STORE.z0 + 0.235);
storeCurtS.position.set(SX0 + 0.015, D_STORE.h - 0.96, D_STORE.z1 - 0.235);
scene.add(storeCurtN, storeCurtS);
function setStoreCurtain(mode) {
  // 'closed' | 'gap' (s57 peek: south panel pulled back leaving a ~0.35 m slit at z = -1.06..-0.70) | 'open'
  if (mode === 'open') {
    storeCurtN.scale.z = 0.26; storeCurtN.position.z = D_STORE.z0 + 0.07;
    storeCurtS.scale.z = 0.26; storeCurtS.position.z = D_STORE.z1 - 0.07;
  } else if (mode === 'gap') {
    storeCurtN.scale.z = 0.96; storeCurtN.position.z = D_STORE.z0 + 0.22;
    storeCurtS.scale.z = 0.24; storeCurtS.position.z = D_STORE.z1 - 0.06;
  } else {
    storeCurtN.scale.z = 1.0; storeCurtN.position.z = D_STORE.z0 + 0.235;
    storeCurtS.scale.z = 1.0; storeCurtS.position.z = D_STORE.z1 - 0.235;
  }
}

// ---------------------------------------------------------------- walls: storeroom (N, E, S)
// North wall (solid stained plywood with iconic centre vertical stud)
slab(SX0 - PT, SX1 + WT, 0, SH, SZ0 - WT, SZ0, 0x3a3228);
plane(SX1 - SX0, SH, plyMat, (SX0 + SX1) / 2, SH / 2, SZ0 + 0.004, 0, 0);
for (const sx of [SX0 + 0.04, (SX0 + SX1) / 2, SX1 - 0.04]) slab(sx - 0.035, sx + 0.035, 0, SH, SZ0, SZ0 + 0.045, TRIM);
slab(SX0, SX1, 0, 0.07, SZ0, SZ0 + 0.03, TRIM);
slab(SX0, SX1, SH - 0.07, SH, SZ0, SZ0 + 0.03, TRIM);

// East wall (solid stained plywood + vertical studs)
slab(SX1, SX1 + WT, 0, SH, SZ0 - WT, SZ1 + WT, 0x3a3228);
plane(SZ1 - SZ0, SH, plyMat, SX1 - 0.004, SH / 2, (SZ0 + SZ1) / 2, 0, -Math.PI / 2);
for (const sz of [-2.40, -1.20]) slab(SX1 - 0.045, SX1, 0, SH, sz - 0.035, sz + 0.035, TRIM);
// West wall stud north of doorway
slab(SX0, SX0 + 0.045, 0, SH, -2.55, -2.48, TRIM);

// South wall of storeroom (BLIND to front Hive passage; inside storeSouth group for wild-wall camera V7/V8)
slab(SX0, SX1 + WT, 0, SH, SZ1, SZ1 + WT, WALL_DARK, { parent: storeSouth });
plane(SX1 - SX0, SH, plyMat, (SX0 + SX1) / 2, SH / 2, SZ1 - 0.004, 0, Math.PI, storeSouth);
slab((SX0 + SX1) / 2 - 0.035, (SX0 + SX1) / 2 + 0.035, 0, SH, SZ1 - 0.045, SZ1, TRIM, { parent: storeSouth });
// Exterior metal utility meter box & conduit on storeroom's blind passage wall
box(0.42, 0.56, 0.14, 3.35, 1.55, SZ1 + WT + 0.07, 0x3a4044, { parent: storeSouth });
cyl(0.025, 0.025, 2.45, 3.85, 1.22, SZ1 + WT + 0.04, 0x2f3436, { parent: storeSouth, cast: false, seg: 8 });

// ---------------------------------------------------------------- surrounding Hive passages & rear stairwell
// Front passage opposite wall (south, z = PASS_Z1)
slab(PASS_X0, PASS_X1, 0, 3.10, PASS_Z1, PASS_Z1 + WT, 0x202527, { parent: frontOuter });
for (const dx of [-3.6, -1.8, 0.0, 1.8, 3.6, 5.0]) {
  box(0.95, 1.98, 0.06, dx, 0.99, PASS_Z1 - 0.02, 0x282d30, { parent: frontOuter });
  box(1.06, 0.06, 0.08, dx, 2.00, PASS_Z1 - 0.03, 0x181c1e, { parent: frontOuter });
}
// Adjacent passage wall west of Kaneko's stall (continues to corner at x = -4.60)
slab(PASS_X0, CX0 - WT, 0, 3.10, CZ1, CZ1 + WT, 0x242a2b, { parent: passDetails });
slab(PASS_X0 - WT, PASS_X0, 0, 3.10, CZ1, PASS_Z1 + WT, 0x1b2022, { parent: passDetails });
slab(PASS_X1, PASS_X1 + WT, 0, 3.10, CZ1, PASS_Z1 + WT, 0x1b2022, { parent: passDetails });
// Overhead conduit pipes in front passage (hidden with roof)
for (const [py, pz] of [[2.78, 0.45], [2.86, 0.68], [2.72, 1.65]]) {
  cyl(0.04, 0.04, PASS_X1 - PASS_X0, (PASS_X0 + PASS_X1) / 2, py, pz, 0x2e3336, { parent: roof, cast: false, seg: 8 }).rotation.z = Math.PI / 2;
}
// Subtle red EXIT sign down the west end of the passage
box(0.32, 0.14, 0.05, -4.45, 2.15, 0.55, glow(0x9e231c), { parent: passDetails });

// Rear service passage (north of counter, z = REAR_Z0..REAR_Z1) + concrete stairwell going UP at west end
slab(REAR_X0 - WT, REAR_X1 + WT, 0, 2.45, REAR_Z0 - WT, REAR_Z0, 0x252a2c);
slab(REAR_X1, REAR_X1 + WT, 0, 2.45, REAR_Z0, SZ0 - WT, 0x252a2c);
slab(REAR_X0 - WT, REAR_X0, 0, 2.45, REAR_Z0 - WT, CZ0, 0x252a2c);
// Concrete steps ascending west ("the stairs by the dentist")
for (let i = 0; i < 9; i++) {
  const sx = -1.25 - i * 0.25;
  const sh = 0.20 * (i + 1);
  slab(sx - 0.25, sx, 0, sh, REAR_Z0, REAR_Z1, i % 2 === 0 ? 0x565c60 : 0x4b5155);
  slab(sx - 0.025, sx + 0.002, sh - 0.015, sh + 0.004, REAR_Z0, REAR_Z1, 0x222629);   // crisp tread nosing
}
// Metal handrail along the north side of the stairs
{
  const rail = new THREE.Mesh(new THREE.CylinderGeometry(0.02, 0.02, 2.6, 8), mat(0x666b6e));
  rail.position.set(-2.35, 1.68, REAR_Z0 + 0.09);
  rail.rotation.z = Math.PI / 2 - Math.atan2(0.20, 0.25);
  scene.add(rail);
}

// ---------------------------------------------------------------- noodle counter fittings
// Main counter body (straight east-west, 3.42 m long, leaving 0.88 m pass-through on east)
slab(CNT.x0, CNT.x1, 0, CNT.yTop - 0.04, CNT.z0, CNT.z1 - 0.14, 0x2c1f14, { cast: true });   // recessed front apron
slab(CNT.x0, CNT.x1, CNT.yTop - 0.05, CNT.yTop, CNT.z0, CNT.z1, woodTopMat, { cast: true }); // eating slab
// Raised upper serving ledge on Kaneko's north edge
slab(CNT.x0, CNT.x1, CNT.yTop, CNT.lipY, CNT.z0, CNT.lipZ1, 0x3b2819, { cast: true });
slab(CNT.x0, CNT.x1, CNT.lipY - 0.025, CNT.lipY, CNT.z0 - 0.01, CNT.lipZ1 + 0.01, woodTopMat);

// Condiments & wooden chopstick pots along the counter
for (const cx of [-1.48, -0.36, 0.60]) {
  cyl(0.036, 0.032, 0.11, cx, CNT.yTop + 0.055, CNT.lipZ1 + 0.07, 0x6b4728, { seg: 10 });     // chopstick cup
  cyl(0.028, 0.022, 0.10, cx, CNT.yTop + 0.13, CNT.lipZ1 + 0.07, 0xc9b082, { seg: 10 });      // bamboo chopsticks
  cyl(0.022, 0.026, 0.095, cx - 0.09, CNT.yTop + 0.048, CNT.lipZ1 + 0.08, 0x1c120c, { seg: 8 }); // soy bottle
  cyl(0.014, 0.014, 0.02, cx - 0.09, CNT.yTop + 0.105, CNT.lipZ1 + 0.08, 0xa8251e, { seg: 8 });  // red cap
  cyl(0.018, 0.018, 0.075, cx - 0.15, CNT.yTop + 0.038, CNT.lipZ1 + 0.08, 0x993524, { seg: 8 }); // shichimi
}

// Six round wooden stools (numbered 1 west to 6 east)
const stoolGroups = [];
STOOL_X.forEach((sx, idx) => {
  const g = new THREE.Group(); g.position.set(sx, 0, STOOL_Z); scene.add(g);
  cyl(0.175, 0.17, 0.036, 0, STOOL_Y - 0.018, 0, idx === 2 ? 0x6d4a2c : 0x5d3e24, { parent: g, seg: 18 });
  for (let a = 0; a < 4; a++) {
    const th = (a * Math.PI) / 2 + Math.PI / 4;
    const leg = new THREE.Mesh(new THREE.CylinderGeometry(0.018, 0.015, STOOL_Y - 0.03, 8), mat(0x3e2918));
    leg.position.set(Math.cos(th) * 0.115, (STOOL_Y - 0.03) / 2, Math.sin(th) * 0.115);
    leg.rotation.z = Math.cos(th) * 0.06; leg.rotation.x = -Math.sin(th) * 0.06;
    leg.castShadow = true; g.add(leg);
  }
  cyl(0.125, 0.125, 0.016, 0, 0.20, 0, 0x352214, { parent: g, cast: false, seg: 16 });
  stoolGroups.push(g);
});

// Kitchen strip along north wall (z = -3.10..-2.50)
const STEEL = mat(0x6d7478), STEEL_D = mat(0x4b5154);
// 1. Two-burner gas stove (west end)
slab(-2.16, -1.40, 0, 0.78, CZ0 + 0.02, -2.50, STEEL_D, { cast: true });
slab(-2.16, -1.40, 0.76, 0.80, CZ0 + 0.02, -2.50, STEEL);
// Burners + blue gas flame ring
cyl(0.14, 0.14, 0.02, -1.84, 0.81, -2.76, 0x222528, { cast: false, seg: 16 });
const flameRing = cyl(0.13, 0.13, 0.024, -1.84, 0.825, -2.76, glow(0x3a9cff), { cast: false, seg: 18 });
cyl(0.10, 0.10, 0.02, -1.52, 0.81, -2.76, 0x222528, { cast: false, seg: 14 });
// Big stainless stock pot
cyl(0.185, 0.18, 0.34, -1.84, 0.99, -2.76, 0x9aa3a8, { seg: 20 });
cyl(0.17, 0.17, 0.01, -1.84, 1.155, -2.76, 0xcab98e, { cast: false, seg: 16 });   // broth
// Smaller boiling pot
cyl(0.11, 0.10, 0.16, -1.52, 0.89, -2.76, 0x858d91, { seg: 16 });
// Steam planes above the stock pot
for (const ry of [0, Math.PI / 3, -Math.PI / 3]) {
  plane(0.55, 1.05, steamMat, -1.84, 1.62, -2.76, 0, ry, steamGrp);
}

// 2. Rusty vertical iron alarm pipe (NW corner beside stove — Kaneko strikes it 3x with spanner in s86!)
const RUST = mat(0x6e432c);
cyl(0.042, 0.042, CH, -2.08, CH / 2, -2.42, RUST, { seg: 12 });
cyl(0.062, 0.062, 0.06, -2.08, 1.38, -2.42, 0x52311f, { seg: 12 });   // flange collar
cyl(0.036, 0.036, 0.36, -2.08, 1.40, -2.60, RUST, { seg: 10 }).rotation.x = Math.PI / 2;   // elbow stub to wall
cyl(0.07, 0.07, 0.02, -2.02, 0.98, -2.42, 0x7d3d24, { cast: false, seg: 10 }).rotation.z = Math.PI / 2; // valve wheel
// Heavy steel spanner hanging on hook beside pipe
box(0.03, 0.28, 0.012, -2.17, 1.24, -2.26, 0x7c8388);

// 3. Prep bench & recessed sink (centre)
slab(-1.40, -0.34, 0, 0.80, CZ0 + 0.02, -2.52, STEEL_D, { cast: true });
slab(-1.40, -0.34, 0.78, 0.81, CZ0 + 0.02, -2.52, STEEL);
slab(-1.18, -0.68, 0.79, 0.815, -2.98, -2.62, 0x2c3235);              // sink basin
cyl(0.014, 0.014, 0.26, -0.93, 0.94, -3.02, 0x9aa2a6, { cast: false, seg: 8 });

// 4. Stainless sliding-door cabinet + 3 stacks of ceramic noodle bowls (east)
slab(-0.34, 0.82, 0, 0.80, CZ0 + 0.02, -2.52, STEEL_D, { cast: true });
slab(-0.34, 0.82, 0.78, 0.81, CZ0 + 0.02, -2.52, STEEL);
slab(0.23, 0.25, 0.06, 0.74, -2.51, -2.50, 0x2d3235);                 // sliding door seam
for (const [bx, n] of [[-0.08, 4], [0.22, 5], [0.52, 3]]) {
  for (let i = 0; i < n; i++) {
    cyl(0.095, 0.055, 0.055, bx, 0.835 + i * 0.042, -2.74, i % 2 === 0 ? 0xd2cec2 : 0xbdb8aa, { seg: 14 });
  }
}

// 5. Narrow metal stock rack (between cabinet and NE back exit)
slab(0.84, 1.24, 0, 1.72, CZ0 + 0.02, -2.62, 0x3b4042, { cast: true });
for (const sy of [0.35, 0.85, 1.35]) slab(0.85, 1.23, sy, sy + 0.025, CZ0 + 0.04, -2.60, STEEL);
cyl(0.09, 0.09, 0.16, 1.04, 0.94, -2.82, 0xc8c4b8, { seg: 12 });      // rice cooker
box(0.14, 0.26, 0.14, 1.04, 1.50, -2.82, 0x5c3620);                   // soy sauce jug

// 6. Range hood & galvanized exhaust duct (overhead, in roof group)
slab(-2.20, -1.25, 2.02, 2.45, CZ0, -2.38, 0x3b4144, { parent: roof });
cyl(0.11, 0.11, 2.8, 0.15, 2.26, -2.82, 0x4b5154, { parent: roof, cast: false, seg: 12 }).rotation.z = Math.PI / 2;
// Square wall exhaust fan high on west wall
box(0.08, 0.36, 0.36, CX0 + 0.04, 1.84, -2.66, 0x4a4d48);
cyl(0.14, 0.14, 0.09, CX0 + 0.045, 1.84, -2.66, 0x222524, { cast: false, seg: 14 }).rotation.z = Math.PI / 2;

// 7. Canonical Kaneko sign board centred above counter (x = -0.49)
box(0.92, 0.65, 0.03, -0.49, 1.74, CZ0 + 0.022, signMat);
// Hanging rail & 3 stainless ladles under the sign
cyl(0.008, 0.008, 0.96, -0.49, 1.32, CZ0 + 0.04, 0x6f7578, { cast: false, seg: 6 }).rotation.z = Math.PI / 2;
for (const lx of [-0.78, -0.49, -0.20]) {
  cyl(0.006, 0.006, 0.28, lx, 1.18, CZ0 + 0.04, 0x9aa2a6, { cast: false, seg: 6 });
  cyl(0.042, 0.024, 0.028, lx, 1.04, CZ0 + 0.055, 0xa8b0b4, { cast: false, seg: 10 }).rotation.x = Math.PI / 2;
}

// 8. Yellowed handwritten paper menu strips (west wall & east wall south of curtain)
for (const [mz, my] of [[-1.08, 1.56], [-0.76, 1.56], [-0.44, 1.54], [-0.76, 1.18]]) {
  plane(0.24, 0.36, new THREE.MeshLambertMaterial({ map: menuTex() }), CX0 + 0.012, my, mz, 0, Math.PI / 2);
}
for (const [mz, my] of [[-0.42, 1.56], [-0.18, 1.54], [-0.30, 1.18]]) {
  plane(0.20, 0.34, new THREE.MeshLambertMaterial({ map: menuTex() }), CX1 - 0.012, my, mz, 0, -Math.PI / 2);
}
// Tiny side water-pitcher shelf on west wall near passage (s17/187)
slab(CX0, CX0 + 0.28, 0.66, 0.69, -0.58, -0.14, 0x3b2c1e);
cyl(0.055, 0.06, 0.22, CX0 + 0.14, 0.80, -0.36, 0x8f969a, { seg: 10 });

// ---------------------------------------------------------------- storeroom fittings
// 1. Futon (two meshes: unrolled flat for s17–s68; folded upright leaning on west wall for s84)
const futonFlat = new THREE.Group(); scene.add(futonFlat);
box(0.90, 0.14, 1.84, SX0 + 0.48, 0.07, -2.56, 0xb5a992, { parent: futonFlat, cast: true });   // mattress
box(0.86, 0.12, 0.36, SX0 + 0.48, 0.20, -3.26, 0x9b8e77, { parent: futonFlat, cast: true });   // pillow / rolled end
box(0.84, 0.07, 0.96, SX0 + 0.48, 0.175, -2.18, 0x6f624e, { parent: futonFlat, cast: true });  // folded blanket

const futonFolded = new THREE.Group(); scene.add(futonFolded);
{
  const m1 = box(0.16, 0.96, 1.02, SX0 + 0.14, 0.48, -2.62, 0xb5a992, { parent: futonFolded, cast: true });
  m1.rotation.z = 0.10;
  const m2 = box(0.16, 0.90, 0.98, SX0 + 0.29, 0.45, -2.62, 0xa89b84, { parent: futonFolded, cast: true });
  m2.rotation.z = 0.12;
  // Neat stack of dried ripple-edged drawings on folded futon / nearby low pad (s84)
  box(0.28, 0.03, 0.36, SX0 + 0.48, 0.015, -2.92, 0xdfd5bf, { parent: futonFolded });
}

// 2. Vegetable crates against north wall (left of centre stud — iconic in s20/191 & s84/115 & s84/522)
// Green plastic crate with onions & spring onions
box(0.38, 0.28, 0.34, 2.86, 0.14, -3.38, 0x2f5e36, { cast: true });
for (let i = 0; i < 6; i++) cyl(0.035, 0.035, 0.06, 2.74 + (i % 3) * 0.10, 0.26, -3.30 - Math.floor(i / 3) * 0.10, 0xd8c398, { cast: false, seg: 8 });
// Two stacked yellow beer/produce crates + bundle of fresh negi (spring onions) on top
box(0.42, 0.28, 0.36, 3.32, 0.14, -3.37, 0x9c7b34, { cast: true });
box(0.42, 0.28, 0.36, 3.32, 0.42, -3.37, 0xb08b3c, { cast: true });
box(0.30, 0.08, 0.02, 3.32, 0.42, -3.185, 0x73231d);                  // red label panel
for (let i = 0; i < 7; i++) {
  const stem = cyl(0.012, 0.012, 0.56, 3.32, 0.58 + (i % 2) * 0.02, -3.28 - (i % 3) * 0.05, 0x3b6e32, { cast: false, seg: 6 });
  stem.rotation.z = Math.PI / 2;
  const white = cyl(0.013, 0.013, 0.18, 3.12, 0.58 + (i % 2) * 0.02, -3.28 - (i % 3) * 0.05, 0xe8e4d4, { cast: false, seg: 6 });
  white.rotation.z = Math.PI / 2;
}

// 3. Stacks of brown kraft paper FLOUR sacks (NE corner + low sitting stack on east wall)
function pillowGeo(w, h, d) {
  const g = new THREE.BoxGeometry(w, h, d, 8, 4, 8);
  const p = g.attributes.position;
  for (let i = 0; i < p.count; i++) {
    const nx = p.getX(i) / (w / 2), ny = p.getY(i) / (h / 2), nz = p.getZ(i) / (d / 2);
    const bulgeXZ = 1 + 0.08 * (1 - ny * ny) * (1 - 0.35 * Math.min(nx * nx, nz * nz));
    const taperY = 0.56 + 0.44 * (1 - 0.48 * nx * nx) * (1 - 0.48 * nz * nz);
    const cornerPinch = 1 - 0.06 * nx * nx * nz * nz;
    p.setXYZ(i, p.getX(i) * bulgeXZ * cornerPinch, p.getY(i) * taperY, p.getZ(i) * bulgeXZ * cornerPinch);
  }
  g.computeVertexNormals();
  return g;
}
const sackGeos = {};
function flourSack(x, y, z, ry = 0, w = 0.46, d = 0.64, h = 0.145) {
  const key = `${w}_${h}_${d}`;
  if (!sackGeos[key]) sackGeos[key] = pillowGeo(w, h, d);
  const ms = [flourSideMat, flourSideMat, flourMat, flourMat, flourSideMat, flourSideMat];
  const m = new THREE.Mesh(sackGeos[key], ms);
  m.position.set(x, y + h * 0.46, z); m.rotation.y = ry;
  m.castShadow = true; m.receiveShadow = true; scene.add(m); return m;
}
// Stack A (inner NE, 6 high)
for (let i = 0; i < 6; i++) flourSack(3.90 + (rnd() - 0.5) * 0.025, i * 0.128, -3.20 + (rnd() - 0.5) * 0.025, (rnd() - 0.5) * 0.07);
// Stack B (corner NE, 7 high)
for (let i = 0; i < 7; i++) flourSack(4.42 + (rnd() - 0.5) * 0.025, i * 0.128, -3.20 + (rnd() - 0.5) * 0.025, (rnd() - 0.5) * 0.07);
// Stack C (east wall low sitting stack — Jack sits here in s20/s25, 3 high)
for (let i = 0; i < 3; i++) flourSack(4.42 + (rnd() - 0.5) * 0.015, i * 0.128, -2.28 + (rnd() - 0.5) * 0.015, (rnd() - 0.5) * 0.05, 0.48, 0.68, 0.145);
// Small 2-sack prop stack beside Stack C (holds sketchbook + clip in s20)
flourSack(3.78, 0, -2.42, 0.18, 0.42, 0.54, 0.145);
flourSack(3.78, 0.128, -2.42, 0.08, 0.40, 0.50, 0.14);
// Low spare 2-sack stack near SE corner along east wall (balances V9 reverse angle s57/224: flour LEFT, curtain RIGHT)
flourSack(4.44, 0, -1.08, -0.09, 0.46, 0.64, 0.145);
flourSack(4.44, 0.128, -1.08, 0.05, 0.44, 0.60, 0.14);

// 4. Taped pencil sketches (3 sets: early on west/north walls; vera+counter canonical pair on north wall)
const skEarly = new THREE.Group(); scene.add(skEarly);
const skVera = new THREE.Group(); scene.add(skVera);
// Canonical s60/s68/s84 pair on north wall above the crates (s84/115)
plane(0.36, 0.30, new THREE.MeshLambertMaterial({ map: sketchTex('counter') }), 2.86, 1.50, SZ0 + 0.01, 0, 0, skVera);
plane(0.30, 0.38, new THREE.MeshLambertMaterial({ map: sketchTex('vera') }), 3.26, 1.50, SZ0 + 0.01, 0, 0, skVera);
// Smaller west-wall sketches just north of the doorway (s84/115)
plane(0.24, 0.32, new THREE.MeshLambertMaterial({ map: sketchTex('misc') }), SX0 + 0.01, 1.48, -1.78, 0, Math.PI / 2, skVera);
plane(0.22, 0.28, new THREE.MeshLambertMaterial({ map: sketchTex('misc') }), SX0 + 0.01, 1.46, -2.12, 0, Math.PI / 2, skEarly);
plane(0.26, 0.22, new THREE.MeshLambertMaterial({ map: sketchTex('misc') }), SX0 + 0.01, 1.18, -2.10, 0, Math.PI / 2, skEarly);
plane(0.24, 0.30, new THREE.MeshLambertMaterial({ map: sketchTex('misc') }), 2.88, 1.52, SZ0 + 0.01, 0, 0, skEarly);

// ---------------------------------------------------------------- scene props
const props = new THREE.Group(); scene.add(props);
const P = {};
// Noodle bowl at stool 3 + coins/note/card
P.bowl = cyl(0.095, 0.055, 0.06, STOOL_X[2], CNT.yTop + 0.03, CNT.z1 - 0.14, 0x262422, { parent: props, seg: 14 });
P.card = box(0.09, 0.004, 0.055, STOOL_X[2] + 0.16, CNT.yTop + 0.002, CNT.z1 - 0.16, 0xf0ede4, { parent: props });
// Black sketchbook + red bird hair clip on the middle flour sack (s20)
P.sketchbook = new THREE.Group(); props.add(P.sketchbook);
box(0.22, 0.018, 0.28, 3.78, 0.275, -2.42, 0x1e2124, { parent: P.sketchbook });
box(0.055, 0.014, 0.024, 3.78, 0.29, -2.42, 0xd8262b, { parent: P.sketchbook });
// Kaneko's cream corded push-button telephone on low wooden crate beside futon (s68)
P.phone = new THREE.Group(); props.add(P.phone);
box(0.32, 0.24, 0.28, 3.28, 0.12, -1.78, 0x6b4e30, { parent: P.phone, cast: true });
box(0.18, 0.09, 0.20, 3.28, 0.285, -1.78, 0xd8cfb8, { parent: P.phone });
box(0.20, 0.04, 0.05, 3.28, 0.34, -1.80, 0xe4dcc6, { parent: P.phone });
// Cord trailing west toward the storeroom curtain
cyl(0.005, 0.005, 1.05, 2.74, 0.02, -1.62, 0xc9c0a8, { parent: P.phone, cast: false, seg: 6 }).rotation.z = Math.PI / 2;
// Newspaper-wrapped rice-ball parcel (s68)
P.parcel = box(0.18, 0.07, 0.14, 3.12, 0.20, -1.96, 0xc9c2b2, { parent: props });

// ---------------------------------------------------------------- lights & practical fixtures
// Counter: 1 warm hanging bare bulb + 1 horizontal fluorescent tube
const cBulbPos = new THREE.Vector3(-0.49, 2.04, -1.72);
cyl(0.005, 0.005, CH - cBulbPos.y, cBulbPos.x, (CH + cBulbPos.y) / 2, cBulbPos.z, 0x151515, { parent: roof, cast: false, seg: 6 });
const cBulbMesh = new THREE.Mesh(new THREE.SphereGeometry(0.036, 12, 10), glow(0xffc978));
cBulbMesh.position.copy(cBulbPos); roof.add(cBulbMesh);
const cBulbLight = new THREE.PointLight(0xffb45c, 4.5, 9, 2);
cBulbLight.position.copy(cBulbPos).add(new THREE.Vector3(0, -0.06, 0));
cBulbLight.castShadow = true; cBulbLight.shadow.mapSize.set(1024, 1024); cBulbLight.shadow.bias = -0.002;
scene.add(cBulbLight);

const fluoroMesh = box(1.28, 0.04, 0.07, -0.49, CH - 0.05, -2.02, glow(0xd8efe8), { parent: roof });
const fluoroLight = new THREE.PointLight(0xd2efe4, 5.5, 10, 2);
fluoroLight.position.set(-0.49, CH - 0.18, -1.95); scene.add(fluoroLight);

// Storeroom: 1 warm bare bulb on swinging cord
const sBulbPivot = new THREE.Group(); sBulbPivot.position.set(3.55, SH, -2.28); roof.add(sBulbPivot);
cyl(0.005, 0.005, 0.62, 0, -0.31, 0, 0x141414, { parent: sBulbPivot, cast: false, seg: 6 });
const sBulbMesh = new THREE.Mesh(new THREE.SphereGeometry(0.038, 12, 10), glow(0xffc46e));
sBulbMesh.position.set(0, -0.63, 0); sBulbPivot.add(sBulbMesh);
const sBulbLight = new THREE.PointLight(0xffad52, 5.0, 8, 2);
sBulbLight.position.set(3.55, SH - 0.68, -2.28);
sBulbLight.castShadow = true; sBulbLight.shadow.mapSize.set(1024, 1024); sBulbLight.shadow.bias = -0.002;
scene.add(sBulbLight);

// Passages: dim bare bulbs + cool daylight shaft (day)
const passLights = [-3.0, 0.4, 4.0].map((px) => {
  const L = new THREE.PointLight(0x88b0c4, 1.8, 8, 2); L.position.set(px, 2.55, 1.15); scene.add(L); return L;
});
const rearLight = new THREE.PointLight(0x7ca2b5, 1.2, 7, 2); rearLight.position.set(0.2, 2.15, -3.78); scene.add(rearLight);
const hemi = new THREE.HemisphereLight(0xb8c8d0, 0x26201a, 0.8); scene.add(hemi);
const fill = new THREE.DirectionalLight(0xffffff, 0.35); fill.position.set(0.5, 8, 3); scene.add(fill);

function setLight(mode) {
  const planMode = mode === 'plan';
  const day = mode === 'day' || planMode;
  const raid = mode === 'raid';
  const mid = mode === 'midnight';
  // counter fluorescent
  const fOn = day;
  fluoroMesh.material = fOn ? glow(0xd8f0e8) : mat(0x4a504e);
  fluoroLight.intensity = fOn ? 8.8 : 0;
  // counter warm bulb
  const cbOn = day || mid;
  cBulbMesh.material = cbOn ? glow(0xffca7a) : mat(0x4b443a);
  cBulbLight.intensity = day ? 5.6 : mid ? 7.8 : raid ? 1.8 : 0;
  // storeroom warm bulb
  sBulbMesh.material = glow(0xffc46e);
  sBulbLight.intensity = raid ? 6.2 : 5.6;
  // passage lights
  for (const L of passLights) {
    L.color.set(day ? 0xb8d4dd : 0x567f9c);
    L.intensity = day ? 5.4 : mid ? 2.4 : 1.6;
  }
  rearLight.intensity = day ? 3.2 : 2.2;
  hemi.color.set(day ? 0xb8ccd2 : 0x4b687c);
  hemi.groundColor.set(day ? 0x3b3329 : 0x1f1a14);
  hemi.intensity = day ? 1.25 : 0.62;
  fill.intensity = day ? 0.58 : 0.24;
  scene.background.set(day ? 0x14181b : 0x0a0d10);
  if (planMode) {
    hemi.color.set(0xffffff); hemi.groundColor.set(0x787268); hemi.intensity = 2.4;
    fill.intensity = 0.95; fluoroLight.intensity = 1.2; cBulbLight.intensity = 1.0; sBulbLight.intensity = 1.4;
    for (const L of passLights) L.intensity = 1.0;
    scene.background.set(0x16191d);
  }
}

// ---------------------------------------------------------------- figures (no noses or eyes)
function figure({ height, coat, legs, skin, hair, kind, shirt = 0xc8c2b4 }) {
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
  for (const [k, x] of [['legL', 0.09 * sc], ['legR', -0.09 * sc]]) {
    r[k] = new THREE.Group(); r[k].position.x = x; r.hips.add(r[k]);
    add(new THREE.CapsuleGeometry(0.066 * sc, Math.max(0.02, thighLen - 0.13 * sc), 4, 10), legs, r[k], 0, -thighLen / 2, 0);
    const knee = new THREE.Group(); knee.position.y = -thighLen; r[k].add(knee); r[k.replace('leg', 'knee')] = knee;
    add(new THREE.CapsuleGeometry(0.058 * sc, Math.max(0.02, shinLen - 0.11 * sc), 4, 10), legs, knee, 0, -shinLen / 2, 0);
    add(new THREE.BoxGeometry(0.095 * sc, 0.055 * sc, 0.23 * sc), 0x242120, knee, 0, -shinLen + 0.028 * sc, 0.05 * sc);
  }
  r.spine = new THREE.Group(); r.hips.add(r.spine);
  const torso = add(new THREE.CylinderGeometry(0.18 * sc, 0.16 * sc, torsoLen, 14), coat, r.spine, 0, torsoLen / 2, 0);
  torso.scale.z = 0.62;
  const skirtLen = ['vera', 'jack', 'man'].includes(kind) ? 0.40 * sc : 0.14 * sc;
  const skirt = add(new THREE.CylinderGeometry(0.16 * sc, 0.20 * sc, skirtLen, 14), coat, r.spine, 0, -skirtLen / 2 + 0.02, 0);
  skirt.scale.z = 0.72;
  add(new THREE.BoxGeometry(0.13 * sc, torsoLen * 0.84, 0.04), shirt, r.spine, 0, torsoLen * 0.52, 0.092 * sc);
  if (kind === 'kaneko') {
    add(new THREE.BoxGeometry(0.28 * sc, torsoLen * 0.72, 0.03), 0x263854, r.spine, 0, torsoLen * 0.38, 0.105 * sc);
    add(new THREE.BoxGeometry(0.32 * sc, 0.38 * sc, 0.03), 0x263854, r.spine, 0, -0.18 * sc, 0.11 * sc);
  }
  for (const [k, s] of [['L', 1], ['R', -1]]) {
    const sh = new THREE.Group(); sh.position.set(s * 0.205 * sc, torsoLen - 0.042 * sc, 0); r.spine.add(sh);
    add(new THREE.SphereGeometry(0.055 * sc, 10, 8), coat, sh);
    add(new THREE.CapsuleGeometry(0.048 * sc, 0.19 * sc, 4, 8), coat, sh, 0, -0.14 * sc, 0);
    const el = new THREE.Group(); el.position.y = -0.27 * sc; sh.add(el);
    add(new THREE.CapsuleGeometry(0.042 * sc, 0.17 * sc, 4, 8), coat, el, 0, -0.12 * sc, 0);
    const wr = new THREE.Group(); wr.position.y = -0.24 * sc; el.add(wr);
    add(new THREE.BoxGeometry(0.08 * sc, 0.12 * sc, 0.028), kind === 'man' ? 0x15161a : skin, wr, 0, -0.06 * sc, 0);
    r['shoulder' + k] = sh; r['elbow' + k] = el; r['wrist' + k] = wr;
  }
  r.neck = new THREE.Group(); r.neck.position.y = torsoLen; r.spine.add(r.neck);
  add(new THREE.CylinderGeometry(0.048 * sc, 0.052 * sc, 0.055 * sc, 10), kind === 'man' ? 0x1b1c1f : skin, r.neck, 0, 0.02 * sc, 0);
  r.head = new THREE.Group(); r.head.position.y = 0.025 * sc; r.neck.add(r.head);
  if (kind === 'man') {
    add(new THREE.SphereGeometry(0.115 * sc, 18, 14), 0x18191c, r.head, 0, 0.115 * sc, 0);
    add(new THREE.BoxGeometry(0.105 * sc, 0.025 * sc, 0.04), 0x8f9296, r.head, 0, 0.138 * sc, 0.098 * sc);
    return r;
  }
  add(new THREE.SphereGeometry(0.112 * sc, 18, 14), skin, r.head, 0, 0.115 * sc, 0);
  const face = add(new THREE.SphereGeometry(0.078 * sc, 14, 10), 0x9c8270, r.head, 0, 0.108 * sc, 0.072 * sc);
  face.scale.set(1, 1.05, 0.5);
  if (kind === 'vera') {
    const top = add(new THREE.SphereGeometry(0.128 * sc, 18, 12), hair, r.head, 0, 0.13 * sc, -0.025 * sc); top.scale.set(1, 0.95, 1.02);
    const back = add(new THREE.SphereGeometry(0.124 * sc, 16, 12), hair, r.head, 0, 0.03 * sc, -0.045 * sc); back.scale.set(1, 1.48, 0.72);
  } else if (kind === 'mara') {
    const top = add(new THREE.SphereGeometry(0.128 * sc, 18, 12), hair, r.head, 0, 0.13 * sc, -0.028 * sc); top.scale.set(1, 0.95, 1.02);
    add(new THREE.BoxGeometry(0.24 * sc, 0.36 * sc, 0.08 * sc), hair, r.head, 0, -0.02 * sc, -0.078 * sc);
  } else if (kind === 'kaneko') {
    const cap = add(new THREE.SphereGeometry(0.12 * sc, 18, 12), hair, r.head, 0, 0.13 * sc, -0.02 * sc); cap.rotation.x = -0.2;
    add(new THREE.SphereGeometry(0.055 * sc, 12, 10), hair, r.head, 0, 0.095 * sc, -0.12 * sc);  // low grey bun
  } else {
    const cap = add(new THREE.SphereGeometry(0.12 * sc, 18, 12), hair, r.head, 0, 0.13 * sc, -0.02 * sc); cap.rotation.x = -0.22;
  }
  return r;
}

const CAST = {
  kaneko: figure({ height: 1.54, coat: 0x5c3e24, legs: 0x26282b, skin: 0xc2a892, hair: 0xb9b8b4, kind: 'kaneko', shirt: 0x2c3032 }),
  jack: figure({ height: 1.80, coat: 0x23262a, legs: 0x1d1f22, skin: 0xb69c88, hair: 0x353230, kind: 'jack', shirt: 0xd5ccb8 }),
  vera: figure({ height: 1.70, coat: 0x243142, legs: 0x202328, skin: 0xcfb8a4, hair: 0xdcc68b, kind: 'vera', shirt: 0xe2dac8 }),
  mara: figure({ height: 1.66, coat: 0x6b4b2e, legs: 0x22262e, skin: 0xd6bdaa, hair: 0xdec88d, kind: 'mara', shirt: 0x7c8085 }),
  cust1: figure({ height: 1.64, coat: 0x53595e, legs: 0x2d3033, skin: 0xb49b87, hair: 0xbdbcb8, kind: 'cust' }),
  cust2: figure({ height: 1.62, coat: 0x464a4d, legs: 0x282b2e, skin: 0xb09682, hair: 0xa5a4a0, kind: 'cust' }),
  man1: figure({ height: 1.78, coat: 0x16181b, legs: 0x131518, skin: 0x8a7464, hair: 0x111111, kind: 'man' }),
  man2: figure({ height: 1.76, coat: 0x1b1d20, legs: 0x141619, skin: 0x8a7464, hair: 0x111111, kind: 'man' }),
  man3: figure({ height: 1.80, coat: 0x15171a, legs: 0x121417, skin: 0x8a7464, hair: 0x111111, kind: 'man' }),
  man4: figure({ height: 1.75, coat: 0x1a1c1f, legs: 0x141619, skin: 0x8a7464, hair: 0x111111, kind: 'man' }),
};
for (const r of Object.values(CAST)) { r.root.visible = false; scene.add(r.root); }

function resetPose(r) {
  r.root.rotation.set(0, 0, 0);
  r.hips.position.set(0, r.legLen, 0); r.hips.rotation.set(0, 0, 0);
  r.legL.rotation.set(0, 0, 0); r.legR.rotation.set(0, 0, 0);
  r.kneeL.rotation.set(0, 0, 0); r.kneeR.rotation.set(0, 0, 0);
  r.spine.rotation.set(0, 0, 0); r.neck.rotation.set(0, 0, 0); r.head.rotation.set(0, 0, 0);
  for (const s of ['L', 'R']) { r['shoulder' + s].rotation.set(0, 0, s === 'L' ? 0.08 : -0.08); r['elbow' + s].rotation.set(0, 0, 0); }
}
const HD = { N: Math.PI, S: 0, E: Math.PI / 2, W: -Math.PI / 2 };
const head = (a, b) => Math.atan2(b[0] - a[0], b[1] - a[1]);
function pose(r, kind, x, z, heading, extra = {}) {
  resetPose(r); r.root.visible = true;
  r.root.position.set(x, 0, z); r.root.rotation.y = heading;
  if (kind === 'sit' || kind === 'sitHunch') {
    r.hips.position.y = 0.62;
    r.legL.rotation.set(-1.32, 0, 0.06); r.legR.rotation.set(-1.32, 0, -0.06);
    r.kneeL.rotation.x = r.kneeR.rotation.x = 1.25;
    r.spine.rotation.x = kind === 'sitHunch' ? 0.42 : 0.08;
    for (const s of ['L', 'R']) { r['shoulder' + s].rotation.x = -0.78; r['elbow' + s].rotation.x = -0.88; }
  } else if (kind === 'sitFloor') {
    r.hips.position.y = 0.24;
    r.legL.rotation.set(-1.45, 0.55, 0.35); r.legR.rotation.set(-1.45, -0.55, -0.35);
    r.kneeL.rotation.x = r.kneeR.rotation.x = 2.05;
    r.spine.rotation.x = 0.14;
    for (const s of ['L', 'R']) { r['shoulder' + s].rotation.x = -0.55; r['elbow' + s].rotation.x = -0.75; }
  } else if (kind === 'sitSack') {
    r.hips.position.y = 0.46;
    r.legL.rotation.set(-1.38, 0, 0.14); r.legR.rotation.set(-1.38, 0, -0.14);
    r.kneeL.rotation.x = r.kneeR.rotation.x = 1.38;
    r.spine.rotation.x = 0.22;
    for (const s of ['L', 'R']) { r['shoulder' + s].rotation.x = -0.72; r['elbow' + s].rotation.x = -0.65; }
  } else if (kind === 'cook') {
    r.spine.rotation.x = 0.16;
    r.shoulderL.rotation.x = -0.75; r.elbowL.rotation.x = -0.85;
    r.shoulderR.rotation.x = -0.95; r.elbowR.rotation.x = -0.65;
  } else if (kind === 'point') {
    r.shoulderR.rotation.x = -1.48; r.elbowR.rotation.x = -0.05;
  } else if (kind === 'strike') {
    r.shoulderR.rotation.x = -2.05; r.elbowR.rotation.x = -0.55;
    r.shoulderL.rotation.x = -1.45; r.elbowL.rotation.x = -0.65;
  } else if (kind === 'handsMouth') {
    r.shoulderL.rotation.set(-1.35, 0, -0.25); r.elbowL.rotation.x = -1.65;
    r.shoulderR.rotation.set(-1.35, 0, 0.25); r.elbowR.rotation.x = -1.65;
  } else if (kind === 'walk') {
    r.legL.rotation.x = -0.32; r.legR.rotation.x = 0.28; r.kneeR.rotation.x = 0.32;
    r.shoulderL.rotation.x = 0.28; r.shoulderR.rotation.x = -0.28;
  }
  if (extra.turnHead) r.neck.rotation.y = extra.turnHead;
}

// ---------------------------------------------------------------- room state
function setState(s) {
  setShutter(s.shutter ?? 0);
  setStoreCurtain(s.curtain || 'closed');
  const bOpen = !!s.backOpen;
  backNorenL.scale.x = bOpen ? 0.32 : 1.0; backNorenL.position.x = bOpen ? D_BACK.x0 + 0.08 : D_BACK.x0 + 0.18;
  backNorenR.scale.x = bOpen ? 0.32 : 1.0; backNorenR.position.x = bOpen ? D_BACK.x1 - 0.08 : D_BACK.x1 - 0.18;
  futonFlat.visible = !s.futonFolded;
  futonFolded.visible = !!s.futonFolded;
  skEarly.visible = s.sketches === 'early' || s.sketches === 'vera';
  skVera.visible = s.sketches === 'vera';
  flameRing.visible = s.flame !== false;
  steamGrp.visible = s.steam !== false;
  sBulbPivot.rotation.z = s.bulbSwing ? 0.22 : 0;
  sBulbLight.position.set(3.55 + (s.bulbSwing ? 0.14 : 0), SH - 0.68, -2.28);
  for (const k of Object.keys(P)) P[k].visible = !!(s.props || []).includes(k);
  for (const r of Object.values(CAST)) r.root.visible = false;
}
const STATE_DAY = { shutter: 0, curtain: 'closed', futonFolded: false, sketches: 'early', flame: true, steam: true, props: [] };
const STATE_MID = { shutter: 0.36, curtain: 'closed', futonFolded: false, sketches: 'vera', flame: true, steam: true, props: [] };
const STATE_RAID = { shutter: 1.0, curtain: 'closed', backOpen: true, futonFolded: true, sketches: 'vera', flame: true, steam: true, bulbSwing: true, props: [] };

// ---------------------------------------------------------------- cameras (V1–V12)
const lensFov = (mm) => 2 * Math.atan(10.125 / mm) * 180 / Math.PI;   // 36 x 20.25 mm (16:9)
const cam = new THREE.PerspectiveCamera(lensFov(20), W / H, 0.03, 60);
const CAMS = [
  { id: 'V1', name: 'counter-front', mm: 18, pos: [-0.05, 1.40, 1.88], target: [-0.05, 1.16, -2.80],
    what: 'COUNTER FRONT (north, from the passage): 6 stools (1–6 L→R), stove/pot & rusty alarm pipe LEFT, 金子 sign & ladles CENTRE, bowls RIGHT, pass-through & indigo-noren back exit far right, linen storeroom curtain on east wall.' },
  { id: 'V2', name: 'counter-reverse', mm: 18, pos: [-0.49, 1.48, -2.35], target: [-0.20, 1.14, 2.20],
    what: 'COUNTER REVERSE (south, from behind the counter): across the wooden counter and stools straight out to the roll-down shutter and the damp Hive passage beyond.' },
  { id: 'V3', name: 'counter-approach', mm: 20, pos: [-3.05, 1.44, 1.66], target: [0.85, 1.16, -0.95],
    what: 'PASSAGE APPROACH (ENE, turning the west corner — s16/s55): the damp Hive passage with Kaneko’s open counter, steam and six receding stools on the left.' },
  { id: 'V4', name: 'counter-east', mm: 18, pos: [-1.96, 1.44, -0.48], target: [2.15, 1.16, -1.18],
    what: 'COUNTER LOOKING EAST: along the counter and 6 stools toward the pass-through gap and the faded-linen storeroom curtain straight ahead (counter LEFT, shutter RIGHT).' },
  { id: 'V5', name: 'counter-west', mm: 18, pos: [1.86, 1.44, -0.78], target: [-2.18, 1.14, -1.78],
    what: 'COUNTER LOOKING WEST (s86 raid angle): shutter LEFT, stools, counter, steaming stock pot and rusty iron alarm pipe RIGHT.' },
  { id: 'V6', name: 'stool3-across', mm: 28, pos: [-0.77, 1.34, -0.58], target: [-0.62, 1.28, -3.00],
    what: 'ACROSS FROM STOOL 3 (north — s17/s56/s58 singles on Kaneko): counter top, raised lip, steam, 金子 sign, hanging ladles, stock pot left.' },
  { id: 'V7', name: 'store-north', mm: 18, pos: [3.52, 1.28, 0.56], target: [3.52, 1.06, -3.50], openStoreSouth: true,
    what: 'STOREROOM NORTH (master wide — s20/s25/s60/s84; blind south wall removed for 18 mm): linen curtain LEFT foreground, futon along west wall, veg crates & negi & taped sketches AHEAD, two tall FLOUR stacks RIGHT.' },
  { id: 'V8', name: 'store-high', mm: 18, pos: [3.52, 1.88, 0.38], target: [3.52, 0.86, -3.10], openStoreSouth: true,
    what: 'STOREROOM HIGH ANGLE (down-north — s84/522 "the bulb swings"): whole floor, curtain left, folded/flat futon, crates, flour stacks right.' },
  { id: 'V9', name: 'store-south', mm: 16, pos: [3.44, 1.30, -3.44], target: [3.48, 1.04, -0.10],
    what: 'STOREROOM REVERSE (south — s57/s58): FLOUR sacks LEFT (east wall), linen storeroom curtain RIGHT (west wall, parted toward counter), blind plywood south wall ahead.' },
  { id: 'V10', name: 'curtain-peek', mm: 28, pos: [2.44, 1.36, -0.78], target: [-0.82, 1.24, -0.86],
    what: 'CURTAIN PEEK (west — Mara’s POV in s57): through the south gap of the parted linen curtain straight along the backs of the stools to stool 3.' },
  { id: 'V11', name: 'store-to-curtain', mm: 18, pos: [4.62, 1.34, -1.32], target: [2.10, 1.14, -1.08],
    what: 'STOREROOM LOOKING WEST (s68): from the east wall straight across at the faded-linen doorway into the counter (south wall left, futon right).' },
  { id: 'V12', name: 'back-exit', mm: 22, pos: [1.68, 1.44, -1.68], target: [1.45, 1.22, -4.20],
    what: 'BACK EXIT (north — s86 escape): from the counter pass-through looking through the dark indigo noren into the rear service passage (stairs go up to the left).' },
];
const OVER = { pos: [0.45, 7.6, 5.8], target: [0.85, 0.35, -1.75], mm: 18 };

function aimCam(c) {
  cam.up.set(0, 1, 0);
  cam.fov = lensFov(c.mm); cam.position.set(...c.pos); cam.lookAt(...c.target); cam.updateProjectionMatrix();
}

// 12 day + 12 night/raid (V1-V6 & V12 midnight half-shutter, V7-V11 raid folded futon) = 24 empty-set stills
function stillState(base, id) {
  const s = { ...base };
  if (id === 'V9' || id === 'V10') s.curtain = 'gap';
  if (id === 'V12') s.backOpen = true;
  return s;
}
const STILLS = [];
for (const c of CAMS) STILLS.push({ name: `${c.id}-${c.name}-day`, cam: c, light: 'day', state: stillState(STATE_DAY, c.id) });
for (const c of CAMS) {
  const isStore = ['V7', 'V8', 'V9', 'V10', 'V11'].includes(c.id);
  const camUse = c.id === 'V1' ? { ...c, pos: [-0.05, 1.18, 1.88], target: [-0.05, 1.12, -2.80] } : c;
  STILLS.push({
    name: `${c.id}-${c.name}-${isStore ? 'raid' : 'midnight'}`,
    cam: camUse,
    light: isStore ? 'raid' : 'midnight',
    state: stillState(isStore ? STATE_RAID : STATE_MID, c.id),
  });
}

// ---------------------------------------------------------------- plan (top-down, north UP)
const PLAN = { x0: -4.2, x1: 5.5, z0: -4.85, z1: 2.60 };
const ortho = new THREE.OrthographicCamera(-1, 1, 1, -1, 0.1, 50);
function aimPlan() {
  const wx = PLAN.x1 - PLAN.x0, wz = PLAN.z1 - PLAN.z0;
  const s = Math.max(wx / (W / H), wz);
  ortho.left = -s * (W / H) / 2; ortho.right = s * (W / H) / 2; ortho.top = s / 2; ortho.bottom = -s / 2;
  ortho.position.set((PLAN.x0 + PLAN.x1) / 2, 20, (PLAN.z0 + PLAN.z1) / 2);
  ortho.up.set(0, 0, -1);                                             // north (-z) UP
  ortho.lookAt((PLAN.x0 + PLAN.x1) / 2, 0, (PLAN.z0 + PLAN.z1) / 2);
  ortho.updateProjectionMatrix();
}

// ---------------------------------------------------------------- blocking (6 key scenes)
const BLOCKS = [
  { id: 's17', title: 'Scene 17 — day: "You got old" (Jack on stool 3; two regulars at far end; something moves behind the curtain)',
    state: { shutter: 0, curtain: 'closed', futonFolded: false, sketches: 'none', steam: false, props: ['bowl', 'card'] },
    figures: [
      ['jack', 'sit', STOOL_X[2], STOOL_Z, HD.N],
      ['kaneko', 'cook', -0.95, -2.14, HD.S],
      ['cust1', 'sitHunch', STOOL_X[4], STOOL_Z, HD.N],
      ['cust2', 'sitHunch', STOOL_X[5], STOOL_Z, HD.N],
      ['mara', 'stand', 2.65, -1.35, HD.W],
    ],
    paths: [
      { who: 'jack', color: '#7bdff2', pts: [[-3.8, 1.15], [-0.77, 1.15], [STOOL_X[2], STOOL_Z]], label: '1 Jack turns corner (s16), sits on stool 3; leaves card + money' },
      { who: 'mara', color: '#ff8a80', pts: [[2.75, -2.65], [2.65, -1.35]], label: '2 After he leaves, something moves behind the linen curtain' },
    ],
    notes: [[STOOL_X[2], STOOL_Z + 0.35, 'JACK (stool 3)'], [0.66, STOOL_Z + 0.35, '2 regulars'], [2.85, -1.35, 'MARA']],
  },
  { id: 's19-s20', title: 'Scenes 19–20 — midnight: shutter half down; Kaneko lifts curtain; Jack sits opposite Mara ("Prove it")',
    state: { shutter: 0.36, curtain: 'open', futonFolded: false, sketches: 'none', steam: false, props: ['sketchbook'] },
    figures: [
      ['kaneko', 'stand', 1.65, -1.85, head([1.65, -1.85], [2.2, -1.05])],
      ['mara', 'sitFloor', 2.68, -2.42, HD.E],
      ['jack', 'sitSack', 4.32, -2.28, HD.W],
    ],
    paths: [
      { who: 'jack', color: '#7bdff2', pts: [[-3.6, 1.15], [1.65, 1.15], [1.65, -1.05], [2.65, -1.05], [3.78, -2.10], [4.32, -2.28]], label: '1 Jack ducks under half-down shutter, sets sketchbook+clip on sack, sits on stack C' },
      { who: 'kaneko', color: '#ffd166', pts: [[-0.5, -2.14], [1.65, -2.14], [1.65, -1.35]], label: '2 Kaneko lifts linen curtain and stands aside' },
    ],
    notes: [[2.68, -2.95, 'MARA on futon'], [4.32, -1.80, 'JACK'], [3.78, -2.65, 'book + clip']],
  },
  { id: 's56-s57', title: 'Scenes 56–57 — day: Vera on stool 3; Mara hears her and peeks through the linen curtain ("Three feet away")',
    state: { shutter: 0, curtain: 'gap', futonFolded: false, sketches: 'early', steam: false, props: ['bowl'] },
    figures: [
      ['vera', 'sit', STOOL_X[2], STOOL_Z, HD.N],
      ['kaneko', 'cook', -0.78, -2.14, HD.S],
      ['cust1', 'sitHunch', STOOL_X[4], STOOL_Z, HD.N],
      ['cust2', 'sitHunch', STOOL_X[5], STOOL_Z, HD.N],
      ['mara', 'handsMouth', 2.52, -0.78, HD.W],
    ],
    paths: [
      { who: 'vera', color: '#ffd166', pts: [[-3.8, 1.15], [-0.77, 1.15], [STOOL_X[2], STOOL_Z]], label: '1 Vera turns corner with old photo (s55), sits on stool 3' },
      { who: 'mara', color: '#ff6b6b', pts: [[2.72, -2.50], [2.52, -0.78]], label: '2 Mara hears Vera’s voice, steps to south edge of linen curtain' },
      { who: 'mara', color: '#ff6b6b', pts: [[2.42, -0.74], [STOOL_X[2], STOOL_Z]], label: '3 Sightline (V10): behind hunched regulars to back of Vera’s head', dashed: true },
    ],
    notes: [[STOOL_X[2], STOOL_Z + 0.35, 'VERA (stool 3)'], [2.95, -0.78, 'MARA peeks']],
  },
  { id: 's68', title: 'Scene 68 — night: "Rice balls for the car" (Kaneko at curtain; Mara calls Vera on corded phone; exit through back)',
    state: { shutter: 1.0, curtain: 'open', backOpen: true, futonFolded: false, sketches: 'vera', steam: false, props: ['phone', 'parcel'] },
    figures: [
      ['kaneko', 'stand', 2.55, -1.08, HD.E],
      ['mara', 'sitFloor', 2.75, -1.95, HD.SE],
      ['jack', 'stand', 1.65, -1.08, HD.E],
    ],
    paths: [
      { who: 'kaneko', color: '#ffd166', pts: [[1.65, -2.10], [1.65, -1.08], [2.55, -1.08]], label: '1 Kaneko brings rice-ball parcel to west curtain (phone cord trails under curtain)' },
      { who: 'jack', color: '#7bdff2', pts: [[1.68, -4.0], [1.68, -1.08], [2.65, -1.08], [1.68, -1.08], [1.68, -3.8], [-2.5, -3.8]], label: '2 Jack appears at curtain; after Mara’s message they exit via NE back passage' },
    ],
    notes: [[3.32, -1.65, 'corded phone'], [2.75, -2.55, 'MARA']],
  },
  { id: 's84', title: 'Scene 84 — night: "Three feet away" (futon folded; Vera sees the taped drawing; "Position." outside the shutter)',
    state: { shutter: 1.0, curtain: 'closed', futonFolded: true, sketches: 'vera', steam: false, bulbSwing: true, props: [] },
    figures: [
      ['vera', 'stand', 2.52, -1.18, head([2.52, -1.18], [4.30, -1.95])],
      ['jack', 'stand', 4.32, -1.95, head([4.32, -1.95], [2.52, -1.18])],
      ['man1', 'stand', -2.85, 1.15, HD.E],
      ['man2', 'stand', -3.65, 1.15, HD.E],
    ],
    paths: [
      { who: 'vera', color: '#ffd166', pts: [[1.65, -1.10], [2.52, -1.18], [3.08, -2.92]], label: '1 Kaneko shows Vera in; she walks to the taped drawing on north wall' },
      { who: 'man1', color: '#ff6b6b', pts: [[-4.3, 1.15], [-2.85, 1.15]], label: '2 Masked men enter front passage outside shut shutter: "Position."' },
    ],
    notes: [[3.08, -3.18, 'drawing'], [4.32, -1.55, 'JACK'], [-3.0, 1.60, 'masked men']],
  },
  { id: 's86', title: 'Scene 86 — night: The raid ("Up. Through the back. The stairs by the dentist.")',
    state: { shutter: 1.0, curtain: 'open', backOpen: true, futonFolded: true, sketches: 'vera', steam: false, props: [] },
    figures: [
      ['kaneko', 'strike', -1.80, -2.18, head([-1.80, -2.18], [-2.08, -2.42])],
      ['vera', 'walk', 1.68, -2.85, HD.N],
      ['jack', 'walk', 1.68, -2.05, HD.N],
      ['man1', 'walk', -1.40, 1.15, HD.E],
      ['man2', 'walk', -2.20, 1.15, HD.E],
      ['man3', 'walk', -3.00, 1.15, HD.E],
      ['man4', 'walk', -3.80, 1.15, HD.E],
    ],
    paths: [
      { who: 'kaneko', color: '#ffd166', pts: [[-0.2, -0.4], [-1.80, -2.18], [-2.08, -2.42]], label: '1 Shutter slammed down; Kaneko strikes rusty iron pipe 3x with spanner' },
      { who: 'vera', color: '#7bdff2', pts: [[2.55, -1.10], [1.68, -1.10], [1.68, -3.82], [-2.8, -3.82]], label: '2 Vera & Jack escape north via indigo-noren back exit → west → stairs UP' },
      { who: 'man1', color: '#ff6b6b', pts: [[-4.2, 1.15], [-0.4, 1.15]], label: '3 Four masked men advance single-file along front passage (outside shutter)' },
    ],
    notes: [[-1.75, -2.65, '3x iron pipe'], [-2.4, -4.15, 'STAIRS UP'], [-2.5, 1.62, '4 masked men']],
  },
];
function placeBlock(b) {
  setState(b.state);
  for (const [who, kind, x, z, hd, extra] of b.figures) pose(CAST[who], kind, x, z, hd || 0, extra || {});
}

// ---------------------------------------------------------------- staged shots (3D verification with cast)
const SHOTS = [
  { id: 's56-front', title: 'Scene 56 (V1 day): Vera on stool 3, two regulars hunched on 5 & 6, Kaneko behind counter',
    cam: 'V1', light: 'day', state: { shutter: 0, curtain: 'closed', futonFolded: false, sketches: 'early', props: ['bowl'] },
    figures: [['vera', 'sit', STOOL_X[2], STOOL_Z, HD.N], ['kaneko', 'cook', -0.42, -2.16, HD.S], ['cust1', 'sitHunch', STOOL_X[4], STOOL_Z, HD.N], ['cust2', 'sitHunch', STOOL_X[5], STOOL_Z, HD.N]] },
  { id: 's57-peek', title: 'Scene 57 (V10 day): Mara’s real sightline through the parted linen curtain to the back of Vera’s head on stool 3',
    cam: 'V10', light: 'day', state: { shutter: 0, curtain: 'gap', futonFolded: false, sketches: 'early', props: ['bowl'] },
    figures: [['vera', 'sit', STOOL_X[2], STOOL_Z, HD.N], ['kaneko', 'cook', -0.78, -2.14, HD.S], ['cust1', 'sitHunch', STOOL_X[4], STOOL_Z, HD.N], ['cust2', 'sitHunch', STOOL_X[5], STOOL_Z, HD.N]] },
  { id: 's84-wide', title: 'Scene 84 (V7 raid): Vera inside west linen curtain, Jack at east wall, futon folded, taped sketches, swinging bulb',
    cam: 'V7', light: 'raid', state: { shutter: 1.0, curtain: 'closed', futonFolded: true, sketches: 'vera', bulbSwing: true, props: [] },
    figures: [['vera', 'stand', 2.52, -1.20, head([2.52, -1.20], [4.32, -1.90])], ['jack', 'stand', 4.32, -1.90, head([4.32, -1.90], [2.52, -1.20])]] },
  { id: 's20-wide', title: 'Scene 20 (V7 midnight): Mara on unrolled futon, Jack on flour sack stack C, sketchbook + red bird clip between them',
    cam: 'V7', light: 'midnight', state: { shutter: 1.0, curtain: 'closed', futonFolded: false, sketches: 'none', props: ['sketchbook'] },
    figures: [['mara', 'sitFloor', 2.68, -2.42, HD.E], ['jack', 'sitSack', 4.32, -2.30, HD.W]] },
];

// ---------------------------------------------------------------- anchors & rendering jobs
const ANCHORS = {
  'stove + pot': [-1.78, 0.9, -2.76],
  'iron alarm pipe': [-2.08, 1.3, -2.42],
  'sink': [-0.93, 0.8, -2.80],
  'kaneko sign': [-0.49, 1.7, CZ0],
  'bowls cabinet': [0.22, 0.85, -2.74],
  'stock rack': [1.04, 1.0, -2.84],
  'counter': [-0.49, CNT.yTop, -1.48],
  'pass-through': [1.66, 0.1, -1.48],
  'stool 1': [STOOL_X[0], STOOL_Y, STOOL_Z],
  'stool 3': [STOOL_X[2], STOOL_Y, STOOL_Z],
  'stool 6': [STOOL_X[5], STOOL_Y, STOOL_Z],
  'shutter': [-0.05, 0.5, CZ1 + 0.05],
  'back exit': [(D_BACK.x0 + D_BACK.x1) / 2, 1.2, CZ0],
  'store curtain': [SX0, 1.2, (D_STORE.z0 + D_STORE.z1) / 2],
  'futon': [SX0 + 0.48, 0.14, -2.56],
  'veg crates': [3.10, 0.35, -3.37],
  'taped sketches': [3.06, 1.50, SZ0],
  'flour stacks': [4.18, 0.6, -3.22],
  'jack sack': [4.42, 0.3, -2.30],
  'store bulb': [3.55, 1.7, -2.28],
  'blind wall': [3.55, 0.5, SZ1 + 0.07],
  'front passage': [-0.20, 0.05, 1.18],
  'rear passage': [0.40, 0.05, -3.82],
  'stairs up': [-2.30, 0.8, -3.82],
  'menu strips': [CX0, 1.5, -0.76],
  'serving aisle': [-0.49, 0.1, -2.14],
  'storeroom': [3.52, 0.1, -1.78],
  'thin wall': [CX1 + PT / 2, 1.0, -2.30],
};

function project(p, c) {
  const v = new THREE.Vector3(...p).project(c);
  return [Math.round((v.x + 1) / 2 * W), Math.round((1 - v.y) / 2 * H), v.z < 1 && v.z > -1];
}

let shot = 'stills', current = null;

function applyVis({ showRoof = true, showBeam = true, showFrontOuter = true, showStoreSouth = true, showPass = true, showShutter = true }) {
  roof.visible = showRoof;
  beamGrp.visible = showBeam;
  frontOuter.visible = showFrontOuter;
  storeSouth.visible = showStoreSouth;
  passDetails.visible = showPass;
  shutterPivot.visible = showShutter;
  shutterBar.visible = showShutter;
}

function drawStill(i) {
  const s = STILLS[i];
  setLight(s.light); setState(s.state);
  applyVis({ showRoof: true, showBeam: true, showFrontOuter: true, showStoreSouth: !s.cam.openStoreSouth, showPass: true, showShutter: true });
  aimCam(s.cam);
  renderer.render(scene, cam);
  current = { kind: 'still', i, name: s.name, light: s.light, cam: s.cam, camera: cam };
}
function drawPlan(block = null) {
  setLight('plan');
  if (block) placeBlock(block);
  else setState({ shutter: 0, curtain: 'gap', backOpen: false, futonFolded: false, sketches: 'vera', steam: false, props: [] });
  applyVis({ showRoof: false, showBeam: false, showFrontOuter: true, showStoreSouth: true, showPass: true, showShutter: true });
  aimPlan();
  renderer.render(scene, ortho);
  current = { kind: block ? 'block' : 'plan', block, camera: ortho };
}
function drawOver(i) {
  const modes = [
    { light: 'day', state: STATE_DAY, showShutter: false },
    { light: 'midnight', state: { ...STATE_MID, shutter: 0.30, curtain: 'open' }, showShutter: true },
    { light: 'raid', state: { ...STATE_RAID, shutter: 0.0, curtain: 'open', backOpen: true }, showShutter: false },
  ];
  const m = modes[i] || modes[0];
  setLight(m.light); setState(m.state);
  if (i > 0) { hemi.intensity = 1.05; fill.intensity = 0.52; }
  rearLight.intensity = 4.2;
  applyVis({ showRoof: false, showBeam: false, showFrontOuter: false, showStoreSouth: false, showPass: true, showShutter: m.showShutter });
  aimCam(OVER);
  renderer.render(scene, cam);
  current = { kind: 'over', i, light: m.light, camera: cam };
}
function drawShot(i) {
  const s = SHOTS[i];
  setLight(s.light); setState(s.state);
  for (const [who, kind, x, z, hd, extra] of s.figures) pose(CAST[who], kind, x, z, hd || 0, extra || {});
  const c = CAMS.find((v) => v.id === s.cam);
  applyVis({ showRoof: true, showBeam: true, showFrontOuter: true, showStoreSouth: !c.openStoreSouth, showPass: true });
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
    for (const v of CAMS) out.cams.push({ id: v.id, name: v.name, what: v.what, mm: v.mm, pos: project(v.pos, c), target: project(v.target, c), openStoreSouth: !!v.openStoreSouth });
    if (current.kind === 'still' || current.kind === 'shot') Object.assign(out, { name: current.name, title: current.title || '', light: current.light, cam: current.cam.id, what: current.cam.what });
    if (current.block) {
      const b = current.block;
      out.block = {
        id: b.id, title: b.title,
        paths: b.paths.map((p) => ({ ...p, px: p.pts.map(([x, z]) => project([x, 0.02, z], c)) })),
        notes: b.notes.map(([x, z, t]) => ({ text: t, px: project([x, 0.02, z], c) })),
      };
    }
    if (current.kind === 'plan' || current.kind === 'block') {
      const a = project([0, 0, 0], c), b2 = project([1, 0, 0], c);
      out.pxPerM = Math.hypot(b2[0] - a[0], b2[1] - a[1]);
      out.counter = [[CX0, CZ0], [CX1, CZ0], [CX1, CZ1], [CX0, CZ1]].map(([x, z]) => project([x, 0, z], c));
      out.store = [[SX0, SZ0], [SX1, SZ0], [SX1, SZ1], [SX0, SZ1]].map(([x, z]) => project([x, 0, z], c));
      out.sightline = [[2.35, 1.3, -0.74], [STOOL_X[2], 1.2, STOOL_Z]].map((p) => project(p, c));
    }
    return out;
  },
  stills: () => STILLS.map((s, i) => ({ i, name: s.name, what: s.cam.what })),
  blocks: () => BLOCKS.map((b, i) => ({ i, id: b.id, title: b.title })),
  shots: () => SHOTS.map((s, i) => ({ i, id: s.id, title: s.title, cam: s.cam, light: s.light })),
  info: () => ({ w: W, h: H, stills: STILLS.length, blocks: BLOCKS.length, shots: SHOTS.length, cams: CAMS.map((c) => c.id + ' ' + c.name) }),
  _viewer: { scene, renderer, cam, ortho, CAMS, OVER, BLOCKS, SHOTS, STATE_DAY, STATE_MID, STATE_RAID, setLight, setState, setShutter, setStoreCurtain, applyVis, aimCam, placeBlock, pose, CAST, lensFov, backNorenL, backNorenR, D_BACK, futonFlat, futonFolded, skEarly, skVera, hemi, fill, rearLight },
};
setLight('day'); setState(STATE_DAY);
window.GB.ready = true;
