"""The yard's second take (the raid, take 6b, 27 Dec 2026), mended without credits.

    <venv with cv2>/bin/python -I raid-gate-fix.py <take> <mended.mp4> [frames folder]

Shot 1 (frames 0-55, the camera stands still): the model lit the inn's porch, which is dark in every other shot, so its lamps,
doors and their glints on the mud go out; and its pickup was grey and tan where the film's is navy, so the paint is tinted. The
pickup's shape is the model's own (a newer one, with a longer cab): a tint can't change that. Shot 2 (56-120): the hurt man's
bare hand becomes a black glove. Shot 3 (121-216): the porch behind the leader's hand goes out too, and the blurred man loses
the hole his mask had at the mouth."""
import os, subprocess, sys
import cv2
import numpy as np
W, H = 1280, 720
Y, X = np.mgrid[0:H, 0:W].astype(np.float32)
def step(v, a, b): t = np.clip((v - a) / (b - a), 0, 1); return t * t * (3 - 2 * t)
def lum(im): return im @ np.float32([.299, .587, .114])
def poly(pts, soft):
    m = np.zeros((H, W), np.float32); cv2.fillPoly(m, [np.round(np.float32(pts) * 16).astype(np.int32)], 1, cv2.LINE_AA, 4)
    return cv2.GaussianBlur(m, (0, 0), soft) if soft else m
def mix(im, new, w): return im + (new - im) * w[..., None]
def keyed(keys, f):
    ks = sorted(keys); return np.array([np.interp(f, ks, [np.float32(keys[k]).ravel()[i] for k in ks]) for i in range(np.float32(keys[ks[0]]).size)])
COOL = np.float32([.87, 1.01, 1.12])

def fill(im, cx, cy, rad, use=None, below=False):
    """a blurred disc painted over with the picture round it (a sloping plane through the ring), its own fine rain kept"""
    d = np.hypot(X - cx, Y - cy); ring = (d > rad + 4) & (d < rad + 10)
    if below: ring &= Y > cy - rad * .95
    if use is not None: ring &= use > .95
    if ring.sum() < 40: return im
    A = np.stack([X[ring] - cx, Y[ring] - cy, np.ones(ring.sum())], 1); new = np.empty_like(im)
    for c in range(3):
        v = im[..., c][ring]; ok = v <= np.percentile(v, 80); k = np.linalg.lstsq(A[ok], v[ok], rcond=None)[0]; new[..., c] = (X - cx) * k[0] * .6 + (Y - cy) * k[1] * .6 + k[2]
    if below: new = new + im - cv2.GaussianBlur(im, (0, 0), 2.5)
    return mix(im, new, step(d, rad + 5, rad - 1) * (1 if use is None else use))

# ---- shot 1: the porch. A clean picture of the yard (the last frames, once the pickup has gone) says where its light falls.
# That light is taken away from every frame, as much of it as the spray lets through, so spray and rain keep their shapes
PORCH = poly([(536, 372), (600, 346), (655, 341), (722, 338), (722, 437), (640, 438), (536, 435)], 1.6)
MUD = poly([(560, 448), (680, 448), (720, 470), (720, 500), (655, 560), (575, 560), (550, 490)], 6)
LAMPS = [(585, 381.5, 9), (608.5, 381, 11)]
# the left edge of the pickup as it leaves: the tail light's, and the bumper's (from y 402 down)
TAIL = {34: 571, 35: 582, 36: 595, 37: 612, 38: 628, 39: 646, 40: 665, 41: 688, 42: 713, 43: 742}
BUMP = {34: 567, 35: 579, 36: 593, 37: 608, 38: 624, 39: 640, 40: 659, 41: 680, 42: 705, 43: 733}
# where the tail light ends: below it the pickup's edge lies 6 pixels further in
TAIL_END = {34: 395, 35: 397, 36: 395, 37: 388, 38: 386, 39: 381, 40: 377, 41: 382, 42: 379, 43: 382}
LIGHT = []
def unlit(plate):
    L = lum(plate); warm = plate[..., 0] - plate[..., 2]
    # under its roof: at most a faint shape, cool like the rest of the night; left of the lamps only the lit posts change
    d = np.where(L < 13, L, 13 + 17 * (1 - np.exp(-np.maximum(L - 13, 0) / 34))); cool = step(warm, -4, 10)[..., None]
    dark = plate * (d / np.maximum(L, 1))[..., None] * (1 - cool) + d[..., None] * COOL * cool
    out = mix(plate, dark, PORCH * np.maximum(step(X, 568, 582) * step(X, 716, 676), step(warm, 6, 18) * .8))
    # the lamps' glints on the wet mud come down to the mud around them
    near = cv2.medianBlur(np.clip(plate, 0, 255).astype(np.uint8), 41).astype(np.float32); M = lum(near)
    mud = mix(plate, near * (1.02 + .10 * np.clip(L / np.maximum(M, 1) - 1, 0, 1))[..., None], MUD * step(L, M * 1.12, M * 1.4 + 6))
    LIGHT[:] = [np.maximum(plate - out, 0), out, np.maximum(plate - mud, 0), warm]
