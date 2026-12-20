// Shared per-set Three.js 0.187.0 helper kit for Nobody's Witness grey-box modules.
// Always instantiates fresh per-set state inside createKit() so world.js's three-shim
// captures every set's Scene, meshes, and lights cleanly into its own bucket.

import * as THREE from 'three';

export function createKit({ bg = 0x0e1820, fog = 0.012, exposure = 1.18, near = 0.06, far = 200 } = {}) {
  const Q = new URLSearchParams(location.search);
  const W = +(Q.get('w') || 1280), H = +(Q.get('h') || 720);
  const renderer = new THREE.WebGLRenderer({ antialias: true, preserveDrawingBuffer: true });
  renderer.setSize(W, H);
  renderer.setPixelRatio(1);
  renderer.shadowMap.enabled = true;
  renderer.shadowMap.type = THREE.PCFShadowMap;
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure = exposure;
  renderer.outputColorSpace = THREE.SRGBColorSpace;
  document.body.appendChild(renderer.domElement);

  const scene = new THREE.Scene();
  scene.background = new THREE.Color(bg);
  scene.fog = new THREE.FogExp2(bg, fog);

  const lensFov = (mm, aspect = W / H) =>
    2 * Math.atan(18 / (mm * Math.max(aspect, 0.5) / (16 / 9))) * 180 / Math.PI;
  const cam = new THREE.PerspectiveCamera(lensFov(28), W / H, near, far);
  const ortho = new THREE.OrthographicCamera(-10, 10, 10, -10, 0.1, 120);

  let meshCount = 0;
  const matCache = new Map();

  function makeTex(w, h, fn, { repX = 1, repY = 1 } = {}) {
    const c = document.createElement('canvas'); c.width = w; c.height = h;
    fn(c.getContext('2d'), w, h);
    const t = new THREE.CanvasTexture(c);
    t.colorSpace = THREE.SRGBColorSpace;
    t.wrapS = t.wrapT = THREE.RepeatWrapping;
    t.repeat.set(repX, repY);
    return t;
  }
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
  function cyl(rt, rb, h, x, y, z, m, { seg = 12, rx = 0, ry = 0, rz = 0, cast = true, recv = true, open = false, parent = scene } = {}) {
    const g = new THREE.Mesh(new THREE.CylinderGeometry(rt, rb, h, seg, 1, open), toMat(m));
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
  function addPuddle(x, z, rw, rd, r, g, b, a, y, parent = scene) {
    return plane(rw, rd, new THREE.MeshBasicMaterial({
      map: makeTex(128, 128, (c, w, h) => {
        const gr = c.createRadialGradient(w / 2, h / 2, 4, w / 2, h / 2, w / 2);
        gr.addColorStop(0, `rgba(${r},${g},${b},${a})`); gr.addColorStop(1, `rgba(${r},${g},${b},0)`);
        c.fillStyle = gr; c.fillRect(0, 0, w, h);
      }), transparent: true, depthWrite: false,
    }), x, y, z, -Math.PI / 2, 0, parent);
  }
  function makeSteamTex(r = 228, g = 234, b = 238, a = 0.34) {
    return makeTex(128, 128, (c, w, h) => {
      const gr = c.createRadialGradient(w / 2, h / 2, 4, w / 2, h / 2, w / 2);
      gr.addColorStop(0, `rgba(${r},${g},${b},${a})`); gr.addColorStop(1, `rgba(${r},${g},${b},0)`);
      c.fillStyle = gr; c.fillRect(0, 0, w, h);
    });
  }
  function makeBrickMat({ base = '#583126', alt = '#683a2c', dark = '#45251c', mortar = '#241914', repX = 2.5, repY = 1.6, rough = 0.88 } = {}) {
    return new THREE.MeshStandardMaterial({
      map: makeTex(256, 256, (c, w, h) => {
        c.fillStyle = mortar; c.fillRect(0, 0, w, h);
        const rows = 12, cols = 6, rh = h / rows, cw = w / cols;
        for (let r = 0; r < rows; r++) for (let k = -1; k <= cols; k++) {
          const x = k * cw + (r % 2 ? cw / 2 : 0), v = (r * 7 + k * 13 + 99) % 5;
          c.fillStyle = v === 0 ? dark : v === 3 ? alt : base;
          c.fillRect(x + 2, r * rh + 2, cw - 3, rh - 3);
        }
      }, { repX, repY }), roughness: rough,
    });
  }
  function makeTileMat({ bg = '#6e8c84', grout = '#2c3c38', n = 8, repX = 2, repY = 2, rough = 0.36 } = {}) {
    return new THREE.MeshStandardMaterial({
      map: makeTex(256, 256, (c, w, h) => {
        c.fillStyle = grout; c.fillRect(0, 0, w, h);
        const s = w / n;
        for (let y = 0; y < n; y++) for (let x = 0; x < n; x++) {
          c.fillStyle = bg; c.fillRect(x * s + 1.5, y * s + 1.5, s - 3, s - 3);
          if ((x * 5 + y * 9) % 7 === 0) { c.fillStyle = 'rgba(0,0,0,0.06)'; c.fillRect(x * s + 1.5, y * s + 1.5, s - 3, s - 3); }
        }
      }, { repX, repY }), roughness: rough, metalness: 0.06,
    });
  }
  function makeTatamiMat(repX = 1, repY = 1) {
    return new THREE.MeshStandardMaterial({
      map: makeTex(512, 512, (c, w, h) => {
        c.fillStyle = '#243024'; c.fillRect(0, 0, w, h);
        const dm = (x, y, mw, mh, horiz) => {
          c.fillStyle = horiz ? '#a89f72' : '#9c9368'; c.fillRect(x + 5, y + 5, mw - 10, mh - 10);
          c.strokeStyle = 'rgba(72,62,38,0.16)'; c.lineWidth = 1;
          if (horiz) for (let yy = y + 8; yy < y + mh - 6; yy += 4) { c.beginPath(); c.moveTo(x + 5, yy); c.lineTo(x + mw - 5, yy); c.stroke(); }
          else for (let xx = x + 8; xx < x + mw - 6; xx += 4) { c.beginPath(); c.moveTo(xx, y + 5); c.lineTo(xx, y + mh - 5); c.stroke(); }
        };
        dm(0, 0, 256, 170, true); dm(256, 0, 256, 170, true);
        dm(0, 170, 170, 342, false); dm(170, 170, 172, 170, true);
        dm(170, 340, 172, 172, true); dm(342, 170, 170, 342, false);
      }, { repX, repY }), roughness: 0.88,
    });
  }
  function makeClockMat(hr = 10, min = 39) {
    return new THREE.MeshBasicMaterial({
      map: makeTex(192, 192, (c, w, h) => {
        const cx = w / 2, cy = h / 2, r = w * 0.44;
        c.fillStyle = '#20262a'; c.beginPath(); c.arc(cx, cy, r + 8, 0, Math.PI * 2); c.fill();
        c.fillStyle = '#e8ece6'; c.beginPath(); c.arc(cx, cy, r, 0, Math.PI * 2); c.fill();
        for (let i = 0; i < 12; i++) {
          const a = i * Math.PI / 6 - Math.PI / 2;
          c.strokeStyle = '#1a2024'; c.lineWidth = i % 3 === 0 ? 4 : 2;
          c.beginPath(); c.moveTo(cx + Math.cos(a) * (r - 12), cy + Math.sin(a) * (r - 12));
          c.lineTo(cx + Math.cos(a) * (r - 3), cy + Math.sin(a) * (r - 3)); c.stroke();
        }
        const ha = ((hr % 12) + min / 60) * Math.PI / 6 - Math.PI / 2;
        const ma = min * Math.PI / 30 - Math.PI / 2;
        c.strokeStyle = '#111'; c.lineWidth = 5; c.beginPath(); c.moveTo(cx, cy); c.lineTo(cx + Math.cos(ha) * r * 0.56, cy + Math.sin(ha) * r * 0.56); c.stroke();
        c.lineWidth = 3; c.beginPath(); c.moveTo(cx, cy); c.lineTo(cx + Math.cos(ma) * r * 0.80, cy + Math.sin(ma) * r * 0.80); c.stroke();
        c.fillStyle = '#b82c24'; c.beginPath(); c.arc(cx, cy, 4, 0, Math.PI * 2); c.fill();
      }),
    });
  }
  function makeChar({ coat, top = 0xd8d0be, shirt, tie, pants = 0x161a1e, hair = 0x2e3034, skin = 0xcfa98e, bun = false, bob = false, apron = false, cap = false, h = 1.72, pose = 'stand', armLRx = 0, armRRx = 0, headRy = 0, headRx = 0 } = {}) {
    const g = new THREE.Group(), s = h / 1.72;
    const sit = pose === 'sit', kneel = pose === 'kneel', crouch = pose === 'crouch', slump = pose === 'slump', bow = pose === 'bow';
    const hipY = kneel ? 0.24 * s : sit || slump ? 0.48 * s : crouch ? 0.54 * s : 0.88 * s;
    if (kneel) {
      box(0.32 * s, 0.20 * s, 0.44 * s, 0, 0.10 * s, -0.06 * s, pants, { parent: g });
    } else if (sit || slump) {
      for (const lx of [-0.09, 0.09]) {
        box(0.11 * s, 0.10 * s, 0.40 * s, lx * s, hipY, 0.16 * s, pants, { parent: g });
        box(0.10 * s, 0.44 * s, 0.11 * s, lx * s, 0.24 * s, 0.34 * s, pants, { parent: g });
      }
    } else {
      box(0.12 * s, hipY, 0.13 * s, -0.09 * s, hipY / 2, pose === 'walk' ? 0.08 : 0, pants, { rx: pose === 'walk' ? -0.24 : 0, parent: g });
      box(0.12 * s, hipY, 0.13 * s, 0.09 * s, hipY / 2, pose === 'walk' ? -0.08 : 0, pants, { rx: pose === 'walk' ? 0.24 : 0, parent: g });
    }
    const body = new THREE.Group();
    body.position.set(0, hipY, 0);
    body.rotation.x = slump ? 0.85 : bow ? 0.52 : crouch ? 0.44 : 0;
    g.add(body);
    box(0.36 * s, 0.50 * s, 0.20 * s, 0, 0.25 * s, 0, coat || top, { parent: body });
    if (shirt || (coat && top)) box(0.13 * s, 0.24 * s, 0.04 * s, 0, 0.36 * s, 0.095 * s, shirt || top, { parent: body });
    if (tie) box(0.036 * s, 0.22 * s, 0.03 * s, 0, 0.34 * s, 0.105 * s, tie, { parent: body });
    if (coat && !sit && !kneel && !slump) box(0.38 * s, 0.44 * s, 0.22 * s, 0, -0.18 * s, -0.01, coat, { parent: body });
    if (apron) box(0.30 * s, 0.46 * s, 0.02 * s, 0, 0.08 * s, 0.11 * s, 0xd4ccbc, { parent: body });
    const lRx = slump ? -1.1 : armLRx || (sit ? -0.52 : 0.04);
    const rRx = slump ? -1.1 : armRRx || (sit ? -0.52 : 0.04);
    const armL = box(0.09 * s, 0.44 * s, 0.09 * s, -0.22 * s, 0.26 * s, Math.sin(-lRx) * 0.16 * s, coat || top, { rx: lRx, parent: body });
    const armR = box(0.09 * s, 0.44 * s, 0.09 * s, 0.22 * s, 0.26 * s, Math.sin(-rRx) * 0.16 * s, coat || top, { rx: rRx, parent: body });
    cyl(0.044 * s, 0.048 * s, 0.09 * s, 0, 0.53 * s, 0, skin, { seg: 8, parent: body });
    const head = new THREE.Group(); head.position.set(0, 0.64 * s, 0); head.rotation.set(headRx, headRy, 0); body.add(head);
    sph(0.105 * s, 0, 0, 0, skin, { sy: 1.12, parent: head });
    sph(0.112 * s, 0, 0.02 * s, -0.015 * s, hair, { sy: 1.02, parent: head });
    if (bun) sph(0.052 * s, 0, -0.01 * s, -0.12 * s, hair, { parent: head });
    if (bob) box(0.22 * s, 0.19 * s, 0.14 * s, 0, -0.08 * s, -0.04 * s, hair, { parent: head });
    if (cap) cyl(0.095 * s, 0.105 * s, 0.10 * s, 0, 0.10 * s, 0, 0xf2f4f2, { seg: 12, parent: head });
    g.userData = { body, head, armL, armR };
    return g;
  }
  function makeRain({ count = 480, x0 = -12, x1 = 12, y0 = 0.2, y1 = 10, z0 = -14, z1 = 14, col = 0x9ec4dc, opacity = 0.24, parent = scene } = {}) {
    const pts = [];
    for (let i = 0; i < count; i++) {
      const rx = x0 + ((i * 73) % 1000) / 1000 * (x1 - x0);
      const ry = y0 + ((i * 41) % 1000) / 1000 * (y1 - y0);
      const rz = z0 + ((i * 97) % 1000) / 1000 * (z1 - z0);
      pts.push(rx, ry, rz, rx - 0.07, ry - 0.56, rz + 0.04);
    }
    const geo = new THREE.BufferGeometry();
    geo.setAttribute('position', new THREE.Float32BufferAttribute(pts, 3));
    const ls = new THREE.LineSegments(geo, new THREE.LineBasicMaterial({ color: col, transparent: true, opacity }));
    parent.add(ls); return ls;
  }
  function makeBarrelVault(x0, x1, ySpring, rise, z0, z1, m, { segs = 14, thick = 0.14, parent = scene } = {}) {
    const cx = (x0 + x1) / 2, rx = (x1 - x0) / 2, len = z1 - z0, cz = (z0 + z1) / 2;
    const g = new THREE.Group(); parent.add(g);
    for (let i = 0; i < segs; i++) {
      const a0 = Math.PI * (i / segs), a1 = Math.PI * ((i + 1) / segs), am = (a0 + a1) / 2;
      const px = cx - Math.cos(am) * rx, py = ySpring + Math.sin(am) * rise;
      const sw = Math.hypot((Math.cos(a1) - Math.cos(a0)) * rx, (Math.sin(a1) - Math.sin(a0)) * rise) + 0.04;
      const ang = Math.atan2(Math.cos(am) * rise, Math.sin(am) * rx);
      box(sw, thick, len, px, py, cz, m, { rz: ang, parent: g });
    }
    return g;
  }
  function proj(c, x, y, z) {
    const v = new THREE.Vector3(x, y, z).project(c);
    return [+(W * (v.x + 1) / 2).toFixed(1), +(H * (1 - v.y) / 2).toFixed(1)];
  }
  function setCam(c) {
    cam.fov = lensFov(c.mm || 28); cam.updateProjectionMatrix();
    cam.position.set(...c.pos); cam.lookAt(...c.target);
  }
  function aimOrtho(cx, cz, halfH) {
    const hw = halfH * (W / H);
    ortho.left = -hw; ortho.right = hw; ortho.top = halfH; ortho.bottom = -halfH;
    ortho.position.set(cx, 42, cz); ortho.up.set(0, 0, -1); ortho.lookAt(cx, 0, cz);
    ortho.updateProjectionMatrix(); ortho.updateMatrixWorld(true);
    return ortho;
  }

  return {
    THREE, W, H, renderer, scene, cam, ortho, lensFov,
    makeTex, mat, glow, toMat, box, slab, cyl, sph, plane,
    addPuddle, makeSteamTex, makeBrickMat, makeTileMat, makeTatamiMat, makeClockMat,
    makeChar, makeRain, makeBarrelVault, proj, setCam, aimOrtho,
    getMeshCount: () => meshCount,
  };
}
