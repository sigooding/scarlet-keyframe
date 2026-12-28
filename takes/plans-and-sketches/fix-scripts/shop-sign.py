#!/usr/bin/env python3
"""Hang the shop's own sign on its wall: the board of the family photo (props/kaneko-sign-board.jpg).

Vera holds the photo up "beside the real thing. They match" (44:09), but the wall showed another board: brown, the
name written across, no noodle bowl. This lays the real board over that panel, corner on corner:
- the light is the old panel's own: its bare wood (the strokes left out, smoothed) gives the light at each point,
  and how pale the old strokes are there gives the steam or the bulb's bloom lying over them;
- the bulb, its socket and its wire stay in front, and so do the people (their cut-outs, or a drawn edge);
- where people are cut out for the depth move, the plate behind them gets the same board.

    <venv>/bin/python shop-sign.py <repository> <out folder> [name ...]      # needs cv2 and numpy; no credits
"""
import json, os, shutil, sys
import cv2
import numpy as np

REPO, OUT, ONLY = sys.argv[1], sys.argv[2], sys.argv[3:]
FILM = os.path.join(REPO, 'public/film')
lin = lambda a: (np.clip(a, 0, 255) / 255.0) ** 2.2
srgb = lambda a: np.clip(a, 0, 1) ** (1 / 2.2) * 255.0
# How much lighter the cream board is than the brown panel in the same place and light (44:12 against 44:39), BGR, linear.
GAIN = np.array([1.9, 1.8, 1.6])

