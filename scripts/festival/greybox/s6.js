// Grey-box motion guide: scene 6, the interview room (Nobody's Witness).
// Units are metres. x = east, y = up, z = south (north is -z). North is the wall with the frosted window.
// The room: x -1.8 .. 1.8, z -2.4 (window wall) .. 2.0 (camera side, door), ceiling 2.5.
// The table stands across the room (long axis east-west) at (0, -0.6). Vera sits at the west end facing east,
// Ishida at the east end facing west. The camera side is the south; the door is in the south wall.
//
// The animatic (shot 'anim', 4,925 frames = 205.21 s at 24 fps) runs the whole scene shot by shot on the
// Festival Cut's own clock and sound: 35 fixed cameras (SCAMS, one per shot), the blocking continuous from
// frame 0 to 4924. The shot table, the captions and the speaking come from ./s6/nw_s6.json, written by
// scripts/festival/animatic-track.ts from the Festival Cut (so a retime or a re-voice only needs a re-run
// of that script; the blocking times below are tied to that cut's frames).
// Rough on purpose: blocking, cameras and timing. Figures have no noses or eyes (the user: "we don't need
// noses and such fine details"); a darker patch on the front of the head shows where they look.
import * as THREE from 'three';

const W = 1280, H = 720;
const renderer = new THREE.WebGLRenderer({ antialias: true, preserveDrawingBuffer: true });
renderer.setPixelRatio(1);
renderer.setSize(W, H);
renderer.shadowMap.enabled = true;
renderer.shadowMap.type = THREE.PCFShadowMap;
document.body.appendChild(renderer.domElement);

const scene = new THREE.Scene();
const BG = 0x22262a;
scene.background = new THREE.Color(BG);

// Flat, even light so shapes read clearly: a cool room, one ceiling tube. Only figures and props cast shadows.
scene.add(new THREE.HemisphereLight(0xe4eae6, 0x3a3f3d, 1.15));
const lamp = new THREE.DirectionalLight(0xffffff, 1.15);
lamp.position.set(0.2, 2.45, -0.45);
lamp.target.position.set(0, 0, -0.6);
lamp.castShadow = true;
lamp.shadow.mapSize.set(2048, 2048);
Object.assign(lamp.shadow.camera, { left: -2.6, right: 2.6, top: 2.6, bottom: -2.6, near: 0.2, far: 6 });
lamp.shadow.bias = -0.0008;
scene.add(lamp, lamp.target);

const mats = {};
const mat = (c, opts = {}) => {
  const k = c + JSON.stringify(opts);
  return mats[k] || (mats[k] = new THREE.MeshLambertMaterial({ color: c, ...opts }));
};
const glow = (c) => new THREE.MeshBasicMaterial({ color: c });

function box(w, h, d, x, y, z, m, { cast = false, receive = true, parent = scene } = {}) {
  const b = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), typeof m === 'number' ? mat(m) : m);
  b.position.set(x, y, z);
  b.castShadow = cast; b.receiveShadow = receive;
  parent.add(b);
  return b;
}
function cyl(rt, rb, h, x, y, z, m, { cast = true, seg = 16, parent = scene } = {}) {
  const c = new THREE.Mesh(new THREE.CylinderGeometry(rt, rb, h, seg), typeof m === 'number' ? mat(m) : m);
  c.position.set(x, y, z);
  c.castShadow = cast; c.receiveShadow = true;
  parent.add(c);
  return c;
}

// ---------------------------------------------------------------- the room
const RX0 = -1.8, RX1 = 1.8, RZ0 = -2.4, RZ1 = 2.0, RH = 2.5;
const WALL = 0x94a09a, FLOOR = 0x5d6562, CEIL = 0xa3aaa6, TRIM = 0x2c312f;
const room = new THREE.Group(); scene.add(room);
box(RX1 - RX0 + 0.4, 0.08, RZ1 - RZ0 + 0.4, 0, -0.04, (RZ0 + RZ1) / 2, FLOOR, { parent: room });
const ceiling = box(RX1 - RX0 + 0.4, 0.08, RZ1 - RZ0 + 0.4, 0, RH + 0.04, (RZ0 + RZ1) / 2, glow(0x6f7773), { parent: room });
box(RX1 - RX0 + 0.4, RH, 0.1, 0, RH / 2, RZ0 - 0.05, WALL, { parent: room });      // north (window wall)
box(RX1 - RX0 + 0.4, RH, 0.1, 0, RH / 2, RZ1 + 0.05, WALL, { parent: room });      // south (camera side)
box(0.1, RH, RZ1 - RZ0 + 0.4, RX0 - 0.05, RH / 2, (RZ0 + RZ1) / 2, WALL, { parent: room });
box(0.1, RH, RZ1 - RZ0 + 0.4, RX1 + 0.05, RH / 2, (RZ0 + RZ1) / 2, WALL, { parent: room });
// skirting
box(RX1 - RX0, 0.1, 0.03, 0, 0.05, RZ0 + 0.015, TRIM, { parent: room });
box(RX1 - RX0, 0.1, 0.03, 0, 0.05, RZ1 - 0.015, TRIM, { parent: room });
box(0.03, 0.1, RZ1 - RZ0, RX0 + 0.015, 0.05, (RZ0 + RZ1) / 2, TRIM, { parent: room });
box(0.03, 0.1, RZ1 - RZ0, RX1 - 0.015, 0.05, (RZ0 + RZ1) / 2, TRIM, { parent: room });
// the door in the south wall (for the plan; she leaves by it at the end)
const DOOR = { x: -0.25, w: 0.86 };
box(DOOR.w, 2.05, 0.06, DOOR.x, 1.025, RZ1 - 0.04, 0x7b8480, { parent: room });

// the frosted window, wet with rain: a canvas texture, pale blue-grey with running drops
const WIN = { x: 0, y: 1.72, w: 0.86, h: 0.86 };
const frostTex = (() => {
  const c = document.createElement('canvas'); c.width = 256; c.height = 256;
  const g = c.getContext('2d');
  const grd = g.createLinearGradient(0, 0, 0, 256);
  grd.addColorStop(0, '#c3d3d8'); grd.addColorStop(0.5, '#9fb9c4'); grd.addColorStop(1, '#8aa7b3');
  g.fillStyle = grd; g.fillRect(0, 0, 256, 256);
  let seed = 7; const rnd = () => ((seed = (seed * 16807) % 2147483647) / 2147483647);
  for (let i = 0; i < 70; i++) {                                      // streaks
    const x = rnd() * 256, y0 = rnd() * 150, len = 40 + rnd() * 120;
    g.strokeStyle = `rgba(${210 + rnd() * 30 | 0},${225 + rnd() * 25 | 0},232,${0.25 + rnd() * 0.35})`;
    g.lineWidth = 1 + rnd() * 2.2;
    g.beginPath(); g.moveTo(x, y0); g.lineTo(x + (rnd() - 0.5) * 4, y0 + len); g.stroke();
  }
  for (let i = 0; i < 240; i++) {                                     // drops
    g.fillStyle = `rgba(235,244,248,${0.25 + rnd() * 0.5})`;
    g.beginPath(); g.arc(rnd() * 256, rnd() * 256, 0.8 + rnd() * 1.8, 0, 7); g.fill();
  }
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; return t;
})();
const winFrame = new THREE.Group(); winFrame.position.set(WIN.x, WIN.y, RZ0 + 0.01); room.add(winFrame);
box(WIN.w + 0.14, WIN.h + 0.14, 0.05, 0, 0, 0, 0x6e7674, { parent: winFrame });
box(WIN.w + 0.04, WIN.h + 0.04, 0.02, 0, 0, 0.026, 0x848d8a, { parent: winFrame });
const winGlass = new THREE.Mesh(new THREE.PlaneGeometry(WIN.w, WIN.h),
  new THREE.MeshBasicMaterial({ map: frostTex, color: 0xd6e2e6 }));
winGlass.position.set(0, 0, 0.04); winFrame.add(winGlass);
box(WIN.w + 0.2, 0.04, 0.12, 0, -WIN.h / 2 - 0.09, 0.045, 0x8b9390, { parent: winFrame });     // sill
box(0.02, 0.06, 0.03, -WIN.w / 2 - 0.03, 0, 0.05, 0x3b4140, { parent: winFrame });            // latch
// tissue box on the sill (nobody has touched it in years)
const sillY = WIN.y - WIN.h / 2 - 0.07;
const tbox = new THREE.Group(); tbox.position.set(0.12, sillY, RZ0 + 0.14); room.add(tbox);
box(0.24, 0.07, 0.1, 0, 0.035, 0, 0x9e7f58, { parent: tbox });
box(0.1, 0.05, 0.04, 0.0, 0.095, 0, 0xf1efe8, { parent: tbox }).rotation.z = 0.2;

// the ceiling tube
const tube = new THREE.Group(); tube.position.set(0, RH - 0.03, -0.45); room.add(tube);
box(1.2, 0.05, 0.17, 0, 0, 0, 0xc9cfcb, { parent: tube });
box(1.06, 0.035, 0.075, 0, -0.04, 0, glow(0xf8fbf2), { parent: tube });
box(0.22, 0.03, 0.14, 0.3, 0.0, -0.85, 0x8e9692, { parent: tube });                          // vent plate

// ---------------------------------------------------------------- the table, chairs, umbrella
const TABLE = { x: 0, z: -0.6, w: 1.32, d: 0.72, top: 0.735 };
const TY = TABLE.top + 0.024;                                        // table top surface
box(TABLE.w, 0.048, TABLE.d, TABLE.x, TABLE.top, TABLE.z, 0x8d938e);
box(TABLE.w - 0.12, 0.05, TABLE.d - 0.12, TABLE.x, TABLE.top - 0.045, TABLE.z, 0x50565a);
for (const sx of [-1, 1]) for (const sz of [-1, 1])
  box(0.04, TABLE.top - 0.02, 0.04, TABLE.x + sx * (TABLE.w / 2 - 0.09), (TABLE.top - 0.02) / 2, TABLE.z + sz * (TABLE.d / 2 - 0.07), 0x565c60);

