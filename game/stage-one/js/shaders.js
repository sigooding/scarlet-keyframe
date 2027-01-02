// Every picture on screen is worked out here, on the graphics card.
import { TRACK } from './trains.js';
export const BONES = 64, CAPS = 11, MOVERS = 8;
const f = (x) => { const s = String(x); return /[.e]/.test(s) ? s : s + '.'; };
export function shaders(w, q) {   // w: the map's description, q: quality
  const L = w.light, [CX0, CZ0, CS, CW, CH, LN] = L.cell, [PX, PZ, PY, PX0, PZ0] = L.probe, G = w.ground;
  const head = `#version 300 es
precision highp float; precision highp int; precision highp sampler2D; precision highp sampler3D; precision highp sampler2DArray; precision highp usampler2D;
#define PI 3.14159265
#define LAMPS ${Math.min(LN, q.lamps)}
${q.soft ? '#define SOFT' : ''}
const float TILE = ${f(L.tile)}; const int COLS = ${L.cols}; const vec3 FOG = vec3(.030, .031, .033);
uniform vec3 uCam; uniform float uTime, uExpo, uPlane, uRain; uniform vec2 uRes; uniform vec3 uRight, uUp, uFwd;
uniform sampler2D uLamps, uVis, uTop, uFloor, uContact, uMirror; uniform usampler2D uGrid; uniform sampler3D uPr0, uPr1; uniform float uPY[${PY}];
uniform vec4 uMove[${MOVERS * 2}]; uniform int uMoves; uniform vec4 uCap[${CAPS * 2}]; uniform vec4 uTorch[3];
vec3 lin(vec3 c) { return c * c * (c * .305306 + .682171) + c * .012523; }
float h12(vec2 p) { vec3 q = fract(vec3(p.xyx) * .1031); q += dot(q, q.yzx + 33.33); return fract((q.x + q.y) * q.z); }
float noise(vec2 p) { vec2 i = floor(p), t = fract(p); t = t * t * (3. - 2. * t); return mix(mix(h12(i), h12(i + vec2(1, 0)), t.x), mix(h12(i + vec2(0, 1)), h12(i + vec2(1, 1)), t.x), t.y); }
float clouds(vec2 p) { return noise(p) * .5 + noise(p * 2.03 + 7.1) * .25 + noise(p * 4.1 + 3.7) * .15 + noise(p * 8.3) * .1; }
// ---- where the rain can reach
float roof(vec2 p) { float s = textureLod(uTop, (p - vec2(${f(G.x)}, ${f(G.z)})) / vec2(${f(G.w * G.cell)}, ${f(G.h * G.cell)}), 0.).r; return s * s * 80.; }
float ground(vec2 p) { float s = textureLod(uFloor, (p - vec2(${f(G.x)}, ${f(G.z)})) / vec2(${f(G.w * G.cell)}, ${f(G.h * G.cell)}), 0.).r * 255.; return s < .5 ? -9. : (s - 1.) * .006 - .7; }
float openSky(vec3 P, vec3 N) {
  if (N.y > .7) { vec2 t = (P.xz - vec2(${f(G.x)}, ${f(G.z)})) / ${f(G.cell * 2)}; vec2 b = floor(t), q = t - b - .5; vec3 wx = vec3(.5 * (.5 - q.x) * (.5 - q.x), .75 - q.x * q.x, .5 * (.5 + q.x) * (.5 + q.x)), wy = vec3(.5 * (.5 - q.y) * (.5 - q.y), .75 - q.y * q.y, .5 * (.5 + q.y) * (.5 + q.y)); float a = 0.;
    for (int y = -1; y < 2; y++) for (int x = -1; x < 2; x++) { float s = texelFetch(uTop, clamp(ivec2(b) + ivec2(x, y), ivec2(0), ivec2(${G.w / 2 - 1}, ${G.h / 2 - 1})), 0).r; a += wx[x + 1] * wy[y + 1] * step(s * s * 80., P.y + .4); } return a; }
  vec2 c = P.xz + N.xz * .35; float a = 0.; for (int i = 0; i < 4; i++) a += step(roof(c + vec2(i & 1, i >> 1) * .34 - .17), P.y + .4); return a * .25; }
// ---- light that has bounced around the street, stored in a grid of points
float level(float y) { float s = 0.; for (int i = 0; i < ${PY - 1}; i++) s += clamp((y - uPY[i]) / (uPY[i + 1] - uPY[i]), 0., 1.); return s; }
vec3 spot(vec3 P) { return vec3((P.x - ${f(PX0)} + .5) / ${f(PX)}, (P.z - ${f(PZ0)} + .5) / ${f(PZ)}, (level(P.y) + .5) / ${f(PY)}); }
vec3 around(vec3 c, vec3 d, vec3 N, float tight) { float m = min(length(d), .97), t = clamp(.5 + .5 * dot(d, N) / max(m, 1e-4), 0., 1.); m = min(m * tight, .97); float p = 1. + 2. * m, a = (1. - m) / (1. + m); return c * (a + (1. - a) * (p + 1.) * pow(t, p)); }
// ---- lamps, each with its own map of what it can see
float fall(float d, float reach) { float x = d / reach; x *= x; x = clamp(1. - x * x, 0., 1.); return x * x / max(d * d, .06); }
float seen(int id, vec3 v, float d, float reach) {
  vec3 n = v / (abs(v.x) + abs(v.y) + abs(v.z)); vec2 o = n.y <= 0. ? n.xz : (1. - abs(n.zx)) * vec2(n.x >= 0. ? 1. : -1., n.z >= 0. ? 1. : -1.);
  vec2 t = (o * .5 + .5) * TILE - .5, b = floor(t), e = t - b; ivec2 at = ivec2(id % COLS, id / COLS) * int(TILE), i = ivec2(b), hi = ivec2(int(TILE) - 1), z = ivec2(0);
#ifdef SOFT
  i = ivec2(floor(t + .5)); vec2 q = t - vec2(i); vec3 wx = vec3(.5 * (.5 - q.x) * (.5 - q.x), .75 - q.x * q.x, .5 * (.5 + q.x) * (.5 + q.x)), wy = vec3(.5 * (.5 - q.y) * (.5 - q.y), .75 - q.y * q.y, .5 * (.5 + q.y) * (.5 + q.y)); float r = 0., k = 1. / (.06 + .02 * d);
  for (int y = -1; y < 2; y++) for (int x = -1; x < 2; x++) r += wx[x + 1] * wy[y + 1] * clamp((texelFetch(uVis, at + clamp(i + ivec2(x, y), z, hi), 0).r * reach - d + .1) * k + .5, 0., 1.); return r;
#else
  vec4 s = vec4(texelFetch(uVis, at + clamp(i, z, hi), 0).r, texelFetch(uVis, at + clamp(i + ivec2(1, 0), z, hi), 0).r, texelFetch(uVis, at + clamp(i + ivec2(0, 1), z, hi), 0).r, texelFetch(uVis, at + clamp(i + 1, z, hi), 0).r) * reach;
  s = clamp((s - d + .1) / (.06 + .02 * d) + .5, 0., 1.); return mix(mix(s.x, s.y, e.x), mix(s.z, s.w, e.x), e.y);

#endif
}
float capShade(vec3 o, vec3 r, vec3 a, vec3 b, float w, float far) {   // soft shadow of one rounded limb
  vec3 ba = b - a, oa = o - a; float od = dot(oa, r), db = dot(r, ba), bb = dot(ba, ba), ob = dot(oa, ba); vec2 t = vec2(-od * bb + db * ob, ob - od * db) / max(bb - db * db, 1e-4); t.x = clamp(t.x, .0001, far); t.y = clamp(t.y, 0., 1.);
  float d = length(a + ba * t.y - o - r * t.x) - w; float s = clamp(14. * d / t.x + .5, 0., 1.); return s * s * (3. - 2. * s);
}
float bodyShade(vec3 P, vec3 r, float far) { float s = 1.; for (int i = 0; i < ${CAPS}; i++) s *= capShade(P, r, uCap[i * 2].xyz, uCap[i * 2 + 1].xyz, uCap[i * 2].w, far); return s; }
float bodyNear(vec3 P, vec3 N) { float s = 1.; for (int i = 0; i < ${CAPS}; i++) { vec3 a = uCap[i * 2].xyz, ba = uCap[i * 2 + 1].xyz - a, pa = P - a; float w = uCap[i * 2].w, h = clamp(dot(pa, ba) / dot(ba, ba), 0., 1.); vec3 d = pa - h * ba; float l = max(length(d), w); s *= 1. - .8 * max(0., dot(-d, N)) * w * w / (l * l * l); } return s; }
void shine(vec3 L, float e, vec3 col, vec3 N, vec3 V, float nv, float r, inout vec3 D, inout vec3 S) {
  float nl = dot(N, L); if (nl <= 0.) return; e *= nl; D += col * e;
#ifndef MATT
  if (r < .9) { float a = max(r * r, .012), a2 = a * a, nh = max(dot(N, normalize(L + V)), 0.), q = (nh * a2 - nh) * nh + 1., k = a * .5; S += col * e * a2 / (PI * q * q) * .25 / (mix(nl, 1., k) * mix(nv, 1., k)); }
#endif
}
void lamps(vec3 P, vec3 N, vec3 V, float r, bool me, out vec3 D, out vec3 S) {
  D = S = vec3(0); float nv = max(dot(N, V), .05); ivec2 c = ivec2(floor((P.xz - vec2(${f(CX0)}, ${f(CZ0)})) / ${f(CS)})); int sl = P.y < 3.2 ? 0 : P.y < 8.5 ? 1 : 2; bool near = !me && distance(P, uCap[0].xyz) < 7.;
  if (c.x >= 0 && c.y >= 0 && c.x < ${CW} && c.y < ${CH}) for (int i = 0; i < LAMPS; i++) {
    int id = int(texelFetch(uGrid, ivec2(c.x * ${LN} + i, c.y + ${CH} * sl), 0).r); if (id == 0) break; id--;
    vec4 a = texelFetch(uLamps, ivec2(0, id), 0), b = texelFetch(uLamps, ivec2(1, id), 0); vec3 v = P - a.xyz; float d = length(v); if (d >= a.w) continue; v /= max(d, 1e-4); if (dot(N, v) >= 0.) continue;
    float e = fall(d, a.w); if (b.w > .5) e *= .12 + .88 * pow(clamp((-v.y + .05) / .65, 0., 1.), 1.5);
    vec3 off = P + N * (.05 + .034 * d) - a.xyz; float od = length(off); e *= seen(id, off / od, od, a.w); if (e <= 0.) continue;
    if (near) e *= bodyShade(P + N * .01, -v, d); shine(-v, e, b.rgb, N, V, nv, r, D, S); }
  for (int i = 0; i < uMoves; i++) { vec4 a = uMove[i * 2], b = uMove[i * 2 + 1]; vec3 v = a.xyz - P; float d = length(v); if (d < a.w) { float e = fall(d, a.w); if (b.w > 0.) e *= smoothstep(b.w - .6, b.w + .5, P.y); shine(v / max(d, .01), e, b.rgb, N, V, nv, r, D, S); } }
  if (uTorch[1].w > 0.) { vec3 v = uTorch[0].xyz - P; float d = length(v); if (d < uTorch[0].w) { v /= max(d, .01); float e = fall(d, uTorch[0].w); if (uTorch[2].w > 0.) { float c = dot(-v, uTorch[2].xyz); e *= smoothstep(uTorch[2].w, .96, c) * .45 + smoothstep(.955, .992, c) * .55; } shine(v, e, uTorch[1].rgb, N, V, nv, r, D, S); } }
}
// ---- to the screen: no grade, only what stops bright lights from clipping
vec3 tone(vec3 c) { float p = max(c.r, max(c.g, c.b)); if (p < .72) return c; float t = .28, n = 1. - t * t / (p + t - .72); c *= n / p; float g = 1. - 1. / (.12 * (p - n) + 1.); return mix(c, vec3(n), g); }
vec3 haze(vec3 c, float d, float y) { return mix(FOG, c, exp(-d * .0055 * exp(-max(y, 0.) * .012))); }`, screen = `
vec4 finish(vec3 c, float d, float y) {
  c = haze(c, d, y);
#ifdef MIRROR
  return vec4(sqrt(max(c, 0.) * .25), 1);
#else
  c = pow(tone(max(c, 0.) * uExpo), vec3(1. / 2.2)); return vec4(c + (h12(gl_FragCoord.xy) - .5) / 255., 1);
#endif
}`;
  const cityV = `
layout(location = 0) in vec3 aP; layout(location = 1) in vec3 aN; layout(location = 2) in vec2 aU; layout(location = 3) in vec4 aC; layout(location = 4) in vec4 aE; layout(location = 5) in uvec4 aT;
uniform mat4 uVP; out vec3 vP, vN; out vec2 vU; flat out vec4 vC, vE; flat out uvec4 vT; ${TRACK}
void main() { vP = aP; vN = aN; if (uTrain > .5) { bool ax = uAxis > .5; vec4 k = track(uAlong + (ax ? aP.x : aP.z)); vec2 n = vec2(k.w, -k.z); float c = ax ? -aP.z : aP.x, nl = ax ? aN.x : aN.z, nc = ax ? -aN.z : aN.x; vP = vec3(k.x + n.x * c, 6.32 + aP.y + rise(k.y), k.y + n.y * c); vN = vec3(k.z * nl + n.x * nc, aN.y, k.w * nl + n.y * nc); } vU = (aT.z & 3u) != 0u ? aU / 32767. : aU / 1024.; vC = aC; vE = aE; vT = aT; gl_Position = uVP * vec4(vP, 1); }`;
  const cityF = `
uniform sampler2DArray uRep, uAtl; uniform float uTrain;
in vec3 vP, vN; in vec2 vU; flat in vec4 vC, vE; flat in uvec4 vT; out vec4 o;
float band(float x, float a, float b, float w) { return smoothstep(a - w, a + w, x) * (1. - smoothstep(b - w, b + w, x)); }
vec2 rings(vec2 p, float t) { vec2 s = vec2(0); for (int k = 0; k < 3; k++) { float kf = float(k); vec2 g = p * (3.3 + kf * .9) + kf * 17.3, c = floor(g); float T = t * (1.2 + .5 * h12(c + .5)) + h12(c + 9.7) * 7., n = floor(T), ph = T - n; vec2 d = g - c - .3 - .4 * vec2(h12(c + n * 1.7), h12(c + n * 2.3 + 4.)); float r = length(d), R = ph * .46; s += d / max(r, .01) * sin((r - R) * 55.) * smoothstep(.1, 0., abs(r - R)) * (1. - ph) * (1. - ph); } return s; }
// a room behind a lit window: where the line of sight meets its walls
vec3 room(vec2 c, vec2 cell, vec3 r, float h) { vec3 size = vec3(cell, 2.4 + 2. * h), p = vec3(c * cell, 0.), t = (step(0., r) * size - p) / (r + vec3(1e-4)); float m = min(t.x, min(t.y, t.z)); vec3 q = (p + r * m) / size;
  float s = m == t.z ? .62 - .25 * q.y : m == t.y ? (r.y < 0. ? 1.25 : .26) : .48 - .2 * q.y; s *= 1. - .35 * q.z; float shelf = step(.55, h) * step(.5, q.z) * step(.45, q.y) * step(h12(floor(vec2(q.x * 7., q.y * 5.) + h * 91.)), .6); return vec3(s * (1. - .55 * shelf)); }
void main() {
  uint fl = vT.z; vec3 N = normalize(vN), V = uCam - vP; float dist = length(V); V /= dist;
#ifdef MIRROR
  if (vP.y < uPlane + .012) discard;
#endif
  if (uTrain > .5 && (vP.x < -120. || vP.z < -120. || vP.z > 148.)) discard;
  if ((fl & 32u) != 0u && dot(N, V) < 0.) N = -N;
  vec2 ux = dFdx(vU), uy = dFdy(vU); vec3 px = dFdx(vP), py = dFdy(vP);
  vec3 alb = lin(vC.rgb), glow = lin(vE.rgb); float rough = max(vC.a, .1), gain = vE.a * 8., metal = (fl & 16u) != 0u ? 1. : 0., own = 1., mirrorAmt = 0., pane0 = 0.; vec2 tilt = vec2(0); bool house = (fl & 4u) != 0u;
  if (vT.x > 0u) { vec3 t = vec3(vU, float(vT.x) - 1.); vec4 c = (fl & 1u) != 0u ? textureGrad(uAtl, t, ux, uy) : textureGrad(uRep, t, ux, uy); if (c.a < .4) discard; alb *= lin(c.rgb); }
  if (vT.y > 0u && !house) { vec3 t = vec3(vU, float(vT.y) - 1.); glow *= lin(((fl & 2u) != 0u ? textureGrad(uAtl, t, ux, uy) : textureGrad(uRep, t, ux, uy)).rgb); }
  float fine = length(fwidth(vP)), open = openSky(vP, N), night = 1.;
  // ---- buildings with windows: frames, glass, curtains and rooms instead of flat squares
  if (house) {
    vec2 n = vec2(vT.w & 15u, vT.w >> 4u), g = vU * n, id = floor(g), c = g - id; vec3 lit = lin(textureLod(uRep, vec3((id + .5) / n, float(vT.y) - 1.), 0.).rgb); float on = step(.015, max(lit.r, max(lit.g, lit.b)));
    float det = ux.x * uy.y - ux.y * uy.x; det = abs(det) < 1e-12 ? 1e-12 : det; vec3 Tu = (px * uy.y - py * ux.y) / det, Tv = (py * ux.x - px * uy.x) / det; vec2 cell = clamp(vec2(length(Tu), length(Tv)) / n, .4, 9.), aa = clamp(fwidth(g), .0005, .3);
    float pane = band(c.x, .16, .84, aa.x) * band(c.y, .24, .76, aa.y); vec2 wc = (c - vec2(.16, .24)) / vec2(.68, .52), fr = .045 / (cell * vec2(.68, .52)), wa = aa / vec2(.68, .52); float hs = h12(id + floor(vP.xz * .05) * 3.7 + vec2(vT.y, vT.x));
    float mull = 1. - band(fract(wc.x * (cell.x > 2.2 ? 3. : 2.)) , fr.x, 1. - fr.x, wa.x * 2.) * band(wc.y, fr.y, 1. - fr.y, wa.y); float frame = mull * pane; float glass = pane * (1. - mull);
    alb *= 1. - .25 * band(c.y, .76, .80, aa.y) * band(c.x, .12, .88, aa.x);                                          // the sill's shadow line
    alb = mix(alb, vec3(.018, .02, .022), pane); alb = mix(alb, vec3(.05), frame); rough = mix(rough, .09, glass); pane0 = pane;
#ifndef MIRROR
    vec3 r = vec3(dot(-V, Tu / max(length(Tu), 1e-5)), dot(-V, Tv / max(length(Tv), 1e-5)), max(dot(V, N), .05)); vec3 in_ = room(c, cell, r, hs); float fade = exp(-dist * .012);
    float pull = hs < .34 ? 1. : hs < .62 ? step(wc.x, .5) : 0.; float fold = .62 + .2 * sin(wc.x * cell.x * 34.) * fade; in_ = mix(in_, vec3(fold * (1. - .35 * wc.y)), pull);
    glow = glow * lit * on * glass * in_ * 1.7;
#else
    glow = glow * lit * on * pane * .8;
#endif
  }
  // ---- lit panels (shop fronts, light boxes that were one flat colour)
  if ((fl & 8u) != 0u) { vec2 w = vec2(dot(vP.xz, vec2(-N.z, N.x)), vP.y); float aw = fwidth(w.x) + .004, b = 1.45, x = abs(fract(w.x / b) - .5) * b, bar = smoothstep(b * .5 - .035 - aw, b * .5 - .035, x); vec2 s = floor(vec2(w.x * 2.3, w.y * 2.4)); float goods = step(h12(s + 3.3), .72) * step(.35, w.y) * step(w.y, 2.05); float gh = h12(s * 1.7 + floor(fract(vec2(w.x * 2.3, w.y * 2.4)) * vec2(5., 1.)));
    glow *= mix(.55 + .45 * smoothstep(.2, 2.6, w.y), .22 + .5 * gh, goods * .75 * exp(-dist * .02)); glow *= 1. - .93 * bar; }
  // ---- plain walls: small tiles, poured concrete or stained plaster, chosen by the wall's own paint
  vec2 wall = vec2(dot(vP.xz, normalize(vec2(-N.z, N.x) + 1e-5)), vP.y);
  if (abs(N.y) < .5) {
    if ((fl & 64u) != 0u && pane0 < .5) { float k = h12(floor(vC.rb * 255.) + .5), near = 1. - smoothstep(.006, .03, fine);
      if (k < .42) { vec2 t = wall / vec2(.235, .068); t.x += .5 * mod(floor(t.y), 2.); vec2 i = floor(t), e = abs(fract(t) - .5); float gr = max(smoothstep(.47, .49, e.x), smoothstep(.40, .46, e.y)); alb *= mix(1., (.84 + .3 * h12(i)) * (1. - .55 * gr), near); rough = mix(rough, .5, near * (1. - gr)); }
      else if (k < .72) { vec2 t = wall / vec2(1.82, .91), e = abs(fract(t) - .5) * vec2(1.82, .91); float j = 1. - smoothstep(.0, .012 + fine, min(.91 - e.x, .455 - e.y)); vec2 u = abs(fract(wall / vec2(.607, .455) + .5) - .5) * vec2(.607, .455); float hole = 1. - smoothstep(.014, .02 + fine, length(u)); alb *= (.9 + .2 * h12(floor(t))) * (1. - .45 * max(j, hole) * (1. - smoothstep(.01, .05, fine))); } }
    float st = noise(vec2(wall.x * 2.6, wall.y * .22)) * noise(vec2(wall.x * 9., wall.y * .5 + 4.)); alb *= (.74 + .52 * clouds(wall * .55)) * (1. - .55 * st); alb *= mix(.62, 1., smoothstep(0., .8 + .5 * noise(wall.xx), vP.y));
  }
  // ---- the ground: paving or asphalt, wet, with puddles that mirror the street
#ifndef GLASS
  if (N.y > .7 && vP.y < .5 && vP.y > -.9 && uTrain < .5) {
    vec2 p = vP.xz; open = smoothstep(.12, .88, open + (noise(p * 4.3) + noise(p * 11.) * .5 - .75) * .9 * (1. - abs(open * 2. - 1.))); float wet = open * uRain, sheltered = (1. - open) * .35 * step(roof(p), 9.), road = 1. - smoothstep(.05, .09, vP.y); bool plain = vT.x == 0u;
    float fo = 1. - smoothstep(.003, .014, fine), ft = 1. - smoothstep(.012, .05, fine), fs = 1. - smoothstep(.04, .16, fine); float big = clouds(p * .21), mid = noise(p * 1.7), rag = (noise(p * 6.3) - .5) * fs + (noise(p * 17.) - .5) * .6 * ft + (noise(p * 48.) - .5) * .4 * fo, low = 0.;
    if (plain) { if (road > .5) {
        float g1 = noise(p * 95.), g2 = noise(p * 43. + 9.), g3 = noise(p * 11. + 3.); low = (g1 - .5) * .5 * fo + (g2 - .5) * .5 * ft; alb *= mix(1., .58 + .84 * mix(.5, g1 * .6 + g2 * .4, .85), fo) * mix(1., .80 + .4 * g3, ft) * (.70 + .55 * big);
        vec2 q = p / vec2(5.2, 7.4) + vec2(noise(p * .07) * .6, 0.), c = floor(q); float patch_ = step(h12(c + 2.1), .16), edge = max(abs(q.x - c.x - .5), abs(q.y - c.y - .5)); alb *= mix(1., mix(.72, 1.25, h12(c + 5.)), patch_ * step(edge, .44)); alb *= 1. - .5 * patch_ * smoothstep(.02, .0, abs(edge - .44) - fine * .1) * ft;
        float crack = smoothstep(.03, .0, abs(noise(p * .9 + 3. * noise(p * .5)) - .5)) * step(.60, noise(p * .17)); alb *= 1. - .6 * crack * ft;
        tilt += (vec2(noise(p * 74.), noise(p * 74. + 31.)) - .5) * .20 * fo + (vec2(noise(p * 23.), noise(p * 23. + 17.)) - .5) * .05 * ft; }
      else { vec2 t = p / vec2(.3, .3); vec2 i = floor(t), e = abs(fract(t) - .5); float j = smoothstep(.470, .494, max(e.x, e.y)) * ft; low = (h12(i) - .5) * .5 * ft - j * .8; alb *= mix(1., .80 + .38 * h12(i), ft) * (1. - .55 * j) * (.76 + .42 * big) * mix(1., .86 + .28 * noise(p * 60.), fo); tilt += (vec2(h12(i + 3.), h12(i + 8.)) - .5) * .035 * ft; } }
    float lie = big * .72 + mid * .22 + road * .03 + rag * .055 - low * .05, pud = smoothstep(.515, .60, lie) * smoothstep(.2, .9, wet), soak = smoothstep(.40, .545, lie) * wet; float damp = max(wet, sheltered);
    alb *= mix(1., .55, damp); alb *= 1. - .22 * soak; rough = mix(rough, .38, damp); rough = mix(rough, .20, soak); rough = mix(rough, .035, pud); tilt *= 1. - .92 * pud; alb *= 1. - .30 * pud; alb *= mix(.62, 1., textureLod(uContact, (p - vec2(${f(G.x)}, ${f(G.z)})) / vec2(${f(G.w * G.cell)}, ${f(G.h * G.cell)}), 0.).r);
#ifndef MIRROR
    { float rf = wet * smoothstep(15., 5., dist) * (1. - smoothstep(.004, .016, fine)); if (rf > .01) tilt += rings(p, uTime) * (.02 + .09 * pud) * rf; }
#endif
    own = mix(1., textureLod(uContact, (p - vec2(${f(G.x)}, ${f(G.z)})) / vec2(${f(G.w * G.cell)}, ${f(G.h * G.cell)}), 0.).r, .8); mirrorAmt = max(damp, .12); N = normalize(vec3(-tilt.x, 1., -tilt.y));
  } else
#endif
  { float wet = open * uRain; alb *= mix(1., .72, wet); rough = mix(rough, min(rough, .42), wet * (N.y > .3 ? 1. : .75)); if (!house && dist < 40.) { vec2 b = wall * 46.; vec3 T = normalize(vec3(-N.z, 0, N.x) + 1e-5); N = normalize(N + (T * (noise(b) - .5) + vec3(0, 1, 0) * (noise(b + 19.) - .5)) * .10 * (1. - smoothstep(.003, .015, fine))); } }
  // ---- light
  vec3 D, S, a0; vec4 a1; vec3 t0 = spot(vP + normalize(vN) * .6 * sign(dot(normalize(vN), N))); a0 = textureLod(uPr0, t0, 0.).rgb; a1 = textureLod(uPr1, t0, 0.); a1.xyz = a1.xyz * 2. - 1.;
  lamps(vP, N, V, rough, false, D, S); float nv = clamp(dot(N, V), .02, 1.); vec3 f0 = mix(vec3(.04), alb, metal); float fr = pow(1. - nv, 5.); vec3 F = f0 + (max(vec3(1. - rough), f0) - f0) * fr;
  float body = distance(vP, uCap[0].xyz) < 2.5 ? bodyNear(vP, N) : 1.; vec3 amb = around(a0, a1.xyz, N, 1.) * own * body;
  vec3 col = alb * (1. - metal) * (D / PI + amb) + S * F * (mirrorAmt > 0. ? 1. : .8); vec3 R = reflect(-V, N); vec3 ra = around(a0, a1.xyz, R, 1.7) * own;
#ifndef MIRROR
  if (mirrorAmt > 0.) {
    vec2 uv = gl_FragCoord.xy / uRes, k = vec2(dot(tilt, uRight.xz), dot(tilt, normalize(uFwd.xz))) * .55; float sp = max(rough * rough * .55, 2.6 / uRes.y), lod = log2(max(sp * max(nv, .12) * uRes.y * .5, 1.)); vec3 m = vec3(0); float sum = 0.;
    for (int i = 0; i < 5; i++) { float z = (float(i) - 2.) * .5, g = exp(-z * z * 1.6); vec3 c = textureLod(uMirror, clamp(uv + k + vec2(0, z * sp), .002, .998), lod).rgb; m += c * c * 4. * g; sum += g; }
    float Fw = .02 + .98 * fr; col += m / sum * mix(Fw * .62, Fw, smoothstep(.2, .05, rough)) * mirrorAmt;
  } else
#endif
  col += ra * F;
#ifdef GLASS
  float op = vE.a; vec3 c = alb * (D / PI + amb) * op + (S * .04 + ra * (.04 + .9 * fr)); float al = clamp(op + fr * .7, 0., 1.); o = finish(c / max(al, .05), dist, vP.y); o.a = al;
#else
#ifdef MIRROR
  col += glow * gain;
#else
  col += glow * min(gain, 1.15 / uExpo);
#endif
  o = finish(col, dist, vP.y);
#endif
}`;
  const skyV = `layout(location = 0) in vec2 aQ; uniform vec2 uTan; out vec3 vD; void main() { vD = uFwd + uRight * aQ.x * uTan.x + uUp * aQ.y * uTan.y; gl_Position = vec4(aQ, 1, 1); }`;
  const skyF = `in vec3 vD; out vec4 o;
void main() { vec3 d = normalize(vD); float e = d.y, a = atan(d.z, d.x) / (2. * PI); vec3 c = mix(vec3(.052, .046, .043), vec3(.010, .014, .020), smoothstep(-.05, .5, e)); float cl = clouds(d.xz / (max(e, 0.) + .22) * 1.3 + uTime * .004); c *= .6 + .9 * cl;
  for (int k = 0; k < 3; k++) { float kf = float(k), w = 150. - kf * 38., x = a * w + kf * 3.3, i = floor(x), fx = x - i, h = (.035 + .15 * pow(h12(vec2(i, kf + 2.)), 2.2)) * (1. - .22 * kf) * step(.08, h12(vec2(i, kf + 9.)));
    if (e < h && fx > .03) { vec2 g = vec2(fx * (5. + 3. * h12(vec2(i, 5.))), (h - e) * 190.), id = floor(g), q = abs(fract(g) - .5); float on = step(h12(id + i * 7.3 + kf), .13) * step(q.x, .3) * step(q.y, .26) * step(.8, g.y); vec3 wc = mix(vec3(1., .72, .42), vec3(.7, .9, 1.), step(.6, h12(id + i))); float red = smoothstep(.02, .0, length(vec2((fx - .5) * .6, (e - h + .002) * 40.))) * step(.75, h12(vec2(i, 77.))) * step(.5, fract(uTime * .45 + h12(vec2(i, 3.)))); c = mix(vec3(.013, .015, .018), c, .25 + .2 * (2. - kf)) + wc * on * .09 * (.5 + .5 * kf) + vec3(.5, .02, .01) * red; } }
#ifdef MIRROR
  o = vec4(sqrt(c * .25), 1);
#else
  o = vec4(pow(tone(c * uExpo), vec3(1. / 2.2)) + (h12(gl_FragCoord.xy) - .5) / 255., 1);
#endif
}`;
  const litAir = `vec3 airLight(vec3 p) { vec3 c = textureLod(uPr0, spot(p), 0.).rgb * .9; ivec2 g = ivec2(floor((p.xz - vec2(${f(CX0)}, ${f(CZ0)})) / ${f(CS)})); int sl = p.y < 3.2 ? 0 : p.y < 8.5 ? 1 : 2;
  if (g.x >= 0 && g.y >= 0 && g.x < ${CW} && g.y < ${CH}) for (int i = 0; i < 7; i++) { int id = int(texelFetch(uGrid, ivec2(g.x * ${LN} + i, g.y + ${CH} * sl), 0).r); if (id == 0) break; id--; vec4 a = texelFetch(uLamps, ivec2(0, id), 0), b = texelFetch(uLamps, ivec2(1, id), 0); vec3 v = p - a.xyz; float d = length(v); if (d >= a.w || d < .25) continue; v /= d; float e = fall(d, a.w); if (b.w > .5) e *= .12 + .88 * pow(clamp((-v.y + .05) / .65, 0., 1.), 1.5); if (e * max(b.r, max(b.g, b.b)) < .002) continue; float into = .35 + 1.3 * pow(max(dot(v, normalize(uCam - p)), 0.), 3.); c += b.rgb * e * into * seen(id, v, d, a.w) * .16; }
  for (int i = 0; i < uMoves; i++) { vec3 v = uMove[i * 2].xyz - p; float d = length(v); if (d < uMove[i * 2].w) c += uMove[i * 2 + 1].rgb * fall(d, uMove[i * 2].w) * .1; } return c; }`;
  const rainV = `layout(location = 0) in vec2 aQ; uniform mat4 uVP; uniform vec2 uWind; uniform float uPix; out vec3 vL; out vec2 vQ; ${litAir}
void main() { float i = float(gl_InstanceID); vec3 h = vec3(h12(vec2(i, 1.3)), h12(vec2(i * 1.1, 7.7)), h12(vec2(i * .7, 3.1))), box = vec3(20., 12., 20.), vel = vec3(uWind.x + h.x * .5, -8.2 - 1.8 * h.y, uWind.y + h.z * .5);
  vec3 mid = uCam + uFwd * 6.; vec3 p = mod(h * box + vel * uTime - mid, box) - box * .5 + mid; vec3 to = p - uCam; float d = length(to); vQ = aQ; vL = vec3(0); gl_Position = vec4(2, 2, 2, 1);
  if (d < .5 || dot(to, uFwd) < .2 || roof(p.xz) > p.y) return; vec3 dir = normalize(vel), side = normalize(cross(dir, to)); float w = max(.0011, uPix * d * .8), l = .16 + .12 * h.x; vL = airLight(p) * (.0011 / w) * smoothstep(.5, 1.6, d) * (1. - smoothstep(7., 10., abs(to.x) + abs(to.z) - 3.)) * 2.4; p += side * w * aQ.x - dir * l * aQ.y; gl_Position = uVP * vec4(p, 1); }`;
  const rainF = `in vec3 vL; in vec2 vQ; out vec4 o; void main() { float a = (1. - vQ.x * vQ.x) * sin(vQ.y * PI); o = vec4(vL * uExpo * a, 0); }`;
  const splashV = `layout(location = 0) in vec2 aQ; uniform mat4 uVP; out vec3 vL; out vec3 vQ; ${litAir}
void main() { float i = float(gl_InstanceID); vec3 h = vec3(h12(vec2(i, 2.3)), h12(vec2(i * 1.3, 5.7)), h12(vec2(i * .9, 8.1))); float T = uTime * (3.2 + h.z) + h.z * 11., n = floor(T), ph = T - n; vec2 box = vec2(15.), mid = uCam.xz + normalize(uFwd.xz) * 5.; vec2 p = mod(vec2(h12(vec2(i, n * .37)), h12(vec2(i * 1.7, n * .71))) * box - mid, box) - box * .5 + mid; vL = vec3(0); gl_Position = vec4(2, 2, 2, 1);
  float y = roof(p), g = ground(p); if (y > 3.) return; if (g > -5. && y < g + .12) y = g; vec3 P = vec3(p.x, y + .004, p.y), to = P - uCam; float d = length(to); if (d < .8) return; float s = (.018 + .03 * ph) * (.7 + .8 * h.x); vL = airLight(P + vec3(0, .3, 0)) * 1.1 * (1. - ph) * smoothstep(9., 5., d); vQ = vec3(aQ, ph);
  P += uRight * aQ.x * s + vec3(0, 1, 0) * (aQ.y * .5 + .5) * s * 1.25; gl_Position = uVP * vec4(P, 1); }`;
  const splashF = `in vec3 vL; in vec3 vQ; out vec4 o; void main() { vec2 q = vQ.xy; float y = q.y * .5 + .5, rim = abs(abs(q.x) - (.35 + .55 * y * vQ.z)); float a = smoothstep(.22, 0., rim) * (1. - y) + smoothstep(.16, 0., length(vec2(q.x, y - .25 - .5 * vQ.z))) * (1. - vQ.z); o = vec4(vL * uExpo * a, 0); }`;
  const manV = `layout(location = 0) in vec3 aP; layout(location = 1) in vec3 aN; layout(location = 2) in vec4 aC; layout(location = 3) in uvec4 aB; layout(location = 4) in vec4 aW; layout(location = 5) in vec4 aX; uniform mat4 uVP; uniform vec4 uBone[${BONES * 3}]; out vec3 vP, vN, vR, vT; out vec4 vC, vX;
void main() { vec4 a = vec4(0), b = vec4(0), c = vec4(0); for (int i = 0; i < 4; i++) { int k = int(aB[i]) * 3; a += uBone[k] * aW[i]; b += uBone[k + 1] * aW[i]; c += uBone[k + 2] * aW[i]; } vec4 p = vec4(aP, 1); vP = vec3(dot(a, p), dot(b, p), dot(c, p)); vN = vec3(dot(a.xyz, aN), dot(b.xyz, aN), dot(c.xyz, aN)); vT = vec3(a.y, b.y, c.y); vR = aP; vC = aC; vX = aX; gl_Position = uVP * vec4(vP, 1); }`;
  const manF = `in vec3 vP, vN, vR, vT; in vec4 vC, vX; uniform float uMe, uFade; out vec4 o;   // vC: paint, how rough; vX: baked shade, soft edge, wetness, what it is made of
float hangs(float a, float y, float hang) { return noise(vec2(a * 3.1 + 5., y * 1.1)) * (.25 + .9 * hang) + noise(vec2(a * 7. + y * 2., y * 4.)) * .22; }
float creases(float a, float y) { return noise(vec2(y * 13., a * 4.)) * .8; }
float keep(float n, float k) { return 1. - smoothstep(.2, .55, n * k); }   // k: how far one dot of the screen reaches round the head
float strands(float a, float y, float k) { float w = a + .05 * noise(vec2(a * 5., y * 6.)); return mix(.5, noise(vec2(w * 9., y * 1.6)), keep(9., k)) * .5 + mix(.5, noise(vec2(w * 26., y * 2.2)), keep(26., k)) * .32 + mix(.5, noise(vec2(w * 74., y * 3.2)), keep(74., k)) * .18; }
float satin(float a, float y) { return noise(vec2(a * 3. + 2., y * 1.3)) + .30 * noise(vec2(a * 7.5, y * 3.)); }
void main() {
#ifdef MIRROR
  if (vP.y < uPlane + .012) discard;
#else
  if (uFade < 1. && h12(gl_FragCoord.xy) > uFade) discard;
#endif
  vec3 N = normalize(vN), V = uCam - vP; float dist = length(V); V /= dist; if (!gl_FrontFacing) N = -N; vec3 alb = lin(vC.rgb); float rough = vC.a, wet = vX.z * uRain, kind = floor(vX.w * 8. + .5), fuzz = vX.y, ao = vX.x, sheen = 0.; vec3 up = vT / max(length(vT), 1e-5); float az = atan(vR.x, -vR.z), px = length(fwidth(vR));
#ifndef MIRROR
  float fine = 1. - smoothstep(.0012, .006, px), mid = 1. - smoothstep(.01, .05, px);
  vec3 side = normalize(cross(up, N) + 1e-5); float ra = max(length(vR.xz), .03);   // along the cloth, level with the ground
  if (kind == 1. || kind == 2. || kind == 3.) {   // wool, cotton, trousers: folds that hang, a weave up close
    float hang = kind == 1. ? smoothstep(1.25, .7, vR.y) : .5, neck = smoothstep(1.50, 1.30, vR.y), arm = smoothstep(.2, .3, abs(vR.x)) * step(1., vR.y), e = .03; float gx = (hangs(az + e, vR.y, hang) - hangs(az - e, vR.y, hang)) / (2. * e * ra), gy = (creases(az, vR.y + .01) - creases(az, vR.y - .01)) / .02;
    N = normalize(N - (side * gx * (1. - arm) * neck * (kind == 1. ? .030 : .014) + up * gy * arm * .016) * mid); float w = noise(vR.xy * 900.) + noise(vR.zy * 900.); alb *= 1. + (w - 1.) * .30 * fine; N = normalize(N + (vec3(noise(vR.xy * 620.), noise(vR.yz * 620.), noise(vR.zx * 620.)) - .5) * .30 * fine);
    if (kind == 1.) { float back = step(vR.z, -.02), seam = smoothstep(.0035 + px, .001, abs(vR.x)) * back * step(vR.y, 1.5); alb *= 1. - .45 * seam * mid; float yoke = smoothstep(.003 + px, .001, abs(vR.y - 1.385 + .02 * cos(vR.x * 9.))) * back; alb *= 1. - .3 * yoke * mid; float drop = step(.93, h12(floor(vR.xy * 210.) + floor(vR.zz * 210.))) * smoothstep(.1, .9, up.y * N.y + .35) * fine; sheen += drop * .5; }
  } else if (kind == 5.) { float k = px / ra, s0 = strands(az, vR.y, k), e = max(.008, k * .5); alb *= .62 + .74 * s0; N = normalize(N - side * (strands(az + e, vR.y, k) - strands(az - e, vR.y, k)) / (2. * e * ra) * .0042 * mid); }
  else if (kind == 6.) { float e = .03, k = smoothstep(1.3, .75, vR.y); N = normalize(N - side * (satin(az + e, vR.y) - satin(az - e, vR.y)) / (2. * e * ra) * (.006 + .026 * k) * mid - up * (satin(az, vR.y + .02) - satin(az, vR.y - .02)) / .04 * .022 * (1. - .6 * k) * mid); }
  else if (kind == 0.) { float s = noise(vR.xy * 260.) + noise(vR.zy * 260.); N = normalize(N + (s - 1.) * .05 * fine * up); }
#endif
  alb *= 1. - (kind == 0. ? .05 : .32) * wet; rough = mix(rough, min(rough, kind == 1. ? .74 : kind == 3. || kind == 2. ? .62 : kind == 6. ? .44 : .34), wet);
  vec3 D, S; vec3 t0 = spot(vP + N * .25), a0 = textureLod(uPr0, t0, 0.).rgb; vec4 a1 = textureLod(uPr1, t0, 0.); a1.xyz = a1.xyz * 2. - 1.; lamps(vP, N, V, rough, uMe > .5, D, S); float nv = clamp(dot(N, V), .03, 1.), fr = pow(1. - nv, 5.); vec3 am = around(a0, a1.xyz, N, 1.), ar = around(a0, a1.xyz, reflect(-V, N), 1.5), tint = vec3(1);
  float glossy = kind == 6. ? .13 : .04, edge = (1. - rough) * (kind == 1. ? .5 : kind == 6. ? .5 : 1.);
  if (kind == 5.) { vec3 T = normalize(up + N * .15), R = reflect(-V, N); float th = dot(T, normalize(V + vec3(0, 1, 0))); S = S * .55 + D * .05 * pow(max(1. - th * th, 0.), 14.); tint = mix(vec3(1), alb * 5., .5); edge *= .5; }
  if (kind == 6.) { tint = mix(vec3(1), normalize(alb + .01) * 1.5, .9); }
  if (kind == 0.) D = D * .88 + dot(D, vec3(.333)) * vec3(.16, .05, .03);
  vec3 col = alb * (D * mix(.5, 1., ao) / PI + am * ao) + (S * (glossy + .9 * fr * edge) + ar * (glossy + .55 * fr * edge)) * tint * ao + S * sheen * .25; col += fuzz * alb * pow(1. - nv, 3.) * (am + D * .12) * 1.6 * ao; o = finish(col, dist, vP.y); }`;
  const v = (d, vs, fs) => { const i = head.indexOf('\n') + 1, t = head.slice(0, i) + d + '\n' + head.slice(i); return [t + vs, t + screen + fs]; }, M = '#define MIRROR\n#define MATT';
  return { city: v('', cityV, cityF), cityM: v(M, cityV, cityF), glass: v('#define GLASS', cityV, cityF), sky: v('', skyV, skyF), skyM: v(M, skyV, skyF), rain: v('', rainV, rainF), splash: v('', splashV, splashF), man: v('', manV, manF), manM: v(M, manV, manF) };
}
