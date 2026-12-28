#!/usr/bin/env python3
"""The one family photo: in its frame at 4:52 (scene 4), and in Vera's hand in the arcade, at the kiosk and in the corridor
(scenes 54 and 55).

She holds the print she took out of its frame in scene 10 (props/vera-family-photo-print.jpg). These three pictures still
showed other photos: upright ones, one on torn paper, one of a woman in blue. Each job lays the print over the old photo,
in the light its white border had there, and passes it under the fingers. By hand, no credits. Each picture's depth map
gets the print as one flat sheet too, so that it doesn't bend as the camera moves in. In its frame the photo had no shop
sign, though the next shot goes in on it: there the print fills the frame's opening, without its border.

  python3 one-print.py <repository> <folder for the result> [name ...]      (needs numpy and opencv)

Writes <folder>/img/<name>-print.jpg and <folder>/depth/<name>-print/depth.png; copy them into public/film/img/festival/
and public/film/depth/festival/.
"""
import os
import sys
import cv2
import numpy as np

ROOT, OUT, NAMES = sys.argv[1], sys.argv[2], sys.argv[3:]
IMG = ROOT + '/public/film/img/'
PRINT = cv2.imread(IMG + 'festival/props/vera-family-photo-print.jpg').astype(np.float32)
PH, PW = PRINT.shape[:2]
WHITE = np.median(PRINT[8:30, 200:-200].reshape(-1, 3), 0)

# quad: the print's corners, clockwise from its top left. hand: the outline of what lies in front of it.
# old: the photo that was there, where the print doesn't cover it all. paper: the print's white in this light (B, G, R).
JOBS = {
    's54/470-wedged-into-the-corner': dict(
        src='s54/470-wedged-into-the-corner.jpg', quad=[(1103.6, 581.4), (1157.9, 565.2), (1171.9, 610.6), (1122.4, 630.0)],
        hand=[(1164.0, 598.5), (1166.0, 594.5), (1170.5, 593.2), (1180, 597), (1180, 612), (1172.4, 608.5), (1169.0, 605.0), (1165.5, 602.0)], ring=1,
        paper=(142, 164, 174), near=150, edge=0.75, soft=0.55, black=0.05, shadow=(0.25, 1.5, 0, 1)),
    's54/220-everything-is-still-there': dict(
        src='festival/s54/220-everything-is-still-there-r1.jpg', quad=[(845.0, 630.0), (1101.8, 607.5), (1130.6, 814.0), (888.0, 848.0)],
        hand=[(1075.8, 692), (1078.2, 687.9), (1084, 686.4), (1091, 688.4), (1101, 696.9), (1110, 703.9), (1122, 712.4), (1136, 720), (1136, 746), (1121, 745.5),
              (1112.5, 739.6), (1104, 730.6), (1094, 720.6), (1083, 708.6), (1077.3, 698.6)],
        old=[(910, 561), (930, 551), (1097, 548), (1098, 600), (1101, 672), (1118, 758), (1130, 802), (1139, 836), (1104, 846), (1058, 853), (970, 862), (960, 856),
             (951, 824), (932, 742), (918, 654), (910, 597)],
        paper=(141, 157, 163), near=150, edge=0.75, soft=0.8, black=0.05, shadow=(0.34, 5, -2, 6), palm=[(1104, 676), (1200, 700), (1200, 780), (1168, 782), (1140, 812), (1129, 806), (1118, 750)]),
    's55/471-where-a-childs-hand-would-reach': dict(
        src='s55/471-where-a-childs-hand-would-reach.jpg', quad=[(872.6, 595.5), (1127.3, 583.3), (1192.6, 784.0), (937.6, 787.9)],
        hand=[(1167.5, 704), (1153, 703), (1133, 702.6), (1113, 706), (1097, 710.3), (1085, 716.3), (1080.7, 723.7), (1082.3, 730.7), (1088.3, 734.7), (1102, 736.3),
              (1110, 738.5), (1101.5, 745), (1096.5, 752), (1095.2, 757.5), (1098.5, 763.5), (1108, 768), (1118, 770.8), (1117.2, 775), (1115.6, 781.7), (1116.6, 790),
              (1123, 797), (1136.7, 800), (1300, 860), (1300, 704)],
        paper=None, near=86, edge=0.8, soft=0.6, black=0.03, shadow=(0.45, 5, -2, 5)),
    # in its frame: the opening's corners; the room's light on it (B, G, R: times, plus), measured on the suit, the
    # sweater, the road and the door in both pictures; the shadow the frame's lip throws on it, in pixels
    's4/35-the-photograph': dict(
        src='s4/35-the-photograph.jpg', opening=[(497.0, 233.0), (1364.2, 217.4), (1416.6, 841.2), (531.4, 888.0)],
        gain=(0.47, 0.65, 0.66), lift=(2.5, 4.0, 8.0), lip=dict(top=(11, 0.78), left=(3.5, 0.6), right=(2.5, 0.5), bottom=(1.5, 0.35))),
}


