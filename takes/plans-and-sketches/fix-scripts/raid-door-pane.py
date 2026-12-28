#!/usr/bin/env python3
"""The kitchen's back door in raid take 3b gets its lit frosted pane (28 Dec 2026, no credits).

The door drawn for the take's picture was plain; in the film (scenes 33 and 37, and take 4a) it has a frosted glass
pane in its upper half, with the kitchen's tube light behind it. The light is added to the picture, so rain and
strings of water in front of the pane stay; Jack's leg, arm and hand are held out with outlines traced by eye.
Needs cv2 and numpy.
  raid-door-pane.py <take3b.mp4> <out.mp4>
"""
import subprocess, sys
import cv2
import numpy as np

src, dst = sys.argv[1:3]
W, H = 1280, 720
raw = subprocess.run(["ffmpeg", "-nostdin", "-v", "error", "-i", src, "-f", "rawvideo", "-pix_fmt", "bgr24", "-"], capture_output=True, check=True).stdout
F = np.frombuffer(raw, np.uint8).reshape(-1, H, W, 3).copy()
rng = np.random.default_rng(7)
grey = lambda i: cv2.cvtColor(F[i], cv2.COLOR_BGR2GRAY).astype(np.float32)
TOP, FOOT = np.array([137, 151, 146], np.float32), np.array([114, 127, 123], np.float32)          # the glass, BGR: a tube light through frosted glass


def follow(ref, ids, box, kind):
    """Where the still parts of the picture went, against frame `ref`: smoothed, so the pane doesn't shiver."""
    x0, y0, x1, y1 = box
    T, out = grey(ref)[y0:y1, x0:x1], []
    for i in ids:
        w = np.eye(2, 3, dtype=np.float32)
        _, w = cv2.findTransformECC(T, grey(i)[y0:y1, x0:x1], w, kind, (3, 200, 1e-6), None, 5)
        w = np.vstack([w, [0, 0, 1]]); o = np.array([[1, 0, x0], [0, 1, y0], [0, 0, 1]], float)
        out.append((o @ w @ np.linalg.inv(o))[:2].ravel())
    out = np.array(out); n = len(out); t = np.linspace(-1, 1, n)
    return np.stack([np.polyval(np.polyfit(t, out[:, k], 4), t) for k in range(6)], 1).reshape(n, 2, 3)


def shape(poly, blur=0.8):
    m = np.zeros((H, W), np.uint8)
    cv2.fillPoly(m, [np.round(np.array(poly, float) * 16).astype(np.int32)], 255, cv2.LINE_AA, 4)
    m = m.astype(np.float32) / 255
    return (cv2.GaussianBlur(m, (0, 0), blur) if blur else m)[..., None]


def glass(y0, y1, k, runs=0.013):
    """Frosted glass seen from the dark side: even, brighter towards the top, faint runs of water down it. `k` is the size of its grain."""
    v = np.clip((np.arange(H) - y0) / (y1 - y0), 0, 1)[:, None, None]
    noise = lambda sx, sy: (lambda n: n / n.std())(cv2.GaussianBlur(rng.normal(0, 1, (H, W)).astype(np.float32), (0, 0), sx, sigmaY=sy))
    return ((TOP * (1 - v) + FOOT * v) * (1 + 0.010 * noise(k, k) + runs * noise(k * 2.2, k * 60) + 0.016 * noise(k * 30, k * 30))[..., None]).astype(np.float32)


def lay(ids, moves, pane, rail, light, metal, plate, hold, own=0):
    """`own`: the size of the median that reads the door's own shading in each frame (the roof's shadow moves on it)."""
    fine = plate - cv2.medianBlur(plate.astype(np.uint8), own).astype(np.float32) if own else 0
    for i, w in zip(ids, moves):
        put = lambda a: cv2.warpAffine(a, w, (W, H), flags=cv2.INTER_LINEAR, borderMode=cv2.BORDER_REPLICATE)
        f = F[i].astype(np.float32)
        body = shape(*hold[i][:2]) * hold[i][2] if i in hold else np.zeros((H, W, 1), np.float32)
        m, r, p = put(pane)[..., None], put(rail)[..., None], put(plate)
        if own:
            near = cv2.dilate(body[..., 0], np.ones((9, 9))) > .02
            left = np.median(F[i][:, 604:640], 1).astype(np.uint8)                              # he always comes in from the right or the top
            q = F[i].copy(); q[near] = np.repeat(left[:, None], W, 1)[near]
            q[:, :603] = left[:, None]; q[:, 688:] = q[:, 687:688]
            p = cv2.GaussianBlur(cv2.medianBlur(q, own), (0, 0), 2).astype(np.float32) + put(fine)
        F[i] = np.clip(f + ((put(light) - p) * m + p * (metal - 1) * r * (1 - m)) * (1 - body), 0, 255).astype(np.uint8)


# ---------------------------------------------------------------- shot 2, frames 63 to 139: the whole door
ids = list(range(63, 140))
moves = follow(120, ids, (400, 480, 640, 700), cv2.MOTION_TRANSLATION)
still = []
for i, w in zip(ids, moves):
    if i >= 104: still.append(cv2.warpAffine(F[i], w, (W, H), flags=cv2.INTER_LINEAR | cv2.WARP_INVERSE_MAP))
