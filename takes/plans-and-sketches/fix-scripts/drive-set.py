"""The inn's pickup on the dark road (the drive away, nw_b856 and nw_b859): its two empty views, made by hand from the yard's.
   <venv>/bin/python -I drive-set.py <repository> <out folder>
ahead: the yard behind the windscreen goes and a wet two-lane road comes in; the star of cracks filmed in the truck take has grown and lost
its middle (the gate). cab: the inn's wall goes from the side and back windows, and the same star is laid into the windscreen in perspective."""
import sys, os
import numpy as np, cv2
R, OUT = sys.argv[1:3]; S = R + '/public/film/img/sets/truck-cab-night/'; rng = np.random.default_rng(852)
W, H = 2700, 1518; yy, xx = np.mgrid[0:H, 0:W].astype(np.float32)
def load(p): return cv2.imread(p).astype(np.float32) / 255
def poly(pts, feather=2.0, k=1 / .7):
    m = np.zeros((H, W), np.uint8); cv2.fillPoly(m, [np.round(np.float32(pts) * k * 8).astype(np.int32)], 255, cv2.LINE_AA, 3)
    m = m.astype(np.float32) / 255; return cv2.GaussianBlur(m, (0, 0), feather) if feather else m
def blur(a, s): return cv2.GaussianBlur(a, (0, 0), s)
def bgr(r, g, b): return np.float32([b, g, r]) / 255

# ---------- the star of cracks: the film's own, and what the gate did to it ----------
C = np.float32([1195, 605])
def star_from_film(ahead):
    F = cv2.VideoCapture(R + '/takes/happywan-inn/raid-take-7-truck-12s.mp4'); F.set(cv2.CAP_PROP_POS_MSEC, 5600); f = F.read()[1]
    o = cv2.SIFT_create(6000); g = lambda i: cv2.cvtColor(i, cv2.COLOR_BGR2GRAY)
    k1, d1 = o.detectAndCompute(g(f), None); k2, d2 = o.detectAndCompute(g((ahead * 255).astype(np.uint8)), None)
    m = [a for a, b in cv2.BFMatcher().knnMatch(d1, d2, k=2) if a.distance < .78 * b.distance]
    M, _ = cv2.findHomography(np.float32([k1[a.queryIdx].pt for a in m]), np.float32([k2[a.trainIdx].pt for a in m]), cv2.RANSAC, 4)
    f = cv2.warpPerspective(f, M, (W, H), flags=cv2.INTER_CUBIC).astype(np.float32) / 255
    l = f.mean(2); hp = np.clip(l - blur(l, 16) - .035, 0, 1); r = np.hypot(xx - C[0], yy - C[1])
    keep = np.exp(-(r / 430) ** 4); below = np.clip((yy - 655) / 40, 0, 1) * np.clip((r - 150) / 60, 0, 1)   # the gate's rails lie under the star's lower half
    s = np.clip(hp * 1.9, 0, 1) * keep * (1 - .8 * below); k = 1.34
    return cv2.warpAffine(s, np.float32([[k, 0, C[0] * (1 - k)], [0, k, C[1] * (1 - k)]]), (W, H), flags=cv2.INTER_CUBIC).clip(0, 1)
def hole_points():
    a = np.linspace(0, 2 * np.pi, 13, endpoint=False) + rng.uniform(-.16, .16, 13)
    r = 74 + rng.uniform(-13, 17, 13); return np.stack([C[0] + 1.28 * r * np.cos(a), C[1] + 4 + .92 * r * np.sin(a)], 1).astype(np.float32)