def framed(name, j):
    """The photo behind the lip of its frame."""
    im = cv2.imread(IMG + j['src']).astype(np.float32)
    b = 47                                                           # the print's white border is under the lip
    inner = PRINT[b:PH - b, b:PW - b]
    h, w = inner.shape[:2]
    quad = np.float32(j['opening'])
    k = 3
    m = cv2.getPerspectiveTransform(np.float32([[0, 0], [w, 0], [w, h], [0, h]]), quad * k + (k - 1) / 2)
    big = cv2.warpPerspective(inner, m, (im.shape[1] * k, im.shape[0] * k), flags=cv2.INTER_CUBIC, borderMode=cv2.BORDER_REPLICATE)
    y = cv2.GaussianBlur(cv2.resize(big, (im.shape[1], im.shape[0]), interpolation=cv2.INTER_AREA), (0, 0), 0.75)
    y = y * np.float32(j['gain']) + np.float32(j['lift'])
    yy, xx = np.mgrid[0:im.shape[0], 0:im.shape[1]].astype(np.float32)
    for side, (p, q) in dict(top=(0, 1), right=(1, 2), bottom=(2, 3), left=(3, 0)).items():
        reach, dark = j['lip'][side]
        d = quad[q] - quad[p]
        off = (d[0] * (yy - quad[p][1]) - d[1] * (xx - quad[p][0])) / np.hypot(*d)      # how far inside this edge
        y = y * (1 - dark * np.clip(1 - (off - reach * 0.55) / (reach * 0.75), 0, 1))[..., None]
    n = cv2.GaussianBlur(np.random.default_rng(5).normal(0, 1, im.shape[:2]).astype(np.float32), (0, 0), 0.9)[..., None]
    y = y + n / n.std() * 1.9
    k = poly(j['opening'], im.shape, 0.7)
    y = im * (1 - k) + y * k
    d = cv2.imread(f"{ROOT}/public/film/depth/{j['src'][:-4]}/depth.png", cv2.IMREAD_GRAYSCALE).astype(np.float32)
    edge = (poly(j['opening'], im.shape, 6)[..., 0] > 0.3) & (poly(j['opening'], im.shape, 6)[..., 0] < 0.7)      # a flat sheet between the lips
    f = np.stack([np.ones(edge.sum()), xx[edge], yy[edge]], 1)
    c = np.linalg.lstsq(f, d[edge], rcond=None)[0]
    k = poly(j['opening'], im.shape, 8)[..., 0]
    save(name, y, d * (1 - k) + (c[0] + c[1] * xx + c[2] * yy) * k)


def save(name, picture, depth):
    for to, what, extra in ((f'{OUT}/img/{name}-print.jpg', picture, [cv2.IMWRITE_JPEG_QUALITY, 94]), (f'{OUT}/depth/{name}-print/depth.png', depth, [])):
        os.makedirs(os.path.dirname(to), exist_ok=True)
        cv2.imwrite(to, np.clip(np.round(what), 0, 255).astype(np.uint8), extra)
    print(name, 'done')