def porch(im, f):
    if f < 35: return im
    light, dark, glint, warm = LIGHT; free = np.ones((H, W), np.float32); clear = 1.
    if f in TAIL:
        edge = np.where(Y < TAIL_END[f], TAIL[f], np.where(Y < 402, TAIL[f] + 6, BUMP[f])).astype(np.float32); free = 1 - step(X, edge - 2, edge + np.where(Y < 402, 3, 5))
        # how much of the porch shows through the spray: its warm light in this frame against the clean picture's
        see = (X < edge - 6) & (X > 596) & (Y > 392) & (Y < 434) & (warm > 14)
        a, b = warm[see], (im[..., 0] - im[..., 2])[see]
        clear = float(np.clip(np.polyfit(a, b, 1)[0], 0, 1)) if see.sum() > 60 else {35: 0, 36: .3, 37: .55}.get(f, .8)
    new = np.maximum(im - clear * light, np.minimum(im, dark * .8)); im = mix(im, new, free)
    im = mix(im, np.maximum(im - glint * clear, 0), free * (1 if f > 37 else .5))
    for cx, cy, r in LAMPS:
        if f not in TAIL or cx - r < TAIL[f] - 2: im = fill(im, cx, cy, r, free)
    if 37 <= f <= 40:
        # under the tail light the lit doors showed in the blur of the edge: a straight run from the porch to the paint
        a, b = TAIL[f] - 5, TAIL[f] + 11; new = im.copy(); t = ((np.arange(a, b + 1) - a) / (b - a))[None, :, None]; t = t * t * (3 - 2 * t)
        new[:, a:b + 1] = im[:, a - 2:a + 1].mean(1, keepdims=True) * (1 - t) + im[:, b:b + 3].mean(1, keepdims=True) * t
        im = mix(im, new.astype(np.float32), step(Y, TAIL_END[f] - 1, TAIL_END[f] + 2) * step(Y, 404, 401) * ((X >= a) & (X <= b)))
    return im

