// Grey-box set v2: Vera's Full Apartment (3F, Unit 302) & 4-Storey Showa Block (Nobody's Witness).
// INT./EXT. VERA'S APARTMENT (s3-4, s36, s52-53, s65, s76 / bad-guy 48-55, s78-79).
// Anchored on public/film/img/{s3/29-32, s4/33-42,623, s36/208, s52/218,541, s53/219,275,465-466,539,
//   s65/232,487-490, s76/82,1698, vera_run_new/76-01..03, s78/88-89,316,1307,1309, s79/91,
//   vera_run_new/style-sheets/loc-veras-apartment.jpg}.
//
// Units: metres, x = east, y = up, z = south (north = -z). Zero rotation in world.js,
// mounted on 3F (y = 5.80 m) at (-10.80, 5.80, -52.80) inside her 4-storey Showa block,
// squeezed between two taller newer buildings directly south of the E-W Chuo elevated line.
//
// CANON & CONTINUITY RECONCILIATIONS (documented on vera-plan.jpg & vera-audit.jpg):
//   1. Floor / unit number: s3 script & s3/29 set Vera on 3F of a 4-storey block; s52/541 door
//      plaque reads "502". Built at 3F (y=5.80 m) with default plaque "302" (toggleable to "502").
//   2. Bathroom L/R (s53/219 & 275): Looking south through the open bathroom door, Vera kneels on
//      screen LEFT (east) and Jack sits on the closed toilet on screen RIGHT (west), with the
//      pink-water enamel basin between them, tub + frosted window across the far south wall, and
//      a foreground tiled washbasin ledge (east wall, s53/466 & 539) holding Vera's wet phone.
//   3. Walkway door orientation: s52/541 & loc-veras-apartment show the entry door on the east wall
//      opening onto a parallel N-S walkway (matches the narrow s3/29 block & world.js podium),
//      while s52/218, s78/88-1309 & 76-01/02 frame the door as a south-facing dead-end cap. Locked
//      to the narrow east-wall entry (V3/V4/V9 cover all walkway angles; noted on audit sheet).
//      CORRECTED 22 Dec 2026 (the user: "the door she goes in should be the end one", "its where jack leaves the
//      diary"): her own front door is the END door, the dead-end cap with the brown mat, as s78/88, s52/218 and 76-01/02
//      have it; the doors on the side wall are the neighbours'. This model still has the narrow east-wall entry: for a
//      shot at her door use sets/vera-apartment-night/walkway-end-door.jpg (and song-b40-home-end-door-6s.mp4), not V4/V9.
//   4. Umbrella stand: s4/33-34 & s79/91 place the pale-blue ceramic stand in the NW corner beside
//      the sideboard & curtain; 76-02 shows an empty grey cylinder beside the entry door.
//   5. Opposite view: s3/29 puts the E-W Chuo viaduct behind (north of) the block; s4/33 shows a
//      banded concrete apartment block & green streetlamp outside the north window. Both are staged
//      in extGrp (viaduct at z=-12 m, streetlamp at z=-6.8 m, opposite block at z=-18.5 m).
//
// LAYOUT (exact world.js 3F footprint: 4.40 x 6.40 m clear, H = 2.48 m, 28.16 m^2):
//   - North balcony:     x = -2.20..+2.20, z = -3.35..-2.50 (rusty rail, drying pole/laundry, AC)
//   - Main room:         x = -2.20..+2.20, z = -2.50..+1.85 (sliding rain glass N, sideboard/lamp/
//                        answerphone/photo/umbrella NW, daybed/sofa-bed & pale-oak wardrobe W,
//                        slatted chabudai & 2 mugs/zabuton center, CRT TV/armchair/cheval mirror E)
//   - Genkan entry:      x = +1.30..+2.20, z = +0.78..+1.85 (sunken slate tile, shoes, steel door E)
//   - SE tiled bathroom: x = +0.42..+2.20, z = +1.85..+3.90 (tub+window S, toilet+sink+sconce W,
//                        mirror+phone ledge E, pink-water basin center, hinged wood door N)
//   - SW kitchenette:    x = -2.20..+0.42, z = +2.35..+3.90 (washer, mini-fridge, stainless sink/hob,
//                        rice cooker, kettle, microwave, lit amber 3F south window w/ drapes)
//   - East 3F walkway:   x = +2.20..+3.45, z = -2.50..+3.90 (doormat/envelope, PS door, meter, high
//                        frosted window, fluorescent bulkheads, rusty railing, silver downspout)
//   - extGrp (hidden in world.js): full 4-storey concrete block (1F/2F/4F + roof), west black steel
//     switchback staircase, stacked east walkways & tin canopies, downspout, 3 parked bicycles,
//     wet street, utility poles & overhead wires, taller flanking 5F beige blocks, low NE houses,
//     elevated E-W Chuo viaduct + catenary trusses + lit 4-car train, opposite apartment block, rain.
//
// Jobs (window.GB.setShot): 'plan' (0), 'over' (0-3), 'views' (0-11), 'stills' (0-11), 'block' (0-10).

import * as THREE from 'three';

const Q = new URLSearchParams(
  (typeof location !== 'undefined' && location.search) ||
  (import.meta.url.includes('?') ? '?' + import.meta.url.split('?')[1] : ''),
);
const W = +(Q.get('w') || 1280), H = +(Q.get('h') || 720);

const renderer = new THREE.WebGLRenderer({ antialias: true, preserveDrawingBuffer: true });
renderer.setPixelRatio(1);
renderer.setSize(W, H);
renderer.shadowMap.enabled = true;
renderer.shadowMap.type = THREE.PCFShadowMap;
document.body.appendChild(renderer.domElement);

const scene = new THREE.Scene();
scene.background = new THREE.Color(0x16222c);
const cam = new THREE.PerspectiveCamera(44, W / H, 0.06, 180);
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
function cyl(rt, rb, h, x, y, z, m, { seg = 10, parent = scene, rx = 0, ry = 0, rz = 0, cast = false } = {}) {
  const o = new THREE.Mesh(new THREE.CylinderGeometry(rt, rb, h, seg), toMat(m));
  o.position.set(x, y, z); o.rotation.order = 'YXZ'; o.rotation.set(rx, ry, rz);
  o.castShadow = cast; o.receiveShadow = true; parent.add(o); return o;
}
function addWire(p0, p1, sag, color, parent) {
  const pts = [];
  const N = 12;
  for (let i = 0; i <= N; i++) {
    const t = i / N;
    const x = p0[0] + (p1[0] - p0[0]) * t;
    const y = p0[1] + (p1[1] - p0[1]) * t - Math.sin(t * Math.PI) * sag;
    const z = p0[2] + (p1[2] - p0[2]) * t;
    pts.push(new THREE.Vector3(x, y, z));
  }
  const ln = new THREE.Line(new THREE.BufferGeometry().setFromPoints(pts), new THREE.LineBasicMaterial({ color }));
  parent.add(ln);
  return ln;
}

// ---------------------------------------------------------------- dimensions & groups
const X0 = -2.20, X1 = 2.20, Z_N = -2.50, Z_BATH = 1.85, Z_S = 3.90, RH = 2.48, WT = 0.14;
const X_BATH = 0.42, X_WALK = 3.45, Z_BALC = -3.35;
const FH = 2.85; // floor-to-floor height for 1F-4F exterior (1F floor y = -5.80)

const coreGrp = new THREE.Group(); scene.add(coreGrp);
const northGrp = new THREE.Group(); scene.add(northGrp);
const southGrp = new THREE.Group(); scene.add(southGrp);
const westGrp = new THREE.Group(); scene.add(westGrp);
const eastGrp = new THREE.Group(); scene.add(eastGrp);
const roofGrp = new THREE.Group(); scene.add(roofGrp);
const extGrp = new THREE.Group(); scene.add(extGrp);
const castGrp = new THREE.Group(); scene.add(castGrp);
const trainGrp = new THREE.Group(); extGrp.add(trainGrp);
const rainGrp = new THREE.Group(); extGrp.add(rainGrp);
const groups = { coreGrp, northGrp, southGrp, westGrp, eastGrp, roofGrp, extGrp, castGrp, trainGrp, rainGrp };
scene.userData.groups = groups;

