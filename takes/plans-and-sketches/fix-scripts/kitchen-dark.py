#!/usr/bin/env python3
"""The inn's kitchen and pantry with every lamp off (the raid's take 4b, after Jack throws the main switch).

    <venv>/bin/python kitchen-dark.py        writes *-dark.jpg beside the lit pictures in public/film/img/sets/inn-kitchen-night/

No model and no credits: the lamp's light is divided out of the picture (what is left is the colour of the things), the tube
is painted out, and a new light is laid in by hand: the grey night through the back door's frosted glass. That door is beside
the pantry: to the left of it seen from the kitchen, to the right of it seen from inside."""
from pathlib import Path
import cv2, numpy as np

SET = Path(__file__).resolve().parents[3] / "public/film/img/sets/inn-kitchen-night"
W, H = 1600, 900
lin = lambda a: (a.astype(np.float32) / 255) ** 2.2
out = lambda a: np.clip(np.clip(a, 0, 1) ** (1 / 2.2) * 255 + .5, 0, 255).astype(np.uint8)


def field(parts, soft):
    """A light drawn as polygons with a brightness at each corner, each part softened by its own amount, later parts on top."""
    f = np.zeros((H, W), np.float32)
    for pts, val, blur in parts:
        pts = np.array(pts, np.float32); m = np.zeros((H, W), np.float32); cv2.fillPoly(m, [pts.astype(np.int32)], 1)
        A = np.c_[pts, np.ones(len(pts))]; k, *_ = np.linalg.lstsq(A, np.array(val, np.float32), rcond=None)
        x, y = np.meshgrid(np.arange(W), np.arange(H)); v = np.clip(k[0] * x + k[1] * y + k[2], min(val), max(val))
        m = cv2.GaussianBlur(m, (0, 0), blur); f = f * (1 - m) + v.astype(np.float32) * m
    return cv2.GaussianBlur(f, (0, 0), soft)


def night(name, parts, even, soft=6, tube=None, dim=.4):
    a = cv2.imread(str(SET / name)); a = cv2.resize(a, (W, H), interpolation=cv2.INTER_AREA)
    if tube is not None:
        m = np.zeros((H, W), np.uint8); cv2.fillPoly(m, [np.array(tube, np.int32)], 255)
        a = cv2.inpaint(a, m, 9, cv2.INPAINT_TELEA)
    l = lin(a); lum = l @ np.array([.07, .72, .21], np.float32)
    own = cv2.GaussianBlur(lum, (0, 0), 60) ** even * float(np.mean(lum)) ** (1 - even)              # the lamp's own light, as far as it is broad
    things = np.clip(l / np.maximum(own, .004)[..., None], 0, 6) * .16
    grey = (things @ np.array([.07, .72, .21], np.float32))[..., None]; things = grey + (things - grey) * .62   # little colour is left at night
    r = things * field(parts, soft)[..., None] * np.array([1.42, 1.04, .70], np.float32)               # B, G, R: a cold grey
    r = r * dim; r = r / (1 + r * .6)
    cv2.imwrite(str(SET / name.replace(".jpg", "-dark.jpg")), out(r), [cv2.IMWRITE_JPEG_QUALITY, 93])


# from the kitchen into the open pantry: the light comes from the left and catches its right-hand wall and the open door
night("pantry-open-near.jpg", [
    ([(0, 0), (W, 0), (W, H), (0, H)], [.55, .30, .30, .60], 1),
    ([(330, 0), (770, 0), (770, 480), (330, 480)], [.16, .34, .34, .16], 14),        # the pantry's back wall and shelf
    ([(330, 470), (770, 470), (930, 790), (330, 790)], [.16, .34, .55, .28], 18),    # its floor
    ([(770, 0), (930, 0), (915, 700), (770, 500)], [.50, .62, .62, .50], 6),         # its right-hand wall
    ([(945, 0), (1375, 0), (1290, H), (900, H)], [.72, .42, .42, .72], 4),           # the door's face
    ([(1380, 0), (W, 0), (W, H), (1290, H)], [.10, .20, .20, .10], 8),               # behind the door
], .55)

# from the pantry out: the light comes from the right, out of sight, across the kitchen's floor
night("from-the-pantry-near.jpg", [
    ([(0, 0), (W, 0), (W, H), (0, H)], [.10, .06, .06, .10], 1),
    ([(420, 0), (1165, 0), (1165, 250), (420, 250)], [.12, .16, .16, .12], 5),       # the ceiling
    ([(420, 0), (690, 230), (690, 580), (400, 820)], [.30, .34, .34, .30], 5),       # the wall with the sink
    ([(690, 235), (1165, 235), (1165, 580), (690, 580)], [.42, .62, .62, .42], 5),   # the far wall
    ([(690, 580), (1180, 580), (1190, H), (400, H)], [.42, .95, .95, .40], 6),       # the floor
    ([(160, 0), (418, 0), (412, H), (150, H)], [.16, .34, .34, .16], 3),             # the door, open at the left
], .75, tube=[(1010, 118), (1150, 0), (1166, 0), (1166, 40), (1050, 146), (1010, 146)])
