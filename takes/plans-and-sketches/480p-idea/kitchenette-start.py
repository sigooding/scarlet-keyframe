"""The kitchenette picture (montage53/02.jpg) as an opening frame: the two spare cups painted off the table, so there is
one cup each. By hand, no credits.   python -I kitchenette-start.py <montage53/02.jpg> <out.jpg>
Each hole is filled smoothly from the table round it (Laplace), then given the grain of a clean piece of the table."""
import sys, numpy as np, cv2
from scipy.sparse import coo_matrix
from scipy.sparse.linalg import splu
im = cv2.imread(sys.argv[1]).astype(np.float32); h, w = im.shape[:2]
def poly(*ps):
    m = np.zeros((h, w), np.uint8)
    for p in ps: cv2.fillPoly(m, [np.int32(p)], 1)
    return m > 0
def fill(src, hole, use):
    """Smooth fill of `hole` from its border pixels, taking only borders where `use` is true."""
    ys, xs = np.nonzero(hole); n = len(ys); idx = -np.ones((h, w), int); idx[ys, xs] = np.arange(n)
    r, c, v, b = [], [], [], np.zeros((n, 3)); d = np.zeros(n)
    for dy, dx in ((0, 1), (0, -1), (1, 0), (-1, 0)):
        yy, xx = ys + dy, xs + dx; j = idx[yy, xx]; k = np.arange(n)
        ins = j >= 0; r += list(k[ins]); c += list(j[ins]); v += [-1.] * ins.sum(); d[ins] += 1
        edge = ~ins & use[yy, xx]; b[edge] += src[yy[edge], xx[edge]]; d[edge] += 1
    lu = splu(coo_matrix((v + list(d), (r + list(range(n)), c + list(range(n)))), shape=(n, n)).tocsc())
    out = src.copy(); out[ys, xs] = np.stack([lu.solve(b[:, i]) for i in range(3)], -1); return out
smooth = cv2.bilateralFilter(im, 0, 18, 4); fine = im - cv2.GaussianBlur(im, (0, 0), 3)
EDGE = 885                                                          # the table's far edge behind the left cup
cupA = poly([(972, 866), (1064, 866), (1068, 942), (1058, 962), (936, 962), (930, 928), (970, 918)])
cupB = poly([(1280, 890), (1382, 890), (1384, 984), (1374, 989), (1270, 989), (1272, 956), (1280, 948)])
Y, X = np.mgrid[0:h, 0:w]
grain = fine[908:984, 1402:1508]      # a clean piece of the table, tiled by mirroring
ty, tx = Y % (2 * grain.shape[0]), X % (2 * grain.shape[1])
tile = grain[np.where(ty < grain.shape[0], ty, 2 * grain.shape[0] - 1 - ty), np.where(tx < grain.shape[1], tx, 2 * grain.shape[1] - 1 - tx)]
out = im.copy()
for hole in (cupA & (Y >= EDGE), cupB):
    out[hole] = (fill(smooth, hole, ~hole) + tile)[hole]
top = cupA & (Y < EDGE)                                             # behind the cup, above the edge: only from the dark cupboard round it
out[top] = (fill(smooth, top, Y < EDGE) + np.roll(fine, 26, 0) * 0.8)[top]
seam = cv2.GaussianBlur(cv2.morphologyEx((cupA | cupB).astype(np.float32), cv2.MORPH_GRADIENT, np.ones((3, 3))), (0, 0), 1.2)[..., None]
soft = cv2.GaussianBlur(out, (0, 0), 1.6); keep = (np.abs(Y - EDGE) < 4)[..., None]; out = np.where(keep, out, out * (1 - np.clip(seam, 0, 1)) + soft * np.clip(seam, 0, 1))
cv2.imwrite(sys.argv[2], np.clip(out, 0, 255).astype(np.uint8), [cv2.IMWRITE_JPEG_QUALITY, 95])
