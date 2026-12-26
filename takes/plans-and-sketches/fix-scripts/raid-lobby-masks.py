"""The lobby take's masks (the raid, take 2, 26 Dec 2026), no credits: the model gave them a tiny hole at the mouth that the
costume picture doesn't have. Frames are the take's own, as 001.png to 289.png (ffmpeg -i <take> f/%03d.png); the fixed ones
are laid over them and put together again with the take's sound.

    python3 -I raid-lobby-masks.py <frames in>/ <frames out>/    writes 017 to 078 (shot 1) and 142 to 198 (the ceiling shot)

Shot 1: the pale mark is found below each man's eye slit and painted over with the wool beside it, never past the darkest point
before the wall behind him. The ceiling shot: his lips show as a speck on the edge of the mask, so that edge is drawn again."""
import os, sys
import numpy as np
from PIL import Image
SRC, DST = sys.argv[1], sys.argv[2]
os.makedirs(DST, exist_ok=True)
# [leader, second man]: the corner of each eye slit, frame by frame
eyes = {17: [[359, 231], None], 18: [[374, 228], None], 19: [[389, 223], None], 21: [[414, 215], None], 22: [[424, 211], None], 23: [[432, 208], None], 24: [[441, 206], None], 25: [[448, 204], None], 26: [[454, 203], None], 27: [[462, 202], None], 28: [[469, 202], None], 29: [[476, 202], None], 30: [[482, 203], None], 31: [[490, 204], None], 32: [[497, 206], None], 33: [[503, 208], None], 34: [[509, 208], None], 35: [[517, 206], None], 36: [[524, 203], [300, 226]], 37: [[532, 200], [310, 223]], 38: [[539, 198], [319, 220]], 39: [[546, 196], [327, 218]], 40: [[554, 196], [334, 216]], 41: [[560, 196], [340, 214]], 42: [[565, 196], [346, 214]], 43: [None, [352, 213]], 44: [None, [358, 213]], 45: [[581, 194], [363, 213]], 46: [[585, 193], [368, 214]], 47: [[589, 193], [373, 215]], 48: [[593, 194], [378, 216]], 49: [[597, 194], [382, 217]], 50: [[600, 194], [386, 216]], 51: [[604, 195], [392, 214]], 52: [[609, 195], [396, 210]], 53: [[613, 194], [400, 208]], 54: [[618, 193], [404, 206]], 55: [[624, 192], [408, 205]], 56: [None, [413, 205]], 57: [[636, 192], [417, 204]], 58: [[641, 192], [421, 203]], 59: [[646, 192], [425, 202]], 60: [[651, 193], [428, 202]], 61: [[655, 194], [431, 202]], 62: [[658, 194], [434, 201]], 63: [[661, 194], [437, 201]], 64: [[663, 194], [440, 202]], 65: [[664, 194], [443, 202]], 66: [[664, 194], [446, 202]], 67: [[664, 194], [448, 201]], 68: [[662, 193], [451, 200]], 69: [[661, 192], [454, 199]], 70: [[660, 192], [457, 198]], 71: [[658, 191], [460, 198]], 72: [[656, 191], [464, 198]], 73: [[655, 192], [468, 199]], 74: [[654, 191], [471, 200]], 75: [[653, 191], [474, 200]], 76: [[652, 191], [478, 201]], 77: [[651, 191], [480, 202]], 78: [[650, 191], [482, 203]]}
def track(who, a, b):
    ns = [n for n in eyes if eyes[n][who]]
    f = lambda j: np.interp(range(a, b + 1), ns, [eyes[n][who][j] for n in ns])
    return {n: (x, y) for n, x, y in zip(range(a, b + 1), f(0), f(1))}
men = [(track(0, 17, 78), {17: (13, 34), 21: (13, 34.5), 36: (17.5, 34), 78: (18.6, 35)}),
       (track(1, 36, 78), {36: (10.7, 31), 52: (14.2, 33.4), 60: (13.4, 34), 78: (14, 34.5)})]
ims = {n: np.asarray(Image.open(f'{SRC}{n:03d}.png').convert('RGB')).astype(np.float32) for n in range(17, 79)}
def peak(im, cx, cy):
    L = im.mean(2); red = im[..., 0] - (im[..., 1] + im[..., 2]) / 2; best = None
    for y in range(int(cy) - 5, int(cy) + 7):
        for x in range(int(cx) - 5, int(cx) + 7):
            v = L[y, x]
            if v > 125 or v < 24: continue
            # a mark of its own: darker within 6 pixels on every side
            if min(L[y, x + 1:x + 7].min(), 999) > v - 6 or L[y, x - 6:x].min() > v - 6 or L[y - 6:y, x].min() > v - 6 or L[y + 1:y + 7, x].min() > v - 6: continue
            s = red[y, x] + .4 * v - 2.2 * np.hypot(x - cx, y - cy)
            if best is None or s > best[0]: best = (s, x, y)
    return best and best[1:]
cent = []
for tr, off in men:
    k = sorted(off); c = {}
    for n, (ex, ey) in tr.items():
        cx = ex + np.interp(n, k, [off[i][0] for i in k]); cy = ey + np.interp(n, k, [off[i][1] for i in k])
        p = peak(ims[n], cx, cy); c[n] = (p[0] - ex, p[1] - ey) if p else None
    ns = [n for n in c if c[n]]; out = {}
    for n in tr:
        near = [m for m in ns if abs(m - n) <= 4] or ns
        mx, my = np.median([c[m][0] for m in near]), np.median([c[m][1] for m in near])
        ok = c[n] and abs(c[n][0] - mx) <= 2.5 and abs(c[n][1] - my) <= 2.5
        d = c[n] if ok else (mx, my); out[n] = (tr[n][0] + d[0], tr[n][1] + d[1], bool(ok))
    cent.append(out)
    print([(n, round(v[0]), round(v[1]), 'ok' if v[2] else '--') for n, v in out.items()])