function chair(x, z, ry) {
  const g = new THREE.Group(); g.position.set(x, 0, z); g.rotation.y = ry; scene.add(g);
  // local: the sitter faces +z, the back is at -z
  box(0.42, 0.055, 0.42, 0, 0.455, 0, 0xb3a68e, { cast: true, parent: g });
  const back = box(0.42, 0.36, 0.05, 0, 0.71, -0.2, 0xb3a68e, { cast: true, parent: g }); back.rotation.x = 0.1;
  for (const sx of [-0.19, 0.19]) for (const sz of [-0.19, 0.19])
    box(0.028, 0.45, 0.028, sx, 0.225, sz, 0x8b9093, { parent: g });
  for (const sx of [-0.19, 0.19])
    box(0.028, 0.62, 0.028, sx, 0.31, -0.21, 0x8b9093, { parent: g });
  return g;
}
const VERA_SEAT = new THREE.Vector3(-0.88, 0, TABLE.z);
const ISH_SEAT = new THREE.Vector3(0.88, 0, TABLE.z);
chair(VERA_SEAT.x, VERA_SEAT.z, Math.PI / 2);                       // faces east
chair(ISH_SEAT.x, ISH_SEAT.z, -Math.PI / 2);                        // faces west

// her pale-blue umbrella, hooked on the back of her chair
const umb = new THREE.Group(); scene.add(umb);
{
  const fabric = cyl(0.02, 0.05, 0.76, 0, 0.46, 0, 0xa6c6e0, { parent: umb });
  fabric.scale.z = 0.7;
  cyl(0.011, 0.011, 0.2, 0, 0.93, 0, 0x8a6242, { parent: umb, seg: 8 });
  const hook = box(0.075, 0.022, 0.022, 0.032, 1.02, 0, 0x8a6242, { parent: umb });
  hook.rotation.z = 0.0;
  box(0.016, 0.05, 0.016, 0.07, 0.995, 0, 0x8a6242, { parent: umb });
}
umb.position.set(-1.34, 0.02, -0.2);
umb.rotation.set(0.05, 0, 0.22);

// ---------------------------------------------------------------- figures
// A figure faces +z in its own space; its left is +x.
function figure({ height, coat, legs, skin, hair, kind }) {
  const r = { root: new THREE.Group() };
  const legLen = 0.46 * height, torsoLen = 0.29 * height;
  r.legLen = legLen;
  r.hips = new THREE.Group(); r.hips.position.y = legLen; r.root.add(r.hips);
  const add = (geo, m, parent, x = 0, y = 0, z = 0) => {
    const o = new THREE.Mesh(geo, typeof m === 'number' ? mat(m) : m); o.position.set(x, y, z);
    o.castShadow = true; o.receiveShadow = true; parent.add(o); return o;
  };
  const thighLen = 0.53 * legLen, shinLen = legLen - thighLen;
  r.thighLen = thighLen; r.shinLen = shinLen; r.torsoLen = torsoLen;
  for (const [k, x] of [['legL', 0.095], ['legR', -0.095]]) {
    r[k] = new THREE.Group(); r[k].position.x = x; r.hips.add(r[k]);
    add(new THREE.CapsuleGeometry(0.07, thighLen - 0.14, 4, 10), legs, r[k], 0, -thighLen / 2, 0);
    const knee = new THREE.Group(); knee.position.y = -thighLen; r[k].add(knee); r[k.replace('leg', 'knee')] = knee;
    add(new THREE.CapsuleGeometry(0.062, shinLen - 0.124, 4, 10), legs, knee, 0, -shinLen / 2, 0);
    add(new THREE.BoxGeometry(0.1, 0.06, 0.25), 0x2e2a28, knee, 0, -shinLen + 0.03, 0.055); // shoe, toe forward
  }
  r.spine = new THREE.Group(); r.hips.add(r.spine);
  const torso = add(new THREE.CylinderGeometry(0.19, 0.17, torsoLen, 16), coat, r.spine, 0, torsoLen / 2, 0);
  torso.scale.z = 0.62;
  const skirtLen = kind === 'vera' ? 0.42 : 0.12;
  const skirt = add(new THREE.CylinderGeometry(0.17, 0.21, skirtLen, 16), coat, r.spine, 0, -skirtLen / 2 + 0.02, 0);
  skirt.scale.z = 0.72;
  if (kind === 'vera') {                                             // cream turtleneck showing at the front
    const knit = add(new THREE.BoxGeometry(0.15, torsoLen * 0.78, 0.04), 0xd9d2bd, r.spine, 0, torsoLen * 0.5, 0.098);
    knit.receiveShadow = true;
    add(new THREE.CylinderGeometry(0.068, 0.08, 0.08, 12), 0xd9d2bd, r.spine, 0, torsoLen + 0.005, 0);
  } else {                                                           // pale shirt and jacket opening
    add(new THREE.BoxGeometry(0.14, torsoLen * 0.86, 0.04), 0xb9c1c8, r.spine, 0, torsoLen * 0.52, 0.098);
    add(new THREE.BoxGeometry(0.05, 0.07, 0.03), 0xa9b2ba, r.spine, 0, torsoLen + 0.01, 0.075);
  }
  for (const [k, s] of [['L', 1], ['R', -1]]) {
    const sh = new THREE.Group(); sh.position.set(s * 0.215, torsoLen - 0.045, 0); r.spine.add(sh);
    add(new THREE.SphereGeometry(0.06, 12, 8), coat, sh);
    add(new THREE.CapsuleGeometry(0.052, 0.2, 4, 10), coat, sh, 0, -0.15, 0);
    const el = new THREE.Group(); el.position.y = -0.29; sh.add(el);
    add(new THREE.CapsuleGeometry(0.046, 0.18, 4, 10), coat, el, 0, -0.13, 0);
    const wr = new THREE.Group(); wr.position.y = -0.255; el.add(wr);
    if (kind === 'vera') add(new THREE.CylinderGeometry(0.05, 0.054, 0.035, 10), 0xd9d2bd, wr, 0, 0.005, 0); // cuff
    else add(new THREE.CylinderGeometry(0.05, 0.054, 0.03, 10), 0xb9c1c8, wr, 0, 0.005, 0);
    add(new THREE.BoxGeometry(0.085, 0.13, 0.03), skin, wr, 0, -0.065, 0);            // flat hand, fingers along -y
    add(new THREE.BoxGeometry(0.024, 0.05, 0.028), skin, wr, s * 0.05, -0.035, 0).rotation.z = s * 0.5; // thumb, in the same plane
    r['shoulder' + k] = sh; r['elbow' + k] = el; r['wrist' + k] = wr;
  }
  r.neck = new THREE.Group(); r.neck.position.y = torsoLen; r.spine.add(r.neck);
  add(new THREE.CylinderGeometry(0.05, 0.056, 0.06, 12), skin, r.neck, 0, 0.02, 0);
  r.head = new THREE.Group(); r.head.position.y = 0.025; r.neck.add(r.head);
  add(new THREE.SphereGeometry(0.115, 24, 18), skin, r.head, 0, 0.118, 0);
  // No nose, eyes or brows (the user: "we don't need noses and such fine details"): a flat darker patch on
  // the front of the head says which way the face points.
  const face = add(new THREE.SphereGeometry(0.08, 16, 10), kind === 'vera' ? 0xa48c79 : 0x8d7767, r.head, 0, 0.11, 0.075);
  face.scale.set(1, 1.05, 0.5);
  if (kind === 'vera') {                                             // blonde bob with a fringe
    const top = add(new THREE.SphereGeometry(0.131, 24, 14), hair, r.head, 0, 0.132, -0.028);   // crown, set back so the face shows
    top.scale.set(1, 0.95, 1.02);
    const back = add(new THREE.SphereGeometry(0.128, 20, 14), hair, r.head, 0, 0.035, -0.045); // the bob, to the jaw
    back.scale.set(1.0, 1.5, 0.72);
    for (const s of [-1, 1]) {
      const side = add(new THREE.SphereGeometry(0.07, 14, 10), hair, r.head, s * 0.105, 0.05, -0.005);
      side.scale.set(0.62, 1.95, 1.15);
    }
    const fringe = add(new THREE.SphereGeometry(0.085, 16, 10), hair, r.head, 0, 0.212, 0.07);   // the fringe over her brow
    fringe.scale.set(1.26, 0.34, 0.5);
  } else {                                                           // short grey hair, receding a little
    const cap = add(new THREE.SphereGeometry(0.122, 24, 14), hair, r.head, 0, 0.132, -0.02);
    cap.scale.set(1, 1.0, 1.02); cap.rotation.x = -0.22;
  }
  return r;
}

const vera = figure({ height: 1.70, coat: 0x272b31, legs: 0x23262a, skin: 0xc9b29f, hair: 0xd8c58e, kind: 'vera' });
const ishida = figure({ height: 1.78, coat: 0x555b61, legs: 0x44484c, skin: 0xb59d8b, hair: 0x6f7377, kind: 'ishida' });
scene.add(vera.root, ishida.root);