def draw(layer, pts, width, light):
    pts = np.round(np.float32(pts) * 16).astype(np.int32)
    t = np.zeros((H, W), np.uint8); cv2.polylines(t, [pts], False, 255, max(1, int(round(width))), cv2.LINE_AA, 4)
    x0, y0 = np.maximum(pts.min(0) // 16 - 6, 0); x1, y1 = pts.max(0) // 16 + 7
    s = np.s_[y0:y1, x0:x1]; layer[s] = np.maximum(layer[s], t[s].astype(np.float32) / 255 * light)
def crack_layer():
    L = np.zeros((H, W), np.float32); n = 21; ang = np.linspace(0, 2 * np.pi, n, endpoint=False) + rng.uniform(-.11, .11, n); rays = []
    def ray(p, a, length, bright, w0):
        pts = [np.float32(p)]; d = a; s = 0; glint = 1
        while s < length:
            d += rng.normal(0, .07) - .25 * (d - a); st = rng.uniform(16, 34); q = pts[-1] + st * np.float32([np.cos(d), np.sin(d)]); pts.append(q); s += st
            if rng.random() < .3: glint = rng.choice([.28, .5, .85, 1.35])
            draw(L, pts[-2:], max(1, w0 * (1 - .65 * s / length)), min(1, bright * (1 - .72 * s / length) * glint))
            if length > 260 and rng.random() < .075: ray(q, d + rng.choice([-1, 1]) * rng.uniform(.3, .7), length * rng.uniform(.2, .4), bright * .6, w0 * .7)
        return np.array(pts)
    for i, a in enumerate(ang):
        long = i % 3 == 0; rays.append(ray(C + 66 * np.float32([1.2 * np.cos(a), .9 * np.sin(a)]), a, rng.uniform(760, 1350) if long else rng.uniform(210, 560), .78 if long else .5, 3.0 if long else 2.0))
    at = lambda q, r: q[min(len(q) - 1, int(np.argmin(np.abs(np.hypot(*(q - C).T) - r))))]
    for r, p in ((118, .9), (152, .75), (200, .5), (268, .26), (370, .1)):
        for i in range(n):
            if rng.random() > p: continue
            a, b = at(rays[i], r * rng.uniform(.94, 1.06)), at(rays[(i + 1) % n], r * rng.uniform(.94, 1.06))
            if abs(np.hypot(*(a - C)) - r) > .3 * r or abs(np.hypot(*(b - C)) - r) > .3 * r: continue
            m = (a + b) / 2; m += (C - m) * rng.uniform(.0, .07); draw(L, [a, m, b], rng.choice([1, 2]), rng.uniform(.14, .42))
    n1 = blur(rng.random((H, W)).astype(np.float32), 20); n1 = (n1 - n1.mean()) / n1.std(); n2 = blur(rng.random((H, W)).astype(np.float32), 3); n2 = (n2 - n2.mean()) / n2.std()
    return L * np.clip(.62 + .42 * n1 + .22 * n2, .08, 1.35)
def star(ahead):
    P = hole_points(); m = np.zeros((H, W), np.uint8); cv2.fillPoly(m, [np.round(P * 16).astype(np.int32)], 255, cv2.LINE_AA, 4); hole = m.astype(np.float32) / 255
    d = cv2.distanceTransform((m < 128).astype(np.uint8), cv2.DIST_L2, 5)                                          # crushed glass round the hole
    grit = blur(rng.random((H, W)).astype(np.float32), 1.1); grit = np.clip((grit - .53) * 9, 0, 1) * np.exp(-d / 26) * (d > 0)
    rim = np.exp(-(d / 4.2) ** 2) * (.35 + .65 * np.clip(blur(rng.random((H, W)).astype(np.float32), 13) * 14 - 6.5, 0, 1))
    L = np.maximum(np.maximum(star_from_film(ahead), blur(crack_layer(), .7) * 1.15), np.maximum(grit * .75, rim * .9)) * (1 - hole)
    haze = np.exp(-d / 40) * .10 * (1 - hole)
    return blur(L, .8), haze, hole
GLASS = bgr(196, 218, 222)

# ---------- the road ----------
def road(vx=1345, vy=641, f=1760, eye=1.35):
    img = np.zeros((H, W, 3), np.float32); t = np.clip(yy / vy, 0, 1)[..., None]
    sky = bgr(5, 7, 11) * (1 - t) + bgr(13, 18, 25) * t; img[:] = sky
    ridge = vy - 20 - 14 * np.sin(np.arange(W) / 310 + 1) - 7 * np.sin(np.arange(W) / 97) - 9 * blur(rng.random((1, W)).astype(np.float32), 5)[0] * 2
    land = np.clip((yy - ridge[None]) / 5, 0, 1)[..., None]; img = img * (1 - land) + bgr(5, 7, 8) * land
    Z = f * eye / np.maximum(yy - vy, .8); X = (xx - vx) * Z / f; g = np.clip((yy - vy) / 2, 0, 1)
    beam = np.clip((Z - 4) / 6, 0, 1) * np.exp(-np.clip(Z - 11, 0, None) / 17) * np.exp(-((X - .4) / (2.1 + .13 * Z)) ** 2) + .035 * np.exp(-Z / 60)
    tex = .72 + .56 * blur(rng.random((H, W)).astype(np.float32), 1.4) * (yy > vy) + .35 * np.sin(X * 2.1 + .6 * np.sin(Z * .7)) * .22
    asph = (X > -1.95) & (X < 5.9); wet = np.exp(-((xx - vx - 40) / 95) ** 2) * np.exp(-np.clip(yy - vy, 0, None) / 150)
    base = np.where(asph[..., None], bgr(66, 76, 86), bgr(52, 60, 40)) * tex[..., None]
    line = (np.abs(X + 1.35) < .085) | (np.abs(X - 5.3) < .085); line = blur(line.astype(np.float32), 1); mid = blur(((np.abs(X - 1.95) < .08) & ((Z % 10) < 5)).astype(np.float32), 1)      # white at the edges, yellow dashes in the middle, and the truck keeps left (Japan)
    lit = base * (beam[..., None] * 1.7) + line[..., None] * bgr(205, 214, 220) * (beam[..., None] * .85 + .01) + mid[..., None] * bgr(226, 178, 74) * (beam[..., None] * 1.05 + .01) + (wet * asph * .34)[..., None] * bgr(200, 220, 235)
    img = img * (1 - g[..., None]) + (lit + bgr(4, 6, 7)) * g[..., None]
    for z in (17, 36, 74, 150):                                                                                   # poles along the left verge
        x = vx - 4.6 / z * f; w = max(1.2, .13 / z * f); a = np.clip(1 - np.abs(xx - x) / w + .5, 0, 1) * (yy > vy - 7.6 / z * f) * (yy < vy + eye / z * f)
        img = img * (1 - a[..., None]) + bgr(30, 33, 35) * (.55 + .9 * np.exp(-z / 25)) * a[..., None]
    s = np.zeros((H, W), np.float32)
    for _ in range(520):                                                                                          # rain running at the glass, seen in the headlights
        a = rng.uniform(0, 2 * np.pi); r = rng.uniform(60, 900); q = np.float32([vx + r * np.cos(a) * 1.4, vy + 60 + r * np.sin(a) * .7]); u = (q - [vx, vy - 420]); u /= np.hypot(*u); draw(s, [q, q + u * rng.uniform(14, 52)], 1, rng.uniform(.03, .13))
    return np.clip(img + s[..., None] * bgr(180, 200, 215), 0, 1)

def ahead_view():
    A = load(S + 'ahead.jpg'); l = A.mean(2)
    out = poly([(158, 160), (166, 143), (190, 126), (330, 111), (700, 108), (1300, 108), (1890, 113), (1890, 706), (1800, 704), (1640, 708), (1500, 696), (1300, 682), (1100, 675), (1000, 678), (850, 683), (700, 692), (560, 716), (480, 746), (420, 774), (358, 806), (285, 816), (268, 806), (243, 752), (205, 560), (166, 300)], 1.4)
    mir = poly([(1200, 238), (1240, 233), (1370, 230), (1590, 238), (1612, 248), (1620, 282), (1616, 322), (1604, 342), (1560, 345), (1414, 347), (1412, 361), (1378, 361), (1375, 347), (1225, 340), (1194, 330), (1183, 305), (1186, 262)], 1.2)
    mount = poly([(1348, 236), (1356, 222), (1382, 221), (1392, 234)], 1.2); inglass = poly([(1204, 252), (1232, 247), (1590, 252), (1604, 270), (1601, 322), (1590, 334), (1400, 338), (1226, 330), (1200, 318), (1197, 280)], 2.5)
    rd = blur(road(), 19); band = np.clip((blur(l, 1) - blur(l, 9)) * 2.2, 0, 1); lamp = np.exp(-(np.hypot(xx - 1771, (yy - 235) * 1.2) / 300) ** 2)
    arc = np.where(xx < 1310, 230 + 120 * (np.abs(xx - 860) / 450) ** 2.2, 222 + 175 * (np.abs(xx - 1960) / 640) ** 2.2); arc = np.where(xx < 500, 260 + (500 - xx) * .55, arc); un = np.clip((arc / .7 * .7 - yy) / 26 + .5, 0, 1)
    rd = rd * (1 - .25 * un[..., None]) + (band * (.10 + .42 * un) * (1 - .8 * lamp))[..., None] * bgr(120, 140, 155)
    L, haze, hole = star(A); clear = road_clear
    g = rd * (1 - hole[..., None]) + clear * hole[..., None]; g = g * (1 - haze[..., None]) + GLASS * haze[..., None] * .8; g = g * (1 - .92 * L[..., None]) + GLASS * L[..., None] * .92
    cab = np.minimum(A * .52, 1); warm = cab.mean(2, keepdims=True); cab = cab * .75 + warm * bgr(238, 246, 255) * .25
    cap = 1 - .62 * np.clip(np.exp(-(np.hypot((xx - 1771) / 2.2, yy - 130) / 130) ** 2), 0, 1) * (yy < 170); cab *= cap[..., None]
    bon = poly([(358, 806), (480, 746), (560, 716), (700, 692), (850, 683), (1100, 675), (1300, 682), (1500, 696), (1640, 708), (1890, 706), (1890, 792), (1100, 768), (700, 782), (520, 800)], 2); cab = cab * (1 - bon[..., None]) + cab * bgr(70, 86, 98) * 1.05 * bon[..., None]
    side = poly([(-5, 470), (40, 560), (92, 740), (99, 860), (92, 935), (60, 968), (-5, 985)], 3); cab = cab * (1 - side[..., None]) + cab * .16 * side[..., None]
    dial = poly([(441, 940), (985, 940), (985, 1070), (441, 1070)], 6); hot = np.clip(A.mean(2) - .22, 0, 1) * dial; cab += (blur(hot, 1) * 1.1 + blur(hot, 16) * .9)[..., None] * bgr(255, 214, 140)
    im = cab * (1 - out[..., None]) + g * out[..., None]
    keep = np.maximum(mir, mount)[..., None]; frame = A * .5; back = np.zeros_like(A); back[:] = bgr(9, 11, 15)
    win = poly([(1232, 262), (1570, 266), (1566, 318), (1240, 312)], 3)[..., None]; back = back * (1 - win) + (bgr(15, 20, 28) + np.exp(-((yy - 447) / 14) ** 2)[..., None] * np.exp(-((xx - 2010) / 95) ** 2)[..., None] * bgr(30, 6, 6)) * win
    frame = frame * (1 - inglass[..., None]) + back * inglass[..., None]; im = im * (1 - keep) + frame * keep
    return np.clip(im, 0, 1), (L, haze, hole)

def cab_view(st):
    A = load(S + 'cab.jpg'); l = A.mean(2); L, haze, hole = st
    back1 = poly([(-5, -5), (162, -5), (130, 522), (-5, 540)], 1.2); back2 = poly([(199, 24), (316, 82), (284, 507), (161, 520)], 1.2); back3 = poly([(332, 84), (430, 134), (452, 150), (461, 176), (455, 470), (446, 484), (432, 490), (299, 504)], 1.2)
    latch = poly([(140, 262), (166, 252), (180, 253), (180, 260), (204, 262), (204, 297), (140, 291)], 1.2); door = poly([(692, 230), (697, 200), (712, 178), (736, 167), (1100, 164), (1134, 172), (1162, 190), (1178, 214), (1181, 260), (1168, 566), (740, 568), (712, 556), (698, 538), (691, 500)], 1.2)
    vent = poly([(1207, 277), (1218, 283), (1384, 520), (1386, 540), (1376, 556), (1360, 561), (1183, 563), (1188, 504), (1196, 392)], 1.2); wind = poly([(1254, 152), (1260, 143), (1480, -5), (1895, -5), (1895, 520), (1700, 508), (1479, 481), (1470, 468)], 1.2)
    o1 = poly([(1795, 606), (1805, 606), (1822, 615), (1833, 635), (1836, 655), (1833, 690), (1826, 720), (1818, 742), (1812, 765), (1803, 792), (1790, 830), (1645, 835), (1665, 795), (1680, 765), (1700, 730), (1725, 690), (1750, 655), (1775, 625)], 1, 1)
    in1 = poly([(1797, 640), (1801, 636), (1796, 665), (1784, 700), (1769, 745), (1754, 792), (1741, 775), (1726, 771), (1711, 778), (1725, 755), (1745, 720), (1765, 690), (1786, 660)], 1, 1); rim = o1 * (1 - in1)
    glass = np.maximum(np.maximum(np.maximum(back1, back2), back3) * (1 - latch), np.maximum(door * (1 - rim), vent * (1 - rim)))
    mir = np.maximum(poly([(1590, 65), (1600, 66), (1606, 74), (1612, 150), (1626, 180), (1622, 184), (1610, 172), (1604, 176), (1560, 194), (1555, 190), (1550, 130), (1562, 90), (1576, 70)], 1), poly([(1618, 97), (1672, 80), (1676, 86), (1688, 73), (1702, 77), (1736, 108), (1733, 121), (1692, 108), (1676, 101), (1624, 122)], 1))
    fine = np.clip(blur(l, .8) - blur(l, 7), 0, 1); drops = fine * np.clip((fine - .02) * 30, 0, 1)
    night = np.zeros_like(A); t = np.clip((yy - 330) / 40, 0, 1)[..., None]; night[:] = bgr(8, 11, 16) * (1 - t) + bgr(4, 6, 7) * t                # fields under a black sky
    n1 = night + (drops * .95)[..., None] * bgr(140, 160, 176); dm = poly([(1086, 520), (1090, 470), (1104, 458), (1160, 464), (1165, 474), (1160, 545), (1150, 556), (1100, 552), (1086, 540)], 1.5)[..., None]; n1 = n1 * (1 - dm) + (A * .17 + bgr(2, 3, 5)) * dm
    M = cv2.getPerspectiveTransform(np.float32([(122, 88), (194, 588), (1018, 169), (1018, 565)]) / .7, np.float32([(1258, 148), (1474, 478), (1668, 84), (1735, 500)]) / .7); w = lambda m: cv2.warpPerspective(m, M, (W, H), flags=cv2.INTER_AREA)
    Lw, hw, zw = w(L), w(hole), w(haze); front = night * .9 + (drops * .75)[..., None] * bgr(140, 160, 176) + (np.exp(-((yy - 700) / 120) ** 2) * .035)[..., None] * bgr(190, 210, 225)
    front = front * (1 - zw[..., None]) + GLASS * zw[..., None] * .7; front = front * (1 - .8 * Lw[..., None]) + GLASS * Lw[..., None] * .8 * .85; front = front * (1 - hw[..., None]) + night * .5 * hw[..., None]
    A = A * (1 - .6 * mir[..., None]); cab = A * .60; cab = cab * .8 + cab.mean(2, keepdims=True) * bgr(235, 245, 255) * .2; cab += (np.exp(-(np.hypot(xx - 2110, (yy - 950) * 1.1) / 330) ** 2) * .055)[..., None] * bgr(255, 206, 130) * np.clip(l * 5, 0, 1)[..., None]
    im = cab * (1 - glass[..., None]) + n1 * glass[..., None]; g = wind * (1 - mir); im = im * (1 - g[..., None]) + front * g[..., None]
    return np.clip(im, 0, 1)

road_clear = blur(road(), 15) * .85
if __name__ == '__main__':
    os.makedirs(OUT, exist_ok=True); im, st = ahead_view(); cv2.imwrite(OUT + '/ahead-road.png', (im * 255).round().astype(np.uint8)); cv2.imwrite(OUT + '/cab-road.png', (cab_view(st) * 255).round().astype(np.uint8))
