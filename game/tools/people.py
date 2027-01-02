"""Make Jack, Vera and Mara. python people.py <makehuman/data folder> <out.npz> [name]
The body is MakeHuman's (CC0). Coats, dress, trousers, shoes and hair are shaped here as solid volumes and turned into surfaces."""
import sys, json, os, time; sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import numpy as np
from scipy.spatial import cKDTree, ConvexHull
from scipy import ndimage, sparse
from skimage.measure import marching_cubes
import fast_simplification
MH, OUT = sys.argv[1], sys.argv[2]; T0 = time.time()
def log(*a): print(f'[{time.time() - T0:5.1f}s]', *a, flush=True)
S = lambda a, b, x: (lambda t: t * t * (3 - 2 * t))(np.clip((x - a) / (b - a), 0, 1))
rng = np.random.default_rng(4)

# ---- MakeHuman: mesh, groups, skeleton
V0, faces, fgroup, g = [], [], [], ''
for line in open(f'{MH}/3dobjs/base.obj'):
    t = line.split()
    if not t: continue
    if t[0] == 'v': V0.append([float(x) for x in t[1:4]])
    elif t[0] == 'g': g = t[1]
    elif t[0] == 'f': q = [int(x.split('/')[0]) - 1 for x in t[1:]]; faces.append(q); fgroup.append(g)
V0 = np.array(V0) * .1; tris = np.array([t for q in faces for t in ([q[:3], [q[0], q[2], q[3]]] if len(q) == 4 else [q])]); tgroup = np.array([gr for q, gr in zip(faces, fgroup) for _ in range(len(q) - 2)])
rig = json.load(open(f'{MH}/rigs/default.mhskel')); wj = json.load(open(f'{MH}/rigs/default_weights.mhw'))['weights']; names = list(rig['bones']); nb = len(names); ix = {b: i for i, b in enumerate(names)}
W0 = np.zeros((len(V0), nb), 'f4')
for b, l in wj.items():
    a = np.array(l); W0[a[:, 0].astype(int), ix[b]] = a[:, 1]
W0 /= np.maximum(W0.sum(1, keepdims=True), 1e-9)
def target(p):
    d = np.zeros_like(V0)
    for line in open(f'{MH}/targets/{p}.target'):
        if line[0] in '#\n': continue
        i, *x = line.split(); d[int(i)] = [float(v) * .1 for v in x]
    return d
def parents(b):
    while b: yield b; b = rig['bones'][b]['parent']
SIDE = {'L': 1, 'R': -1}
BN = ['hips', 'spine', 'chest', 'neck', 'head'] + [f'{n}{s}' for s in 'LR' for n in ('clav', 'arm', 'fore', 'hand', 'fing')] + [f'{n}{s}' for s in 'LR' for n in ('thigh', 'shin', 'foot', 'toe')]
BI = {b: i for i, b in enumerate(BN)}; PARENT = dict(spine='hips', chest='spine', neck='chest', head='neck')
for s in 'LR': PARENT |= {f'clav{s}': 'chest', f'arm{s}': f'clav{s}', f'fore{s}': f'arm{s}', f'hand{s}': f'fore{s}', f'fing{s}': f'hand{s}', f'thigh{s}': 'hips', f'shin{s}': f'thigh{s}', f'foot{s}': f'shin{s}', f'toe{s}': f'foot{s}'}
HEAD = dict(hips='root', spine='spine04', chest='spine02', neck='neck01', head='head')
for s in 'LR': HEAD |= {f'clav{s}': f'clavicle.{s}', f'arm{s}': f'upperarm01.{s}', f'fore{s}': f'lowerarm01.{s}', f'hand{s}': f'wrist.{s}', f'fing{s}': f'finger3-1.{s}', f'thigh{s}': f'upperleg01.{s}', f'shin{s}': f'lowerleg01.{s}', f'foot{s}': f'foot.{s}', f'toe{s}': f'toe2-1.{s}'}
def mine(b):
    s = b[-1] if b[-2:] in ('.L', '.R') else ''; ch = list(parents(b))
    if 'head' in ch: return 'head'
    for k, v in (('finger1', 'hand'), ('finger', 'fing'), ('metacarpal', 'hand'), ('wrist', 'hand'), ('lowerarm', 'fore'), ('upperarm', 'arm'), ('shoulder01', 'clav'), ('clavicle', 'clav'), ('toe', 'toe'), ('foot', 'foot'), ('lowerleg', 'shin'), ('upperleg', 'thigh')):
        if b.startswith(k): return v + s
    return 'neck' if b.startswith('neck') else 'chest' if b in ('spine01', 'spine02') or b.startswith('breast') else 'spine' if b in ('spine03', 'spine04') else 'hips'
MAP = np.zeros((nb, len(BN)), 'f4')
for b in names: MAP[ix[b], BI[mine(b)]] = 1
def rot(axis, a): x, y, z = axis / np.linalg.norm(axis); c, s = np.cos(a), np.sin(a); C = 1 - c; return np.array([[c + x * x * C, x * y * C - z * s, x * z * C + y * s], [y * x * C + z * s, c + y * y * C, y * z * C - x * s], [z * x * C - y * s, z * y * C + x * s, c + z * z * C]])

# ---- surfaces
class Mesh:
    def __init__(s, V, F, **a): s.V, s.F, s.a = np.asarray(V, 'f8'), np.asarray(F, 'i8'), a
    def normals(s): a, b, c = (s.V[s.F[:, k]] for k in range(3)); n = np.cross(b - a, c - a); N = np.zeros_like(s.V); [np.add.at(N, s.F[:, k], n) for k in range(3)]; return N / np.maximum(np.linalg.norm(N, axis=1, keepdims=True), 1e-12)
    def clip(s, f):
        """Keep the part where f > 0, cutting triangles cleanly."""
        v = f(s.V) if callable(f) else f; v = np.where(np.abs(v) < 1e-7, 1e-7, v); pos = v[s.F] > 0; k = pos.sum(1); V, F = list(s.V), [s.F[k == 3]]; cache = {}
        def cut(i, j):
            e = (min(i, j), max(i, j))
            if e not in cache: t = v[i] / (v[i] - v[j]); cache[e] = len(V); V.append(s.V[i] + t * (s.V[j] - s.V[i]))
            return cache[e]
        new = []
        for f, p in zip(s.F[(k == 1) | (k == 2)], pos[(k == 1) | (k == 2)]):
            r = int(np.argmax(p)) if p.sum() == 1 else int(np.argmin(p)); a, b, c = f[r], f[(r + 1) % 3], f[(r + 2) % 3]; ab, ac = cut(a, b), cut(a, c)
            new += [[a, ab, ac]] if p.sum() == 1 else [[ab, b, c], [ab, c, ac]]
        F = np.concatenate([F[0], np.array(new, 'i8').reshape(-1, 3)]); u, inv = np.unique(F, return_inverse=True); return Mesh(np.array(V)[u], inv.reshape(-1, 3))
    def lap(s): i = np.concatenate([s.F[:, [0, 1]], s.F[:, [1, 2]], s.F[:, [2, 0]]]); n = len(s.V); A = sparse.coo_matrix((np.ones(len(i) * 2), (np.r_[i[:, 0], i[:, 1]], np.r_[i[:, 1], i[:, 0]])), (n, n)).tocsr(); A.data[:] = 1; return sparse.diags(1 / np.maximum(np.asarray(A.sum(1)).ravel(), 1)) @ A
    def smooth(s, n, k=.5):
        L = s.lap()
        for _ in range(n): s.V = s.V + k * (L @ s.V - s.V); s.V = s.V - (k + .03) * (L @ s.V - s.V)
        return s
