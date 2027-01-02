"""Turn recorded walks into movement for Jack, Vera and Mara, and pack the people for the web page.
python motion.py <folder of .bvh recordings> <people prefix> <data folder>
Recordings: mocap.cs.cmu.edu (created with funding from NSF EIA-0196217)."""
import sys, os, json, pickle, re; sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import numpy as np
from packing import png, planes, zig, log
REC, PRE, OUT = sys.argv[1:4]; UNIT = .0254 / .45
def rx(a): c, s, o, i = np.cos(a), np.sin(a), np.zeros_like(a), np.ones_like(a); return np.stack([i, o, o, o, c, -s, o, s, c], -1).reshape(*a.shape, 3, 3)
def ry(a): c, s, o, i = np.cos(a), np.sin(a), np.zeros_like(a), np.ones_like(a); return np.stack([c, o, s, o, i, o, -s, o, c], -1).reshape(*a.shape, 3, 3)
def rz(a): c, s, o, i = np.cos(a), np.sin(a), np.zeros_like(a), np.ones_like(a); return np.stack([c, -s, o, s, c, o, o, o, i], -1).reshape(*a.shape, 3, 3)
RF = dict(X=rx, Y=ry, Z=rz)
def near(R): u, _, v = np.linalg.svd(R); d = np.sign(np.linalg.det(u @ v)); u = u.copy(); u[..., :, 2] *= d[..., None]; return u @ v          # closest true turn
def log3(R): a = np.arccos(np.clip((np.trace(R, axis1=-2, axis2=-1) - 1) / 2, -1, 1)); v = np.stack([R[..., 2, 1] - R[..., 1, 2], R[..., 0, 2] - R[..., 2, 0], R[..., 1, 0] - R[..., 0, 1]], -1); return v * (np.where(a < 1e-5, .5, a / (2 * np.sin(np.maximum(a, 1e-5)))))[..., None]
def exp3(v): a = np.linalg.norm(v, axis=-1); k = v / np.maximum(a, 1e-9)[..., None]; K = np.zeros((*a.shape, 3, 3)); K[..., 0, 1], K[..., 0, 2], K[..., 1, 0], K[..., 1, 2], K[..., 2, 0], K[..., 2, 1] = -k[..., 2], k[..., 1], k[..., 2], -k[..., 0], -k[..., 1], k[..., 0]; s, c = np.sin(a)[..., None, None], np.cos(a)[..., None, None]; return np.eye(3) + s * K + (1 - c) * K @ K
def quat(R):
    q = np.zeros((*R.shape[:-2], 4)); v = log3(R); a = np.linalg.norm(v, axis=-1, keepdims=True); q[..., :3] = v / np.maximum(a, 1e-9) * np.sin(a / 2); q[..., 3:] = np.cos(a / 2); return q
def align(a, b):  # the smallest turn that takes direction a to direction b
    a, b = a / np.linalg.norm(a), b / np.linalg.norm(b); v = np.cross(a, b); s = np.linalg.norm(v); return exp3(v / max(s, 1e-9) * np.arctan2(s, a @ b))
def read(f):
    txt = open(f'{REC}/{f}.bvh').read(); head, mo = txt.split('MOTION'); J, st, ch, last = {}, [], [], None
    for l in head.splitlines():
        t = l.split()
        if not t: continue
        if t[0] in ('ROOT', 'JOINT'): last = t[1]; J[last] = dict(p=st[-1] if st else None, o=None, c=[]); 
        elif t[0] == 'End': last = 'End' + st[-1]; J[last] = dict(p=st[-1], o=None, c=[])
        elif t[0] == '{': st.append(last)
        elif t[0] == '}': st.pop()
        elif t[0] == 'OFFSET': J[last]['o'] = np.array([float(x) for x in t[1:4]]) * UNIT
        elif t[0] == 'CHANNELS': J[last]['c'] = t[2:]; ch += [(last, c) for c in t[2:]]
    D = np.array([[float(x) for x in l.split()] for l in mo.splitlines()[3:] if l.strip()])[1:]; n = len(D); G, P = {}, {}; col = {c: i for i, c in enumerate(ch)}
    for j, d in J.items():
        L = np.tile(np.eye(3), (n, 1, 1))
        for c in d['c']:
            if c.endswith('rotation'): L = L @ RF[c[0]](np.radians(D[:, col[(j, c)]]))
        if d['p'] is None: G[j] = L; P[j] = np.stack([D[:, col[(j, a + 'position')]] for a in 'XYZ'], 1) * UNIT
        else: G[j] = G[d['p']] @ L; P[j] = P[d['p']] + np.einsum('nij,j->ni', G[d['p']], d['o'])
    return J, G, P
