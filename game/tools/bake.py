"""Work out how the light falls. python bake.py <world folder> <out.npz>
Lamps with shadows, bounced light in a grid of points, contact shading on the ground, shelter from rain, and where you can walk."""
import sys, ctypes, subprocess, tempfile, collections
from scipy import ndimage
from bake_common import *
import bake_common as bc
W = World(sys.argv[1]); OUT = sys.argv[2]; log('map loaded')
import extras; extras.add(W); log('extras added', len(W.I))

solid = W.keep & ~W.train & (W.kind[W.tm] == 0)
F = W.I[solid]; tm, to = W.tm[solid], W.to[solid]

# ---- cut big surfaces into small pieces, so each piece can hold its own light
def tess(F, tm, to):
    T = [W.P[F[:, k]].astype('f8') for k in range(3)]; X = [W.U[F[:, k]].astype('f8') for k in range(3)]; out = []
    while len(tm):
        e = np.stack([np.linalg.norm(T[(k + 1) % 3] - T[k], axis=1) for k in range(3)], 1); k = e.argmax(1); m = e.max(1); y = (T[0][:, 1] + T[1][:, 1] + T[2][:, 1]) / 3
        big = m > np.where(y < 7, 1.25, np.where(y < 20, 2.5, 5.)); d = ~big; out.append((*[t[d] for t in T], *[x[d] for x in X], tm[d], to[d]))
        T = [t[big] for t in T]; X = [x[big] for x in X]; k = k[big]; r = np.arange(len(k)); A = np.stack(T, 1); B = np.stack(X, 1)
        a, b, c = A[r, k], A[r, (k + 1) % 3], A[r, (k + 2) % 3]; ua, ub, uc = B[r, k], B[r, (k + 1) % 3], B[r, (k + 2) % 3]; mid, um = (a + b) / 2, (ua + ub) / 2
        T = [np.concatenate(q) for q in ((a, mid), (mid, b), (c, c))]; X = [np.concatenate(q) for q in ((ua, um), (um, ub), (uc, uc))]; tm = np.tile(tm[big], 2); to = np.tile(to[big], 2)
    return [np.concatenate(q) for q in zip(*out)]
ta, tb, tc, ua, ub, uc, cm, co = tess(F, tm, to); n = len(cm); ctr = (ta + tb + tc) / 3; cuv = (ua + ub + uc) / 3
g = np.cross(tb - ta, tc - ta); ar = np.linalg.norm(g, axis=1) / 2; g = (g / np.maximum(2 * ar, 1e-12)[:, None]).astype('f4'); log('light pieces', n)
bc.scene(np.stack([ta, tb, tc], 1).reshape(-1, 3), np.arange(n * 3).reshape(-1, 3)); log('scene ready')
alb = lin(W.paint[cm]); emi = lin(W.glow[cm]) * W.gain[cm][:, None]
for t in np.unique(W.map[cm]):
    if t >= 0: q = W.map[cm] == t; alb[q] *= W.small(t, cuv[q])
for t in np.unique(W.emap[cm]):
    if t >= 0: q = W.emap[cm] == t; emi[q] *= W.small(t, cuv[q], True)
two = np.array([x['side'] == 2 for x in W.meta['mats']])[cm]

# ---- lamps: [x y z, reach, r g b (light), kind] kind 1 shines downwards
L = [[*l['p'], l['d'] or min(14, np.sqrt(l['i'] / .03)), *(lin(hexc(l['c'])) * l['i']), 0] for l in W.meta['lights']]
L += [[x, y - .05, z, 21, *(lin(hexc('#%06x' % h)) * 95), 1] for x, y, z, h in W.meta['lamps']] + W.extra_lights
L = np.array(L, 'f4'); nl = len(L); log('lamps', nl)
NEAR = .3
def falloff(l, d): return np.clip(1 - (d / l[3]) ** 4, 0, 1) ** 2 / np.maximum(d * d, .06)
def aim(l, v): return 1 if l[7] == 0 else .12 + .88 * np.clip((-v[:, 1] + .05) / .65, 0, 1) ** 1.5     # v: lamp -> surface

# what each lamp can see, as a little square map of distances (octahedral)
S = 128
u = (np.arange(S) + .5) / S * 2 - 1; ox, oy = np.meshgrid(u, u); oz = 1 - np.abs(ox) - np.abs(oy); q = np.maximum(-oz, 0); D = np.stack([ox - np.sign(ox) * q, -oz, oy - np.sign(oy) * q], -1).reshape(-1, 3); D /= np.linalg.norm(D, axis=1)[:, None]; D = D.astype('f4')
def sees(i, k):
    out = []
    for j in range(i, nl, k): t, p = hit(L[j, :3] + D * NEAR, D); out.append((j, np.where(p < 0, 1e9, t + NEAR)))
    return out
