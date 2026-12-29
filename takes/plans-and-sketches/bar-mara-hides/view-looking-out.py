"""The bar looking out at the street door, empty: the user's picked empty bar turned round. No credits.
in.jpg is mirrored and its lettering turned back; the TV, posters and crates give way to a plain timber wall, and the
curtained doorway to the street door, whose leaf and glass come from the film's own later shot (28, the blue glow)."""
import sys, numpy as np, cv2
src, door, out = sys.argv[1:4]
A = cv2.imread(src).astype(np.float32); D = cv2.imread(door).astype(np.float32)
H, W = A.shape[:2]; res = A[:, ::-1].copy(); rng = np.random.default_rng(5)
def soft(pts, s=0):
    m = np.zeros((H, W), np.float32); cv2.fillPoly(m, [np.array(pts, np.int32)], 1.0, cv2.LINE_AA)
    return cv2.GaussianBlur(m, (0, 0), s) if s else m
def box(x0, y0, x1, y1, s=0): return soft([(x0, y0), (x1, y0), (x1, y1), (x0, y1)], s)
def put(layer, m):
    global res; res = res * (1 - m[..., None]) + layer * m[..., None]
def quad(img, a, b): return cv2.warpPerspective(img, cv2.getPerspectiveTransform(np.float32(a), np.float32(b)), (W, H), flags=cv2.INTER_AREA, borderMode=cv2.BORDER_REPLICATE)
def moved(dx, dy): return cv2.warpAffine(res, np.float32([[1, 0, dx], [0, 1, dy]]), (W, H), borderMode=cv2.BORDER_REPLICATE)
def grain(s): g = cv2.GaussianBlur(rng.normal(0, 1, (H, W)).astype(np.float32), (0, 0), .8); return (g / g.std() * s)[..., None]
# 1. the menu tags: each one's own lettering, the right way round again (under the lamp only what the lamp leaves free)
top = lambda x: 70 + .444 * (x - 240); bot = lambda x: 215 + .296 * (x - 240)
for l, r in [(64, 110), (115, 157), (161, 196), (201, 236), (240, 269), (273, 303), (307, 333), (337, 361), (364, 385), (388, 407), (410, 429), (432, 452), (456, 476), (479, 496), (500, 516), (519, 534), (537, 560), (570, 583), (585, 597), (599, 611), (613, 625), (627, 639), (641, 652)]:
    a = [(l, top(l)), (r, top(r)), (r, bot(r)), (l, bot(l))]; b = [(W - r, top(r)), (W - l, top(l)), (W - l, bot(l)), (W - r, bot(r))]
    m = soft(b, .8)
    if r > 268 and l < 490: m[:164] = 0
    put(quad(A, a, b), m)
# the bigger bottle labels, turned back on the spot
for x0, y0, x1, y1 in [(1801, 252, 1852, 314), (1871, 280, 1917, 316), (1631, 300, 1660, 346), (1664, 292, 1690, 346), (1737, 440, 1778, 494), (1836, 428, 1876, 492), (1870, 450, 1910, 494), (1656, 446, 1680, 494), (1622, 446, 1656, 496), (1668, 598, 1700, 641), (1634, 604, 1656, 640), (1541, 330, 1566, 370), (1569, 306, 1592, 356), (1504, 462, 1536, 500), (1540, 446, 1566, 498), (1570, 440, 1592, 498)]:
    f = res.copy(); f[y0:y1, x0:x1] = res[y0:y1, x0:x1][:, ::-1]; put(f, box(x0 + 2, y0 + 2, x1 - 2, y1 - 2, 1))
# 2. the far wall: posters and vent out (inpainted), then the TV and the crates covered with that same plain wall
spots = np.zeros((H, W), np.uint8)
for x0, y0, x1, y1 in [(872, 388, 940, 500), (972, 422, 1018, 494), (998, 368, 1028, 407), (1224, 376, 1300, 530), (1230, 284, 1284, 354)]:
    cv2.rectangle(spots, (W - x1, y0), (W - x0, y1), 255, -1)
