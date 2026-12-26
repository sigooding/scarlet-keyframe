"""The hotel arrival's first shot: the woman of the couple, missing from the take, laid into her armchair (no video credits).

    python3 hotel-woman.py <take.mp4> <edited frame 54> <out dir> [--sheet]      (hotel-arrival-shot1-woman.jpg)

The edited frame (frame 54) is followed through the camera's glide by tracking her armchair; the front armchair is tracked on its
own and stays in front of her. A slow sway of a pixel or so keeps her from looking like a photograph.
"""
import sys, cv2, numpy as np
take, edit, out = sys.argv[1:4]; N, K = 109, 54
cap = cv2.VideoCapture(take); F = [cap.read()[1] for _ in range(N)]; G = [cv2.cvtColor(f, cv2.COLOR_BGR2GRAY) for f in F]
H, Wd = G[0].shape

# line the edited picture up with the take's own frame, and match its colours, on what the edit left alone round her
b = cv2.resize(cv2.imread(edit), (Wd, H), interpolation=cv2.INTER_AREA)
m = np.zeros((H, Wd), np.uint8); m[300:690, 340:900] = 255; m[330:640, 520:770] = 0
_, M = cv2.findTransformECC(G[K], cv2.cvtColor(b, cv2.COLOR_BGR2GRAY), np.eye(2, 3, dtype=np.float32), cv2.MOTION_AFFINE, (3, 200, 1e-7), m, 5)
b = cv2.warpAffine(b, M, (Wd, H), flags=cv2.INTER_CUBIC | cv2.WARP_INVERSE_MAP, borderMode=cv2.BORDER_REPLICATE).astype(np.float32)
E = np.clip(np.stack([np.polyval(np.polyfit(b[..., c][m > 0], F[K][..., c][m > 0].astype(float), 1), b[..., c]) for c in range(3)], 2), 0, 255).astype(np.uint8)

def follow(poly, holes=(), deg=4, name=""):
    m = np.zeros((H, Wd), np.uint8); cv2.fillPoly(m, [np.int32(poly)], 255)
    for h in holes: cv2.fillPoly(m, [np.int32(h)], 0)
    p0 = cv2.goodFeaturesToTrack(G[K], 400, .004, 4, mask=m, blockSize=5)
    A = {K: np.eye(2, 3)}; lk = dict(winSize=(21, 21), maxLevel=3, criteria=(3, 40, .003))
    for step in (1, -1):
        p, ids, i = p0.copy(), np.arange(len(p0)), K
        while 0 <= i + step < N:
            q, st, _ = cv2.calcOpticalFlowPyrLK(G[i], G[i + step], p, None, **lk); r, sb, _ = cv2.calcOpticalFlowPyrLK(G[i + step], G[i], q, None, **lk)
            ok = (st & sb).ravel().astype(bool) & (np.abs(p - r).max(2).ravel() < .4); p, ids, i = q[ok], ids[ok], i + step
            M, inl = cv2.estimateAffine2D(p0[ids], p, ransacReprojThreshold=.8); A[i] = M
    a = np.array([A[i].ravel() for i in range(N)]); t = np.linspace(-1, 1, N); s = np.stack([np.polyval(np.polyfit(t, a[:, c], deg), t) for c in range(6)], 1)
    c = np.array(poly, float).mean(0); P = lambda v: v[:, :2] @ c + v[:, 2] if v.ndim == 3 else None
    raw = np.array([x.reshape(2, 3) @ [*c, 1] for x in a]); smo = np.array([x.reshape(2, 3) @ [*c, 1] for x in s])
    print(name, "points", len(p0), "left at the ends", len(ids), "worst gap raw/smooth px", np.abs(raw - smo).max().round(2), "travel", (smo[-1] - smo[0]).round(1), "scale", (s[-1][0] / s[0][0]).round(3))
    return [x.reshape(2, 3) for x in s]

chair = follow([(505, 398), (622, 400), (640, 455), (735, 470), (735, 590), (590, 600), (480, 560), (480, 470), (580, 475)], name="chair")
front = follow([(400, 720), (412, 672), (560, 612), (690, 604), (706, 616), (706, 720)], deg=7, name="front chair")

# her outline at frame 54 (sure / maybe), refined by GrabCut on the edited picture
o = lambda pts: np.int32([(440 + x / 2, 300 + y / 2) for x, y in pts])
maybe = o([(285, 76), (325, 82), (352, 118), (356, 165), (345, 182), (395, 190), (420, 215), (432, 270), (436, 336), (480, 362), (515, 400), (540, 450), (556, 520), (572, 555), (592, 585), (622, 603), (624, 630), (590, 642),
           (560, 646), (522, 632), (498, 600), (462, 560), (400, 560), (350, 580), (318, 560), (322, 480), (322, 365), (245, 356), (222, 340), (185, 338), (180, 300), (196, 270), (204, 235), (216, 190), (234, 175), (232, 120), (248, 88)])