def neat(m, n=24):
    """Even out the cut edges."""
    e = np.sort(np.concatenate([m.F[:, [0, 1]], m.F[:, [1, 2]], m.F[:, [2, 0]]]), 1); u, c = np.unique(e, axis=0, return_counts=True); b = u[c == 1]; k = len(m.V)
    if not len(b): return m
    A = sparse.coo_matrix((np.ones(len(b) * 2), (np.r_[b[:, 0], b[:, 1]], np.r_[b[:, 1], b[:, 0]])), (k, k)).tocsr(); g = np.asarray(A.sum(1)).ravel(); i = g > 1; D = sparse.diags(np.where(i, 1 / np.maximum(g, 1), 0)) @ A; V = m.V.copy()
    for q in range(n): d = D @ V - V; V[i] += (.5 if q % 2 == 0 else -.47) * d[i]
    m.V = V; return m
def biggest(m):
    from scipy.sparse.csgraph import connected_components; k = len(m.V); A = sparse.coo_matrix((np.ones(len(m.F) * 2), (np.r_[m.F[:, 0], m.F[:, 1]], np.r_[m.F[:, 1], m.F[:, 2]])), (k, k)); _, l = connected_components(A, directed=False); f = l[m.F[:, 0]]; F = m.F[f == np.bincount(f).argmax()]; u, inv = np.unique(F, return_inverse=True); return Mesh(m.V[u], inv.reshape(-1, 3))
def less(m, n): return m if len(m.F) <= n else Mesh(*fast_simplification.simplify(m.V.astype('f4'), m.F.astype('i4'), target_count=int(n), agg=5))
def grid(lo, hi, h): ax = [np.arange(lo[k], hi[k] + h, h) for k in range(3)]; return ax, np.stack(np.meshgrid(*ax, indexing='ij'), -1)
def surface(F, ax, h, keep=None):
    F = np.pad(F, 1, constant_values=.05); V, T, _, _ = marching_cubes(F, 0, spacing=(h,) * 3, gradient_direction='ascent'); return Mesh(V + [a[0] - h for a in ax], T)
def cloud(V, F, n=90000):
    a, b, c = (V[F[:, k]] for k in range(3)); cr = np.cross(b - a, c - a); A = np.linalg.norm(cr, axis=1); i = rng.choice(len(F), n, p=A / A.sum()); r1, r2 = np.sqrt(rng.random((2, n, 1))[0]), rng.random((n, 1)); return (1 - r1) * a[i] + r1 * (1 - r2) * b[i] + r1 * r2 * c[i], cr[i] / np.maximum(A[i], 1e-12)[:, None]
class Whole: tree = None
def whole(V, F): p, Whole.n = cloud(V, F, 160000); Whole.p = p; Whole.tree = cKDTree(p)
def dist(V, F, P, n=90000):
    """Distance to a part of the body, negative inside the body."""
    p, _ = cloud(V, F, n); sh = P.shape[:-1]; Q = P.reshape(-1, 3); d, _ = cKDTree(p).query(Q, workers=-1, distance_upper_bound=.17); d = np.minimum(d, .17); near = np.where(d < .17)[0]; _, i = Whole.tree.query(Q[near], k=6, workers=-1); inn = np.zeros(len(Q), bool); inn[near] = ((Q[near][:, None] - Whole.p[i]) * Whole.n[i]).sum(-1).mean(1) < 0; return np.where(inn, -d, d).reshape(sh)
def poly(h, X, Z):
    """Signed distance to a closed outline."""
    a, b = h, np.roll(h, -1, 0); P = np.stack([X, Z], -1)[..., None, :]; e = b - a; t = np.clip(((P - a) * e).sum(-1) / (e * e).sum(-1), 0, 1); d = np.sqrt(((P - a - t[..., None] * e) ** 2).sum(-1)).min(-1)
    c = e[:, 0] * (P[..., 1] - a[:, 1]) - e[:, 1] * (P[..., 0] - a[:, 0]); return np.where((c > 0).all(-1) | (c < 0).all(-1), -d, d)
def hull(p): h = p[ConvexHull(p).vertices]; return h
def smin(a, b, k): t = np.clip(.5 + .5 * (b - a) / k, 0, 1); return b + (a - b) * t - k * t * (1 - t)
def wob(a, f, s=0): return sum(np.sin(a * f * k + s * 1.7 * k + k * k) / k for k in (1, 2.3, 3.7)) / 1.7

