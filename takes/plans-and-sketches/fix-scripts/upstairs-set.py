#!/usr/bin/env python3
"""The raid's four upstairs pictures (sheet 2, cells 4 to 7) made to agree with each other, by hand (27 Dec 2026).

The corridor's end had a pale door opening out into the corridor and the tub on the wrong side; the bathroom's own
door is dark and opens in. The bathroom window was bright as day at two in the morning, and its door stood open in the
picture for the shot after he bolts it. Needs cv2 and numpy.
  upstairs-set.py <folder with p4.png p5.png p6.png p7.png> <out folder>
"""
import sys
from pathlib import Path
import cv2
import numpy as np

src, out = Path(sys.argv[1]), Path(sys.argv[2])
out.mkdir(parents=True, exist_ok=True)
rng = np.random.default_rng(3)
load = lambda n: cv2.imread(str(src / f"{n}.png")).astype(np.float32)
W, H = 1800, 1012


def soft(shape, poly, r):
    m = np.zeros(shape[:2], np.uint8)
    cv2.fillPoly(m, [np.round(np.array(poly) * 16).astype(np.int32)], 255, cv2.LINE_AA, 4)
    m = m.astype(np.float32) / 255
    return (cv2.GaussianBlur(m, (0, 0), r) if r else m)[..., None]


def save(im, name, box=None):
    """The sheet's black line at the foot of each cell goes; the picture stays 16:9."""
    x0, y0, x1, y1 = box or (6, 0, 1794, 1005.75)
    a = cv2.getAffineTransform(np.float32([[x0, y0], [x1, y0], [x0, y1]]), np.float32([[0, 0], [W, 0], [0, H]]))
    im = cv2.warpAffine(np.clip(im, 0, 255).astype(np.uint8), a, (W, H), flags=cv2.INTER_CUBIC, borderMode=cv2.BORDER_REPLICATE)
    cv2.imwrite(str(out / f"{name}.jpg"), im, [cv2.IMWRITE_JPEG_QUALITY, 95])


# ---------------------------------------------------------------- the corridor, looking to the bathroom
p4, p6 = load("p4"), load("p6")
im = p4.copy()
# the end wall behind the pale door: plaster, from the strip of it that shows at the left and the panel above
col = p4[383:692, 747:763].mean(1)
col = np.stack([np.convolve(np.pad(col[:, c], 40, "edge"), np.ones(81) / 81, "valid") for c in range(3)], 1)
panel = p4[296:362, 922:1070]
grain = panel - cv2.GaussianBlur(panel, (0, 0), 6)
grain = np.vstack([grain, grain[::-1], grain, grain[::-1], grain])[: 692 - 383]
grain = np.hstack([grain, grain[:, ::-1]])[:, : 900 - 741]
across = np.linspace(1.0, 1.22, 900 - 741)[None, :, None]            # the bulb is nearer the middle
wall = col[:, None, :] * across + grain
im[383:692, 741:900] = wall
im[379:383, 741:900] = p4[379:383, 747:751].mean((0, 1)) * across   # under the beam
m = soft(p4.shape, [(792, 353), (868, 353), (868, 368), (792, 368)], 1.0)      # the door's top, over the beam
im = im * (1 - m) + cv2.warpAffine(p4, np.float32([[1, 0, 0], [0, 1, 22]]), (W, H)) * m
beam = p4[366:380, 742:790].mean(1, keepdims=True)
im[366:380, 790:900] = beam * np.linspace(1.0, 1.12, 110)[None, :, None] + rng.normal(0, 1.2, (14, 110, 1))
skirt = p4[692:704, 745:765].mean(1, keepdims=True)
im[692:704, 741:900] = skirt * across + rng.normal(0, 1.2, (12, 159, 1))
# the doorway's left post, down to the floor: the wood of the corridor's own post
post = p4[352:690, 684:704]
post = cv2.resize(post, (24, 706 - 372), interpolation=cv2.INTER_CUBIC)
up = p4[300:365, 897:918].mean((0, 1)); post *= (up / post[:80].mean((0, 1)))
im[372:706, 898:922] = post
im[372:706, 921:923] = im[372:706, 921:923] * 0.45 + np.array([20, 34, 52]) * 0.55
# the floor where the door's foot and its shadow lay: the same boards, mirrored, then shifted
yy, xx = np.mgrid[700:836, 736:926].astype(np.float32)
mx = np.where(xx < 884, 1807 - xx, xx + 42)
flr = cv2.remap(p4, mx, np.maximum(yy, 714), cv2.INTER_CUBIC)
m = soft(p4.shape, [(748, 705), (922, 705), (922, 836), (700, 836)], 1.2)[700:836, 736:926]
m = m * np.clip((xx - 752 + (yy - 705) * 0.25) / 34, 0, 1)[..., None]
m = m * np.clip((826 - yy) / 78, 0, 1)[..., None]
m[:, 170:] *= np.where(yy[:, 170:] < 742, 1, np.clip((762 - yy[:, 170:]) / 20, 0, 1))[..., None]
im[700:836, 736:926] = im[700:836, 736:926] * (1 - m) + flr * m
im[703:708, 741:922] *= 0.62                                                       # the line where wall and floor meet
# the bathroom's own dark door, open inwards at the right of the doorway; it hides the tub drawn on the wrong side
leaf6 = np.float32([(818, 307), (1018, 324), (1017, 796), (821, 830)])
leaf4 = np.float32([(1017, 392), (1073, 381), (1073, 702), (1017, 681)])
warp = cv2.warpPerspective(p6, cv2.getPerspectiveTransform(leaf6, leaf4), (W, H), flags=cv2.INTER_AREA)
shade = np.ones((H, W, 1), np.float32); shade[:, 1017:1074] = np.linspace(0.98, 0.72, 57)[None, :, None]
m = soft(p4.shape, leaf4, 0.6)
im = im * (1 - m) + warp * shade * m
m = soft(p4.shape, [(1010, 392), (1018, 392), (1018, 681), (1010, 679)], 3.0) * 0.28      # its shadow on the tiles
keep = im.copy(); im = im * (1 - m); im[:, 1018:] = keep[:, 1018:]
save(im, "corridor-to-the-bathroom")