sure = o([(290, 100), (318, 108), (330, 140), (322, 180), (340, 205), (388, 215), (405, 260), (412, 335), (400, 390), (330, 400), (335, 350), (255, 335), (225, 318), (205, 312), (215, 280), (228, 240), (240, 200), (255, 180), (258, 130), (268, 105)])
gm = np.full((H, Wd), cv2.GC_BGD, np.uint8); cv2.fillPoly(gm, [maybe], cv2.GC_PR_FGD); cv2.fillPoly(gm, [sure], cv2.GC_FGD)
cv2.grabCut(E, gm, None, np.zeros((1, 65)), np.zeros((1, 65)), 6, cv2.GC_INIT_WITH_MASK)
cut = ((gm == 1) | (gm == 3)).astype(np.uint8)
low = np.zeros_like(cut); cv2.fillPoly(low, [maybe], 1); low[:485] = 0          # below the chair's arm the leather and carpet round her come along
n, lab, st, _ = cv2.connectedComponentsWithStats(cut | low); cut = (lab == 1 + st[1:, 4].argmax()).astype(np.uint8)
cut = cv2.morphologyEx(cut, cv2.MORPH_CLOSE, np.ones((5, 5), np.uint8)).astype(np.float32)
soft = cv2.GaussianBlur(cut, (0, 0), 3.0); alpha = cv2.GaussianBlur(cut, (0, 0), .9)
yy = np.arange(H)[:, None]; k = np.clip((yy - 475) / 25, 0, 1); alpha = alpha * (1 - k) + soft * k
fm = np.zeros((H, Wd), np.float32); cv2.fillPoly(fm, [np.int32([(380, 720), (408, 676), (440, 660), (520, 634), (585, 614), (650, 606), (688, 605), (700, 610), (705, 620), (706, 720)])], 1); fm = cv2.GaussianBlur(fm, (0, 0), .8)
alpha *= 1 - np.clip(cv2.GaussianBlur(cv2.dilate(fm, np.ones((7, 7))), (0, 0), 1.2), 0, 1)                             # nothing of the front chair travels with her

X, Y = np.meshgrid(np.arange(Wd, dtype=np.float32), np.arange(H, dtype=np.float32))
head = np.exp(-(((X - 582) / 45) ** 2 + ((Y - 385) / 55) ** 2)); chest = np.exp(-(((X - 595) / 60) ** 2 + ((Y - 430) / 45) ** 2))
for i in range(N):
    t = i / 24; breath = np.sin(2 * np.pi * t / 3.9 + .6); sway = np.sin(2 * np.pi * t / 6.5 - .4) + .35 * np.sin(2 * np.pi * t / 2.9)
    mx, my = X - .75 * sway * head, Y + .55 * breath * chest + .35 * sway * head
    mx, my = mx.astype(np.float32), my.astype(np.float32)
    e, a = cv2.remap(E, mx, my, cv2.INTER_CUBIC), cv2.remap(alpha, mx, my, cv2.INTER_LINEAR)
    w = lambda im, M: cv2.warpAffine(im, M, (Wd, H), flags=cv2.INTER_CUBIC, borderMode=cv2.BORDER_REPLICATE)
    a = np.clip(w(a, chair[i]), 0, 1) * (1 - np.clip(w(fm, front[i]), 0, 1)); e = w(e, chair[i]).astype(np.float32)
    f = F[i].astype(np.float32); cv2.imwrite(f"{out}/{i:03d}.png", np.clip(f * (1 - a[..., None]) + e * a[..., None] + .5, 0, 255).astype(np.uint8))
if "--sheet" in sys.argv:
    row = [cv2.resize(cv2.imread(f"{out}/{i:03d}.png")[330:690, 430:830], None, fx=2, fy=2, interpolation=cv2.INTER_CUBIC) for i in (0, 27, 54, 80, 108)]
    row.append(cv2.resize(cv2.cvtColor((alpha * 255).astype(np.uint8), cv2.COLOR_GRAY2BGR)[330:690, 430:830], None, fx=2, fy=2))
    cv2.imwrite(f"{out}/../sheet.jpg", np.vstack([np.hstack(row[:3]), np.hstack(row[3:])]))