JOBS = {
    # corners: top left, top right, bottom right, bottom left. bulb: its own outline (wire, socket, glass), a corner to count from first.
    's55/221-they-match-sign': dict(src='img/festival/s55/221-they-match-print.jpg', depth='depth/s55/221-they-match/depth.png',
        quad=[(716.0, 171.3), (1163.2, 171.3), (1159.4, 392.0), (720.0, 391.8)], bulb=((876, 130), [(58, -30), (58, 25), (53, 27), (50, 33), (49.5, 55.5), (48, 62), (44, 72), (40.5, 82), (40, 89), (42, 97), (47, 104.5), (53, 109), (60, 111.3), (67, 109), (73, 104.5), (78, 97), (80.5, 89), (80, 82), (76.5, 73), (71.5, 63), (69.5, 55.5), (69, 33), (66, 27), (61, 25), (61, -30)]), lamp=(936, 215), soft=0.4),
    's56/224-stool-three-sign': dict(src='img/s56/224-stool-three.jpg', depth='depth/s56/224-stool-three/depth.png',
        quad=[(481.6, 164.4), (843.8, 158.6), (840.4, 338.2), (487.4, 339.4)], lamp=(962, 176), soft=0.45),
    's58/225-bring-her-sign': dict(src='img/s58/225-bring-her-r1.jpg', depth='depth/s58/225-bring-her-r1/depth.png', people='depth/s58/225-bring-her-r1/people-1',
        quad=[(713.4, 151.5), (1186.8, 151.3), (1182.6, 380.6), (718.2, 380.9)], bulb=((889, 115), [(59, -30), (59, 25.5), (54, 28), (51.5, 34), (51, 54), (50, 61), (47, 69), (43.5, 77), (42.8, 84), (44.5, 91), (49, 97), (54.5, 100.7), (60.3, 102), (66, 100.7), (71.5, 97), (76.5, 91), (78.3, 84), (77.5, 77), (73.5, 69), (70, 61), (69.3, 54), (69, 34), (66.5, 28), (61.5, 25.5), (61.5, -30)]), lamp=(949, 195), soft=0.45, steam=[(985, 250), (1070, 225), (1125, 300), (1160, 420), (1010, 420), (975, 330)]),
    's58/476-too-much-sign': dict(src='img/s58/476-too-much.jpg', depth='depth/s58/476-too-much/depth.png',
        quad=[(745.0, 8.4), (1249.4, 6.6), (1244.6, 254.8), (751.0, 254.8)], bulb=((934, 0), [(50, -4), (49.5, 21.5), (50, 29), (46, 38), (42, 46), (41, 54), (43, 62), (48, 69), (54, 73), (60.7, 75), (67.5, 73), (73.5, 69), (78.5, 62), (80.5, 54), (79.5, 46), (75.5, 38), (71, 29), (70.5, 21.5), (70, -4)]), lamp=(994, 51), soft=0.8, steam=[(1030, 130), (1095, 95), (1140, 150), (1215, 300), (1060, 300), (1030, 210)]),
    # 44:12 had the right lettering on a nearly square board: 'was' is that board, and the wall to its left is free for the rest.
    's56/223-the-third-stool-sign': dict(src='img/s56/223-the-third-stool.jpg', depth='depth/s56/223-the-third-stool/depth.png', people='depth/s56/223-the-third-stool/people-1',
        was=[(576.3, 149.8), (818.0, 146.6), (819.0, 348.4), (577.0, 354.6)], quad=[(421.5, 151.8), (818.4, 146.2), (819.4, 349.0), (422.5, 358.6)], lamp=(966, 197), soft=0.8),
    # The first visit (21:04 to 21:45): the same wall by night, the bulb to the right of the panel, steam in its light.
    's17/187-you-got-old-sign': dict(src='img/s17/187-you-got-old.jpg', depth='depth/s17/187-you-got-old/depth.png',
        quad=[(490.0, 162.6), (891.5, 158.0), (886.0, 355.2), (495.2, 356.4)], soft=0.5, steam=[(745, 120), (930, 120), (930, 390), (800, 390), (815, 290), (770, 230)], steam_soft=22, steam_colour=(96, 161, 211), hides=1, fog_smooth=2.5,
        edge_of=([(606, 390), (612, 382), (617, 372), (623, 362), (631, 354), (640, 346), (650, 341), (657, 338), (663, 335), (675, 333), (690, 332.5), (697, 333), (702, 336), (707, 339.5), (713, 338.5),
                  (722, 338), (730, 340.5), (735, 345), (738, 349), (742, 349.5), (747, 353), (749.5, 358), (751, 364), (752, 390)], 0.8)),
    's17/359-eat-then-go-sign': dict(src='img/s17/359-eat-then-go.jpg', depth='depth/s17/359-eat-then-go/depth.png',
        quad=[(491.4, 159.0), (891.0, 155.2), (892.8, 354.6), (491.4, 357.0)], soft=0.6, steam=[(770, 110), (940, 110), (940, 400), (780, 400), (800, 330), (850, 290), (815, 230)], steam_soft=20, steam_colour=(108, 172, 221), hides=1, fog_smooth=2.5,
        edge_of=([(470, 380), (478, 362), (486, 352), (494, 342), (500, 334), (506, 328), (514, 322), (523, 317), (531, 312.5), (538, 310), (546, 307), (556, 305.5), (566, 305), (577, 305.5), (583, 307), (590, 311),
                  (598, 316), (606, 320), (615, 324), (624, 329), (633, 334), (639, 339), (643, 343.5), (648, 344.5), (652, 347), (654.5, 352), (655, 360), (655, 380)], 0.8)),
    's17/434-i-was-already-old-sign': dict(src='img/s17/434-i-was-already-old.jpg', depth='depth/s17/434-i-was-already-old/depth.png', people='depth/s17/434-i-was-already-old/people-1',
        quad=[(643.5, 141.0), (1197.0, 102.5), (1187.0, 412.0), (649.5, 412.0)], soft=3.0, edge=3.0, steam=[(560, 40), (900, 40), (960, 180), (880, 260), (830, 300), (860, 460), (560, 460)], steam_soft=30, steam_colour=(76, 90, 103), fog_smooth=13),
    's17/465-kaneko-at-counter-sign': dict(path='src/assets/recreated-uncut/465-kaneko-at-counter.jpg',
        quad=[(4.6, 66.2), (121.6, 97.4), (119.3, 192.6), (3.6, 174.8)], soft=0.9, edge=1.0, inner=(0.86, 0.74)),
    # 21:01, "Exactly the drawing": the counter from the passage, the board tipped forward over the curtain.
    's16/248-exactly-the-drawing-sign': dict(src='img/s16/248-exactly-the-drawing.jpg', depth='depth/s16/248-exactly-the-drawing/depth.png',
        quad=[(1017.3, 156.5), (1210.0, 67.0), (1248.3, 224.0), (1049.0, 283.0)], soft=1.1, edge=1.1, inner=(0.84, 0.80), left=(0.72, 0.2, 2.4)),
}


