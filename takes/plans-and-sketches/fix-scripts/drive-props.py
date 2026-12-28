"""Jack with the cut (above his left eyebrow, as the two bathroom clips show it) and the soaked receipts, by hand.
   <venv>/bin/python -I drive-props.py <repository> <out folder>"""
import sys, numpy as np, cv2
R, OUT = sys.argv[1:3]; I = R + '/public/film/img/'; V = R + '/public/film/video/festival/'; rng = np.random.default_rng(859)
rd = lambda p: cv2.imread(p).astype(np.float32) / 255
def frame(p, t): c = cv2.VideoCapture(V + p); c.set(cv2.CAP_PROP_POS_MSEC, t * 1000); return c.read()[1].astype(np.float32) / 255
blur = lambda a, s: cv2.GaussianBlur(a, (0, 0), s)
def noise(shape, s): n = blur(rng.random(shape).astype(np.float32), s); return (n - n.mean()) / n.std()
def poly(shape, pts, f): m = np.zeros(shape, np.uint8); cv2.fillPoly(m, [np.round(np.float32(pts) * 8).astype(np.int32)], 255, cv2.LINE_AA, 3); return blur(m.astype(np.float32) / 255, f)

def cut():
    J = rd(I + 'cast/nw_jack/coat-head.jpg'); H, W = J.shape[:2]; F = frame('lipsync-jack-and-vera-on-the-floor.mp4', 2.0)
    x0, y0, x1, y1 = 1300, 92, 1372, 166; P = F[y0:y1, x0:x1]; yy, xx = np.mgrid[0:y1 - y0, 0:x1 - x0].astype(np.float32); u, v = xx / (x1 - x0) - .5, yy / (y1 - y0) - .5
    w = poly(P.shape[:2], [(8, 4), (40, 8), (58, 40), (56, 66), (40, 66), (26, 40), (8, 26)], 1) > .05                                  # the wound: fit the skin round it
    B = np.stack([np.ones_like(u), u, v, u * v, u * u, v * v], -1); skin = np.empty_like(P)
    for c in range(3): k = np.linalg.lstsq(B[~w], P[~w][:, c], rcond=None)[0]; skin[..., c] = B @ k
    ratio = np.clip(P / np.maximum(skin, .02), .04, 1.0); edge = blur((poly(P.shape[:2], [(5, 1), (52, 3), (66, 36), (64, 71), (34, 71), (16, 44), (3, 28)], 3)), .1)[..., None]; ratio = ratio * edge + 1 - edge; only = blur(np.clip((.86 - ratio[..., 1]) * 7, 0, 1), 1.0)[..., None]; ratio = ratio * only + 1 - only
    k = 2.15; M = np.float32([[k * .98, -.10, 1541 - k * .98 * 40 + .10 * 34], [.0, k, 372 - k * 34]]); r = cv2.warpAffine(ratio, M, (W, H), flags=cv2.INTER_CUBIC, borderValue=(1, 1, 1)).clip(.03, 1)
    path = np.float32([(1566, 440), (1586, 462), (1611, 486), (1622, 516), (1621, 560), (1626, 612), (1619, 668), (1611, 726), (1607, 790), (1603, 828), (1606, 864), (1613, 896)])   # what ran down his temple, thinned by the rain
    t = np.linspace(0, 1, len(path)); q = np.linspace(0, 1, 900); X = np.interp(q, t, path[:, 0]); Y = np.interp(q, t, path[:, 1]); s = lambda a: np.convolve(np.pad(a, 40, 'edge'), np.hanning(81) / np.hanning(81).sum(), 'valid'); X, Y = s(X), s(Y)
    X += 2.4 * np.interp(q, np.linspace(0, 1, 26), rng.normal(0, 1, 26)); m = np.zeros((H, W), np.float32)
    for a in range(len(q)):
        wd = 8.5 * (1 - .62 * q[a]) * (1 + .22 * np.sin(q[a] * 31)); t0 = np.zeros((40, 40), np.uint8); xi, yi = int(X[a]), int(Y[a]); cv2.circle(t0, (int((20 + X[a] - xi) * 16), int((20 + Y[a] - yi) * 16)), int(wd * 16 / 2), 255, -1, cv2.LINE_AA, 4)
        z = m[yi - 20:yi + 20, xi - 20:xi + 20]; np.maximum(z, t0 / 255. * (1 - .42 * q[a]), out=z)
    m = blur(m, 1.3) * np.clip(.86 + .16 * noise((H, W), 5), .3, 1); edge = np.clip(m - blur(m, 3), 0, 1)
    out = J * r; tint = np.float32([.10, .09, .40]); out = out * (1 - .86 * m[..., None]) + out * tint * 1.25 * (.86 * m[..., None]) + (edge * .05)[..., None]
    pink = blur(m, 9) * .16; out = out * (1 - pink[..., None] * np.float32([.55, .5, .1])); cream = np.clip((J.mean(2) - .40) * 6, 0, 1); strip = poly((H, W), [(1604, 850), (1626, 880), (1640, 940), (1642, 1010), (1634, 1070), (1604, 1070), (1598, 1000), (1604, 930)], 2)                 # and soaked into the collar on that side (beat 857)
    n = noise((H, W), 6) * .5 + noise((H, W), 15) * .5; fall = np.clip((1086 - np.mgrid[0:H, 0:W][0]) / 150., 0, 1); st = np.clip((blur(strip, 9) * fall ** .7 - .30 - .16 * n) * 2.6, 0, 1) * blur(cream, 1.2); halo = np.clip((blur(strip, 18) * 1.5 * np.clip(fall + .25, 0, 1) - .16 - .08 * n) * 2, 0, 1) * blur(cream, 1.2) * (1 - st)
    dk = np.float32([.17, .165, .40]) * (1 + .22 * n[..., None]); out = out * (1 - .92 * st[..., None]) + out * dk * .92 * st[..., None]; out = out * (1 - (halo * .40)[..., None] * np.float32([.92, .88, .42]))
    return np.clip(out, 0, 1)