// ---------------------------------------------------------------- procedural textures (ASCII-only)
const woodFloorMat = new THREE.MeshLambertMaterial({
  map: tex(256, 256, (g, w, h) => {
    g.fillStyle = '#3e2d20'; g.fillRect(0, 0, w, h);
    for (let x = 0; x < w; x += 24) {
      g.fillStyle = `rgb(${54 + Math.floor(rnd() * 20)},${38 + Math.floor(rnd() * 14)},${26 + Math.floor(rnd() * 10)})`;
      g.fillRect(x, 0, 22, h);
      g.fillStyle = 'rgba(20,13,8,0.48)'; g.fillRect(x + 22, 0, 2, h);
      for (let i = 0; i < 6; i++) {
        g.fillStyle = 'rgba(255,220,180,0.035)';
        g.fillRect(x + 2 + rnd() * 16, rnd() * h, 1, 24 + rnd() * 60);
      }
    }
    g.fillStyle = 'rgba(18,12,8,0.32)';
    for (let y = 0; y < h; y += 64) {
      for (let x = 0; x < w; x += 48) g.fillRect(x + ((y / 64) % 2) * 24, y, 22, 2);
    }
  }, 3.6, 4.4),
});
const rugMat = new THREE.MeshLambertMaterial({
  map: tex(128, 128, (g, w, h) => {
    g.fillStyle = '#a49e8a'; g.fillRect(0, 0, w, h);
    for (let y = 0; y < h; y += 4) {
      g.fillStyle = y % 8 === 0 ? 'rgba(70,64,50,0.12)' : 'rgba(232,226,204,0.10)';
      g.fillRect(0, y, w, 2);
    }
    for (let x = 0; x < w; x += 6) {
      g.fillStyle = 'rgba(80,74,58,0.08)'; g.fillRect(x, 0, 2, h);
    }
    g.strokeStyle = 'rgba(92,84,66,0.32)'; g.lineWidth = 4; g.strokeRect(4, 4, w - 8, h - 8);
  }),
});
const wallMat = new THREE.MeshLambertMaterial({
  map: tex(256, 256, (g, w, h) => {
    g.fillStyle = '#8b826e'; g.fillRect(0, 0, w, h);
    for (let i = 0; i < 340; i++) {
      g.fillStyle = rnd() > 0.5 ? 'rgba(58,50,38,0.075)' : 'rgba(220,210,184,0.065)';
      g.fillRect(rnd() * w, rnd() * h, 4 + rnd() * 18, 4 + rnd() * 16);
    }
  }, 3, 1.5),
});
const bathPlasterMat = new THREE.MeshLambertMaterial({ color: 0xb0a994 });
const bathTileMat = new THREE.MeshLambertMaterial({
  map: tex(128, 128, (g, w, h) => {
    g.fillStyle = '#deded4'; g.fillRect(0, 0, w, h);
    for (let y = 0; y < h; y += 32) {
      for (let x = 0; x < w; x += 32) {
        const d = Math.floor(rnd() * 8) - 4;
        g.fillStyle = `rgb(${220 + d},${220 + d},${210 + d})`;
        g.fillRect(x + 1, y + 1, 30, 30);
      }
    }
    g.strokeStyle = '#7e827a'; g.lineWidth = 2;
    for (let i = 0; i <= w; i += 32) {
      g.beginPath(); g.moveTo(i, 0); g.lineTo(i, h); g.stroke();
      g.beginPath(); g.moveTo(0, i); g.lineTo(w, i); g.stroke();
    }
  }, 3.2, 2.8),
});
const bathFloorMat = new THREE.MeshLambertMaterial({
  map: tex(128, 128, (g, w, h) => {
    g.fillStyle = '#cbc6b4'; g.fillRect(0, 0, w, h);
    g.strokeStyle = '#76746a'; g.lineWidth = 2;
    for (let i = 0; i <= w; i += 16) {
      g.beginPath(); g.moveTo(i, 0); g.lineTo(i, h); g.stroke();
      g.beginPath(); g.moveTo(0, i); g.lineTo(w, i); g.stroke();
    }
  }, 3.0, 3.4),
});
const genkanMat = new THREE.MeshLambertMaterial({
  map: tex(128, 128, (g, w, h) => {
    g.fillStyle = '#363b3e'; g.fillRect(0, 0, w, h);
    for (let i = 0; i < 140; i++) {
      g.fillStyle = rnd() > 0.5 ? 'rgba(140,148,152,0.16)' : 'rgba(18,22,24,0.22)';
      g.fillRect(rnd() * w, rnd() * h, 2 + rnd() * 4, 2 + rnd() * 4);
    }
    g.strokeStyle = '#24282a'; g.lineWidth = 2;
    for (let i = 0; i <= w; i += 32) {
      g.beginPath(); g.moveTo(i, 0); g.lineTo(i, h); g.stroke();
      g.beginPath(); g.moveTo(0, i); g.lineTo(w, i); g.stroke();
    }
  }, 1.5, 1.8),
});
const concMat = new THREE.MeshLambertMaterial({
  map: tex(256, 256, (g, w, h) => {
    g.fillStyle = '#505a5e'; g.fillRect(0, 0, w, h);
    for (let i = 0; i < 320; i++) {
      g.fillStyle = rnd() > 0.5 ? 'rgba(20,26,30,0.20)' : 'rgba(136,148,152,0.10)';
      g.fillRect(rnd() * w, rnd() * h, 2 + rnd() * 6, 12 + rnd() * 52);
    }
    g.fillStyle = 'rgba(22,28,32,0.32)';
    for (let y = 0; y < h; y += 64) g.fillRect(0, y, w, 2);
  }, 2, 3),
});
const walkConcMat = new THREE.MeshLambertMaterial({
  map: tex(256, 256, (g, w, h) => {
    g.fillStyle = '#424c50'; g.fillRect(0, 0, w, h);
    for (let i = 0; i < 220; i++) {
      g.fillStyle = rnd() > 0.55 ? 'rgba(148,176,188,0.14)' : 'rgba(18,24,28,0.22)';
      g.fillRect(rnd() * w, rnd() * h, 8 + rnd() * 28, 12 + rnd() * 44);
    }
    g.strokeStyle = 'rgba(24,30,34,0.45)'; g.lineWidth = 2;
    for (let y = 0; y < h; y += 48) { g.beginPath(); g.moveTo(0, y); g.lineTo(w, y); g.stroke(); }
  }, 1, 3.2),
});
const beigeTileMat = new THREE.MeshLambertMaterial({
  map: tex(256, 256, (g, w, h) => {
    g.fillStyle = '#8e887a'; g.fillRect(0, 0, w, h);
    for (let y = 0; y < h; y += 16) {
      for (let x = 0; x < w; x += 32) {
        const d = Math.floor(rnd() * 14) - 7;
        g.fillStyle = `rgb(${142 + d},${136 + d},${122 + d})`;
        g.fillRect(x + ((y / 16) % 2) * 16 - 16, y, 31, 15);
      }
    }
    for (let i = 0; i < 160; i++) {
      g.fillStyle = 'rgba(24,26,28,0.12)';
      g.fillRect(rnd() * w, rnd() * h, 2 + rnd() * 5, 16 + rnd() * 50);
    }
  }, 2.5, 4),
});
const oppBlockMat = new THREE.MeshLambertMaterial({
  map: tex(256, 256, (g, w, h) => {
    g.fillStyle = '#84949c'; g.fillRect(0, 0, w, h);
    for (let fl = 0; fl < 5; fl++) {
      const y = fl * 52;
      g.fillStyle = '#b4c0c6'; g.fillRect(0, y + 26, w, 20); // white/grey balcony slab band (s4/33!)
      g.fillStyle = '#404e58'; g.fillRect(10, y + 4, w - 20, 22); // recessed balcony shadow
      for (let x = 18; x < w - 24; x += 48) {
        g.fillStyle = (fl === 2 && x === 66) ? '#9e9068' : '#28343d';
        g.fillRect(x, y + 6, 32, 18);
        g.strokeStyle = '#788890'; g.lineWidth = 1; g.strokeRect(x, y + 6, 32, 18);
      }
    }
    g.fillStyle = 'rgba(20,28,34,0.32)'; g.fillRect(88, 0, 10, h); // vertical stair core break
  }, 2, 1),
  emissive: 0x1e2830,
});
const roofTileMat = new THREE.MeshLambertMaterial({
  map: tex(128, 128, (g, w, h) => {
    g.fillStyle = '#2d373e'; g.fillRect(0, 0, w, h);
    g.strokeStyle = '#1b2226'; g.lineWidth = 2;
    for (let y = 0; y < h; y += 12) { g.beginPath(); g.moveTo(0, y); g.lineTo(w, y); g.stroke(); }
    for (let x = 0; x < w; x += 16) { g.beginPath(); g.moveTo(x, 0); g.lineTo(x, h); g.stroke(); }
  }, 2, 2),
});
const corrTinMat = new THREE.MeshLambertMaterial({
  map: tex(128, 64, (g, w, h) => {
    g.fillStyle = '#3b4448'; g.fillRect(0, 0, w, h);
    for (let x = 0; x < w; x += 6) {
      g.fillStyle = 'rgba(16,20,22,0.45)'; g.fillRect(x, 0, 2, h);
      g.fillStyle = 'rgba(160,178,186,0.16)'; g.fillRect(x + 2, 0, 2, h);
    }
  }, 4, 1),
  side: THREE.DoubleSide,
});
const roadMat = new THREE.MeshLambertMaterial({
  map: tex(256, 256, (g, w, h) => {
    g.fillStyle = '#18222a'; g.fillRect(0, 0, w, h);
    for (let i = 0; i < 420; i++) {
      g.fillStyle = rnd() > 0.5 ? 'rgba(92,120,136,0.10)' : 'rgba(8,12,16,0.22)';
      g.fillRect(rnd() * w, rnd() * h, 4 + rnd() * 24, 3 + rnd() * 14);
    }
    // Wet reflection puddles
    for (const [px, py, pw, ph] of [[42, 60, 88, 22], [140, 148, 92, 26], [30, 198, 70, 18]]) {
      g.fillStyle = 'rgba(104,138,158,0.22)';
      g.beginPath(); g.ellipse(px + pw / 2, py + ph / 2, pw / 2, ph / 2, 0, 0, Math.PI * 2); g.fill();
    }
  }, 4, 2),
});
const curtainBeige = new THREE.MeshLambertMaterial({
  map: tex(128, 256, (g, w, h) => {
    g.fillStyle = '#8b7e62'; g.fillRect(0, 0, w, h);
    for (let x = 0; x < w; x += 10) {
      g.fillStyle = 'rgba(38,32,20,0.34)'; g.fillRect(x, 0, 4, h);
      g.fillStyle = 'rgba(214,200,166,0.18)'; g.fillRect(x + 5, 0, 3, h);
    }
  }, 1.5, 1),
});
const curtainSheer = new THREE.MeshLambertMaterial({ color: 0xd8dcd6, transparent: true, opacity: 0.42, side: THREE.DoubleSide });
const rainGlass = new THREE.MeshLambertMaterial({
  map: tex(128, 128, (g, w, h) => {
    g.fillStyle = 'rgba(106,136,154,0.34)'; g.fillRect(0, 0, w, h);
    g.fillStyle = 'rgba(216,236,248,0.36)';
    for (let i = 0; i < 180; i++) g.fillRect(rnd() * w, rnd() * h, 1.4, 3 + rnd() * 9);
  }),
  transparent: true, opacity: 0.48, side: THREE.DoubleSide,
});
const frostGlass = new THREE.MeshLambertMaterial({ color: 0x6f8794, transparent: true, opacity: 0.80, side: THREE.DoubleSide });
const mirrorMat = new THREE.MeshBasicMaterial({
  map: tex(128, 256, (g, w, h) => {
    const gr = g.createLinearGradient(0, 0, w, h);
    gr.addColorStop(0, '#5a6b74'); gr.addColorStop(0.5, '#8fa2aa'); gr.addColorStop(1, '#4c5b64');
    g.fillStyle = gr; g.fillRect(0, 0, w, h);
    g.fillStyle = 'rgba(230,242,248,0.16)';
    g.beginPath(); g.moveTo(16, 0); g.lineTo(52, 0); g.lineTo(14, h); g.lineTo(0, h); g.closePath(); g.fill();
  }),
});
const oakMat = new THREE.MeshLambertMaterial({
  map: tex(128, 256, (g, w, h) => {
    g.fillStyle = '#9c8c72'; g.fillRect(0, 0, w, h);
    for (let x = 0; x < w; x += 6) {
      g.fillStyle = rnd() > 0.5 ? 'rgba(110,92,68,0.16)' : 'rgba(220,206,178,0.12)';
      g.fillRect(x, 0, 3, h);
    }
    g.fillStyle = 'rgba(42,34,24,0.45)'; g.fillRect(w / 2 - 1, 0, 2, h);
  }),
});
const quiltMat = new THREE.MeshLambertMaterial({
  map: tex(128, 128, (g, w, h) => {
    g.fillStyle = '#8e8a7e'; g.fillRect(0, 0, w, h);
    g.strokeStyle = 'rgba(54,50,44,0.28)'; g.lineWidth = 1.5;
    for (let i = -h; i < w + h; i += 20) {
      g.beginPath(); g.moveTo(i, 0); g.lineTo(i + h, h); g.stroke();
      g.beginPath(); g.moveTo(i, h); g.lineTo(i + h, 0); g.stroke();
    }
  }, 2.5, 4),
});
const louverMat = new THREE.MeshLambertMaterial({
  map: tex(128, 128, (g, w, h) => {
    g.fillStyle = '#4e2c18'; g.fillRect(0, 0, w, h);
    for (let y = 0; y < h; y += 6) { g.fillStyle = '#2a1509'; g.fillRect(0, y, w, 2); }
    g.fillStyle = '#381e0e'; g.fillRect(w / 2 - 2, 0, 4, h);
  }, 2, 2),
});
const photoMat = new THREE.MeshLambertMaterial({
  map: tex(96, 72, (g, w, h) => {
    g.fillStyle = '#a89070'; g.fillRect(0, 0, w, h);
    g.fillStyle = '#3b4a54'; g.fillRect(0, 0, w, 22);
    g.fillStyle = '#d4b47c'; g.fillRect(26, 4, 44, 16); // Kaneko noodle sign (s4/623)
    g.fillStyle = '#2c241c'; g.fillRect(34, 8, 18, 8);
    // Father (center), Mara (4, left pink), Vera (9, right beige)
    g.fillStyle = '#4e5256'; g.fillRect(38, 36, 20, 32);
    g.fillStyle = '#e0be96'; g.beginPath(); g.arc(48, 28, 7, 0, Math.PI * 2); g.fill();
    g.fillStyle = '#d89ca4'; g.fillRect(22, 48, 14, 20);
    g.fillStyle = '#e6c8a4'; g.beginPath(); g.arc(29, 43, 5, 0, Math.PI * 2); g.fill();
    g.fillStyle = '#c4b08e'; g.fillRect(60, 42, 16, 18);
    g.fillStyle = '#242c3c'; g.fillRect(60, 58, 16, 10);
    g.fillStyle = '#e4c49e'; g.beginPath(); g.arc(68, 35, 6, 0, Math.PI * 2); g.fill();
    g.strokeStyle = '#d8dce0'; g.lineWidth = 4; g.strokeRect(2, 2, w - 4, h - 4);
  }),
});
const tokyoBoxMat = new THREE.MeshLambertMaterial({
  map: tex(128, 48, (g, w, h) => {
    g.fillStyle = '#9a7a4e'; g.fillRect(0, 0, w, h);
    g.fillStyle = 'rgba(40,30,18,0.18)'; g.fillRect(0, 0, w, 6);
    g.fillStyle = '#181410'; g.font = 'bold 26px sans-serif'; g.textAlign = 'center'; g.textBaseline = 'middle';
    g.fillText('TOKYO', w / 2, h / 2 + 2);
  }),
});
const ansMachineMat = new THREE.MeshLambertMaterial({
  map: tex(128, 96, (g, w, h) => {
    g.fillStyle = '#b4aa94'; g.fillRect(0, 0, w, h); // beige MC-60 (s76/1698)
    g.fillStyle = '#222628'; g.fillRect(14, 26, 100, 32); // cassette window
    g.strokeStyle = '#6e7274'; g.lineWidth = 2;
    g.beginPath(); g.arc(46, 42, 9, 0, Math.PI * 2); g.stroke();
    g.beginPath(); g.arc(82, 42, 9, 0, Math.PI * 2); g.stroke();
    g.fillStyle = '#8e8674';
    for (let i = 0; i < 4; i++) {
      g.fillRect(14 + i * 26, 64, 22, 22);
      g.strokeStyle = '#3a362e'; g.strokeRect(14 + i * 26, 64, 22, 22);
    }
    g.fillStyle = '#3c3830';
    for (let y = 6; y < 22; y += 4) for (let x = 20; x < 108; x += 6) g.fillRect(x, y, 2, 2);
  }),
});
const notebookMat = new THREE.MeshLambertMaterial({
  map: tex(128, 96, (g, w, h) => {
    g.fillStyle = '#eae4d4'; g.fillRect(0, 0, w, h);
    g.fillStyle = '#70685c'; g.fillRect(w / 2 - 1, 0, 2, h);
    g.strokeStyle = 'rgba(72,96,128,0.28)'; g.lineWidth = 1;
    for (let y = 12; y < h - 8; y += 8) { g.beginPath(); g.moveTo(6, y); g.lineTo(w - 6, y); g.stroke(); }
    g.fillStyle = '#2a3038';
    for (let y = 16; y < h - 14; y += 8) {
      g.fillRect(10, y, 36 + rnd() * 14, 1.5);
      g.fillRect(72, y, 32 + rnd() * 16, 1.5);
    }
  }),
});
const envelopeMat = new THREE.MeshLambertMaterial({
  map: tex(96, 128, (g, w, h) => {
    g.fillStyle = '#c8aa7c'; g.fillRect(0, 0, w, h);
    g.strokeStyle = '#8c724c'; g.lineWidth = 3;
    g.beginPath(); g.moveTo(4, 4); g.lineTo(w / 2, 34); g.lineTo(w - 4, 4); g.stroke();
    g.fillStyle = '#7a5e3c';
    g.beginPath(); g.arc(w / 2, 30, 5, 0, Math.PI * 2); g.fill();
    g.beginPath(); g.arc(w / 2, 48, 5, 0, Math.PI * 2); g.fill();
    g.strokeStyle = '#5a442a'; g.lineWidth = 2;
    g.beginPath(); g.moveTo(w / 2, 30); g.lineTo(w / 2, 48); g.stroke();
  }),
});
function makeTV(mode) {
  return new THREE.MeshBasicMaterial({
    map: tex(192, 144, (g, w, h) => {
      g.fillStyle = mode === 'off' ? '#121618' : '#8aa2b0'; g.fillRect(0, 0, w, h);
      if (mode === 'off') return;
      if (mode === 'static') {
        for (let i = 0; i < 1800; i++) {
          const v = 70 + Math.floor(rnd() * 140);
          g.fillStyle = `rgb(${v},${v + 4},${v + 8})`; g.fillRect(rnd() * w, rnd() * h, 3, 2);
        }
        return;
      }
      if (mode === 'weather') {
        g.fillStyle = '#708ea0'; g.fillRect(0, 0, w, h);
        g.fillStyle = '#9eb6c2'; g.fillRect(92, 18, 86, 108);
        g.fillStyle = '#4b6656';
        g.beginPath(); g.moveTo(154, 30); g.lineTo(166, 48); g.lineTo(148, 72);
        g.lineTo(126, 94); g.lineTo(106, 108); g.lineTo(102, 98); g.lineTo(122, 82); g.lineTo(140, 58);
        g.closePath(); g.fill();
        g.fillStyle = '#2c3d4a'; g.fillRect(28, 74, 48, 66);
        g.fillStyle = '#94a8b4'; g.beginPath(); g.arc(52, 54, 14, 0, Math.PI * 2); g.fill();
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
function makePlaque(num) {
  return new THREE.MeshLambertMaterial({
    map: tex(64, 32, (g, w, h) => {
      g.fillStyle = '#b4b8b4'; g.fillRect(0, 0, w, h);
      g.strokeStyle = '#42484c'; g.lineWidth = 2; g.strokeRect(1, 1, w - 2, h - 2);
      g.fillStyle = '#1a1e20'; g.font = 'bold 20px monospace'; g.textAlign = 'center'; g.textBaseline = 'middle';
      g.fillText(num, w / 2, h / 2 + 1);
    }),
  });
}
const plaqueMats = { '302': makePlaque('302'), '502': makePlaque('502') };
const litWin3FMat = glow(0xffb452);

// ---------------------------------------------------------------- FLOORS & STRUCTURE (3F)
// Main wood floor (with cutout for sunken genkan tile x=1.32..2.20, z=0.78..1.85)
plane(X1 - X0, 0.78 - Z_N, woodFloorMat, 0, 0, (Z_N + 0.78) / 2, -Math.PI / 2, 0, coreGrp);
plane(1.32 - X0, Z_BATH - 0.78, woodFloorMat, (X0 + 1.32) / 2, 0, (0.78 + Z_BATH) / 2, -Math.PI / 2, 0, coreGrp);
// Sunken genkan vestibule + wood kamachi lip
plane(X1 - 1.32, Z_BATH - 0.78, genkanMat, (1.32 + X1) / 2, -0.036, (0.78 + Z_BATH) / 2, -Math.PI / 2, 0, coreGrp);
slab(1.28, 1.34, -0.04, 0.008, 0.78, Z_BATH, 0x523822, { parent: coreGrp });
slab(1.32, X1, -0.04, 0.008, 0.74, 0.80, 0x523822, { parent: coreGrp });
// SW kitchenette floor (same warm wood planks)
plane(X_BATH - X0, Z_S - Z_BATH, woodFloorMat, (X0 + X_BATH) / 2, 0, (Z_BATH + Z_S) / 2, -Math.PI / 2, 0, coreGrp);
// SE bathroom small cream grid tile floor + low threshold curb
plane(X1 - X_BATH, Z_S - Z_BATH, bathFloorMat, (X_BATH + X1) / 2, 0.005, (Z_BATH + Z_S) / 2, -Math.PI / 2, 0, coreGrp);
slab(X0 - WT, X1 + WT, -0.10, -0.042, Z_N - WT, Z_S + WT, 0x2c3234, { parent: coreGrp });

// North wall (z = -2.50): wide double sliding aluminium glass balcony door x = -1.24..+1.24
const ALUM = 0x9aa29c;
slab(X0 - WT, -1.24, 0, RH, Z_N - WT, Z_N, wallMat, { parent: northGrp });
slab(1.24, X1 + WT, 0, RH, Z_N - WT, Z_N, wallMat, { parent: northGrp });
slab(-1.24, 1.24, 2.34, RH, Z_N - WT, Z_N, wallMat, { parent: northGrp });
for (const x of [-1.23, 0.0, 1.23]) box(0.055, 2.34, 0.06, x, 1.17, Z_N - 0.04, ALUM, { parent: northGrp });
for (const y of [0.03, 1.16, 2.32]) box(2.50, 0.055, 0.06, 0, y, Z_N - 0.04, ALUM, { parent: northGrp });
box(0.025, 0.09, 0.03, -0.035, 1.12, Z_N + 0.01, 0x767c78, { parent: northGrp }); // crescent latch
plane(2.40, 1.09, frostGlass, 0, 0.59, Z_N - 0.04, 0, 0, northGrp);
plane(2.40, 1.12, rainGlass, 0, 1.74, Z_N - 0.04, 0, 0, northGrp);
// Curtain track + sheer white lace + pleated beige drapes (s4/33)
box(3.04, 0.03, 0.05, 0, 2.38, Z_N + 0.06, ALUM, { parent: northGrp });
box(0.54, 2.38, 0.06, -1.20, 1.19, Z_N + 0.07, curtainBeige, { parent: northGrp });
box(0.54, 2.38, 0.06, 1.20, 1.19, Z_N + 0.07, curtainBeige, { parent: northGrp });
plane(0.46, 2.34, curtainSheer, -0.78, 1.19, Z_N + 0.035, 0, 0, northGrp);
plane(0.46, 2.34, curtainSheer, 0.78, 1.19, Z_N + 0.035, 0, 0, northGrp);
// Exterior concrete coat on north wall
plane(0.96 + WT, RH, concMat, (X0 - WT - 1.24) / 2, RH / 2, Z_N - WT - 0.005, 0, Math.PI, northGrp);
plane(0.96 + WT, RH, concMat, (1.24 + X1 + WT) / 2, RH / 2, Z_N - WT - 0.005, 0, Math.PI, northGrp);
// Skirting boards
slab(X0, -1.24, 0, 0.07, Z_N, Z_N + 0.015, 0x3b2a1c, { parent: northGrp });
slab(1.24, X1, 0, 0.07, Z_N, Z_N + 0.015, 0x3b2a1c, { parent: northGrp });

// West wall (x = -2.20)
slab(X0 - WT, X0, 0, RH, Z_N, Z_S, wallMat, { parent: westGrp });
plane(Z_S - Z_N, RH, concMat, X0 - WT - 0.005, RH / 2, (Z_N + Z_S) / 2, 0, -Math.PI / 2, westGrp);
slab(X0, X0 + 0.015, 0, 0.07, Z_N, Z_S, 0x3b2a1c, { parent: westGrp });

// East wall (x = +2.20): front entrance door opening z = +0.86..+1.74 + high frosted corridor window z = +2.84..+3.52
slab(X1, X1 + WT, 0, RH, Z_N, 0.86, wallMat, { parent: eastGrp });
slab(X1, X1 + WT, 0, RH, 1.74, 2.84, wallMat, { parent: eastGrp });
slab(X1, X1 + WT, 0, RH, 3.52, Z_S, wallMat, { parent: eastGrp });
slab(X1, X1 + WT, 2.02, RH, 0.86, 1.74, wallMat, { parent: eastGrp });
slab(X1, X1 + WT, 0, 1.48, 2.84, 3.52, wallMat, { parent: eastGrp });
slab(X1, X1 + WT, 2.18, RH, 2.84, 3.52, wallMat, { parent: eastGrp });
// Exterior concrete liner on east wall (walkway side)
plane(0.86 - Z_N, RH, concMat, X1 + WT + 0.005, RH / 2, (Z_N + 0.86) / 2, 0, Math.PI / 2, eastGrp);
plane(Z_S - 1.74, RH, concMat, X1 + WT + 0.005, RH / 2, (1.74 + Z_S) / 2, 0, Math.PI / 2, eastGrp);
// High frosted corridor window into bathroom/walkway (visible in s78/88!)
box(0.05, 0.70, 0.04, X1 + 0.09, 1.83, 2.86, ALUM, { parent: eastGrp });
box(0.05, 0.70, 0.04, X1 + 0.09, 1.83, 3.50, ALUM, { parent: eastGrp });
box(0.05, 0.04, 0.68, X1 + 0.09, 1.50, 3.18, ALUM, { parent: eastGrp });
box(0.05, 0.04, 0.68, X1 + 0.09, 2.16, 3.18, ALUM, { parent: eastGrp });
plane(0.62, 0.64, frostGlass, X1 + 0.10, 1.83, 3.18, 0, Math.PI / 2, eastGrp);
// Bathroom east tiled wall liner (y=0..1.82) + beige plaster above (y=1.82..2.48)
plane(Z_S - Z_BATH, 1.82, bathTileMat, X1 - 0.008, 0.91, (Z_BATH + Z_S) / 2, 0, -Math.PI / 2, eastGrp);
plane(Z_S - Z_BATH, RH - 1.82, bathPlasterMat, X1 - 0.008, 1.82 + (RH - 1.82) / 2, (Z_BATH + Z_S) / 2, 0, -Math.PI / 2, eastGrp);
// Twin interior wall light switch + intercom handset beside entry door (s52/218, s76/82, s78/1309)
box(0.018, 0.12, 0.08, X1 - 0.01, 1.24, 0.66, 0xd4d0c2, { parent: eastGrp });
box(0.04, 0.18, 0.11, X1 - 0.02, 1.48, 0.66, 0xc8c4b4, { parent: eastGrp });
// Wall-mounted AC indoor split unit high on east wall (south of TV so V1 master matches s4/33)
box(0.20, 0.24, 0.78, X1 - 0.10, 2.02, -0.38, 0xc6c4b8, { parent: eastGrp });
box(0.03, 0.04, 0.68, X1 - 0.20, 1.94, -0.38, 0x3a3e40, { parent: eastGrp });
slab(X1 - 0.015, X1, 0, 0.07, Z_N, 0.86, 0x3b2a1c, { parent: eastGrp });
// Steel door frame
slab(X1 - 0.02, X1 + WT + 0.01, -0.04, 2.02, 0.83, 0.87, 0x323a40, { parent: eastGrp });
slab(X1 - 0.02, X1 + WT + 0.01, -0.04, 2.02, 1.73, 1.77, 0x323a40, { parent: eastGrp });
slab(X1 - 0.02, X1 + WT + 0.01, 1.99, 2.04, 0.83, 1.77, 0x323a40, { parent: eastGrp });
// Grey steel entrance door (pivots INWARD at z = 0.86 via negative ry!)
const entryPivot = new THREE.Group(); entryPivot.position.set(X1 + 0.02, 0, 0.86); eastGrp.add(entryPivot);
box(0.05, 2.00, 0.88, 0, 1.00, 0.44, 0x525c62, { cast: true, parent: entryPivot });
box(0.012, 0.72, 0.62, 0.028, 1.42, 0.44, 0x485258, { parent: entryPivot }); // upper recessed panel
box(0.012, 0.72, 0.62, 0.028, 0.54, 0.44, 0x485258, { parent: entryPivot }); // lower recessed panel
cyl(0.026, 0.026, 0.09, -0.045, 0.96, 0.78, 0xbec2c6, { rz: Math.PI / 2, parent: entryPivot }); // inner knob
cyl(0.026, 0.026, 0.09, 0.045, 0.96, 0.78, 0xbec2c6, { rz: Math.PI / 2, parent: entryPivot }); // outer knob
cyl(0.016, 0.016, 0.04, 0.035, 1.12, 0.78, 0x9aa0a4, { rz: Math.PI / 2, parent: entryPivot }); // deadbolt
cyl(0.010, 0.010, 0.06, 0.0, 1.54, 0.44, 0x222628, { rz: Math.PI / 2, parent: entryPivot }); // peephole
box(0.02, 0.065, 0.26, 0.03, 0.54, 0.44, 0x8a9094, { parent: entryPivot }); // mail slot
box(0.04, 0.05, 0.22, -0.03, 1.92, 0.22, 0x2a3034, { parent: entryPivot }); // hydraulic door closer
const plaqueMesh = plane(0.15, 0.075, plaqueMats['302'], 0.034, 1.66, 0.44, 0, Math.PI / 2, entryPivot);
// Thin warm amber light crack around closed door at night (s76/82!)
const doorGlowGrp = new THREE.Group(); eastGrp.add(doorGlowGrp);
box(0.014, 2.02, 0.022, X1 - 0.01, 1.00, 1.735, glow(0xffb45c), { parent: doorGlowGrp });
box(0.014, 0.022, 0.88, X1 - 0.01, 0.005, 1.30, glow(0xffb45c), { parent: doorGlowGrp });

// South wall (z = +3.90): lit 3F window SW (x=-1.16..-0.04, s3/29 & 31) + frosted bath window SE (x=0.92..1.68, s53/219)
slab(X0 - WT, -1.16, 0, RH, Z_S, Z_S + WT, concMat, { parent: southGrp });
slab(-0.04, 0.92, 0, RH, Z_S, Z_S + WT, concMat, { parent: southGrp });
slab(1.68, X1 + WT, 0, RH, Z_S, Z_S + WT, concMat, { parent: southGrp });
slab(-1.16, -0.04, 0, 1.08, Z_S, Z_S + WT, concMat, { parent: southGrp });
slab(-1.16, -0.04, 2.18, RH, Z_S, Z_S + WT, concMat, { parent: southGrp });
slab(0.92, 1.68, 0, 1.16, Z_S, Z_S + WT, concMat, { parent: southGrp });
slab(0.92, 1.68, 2.36, RH, Z_S, Z_S + WT, concMat, { parent: southGrp });
// SW kitchen/3F south window frame, parted curtains, exterior rain hood & warm amber glow (s3/29 & s3/31!)
for (const x of [-1.15, -0.60, -0.05]) box(0.045, 1.10, 0.06, x, 1.63, Z_S + 0.06, ALUM, { parent: southGrp });
for (const y of [1.09, 2.17]) box(1.14, 0.045, 0.06, -0.60, y, Z_S + 0.06, ALUM, { parent: southGrp });
box(1.36, 0.08, 0.24, -0.60, 2.24, Z_S + WT + 0.11, 0x3b4448, { parent: southGrp }); // concrete lintel brow hood
const southLitWin = plane(1.06, 1.04, litWin3FMat, -0.60, 1.63, Z_S + 0.08, 0, 0, southGrp);
plane(1.06, 1.04, glow(0xd89c4e), -0.60, 1.63, Z_S + 0.04, 0, Math.PI, southGrp);
box(0.24, 1.16, 0.04, -1.04, 1.64, Z_S - 0.03, curtainBeige, { parent: southGrp });
box(0.24, 1.16, 0.04, -0.16, 1.64, Z_S - 0.03, curtainBeige, { parent: southGrp });
// Inner kitchenette wall finish (south)
plane(X_BATH - X0, 1.08, wallMat, (X0 + X_BATH) / 2, 0.54, Z_S - 0.008, 0, Math.PI, southGrp);
plane(1.04, RH - 1.08, wallMat, -1.68, 1.78, Z_S - 0.008, 0, Math.PI, southGrp);
// SE frosted bathroom window + upper transom (s53/219!)
for (const x of [0.93, 1.67]) box(0.045, 1.20, 0.06, x, 1.76, Z_S + 0.05, 0xb8beb8, { parent: southGrp });
for (const y of [1.17, 2.08, 2.35]) box(0.78, 0.045, 0.06, 1.30, y, Z_S + 0.05, 0xb8beb8, { parent: southGrp });
plane(0.70, 0.88, frostGlass, 1.30, 1.62, Z_S + 0.05, 0, Math.PI, southGrp);
plane(0.70, 0.24, frostGlass, 1.30, 2.21, Z_S + 0.05, 0, Math.PI, southGrp);
plane(0.70, 1.12, frostGlass, 1.30, 1.74, Z_S + 0.09, 0, 0, southGrp);
box(0.96, 0.07, 0.18, 1.30, 2.40, Z_S + WT + 0.08, 0x3b4448, { parent: southGrp });
// Bathroom south tiled wall liner (y=0..1.82 around window) + plaster above
plane(0.50, 1.82, bathTileMat, 0.67, 0.91, Z_S - 0.008, 0, Math.PI, southGrp);
plane(0.52, 1.82, bathTileMat, 1.94, 0.91, Z_S - 0.008, 0, Math.PI, southGrp);
plane(0.78, 1.16, bathTileMat, 1.30, 0.58, Z_S - 0.008, 0, Math.PI, southGrp);
plane(0.50, RH - 1.82, bathPlasterMat, 0.67, 2.15, Z_S - 0.008, 0, Math.PI, southGrp);
plane(0.52, RH - 1.82, bathPlasterMat, 1.94, 2.15, Z_S - 0.008, 0, Math.PI, southGrp);

// Interior bathroom partition walls (west x = +0.42, north z = +1.85 w/ hinged wood door)
slab(X_BATH - 0.06, X_BATH + 0.04, 0, RH, Z_BATH, Z_S, wallMat, { parent: coreGrp });
plane(Z_S - Z_BATH, 1.82, bathTileMat, X_BATH + 0.045, 0.91, (Z_BATH + Z_S) / 2, 0, Math.PI / 2, coreGrp);
plane(Z_S - Z_BATH, RH - 1.82, bathPlasterMat, X_BATH + 0.045, 2.15, (Z_BATH + Z_S) / 2, 0, Math.PI / 2, coreGrp);
slab(X_BATH - 0.06, 0.92, 0, RH, Z_BATH - 0.05, Z_BATH + 0.05, wallMat, { parent: coreGrp });
slab(1.66, X1, 0, RH, Z_BATH - 0.05, Z_BATH + 0.05, wallMat, { parent: coreGrp });
slab(0.92, 1.66, 2.02, RH, Z_BATH - 0.05, Z_BATH + 0.05, wallMat, { parent: coreGrp });
// Bath door jambs (metal strike plate/latch on east = +1.66, screen LEFT looking south, s53/219!)
box(0.04, 2.02, 0.13, 0.92, 1.01, Z_BATH, 0x3b2c20, { parent: coreGrp });
box(0.04, 2.02, 0.13, 1.66, 1.01, Z_BATH, 0x3b2c20, { parent: coreGrp });
box(0.02, 0.14, 0.04, 1.63, 0.98, Z_BATH + 0.02, 0x9aa0a4, { parent: coreGrp }); // latch plate
box(0.76, 0.04, 0.13, 1.29, 2.02, Z_BATH, 0x3b2c20, { parent: coreGrp });
// Hinged dark-wood bathroom door (pivots outward north via positive ry at x=0.94, z=Z_BATH-0.02!)
const bathDoorPivot = new THREE.Group(); bathDoorPivot.position.set(0.94, 0, Z_BATH - 0.02); coreGrp.add(bathDoorPivot);
box(0.70, 1.98, 0.04, 0.35, 0.99, 0, 0x423020, { parent: bathDoorPivot });
cyl(0.014, 0.014, 0.09, 0.62, 0.98, 0.04, 0xa8aeb2, { rx: Math.PI / 2, parent: bathDoorPivot });
box(0.10, 0.025, 0.025, 0.58, 0.98, 0.055, 0xa8aeb2, { parent: bathDoorPivot }); // lever handle
// Inner bath north tiled liner
plane(0.50, 1.82, bathTileMat, 0.67, 0.91, Z_BATH + 0.055, 0, 0, coreGrp);
plane(0.54, 1.82, bathTileMat, 1.93, 0.91, Z_BATH + 0.055, 0, 0, coreGrp);
// Subtle kitchenette wall nib stub on west edge separating wardrobe & fridge/washer cleanly
slab(X0, -1.52, 0, RH, 2.28, 2.38, wallMat, { parent: westGrp });

// ---------------------------------------------------------------- MAIN ROOM FURNITURE
// 1. Louvered walnut sideboard (NW corner, screen LEFT facing N, s4/33)
const sbGrp = new THREE.Group(); sbGrp.position.set(-1.92, 0, -1.78); coreGrp.add(sbGrp);
box(0.48, 0.72, 0.98, 0, 0.50, 0, 0x522e18, { cast: true, parent: sbGrp });
box(0.50, 0.03, 1.00, 0, 0.87, 0, 0x5c361e, { parent: sbGrp });
plane(0.90, 0.56, louverMat, 0.244, 0.52, 0, 0, Math.PI / 2, sbGrp);
for (const [lx, lz] of [[-0.18, -0.42], [0.18, -0.42], [-0.18, 0.42], [0.18, 0.42]]) {
  cyl(0.018, 0.012, 0.14, lx, 0.07, lz, 0x3a2010, { parent: sbGrp });
}
// Tapered-shade tripod table lamp (s4/33, s65/487, s65/490)
cyl(0.06, 0.07, 0.04, 0.0, 0.905, -0.32, 0x5c341c, { seg: 12, parent: sbGrp });
for (let i = 0; i < 3; i++) {
  const a = (i / 3) * Math.PI * 2;
  cyl(0.010, 0.014, 0.24, Math.cos(a) * 0.035, 1.03, -0.32 + Math.sin(a) * 0.035, 0x5c341c, {
    rz: Math.cos(a) * 0.16, rx: -Math.sin(a) * 0.16, parent: sbGrp,
  });
}
const lampShade = cyl(0.11, 0.20, 0.24, 0, 1.25, -0.32, glow(0xd8823c), { seg: 16, parent: sbGrp });
// Vintage black cassette deck + beige MC-60 microcassette answering machine (s76/1698!)
box(0.28, 0.12, 0.34, 0.02, 0.945, -0.02, 0x1c1e20, { parent: sbGrp });
box(0.20, 0.065, 0.24, 0.04, 1.038, -0.02, ansMachineMat, { rz: -0.08, parent: sbGrp });
const ansLed = box(0.018, 0.018, 0.018, 0.14, 1.052, 0.04, glow(0xff2e24), { parent: sbGrp }); // blinking red LED!
// Silver-framed faded family photograph (Daniel + Vera 9 + Mara 4 under noodle sign, s4/623)
box(0.028, 0.17, 0.22, 0.06, 0.97, 0.30, 0xc0c4c8, { ry: -0.36, parent: sbGrp });
plane(0.20, 0.15, photoMat, 0.078, 0.97, 0.30, 0, Math.PI / 2 - 0.36, sbGrp);
// Small brass key dish (s65/490)
cyl(0.055, 0.042, 0.018, 0.14, 0.894, -0.18, 0x9c8244, { seg: 12, parent: sbGrp });
// Black clutch bag + steel Zippo lighter (s65-dress)
const clutchSbGrp = new THREE.Group(); clutchSbGrp.position.set(0.08, 0.94, 0.14); sbGrp.add(clutchSbGrp);
box(0.08, 0.11, 0.20, 0, 0, 0, 0x141618, { ry: 0.2, parent: clutchSbGrp });
box(0.018, 0.055, 0.036, 0.06, -0.025, -0.08, 0xc8ccd0, { ry: 0.4, parent: clutchSbGrp }); // Zippo lighter
clutchSbGrp.visible = false;

// 2. White/pale-grey ceramic umbrella stand + bone-dry pale-blue umbrella (NW corner, exact s4/33-34!)
cyl(0.095, 0.095, 0.44, -1.52, 0.22, -2.18, 0xb6b8ac, { seg: 14, parent: coreGrp });
cyl(0.082, 0.082, 0.02, -1.52, 0.435, -2.18, 0x3a3e3c, { seg: 12, parent: coreGrp });
const standUmb = new THREE.Group(); standUmb.position.set(-1.52, 0.44, -2.18); coreGrp.add(standUmb);
cyl(0.062, 0.032, 0.44, 0, 0.10, 0, 0x8cc8dc, { seg: 8, parent: standUmb });
cyl(0.012, 0.012, 0.24, 0.02, 0.42, 0.01, 0x6b3e1e, { seg: 6, rz: -0.18, parent: standUmb });
const hook = new THREE.Mesh(new THREE.TorusGeometry(0.042, 0.011, 6, 12, Math.PI), mat(0x6b3e1e));
hook.position.set(0.082, 0.525, 0.01); hook.rotation.z = -0.18; standUmb.add(hook);

// 3. Small walnut tabletop makeup mirror + perfume + tissue box by N window (s65/489, toggleable)
const makeupGrp = new THREE.Group(); makeupGrp.position.set(-1.12, 0, -2.26); coreGrp.add(makeupGrp);
box(0.54, 0.03, 0.30, 0, 0.72, 0, 0x56341c, { parent: makeupGrp });
for (const [lx, lz] of [[-0.23, -0.11], [0.23, -0.11], [-0.23, 0.11], [0.23, 0.11]]) {
  cyl(0.012, 0.010, 0.72, lx, 0.36, lz, 0x422614, { parent: makeupGrp });
}
box(0.32, 0.42, 0.025, 0, 0.94, -0.02, 0x4a2c16, { rx: -0.14, parent: makeupGrp });
plane(0.28, 0.38, mirrorMat, 0, 0.94, -0.004, -0.14, 0, makeupGrp);
box(0.09, 0.08, 0.09, 0.19, 0.775, 0.02, 0xd8d4c8, { parent: makeupGrp }); // tissue box
cyl(0.018, 0.020, 0.075, -0.18, 0.772, 0.02, 0xd8b468, { seg: 8, parent: makeupGrp }); // perfume
makeupGrp.visible = false;

// 4. Convertible quilted grey-taupe sofa-bed along west wall (single 1K studio room — NO separate bedroom!)
// Folded sofa (0.86 m deep: x -2.16..-1.30) in daytime/s4; pulled-out bed (1.24 m deep: x -2.16..-0.92) in s36/208, s65/487, s76/82.
const bedGrp = new THREE.Group(); bedGrp.position.set(-2.16, 0, -0.06); coreGrp.add(bedGrp); // anchored to west wall x=-2.16
box(0.84, 0.13, 1.96, 0.42, 0.22, 0, 0x7a5632, { parent: bedGrp }); // fixed warm-oak rear frame
for (const [lx, lz] of [[0.06, -0.90], [0.76, -0.90], [0.06, 0.90], [0.76, 0.90]]) {
  cyl(0.022, 0.015, 0.16, lx, 0.08, lz, 0x5c3e22, { parent: bedGrp });
}
box(0.84, 0.20, 1.92, 0.42, 0.385, 0, quiltMat, { cast: true, parent: bedGrp }); // rear quilted base mattress
const bedBack = box(0.16, 0.46, 1.88, 0.10, 0.68, 0, 0x868276, { rz: -0.10, cast: true, parent: bedGrp }); // tufted backrest / low headboard
// Vertical tufting seam ribs on backrest
for (const bz of [-0.62, 0, 0.62]) box(0.018, 0.40, 0.014, 0.185, 0.68, bz, 0x69655b, { rz: -0.10, parent: bedGrp });
// Folded-sofa dressing (two upright cushions + neatly folded throw on south end)
const sofaDressGrp = new THREE.Group(); bedGrp.add(sofaDressGrp);
box(0.12, 0.30, 0.38, 0.26, 0.61, -0.62, 0x3b4652, { rz: -0.18, ry: 0.12, parent: sofaDressGrp });
box(0.12, 0.28, 0.36, 0.25, 0.60, 0.60, 0x5c624e, { rz: -0.16, ry: -0.14, parent: sofaDressGrp });
box(0.70, 0.06, 0.34, 0.46, 0.51, 0.72, 0x1e2834, { parent: sofaDressGrp });
// Pull-out trundle/extension leaf (slides east +0.38 m when bedOut = true -> total width 1.24 m, matching s65/487)
const bedExtGrp = new THREE.Group(); bedGrp.add(bedExtGrp);
box(0.42, 0.13, 1.94, 0.63, 0.22, 0, 0x7a5632, { parent: bedExtGrp });
for (const lz of [-0.88, 0.88]) cyl(0.020, 0.014, 0.16, 0.80, 0.08, lz, 0x5c3e22, { parent: bedExtGrp });
box(0.42, 0.20, 1.92, 0.63, 0.385, 0, quiltMat, { cast: true, parent: bedExtGrp });
// Pulled-out bed dressing (quilted coverlet overhang, flat sleeping pillows, rumpled dark navy throw, seam line)
const bedDressGrp = new THREE.Group(); bedGrp.add(bedDressGrp);
box(0.014, 0.008, 1.90, 0.835, 0.488, 0, 0x625e56, { parent: bedDressGrp }); // fold seam between leaves
box(1.26, 0.028, 1.94, 0.63, 0.495, 0, quiltMat, { parent: bedDressGrp }); // draped quilted bedspread (s65/487)
box(0.024, 0.26, 1.94, 1.248, 0.37, 0, 0x7d796f, { parent: bedDressGrp }); // east quilted overhang skirt
box(1.24, 0.26, 0.024, 0.63, 0.37, 0.96, 0x7d796f, { parent: bedDressGrp }); // south quilted overhang skirt
box(0.38, 0.11, 0.52, 0.42, 0.555, -0.62, 0x36404a, { ry: 0.06, parent: bedDressGrp }); // sleeping pillow
box(0.34, 0.10, 0.46, 0.78, 0.55, -0.58, 0x454e56, { ry: -0.10, parent: bedDressGrp }); // second pillow
box(0.92, 0.11, 0.82, 0.68, 0.555, 0.46, 0x1e2834, { ry: -0.12, parent: bedDressGrp }); // rumpled dark navy throw
// Open flat cardboard "TOKYO" box w/ yellow tissue & wine-red silk dress on bed (s65/488!)
const boxOnBed = new THREE.Group(); boxOnBed.position.set(0.68, 0.56, -0.04); boxOnBed.rotation.y = 0.22; bedGrp.add(boxOnBed);
const bxSides = [tokyoBoxMat, tokyoBoxMat, mat(0x9a7a4e), mat(0x7e623c), tokyoBoxMat, tokyoBoxMat];
box(0.42, 0.11, 0.32, 0, 0, 0, bxSides, { parent: boxOnBed });
box(0.38, 0.03, 0.28, 0, 0.052, 0, 0xe8d48c, { parent: boxOnBed }); // yellowed tissue paper
const dressInBox = box(0.24, 0.02, 0.18, 0, 0.068, 0, 0x72121e, { parent: boxOnBed }); // wine-red silk folded
box(0.42, 0.015, 0.14, 0, 0.09, -0.21, 0x8c6e44, { rx: -0.95, parent: boxOnBed }); // open flap
box(0.42, 0.015, 0.14, 0, 0.09, 0.21, 0x8c6e44, { rx: 0.95, parent: boxOnBed });
boxOnBed.visible = false;

// 5. Tall pale-oak 2-door wardrobe immediately south of bed on west wall (exact s65/487!)
const wardGrp = new THREE.Group(); wardGrp.position.set(-1.86, 0, 1.66); coreGrp.add(wardGrp);
box(0.60, 2.08, 1.16, 0, 1.04, 0, oakMat, { cast: true, parent: wardGrp });
box(0.02, 0.18, 0.025, 0.31, 1.12, -0.08, 0x262422, { parent: wardGrp }); // dark vertical handles
box(0.02, 0.18, 0.025, 0.31, 1.12, 0.08, 0x262422, { parent: wardGrp });
// Dusty flat "TOKYO" cardboard box sitting on top of wardrobe (s4-s65a!)
const boxOnWard = box(0.42, 0.14, 0.34, 0.04, 2.15, -0.18, bxSides, { ry: -0.08, parent: wardGrp });
box(0.36, 0.12, 0.32, -0.02, 2.14, 0.28, 0x7a6448, { parent: wardGrp }); // companion storage box

// Simple wooden chair (tucked by kitchen/wardrobe normally; moved in front of wardrobe in s65-box!)
const woodChair = new THREE.Group(); woodChair.position.set(-1.18, 0, 2.66); woodChair.rotation.y = 0.35; coreGrp.add(woodChair);
box(0.40, 0.035, 0.40, 0, 0.44, 0, 0x623e22, { cast: true, parent: woodChair });
for (const [lx, lz] of [[-0.17, -0.17], [0.17, -0.17], [-0.17, 0.17], [0.17, 0.17]]) {
  cyl(0.014, 0.011, 0.44, lx, 0.22, lz, 0x4c2e18, { parent: woodChair });
}
box(0.03, 0.42, 0.03, -0.17, 0.65, -0.17, 0x4c2e18, { parent: woodChair });
box(0.03, 0.42, 0.03, 0.17, 0.65, -0.17, 0x4c2e18, { parent: woodChair });
box(0.38, 0.16, 0.025, 0, 0.76, -0.17, 0x623e22, { parent: woodChair });

// 6. Pale woven rug + low mid-century chabudai coffee table w/ slatted lower shelf (s4/33, s36/208, s65/487)
plane(1.90, 1.48, rugMat, -0.02, 0.005, -0.62, -Math.PI / 2, 0, coreGrp);
const tblGrp = new THREE.Group(); tblGrp.position.set(-0.02, 0, -0.62); coreGrp.add(tblGrp);
box(0.98, 0.038, 0.64, 0, 0.40, 0, 0x6e4828, { cast: true, parent: tblGrp });
for (const [lx, lz] of [[-0.41, -0.25], [0.41, -0.25], [-0.41, 0.25], [0.41, 0.25]]) {
  cyl(0.020, 0.012, 0.39, lx, 0.195, lz, 0x52341c, { parent: tblGrp });
}
// Slatted lower shelf (exact match to s36/208, s65/487, 76-03!)
for (let z = -0.18; z <= 0.181; z += 0.06) box(0.76, 0.014, 0.026, 0, 0.16, z, 0x563820, { parent: tblGrp });
// Two cream ceramic mugs (west = cold tea in s4; east = empty & clean; both empty in s79!)
cyl(0.048, 0.038, 0.085, -0.26, 0.46, 0.04, 0xd4ccb4, { seg: 12, parent: tblGrp });
const teaLiquid = cyl(0.040, 0.040, 0.01, -0.26, 0.495, 0.04, 0x4c2e16, { seg: 10, parent: tblGrp });
cyl(0.048, 0.038, 0.085, 0.26, 0.46, 0.04, 0xd4ccb4, { seg: 12, parent: tblGrp });
// Smartphone face-up + glass ashtray + TV remote
const tblPhone = box(0.074, 0.010, 0.145, -0.14, 0.424, -0.10, 0x161a20, { ry: 0.42, parent: tblGrp });
cyl(0.056, 0.050, 0.026, 0.02, 0.432, -0.02, 0xa8b6bc, { seg: 12, parent: tblGrp });
box(0.042, 0.014, 0.15, -0.08, 0.426, -0.04, 0x1c1e20, { ry: 1.52, parent: tblGrp });
// Zabuton floor cushions (W beige for Vera; E olive tufted for s4/385!)
const zabutonW = box(0.52, 0.065, 0.52, -0.80, 0.034, -0.62, 0x8e846c, { ry: 0.10, parent: coreGrp });
box(0.50, 0.065, 0.50, 0.78, 0.034, -0.62, 0x5c6638, { ry: -0.14, parent: coreGrp });
// Daniel Voss's open cloth-covered notebook & smoothed letter (s79/91!)
const papersGrp = new THREE.Group(); papersGrp.position.set(0, 0.425, 0.02); tblGrp.add(papersGrp);
box(0.24, 0.016, 0.17, 0.02, 0.008, -0.02, notebookMat, { ry: 0.18, parent: papersGrp });
box(0.20, 0.005, 0.14, -0.10, 0.003, 0.14, 0xeae4d6, { ry: -0.14, parent: papersGrp }); // smoothed letter
papersGrp.visible = false;

// 7. Boxy vintage CRT TV + slim black 2-tier metal stand + V-shaped rabbit ears (NE corner, s4/33!)
const tvGrp = new THREE.Group(); tvGrp.position.set(1.68, 0, -1.96); tvGrp.rotation.y = -0.28; coreGrp.add(tvGrp);
box(0.68, 0.024, 0.44, 0, 0.52, 0, 0x1a1e22, { parent: tvGrp });
box(0.66, 0.020, 0.42, 0, 0.14, 0, 0x1a1e22, { parent: tvGrp }); // lower shelf w/ stacked books
box(0.24, 0.04, 0.18, -0.14, 0.17, 0.02, 0x3c4a4c, { ry: 0.08, parent: tvGrp });
box(0.22, 0.035, 0.16, 0.12, 0.168, -0.02, 0x725e48, { ry: -0.06, parent: tvGrp });
for (const [lx, lz] of [[-0.31, -0.19], [0.31, -0.19], [-0.31, 0.19], [0.31, 0.19]]) {
  cyl(0.012, 0.012, 0.52, lx, 0.26, lz, 0x181c20, { parent: tvGrp });
}
box(0.70, 0.50, 0.42, 0, 0.78, 0, 0x3b2a1e, { cast: true, parent: tvGrp });
const tvScreen = plane(0.46, 0.36, tvMats.weather, -0.07, 0.78, 0.214, 0, 0, tvGrp);
box(0.14, 0.38, 0.02, 0.24, 0.78, 0.21, 0x181a1c, { parent: tvGrp });
cyl(0.028, 0.028, 0.02, 0.24, 0.88, 0.225, 0x7c8084, { rx: Math.PI / 2, seg: 10, parent: tvGrp }); // VHF dial
cyl(0.028, 0.028, 0.02, 0.24, 0.78, 0.225, 0x7c8084, { rx: Math.PI / 2, seg: 10, parent: tvGrp }); // UHF dial
box(0.24, 0.055, 0.08, -0.14, 1.055, 0.08, 0x222628, { parent: tvGrp }); // top-left tuner/clock box
cyl(0.045, 0.058, 0.065, 0.18, 1.06, 0.02, 0x141618, { parent: tvGrp });
cyl(0.005, 0.008, 0.64, 0.02, 1.33, 0.02, 0x9ca2a6, { rz: 0.48, parent: tvGrp });
cyl(0.005, 0.008, 0.64, 0.34, 1.33, 0.02, 0x9ca2a6, { rz: -0.48, parent: tvGrp });

// 8. Olive-green mid-century wood-arm armchair (east wall, s4/33 bottom-right!)
const chairGrp = new THREE.Group(); chairGrp.position.set(1.66, 0, -0.96); chairGrp.rotation.y = -0.46; coreGrp.add(chairGrp);
box(0.62, 0.15, 0.60, 0, 0.34, 0, 0x5c6638, { cast: true, parent: chairGrp });
box(0.62, 0.46, 0.13, 0, 0.60, 0.24, 0x566034, { rx: -0.14, parent: chairGrp });
for (const sx of [-0.34, 0.34]) {
  box(0.055, 0.04, 0.62, sx, 0.56, 0.0, 0x704624, { parent: chairGrp }); // teak armrest
  cyl(0.018, 0.013, 0.54, sx, 0.27, -0.25, 0x623c1e, { parent: chairGrp });
  cyl(0.018, 0.013, 0.54, sx, 0.27, 0.24, 0x623c1e, { parent: chairGrp });
}

// 9. Tall dark-walnut freestanding cheval/leaning dressing mirror (east wall facing W, s65/487 & s65/232!)
const mirGrp = new THREE.Group(); mirGrp.position.set(1.98, 0, 0.18); mirGrp.rotation.y = -Math.PI / 2; coreGrp.add(mirGrp);
box(0.56, 1.62, 0.045, 0, 0.84, 0, 0x3b2414, { rx: -0.07, cast: true, parent: mirGrp });
plane(0.46, 1.50, mirrorMat, 0, 0.84, 0.026, -0.07, 0, mirGrp);
box(0.04, 1.32, 0.04, -0.24, 0.66, -0.18, 0x321e10, { rx: 0.22, parent: mirGrp }); // rear easel strut
box(0.04, 1.32, 0.04, 0.24, 0.66, -0.18, 0x321e10, { rx: 0.22, parent: mirGrp });

// 10. Genkan shoes & low shoe rack + s76 single discarded red kitten heel & clutch on floor
box(0.24, 0.34, 0.56, 1.44, 0.13, 1.52, 0x5c3e24, { parent: coreGrp }); // compact shoe rack
for (const [sx, sz, col] of [[1.66, 1.18, 0x1c1e22], [1.66, 1.30, 0x1c1e22], [1.14, 1.24, 0x7c7464], [1.14, 1.36, 0x7c7464]]) {
  box(0.22, 0.06, 0.08, sx, 0.0, sz, col, { parent: coreGrp });
}
const s76FloorProps = new THREE.Group(); coreGrp.add(s76FloorProps);
box(0.22, 0.06, 0.075, -0.62, 0.03, 0.78, 0x6e1420, { ry: 0.55, parent: s76FloorProps }); // single red heel!
box(0.08, 0.11, 0.20, -1.04, 0.055, 0.96, 0x141618, { ry: -0.4, parent: s76FloorProps }); // dropped clutch bag
box(0.07, 0.012, 0.14, -0.82, 0.01, 0.88, 0x20262e, { ry: 0.3, parent: s76FloorProps }); // phone on floor
s76FloorProps.visible = false;

// ---------------------------------------------------------------- SE BATHROOM (CORRECTED L/R — s53/219 & 275!)
// Looking SOUTH (+z): +x = screen LEFT (east, Vera kneels, mirror, phone ledge, faucet)
//                     -x = screen RIGHT (west, Jack sits on toilet, sink, gooseneck bare sconce)
// Compact white built-in tub across far south wall (x=0.48..2.16, z=3.18..3.86)
box(1.68, 0.54, 0.68, 1.32, 0.27, 3.52, 0xe4e6de, { parent: coreGrp });
plane(1.68, 0.54, bathTileMat, 1.32, 0.27, 3.175, 0, Math.PI, coreGrp); // tiled tub apron
box(1.48, 0.04, 0.50, 1.32, 0.53, 3.52, 0xc2ceca, { parent: coreGrp }); // inner tub hollow
// Chrome wall-mounted mixer faucet + showerhead on LEFT (east, x=+2.08) end of tub (s53/219!)
box(0.14, 0.07, 0.20, 2.08, 0.72, 3.48, 0xbec2c6, { parent: coreGrp });
cyl(0.012, 0.012, 0.14, 1.98, 0.70, 3.48, 0xc6cacd, { rz: Math.PI / 2, parent: coreGrp });
// Close-coupled white toilet on WEST (screen RIGHT!) wall, facing EAST (+x) toward Vera!
box(0.22, 0.44, 0.42, 0.58, 0.68, 2.68, 0xe6e8e2, { cast: true, parent: coreGrp }); // cistern
cyl(0.055, 0.055, 0.11, 0.58, 0.955, 2.58, 0xf0f0ea, { seg: 12, parent: coreGrp }); // spare TP roll 1
cyl(0.055, 0.055, 0.11, 0.58, 0.955, 2.74, 0xf0f0ea, { seg: 12, parent: coreGrp }); // spare TP roll 2
cyl(0.17, 0.13, 0.39, 0.84, 0.20, 2.68, 0xe8eae4, { seg: 14, parent: coreGrp }); // bowl
cyl(0.19, 0.19, 0.04, 0.85, 0.415, 2.68, 0xeeefe8, { seg: 14, parent: coreGrp }); // closed lid (y=0.435)
// Tiny wall-mounted white hand basin between toilet & tub on west (right) wall
box(0.28, 0.10, 0.34, 0.61, 0.78, 3.04, 0xe6e8e2, { parent: coreGrp });
cyl(0.012, 0.012, 0.10, 0.52, 0.86, 3.04, 0xc2c6ca, { rz: -0.35, parent: coreGrp });
cyl(0.022, 0.022, 0.09, 0.54, 0.87, 2.94, 0xd8c8c8, { seg: 8, parent: coreGrp }); // soap bottle
// Warm bare Edison bulb sconce on curved gooseneck bracket high on west (right) wall (s53/219!)
cyl(0.045, 0.045, 0.03, 0.48, 2.16, 3.06, 0x8e8064, { rz: Math.PI / 2, parent: coreGrp });
const goose = new THREE.Mesh(new THREE.TorusGeometry(0.08, 0.008, 6, 10, Math.PI * 0.75), mat(0x9a8c6e));
goose.position.set(0.55, 2.16, 3.06); coreGrp.add(goose);
const bathBulb = cyl(0.036, 0.028, 0.075, 0.61, 2.10, 3.06, glow(0xffd88c), { seg: 10, parent: coreGrp });
// Frameless mirror on EAST (screen LEFT!) wall
box(0.02, 0.62, 0.44, 2.17, 1.56, 3.06, 0x8e9aa0, { parent: coreGrp });
plane(0.42, 0.60, mirrorMat, 2.156, 1.56, 3.06, 0, -Math.PI / 2, coreGrp);
// Foreground tiled washbasin/counter ledge on EAST (screen LEFT!) wall w/ Vera's wet phone (s53/466 & 539!)
slab(1.76, 2.18, 0, 0.78, 1.94, 2.40, 0xdad8ce, { parent: coreGrp });
plane(0.46, 0.78, bathTileMat, 1.755, 0.39, 2.17, 0, -Math.PI / 2, coreGrp);
box(0.24, 0.04, 0.28, 1.98, 0.785, 2.18, 0xc2c6c2, { parent: coreGrp }); // recessed basin lip
cyl(0.026, 0.026, 0.14, 2.10, 0.85, 2.02, 0x3b342c, { seg: 8, parent: coreGrp }); // dark amber shampoo
cyl(0.026, 0.026, 0.13, 2.10, 0.845, 2.10, 0xe8e4da, { seg: 8, parent: coreGrp }); // white conditioner
const bathPhone = new THREE.Group(); bathPhone.position.set(1.81, 0.792, 2.31); bathPhone.rotation.y = 0.34; coreGrp.add(bathPhone);
box(0.082, 0.014, 0.156, 0, 0, 0, 0x0e1216, { parent: bathPhone });
box(0.072, 0.004, 0.144, 0, 0.008, 0, 0x2e3c4a, { parent: bathPhone });
// White rimmed enamel basin of pink bloody water + pink cloth (center floor between Vera & Jack!)
const basinGrp = new THREE.Group(); basinGrp.position.set(1.30, 0.045, 2.68); coreGrp.add(basinGrp);
cyl(0.17, 0.13, 0.09, 0, 0, 0, 0xeeefe8, { seg: 16, parent: basinGrp });
const rim = new THREE.Mesh(new THREE.TorusGeometry(0.168, 0.008, 6, 18), mat(0x283238));
rim.rotation.x = Math.PI / 2; rim.position.y = 0.044; basinGrp.add(rim);
cyl(0.148, 0.148, 0.01, 0, 0.030, 0, 0xd87a84, { seg: 14, parent: basinGrp }); // pink water!
box(0.14, 0.02, 0.10, 0.02, -0.035, 0.24, 0xd8a8ae, { ry: 0.4, parent: basinGrp }); // crumpled pink cloth

// ---------------------------------------------------------------- SW COMPACT KITCHENETTE (s52/218 & classic 1K)
// Compact top-loading washing machine (x=-2.14..-1.58, z=2.46..3.02)
box(0.56, 0.84, 0.56, -1.86, 0.42, 2.74, 0xc8ccc6, { cast: true, parent: coreGrp });
box(0.44, 0.02, 0.40, -1.84, 0.85, 2.74, 0x9aa29e, { parent: coreGrp }); // lid
box(0.54, 0.10, 0.12, -2.08, 0.89, 2.74, 0xb8bcb6, { ry: Math.PI / 2, parent: coreGrp }); // control panel
// Cream Showa 2-door mini-fridge (x=-2.14..-1.56, z=3.18..3.84)
box(0.58, 1.38, 0.64, -1.85, 0.69, 3.51, 0xc8c4b4, { cast: true, parent: coreGrp });
box(0.59, 0.02, 0.02, -1.85, 0.96, 3.19, 0x525654, { parent: coreGrp }); // freezer seam
box(0.03, 0.18, 0.03, -1.62, 1.12, 3.17, 0x7e8280, { parent: coreGrp });
box(0.03, 0.22, 0.03, -1.62, 0.78, 3.17, 0x7e8280, { parent: coreGrp });
// Stainless-steel kitchenette counter along south wall (x=-1.50..+0.34, z=3.30..3.88)
box(1.84, 0.83, 0.58, -0.58, 0.415, 3.59, 0x524c40, { parent: coreGrp }); // lower wood/laminate cabinets
box(1.86, 0.04, 0.60, -0.58, 0.85, 3.59, 0xa2a8a8, { parent: coreGrp }); // stainless top
box(0.56, 0.03, 0.38, -0.96, 0.865, 3.60, 0x626a6c, { parent: coreGrp }); // inset sink basin
cyl(0.012, 0.014, 0.20, -0.96, 0.96, 3.80, 0xc8ccce, { parent: coreGrp }); // faucet stem
cyl(0.010, 0.010, 0.12, -0.96, 1.05, 3.74, 0xc8ccce, { rx: Math.PI / 2, parent: coreGrp });
// 2-burner gas hob
box(0.56, 0.04, 0.38, -0.06, 0.885, 3.60, 0x262a2c, { parent: coreGrp });
for (const gx of [-0.20, 0.08]) cyl(0.075, 0.075, 0.02, gx, 0.915, 3.60, 0x16181a, { seg: 10, parent: coreGrp });
// Appliances (white rice cooker, stainless kettle, compact cream microwave on upper shelf — s52/218!)
cyl(0.115, 0.115, 0.21, -1.32, 0.975, 3.56, 0xe4e6de, { seg: 12, parent: coreGrp }); // rice cooker
cyl(0.085, 0.095, 0.16, -0.52, 0.95, 3.56, 0xbec6ca, { seg: 10, parent: coreGrp }); // kettle
box(0.46, 0.03, 0.34, 0.12, 1.48, 3.70, 0x6e5438, { parent: southGrp }); // wall shelf
box(0.42, 0.24, 0.30, 0.12, 1.62, 3.70, 0xd4d0c2, { parent: southGrp }); // microwave
box(0.24, 0.14, 0.015, 0.06, 1.62, 3.545, 0x1e2428, { parent: southGrp });
// Tiled kitchen backsplash + upper cabinet beside fridge
plane(1.84, 0.56, bathTileMat, -0.58, 1.15, Z_S - 0.012, 0, Math.PI, southGrp);
box(0.60, 0.54, 0.32, -1.84, 1.98, 3.72, 0x726a5a, { parent: southGrp });
// Small stainless trash bin
cyl(0.12, 0.10, 0.34, 0.18, 0.17, 3.10, 0x6e7476, { seg: 10, parent: coreGrp });

// ---------------------------------------------------------------- EAST 3F WALKWAY & NORTH BALCONY
// East open-air exterior walkway (x = +2.20..+3.45, z = -2.50..+3.90)
slab(X1, X_WALK, -0.10, 0.0, Z_N, Z_S, walkConcMat, { parent: coreGrp });
slab(X_WALK - 0.11, X_WALK, 0, 0.22, Z_N, Z_S, 0x424c50, { parent: coreGrp }); // curb
slab(X_WALK - 0.10, X_WALK, 0.22, 0.68, 2.20, Z_S, 0x4a5458, { parent: coreGrp }); // low south concrete half-parapet (s78/88)
box(0.055, 0.055, Z_S - Z_N, X_WALK - 0.05, 1.08, (Z_N + Z_S) / 2, 0x584638, { parent: coreGrp }); // rusty top rail
for (let z = Z_N; z <= Z_S + 0.01; z += 0.24) {
  const y0 = z >= 2.20 ? 0.68 : 0.22;
  box(0.02, 1.08 - y0, 0.02, X_WALK - 0.05, (y0 + 1.08) / 2, z, 0x52463c, { parent: coreGrp });
}
for (const z of [-2.42, -0.35, 1.72, 3.82]) box(0.075, RH, 0.075, X_WALK - 0.05, RH / 2, z, 0x62564a, { parent: coreGrp });
// South-end return rail
box(X_WALK - X1, 0.05, 0.05, (X1 + X_WALK) / 2, 1.08, Z_S - 0.04, 0x584638, { parent: coreGrp });
for (let x = X1 + 0.25; x < X_WALK - 0.1; x += 0.24) box(0.02, 0.86, 0.02, x, 0.65, Z_S - 0.04, 0x52463c, { parent: coreGrp });
// Walkway wall fixtures (s52/541, s78/88, 76-01): intercom, PS pipe-shaft door, electric meter, bulkheads!
box(0.035, 0.16, 0.10, X1 + WT + 0.02, 1.38, 1.90, 0x202428, { parent: eastGrp }); // outside intercom buzzer
box(0.025, 1.88, 0.42, X1 + WT + 0.015, 0.94, 2.28, 0x4c565c, { parent: eastGrp }); // narrow PS utility door
box(0.04, 0.28, 0.22, X1 + WT + 0.02, 1.68, 2.66, 0x3a2e22, { parent: eastGrp }); // wooden meter board
box(0.07, 0.18, 0.14, X1 + WT + 0.05, 1.70, 2.66, 0x1e2226, { parent: eastGrp }); // electric meter box
box(0.025, 1.88, 0.42, X1 + WT + 0.015, 0.94, -0.95, 0x4c565c, { parent: eastGrp }); // north PS door
box(0.07, 0.07, 0.56, X1 + WT + 0.12, 2.20, 0.35, glow(0xd8f4ec), { parent: eastGrp }); // fluorescent bulkhead S
box(0.07, 0.07, 0.56, X1 + WT + 0.12, 2.20, -1.75, glow(0xd8f4ec), { parent: eastGrp }); // fluorescent bulkhead N
// Brown coir doormat + Jack's squared plain manila envelope (s78/89 & 1309!)
box(0.44, 0.016, 0.68, X1 + WT + 0.28, 0.008, 1.30, 0x6b4e34, { parent: coreGrp });
const envMatMesh = box(0.24, 0.018, 0.32, X1 + WT + 0.28, 0.026, 1.30, envelopeMat, { parent: coreGrp });
envMatMesh.visible = false;
// Silver downspout segment on 3F SE corner
cyl(0.055, 0.055, RH + 0.12, X1 + WT + 0.04, RH / 2, Z_S + WT + 0.02, 0x9ea8ac, { seg: 8, parent: eastGrp });

// North narrow balcony (z = -3.35..-2.50) + wet laundry in the rain (s3/32!)
slab(X0, X1, -0.10, 0.0, Z_BALC, Z_N, walkConcMat, { parent: coreGrp });
slab(X0, X1, 0, 0.16, Z_BALC, Z_BALC + 0.08, 0x404a4e, { parent: coreGrp });
box(X1 - X0, 0.05, 0.05, 0, 1.02, Z_BALC + 0.04, 0x4e4238, { parent: coreGrp });
for (let x = X0; x <= X1 + 0.01; x += 0.26) box(0.02, 0.86, 0.02, x, 0.59, Z_BALC + 0.04, 0x4a423a, { parent: coreGrp });
box(0.04, 0.04, Z_N - Z_BALC, X0 + 0.02, 1.02, (Z_N + Z_BALC) / 2, 0x4e4238, { parent: coreGrp });
box(0.04, 0.04, Z_N - Z_BALC, X1 - 0.02, 1.02, (Z_N + Z_BALC) / 2, 0x4e4238, { parent: coreGrp });
// AC outdoor condenser unit (east end, screen R in s3/32!)
box(0.74, 0.54, 0.28, 1.48, 0.27, Z_BALC + 0.28, 0x8e9694, { parent: coreGrp });
cyl(0.19, 0.19, 0.02, 1.36, 0.28, Z_BALC + 0.14, 0x262c2e, { rx: Math.PI / 2, seg: 14, parent: coreGrp });
// Rusted drying pole + brackets + wet grey collared shirt + tattered pinned grey towel (s3/32!)
cyl(0.016, 0.016, 2.35, -0.35, 1.66, Z_BALC + 0.34, 0x7c766e, { rz: Math.PI / 2, parent: coreGrp });
for (const bx of [-1.45, 0.75]) box(0.03, 0.03, 0.34, bx, 1.66, Z_BALC + 0.19, 0x5c5248, { parent: coreGrp });
// Wet collared grey shirt on hanger
box(0.42, 0.64, 0.04, -0.78, 1.30, Z_BALC + 0.34, 0x7c868e, { parent: coreGrp });
box(0.14, 0.44, 0.035, -1.04, 1.38, Z_BALC + 0.34, 0x747e86, { rz: 0.18, parent: coreGrp });
box(0.14, 0.44, 0.035, -0.52, 1.38, Z_BALC + 0.34, 0x747e86, { rz: -0.18, parent: coreGrp });
// Wet pinned grey towel + secondary pale shirt
box(0.36, 0.58, 0.03, -0.08, 1.35, Z_BALC + 0.34, 0xa2a49c, { parent: coreGrp });
for (const px of [-0.20, 0.04]) box(0.018, 0.06, 0.02, px, 1.66, Z_BALC + 0.34, 0xb89668, { parent: coreGrp }); // clothespins
box(0.36, 0.54, 0.035, 0.42, 1.36, Z_BALC + 0.34, 0x4c5a68, { parent: coreGrp });

// ---------------------------------------------------------------- CEILING, DROP-BEAMS & ROOF (toggleable)
plane(X1 - X0, Z_S - Z_N, 0x7e7666, 0, RH, (Z_N + Z_S) / 2, Math.PI / 2, 0, roofGrp);
slab(X0, X1, RH - 0.24, RH, Z_N, Z_N + 0.26, 0x746c5c, { parent: roofGrp }); // north soffit drop-beam (s36/208, s65/487)
slab(X1 - 0.24, X1, RH - 0.24, RH, Z_N, Z_BATH, 0x746c5c, { parent: roofGrp }); // east soffit drop-beam
// Round white flush-mount Showa dome ceiling light (s65/487!)
cyl(0.24, 0.28, 0.08, 0, RH - 0.04, -0.45, 0xd8d6cc, { seg: 18, parent: roofGrp });
// 3F walkway overhead slab + north balcony overhang
slab(X1, X_WALK, RH - 0.06, RH + 0.06, Z_N, Z_S, concMat, { parent: roofGrp });
slab(X0, X1, RH - 0.06, RH + 0.06, Z_BALC, Z_N, concMat, { parent: roofGrp });

// ---------------------------------------------------------------- STANDALONE FULL 4-STOREY EXTERIOR & CONTEXT (hidden in world.js!)
{
  const Y1 = -5.80; // 1F ground level
  // Wet dark asphalt road + narrow sidewalks + curb
  plane(44, 38, roadMat, 0, Y1 - 0.02, 4.0, -Math.PI / 2, 0, extGrp);
  slab(-18, 18, Y1 - 0.02, Y1 + 0.10, -5.0, 5.2, 0x303a40, { parent: extGrp }); // building plinth sidewalk
  plane(36, 0.16, 0x9aa4a8, 0, Y1 + 0.01, 5.45, -Math.PI / 2, 0, extGrp); // faded white road edge line
  plane(36, 0.14, 0x7c868a, 0, Y1 + 0.01, 12.6, -Math.PI / 2, 0, extGrp);

  // Vera's 4-storey Showa concrete block: 1F (-5.80..-2.95), 2F (-2.95..-0.10), [3F = core 0..2.48], 4F (2.48..5.30) + parapet
  slab(X0 - WT, X1 + WT, Y1, -0.10, Z_N - WT, Z_S + WT, concMat, { cast: true, parent: extGrp });
  slab(X0 - WT, X1 + WT, RH, RH + 2.82, Z_N - WT, Z_S + WT, concMat, { cast: true, parent: extGrp });
  // Horizontal floor slab seam bands on south & west faces
  for (const sy of [-2.95, -0.08, RH + 0.02, RH + 2.84]) {
    slab(X0 - WT - 0.05, X1 + WT + 0.05, sy - 0.07, sy + 0.07, Z_N - WT - 0.04, Z_S + WT + 0.05, 0x3a4448, { parent: extGrp });
  }
  // Flat roof parapet + rooftop water tank + HVAC units + TV Yagi mast
  const RY = RH + 2.82;
  slab(X0 - WT, X1 + WT, RY, RY + 0.52, Z_N - WT, Z_N, 0x424c50, { parent: extGrp });
  slab(X0 - WT, X1 + WT, RY, RY + 0.52, Z_S, Z_S + WT, 0x424c50, { parent: extGrp });
  slab(X0 - WT, X0, RY, RY + 0.52, Z_N, Z_S, 0x424c50, { parent: extGrp });
  slab(X1, X1 + WT, RY, RY + 0.52, Z_N, Z_S, 0x424c50, { parent: extGrp });
  box(1.4, 1.35, 1.2, -0.8, RY + 0.68, -0.9, 0x626e72, { parent: extGrp }); // FRP roof water tank
  box(0.85, 0.65, 0.65, 1.1, RY + 0.33, 1.4, 0x525c60, { parent: extGrp }); // rooftop HVAC
  cyl(0.025, 0.03, 2.2, 0.9, RY + 1.1, -1.2, 0x2a3034, { seg: 6, parent: extGrp }); // antenna mast
  for (let i = 0; i < 4; i++) box(0.95 - i * 0.14, 0.02, 0.02, 0.9, RY + 2.0, -1.5 + i * 0.22, 0x2a3034, { parent: extGrp });

  // South facade dark stacked windows (1F, 2F, 4F) w/ concrete lintel brow hoods & aluminium mullions (s3/29!)
  for (const fy of [-5.80, -2.95, RH]) {
    const wy = fy + 1.62;
    box(1.16, 1.12, 0.06, -0.60, wy, Z_S + WT + 0.01, 0x182228, { parent: extGrp });
    for (const x of [-1.16, -0.60, -0.04]) box(0.04, 1.12, 0.08, x, wy, Z_S + WT + 0.02, 0x6e787c, { parent: extGrp });
    for (const y of [wy - 0.55, wy + 0.55]) box(1.18, 0.04, 0.08, -0.60, y, Z_S + WT + 0.02, 0x6e787c, { parent: extGrp });
    box(1.36, 0.08, 0.24, -0.60, wy + 0.62, Z_S + WT + 0.11, 0x3a4448, { parent: extGrp }); // brow hood
    // Small frosted/dark bathroom stack window right of center
    box(0.76, 1.08, 0.05, 1.30, wy + 0.08, Z_S + WT + 0.01, 0x2a3840, { parent: extGrp });
    box(0.94, 0.07, 0.18, 1.30, wy + 0.68, Z_S + WT + 0.08, 0x3a4448, { parent: extGrp });
  }
  // Thick vertical silver PVC downspout w/ offset bend at 2F (iconic s3/31!)
  cyl(0.058, 0.058, 5.6, X1 - 0.18, RH + 2.6, Z_S + WT + 0.09, 0xa2acb0, { seg: 8, parent: extGrp });
  cyl(0.058, 0.058, 0.62, X1 - 0.04, -0.45, Z_S + WT + 0.09, 0xa2acb0, { seg: 8, rz: 0.52, parent: extGrp }); // angled bend!
  cyl(0.058, 0.058, 5.1, X1 + 0.10, -3.25, Z_S + WT + 0.09, 0xa2acb0, { seg: 8, parent: extGrp });
  for (const by of [-4.4, -2.1, 1.2, 3.8]) box(0.18, 0.04, 0.14, X1 + (by < -0.5 ? 0.10 : -0.18), by, Z_S + WT + 0.06, 0x424a4e, { parent: extGrp });

  // 1F mailboxes, steel utility door & 3 parked mamachari bicycles along south curb (s3/29!)
  box(0.72, 0.52, 0.18, 0.45, Y1 + 1.25, Z_S + WT + 0.09, 0x626c70, { parent: extGrp }); // mailbox bank
  box(0.46, 0.36, 0.34, 1.55, Y1 + 0.28, Z_S + WT + 0.32, 0x305878, { parent: extGrp }); // blue plastic crate
  function addBike(bx, bz, ry = 0, col = 0x586670) {
    const bg = new THREE.Group(); bg.position.set(bx, Y1 + 0.10, bz); bg.rotation.y = ry; extGrp.add(bg);
    for (const wx of [-0.38, 0.38]) {
      const w = new THREE.Mesh(new THREE.TorusGeometry(0.28, 0.025, 6, 14), mat(0x1c2024));
      w.position.set(wx, 0.29, 0); bg.add(w);
    }
    box(0.76, 0.035, 0.035, 0, 0.52, 0, col, { parent: bg });
    box(0.035, 0.52, 0.035, -0.14, 0.52, 0, col, { rz: -0.22, parent: bg });
    box(0.035, 0.62, 0.035, 0.32, 0.56, 0, col, { rz: 0.18, parent: bg });
    box(0.03, 0.03, 0.42, 0.26, 0.86, 0, 0x8a9296, { parent: bg }); // handlebars
    box(0.22, 0.18, 0.28, 0.42, 0.72, 0, 0x3c4448, { parent: bg }); // front basket
    box(0.18, 0.05, 0.11, -0.20, 0.78, 0, 0x262220, { parent: bg }); // saddle
  }
  addBike(-1.05, Z_S + 0.62, 0.12, 0x5e6c76);
  addBike(0.18, Z_S + 0.66, -0.08, 0x765048);
  addBike(-3.05, Z_S + 0.15, 1.38, 0x4c5a54); // tucked under the west exterior stairs!

  // West exterior black steel dog-leg switchback staircase (x = -3.88..-2.34, z = +0.55..+3.95, s3/29 & s3/31!)
  const ST = 0x1e2428;
  for (const [sx, sz] of [[-3.84, 0.58], [-3.84, 2.25], [-3.84, 3.92], [-2.40, 0.58], [-2.40, 3.92]]) {
    box(0.085, RY - Y1 + 0.4, 0.085, sx, (RY + Y1) / 2, sz, ST, { parent: extGrp });
  }
  for (let fl = 0; fl < 3; fl++) {
    const yb = Y1 + fl * FH;
    const ym = yb + FH * 0.5;
    const yt = yb + FH;
    // Half-landing (north end, z=0.58..1.48)
    slab(-3.84, X0 - WT, ym - 0.06, ym + 0.04, 0.58, 1.48, ST, { parent: extGrp });
    // Floor landing (south end, z=3.05..3.92) + landing door
    slab(-3.84, X0 - WT, yt - 0.06, yt + 0.04, 3.05, 3.92, ST, { parent: extGrp });
    box(0.04, 1.88, 0.72, X0 - WT - 0.02, yt + 0.94, 3.48, 0x364046, { parent: extGrp });
    // Lower flight (outer lane x=-3.48, climbing north z=3.20 -> 1.48)
    for (let s = 0; s < 6; s++) {
      const t = (s + 0.5) / 6;
      box(0.68, 0.045, 0.28, -3.46, yb + t * (FH * 0.5), 3.15 - t * 1.65, 0x262e34, { parent: extGrp });
    }
    box(0.06, 0.16, 2.22, -3.82, (yb + ym) / 2, 2.32, ST, { rx: Math.atan2(FH * 0.5, 1.65), parent: extGrp });
    // Upper flight (inner lane x=-2.78, climbing south z=1.48 -> 3.05)
    for (let s = 0; s < 6; s++) {
      const t = (s + 0.5) / 6;
      box(0.68, 0.045, 0.28, -2.76, ym + t * (FH * 0.5), 1.48 + t * 1.55, 0x262e34, { parent: extGrp });
    }
    box(0.06, 0.16, 2.15, -3.10, (ym + yt) / 2, 2.26, ST, { rx: -Math.atan2(FH * 0.5, 1.55), parent: extGrp });
    // Exterior steel pipe railings & balusters on front & west side of landings
    box(1.48, 0.045, 0.045, -3.12, yt + 1.02, 3.92, ST, { parent: extGrp });
    for (let x = -3.76; x <= -2.44; x += 0.16) box(0.018, 0.98, 0.018, x, yt + 0.53, 3.92, 0x242c30, { parent: extGrp });
    box(0.045, 0.045, 3.34, -3.84, yt + 1.02, 2.25, ST, { parent: extGrp });
    for (let z = 0.68; z <= 3.84; z += 0.22) box(0.018, 0.98, 0.018, -3.84, yt + 0.53, z, 0x242c30, { parent: extGrp });
  }

  // East stacked open-air walkways (1F, 2F, 4F) + sloped corrugated tin rain canopies (s3/29 & s3/31!)
  for (const wy of [Y1 + 0.08, Y1 + FH, RH + 0.02]) {
    slab(X1 + WT, X_WALK, wy - 0.06, wy + 0.06, Z_N, Z_S, concMat, { parent: extGrp });
    box(0.05, 0.05, Z_S - Z_N, X_WALK - 0.05, wy + 1.05, (Z_N + Z_S) / 2, 0x2a3034, { parent: extGrp });
    for (let z = Z_N; z <= Z_S; z += 0.28) box(0.018, 1.00, 0.018, X_WALK - 0.05, wy + 0.55, z, 0x282e32, { parent: extGrp });
    for (const z of [-2.4, 0.6, 3.8]) box(0.07, FH, 0.07, X_WALK - 0.05, wy + FH / 2, z, 0x363e42, { parent: extGrp });
    // South-end rail
    box(X_WALK - X1, 0.045, 0.045, (X1 + X_WALK) / 2, wy + 1.05, Z_S - 0.04, 0x2a3034, { parent: extGrp });
    for (let x = X1 + 0.3; x < X_WALK; x += 0.22) box(0.018, 1.0, 0.018, x, wy + 0.55, Z_S - 0.04, 0x282e32, { parent: extGrp });
    // Dark apartment door & frosted window on walkway wall
    box(0.04, 1.92, 0.84, X1 + WT + 0.01, wy + 0.96, 1.30, 0x384248, { parent: extGrp });
    box(0.04, 0.72, 0.86, X1 + WT + 0.01, wy + 1.72, 3.05, 0x243038, { parent: extGrp });
    if (wy < RH) {
      // Sloped corrugated tin rain awning projecting past walkway edge (s3/29!)
      box(0.82, 0.03, Z_S - Z_N + 0.16, X_WALK + 0.18, wy + 2.28, (Z_N + Z_S) / 2, corrTinMat, { rz: -0.34, parent: extGrp });
    }
  }
  // 4F walkway roof cap + 3F corrugated rain awning lip
  box(0.82, 0.03, Z_S - Z_N + 0.16, X_WALK + 0.18, RH + 0.10, (Z_N + Z_S) / 2, corrTinMat, { rz: -0.34, parent: extGrp });
  slab(X1 + WT, X_WALK, RY - 0.04, RY + 0.06, Z_N, Z_S, concMat, { parent: extGrp });
  // Stacked 2F & 4F north balconies
  for (const by of [Y1 + FH, RH + 0.02]) {
    slab(X0, X1, by - 0.06, by + 0.05, Z_BALC, Z_N, concMat, { parent: extGrp });
    box(X1 - X0, 0.045, 0.045, 0, by + 1.00, Z_BALC + 0.04, 0x2e3438, { parent: extGrp });
    for (let x = X0; x <= X1; x += 0.36) box(0.018, 0.96, 0.018, x, by + 0.52, Z_BALC + 0.04, 0x2c3236, { parent: extGrp });
  }

  // Two taller newer beige-tiled 5-storey flanking apartment blocks (s3/29!)
  function addFlankBlock(x0, x1, topY, z0, z1) {
    slab(x0, x1, Y1, topY, z0, z1, beigeTileMat, { cast: true, parent: extGrp });
    const w = x1 - x0, cx = (x0 + x1) / 2;
    for (let fy = Y1 + 0.2; fy < topY - 2.0; fy += 2.95) {
      box(w - 0.9, 1.15, 0.25, cx, fy + 1.55, z1 + 0.06, 0x262e34, { parent: extGrp }); // recessed window band
      box(w - 0.4, 0.95, 0.52, cx, fy + 0.58, z1 + 0.26, 0x767268, { parent: extGrp }); // balcony parapet
    }
    slab(x0 - 0.1, x1 + 0.1, topY, topY + 0.45, z0 - 0.1, z1 + 0.1, 0x52504a, { parent: extGrp });
  }
  addFlankBlock(-14.5, -5.65, 9.8, -5.2, 3.3);
  addFlankBlock(5.55, 14.5, 9.2, -2.0, 3.3); // stepped slightly back so W stairs, E walkways & alleys read clearly in s3/29!
  // Warm occasional lit window in west & east flanking blocks
  plane(1.3, 1.0, glow(0xd8a864), -7.8, 1.9, 3.44, 0, 0, extGrp);
  plane(1.2, 1.0, glow(0xc89a58), 8.6, -1.1, 3.44, 0, 0, extGrp);

  // Low-rise 2F Japanese tiled hip-roof houses NE of east walkway (visible in s78/88!)
  for (const [hx, hz, hw, hd, hh] of [[8.8, -5.8, 4.8, 4.4, 5.2], [14.8, -5.2, 5.2, 4.8, 5.6], [11.6, -10.2, 4.6, 4.0, 4.8]]) {
    slab(hx - hw / 2, hx + hw / 2, Y1, Y1 + hh, hz - hd / 2, hz + hd / 2, 0x5a6266, { parent: extGrp });
    const roof = new THREE.Mesh(new THREE.ConeGeometry(Math.max(hw, hd) * 0.78, 1.6, 4), roofTileMat);
    roof.position.set(hx, Y1 + hh + 0.8, hz); roof.rotation.y = Math.PI / 4; extGrp.add(roof);
  }

  // Street utility poles + crossarms + transformers + draped overhead wires (s3/29!)
  for (const [px, pz] of [[-4.85, 5.35], [4.95, 5.45]]) {
    cyl(0.11, 0.16, 13.8, px, Y1 + 6.9, pz, 0x3c4448, { seg: 8, parent: extGrp });
    box(2.1, 0.08, 0.08, px, Y1 + 12.2, pz, 0x262c30, { parent: extGrp });
    box(1.8, 0.07, 0.07, px, Y1 + 11.1, pz, 0x262c30, { parent: extGrp });
    cyl(0.22, 0.22, 0.68, px + (px < 0 ? 0.32 : -0.32), Y1 + 9.4, pz, 0x4c565a, { seg: 10, parent: extGrp }); // transformer
  }
  for (const [dy, sag] of [[12.2, 0.65], [11.9, 0.55], [11.1, 0.82], [10.8, 0.70]]) {
    addWire([-14, Y1 + dy, 5.35], [-4.85, Y1 + dy, 5.35], sag * 0.7, 0x161c20, extGrp);
    addWire([-4.85, Y1 + dy, 5.35], [4.95, Y1 + dy, 5.45], sag, 0x161c20, extGrp);
    addWire([4.95, Y1 + dy, 5.45], [14, Y1 + dy, 5.45], sag * 0.7, 0x161c20, extGrp);
  }
  // Streetlamp pole on east curb
  cyl(0.05, 0.08, 6.2, 4.95, Y1 + 3.1, 6.2, 0x323a3e, { seg: 8, parent: extGrp });
  box(0.45, 0.08, 0.18, 4.65, Y1 + 6.1, 6.2, glow(0x9ce2cc), { parent: extGrp });

  // Elevated E-W Chuo railway viaduct behind building (z = -10.5..-15.5, deck y = -0.2, matching s3/29-30 & s78/88!)
  const VY = -0.35;
  slab(-28, 32, VY - 1.1, VY + 0.15, -15.4, -10.2, 0x384248, { parent: extGrp }); // concrete deck
  slab(-28, 32, VY + 0.15, VY + 1.05, -10.45, -10.15, 0x48545a, { parent: extGrp }); // south parapet wall
  slab(-28, 32, VY + 0.15, VY + 1.05, -15.45, -15.15, 0x48545a, { parent: extGrp }); // north parapet wall
  for (let px = -20; px <= 26; px += 9.2) {
    box(0.95, VY - Y1 - 1.0, 1.2, px, (VY - 1.0 + Y1) / 2, -11.4, 0x303a40, { parent: extGrp }); // support piers
    box(0.95, VY - Y1 - 1.0, 1.2, px, (VY - 1.0 + Y1) / 2, -14.2, 0x303a40, { parent: extGrp });
    // Steel H-frame catenary truss gantry (s3/30 & s78/88!)
    box(0.18, 4.8, 0.18, px, VY + 2.6, -10.3, 0x222a30, { parent: extGrp });
    box(0.18, 4.8, 0.18, px, VY + 2.6, -15.3, 0x222a30, { parent: extGrp });
    box(0.16, 0.14, 5.2, px, VY + 4.9, -12.8, 0x222a30, { parent: extGrp });
    box(0.12, 0.12, 5.2, px, VY + 4.4, -12.8, 0x222a30, { parent: extGrp });
  }
  for (const wz of [-11.5, -14.1]) addWire([-28, VY + 3.85, wz], [32, VY + 3.85, wz], 0.12, 0x182026, extGrp);
  // Lit 4-car Chuo commuter train (visible in s3/30, 76-01, s78/88!)
  for (let c = 0; c < 4; c++) {
    const cx = -11.5 + c * 9.8;
    box(9.2, 2.55, 2.15, cx, VY + 1.48, -11.6, 0x7e888e, { parent: trainGrp });
    box(9.22, 0.24, 2.18, cx, VY + 1.12, -11.6, 0xd87432, { parent: trainGrp }); // Chuo orange stripe
    for (let wx = -3.6; wx <= 3.6; wx += 1.2) {
      plane(0.86, 0.72, glow(0xffe09c), cx + wx, VY + 1.82, -10.51, 0, 0, trainGrp); // glowing warm carriage windows!
    }
  }

  // Opposite banded concrete apartment block across north lane + iconic green streetlamp (s4/33!)
  slab(-18, 22, Y1, 11.2, -23.5, -17.5, oppBlockMat, { parent: extGrp });
  cyl(0.045, 0.065, 9.2, -0.82, Y1 + 4.6, -6.8, 0x283238, { seg: 8, parent: extGrp });
  box(0.32, 0.09, 0.18, -0.68, 2.28, -6.8, glow(0x9ef0d0), { parent: extGrp }); // green-white streetlamp in s4/33!
}

// Subtle exterior rain streaks (hidden in world.js since rainGrp is inside extGrp)
{
  const pts = [];
  for (let i = 0; i < 420; i++) {
    const x = -12 + rnd() * 24;
    const y = -5.5 + rnd() * 14;
    const z = -9 + rnd() * 24;
    if (x > X0 - 0.3 && x < X1 + 0.3 && z > Z_N - 0.3 && z < Z_S + 0.3 && y > -0.2 && y < RH + 0.3) continue;
    pts.push(x, y, z, x - 0.06, y - 0.55, z + 0.03);
  }
  const geo = new THREE.BufferGeometry();
  geo.setAttribute('position', new THREE.Float32BufferAttribute(pts, 3));
  rainGrp.add(new THREE.LineSegments(geo, new THREE.LineBasicMaterial({ color: 0x9ec0d0, transparent: true, opacity: 0.28 })));
}

// ---------------------------------------------------------------- CAST FIGURES (articulated, zero floating!)
function makeFig({ h = 1.68, coat = 0xe4dcc6, hair = 0xd6ba82, skin = 0xdec0a4, trousers = 0x181c22, pose = 'stand', dress = false, bag = false, heldDress = false } = {}) {
  const g = new THREE.Group();
  const s = h / 1.68;
  const isSit = pose === 'sit', isFloor = pose === 'floor', isKneel = pose === 'kneel', isReach = pose === 'reach';
  let hipY = 0.80 * s;
  if (isStandOrReach()) {
    if (dress) {
      cyl(0.14 * s, 0.22 * s, 0.72 * s, 0, 0.50 * s, 0, coat, { seg: 12, cast: true, parent: g });
      cyl(0.045 * s, 0.038 * s, 0.22 * s, -0.07 * s, 0.11 * s, 0, skin, { parent: g });
      cyl(0.045 * s, 0.038 * s, 0.22 * s, 0.07 * s, 0.11 * s, 0, skin, { parent: g });
    } else {
      cyl(0.058 * s, 0.048 * s, 0.78 * s, -0.09 * s, 0.39 * s, 0, trousers, { cast: true, parent: g });
      cyl(0.058 * s, 0.048 * s, 0.78 * s, 0.09 * s, 0.39 * s, 0, trousers, { cast: true, parent: g });
    }
    box(0.08 * s, 0.05 * s, 0.18 * s, -0.09 * s, 0.025 * s, 0.04 * s, 0x141618, { parent: g });
    box(0.08 * s, 0.05 * s, 0.18 * s, 0.09 * s, 0.025 * s, 0.04 * s, 0x141618, { parent: g });
  } else if (isSit) {
    // Seated on toilet (seat y = 0.435): thighs horizontal forward (+z), lower legs vertical down to y = 0!
    hipY = 0.48;
    for (const sx of [-0.10 * s, 0.10 * s]) {
      box(0.11 * s, 0.11 * s, 0.42 * s, sx, 0.49, 0.18 * s, trousers, { parent: g }); // thigh
      cyl(0.052 * s, 0.044 * s, 0.44, sx, 0.22, 0.36 * s, trousers, { parent: g }); // shin down to y=0
      box(0.085 * s, 0.05, 0.18 * s, sx, 0.025, 0.41 * s, 0x141618, { parent: g }); // boot planted!
    }
  } else if (isKneel) {
    // Kneeling on tiled floor: shins flat on floor (y=0.055), thighs angled up from knee (+z=0.14) to hip (z=-0.04, y=0.38)
    hipY = 0.36;
    for (const sx of [-0.095 * s, 0.095 * s]) {
      box(0.10 * s, 0.09, 0.38 * s, sx, 0.045, -0.06 * s, trousers, { parent: g }); // shin flat on floor
      box(0.11 * s, 0.34, 0.14 * s, sx, 0.22, 0.04 * s, trousers, { rx: -0.45, parent: g }); // thigh
    }
  } else if (isFloor) {
    // Seated on floor/zabuton: hips at y=0.09, legs stretched/bent forward (+z)
    hipY = 0.11;
    for (const sx of [-0.10 * s, 0.10 * s]) {
      box(0.12 * s, 0.11, 0.44 * s, sx, 0.06, 0.20 * s, dress ? coat : trousers, { parent: g });
    }
  }
  function isStandOrReach() { return pose === 'stand' || pose === 'reach'; }
  const lean = isKneel ? 0.24 : isSit ? 0.16 : 0;
  const upper = new THREE.Group(); upper.position.set(0, hipY, isKneel ? 0.04 : 0); upper.rotation.x = lean; g.add(upper);
  const th = 0.56 * s;
  box(0.35 * s, th, 0.19 * s, 0, th / 2, 0, dress ? coat : coat, { cast: true, parent: upper });
  if (dress) box(0.28 * s, 0.11 * s, 0.195 * s, 0, th - 0.055 * s, 0, skin, { parent: upper }); // bare shoulders/neckline
  const topY = th;
  cyl(0.044 * s, 0.048 * s, 0.10 * s, 0, topY + 0.045 * s, 0, skin, { seg: 8, parent: upper });
  const armCol = dress ? skin : coat;
  const armRx = isReach ? -2.45 : isKneel ? -0.95 : heldDress ? -0.85 : isSit ? -0.58 : -0.10;
  const armY = isReach ? topY + 0.14 * s : isKneel ? topY - 0.16 * s : topY - 0.23 * s;
  const armZ = isReach ? 0.16 * s : isKneel ? 0.18 * s : heldDress ? 0.18 * s : isSit ? 0.12 * s : 0.02 * s;
  cyl(0.042 * s, 0.036 * s, 0.46 * s, -0.21 * s, armY, armZ, armCol, { rx: armRx, parent: upper });
  cyl(0.042 * s, 0.036 * s, 0.46 * s, 0.21 * s, armY, armZ, armCol, { rx: armRx, parent: upper });
  const hy = topY + 0.155 * s;
  const head = new THREE.Mesh(new THREE.SphereGeometry(0.106 * s, 12, 10), mat(skin));
  head.position.set(0, hy, 0); upper.add(head);
  const hairM = new THREE.Mesh(new THREE.SphereGeometry(0.114 * s, 12, 10, 0, Math.PI * 2, 0, Math.PI * 0.65), mat(hair));
  hairM.position.set(0, hy + 0.014 * s, -0.014 * s); upper.add(hairM);
  if (hair === 0xd6ba82) box(0.22 * s, 0.22 * s, 0.14 * s, 0, hy - 0.09 * s, -0.045 * s, hair, { parent: upper });
  if (bag) box(0.07, 0.14, 0.18, -0.26 * s, 0.02, 0.08, 0x141618, { parent: upper });
  if (heldDress) {
    box(0.32, 0.92, 0.035, 0, 0.05, 0.24, 0x72121e, { parent: upper }); // wine-red silk dress held against herself (s65/232!)
  }
  castGrp.add(g);
  return g;
}
const veraStand = makeFig({});
const veraReach = makeFig({ pose: 'reach' });
const veraHoldDress = makeFig({ heldDress: true });
const veraFloor = makeFig({ pose: 'floor' });
const veraKneel = makeFig({ pose: 'kneel' });
const veraRedStand = makeFig({ coat: 0x72121e, dress: true, bag: true });
const veraRedFloor = makeFig({ coat: 0x72121e, trousers: 0x72121e, pose: 'floor', dress: true });
const veraRedKneel = makeFig({ coat: 0x72121e, trousers: 0x72121e, pose: 'kneel', dress: true });
const jackStand = makeFig({ h: 1.80, coat: 0x181c20, hair: 0x262422, trousers: 0x121418 });
const jackSit = makeFig({ h: 1.80, coat: 0x2a3438, hair: 0x262422, trousers: 0x121418, pose: 'sit' });
const allFigs = [veraStand, veraReach, veraHoldDress, veraFloor, veraKneel, veraRedStand, veraRedFloor, veraRedKneel, jackStand, jackSit];

// ---------------------------------------------------------------- LIGHTING (kept to 5 PointLights for world.js pool!)
const hemi = new THREE.HemisphereLight(0x88a6ba, 0x2c261e, 0.78); scene.add(hemi);
const dir = new THREE.DirectionalLight(0xb2cadc, 0.58); dir.position.set(-4, 10, 12); scene.add(dir);
const ptLamp = new THREE.PointLight(0xffb45c, 2.5, 7.5, 1.6); ptLamp.position.set(-1.62, 1.28, -2.02); scene.add(ptLamp);
const ptWin = new THREE.PointLight(0x88b0c8, 1.4, 8.0, 1.6); ptWin.position.set(0.0, 1.45, -1.85); scene.add(ptWin);
const ptBath = new THREE.PointLight(0xffd084, 1.8, 5.2, 1.7); ptBath.position.set(1.22, 1.98, 2.92); scene.add(ptBath);
const ptWalk = new THREE.PointLight(0xc6ece2, 1.4, 6.2, 1.6); ptWalk.position.set(2.75, 2.08, 0.55); scene.add(ptWalk);
const ptKitch = new THREE.PointLight(0xffc678, 1.2, 4.8, 1.7); ptKitch.position.set(-0.60, 1.85, 3.05); scene.add(ptKitch);

// ---------------------------------------------------------------- CAMERAS V1-V12
const CAMS = [
  { id: 'V1', name: 'Main Room Master (s4/33, s79/91)', pos: [-0.08, 1.06, 1.62], target: [-0.04, 1.02, -2.50], mm: 27, ext: true },
  { id: 'V2', name: 'Bed & Floor Call (s36/208, s76/82)', pos: [0.54, 0.86, 1.48], target: [-0.62, 0.88, -2.10], mm: 26, ext: true },
  { id: 'V3', name: 'Entry Door Open (s52/218)', pos: [-0.90, 1.24, 1.28], target: [2.85, 1.08, 1.32], mm: 26, ext: true },
  { id: 'V4', name: 'Walkway Knock South (s52/541)', pos: [2.90, 1.36, -1.85], target: [2.42, 1.20, 1.35], mm: 28, ext: true },
  { id: 'V5', name: 'Bathroom Pink Water (s53/219)', pos: [1.28, 1.04, 1.26], target: [1.28, 0.84, 3.35], mm: 20, ext: false },
  { id: 'V6', name: 'Bath Phone OTS (s53/466, 539)', pos: [2.00, 0.90, 2.02], target: [0.92, 0.74, 2.84], mm: 19, ext: false },
  { id: 'V7', name: 'Wardrobe & Box (s65/487)', pos: [0.12, 1.34, 2.98], target: [-0.72, 1.18, -1.40], mm: 20, ext: true },
  { id: 'V8', name: 'Mirror POV Red Dress (s65/232)', pos: [2.04, 1.22, 0.22], target: [-1.45, 1.02, -0.30], mm: 24, ext: true },
  { id: 'V9', name: 'Walkway North & Viaduct (s78/88)', pos: [2.90, 1.34, 3.62], target: [2.72, 1.18, -1.80], mm: 26, ext: true },
  { id: 'V10', name: 'Reverse: Kitchen & Bath (S)', pos: [-0.08, 1.30, -1.95], target: [-0.04, 1.04, 3.60], mm: 22, ext: false },
  { id: 'V11', name: 'North Balcony Laundry (s3/32)', pos: [-1.92, 1.26, -2.92], target: [1.45, 1.18, -2.86], mm: 24, ext: true },
  { id: 'V12', name: 'Exterior 4F Block (s3/29-30)', pos: [0.00, -0.10, 18.6], target: [0.00, 0.20, 0.50], mm: 24, ext: true },
];

// ---------------------------------------------------------------- SCENE BLOCKING (BLOCKS[0..10]; [1] = world.js default!)
const BLOCKS = [
  { id: 'vera-empty', name: 'Empty Set', light: 'dusk', tv: 'weather', umb: true, tea: true, bedOut: false, box: 'ward', makeup: false, clutch: false, papers: false, env: false, s76: false, door: 0, bathDoor: 0, show: [], badges: ['EMPTY', 'SOFA:FOLDED', 'TV:WEATHER'] },
  { id: 's4-tea', name: 's4: Cold Tea & Phone', light: 'dusk', tv: 'weather', umb: true, tea: true, bedOut: false, box: 'ward', makeup: false, clutch: false, papers: false, env: false, s76: false, door: 0, bathDoor: 0, show: [[veraFloor, -0.78, 0.04, -0.62, Math.PI / 2, 'V', 'Vera']], badges: ['DUSK', 'SOFA:FOLDED', 'UMB:DRY'] },
  { id: 's4-window', name: 's4: At the Window', light: 'dusk', tv: 'news', umb: true, tea: true, bedOut: false, box: 'ward', makeup: false, clutch: false, papers: false, env: false, s76: false, door: 0, bathDoor: 0, show: [[veraStand, 0.24, 0, -1.88, Math.PI, 'V', 'Vera']], badges: ['DUSK', 'SOFA:FOLDED', 'TV:NEWS'] },
  { id: 's36-call', name: 's36: Night Phone Call', light: 'night', tv: 'off', umb: true, tea: false, bedOut: true, box: 'ward', makeup: false, clutch: false, papers: false, env: false, s76: false, door: 0, bathDoor: 0, show: [[veraFloor, -0.74, 0, 0.22, Math.PI / 2, 'V', 'Vera']], badges: ['NIGHT', 'BED:OUT', 'PHONE'] },
  { id: 's52-door', name: 's52: Pulls Jack In', light: 'dawn', tv: 'off', umb: true, tea: false, bedOut: false, box: 'ward', makeup: false, clutch: false, papers: false, env: false, s76: false, door: -1.42, bathDoor: 0, show: [[veraStand, 1.56, -0.036, 1.48, Math.PI * 0.65, 'V', 'Vera'], [jackStand, 2.58, 0, 1.32, -Math.PI / 2, 'J', 'Jack']], badges: ['DAWN', 'DOOR:OPEN', 'JACK IN'] },
  { id: 's53-bath', name: 's53: Pink Water', light: 'dawn', tv: 'off', umb: true, tea: false, bedOut: false, box: 'ward', makeup: false, clutch: false, papers: false, env: false, s76: false, door: 0, bathDoor: 1.88, show: [[jackSit, 0.80, 0, 2.68, Math.PI / 2, 'J', 'Jack'], [veraKneel, 1.72, 0, 2.68, -Math.PI / 2, 'V', 'Vera']], badges: ['DAWN', 'BATH L/R', 'PHONE LEDGE'] },
  { id: 's65-box', name: 's65: Top of Wardrobe', light: 'dusk', tv: 'off', umb: true, tea: false, bedOut: true, box: 'ward', makeup: false, clutch: false, papers: false, env: false, s76: false, door: 0, bathDoor: 0, chairAtWard: true, show: [[veraReach, -1.24, 0.46, 1.54, -Math.PI / 2, 'V', 'Vera']], badges: ['EVENING', 'BED:OUT', 'TOKYO BOX'] },
  { id: 's65-dress', name: 's65: Wine-Red Dress', light: 'dusk', tv: 'off', umb: true, tea: false, bedOut: true, box: 'bed-open', makeup: true, clutch: true, papers: false, env: false, s76: false, door: 0, bathDoor: 0, show: [[veraHoldDress, 0.08, 0, 0.22, Math.PI / 2, 'V', 'Vera']], badges: ['EVENING', 'BED:OUT', 'RED DRESS'] },
  { id: 's76-floor', name: 's76: Red Dress & Tape', light: 'night', tv: 'off', umb: false, tea: false, bedOut: true, box: 'none', makeup: false, clutch: false, papers: false, env: false, s76: true, door: 0, bathDoor: 0, show: [[veraRedFloor, -0.74, 0, 0.22, Math.PI * 0.42, 'V', 'Vera']], badges: ['NIGHT', 'BED:OUT', 'UMB:EMPTY'] },
  { id: 's78-envelope', name: 's78: No Name (Dawn)', light: 'dawn', tv: 'off', umb: false, tea: false, bedOut: false, box: 'none', makeup: false, clutch: false, papers: false, env: true, s76: false, door: 0, bathDoor: 0, show: [[jackStand, 2.84, 0, 1.32, -Math.PI / 2, 'J', 'Jack']], badges: ['DAWN', 'ENVELOPE', 'WALKWAY'] },
  { id: 's79-notebook', name: 's79: Father Notebook', light: 'dawn', tv: 'off', umb: false, tea: false, bedOut: false, box: 'none', makeup: false, clutch: false, papers: true, env: false, s76: false, door: 0, bathDoor: 0, show: [[veraRedKneel, -0.78, 0.04, -0.62, Math.PI / 2, 'V', 'Vera']], badges: ['DAWN', 'SOFA:FOLDED', 'NOTEBOOK'] },
];

const state = { light: 'dusk', tv: 'weather', umb: true, bedOut: false, door: 0, bathDoor: 0, plaque: '302', train: true, rain: true, blockIdx: 1 };

function applyVis({ showRoof = true, showNorth = true, showSouth = true, showWest = true, showEast = true, showExt = true } = {}) {
  roofGrp.visible = showRoof; northGrp.visible = showNorth; southGrp.visible = showSouth;
  westGrp.visible = showWest; eastGrp.visible = showEast; extGrp.visible = showExt;
}
function setState({ tv, umb, bedOut, door, bathDoor, plaque, train, rain, tea, box: boxMode, makeup, clutch, papers, env, s76, chairAtWard } = {}) {
  if (tv && tvMats[tv]) { state.tv = tv; tvScreen.material = tvMats[tv]; }
  if (typeof umb === 'boolean') { state.umb = umb; standUmb.visible = umb; }
  if (typeof bedOut === 'boolean') {
    state.bedOut = bedOut;
    bedExtGrp.visible = bedOut;
    bedExtGrp.position.x = bedOut ? 0.38 : 0;
    bedDressGrp.visible = bedOut;
    sofaDressGrp.visible = !bedOut;
    bedBack.position.set(bedOut ? 0.09 : 0.10, bedOut ? 0.63 : 0.68, 0);
    bedBack.rotation.z = bedOut ? -0.18 : -0.10;
    boxOnBed.position.set(bedOut ? 0.68 : 0.50, bedOut ? 0.56 : 0.54, -0.04);
    zabutonW.position.set(bedOut ? -0.02 : -0.80, 0.034, bedOut ? -0.62 : -0.62); // tucked under coffee table when bed is pulled out
  }
  if (typeof tea === 'boolean') teaLiquid.visible = tea;
  if (boxMode) {
    boxOnWard.visible = boxMode === 'ward';
    boxOnBed.visible = boxMode === 'bed' || boxMode === 'bed-open';
    dressInBox.visible = boxMode === 'bed';
  }
  if (typeof makeup === 'boolean') makeupGrp.visible = makeup;
  if (typeof clutch === 'boolean') clutchSbGrp.visible = clutch;
  if (typeof papers === 'boolean') papersGrp.visible = papers;
  if (typeof env === 'boolean') envMatMesh.visible = env;
  if (typeof s76 === 'boolean') s76FloorProps.visible = s76;
  if (typeof chairAtWard === 'boolean') {
    if (chairAtWard) { woodChair.position.set(-1.24, 0, 1.54); woodChair.rotation.y = Math.PI / 2; }
    else { woodChair.position.set(-1.18, 0, 2.66); woodChair.rotation.y = 0.35; }
  }
  if (typeof door === 'number') {
    state.door = door; entryPivot.rotation.y = door;
    doorGlowGrp.visible = Math.abs(door) < 0.05 && state.light === 'night';
  }
  if (typeof bathDoor === 'number') { state.bathDoor = bathDoor; bathDoorPivot.rotation.y = bathDoor; }
  if (plaque && plaqueMats[plaque]) { state.plaque = plaque; plaqueMesh.material = plaqueMats[plaque]; }
  if (typeof train === 'boolean') { state.train = train; trainGrp.visible = train; }
  if (typeof rain === 'boolean') { state.rain = rain; rainGrp.visible = rain; }
}
function setLight(mode) {
  state.light = mode;
  const isPlan = mode === 'plan', isNight = mode === 'night', isDawn = mode === 'dawn' || mode === 'day', isExt = mode === 'ext';
  scene.background.setHex(isPlan ? 0x1a2228 : isNight ? 0x091016 : isExt ? 0x4a6476 : isDawn ? 0x324654 : 0x1e2e3a);
  hemi.intensity = isPlan ? 2.2 : isExt ? 1.48 : isNight ? 0.32 : isDawn ? 0.96 : 0.78;
  dir.intensity = isPlan ? 1.0 : isExt ? 1.08 : isNight ? 0.18 : isDawn ? 0.62 : 0.48;
  ptLamp.intensity = isPlan ? 0.5 : isNight ? 0.45 : isDawn ? 0.85 : 2.6;
  ptWin.intensity = isPlan ? 0.4 : isNight ? 0.95 : isDawn ? 1.7 : 1.35;
  ptBath.intensity = isPlan ? 0.5 : 1.85;
  ptWalk.intensity = isPlan ? 0.4 : isNight ? 1.5 : 1.25;
  ptKitch.intensity = isPlan ? 0.5 : isNight ? 0.3 : 1.2;
  lampShade.material.color.setHex(isNight ? 0x483020 : 0xdc863e);
  bathBulb.material.color.setHex(isPlan ? 0xd8c89c : 0xffdc92);
  southLitWin.material.color.setHex(isNight ? 0x4c4034 : 0xffb652);
  ansLed.visible = isNight || state.blockIdx === 8;
  doorGlowGrp.visible = Math.abs(state.door) < 0.05 && isNight;
}
function placeBlock(b) {
  const idx = BLOCKS.indexOf(b);
  if (idx >= 0) state.blockIdx = idx;
  allFigs.forEach((f) => { f.visible = false; });
  for (const [f, x, y, z, ry] of b.show) { f.visible = true; f.position.set(x, y, z); f.rotation.y = ry; }
  setLight(b.light);
  setState({
    tv: b.tv, umb: b.umb, tea: b.tea, bedOut: !!b.bedOut, box: b.box, makeup: b.makeup, clutch: b.clutch,
    papers: b.papers, env: b.env, s76: b.s76, door: b.door, bathDoor: b.bathDoor,
    chairAtWard: !!b.chairAtWard,
  });
  bathPhone.visible = b.id === 's53-bath';
  tblPhone.visible = b.id !== 's53-bath' && b.id !== 's76-floor';
  basinGrp.visible = b.id === 's53-bath' || b.id === 'vera-empty';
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
function setOrthoCrop(x0, x1, z0, z1) {
  const cx = (x0 + x1) / 2, cz = (z0 + z1) / 2, cw = x1 - x0, ch = z1 - z0, asp = W / H;
  let hw = cw / 2, hh = ch / 2; if (cw / ch > asp) hh = hw / asp; else hw = hh * asp;
  ortho.left = -hw; ortho.right = hw; ortho.top = hh; ortho.bottom = -hh; ortho.updateProjectionMatrix();
  ortho.position.set(cx, 20, cz); ortho.up.set(0, 0, -1); ortho.lookAt(cx, 0, cz);
}

const CAM_BLOCK = { V1: 1, V2: 3, V3: 4, V4: 4, V5: 5, V6: 5, V7: 6, V8: 7, V9: 9, V10: 0, V11: 1, V12: 1 };
let curShot = 'views', lastMeta = {};

function frame(f = 0) {
  if (curShot === 'plan') {
    placeBlock(BLOCKS[0]); setState({ bathDoor: 1.55, door: -1.10 }); setLight('plan');
    applyVis({ showRoof: false, showNorth: true, showSouth: true, showWest: true, showEast: true, showExt: false });
    setOrthoCrop(-3.1, 4.3, -4.05, 4.75);
    renderer.render(scene, ortho);
    const a = proj([0, 0, 0], ortho), b = proj([1, 0, 0], ortho);
    lastMeta = {
      w: W, h: H, pxPerM: Math.hypot(b[0] - a[0], b[1] - a[1]),
      origin: a,
      bounds: {
        x0: proj([X0, 0, 0], ortho)[0], x1: proj([X1, 0, 0], ortho)[0],
        xw: proj([X_WALK, 0, 0], ortho)[0],
        zn: proj([0, 0, Z_N], ortho)[1], zs: proj([0, 0, Z_S], ortho)[1],
        zb: proj([0, 0, Z_BALC], ortho)[1], zm: proj([0, 0, Z_BATH], ortho)[1],
      },
      cams: CAMS.map((c) => ({ id: c.id, name: c.name, mm: c.mm, p: proj(c.pos, ortho), t: proj(c.target, ortho) })),
      labels: [
        ['N BALCONY + LAUNDRY', [-0.30, 0, -2.98], 'zone'],
        ['AC', [1.48, 0, -3.02], 'prop'],
        ['SLIDING GLASS', [0.0, 0, -2.36], 'prop'],
        ['SIDEBOARD', [-1.85, 0, -1.78], 'prop'],
        ['UMBRELLA', [-1.42, 0, -2.18], 'prop'],
        ['SOFA-BED', [-1.66, 0, -0.06], 'prop'],
        ['LOW TABLE', [-0.02, 0, -0.62], 'prop'],
        ['CRT TV', [1.62, 0, -1.96], 'prop'],
        ['CHAIR', [1.62, 0, -0.96], 'prop'],
        ['MIRROR', [1.88, 0, -0.22], 'prop'],
        ['WARDROBE', [-1.82, 0, 1.66], 'prop'],
        ['GENKAN', [1.68, 0, 1.00], 'zone'],
        ['DOOR 302', [2.46, 0, 1.44], 'door'],
        ['E WALKWAY', [2.88, 0, -0.60], 'zone'],
        ['SE BATHROOM', [1.32, 0, 3.04], 'zone'],
        ['TOILET (R)', [0.78, 0, 2.34], 'prop'],
        ['PHONE', [1.94, 0, 2.34], 'prop'],
        ['TUB', [1.32, 0, 3.52], 'prop'],
        ['KITCHENETTE', [-0.62, 0, 3.56], 'zone'],
        ['FRIDGE', [-1.85, 0, 3.50], 'prop'],
        ['WASH', [-1.86, 0, 2.74], 'prop'],
        ['LIT 3F WIN', [-0.60, 0, 4.10], 'door'],
      ].map(([txt, pt, kind]) => ({ txt, kind, p: proj(pt, ortho) })),
    };
  } else if (curShot === 'over') {
    const i = f % 4;
    if (i === 0) {
      placeBlock(BLOCKS[1]); setLight('dusk');
      applyVis({ showRoof: false, showNorth: true, showSouth: false, showWest: false, showEast: true, showExt: false });
      aim([-6.4, 7.2, 4.8], [0.2, 0.8, 0.6], 30);
      lastMeta = { title: 'A - SW Cutaway (s4 Dusk, Main Room)' };
    } else if (i === 1) {
      placeBlock(BLOCKS[5]); setLight('dawn');
      applyVis({ showRoof: false, showNorth: true, showSouth: false, showWest: true, showEast: false, showExt: false });
      aim([5.2, 6.2, 6.2], [0.4, 0.7, 1.8], 32);
      lastMeta = { title: 'B - SE Cutaway (s53 Bathroom, Corrected L/R)' };
    } else if (i === 2) {
      placeBlock(BLOCKS[0]); setState({ door: -1.1, bathDoor: 1.5 }); setLight('dusk');
      applyVis({ showRoof: false, showNorth: false, showSouth: true, showWest: false, showEast: true, showExt: false });
      aim([-5.6, 5.9, -6.2], [0.2, 0.8, 0.9], 30);
      lastMeta = { title: 'C - NW Reverse Cutaway (Kitchenette & Bath)' };
    } else {
      placeBlock(BLOCKS[1]); setLight('dawn');
      setState({ train: true, rain: true });
      hemi.intensity = 1.45; dir.intensity = 1.05;
      southLitWin.material.color.setHex(0xffc05c);
      scene.background.setHex(0x4a6476);
      applyVis({ showRoof: true, showNorth: true, showSouth: true, showWest: true, showEast: true, showExt: true });
      aim([5.8, 3.6, 18.8], [-0.4, 0.4, 0.0], 24);
      lastMeta = { title: 'D - Full 4F Showa Block, Stairs & Chuo Viaduct' };
    }
    renderer.render(scene, cam);
  } else if (curShot === 'views' || curShot === 'stills') {
    const c = CAMS[f % CAMS.length];
    const isEmpty = curShot === 'stills';
    const blkIdx = isEmpty ? 0 : (CAM_BLOCK[c.id] ?? 1);
    placeBlock(BLOCKS[blkIdx]);
    if (isEmpty) {
      if (c.id === 'V3') setState({ door: -1.42 });
      if (c.id === 'V5' || c.id === 'V6') setState({ bathDoor: 1.88 });
      if (c.id === 'V2') { setLight('night'); setState({ bedOut: true }); ptWin.intensity = 1.35; }
      if (c.id === 'V7') { setState({ bedOut: true }); }
      if (c.id === 'V4' || c.id === 'V5' || c.id === 'V6' || c.id === 'V9') setLight('dawn');
      if (c.id === 'V12') { setLight('dawn'); hemi.intensity = 1.45; dir.intensity = 1.05; southLitWin.material.color.setHex(0xffc05c); scene.background.setHex(0x4a6476); }
    } else {
      if (c.id === 'V2') ptWin.intensity = 1.35;
      if (c.id === 'V3') { ptWalk.intensity = 2.1; }
      if (c.id === 'V4') {
        setState({ door: 0 });
        jackStand.position.set(2.74, 0, 1.32); jackStand.rotation.y = -Math.PI / 2;
        veraStand.visible = false;
      }
      if (c.id === 'V12') { setLight('dawn'); hemi.intensity = 1.45; dir.intensity = 1.05; southLitWin.material.color.setHex(0xffc05c); scene.background.setHex(0x4a6476); }
    }
    setState({ train: c.id === 'V9' || c.id === 'V11' || c.id === 'V12', rain: c.id === 'V9' || c.id === 'V11' || c.id === 'V12' });
    applyVis({ showRoof: true, showNorth: true, showSouth: true, showWest: true, showEast: true, showExt: !!c.ext });
    if (c.id === 'V8') mirGrp.visible = false; // mirror's-eye reflection POV
    aim(c.pos, c.target, c.mm);
    renderer.render(scene, cam);
    if (c.id === 'V8') mirGrp.visible = true;
    lastMeta = { id: c.id, name: c.name, mm: c.mm, block: BLOCKS[blkIdx].name };
  } else if (curShot === 'block') {
    const b = BLOCKS[f % BLOCKS.length];
    placeBlock(b);
    setLight('plan');
    // Keep night/dawn/dusk cues subtle while readable in ortho blocking
    applyVis({ showRoof: false, showNorth: true, showSouth: true, showWest: true, showEast: true, showExt: false });
    setOrthoCrop(-2.9, 4.1, -3.7, 4.4);
    renderer.render(scene, ortho);
    lastMeta = {
      id: b.id, name: b.name, badges: b.badges || [],
      cast: b.show.map(([, x, y, z, ry, tag, lbl]) => ({
        tag, lbl, p: proj([x, y, z], ortho),
        f: proj([x + Math.sin(ry) * 0.65, y, z + Math.cos(ry) * 0.65], ortho),
      })),
    };
  }
  return renderer.domElement.toDataURL('image/png');
}

const meshCount = (() => { let n = 0; scene.traverse((o) => { if (o.isMesh) n++; }); return n; })();

window.GB = {
  ready: true,
  setShot: (s) => { curShot = s; },
  frame,
  meta: () => lastMeta,
  info: () => ({ w: W, h: H, cams: CAMS.length, blocks: BLOCKS.length, meshes: meshCount }),
  _viewer: { THREE, scene, renderer, cam, ortho, CAMS, BLOCKS, state, applyVis, setState, placeBlock, setLight, lensFov, groups, mirGrp },
};