def board():
    """The board alone, square on, without its rope: linear, its cream ground at 1."""
    a = cv2.imread(os.path.join(FILM, 'img/props/kaneko-sign-board.jpg')).astype(np.float32)
    w, h = 1508, 777
    m = cv2.getPerspectiveTransform(np.float32([(235, 168), (1732, 171), (1730, 935), (231, 934)]), np.float32([(0, 0), (w, 0), (w, h), (0, h)]))
    a = cv2.warpPerspective(a, m, (w, h), flags=cv2.INTER_AREA)
    k = np.zeros((h, w), np.float32); k[0:52, 690:822] = 1; k = cv2.GaussianBlur(k, (0, 0), 5)[..., None]; k[0:40, 700:812] = 1
    b = np.roll(a, -150, axis=1); b[:4] = b[4:8]
    a = a * (1 - k) + b * k
    l = lin(a); g = l.reshape(-1, 3); s = g.sum(1); cream = np.median(g[s > np.percentile(s, 45)], 0)
    return l / cream


def normconv(v, m, s):
    m = m.astype(np.float32)[..., None]
    a = cv2.GaussianBlur(v * m, (0, 0), s); b = cv2.GaussianBlur(m, (0, 0), s)
    return a / np.maximum(b if b.ndim == 3 else b[..., None], 1e-4), (b if b.ndim == 2 else b[..., 0])


def filled(v, m, s):
    """v where m is set, spread smoothly over the rest: narrow where there is enough of it, wider where there isn't."""
    out = None
    for k in (8, 4, 2, 1):
        f, w = normconv(v, m, s * k)
        if out is None: out = f
        else:
            t = np.clip(w / 0.25, 0, 1)[..., None]; out = out * (1 - t) + f * t
    return out


