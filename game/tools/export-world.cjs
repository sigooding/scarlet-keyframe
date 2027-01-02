// Take the film's 3D map apart for the game: every shape, surface, texture, lamp and train.
// node export-world.cjs <greybox folder, with its node_modules> <out folder>
const http = require('http'), fs = require('fs'), path = require('path');
const { chromium } = require('playwright');
const [, , ROOT, OUT] = process.argv;
fs.mkdirSync(path.join(OUT, 'tex'), { recursive: true });
const types = { '.html': 'text/html', '.js': 'text/javascript', '.json': 'application/json' };
// small changes made to world.js on its way to the browser, so it tells us what it knows; the file itself is not touched
const patch = (s) => {
  const r = (a, b) => { if (!s.includes(a)) throw new Error('world.js has changed: ' + a); s = s.replace(a, b); };
  r('m.userData.baseEmissive = emissiveStr;', 'm.userData.baseEmissive = emissiveStr; m.userData.facade = [cols, rows];');
  r('const trains = [];', 'const trains = (window.__trains = []);');
  r('box(0.28, 0.10, 0.56, lx, 6.18, lz, glow(hex), { ry, parent: infraGrp });', 'box(0.28, 0.10, 0.56, lx, 6.18, lz, glow(hex), { ry, parent: infraGrp }); (window.__lamps ||= []).push([lx, 6.1, lz, hex]);');
  r("new THREE.MeshBasicMaterial({ map: t, transparent: true, depthWrite: false }))", "new THREE.MeshBasicMaterial({ map: t, transparent: true, depthWrite: false, name: 'fakepool' }))");
  return s;
};
const server = http.createServer((req, res) => {
  const u = decodeURIComponent(req.url.split('?')[0]);
  if (req.method === 'POST') { const w = fs.createWriteStream(path.join(OUT, path.normalize(u).replace(/^\/+/, ''))); req.pipe(w); w.on('finish', () => { res.writeHead(200); res.end('ok'); }); return; }
  const p = path.join(ROOT, u);
  if (!p.startsWith(ROOT) || !fs.existsSync(p) || fs.statSync(p).isDirectory()) { res.writeHead(404); return res.end(); }
  res.writeHead(200, { 'Content-Type': types[path.extname(p)] || 'application/octet-stream' });
  if (u === '/world.js') return res.end(patch(fs.readFileSync(p, 'utf8')));
  // the film sets hold stand-in figures for the shots: mark them, so the game's streets are free for real people
  if (u.endsWith('.js') && !u.includes('node_modules')) { const t = fs.readFileSync(p, 'utf8'), f = /^[ \t]*(export )?function (figure|makeFigure|makeFig|makePerson|makeChar)\(/m.exec(t); if (f) return res.end(t.replace(f[0], `${f[1] || ''}function ${f[2]}(...a) { const r = ${f[2]}0(...a); (r.isObject3D ? r : r.root || r.group || r.g).name = '__figure'; return r; }\nfunction ${f[2]}0(`)); }
  fs.createReadStream(p).pipe(res);
});
server.listen(0, '127.0.0.1', async () => {
  const browser = await chromium.launch({ args: ['--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--no-proxy-server'] });
  try {
    const page = await browser.newPage({ viewport: { width: 640, height: 360 } });
    page.on('pageerror', (e) => console.log('pageerror:', e.message));
    await page.goto(`http://127.0.0.1:${server.address().port}/world.html?w=640&h=360`);
    await page.waitForFunction(() => window.GB && GB.ready, null, { timeout: 120000 });
    const r = await page.evaluate(async () => {
      const v = GB._viewer, T = v.THREE, g = v.groups;
      Object.assign(v.state, { cutaway: false, shells: true, routes: false, rain: false, city: true, hiveFloor: 0, policeFloor: 0 });
      v.setTrainTime(0); v.setLight('night'); v.applyCutaway(); g.routesGrp.visible = false; g.rainGrp.visible = false; v.scene.updateMatrixWorld(true);
      const post = (n, body) => fetch('/' + n, { method: 'POST', body });
      const srgb = (c) => '#' + c.getHexString();
      const mats = new Map(), texs = new Map(), objs = [], tag = new Map();
      for (const [n, q] of Object.entries(g)) tag.set(q, 'g:' + n);
      for (const [id, it] of Object.entries(v.loaded)) tag.set(it.mount, id);
      const trains = window.__trains; trains.forEach((t, i) => tag.set(t.mesh, 'train' + i));
      const texId = (t) => { if (!t || !t.image) return -1; if (!texs.has(t.uuid)) texs.set(t.uuid, { i: texs.size, t }); return texs.get(t.uuid).i; };
      const matId = (m) => { if (!mats.has(m.uuid)) mats.set(m.uuid, { i: mats.size, m, d: { type: m.type, name: m.name, c: m.color ? srgb(m.color) : '#ffffff', map: texId(m.map), e: m.emissive ? srgb(m.emissive) : '#000000', ei: m.emissiveIntensity ?? 0, emap: texId(m.emissiveMap), r: m.roughness ?? 0.9, k: m.metalness ?? 0, tr: !!m.transparent, op: m.opacity, at: m.alphaTest, side: m.side, dw: m.depthWrite, add: m.blending === T.AdditiveBlending, facade: m.userData.facade || null, flat: !!m.flatShading, vc: !!m.vertexColors } }); return mats.get(m.uuid).i; };
      const P = [], N = [], U = [], M = [], O = [], I = []; let nv = 0;
      const visible = (o) => { for (let p = o; p; p = p.parent) if (!p.visible) return false; return true; };
      const place = (o) => { for (let p = o; p; p = p.parent) if (tag.has(p)) return tag.get(p); return '?'; };
      const vec = new T.Vector3(), n3 = new T.Matrix3(), mw = new T.Matrix4(), im = new T.Matrix4(), uv = new T.Vector2();
      const lines = [], figures = new Set();
      v.scene.traverse((o) => {
        if (!visible(o)) return;
        if (o.isLine && !o.isLineSegments && o.geometry?.attributes?.position) { const a = o.geometry.attributes.position, L = []; for (let i = 0; i < a.count; i++) { vec.fromBufferAttribute(a, i).applyMatrix4(o.matrixWorld); L.push(+vec.x.toFixed(3), +vec.y.toFixed(3), +vec.z.toFixed(3)); } lines.push({ p: L, c: srgb(o.material.color), w: place(o) }); return; }
        if (!o.isMesh || o.isSprite) return; for (let q = o; q; q = q.parent) if (q.name === '__figure') { figures.add(q.uuid); return; }
        let geo = o.geometry; const arr = Array.isArray(o.material) ? o.material : null; const ms = arr || [o.material];
        if (ms.every((m) => m.flatShading) && geo.index) { geo = geo.toNonIndexed(); geo.computeVertexNormals(); }
        if (!geo.attributes.normal) { geo = geo.clone(); geo.computeVertexNormals(); }
        const pa = geo.attributes.position, na = geo.attributes.normal, ua = geo.attributes.uv, ix = geo.index, cnt = ix ? ix.count : pa.count;
        const groups = arr && geo.groups.length ? geo.groups : [{ start: 0, count: cnt, materialIndex: 0 }];
        const copies = o.isInstancedMesh ? o.count : 1, pl = place(o);
        for (let c = 0; c < copies; c++) {
          mw.copy(o.matrixWorld); if (o.isInstancedMesh) { o.getMatrixAt(c, im); mw.multiply(im); }
          // trains are saved around their own middle, so the game can run them along the line
          if (pl.startsWith('train')) { const t = trains[+pl.slice(5)].mesh; im.copy(t.matrixWorld).invert(); mw.premultiply(im); }
          n3.getNormalMatrix(mw); const flip = mw.determinant() < 0; const oid = objs.length; objs.push([pl, o.name || '']);
          for (const gr of groups) {
            const m = ms[gr.materialIndex] || ms[0]; if (!m || m.visible === false) continue; const mi = matId(m); if (m.map) m.map.updateMatrix();
            const seen = new Map(), end = Math.min(cnt, gr.start + gr.count);
            const at = (k) => { const s = ix ? ix.getX(k) : k; let q = seen.get(s); if (q === undefined) { q = nv++; seen.set(s, q);
              vec.fromBufferAttribute(pa, s).applyMatrix4(mw); P.push(vec.x, vec.y, vec.z); vec.fromBufferAttribute(na, s).applyMatrix3(n3).normalize(); N.push(vec.x, vec.y, vec.z);
              if (ua) { uv.fromBufferAttribute(ua, s); if (m.map) uv.applyMatrix3(m.map.matrix); U.push(uv.x, uv.y); } else U.push(0, 0); M.push(mi); O.push(oid); } return q; };
            for (let k = gr.start; k + 2 < end; k += 3) { const a = at(k), b = at(k + 1), d = at(k + 2); if (flip) I.push(a, d, b); else I.push(a, b, d); }
          }
        }
      });
      await post('pos.f32', new Float32Array(P)); await post('nrm.f32', new Float32Array(N)); await post('uv.f32', new Float32Array(U));
      await post('mat.u16', new Uint16Array(M)); await post('obj.u16', new Uint16Array(O)); await post('idx.u32', new Uint32Array(I));
      const tx = [];
      for (const { i, t } of texs.values()) { const im0 = t.image, c = document.createElement('canvas'); c.width = im0.width; c.height = im0.height; c.getContext('2d').drawImage(im0, 0, 0); const b = await new Promise((f) => c.toBlob(f, 'image/png')); await post(`tex/${i}.png`, b); tx[i] = { w: im0.width, h: im0.height, wrap: [t.wrapS, t.wrapT], flip: t.flipY }; }
      const lights = [];
      for (const [id, it] of Object.entries(v.loaded)) it.mount.traverse((o) => { if (!o.isPointLight && !o.isSpotLight) return; for (let q = o.parent; q; q = q.parent) if (!q.visible) return; if (o.intensity < 0.05) return; o.getWorldPosition(vec); lights.push({ set: id, p: vec.toArray().map((n) => +n.toFixed(3)), c: srgb(o.color), i: o.intensity, d: o.distance, k: o.decay }); });
      const meta = { mats: [...mats.values()].map((x) => x.d), tex: tx, objs, lines, lights, lamps: window.__lamps, trains: trains.map((t) => ({ axis: t.axis, pos: t.mesh.position.toArray(), speed: t.speed, y: t.y })), places: v.PLACES.map((p) => ({ id: p.id, pos: p.pos, bounds: p.bounds })) };
      await post('meta.json', JSON.stringify(meta));
      return { verts: nv, tris: I.length / 3, mats: mats.size, tex: texs.size, objs: objs.length, lines: lines.length, lights: lights.length, lamps: window.__lamps.length };
    });
    console.log(JSON.stringify(r));
  } finally { await browser.close(); server.close(); }
});
