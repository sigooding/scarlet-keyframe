"""Shared pieces for the baker: loading the map, sorting its surfaces, tracing rays on every core."""
import json, os, time
import numpy as np
from multiprocessing import get_context
from PIL import Image

T0 = time.time()
def log(*a): print(f'[{time.time() - T0:5.1f}s]', *a, flush=True)
def lin(s): return np.power(np.clip(s, 0, 1), 2.2)          # screen colour -> light
def srgb(l): return np.power(np.clip(l, 0, 1), 1 / 2.2)
def hexc(h): return np.array([int(h[i:i + 2], 16) / 255 for i in (1, 3, 5)], 'f4')
LIFT = 0.75   # the film sets were painted dark for flat lighting: lift the dark paints so real lamps can show them

class World:
    def __init__(s, R):
        s.R = R; s.meta = m = json.load(open(f'{R}/meta.json'))
        rd = lambda f, t, k: np.fromfile(f'{R}/{f}', t).reshape(-1, k) if k > 1 else np.fromfile(f'{R}/{f}', t)
        s.P, s.N, s.U = rd('pos.f32', 'f4', 3), rd('nrm.f32', 'f4', 3), rd('uv.f32', 'f4', 2)
        s.M, s.O, s.I = rd('mat.u16', 'u2', 1).astype('i4'), rd('obj.u16', 'u2', 1).astype('i4'), rd('idx.u32', 'u4', 3).astype('i4')
        s.img = [np.asarray(Image.open(f'{R}/tex/{i}.png').convert('RGBA'), 'f4') / 255 for i in range(len(m['tex']))]; s.windows(); s.derive()

    def windows(s):
        """The Hive's window picture: dark windows kept a glowing cross from the lit one before them, and lit ones lost their bars."""
        for t in {x['emap'] for x in s.meta['mats'] if x['emap'] >= 0}:
            im = s.img[t]; W = [(r * 128 + 24, c * 128 + 22) for r in range(4) for c in range(4)]
            if im.shape[:2] != (512, 512): continue
            cross = [(y, x) for y, x in W if im[y + 4:y + 40, x + 41:x + 43, :3].max() > .3 and im[y + 4:y + 40, x + 52:x + 80, :3].max() < .02]
            if not cross: continue
            for y, x in W: im[y:y + 84, x + 40:x + 44, :3] *= .1; im[y + 46:y + 50, x:x + 84, :3] *= .1
            for y, x in cross: im[y:y + 84, x:x + 84, :3] = 0
            log('window picture', t, 'cleaned:', len(cross), 'crosses')

    def derive(s):
        """Everything worked out from the shapes: call again after adding to them."""
        m = s.meta; s.tm, s.to = s.M[s.I[:, 0]], s.O[s.I[:, 0]]
        s.place = np.array([o[0] for o in m['objs']]); s.tplace = s.place[s.to]
        a, b, c = (s.P[s.I[:, k]] for k in range(3)); cr = np.cross(b - a, c - a); L = np.linalg.norm(cr, axis=1)
        s.area = L / 2; s.G = cr / np.maximum(L, 1e-12)[:, None]
        n = len(m['mats']); s.lo = np.full((n, 3), 1e9); s.hi = -s.lo
        np.minimum.at(s.lo, s.M, s.P); np.maximum.at(s.hi, s.M, s.P)
        s.marea = np.bincount(s.tm, s.area, n)
        k = len(m['objs']); s.olo = np.full((k, 3), 1e9); s.ohi = -s.olo
        np.minimum.at(s.olo, s.O, s.P); np.maximum.at(s.ohi, s.O, s.P); s.oarea = np.bincount(s.to, s.area, k)
        s.alpha = [im[..., 3].min() < 0.98 for im in s.img]
        s.sort()

    def sort(s):
        """Each surface becomes: drop, solid, glass or decal; with its paint, its glow and how strong the glow is."""
        ms = s.meta['mats']; n = len(ms); s.kind = np.zeros(n, 'i4')  # 0 solid 1 glass 2 decal 9 drop
        s.paint = np.zeros((n, 3), 'f4'); s.glow = np.zeros((n, 3), 'f4'); s.gain = np.zeros(n, 'f4'); s.rough = np.zeros(n, 'f4'); s.metal = np.zeros(n, 'f4'); s.opac = np.ones(n, 'f4')
        s.map = np.array([x['map'] for x in ms]); s.emap = np.array([x['emap'] for x in ms]); s.basic = np.array([x['type'] == 'MeshBasicMaterial' for x in ms])
        s.air = np.array([x.get('own', {}).get('air', False) for x in ms]); s.tiles = np.array([x.get('own', {}).get('tiles', False) for x in ms])   # air: too thin to matter for light or rain
        for i, x in enumerate(ms):
            if 'own' in x: q = x['own']; s.paint[i], s.glow[i], s.gain[i], s.rough[i], s.metal[i] = q['paint'], q['glow'], q['gain'], q['rough'], q['metal']; continue
            c = hexc(x['c']); flat = s.hi[i, 1] - s.lo[i, 1] < 0.06; lum = float(lin(c) @ [.2126, .7152, .0722])
            s.rough[i] = x['r'] if x['type'] == 'MeshStandardMaterial' else 0.4 if 'Phong' in x['type'] else 0.86
            s.metal[i] = x['k']; s.opac[i] = x['op'] if x['tr'] else 1
            if x['name'] == 'fakepool' or x['add'] or (s.basic[i] and x['tr'] and flat and s.lo[i, 1] < 0.3): s.kind[i] = 9; continue   # painted light pools and halos
            if s.basic[i] and x['tr'] and x['op'] < 0.12: s.kind[i] = 9; continue                                                       # painted headlight beams
            if x['tr'] and x['map'] >= 0 and s.basic[i] and s.alpha[x['map']]: s.kind[i] = 9; continue                                 # painted rain
            if x['tr']: s.kind[i] = 2 if x['map'] >= 0 else (0 if x['op'] > 0.97 else 1)
            if s.basic[i] and lum > 0.035 and not (x['tr'] and x['op'] < 0.5):
                one = s.marea[i] / max(1, len(np.unique(s.to[s.tm == i])))
                s.glow[i] = c; s.gain[i] = np.clip(1.5 / np.sqrt(max(one, 1e-4)), 0.7, 7.0)
                if x['map'] >= 0: s.gain[i] = np.clip(1.6 / np.sqrt(max(one, 0.3)), 0.6, 1.9); s.emap[i] = x['map']; s.map[i] = -1
            else:
                s.paint[i] = c ** LIFT
                if max(hexc(x['e'])) > 0 and x['ei'] > 0: s.glow[i] = hexc(x['e']); s.gain[i] = x['ei'] * (1.5 if x['facade'] else 1.0)
        s.keep = (s.kind[s.tm] != 9) & (s.area > 1e-9)
        if getattr(s, 'dropped', None): s.keep &= ~np.isin(s.to, list(s.dropped))
        s.train = np.char.startswith(s.tplace.astype(str), 'train')

    def small(s, t, uv, glow=False):
        """Average colour of a texture around each point (a 32 px copy is plenty for light)."""
        if not hasattr(s, '_sm'): s._sm = {}
        k = (t, glow)
        if k not in s._sm:
            im = s.img[t][..., :3]; im = lin(im if glow else im ** LIFT)
            h, w = im.shape[:2]; f = Image.fromarray; s._sm[k] = np.stack([np.asarray(f(im[..., j]).resize((32, 32), Image.BOX)) for j in range(3)], -1)
        u = np.floor((uv[:, 0] % 1) * 32).astype(int) % 32; v = np.floor(((1 - uv[:, 1]) % 1) * 32).astype(int) % 32
        return s._sm[k][v, u]

