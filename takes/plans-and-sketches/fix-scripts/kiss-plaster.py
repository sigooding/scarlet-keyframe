#!/usr/bin/env python3
"""Scene 53's kiss: Jack's cut is under the plaster Vera has just put on it, as in the clip before.

    <venv>/bin/python -I kiss-plaster.py <kiss.jpg> <a frame of the clip before, 1920x1080> <out.jpg> [cutout.png ...]

No model and no credits: the cut is filled from the skin round it, and the plaster is taken from the clip's own frame,
turned to his bowed head. The film also draws this picture from cut-out layers, so they get the same new pixels."""
import sys, numpy as np, cv2
from scipy.sparse import coo_matrix
from scipy.sparse.linalg import splu
kiss, clip, out, *layers = sys.argv[1:]
K = cv2.imread(kiss).astype(np.float32); C = cv2.imread(clip).astype(np.float32); h, w = K.shape[:2]
poly = lambda p: cv2.fillPoly(np.zeros((h, w), np.uint8), [np.int32(p)], 1) > 0
def fill(src, hole):
    ys, xs = np.nonzero(hole); n = len(ys); idx = -np.ones((h, w), int); idx[ys, xs] = np.arange(n)
    r, c, v, b, k = [], [], [], np.zeros((n, 3)), np.arange(n)
    for dy, dx in ((0, 1), (0, -1), (1, 0), (-1, 0)):
        j = idx[ys + dy, xs + dx]; ins = j >= 0; r += list(k[ins]); c += list(j[ins]); v += [-1.] * ins.sum()
        b[~ins] += src[ys[~ins] + dy, xs[~ins] + dx]
    lu = splu(coo_matrix((v + [4.] * n, (r + list(k), c + list(k))), shape=(n, n)).tocsc()); o = src.copy()
    o[ys, xs] = np.stack([lu.solve(b[:, i]) for i in range(3)], -1); return o
# 1. the cut and the red round it, filled from clean skin, with the skin's own fine grain
wound = poly([(880, 196), (902, 186), (930, 204), (944, 228), (962, 262), (978, 312), (970, 326), (952, 318), (930, 286), (906, 262), (892, 234)])
fine = K - cv2.GaussianBlur(K, (0, 0), 3); g = fine[228:290, 862:886]; g = np.vstack([np.hstack([g, g[:, ::-1]]), np.hstack([g, g[:, ::-1]])[::-1]])
Y, X = np.mgrid[0:h, 0:w]; grain = g[Y % g.shape[0], X % g.shape[1]]
N = K.copy(); f = fill(cv2.bilateralFilter(K, 0, 25, 5), wound) + grain * .8
a = cv2.GaussianBlur(wound.astype(np.float32), (0, 0), 1.5)[..., None]; N = N * (1 - a) + f * a; N[wound] = f[wound]
# 2. the plaster from the clip, scaled 1.23 and turned 18 degrees with his head, in this picture's light
src = poly([(985, 279), (1010, 277), (1012, 274), (1040, 274), (1049, 284), (1048, 306), (1040, 314), (1011, 314), (1008, 312), (986, 314), (983, 300)]).astype(np.float32)
cx, cy, tx, ty, s, th = 1016, 294, 915, 252, 1.23, np.deg2rad(18)
M = np.float32([[s * np.cos(th), s * np.sin(th), 0], [-s * np.sin(th), s * np.cos(th), 0]]); M[:, 2] = np.float32([tx, ty]) - M[:, :2] @ np.float32([cx, cy])
P = cv2.warpAffine(C, M, (w, h), flags=cv2.INTER_CUBIC); m = cv2.GaussianBlur(cv2.warpAffine(src, M, (w, h)), (0, 0), .8)[..., None]
ringC = cv2.dilate(src, np.ones((25, 25))) - cv2.dilate(src, np.ones((7, 7))) > .5; ringK = (cv2.dilate(m[..., 0], np.ones((31, 31))) - cv2.dilate(m[..., 0], np.ones((7, 7)))) > .5
gain = np.median(N[ringK], 0) / np.median(C[ringC], 0); P = P * gain
shade = 1 - .18 * cv2.GaussianBlur(np.roll(m[..., 0], (2, 1), (0, 1)), (0, 0), 3)[..., None]
N = N * shade * (1 - m) + P * m
N = np.clip(N, 0, 255).astype(np.uint8); cv2.imwrite(out, N, [cv2.IMWRITE_JPEG_QUALITY, 95]); print("light", gain.round(2))
changed = (wound | (m[..., 0] > 0) | (shade[..., 0] < .999))
for p in layers:
    L = cv2.imread(p, cv2.IMREAD_UNCHANGED); L[changed, :3] = N[changed]; cv2.imwrite(p, L); print("layer", p, int((changed & (L[..., 3] > 0)).sum()))