# ---------------------------------------------------------------- the corridor, looking to the stairs
save(load("p5"), "corridor-to-the-stairs")

# ---------------------------------------------------------------- the bathroom, looking back at its door
im = p6.copy()
# through the doorway the corridor ran the wrong way: mirrored, so it goes away to the right, as it does in the film
x0, x1 = 1046, 1180
top = lambda x: 318 - 33 * (x - 1045) / 136
bot = lambda x: 784 + 84 * (x - 1045) / 136
rail = lambda x: 683 + 33 * (x - 1045) / 136
# its floor: the corridor's own boards (p5), laid flat, then seen from here
p5 = load("p5")
flat = cv2.warpPerspective(p5, cv2.getPerspectiveTransform(np.float32([(760, 770), (1060, 770), (1194, 1000), (638, 1000)]),
                                                           np.float32([(0, 0), (300, 0), (300, 600), (0, 600)])), (300, 600))
toflat = cv2.getPerspectiveTransform(np.float32([(1045, 715), (1181, 703), (1486, 813), (1316, 843)]),
                                     np.float32([(0, 0), (0, 222), (435, 222), (435, 0)]))
yy, xx = np.mgrid[0:H, 0:W].astype(np.float32)
uv = cv2.perspectiveTransform(np.stack([xx, yy], -1).reshape(-1, 1, 2)[:, :, :], toflat).reshape(H, W, 2)
mir = lambda v, n: (n - 1) - np.abs(np.mod(v, 2 * (n - 1)) - (n - 1))
boards = cv2.remap(flat, mir(uv[..., 0], 300).astype(np.float32), mir(uv[..., 1], 600).astype(np.float32), cv2.INTER_LINEAR)
old = p6[720:780, 1055:1100].reshape(-1, 3).mean(0)
boards *= old / boards[720:780, 1055:1100].reshape(-1, 3).mean(0)
boards = boards.mean(2, keepdims=True) * np.array([0.74, 0.95, 1.31], np.float32)              # brown, like the corridor
for x in range(x0, x1 + 1):
    xs = x0 + x1 - x
    ys = np.arange(H, dtype=np.float32)
    line = cv2.remap(p6[:, xs : xs + 1], np.zeros((H, 1), np.float32), np.maximum(ys, top(xs) + 16).reshape(-1, 1).astype(np.float32), cv2.INTER_LINEAR)
    foot = int(round(rail(xs)))
    line[foot + 3 :, 0] = boards[foot + 3 :, x]
    a, z = int(np.ceil(top(x) + 2)), int(np.floor(bot(x) - 2))
    im[a:z, x] = line[a:z, 0]
