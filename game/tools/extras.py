"""What the game adds to the film's map: small buildings in the empty lots, shop signs, drinks machines, lanterns, lamps, poles and cables.
The film's own map is not changed: this is laid over it when the game's files are made. Nothing here comes from anywhere else;
the letters and pictures are drawn by signs.cjs. Everything is built in "wall" measures: a = along the wall, y = up, d = out into the street."""
import os, math
import numpy as np
from PIL import Image
import bake_common as bc
from bake_common import lin, hexc
HERE = os.path.dirname(os.path.abspath(__file__)); Y = np.array([0., 1, 0]); SEED = 20
BASE = .14                        # how high the pavements are
class Frame:
    def __init__(s, o, n): s.o = np.array(o, 'f8'); n = np.array([n[0], 0, n[-1]], 'f8'); s.n = n / np.linalg.norm(n); s.r = np.cross(Y, s.n)
    def at(s, a, y, d): return s.o + a * s.r + y * Y + d * s.n
    def to(s, a=0, y=0, d=0): return Frame(s.at(a, y, d), s.n)
    def side(s, a, q): return Frame(s.at(a, 0, 0), s.r * q)     # the wall round the corner, to the right (1) or left (-1)
    def back(s, d): return Frame(s.at(0, 0, d), -s.n)
def spot(K, kind, p): K.W.spots.append([kind, *[round(float(x), 1) for x in p]])      # where a sound comes from
class Kit:
    def __init__(s, W, old=None): s.W = W; s.P, s.N, s.U, s.M, s.O, s.I = [], [], [], [], [], []; s.nv = 0; s.no = len(W.meta['objs']); s.mats, s.tex, s.lamps = (old.mats, old.tex, old.lamps) if old else ({}, {}, []); s.names = []; s.thing()
    def image(s, n):
        if n not in s.tex: im = np.asarray(Image.open(f'{HERE}/signs/{n}.webp').convert('RGBA'), 'f4') / 255; s.tex[n] = len(s.W.img); s.W.img.append(im); s.W.meta['tex'].append(dict(w=im.shape[1], h=im.shape[0], game=n))
        return s.tex[n]
    def ratio(s, n): im = s.W.img[s.image(n)]; return im.shape[1] / im.shape[0]
    def mean(s, n): return tuple(float(x) for x in s.W.img[s.image(n)][..., :3].mean((0, 1)))
    def mat(s, paint=(.5, .5, .5), rough=.8, metal=0, map=None, emap=None, glow=(1, 1, 1), gain=0, tiles=False, two=False, air=False, grid=None):
        k = (tuple(round(float(x), 3) for x in paint), rough, metal, map, emap, tuple(glow), gain, tiles, two, air, grid)
        if k not in s.mats: s.mats[k] = len(s.W.meta['mats']); s.W.meta['mats'].append(dict(type='game', name='', c='#ffffff', map=-1 if map is None else s.image(map), e='#000000', ei=0, emap=-1 if emap is None else s.image(emap), r=rough, k=metal, tr=False, op=1, at=0, side=2 if two else 0, dw=True, add=False, facade=[grid, grid] if grid else None, flat=False, vc=False, own=dict(paint=k[0], rough=rough, metal=metal, glow=tuple(glow) if gain else (0, 0, 0), gain=gain, air=air, tiles=tiles)))
        return s.mats[k]
    def thing(s): s.names.append(['game', '']); s.no += 1
    def quad3(s, p, u, v, m, uv=(0, 0, 1, 1), n=None):
        p, u, v = (np.asarray(x, 'f8') for x in (p, u, v)); n = np.cross(u, v) if n is None else n; n = n / max(np.linalg.norm(n), 1e-9); s.P += [p, p + u, p + u + v, p + v]; s.N += [n] * 4; s.U += [(uv[0], uv[1]), (uv[2], uv[1]), (uv[2], uv[3]), (uv[0], uv[3])]; s.M += [m] * 4; s.O += [s.no - 1] * 4; i = s.nv; s.I += [(i, i + 1, i + 2), (i, i + 2, i + 3)]; s.nv += 4
    def quad(s, F, p, u, v, m, uv=(0, 0, 1, 1)): g = lambda q: q[0] * F.r + q[1] * Y + q[2] * F.n; s.quad3(F.at(*p), g(u), g(v), m, uv)
    def box(s, F, lo, hi, m, skip='', front=None):
        (a0, y0, d0), (a1, y1, d1) = lo, hi; w, h, t = a1 - a0, y1 - y0, d1 - d0
        for k, p, u, v in (('f', (a0, y0, d1), (w, 0, 0), (0, h, 0)), ('b', (a1, y0, d0), (-w, 0, 0), (0, h, 0)), ('r', (a1, y0, d1), (0, 0, -t), (0, h, 0)), ('l', (a0, y0, d0), (0, 0, t), (0, h, 0)), ('t', (a0, y1, d1), (w, 0, 0), (0, 0, -t)), ('u', (a0, y0, d0), (w, 0, 0), (0, 0, t))):
            if k not in skip: s.quad(F, p, u, v, front if k == 'f' and front is not None else m)
    def tube(s, a, b, r, m, sides=6, r2=None, cap=True, rep=1, uvs=False):
        a, b = np.asarray(a, 'f8'), np.asarray(b, 'f8'); r2 = r if r2 is None else r2; ax = (b - a) / np.linalg.norm(b - a); e = np.cross(ax, [0, 1, 0] if abs(ax[1]) < .9 else [1, 0, 0]); e /= np.linalg.norm(e); g = np.cross(ax, e); t = np.linspace(0, 2 * math.pi, sides + 1); c = np.cos(t)[:, None] * e + np.sin(t)[:, None] * g; i = s.nv
        s.P += list(a + c * r) + list(b + c * r2); s.N += list(c) * 2; s.U += [(rep * k / sides, q) for q in (0, 1) for k in range(sides + 1)]; n = 2 * (sides + 1); s.M += [m] * n; s.O += [s.no - 1] * n
        for k in range(sides): s.I += [(i + k, i + k + 1, i + k + sides + 2), (i + k, i + k + sides + 2, i + k + sides + 1)]
        s.nv += n
        if cap:
            for o, rr, sg in ((a, r, -1), (b, r2, 1)):
                j = s.nv; s.P += list(o + c[:-1] * rr); s.N += [ax * sg] * sides; s.U += [(0, 0)] * sides; s.M += [m] * sides; s.O += [s.no - 1] * sides; s.I += [(j, j + k, j + k + 1) if sg > 0 else (j, j + k + 1, j + k) for k in range(1, sides - 1)]; s.nv += sides
    def lamp(s, p, col, power, reach, down=0): s.lamps.append([*[round(float(x), 3) for x in p], reach, *[float(x) * power for x in lin(hexc(col))], down])
    def cable(s, a, b, sag, r=.014, parts=9):
        m = s.mat((.035, .037, .04), .7, air=True); a, b = np.asarray(a, 'f8'), np.asarray(b, 'f8'); t = np.linspace(0, 1, parts + 1); q = a + (b - a) * t[:, None] - Y * (sag * 4 * t * (1 - t))[:, None]
        for i in range(parts): s.tube(q[i], q[i + 1], r, m, 3, cap=False)
    def done(s):
        W = s.W; n0 = len(W.P); W.P = np.concatenate([W.P, np.array(s.P, 'f4')]); W.N = np.concatenate([W.N, np.array(s.N, 'f4')]); W.U = np.concatenate([W.U, np.array(s.U, 'f4')]); W.M = np.concatenate([W.M, np.array(s.M, 'i4')]); W.O = np.concatenate([W.O, np.array(s.O, 'i4')]); W.I = np.concatenate([W.I, np.array(s.I, 'i4') + n0]); W.meta['objs'] += s.names; W.derive(); W.extra_lights = s.lamps