def stall(im, hole):
    """What the old upright paper hid at the kiosk: the stall's back, a hanging bag, the window's edge and his shoulder."""
    h, w = im.shape[:2]
    yy, xx = np.mgrid[0:h, 0:w].astype(np.float32)
    t = np.maximum(yy - 547, 0)                                      # above the print: what is seen over it, carried down
    fold = lambda v, n: n - np.abs(np.mod(v, 2 * n) - n)
    bag = np.clip((xx - 1001) / 77.0, 0, 1) * np.clip((1088 - xx) / 10.0, 0, 1)
    top = cv2.remap(im, np.maximum(xx, 931) - bag * np.minimum(0.16 * t, 7), 547 - fold(t * 0.42, 26), cv2.INTER_CUBIC)
    top = top * (1 - 0.22 * np.clip(t / 70, 0, 1))[..., None]
    b = np.maximum(864 - yy, 0)                                      # below it: the shelf's things, carried up
    low = cv2.remap(im, xx, 864 + fold(b * 0.25, 7), cv2.INTER_CUBIC) * (1 - 0.15 * np.clip(b / 40, 0, 1))[..., None]
    f = np.clip((yy - 735) / 20, 0, 1)[..., None]
    y = top * (1 - f) + low * f
    s = poly(SHOULDER, im.shape, 1.6)
    knit = np.median(im[650:735, 900:918].reshape(-1, 3), 0)
    rim = np.clip(cv2.GaussianBlur(s, (0, 0), 1.5) - cv2.GaussianBlur(np.roll(s, (7, -2), (0, 1)), (0, 0), 3), 0, 1)
    rim = rim if rim.ndim == 3 else rim[..., None]
    y = y * (1 - s) + (knit + rim * np.float32([13, 13, 11])) * s
    m = cv2.GaussianBlur(cv2.dilate(hole, np.ones((3, 3), np.uint8)).astype(np.float32) / 255, (0, 0), 0.8)[..., None]
    n = cv2.GaussianBlur(np.random.default_rng(3).normal(0, 1, (h, w)).astype(np.float32), (0, 0), 0.8)[..., None]
    return im * (1 - m) + (y + n / n.std() * 1.3) * m


SHOULDER = [(898, 566), (909, 570), (922, 575), (940, 582), (960, 592), (979, 604), (996, 619), (1008, 636), (1016, 760), (898, 760)]


def poly(points, shape, blur):
    m = np.zeros(shape[:2], np.uint8)
    cv2.fillPoly(m, [np.round(np.float32(points) * 16).astype(np.int32)], 255, cv2.LINE_AA, 4)
    return cv2.GaussianBlur(m.astype(np.float32) / 255, (0, 0), blur)[..., None]


def warp(quad, shape, soft):
    k = 4                                                            # drawn four times as large, then averaged down
    m = cv2.getPerspectiveTransform(np.float32([[0, 0], [PW, 0], [PW, PH], [0, PH]]), np.float32(quad) * k + (k - 1) / 2)
    s = PW / (np.linalg.norm(np.float32(quad[1]) - np.float32(quad[0])) * k)
    p = cv2.GaussianBlur(PRINT, (0, 0), max(0.3, s * 0.5))
    x0, y0 = [int(min(q[i] for q in quad)) - 8 for i in (0, 1)]
    x1, y1 = [int(max(q[i] for q in quad)) + 9 for i in (0, 1)]
    t = np.float64([[1, 0, -x0 * k], [0, 1, -y0 * k], [0, 0, 1]])
    big = cv2.warpPerspective(p, t @ m, ((x1 - x0) * k, (y1 - y0) * k), flags=cv2.INTER_LINEAR, borderMode=cv2.BORDER_REPLICATE)
    out = np.zeros(shape, np.float32)
    out[y0:y1, x0:x1] = cv2.GaussianBlur(cv2.resize(big, (x1 - x0, y1 - y0), interpolation=cv2.INTER_AREA), (0, 0), soft)
    return out