const ease = (t, e) => e === 'lin' ? t : e === 'o' ? 1 - (1 - t) * (1 - t) : e === 'i' ? t * t : t * t * (3 - 2 * t);
function track(keys) {
  return (f) => {
    if (f <= keys[0][0]) return keys[0][1];
    for (let i = 1; i < keys.length; i++) {
      const [f1, v1, e] = keys[i], [f0, v0] = keys[i - 1];
      if (f <= f1) return v0 + (v1 - v0) * ease((f - f0) / (f1 - f0), e);
    }
    return keys[keys.length - 1][1];
  };
}
const clamp01 = (t) => Math.max(0, Math.min(1, t));
const span = (f, a, b, e = 'io') => ease(clamp01((f - a) / (b - a)), e);
const mixv = (a, b, t) => a + (b - a) * t;

function sit(r) {                                                    // seated on the chair
  r.hips.position.set(0, 0.50, 0);
  r.hips.rotation.set(0, 0, 0);
  r.legL.rotation.set(-1.5, 0, 0.05); r.legR.rotation.set(-1.5, 0, -0.05);
  r.kneeL.rotation.x = r.kneeR.rotation.x = 1.5;
}
function stand(r) {
  r.hips.position.set(0, r.legLen, 0);
  r.legL.rotation.set(0, 0, 0); r.legR.rotation.set(0, 0, 0);
  r.kneeL.rotation.x = r.kneeR.rotation.x = 0;
}
function arm(r, side, sx, sz, ex, wx = 0, wz = 0, sy = 0) {
  const s = side === 'L' ? 1 : -1;
  r['shoulder' + side].rotation.set(sx, sy, sz * s);
  r['elbow' + side].rotation.x = ex;
  r['wrist' + side].rotation.set(wx, 0, wz * s);
}

// ---------------------------------------------------------------- props
function canvasTex(w, h, draw) {
  const c = document.createElement('canvas'); c.width = w; c.height = h;
  draw(c.getContext('2d'), w, h);
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; return t;
}
// the form: MISSING PERSON, in Japanese with an English line beneath, ruled lines below
const formTex = canvasTex(256, 362, (g) => {
  g.fillStyle = '#ece9de'; g.fillRect(0, 0, 256, 362);
  g.fillStyle = '#3a3a38'; g.font = 'bold 20px sans-serif'; g.fillText('行方不明者届', 58, 30);
  g.font = '11px sans-serif'; g.fillText('MISSING PERSON', 76, 46);
  g.strokeStyle = '#8b897e'; g.lineWidth = 1;
  for (let i = 0; i < 9; i++) { g.strokeRect(24, 70 + i * 30, 208, 22); g.beginPath(); g.moveTo(72, 70 + i * 30); g.lineTo(72, 92 + i * 30); g.stroke(); }
  g.strokeStyle = '#3e3c38'; g.lineWidth = 2;
  for (let i = 0; i < 4; i++) { g.beginPath(); g.moveTo(80, 80 + i * 30); g.lineTo(150 + i * 14, 82 + i * 30); g.stroke(); }  // her fast, square hand
});
const form = new THREE.Mesh(new THREE.PlaneGeometry(0.21, 0.297), new THREE.MeshLambertMaterial({ map: formTex, side: THREE.DoubleSide }));
form.rotation.set(-Math.PI / 2, 0, 0.12); form.receiveShadow = true; scene.add(form);

// the passport photo of Mara: a young blonde woman
const photoTex = canvasTex(100, 128, (g) => {
  g.fillStyle = '#dfe4e6'; g.fillRect(0, 0, 100, 128);
  g.fillStyle = '#d9c48d'; g.beginPath(); g.ellipse(50, 52, 30, 38, 0, 0, 7); g.fill();         // hair
  g.fillStyle = '#c9b09d'; g.beginPath(); g.ellipse(50, 56, 19, 25, 0, 0, 7); g.fill();         // face
  g.fillStyle = '#d9c48d'; g.beginPath(); g.ellipse(50, 34, 24, 14, 0, 0, Math.PI * 2); g.fill();
  g.fillStyle = '#4a4f58'; g.beginPath(); g.ellipse(50, 108, 34, 26, 0, 0, 7); g.fill();        // coat
  g.fillStyle = '#e6e1d2'; g.fillRect(38, 84, 24, 16);                                          // collar
  g.fillStyle = '#6b6f74'; g.fillRect(40, 52, 5, 3); g.fillRect(55, 52, 5, 3);                 // eyes
  g.fillStyle = '#a06a62'; g.fillRect(46, 70, 8, 2);                                            // mouth
});
const photo = new THREE.Mesh(new THREE.PlaneGeometry(0.064, 0.08), new THREE.MeshLambertMaterial({ map: photoTex, side: THREE.DoubleSide }));
photo.castShadow = true; scene.add(photo);

// his card
const cardTex = canvasTex(180, 100, (g) => {
  g.fillStyle = '#f0efe9'; g.fillRect(0, 0, 180, 100);
  g.fillStyle = '#2f3237'; g.font = '600 22px sans-serif'; g.fillText('ISHIDA', 52, 52);
  g.fillStyle = '#7a7d80'; g.fillRect(20, 26, 38, 3); g.fillRect(20, 68, 60, 2); g.fillRect(112, 68, 44, 2);
});
const card = new THREE.Mesh(new THREE.PlaneGeometry(0.09, 0.05), new THREE.MeshLambertMaterial({ map: cardTex, side: THREE.DoubleSide }));
scene.add(card);

// the pen
const pen = new THREE.Group(); scene.add(pen);
cyl(0.0045, 0.0045, 0.13, 0, 0, 0, 0x2f5fb5, { parent: pen, seg: 8 });
cyl(0.0052, 0.0052, 0.022, 0, 0.072, 0.004, 0x2452a3, { parent: pen, seg: 8 });
box(0.004, 0.05, 0.005, 0.008, 0.055, 0, 0x2f5fb5, { parent: pen });

// the paper cup of tea, and its crushed self
const cup = new THREE.Group(); scene.add(cup);
{
  cyl(0.037, 0.027, 0.095, 0, 0, 0, 0xe8e1cc, { parent: cup });
  const tea = new THREE.Mesh(new THREE.CircleGeometry(0.032, 16), mat(0x8b5a22));
  tea.rotation.x = -Math.PI / 2; tea.position.y = 0.041; cup.add(tea);
  const rim = new THREE.Mesh(new THREE.TorusGeometry(0.037, 0.003, 6, 18), mat(0xe8e1cc));
  rim.rotation.x = Math.PI / 2; rim.position.y = 0.0475; cup.add(rim);
}
const cupCrushed = new THREE.Group(); scene.add(cupCrushed);
{
  const c1 = cyl(0.03, 0.026, 0.07, 0, 0.035, 0, 0xdcd4ba, { parent: cupCrushed }); c1.scale.set(1.35, 1, 0.72);
  const c2 = cyl(0.036, 0.03, 0.03, 0.004, 0.075, 0, 0xe8e1cc, { parent: cupCrushed, seg: 10 }); c2.rotation.z = 0.3; c2.scale.set(1.3, 1, 0.75);
  const tear = box(0.022, 0.05, 0.02, 0.028, 0.04, 0.018, 0x8b5a22, { parent: cupCrushed }); tear.rotation.z = 0.3;
}

// the wet patch of spilled tea
const puddle = new THREE.Mesh(new THREE.CircleGeometry(1, 28), new THREE.MeshLambertMaterial({ color: 0x8a5a22, transparent: true, opacity: 0.78 }));
puddle.rotation.x = -Math.PI / 2; puddle.receiveShadow = false; scene.add(puddle);

// the tissue
const tissue = new THREE.Group(); scene.add(tissue);
{
  const t1 = box(0.09, 0.02, 0.06, 0, 0, 0, 0xf0efe9, { parent: tissue, cast: true }); t1.rotation.y = 0.3;
  const t2 = box(0.07, 0.018, 0.05, 0.02, 0.014, 0.01, 0xf6f5ef, { parent: tissue, cast: true }); t2.rotation.y = -0.4;
}
const tissueDry = mat(0xf0efe9), tissueWet = mat(0xd8cfba);

// the wallet
const wallet = new THREE.Group(); scene.add(wallet);
box(0.105, 0.016, 0.078, 0, 0.008, 0, 0x23262a, { parent: wallet, cast: true });
box(0.105, 0.006, 0.03, 0, 0.018, -0.024, 0x2d3035, { parent: wallet });

// ---------------------------------------------------------------- the shot table (from the Festival Cut)
const LABELS = [
  'b118 empty room: a table, two chairs, rain on a frosted window',
  'b119 Ishida sets a paper cup of tea before Vera, then sits',
  'b120 Ishida: "You must be cold."',
  'b121 Vera watches him: his English is excellent',
  'b122 Vera: "I speak Japanese." — the officer phoned at once; she came',
  'b127 he slides a form across the table, and a pen',
  'b128 Ishida: "Name. Height. What she was wearing, if you know."',
  'b129 she fills it in; Ishida reads it upside down: "Voss. You grew up here?"',
  'b129 "And your parents? They are in America?" — "My father died." — "Here?"',
  'b129 "Here. When I was a child." — "Did your sister ever talk about him?"',
  'b137 the pen stops',
  'b137 Vera: "She was four. She doesn\'t remember him."',
  'b137 Ishida: "A recent photograph?"',
  'b141 Vera takes her wallet out, and a photograph from it',
  'b141 "She gave me two when she renewed. In case." — "In case."',
  'b145 he takes the photo, looks, sets it on the form, squares it',
  'b147 wide: "Thursday. At my apartment. We had dinner."',
  'b148 Ishida: "And how did she seem?"',
  'b149 Vera hesitates. "Normal."',
  'b151 Ishida: "Did she ever speak of your family?" — "No."',
  'b151 Ishida: "Did she mention Kanda? Friends there? Work?"',
  'b155 over Ishida\'s shoulder: "Kanda? No. Why —"',
  'b157 "The shootings. In Kanda. It was on the news."',
  'b157 "Is she hurt?"',
  'b157 "We have no reason to believe she is hurt."',
  'b157 "That\'s not the same as saying she isn\'t."',
  'b157 "Miss Voss —"',
  'b163 wide: "Is she dead?" — "Stop saying what you have no reason to believe"',
  'b167 the cup crumples in her fist; the tea runs across the table',
  'b168 "What I know is that two men were killed in Kanda..." — "May be."',
  'b173 "She is my sister. I have been calling her for days." — "Tell me."',
  'b176 rain on the window; the cup, the spill: "Go home, Miss Voss..."',
  'b179 he slides his card across the wet table; she takes it and goes',
  'b184 alone: he wipes the spilled tea, until there is no trace',
  'b185 the passport photo, dry at the edges, into his inside pocket',
];

