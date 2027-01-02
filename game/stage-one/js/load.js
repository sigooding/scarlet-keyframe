// The map's numbers travel inside PNG pictures. This takes them out exactly as they went in.
export async function bytes(url, tick) {
  const r = await fetch(url); if (!r.ok) throw new Error(`${url}: ${r.status}`);
  if (!r.body || !tick) return new Uint8Array(await r.arrayBuffer());
  const rd = r.body.getReader(), got = []; let n = 0;
  for (;;) { const { done, value } = await rd.read(); if (done) break; got.push(value); n += value.length; tick(value.length); }
  const out = new Uint8Array(n); let p = 0; for (const g of got) { out.set(g, p); p += g.length; } return out;
}
export async function numbers(url, info, tick) {
  const buf = await bytes(url, tick), v = new DataView(buf.buffer), body = [];
  for (let p = 8; p < buf.length;) { const n = v.getUint32(p); if (v.getUint32(p + 4) === 0x49444154) body.push(buf.subarray(p + 8, p + 8 + n)); p += 12 + n; }
  const raw = new Uint8Array(await new Response(new Blob(body).stream().pipeThrough(new DecompressionStream('deflate'))).arrayBuffer());
  const { w, h, parts } = info, all = new Uint8Array(w * h), out = {};
  for (let y = 0; y < h; y++) all.set(raw.subarray(y * (w + 1) + 1, (y + 1) * (w + 1)), y * w);
  for (const [k, [at, n, step]] of Object.entries(parts)) {
    const a = all.slice(at, at + n);
    if (step > 0) for (let i = step; i < n; i++) a[i] += a[i - step];
    if (step < 0) { const s = -step; for (let i = 0; i < n; i++) { const x = i % s, l = x ? a[i - 1] : 0, u = i >= s ? a[i - s] : 0, c = x && i >= s ? a[i - s - 1] : 0, lo = l < u ? l : u, hi = l < u ? u : l; a[i] += c >= hi ? lo : c <= lo ? hi : l + u - c; } }
    out[k] = a;
  }
  return out;
}
const unzig = (a, o, n, set) => { let v = 0; for (let i = 0; i < n; i++) { const z = a[o + i] | a[o + n + i] << 8 | a[o + 2 * n + i] << 16; v += (z >>> 1) ^ -(z & 1); set(i, v); } };
// one set of shapes -> 32 bytes a corner (place, direction, picture spot, paint, glow, kind) and triangles in chunks
export function shape(num, name, geo) {
  const n = geo.verts, buf = new ArrayBuffer(n * 32), f = new Float32Array(buf), s = new Int16Array(buf), b = new Uint8Array(buf), g = (k) => num[name + '.' + k];
  for (let a = 0; a < 3; a++) unzig(g('p' + a), 0, n, (i, v) => { f[i * 8 + a] = v / 1000; });
  for (let a = 0; a < 2; a++) unzig(g('q'), a * 3 * n, n, (i, v) => { s[i * 16 + 8 + a] = v; });
  const nn = g('n'); for (let a = 0; a < 3; a++) for (let i = 0; i < n; i++) b[i * 32 + 12 + a] = nn[a * n + i];
  [['c', 20], ['e', 24], ['t', 28]].forEach(([k, o]) => { const q = g(k); for (let a = 0; a < 4; a++) for (let i = 0; i < n; i++) b[i * 32 + o + a] = q[a * n + i]; });
  const m = geo.index, d = g('i'), idx = new Uint32Array(m); let top = 0;
  for (let i = 0; i < m; i++) { const v = top + 1 - (d[i] | d[m + i] << 8 | d[2 * m + i] << 16); idx[i] = v; if (v > top) top = v; }
  // surfaces seen from both sides get a second copy, facing the other way
  const out = [], chunks = []; for (const [at, k, ...box] of geo.chunks) { const start = out.length; for (let i = at; i < at + k; i += 3) { const [p, q, r] = [idx[i], idx[i + 1], idx[i + 2]]; out.push(p, q, r); if (b[p * 32 + 30] & 32) out.push(p, r, q); } chunks.push({ at: start, n: out.length - start, box }); }
  return { n, buf, idx: new Uint32Array(out), solidIdx: idx, chunks };
}
export async function picture(url, tick) { return createImageBitmap(new Blob([await bytes(url, tick)]), { premultiplyAlpha: 'none', colorSpaceConversion: 'none' }); }
const half = (() => { const f = new Float32Array(1), i = new Int32Array(f.buffer); return (v) => { f[0] = v; const x = i[0], e = (x >> 23 & 255) - 112; return e <= 0 ? e < -10 ? 0 : ((x & 0x7fffff | 0x800000) >> 14 - e) : e > 30 ? 0x7bff : e << 10 | (x & 0x7fffff) >> 13; }; })();
// the bounced light: brightness and colour (half floats), then direction and how open the sky is
export function probes(num, n) {
  const a = new Uint16Array(n * 4), b = new Uint8Array(n * 4), lut = new Float32Array(4096); for (let i = 0; i < 4096; i++) lut[i] = 8 * (i / 4095) ** 4;
  for (let i = 0; i < n; i++) { const l = lut[num.hi[i] << 4 | (i & 1 ? num.lo[i >> 1] >> 4 : num.lo[i >> 1] & 15)]; for (let k = 0; k < 3; k++) { a[i * 4 + k] = half(l * num['c' + k][i] / 63); b[i * 4 + k] = num['d' + k][i] * 255 / 127; } a[i * 4 + 3] = 15360; b[i * 4 + 3] = num.sky[i] * 255 / 63; }
  return [a, b];
}