# ---- rays, on every core
_S = {}
def scene(V, F):
    from embreex import rtcore_scene as r; from embreex.mesh_construction import TriangleMesh
    sc = r.EmbreeScene(); TriangleMesh(sc, V.astype('f4'), F.astype('i4')); sc.run(np.array([[0, 500, 0]], 'f4'), np.array([[0, 1, 0]], 'f4')); _S['sc'] = sc; return sc
def _one(a):
    fn, i, n = a; return _S[fn](i, n)
def spread(fn, n, parts=None):
    """Run fn(part, parts) in 4 processes that share the scene, and join the results in order."""
    k = os.cpu_count() or 4; parts = parts or k * 4; _S['job'] = fn
    with get_context('fork').Pool(k) as p: return p.map(_one, [('job', i, parts) for i in range(parts)], chunksize=1)
def hit(o, d, far=None):
    """First hit: (distance, triangle), triangle -1 for none."""
    r = _S['sc'].run(o.astype('f4'), d.astype('f4'), dists=None if far is None else far.astype('f4'), query='INTERSECT', output=1); return r['tfar'], r['primID']
def sphere(n):
    i = np.arange(n) + .5; y = 1 - 2 * i / n; a = i * 2.399963229728653; r = np.sqrt(1 - y * y); return np.stack([r * np.cos(a), y, r * np.sin(a)], -1).astype('f4')
