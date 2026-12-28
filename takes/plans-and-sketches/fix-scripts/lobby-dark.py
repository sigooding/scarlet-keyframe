"""The inn's lobby after the first shots, from picture sheet 3 (28 Dec 2026, no credits).

Jack throws the main switch, so no lamp in the house is on: the warm light falling down the stairs is divided out of the two
dark pictures and a little cold light is laid in. The glass of the key case is broken in the film (take 2), so its sliding
pane comes out of the wide views; the plaster dust and the splinters of the lit view are laid into the dark one, which has
the same camera.

  python -I lobby-dark.py <folder with c4.png ... c9.png> <out folder>
"""
import sys
import cv2
import numpy as np

SRC, OUT = sys.argv[1].rstrip("/"), sys.argv[2].rstrip("/")
rd = lambda n: cv2.imread(f"{SRC}/{n}.png").astype(np.float32)
lum = lambda a: a @ np.array([.114, .587, .299], np.float32)


def poly(shape, pts, soft):
    m = np.zeros(shape[:2], np.float32)
    cv2.fillPoly(m, [np.array(pts, np.int32)], 1.0)
    return cv2.GaussianBlur(m, (0, 0), soft) if soft else m


def relight(a, pts, top, bottom, y0, y1, cool=(1.03, 1.03, .95), sigma=70, soft=1.6):
    """Take the lamp's light out of the area `pts` and give it `top` ... `bottom` (0 to 255) instead."""
    hard, m = poly(a.shape, pts, 0), poly(a.shape, pts, soft)
    y = lum(a)
    ill = cv2.GaussianBlur(y * hard, (0, 0), sigma) / np.maximum(cv2.GaussianBlur(hard, (0, 0), sigma), 1e-3)
    tex = np.clip(y / np.maximum(ill, 4), .12, 2.2)
    t = np.clip((np.arange(a.shape[0], dtype=np.float32) - y0) / (y1 - y0), 0, 1)[:, None]
    new = (tex * (top + (bottom - top) * t))[..., None] * np.array(cool, np.float32)
    # a trace of the material's own colour, not the lamp's
    col = a / np.maximum(y, 6)[..., None]
    mean = (col * hard[..., None]).sum((0, 1)) / hard.sum()
    new = new * (1 + .5 * (np.clip(col / mean, .7, 1.4) - 1))
    return a * (1 - m[..., None]) + new * m[..., None]


def no_pane(a, x0, x1, y0, y1, lock):
    """The sliding pane's edge and its lock out of the key case."""
    m = np.zeros(a.shape[:2], np.uint8)
    m[y0:y1, x0:x1] = 255
    lx, ly, r = lock
    cv2.circle(m, (lx, ly), r, 255, -1)
    out = cv2.inpaint(np.clip(a, 0, 255).astype(np.uint8), m, 5, cv2.INPAINT_TELEA).astype(np.float32)
    g = np.random.default_rng(4).normal(0, 2.2, a.shape[:2])[..., None]
    f = cv2.GaussianBlur((m / 255).astype(np.float32), (0, 0), 1.5)[..., None]
    return a * (1 - f) + (out + g * (out.mean(2, keepdims=True) / 90)) * f


def save(n, a):
    cv2.imwrite(f"{OUT}/{n}.jpg", np.clip(a, 0, 255).astype(np.uint8), [cv2.IMWRITE_JPEG_QUALITY, 93])
    print(n, a.shape[1], a.shape[0], f"mean {lum(np.clip(a, 0, 255)).mean():.0f}")


# the lit lobby after the burst
c4 = no_pane(rd("c4"), 311, 331, 104, 582, (321, 588, 13))
save("wide-after-the-shots", c4)
save("corridor-door", rd("c5"))
night = lambda a, k: (a * .6 + lum(a)[..., None] * np.array([1.08, 1.0, .93], np.float32) * .4) * k       # lower, and the lamp's yellow half gone
save("dark-from-the-machine", night(rd("c7"), .66))
save("dark-phone", night(rd("c8"), .80))

# the drinks machine: the light from upstairs goes
c6 = rd("c6")
save("dark-machine", relight(c6, [(1183, 92), (1420, -5), (1549, -5), (1545, 330), (1527, 560), (1512, 870), (1400, 800), (1172, 742)], 9, 33, 40, 800))

# the whole lobby in the dark: dust and splinters from the lit view, the stairs dark, everything lower
c9 = rd("c9")
warp = np.float32([[1, 0, 3.5], [0, 1, 1.5]])
lit = cv2.warpAffine(rd("c4"), warp, (c9.shape[1], c9.shape[0]), borderMode=cv2.BORDER_REPLICATE)
for pts in ([(1086, 676), (1360, 668), (1520, 772), (1160, 782)], [(505, 935), (640, 928), (716, 945), (705, 1002), (425, 1002)],
            [(790, 812), (1075, 812), (1086, 1002), (722, 1002), (795, 880)]):
    m = poly(c9.shape, pts, 4)[..., None]
    low = lambda a: cv2.GaussianBlur(a, (0, 0), 55)
    c9 = c9 * (1 - m) + lit * np.clip(low(c9) / np.maximum(low(lit), 3), 0, 1.5) * m
c9 = no_pane(c9, 314, 334, 106, 582, (324, 590, 13))
c9 = relight(c9, [(846, 149), (1054, 149), (1062, 560), (1062, 792), (846, 792), (862, 560)], 5, 20, 150, 760, sigma=45)
h, w = c9.shape[:2]
yy, xx = np.mgrid[0:h, 0:w].astype(np.float32)
grey = lum(c9)[..., None]
c9 = grey * np.array([1.1, 1.0, .92]) * .45 + c9 * .55
glow = np.exp(-(((xx - 800) / 330) ** 2 + ((yy - 620) / 420) ** 2))      # the machine lights the floor and the chair near it
doors = np.exp(-(((xx - 330) / 380) ** 2 + ((yy - 480) / 620) ** 2))       # the grey night through the glass doors
k = .60 + .42 * glow + .26 * doors
front = cv2.GaussianBlur(((xx > 733) & (xx < 763) & (yy > 325) & (yy < 640)).astype(np.float32), (0, 0), 5)
save("dark-wide", c9 * (k * (1 - front) + front)[..., None])
