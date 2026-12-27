"""Take 3b's two outside pictures, made by hand from pictures the film already has. No credits.

roof-and-window.jpg: the old still 15 (the window gives), with Jack, the flying glass and the loose board
painted out, and the whole, lit, frosted window of picture sheet 2 (cell 8) put into its opening.
back-door-and-window.jpg: a crop of inn-yard-night/back-of-the-inn.jpg, the filmed yard, with the back door
shut, the kitchen light on and the truck out of the frame.

<venv>/bin/python -I roof-set.py <repo> <folder with cell p8.png> <out folder>
"""
import sys
import cv2
import numpy as np

repo, cells, out = sys.argv[1:4]
rng = np.random.default_rng(7)


def soft(mask, r):
    return cv2.GaussianBlur(mask.astype(np.float32), (0, 0), r)


def poly(shape, *polys):
    m = np.zeros(shape[:2], np.uint8)
    for p in polys:
        cv2.fillPoly(m, [np.array(p, np.int32)], 255)
    return m


def fill_low(img, bad, sigma):
    """Smooth colour under the mask, from what is round it."""
    img = img.astype(np.float32)
    good = (bad == 0).astype(np.float32)
    small = cv2.inpaint(np.clip(img, 0, 255).astype(np.uint8), (bad > 0).astype(np.uint8) * 255, 9, cv2.INPAINT_TELEA).astype(np.float32)
    num = cv2.GaussianBlur(img * good[..., None], (0, 0), sigma)
    den = cv2.GaussianBlur(good, (0, 0), sigma)[..., None]
    avg = num / np.maximum(den, 1e-3)
    w = np.clip(den * 3, 0, 1)
    return avg * w + cv2.GaussianBlur(small, (0, 0), sigma) * (1 - w)


# ---------------------------------------------------------------- the roof and the window
im = cv2.imread(f'{repo}/public/film/img/festival/inn-raid/15-window-gives.jpg').astype(np.float32)
H, W = im.shape[:2]

wall = poly(im.shape, [(545, 412), (1920, 150), (1920, 1016), (1560, 992), (1150, 948), (545, 888)])
frame = poly(im.shape, [(806, 408), (1150, 384), (1152, 690), (800, 690)])

# what doesn't belong on the wall: pieces in the air, and their shadows
bits = poly(im.shape,
            [(758, 195), (776, 192), (812, 236), (806, 256), (784, 246), (762, 222)], [(1116, 222), (1146, 214), (1146, 236), (1120, 242)],
            [(1034, 300), (1062, 300), (1062, 332), (1034, 332)], [(1130, 302), (1158, 302), (1158, 330), (1130, 330)],
            [(996, 358), (1026, 358), (1026, 394), (996, 394)],
            [(748, 448), (800, 448), (800, 540), (748, 540)], [(622, 636), (672, 636), (672, 664), (622, 664)],
            [(692, 660), (746, 660), (746, 722), (692, 722)], [(674, 716), (704, 716), (704, 746), (674, 746)],
            [(696, 754), (746, 754), (746, 806), (696, 806)], [(738, 820), (778, 820), (778, 862), (738, 862)],
            [(806, 692), (1146, 692), (1146, 930), (806, 904)],
            [(1150, 474), (1170, 470), (1400, 548), (1400, 600), (1180, 610), (1150, 604)],
            [(1152, 536), (1340, 520), (1340, 560), (1152, 640)],
            [(1156, 610), (1300, 610), (1300, 690), (1156, 690)],
            [(1156, 694), (1360, 694), (1372, 850), (1310, 920), (1156, 920)],
            [(690, 300), (722, 300), (722, 444), (690, 444)])
bits = cv2.bitwise_and(bits, wall)
bits[frame > 0] = 0
# single bright specks anywhere on the wall
g = cv2.cvtColor(im.astype(np.uint8), cv2.COLOR_BGR2GRAY).astype(np.float32)
speck = ((g - cv2.medianBlur(g.astype(np.uint8), 21).astype(np.float32)) > 26).astype(np.uint8) * 255
speck = cv2.bitwise_and(cv2.dilate(speck, np.ones((5, 5), np.uint8)), wall)
speck[frame > 0] = 0
seams = np.zeros((H, W), np.uint8)
for a, b in (((802, 690), (800, 916)), ((1148, 690), (1149, 950)), ((1140, 330), (1138, 386)), ((1518, 262), (1550, 996)), ((813, 350), (812, 412))):
    cv2.line(seams, a, b, 255, 7)
