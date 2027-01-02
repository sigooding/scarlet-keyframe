// Everything that happens in the street. The page around it (buttons, map, sound) lives in main.js.
import { Renderer } from './render.js';
import { numbers } from './load.js';
import { World } from './world.js';
import { Walk } from './walk.js';
import { Person, unpackPerson } from './people.js';
import { Trains } from './trains.js';
import { add, clamp, follow, norm, qrot, turnTo } from './math.js';
// who you may meet, depending on who you are: where they stand, and the line from the film they have for you
const OTHERS = {
  jack: [['vera', 2.9, -4.9, .25, 'hotel'], ['mara', 51.6, 102.4, .25, 'eating']],
  vera: [['jack', 14.6, -48.9, .5, 'office']],
  mara: [['vera', 2.9, -4.9, .25, 'hotel'], ['jack', 49.6, 110.2, Math.PI, 'office']],
};
export class Game {
  constructor(canvas, base = 'data/') { this.base = base; this.r = new Renderer(canvas); this.time = 0; this.expo = 3; this.cast = {}; this.trains = new Trains(); this.light = false; }
  async load(tick, level = 'high') {
    const J = async (f) => { const r = await fetch(this.base + f); if (!r.ok) throw new Error(`${f}: ${r.status}`); return r.json(); }, [w, p] = await Promise.all([J('world.json'), J('people.json')]); this.w = w; this.p = p;
    const [, num] = await Promise.all([this.r.load(w, this.base, tick, level), numbers(this.base + 'people.png', p.png, tick)]); this.num = num; this.world = new World(w, this.r.ground, this.r.solid); return this;
  }
  who(name) { const c = this.cast[name] ||= (() => { const d = unpackPerson(this.num, name, this.p.people[name]); return { data: d, mesh: this.r.person(d), tall: d.info.crown }; })(); return c; }
  // at: [x, z, which way, how far up]; without it, someone else steps in where you stand
  start(name, at, yaw = at?.[2] ?? 0) { const c = this.who(name); this.others = (OTHERS[name] || []).map(([n, x, z, w, say]) => ({ ...this.who(n), name: n, x, z, yaw: w, say, body: null })); this.me = { name, ...c, body: new Person(c.data) }; if (this.walk && !at) return this; this.walk = new Walk(this.world, at || [0, 2], yaw); this.plane = this.walk.y; this.cam = this.walk.camera(1, c.tall); this.pose(1 / 60); return this; }
  put(at) { this.walk.put(at, at[2] ?? 0); this.plane = this.walk.y; this.cam = this.walk.camera(1, this.me.tall); this.pose(1 / 60); }
  idle(dt) { this.time += dt; this.trains.step(dt); }
  pose(dt) { const w = this.walk; this.me.body.pose({ x: w.x, y: w.y, z: w.z, yaw: w.yaw, speed: w.speed, turn: w.turn, lookYaw: Math.abs(turnTo(w.yaw, w.view)) < 1.9 ? turnTo(w.yaw, w.view) : 0, lookPitch: w.pitch, light: this.light, hide: false }, dt); }
  step(input, dt) { dt = Math.min(dt, .05); this.time += dt; const w = this.walk; w.step(input, dt); this.meet(dt); this.pose(dt); this.trains.step(dt); w.meeting = !!this.by; this.cam = w.camera(dt, this.me.tall); this.plane += (this.world.floor(w.x, w.z) ?? w.y) - this.plane; return this.me.body.step; }
  // the other two are out there as well: they stand, breathe, and turn their heads when you come close
  meet(dt) {
    const w = this.walk; this.by = null; for (const o of this.others) { const dx = w.x - o.x, dz = w.z - o.z, d = Math.hypot(dx, dz); o.d = d; if (d > 75) { o.body = null; continue; } o.body ||= new Person(o.data); o.y = this.world.floor(o.x, o.z) ?? 0;
      if (d < .62 && d > .001) { w.x = o.x + dx / d * .62; w.z = o.z + dz / d * .62; w.free(); } const a = turnTo(o.yaw, Math.atan2(dx, dz)), see = d < 5 && Math.abs(a) < 1.9; o.body.pose({ x: o.x, y: o.y, z: o.z, yaw: o.yaw, speed: 0, turn: 0, lookYaw: see ? a : 0, lookPitch: 0, light: false }, dt); if (d < 2.4) this.by = o; }
  }
  scene() {
    const { cam, me } = this, near = clamp((cam.arm - .7) / .45), on = me.body.raise, jack = me.name === 'jack', flick = jack ? .86 + .09 * Math.sin(this.time * 11.3) + .05 * Math.sin(this.time * 23.7 + 1) : 1; let torch; const h = me.body.hand;
    if (on > .6) { const c = jack ? [3.4, 1.55, .5] : [30, 27.5, 22.5], k = (on - .6) / .4 * flick, ahead = qrot(me.body.Q[me.body.id.chest], [0, -.10, .99]), aim = clamp(add([0, 0, 0], ahead).reduce((a, v, i) => a + v * cam.fwd[i], 0) * 2 + .6), d = norm([0, 1, 2].map((i) => ahead[i] * (1 - aim) + (cam.fwd[i] - (i === 1 ? .05 : 0)) * aim));   // the beam follows your eyes, unless you look behind you
       torch = new Float32Array([...add(h, jack ? [0, .1, 0] : d, jack ? 1 : .06), jack ? 7 : 26, c[0] * k, c[1] * k, c[2] * k, 1, ...d, jack ? 0 : .885]); }
    return { eye: cam.eye, fwd: cam.fwd, fov: cam.fov, time: this.time, expo: this.expo, plane: this.plane, trains: this.trains.running, movers: this.trains.lights(), people: [{ mesh: me.mesh, bones: me.body.bones, me: true, fade: near }, ...this.others.filter((o) => o.body).map((o) => ({ mesh: o.mesh, bones: o.body.bones, me: false, fade: 1 }))], caps: me.body.caps, torch, rain: 1 };
  }
  draw() { return this.r.draw(this.scene()); }
}