let TRACK = null;                                                    // s6/nw_s6.json
const A_FRAMES = () => (TRACK ? TRACK.frames : 0);

// The speaking: 1 while a line of that speaker is sounding, with short ramps, from the track's lines.
function speakerAt(who) {
  return (F) => {
    const ms = F * (1000 / 24);
    let v = 0;
    for (const l of TRACK.lines) {
      if (l.speaker !== who) continue;
      const a = clamp01((ms - (l.startMs - 60)) / 120) * clamp01((l.endMs + 40 - ms) / 120);
      if (a > v) v = a;
    }
    return v;
  };
}
let sayVera = () => 0, sayIshida = () => 0;

// ---------------------------------------------------------------- blocking
// The scene's own clock, F = 0 .. 4924 (frame of the Festival Cut's scene 6, from b118).
// Key frames used below are the Festival Cut's: shot starts from the track, line starts from the sound.
const F = (s) => Math.round(s * 24);                                 // seconds on the scene clock -> frame

vera.root.rotation.y = Math.PI / 2;                                  // facing east
ishida.root.rotation.y = -Math.PI / 2;                               // facing west
vera.root.position.copy(VERA_SEAT);
ishida.root.position.copy(ISH_SEAT);

// ----- Vera: seated at the west end, then at the end she stands, takes her umbrella and goes
function poseVera(Fr) {
  const v = vera;
  const writing = clamp01((Fr - 782) / 20) * clamp01((1450 - Fr) / 12);          // pen in her right hand, writing
  const formUp = clamp01((Fr - 1455) / 12) * clamp01((1650 - Fr) / 14);         // the form held up a little, reading it
  const leanIn = 0.06 + 0.10 * span(Fr, 2879, 2999) * (1 - span(Fr, 3268, 3320)) + 0.05 * span(Fr, 3713, 3800) * (1 - span(Fr, 4280, 4400));
  const cold = 1 - span(Fr, 190, 260);                                          // early: hands folded in her lap
  v.hips.position.set(0, 0.50, 0);
  v.legL.rotation.set(-1.5, 0, 0.05); v.legR.rotation.set(-1.5, 0, -0.05);
  v.kneeL.rotation.x = v.kneeR.rotation.x = 1.5;
  v.spine.rotation.set(leanIn, 0.1 * span(Fr, 245, 300) * (1 - span(Fr, 720, 760)), 0);
  v.shoulderL.rotation.y = 0; v.shoulderR.rotation.y = 0;
  v.neck.rotation.set(0, 0, 0); v.head.rotation.set(0, 0, 0);

  // ---- arms
  // early: hands folded in her lap
  let L = { sx: -0.5, sz: -0.1, ex: -1.25, wx: 0.2 }, R = { sx: -0.5, sz: -0.1, ex: -1.25, wx: 0.2 };
  // writing: right forearm on the table (pen), left hand on the form
  const wr = { sx: -1.0, sz: -0.16, ex: -0.7, wx: 0.15 };
  L = blendArm(L, { sx: -0.84, sz: -0.2, ex: -0.88, wx: 0.1 }, clamp01((Fr - 760) / 20));
  R = blendArm(R, wr, clamp01((Fr - 770) / 15));
  // she writes: a small fast hand
  const scrib = writing * Math.sin(Fr * 1.9);
  R.ex += 0.035 * scrib; R.wx = 0.15 + 0.1 * writing * Math.sin(Fr * 1.9 + 1.0); R.sz += 0.03 * scrib;
  // the pen stops: she lifts the form a little, both hands on it (b137)
  if (formUp > 0) {
    L = blendArm(L, { sx: -0.78, sz: -0.2, ex: -1.05, wx: -0.5 }, formUp);
    R = blendArm(R, { sx: -0.74, sz: 0.12, ex: -1.02, wx: -0.45 }, formUp);
  }
  // wallet and photo (b141): right hand goes to her coat, brings the wallet out, opens it, lifts the photo
  const wal = span(Fr, 1635, 1648) * (1 - span(Fr, 1652, 1662));
  if (wal > 0) R = blendArm(R, { sx: -0.35, sz: 0.25, ex: -1.5, wx: 0.5 }, wal);
  const walTable = span(Fr, 1650, 1662) * (1 - span(Fr, 1668, 1682));
  if (walTable > 0) R = blendArm(R, { sx: -0.84, sz: -0.05, ex: -0.88, wx: 0.0 }, walTable);
  const lift = span(Fr, 1676, 1694) * (1 - span(Fr, 1800, 1820));
  if (lift > 0) {
    R = blendArm(R, { sx: -0.95, sz: 0.05, ex: -1.35, wx: -0.2 }, lift);
    L = blendArm(L, { sx: -0.6, sz: -0.2, ex: -0.8, wx: 0.1 }, lift);
  }
  // after he takes it: hands down on the table
  const restT = clamp01((Fr - 1820) / 20) * (1 - clamp01((Fr - 1635) / 10));
  if (restT > 0) { L = blendArm(L, { sx: -0.84, sz: -0.14, ex: -0.88, wx: 0.1 }, restT); R = blendArm(R, { sx: -0.84, sz: -0.14, ex: -0.88, wx: 0.1 }, restT); }
  // b163: she leans across the table and her right hand closes on the cup
  const reach = span(Fr, 3060, 3120) * (1 - span(Fr, 3200, 3240));
  const far = Math.max(reach, span(Fr, 1487, 1530) * (1 - span(Fr, 1560, 1600)));   // leaning across
  v.hips.position.z = 0.1 * reach;
  v.spine.rotation.x = leanIn + 0.26 * reach;
  if (reach > 0) {
    R = blendArm(R, { sx: -1.05, sz: 0.1, ex: -0.55, wx: 0.1 }, reach);
    L = blendArm(L, { sx: -0.84, sz: -0.12, ex: -0.86, wx: 0.1 }, reach);
  }
  // b168+: both hands flat on the table in front of her
  const flat = clamp01((Fr - 3240) / 20) * (1 - clamp01((Fr - 3520) / 20));
  if (flat > 0) { R = blendArm(R, { sx: -0.84, sz: -0.1, ex: -0.88, wx: 0.12 }, flat); L = blendArm(L, { sx: -0.84, sz: -0.1, ex: -0.88, wx: 0.12 }, flat); }
  // b173/b176: hands in her lap, clenched
  const lap = clamp01((Fr - 3700) / 20) * (1 - clamp01((Fr - 4460) / 20));
  if (lap > 0) { L = blendArm(L, { sx: -0.5, sz: -0.12, ex: -1.3, wx: 0.25 }, lap); R = blendArm(R, { sx: -0.5, sz: -0.12, ex: -1.3, wx: 0.25 }, lap); }
  // b179: right hand out for the card, takes it; left hand takes the wallet, the umbrella; she stands
  const takeCard = span(Fr, 4510, 4546) * (1 - span(Fr, 4560, 4572));
  if (takeCard > 0) R = blendArm(R, { sx: -1.15, sz: 0.02, ex: -0.45, wx: 0.1 }, takeCard);
  const takeWal = span(Fr, 4530, 4552) * (1 - span(Fr, 4558, 4570));
  if (takeWal > 0) L = blendArm(L, { sx: -0.9, sz: -0.2, ex: -0.78, wx: 0.1 }, takeWal);
  const grabUmb = span(Fr, 4564, 4584) * (1 - span(Fr, 4620, 4640));
  if (grabUmb > 0) L = blendArm(L, { sx: -0.55, sz: 0.3, ex: -0.35, wx: 0.0 }, grabUmb);
  const carry = clamp01((Fr - 4584) / 10) * (1 - span(Fr, 4692, 4702));
  if (carry > 0) L = blendArm(L, { sx: -0.15, sz: 0.22, ex: -0.25, wx: 0.0 }, carry);
  if (Fr > 4560) R = blendArm(R, { sx: -0.2, sz: -0.08, ex: -0.35, wx: 0.0 }, span(Fr, 4560, 4575));
  // idle hand beats while she talks
  const sv = sayVera(Fr);
  R.ex += 0.05 * sv * Math.sin(Fr / 4.5);
  arm(v, 'L', L.sx, L.sz, L.ex, L.wx, 0);
  arm(v, 'R', R.sx, R.sz, R.ex, R.wx, 0);

  // ---- standing up and going (between 4560 and 4700)
  if (Fr < 4560) {
    v.root.position.set(VERA_SEAT.x, 0, VERA_SEAT.z);
    v.root.rotation.y = Math.PI / 2 - 0.45 * span(Fr, 2900, 3000) * (1 - span(Fr, 3250, 3300));  // turns to him across the table
    v.root.rotation.y -= 0.25 * span(Fr, 4530, 4560);                                            // turns toward the door side
  } else {
    // stands, turns south, walks along the west side of the table to the door
    const up = span(Fr, 4560, 4588);
    stand(v);
    v.hips.position.y = mixv(0.50, v.legLen, up);
    v.legL.rotation.x = mixv(-1.5, 0, up); v.legR.rotation.x = mixv(-1.5, 0, up);
    v.kneeL.rotation.x = v.kneeR.rotation.x = mixv(1.5, 0, up);
    const path = [[4588, -1.06, -0.6], [4612, -0.98, 0.25], [4660, -0.55, 1.45], [4698, DOOR.x - 0.05, 2.35]];
    let i = 1; while (i < path.length - 1 && Fr > path[i][0]) i++;
    const [t0, x0, z0] = path[i - 1], [t1, x1, z1] = path[i];
    const u = clamp01((Fr - t0) / (t1 - t0));
    const x = mixv(x0, x1, u), z = mixv(z0, z1, u);
    v.root.position.set(x, 0, z);
    if (x1 !== x0 || z1 !== z0) {
      const want = Math.atan2(x1 - x0, z1 - z0);
      v.root.rotation.y = smoothAngle(v.root.rotation.y, want, clamp01((Fr - 4575) / 22));
    }
    let d = 0; for (let j = 1; j < i; j++) d += Math.hypot(path[j][1] - path[j - 1][1], path[j][2] - path[j - 1][2]);
    d += u * Math.hypot(x1 - x0, z1 - z0);
    const walk = clamp01((Fr - 4592) / 14) * clamp01((4696 - Fr) / 14);
    const ph = 2 * Math.PI * d / 1.15;
    v.legL.rotation.x = -0.4 * walk * Math.sin(ph); v.legR.rotation.x = 0.4 * walk * Math.sin(ph);
    v.kneeL.rotation.x = 0.5 * walk * Math.max(0, Math.sin(ph + 1.2)); v.kneeR.rotation.x = 0.5 * walk * Math.max(0, -Math.sin(ph + 1.2));
    v.hips.position.y = v.legLen + 0.014 * walk * (Math.abs(Math.cos(ph)) - 0.5);
    v.spine.rotation.x = 0.05;
    v.root.visible = Fr < 4698;
  }
  // ---- head: where she looks
  const down = clamp01((Fr - 803) / 30) * (1 - clamp01((Fr - 1436) / 14)) * 0.5                  // at the form
    + 0.42 * span(Fr, 1447, 1460) * (1 - span(Fr, 1560, 1575))                                   // the pen stops: still looking down
    + 0.5 * span(Fr, 1676, 1700) * (1 - span(Fr, 1795, 1820))                                    // the photo in her hands
    + 0.5 * span(Fr, 4560, 4580) * 0.5;                                                          // finding her feet
  const atCamSide = 0.25 * span(Fr, 2879, 2910) * (1 - span(Fr, 3260, 3300));                     // leaning in, to him
  v.neck.rotation.y = 0.35 * span(Fr, 1635, 1660) * (1 - span(Fr, 1820, 1850));
  v.head.rotation.x = down + 0.05 * sv * Math.sin(Fr / 6);
  v.head.rotation.z = 0.06 * span(Fr, 2093, 2105) * (1 - span(Fr, 2130, 2150));                  // a small tilt on "Normal."
  v.neck.rotation.x = atCamSide * 0.4;
  v.root.visible = Fr >= 53 && Fr < 4698;
}
function smoothAngle(a, b, t) {
  let d = ((b - a + Math.PI) % (2 * Math.PI) + 2 * Math.PI) % (2 * Math.PI) - Math.PI;
  return a + d * t;
}
function blendArm(a, b, t) {
  return { sx: mixv(a.sx, b.sx, t), sz: mixv(a.sz, b.sz, t), ex: mixv(a.ex, b.ex, t), wx: mixv(a.wx, b.wx, t) };
}

