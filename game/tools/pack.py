"""Squeeze the map and its light into small files for the web page. python pack.py <world folder> <bake.npz> <data folder>
Numbers travel inside PNG pictures, which every browser can unpack exactly and nobody needs a special program for."""
import sys, math
from bake_common import *
W = World(sys.argv[1]); B = np.load(sys.argv[2]); OUT = sys.argv[3]; os.makedirs(OUT, exist_ok=True)
import extras; extras.add(W)
ms = W.meta['mats']; info = {}

from packing import png, planes, zig

# ---- textures: the repeating ones get a 256 px layer each, the rest share 1024 px pages
used = np.unique(W.tm[W.keep]); ulo = np.full((len(ms), 2), 1e9); uhi = -ulo; kv = np.zeros(len(W.M), bool); kv[W.I[W.keep].ravel()] = True
np.minimum.at(ulo, W.M[kv], W.U[kv]); np.maximum.at(uhi, W.M[kv], W.U[kv])
tex_use = {}
for i in used:
    for t, g in ((W.map[i], 0), (W.emap[i], 1)):
        if t >= 0: r = ulo[i].min() < -.005 or uhi[i].max() > 1.005 or ms[i]['facade'] is not None; k = (int(t), g); tex_use[k] = tex_use.get(k, False) or r
def pic(t, g): a = W.img[t].copy(); a[..., :3] = a[..., :3] if g else a[..., :3] ** LIFT; return Image.fromarray((a * 255 + .5).astype('u1'))
rep = [k for k, r in tex_use.items() if r]; layer = {k: i for i, k in enumerate(rep)}
def strips(ims, size, name, per):
    for j in range(0, len(ims), per):
        c = ims[j:j + per]; s = Image.new('RGBA', (size, size * len(c)))
        for i, im in enumerate(c): s.paste(im, (0, i * size))
        alpha = np.asarray(s)[..., 3].min() < 250; f = f'{name}{j // per}.webp'; (s if alpha else s.convert('RGB')).save(f'{OUT}/{f}', quality=82, method=6 if not os.environ.get('FAST') else 1); info.setdefault(name, []).append([f, len(c)])
strips([pic(*k).resize((256, 256), Image.LANCZOS) for k in rep], 256, 'rep', 32)
single = sorted([k for k, r in tex_use.items() if not r], key=lambda k: (-W.img[k[0]].shape[0], -W.img[k[0]].shape[1])); PG, PAD = 1024, 4; pages = []; rect = {}; shelf = []
for k in single:
    im = pic(*k); im.thumbnail((PG - 2 * PAD, PG - 2 * PAD)); w, h = im.width + 2 * PAD, im.height + 2 * PAD; spot = next((s for s in shelf if s[3] >= h and s[3] < h * 1.6 + 24 and s[2] + w <= PG), None)
    if not spot:
        pg = next((i for i, p in enumerate(pages) if p[1] + h <= PG), None)
        if pg is None: pages.append([Image.new('RGBA', (PG, PG)), 0]); pg = len(pages) - 1
        spot = [pg, pages[pg][1], 0, h]; pages[pg][1] += h; shelf.append(spot)
    x, y = spot[2], spot[1]; spot[2] += w; e = np.pad(np.asarray(im), ((PAD, PAD), (PAD, PAD), (0, 0)), 'edge'); pages[spot[0]][0].paste(Image.fromarray(e), (x, y)); rect[k] = (spot[0], x + PAD, y + PAD, im.width, im.height)
strips([p[0] for p in pages], PG, 'atl', 4); log('repeating', len(rep), 'single', len(single), 'on pages', len(pages))

