// The walker and the camera behind them. No drawing here, so a test can walk the streets without a screen.
import { clamp, cross, dot, follow, len, mix, mul, norm, add, turnTo } from './math.js';
const R = .27, WALK = 1.55, RUN = 3.5;
export class Walk {
  constructor(world, at, yaw = 0) { this.w = world; this.put(at, yaw); }
  put(at, yaw) { this.x = at[0]; this.z = at[1]; this.y = this.w.floor(this.x, this.z) ?? 0; this.vx = this.vz = 0; this.yaw = this.view = yaw; this.pitch = at[3] ?? -.06; this.dist = 2.7; this.turn = 0; this.speed = 0; this.side = this.side ?? .46; this.sy = this.y; this.free(); }
  free() { for (let k = 0; k < 4; k++) { const d = this.w.gap(this.x, this.z); if (d >= R) return; const e = .09; let gx = this.w.gap(this.x + e, this.z) - this.w.gap(this.x - e, this.z), gz = this.w.gap(this.x, this.z + e) - this.w.gap(this.x, this.z - e); const l = Math.hypot(gx, gz); if (l < 1e-5) return; this.x += gx / l * (R - d + .001); this.z += gz / l * (R - d + .001); } }
  // input: { x, y (-1..1, right and forward), run, lx, ly (how far the view turns, in radians) }
  step(input, dt) {
    dt = Math.min(dt, .05); this.view -= input.lx; this.pitch = clamp(this.pitch - input.ly, -1.05, .62);
    const m = Math.min(1, Math.hypot(input.x, input.y)), want = m > .08 ? m * (input.run ? RUN : WALK) : 0, s = Math.sin(this.view), c = Math.cos(this.view); let wx = 0, wz = 0; if (want) { wx = (s * input.y - c * input.x) / Math.hypot(input.x, input.y) * want; wz = (c * input.y + s * input.x) / Math.hypot(input.x, input.y) * want; }
    const k = follow(want > this.speed ? 6 : 9, dt); this.vx += (wx - this.vx) * k; this.vz += (wz - this.vz) * k; const v = Math.hypot(this.vx, this.vz), n = Math.max(1, Math.ceil(v * dt / .05)), x0 = this.x, z0 = this.z;
    for (let i = 0; i < n; i++) { const ox = this.x, oz = this.z, f0 = this.w.floor(ox, oz) ?? this.y, ok = () => { const f = this.w.floor(this.x, this.z), e = this.w.edge; return f !== null && f > -.66 && Math.abs(f - f0) < .34 && this.x > e[0] && this.x < e[1] && this.z > e[2] && this.z < e[3] && this.w.gap(this.x, this.z) > R - .06; }; const go = (a, b) => { this.x = ox + this.vx * dt / n * a; this.z = oz + this.vz * dt / n * b; this.free(); if (ok()) return true; this.x = ox; this.z = oz; return false; }; go(1, 1) || go(1, 0) || go(0, 1); }
    // how fast they really went (walls slow you down) drives the legs
    const real = Math.hypot(this.x - x0, this.z - z0) / dt; this.speed += (Math.min(real, v) - this.speed) * follow(14, dt); if (real < v * .6) { this.vx *= 1 - follow(6, dt); this.vz *= 1 - follow(6, dt); }
    const f = this.w.floor(this.x, this.z); if (f !== null) this.y += (f - this.y) * follow(16, dt); this.sy += (this.y - this.sy) * follow(7, dt);
    let t = 0; if (want > .05) { const a = Math.atan2(this.vx, this.vz), d = turnTo(this.yaw, a); t = d * follow(9, dt); this.yaw += t; } this.turn += (t / dt - this.turn) * follow(7, dt); return real * dt;
  }
  // the camera: over the shoulder, pulled in when a wall is in the way
  camera(dt, tall = 1.8) {
    const cp = Math.cos(this.pitch), fwd = [Math.sin(this.view) * cp, Math.sin(this.pitch), Math.cos(this.view) * cp], right = [-Math.cos(this.view), 0, Math.sin(this.view)], head = [this.x, this.sy + tall * .87, this.z]; const run = clamp((this.speed - 1.9) / 1.4);
    const probe = (o, d, far) => { let r = far; const u = norm(cross(d, [.01, 1, .02])), v = cross(u, d); for (const [a, b] of [[0, 0], [1, 0], [-1, 0], [0, 1], [0, -1]]) { const p = add(add(o, u, a * .13), v, b * .13); r = Math.min(r, this.w.cast(p, d, far + .12) - .12); } return Math.max(r, 0); };
    this.out = mix(this.out ?? 0, this.meeting ? 1 : 0, follow(2.4, dt)); const wide = probe(head, right, this.side * (1 + 1.6 * this.out * clamp(((this.dist ?? 2.95) - 1.2) / 1.6))),   // it slides out to the side when you meet someone, so you can see them
      pivot = add(head, right, wide), want = mix(2.95, 3.45, run) * mix(1, .72, clamp(this.pitch * 2)), got = probe(pivot, mul(fwd, -1), want); this.dist = got < this.dist ? mix(this.dist, got, follow(30, dt)) : mix(this.dist, got, follow(3.2, dt)); this.dist = Math.min(this.dist, got);
    let eye = add(pivot, fwd, -this.dist); const f = this.w.floor(eye[0], eye[2]); if (f !== null && f > -.6) eye[1] = Math.max(eye[1], f + .22);
    const arm = eye.map((v, i) => v - head[i]), long = Math.hypot(...arm), clear = long > .05 ? Math.min(1, probe(head, norm(arm), long) / long) : 1;   // and nothing on the slant between the head and the lens, such as a corner or a post
    this.pull = Math.min(clear, mix(this.pull ?? 1, 1, follow(3.2, dt))); eye = head.map((v, i) => v + arm[i] * this.pull); this.fov = mix(this.fov ?? 52, mix(52, 57, run), follow(4, dt)); return { eye, fwd, fov: this.fov * Math.PI / 180, arm: long * this.pull };
  }
}