def receipts():
    A = rd(I + 's50/464-soaked-and-creased.jpg')[330:1230, 1080:1980]; h, w = A.shape[:2]; yy, xx = np.mgrid[0:h, 0:w].astype(np.float32)
    paper = poly((h, w), [(171, 128), (250, 136), (279, 55), (400, 90), (455, 103), (490, 128), (546, 166), (686, 199), (677, 247), (721, 273), (686, 345), (698, 358), (586, 598), (594, 690), (592, 718), (520, 743), (483, 832), (403, 810), (300, 780), (236, 742), (222, 712), (236, 640), (262, 590), (90, 560), (112, 470), (155, 400)], .8)
    thumb = poly((h, w), [(296, 412), (312, 382), (345, 362), (376, 357), (404, 366), (424, 390), (431, 424), (424, 456), (402, 494), (370, 528), (338, 562), (300, 596), (262, 634), (236, 668), (222, 716), (60, 716), (60, 575), (112, 512), (168, 462), (232, 424)], 1.2)
    warm = np.clip((A[..., 2] - A[..., 0] - .055) * 14, 0, 1); left = (xx < 235) & (yy > 280) & (yy < 620); paper = paper * (1 - thumb) * np.where(left, 1 - blur(warm, 2), 1)
    g = blur(A, .1); soft = blur(A, 9); flat = soft + (g - soft) * .55; lum = flat.mean(2); base = blur(lum, 40)                                          # quieten the brown blotches, keep the creases
    lum = np.clip(base + (lum - base) * .62, 0, 1) * 1.62 + .03; col = lum[..., None] * np.float32([.765, .985, 1.05]); col = col * .86 + g * .14 * np.float32([.8, 1, 1.05])
    def hand(lines, size):                                                                                                       # a receipt's own words in ballpoint: a plain font, made to wobble
        from PIL import Image, ImageDraw, ImageFont
        f = ImageFont.truetype('/usr/share/fonts/opentype/ipafont-gothic/ipagp.ttf', size); page = np.zeros((600, 560), np.float32); y = 22
        for t, x in lines:
            for ch in t:
                if ch != ' ':
                    g = Image.new('L', (size * 2, size * 2)); ImageDraw.Draw(g).text((size / 2, size / 2), ch, fill=255, font=f); g = g.rotate(rng.uniform(-9, 7), Image.BICUBIC); g = np.asarray(g, np.float32) / 255; n = size * 2
                    gy, gx = np.mgrid[0:n, 0:n].astype(np.float32); wob = lambda: noise((n, n), size / 5) * size * .035; g = cv2.remap(g, gx + wob() + (gy - n / 2) * .10, gy + wob(), cv2.INTER_CUBIC).clip(0, 1); g = g * np.clip(.86 + .2 * noise((n, n), 5), .35, 1)
                    yy0, xx0 = int(y - size / 2 + rng.uniform(-3, 3)), int(x - size / 2); ys, xs = max(0, yy0), max(0, xx0); z = page[ys:yy0 + n, xs:xx0 + n]; np.maximum(z, g[ys - yy0:ys - yy0 + z.shape[0], xs - xx0:xs - xx0 + z.shape[1]], out=z)
                x += size * rng.uniform(.84, .98)
            y += size * 1.55
        return page
    A1 = hand([('領収書', 170), ('一月十日', 292), ('金 五万円 也', 60), ('ロッカー代 一年分', 60), ('正に領収致しました', 60)], 46); A2 = hand([('一月十一日', 250), ('金 五万円 也', 60), ('一年分 正に領収', 60)], 46); lay = np.zeros((h, w), np.float32)
    for ink, (px, py), rot, k in ((A2, (690, 420), 31, .50), (A1, (262, 318), 8, .50), (A1, (560, 640), 27, .52)):
        a = np.deg2rad(rot); M = np.float32([[k * np.cos(a), -k * np.sin(a), 0], [k * np.sin(a), k * np.cos(a), 0]]); M[:, 2] = np.float32([px, py]) - M[:, :2] @ np.float32([ink.shape[1] / 2, ink.shape[0] / 2]); lay = np.maximum(lay, cv2.warpAffine(np.ascontiguousarray(ink[:, ::-1]), M, (w, h), flags=cv2.INTER_AREA).clip(0, 1))
    run = lay.copy()
    for i in range(1, 34): run = np.maximum(run, np.roll(lay, (i, int(-i * .22)), (0, 1)) * np.exp(-i / 13) * .55)
    run = np.clip(blur(lay, .9) * .80 + blur(run, 2.2) * .30 + blur(run, 9) * .30, 0, 1) * np.clip(.85 + .3 * noise((h, w), 18), .3, 1.1); col = col * (1 - .68 * run[..., None] * np.float32([.60, .90, 1.0]))
    Z = frame('alive-inn-receipt-and-payphone-2.mp4', 1.5); src = np.float32([(747, 205), (1139, 203), (1143, 771), (763, 771)]); sw, sh = 420, 596; S = cv2.warpPerspective(Z, cv2.getPerspectiveTransform(src, np.float32([(-3, -3), (sw + 3, -3), (sw + 3, sh + 3), (-3, sh + 3)])), (sw, sh), flags=cv2.INTER_CUBIC, borderMode=cv2.BORDER_REPLICATE)
    hole = np.zeros((sh, sw), np.uint8); cv2.fillPoly(hole, [np.int32([(0, 214), (22, 214), (60, 262), (74, 330), (70, 430), (44, 500), (0, 512)]), np.int32([(sw, 214), (sw - 22, 214), (sw - 56, 262), (sw - 66, 330), (sw - 62, 430), (sw - 40, 500), (sw, 512)])], 255)      # his thumbs on its two edges: plain paper there instead
    low = cv2.inpaint((cv2.resize(blur(S, 5), None, fx=.25, fy=.25).clip(0, 1) * 255).astype(np.uint8), cv2.dilate(cv2.resize(hole, None, fx=.25, fy=.25), np.ones((5, 5))), 9, cv2.INPAINT_TELEA); low = blur(cv2.resize(low, (sw, sh), interpolation=cv2.INTER_CUBIC).astype(np.float32) / 255, 5)
    grain = (S - blur(S, 5))[500:590, 60:160]; grain = np.tile(np.vstack([np.hstack([grain, grain[:, ::-1]]), np.hstack([grain[::-1], grain[::-1, ::-1]])]), (4, 3, 1))[:sh, :sw]; m = blur(hole.astype(np.float32) / 255, 5)[..., None]; S = S * (1 - m) + (low + grain) * m
    if len(sys.argv) > 3: cv2.imwrite(OUT + '/sheet.png', (S * 255).clip(0, 255).astype(np.uint8))
    gy0 = np.mgrid[0:sh, 0:sw][0]; paperlum = blur(S, 26); rel = np.clip(S / np.maximum(paperlum, .05), .15, 1.25); L = rel.mean(2); word = np.zeros((sh, sw), np.float32); word[168:206] = 1; word[214:266, 118:300] = 1; word = blur(word, 2); ink = np.clip((.95 - L) * 3.0, 0, 1) * word + np.clip((.80 - L) * 3.2, 0, 1) * (1 - word); fold = blur(((gy0 > 272) & (gy0 < 306)).astype(np.float32), 3); ink = ink * (1 - .9 * fold); dr = ink.copy()
    for i in range(1, 46): dr = np.maximum(dr, np.roll(ink, (i, int(-i * .12)), (0, 1)) * np.exp(-i / 16) * .42)
    ink2 = np.clip(blur(ink, .8) * .9 + blur(dr, 2.0) * .42 + blur(dr, 9) * .22, 0, 1)
    tl, tr = np.float32([318, 86]), np.float32([640, 212]); d = tr - tl; dn = np.float32([-d[1], d[0]]) * (sh / sw); H = cv2.getPerspectiveTransform(np.float32([(0, 0), (sw, 0), (sw, sh), (0, sh)]), np.float32([tl, tr, tr + dn * .985 + np.float32([4, -2]), tl + dn * 1.0])); put = lambda a: cv2.warpPerspective(np.ascontiguousarray(a[:, ::-1]), H, (w, h), flags=cv2.INTER_AREA)      # everything is laid on mirrored, and the picture turned round at the end: it is his right hand
    m = np.zeros((sh, sw), np.float32); e = noise((sh, sw), 9) * 1.4; gy, gx = np.mgrid[0:sh, 0:sw].astype(np.float32); m = np.clip(np.minimum.reduce([gx, sw - 1 - gx, gy, sh - 1 - gy]) - 2.2 - e, 0, 1); mw = blur(put(m), .7) * np.clip(paper + (yy > 330) * (xx < 260) * 0, 0, 1)
    lum2 = lum * .80 + .055 + .05 * blur(noise((h, w), 30), 4); wetp = blur(np.clip(.5 + .42 * noise((h, w), 46), 0, 1), 3); lum2 = lum2 * (1 - .20 * wetp); top = lum2[..., None] * np.float32([.74, .985, 1.06]) * np.clip(put(rel.mean(2)), .55, 1.2)[..., None] ** .35; I2 = put(ink2); top = top * (1 - .80 * I2[..., None] * np.float32([.78, .93, 1.0]))
    sh2 = blur(np.roll(mw, (7, 5), (0, 1)), 6) * .42 * (1 - mw); col = col * (1 - sh2[..., None]); edge = np.clip(mw - blur(mw, 1.6), 0, 1); col = col * (1 - mw[..., None]) + top * mw[..., None] + (edge * .16)[..., None] * np.float32([.8, 1, 1.05])
    out = A * (1 - paper[..., None]) + col * paper[..., None]; bg = 1 - np.maximum(paper, poly((h, w), [(-5, 380), (150, 285), (160, 400), (300, 380), (432, 360), (432, 460), (240, 660), (225, 720), (300, 780), (404, 812), (400, 838), (325, 905), (-5, 905)], 3))
    skin = np.clip(1 - bg - paper, 0, 1)[..., None]; K = out.astype(np.float32)                                                    # the hand: Jack's, so fewer furrows, no grime, no old smear
    lo = blur(K, 14); mid = blur(K, 2.2) - lo; hi = K - blur(K, 2.2); K = lo + mid * .62 + hi * .80; g = K.mean(2, keepdims=True); K = K * .45 + g * np.float32([.79, .96, 1.25]) * .55; K = K * 1.10 + .004; out = out * (1 - skin) + K * skin
    out = out * (1 - bg[..., None]) + (blur(A, 26) * .34 + .012) * bg[..., None]; return np.clip(out, 0, 1)[:, ::-1][:860, :860]

for n, f in (('jack-cut', cut), ('receipts-soaked', receipts)): cv2.imwrite(f'{OUT}/{n}.png', (f() * 255).round().astype(np.uint8))