# ---- shapes
def build(sel):
    f = W.I[sel]; tm = W.tm[sel]; to = W.to[sel]; c = (W.olo[to] + W.ohi[to]) / 2; big = (W.ohi[to] - W.olo[to])[:, [0, 2]].max(1) > 70
    cx = np.where(big, 255, ((c[:, 0] + 140) // 24).clip(0, 15)).astype(int); cz = np.where(big, 255, ((c[:, 2] + 150) // 24).clip(0, 15)).astype(int); key = cx * 256 + cz
    o = np.lexsort((np.arange(len(f)), to, key)); f, tm, key = f[o], tm[o], key[o]; flat = f.ravel(); uq, first, inv = np.unique(flat, return_index=True, return_inverse=True); rank = np.empty(len(uq), 'i8'); rank[np.argsort(first)] = np.arange(len(uq)); idx = rank[inv]; vs = np.empty(len(uq), 'i8'); vs[rank] = uq
    ch = []; cuts = np.flatnonzero(np.diff(key, prepend=-1)); ends = np.append(cuts[1:], len(key))
    for a, b in zip(cuts, ends): p = W.P[f[a:b].ravel()]; ch.append([int(a) * 3, int(b - a) * 3, *np.round(np.r_[p.min(0), p.max(0)], 2).tolist()])
    return idx.astype('i8'), vs, ch
def attrs(vs):
    m = W.M[vs]; n = len(vs); uv = W.U[vs].astype('f8').copy(); T = np.zeros((n, 4), 'u1'); q = np.zeros((n, 2))
    for i in np.unique(m):
        s = m == i; x = ms[i]; fl = 0; u = uv[s]
        for t, g, col in ((W.map[i], 0, 0), (W.emap[i], 1, 1)):
            if t < 0: continue
            k = (int(t), g)
            if k in layer: T[s, col] = layer[k] + 1; q[s] = np.stack([u[:, 0], 1 - u[:, 1]], 1) * 1024
            else: pg, a, b, w, h = rect[k]; T[s, col] = pg + 1; fl |= 1 << col; q[s] = np.stack([(a + u[:, 0].clip(0, 1) * w) / PG, (b + (1 - u[:, 1].clip(0, 1)) * h) / PG], 1) * 32767
        if x['facade']: assert max(x['facade']) < 16; fl |= 4; T[s, 3] = x['facade'][0] | x['facade'][1] << 4
        if W.metal[i] > .4: fl |= 16
        if x['side'] == 2: fl |= 32
        if W.panel[i]: fl |= 8
        if W.tiles[i]: fl |= 64
        T[s, 2] = fl
        if W.map[i] < 0 and W.emap[i] < 0 and W.gain[i] == 0 and W.kind[i] == 0: o = W.O[vs[s]]; z = W.ohi[o] - W.olo[o]; T[s, 2] |= np.where((z[:, 1] > 2.2) & (z[:, [0, 2]].max(1) > 2), 64, 0).astype('u1')   # a big plain wall: gets tiles or concrete
    C = np.concatenate([W.paint[m], W.rough[m][:, None]], 1); E = np.concatenate([W.glow[m], W.gain[m][:, None] / 8], 1)
    if True: gl = W.kind[m] == 1; E[gl, 3] = W.opac[m][gl]      # glass carries how see-through it is
    return np.round(W.P[vs] * 1000).astype('i8'), np.round(W.N[vs] * 127).astype('i1'), np.round(q).clip(-32768, 32767).astype('i2'), np.round(C.clip(0, 1) * 255).astype('u1'), np.round(E.clip(0, 1) * 255).astype('u1'), T
parts = []; geo = {}
W.panel = np.array([W.basic[i] and W.emap[i] < 0 and W.gain[i] > 0 and W.hi[i, 1] - W.lo[i, 1] > 1.9 and W.marea[i] > 5 and min((W.hi[i] - W.lo[i])[[0, 2]]) < .35 for i in range(len(ms))])
sets = {'solid': W.keep & ~W.train & (W.kind[W.tm] == 0), 'glass': W.keep & ~W.train & (W.kind[W.tm] > 0)}
for t in range(len(W.meta['trains'])): sets[f'train{t}'] = W.keep & (W.tplace == f'train{t}')
for name, sel in sets.items():
    idx, vs, ch = build(sel); p, nn, q, C, E, T = attrs(vs); top = np.maximum.accumulate(np.r_[0, idx])[:-1]; top = np.where(idx >= 0, top, 0); d = top + 1 - idx  # distance below the newest corner
    geo[name] = dict(verts=len(vs), index=len(idx), chunks=ch)
    parts += [(name + '.i', planes(d.astype('u4'))[:3], 0)] + [(f'{name}.p{a}', planes(zig(p[:, a]))[:3], 0) for a in range(3)] + [(name + '.n', nn.T.copy(), 0), (name + '.q', np.concatenate([planes(zig(q[:, a]))[:3] for a in range(2)]), 0), (name + '.c', C.T.copy(), 0), (name + '.e', E.T.copy(), 0), (name + '.t', T.T.copy(), 0)]
info['geo'] = geo; info['geoPng'] = png(f'{OUT}/shapes.png', parts); log('chunks', len(geo['solid']['chunks']), 'corners', geo['solid']['verts'])

# ---- light
L = B['L']; nl = len(L); S = 128; cols = 32; rows = math.ceil(nl / cols); atl = np.zeros((rows * S, cols * S), 'u1')
for i, v in enumerate(B['vis']): atl[i // cols * S:(i // cols + 1) * S, i % cols * S:(i % cols + 1) * S] = v.reshape(S, S)
GX, GY, GZ = B['GX'], B['GY'], B['GZ']; nx = len(GX)
L0 = B['L0'].clip(1e-7, 8); mx = L0.max(1); lum = np.round((mx / 8) ** .25 * 4095).astype('u2'); rat = np.round(L0 / mx[:, None] * 63).astype('u1'); d1 = np.round((B['L1'] * .5 + .5).clip(0, 1) * 127).astype('u1')
lo4 = (lum & 15).astype('u1'); lo4 = np.append(lo4, 0) if len(lo4) % 2 else lo4
info['lightPng'] = png(f'{OUT}/light.png', [('vis', atl, -cols * S), ('grid', (B['grid'] & 255).astype('u1').reshape(-1, 12), 12), ('gridh', (B['grid'] >> 8).astype('u1').reshape(-1, 12), 12), ('hi', (lum >> 4).astype('u1'), -nx), ('lo', lo4[::2] | lo4[1::2] << 4, 0), ('sky', np.round(B['sky'].clip(0, 1) * 63).astype('u1'), -nx)] + [(f'c{k}', rat[:, k], -nx) for k in range(3)] + [(f'd{k}', d1[:, k], -nx) for k in range(3)])
info['light'] = dict(lamps=[[round(float(x), 3) for x in l] for l in L], tile=S, cols=cols, rows=rows, cell=B['cellinfo'].tolist(), probe=[len(GX), len(GZ), len(GY), float(GX[0]), float(GZ[0]), 1.0], probeY=GY.tolist())
fl, sd, top, ao = B['floor'], B['sdf'], B['top'], B['ao']; FH, FW = fl.shape
top2 = top.reshape(FH // 2, 2, FW // 2, 2).max((1, 3))
info['groundPng'] = png(f'{OUT}/ground.png', [('floor', np.where(fl < -.7, 0, np.round(1 + (fl + .7) / .006)).clip(0, 255).astype('u1'), 1), ('sdf', np.round(sd * 100).clip(0, 255).astype('u1'), 1), ('top', np.round(np.sqrt(top.reshape(FH // 2, 2, FW // 2, 2).max((1, 3)).clip(0, 80) / 80) * 255).astype('u1'), 1)])
info['ground'] = dict(zip(['x', 'z', 'cell', 'w', 'h'], B['floorinfo'].tolist())); Image.fromarray(np.round(ao * 255).clip(0, 255).astype('u1')).save(f'{OUT}/contact.webp', quality=88, method=6 if not os.environ.get('FAST') else 1)
info['lines'] = [l['p'] for l in W.meta['lines']]; info['trains'] = W.meta['trains']; info['places'] = W.meta['places']; info['spots'] = W.spots
info['size'] = {f: os.path.getsize(f'{OUT}/{f}') for f in os.listdir(OUT) if f != 'world.json'}
json.dump(info, open(f'{OUT}/world.json', 'w'), separators=(',', ':')); np.savez_compressed(f'{os.path.dirname(sys.argv[2])}/reach.npz', reach=B['reach'])
log('all files', round(sum(os.path.getsize(f'{OUT}/{f}') for f in os.listdir(OUT)) / 1e6, 1), 'MB'); print({f: round(os.path.getsize(f'{OUT}/{f}') / 1e6, 2) for f in sorted(os.listdir(OUT))})
