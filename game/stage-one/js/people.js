// The people: recorded walks played on a skeleton, and cloth and hair that swing behind it.
import { add, clamp, cross, dot, follow, lerp, mix, mul, norm, qaxis, qfrom, qinv, qmix, qmul, qnorm, qrot, step, sub } from './math.js';
const s16 = (a, n) => { const o = new Int16Array(n); for (let i = 0; i < n; i++) o[i] = a[i] | a[n + i] << 8; return o; };
const unzig = (a, n, set) => { let v = 0; for (let i = 0; i < n; i++) { const z = a[i] | a[n + i] << 8 | a[2 * n + i] << 16; v += (z >>> 1) ^ -(z & 1); set(i, v); } };
export function unpackPerson(num, who, info) {
  const n = info.verts, buf = new ArrayBuffer(n * 32), f = new Float32Array(buf), b = new Uint8Array(buf), g = (k) => num[`${who}.${k}`]; for (let a = 0; a < 3; a++) unzig(g('p' + a), n, (i, v) => { f[i * 8 + a] = v / 5000; });
  [['n', 12, 3], ['c', 16, 4], ['b', 20, 4], ['w', 24, 4], ['x', 28, 4]].forEach(([k, o, m]) => { const q = g(k); for (let a = 0; a < m; a++) for (let i = 0; i < n; i++) b[i * 32 + o + a] = q[a * n + i]; });
  const m = info.index, d = g('i'), idx = new Uint32Array(m); let top = 0; for (let i = 0; i < m; i++) { const v = top + 1 - (d[i] | d[m + i] << 8 | d[2 * m + i] << 16); idx[i] = v; if (v > top) top = v; }
  const clips = {}; for (const [k, c] of Object.entries(info.clips)) clips[k] = { ...c, q: s16(g(k + '.q'), info.bones.filter((x) => !/^(cloth|hair)/.test(x.n)).length * 4 * c.n), r: s16(g(k + '.r'), 3 * c.n) }; return { buf, stride: 32, idx, clips, info };
}
export class Person {
  constructor(data) {
    const B = data.info.bones; this.d = data; this.n = B.length; this.nb = data.clips.idle.q.length / 4 / data.clips.idle.n; this.H = B.map((b) => b.h); this.par = B.map((b) => b.p); this.id = Object.fromEntries(B.map((b, i) => [b.n, i])); this.Q = B.map(() => [0, 0, 0, 1]); this.X = B.map((b) => [...b.h]); this.bones = new Float32Array(64 * 12); this.caps = new Float32Array(11 * 8); this.phase = 0; this.idle = Math.random() * 8; this.mix = [1, 0, 0, 0]; this.raise = 0; this.nod = 0; this.step = -1; this.lean = [0, 0];
    this.chains = data.info.chains.map((c, i) => { const pts = [...c.b.map((j) => B[j].h), c.end]; return { ...c, h: pts, i, p: null, v: pts.map(() => [0, 0, 0]), l: pts.slice(1).map((q, k) => Math.hypot(...sub(q, pts[k]))) }; }); this.cloth = this.chains.filter((c) => c.kind === 'cloth');
  }
  sample(c, t, out, w, root) { const u = (t - Math.floor(t)) * c.n, i = Math.floor(u) % c.n, j = (i + 1) % c.n, a = u - Math.floor(u), q = c.q, n = c.n; for (let b = 0; b < this.nb; b++) { const o = out[b], k = b * 4 * n; let s = 0; const v = [0, 0, 0, 0]; for (let e = 0; e < 4; e++) v[e] = (q[k + e * n + i] * (1 - a) + q[k + e * n + j] * a) / 32767; for (let e = 0; e < 4; e++) s += v[e] * o[e]; s = s < 0 ? -w : w; for (let e = 0; e < 4; e++) o[e] += v[e] * s; } for (let e = 0; e < 3; e++) root[e] += (c.r[e * n + i] * (1 - a) + c.r[e * n + j] * a) / 10000 * w; }
  // s: { x, y, z, yaw, speed, turn, lookYaw, lookPitch, light }
  pose(s, dt) {
    const { idle, walk, brisk, run } = this.d.clips, v = s.speed, g = (a, b) => clamp((v - a) / (b - a)), mv = step(.05, .55, v), r = step(brisk.speed * 1.02, run.speed * .93, v), b = g(walk.speed * .95, brisk.speed * .95), W = [1 - mv, mv * (1 - r) * (1 - b), mv * (1 - r) * b, mv * r]; this.mix = this.mix.map((x, i) => x + (W[i] - x) * follow(12, dt)); const [wi, ww, wb, wr] = this.mix, go = ww + wb + wr || 1;
    const per = (ww * walk.secs + wb * brisk.secs + wr * run.secs) / go, nat = (ww * walk.speed + wb * brisk.speed + wr * run.speed) / go, rate = clamp(v / Math.max(nat, .1), .55, 1.5); const was = this.phase; this.phase += dt / per * rate; this.idle += dt; const q = Array.from({ length: this.nb }, () => [0, 0, 0, 0]), root = [0, 0, 0];
    if (wi > .001) this.sample(idle, this.idle / idle.secs, q, wi, root); if (ww > .001) this.sample(walk, this.phase, q, ww, root); if (wb > .001) this.sample(brisk, this.phase, q, wb, root); if (wr > .001) this.sample(run, this.phase, q, wr, root); for (let i = 0; i < this.nb; i++) q[i] = qnorm(q[i]);
    // a foot comes down twice a stride
    this.step = -1; if (v > .25) { const c = wr > .5 ? run : wb > .4 ? brisk : walk; c.down.forEach((f, k) => { const at = f / c.n, a = was - Math.floor(was - at) - at, e = this.phase - Math.floor(was - at) - at; if (a < 1 && e >= 1) this.step = k; }); }
    // lean into turns, look where the camera looks, hold up a light
    this.lean[0] += (clamp(-s.turn * .035 * Math.min(v, 3.5), -.16, .16) - this.lean[0]) * follow(5, dt); const body = qmul(qaxis(0, 1, 0, s.yaw), qaxis(0, 0, 1, this.lean[0])); this.nod += (clamp(s.lookYaw || 0, -.95, .95) - this.nod) * follow(4, dt); const I = this.id, add_ = (k, r_) => { q[I[k]] = qmul(q[I[k]], r_); }; add_('chest', qaxis(0, 1, 0, this.nod * .14)); add_('neck', qaxis(0, 1, 0, this.nod * .32)); add_('head', qmul(qaxis(0, 1, 0, this.nod * .46), qaxis(1, 0, 0, clamp(-(s.lookPitch || 0) * .5, -.35, .35))));
    this.raise += ((s.light ? 1 : 0) - this.raise) * follow(7, dt); const { Q, X, H, par } = this;
    for (let i = 0; i < this.nb; i++) { const p = par[i]; if (p < 0) { Q[i] = qmul(body, q[i]); const o = qrot(body, [root[0], 0, root[2]]); X[i] = [s.x + o[0], s.y + root[1] + H[i][1] * 1, s.z + o[2]]; X[i] = add(X[i], sub(qrot(body, [H[i][0], 0, H[i][2]]), [0, 0, 0])); continue; }
      Q[i] = qmul(Q[p], q[i]); X[i] = add(X[p], qrot(Q[p], sub(H[i], H[p])));
      if (this.raise > .01 && (i === I.armR || i === I.foreR)) { const nx = i === I.armR ? I.foreR : I.handR, c = Q[I.chest], dir = qrot(c, norm(i === I.armR ? [-.18, -.93, .30] : [.20, .34, .92])), rest = norm(sub(H[nx], H[i])); Q[i] = qmix(Q[i], qmul(qfrom(qrot(c, rest), dir), c), this.raise * (s.hide ? 0 : 1)); } }
    this.swing(s, dt); const o = this.bones; for (let i = 0; i < this.n; i++) { const [x, y, z, w] = Q[i], k = i * 12, h = H[i], m = [1 - 2 * (y * y + z * z), 2 * (x * y - z * w), 2 * (x * z + y * w), 2 * (x * y + z * w), 1 - 2 * (x * x + z * z), 2 * (y * z - x * w), 2 * (x * z - y * w), 2 * (y * z + x * w), 1 - 2 * (x * x + y * y)]; for (let r_ = 0; r_ < 3; r_++) { o[k + r_ * 4] = m[r_ * 3]; o[k + r_ * 4 + 1] = m[r_ * 3 + 1]; o[k + r_ * 4 + 2] = m[r_ * 3 + 2]; o[k + r_ * 4 + 3] = X[i][r_] - m[r_ * 3] * h[0] - m[r_ * 3 + 1] * h[1] - m[r_ * 3 + 2] * h[2]; } }
    const tipOf = (b, e) => add(X[I[b]], qrot(Q[I[b]], sub(e, H[I[b]]))), cap = (i, a, b_, r_) => { this.caps.set([...a, r_, ...b_, r_], i * 8); }, top = [0, this.d.info.crown - .1, H[I.head][2] + .01], foot = (k) => add(X[I['foot' + k]], [0, -.02, 0]); cap(0, X[I.hips], X[I.chest], .155); cap(1, X[I.chest], X[I.neck], .15); cap(2, add(X[I.head], [0, .03, 0]), tipOf('head', top), .10); [['L', 3], ['R', 7]].forEach(([k, j]) => { cap(j, X[I['thigh' + k]], X[I['shin' + k]], .10); cap(j + 1, X[I['shin' + k]], foot(k), .06); cap(j + 2, X[I['arm' + k]], X[I['fore' + k]], .065); cap(j + 3, X[I['fore' + k]], X[I['hand' + k]], .05); });
    this.hand = add(X[I.handR], qrot(Q[I.handR], sub(this.d.info.tip.R, H[I.handR])), .55);
  }
  // coat, dress and hair: small weights on strings, pulled by gravity and pushed out by the legs
  swing(s, dt) {
    const { Q, X, H, id: I } = this, n = Math.min(4, Math.max(1, Math.round(dt / .012))), h = dt / n, legs = []; for (const k of 'LR') { legs.push([X[I['thigh' + k]], X[I['shin' + k]], .094], [X[I['shin' + k]], X[I['foot' + k]], .068]); }
    for (const c of this.chains) { const j = c.on, q = Q[j], o = add(X[j], qrot(q, sub(c.h[0], H[j]))); c.q = q; c.t = c.h.map((p) => add(o, qrot(q, sub(p, c.h[0])))); const far = c.p && Math.hypot(...sub(c.p[0], o)) > .6; if (!c.p || far) { c.p = c.t.map((p) => [...p]); c.v.forEach((v) => v.fill(0)); } c.a0 = c.p[0]; c.a1 = o; }
    for (let it = 1; it <= n; it++) {
      for (const c of this.chains) { const hair = c.kind === 'hair'; c.p[0] = lerp(c.a0, c.a1, it / n); for (let k = 1; k < c.p.length; k++) { const p = c.p[k], v = c.v[k], stiff = hair ? 70 : mix(95, 26, (k - 1) / 2), drag = Math.exp(-(hair ? 5.5 : 4.2) * h), old = [...p]; for (let a = 0; a < 3; a++) { v[a] = v[a] * drag + ((c.t[k][a] - p[a]) * stiff - (a === 1 ? 5 : 0)) * h; p[a] += v[a] * h; } c['o' + k] = old; } }
      for (let pass = 0; pass < 2; pass++) {
        for (const c of this.chains) for (let k = 1; k < c.p.length; k++) { const a = c.p[k - 1], p = c.p[k], d = sub(p, a), l = Math.hypot(...d) || 1, e = c.l[k - 1] / l; for (let i = 0; i < 3; i++) p[i] = a[i] + d[i] * e; if (c.kind === 'cloth') for (const [u, w, r] of legs) { const ba = sub(w, u), pa = sub(p, u), t = clamp(dot(pa, ba) / dot(ba, ba)), q = add(u, ba, t), o = sub(p, q), m = Math.hypot(o[0], o[2]), need = r + .012; if (m < need && m > 1e-4) { p[0] = q[0] + o[0] / m * need; p[2] = q[2] + o[2] / m * need; } } }
        // neighbours hold together, except at the coat's front opening and its back slit
        const N = this.cloth.length, coat = this.d.info.chains[0].open; for (let i = 0; i < N; i++) { const a = this.cloth[i], b = this.cloth[(i + 1) % N]; for (let k = 1; k < a.p.length; k++) { if (coat && (i === N - 1 || (i === 3 && k > 1))) continue; const d = sub(b.p[k], a.p[k]), l = Math.hypot(...d) || 1, r = Math.hypot(...sub(b.h[k], a.h[k])), e = clamp((l - r) / l, -.5, .5) * .35; for (let j = 0; j < 3; j++) { a.p[k][j] += d[j] * e; b.p[k][j] -= d[j] * e; } } }
      }
      for (const c of this.chains) for (let k = 1; k < c.p.length; k++) for (let a = 0; a < 3; a++) c.v[k][a] = clamp((c.p[k][a] - c['o' + k][a]) / h, -9, 9);
    }
    for (const c of this.chains) c.b.forEach((b, k) => { const rest = norm(qrot(c.q, sub(c.h[k + 1], c.h[k]))), now = norm(sub(c.p[k + 1], c.p[k])); Q[b] = qmul(qfrom(rest, now), c.q); X[b] = c.p[k]; });
  }
}