WHO = {
    'jack': dict(sex='male', old=.62, h=1.84, coat=[.060, .060, .064], hem=.50, off=.030, flare=.055, sleeve=.019, shirt=[.80, .77, .70], open=[.052, .050, .062], legs=[.045, .047, .052], shoe=[.05, .045, .045], skin=[.74, .55, .45], hair=[.13, .115, .105], grey=.55, style='back', stub=.35),
    'vera': dict(sex='female', old=.14, h=1.70, dress=[.335, .045, .095], hem=.33, skin=[.86, .68, .59], shoe=[.34, .03, .05], hair=[.74, .58, .37], grey=0, style='bob', lips=[.62, .07, .10]),
    'mara': dict(sex='female', old=.05, h=1.67, coat=[.075, .085, .125], hem=.50, off=.030, flare=.060, sleeve=.019, shirt=[.45, .46, .47], cardigan=[.34, .20, .11], open=[.050, .046, .060], legs=[.10, .11, .15], shoe=[.06, .055, .055], skin=[.85, .67, .58], hair=[.64, .50, .32], grey=0, style='long'),
}
def build(who):
    o = WHO[who]; sex = o['sex']; y, a = 1 - o['old'], o['old']
    V = V0 + y * (target(f'macrodetails/caucasian-{sex}-young') + target(f'macrodetails/universal-{sex}-young-averagemuscle-averageweight')) + a * (target(f'macrodetails/caucasian-{sex}-old') + target(f'macrodetails/universal-{sex}-old-averagemuscle-averageweight'))
    body = tgroup == 'body'; bv = np.unique(tris[body]); lo = V[bv, 1].min(); V = V - [0, lo, 0]; V *= o['h'] / V[bv, 1].max()
    J = {k: V[v].mean(0) for k, v in rig['joints'].items()}; head = lambda b: J[rig['bones'][b]['head']]; tail = lambda b: J[rig['bones'][b]['tail']]
    # bring the arms down and let the fingers curl, so the clothes are made for a walking body
    R = {b: np.eye(3) for b in names}
    for s in 'LR':
        sg = SIDE[s]; d = head(f'lowerarm01.{s}') - head(f'upperarm01.{s}'); now = np.arctan2(abs(d[0]), -d[1]); R[f'upperarm01.{s}'] = rot(np.array([0, 0, 1.]), -sg * (now - np.radians(17))); R[f'clavicle.{s}'] = rot(np.array([0, 0, 1.]), -sg * .03); R[f'lowerarm01.{s}'] = rot(np.array([1., 0, 0]), -.20)
        wr = head(f'wrist.{s}'); i_, l_ = head(f'finger2-1.{s}') - wr, head(f'finger5-1.{s}') - wr; palm = -sg * np.cross(i_, l_); palm /= np.linalg.norm(palm); mid_ = tail(f'finger3-1.{s}') - head(f'finger3-1.{s}'); mid_ /= np.linalg.norm(mid_)
        for f in range(1, 6):
            for k in range(1, 4):
                d = tail(f'finger{f}-{k}.{s}') - head(f'finger{f}-{k}.{s}'); d /= np.linalg.norm(d); q = np.cross(d, palm); R[f'finger{f}-{k}.{s}'] = rot(q, {1: (.10, .25, .30), 2: (.26, .44, .30), 3: (.34, .52, .34), 4: (.40, .56, .36), 5: (.44, .56, .36)}[f][k - 1])
                if k == 1 and f > 1: ang = np.arctan2(np.cross(d, mid_) @ palm, d @ mid_); R[f'finger{f}-{k}.{s}'] = R[f'finger{f}-{k}.{s}'] @ rot(palm, ang * .75)
        palms = globals().setdefault('_palm', {}); palms[s] = palm
    G = {}
    def world(b):
        if b not in G:
            p = rig['bones'][b]['parent']; A, t = world(p) if p else (np.eye(3), np.zeros(3)); h = head(b); M = A @ R[b]; G[b] = (M, A @ h + t - M @ h)
        return G[b]
    for s in 'LR':
        sg = SIDE[s]; f = head(f'wrist.{s}') - head(f'lowerarm01.{s}'); f /= np.linalg.norm(f); M = world(f'lowerarm01.{s}')[0]; f2, p2 = M @ f, M @ _palm[s]; t = np.array([-sg, 0, -.30]); t = t - (t @ f2) * f2; p2 = p2 - (p2 @ f2) * f2; ang = np.arctan2(np.cross(p2, t) @ f2, p2 @ t); log(who, s, 'palm turned by', round(np.degrees(ang)))
        G.clear(); R[f'lowerarm02.{s}'] = rot(f, ang * .5); R[f'wrist.{s}'] = rot(f, ang * .5)
    A = np.stack([np.hstack([world(b)[0], world(b)[1][:, None]]) for b in names]); moved = lambda P, w: np.einsum('nb,bij,nj->ni', w, A, np.c_[P, np.ones(len(P))]); V = moved(V, W0); JP = {b: (A[ix[HEAD[b]]] @ np.r_[head(HEAD[b]), 1]) for b in BN}
    tip = {s: A[ix[f'finger3-3.{s}']] @ np.r_[tail(f'finger3-3.{s}'), 1] for s in 'LR'}; toe = {s: tail(f'toe2-3.{s}') for s in 'LR'}; crown = V[bv, 1].max()
    lift = .024 if o.get('coat') else .030; V[:, 1] += lift; JP = {k: v + [0, lift, 0] for k, v in JP.items()}; toe = {s: v + [0, lift, 0] for s, v in toe.items()}; tip = {s: v + [0, lift, 0] for s, v in tip.items()}; crown += lift
    W = W0 @ MAP; dom = W.argmax(1); inb = np.zeros(len(V), bool); inb[bv] = True; has = lambda *b: inb & np.isin(dom, [BI[x] for x in b]); sub = lambda m: tris[body][m[tris[body]].all(1)]
    out = []; whole(V, tris[body])
    def skin(P, allow, k=16, sig=.022):
        m = np.where(inb & np.isin(dom, [BI[x] for x in allow]))[0]; d, i = cKDTree(V[m]).query(P, k=k); w = np.exp(-((d - d[:, :1]) / sig) ** 2); return np.einsum('nk,nkb->nb', w / w.sum(1, keepdims=True), W[m][i])
    def put(m, paint, rough, kind, w, soft=0., wet=1.): out.append((m, np.broadcast_to(paint, (len(m.V), 3)).copy(), np.full(len(m.V), rough) if np.isscalar(rough) else rough, kind, w, soft, wet))
    arms = [f'{n}{s}' for s in 'LR' for n in ('arm', 'fore')]; trunk = ['hips', 'spine', 'chest', 'clavL', 'clavR', 'thighL', 'thighR']; yhip = JP['thighL'][1]; ywaist = JP['spine'][1] + .06; yneck = JP['neck'][1]; yknee = JP['shinL'][1]
    # ---- garments that hang from the shoulders
    def slices(mask, ys, xz, off):
        P = cloud(V, sub(mask), 60000)[0]; X, Z = np.meshgrid(*xz, indexing='ij'); F = np.full((len(xz[0]), len(ys), len(xz[1])), .3)
        for j, yy in enumerate(ys):
            q = P[np.abs(P[:, 1] - yy) < .006][:, [0, 2]]
            if len(q) > 5: F[:, j] = poly(hull(q), X, Z) - off(yy)
        return F
    h = .009; hasCoat = 'coat' in o; hasDress = 'dress' in o
    if hasCoat:
        ax, P = grid([-.48, o['hem'] - .03, -.27], [.48, yneck + .10, .30], h); ys = ax[1]; tr = has(*trunk, 'neck'); bp = cloud(V, sub(tr), 60000)[0]; H = hull(bp[np.abs(bp[:, 1] - yhip) < .03][:, [0, 2]]); cen = H.mean(0); X, Z = np.meshgrid(ax[0], ax[2], indexing='ij')
        off = lambda yy: o['off'] + .006 * S(ywaist + .1, yhip, yy) - .012 * S(yneck - .06, yneck + .02, yy); F = slices(tr & (V[:, 1] > yhip - .03), ys, (ax[0], ax[2]), off); base = poly(H, X, Z)
        ych = JP['clavL'][1] - .13; top_ = poly(hull(bp[np.abs(bp[:, 1] - ych) < .02][:, [0, 2]]), X, Z); ease_ = .010 if who == 'jack' else .020
        for j, yy in enumerate(ys):
            if yhip < yy < ych: k = (yy - yhip) / (ych - yhip); F[:, j] = smin(F[:, j], (1 - k) * base + k * top_ - off(yy) + ease_ * 4 * k * (1 - k), .02)
            if yy < yhip + .10: k = np.clip((yhip + .10 - yy) / (yhip + .10 - o['hem']), 0, 1); skirt = base - off(yy) - o['flare'] * k ** 1.1; q = S(yhip - .05, yhip + .10, yy); F[:, j] = (1 - q) * skirt + q * np.minimum(F[:, j], .3) if yy > yhip - .03 else skirt
        for s in 'LR':
            m = has(f'clav{s}', f'arm{s}', f'fore{s}') | (has(f'hand{s}') & (np.linalg.norm(V - JP[f'hand{s}'], axis=1) < .05)); D = dist(V, sub(m), P, 30000); d = JP[f'hand{s}'] - JP[f'fore{s}']; t = ((P - JP[f'fore{s}']) @ d) / (d @ d); F = smin(F, D - o['sleeve'] - .006 * S(.1, 1, t), .035)
        F = ndimage.gaussian_filter(F, 1.5); m = surface(F, ax, h)
        # the front stays open: shirt, lapels; the neck and the sleeves are open too
        def front(Q): yy = Q[:, 1]; w = np.interp(yy, [o['hem'], ywaist, yneck - .10, yneck + .04], [o['open'][2] + .012, o['open'][1], o['open'][0] + .012, .075]); return np.where(Q[:, 2] > .0, np.abs(Q[:, 0]) - w, 1)
        nk = JP['neck']; m = m.clip(lambda Q: Q[:, 1] - o['hem'] - .004 * np.sin(np.arctan2(Q[:, 0], Q[:, 2]) * 5)).clip(front).clip(lambda Q: np.hypot(Q[:, 0] / 1.02, (Q[:, 2] - nk[2]) / 1.06) - np.where(Q[:, 2] < nk[2], .056, .072) - 1.15 * np.maximum(Q[:, 1] - yneck + .002, 0))
        for s in 'LR': d = JP[f'hand{s}'] - JP[f'fore{s}']; d /= np.linalg.norm(d); m = m.clip(lambda Q, d=d, s=s: .005 - np.where(np.linalg.norm(Q - JP[f'hand{s}'] - ((Q - JP[f'hand{s}']) @ d)[:, None] * d, axis=1) < .085, (Q - JP[f'hand{s}']) @ d, -1))
        m = m.clip(lambda Q: np.where(Q[:, 2] < nk[2], np.abs(Q[:, 0]) - .012 * np.clip((yhip - .06 - Q[:, 1]) / (yhip - .06 - o['hem']), -1, 1), 1))   # the slit at the back
        m = neat(less(neat(biggest(m).smooth(6)), 15000), 8); wT = skin(m.V, trunk); dA = np.minimum(*[dist(V, sub(has(f'arm{s}', f'fore{s}')), m.V, 20000) for s in 'LR']); wA = skin(m.V, trunk + arms, sig=.03); far_ = S(.0, .05, dA - .03)[:, None]; w = wA * (1 - far_) + wT * far_; L = m.lap()
        for _ in range(14): w = .5 * w + .5 * (L @ w)
        put(m, o['coat'], .92, 1, w, 1.)
        surf = cKDTree(m.V); nn = m.normals()
        def lay(pts, lift_):  # put points on the coat, a little above it
            d, i = surf.query(pts, k=6); w_ = 1 / (d + .004); w_ /= w_.sum(1, keepdims=True); b = (m.V[i] * w_[..., None]).sum(1); q = (nn[i] * w_[..., None]).sum(1); q /= np.linalg.norm(q, axis=1, keepdims=True); return b + q * np.reshape(lift_, (-1, 1)), (w[i] * w_[..., None]).sum(1)
        def strip(rows, paint=None):  # rows: list of equally long point rows -> a cloth strip
            r = np.array(rows); a_, b_ = r.shape[:2]; i = np.arange(a_ * b_).reshape(a_, b_); q = np.stack([i[:-1, :-1], i[1:, :-1], i[1:, 1:], i[:-1, 1:]], -1).reshape(-1, 4); return Mesh(r.reshape(-1, 3), np.r_[q[:, [0, 1, 2]], q[:, [0, 2, 3]]])
        for s in (1, -1):  # lapels
            yy = np.linspace(ywaist + .03, yneck - .022, 22); t = (yy - yy[0]) / (yy[-1] - yy[0]); wid = .010 + .070 * np.minimum(t * 1.2, 1) - .045 * S(.86, 1., t); inner = np.interp(yy, [ywaist, yneck - .10, yneck + .04], [o['open'][1], o['open'][0] + .012, .075]); rows = []
            for u in np.linspace(0, 1, 6): x = s * (inner - .002 + wid * u); fv = m.V[(m.V[:, 2] > .02) & (s * m.V[:, 0] > 0)]; kd_ = cKDTree(fv[:, :2]); d_, i_ = kd_.query(np.stack([x, yy], 1), k=10); g_ = 1 / (d_ + .006); z = ndimage.gaussian_filter1d((fv[i_, 2] * g_).sum(1) / g_.sum(1), 1.5); rows.append(np.stack([x, yy, z + .006 + .009 * np.sin(np.pi * min(u, .92))], 1))
            l = strip(rows); _, lw = lay(l.V, 0); put(l, np.array(o['coat']) * 1.12, .85, 1, lw, 1.)
        an = np.linspace(-2.55, 2.55, 50); rows = []  # collar: stands up at the back of the neck, folds over and lies down towards the front
        for r_, up_ in ((.094, -.075), (.083, -.046), (.071, -.012), (.067, .016), (.069, .030), (.079, .034), (.093, .012), (.105, -.016), (.110, -.024)):
            x, z = np.sin(an), -np.cos(an); q = (1 - np.cos(an)) / 2; rows.append(np.stack([x * (r_ + .012 * q), yneck + .040 + up_ * (1 - .55 * q) - .088 * q ** 1.25, nk[2] + .004 + z * (r_ * 1.06 + .020 * q)], 1))
        c = strip(rows); put(c, np.array(o['coat']) * 1.08, .88, 1, skin(c.V, trunk + ['neck']) * .8 + .2 * skin(c.V, ['chest', 'clavL', 'clavR']), 1.)
    if hasDress:
        ax, P = grid([-.36, o['hem'] - .03, -.27], [.36, yneck + .02, .30], h); ys = ax[1]; tr = has(*trunk); X, Z = np.meshgrid(ax[0], ax[2], indexing='ij'); bp = cloud(V, sub(tr), 60000)[0]; H = hull(bp[np.abs(bp[:, 1] - yhip) < .03][:, [0, 2]]); base = poly(H, X, Z); F = slices(tr & (V[:, 1] > yhip - .03), ys, (ax[0], ax[2]), lambda yy: .006); T = dist(V, sub(has(*trunk)), P, 60000) - .007; F = np.where(ys[None, :, None] > ywaist + .06, .35 * F + .65 * T, F)
        for j, yy in enumerate(ys):
            if yy < yhip + .12: k = np.clip((yhip + .03 - yy) / (yhip + .03 - o['hem']), 0, 1); an = np.arctan2(X, Z); fold = .012 * k * np.sin(an * 7 + 1.3 * np.sin(an * 2)); skirt = base - .008 - .075 * k ** 1.15 - fold; q = S(yhip - .04, yhip + .12, yy); F[:, j] = (1 - q) * skirt + q * np.minimum(F[:, j], .3) if yy > yhip - .03 else skirt
        m = surface(ndimage.gaussian_filter(F, 1.3), ax, h); ybust = JP['clavL'][1] - .115
        front = lambda z: np.clip(z / .12 + .5, 0, 1) ** 2 * (3 - 2 * np.clip(z / .12 + .5, 0, 1)); neckline = lambda Q: (lambda f, a, b: a * f + b * (1 - f))(front(Q[:, 2]), ybust + .012 + .25 * np.minimum(np.abs(Q[:, 0]), .11) - 1.9 * np.maximum(np.abs(Q[:, 0]) - .11, 0), ybust - .075 + .05 * np.minimum(np.abs(Q[:, 0]) / .1, 1)); m = neat(less(neat(biggest(m).smooth(5)), 12000), 12).clip(lambda Q: Q[:, 1] - o['hem'] - .008 * np.sin(np.arctan2(Q[:, 0], Q[:, 2]) * 3)).clip(lambda Q: neckline(Q) - Q[:, 1]); m = biggest(m); low = np.clip((m.V[:, 1] - neckline(m.V) + .05) / .05, 0, 1); d_ = dist(V, sub(has(*trunk)), m.V, 60000); m.V = m.V + m.normals() * (np.maximum(.0065 - d_, 0) * low)[:, None]; w = skin(m.V, ['hips', 'spine', 'chest', 'thighL', 'thighR']); L = m.lap()
        for _ in range(10): w = .5 * w + .5 * (L @ w)
        put(m, o['dress'], .42, 6, w, .4)
        for s in (1, -1):  # thin straps over the shoulders
            t = np.linspace(0, 1, 26); x = s * (.085 + .012 * np.sin(np.pi * t)); z = .17 - .36 * t; top = V[has(*trunk)]; pts = np.stack([x, np.full(26, yneck + .15), z], 1); kd = cKDTree(top[:, [0, 2]])
            yy = np.array([top[np.linalg.norm(top[:, [0, 2]] - [a_, b_], axis=1) < .022][:, 1].max(initial=0) for a_, b_ in zip(x, z)]); ok = yy > ybust - .09; c = np.stack([x, yy + .003, z], 1)[ok]; c[:, 1] = ndimage.gaussian_filter1d(c[:, 1], 1.2); q = np.concatenate([c + [-.004, 0, 0], c + [.004, 0, 0]]); k = len(c); i = np.arange(k - 1); put(Mesh(q, np.r_[np.stack([i, i + 1, i + k], 1), np.stack([i + 1, i + k + 1, i + k], 1)]), np.array(o['dress']) * .9, .4, 6, skin(q, trunk), 0.)
    # ---- shirt or jumper, trousers, shoes
    if hasCoat:
        tr = has('spine', 'chest', 'clavL', 'clavR', 'hips', 'neck'); ax, P = grid([-.20, ywaist - .035, -.02], [.20, yneck + .07, .26], .008); D = ndimage.gaussian_filter(dist(V, sub(tr), P, 50000) - .010, 1.2); m = surface(D, ax, .008).clip(lambda Q: Q[:, 2] - .03).clip(lambda Q: np.where(Q[:, 1] > yneck - .13, np.abs(Q[:, 0]) - (.012 + .36 * np.maximum(Q[:, 1] - (yneck - .13), 0)), 1) if who == 'jack' else np.hypot(Q[:, 0], Q[:, 1] - yneck - .035) - .082)
        m = biggest(m.smooth(4).clip(lambda Q: .118 - np.abs(Q[:, 0]))); m = less(m, 3000); put(m, o['shirt'], .9, 2, skin(m.V, trunk + ['neck']))
        if 'cardigan' in o: m2 = Mesh(m.V + m.normals() * .006, m.F).clip(lambda Q: np.abs(Q[:, 0]) - .020 - .10 * np.maximum(Q[:, 1] - ywaist, 0)); put(m2, o['cardigan'], .95, 1, skin(m2.V, trunk), 1.)
        ax, P = grid([-.26, .02, -.22], [.26, ywaist + .04, .24], h); F = None
        for s in 'LR':
            leg = has(f'thigh{s}', f'shin{s}') & (V[:, 1] > .05); f_ = slices(leg, ax[1], (ax[0], ax[2]), lambda yy: .009 + .010 * S(yknee, .12, yy)); q = cloud(V, sub(leg), 40000)[0]; q = q[np.abs(q[:, 1] - .16) < .01][:, [0, 2]]; X, Z = np.meshgrid(ax[0], ax[2], indexing='ij'); an = poly(hull(q), X, Z)
            for j, yy in enumerate(ax[1]):
                if yy < .16: f_[:, j] = an - .019
            F = f_ if F is None else np.minimum(F, f_)
        F = smin(F, slices(has('hips', 'spine', 'thighL', 'thighR') & (V[:, 1] > yhip - .05), ax[1], (ax[0], ax[2]), lambda yy: .010), .012); m = surface(ndimage.gaussian_filter(F, 1.2), ax, h).clip(lambda Q: Q[:, 1] - .045).clip(lambda Q: ywaist + .02 - Q[:, 1]); m = less(m.smooth(5), 7000); w = skin(m.V, ['hips', 'spine', 'thighL', 'shinL', 'thighR', 'shinR'], sig=.03); put(m, o['legs'], .88, 3, w)
    for s in 'LR':
        ft = has(f'foot{s}', f'toe{s}') | (has(f'shin{s}') & (V[:, 1] < .14)); q = V[ft]; c = q.mean(0); ax, P = grid([c[0] - .09, -.012, c[2] - .19], [c[0] + .09, .17, c[2] + .19], .006); D = dist(V, sub(ft), P, 30000)
        D = ndimage.grey_closing(D, size=(5, 5, 5)) if False else ndimage.gaussian_filter(D, 2.2) - .007; X, Z = np.meshgrid(ax[0], ax[2], indexing='ij'); low = V[ft & (V[:, 1] < lift + .035)][:, [0, 2]]; sole = poly(hull(low), X, Z) - .006; yy = P[..., 1]; slab = np.maximum(sole[:, None, :], np.maximum(yy - lift - .012, .001 - yy)); heel = .30 * (1 - S(c[2] - .055, c[2] - .045, P[..., 2])) ; arch = np.where((P[..., 2] > c[2] - .05) & (P[..., 2] < c[2] + .03), np.maximum(slab, .010 - yy), slab); top = np.maximum(D, .004 - yy)
        D = smin(top, arch, .006); m = surface(ndimage.gaussian_filter(D, .7), ax, .006); m = m.clip(lambda Q: (.118 if hasCoat else np.interp(Q[:, 2], [c[2] - .10, c[2] - .05, c[2] + .0, JP[f'toe{s}'][2] - .015, JP[f'toe{s}'][2] + .01], [.098, .075, .046, .052, .12])) - Q[:, 1]) ; m = less(m.smooth(3), 2200); w = skin(m.V, [f'foot{s}', f'toe{s}', f'shin{s}'] if hasCoat else [f'foot{s}', f'toe{s}']); put(m, o['shoe'], .30, 4, w)
    # ---- hair: a cap shaped over the skull, longer styles hang from it
    hd = has('head') | (has('neck')); kd = V[has('head')]; ey = V[np.unique(tris[np.isin(tgroup, ['helper-l-eye', 'helper-r-eye'])])]; c = np.array([0, ey[:, 1].mean() + .006, ey[:, 2].mean() - .078]); st = o['style']; long_ = st != 'back'; end = {'back': JP['neck'][1] + .035, 'bob': yneck - .035, 'long': yneck - .17}[st]
    ax, P = grid([-.17, end - .05, c[2] - .20], [.17, crown + .06, c[2] + .17], .0055); ear = np.linalg.norm(target('ears/l-ear-scale-incr') + target('ears/r-ear-scale-incr'), axis=1) > 1e-5; hp_, hn_ = cloud(V, sub(hd & ~ear), 90000); d_, i_ = cKDTree(hp_).query(P.reshape(-1, 3), k=14, workers=-1); D = (np.where(((P.reshape(-1, 1, 3) - hp_[i_]) * hn_[i_]).sum(-1).mean(1) < 0, -1, 1) * d_[:, 0]).reshape(P.shape[:-1]); Q = P - c; az = np.abs(np.degrees(np.arctan2(Q[..., 0], Q[..., 2]))); el = np.degrees(np.arctan2(Q[..., 1], np.hypot(Q[..., 0], Q[..., 2]))); az1 = np.arctan2(Q[..., 0], Q[..., 2])
    line = {'back': ([0, 20, 42, 60, 74, 84, 104, 122, 138, 180], [39, 37, 34, 20, -10, -12, 18, 8, -34, -58]), 'bob': ([0, 22, 40, 56, 72, 100, 180], [14, 13, 6, -14, -60, -80, -80]), 'long': ([0, 12, 30, 50, 66, 100, 180], [42, 38, 31, 12, -40, -80, -80])}[st]
    edge = np.interp(az, *line); bk = S(125, 160, az); lock = .5 + .5 * np.sin(np.arctan2(Q[..., 0], Q[..., 1] + .03) * 15 + 2 * np.sin(Q[..., 2] * 30 + Q[..., 0] * 20)) * (1 - bk) + .5 * bk * np.sin(az1 * 24) if st == 'back' else .5 + .5 * np.sin(az1 * (26 if st != 'long' else 34) + 3 * np.sin(az1 * 5) + 1.5 * np.sin(el * .05 + az1 * 3)); thick = {'back': .016 + .016 * S(20, 70, el) + .008 * S(110, 170, az), 'bob': .020 + .012 * S(10, 60, el), 'long': .011 + .008 * S(20, 70, el)}[st] + (.0035 if st != 'long' else .0055) * (lock - .5); edge = edge + (5 * wob(az1, 11, 2) * S(100, 130, az) if st == 'back' else 0); t = thick * S(-2, 9 if st == 'back' else 7, el - edge) * S(yneck + .015, yneck + .05, P[..., 1])
    if st == 'back': t = t - .009 * S(6, 0, np.abs(Q[..., 0] * 100 - .6)) * S(40, 75, el) * 0
    sk_ = V[hd & ~ear & has('head') & (np.abs(V[:, 1] - c[1] - .045) < .02)]; hw = np.abs(sk_[:, 0]).max(); F = D - t; F = np.where((az > 50) & (az < 130) & (P[..., 1] < c[1] + .05), np.maximum(F, np.abs(Q[..., 0]) - hw - thick - .002), F); cut_ = t - .0035
    if long_:
        yy = P[..., 1]; bq = np.concatenate([q[0].V for q in out if q[3] in (1, 6)] or [V[:1]]); bq = bq[(np.abs(bq[:, 0]) < .12) & (bq[:, 2] < c[2])]; lv = ax[1]; bz = np.array([bq[np.abs(bq[:, 1] - a_) < .012][:, 2].min(initial=c[2]) for a_ in lv]); sk = V[has(*trunk) & (np.abs(V[:, 0]) < .09)]; bz = np.minimum(bz, [sk[np.abs(sk[:, 1] - a_) < .02][:, 2].min(initial=c[2]) for a_ in lv]); need = ndimage.gaussian_filter1d(ndimage.maximum_filter1d(c[2] - bz, 5), 4)[None, :, None]; d_ = np.clip((c[1] - yy) / (c[1] - end), 0, 1.2); out_ = (.016 * d_ if st == 'bob' else .026 * S(.35, .8, d_)); jc = np.argmin(np.abs(ax[1] - c[1] - .004)); from scipy.interpolate import RegularGridInterpolator as RG; sl = RG((ax[0], ax[2]), ndimage.gaussian_filter(F[:, jc], 1.5), bounds_error=False, fill_value=.1); back = -ax[2][np.argmax(F[len(ax[0]) // 2, jc] < 0)] + c[2]; kz = np.where(Q[..., 2] < 0, np.maximum(1, (need + .008) / back), 1); flat_ = 1 - (.50 if st == 'long' else .15) * S(.30, .75, d_) * (Q[..., 2] < 0); ring = sl(np.stack([P[..., 0] * flat_, c[2] + Q[..., 2] / kz], -1)) - out_; face = az - {'bob': 50, 'long': 45}[st] - {'bob': 8, 'long': 62}[st] * d_
        jag = (end if st == 'bob' else yneck + .045) + (.022 * wob(az1, 9, 1) + .010 * wob(az1, 31, 4)) * (1 if st == 'bob' else .4); cur = np.maximum.reduce([ring - .005 * (lock - .5) * 2.2, yy - c[1] - .004, jag - yy, -np.radians(face) * .11]); body_ = dist(V, sub(has(*trunk, 'neck')), P, 50000); F = smin(F, cur, .012); cut_ = np.maximum(cut_, .004 - cur)
    m = surface(ndimage.gaussian_filter(F, .8), ax, .0055); from scipy.interpolate import RegularGridInterpolator as RG; m = m.clip(RG(ax, ndimage.gaussian_filter(cut_, .8), bounds_error=False, fill_value=-1)); m = less(m.smooth(2), 15000); w = np.zeros((len(m.V), len(BN))); w[:, BI['head']] = 1; q = m.V - c; azv = np.arctan2(q[:, 0], q[:, 2]); col = np.array(o['hair']) * (.88 + .24 * (.5 + .5 * np.sin(azv * 11 + 1.3 * np.sin(azv * 4 + q[:, 1] * 5))))[:, None]
    if o['grey']: gy = o['grey'] * (S(60, 85, np.abs(np.degrees(azv))) * (1 - S(.02, .09, q[:, 1]))) * (.6 + .4 * np.sin(azv * 60)); col = col * (1 - gy[:, None]) + np.array([.47, .46, .45]) * gy[:, None]
    put(m, col, .50, 5, w, .6); cap = m
    if st == 'long':
        back_ = np.concatenate([q[0].V for q in out if q[3] in (1, 5)] + [V[has(*trunk, 'neck', 'head')]]); back_ = back_[back_[:, 2] < c[2] + .02]; kd = cKDTree(back_[:, :2]); ny, nx = 40, 46; yy = np.linspace(c[1] + .060, end - .02, ny); u = np.linspace(-1, 1, nx); wid = np.interp(yy, [end - .02, yneck - .03, yneck + .06, c[1] - .03, c[1] + .060], [.086, .100, .090, .070, .050]); X_, Y_ = wid[:, None] * np.sin(u * 1.35) / np.sin(1.35), np.repeat(yy[:, None], nx, 1)
        Z_ = np.array([[back_[i, 2].min() if len(i) else c[2] for i in row] for row in (kd.query_ball_point(np.stack([X_[j], Y_[j]], 1), .013) for j in range(ny))]); Z_ = ndimage.gaussian_filter(Z_, 1.0); dy = yy[0] - yy[1]
        for j in range(1, ny): Z_[j] = np.minimum(Z_[j], Z_[j - 1] + .22 * dy)          # hair falls from the back of the head, it does not follow the neck in
        Z_ = ndimage.gaussian_filter(Z_, (1.6, 1.2)); k_ = np.linspace(0, 1, ny)[:, None]; st_ = .5 + .5 * np.sin(u * 21 + 2 * np.sin(u * 6) + 1.2 * np.sin(k_ * 5 + u * 9)); Z_ = Z_ + .009 - (.021 * S(.0, .34, k_) + .008 * (st_ - .5)) * (1 - .9 * np.abs(u) ** 6) + .030 * np.abs(u) ** 7 * S(.75, .3, k_) + .010 * np.abs(u) ** 8; X_ = X_ + .006 * np.sin(k_ * 7 + u * 5) * k_; tip_ = end + .035 * wob(u * 3, 3, 1) + .018 * wob(u * 3, 11, 4) + .075 * np.abs(u) ** 2.5; Y_ = yy[0] + (tip_ - yy[0]) * k_
        i = np.arange(ny * nx).reshape(ny, nx); q = np.stack([i[:-1, :-1], i[1:, :-1], i[1:, 1:], i[:-1, 1:]], -1).reshape(-1, 4); mm = Mesh(np.stack([X_, Y_, Z_], -1).reshape(-1, 3), np.r_[q[:, [0, 2, 1]], q[:, [0, 3, 2]]]); ww = np.zeros((len(mm.V), len(BN))); ww[:, BI['head']] = 1; az_ = np.arctan2(mm.V[:, 0], mm.V[:, 2] - c[2]); put(mm, np.array(o['hair']) * (.88 + .24 * (.5 + .5 * np.sin(az_ * 11 + 1.3 * np.sin(az_ * 4 + (mm.V[:, 1] - c[1]) * 5))))[:, None], .50, 5, ww, .6)
        e = cap.V[(np.abs(cap.V[:, 1] - c[1] - .040) < .010) & (np.abs(cap.V[:, 2] - c[2] - .022) < .010)][:, 0].max(); cl = np.array([e - .001, c[1] + .040, c[2] + .022]); a_ = np.linspace(0, 2 * np.pi, 13)[:-1]; r_ = .0125 * (1 + .30 * np.cos(4 * a_)); pv = np.c_[np.zeros(12), np.sin(a_) * r_ * .7, np.cos(a_) * r_ * 1.5] + cl; pv = np.r_[pv, pv * [1, 1, 1] + [.0035, 0, 0], [cl + [.0065, 0, 0]]]; i = np.arange(12); j = (i + 1) % 12; mm = Mesh(pv, np.r_[np.stack([i, j, j + 12], 1), np.stack([i, j + 12, i + 12], 1), np.stack([i + 12, j + 12, np.full(12, 24)], 1)]); ww = np.zeros((25, len(BN))); ww[:, BI['head']] = 1; put(mm, [.78, .05, .07], .3, 4, ww)
    # ---- skin: head, neck, hands (and for the dress: shoulders, arms, legs)
    show = has('head', 'neck', 'handL', 'handR', 'fingL', 'fingR') | (has('foreL', 'foreR') & (np.minimum(*[np.linalg.norm(V - JP[f'hand{s}'], axis=1) for s in 'LR']) < .06)) | (has('chest', 'clavL', 'clavR') & (V[:, 1] > yneck - .16) & (V[:, 2] > .02) & (np.abs(V[:, 0]) < .12))
    if hasDress: show = inb & ~(has('toeL', 'toeR') | (has('footL', 'footR') & (V[:, 1] < lift + .012)) | has('hips', 'spine') | (has('thighL', 'thighR') & (V[:, 1] > o['hem'] + .15)) | (has('chest', 'clavL', 'clavR') & (V[:, 1] < neckline(V) - .018)))
    if long_: show = show & ~(ear & (np.abs(V[:, 0]) > hw + .004))
    f = sub(show); u, inv = np.unique(f, return_inverse=True); col = np.tile(o['skin'], (len(V), 1)); mask = lambda *t: np.clip(sum(np.linalg.norm(target(x), axis=1) for x in t) / .004, 0, 1)[:, None]
    brow = np.clip(np.linalg.norm(target('eyebrows/eyebrows-trans-up'), axis=1) / np.linalg.norm(target('eyebrows/eyebrows-trans-up'), axis=1).max() * 1.6 - .75, 0, 1)[:, None]; lips = np.clip((np.linalg.norm(target('mouth/mouth-upperlip-volume-incr'), axis=1) + np.linalg.norm(target('mouth/mouth-lowerlip-volume-incr'), axis=1)) / .0016 - .35, 0, 1)[:, None]
    col = col * (1 - brow * .75) + np.array(o['hair']) * .6 * brow * .75; col = col * (1 - lips * .8) + np.array(o.get('lips', np.array(o['skin']) * ([.80, .68, .66] if sex == 'male' else [.86, .62, .62]))) * lips * .8
    if 'stub' in o: st_ = (S(.035, -.02, V[:, 1] - c[1] + .062) * S(-.01, .03, V[:, 2] - c[2]) * has('head') * (1 - lips[:, 0]) * o['stub'])[:, None]; col = col * (1 - st_) + np.array([.34, .31, .29]) * st_
    w = W.copy(); m = Mesh(V[u], inv.reshape(-1, 3))
    if hasDress: m.V = m.V - m.normals() * (.009 * np.clip((neckline(m.V) + .004 - m.V[:, 1]) / .016, 0, 1) * has('chest', 'clavL', 'clavR')[u])[:, None]   # the skin keeps under the dress
    put(m, col[u], .48, 0, W[u])
    for s in 'lr':  # eyes
        f = tris[tgroup == f'helper-{s}-eye']; u, inv = np.unique(f, return_inverse=True); q = V[u]; ce = (q.min(0) + q.max(0)) / 2; r_ = np.hypot(*(q - ce)[:, :2].T) / np.ptp(q[:, 0]) * 2; fr = q[:, 2] > ce[2]; co = np.where((fr & (r_ < .22))[:, None], [.02, .02, .02], np.where((fr & (r_ < .50))[:, None], [.30, .40, .46], [.58, .56, .54])); w = np.zeros((len(u), len(BN))); w[:, BI['head']] = 1; put(Mesh(q, inv.reshape(-1, 3)), co, .12, 4, w, 0, 0)
    # ---- hanging cloth and hair: chains of small bones
    bones = [dict(n=b, p=BI[PARENT[b]] if b in PARENT else -1, h=JP[b].round(5).tolist()) for b in BN]; chains = []; total = len(BN)
    garment = 0 if (hasCoat or hasDress) else None; top_y = yhip + (.05 if hasCoat else .0); hem = o['hem']; NC, NS = 8, 3; azc = np.radians([22, 68, 113, 158, 202, 247, 292, 338]) if hasCoat else np.radians(np.arange(8) * 45 + 22.5); m, *_ = out[0]; lev = np.linspace(top_y, hem, NS + 1); an_ = np.arctan2(m.V[:, 0], m.V[:, 2]) % (2 * np.pi); cid = np.zeros((NC, NS), int)
    for i in range(NC):
        pts = []
        for yy in lev:
            s_ = np.where((np.abs(m.V[:, 1] - yy) < .03) & (np.abs(m.V[:, 0]) < .36))[0]; q = m.V[s_[np.argsort(np.abs((an_[s_] - azc[i] + np.pi) % (2 * np.pi) - np.pi))[:14]]]; pts.append(np.r_[np.median(q[:, 0]), yy, np.median(q[:, 2])])
        for j in range(NS): cid[i, j] = total; bones.append(dict(n=f'cloth{i}{j}', p=0 if j == 0 else total - 1, h=pts[j].round(5).tolist())); total += 1
        chains.append(dict(b=cid[i].tolist(), end=pts[-1].round(5).tolist(), on=0, kind='cloth', open=int(hasCoat)))
    def hang(V_, w, y0, y1, levels, azs, ids, blend):
        w = np.c_[w, np.zeros((len(V_), total - w.shape[1]))]; a_ = np.arctan2(V_[:, 0], V_[:, 2] - (c[2] if ids.shape[1] == 2 else 0)) % (2 * np.pi); n_ = len(azs); k = np.searchsorted(azs, a_) % n_; p_ = (k - 1) % n_; span = (azs[k] - azs[p_]) % (2 * np.pi); f_ = ((a_ - azs[p_]) % (2 * np.pi)) / span; f_ = f_ * f_ * (3 - 2 * f_); amt = S(y0, y0 - blend, V_[:, 1]); t_ = np.clip((levels[0] - V_[:, 1]) / (levels[0] - levels[1]) - .5, 0, ids.shape[1] - 1 - 1e-6); j = t_.astype(int); g_ = t_ - j; w *= (1 - amt)[:, None]; r = np.arange(len(V_))
        for ch, cf in ((p_, 1 - f_), (k, f_)):
            np.add.at(w, (r, ids[ch, j]), amt * cf * (1 - g_)); np.add.at(w, (r, ids[ch, np.minimum(j + 1, ids.shape[1] - 1)]), amt * cf * g_)
        return w
    hid = None
    if long_:
        azh = np.radians([62, 112, 158, 202, 248, 298]); hl = np.linspace(c[1] - .03, end, 3); hid = np.zeros((6, 2), int); mh = next(q for q in out if q[3] == 5)[0]
        for i in range(6):
            pts = []
            for yy in hl: rr = (.10 if st == 'bob' else .098) + (.02 if yy < c[1] - .1 else 0); pts.append(np.array([np.sin(azh[i]) * rr, yy, c[2] + np.cos(azh[i]) * rr]))
            for j in range(2): hid[i, j] = total; bones.append(dict(n=f'hair{i}{j}', p=BI['head'] if j == 0 else total - 1, h=pts[j].round(5).tolist())); total += 1
            chains.append(dict(b=hid[i].tolist(), end=pts[-1].round(5).tolist(), on=BI['head'], kind='hair'))
    # ---- one mesh, with shade worked out from how the clothes hide each other
    Vs, Fs, Cs, Ws, Xs, Ns = [], [], [], [], [], []; at = 0
    for q, (m, col, rough, kind, w, soft, wet) in enumerate(out):
        if q == 0: w = hang(m.V, w, top_y + .06, hem, lev, azc, cid, .14)
        elif kind == 5 and long_: w = hang(m.V, w, c[1] - .02, end, hl, azh, hid, .07)
        else: w = np.c_[w, np.zeros((len(w), total - w.shape[1]))]
        Vs.append(m.V); Ns.append(m.normals()); Fs.append(m.F + at); Cs.append(np.c_[col, np.broadcast_to(rough, len(m.V))]); Ws.append(w); Xs.append(np.c_[np.ones(len(m.V)), np.full(len(m.V), soft), np.full(len(m.V), wet), np.full(len(m.V), kind / 8)]); at += len(m.V)
    V_, F_, C_, W_, X_, N_ = (np.concatenate(x) for x in (Vs, Fs, Cs, Ws, Xs, Ns)); import bake_common as bc; bc.scene(V_, F_); d = bc.sphere(192); occ = np.zeros(len(V_))
    for a_ in range(0, len(V_), 4000):
        s = slice(a_, a_ + 4000); n_ = N_[s]; k = len(n_); dd = np.tile(d, (k, 1)); cs = (np.repeat(n_, 192, 0) * dd).sum(1); up = cs > .02; t_, p_ = bc.hit((np.repeat(V_[s], 192, 0) + np.repeat(n_, 192, 0) * .006)[up], dd[up]); b = np.zeros(k * 192); b[up] = np.where(p_ < 0, 0, np.clip(1 - t_ / np.repeat(np.where(X_[s, 3] < .01, .07, .30), 192)[up], 0, 1)) * cs[up]; occ[s] = 1 - b.reshape(k, -1).sum(1) / np.maximum(np.where(up, cs, 0).reshape(k, -1).sum(1), 1e-6)
    X_[:, 0] = np.clip(np.where(X_[:, 3] < .01, .45 + .55 * occ, np.where(np.abs(X_[:, 3] - .625) < .01, .55 + .6 * occ, occ)), .08, 1); o4 = np.argsort(-W_, 1)[:, :4]; w4 = np.take_along_axis(W_, o4, 1); w4 /= w4.sum(1, keepdims=True); w8 = np.round(w4 * 255).astype(int); w8[:, 0] += 255 - w8.sum(1)
    log(who, 'corners', len(V_), 'triangles', len(F_), 'bones', total, 'tallest', round(V_[:, 1].max(), 3)); return dict(V=V_.astype('f4'), N=N_.astype('f4'), F=F_.astype('i4'), C=C_.astype('f4'), B=o4.astype('u1'), W=w8.astype('u1'), X=X_.astype('f4')), dict(bones=bones, chains=chains, tip={s: tip[s].round(4).tolist() for s in 'LR'}, toe={s: toe[s].round(4).tolist() for s in 'LR'}, crown=round(float(crown), 4))
def preview(d, path):
    """Front, side, back and face, lit softly, to check the shape."""
    import bake_common as bc; from PIL import Image
    bc.scene(d['V'], d['F']); im = []; v, f = d['V'], d['F']
    for ang, zoom, cy in ((.25, 1.95, .95), (1.57, 1.95, .95), (3.0, 1.95, .95), (.35, .42, v[:, 1].max() - .16), (2.7, .42, v[:, 1].max() - .18)):
        H_, W_ = 780, 420 if zoom > 1 else 620; yy, xx = np.meshgrid(np.linspace(zoom / 2, -zoom / 2, H_), np.linspace(-.5, .5, W_) * zoom * W_ / H_, indexing='ij'); r = np.array([np.cos(ang), 0, -np.sin(ang)]); fw = np.array([-np.sin(ang), 0, -np.cos(ang)]); o = xx.ravel()[:, None] * r + np.c_[np.zeros(xx.size), yy.ravel() + cy, np.zeros(xx.size)] - fw * 3; dr = np.tile(fw, (len(o), 1)); t, p = bc.hit(o, dr); ok = p >= 0; P = o[ok] + dr[ok] * t[ok, None]; q = f[p[ok]]; A, B, C = v[q[:, 0]], v[q[:, 1]], v[q[:, 2]]
        n = np.cross(B - A, C - A); ar = np.linalg.norm(n, axis=1); b0 = np.linalg.norm(np.cross(B - P, C - P), axis=1) / ar; b1 = np.linalg.norm(np.cross(C - P, A - P), axis=1) / ar; bb = np.stack([b0, b1, 1 - b0 - b1], 1)[..., None]; N = (d['N'][q] * bb).sum(1); N /= np.maximum(np.linalg.norm(N, axis=1, keepdims=True), 1e-6); N *= np.where((N @ fw) > 0, -1, 1)[:, None]; c = (d['C'][q][..., :3] * bb).sum(1); ao = (d['X'][q][..., :1] * bb).sum(1); l = .30 + .9 * np.clip(N @ (r * .5 + np.array([0, .6, 0]) - fw * .6), 0, 1)[:, None]; px = np.full((xx.size, 3), .42); px[ok] = np.clip((c ** 2.2 * 2.2 + .01) * l * ao, 0, 1) ** (1 / 2.2); im.append((px.reshape(H_, W_, 3) * 255).astype('u1'))
    Image.fromarray(np.hstack(im)).save(path, quality=88)
if __name__ == '__main__':
    import pickle
    for n in (sys.argv[3].split(',') if len(sys.argv) > 3 else WHO): d, i = build(n); pickle.dump((d, i), open(f'{OUT}-{n}.pkl', 'wb')); preview(d, f'{OUT}-{n}.jpg'); log('saved', n)