SRC = dict(hips='Hips', spine='LowerBack', chest='Spine1', neck='Neck1', head='Head')
for s, n in (('L', 'Left'), ('R', 'Right')): SRC |= {f'clav{s}': n + 'Shoulder', f'arm{s}': n + 'Arm', f'fore{s}': n + 'ForeArm', f'hand{s}': n + 'Hand', f'thigh{s}': n + 'UpLeg', f'shin{s}': n + 'Leg', f'foot{s}': n + 'Foot', f'toe{s}': n + 'ToeBase'}
NEXT = {}
for s, n in (('L', 'Left'), ('R', 'Right')): NEXT |= {f'arm{s}': (f'fore{s}', n + 'ForeArm'), f'fore{s}': (f'hand{s}', n + 'Hand'), f'thigh{s}': (f'shin{s}', n + 'Leg'), f'shin{s}': (f'foot{s}', n + 'Foot')}
def cut(f, N, kind, span=None):
    """One clean loop from a recording: every joint's turn in the world, and how the hips travel, heading along +z."""
    f, _, at = f.partition('@'); J, G, P = read(f); n = len(P['Hips'])
    if kind == 'stand':
        # the calmest stretch of the recording, that also ends much as it began (or the one asked for: name@frame)
        L = int(span * 120); turn = lambda j: np.r_[0, np.cumsum(np.linalg.norm(log3(G[j][1:] @ np.transpose(G[j][:-1], (0, 2, 1))), axis=1))]; c = sum(turn(j) for j in ('Hips', 'Spine1', 'LeftArm', 'RightArm', 'LeftForeArm', 'RightForeArm', 'LeftUpLeg', 'RightUpLeg', 'Head')); e = c[L:] - c[:-L]; e = e + 9 * sum(np.linalg.norm(log3(G[j][L:] @ np.transpose(G[j][:-L], (0, 2, 1))), axis=1) for j in ('Hips', 'LeftArm', 'RightArm', 'LeftForeArm', 'RightForeArm')); a = int(at) if at else int(np.argmin(e)); b = a + L; fw = G['Hips'][a:b].mean(0)[:, 2]; yaw = np.arctan2(fw[0], fw[2]); log(f, 'calmest', a, round(float(e[a]), 1))
    else:
        t = P['Hips'][-1] - P['Hips'][0]; yaw = np.arctan2(t[0], t[2]); d = np.array([np.sin(yaw), 0, np.cos(yaw)]); s = (P['LeftFoot'] - P['RightFoot']) @ d; z = [i for i in range(1, n) if s[i - 1] < 0 <= s[i]]; best = None
        for i, a_ in enumerate(z):
            for b_ in z[i + 1:i + 2]:
                e = sum(np.linalg.norm(G[k][a_] - G[k][b_]) for k in SRC.values())
                if best is None or e < best[0]: best = (e, a_, b_)
        if best is None: return None
        e, a, b = best
    U = ry(np.array(-yaw)); t = np.linspace(a, b, N + 1); i = np.minimum(t.astype(int), n - 2); u = t - i; q = {}
    for k, j in SRC.items(): A, B = G[j][i], G[j][i + 1]; R = U @ near(A * (1 - u)[:, None, None] + B * u[:, None, None]); fix = log3(R[0] @ R[-1].T); q[k] = (exp3(fix[None] * np.linspace(0, 1, N + 1)[:, None]) @ R)[:-1]
    p = P['Hips'][i] * (1 - u)[:, None] + P['Hips'][i + 1] * u[:, None]; p = (U @ p.T).T; travel = (p[-1] - p[0])[2] / ((b - a) / 120); p = p - np.linspace(0, 1, N + 1)[:, None] * (p[-1] - p[0]); p = (p - p.mean(0))[:-1]; return dict(J=J, q=q, p=p, secs=(b - a) / 120, travel=travel, yaw=U)
