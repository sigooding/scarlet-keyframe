#!/usr/bin/env python3
"""Two mends in the raw take of the fight in the dark lobby (take 5a), without credits.

  python -I raid-fight-fixes.py <raw take.mp4> <out.mp4> <selfie_multiclass.tflite> [--stills DIR]

1. The corridor goes dark with the switch. In the take only the lamp by the switch went out at frame 75:
   the hanging lamp, the table lamp and the kitchen behind Jack stayed lit. Everything bright in the corridor
   is brought down to the level of the night window, over four frames; Jack is kept by a person matte.
2. Jack's wristwatch (frames 219 to 230). He wears none anywhere else. While his arm is round the man's neck
   the wrist is painted back between the hand and the cuff, from the skin of his own hand, darker towards the
   cuff; where his fist turns, the watch in the cuff's opening gets the colour of the wrist's shadow beside it.

Needs mediapipe and opencv (a venv); the model is Google's selfie_multiclass_256x256.
"""
import os, subprocess, sys
import cv2, numpy as np
import mediapipe as mp
from mediapipe.tasks.python import vision, BaseOptions

W, H, FPS = 1280, 720, 24

# ---- 1. the corridor ---------------------------------------------------------------------------------------
CORRIDOR = [(478, 40), (600, 0), (952, 0), (952, 640), (960, 720), (478, 720)]
DARK = {75: .50, 76: .80, 77: .93, 78: .98}          # how far the lamps have died; 1 from frame 79 to 99
SHIFT = {80: 0, 85: -.6, 90: -2.4, 95: -5.9, 99: -9.9}   # the camera tips down a little with him


def person(seg, im):
    """1 where the model sees a person: the mean of eight looks (two crops, two brightnesses, both ways round),
    because one look loses his chin and shirt while he drops"""
    total = np.zeros((H, W), np.float32); seen = np.zeros((H, W), np.float32)
    for x0, x1 in ((180, 1000), (300, 900)):
        for gamma in (.5, .38):
            part = np.clip((im[:, x0:x1] / 255.0) ** gamma * 275, 0, 255).astype(np.uint8)
            for flip in (False, True):
                g = part[:, ::-1] if flip else part
                r = seg.segment(mp.Image(image_format=mp.ImageFormat.SRGB, data=cv2.cvtColor(np.ascontiguousarray(g), cv2.COLOR_BGR2RGB)))
                m = 1 - np.squeeze(r.confidence_masks[0].numpy_view()).astype(np.float32)
                total[:, x0:x1] += m[:, ::-1] if flip else m
                seen[:, x0:x1] += 1
    return total / np.maximum(seen, 1)


def ellipse(n):
    return cv2.getStructuringElement(cv2.MORPH_ELLIPSE, (n, n))


def matte(looks, f):
    """1 where Jack is, with a soft edge just inside his outline"""
    m = cv2.copyMakeBorder((looks[f] > .45).astype(np.uint8), 0, 60, 0, 0, cv2.BORDER_REPLICATE)
    m = cv2.morphologyEx(m, cv2.MORPH_CLOSE, ellipse(41))[:H]
    m = cv2.erode(m.astype(np.float32), ellipse(9))
    return cv2.GaussianBlur(m, (0, 0), 2.0)


def night(im):
    """the same picture with nothing brighter than the night window: 0..1 BGR in, 0..1 BGR out"""
    y = im @ np.array([.11, .59, .30], np.float32)
    a, cap, k = 9 / 255, 24 / 255, 40 / 255
    yy = np.where(y <= a, y, a + (cap - a) * (1 - np.exp(-(np.maximum(y, a) - a) / k)))
    w = (1 - yy / np.maximum(y, 1e-4))[..., None]                    # how much was taken away
    chroma = im / np.maximum(y, 1e-4)[..., None]
    cool = np.array([1.30, 1.02, .85], np.float32)                   # BGR: the blue of the rain outside
    return np.clip(yy[..., None] * (chroma * (1 - .75 * w) + cool * .75 * w), 0, 1)