def hang(img, j, art, keep=None):
    """img (BGR, 0 to 255) with the board in the panel's place. keep: how much of the old picture stays (people)."""
    H, W = img.shape[:2]; q = np.float32(j['quad']); ah, aw = art.shape[:2]
    x0, y0 = np.floor(q.min(0)).astype(int) - 40; x1, y1 = np.ceil(q.max(0)).astype(int) + 40
    x0, y0, x1, y1 = max(0, x0), max(0, y0), min(W, x1), min(H, y1)
    old = lin(img[y0:y1, x0:x1].astype(np.float32)); o = np.float32([x0, y0]); h, w = old.shape[:2]
    big = 4                                                    # the panel's edge, softly
    m = np.zeros((h * big, w * big), np.uint8); cv2.fillConvexPoly(m, np.int32(np.round((q - o + 0.5) * big)), 255)
    panel = cv2.GaussianBlur(cv2.resize(m, (w, h), interpolation=cv2.INTER_AREA).astype(np.float32) / 255, (0, 0), j.get('edge', 0.7))
    c = q.mean(0); was = np.float32(j.get('was', j['quad'])); wc = was.mean(0); inner = np.zeros((h, w), np.uint8); cv2.fillConvexPoly(inner, np.int32(np.round((was - wc) * np.float32(j.get('inner', (0.88, 0.76))) + wc - o)), 1)
    shade = np.ones((h, w), np.float32)                        # the shadow of the part that is new on the wall
    if 'was' in j:
        k = np.zeros((h, w), np.uint8); cv2.fillPoly(k, [np.int32(np.round((q - o + np.float32([-3, 5])) * 8))], 255, cv2.LINE_AA, 3); k = cv2.GaussianBlur(k.astype(np.float32) / 255, (0, 0), 3.5)
        fade = np.clip((was[:, 0].min() - 4 - x0 - np.arange(w)) / 14.0, 0, 1)[None]; shade = 1 - 0.62 * k * fade
    front = np.zeros((h, w), np.float32)                       # the bulb and its socket
    if 'bulb' in j:
        k = np.zeros((h, w), np.uint8); cv2.fillPoly(k, [np.int32(np.round((np.float32(j['bulb'][1]) + np.float32(j['bulb'][0]) - o) * 8))], 255, cv2.LINE_AA, 3); front = k.astype(np.float32) / 255
    ppl = np.zeros((h, w), np.float32) if keep is None else keep[y0:y1, x0:x1]
    clear = (inner > 0) & (cv2.dilate(front, np.ones((7, 7))) < 0.5) & (cv2.dilate(ppl, np.ones((9, 9))) < 0.03)
    lum = old @ np.float32([0.07, 0.72, 0.21]); flat = np.where(clear, lum, 0).astype(np.float32)
    size = int(round((q[1, 0] - q[0, 0]) * 0.13)) | 1; env = cv2.GaussianBlur(cv2.morphologyEx(flat, cv2.MORPH_CLOSE, cv2.getStructuringElement(cv2.MORPH_ELLIPSE, (size, size))), (0, 0), 6)
    ink = clear & (lum < env * j.get('ink', 0.62)); wood = clear & ~cv2.dilate(ink.astype(np.uint8), np.ones((7, 7))).astype(bool)
    core = cv2.erode(ink.astype(np.uint8), np.ones((5, 5))).astype(bool)
    # The light: a smooth fall-off from the lamp, fitted to the old panel's bare wood where no steam lies over it.
    yy, xx = np.mgrid[0:h, 0:w].astype(np.float32); pw = float(q[1, 0] - q[0, 0]); u, v = (xx + x0 - c[0]) / pw, (yy + y0 - c[1]) / pw
    steam = np.zeros((h, w), np.float32)
    if 'steam' in j:
        k = np.zeros((h, w), np.uint8); cv2.fillPoly(k, [np.int32(np.float32(j['steam']) - o)], 255); steam = cv2.GaussianBlur(k.astype(np.float32) / 255, (0, 0), j.get('steam_soft', 14))
    B = [np.ones_like(u), u, v]
    if 'lamp' in j:
        d = np.hypot((xx + x0 - j['lamp'][0]) / pw, (yy + y0 - j['lamp'][1]) / pw); B += [1 / (1 + (d / 0.12) ** 2), 1 / (1 + (d / 0.45) ** 2)]
    B = np.stack(B, -1); at = wood & (steam < 0.05); X, Y = B[at], cv2.GaussianBlur(old, (0, 0), 1.0)[at]; wt = np.ones(len(X))
    for _ in range(6):                                          # the darker stains and the panel's burnt rim count less
        A = X * wt[:, None]; T = np.linalg.solve(A.T @ A + 1e-4 * len(X) * np.eye(X.shape[1]), A.T @ (Y * wt[:, None])); e = ((Y - X @ T) / np.maximum(X @ T, 1e-3)).mean(1); wt = np.where(e < 0, 0.45, 1.0)
    if 'lamp' in j: T = T.copy(); T[3] *= j.get('glow', 0.45)                       # the bulb hangs in front of the wall: the board behind it is no brighter than the bulb
    lo = j.get('low', 0.35) * np.median(Y, 0); k = 0.18 * np.median(Y, 0); M = (lo + k * np.logaddexp(0, (B @ T - lo) / k)).astype(np.float32)      # never quite dark, without an edge
    if 'was' in j:                                              # the new part falls into shade as the wall above and below it does
        t0, b0, xl = int(q[:2, 1].min() - y0), int(q[2:, 1].max() - y0), int(was[:, 0].min() - x0) + 14
        wall = np.concatenate([old[max(0, t0 - 36):t0 - 6], old[b0 + 14:b0 + 38]]).mean(0); wall = cv2.GaussianBlur(wall[None], (0, 0), 16)[0]
        fall = np.clip(wall / wall[xl], 0.25, 1.0) ** j.get('fall', 1.0); M[:, :xl] = M[:, xl:xl + 1] * fall[None, :xl]
        M = cv2.GaussianBlur(M, (0, 0), 7, borderType=cv2.BORDER_REPLICATE)
    if 'left' in j:                                             # the far end sinks into the haze: (light at the edge, how far in, softness of the edge)
        e = q[3] - q[0]; into = ((xx + x0 - q[0, 0]) * e[1] - (yy + y0 - q[0, 1]) * e[0]) / float(np.hypot(*e)) / pw; g = np.clip(into / j['left'][1], 0, 1); g = g * g * (3 - 2 * g)
        M = M * (j['left'][0] + (1 - j['left'][0]) * g)[..., None]; panel = panel * g + cv2.GaussianBlur(panel, (0, 0), j['left'][2]) * (1 - g)
    # What lies in front of the board: the bulb's bloom (the old strokes are paler there), and the steam.
    k = core & (steam < 0.3); q8 = (old / M)[k].mean(1); r = float(np.percentile(q8, 10)); V = np.zeros_like(M)
    if 'lamp' in j:
        near = k & (d < 0.3); e = np.exp(-d / 0.13)
        if near.sum() > 50: V = (np.clip(np.median((old[near] - r * M[near]) / e[near][:, None], 0), 0, None) * e[..., None] * j.get('veil', 1.0)).astype(np.float32)
    C = lin(np.float32(j.get('steam_colour', (150, 180, 200)))); tau = lambda z: np.clip(((z - M) * (C - M)).sum(2) / np.maximum(((C - M) ** 2).sum(2), 1e-4), 0, 1)
    free = (ppl < 0.03) & (cv2.dilate(front, np.ones((7, 7))) < 0.5) & ~cv2.dilate(core.astype(np.uint8), np.ones((9, 9))).astype(bool)
    F = filled(old, free if j.get('hides') else free & clear, 2.2)                # the old picture without its lettering
    thick = tau(cv2.GaussianBlur(F, (0, 0), j.get('fog_smooth', 1.0))); hide = np.clip((thick - 0.30) / 0.35, 0, 1) * steam * float(j.get('hides', 0)); hide = (hide * hide * (3 - 2 * hide))[..., None]
    thick = (np.minimum(thick, 0.92) * steam * j.get('fog', 1.0))[..., None]
    S = M
    P = cv2.getPerspectiveTransform(np.float32([(0, 0), (aw, 0), (aw, ah), (0, ah)]), (q - o))
    f = (q[1, 0] - q[0, 0]) / aw; a = cv2.GaussianBlur(art, (0, 0), 0.4 / f)
    a = cv2.warpPerspective(a, P, (w, h), flags=cv2.INTER_LINEAR, borderMode=cv2.BORDER_REPLICATE); a = cv2.GaussianBlur(a, (0, 0), j['soft'])
    n = 1 - (1 - np.clip(M * (1.0 if 'was' in j else GAIN) * j.get('gain', 1.0) * a, 0, 1)) * (1 - np.clip(V, 0, 1)); n = n * (1 - thick) + C * thick
    n = n * (1 - hide) + np.where(free[..., None], old, F) * hide                  # where the steam is thick, nothing but steam
    t = n.max(2, keepdims=True); n = n * np.where(t > 0.5, 0.5 + 0.38 * (1 - np.exp(-(t - 0.5) / 0.38)), t) / np.maximum(t, 1e-4)      # the brightest part rolls off and keeps its colour
    if 'bulb' in j: g = cv2.GaussianBlur(front, (0, 0), 0.6)[..., None]; n = n * (1 - g) + old * g       # the bulb, its socket and wire stay
    res = old - cv2.GaussianBlur(old, (0, 0), 1.2); sd = float(np.std((res / np.maximum(S, 1e-3))[wood]))                  # the picture's own grain
    rng = np.random.default_rng(3); gr = cv2.GaussianBlur(rng.normal(0, 1, (h, w)).astype(np.float32), (0, 0), 0.8); gr /= gr.std()
    n = n * (1 + gr[..., None] * min(sd, 0.018))
    m = (panel * (1 - ppl))[..., None]; out = img.astype(np.float32).copy(); out[y0:y1, x0:x1] = srgb(old * (1 - (1 - shade[..., None]) * (1 - ppl[..., None])) * (1 - m) + n * m)
    if 'debug' in j: cv2.imwrite(j['debug'], np.hstack([srgb(S), srgb(V + C * thick), np.repeat(ink[..., None] * 255.0, 3, 2)]))
    return out, r