plate = cv2.GaussianBlur(np.median(np.array(still), 0).astype(np.float32), (0, 0), 0.6)
box = [(604, 341), (686, 339), (686, 468), (604, 468)]
grow = lambda d: [(604 - d, 341 - d), (686 + d, 339 - d), (686 + d, 468 + d), (604 - d, 468 + d)]
pane = shape(box, 0.7)[..., 0]
rail = shape(grow(4), 0.7)[..., 0] * 1.0 + shape(grow(1.2), 0.5)[..., 0] * -1.9                    # a light rail, a dark line where the glass sits
C = 712
hold = {   # frame: (outline in that frame, softness, how solid)
    65: ([(645.5, 320), (646, 336), (650, 347), (656, 355), (664, 361), (669.5, 357), (672, 346), (671.5, 334), (670, 320)], 1.6, 1),
    66: ([(666, 320), (661.5, 329), (655.5, 334), (649.5, 340), (647, 355), (646.5, 368), (651, 381), (658, 389), (666, 392), (673, 390), (676, 379), (675.5, 362), (677, 349), (683.5, 343), (692, 337), (702, 331), (C, 325), (C, 320)], 1.6, 1),
    67: ([(681, 320), (669, 338), (663, 349), (658.5, 358), (654.5, 365), (653, 381), (651.5, 394), (652.5, 402), (659, 413.5), (668, 420.5), (675.5, 420), (679, 413), (678.5, 396), (677.5, 381), (679, 375.5), (686, 373), (695, 364), (702, 353), (C, 344), (C, 320)], 1.6, 1),
    68: ([(692, 320), (683.5, 341), (678.5, 358), (672, 373), (668, 386), (662.5, 393), (659, 400), (658, 414), (656.8, 426), (659, 438), (666, 447.5), (677, 454), (684.5, 453), (687.5, 444), (686.5, 429), (684.8, 416), (686.5, 410), (694, 402), (697.5, 389), (704, 378), (C, 367), (C, 320)], 1.6, 1),
    69: ([(698.5, 320), (694.5, 349), (690.5, 366), (684, 381), (681.5, 392), (675.5, 403), (672, 418), (668, 429), (665, 444), (663.8, 459), (667.5, 470.5), (677.5, 478.5), (686, 480), (692.5, 475), (693.5, 463), (691, 444), (692.5, 434), (700, 419), (C, 392), (C, 320)], 1.5, 1),
    70: ([(707, 320), (703.5, 349), (698.5, 368), (693, 375), (689, 392), (683.5, 412), (678.8, 429), (676, 451), (672, 472), (671, 486), (694, 486), (694.5, 462), (699, 456), (C, 430), (C, 320)], 1.5, 1),
    71: ([(705, 320), (702, 371), (696, 394), (691.5, 405), (688.5, 425), (684, 436), (682, 455), (681, 486), (C, 486), (C, 320)], 1.5, 1),
    72: ([(706, 360), (703, 399), (699, 412), (694.5, 425), (691.5, 444), (688.8, 466), (686, 486), (C, 486), (C, 360)], 1.5, 1),
    74: ([(672, 318), (674, 334), (680, 342), (687, 345), (C, 345), (C, 318)], 1.8, 1),
    75: ([(671, 318), (666.5, 340), (665.5, 351), (671, 361), (677, 370), (686, 375), (696, 377.5), (C, 377), (C, 318)], 1.8, 1),
    76: ([(666, 364), (659.5, 367.5), (657.5, 374.5), (659.5, 383.5), (671, 395.5), (680.5, 405), (690, 408.5), (C, 408), (C, 366), (692, 368), (677, 363.5)], 1.8, 1),
    77: ([(656, 400), (651.5, 404), (651, 411), (656.5, 415.5), (661, 419), (663.5, 430), (671.5, 438), (681.5, 443), (691, 444), (C, 446), (C, 392), (700, 392.5), (685, 393.5), (667, 397)], 2.0, 1),
    78: ([(651, 440), (650.5, 456), (658, 466), (665.5, 473.5), (681, 481), (C, 486), (C, 420), (700, 433), (690, 441), (677, 439.5), (662, 438)], 2.6, 1),
    79: ([(C, 440), (697, 445), (690.5, 459), (683, 470), (675.5, 481), (672, 488), (C, 488)], 1.6, 1),
    80: ([(C, 446), (697.5, 453), (692, 466), (686, 481), (684, 488), (C, 488)], 1.6, 1),
    90: ([(C, 318), (699, 322), (693.5, 349), (690.5, 363), (685, 371), (682, 382.5), (685, 396.5), (689, 408), (696, 414.5), (C, 414.5)], 1.6, 1),
    91: ([(690, 363.5), (678, 370.5), (671, 382), (666.8, 394), (672, 402.5), (680.5, 408), (682, 411.5), (678, 416), (677.3, 422), (683.5, 431.5), (692, 436), (700.5, 445), (C, 448), (C, 416), (703, 405), (697, 398), (698, 366)], 1.8, 1),
    92: ([(658, 436), (666, 435), (678, 437), (685.5, 446), (692, 462), (696, 476), (685.5, 470), (676, 470.5), (661, 469.5), (656, 460), (655, 448)], 3.4, .8),
}
lay(ids, moves, pane, rail, glass(340, 468, 0.6), 1.22, plate, hold, own=17)