// ----- Ishida: stands at the table in b119 with the tea, sits, then all the interview, and is alone at the end
const ISH_STAND = new THREE.Vector3(0.68, 0, -0.14);
function poseIshida(Fr) {
  const m = ishida;
  const si = sayIshida(Fr);
  // how far he has to stretch across the table (0 = normal seated, 1 = right over it)
  const far = Math.max(
    span(Fr, 726, 742) * (1 - span(Fr, 786, 806)),
    span(Fr, 1790, 1812) * (1 - span(Fr, 1830, 1846)),
    span(Fr, 1826, 1842) * (1 - span(Fr, 1876, 1900)),
    span(Fr, 3253, 3262) * (1 - span(Fr, 3266, 3280)),
    span(Fr, 4440, 4452) * (1 - span(Fr, 4478, 4492)),
    span(Fr, 4478, 4494) * (1 - span(Fr, 4560, 4580)),
    span(Fr, 4726, 4742) * (1 - span(Fr, 4806, 4818)),
    span(Fr, 4832, 4844) * (1 - span(Fr, 4862, 4874)),
  );
  // ---- where he is: standing at his place in b119 (sets the cup down, straightens); at the cut to b120 he is seated
  if (Fr < 133) {
    stand0(m);
    m.root.position.copy(ISH_STAND);
    m.root.rotation.y = -Math.PI / 2 + 0.38;                       // facing her, turned a little to the cup
    const bend = clamp01((Fr - 53) / 16) * (1 - clamp01((Fr - 74) / 18));
    m.spine.rotation.set(0.58 * bend, 0, 0);
    arm(m, 'R', -0.5 - 0.55 * bend, 0.1, -0.9 - 0.3 * bend, -0.3 * bend, 0);
    arm(m, 'L', -0.1, -0.12, -0.2, 0, 0);
    m.neck.rotation.set(0, 0.2 * bend, 0); m.head.rotation.x = 0.3 * bend;
  } else {
    sit(m);
    m.root.position.set(ISH_SEAT.x, 0, ISH_SEAT.z);
    m.root.rotation.y = -Math.PI / 2;
    m.hips.position.z = 0.12 * far;
    const forward = (Fr) => 0.05 + 0.08 * span(Fr, 300, 340) * (1 - span(Fr, 720, 740))      // the long first answer
      + 0.14 * span(Fr, 726, 745) * (1 - span(Fr, 795, 815))                                  // the form and the pen
      + 0.08 * span(Fr, 803, 830) * (1 - span(Fr, 1440, 1460))                                // reading it upside down
      + 0.07 * span(Fr, 1580, 1600) * (1 - span(Fr, 1635, 1660))                              // "A recent photograph?"
      + 0.10 * span(Fr, 1825, 1845) * (1 - span(Fr, 1895, 1920))                              // the photo on the form
      + 0.1 * span(Fr, 2146, 2170) * (1 - span(Fr, 2330, 2360))
      + 0.06 * span(Fr, 2879, 2905) * (1 - span(Fr, 2950, 2990))
      + 0.16 * span(Fr, 3253, 3290) * (1 - span(Fr, 3640, 3690))                              // what I know
      + 0.15 * span(Fr, 3901, 3940) * (1 - span(Fr, 4220, 4270))
      + 0.1 * span(Fr, 4420, 4445) * (1 - span(Fr, 4460, 4480))                               // the card
      + 0.06 * span(Fr, 4723, 4745) * (1 - span(Fr, 4800, 4818))                              // wiping
      + 0.06 * span(Fr, 4835, 4860) * (1 - span(Fr, 4900, 4925));                              // the photo in his pocket
    m.spine.rotation.set(forward(Fr) + 0.42 * far + 0.012 * si * Math.sin(Fr / 7), 0, 0);
    m.hips.rotation.set(0, 0, 0);
    // ---- arms: resting on the table, with the actions of the scene
    let L = { sx: -0.84, sz: -0.14, ex: -0.86, wx: 0.12 }, R = { sx: -0.84, sz: -0.14, ex: -0.86, wx: 0.12 };
    // b127: right hand takes the form across and the pen
    const slide = span(Fr, 726, 742) * (1 - span(Fr, 786, 806));
    if (slide > 0) R = blendArm(R, { sx: -1.3, sz: 0.08, ex: -0.35, wx: 0.15 }, slide);
    // b145: takes the photo by the edges, sets it on the form, squares it
    const take = span(Fr, 1790, 1812) * (1 - span(Fr, 1842, 1856));
    if (take > 0) R = blendArm(R, { sx: -1.32, sz: 0.06, ex: -0.3, wx: -0.2 }, take);
    const square = span(Fr, 1842, 1856) * (1 - span(Fr, 1880, 1904));
    if (square > 0) R = blendArm(R, { sx: -1.32, sz: 0.08, ex: -0.3, wx: 0.05 }, square);
    // b163: a hand up, "Miss Voss —" (stop)
    const halt = span(Fr, 2836, 2850) * (1 - span(Fr, 2872, 2890));
    if (halt > 0) R = blendArm(R, { sx: -0.75, sz: 0.05, ex: -1.25, wx: -0.7 }, halt);
    // b167/b168: the tissue out onto the table (at 3253) — he puts it beside the spill
    const putT = span(Fr, 3253, 3262) * (1 - span(Fr, 3266, 3280));
    if (putT > 0) R = blendArm(R, { sx: -1.3, sz: 0.05, ex: -0.35, wx: 0.1 }, putT);
    // b168 long speech: right hand open, small beats
    const talkHand = span(Fr, 3253, 3290) * (1 - span(Fr, 3630, 3670));
    if (talkHand > 0) {
      R = blendArm(R, { sx: -0.95, sz: 0.12, ex: -0.95 - 0.12 * Math.sin(Fr / 9), wx: -0.2 }, talkHand);
    }
    // b173: quiet, hands still
    // b176: "Go home, Miss Voss..." — right hand opens out, then rests
    const goHome = span(Fr, 4264, 4290) * (1 - span(Fr, 4395, 4420));
    if (goHome > 0) R = blendArm(R, { sx: -0.98, sz: 0.16, ex: -0.9, wx: -0.35 }, goHome);
    // b179: the card from his inside pocket (left breast), onto the table, slid across
    const pocket = span(Fr, 4424, 4446) * (1 - span(Fr, 4452, 4464));
    if (pocket > 0) R = blendArm(R, { sx: -0.62, sz: -0.42, ex: -1.85, wx: 0.2 }, pocket);
    const place = span(Fr, 4450, 4462) * (1 - span(Fr, 4472, 4484));
    if (place > 0) R = blendArm(R, { sx: -1.28, sz: 0.06, ex: -0.38, wx: 0.12 }, place);
    const along = span(Fr, 4478, 4532);
    if (along > 0) {
      const r1 = { sx: -1.3, sz: 0.16, ex: -0.35, wx: 0.1 };
      R = Fr < 4560 ? blendArm(R, r1, clamp01((Fr - 4478) / 8) * (1 - span(Fr, 4534, 4556))) : R;
    }
    // b184: wiping the spill with the tissue (three slow sweeps), the puddle gone by 4810
    const wipe = span(Fr, 4726, 4740) * (1 - span(Fr, 4808, 4818));
    if (wipe > 0) {
      const u = clamp01((Fr - 4736) / 72);
      const sw = 0.08 + 0.5 * (u * 2 - (u < 0.5 ? 0 : 2 * (u - 0.5)));
      R = blendArm(R, { sx: -1.32 - 0.05 * Math.sin(u * Math.PI * 3), sz: sw, ex: -0.3, wx: 0.15 }, wipe);
    }
    // b185: picks up the photo (4835), looks at it, into his inside pocket (4890-4915)
    const pick = span(Fr, 4832, 4846) * (1 - span(Fr, 4858, 4872));
    if (pick > 0) R = blendArm(R, { sx: -1.32, sz: 0.12, ex: -0.3, wx: 0.1 }, pick);
    const look = span(Fr, 4858, 4872) * (1 - span(Fr, 4886, 4898));
    if (look > 0) R = blendArm(R, { sx: -0.98, sz: 0.02, ex: -1.35, wx: -0.25 }, look);
    const pocket2 = span(Fr, 4886, 4906) * (1 - span(Fr, 4918, 4925));
    if (pocket2 > 0) R = blendArm(R, { sx: -0.62, sz: -0.42, ex: -1.85, wx: 0.2 }, pocket2);
    arm(m, 'L', L.sx, L.sz, L.ex, L.wx, 0);
    arm(m, 'R', R.sx, R.sz, R.ex, R.wx, 0);
    m.R = R;
  }
  // ---- head: tends to look at Vera; reads the form; the beats
  if (Fr >= 140) {
    let down = 0, turn = 0;
    down += 0.12 * span(Fr, 133, 150) * (1 - span(Fr, 186, 206));                         // "You must be cold."
    down += 0.34 * span(Fr, 803, 830) * (1 - span(Fr, 1440, 1470));                       // reading her form upside down
    down += 0.24 * span(Fr, 1580, 1600) * (1 - span(Fr, 1635, 1655));
    down += 0.36 * span(Fr, 1825, 1850) * (1 - span(Fr, 1895, 1915));                     // the photo on the form
    down += 0.22 * span(Fr, 2015, 2035) * (1 - span(Fr, 2050, 2075));
    down += 0.3 * span(Fr, 2694, 2710) * (1 - span(Fr, 2760, 2790));                      // eyes lowered when she cries out
    down += 0.25 * span(Fr, 2879, 2905) * (1 - span(Fr, 3010, 3040));
    down += 0.3 * span(Fr, 3060, 3100) * (1 - span(Fr, 3260, 3300));                      // looking at the spill
    down += 0.3 * span(Fr, 4424, 4442) * (1 - span(Fr, 4456, 4470));                      // the card
    down += 0.4 * span(Fr, 4723, 4745) * (1 - span(Fr, 4800, 4818));                      // the wiping hand
    down += 0.3 * span(Fr, 4832, 4850) * (1 - span(Fr, 4886, 4904));                      // the photo
    turn = 0.18 * span(Fr, 726, 745) * (1 - span(Fr, 790, 815));
    turn += 0.2 * span(Fr, 2329, 2350) * (1 - span(Fr, 2410, 2430));                      // Kanda?
    turn -= 0.12 * span(Fr, 2836, 2850) * (1 - span(Fr, 2880, 2900));
    turn += 0.1 * span(Fr, 3253, 3290) * (1 - span(Fr, 3640, 3680));
    turn += 0.18 * span(Fr, 3901, 3940) * (1 - span(Fr, 4210, 4260));
    m.neck.rotation.set(0, turn, 0);
    m.head.rotation.set(down + 0.04 * si * Math.sin(Fr / 6.5), 0.06 * span(Fr, 2329, 2350) * (1 - span(Fr, 2410, 2430)), 0.05 * span(Fr, 2015, 2035) * (1 - span(Fr, 2060, 2080)));
    m.spine.rotation.y = 0.08 * span(Fr, 4424, 4450) * (1 - span(Fr, 4462, 4480));
  } else {
    m.neck.rotation.set(0, 0, 0); m.head.rotation.set(0, 0, 0);
  }
  m.root.visible = Fr >= 53;
}
function stand0(r) {
  r.hips.position.set(0, r.legLen, 0); r.hips.rotation.set(0, 0, 0);
  r.legL.rotation.set(0, 0, 0); r.legR.rotation.set(0, 0, 0);
  r.kneeL.rotation.x = r.kneeR.rotation.x = 0;
  r.spine.rotation.set(0, 0, 0); r.neck.rotation.set(0, 0, 0); r.head.rotation.set(0, 0, 0);
  r.root.visible = true;
}