def dress(c, info, lean, arms=1., wide=0.):
    """Put a loop on one person's own skeleton."""
    B = {b['n']: (i, b) for i, b in enumerate(info['bones'])}; H = {k: np.array(v[1]['h']) for k, v in B.items()}; names = [b['n'] for b in info['bones'] if not b['n'].startswith(('cloth', 'hair'))]; N = len(c['p']); W = {}
    for k in names:
        if k.startswith('fing'): W[k] = W['hand' + k[-1]]; continue
        R = c['q'][k]
        if k in NEXT: nx, sj = NEXT[k]; A = align(H[nx] - H[k], c['J'][sj]['o']); W[k] = R @ A
        elif k.startswith('hand'): f = 'fore' + k[-1]; W[k] = W[f]
        elif k.startswith(('foot', 'toe')):
            s = k[-1]; W[k] = R
        else: M = near(R.mean(0)); W[k] = R @ M.T
    for k in ('hips', 'spine', 'chest', 'neck', 'head'): W[k] = rx(np.array(np.radians(lean * dict(hips=.45, spine=.75, chest=1., neck=.6, head=.15)[k]))) @ W[k]
    for s in 'LR':
        W[f'clav{s}'] = W['chest'] @ near(np.transpose(W['chest'], (0, 2, 1)) @ W[f'clav{s}'] * .6 + np.eye(3) * .4)
        foot = W[f'foot{s}']; h = []  # a foot is flat when it turns least and sits lowest: take that as level
        sgn = 1 if s == 'L' else -1; pit = foot[:, 1, 2]; w_ = np.exp(-((pit - np.percentile(pit, 50)) / .08) ** 2); M = near((foot * w_[:, None, None]).sum(0) / w_.sum()); W[f'foot{s}'] = foot @ M.T @ ry(np.array(sgn * np.radians(6))); T = W[f'toe{s}']; M = near((T * w_[:, None, None]).sum(0) / w_.sum()); rel = np.transpose(W[f'foot{s}'], (0, 2, 1)) @ (T @ M.T @ ry(np.array(sgn * np.radians(6)))); v = log3(rel); v[:, 0] = np.clip(v[:, 0], -.9, .1); v[:, 1:] = 0; W[f'toe{s}'] = W[f'foot{s}'] @ exp3(v)
        if arms != 1: k = f'arm{s}'; M = near(W[k].mean(0)); W[k] = exp3(log3(W[k] @ M.T) * arms) @ M; W[f'fore{s}'] = exp3(log3(W[f'fore{s}'] @ near(W[f'fore{s}'].mean(0)).T) * arms) @ near(W[f'fore{s}'].mean(0)); W[f'hand{s}'] = W[f'fore{s}']; W[f'fing{s}'] = W[f'hand{s}']
        if wide: k = rz(np.array(np.radians(wide) * (1 if s == 'L' else -1))); W[f'arm{s}'] = k @ W[f'arm{s}']; W[f'fore{s}'] = k @ W[f'fore{s}']; W[f'hand{s}'] = k @ W[f'hand{s}']; W[f'fing{s}'] = W[f'hand{s}']
    par = {k: (names[B[k][1]['p']] if B[k][1]['p'] >= 0 else None) for k in names}; X = {}
    for k in names: X[k] = np.zeros((N, 3)) if par[k] is None else X[par[k]] + np.einsum('nij,j->ni', W[par[k]], H[k] - H[par[k]])
    sole = {}  # lowest point under each foot: heel, ball, tip
    for s in 'LR': a, t = H[f'foot{s}'], H[f'toe{s}']; heel = np.array([a[0], .0, a[2] - .055]); ball = np.array([t[0], .0, t[2]]); tip = np.array([info['toe'][s][0], .0, info['toe'][s][2] + .005]); sole[s] = np.stack([X[f'foot{s}'] + np.einsum('nij,j->ni', W[f'foot{s}'], heel - a), X[f'toe{s}'] + np.einsum('nij,j->ni', W[f'toe{s}'], ball - t), X[f'toe{s}'] + np.einsum('nij,j->ni', W[f'toe{s}'], tip - t)], 1)
    low = np.minimum(sole['L'][..., 1].min(1), sole['R'][..., 1].min(1)); return names, W, X, sole, low, par, H