# ---- shot 1: the pickup's paint. Its outline, clockwise from the back of the bed: bed end, bed at the cab, back of the cab,
# roof front, roof right, foot of the windscreen, end of the bonnet, bumper right, bumper left, sill front, sill back, bed foot
BODY = {
 0: [(461, 362), (465, 352), (477, 345), (500, 344), (580, 350), (607, 374), (664, 380), (664, 432), (520, 432), (500, 440), (480, 445), (461, 445)],
 4: [(436, 362), (455, 352), (477, 342), (500, 340), (596, 343), (622, 362), (688, 380), (688, 432), (540, 436), (510, 448), (480, 460), (436, 462)],
 7: [(461, 362), (475, 352), (490, 341), (524, 336), (624, 341), (648, 371), (722, 380), (722, 436), (560, 438), (530, 448), (500, 455), (461, 455)],
 9: [(461, 362), (480, 350), (492, 338), (533, 329), (636, 337), (660, 366), (735, 380), (735, 440), (565, 442), (535, 450), (500, 455), (461, 455)],
 11: [(461, 362), (485, 350), (502, 333), (536, 324), (649, 335), (685, 364), (760, 376), (760, 436), (585, 444), (545, 450), (500, 455), (461, 455)],
 13: [(471, 366), (500, 350), (513, 336), (560, 320), (671, 326), (699, 358), (765, 368), (783, 420), (579, 423), (550, 440), (490, 447), (471, 447)],
 16: [(468, 362), (520, 352), (535, 314), (569, 307), (680, 310), (728, 347), (790, 357), (832, 419), (610, 419), (566, 452), (500, 455), (468, 440)],
 19: [(485, 370), (523, 363), (543, 322), (597, 298), (692, 298), (768, 340), (848, 353), (896, 418), (649, 420), (597, 468), (522, 459), (487, 424)],
 22: [(495, 362), (549, 358), (566, 317), (627, 284), (763, 291), (821, 333), (940, 346), (979, 427), (701, 435), (637, 478), (540, 462), (498, 424)],
 25: [(507, 359), (570, 353), (594, 289), (674, 264), (802, 275), (875, 319), (1050, 330), (1108, 429), (784, 436), (682, 491), (569, 461), (510, 429)],
 28: [(526, 361), (603, 341), (634, 269), (738, 235), (897, 254), (968, 288), (1247, 294), (1282, 436), (912, 432), (772, 494), (613, 465), (526, 432)],
 31: [(552, 354), (647, 327), (674, 244), (817, 192), (963, 204), (1027, 236), (1282, 216), (1282, 411), (1146, 411), (892, 514), (647, 466), (544, 423)],
 34: [(578, 348), (710, 313), (737, 225), (949, 128), (1103, 147), (1188, 175), (1282, 151), (1282, 420), (1282, 420), (1122, 510), (663, 464), (571, 414)],
 37: [(623, 325), (804, 282), (830, 172), (1010, 80), (1184, 20), (1282, -4), (1282, 100), (1282, 420), (1282, 500), (1282, 535), (821, 493), (619, 413)],
 40: [(678, 305), (960, 232), (975, 139), (1050, 65), (1184, 7), (1282, -4), (1282, 100), (1282, 420), (1282, 500), (1282, 530), (999, 502), (670, 406)],
 43: [(754, 289), (1243, 154), (1250, 110), (1282, 60), (1282, 60), (1282, 70), (1282, 100), (1282, 420), (1282, 460), (1282, 484), (1150, 480), (751, 433)],
 47: [(932, 218), (1282, 114), (1282, 114), (1282, 114), (1282, 114), (1282, 120), (1282, 200), (1282, 420), (1282, 460), (1282, 480), (1100, 470), (945, 445)],
 50: [(1140, 120), (1282, 70), (1282, 70), (1282, 70), (1282, 70), (1282, 80), (1282, 200), (1282, 420), (1282, 460), (1282, 480), (1240, 470), (1160, 445)]}