# 78:21, "holding the old noodle-shop sign against her chest, wrapped in a blanket": the board in her arms had other words on it.
HELD = dict(name='s99/157-the-sign-held', src='img/s99/157-the-sign.jpg', depth='depth/s99/157-the-sign/depth.png',
    quad=[(801.2, 601.3), (907.3, 670.4), (693.5, 1055.5), (579.0, 991.1)],      # the whole board, as if nothing were in front
    seen=[[(703.6, 776), (729.8, 725), (760, 673.4), (780, 638.5), (791.7, 618.8), (798.3, 612.3), (805.5, 609.8), (815.7, 610.8), (821.5, 614.5), (833.2, 621.7), (853.6, 636.3), (873.9, 649.4), (892.9, 661), (898.7, 666.9),
           (901.3, 674.1), (899.4, 684.3), (894.3, 694.5), (888.5, 706.2), (880.5, 720), (869.6, 725.1), (859.4, 729.5), (850.7, 735.3), (841.9, 739.7), (837.5, 744), (829, 741.5), (815.7, 737.9), (808.4, 740.4), (799.7, 745.5),
           (791, 754.2), (782.2, 760), (776.4, 764.4), (770.6, 770.9), (764.8, 778.2), (763.3, 782.6), (757.5, 782.6), (750.2, 782.6), (741.5, 779.7), (733.5, 775.8), (724, 776), (712.4, 777.5)],
          [(658.5, 856.8), (666.5, 854.6), (681, 853.2), (688.3, 849.5), (694.1, 846.6), (710.1, 845.9), (710.1, 854.6), (707.2, 864.8), (706.1, 882.3), (706.9, 904.1), (708, 933.2), (708.7, 955), (710.1, 976.9), (712.3, 998.7),
           (713.8, 1007.5), (710.1, 1019.1), (702.9, 1036.6), (694.1, 1054), (691.2, 1054), (681, 1048.2), (641.7, 1027.8), (608.2, 1010.4), (584.9, 994.4), (583.9, 991.4), (585.7, 982.7), (593.7, 965.2), (606.8, 939), (621.3, 915.7), (637.4, 889.5)]],
    # what goes where on it: the piece of the board's art (x0, y0, x1, y1 of 1508 x 777), and its box on the held board (of 129 x 445)
    parts=[((335, 14, 950, 390), (18, 24, 108, 106)), ((385, 392, 885, 745), (28, 112, 99, 190)), ((1005, 220, 1508, 705), (18, 306, 118, 406))],
    less=[(1600, 500), (1400, 500), (1340, 560), (1285, 620), (1285, 760), (1600, 760)])        # the wall board's worn corner beside the bowl