def smooth(a, k): w = np.exp(-np.arange(-6, 7) ** 2 / (2 * k * k)); w /= w.sum(); return sum(np.roll(a, i, 0) * x for i, x in zip(range(-6, 7), w))
def clip(c, info, lean, run=False, **k):
    names, W, X, sole, low, par, H = dress(c, info, lean, **k); N = len(low); leg = H['thighL'][1] / .92; p = c['p'] * leg
    y = -low if not run else p[:, 1] - (p[:, 1] + low).min() ; y = smooth(y, 1.0) if not run else y; root = np.stack([p[:, 0] * .8, y, p[:, 2] * .8], 1)      # hips height that keeps the soles on the ground
    f = np.stack([sole[s].mean(1) + root for s in 'LR']); v = np.diff(np.concatenate([f, f[:, :1]], 1), axis=1)[..., 2] * N / c['secs']; hgt = np.stack([sole[s][..., 1].min(1) + y for s in 'LR']); on = hgt < .018; speed = -np.median(v[on]) if on.any() else 0
    L = np.stack([quat(W[k] if par[k] is None else np.transpose(W[par[k]], (0, 2, 1)) @ W[k]) for k in names], 1); L *= np.where(L[..., 3:] < 0, -1, 1); return dict(q=np.round(L * 32767).astype('i2'), r=np.round(root * 10000).astype('i2'), n=N, secs=round(float(c['secs']), 4), speed=round(float(speed), 3), down=[int(np.argmin(np.where(np.diff(np.r_[on[i][-1:], on[i]].astype(int)) == 1, 0, 1))) for i in (0, 1)]), float(c['travel'])
if __name__ == '__main__':
    parts, out = [], {}
    go = lambda i, w, b, r, lean: [('idle', i, 'stand', 64, lean * .4, {}), ('walk', w, 'go', 32, lean, {}), ('brisk', b, 'go', 32, lean * 1.3, {}), ('run', r, 'go', 24, lean + 5, {})]
    pick = dict(jack=go('137_41', '35_01', '07_12', '35_22', 3.), vera=go('137_23', '08_01', '07_12', '16_36', 1.5), mara=go('113_21@320', '07_01', '07_12', '09_01', 4.))
    for who, clips in pick.items():
        d, info = pickle.load(open(f'{PRE}-{who}.pkl', 'rb')); V, N, F, C, B, Wt, X = (d[k] for k in 'V N F C B W X'.split())
        ce = V[F].mean(1); o = np.lexsort(((np.arctan2(ce[:, 0], ce[:, 2]) * 4).astype(int), (ce[:, 1] * 25).astype(int), np.maximum.reduceat(X[:, 3], [0])[0] * 0 + np.round(X[F[:, 0], 3] * 8))); F = F[o]; fl = F.ravel(); uq, first, inv = np.unique(fl, return_index=True, return_inverse=True); rank = np.empty(len(uq), 'i8'); rank[np.argsort(first)] = np.arange(len(uq)); ix = rank[inv]; vs = np.empty(len(uq), 'i8'); vs[rank] = uq; top = np.maximum.accumulate(np.r_[0, ix])[:-1]; dl = top + 1 - ix
        p = np.round(V[vs] * 5000).astype('i8'); c8 = np.round(C[vs].clip(0, 1) * 255).astype('u1'); x8 = np.round(X[vs].clip(0, 1) * 255).astype('u1'); k = who + '.'
        parts += [(k + 'i', planes(dl.astype('u4'))[:3], 0)] + [(f'{k}p{a}', planes(zig(p[:, a]))[:3], 0) for a in range(3)] + [(k + 'n', np.round(N[vs] * 127).astype('i1').T.copy(), 0), (k + 'c', c8.T.copy(), 1), (k + 'b', B[vs].T.copy(), 0), (k + 'w', Wt[vs].T.copy(), 0), (k + 'x', x8.T.copy(), 1)]
        info |= dict(verts=len(vs), index=len(ix), clips={})
        for name, f, kind, n, lean, kw in clips:
            cu = cut(f, n, kind, 8 if kind == 'stand' else None); cl, tr = clip(cu, info, lean, run=name == 'run', **kw); parts += [(f'{k}{name}.q', planes(cl['q'].transpose(1, 2, 0).copy()), 1), (f'{k}{name}.r', planes(cl['r'].T.copy()), 1)]; info['clips'][name] = {a: cl[a] for a in ('n', 'secs', 'speed', 'down')}; log(who, name, f, info['clips'][name], 'recorded speed', round(tr, 2))
        out[who] = info
    j = dict(people=out, png=png(f'{OUT}/people.png', parts)); json.dump(j, open(f'{OUT}/people.json', 'w'), separators=(',', ':')); log('people.json', os.path.getsize(f'{OUT}/people.json'))