fill = cv2.inpaint(np.clip(res, 0, 255).astype(np.uint8), spots, 9, cv2.INPAINT_TELEA).astype(np.float32)
put(cv2.GaussianBlur(fill, (0, 0), 2.5) + grain(1.1), cv2.GaussianBlur((spots > 0).astype(np.float32), (0, 0), 3))
tv = soft([(1050, 279), (1138, 283), (1192, 277), (1192, 420), (1206, 470), (1180, 480), (1050, 440)], 4)
low = tv.copy(); low[:362] = 0; low = cv2.GaussianBlur(low, (0, 0), 7) * (tv > .02); plain = moved(150, 0)
put(moved(150, -75), tv); put(plain, low)
shade = lambda y0, y1, g: np.clip(1 - (1 - g) * (np.arange(H) - y0) / (y1 - y0), g, 1)[:, None, None].astype(np.float32)
put(moved(0, 60) * shade(500, 560, .82), box(932, 499, 1012, 559, 3)); put(moved(0, 52) * shade(500, 552, .8), box(1058, 499, 1126, 551, 3))
put(moved(0, 92) * shade(545, 632, .8), box(877, 541, 934, 632, 3))
# 3. the street door, shut: a dark timber leaf; its glass shows the same wet street as the windows
post = res.copy(); post[:, 848:864] = res[:, 701:717][:, ::-1]; put(post, box(848, 372, 864, 724, .8))
S = 3; lw, lh = 135 * S, 338 * S
wood = cv2.GaussianBlur(rng.normal(0, 1, (lh, lw)).astype(np.float32), (0, 0), sigmaX=1.6, sigmaY=60); wood /= wood.std()
leaf = np.float32([15, 17, 20])[None, None] * (1 + .13 * wood[..., None])
def line(x0, y0, x1, y1, k, t=2): cv2.line(leaf, (x0 * S, y0 * S), (x1 * S, y1 * S), tuple(float(v * k) for v in (15, 17, 20)), t * S // 2, cv2.LINE_AA)
gx0, gy0, gx1, gy1 = 15, 14, 120, 196
pane = cv2.resize(A[100:330, 1712:1845], ((gx1 - gx0) * S, (gy1 - gy0) * S), interpolation=cv2.INTER_CUBIC)
leaf[gy0 * S:gy1 * S, gx0 * S:gx1 * S] = pane * 1.12
for a, b, k in [((gx0, gy0), (gx1, gy0), .35), ((gx0, gy0), (gx0, gy1), .4), ((gx1, gy0), (gx1, gy1), 1.9), ((gx0, gy1), (gx1, gy1), 2.4)]: line(*a, *b, k)
for a, b, k in [((22, 216), (113, 216), .4), ((22, 216), (22, 318), .45), ((113, 216), (113, 318), 1.7), ((22, 318), (113, 318), 1.7)]: line(*a, *b, k)
cv2.circle(leaf, (8 * S, 206 * S), 3 * S, (38., 74., 104.), -1, cv2.LINE_AA); cv2.circle(leaf, (int(7.4 * S), int(205.2 * S)), S, (90., 150., 190.), -1, cv2.LINE_AA)
leaf = cv2.resize(cv2.GaussianBlur(leaf, (0, 0), 1.3), (135, 338), interpolation=cv2.INTER_AREA)
lay = np.zeros_like(res); lay[383:721, 715:850] = leaf; put(lay + grain(1.0), box(715, 383, 849, 720, .7))
put(res * .4, box(714, 713, 851, 725, 2.5))
# 4. its light on the boards in front of it
yy, xx = np.mgrid[0:H, 0:W].astype(np.float32)
s = np.exp(-(((xx - 778) / 60) ** 2 + ((yy - 772) / 62) ** 2)) * (yy > 722)
lum = res.mean(2, keepdims=True); res = res * (1 - .55 * s[..., None]) + (lum * np.float32([1.75, 1.2, .72])) * (.5 * s[..., None])
cv2.imwrite(out, np.clip(res, 0, 255).astype(np.uint8), [cv2.IMWRITE_JPEG_QUALITY, 94])