def held(img, j, art):
    H, W = img.shape[:2]; bw, bl, z = 129, 445, 4; q = np.float32(j['quad']); x0, y0 = np.floor(q.min(0)).astype(int) - 12; x1, y1 = np.ceil(q.max(0)).astype(int) + 12
    old = lin(img[y0:y1, x0:x1].astype(np.float32)); h, w = old.shape[:2]; o = np.float32([x0, y0]); lum = old @ np.float32([0.07, 0.72, 0.21])
    draw = lambda pts, soft: cv2.GaussianBlur(cv2.fillPoly(np.zeros((h, w), np.uint8), [np.int32(np.round((np.float32(p) - o) * 8)) for p in pts], 255, cv2.LINE_AA, 3).astype(np.float32) / 255, (0, 0), soft)
    seen = draw(j['seen'], 0.5); whole = draw([j['quad']], 0.5); P = cv2.getPerspectiveTransform(np.float32([(0, 0), (bw * z, 0), (bw * z, bl * z), (0, bl * z)]), q - o)
    # the bare wood under the old words, and its light
    inside = seen > 0.98; env = cv2.GaussianBlur(cv2.morphologyEx(np.where(inside, lum, 0).astype(np.float32), cv2.MORPH_CLOSE, cv2.getStructuringElement(cv2.MORPH_ELLIPSE, (25, 25))), (0, 0), 4)
    ink = cv2.dilate(cv2.morphologyEx((inside & (lum < 0.4 * env) & (lum < 0.45 * np.median(lum[inside]))).astype(np.uint8), cv2.MORPH_OPEN, np.ones((3, 3))), np.ones((5, 5))).astype(bool); sat = 1 - old.min(2) / np.maximum(old.max(2), 1e-3)
    white = cv2.dilate((inside & (sat < 0.38) & (lum > 1.3 * np.median(lum[inside & ~ink])) & (np.arange(h)[:, None] > (0.72 * h))).astype(np.uint8), np.ones((5, 5))).astype(bool); wood = inside & ~ink & ~white
    base = filled(old, wood, 1.2); base[wood] = old[wood]
    if 'debug' in j: k = img[y0:y1, x0:x1].copy(); k[ink] = (0, 0, 255); k[white] = (255, 0, 0); cv2.imwrite(j['debug'], np.hstack([img[y0:y1, x0:x1], k, srgb(base).astype(np.uint8)]))
    yy, xx = np.mgrid[0:h, 0:w].astype(np.float32); B = np.stack([np.ones_like(xx), xx / w - 0.5, yy / h - 0.5], -1); X, Y = B[wood], lum[wood]
    T = np.linalg.solve(X.T @ X + 1e-3 * len(X) * np.eye(3), X.T @ Y); L = np.clip(B @ T, 0.4 * np.median(Y), None).astype(np.float32)
    g = base @ np.float32([0.07, 0.72, 0.21]); far, ok = normconv(np.repeat(g[..., None], 3, 2), wood, 6.0); far = np.where(ok > 0.02, far[..., 0], L); L = L * np.clip(far / L, 0.35, 1.12)
    tex = np.clip(g / np.maximum(far, 1e-3), 0.6, 1.25) ** 0.8
    # the paint: cream, gone at the rim and in patches, as on the shop's board
    rng = np.random.default_rng(11); noise = sum(a * (lambda k: k / k.std())(cv2.GaussianBlur(rng.normal(0, 1, (bl * z, bw * z)).astype(np.float32), (0, 0), t)) for a, t in ((1.0, 40), (0.8, 14), (0.6, 5)))
    v, u = np.mgrid[0:bl * z, 0:bw * z].astype(np.float32) / z; rim = np.minimum.reduce([(u - 7.5) * 1.6, bw - 3.5 - u, v - 6, (bl - 17 - v) * 0.8]); low = np.hypot(u, (bl - v) / 1.15) - 40      # the lower left corner is bare, as there
    paint = np.clip((np.minimum(rim, low) - 2.5 + noise * 2.2) / 1.6, 0, 1); words = np.ones((bl * z, bw * z, 3), np.float32)
    for (ax0, ay0, ax1, ay1), (bx0, by0, bx1, by1) in j['parts']:
        c = art[ay0:ay1, ax0:ax1]; bh, bn = int((by1 - by0) * z), int((bx1 - bx0) * z); c = np.minimum(cv2.resize(c, (bn, bh), interpolation=cv2.INTER_AREA), 1.0)
        e = np.zeros((bh, bn), np.float32); e[8:-8, 8:-8] = 1
        if 'less' in j: k = np.float32(j['less']) - np.float32([ax0, ay0]); cv2.fillPoly(e, [np.int32(k * np.float32([bn / (ax1 - ax0), bh / (ay1 - ay0)]))], 0)
        e = cv2.GaussianBlur(e, (0, 0), 3)[..., None]; words[by0 * z:by0 * z + bh, bx0 * z:bx0 * z + bn] *= 1 - e * (1 - c)
    to = lambda a: cv2.GaussianBlur(cv2.warpPerspective(cv2.GaussianBlur(a, (0, 0), 1.6), P, (w, h), flags=cv2.INTER_LINEAR, borderMode=cv2.BORDER_REPLICATE), (0, 0), 0.55)
    paint, words = to(paint)[..., None], to(words)
    cream = L[..., None] * tex[..., None] * np.float32(j.get('cream', (1.30, 1.80, 2.12)))
    n = (base * (1 - paint) + cream * paint) * (words * paint + (1 - paint) * (0.35 + 0.65 * words))
    hid = cv2.GaussianBlur(np.clip(whole - seen, 0, 1), (0, 0), 4.5)[..., None]; n = n * (1 - 0.7 * hid)                 # the hands and the blanket lie on it
    gr = cv2.GaussianBlur(rng.normal(0, 1, (h, w)).astype(np.float32), (0, 0), 0.8); n = n * (1 + gr[..., None] / gr.std() * 0.02)
    # the board's own lit rim and its edge stay
    m = seen[..., None]; out = img.astype(np.float32).copy(); out[y0:y1, x0:x1] = srgb(old * (1 - m) + n * m); return out