# the handle: seen from inside (take 4a) the door opens on its left, so from outside the handle is on its right, by Jack
T, X0, X1 = slice(474, 497), 592, 628
near = shape([(X0 + 4, 476), (X1 - 4, 476), (X1 - 4, 494), (X0 + 4, 494)], 1.5)
for i, w in zip(ids, moves):
    here = cv2.warpAffine(F[i], w, (W, H), flags=cv2.INTER_CUBIC | cv2.WARP_INVERSE_MAP, borderMode=cv2.BORDER_REPLICATE).astype(np.float32)
    top, foot = here[470:474, X0:X1].mean(0), here[497:501, X0:X1].mean(0)
    plain = top + (foot - top) * np.linspace(0, 1, 23)[:, None, None]
    d = np.zeros_like(plate); d[T, X0:X1] = plain - here[T, X0:X1]; d *= near                    # takes the old handle out
    new = np.zeros_like(plate); new[T, 1289 - X1:1289 - X0] = -d[T, X0:X1][:, ::-1]               # the same handle, mirrored about the door's middle
    put = lambda a: cv2.warpAffine(a, w, (W, H), flags=cv2.INTER_LINEAR, borderMode=cv2.BORDER_REPLICATE)
    free = np.abs(here - plate)[476:494, 662:698].mean() < 14                                     # nobody in front of it
    F[i] = np.clip(F[i].astype(np.float32) + put(d) + (put(new) if free else 0), 0, 255).astype(np.uint8)

# ---------------------------------------------------------------- shot 3, frames 140 to 168: the door's edge beside his face
ids = list(range(140, 169))
moves = follow(154, ids, (0, 0, 250, 720), cv2.MOTION_AFFINE)
still = [cv2.warpAffine(F[i], w, (W, H), flags=cv2.INTER_LINEAR | cv2.WARP_INVERSE_MAP) for i, w in zip(ids, moves)]
plate = cv2.GaussianBlur(np.median(np.array(still), 0).astype(np.float32), (0, 0), 1.0)
seat = [(-40, 122), (184, 121), (181, 760), (-40, 760)]                                            # inside the door's own metal frame
pane = shape([(-40, 124), (182, 123), (179, 760), (-40, 760)], 0.9)[..., 0]
rail = shape(seat, 0.8)[..., 0] * -2.6                                                           # only the dark line where the glass sits
light = glass(60, 1000, 1.1, runs=0.004)
yy, xx = np.mgrid[0:H, 0:W].astype(np.float32)
edge = np.minimum(182 - xx, yy - 123)                                                            # the glass darkens where it meets the metal
light *= (1.0 - 0.20 * np.exp(-np.clip(edge, 0, None) / 16) - 0.10 * np.clip((yy - 420) / 300, 0, 1))[..., None]
drops = np.zeros((H, W), np.float32)
for x, y, r in zip(rng.uniform(-5, 182, 420), rng.uniform(120, 720, 420), rng.uniform(.6, 1.7, 420)):
    cv2.circle(drops, (int(x * 16), int(y * 16)), int(r * 16), 1.0, -1, cv2.LINE_AA, 4)
drops = cv2.GaussianBlur(drops, (0, 0), 0.8)                                                     # rain standing on it: a dark foot, a light top
light *= (1 + 0.10 * (np.roll(drops, -1, 0) - np.roll(drops, 1, 0)) - 0.05 * drops)[..., None]
lay(ids, moves, pane, rail, light, 1.12, plate, {})
# the hinge beside his face goes too (this is the side that opens): the plain frame from below it, moved up over it
new = plate.copy(); y0, y1, up = 268, 462, 196
new[y0:y1, 186:242] = plate[y0 + up:y1 + up, 184:240]
m = shape([(190, y0 + 8), (238, y0 + 8), (238, y1 - 8), (190, y1 - 8)], 5)
new = (new - plate) * m
for i, w in zip(ids, moves):
    F[i] = np.clip(F[i].astype(np.float32) + cv2.warpAffine(new, w, (W, H), flags=cv2.INTER_LINEAR, borderMode=cv2.BORDER_REPLICATE), 0, 255).astype(np.uint8)

p = subprocess.run(["ffmpeg", "-nostdin", "-v", "error", "-y", "-f", "rawvideo", "-pix_fmt", "bgr24", "-s", f"{W}x{H}", "-r", "24", "-i", "-", "-i", src, "-map", "0:v", "-map", "1:a?", "-c:v", "libx264", "-preset", "medium", "-crf", "12", "-pix_fmt", "yuv420p", "-c:a", "copy", dst], input=F.tobytes(), check=True)
print("ok", len(F), "frames")