for name, j in JOBS.items():
    if NAMES and not any(n in name for n in NAMES):
        continue
    if 'opening' in j:
        framed(name, j)
        continue
    im = cv2.imread(IMG + j['src']).astype(np.float32)
    y = im.copy()
    if j.get('old'):                                                 # what the old photo hid and the print doesn't
        hole = (poly(j['old'], im.shape, 0.8)[..., 0] > 0.02).astype(np.uint8) * 255
        hand = poly(j['hand'], im.shape, 0.6)[..., 0] > 0.5
        hole[hand] = 0
        y = stall(im, hole)
    if j['paper'] is None:                                           # the light, from the old border: corridor
        q = np.float32([(951.7, 591.7), (1127.3, 583.3), (1166.7, 705), (1016.7, 786.7)])
        inner = np.float32([(957, 596), (1124, 588.5), (1161, 702), (1021, 782)])
        a = (q + inner) / 2
        pts = [a[0] * (1 - t) + a[1] * t for t in np.linspace(0.05, 0.95, 50)] + [a[0] * (1 - t) + a[3] * t for t in np.linspace(0.05, 0.95, 50)] + [a[1] * (1 - t) + a[2] * t for t in np.linspace(0.05, 0.9, 30)]
        pts = np.array(pts); g = cv2.GaussianBlur(im, (0, 0), 0.8)
        v = np.array([(lambda w: w[w.sum(1).argsort()[-6:]].mean(0))(g[int(b) - 3:int(b) + 4, int(c) - 3:int(c) + 4].reshape(-1, 3)) for c, b in pts])
        f = np.stack([np.ones(len(pts)), pts[:, 0] / 1000, pts[:, 1] / 1000], 1)
        yy, xx = np.mgrid[0:im.shape[0], 0:im.shape[1]].astype(np.float32)
        light = np.stack([(lambda c: c[0] + c[1] * xx / 1000 + c[2] * yy / 1000)(np.linalg.lstsq(f, v[:, k], rcond=None)[0]) for k in range(3)], 2)
        print(name, 'border light', np.round(v.mean(0)), 'left', np.round(light[690, 910]), 'right', np.round(light[600, 1120]))
        light = np.clip(light * 1.2, 20, 235)
    else:
        light = np.broadcast_to(np.float32(j['paper']), im.shape)
    layer = warp(j['quad'], im.shape, j['soft']) / WHITE
    layer = (j['black'] + layer * (1 - j['black'])) * light
    m, h = poly(j['quad'], im.shape, j['edge']), np.clip(poly(j['hand'], im.shape, 0.7) * 1.25 - 0.25, 0, 1)
    amount, blur, dx, dy = j['shadow']
    for k, sigma, sx, sy in ((amount, blur, dx, dy), (amount * 0.8, max(blur * 0.3, 0.8), round(dx / 3), round(dy / 3))):
        layer = layer * (1 - k * np.roll(poly(j['hand'], im.shape, sigma), (sy, sx), (0, 1)))
    n = cv2.GaussianBlur(np.random.default_rng(7).normal(0, 1, im.shape[:2]).astype(np.float32), (0, 0), 0.7)[..., None]
    layer = layer + n / n.std() * j.get('noise', 1.2)
    # the skin at the edge of the fingers was mixed with the old photo: it takes the colour of the skin beside it
    skin = poly(j['hand'], im.shape, 0.01)[..., 0] > 0.5
    r = j.get('ring', 2)
    inner = cv2.erode(skin.astype(np.uint8), np.ones((3, 3), np.uint8), iterations=r) > 0
    near = cv2.distanceTransformWithLabels((~inner).astype(np.uint8), cv2.DIST_L2, 5, labelType=cv2.DIST_LABEL_PIXEL)[1]
    look = np.zeros((near.max() + 1, 3), np.float32)
    look[near[inner]] = cv2.GaussianBlur(im, (0, 0), 0.8)[inner]
    want = look[near] * 0.95
    own = np.clip(cv2.GaussianBlur(cv2.erode(skin.astype(np.uint8), np.ones((3, 3), np.uint8), iterations=r).astype(np.float32), (0, 0), 0.7) * 1.4, 0, 1)[..., None]
    own = np.maximum(own, 1 - cv2.dilate((m[..., 0] > 0.02).astype(np.float32), np.ones((3, 3), np.uint8))[..., None])     # only over the print
    hand = im * own + want * (1 - own)
    if j.get('palm'):                                                # the print's own soft shadow on the palm behind it
        y = y * (1 - 0.3 * np.roll(poly(j['quad'], im.shape, 3), (3, 3), (0, 1)) * poly(j['palm'], im.shape, 1.5))
    y = y * (1 - m) + layer * m
    y = y * (1 - h) + hand * h
    # the depth map: light is near
    d = cv2.imread(f"{ROOT}/public/film/depth/{j['src'][:-4]}/depth.png", cv2.IMREAD_GRAYSCALE).astype(np.float32)[..., None]
    if j.get('old'):
        yy, xx = np.mgrid[0:d.shape[0], 0:d.shape[1]]
        back = np.where(yy < 735, np.where(xx < 1082, 62, 104), 110).astype(np.float32)[..., None]
        s = poly(SHOULDER, im.shape, 4)
        back = cv2.GaussianBlur(back, (0, 0), 4)[..., None] * (1 - s) + 118 * s
        k = np.clip(cv2.GaussianBlur(cv2.dilate(hole, np.ones((13, 13), np.uint8)).astype(np.float32) / 255, (0, 0), 4), 0, 1)[..., None]
        d = d * (1 - k) + back * k
    k = np.clip(poly(j['quad'], im.shape, 5) * 1.35, 0, 1)            # with the fingers that hold it
    d = d * (1 - k) + j['near'] * k
    save(name, y, d)