PAINT = np.array([(.62, .58, .50), (.56, .54, .51), (.47, .37, .29), (.41, .29, .23), (.67, .64, .59), (.36, .37, .39), (.51, .51, .47), (.38, .42, .42), (.59, .51, .41), (.33, .30, .28), (.56, .47, .44), (.44, .46, .43)])
DARK, IRON, WOOD = (.07, .07, .075), (.22, .23, .24), (.17, .11, .075)
TALL = {'bars': ['t-izakaya', 't-snack', 't-yakitori', 't-sake', 't-kissa', 't-mahjong', 't-udon', 't-go'], 'shops': ['t-ramen', 't-kissa', 't-mahjong', 't-pawn', 't-books', 't-drug', 't-curry', 't-dentist', 't-print', 't-camera', 't-go', 't-udon', 't-izakaya'], 'homes': ['t-dentist', 't-print', 't-inn', 't-parking', 't-books', 't-drug', 't-pawn', 't-go']}
class Dresser:
    def __init__(s, K, seed): s.K = K; s.g = np.random.default_rng(seed); s.used = {}; s.lit = 0
    def pick(s, L, p=None): return L[int(s.g.choice(len(L), p=None if p is None else np.array(p) / np.sum(p)))]
    def fresh(s, names, at, gap=34):       # the same sign never shows twice in one view
        n = sorted(names, key=lambda q: (min([np.hypot(*(np.array(at)[[0, 2]] - b[[0, 2]])) for b in s.used.get(q, [])] or [999]) < gap, s.g.random()))[0]; s.used.setdefault(n, []).append(np.array(at)); return n
    def lamp(s, F, a, y, d, col, power, reach, down=0): s.K.lamp(F.at(a, y, d), col, power, reach, down)
    # ---- signs
    def tall(s, F, a, y0, name, H, lit=True, off=.16):
        K = s.K; K.thing(); w = H * K.ratio(name); t = .11; m = K.mat((.03,) * 3, .35, emap=name, gain=1.5) if lit else K.mat((.8,) * 3, .5, map=name); c = K.mean(name); edge = K.mat((.03,) * 3, .4, glow=c, gain=1.1) if lit else K.mat(c, .5); dk = K.mat(DARK, .5); d1 = off + w
        K.quad3(F.at(a + t, y0, d1), -F.n * w, Y * H, m); K.quad3(F.at(a - t, y0, off), F.n * w, Y * H, m); K.quad3(F.at(a - t, y0, d1), F.r * 2 * t, Y * H, edge); K.box(F, (a - t, y0 - .03, off), (a + t, y0, d1 + .01), dk); K.box(F, (a - t, y0 + H, off), (a + t, y0 + H + .03, d1 + .01), dk); K.box(F, (a - t, y0, off - .02), (a + t, y0 + H, off), dk)
        for y in (y0 + .25, y0 + H - .3): K.box(F, (a - .03, y, 0), (a + .03, y + .06, off), dk, 'b')
        return d1
    def wide(s, F, a, y0, name, w, lit=True, d=.05):
        K = s.K; h = w / K.ratio(name); K.box(F, (a - w / 2, y0, 0), (a + w / 2, y0 + h, d + .10), K.mat(DARK, .5), 'b', K.mat((.03,) * 3, .35, emap=name, gain=1.45) if lit else K.mat((.8,) * 3, .55, map=name)); return h
    def stand(s, F, a, d, name, turn=0):      # a small lit box on the pavement
        K = s.K; K.thing(); q = Frame(F.at(a, 0, d), F.n * math.cos(turn) + F.r * math.sin(turn)); h = .95; w = h * K.ratio(name) * 1.12; m = K.mat((.03,) * 3, .35, emap=name, gain=1.5); dk = K.mat(DARK, .5); K.box(q, (-w / 2 - .02, 0, -.13), (w / 2 + .02, .14, .13), dk); K.box(q, (-w / 2, .14, -.10), (w / 2, .14 + h, .10), dk, 'fb'); K.quad(q, (-w / 2, .14, .10), (w, 0, 0), (0, h, 0), m); K.quad(q.back(0), (-w / 2, .14, .10), (w, 0, 0), (0, h, 0), m)
    # ---- things along a wall
    def frame(s, F, a, w, h, d=.10, t=.07, col=DARK): K = s.K; m = K.mat(col, .6); K.box(F, (a - w / 2 - t, 0, 0), (a - w / 2, h + t, d), m, 'bu'); K.box(F, (a + w / 2, 0, 0), (a + w / 2 + t, h + t, d), m, 'bu'); K.box(F, (a - w / 2, h, 0), (a + w / 2, h + t, d), m, 'b')
    def lantern(s, F, a, y, d, name): K = s.K; m = K.mat((.05, .02, .02), .8, emap=name, gain=1.25); dk = K.mat((.03, .03, .03), .6); p = F.at(a, y, d); K.tube(p, p + Y * .07, .09, m, 10, .15, False, 1); K.tube(p + Y * .07, p + Y * .36, .15, m, 10, .15, False, 1); K.tube(p + Y * .36, p + Y * .43, .15, m, 10, .09, False, 1); K.tube(p - Y * .04, p, .095, dk, 8); K.tube(p + Y * .43, p + Y * .47, .095, dk, 8)
    def machine(s, F, a, name):
        K = s.K; K.thing(); spot(K, 'machine', F.at(a, 1.1, .8)); w, h, D = .99, 1.83, .70; w = h * K.ratio(name); side = K.mat(K.mean(name), .4); K.box(F, (a - w / 2, .05, .04), (a + w / 2, .05 + h, D), side, 'b', K.mat((.9,) * 3, .25, map=name, emap=name + '-e', gain=2.3)); K.box(F, (a - w / 2 + .05, 0, .08), (a + w / 2 - .05, .05, D - .05), K.mat(DARK), 'bt'); s.lamp(F, a, 1.45, D + .42, '#e8f4ff', 4.6, 7.5); return w
    def machines(s, F, a, n, at=None):
        L = [str(x) for x in s.g.permutation(['v-red', 'v-white', 'v-blue'])][:n]; w = 1.83 * s.K.ratio(L[0]) + .05
        for i, q in enumerate(L): s.machine(F, a + (i - (n - 1) / 2) * w, q)
        if s.g.random() < .7: K = s.K; x = a + n * w / 2 + .26; K.box(F, (x - .2, 0, .15), (x + .2, .95, .55), K.mat((.25, .33, .42), .5), 'b'); K.box(F, (x - .12, .68, .55), (x + .12, .84, .56), K.mat((.02,) * 3), 'b')
    def crates(s, F, a, d):
        K = s.K; K.thing(); m = K.mat((.85,) * 3, .6, map='crate')
        for i in range(int(s.g.integers(1, 5))): q = Frame(F.at(a + s.g.normal(0, .02), i * .305, d), F.n + F.r * s.g.normal(0, .06)); K.box(q, (-.22, 0, -.18), (.22, .30, .18), m, 'u')
    def bike(s, F, a, d=.32, lean=.16):
        K = s.K; K.thing(); col = s.pick([(.55, .56, .57), (.16, .22, .34), (.42, .10, .09), (.14, .15, .15), (.62, .58, .46)]); m, blk, ch = K.mat(col, .35, 1 if sum(col) > 1.5 else 0), K.mat((.03,) * 3, .8), K.mat((.5, .5, .52), .3, 1); q = -1 if s.g.random() < .5 else 1; P = lambda x, y, z=0: F.at(a + q * x, y, d - lean * y + z)
        for cx in (-.52, .52):
            t = np.linspace(0, 2 * math.pi, 15); pts = [P(cx + .32 * math.cos(u), .335 + .32 * math.sin(u)) for u in t]
            for i in range(14): K.tube(pts[i], pts[i + 1], .016, blk, 4, cap=False)
            for u in np.linspace(0, math.pi, 5)[:-1]: K.tube(P(cx + .31 * math.cos(u), .335 + .31 * math.sin(u)), P(cx - .31 * math.cos(u), .335 - .31 * math.sin(u)), .0025, ch, 3, cap=False)
        for p, r in ((((.40, .80), (-.16, .36)), .017), (((.38, .62), (-.15, .30)), .014), (((-.10, .28), (-.22, .82)), .014), (((-.12, .30), (-.52, .335)), .010), (((-.20, .66), (-.52, .335)), .008), (((.37, .92), (.52, .335)), .013), (((.37, .90), (.34, 1.0)), .012)): K.tube(P(*p[0]), P(*p[1]), r, m, 5)
        K.tube(P(.34, 1.0, -.27), P(.34, 1.0, .27), .011, ch, 5); K.tube(P(.28, 1.0, .27), P(.36, 1.0, .27), .016, blk, 5); K.tube(P(.28, 1.0, -.27), P(.36, 1.0, -.27), .016, blk, 5); K.tube(P(-.34, .86), P(-.10, .87), .055, blk, 6, .03); K.box(Frame(P(.60, .76), F.n), (-.16, 0, -.15), (.16, .22, .15), K.mat((.34, .34, .35), .5), 't')
    def plants(s, F, a, d, n=3):
        K = s.K; K.thing(); gr = [K.mat(c, .8) for c in ((.10, .18, .09), (.13, .22, .10), (.08, .15, .10))]
        for i in range(n):
            x = a + (i - (n - 1) / 2) * .34; r = s.g.uniform(.10, .15); p = F.at(x, 0, d); K.tube(p, p + Y * r * 1.6, r * .8, K.mat(s.pick([(.34, .18, .12), (.30, .30, .29), (.20, .24, .30)]), .8), 8, r); h = s.g.uniform(.25, .75)
            for j in range(11): an = s.g.uniform(0, 6.28); o = np.array([math.cos(an), 0, math.sin(an)]); u = o * s.g.uniform(.12, .30) + Y * h * s.g.uniform(.5, 1.1); v = np.cross(Y, o) * s.g.uniform(.03, .07); K.quad3(p + Y * r * 1.5 - v, v * 2, u, K.mat(s.pick([(.10, .18, .09), (.13, .22, .10), (.08, .15, .10)]), .8, two=True))
    def ac(s, F, a, y): K = s.K; K.box(F, (a - .39, y, .06), (a + .39, y + .54, .36), K.mat((.60, .59, .54), .6), 'b', K.mat((.85,) * 3, .6, map='ac')); K.box(F, (a - .33, y - .05, 0), (a - .28, y, .38), K.mat(IRON), 'b'); K.box(F, (a + .28, y - .05, 0), (a + .33, y, .38), K.mat(IRON), 'b')
    def pipe(s, F, a, y0, y1, r=.045, col=(.30, .31, .31)): K = s.K; m = K.mat(col, .5); K.tube(F.at(a, y0, r + .03), F.at(a, y1, r + .03), r, m, 7, cap=False); [K.box(F, (a - r - .02, y, 0), (a + r + .02, y + .04, r * 2 + .05), m, 'b') for y in np.arange(y0 + .7, y1, 2.2)]
    def meter(s, F, a, y=1.35): K = s.K; K.box(F, (a - .11, y, 0), (a + .11, y + .32, .14), K.mat((.50, .51, .48), .5), 'b'); K.tube(F.at(a, y + .16, .14), F.at(a, y + .16, .17), .075, K.mat((.75, .76, .72), .3), 10); K.tube(F.at(a, 0, .05), F.at(a, y, .05), .018, K.mat(IRON), 5, cap=False)
    def posters(s, F, a, n):
        for i in range(n): q = s.pick(['p-sea', 'p-jazz', 'p-rakugo', 'p-rent', 'p-cat']); x = a + (i - (n - 1) / 2) * .58; s.K.box(F, (x - .25, 1.12, 0), (x + .25, 1.12 + .5 / s.K.ratio(q), .006), s.K.mat((.5,) * 3), 'bltru', s.K.mat((.9,) * 3, .6, map=q))
    def bulb(s, F, a, y=2.32, col='#ffd9a8', power=3.0, reach=6): K = s.K; K.box(F, (a - .09, y, 0), (a + .09, y + .10, .16), K.mat((.1,) * 3, .5, glow=tuple(hexc(col)), gain=2.6), 'b'); s.lamp(F, a, y - .05, .42, col, power, reach)
    # ---- the ground floor: shops, bars, stairs, shutters, one after another
    def unit(s, F, a, w, kind, style):
        K = s.K; K.thing(); spot(K, kind, F.at(a, 1.4, .3)) if kind in ('izakaya', 'bar', 'cafe', 'laundry') else None; g = s.g; flat = lambda n, W, H, lit, gain=1.5, paint=(.85,) * 3, d=.03: K.quad(F, (a - W / 2, .02, d), (W, 0, 0), (0, H, 0), K.mat((.03,) * 3, .3, emap=n, gain=gain) if lit else K.mat(paint, .55, map=n))
        if kind == 'izakaya':
            flat('d-lattice', 2.1, 2.36, 1); s.frame(F, a, 2.1, 2.36, .16, .09, WOOD); K.box(F, (a - 1.25, 2.52, 0), (a + 1.25, 2.60, .80), K.mat(WOOD, .7), 'b'); K.quad(F, (a - .95, 1.84, .30), (1.9, 0, 0), (0, .52, 0), K.mat((.9,) * 3, .9, map=s.pick(['n-blue', 'n-red', 'n-brown']), two=True)); K.box(F, (a - 1.05, 2.36, .28), (a + 1.05, 2.39, .31), K.mat(WOOD)); q = s.pick(['l-sake', 'l-oden', 'l-yaki'])
            for x in ((-1, 1) if g.random() < .6 else (1,)): s.lantern(F, a + x * 1.16, 1.72, .46, q)
            s.wide(F, a, 2.66, s.fresh(['w-sakaba', 'w-soba'], F.at(a, 0, 0), 26), 2.4); s.lamp(F, a, 1.75, .95, '#ffb867', 6.2, 8); s.crates(F, a + 1.5, .3) if g.random() < .5 else None; s.stand(F, a - 1.35, .75, s.pick(['t-sake', 't-udon', 't-yakitori']), g.normal(0, .25)) if g.random() < .45 else None
        elif kind == 'cafe': flat('d-cafe', 2.4, 2.5, 1, 1.35); s.frame(F, a, 2.4, 2.5, .12, .08, WOOD); s.wide(F, a, 2.68, 'w-coffee', 2.4); s.lamp(F, a - .4, 1.7, .8, '#ffc47c', 4.4, 7); s.plants(F, a - .6, .32, 3); s.stand(F, a + 1.25, .6, 't-kissa', .2) if g.random() < .6 else None
        elif kind == 'stairs': flat('d-stairs', 1.45, 2.42, 1, 1.3); s.frame(F, a, 1.45, 2.42, .10, .06); s.lamp(F, a, 2.0, .7, '#dff5e8', 3.6, 6.5)
        elif kind == 'laundry': flat('d-laundry', 3.4, 2.42, 1, 1.8); s.frame(F, a, 3.4, 2.42, .10, .06, (.5, .52, .52)); s.wide(F, a, 2.66, 'w-cleaner', 2.6); s.lamp(F, a, 1.8, 1.0, '#eefaf6', 11, 10)
        elif kind == 'bar':
            flat('d-bar', 1.0, 2.1, 1, .9); K.quad(F, (a - .5, .02, .025), (1, 0, 0), (0, 2.1, 0), K.mat((.25, .07, .08), .5)); s.frame(F, a, 1.0, 2.1, .18, .08, WOOD); s.bulb(F, a, 2.34, s.pick(['#ff9a6a', '#ffcf9a', '#c79bff', '#ff7a8a']), 3.4, 6)
        elif kind == 'steel': flat('d-steel', .92, 2.02, 0); s.frame(F, a, .92, 2.02, .09, .05); s.bulb(F, a, 2.2, s.pick(['#ffe2b8', '#e6f6ff']), 2.6, 5.5) if g.random() < .38 else None; s.meter(F, a + .68) if g.random() < .5 else None
        elif kind == 'shop': flat('d-shop', w, 2.42, 0); s.frame(F, a, w, 2.42, .10, .06, (.3, .31, .31))
        elif kind == 'shutter': flat(s.pick(['s-plain', 's-plain', 's-tag', 's-cream', 's-green']), w, 2.45, 0); s.frame(F, a, w, 2.45, .12, .07, IRON); K.box(F, (a - w / 2, 2.45, 0), (a + w / 2, 2.72, .24), K.mat((.42, .43, .43), .5), 'b')
        elif kind == 'vend': s.machines(F, a, 1 if w < 1.5 else 2)
        elif kind == 'wall':
            if w > 1.1 and g.random() < .55: s.posters(F, a, int(min(3, w // .6)))
            elif g.random() < .5: s.meter(F, a)
            if g.random() < .4: s.bike(F, a, .36)
        if kind in ('shop', 'shutter'):
            if g.random() < .5: s.wide(F, a, 2.78, s.fresh(['w-cleaner', 'w-watch', 'w-greens', 'w-bento', 'w-stationery', 'w-records', 'w-soba'], F.at(a, 0, 0), 40), min(w, 2.9), g.random() < .35)
            elif g.random() < .55: m = K.mat((.85,) * 3, .9, map=s.pick(['awn-red', 'awn-green', 'awn-blue']), two=True); K.quad(F, (a - w / 2 - .1, 2.46, 1.05), (w + .2, 0, 0), (0, .55, -1.0), m); K.quad(F, (a - w / 2 - .1, 2.28, 1.05), (w + .2, 0, 0), (0, .18, 0), m, (0, 0, 1, .2))
            if g.random() < .25: s.bike(F, a + g.uniform(-.5, .5), .5)
    WIDTH = dict(izakaya=(2.75, 2.75), cafe=(2.75, 2.75), stairs=(1.7, 1.7), laundry=(3.7, 3.7), bar=(1.35, 1.35), steel=(1.3, 1.5), shop=(2.4, 3.3), shutter=(2.1, 3.1), vend=(1.25, 2.4), wall=(.8, 1.8))
    MIX = dict(bars=dict(izakaya=5, bar=4, cafe=1.2, stairs=2, steel=2, shutter=3.2, vend=.7, wall=1), shops=dict(izakaya=1.5, bar=.6, cafe=1.2, stairs=2, laundry=.5, steel=1.5, shop=3, shutter=5, vend=1, wall=.8), homes=dict(stairs=1.5, steel=3.5, shutter=3.5, laundry=.35, vend=.9, wall=3, shop=.6, bar=.5))
    def ground(s, F, w, style):
        g = s.g; left = w - .4; units = []; last = ''
        while left > 1.3:
            M = {k: v for k, v in s.MIX[style].items() if s.WIDTH[k][0] <= left + .01 and k != last and not (k in ('laundry', 'vend', 'cafe', 'izakaya') and k in [u[0] for u in units])}
            if not M: break
            k = s.pick(list(M), list(M.values())); lo, hi = s.WIDTH[k]; q = min(left, g.uniform(lo, hi)); q = lo if k == 'vend' and q < 2.3 else q; units.append((k, q)); left -= q + .12; last = k
        g.shuffle(units); space = left / max(1, len(units)); x = -w / 2 + .2 + space / 2
        for k, q in units: k = str(k); q = float(q); s.unit(F, x + q / 2, q - .25, k, style); x += q + .12 + space
        return [str(u[0]) for u in units]
    def crown(s, F, w, D, h):                 # what stands on a roof
        K = s.K; g = s.g; K.thing(); m = K.mat((.42, .43, .43), .6)
        if g.random() < .6 and w > 4.5: q = F.to(g.uniform(-w / 2 + 1.5, w / 2 - 1.5), h, -D * g.uniform(.45, .75)); K.box(q, (-1.15, 0, -1.2), (1.15, 2.35, 1.2), K.mat((.40, .40, .39), .85, tiles=True), 'u')
        if g.random() < .4: p = F.at(g.uniform(-w / 2 + 1.1, w / 2 - 1.1), h, -D * .3); [K.box(Frame(p + np.array([x, 0, z]), F.n), (-.04, 0, -.04), (.04, 1.0, .04), m, 'tu') for x in (-.5, .5) for z in (-.5, .5)]; K.tube(p + Y, p + Y * 2.5, .78, K.mat((.52, .53, .50), .5), 14)
        for _ in range(int(g.integers(0, 3))): q = F.to(g.uniform(-w / 2 + .9, w / 2 - .9), h, -D * g.uniform(.15, .8)); K.box(q, (-.5, .1, -.35), (.5, 1.15, .35), m, 'u')
        if g.random() < .5: p = F.at(g.uniform(-w / 2 + .5, w / 2 - .5), h, -D * .6); K.tube(p, p + Y * 3.2, .022, K.mat(DARK, .4, air=True), 4); [K.tube(p + Y * y - F.r * q, p + Y * y + F.r * q, .009, K.mat(DARK, .4, air=True), 3) for y, q in ((3.1, .5), (2.85, .42), (2.6, .34))]
    def house(s, F, w, D, fl, style, double=False, late=False):
        K, g = s.K, s.g; G, S = 3.3, 3.0; h = G + (fl - 1) * S; c = np.clip(PAINT[g.integers(len(PAINT))] * g.uniform(.8, 1.08) + g.normal(0, .012, 3), .1, .8); wall = K.mat(c, .8, tiles=True); win = K.mat(c, .8, emap='win-late' if late else 'win', gain=1.15, tiles=True, grid=15); trim = K.mat(c * .62, .7); roof = K.mat((.16, .165, .17), .9)
        def face(f, W, cols, base=True):
            K.thing(); i, j = g.integers(0, 15, 2)
            if cols and fl > 1: K.quad(f, (-W / 2, G, 0), (W, 0, 0), (0, h - G, 0), win, (i / 15, j / 15, (i + cols) / 15, (j + fl - 1) / 15)); K.quad(f, (-W / 2, -.3, 0), (W, 0, 0), (0, G + .3, 0), wall)
            else: K.quad(f, (-W / 2, -.3, 0), (W, 0, 0), (0, h + .3, 0), wall)
        cols = max(2, int(round(w / g.uniform(1.75, 2.25)))); face(F, w, cols); B = F.back(-D); face(B, w, max(2, cols - 1)); sides = [F.side(q * w / 2, q).to(a=q * D / 2) for q in (1, -1)]
        for f in sides: face(f, D, int(D // 3.4) if g.random() < .4 else 0)
        K.thing(); K.quad(F, (-w / 2, h, 0), (w, 0, 0), (0, 0, -D), roof); e = .16
        for lo, hi in (((-w / 2 - .03, h - .05, -e), (w / 2 + .03, h + .48, .04)), ((-w / 2 - .03, h - .05, -D - .04), (w / 2 + .03, h + .48, -D + e)), ((-w / 2 - .03, h - .05, -D + e), (-w / 2 + e, h + .48, -e)), ((w / 2 - e, h - .05, -D + e), (w / 2 + .03, h + .48, -e))): K.box(F, lo, hi, trim)
        fronts = [(F, cols)] + ([(B, max(2, cols - 1))] if double else []); signs = 0
        for f, cc in fronts:
            K.thing(); K.box(f, (-w / 2, G - .06, 0), (w / 2, G + .12, .09), trim, 'b'); had = s.ground(f, w, style); cw = w / cc; up = h - G
            if style != 'homes' or g.random() < .25:
                if fl > 1 and g.random() < (.9 if style == 'bars' else .75):
                    for q in ((1, -1) if g.random() < .3 and w > 5.5 else (s.pick([1, -1]),)):
                        n = s.fresh(TALL[style], f.at(0, 0, 0)); r = K.ratio(n); H = min(up - .5, 3.3, .86 / r) * g.uniform(.85, 1); lit = g.random() < .74; y0 = G + .35 + g.uniform(0, max(0, min(up - .6 - H, 2.2))); d1 = s.tall(f, q * (w / 2 - .22), y0, n, H, lit); signs += 1
                        if lit and g.random() < .42: s.lamp(f, q * (w / 2 - .22), y0 + H * .35, d1 + .42, '#%02x%02x%02x' % tuple(int(255 * (v / max(K.mean(n))) ** .6) for v in K.mean(n)), 4.2, 8)
            if style == 'homes' and fl > 2 and g.random() < .55:
                m = K.mat(c * .9 + .05, .75)
                for k in range(1, fl): y = G + (k - 1) * S; K.thing(); K.box(f, (-w / 2 + .15, y - .02, 0), (w / 2 - .15, y + .12, 1.0), m, 'b'); K.box(f, (-w / 2 + .15, y + .12, .94), (w / 2 - .15, y + 1.12, 1.0), m); K.box(f, (-w / 2 + .15, y + .12, 0), (-w / 2 + .20, y + 1.12, .94), m, 'b'); K.box(f, (w / 2 - .20, y + .12, 0), (w / 2 - .15, y + 1.12, .94), m, 'b')
            else:
                K.thing()
                for k in range(1, fl):
                    for i in range(cc):
                        if g.random() < (.2 if style == 'shops' else .3): s.ac(f, -w / 2 + cw * (i + .5), G + (k - 1) * S + .10)
            K.thing(); s.pipe(f, s.pick([-1, 1]) * (w / 2 - .07), 0, h, .04) if g.random() < .6 else None
        if not double: s.rear(B, w, fl, max(2, cols - 1))
        for f in sides:
            K.thing(); s.pipe(f, g.uniform(-D / 2 + .4, D / 2 - .4), 0, h - .1, .05) if g.random() < .5 else None
        s.crown(F, w, D, h)
    def rear(s, F, w, fl, cols):
        K, g = s.K, s.g; K.thing(); cw = w / cols
        for k in range(1, fl):
            for i in range(cols): s.ac(F, -w / 2 + cw * (i + .5), 3.3 + (k - 1) * 3 + .10) if g.random() < .34 else None
        a = g.uniform(-w / 2 + .8, w / 2 - .8); s.unit(F, a, .92, 'steel', 'homes'); K.thing()
        for x in (a - 1.5, a + 1.6):
            if abs(x) < w / 2 - .5: s.pick([lambda: s.ac(F, x, .12), lambda: s.crates(F, x, .3), lambda: s.meter(F, x), lambda: s.pipe(F, x, 0, 3.3 + (fl - 1) * 3, .055), lambda: s.ac(F, x, 2.45)])()
    def row(s, face, front, lo, hi, D, floors, style, base=BASE, double=False, size=(4.4, 7.6)):
        g = s.g; n = dict(s=(0, 1), n=(0, -1), e=(1, 0), w=(-1, 0))[face]; L = hi - lo; k = max(1, int(round(L / np.mean(size)))); cut = g.uniform(size[0], size[1], k); gap = .32; cut = cut / cut.sum() * (L - gap * (k - 1)); x = lo; last = 0
        for q in cut:
            m = x + q / 2; fl = int(g.integers(floors[0], floors[1] + 1)); fl = fl if fl != last else max(floors[0], min(floors[1], fl + (1 if g.random() < .5 else -1))); last = fl; at = (m, base, front) if face in 'sn' else (front, base, m); s.house(Frame(at, n), float(q), D * g.uniform(.94, 1) if not double else D, fl, style, double, g.random() < .5); x += q + gap
    # ---- poles with their lamps, and the cables between them
    def pole(s, x, z, n, base=BASE, lamp=True, h=8.8):
        K, g = s.K, s.g; K.thing(); F = Frame((x, base, z), n); m = K.mat((.40, .40, .38), .85); K.tube(F.at(0, -.3, 0), F.at(0, h, 0), .155, m, 9, .105); st = [K.mat((.55, .42, .06), .6), K.mat((.04,) * 3, .6)]
        for i in range(8): K.tube(F.at(0, .35 + i * .16, 0), F.at(0, .35 + (i + 1) * .16, 0), .163, st[i % 2], 9, cap=False)
        for y, q in ((h - .25, .85), (h - .85, .7)): K.box(F, (-q, y, -.16), (q, y + .08, -.08), K.mat(IRON, .6)); [K.tube(F.at(a, y + .08, -.12), F.at(a, y + .22, -.12), .035, K.mat((.62, .60, .55), .4), 6) for a in (-q + .06, -q * .4, q * .4, q - .06)]
        if g.random() < .6: K.tube(F.at(.34, h - 2.1, .05), F.at(.34, h - 1.25, .05), .24, K.mat((.45, .46, .45), .6), 10); K.box(F, (.08, h - 1.9, -.03), (.3, h - 1.84, .1), K.mat(IRON))
        K.box(F, (-.13, 2.5, .12), (.13, 2.95, .26), K.mat((.50, .51, .48), .5))
        if lamp: cool = g.random() < .62; col = '#dceeff' if cool else '#ffd09a'; K.tube(F.at(0, 4.75, .1), F.at(0, 5.0, .85), .022, K.mat(IRON, .5), 6); K.box(F, (-.09, 4.93, .62), (.09, 5.03, 1.22), K.mat((.45, .46, .46), .5), 'u'); K.quad(F, (-.08, 4.925, .64), (.16, 0, 0), (0, 0, .56), K.mat((.1,) * 3, .5, glow=tuple(hexc(col)), gain=5)); s.lamp(F, 0, 4.84, .95, col, 46, 17, 1)
        return F.at(0, h, 0), F
    def line(s, pts, n, base=BASE, lamps=True):    # a run of poles along a lane, wired together
        ends = [s.pole(x, z, n, base, lamps) for x, z in pts]
        for (p, F), (q, _) in zip(ends, ends[1:]):
            L = np.linalg.norm(q - p); s.K.thing()
            for a, y, sg in ((-.79, -.03, .018), (-.34, -.03, .020), (.34, -.03, .017), (.79, -.03, .021), (-.5, -.63, .022), (.5, -.63, .025), (0, -2.3, .030), (.05, -2.42, .034), (-.06, -2.6, .028)): s.K.cable(p + F.r * 0 + np.cross(Y, (q - p) / L) * a + Y * y, q + np.cross(Y, (q - p) / L) * a + Y * y, L * sg, .012 if y > -2 else .019)
        return ends
    def drops(s, ends, walls):                      # cables from a pole to the houses around it
        for p, F in ends:
            for _ in range(4):
                an = s.g.uniform(0, 6.28); o = p - Y * s.g.uniform(.6, 2.2); d = np.array([math.cos(an), -.12, math.sin(an)]); t, i = walls(o + d * .4, d)
                if 1.5 < t < 11: s.K.cable(o, o + d * (t + .4), t * .05, .009, 7)
    def mark(s, name, x, z, w, yaw=0, y=0.): K = s.K; K.thing(); h = w / K.ratio(name); r = np.array([math.cos(yaw), 0, math.sin(yaw)]); u = np.array([math.sin(yaw), 0, -math.cos(yaw)]); K.quad3(np.array([x, y + .008, z]) - r * w / 2 - u * h / 2, r * w, u * h, K.mat((.85,) * 3, .7, map=name, air=True))
    def stripe(s, x0, z0, x1, z1, w=.13, y=0.): K = s.K; a, b = np.array([x0, y + .007, z0]), np.array([x1, y + .007, z1]); d = (b - a) / np.linalg.norm(b - a); n = np.cross(Y, d); K.quad3(a - n * w / 2, d * np.linalg.norm(b - a), n * w, K.mat((.55, .55, .52), .7, air=True), n=Y) if np.cross(d, n)[1] > 0 else K.quad3(a + n * w / 2, d * np.linalg.norm(b - a), -n * w, K.mat((.55, .55, .52), .7, air=True), n=Y)
    def closed(s, x0, z0, x1, z1, n, base=0.):      # the end of the map: a street closed for roadworks
        K = s.K; L = math.hypot(x1 - x0, z1 - z0); k = max(1, int(round(L / 2.0)))
        for i in range(k):
            t = (i + .5) / k; F = Frame((x0 + (x1 - x0) * t, base, z0 + (z1 - z0) * t), n); K.thing(); w = L / k - .06; K.box(F, (-w / 2, .22, -.02), (w / 2, .22 + w / 2, .02), K.mat((.6,) * 3, .6), '', K.mat((.9,) * 3, .6, map='m-closed')); [K.box(F, (a - .03, 0, -.25), (a + .03, 1.3, -.19), K.mat(IRON), '') for a in (-w / 2 + .1, w / 2 - .1)]
            if i % 2 == 0: K.tube(F.at(0, .22 + w / 2, 0), F.at(0, .36 + w / 2, 0), .06, K.mat((.2, .02, .02), .4, glow=(1, .12, .06), gain=3), 8); s.lamp(F, 0, .5 + w / 2, .35, '#ff3a22', 2.2, 6) if i % 4 == 0 else None

class Walls:
    """Ask the map where its walls are, and whether a piece of wall is free."""
    def __init__(s, W): keep = W.keep & ~W.train & ~W.air[W.tm]; s.W = W; s.t = np.flatnonzero(keep); bc.scene(W.P, W.I[keep])
    def ray(s, o, d): t, p = bc.hit(np.array([o], 'f4'), np.array([d], 'f4')); return (float(t[0]), int(s.t[p[0]])) if p[0] >= 0 else (1e9, -1)
    def free(s, F, w, y0, y1, out=1.3, tol=.10):
        """Is the wall flat here, with nothing standing in front of it? Says how far it sticks out towards us, or None."""
        A, H = np.meshgrid(np.linspace(-w / 2, w / 2, max(3, int(w / .3) + 1)), np.linspace(y0, y1, max(3, int((y1 - y0) / .35) + 1))); o = F.o + A.ravel()[:, None] * F.r + H.ravel()[:, None] * Y + F.n * out; t, p = bc.hit(o.astype('f4'), np.tile(-F.n, (len(o), 1)).astype('f4')); q = out - t; return float(q.max()) if (p >= 0).all() and q.max() - q.min() < tol and abs(q.max()) < tol else None
def follow(s, walls, x0, z0, x1, z1, n, style, base=BASE, thick=.9, reach=4.5):
    """Walk along an old wall and give it a ground floor, signs, machines and pipes wherever it is bare."""
    K, g = s.K, s.g; L = math.hypot(x1 - x0, z1 - z0); d = np.array([(x1 - x0) / L, 0, (z1 - z0) / L]); n = np.array([n[0], 0, n[1]], 'f8'); x = .3; done = 0
    while x < L - .6:
        put = False
        for w in (g.uniform(5, 7.5), g.uniform(3.2, 4.6), 2.2):
            if x + w > L: continue
            p = np.array([x0, base + 1.2, z0]) + d * (x + w / 2); t, i = walls.ray(p, -n)
            if t > reach: continue
            F = Frame(p - n * t - Y * 1.2, n)
            q = walls.free(F, w, .25, 2.9, min(1.25, t))
            if q is None: continue
            F = F.to(d=q)
            if g.random() < thick:
                c = np.clip(PAINT[g.integers(len(PAINT))] * g.uniform(.8, 1.05) + g.normal(0, .012, 3), .1, .8); K.thing(); K.box(F, (-w / 2, -.3, 0), (w / 2, 3.25, .07), K.mat(c, .8, tiles=True), 'bu'); K.box(F, (-w / 2, 3.25, 0), (w / 2, 3.42, .15), K.mat(c * .6, .7), 'b'); f = F.to(d=.07); s.ground(f, w, style) if w > 2.5 else s.unit(f, 0, 2.0, s.pick(['shutter', 'vend', 'steel']), style); done += 1
                if g.random() < .7:
                    nm = s.fresh(TALL[style], F.o); r = K.ratio(nm); H = min(3.2, .84 / r) * g.uniform(.85, 1); a = s.pick([-1, 1]) * (w / 2 - .3); q = F.to(a=a)
                    if walls.free(q, .5, 3.7, 3.9 + H, 1.2) is not None: lit = g.random() < .75; d1 = s.tall(F, a, 3.75, nm, H, lit); s.lamp(F, a, 3.75 + H * .3, d1 + .42, '#%02x%02x%02x' % tuple(int(255 * (v / max(K.mean(nm))) ** .6) for v in K.mean(nm)), 4.2, 8) if lit and g.random() < .4 else None
            put = True; x += w + g.uniform(.25, .8); break
        if not put: x += .8
    return done
def clutter(s, walls, x0, z0, x1, z1, n, base=BASE, step=2.2, reach=4.5, high=True):
    """Back walls: pipes, air conditioners, meters, doors, bikes."""
    K, g = s.K, s.g; L = math.hypot(x1 - x0, z1 - z0); d = np.array([(x1 - x0) / L, 0, (z1 - z0) / L]); n = np.array([n[0], 0, n[1]], 'f8'); x = g.uniform(.3, 1)
    while x < L - .5:
        p = np.array([x0, base + 1.2, z0]) + d * x; t, i = walls.ray(p, -n); x += g.uniform(.6, 1.4) * step
        if t > reach: continue
        F = Frame(p - n * t - Y * 1.2, n); K.thing(); k = s.pick(['ac', 'ac2', 'pipe', 'meter', 'steel', 'poster', 'crates', 'bike', 'plants', 'bulb'], [3, 3, 3, 1.5, 2, 1.5, 1.2, 1.2, .8, .8]); w = dict(steel=1.6, poster=1.8, bike=1.9).get(k, 1.0)
        q = walls.free(F, w, .1, 2.6, min(1.0, t), .09)
        if q is None: continue
        F = F.to(d=q)
        if k == 'ac': s.ac(F, 0, .12)
        elif k == 'ac2': s.ac(F, 0, 2.5); s.pipe(F, .5, 0, 2.5, .02, (.55, .55, .52))
        elif k == 'pipe':
            H = next((y for y in (11, 8, 5.5, 3.2) if walls.free(F, .3, .2, y, .6) is not None), 2.6); s.pipe(F, 0, 0, H, g.uniform(.04, .07))
        elif k == 'meter': s.meter(F, 0)
        elif k == 'steel': s.unit(F, 0, .92, 'steel', 'homes')
        elif k == 'poster': s.posters(F, 0, 3)
        elif k == 'crates': s.crates(F, 0, .3)
        elif k == 'bike': s.bike(F, 0, .36)
        elif k == 'plants': s.plants(F, 0, .25, 3)
        elif k == 'bulb': s.bulb(F, 0, 2.5, s.pick(['#ffe0b4', '#e6f4ff']), 3.4, 7)

def station(s):
    """Kanda station: light from the ticket hall and under the platform, posters, and a front for the breakfast place."""
    K = s.K; F = Frame((45.52, .1, -36), (-1, 0)); K.thing(); K.quad(F, (-2.25, .02, .03), (2.1, 0, 0), (0, 2.3, 0), K.mat((.03,) * 3, .3, emap='d-lattice', gain=1.5)); s.frame(F, -1.2, 2.1, 2.3, .14, .08, WOOD); K.quad(F, (-2.1, 1.8, .26), (1.8, 0, 0), (0, .5, 0), K.mat((.9,) * 3, .9, map='n-red', two=True)); s.wide(F, 1.35, 2.05, 'w-asa', 2.3)
    s.lantern(F, -2.45, 1.7, .42, 'l-sake'); s.lamp(F, -1.2, 1.75, .95, '#ffb867', 6.2, 9); s.machines(F, 1.45, 2); s.posters(F, .25, 2); s.stand(F, -.1, .75, 't-udon', .2); s.plants(F, -2.5, .3, 2)
    for z in (-41, -36, -31): K.lamp((50.15, 3.05, z), '#dff4ee', 7.5, 12, 1)
    for z, n in ((-43.7, 3), (-28.3, 3)): G = Frame((51.0, .14, z), (-1, 0)); K.thing(); s.posters(G, 0, n); s.bulb(G, 0, 2.9, '#dff4ee', 3.6, 8)
    G = Frame((53.7, .14, -26), (0, 1)); K.thing(); s.unit(G, -1.2, 1.2, 'steel', 'bars'); s.posters(G, .9, 3); s.machines(G, 2.1, 1); G = Frame((53.7, .14, -46), (0, -1)); s.unit(G, 1.2, 1.2, 'steel', 'bars'); s.posters(G, -.9, 2)
    tube = K.mat((.8, .85, .83), .4, glow=(.88, 1., .95), gain=2.4); dk = K.mat((.08, .085, .09), .6)
    for z in (-51, -44, -37, -30, -23): G = Frame((59.3, 4.47, z), (1, 0)); K.thing(); K.box(G, (-.64, .03, -.07), (.64, .10, .07), dk, 't'); K.box(G, (-.6, 0, -.025), (.6, .03, .025), tube, 't'); K.lamp((59.3, 4.38, z), '#d8f0e6', 6.5, 10, 1)
    for x in (59.2, 73):
        for z in (-48, -41, -34, -27): G = Frame((x, 9.5, z), (1, 0)); K.thing(); K.box(G, (-.64, .03, -.07), (.64, .10, .07), dk, 't'); K.box(G, (-.6, 0, -.025), (.6, .03, .025), tube, 't'); K.lamp((x, 9.4, z), '#d8f0e6', 5.0, 9, 1)

def hive(s):
    """The Hive's plain sides: lit windows, air conditioners, pipes and washing poles."""
    K = s.K; g = s.g; win = K.mat((.33, .35, .35), .8, emap='win-late', gain=1.15, tiles=True, grid=15)
    for o, n, w, y0, rows, cols in (((55.74, 0, 101), (1, 0), 17.4, 3.0, 2, 7), ((39.7, 0, 91.76), (0, -1), 11.6, 8.5, 4, 5), ((51.9, 0, 91.76), (0, -1), 6.6, 4.9, 1, 3), ((33.56, 0, 101), (-1, 0), 17.4, 3.0, 6, 7)):
        F = Frame(o, n); i, j = g.integers(0, 15, 2); H = rows * 2.7; K.thing(); K.quad(F, (-w / 2, y0, .02), (w, 0, 0), (0, H, 0), win, (i / 15, j / 15, (i + cols) / 15, (j + rows) / 15)); cw = w / cols
        for a in range(cols):
            for k in range(rows):
                if g.random() < .45: s.ac(F, -w / 2 + cw * (a + .5), y0 + k * 2.7 + .06)
                elif g.random() < .4: q = F.at(-w / 2 + cw * (a + .5), y0 + k * 2.7 + 1.9, .5); K.tube(q - F.r * .8, q + F.r * .8, .014, K.mat((.5, .5, .48), .5, air=True), 4); [K.quad(Frame(q + F.r * z, n), (-.16, -.55 - .2 * (e > 0), 0), (.32, 0, 0), (0, .55 + .2 * (e > 0), 0), K.mat(c, .9, two=True)) for e, (z, c) in enumerate(((-.45, (.62, .60, .55)), (.0, (.30, .36, .44)), (.42, (.55, .30, .27))))]
        for a in range(1, cols, 2): s.pipe(F, -w / 2 + cw * a, .1, y0 + H, .05)

def repair(W, K):
    """Blank lit squares become the drinks machines and awnings they stand for; a few things make way for better ones."""
    ms = W.meta['mats']; c = (W.olo + W.ohi) / 2; d = W.ohi - W.olo; drop = []
    for o in range(len(c)):
        m = np.unique(W.tm[W.to == o]) if d[o].max() < 9 and W.oarea[o] > .8 else []
        if len(m) != 1 or not W.basic[m[0]] or W.emap[m[0]] >= 0 or lin(W.glow[m[0]]).max() < .35: continue
        m = int(m[0]); x = ms[m]
        if x['c'] == '#ffffff' and abs(d[o][1] - .87) < .02: x.update(type='game', map=K.image(['awn-red', 'awn-green', 'awn-blue'][o % 3]), side=2, own=dict(paint=(.85,) * 3, rough=.9, metal=0, glow=(0, 0, 0), gain=0, air=False, tiles=False))
        elif abs(d[o][1] - 1.02) < .01 and W.place[o] == 'g:infraGrp': spot(K, 'machine', c[o]); x.update(type='game', emap=K.image('face'), own=dict(paint=(.03,) * 3, rough=.3, metal=0, glow=(1, 1, 1), gain=2.0, air=False, tiles=False))
    for m, x in enumerate(ms):                          # the platform roof was one flat white panel
        if x['c'] == '#d8e8e6' and W.basic[m] and W.emap[m] < 0 and W.marea[m] > 900: x.update(own=dict(paint=(.42, .45, .44), rough=.8, metal=0, glow=(.85, .92, .9), gain=.05, air=False, tiles=False))
    lane = (W.place == 'lane') & (np.abs(c[:, 0] + 46.3) < .5) & (np.abs(c[:, 2] + 5.6) < 1) & (c[:, 1] < 1.2); W.dropped = set(np.flatnonzero(lane).tolist())      # the alley's blank drinks machine: ours goes there instead

def add(W):
    W.spots = []; K = Kit(W); repair(W, K); s = Dresser(K, SEED); row = s.row
    # ---- rows of small buildings in the empty lots. face: which way the fronts look (s, n, e, w); then the front line, from, to, depth, floors
    row('s', -76.3, -61.5, -54.5, 12, (3, 5), 'shops'); row('s', -76.3, 10.5, 22.2, 11, (3, 6), 'shops')
    row('s', -106.3, -23.3, 12, 9, (2, 5), 'homes'); row('s', -106.3, 14.5, 49, 9, (2, 5), 'homes'); row('s', -106.3, -103, -35.5, 9, (2, 5), 'homes', size=(6, 10))
    row('e', -62.3, -59.5, -34.5, 9.3, (2, 5), 'bars'); row('e', -62.3, -30.5, -7.2, 9.3, (2, 5), 'shops')
    row('n', -44.9, -23.4, 11.6, 4.8, (2, 3), 'bars', double=True, size=(3.8, 6)); row('n', -44.9, 14.2, 32.6, 5.2, (2, 4), 'bars', double=True, size=(3.8, 6)); row('s', -50.3, 24.2, 33.2, 9.5, (3, 5), 'shops')
    row('n', -33.6, -21.8, 8.6, 7.2, (2, 5), 'bars'); row('n', -33.6, 11.2, 33.6, 8.2, (3, 6), 'shops')
    row('n', 28.3, -9.8, 10.6, 8.2, (2, 5), 'bars'); row('n', 28.3, 13.2, 33.2, 8.2, (2, 6), 'shops'); row('s', 45.2, -9.8, 10.6, 8.2, (2, 5), 'homes'); row('s', 45.2, 13.2, 33.2, 8.2, (2, 4), 'homes')
    row('e', 6.2, 51.2, 65.6, 4.9, (2, 3), 'bars', size=(3.8, 5.6)); row('n', 70.3, -21.8, 5.8, 8.4, (2, 5), 'homes')
    row('w', 31.9, 51.5, 69, 5.2, (2, 4), 'homes'); row('e', 42.5, 51.5, 69, 5.1, (2, 4), 'bars'); row('w', 31.9, 71.5, 88, 5.2, (2, 4), 'homes'); row('e', 42.5, 71.5, 90, 5.1, (2, 4), 'homes')
    row('s', 108.3, 19.8, 25.6, 8, (3, 4), 'shops'); row('e', -64.2, 12.2, 31, 9.3, (2, 5), 'homes'); row('e', -64.2, 35.5, 55, 9.3, (2, 5), 'homes'); row('e', -61.8, 75, 91.5, 9.3, (2, 5), 'homes'); row('e', -61.8, 95, 113, 9.3, (2, 4), 'homes')
    row('n', 124.7, -23.4, 55, 7, (2, 5), 'shops', size=(5.5, 9)); row('n', 119.6, -103, -35.2, 8, (2, 5), 'homes', size=(6, 10))
    # ---- poles and their lamps along the lanes
    lanes = [s.line([(-21.5, -48.1), (-2, -48.1), (13.8, -48.1), (33, -48.3)], (0, 1)), s.line([(-12, -34.3), (9.9, -34.3), (34.6, -34.3)], (0, -1)), s.line([(-58.5, -56), (-58.5, -33), (-58.5, -9)], (-1, 0)), s.line([(-9.5, 27.6), (11.9, 27.6), (32.5, 27.6)], (0, -1)), s.line([(-9.8, 49.3), (11.9, 49.3), (33.6, 49.3)], (0, -1)), s.line([(30.9, 53), (30.9, 70.2), (30.9, 88)], (-1, 0)),
             s.line([(-60.5, 13), (-60.5, 33.3), (-60.5, 55)], (-1, 0)), s.line([(-58.4, 76), (-58.4, 93.3), (-58.6, 113)], (-1, 0)), s.line([(-20, -102.5), (1, -102.5), (22.5, -102.5), (46, -102.5)], (0, -1)), s.line([(-21, 69.4), (-3, 69.4), (7.2, 69.4)], (0, -1)), s.line([(-49.55, -44), (-49.55, -25), (-49.6, -9)], (1, 0)), s.line([(-101, -102.6), (-77, -102.6), (-58, -102.6), (-36, -102.6)], (0, -1))]
    # ---- road paint and iron lids, and the ends of the map
    for x, z, yaw, y in ((-33, -36.5, math.pi / 2, -.03), (48.3, -36.6, -math.pi / 2, -.03), (-60, -7.2, 0, .14), (-48, -5.2, 0, 0.), (-12.6, 8.2, math.pi, .14), (57.7, 48, 0, -.03), (57.8, 108, math.pi, -.03)): s.mark('m-stop', x, z, .95, yaw, y)
    for x, z, y in ((-29, -12, -.03), (-27, 14, -.03), (-30.5, 33, -.03), (-28, -52, -.03), (12, 1.2, -.03), (-8, -2, -.03), (30, 2.4, -.03), (54, 20, -.03), (56, 40, -.03), (57.5, 71, -.03), (-10, -46.7, .14), (21, -46.6, .14), (2, -36.8, -.03), (25, -37, -.03), (-60, -20, .14), (-60, -47, .14), (0, 26, .14), (24, 26.2, .14), (4, 47.4, .14), (29.6, 62, .14), (-5, 68.3, .14), (-62, 20, .14), (-59.6, 84, .14), (20, 116, -.03), (-14, 117, -.03), (57, -90, -.03)): s.mark('m-lid', x, z, .62, x, y)
    s.machines(Frame((-45.75, .0, -5.8), (-1, 0)), 0, 2); [s.pole(x, z, n, b) for x, z, n, b in ((49.6, 12, (1, 0), .14), (49.6, 31, (1, 0), .14), (55.2, 52, (1, 0), .14), (60.9, 72, (-1, 0), .14), (50.4, -14, (1, 0), .14), (40, -40.1, (0, 1), .14), (12, -71.8, (0, -1), .14), (38, -71.8, (0, -1), .14), (-70, -71.8, (0, -1), .14), (-45, -71.8, (0, -1), .14), (50.6, -80, (-1, 0), -.03), (61, -97, (-1, 0), -.03), (-50, 68.4, (0, -1), .14), (-80, 57.6, (0, 1), .14), (72.8, 30, (1, 0), .14), (72.8, 60, (1, 0), .14), (72.8, 92, (1, 0), .14))]
    for a in ((-34, -123.6, -24, -123.6, (0, 1), -.03), (50, -123.6, 61.8, -123.6, (0, 1), -.03), (-104, -5.6, -104, 5.6, (1, 0), -.03), (104, 5.6, 104, -5.6, (-1, 0), -.03), (-104, 58.2, -104, 67.8, (1, 0), -.03), (-104, -71, -104, -62, (1, 0), -.03), (-24, 124.2, -34, 124.2, (0, -1), -.03), (60.4, 124.2, 55.6, 124.2, (0, -1), -.03)): s.closed(*a)
    for l in W.meta['lines']:                       # the wires the film map draws as hairlines
        p = np.array(l['p'], 'f8').reshape(-1, 3); K.thing(); m = K.mat((.035, .037, .04), .7, air=True)
        for a, b in zip(p, p[1:]): K.tube(a, b, .016, m, 3, cap=False)
    station(s); hive(s)
    K.done(); walls = Walls(W)
    # ---- second round: the old buildings get shop fronts and back-alley things, where their walls are bare
    K = s.K = Kit(W, K)
    for e in lanes: s.drops(e, walls.ray)
    print('old walls dressed', sum(follow(s, walls, *a) for a in (
        (-48.2, -47.5, -48.2, -6, (1, 0), 'bars'), (-47.8, -6, -47.8, -49, (-1, 0), 'bars'),                                                     # the backstreet
        (-34.9, -59, -34.9, -7, (1, 0), 'shops'), (-34.9, 10, -34.9, 54, (1, 0), 'shops'), (-34.9, 96, -34.9, 113, (1, 0), 'shops'), (-32.3, -101, -32.3, -77, (1, 0), 'shops', -.03),
        (-24, 41, -24, 9, (-1, 0), 'shops'), (-24.3, -9, -24.3, -27, (-1, 0), 'shops'), (-24, 105.5, -24, 82, (-1, 0), 'shops'), (-22, -101.5, -22, -77, (-1, 0), 'homes'),
        (-104, -7.6, -76, -7.6, (0, 1), 'shops'), (-22.5, -7.6, -12, -7.6, (0, 1), 'shops'), (-76, 9.6, -104, 9.6, (0, -1), 'shops'), (-36, 7.8, -61, 7.8, (0, -1), 'shops'), (48, 7.2, -11, 7.2, (0, -1), 'shops'),
        (-18, -73.8, 10, -73.8, (0, 1), 'shops'), (-92, -73.8, -62, -73.8, (0, 1), 'shops'), (-54, -73.8, -34, -73.8, (0, 1), 'shops'), (40, -77.6, 49, -77.6, (0, 1), 'shops'), (-22.5, -46.6, 13, -46.6, (0, 1), 'bars'), (34, -39.8, 44, -39.8, (0, 1), 'shops'), (-37, 56.2, -60, 56.2, (0, 1), 'shops'),
        (6, 108.5, -22, 108.5, (0, 1), 'shops'), (8, 54, 8, 78, (-1, 0), 'homes'), (30, 78, 30, 54, (1, 0), 'homes'), (79, -56, 79, -14, (-1, 0), 'homes'), (80, 46, 80, 12, (-1, 0), 'homes'), (82, 112, 82, 69, (-1, 0), 'homes'), (76, -101, 76, -77, (-1, 0), 'homes'), (47.6, -9, 47.6, -21, (1, 0), 'shops'), (47.4, -21.1, 32.2, -21.1, (0, -1), 'bars'), (56.3, 91, 56.3, 65, (1, 0), 'bars', -.03), (49, 63.5, 55.5, 63.5, (0, -1), 'bars'))))
    K.done(); walls = Walls(W); K = s.K = Kit(W, K)
    for a in ((-48.2, -48, -48.2, -5, (1, 0)), (-47.8, -5, -47.8, -49, (-1, 0)), (-59.6, -59, -59.6, -5, (-1, 0)), (-73.5, -58, -73.5, -6, (1, 0)), (-74.8, 12, -74.8, 56, (1, 0)), (-61.5, 54, -61.5, 10, (-1, 0)), (-57.4, 92, -57.4, 74, (-1, 0)), (-12.3, 10, -12.3, 40, (1, 0)), (38, 26, -10, 26, (0, 1)), (47, -23.3, 8, -23.3, (0, -1)), (-10, -18.6, 7, -18.6, (0, -1)), (-10.6, -10, -10.6, -26, (1, 0)), (11.2, 50, 2, 50, (0, 1)), (-60, 33.4, -37, 33.4, (0, 1)), (57.2, 65, 57.2, 90, (1, 0)), (35.5, 47.5, 35.5, 29, (1, 0)), (32.6, 29, 32.6, 47.5, (-1, 0)), (10, 79.6, 28, 79.6, (0, 1)), (-22, 80.6, 6, 80.6, (0, -1)), (7.6, 84, 7.6, 105, (1, 0)), (10, -103.8, -18, -103.8, (0, -1)), (-62, -103.8, -92, -103.8, (0, -1)), (-34, -103.8, -54, -103.8, (0, -1)), (47.8, 91, 47.8, 65, (-1, 0))): clutter(s, walls, *a)
    K.done(); print('game things:', len(s.used), 'kinds of sign,', len(W.extra_lights), 'lamps,', len(W.I), 'triangles in all')