save(im, "bathroom-door")

# ---------------------------------------------------------------- the bathroom, looking to the tub and the window
p7 = load("p7"); im = p7.copy()
# night behind the frosted glass: dark, a little of the bulb's warmth caught in its rough face
yy, xx = np.mgrid[0:H, 0:W].astype(np.float32)
bulb = np.exp(-(((xx - 930) / 95) ** 2 + ((yy - 335) / 80) ** 2))[..., None]
for x0, y0, x1, y1 in ((774, 320, 899, 506), (910, 317, 1037, 506)):
    m = soft(p7.shape, [(x0, y0), (x1, y0), (x1, y1), (x0, y1)], 0.7)
    inside = np.zeros((H, W, 1), np.float32); inside[y0 + 5 : y1 - 5, x0 + 5 : x1 - 5] = 1
    mean = cv2.GaussianBlur(p7 * inside, (0, 0), 5) / np.maximum(cv2.GaussianBlur(inside, (0, 0), 5), 1e-3)[..., None]
    rough = ((p7 - mean) * inside).mean(2, keepdims=True)
    fine = cv2.GaussianBlur(rng.normal(0, 1, (H, W)).astype(np.float32), (0, 0), 1.4)[..., None] * 9
    dark = np.array([47, 46, 43], np.float32) * (1.1 - 0.45 * ((yy - y0) / (y1 - y0)))[..., None]
    dark = dark + bulb * np.array([20, 44, 58], np.float32) + rough * 1.1 + fine
    im = im * (1 - m) + dark * m
m = soft(p7.shape, [(768, 506), (1040, 506), (1040, 517), (768, 517)], 0.8) * 0.62           # the pale rail under it
im = im * (1 - m) + np.array([26, 34, 44], np.float32) * m
# the daylight it threw on the side walls goes with it: no tile there is brighter than the tiles beside them
for (a, b, c, d), (e, f, g, h) in (((200, 280, 430, 570), (214, 212, 572, 720)), ((1385, 280, 1650, 570), (1236, 190, 1788, 800))):
    X, Y = (xx - a) / 300, (yy - b) / 300
    basis = np.stack([np.ones_like(X), X, Y, X * Y, X * X, Y * Y], -1)
    use = np.zeros((H, W), bool); use[f:h, e:g] = True; use[b:d, a:c] = False
    lum = p7.mean(2); near = cv2.GaussianBlur(lum, (0, 0), 25); use &= (lum > near - 3) & (lum < near + 14)
    if a > 1000: use &= yy > 200 - (xx - 1236) * 0.95 + 60                    # below the ceiling's slanting edge
    else: use &= yy > 200 - (572 - xx) * 0.95 + 60
    lid = np.stack([basis @ np.linalg.lstsq(basis[use], p7[..., k][use], rcond=None)[0] for k in range(3)], -1)
    face = np.minimum(p7, lid * 1.02) + rng.normal(0, 1.0, (H, W, 1))
    m = np.zeros((H, W), np.float32); m[b + 16 : d - 16, a + 12 : c - 12] = 1
    m = cv2.GaussianBlur(m, (0, 0), 9)[..., None]
    im = im * (1 - m) + face * m
# the tap doesn't run
m = soft(p7.shape, [(591, 682), (604, 682), (604, 734), (591, 734)], 1.2)
im = im * (1 - m) + cv2.warpAffine(p7, np.float32([[1, 0, 20], [0, 1, 0]]), (W, H))* m
# without the open door at the left edge: he has just bolted it
save(im, "bathroom-tub-and-window", (256, 122, 1797, 122 + 1541 * 9 / 16))