# the wheels: centre, half width, half height
FRONT = {13: (568, 465, 21, 38), 16: (593, 464, 21, 48), 19: (628, 466, 27, 55), 22: (675, 472, 36, 59), 25: (735, 476, 46, 68), 28: (842, 494, 69, 93), 31: (1020, 518, 110, 128), 34: (1280, 600, 130, 190), 37: (1500, 680, 150, 220)}
REAR = {16: (480, 440, 9, 20), 19: (497, 454, 13, 28), 22: (511, 448, 13, 33), 25: (531, 447, 16, 41), 28: (551, 452, 16, 46), 31: (578, 455, 20, 52), 34: (627, 462, 26, 58), 37: (692, 472, 35, 67), 40: (778, 483, 51, 82), 43: (927, 507, 86, 113), 47: (1256, 565, 132, 187), 50: (1500, 600, 160, 230)}
# the tan strip and bumper skirt, painted over until the mud flies up in front of them
SKIRT = {13: [(592, 428), (783, 428), (783, 455), (620, 462)], 16: [(612, 421), (832, 419), (822, 470), (625, 466)], 19: [(650, 421), (896, 418), (880, 475), (660, 470)], 22: [(702, 436), (980, 428), (965, 490), (715, 490)], 25: [(785, 437), (1108, 430), (1095, 500), (800, 500)], 28: [(912, 433), (1282, 436), (1282, 515), (925, 515)], 31: [(1146, 412), (1282, 412), (1282, 520), (1190, 520)]}
# the tan panel behind the rear wheel, once the spray has cleared
PANEL = {35: [(588, 413), (636, 415), (626, 460), (602, 446)], 37: [(622, 412), (668, 414), (654, 465), (629, 449)], 40: [(674, 405), (729, 405), (730, 469), (689, 457)], 43: [(754, 401), (834, 401), (834, 465), (774, 461)], 47: [(948, 379), (1094, 377), (1074, 473), (960, 448)], 50: [(1150, 366), (1300, 364), (1290, 480), (1172, 446)]}
TAN = {0: .5, 11: .6, 20: .85, 24: .6, 28: .25, 31: .1, 34: 0}
def paint(im, f):
    if f > 50: return im
    m = poly(keyed(BODY, f).reshape(-1, 2), 1.2)
    for wheel in (FRONT, REAR):
        if min(wheel) - 2 <= f <= max(wheel):
            cx, cy, rx, ry = keyed(wheel, f); m = m * step(np.hypot((X - cx) / rx, (Y - cy) / ry), .97, 1.06)
    L = lum(im); r, g, b = im[..., 0], im[..., 1], im[..., 2]
    # what is paint is read from a softened picture (the file's colour is coarse), what flies in front of it from the sharp one
    sm = cv2.GaussianBlur(im, (0, 0), 2.2); Ls = lum(sm); rb = sm[..., 0] - sm[..., 2]; rg = sm[..., 0] - sm[..., 1]; gb = sm[..., 1] - sm[..., 2]
    grey = 1 - np.interp(f, [28, 34], [1, 0]) * step(rb, 16, 52) - np.interp(f, [28, 34], [0, 1]) * step(rb, 8, 28)
    tan = step(rb, 6, 20) * (1 - step(rb, 42, 60)) * (1 - step(Ls, 105, 135)); speck = step((r - b) - rb, 5, 14)
    # the gate and its flying boards are the same brown as the tan strip, so the strip counts only clear of them
    gate = np.interp(f, [0, 11, 13, 16, 19, 21], [700, 660, 632, 562, 500, 440]); clear = step(X, gate - 6, gate + 6)
    w = m * np.maximum(grey, tan * clear * np.interp(f, sorted(TAN), [TAN[k] for k in sorted(TAN)]))
    w = w * (1 - step(Ls, 100, 180)) * (1 - step(-rg, 16, 32) * step(gb, -14, -2)) * (1 - step(rg, 26, 48)) * (1 - speck) * (.6 + .4 * clear)
    navy = np.where(L < 60, L * .64, 38.4 + (L - 60) * .5)[..., None] * np.float32([.60, 1.07, 1.36]); im = mix(im, navy, np.clip(w, 0, 1) * .95)
    if 12 <= f <= 32:
        s = poly(keyed(SKIRT, max(f, 13)).reshape(-1, 2), 2); cx, cy, rx, ry = keyed(FRONT, f); s = s * step(np.hypot((X - cx) / rx, (Y - cy) / ry), .97, 1.06)
        s = s * step(r - b, 3, 14) * (1 - step(r - b, 45, 60)) * np.interp(f, [24, 28, 31], [1, .6, .2]); im = mix(im, (L * .72)[..., None] * np.float32([.86, 1., 1.12]), s * .9)
    if f >= 36:
        s = poly(keyed(PANEL, f).reshape(-1, 2), 1.5); cx, cy, rx, ry = keyed(REAR, f); s = s * step(np.hypot((X - cx) / rx, (Y - cy) / ry), .97, 1.06)
        L = lum(im); sm = cv2.GaussianBlur(im, (0, 0), 1.5); s = s * step(sm[..., 0] - sm[..., 2], -6, 4) * np.interp(f, [35, 37], [0, 1]); im = mix(im, (L * .66)[..., None] * np.float32([.64, 1.06, 1.32]), s * .92)
    return im