// ---------------------------------------------------------------- props on the table, frame by frame
const CUP_START = new THREE.Vector3(0.26, TY, -0.42), CUP_VERA = new THREE.Vector3(-0.25, TY, -0.36);
const CUP_CRUSH = new THREE.Vector3(-0.26, TY, -0.35);
const FORM_MID = { x: -0.10, z: -0.16 }, FORM_AT = { x: -0.30, z: -0.16 }, PHOTO_ON_FORM = { x: -0.07, z: -0.225 };
const WALLET_AT = { x: -0.58, z: -0.02 };
const wOf = (o, x = 0, y = 0, z = 0) => new THREE.Vector3(x, y, z).applyMatrix4(o.matrixWorld);
const handR = (r) => wOf(r.wristR, 0, -0.09, 0.02);
const handL = (r) => wOf(r.wristL, 0, -0.09, 0.02);

function placeProps(Fr) {
  const v = vera, m = ishida;
  vera.root.updateMatrixWorld(true); ishida.root.updateMatrixWorld(true);

  // ---- cup: in his hand at the start, set down (75), nudged to her (770-792), taken (3070-3168), crushed (3178)
  if (Fr < 68) { cup.visible = (Fr >= 53); cupCrushed.visible = false; const h = handR(m); cup.position.set(h.x, Math.max(TY + 0.005, h.y - 0.01), h.z); }
  else if (Fr < 140) { cup.visible = true; cup.position.copy(CUP_START); }
  else if (Fr < 215) { const u = span(Fr, 140, 215); cup.position.lerpVectors(CUP_START, CUP_VERA, u); }
  else if (Fr < 3070) { cup.position.copy(CUP_VERA); }
  else if (Fr < 3150) { const u = span(Fr, 3070, 3150); cup.position.lerpVectors(CUP_VERA, CUP_CRUSH, u); }
  else if (Fr < 3178) { cup.position.copy(CUP_CRUSH); cup.rotation.z = 0.12 * span(Fr, 3150, 3178); }
  cup.visible = Fr >= 53 && Fr < 3178;
  cupCrushed.visible = Fr >= 3178;
  cupCrushed.position.copy(CUP_CRUSH);

  // ---- form: slides across at 726-762, then always on the table; tilted up in her hands 1455-1650
  const formOn = Fr >= 726;
  form.visible = formOn;
  if (formOn) {
    if (Fr < 766) {                                    // slid across to the middle, then drawn back to her to sign
      const u = span(Fr, 726, 746);
      const back = span(Fr, 750, 768);
      form.position.set(mixv(mixv(0.42, FORM_MID.x, u), FORM_AT.x, back), TY + 0.002, mixv(mixv(-0.40, FORM_MID.z, u), FORM_AT.z, back));
      form.rotation.set(-Math.PI / 2, 0, mixv(-0.2, 0.12, u));
    } else if (Fr >= 1455 && Fr < 1652) {
      // held up a little between her hands
      const u = span(Fr, 1455, 1467) * (1 - span(Fr, 1638, 1652));
      const a = handL(v), b = handR(v);
      const mid = a.clone().lerp(b, 0.5);
      form.position.set(mixv(FORM_AT.x, mid.x + 0.04, u), mixv(TY + 0.002, Math.max(TY + 0.02, mid.y - 0.02), u), mixv(FORM_AT.z, mid.z - 0.02, u));
      form.rotation.set(mixv(-Math.PI / 2, -1.05, u), 0, 0.12);
    } else {
      const sq = span(Fr, 1800, 1830);
      form.position.set(mixv(FORM_AT.x, FORM_MID.x, sq), TY + 0.002, FORM_MID.z);
      form.rotation.set(-Math.PI / 2, 0, 0.12);
    }
  }

  // ---- pen: slides with the form; in her right hand 785-1447 (writing), held until 1650, then on the table
  if (Fr < 726) pen.visible = false;
  else {
    pen.visible = true;
    if (Fr < 775) {
      const u = span(Fr, 726, 746), back = span(Fr, 752, 770);
      pen.position.set(mixv(mixv(0.3, FORM_MID.x - 0.06, u), FORM_AT.x - 0.08, back), TY + 0.014, mixv(-0.24, -0.06, back));
      pen.rotation.set(Math.PI / 2, 0, 0.65);
    } else if (Fr < 1652) {
      const h = handR(v);
      const tilt = -0.35 * (1 - clamp01((Fr - 785) / 20)) + 0.35 * clamp01((Fr - 1450) / 15) * (1 - clamp01((Fr - 1600) / 30));
      pen.position.copy(h).add(new THREE.Vector3(0.01, -0.02, -0.02));
      pen.rotation.set(0.35 + tilt, 0.15, 0.25);
    } else {
      pen.position.set(-0.52, TY + 0.012, -0.03);
      pen.rotation.set(Math.PI / 2, 0, 0.9);
    }
  }

  // ---- wallet: from her hand (1640) to the table (1652); taken up again at 4548
  if (Fr < 1635) wallet.visible = false;
  else if (Fr < 1652) { wallet.visible = true; const h = handR(v); wallet.position.set(h.x, h.y - 0.01, h.z); wallet.rotation.set(0, 0.5, 0); }
  else if (Fr < 4546) { wallet.visible = true; wallet.position.set(WALLET_AT.x, TY + 0.002, WALLET_AT.z); wallet.rotation.set(0, 0.4, 0); }
  else if (Fr < 4566) { wallet.visible = true; const h = handL(v); wallet.position.set(h.x, h.y, h.z); wallet.rotation.set(0, 0.5, 0.4); }
  else wallet.visible = false;

  // ---- photo: Vera's hand from 1674, lifted (1682), to Ishida's hand (1800-1814), onto the form (1858);
  //      then flat until 4834, his hand to read it (4862-4886), inside his pocket (4908)
  if (Fr < 1674) photo.visible = false;
  else {
    photo.visible = true;
    if (Fr < 1800) {                                   // in her right hand, held up upright, facing east
      const h = handR(v);
      const u = span(Fr, 1674, 1692);
      photo.position.set(h.x + 0.02, h.y + 0.07 * u + 0.03, h.z - 0.03);
      photo.rotation.set(0, Math.PI / 2, 0.0);
    } else if (Fr < 1814) {                             // passed to him
      const u = span(Fr, 1800, 1814);
      const a = handR(v), b = handR(m);
      photo.position.lerpVectors(a.clone().setY(a.y + 0.06), b.clone().setY(b.y + 0.0), u);
      photo.rotation.set(0, Math.PI / 2, 0);
    } else if (Fr < 1858) {                             // in his hand over the form
      const h = handR(m);
      const u = span(Fr, 1814, 1858);
      photo.position.set(mixv(h.x, PHOTO_ON_FORM.x, u * 0.9), mixv(h.y + 0.02, TY + 0.004, u), mixv(h.z, PHOTO_ON_FORM.z, u * 0.9));
      photo.rotation.set(-Math.PI / 2 * u, Math.PI / 2 * (1 - u), 0);
    } else if (Fr < 4834) {
      photo.position.set(PHOTO_ON_FORM.x, TY + 0.004, PHOTO_ON_FORM.z); photo.rotation.set(-Math.PI / 2, 0, 0.12 + 0.1);
    } else if (Fr < 4908) {                             // picked up, looked at, to the pocket
      const h = handR(m);
      const up = span(Fr, 4834, 4866);
      photo.position.set(mixv(PHOTO_ON_FORM.x, h.x, up), mixv(TY + 0.004, h.y + 0.04, up), mixv(PHOTO_ON_FORM.z, h.z - 0.02, up));
      photo.rotation.set(mixv(-Math.PI / 2, 0, up), mixv(0, Math.PI / 2, up), 0);
    } else photo.visible = false;
  }

  // ---- card: his hand from 4444, placed (4456), slid across (4480-4532), Vera takes it (4548), pocket (4564)
  if (Fr < 4444) card.visible = false;
  else if (Fr < 4456) { card.visible = true; const h = handR(m); card.position.set(h.x, h.y + 0.01, h.z); card.rotation.set(0, 0.3, 0); }
  else if (Fr < 4480) { card.visible = true; card.position.set(0.30, TY + 0.002, -0.40); card.rotation.set(-Math.PI / 2, 0, 0.1); }
  else if (Fr < 4546) {
    const u = span(Fr, 4480, 4532);
    card.visible = true;
    card.position.set(mixv(0.26, -0.10, u), TY + 0.002, mixv(-0.30, -0.28, u)); card.rotation.set(-Math.PI / 2, 0, 0.1);
  } else if (Fr < 4566) { card.visible = true; const h = handR(v); card.position.set(h.x, h.y, h.z); card.rotation.set(0.2, 0.4, 0); }
  else card.visible = false;

  // ---- puddle: grows 3172-3253, wiped away 4736-4810
  if (Fr < 3172) puddle.visible = false;
  else {
    puddle.visible = true;
    const grow = span(Fr, 3172, 3253, 'o');
    const wiped = span(Fr, 4738, 4808);
    const rad = (0.03 + 0.165 * grow) * (1 - wiped * 0.97);
    puddle.scale.set(rad * 1.25, rad * 0.92, 1);
    puddle.position.set(-0.17, TY + 0.003, -0.31);
    puddle.rotation.z = 0.5;
  }

  // ---- tissue: put on the table at 3254, used to wipe 4730-4810, left wet at 4812
  const tissueMat = Fr > 4780 ? tissueWet : tissueDry;
  tissue.traverse((o) => { if (o.isMesh) o.material = tissueMat; });
  if (Fr < 3254) tissue.visible = false;
  else {
    tissue.visible = true;
    if (Fr < 4728) { tissue.position.set(0.08, TY + 0.012, -0.30); tissue.rotation.set(0, 0.3, 0); }
    else if (Fr < 4812) {
      const h = handR(m);
      const u = clamp01((Fr - 4736) / 72);
      tissue.position.set(h.x + 0.02, TY + 0.016, h.z - 0.03);
      tissue.rotation.set(0, 0.3 + u * 2, 0);
    } else { tissue.position.set(-0.02, TY + 0.014, -0.26); tissue.rotation.set(0, 1.1, 0); }
  }

  // ---- umbrella: leaning on her chair until she takes it (4584), carried down in her left hand, gone at 4698
  if (Fr < 4584) {
    umb.visible = Fr >= 53;
    umb.position.set(-1.34, 0.02, -0.2); umb.rotation.set(0.05, 0, 0.22);
  } else if (Fr < 4698) {
    umb.visible = true;
    const h = handL(v);
    umb.position.set(h.x, h.y - 0.62, h.z);
    umb.rotation.set(0.08, v.root.rotation.y, 0.12);
  } else umb.visible = false;
}

