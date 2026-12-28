#!/usr/bin/env python3
"""The inn's kitchen and pantry from picture sheet 3 (cells 1 to 3), mended by hand (28 Dec 2026), for takes 4a and 4b.

A shot hole had strayed from the lobby pictures into the kitchen's ceiling, and the tins had made-up English words
on them. The dark ones are the same pictures after Jack has cut the lights: only the night behind the back door's
frosted pane. Needs cv2 and numpy.
  kitchen-set.py <folder with c1.png c2.png c3.png> <out folder>
"""
import sys
from pathlib import Path
import cv2
import numpy as np

src, out = Path(sys.argv[1]), Path(sys.argv[2])
out.mkdir(parents=True, exist_ok=True)
rng = np.random.default_rng(4)
load = lambda n: cv2.imread(str(src / f"{n}.png"))


def save(im, name, box=None, size=(1800, 1012)):
    h, w = im.shape[:2]
    cut = (w - h * 16 / 9) / 2                                                             # the cells are a few rows short of 16:9
    x0, y0, x1, y1 = box or (cut, 0, w - cut, h)
    a = cv2.getAffineTransform(np.float32([[x0, y0], [x1, y0], [x0, y1]]), np.float32([[0, 0], [size[0], 0], [0, size[1]]]))
    im = cv2.warpAffine(np.clip(im, 0, 255).astype(np.uint8), a, size, flags=cv2.INTER_CUBIC, borderMode=cv2.BORDER_REPLICATE)
    cv2.imwrite(str(out / f"{name}.jpg"), im, [cv2.IMWRITE_JPEG_QUALITY, 94])


# ---------------------------------------------------------------- the ceiling: the hole and its cracks go
c1 = load("c1")
m = np.zeros(c1.shape[:2], np.uint8)
at = lambda pts: np.round(np.array(pts, float) / 2 + (1180, 20)).astype(np.int32)          # measured on a 2x crop
for line in ([(-20, 282), (130, 252), (255, 243), (345, 232)], [(150, 372), (255, 305), (350, 238)], [(284, 172), (358, 214)],
             [(400, 190), (492, 92)], [(416, 192), (545, 146), (700, 82)], [(440, 212), (650, 200)], [(440, 226), (600, 256)], [(384, 240), (350, 334)]):
    cv2.polylines(m, [at(line)], False, 255, 7, cv2.LINE_AA)
cv2.ellipse(m, tuple(int(v) for v in at([(392, 216)])[0]), (42, 24), -8, 0, 360, 255, -1)
m = (m > 40).astype(np.uint8) * 255
fixed = cv2.inpaint(c1, m, 6, cv2.INPAINT_TELEA).astype(np.float32)
tile = c1[28:150, 1500:1700].astype(np.float32)                                            # the same boards further right, for their grain
grain = tile - cv2.GaussianBlur(tile, (0, 0), 5)
grain = np.tile(np.hstack([grain, grain[:, ::-1]]), (2, 2, 1))[: c1.shape[0], :800]
soft = cv2.GaussianBlur(m.astype(np.float32) / 255, (0, 0), 1.2)[..., None]
full = np.zeros_like(fixed); full[20: 20 + grain.shape[0], 1100: 1100 + min(grain.shape[1], c1.shape[1] - 1100)] = grain[:, : c1.shape[1] - 1100]
c1 = c1 * (1 - soft) + (fixed + full * 0.8) * soft


# ---------------------------------------------------------------- the tins: colours and pictures, no words
def plain(im, boxes):
    im = im.astype(np.float32)
    for x0, y0, x1, y1 in boxes:
        p = im[y0:y1, x0:x1]
        s = cv2.medianBlur(p.astype(np.uint8), 31 if min(p.shape[:2]) > 60 else 21).astype(np.float32)
        s = cv2.GaussianBlur(s, (0, 0), 3.5) + rng.normal(0, 1.6, p.shape[:2] + (1,))
        w = np.zeros(p.shape[:2], np.float32); cv2.rectangle(w, (5, 5), (p.shape[1] - 6, p.shape[0] - 6), 1.0, -1)
        w = cv2.GaussianBlur(w, (0, 0), 2.5)[..., None]
        im[y0:y1, x0:x1] = p * (1 - w) + s * w
    return im


b3 = lambda x0, y0, x1, y1: (round(740 + (x0 - 790) / 1.5), round((y0 - 450) / 1.5), round(740 + (x1 - 790) / 1.5), round((y1 - 450) / 1.5))
c3 = plain(load("c3"), [b3(*b) for b in ((852, 452, 936, 536), (978, 452, 1062, 536), (1110, 452, 1194, 536), (1238, 452, 1322, 536),
                                          (858, 838, 940, 944), (984, 838, 1062, 944), (1106, 838, 1188, 944), (1228, 838, 1310, 944),
                                          (866, 1200, 944, 1306), (982, 1200, 1060, 1304), (1100, 1198, 1180, 1304), (1216, 1196, 1296, 1300))])
l2 = lambda x0, y0, x1, y1: (x0, y0 - 390, x1, y1 - 390)                                    # the left shelves, 1x from (0, 60)
r2 = lambda x0, y0, x1, y1: (x0 + 1030, y0 - 390, min(1794, x1 + 1030), y1 - 390)           # the right shelves, 1x from (1450, 60)
c2 = plain(load("c2"), [l2(*b) for b in ((26, 452, 144, 566), (0, 502, 60, 640), (54, 544, 134, 676), (134, 484, 180, 686), (174, 600, 248, 720), (240, 646, 288, 736), (286, 656, 334, 752), (330, 668, 360, 762),
                                         (98, 1064, 144, 1186), (146, 1086, 228, 1118), (0, 1100, 24, 1250), (246, 1066, 366, 1150))] +
                       [r2(*b) for b in ((470, 700, 502, 768), (498, 640, 576, 744), (568, 612, 664, 706), (664, 556, 764, 690), (486, 1064, 540, 1162), (534, 1064, 584, 1180), (576, 1084, 612, 1172), (646, 1096, 754, 1240), (704, 900, 764, 1090), (726, 1128, 764, 1262))])

save(c1, "wide")
save(c1, "stove-and-back-door", (340, 225, 1240, 731.25), (1600, 900))
save(c2, "from-the-pantry")
save(c2, "from-the-pantry-near", (349, 130, 1749, 917.5), (1600, 900))
save(c3, "pantry-open")
save(c3, "pantry-open-near", (520, 357, 1660, 998.25), (1600, 900))