def tip(f):
    return float(np.interp(f, list(SHIFT), list(SHIFT.values())))


def dark_corridor(looks, im, f):
    s, dy = DARK.get(f, 1.0), tip(f)
    area = np.zeros((H, W), np.float32)
    cv2.fillPoly(area, [np.array([(x, y + dy) for x, y in CORRIDOR]).round().astype(np.int32)], 1.0)
    area = cv2.GaussianBlur(area, (0, 0), 5) * (1 - matte(looks, f)) * s
    a = im.astype(np.float32) / 255
    return ((a * (1 - area[..., None]) + night(a) * area[..., None]) * 255)


# ---- 2. the watch ------------------------------------------------------------------------------------------
# frame: a line just inside the hand's edge (two ends), the cuff's lower edge, and the wrist between them
WRIST = {
    219: ((686, 316), (718, 352), [(698, 298), (708, 299), (738, 313), (760, 335)],
          [(686, 314), (697, 299), (708, 300), (738, 314), (757, 332), (748, 340), (736, 347), (720, 352), (704, 338)]),
    220: ((690, 343), (722, 381), [(703, 321), (740, 338), (771, 361)],
          [(690, 341), (703, 322), (722, 329), (745, 341), (768, 359), (758, 369), (745, 375), (725, 382), (708, 364)]),
    221: ((698, 360), (734, 402), [(710, 337), (745, 352), (778, 376)],
          [(698, 358), (710, 338), (730, 345), (752, 356), (774, 374), (766, 384), (752, 390), (737, 402), (718, 384)]),
    222: ((706, 370), (738, 405), [(718, 346), (752, 360), (784, 382)],
          [(706, 368), (718, 347), (738, 354), (760, 365), (780, 380), (772, 390), (758, 397), (741, 405), (724, 390)]),
    223: ((708, 364), (740, 401), [(721, 342), (755, 356), (783, 380)],
          [(708, 362), (721, 343), (741, 350), (762, 361), (779, 377), (770, 387), (756, 394), (741, 401), (726, 384)]),
    224: ((711, 350), (740, 386), [(724, 331), (755, 343), (782, 369)],
          [(711, 348), (724, 332), (744, 338), (763, 349), (778, 366), (768, 376), (754, 383), (741, 386), (727, 370)]),
    225: ((714, 324), (738, 358), [(727, 306), (748, 314), (765, 328), (778, 347)],
          [(714, 322), (727, 307), (746, 313), (763, 326), (775, 344), (766, 354), (753, 360), (740, 358), (728, 338)]),
}
# frame: the watch as seen in the cuff's opening, and a spot of the wrist's shadow beside it (or its colour, BGR)
SHADOW = {
    226: ([(722, 281), (732, 277), (746, 289), (757, 304), (753, 313), (743, 315), (733, 308), (725, 296)], (50, 42, 52)),
    227: ([(707, 260), (720, 258), (731, 267), (739, 282), (734, 289), (723, 289), (712, 275)], (734, 293)),
    228: ([(702, 259), (712, 257), (723, 265), (730, 278), (722, 283), (713, 279), (705, 268)], (724, 288)),
    229: ([(699, 267), (709, 264), (719, 272), (726, 286), (718, 291), (709, 285), (702, 276)], (716, 294)),
    230: ([(696, 278), (706, 276), (715, 284), (720, 295), (710, 295), (702, 288)], (712, 300)),
}


def poly(feather, *pieces):
    m = np.zeros((H * 4, W * 4), np.uint8)
    for points in pieces:                                            # one mask for all, so no line shows between them
        cv2.fillPoly(m, [(np.array(points, np.float32) * 4).round().astype(np.int32)], 255)
    m = cv2.resize(m, (W, H), interpolation=cv2.INTER_AREA).astype(np.float32) / 255
    return cv2.GaussianBlur(m, (0, 0), feather)[..., None]