// ---------------------------------------------------------------- the 35 cameras, one per shot
// [first frame, position, target, lens mm, name] — the names are the shot labels; fill from the track on load.
const SCAM_SPECS = [
  // idx  beat        pos                    target                 lens  camera
  [0,  [0.00, 1.24, 1.96], [0.00, 0.94, -1.20], 19],   // b118 empty room, wide from the door side
  [1,  [0.10, 1.24, 1.96], [0.00, 0.94, -1.00], 20],    // b119 he sets the cup down and straightens, she waits
  [2,  [0.24, 1.17, 0.80], [0.86, 1.13, -0.56], 50],    // b120 Ishida, MCU: "You must be cold."
  [3,  [0.30, 1.14, 0.18], [-0.22, 0.80, -0.38], 50],   // b121 insert: the tea set before her
  [4,  [1.12, 1.42, -0.26], [-0.90, 1.10, -0.56], 58],  // b122 over Ishida's shoulder onto Vera
  [5,  [0.14, 1.36, 0.80], [-0.06, 0.82, -0.36], 30],   // b127 the form and pen slide across
  [6,  [-0.98, 1.42, 0.08], [0.86, 1.09, -0.60], 58],   // b128 over Vera's shoulder onto Ishida
  [7,  [0.10, 1.36, 0.82], [-0.08, 0.82, -0.36], 30],   // b129 she writes; he reads upside down
  [8,  [0.22, 1.17, 0.80], [0.86, 1.13, -0.56], 50],    // b129 Ishida: your parents?
  [9,  [0.00, 1.26, 1.30], [0.02, 0.96, -0.80], 30],    // b129 mid two-shot: "Here. When I was a child."
  [10, [0.14, 1.14, 0.66], [-0.86, 1.10, -0.52], 50],   // b137 the pen stops
  [11, [0.12, 1.14, 0.68], [-0.86, 1.10, -0.52], 52],   // b137 Vera: she was four
  [12, [0.14, 1.14, 0.66], [-0.86, 1.10, -0.52], 50],   // b137 Ishida: a recent photograph?
  [13, [-0.20, 1.20, 0.40], [-0.56, 0.94, -0.24], 45],  // b141 the wallet out, the photograph
  [14, [1.10, 1.40, -0.30], [-0.88, 1.12, -0.54], 58],  // b141 over Ishida's shoulder: she gave me two
  [15, [0.06, 1.30, 0.44], [-0.10, 0.80, -0.28], 36],   // b145 the photo squared to the form
  [16, [0.00, 1.24, 1.96], [0.00, 0.94, -1.20], 19],    // b147 wide: Thursday. At my apartment.
  [17, [0.00, 1.26, 1.30], [0.02, 0.96, -0.80], 30],    // b148 mid two-shot: and how did she seem?
  [18, [0.00, 1.24, 1.96], [0.00, 0.94, -1.20], 19],    // b149 wide: Vera hesitates. Normal.
  [19, [0.22, 1.17, 0.80], [0.86, 1.13, -0.56], 50],    // b151 Ishida: did she ever speak of your family?
  [20, [0.21, 1.17, 0.80], [0.86, 1.13, -0.56], 52],    // b151 Ishida: did she mention Kanda?
  [21, [1.16, 1.28, -0.30], [-0.86, 1.14, -0.52], 42],  // b155 over Ishida's shoulder: Kanda? No. Why —
  [22, [0.14, 1.14, 0.66], [-0.86, 1.10, -0.52], 55],   // b157 Vera: the shootings. In Kanda.
  [23, [0.12, 1.14, 0.68], [-0.86, 1.10, -0.52], 70],   // b157 Is she hurt?
  [24, [0.14, 1.14, 0.66], [-0.86, 1.10, -0.52], 55],   // b157 Ishida: no reason to believe she is hurt
  [25, [0.12, 1.14, 0.68], [-0.86, 1.10, -0.52], 70],   // b157 that's not the same as saying she isn't
  [26, [0.14, 1.14, 0.66], [-0.86, 1.10, -0.52], 55],   // b157 Miss Voss —
  [27, [0.00, 1.24, 1.96], [0.00, 0.94, -1.10], 19],    // b163 wide: Is she dead?
  [28, [-0.06, 1.02, 0.30], [-0.24, 0.84, -0.34], 42],  // b167 the cup crumples; tea across the table
  [29, [-1.02, 1.42, -0.26], [0.86, 1.10, -0.56], 58],  // b168 over Vera's shoulder: what I know
  [30, [0.00, 1.26, 1.30], [0.02, 0.96, -0.80], 30],    // b173 mid two-shot: she is my sister
  [31, [0.46, 0.98, 0.18], [-0.22, 0.86, -0.70], 30],   // b176 the crushed cup, the spill, the window: go home
  [32, [0.10, 1.24, 0.44], [-0.10, 0.82, -0.36], 34],   // b179 the card slid across; she takes it, stands
  [33, [-0.32, 0.98, 0.42], [-0.14, 0.80, -0.32], 40],  // b184 alone: he wipes the spilled tea
  [34, [-0.56, 1.20, 0.46], [0.86, 1.14, -0.62], 55],   // b185 the photo into his inside pocket
];
let SCAMS = [];
function buildCams() {
  SCAMS = TRACK.shots.map((s, i) => {
    const spec = SCAM_SPECS[i];
    return { frame: s.startFrame, pos: spec[1], target: spec[2], mm: spec[3], label: LABELS[i] ?? `${s.beatId} ${s.board}` };
  });
}

