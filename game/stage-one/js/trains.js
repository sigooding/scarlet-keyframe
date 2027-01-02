// Two lines on the viaduct. One train comes out of the west, bends into Kanda station, waits, then climbs over the Hive. The other runs back north.
import { clamp, step } from './math.js';
const ARC = 17.4, A0 = -47 - ARC * Math.PI / 2, LONG = 28.6, TOP = 14, PULL = .95;
export const rise = (z) => 3.95 * (.5 - .5 * Math.cos(Math.PI * clamp((z - 42) / 36)));
// where the track is, s metres along it: x, height, z, and which way it runs
export function track(line, s) {
  if (line === 1) return [68.4 + .6 * step(42, 78, -s), 6.32 + rise(-s), -s, 0, -1];
  if (s >= -47) return [64.4 + .2 * step(42, 78, s), 6.32 + rise(s), s, 0, 1];
  if (s < A0) return [47 + s - A0, 6.32, -64.4, 1, 0]; const a = (s - A0) / ARC; return [47 + ARC * Math.sin(a), 6.32, -47 - ARC * Math.cos(a), Math.cos(a), Math.sin(a)];
}
export const TRACK = `uniform float uTrain, uAlong, uAxis; float rise(float z) { return 3.95 * (.5 - .5 * cos(PI * clamp((z - 42.) / 36., 0., 1.))); }
vec4 track(float s) { if (uTrain > 1.5) return vec4(68.4 + .6 * smoothstep(42., 78., -s), -s, 0., -1.); if (s >= -47.) return vec4(64.4 + .2 * smoothstep(42., 78., s), s, 0., 1.); if (s < ${A0.toFixed(4)}) return vec4(47. + s - (${A0.toFixed(4)}), -64.4, 1., 0.); float a = (s - (${A0.toFixed(4)})) / ${ARC.toFixed(2)}; return vec4(47. + ${ARC.toFixed(2)} * sin(a), -47. - ${ARC.toFixed(2)} * cos(a), cos(a), sin(a)); }`;
// each line: which set of shapes it uses, where it starts, stops and ends
const LINES = [{ mesh: 2, axis: 1, from: A0 - 167 - LONG, to: 148 + LONG, stop: -36, gap: 38 }, { mesh: 0, axis: 0, from: -148 - LONG, to: 120 + LONG, stop: 36, gap: 46 }];
export class Trains {
  constructor(t = [0, 20]) { this.t = LINES.map((l, i) => ({ ...l, line: i, s: l.from, v: TOP, wait: t[i], dwell: 0, been: false, on: false })); }
  step(dt) {
    for (const t of this.t) {
      if (!t.on) { t.wait -= dt; if (t.wait <= 0) { t.on = true; t.s = t.from; t.v = TOP; t.been = false; } continue; }
      if (t.dwell > 0) { t.dwell -= dt; if (t.dwell <= 0) t.been = true; continue; }
      if (!t.been) { const d = t.stop - t.s; t.v = Math.min(TOP, Math.sqrt(Math.max(0, 2 * PULL * d)) + .12); if (d < .05) { t.v = 0; t.dwell = 13; } } else t.v = Math.min(TOP, t.v + PULL * dt);
      t.s += t.v * dt; if (t.s > t.to) { t.on = false; t.wait = t.gap; }
    }
  }
  get running() { return this.t.filter((t) => t.on); }
  // the light from the windows, one lamp a carriage; nothing falls below the track bed
  lights() { const o = []; for (const t of this.running) for (let i = 0; i < 4; i++) { const p = track(t.line, t.s + (i - 1.5) * 14.4); o.push([p[0], p[1] + 2, p[2], 13, 5.2, 5.6, 5.1, p[1] - .1]); } return o; }
  near(x, z) { let best = null; for (const t of this.running) for (let i = -2; i <= 2; i++) { const p = track(t.line, t.s + i * 13), d = Math.hypot(p[0] - x, p[2] - z); if (!best || d < best.d) best = { d, p, v: t.v }; } return best; }
}