for n, im in ims.items():
    new = im.copy(); L = im.mean(2)
    for out in cent:
        if n not in out: continue
        px, py = int(round(out[n][0])), int(round(out[n][1]))
        for y in range(py - 7, py + 8):
            vy = np.clip((7.6 - abs(y - py)) / 2.5, 0, 1)
            seg = L[y, px + 1:px + 8]; v = px + 1 + int(np.argmin(seg))      # darkest point before the wall
            for q in range(px + 1, v + 1):                                   # stop early if the wall starts before it
                if L[y, q:q + 5].min() > 60 and L[y, q] > L[y, q - 1] + 6: v = q - 1; break
            base = np.median(im[y - 1:y + 2, px - 15:px - 7].reshape(-1, 3), 0); right = im[y, v]
            for x in range(px - 8, v + 1):
                wx = np.clip((x - (px - 8)) / 3, 0, 1) * vy
                t = base + (right - base) * np.clip((x - px) / max(1, v - px), 0, 1) if x > px else base
                g = im[y, x - 8] - np.median(im[y, px - 16:px - 8], 0) if x - 8 <= px - 8 else 0
                new[y, x] = np.minimum(im[y, x], im[y, x] * (1 - wx) + (t + np.clip(g, -3, 3)) * wx)
    Image.fromarray(np.clip(new + .5, 0, 255).astype(np.uint8)).save(f'{DST}{n:03d}.png')

# ---- the ceiling shot
ims = {n: np.asarray(Image.open(f'{SRC}{n:03d}.png').convert('RGB')).astype(np.float32) for n in range(142, 199)}
# where the lips are, read off enlargements; between these frames he moves evenly
key = {142: (412, 168), 144: (404, 159), 146: (401, 150), 148: (395, 146.5), 150: (390.6, 146), 156: (379, 146), 164: (372, 144), 170: (379, 142.6), 178: (383, 148), 184: (382, 148.5), 190: (382, 149), 198: (387.8, 150.4)}
def spot(im, x, y):                                   # the palest, pinkest point near there
    best = None
    for yy in range(int(y) - 7, int(y) + 8):
        for xx in range(int(x) - 7, int(x) + 8):
            C = np.median(im[yy, xx + 5:xx + 11], 0); s = (im[yy, xx, 1] - C[1]) + 1.5 * (im[yy, xx, 2] - C[2]) - 2 * np.hypot(xx - x, yy - y)
            if C.mean() > im[yy, xx - 7:xx - 3].mean() + 25 and (best is None or s > best[0]): best = (s, xx, yy)
    return best
k = sorted(key); tr = {}
for n, im in ims.items():
    x, y = np.interp(n, k, [key[i][0] for i in k]), np.interp(n, k, [key[i][1] for i in k]); b = spot(im, x, y)
    tr[n] = (b[1], b[2]) if b and b[0] >= 30 else None
seen = [n for n in tr if tr[n]]
for n, im in ims.items():
    new = im.copy(); near = [m for m in seen if abs(m - n) <= 2]
    if near:
        gx = tr[n][0] if tr[n] else int(round(np.interp(n, seen, [tr[m][0] for m in seen]))); gy = tr[n][1] if tr[n] else int(round(np.interp(n, seen, [tr[m][1] for m in seen])))
        ys, xo = [], []
        for y in range(gy - 7, gy + 9):                 # his outline: the last pixel in each row that isn't ceiling
            C = np.median(im[y - 1:y + 2, gx + 6:gx + 12].reshape(-1, 3), 0); d = np.abs(im[y, gx - 7:gx + 6] - C).max(1)
            i = np.nonzero(d > 24)[0]
            if len(i): ys.append(y); xo.append(gx - 7 + i[-1])
        ys, xo = np.array(ys), np.array(xo, float)
        sl = np.median([(xo[j] - xo[i]) / (ys[j] - ys[i]) for i in range(len(ys)) for j in range(i + 4, len(ys))]); ic = np.median(xo - sl * ys)
        for y in range(gy - 7, gy + 9):
            e = sl * y + ic - .3; C = np.median(im[y - 1:y + 2, gx + 6:gx + 12].reshape(-1, 3), 0); e0 = int(round(e))
            W = np.median(im[y - 1:y + 2, e0 - 9:e0 - 4].reshape(-1, 3), 0); vy = min(1, (y - gy + 8) / 3, (gy + 9 - y) / 3)
            for x in range(e0 - 5, e0 + 5):
                a = np.clip((x - e) / 2 + .5, 0, 1); a = a * a * (3 - 2 * a); g = np.clip(im[y, x - 5] - W, -6, 6) * (1 - a) if x - 5 <= e0 - 4 else 0
                t = W + a * (C - W) + g; w = vy * min(1, (x - e0 + 6) / 3)
                pale = im[y, x].sum() > t.sum() + 6 or im[y, x, 0] > t[0] + 6      # only what shows lighter or redder than wool
                if pale: new[y, x] = im[y, x] * (1 - w) + t * w
    Image.fromarray(np.clip(new + .5, 0, 255).astype(np.uint8)).save(f'{DST}{n:03d}.png')
print('lips found in', len(seen), 'frames')