def no_watch(im, f, rng):
    a = im.astype(np.float32)
    if f in WRIST:
        (cx, cy), (dx, dy), cuff, piece = WRIST[f]
        d = np.array([dx - cx, dy - cy], np.float32); d /= np.linalg.norm(d)
        n = np.array([d[1], -d[0]], np.float32)                      # from the hand towards the cuff
        yy, xx = np.mgrid[0:H, 0:W].astype(np.float32)
        t = np.maximum((xx - cx) * n[0] + (yy - cy) * n[1] + 9, 0)   # how far past the fold, 9 px inside the hand
        soft = cv2.GaussianBlur(a, (0, 0), 1.2)
        skin = cv2.remap(soft, xx - n[0] * t * 2, yy - n[1] * t * 2, cv2.INTER_LINEAR)
        edge = np.full((H, W), 255, np.uint8)
        cv2.polylines(edge, [np.array(cuff, np.int32)], False, 0, 1)
        near = np.clip(cv2.distanceTransform(edge, cv2.DIST_L2, 5) / 20, 0, 1)
        near = (near * near * (3 - 2 * near))[..., None]             # 0 at the cuff, 1 from 20 px away
        shade = np.array([.36, .34, .46], np.float32) * (1 - near) + near * .94
        grain = cv2.GaussianBlur(rng.normal(0, 4, (H, W, 1)).astype(np.float32), (0, 0), .8)[..., None]
        c, d2 = np.array([cx, cy]), np.array([dx, dy])               # over the strap's dark line too, 6 px into the hand
        m = poly(1.2, piece, [c + n * 3, d2 + n * 3, d2 - n * 6, c - n * 6])
        return a * (1 - m) + (skin * shade + grain) * m
    if f in SHADOW:
        piece, spot = SHADOW[f]
        c = np.array(spot, np.float32)
        if len(spot) == 2:
            sx, sy = spot
            c = np.median(im[sy - 2:sy + 3, sx - 2:sx + 3].reshape(-1, 3), axis=0).astype(np.float32)
        m = poly(1.4, piece)
        grain = cv2.GaussianBlur(rng.normal(0, 3, (H, W, 1)).astype(np.float32), (0, 0), .8)[..., None]
        return a * (1 - m) + (c + grain) * m
    return a


def main():
    args = [x for x in sys.argv[1:] if not x.startswith('--')]
    raw, out, model = args[:3]
    stills = sys.argv[sys.argv.index('--stills') + 1] if '--stills' in sys.argv else None
    if stills:
        os.makedirs(stills, exist_ok=True)
    seg = vision.ImageSegmenter.create_from_options(vision.ImageSegmenterOptions(
        base_options=BaseOptions(model_asset_path=model), output_confidence_masks=True))
    rng = np.random.default_rng(5)
    cap = cv2.VideoCapture(raw)
    looks = {}
    for f in range(100):
        im = cap.read()[1]
        if f >= 74:
            looks[f] = person(seg, im)
    cap = cv2.VideoCapture(raw)
    enc = None if stills and out == '-' else subprocess.Popen(
        ['ffmpeg', '-nostdin', '-v', 'error', '-y', '-f', 'rawvideo', '-pix_fmt', 'bgr24', '-s', f'{W}x{H}', '-r', str(FPS), '-i', '-',
         '-i', raw, '-map', '0:v', '-map', '1:a?', '-c:a', 'copy', '-c:v', 'libx264', '-crf', '12', '-preset', 'medium',
         '-pix_fmt', 'yuv420p', '-movflags', '+faststart', out], stdin=subprocess.PIPE)
    f = 0
    while True:
        ok, im = cap.read()
        if not ok:
            break
        done = None
        if 75 <= f <= 99:
            done = dark_corridor(looks, im, f)
        elif f in WRIST or f in SHADOW:
            done = no_watch(im, f, rng)
        if done is not None:
            im = np.clip(done + rng.uniform(-.5, .5, done.shape), 0, 255).round().astype(np.uint8)
            if stills:
                cv2.imwrite(f'{stills}/{f:04d}.png', im)
        if enc:
            enc.stdin.write(im.tobytes())
        f += 1
    if enc:
        enc.stdin.close(); enc.wait()
    print(f, 'frames')


if __name__ == '__main__':
    main()
