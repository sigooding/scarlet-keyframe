// Can you walk this map? Cuts it at body height and floods from Station Avenue. PLACES=places.json node --max-old-space-size=8000 walk-test.cjs <map.glb> <out name>
const fs = require('fs'), zlib = require('zlib');
const [, , GLB, OUT] = process.argv;
const buf = fs.readFileSync(GLB);
const jlen = buf.readUInt32LE(12); const json = JSON.parse(buf.slice(20, 20 + jlen).toString('utf8'));
const binOff = 20 + jlen + 8; const bin = buf.slice(binOff);
const CT = { 5120: [1, 'readInt8'], 5121: [1, 'readUInt8'], 5122: [2, 'readInt16LE'], 5123: [2, 'readUInt16LE'], 5125: [4, 'readUInt32LE'], 5126: [4, 'readFloatLE'] };
const NC = { SCALAR: 1, VEC2: 2, VEC3: 3, VEC4: 4 };
const accCache = new Map();
function acc(i) {
  if (accCache.has(i)) return accCache.get(i);
  const a = json.accessors[i], bv = json.bufferViews[a.bufferView], [sz, fn] = CT[a.componentType], n = NC[a.type];
  const stride = bv.byteStride || sz * n, base = (bv.byteOffset || 0) + (a.byteOffset || 0);
  const out = new Float64Array(a.count * n);
  for (let k = 0; k < a.count; k++) for (let c = 0; c < n; c++) out[k * n + c] = bin[fn](base + k * stride + c * sz);
  accCache.set(i, out); return out;
}
const mul = (a, b) => { const o = new Array(16).fill(0); for (let c = 0; c < 4; c++) for (let r = 0; r < 4; r++) for (let k = 0; k < 4; k++) o[c * 4 + r] += a[k * 4 + r] * b[c * 4 + k]; return o; };
const I = [1,0,0,0, 0,1,0,0, 0,0,1,0, 0,0,0,1];
function local(n) {
  if (n.matrix) return n.matrix;
  const t = n.translation || [0,0,0], q = n.rotation || [0,0,0,1], s = n.scale || [1,1,1]; const [x,y,z,w] = q;
  return [ (1-2*(y*y+z*z))*s[0], 2*(x*y+z*w)*s[0], 2*(x*z-y*w)*s[0], 0,
           2*(x*y-z*w)*s[1], (1-2*(x*x+z*z))*s[1], 2*(y*z+x*w)*s[1], 0,
           2*(x*z+y*w)*s[2], 2*(y*z-x*w)*s[2], (1-2*(x*x+y*y))*s[2], 0, t[0], t[1], t[2], 1 ];
}
const X0 = -110, Z0 = -130, X1 = 110, Z1 = 130, C = 0.1, W = Math.round((X1 - X0) / C), H = Math.round((Z1 - Z0) / C);
const YLO = +process.env.YLO || 0.6, YHI = +process.env.YHI || 1.7;
const solid = new Uint8Array(W * H);
let tris = 0, kept = 0, transp = 0;
function clipY(poly, y, keepAbove) {
  const o = []; for (let i = 0; i < poly.length; i++) { const a = poly[i], b = poly[(i + 1) % poly.length]; const ia = keepAbove ? a[1] >= y : a[1] <= y, ib = keepAbove ? b[1] >= y : b[1] <= y;
    if (ia) o.push(a); if (ia !== ib) { const t = (y - a[1]) / (b[1] - a[1]); o.push([a[0] + t * (b[0] - a[0]), y, a[2] + t * (b[2] - a[2])]); } } return o;
}
function mark(x, z) { const i = Math.floor((x - X0) / C), j = Math.floor((z - Z0) / C); if (i >= 0 && j >= 0 && i < W && j < H) solid[j * W + i] = 1; }
function raster(poly) {
  // edges (thin walls project to a line) then the inside
  for (let i = 0; i < poly.length; i++) { const a = poly[i], b = poly[(i + 1) % poly.length], d = Math.hypot(b[0] - a[0], b[2] - a[2]), n = Math.max(1, Math.ceil(d / (C * 0.5))); for (let k = 0; k <= n; k++) mark(a[0] + (b[0] - a[0]) * k / n, a[2] + (b[2] - a[2]) * k / n); }
  let zmin = 1e9, zmax = -1e9; for (const p of poly) { zmin = Math.min(zmin, p[2]); zmax = Math.max(zmax, p[2]); }
  for (let j = Math.max(0, Math.floor((zmin - Z0) / C)); j <= Math.min(H - 1, Math.floor((zmax - Z0) / C)); j++) {
    const z = Z0 + (j + 0.5) * C; let lo = 1e9, hi = -1e9;
    for (let i = 0; i < poly.length; i++) { const a = poly[i], b = poly[(i + 1) % poly.length]; if ((a[2] <= z) !== (b[2] <= z)) { const x = a[0] + (z - a[2]) / (b[2] - a[2]) * (b[0] - a[0]); lo = Math.min(lo, x); hi = Math.max(hi, x); } }
    if (hi >= lo) for (let i = Math.max(0, Math.floor((lo - X0) / C)); i <= Math.min(W - 1, Math.floor((hi - X0) / C)); i++) solid[j * W + i] = 1;
  }
}
const skip = new Set();
function visit(i, m, chain) {
  const n = json.nodes[i], wm = mul(m, local(n)); const ch = chain.concat(n.name || '');
  if (n.mesh !== undefined) for (const p of json.meshes[n.mesh].primitives) {
    if (p.mode !== undefined && p.mode !== 4) continue;
    const mat = p.material !== undefined ? json.materials[p.material] : {};
    const alpha = mat.pbrMetallicRoughness?.baseColorFactor?.[3] ?? 1;
    const pos = acc(p.attributes.POSITION), idx = p.indices !== undefined ? acc(p.indices) : null, cnt = idx ? idx.length : pos.length / 3;
    for (let t = 0; t + 2 < cnt; t += 3) {
      tris++;
      const poly = []; let ymin = 1e9, ymax = -1e9;
      for (let k = 0; k < 3; k++) { const v = idx ? idx[t + k] : t + k, x = pos[v * 3], y = pos[v * 3 + 1], z = pos[v * 3 + 2]; const P = [wm[0]*x+wm[4]*y+wm[8]*z+wm[12], wm[1]*x+wm[5]*y+wm[9]*z+wm[13], wm[2]*x+wm[6]*y+wm[10]*z+wm[14]]; poly.push(P); ymin = Math.min(ymin, P[1]); ymax = Math.max(ymax, P[1]); }
      if (ymax < YLO || ymin > YHI) continue;
      if (mat.alphaMode === 'BLEND' && alpha < 0.35) { transp++; continue; }
      let q = clipY(poly, YLO, true); if (q.length) q = clipY(q, YHI, false); if (!q.length) continue; kept++; raster(q);
    }
  }
  for (const c of n.children || []) visit(c, wm, ch);
}
for (const r of json.scenes[json.scene || 0].nodes) visit(r, I, []);
// grow by the player's radius
const R = +process.env.RAD || 0.25, rc = Math.ceil(R / C), block = new Uint8Array(W * H), off = [];
for (let a = -rc; a <= rc; a++) for (let b = -rc; b <= rc; b++) if (Math.hypot(a, b) * C <= R + 1e-9) off.push([a, b]);
for (let j = 0; j < H; j++) for (let i = 0; i < W; i++) if (solid[j * W + i]) for (const [a, b] of off) { const x = i + a, y = j + b; if (x >= 0 && y >= 0 && x < W && y < H) block[y * W + x] = 1; }
// flood fill with distances (8 neighbours, Dial-style buckets)
const sx = Math.floor((0 - X0) / C), sz = Math.floor((0 - Z0) / C);
function dist(from) {
  const d = new Float32Array(W * H).fill(Infinity); let s = from[1] * W + from[0];
  if (block[s]) { let best = null; for (let r = 1; r < 60 && !best; r++) for (let a = -r; a <= r && !best; a++) for (let b = -r; b <= r; b++) { const k = (from[1] + b) * W + from[0] + a; if (!block[k]) { best = k; break; } } s = best; }
  d[s] = 0; let cur = [s]; const q = new Map([[0, [s]]]); let key = 0, max = 0;
  while (key <= max) { const arr = q.get(key); if (!arr) { key++; continue; } q.delete(key);
    for (const c of arr) { if (Math.round(d[c] * 10) < key) continue; const x = c % W, y = (c / W) | 0;
      for (let a = -1; a <= 1; a++) for (let b = -1; b <= 1; b++) { if (!a && !b) continue; const nx = x + a, ny = y + b; if (nx < 0 || ny < 0 || nx >= W || ny >= H) continue; const k = ny * W + nx; if (block[k]) continue; const nd = d[c] + (a && b ? 1.41421 : 1); if (nd < d[k] - 1e-4) { d[k] = nd; const kk = Math.round(nd * 10); if (!q.has(kk)) q.set(kk, []); q.get(kk).push(k); if (kk > max) max = kk; } } }
    if (!q.has(key)) key++; }
  return d;
}
const d0 = dist([sx, sz]);
let free = 0, reach = 0; for (let k = 0; k < W * H; k++) { if (!block[k]) { free++; if (d0[k] < Infinity) reach++; } }
console.log(JSON.stringify({ tris, kept, transparentSkipped: transp, freeM2: Math.round(free * C * C), reachableM2: Math.round(reach * C * C) }));
const PL = JSON.parse(fs.readFileSync(process.env.PLACES));
const res = {};
for (const [id, p] of Object.entries(PL)) {
  const [x0, z0, x1, z1] = p.bounds; let best = Infinity, inside = 0, tot = 0;
  for (let j = Math.floor((z0 - Z0) / C); j < (z1 - Z0) / C; j++) for (let i = Math.floor((x0 - X0) / C); i < (x1 - X0) / C; i++) { const k = j * W + i; if (k < 0 || k >= W * H) continue; if (!block[k]) { tot++; if (d0[k] < Infinity) { inside++; best = Math.min(best, d0[k]); } } }
  res[id] = { y: p.pos[1], freeM2: +(tot * C * C).toFixed(1), reachM2: +(inside * C * C).toFixed(1), fromStationM: best < Infinity ? +(best * C).toFixed(0) : null };
}
console.table(res);
fs.writeFileSync(OUT + '.json', JSON.stringify({ W, H, C, X0, Z0, res }));
// picture: white reachable, grey free but cut off, black solid
function png(w, h, px) { const crcT = [...Array(256)].map((_, n) => { let c = n; for (let k = 0; k < 8; k++) c = c & 1 ? 0xedb88320 ^ (c >>> 1) : c >>> 1; return c >>> 0; }); const crc = (b) => { let c = 0xffffffff; for (const v of b) c = crcT[(c ^ v) & 255] ^ (c >>> 8); return (c ^ 0xffffffff) >>> 0; };
  const ch = (t, d) => { const b = Buffer.concat([Buffer.from(t), d]), o = Buffer.alloc(b.length + 8); o.writeUInt32BE(d.length, 0); b.copy(o, 4); o.writeUInt32BE(crc(b), b.length + 4); return o; };
  const ih = Buffer.alloc(13); ih.writeUInt32BE(w, 0); ih.writeUInt32BE(h, 4); ih[8] = 8; ih[9] = 2; const raw = Buffer.alloc((w * 3 + 1) * h); for (let y = 0; y < h; y++) px.copy(raw, y * (w * 3 + 1) + 1, y * w * 3, (y + 1) * w * 3);
  return Buffer.concat([Buffer.from([137,80,78,71,13,10,26,10]), ch('IHDR', ih), ch('IDAT', zlib.deflateSync(raw)), ch('IEND', Buffer.alloc(0))]); }