# ---- shot 2: the bare hand
hand_at = [None]
def hand(im, f):
    r, g, b = im[..., 0], im[..., 1], im[..., 2]; box = np.zeros((H, W), bool); box[238:312, 838:988] = True
    seed = box & (r - g > 13) & (r - b > 7) & (r > 34)
    if seed.sum() < 20: return im
    ys, xs = np.nonzero(seed); near = step(np.hypot((X - np.median(xs)) / 30, (Y - np.median(ys)) / 30), 1.25, .85)
    sm = cv2.GaussianBlur(im, (0, 0), 1.2); w = near * step(sm[..., 0] - sm[..., 1], -4, 3); w = cv2.GaussianBlur(cv2.dilate(w, np.ones((3, 3))), (0, 0), .8)
    L = lum(im); return mix(im, (3 + .35 * L)[..., None] * np.float32([.74, 1.03, 1.26]), w)

# ---- shot 3: the porch behind his hand, and the hole at the blurred man's mouth
MOUTH = {121: (204, 391, 19), 129: (207, 392, 20), 141: (203, 397, 20), 153: (200, 401, 20), 165: (195, 404, 21), 181: (190, 409, 21), 197: (184, 410, 21), 216: (182, 414, 22)}
def mouth(im, f):
    cx, cy, rad = keyed(MOUTH, f); return fill(im, cx, cy, rad + 1, below=True)
def glow(im, f):
    L = lum(im); sm = cv2.bilateralFilter(im, 9, 24, 5); rb = sm[..., 0] - sm[..., 2]
    area = step(Y, 296, 316) * (step(X, 772, 790) if f > 130 else step(X, 764, 774))
    skin = step(X, 838, 826) * step(Y, 372, 360) * float(f > 130)
    w = area * (1 - skin); wall = step(X, 1070, 1120)
    # by the doors and the lamp the light goes out; on the wall beside them only its warmth does
    out = w * (1 - wall) * np.maximum(step(rb, 1, 13), step(X, 860, 845) * step(L, 60, 110)); soft = w * wall * step(rb, 2, 24)
    d = np.where(L < 12, L, 12 + 16 * (1 - np.exp(-np.maximum(L - 12, 0) / 42)))
    im = mix(im, d[..., None] * np.float32([.84, 1.02, 1.12]), out); return mix(im, np.minimum(L * .72, 34 + L * .2)[..., None] * np.float32([.90, 1.02, 1.05]), soft)

def mend(im, f):
    if f < 56: return porch(paint(im, f), f)
    if f < 121: return hand(im, f)
    return mouth(glow(im, f), f)

if __name__ == '__main__':
    take, out = sys.argv[1], sys.argv[2]; folder = sys.argv[3] if len(sys.argv) > 3 else None
    raw = subprocess.run(['ffmpeg', '-nostdin', '-v', 'error', '-i', take, '-f', 'rawvideo', '-pix_fmt', 'rgb24', '-'], capture_output=True, check=True).stdout
    fr = np.frombuffer(raw, np.uint8).reshape(-1, H, W, 3); unlit(np.median(fr[47:55], 0).astype(np.float32))
    if folder: os.makedirs(folder, exist_ok=True)
    enc = subprocess.Popen(['ffmpeg', '-nostdin', '-v', 'error', '-y', '-f', 'rawvideo', '-pix_fmt', 'rgb24', '-s', f'{W}x{H}', '-r', '24', '-i', 'pipe:0', '-i', take, '-map', '0:v', '-map', '1:a', '-c:v', 'libx264', '-preset', 'medium', '-crf', '11', '-pix_fmt', 'yuv420p', '-color_primaries', 'bt709', '-color_trc', 'bt709', '-colorspace', 'bt709', '-c:a', 'copy', out], stdin=subprocess.PIPE)
    for f in range(len(fr)):
        im = np.clip(mend(fr[f].astype(np.float32), f) + .5, 0, 255).astype(np.uint8); enc.stdin.write(im.tobytes())
        if folder: cv2.imwrite(f'{folder}/{f:03d}.png', im[:, :, ::-1])
    enc.stdin.close(); print(len(fr), 'frames', 'ok' if enc.wait() == 0 else 'the encoder failed')