def calm_fence(d):
    """78:21's depth map had the fence's posts and rails far in front of what shows through the mesh, so they bent as the camera moved.
    Now the fence lies at the depth of what is behind it, and only the people stand nearer."""
    h, w = d.shape; f = w / 960.0; d = d.astype(np.float32); P = lambda pts: np.int32(np.round(np.float32(pts) * f))
    who = np.zeros((h, w), np.uint8)                           # around the people, loosely (in 960ths of the width)
    for pts in ([(160, 545), (158, 330), (178, 280), (200, 272), (200, 232), (268, 232), (268, 280), (300, 280), (300, 545)], [(255, 545), (255, 300), (312, 275), (318, 232), (331, 212), (350, 206), (368, 212), (381, 232), (388, 280), (470, 340), (470, 545)],
                [(455, 545), (455, 290), (502, 270), (506, 236), (516, 219), (534, 212), (552, 219), (562, 236), (566, 270), (612, 290), (612, 545)], [(585, 545), (585, 250), (635, 250), (650, 290), (676, 270), (678, 246), (686, 229), (703, 221), (719, 228), (728, 246), (734, 270), (782, 300), (782, 545)],
                [(782, 520), (782, 440), (800, 420), (806, 300), (812, 262), (878, 262), (884, 310), (908, 340), (908, 440), (955, 440), (955, 520), (905, 520), (905, 545), (812, 545), (812, 520)]): cv2.fillPoly(who, [P(pts)], 1)
    fence = np.zeros((h, w), np.uint8); cv2.line(fence, tuple(map(int, P([(-10, 177)])[0])), tuple(map(int, P([(970, 263)])[0])), 1, int(40 * f)); cv2.rectangle(fence, tuple(map(int, P([(92, 170)])[0])), tuple(map(int, P([(166, 545)])[0])), 1, -1)
    cv2.rectangle(fence, tuple(map(int, P([(-5, 350)])[0])), tuple(map(int, P([(170, 398)])[0])), 1, -1); cv2.rectangle(fence, tuple(map(int, P([(762, 240)])[0])), tuple(map(int, P([(800, 445)])[0])), 1, -1)
    near = cv2.dilate(((who > 0) & (d > 78)).astype(np.uint8), np.ones((int(14 * f) | 1,) * 2)) > 0; src = ~near & (fence == 0)
    back = filled(np.repeat(d[..., None], 3, 2), src, 9 * f)[..., 0]; back = np.where(src, d, back); back = cv2.GaussianBlur(back, (0, 0), 7 * f)
    m = np.clip((d - np.maximum(back + 14, 70)) / 34.0, 0, 1) * cv2.GaussianBlur(who.astype(np.float32), (0, 0), 2 * f)
    return np.clip(back * (1 - m) + d * m + 0.5, 0, 255).astype(np.uint8)