const px = Buffer.alloc(W * H * 3); for (let k = 0; k < W * H; k++) { const c = solid[k] ? [20, 20, 24] : d0[k] < Infinity ? [235, 225, 200] : [150, 60, 60]; px[k * 3] = c[0]; px[k * 3 + 1] = c[1]; px[k * 3 + 2] = c[2]; }
fs.writeFileSync(OUT + '.png', png(W, H, px));
// walking distances between story places, along the ground
const pts = { 'Station Ave': [0, 0], 'Kanda backstreet': [-48, -1], 'Okada bar door': [-49.9, -49.5], 'Vera building': [-10.8, -48], 'Jack office building': [18, -54.5], 'Police': [-46, 73], 'Hive entrance': [47.2, 60], 'Kaneko stools': [52, 105.5], 'Lockers': [67, -95], 'Pachinko': [67, -106] };
const names = Object.keys(pts), tab = {};
for (const a of names) { const d = dist([Math.floor((pts[a][0] - X0) / C), Math.floor((pts[a][1] - Z0) / C)]); tab[a] = {}; for (const b of names) { const bi = Math.floor((pts[b][0] - X0) / C), bj = Math.floor((pts[b][1] - Z0) / C); let best = Infinity; for (let r = 0; r < 30 && best === Infinity; r++) for (let u = -r; u <= r; u++) for (let v = -r; v <= r; v++) { const k = (bj + v) * W + bi + u; if (d[k] < best) best = d[k]; } tab[a][b] = best < Infinity ? Math.round(best * C) : '-'; } }
console.table(tab);
