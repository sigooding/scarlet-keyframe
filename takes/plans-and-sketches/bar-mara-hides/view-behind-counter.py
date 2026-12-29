"""The bar from behind the counter, empty: the first still of scene 2's hiding place with Mara taken out. No credits."""
import sys, numpy as np, cv2
src, out = sys.argv[1:3]
im = cv2.imread(src).astype(np.float32); H, W = im.shape[:2]; res = im.copy(); rng = np.random.default_rng(4)
def poly(pts, soft=0):
    m = np.zeros((H, W), np.float32); cv2.fillPoly(m, [np.array(pts, np.int32)], 1.0, cv2.LINE_AA)
    return cv2.GaussianBlur(m, (0, 0), soft) if soft else m
def put(layer, m): global res; res = res * (1 - m[..., None]) + layer * m[..., None]
def warp(quad_src, quad_dst, flip=False):
    a = im[:, ::-1].copy() if flip else im
    M = cv2.getPerspectiveTransform(np.float32(quad_src), np.float32(quad_dst)); return cv2.warpPerspective(a, M, (W, H), flags=cv2.INTER_AREA, borderMode=cv2.BORDER_REFLECT)
# 1. the dark front of the back bar's cupboards, running away to the far end: the counter's own panels, turned round
cup = warp([(1070, 600), (1300, 650), (1300, 1000), (1070, 900)], [(764, 470), (440, 500), (440, 975), (764, 700)]) * .62
put(cup, poly([(462, 470), (770, 352), (770, 700), (462, 962)], 1.2))
# 2. the shelf's underside and the wall below the radio, in shadow
sh = warp([(384, 372), (520, 420), (520, 470), (384, 445)], [(540, 372), (764, 366), (764, 452), (540, 470)]) * .75
put(sh, poly([(540, 366), (764, 360), (764, 455), (540, 478)], 5))
# 3. the wet floor, carried on under her feet
fl = warp([(500, 960), (900, 960), (900, 1075), (500, 1075)], [(610, 800), (930, 800), (900, 1000), (440, 1000)])
far = warp([(792, 800), (872, 800), (905, 955), (792, 955)], [(716, 690), (800, 690), (800, 835), (600, 835)]) * .9
put(far, poly([(560, 880), (770, 698), (802, 690), (800, 850), (640, 880)], 5))
put(fl, poly([(462, 962), (610, 838), (800, 838), (770, 960), (640, 990), (440, 985)], 9))
# 4. the shadow where the cupboards meet the floor
d = np.zeros((H, W), np.float32); cv2.line(d, (440, 978), (770, 702), 1.0, 26, cv2.LINE_AA); d = cv2.GaussianBlur(d, (0, 0), 11)
res *= (1 - .72 * np.clip(d, 0, 1))[..., None]
who = poly([(452, 520), (470, 495), (520, 470), (545, 385), (600, 350), (690, 350), (735, 385), (742, 500), (764, 545), (768, 700), (786, 795), (735, 850), (705, 905), (690, 940), (560, 945), (492, 930), (470, 860), (452, 760)], 0)
who = cv2.GaussianBlur(cv2.dilate(who, np.ones((9, 9))), (0, 0), 3)
g = cv2.GaussianBlur(rng.normal(0, 1, (H, W)).astype(np.float32), (0, 0), .8); g /= g.std()
layer = res + g[..., None] * 1.3
o = im * (1 - who[..., None]) + layer * who[..., None]
cv2.imwrite(out, np.clip(o, 0, 255).astype(np.uint8), [cv2.IMWRITE_JPEG_QUALITY, 94])