def main():
    art = board(); os.makedirs(OUT, exist_ok=True); cv2.imwrite(os.path.join(OUT, 'board.png'), srgb(art * 0.6))
    for name, j in JOBS.items():
        if ONLY and not any(o in name for o in ONLY): continue
        img = cv2.imread(os.path.join(FILM, j['src'])) if 'path' not in j else cv2.imread(os.path.join(REPO, j['path'])); assert img is not None, name
        j['debug'] = os.path.join(OUT, name.split('/')[-1] + '-debug.jpg'); keep = None
        d = os.path.join(OUT, 'depth', name)
        if 'depth' in j: os.makedirs(d, exist_ok=True); shutil.copy(os.path.join(FILM, j['depth']), os.path.join(d, 'depth.png'))
        if 'people' in j:
            res = json.load(open(os.path.join(FILM, j['people'], 'result.json'))); keep = np.zeros(img.shape[:2], np.float32)
            for c in res['cutouts']:
                a = cv2.imread(os.path.join(REPO, 'public' + c['image']), cv2.IMREAD_UNCHANGED)[..., 3].astype(np.float32) / 255
                if a.shape != keep.shape: a = cv2.resize(a, keep.shape[::-1], interpolation=cv2.INTER_AREA)
                keep = 1 - (1 - keep) * (1 - a)
        if 'edge_of' in j:                                      # a head in front, drawn: (points, softness)
            k = np.zeros(img.shape[:2], np.uint8); cv2.fillPoly(k, [np.int32(np.round(np.float32(j['edge_of'][0]) * 8))], 255, cv2.LINE_AA, 3)
            keep = cv2.GaussianBlur(k.astype(np.float32) / 255, (0, 0), j['edge_of'][1])
        new, r = hang(img, j, art, keep)
        p = os.path.join(OUT, 'img', name + '.jpg'); os.makedirs(os.path.dirname(p), exist_ok=True); cv2.imwrite(p, np.clip(new + 0.5, 0, 255).astype(np.uint8), [cv2.IMWRITE_JPEG_QUALITY, 92])
        if 'people' in j:                                       # the plate behind the people gets the same board
            q = os.path.join(d, 'people-1'); os.makedirs(q, exist_ok=True)
            for f in ('depth.png', 'result.json'): shutil.copy(os.path.join(FILM, j['people'], f), os.path.join(q, f))
            pl = cv2.imread(os.path.join(FILM, j['people'], 'plate.jpg')); assert pl.shape == img.shape, pl.shape
            j2 = dict(j); j2['debug'] = j['debug'].replace('-debug', '-plate-debug'); pn, _ = hang(pl, j2, art)
            cv2.imwrite(os.path.join(q, 'plate.jpg'), np.clip(pn + 0.5, 0, 255).astype(np.uint8), [cv2.IMWRITE_JPEG_QUALITY, 92])
        print(name, 'ink against wood', round(r, 3))
    if not ONLY or any(o in HELD['name'] for o in ONLY):
        p, d = os.path.join(OUT, 'img', HELD['name'] + '.jpg'), os.path.join(OUT, 'depth', HELD['name']); [os.makedirs(k, exist_ok=True) for k in (os.path.dirname(p), d)]; cv2.imwrite(os.path.join(d, 'depth.png'), calm_fence(cv2.imread(os.path.join(FILM, HELD['depth']), 0)))
        HELD['debug'] = os.path.join(OUT, '157-debug.png'); cv2.imwrite(p, np.clip(held(cv2.imread(os.path.join(FILM, HELD['src'])), HELD, art) + 0.5, 0, 255).astype(np.uint8), [cv2.IMWRITE_JPEG_QUALITY, 92]); print(HELD['name'])


main()
