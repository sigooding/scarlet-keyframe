// Draws one moment of the walk: first the street upside down (for the wet ground), then the street itself.
import { GL } from './gl.js';
import { numbers, picture, probes, shape } from './load.js';
import { shaders, BONES, CAPS, MOVERS } from './shaders.js';
import { add, cross, inside, lens, look, mirror, norm, planes, times } from './math.js';
export const LEVELS = { low: { lamps: 6, mirror: 0, rain: 1400, splash: 120 }, mid: { lamps: 8, mirror: .5, rain: 3500, splash: 350 }, high: { lamps: 12, soft: 1, mirror: .5, rain: 7000, splash: 700 } };
export class Renderer {
  constructor(canvas) { this.canvas = canvas; this.gl = new GL(canvas, { antialias: true, alpha: false, powerPreference: 'high-performance', preserveDrawingBuffer: false }); this.fov = 50 * Math.PI / 180; }
  // how rich the picture is; can change while you play
  async level(name) { const G = this.gl, q = LEVELS[name], pr = Object.fromEntries(Object.entries(shaders(this.w, q)).map(([k, [v, f]]) => [k, G.program(k, v, f)])); await Promise.all(Object.values(pr).map((p) => G.ready(p))); const old = this.pr; this.pr = pr; this.q = q; this.name = name; this.mw = 0; if (old) for (const p of Object.values(old)) G.g.deleteProgram(p.p); }
  async load(w, base, tick, level = 'high') {
    const G = this.gl, g = G.g; this.w = w; const built = this.level(level);
    const strip = async (list) => Promise.all(list.map(async ([file, n]) => ({ img: await picture(base + file, tick), n })));
    const [sh, li, gr, rep, atl, contact] = await Promise.all([numbers(base + 'shapes.png', w.geoPng, tick), numbers(base + 'light.png', w.lightPng, tick), numbers(base + 'ground.png', w.groundPng, tick), strip(w.rep), strip(w.atl), picture(base + 'contact.webp', tick)]);
    this.ground = gr; this.solid = shape(sh, 'solid', w.geo.solid); this.city = G.city(this.solid); this.glass = G.city(shape(sh, 'glass', w.geo.glass)); this.trains = w.trains.map((_, i) => G.city(shape(sh, 'train' + i, w.geo['train' + i])));
    const L = w.light, [nx, nz, ny] = L.probe, [p0, p1] = probes(li, nx * nz * ny), T2 = g.TEXTURE_2D, T3 = g.TEXTURE_3D, lamps = new Float32Array(L.lamps.length * 8); L.lamps.forEach((l, i) => lamps.set(l, i * 8));
    const [, , , cw, ch, ln] = L.cell, W = w.ground;
    this.tex = {
      uLamps: G.tex(T2, g.RGBA32F, 2, L.lamps.length, 0, g.RGBA, g.FLOAT, lamps), uGrid: G.tex(T2, g.R16UI, cw * ln, ch * 3, 0, g.RED_INTEGER, g.UNSIGNED_SHORT, Uint16Array.from(li.grid, (v, i) => v | li.gridh[i] << 8)), uVis: G.tex(T2, g.R8, L.cols * L.tile, L.rows * L.tile, 0, g.RED, g.UNSIGNED_BYTE, li.vis),
      uPr0: G.tex(T3, g.RGBA16F, nx, nz, ny, g.RGBA, g.HALF_FLOAT, p0, g.LINEAR), uPr1: G.tex(T3, g.RGBA8, nx, nz, ny, g.RGBA, g.UNSIGNED_BYTE, p1, g.LINEAR), uTop: G.tex(T2, g.R8, W.w / 2, W.h / 2, 0, g.RED, g.UNSIGNED_BYTE, gr.top), uFloor: G.tex(T2, g.R8, W.w, W.h, 0, g.RED, g.UNSIGNED_BYTE, gr.floor),
      uContact: G.tex(T2, g.R8, W.w, W.h, 0, g.RED, g.UNSIGNED_BYTE, contact, g.LINEAR), uRep: await G.stack(rep, 256, g.REPEAT), uAtl: await G.stack(atl, 1024, g.CLAMP_TO_EDGE, 3), uMirror: G.tex(T2, g.RGBA8, 1, 1, 0, g.RGBA, g.UNSIGNED_BYTE, new Uint8Array(4)) };
    this.tri = G.mesh([[new Float32Array([-1, -1, 3, -1, -1, 3]), 8, [[0, 2, g.FLOAT, 0, 0]]]]); this.streak = G.mesh([[new Float32Array([-1, 0, 1, 0, -1, 1, 1, 1]), 8, [[0, 2, g.FLOAT, 0, 0]]]]); this.puff = G.mesh([[new Float32Array([-1, -1, 1, -1, -1, 1, 1, 1]), 8, [[0, 2, g.FLOAT, 0, 0]]]]);
    await built; this.people = []; return this;
  }
  person(m) { const g = this.gl.g; return this.gl.mesh([[m.buf, m.stride, [[0, 3, g.FLOAT, 0, 0], [1, 3, g.BYTE, 1, 12], [2, 4, g.UNSIGNED_BYTE, 1, 16], [3, 4, g.UNSIGNED_BYTE, 0, 20, 1], [4, 4, g.UNSIGNED_BYTE, 1, 24], [5, 4, g.UNSIGNED_BYTE, 1, 28]]]], m.idx); }
  size(w, h) { if (this.canvas.width !== w || this.canvas.height !== h) { this.canvas.width = w; this.canvas.height = h; } if (this.mw === w && this.mh === h) return; this.mw = w; this.mh = h; if (!this.q.mirror) return;
    const g = this.gl.g, a = Math.max(2, Math.round(w * this.q.mirror)), b = Math.max(2, Math.round(h * this.q.mirror)), float = !!(g.getExtension('EXT_color_buffer_float') || g.getExtension('EXT_color_buffer_half_float'));
    if (this.fbo) { g.deleteFramebuffer(this.fbo); g.deleteTexture(this.tex.uMirror.t); g.deleteRenderbuffer(this.zb); } this.tex.uMirror = this.gl.tex(g.TEXTURE_2D, float ? g.RGBA16F : g.RGBA8, a, b, 0, 0, 0, null, g.LINEAR, g.CLAMP_TO_EDGE, 1 + Math.floor(Math.log2(Math.max(a, b))));
    this.fbo = g.createFramebuffer(); g.bindFramebuffer(g.FRAMEBUFFER, this.fbo); g.framebufferTexture2D(g.FRAMEBUFFER, g.COLOR_ATTACHMENT0, g.TEXTURE_2D, this.tex.uMirror.t, 0); this.zb = g.createRenderbuffer(); g.bindRenderbuffer(g.RENDERBUFFER, this.zb); g.renderbufferStorage(g.RENDERBUFFER, g.DEPTH_COMPONENT24, a, b); g.framebufferRenderbuffer(g.FRAMEBUFFER, g.DEPTH_ATTACHMENT, g.RENDERBUFFER, this.zb); g.bindFramebuffer(g.FRAMEBUFFER, null); this.ma = a; this.mb = b; }
  cityPass(pr, mesh, pl, by, cam) { const g = this.gl.g; g.bindVertexArray(mesh.vao); let n = 0; const list = by ? mesh.chunks : mesh.chunks.filter((c) => inside(pl, c.box)).sort((a, b) => far(a.box, cam) - far(b.box, cam)); for (const c of list) { g.drawElements(g.TRIANGLES, c.n, mesh.type, c.at * 4); n += c.n; } return n; }
  // s: { eye, fwd, time, expo, plane, trains: [{ mesh, line, s, axis }], people: [{ mesh, bones, me, fade }], caps, movers, torch, rain }
  draw(s) {
    const G = this.gl, g = G.g, { eye, fwd } = s, W = this.canvas.width, H = this.canvas.height, asp = W / H, fov = s.fov || this.fov, right = norm(cross(fwd, [0, 1, 0])), up = cross(right, fwd), P = lens(fov, asp, .07, 480), view = look(eye, fwd), VP = times(P, view), t = Math.tan(fov / 2);
    const mv = new Float32Array(MOVERS * 8); (s.movers || []).slice(0, MOVERS).forEach((m, i) => mv.set(m, i * 8)); const base = { uCam: eye, uTime: s.time, uExpo: s.expo, uPlane: s.plane, uRain: s.rain ?? 1, uRes: [W, H], uRight: right, uUp: up, uFwd: fwd, uPY: this.w.light.probeY, uMove: mv, uMoves: Math.min(MOVERS, (s.movers || []).length), uCap: s.caps || new Float32Array(CAPS * 8), uTorch: s.torch || new Float32Array(12), uTan: [t * asp, t], uTrain: 0 };
    g.enable(g.DEPTH_TEST); g.enable(g.CULL_FACE); g.depthMask(true); g.disable(g.BLEND); let tris = 0;
    const scene = (M, vp, more) => { const pl = planes(vp), c = this.pr['city' + M]; G.use(c, base, this.tex, more, { uVP: vp }); tris += this.cityPass(c, this.city, pl, 0, eye);
      for (const q of s.trains || []) { G.use(c, { uTrain: q.line + 1, uAlong: q.s, uAxis: q.axis }); tris += this.cityPass(c, this.trains[q.mesh], pl, 1, eye); }
      if (s.people?.length) { const m = this.pr['man' + M]; G.use(m, base, this.tex, more, { uVP: vp }); g.disable(g.CULL_FACE); for (const p of s.people) { if (p.fade <= 0 && !M) continue; G.use(m, { uBone: p.bones, uMe: p.me ? 1 : 0, uFade: M ? 1 : p.fade ?? 1 }); g.bindVertexArray(p.mesh.vao); g.drawElements(g.TRIANGLES, p.mesh.n, p.mesh.type, 0); } g.enable(g.CULL_FACE); }
      const k = this.pr['sky' + M]; g.depthFunc(g.LEQUAL); g.disable(g.CULL_FACE); G.use(k, base, this.tex, more); g.bindVertexArray(this.tri.vao); g.drawArrays(g.TRIANGLES, 0, 3); g.enable(g.CULL_FACE); g.depthFunc(g.LESS); };
    if (this.q.mirror) { const e2 = [eye[0], 2 * s.plane - eye[1], eye[2]], keep = this.tex.uMirror; this.tex.uMirror = this.blank ||= G.tex(g.TEXTURE_2D, g.RGBA8, 1, 1, 0, g.RGBA, g.UNSIGNED_BYTE, new Uint8Array(4)); g.bindFramebuffer(g.FRAMEBUFFER, this.fbo); g.viewport(0, 0, this.ma, this.mb); g.clear(g.DEPTH_BUFFER_BIT); g.frontFace(g.CW);
      const flip = (v) => [v[0], -v[1], v[2]]; scene('M', times(VP, mirror(s.plane)), { uCam: e2, uRes: [this.ma, this.mb], uRight: flip(right), uUp: flip(up), uFwd: flip(fwd) }); g.frontFace(g.CCW); this.tex.uMirror = keep; g.bindTexture(g.TEXTURE_2D, keep.t); g.generateMipmap(g.TEXTURE_2D); g.bindFramebuffer(g.FRAMEBUFFER, null); }
    g.viewport(0, 0, W, H); g.clearColor(0, 0, 0, 1); g.clear(g.DEPTH_BUFFER_BIT | g.COLOR_BUFFER_BIT); scene('', VP, {});
    g.enable(g.BLEND); g.depthMask(false); const gl = this.pr.glass; G.use(gl, base, this.tex, { uVP: VP }); g.blendFunc(g.SRC_ALPHA, g.ONE_MINUS_SRC_ALPHA); this.cityPass(gl, this.glass, planes(VP), 0, eye);
    if (s.rain !== 0) { g.disable(g.CULL_FACE); g.blendFunc(g.ONE, g.ONE); G.use(this.pr.splash, base, this.tex, { uVP: VP }); g.bindVertexArray(this.puff.vao); g.drawArraysInstanced(g.TRIANGLE_STRIP, 0, 4, this.q.splash); G.use(this.pr.rain, base, this.tex, { uVP: VP, uWind: [.55, .9], uPix: 2 * t / H }); g.bindVertexArray(this.streak.vao); g.drawArraysInstanced(g.TRIANGLE_STRIP, 0, 4, this.q.rain); }
    g.depthMask(true); g.disable(g.BLEND); g.bindVertexArray(null); return tris / 3;
  }
}
const far = (b, c) => { const d = [0, 1, 2].map((i) => Math.max(b[i] - c[i], 0, c[i] - b[i + 3])); return d[0] * d[0] + d[1] * d[1] + d[2] * d[2]; };