bad = cv2.bitwise_or(bits, speck)
bad[seams > 0] = 0

low = fill_low(im, cv2.bitwise_or(cv2.bitwise_or(bad, cv2.bitwise_not(wall)), cv2.dilate(frame, np.ones((9, 9), np.uint8))), 26)
# the plaster's own grain, from the clean panel at the right
src = im[600:900, 1580:1880]
grain = src - cv2.GaussianBlur(src, (0, 0), 9)
tile = np.block([[[grain], [grain[:, ::-1]]], [[grain[::-1]], [grain[::-1, ::-1]]]])
tile = np.tile(tile, (H // 600 + 2, W // 600 + 2, 1))[:H, :W]
lum = cv2.GaussianBlur(cv2.cvtColor(np.clip(low, 0, 255).astype(np.uint8), cv2.COLOR_BGR2GRAY).astype(np.float32), (0, 0), 9)
tile = tile * np.clip(lum / cv2.cvtColor(src.astype(np.uint8), cv2.COLOR_BGR2GRAY).mean(), 0.2, 1.3)[..., None]
m = np.clip(soft(cv2.dilate(bad, np.ones((5, 5), np.uint8)) / 255.0, 3) * 1.15, 0, 1)
m[cv2.dilate(frame, np.ones((3, 3), np.uint8)) > 0] = 0
m[wall == 0] = 0
m[seams > 0] = 0
im = im * (1 - m[..., None]) + (low + tile) * m[..., None]

# the tin: every rib is a line u = k on one plane, so a hole is filled with the same place some whole ribs away
ribs = {0: [(475, 902), (100, 1077)], 1: [(540, 912), (200, 1077)], 2: [(607, 922), (335, 1077)], 3: [(682, 931)], 4: [(760, 942), (712, 975)],
        5: [(850, 952), (780, 1005)], 6: [(930, 962), (860, 1040)], 7: [(1020, 975), (960, 1077)], 8: [(1130, 987), (1090, 1077)],
        9: [(1245, 1000), (1210, 1077)], 10: [(1367, 1015), (1350, 1077)], 11: [(1500, 1030), (1505, 1077)]}
A, B = [], []
for k, pts in ribs.items():
    for x, y in pts:
        A.append([x, y, 1, -k * x, -k * y]); B.append(k)
a, b, c, d, e = np.linalg.lstsq(np.array(A, float), np.array(B, float), rcond=None)[0]
# the joint with the wall, v = 0
(x0, y0), (x1, y1) = (475, 902), (1500, 1030)
L = np.array([y0 - y1, x1 - x0, x0 * y1 - x1 * y0], float); L /= np.hypot(*L[:2])
P = np.array([[a, b, c], L, [d, e, 1]])          # picture -> (rib, distance down the slope)
yy, xx = np.mgrid[0:H, 0:W].astype(np.float64)
q = np.einsum('ij,jhw->ihw', P, np.stack([xx, yy, np.ones_like(xx)]))
u, v = q[0] / q[2], q[1] / q[2]
print('ribs', [round(float(u[int(p[1]), int(p[0])]), 2) for pts in ribs.values() for p in pts])
roof = poly(im.shape, [(470, 904), (560, 915), (700, 934), (920, 962), (1040, 980), (1250, 1003), (1250, 1080), (90, 1080)])
hole = poly(im.shape, [(618, 936), (700, 934), (920, 962), (1040, 980), (1130, 990), (1090, 1080), (300, 1080), (420, 1052), (510, 1010)])
shift = np.where(u < 4.4, -2, np.where(u < 6.4, -4, -6)).astype(np.float64)
Pi = np.linalg.inv(P)
s = np.stack([(u + shift) * q[2], v * q[2], q[2]])
back = np.einsum('ij,jhw->ihw', Pi, s)
mx, my = (back[0] / back[2]).astype(np.float32), (back[1] / back[2]).astype(np.float32)
moved = cv2.remap(im, mx, my, cv2.INTER_CUBIC, borderMode=cv2.BORDER_REFLECT)
# match the light: the tin gets a little less blue and darker to the right
ref_l = im[(roof > 0) & (hole == 0) & (xx < 420)].mean(0); ref_r = im[(xx > 1140) & (xx < 1240) & (yy > 1010)].mean(0)
t = np.clip((xx - 350) / 850, 0, 1)[..., None]
moved = moved * ((1 - t) + t * (ref_r / ref_l))
hm = np.clip(soft(hole / 255.0, 2.0), 0, 1)[..., None]
im = im * (1 - hm) + moved * hm

# loose pieces left in the air outside the wall and on the flashing
rest = poly(im.shape, [(752, 188), (776, 186), (816, 240), (808, 262), (780, 252), (756, 222)], [(1112, 214), (1150, 208), (1152, 240), (1114, 248)],
            [(905, 918), (925, 918), (925, 952), (905, 952)])
im = cv2.inpaint(np.clip(im, 0, 255).astype(np.uint8), rest, 7, cv2.INPAINT_TELEA).astype(np.float32)

# the window of picture sheet 2, whole and lit, into the opening
cell = cv2.imread(f'{cells}/p8.png').astype(np.float32)
f = 1300 / 460
quad = np.float32([[690 + x / f, 300 + y / f] for x, y in ((132, 318), (1062, 166), (1094, 790), (112, 912))])
hole_w = np.float32([[827, 437], [1131, 414], [1134, 650], [824, 652]])
Hm = cv2.getPerspectiveTransform(quad, hole_w)
win = cv2.warpPerspective(cell, Hm, (W, H), flags=cv2.INTER_CUBIC)
# take 3a shows its bars in pale metal from inside, so the sheet's brown wood turns grey here
grey = win.mean(2, keepdims=True)
bar_ = np.clip((120 - grey) / 45, 0, 1)
win = win * (1 - bar_) + (grey * 1.45 + 14) * np.array([1.0, 1.0, 0.98], np.float32) * bar_
wm = soft(poly(im.shape, hole_w) / 255.0, 0.8)[..., None]
im = im * (1 - wm) + win * wm
# the grey surround: the same frame a little further along, where pieces of glass covered it
def along(x0, x1, y0, y1, dy):
    m = np.zeros((H, W), np.float32); m[y0:y1, x0:x1] = 1
    m = cv2.GaussianBlur(m, (0, 0), 1.5)[..., None]
    return m, np.roll(im, dy, axis=0)
for box in ((790, 826, 588, 642, 70), (1133, 1160, 418, 462, -52), (1036, 1062, 298, 326, -34), (1038, 1062, 392, 414, 0)):
    m, src_ = along(*box)
    if box[4] == 0:
        src_ = np.roll(im, 40, axis=1)
    im = im * (1 - m) + src_ * m
# the sill, clean from end to end: its own profile near the right end, carried along its slope
col = im[640:704, 1118:1134].mean(1)
ys = np.arange(640, 704, dtype=np.float32)
strip, sill = im.copy(), np.zeros((H, W), np.float32)
for x in range(803, 1151):
    off = (x - 1126) * 0.0145
    yy_ = np.arange(652, 692)
    strip[652:692, x] = np.stack([np.interp(yy_ - off, ys, col[:, ch]) for ch in range(3)], 1)
    top = 652 if 822 < x < 1136 else 670
    sill[top:int(684 + off + 1), x] = 1
strip[652:692] += rng.normal(0, 2.0, (40, 1, 3))
sm = cv2.GaussianBlur(sill, (0, 0), 0.7)[..., None]
im = im * (1 - sm) + strip * sm
# the plaster just under it
und = np.zeros((H, W), np.float32); und[684:700, 806:1146] = 1
und = cv2.GaussianBlur(und, (0, 0), 1.2)[..., None]
im = im * (1 - und) + np.roll(im, -18, axis=0) * 0.72 * und
cv2.imwrite(f'{out}/roof-and-window.png', np.clip(im + rng.normal(0, 1.2, im.shape), 0, 255).astype(np.uint8))

# ---------------------------------------------------------------- the back door under the window
set_ = cv2.imread(f'{repo}/public/film/img/sets/inn-yard-night/back-of-the-inn.jpg')
b = cv2.resize(set_[540:968, 880:1640], (1900, 1070), interpolation=cv2.INTER_LANCZOS4).astype(np.float32)
H, W = b.shape[:2]


def put(dst, src_img, mask, r=2.0):
    k = np.clip(soft(mask / 255.0, r), 0, 1)[..., None]
    return dst * (1 - k) + src_img * k


def moved_by(img, dx, dy):
    """The picture shifted, so that what is dx, dy away lands here."""
    return cv2.warpAffine(img, np.float32([[1, 0, -dx], [0, 1, -dy]]), (W, H), borderMode=cv2.BORDER_REFLECT)


# the wall where the open door and its shadow were: the clean wall to the right of it
near = moved_by(b, 262, -8)
b0 = b.copy()
b = put(b, near, poly(b.shape, [(1042, 450), (1120, 446), (1345, 440), (1345, 1008), (1196, 1008), (1196, 990), (1068, 990), (1068, 478), (1042, 480)]), 3)
# the truck's bumper, at the right edge
b = put(b, moved_by(b0, -118, 4), poly(b.shape, [(1838, 800), (1900, 800), (1900, 1070), (1838, 1070)]), 3)
# the shut door: a flat painted leaf, in the shade of the roof above and lit below, like the wall beside it
wall_col = cv2.GaussianBlur(b, (0, 0), 14)
prof = wall_col[:, 1360:1560].mean(1, keepdims=True)
door = np.repeat(prof, W, axis=1) * np.array([1.0, 1.0, 0.985], np.float32) * 0.9
door += (b - cv2.GaussianBlur(b, (0, 0), 5))[:, ::-1] * 0.35
x_ = np.arange(W, dtype=np.float32)[None, :, None]
door *= 0.95 + 0.07 * np.clip((x_ - 897) / 160, 0, 1)
leaf = poly(b.shape, [(894, 498), (1052, 487), (1052, 976), (894, 976)])
b = put(b, door, leaf, 1.0)
# its frame on the right, the left one turned round
jamb = b0[470:990, 856:896][:, ::-1]
fr = b.copy(); fr[462:982, 1050:1090] = jamb
b = put(b, fr, poly(b.shape, [(1052, 478), (1088, 476), (1088, 984), (1052, 984)]), 1.0)
top = b.copy(); src_top = b0[480:500, 900:1040]
top[470:490, 1052:1090] = cv2.resize(src_top, (38, 20))
b = put(b, top, poly(b.shape, [(1048, 474), (1090, 472), (1090, 488), (1048, 489)]), 1.0)
im8 = np.clip(b, 0, 255).astype(np.uint8)
lay = im8.copy()
cv2.line(lay, (895, 499), (895, 975), (22, 24, 24), 3, cv2.LINE_AA)
cv2.line(lay, (1051, 488), (1051, 975), (22, 24, 24), 3, cv2.LINE_AA)
cv2.line(lay, (895, 499), (1051, 488), (18, 20, 20), 3, cv2.LINE_AA)
cv2.line(lay, (895, 975), (1051, 975), (20, 22, 24), 4, cv2.LINE_AA)
b = cv2.addWeighted(im8, 0.3, cv2.GaussianBlur(lay, (0, 0), 0.8), 0.7, 0).astype(np.float32)
# the lever handle, on the left: the door hangs on its right side
big = cv2.resize(b[700:780, 890:970], (640, 640), interpolation=cv2.INTER_CUBIC)
cv2.ellipse(big, (150, 318), (34, 46), 0, 0, 360, (58, 60, 58), -1, cv2.LINE_AA)
cv2.ellipse(big, (146, 312), (30, 42), 0, 0, 360, (112, 116, 112), -1, cv2.LINE_AA)
cv2.line(big, (150, 330), (330, 338), (34, 36, 36), 22, cv2.LINE_AA)
cv2.line(big, (150, 312), (330, 320), (124, 128, 124), 20, cv2.LINE_AA)
cv2.line(big, (150, 306), (330, 314), (158, 162, 158), 7, cv2.LINE_AA)
b[700:780, 890:970] = cv2.resize(cv2.GaussianBlur(big, (0, 0), 6), (80, 80), interpolation=cv2.INTER_AREA)
# the kitchen light, on, behind the thin curtains
glass = poly(b.shape, [(1741, 487), (1900, 480), (1900, 757), (1743, 757)])
folds = cv2.GaussianBlur(cv2.cvtColor(np.clip(b0, 0, 255).astype(np.uint8), cv2.COLOR_BGR2GRAY).astype(np.float32), (0, 0), 3)
base = folds[487:757, 1743:1868].mean()
warm = np.array([84, 138, 182], np.float32) * np.clip(0.88 + (cv2.GaussianBlur(folds, (0, 0), 3) - base) / 80, 0.72, 1.02)[..., None]
warm *= (1.04 - 0.22 * np.clip((np.arange(H, dtype=np.float32)[:, None, None] - 487) / 270, 0, 1))
b = put(b, warm, glass, 1.2)
glow = soft(glass / 255.0, 26)[..., None] * np.array([10, 18, 24], np.float32)
glow[glass > 0] = 0
b = np.clip(b + glow, 0, 255)
cv2.imwrite(f'{out}/back-door-and-window.png', b.astype(np.uint8))