vis = np.zeros((nl, S * S), 'u1')
for part in spread(sees, nl):
    for j, t in part: vis[j] = np.round(np.clip(t / L[j, 3], 0, 1) * 255)
log('lamp shadows')

# light that reaches each piece straight from a lamp; and which lamps matter in which 4 m square
CX0, CZ0, CS, CW, CH = -116, -136, 4, 58, 68; slab = np.digitize(ctr[:, 1], [3.2, 8.5])
cell = np.clip(((ctr[:, 0] - CX0) // CS).astype(int), 0, CW - 1) + CW * np.clip(((ctr[:, 2] - CZ0) // CS).astype(int), 0, CH - 1) + CW * CH * slab
tree_x = np.argsort(ctr[:, 0]); sx = ctr[tree_x, 0]
def direct(i, k):
    E = np.zeros((n, 3), 'f4'); W8 = []
    for j in range(i, nl, k):
        l = L[j]; c = tree_x[np.searchsorted(sx, l[0] - l[3]):np.searchsorted(sx, l[0] + l[3])]; v = ctr[c] - l[:3]; d = np.linalg.norm(v, axis=1); m = d < l[3]; c, v, d = c[m], v[m], d[m]; v = (v / np.maximum(d, 1e-4)[:, None]).astype('f4')
        cs = -(v * g[c]).sum(1); cs = np.where(two[c], np.abs(cs), cs); m = cs > 0; c, v, d, cs = c[m], v[m], d[m], cs[m]
        o = ctr[c] + g[c] * np.where((v * g[c]).sum(1) > 0, -1, 1)[:, None] * .02; t, p = hit(o, -v); m = (p < 0) | (t > d - NEAR - .03); c, v, d, cs = c[m], v[m], d[m], cs[m]
        e = cs * falloff(l, d) * aim(l, v); E[c] += e[:, None] * l[4:7]; W8.append((j, np.bincount(cell[c], e * l[4:7].max() * ar[c], CW * CH * 3)))
    return E, W8
E = np.zeros((n, 3), 'f4'); imp = np.zeros((nl, CW * CH * 3), 'f4')
for e, w8 in spread(direct, nl):
    E += e
    for j, b in w8: imp[j] += b
# people stand in mid-air, so also ask from points in the air
rng = np.random.default_rng(5); NA = 24
for s, (y0, y1) in enumerate([(.2, 2.2), (3.4, 6.5), (9, 14)]):
    ci = np.arange(CW * CH); pts = np.stack([CX0 + (ci % CW)[:, None] * CS + rng.uniform(0, CS, (CW * CH, NA)), rng.uniform(y0, y1, (CW * CH, NA)), CZ0 + (ci // CW)[:, None] * CS + rng.uniform(0, CS, (CW * CH, NA))], -1).reshape(-1, 3)
    for j in range(nl):
        l = L[j]; v = pts - l[:3]; d = np.linalg.norm(v, axis=1); m = np.where(d < l[3])[0]
        if not len(m): continue
        v = (v[m] / np.maximum(d[m], 1e-4)[:, None]).astype('f4'); t, p = hit(pts[m], -v); ok = (p < 0) | (t > d[m] - NEAR); m2 = m[ok]
        imp[j] += np.bincount(m2 // NA + CW * CH * s, falloff(l, d[m2]) * (aim(l, v[ok]) * np.ones(len(m2))) * l[4:7].max() * .5, CW * CH * 3)
LN = 12; order = np.argsort(-imp, 0)[:LN].T; val = np.take_along_axis(imp.T, order, 1); grid = np.where(val > .004, order + 1, 0).astype('u1'); assert nl < 255
log('lamps per square: most', int((grid > 0).sum(1).max()), 'average', round(float((grid > 0).sum(1).mean()), 1), '; squares where more than 12 reach', int((((imp > .004).sum(0)) > LN).sum()))

# ---- bounced light: a grid of points, each looking all around
GX, GZ = np.arange(-116, 117, 1.), np.arange(-136, 137, 1.); GY = np.array([.35, 1.2, 2.2, 3.5, 5.4, 8, 12, 18, 28, 42.]); nx, ny, nz = len(GX), len(GY), len(GZ)
PP = np.stack(np.meshgrid(GX, GY, GZ, indexing='ij'), -1).transpose(1, 2, 0, 3).reshape(-1, 3).astype('f4'); NR = 160; DR = bc.sphere(NR); np_ = len(PP)   # order: y, z, x
def look(i, k):
    idx = np.arange(np_ * i // k, np_ * (i + 1) // k); H = np.empty((len(idx), NR), 'i4'); back = np.zeros(len(idx), 'f4')
    for a in range(0, len(idx), 4000):
        s = idx[a:a + 4000]; t, p = hit(np.repeat(PP[s], NR, 0), np.tile(DR, (len(s), 1))); b = (p >= 0) & ((g[p] * np.tile(DR, (len(s), 1))).sum(1) > 0) & ~two[p]
        H[a:a + len(s)] = np.where(b, -2, p).reshape(-1, NR); back[a:a + len(s)] = b.reshape(-1, NR).mean(1)
    return H, back
r = spread(look, np_, 48); H = np.concatenate([x[0] for x in r]); back = np.concatenate([x[1] for x in r]); del r; log('light points looked around', H.size // 10**6, 'M rays')
up = np.maximum(DR[:, 1], 0); skyv = ((H == -1) * up).sum(1) / up.sum(); bad = back > .2
def gather(rad):
    R = np.vstack([rad, np.zeros((2, 3), 'f4')]).astype('f4'); L0 = np.empty((np_, 3), 'f4'); L1 = np.empty((np_, 3), 'f4')
    for a in range(0, np_, 40000):
        q = R[H[a:a + 40000]]; L0[a:a + 40000] = q.mean(1); lum = q @ np.array([.3, .5, .2], 'f4'); L1[a:a + 40000] = (lum[..., None] * DR).mean(1) / np.maximum(lum.mean(1), 1e-7)[:, None]
    return L0, L1
def heal(a):
    """Points inside walls borrow from the open points next to them."""
    v = a.reshape(ny, nz, nx, -1).copy(); ok = (~bad).reshape(ny, nz, nx).astype('f4')
    for _ in range(5):
        w = ok.copy(); s = v * ok[..., None]; num, den = s.copy(), w.copy()
        for ax in (1, 2): 
            for d in (1, -1): num += np.roll(s, d, ax); den += np.roll(w, d, ax)
        new = (ok == 0) & (den > 0); v[new] = num[new] / den[new][:, None]; ok[new] = 1
    return v.reshape(np_, -1)
def sample(a, p):
    x = np.stack([np.interp(p[:, 1], GY, np.arange(ny)), p[:, 2] - GZ[0], p[:, 0] - GX[0]]); v = a.reshape(ny, nz, nx, -1)
    return np.stack([ndimage.map_coordinates(v[..., k], x, order=1, mode='nearest') for k in range(v.shape[-1])], -1)
def ambient(L0, L1, p, nn):
    c = sample(L0, p); d = sample(L1, p); m = np.minimum(np.linalg.norm(d, axis=1), .98); q = .5 + .5 * (d * nn).sum(1) / np.maximum(m, 1e-4); pw = 1 + 2 * m; a = (1 - m) / (1 + m); return c * (a + (1 - a) * (pw + 1) * np.clip(q, 0, 1) ** pw)[:, None]
SKY = np.array([.055, .07, .085], 'f4'); bounce = np.zeros_like(E); sv = heal(skyv[:, None].astype('f4'))
skyE = sample(sv, ctr + g * .6) * SKY * (.5 + .5 * g[:, 1:2]).clip(0)
for it in range(3):
    L0, L1 = gather(emi + alb * (E / np.pi + bounce)); L0, L1 = heal(L0), heal(L1); bounce = ambient(L0, L1, ctr + g * .6, g) + (0 if it else 0) + skyE * .6
    log('bounce', it + 1, 'typical', np.round(np.median(L0[~bad & (PP[:, 1] < 3)], 0), 4), 'bright', np.round(np.percentile(L0, 99.5, 0), 2))

# ---- the ground: how high it is, what blocks a body, contact shading
so = tempfile.mkdtemp() + '/raster.so'; subprocess.check_call(['gcc', '-O3', '-shared', '-fPIC', '-o', so, os.path.join(os.path.dirname(os.path.abspath(__file__)), 'raster.c'), '-lm']); C = ctypes.CDLL(so)
FX0, FZ0, FC = -112., -132., .1; FW, FH = 2240, 2640
tri = np.stack([W.P[F[:, k]] for k in range(3)], 1).astype('f4'); glass = W.keep & ~W.train & (W.kind[W.tm] == 1); tg = np.stack([W.P[W.I[glass][:, k]] for k in range(3)], 1).astype('f4')
def slab_mask(ylo, yhi, c=.05):
    w, h = int(FW * FC / c), int(FH * FC / c); m = np.zeros((h, w), 'u1')
    for t in (tri, tg): C.raster(t.ctypes.data_as(ctypes.c_void_p), ctypes.c_long(len(t)), ctypes.c_double(ylo), ctypes.c_double(yhi), ctypes.c_double(FX0), ctypes.c_double(FZ0), ctypes.c_double(c), w, h, m.ctypes.data_as(ctypes.c_void_p))
    return m
body = slab_mask(.52, 1.72); sdf = ndimage.distance_transform_edt(body == 0) * .05; sdf = sdf.reshape(FH, 2, FW, 2).mean((1, 3)); log('walls')
gx, gz = np.meshgrid(FX0 + (np.arange(FW) + .5) * FC, FZ0 + (np.arange(FH) + .5) * FC)
def floorray(i, k):
    a, b = FH * i // k, FH * (i + 1) // k; o = np.stack([gx[a:b].ravel(), np.full((b - a) * FW, .5), gz[a:b].ravel()], -1); t, p = hit(o, np.tile(np.array([[0, -1, 0]], 'f4'), (len(o), 1))); y = np.where(p < 0, -9, .5 - t)
    o = np.stack([o[:, 0], np.full(len(o), 90.), o[:, 2]], -1); t2, p2 = hit(o, np.tile(np.array([[0, -1, 0]], 'f4'), (len(o), 1))); return y.astype('f4'), np.where(p2 < 0, 0, 90 - t2).astype('f4')
r = spread(floorray, FH); floor = np.concatenate([x[0] for x in r]).reshape(FH, FW); top = np.concatenate([x[1] for x in r]).reshape(FH, FW); log('floor and rooftops')
EDGE = (-105, 105, -125, 125); free = (sdf > .27) & (floor > -.7) & (gx > EDGE[0]) & (gx < EDGE[1]) & (gz > EDGE[2]) & (gz < EDGE[3])
lab, _ = ndimage.label(free); home = lab[int((0 - FZ0) / FC), int((0 - FX0) / FC)]; reach = lab == home; log('walkable m2', round(reach.sum() * FC * FC), 'floor heights', np.round(np.percentile(floor[reach], [0, 1, 50, 99, 100]), 2))
near = ndimage.binary_dilation(floor > -.7, iterations=1) & (sdf >= 0); NS = 40; hs = bc.sphere(NS * 2); hs = hs[hs[:, 1] > 0]
def contact(i, k):
    a, b = FH * i // k, FH * (i + 1) // k; out = np.ones((b - a) * FW, 'f4'); f = floor[a:b].ravel(); s = np.where((f > -.7))[0]; X, Z = gx[a:b].ravel(), gz[a:b].ravel(); R = np.random.default_rng(i)
    for c in range(0, len(s), 20000):
        q = s[c:c + 20000]; o = np.stack([X[q], f[q] + .015, Z[q]], -1); an = R.uniform(0, 6.283, len(q)); ca, sa = np.cos(an)[:, None], np.sin(an)[:, None]; d = np.stack([hs[:, 0] * ca - hs[:, 2] * sa, np.tile(hs[:, 1], (len(q), 1)), hs[:, 0] * sa + hs[:, 2] * ca], -1).reshape(-1, 3)
        t, p = hit(np.repeat(o, len(hs), 0), d); occ = np.where(p < 0, 0, np.clip(1 - t / 2.2, 0, 1) ** 1.5).reshape(-1, len(hs)); out[q] = 1 - (occ * hs[:, 1]).sum(1) / hs[:, 1].sum()
    return out
ao = np.concatenate(spread(contact, FH, 48)).reshape(FH, FW); ao = ndimage.gaussian_filter(ao, .8); log('contact shading', np.round(np.percentile(ao, [1, 10, 50]), 2))
np.savez(OUT, L=L, vis=vis, grid=grid.reshape(3, CH, CW, LN), L0=L0.astype('f4'), L1=L1.astype('f4'), sky=sv[:, 0].astype('f4'), GX=GX, GY=GY, GZ=GZ, sdf=sdf.astype('f4'), floor=floor, top=top, ao=ao.astype('f4'), reach=reach, cellinfo=[CX0, CZ0, CS, CW, CH, LN], floorinfo=[FX0, FZ0, FC, FW, FH])
log('saved', round(os.path.getsize(OUT) / 1e6), 'MB')
