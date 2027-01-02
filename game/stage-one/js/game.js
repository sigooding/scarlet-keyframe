// Everything that happens in the street. The page around it (buttons, map, sound) lives in main.js.
import { Renderer } from './render.js';
import { numbers } from './load.js';
import { World } from './world.js';
import { Walk } from './walk.js';
import { Person, unpackPerson } from './people.js';
import { Trains } from './trains.js';
import { add, clamp, follow, mix, qrot, turnTo } from './math.js';
export class Game {
  constructor(canvas, base = 'data/') { this.base = base; this.r = new Renderer(canvas); this.time = 0; this.expo = 3; this.cast = {}; this.trains = new Trains(); this.light = false; }
  async load(tick, level = 'high') {
    const J = async (f) => { const r = await fetch(this.base + f); if (!r.ok) throw new Error(`${f}: ${r.status}`); return r.json(); }, [w, p] = await Promise.all([J('world.json'), J('people.json')]); this.w = w; this.p = p;
    const [, num] = await Promise.all([this.r.load(w, this.base, tick, level), numbers(this.base + 'people.png', p.png, tick)]); this.num = num; this.world = new World(w, this.r.ground, this.r.solid); return this;
  }
  who(name) { const c = this.cast[name] ||= (() => { const d = unpackPerson(this.num, name, this.p.people[name]); return { d, mesh: this.r.person(d), tall: d.info.crown }; })(); return c; }
  start(name, at, yaw = 0) { const c = this.who(name); this.me = { name, ...c, body: new Person(c.d) }; if (this.walk && !at) return this; this.walk = new Walk(this.world, at || [0, 2], yaw); this.plane = this.walk.y; this.cam = this.walk.camera(1, c.tall); this.pose(1 / 60); return this; }
  pose(dt) { const w = this.walk; this.me.body.pose({ x: w.x, y: w.y, z: w.z, yaw: w.yaw, speed: w.speed, turn: w.turn, lookYaw: Math.abs(turnTo(w.yaw, w.view)) < 1.9 ? turnTo(w.yaw, w.view) : 0, lookPitch: w.pitch, light: this.light, hide: false }, dt); }
  step(input, dt) { dt = Math.min(dt, .05); this.time += dt; const w = this.walk; w.step(input, dt); this.pose(dt); this.trains.step(dt); this.cam = w.camera(dt, this.me.tall); this.plane += (this.world.floor(w.x, w.z) ?? w.y) - this.plane; return this.me.body.step; }
  scene() {
    const { cam, me, walk: w } = this, near = clamp((w.dist - .55) / .5), on = me.body.raise, jack = me.name === 'jack', flick = jack ? .86 + .09 * Math.sin(this.time * 11.3) + .05 * Math.sin(this.time * 23.7 + 1) : 1; let torch; const h = me.body.hand;
    if (on > .6) { const c = jack ? [1.35, .62, .2] : [3.4, 3.1, 2.5], k = (on - .6) / .4 * flick, d = qrot(me.body.Q[me.body.id.chest], [0, -.10, .99]); torch = new Float32Array([...add(h, jack ? [0, .1, 0] : d, jack ? 1 : .06), jack ? 6 : 15, c[0] * k, c[1] * k, c[2] * k, 1, ...d, jack ? 0 : .86]); }
    return { eye: cam.eye, fwd: cam.fwd, fov: cam.fov, time: this.time, expo: this.expo, plane: this.plane, trains: this.trains.running, movers: this.trains.lights(), people: [{ mesh: me.mesh, bones: me.body.bones, me: true, fade: near }], caps: me.body.caps, torch, rain: 1 };
  }
  draw() { return this.r.draw(this.scene()); }
}