const lensFov = (mm) => 2 * Math.atan(10.125 / mm) * 180 / Math.PI;   // 36 x 20.25 mm (16:9) frame
const cam = new THREE.PerspectiveCamera(lensFov(35), W / H, 0.05, 60);

// ---------------------------------------------------------------- the animatic
let animOn = false;
let curShot = 0;
function frameAnim(F) {
  animOn = true;
  let i = 0;
  for (let k = 0; k < SCAMS.length; k++) if (F >= SCAMS[k].frame) i = k;
  curShot = i;
  const c = SCAMS[i];
  poseVera(F);
  poseIshida(F);
  placeProps(F);
  cam.fov = lensFov(c.mm);
  cam.position.set(...c.pos);
  cam.lookAt(...c.target);
  cam.updateProjectionMatrix();
  scene.fog = null;
}

// the caption bar under each shot (bottom-left, black, white text as in the scene 1 animatic)
const overlay = document.createElement('canvas'); overlay.width = W; overlay.height = H;
const octx = overlay.getContext('2d');
function drawOverlay() {
  octx.drawImage(renderer.domElement, 0, 0);
  if (!animOn || !SCAMS.length) return;
  const text = SCAMS[curShot].label;
  let px = 38;
  octx.font = `600 ${px}px DejaVu Sans, sans-serif`;
  let tw = octx.measureText(text).width;
  while (tw > W - 56 && px > 20) { px -= 2; octx.font = `600 ${px}px DejaVu Sans, sans-serif`; tw = octx.measureText(text).width; }
  const padX = 18, h = px + 22, x0 = 18, y1 = H - 18, y0 = y1 - h;
  octx.font = `600 ${px}px DejaVu Sans, sans-serif`;
  octx.fillStyle = 'rgba(20,22,26,0.82)';
  octx.fillRect(x0, y0, tw + padX * 2, h);
  octx.fillStyle = '#ffffff';
  octx.textBaseline = 'middle';
  octx.fillText(text, x0 + padX, y0 + h / 2 + 1);
}

// ---------------------------------------------------------------- the plan (top-down, north up) for a still
const annot = new THREE.Group(); annot.visible = false; scene.add(annot);
function label3d(text, x, y, z, scale = 1, color = '#ffffff', bg = 'rgba(20,22,26,0.82)') {
  const c = document.createElement('canvas'); const g = c.getContext('2d');
  const px = 40; g.font = `600 ${px}px DejaVu Sans, sans-serif`;
  const tw = g.measureText(text).width; c.width = Math.ceil(tw + 36); c.height = 64;
  g.font = `600 ${px}px DejaVu Sans, sans-serif`;
  g.fillStyle = bg; g.fillRect(0, 0, c.width, c.height);
  g.fillStyle = color; g.textBaseline = 'middle'; g.fillText(text, 18, 34);
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace;
  const sp = new THREE.Sprite(new THREE.SpriteMaterial({ map: t, depthTest: false, depthWrite: false }));
  const hgt = 0.26 * scale; sp.scale.set(hgt * c.width / c.height, hgt, 1); sp.position.set(x, y, z);
  sp.renderOrder = 10; annot.add(sp); return sp;
}
function planLabels() {
  label3d('WINDOW (frosted, rain) + tissue box', 0, 0.1, RZ0 - 0.30, 1.0);
  label3d('VERA', -0.88, 0.1, -1.22, 1.0);
  label3d('ISHIDA', 0.88, 0.1, -1.22, 1.0);
  label3d('TABLE', -0.02, 0.1, 0.22, 0.85);
  label3d('umbrella', -1.42, 0.1, 0.42, 0.7);
  label3d('DOOR (she leaves, b179)', DOOR.x, 0.1, RZ1 + 0.34, 0.9);
  label3d('camera side: b118/b119/b147/b149/b163 wide from here; others over a shoulder or on the table',
    0, 0.1, RZ1 + 0.56, 0.72, '#ffb37a');
  label3d('N (north is up)', -2.42, 0.1, RZ0 + 0.05, 0.9, '#ffffff', 'rgba(190,60,60,0.9)');
  // camera marks: the wide, the two over-the-shoulder cameras, the table inserts
  const marks = [[0.0, 1.9, 'b118 wide'], [1.12, -0.26, 'b122 OTS'], [-1.02, -0.26, 'b168 OTS'], [0.14, 0.8, 'b127/b129'], [-0.02, 0.3, 'b167']];
  for (const [x, z, nm] of marks) {
    const box3 = new THREE.Mesh(new THREE.BoxGeometry(0.14, 0.12, 0.18), new THREE.MeshBasicMaterial({ color: 0xff8a3d, depthTest: false }));
    box3.position.set(x, 0.08, z); annot.add(box3);
    label3d(nm, x + (x > 0.3 ? 0.5 : x < -0.3 ? -0.5 : 0), 0.1, z + 0.22, 0.5, '#ffb37a');
  }
}
function setPlan(on) {
  animOn = !on;
  annot.visible = on;
  ceiling.visible = !on;                                            // roof and tube off in the plan
  tube.visible = !on;
  winFrame.visible = !on;
}
function renderPlan() {
  // pose the two figures at b118's end (the room before they sit is empty, so pose them mid-scene instead)
  poseVera(2950); poseIshida(2950); placeProps(2950);
  cam.up.set(0, 0, -1);
  cam.fov = 30;
  cam.position.set(0, 10.8, -0.15);
  cam.lookAt(0, 0, -0.15);
  cam.updateProjectionMatrix();
  scene.fog = null;
}

// ---------------------------------------------------------------- jobs
let shot = 'anim';
const SHOTS = {
  anim: () => { setPlan(false); frameAnim(0); },
  plan: () => { setPlan(true); planLabels(); renderPlan(); },
};

async function boot() {
  const res = await fetch('./s6/nw_s6.json');
  TRACK = await res.json();
  if (TRACK.shots.length !== LABELS.length || TRACK.shots.length !== SCAM_SPECS.length)
    throw new Error(`labels ${LABELS.length}, specs ${SCAM_SPECS.length}, shots ${TRACK.shots.length}`);
  sayVera = speakerAt('VERA'); sayIshida = speakerAt('ISHIDA');
  buildCams();
  window.GB.setShot('anim');
  window.GB.ready = true;
}

window.GB = {
  ready: false,
  setShot(name) {
    shot = name; cam.up.set(0, 1, 0);
    for (const c of [...annot.children]) annot.remove(c);
    for (const o of scene.children) if (o !== annot) o.visible = true;
    SHOTS[name]();
    if (name !== 'anim') { renderer.render(scene, cam); }
  },
  frame(f) {
    if (shot === 'plan') { renderPlan(); renderer.render(scene, cam); return renderer.domElement.toDataURL('image/png'); }
    frameAnim(f);
    renderer.render(scene, cam);
    drawOverlay();
    return (shot === 'anim' ? overlay : renderer.domElement).toDataURL('image/png');
  },
  animCams: () => SCAMS.map((c, i) => ({ i, frame: c.frame, t: c.frame / 24, mm: c.mm, label: c.label })),
  animFrames: () => A_FRAMES(),
  cams6: () => SCAMS.length,
  info: () => ({ frames: A_FRAMES(), shots: SCAMS.length, duration: A_FRAMES() / 24 }),
};

boot().catch((e) => { console.error('boot failed: ' + (e && e.stack || e)); });
