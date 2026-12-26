#!/usr/bin/env python3
"""Scene 10, the prints on Jack's desk, put right in the takes with no credits (26 Dec 2026).

- Mara's passport photo (public/film/img/props/mara-passport-photo.jpg) in every shot that shows the desk. The user:
  "should have passport photo there too - cos he wouldn't recognise her". It lies to the right of the photo-booth
  sheet, above the red clip, and stays on the desk when Vera gathers the rest: she leaves it with Jack.
- Take B1 only: the booth pictures are one upright sheet of six in the shots before and after, and the take drew a
  slanting row of five. The film's own sheet (nw_b251) goes in its place, and his hand stays in front.

    python office-desk-prints.py b1   <take B1> <out> <nw_b251's clip>    frames 0-58 and 121-172 (he lifts the photograph)
    python office-desk-prints.py b251 <clip>    <out>                     frames 0-48 (the overhead)
    python office-desk-prints.py b2   <take B2> <out>                     frames 325-384 (she gathers them)
    python office-desk-prints.py c    <take C>  <out>                     frames 469-600 (the wide shot)
    python office-desk-prints.py a    <take A>  <out>                     frames 532-576 (she lays them down)
    any of them: --view <folder> for pictures to check, --crf N (8)

How: the frames are lined up on one of them (ECC, better than 0.1 px); the print is drawn in the light the white
borders beside it have, soft like the shot, with a thin shadow, and moves with the desk; a shadow passing over the wood
passes over the print. It works on the video's own Y, U and V planes, so nothing outside the prints changes.
Needs numpy and opencv.
"""
import os, subprocess, sys
import numpy as np, cv2

REPO = os.path.abspath(os.path.join(os.path.dirname(os.path.abspath(__file__)), "../../.."))
FPS = 24

# ---- video planes
def size(path):
    o = subprocess.run(["ffprobe", "-v", "error", "-select_streams", "v", "-show_entries", "stream=width,height", "-of", "csv=p=0", path], stdout=subprocess.PIPE, check=True).stdout.decode().strip().split(",")
    return int(o[0]), int(o[1])
def read(path):
    w, h = size(path); raw = subprocess.run(["ffmpeg", "-nostdin", "-v", "error", "-i", path, "-an", "-pix_fmt", "yuv420p", "-f", "rawvideo", "-"], stdout=subprocess.PIPE, check=True).stdout
    n = w * h * 3 // 2; return w, h, [np.frombuffer(raw, np.uint8, n, k * n) for k in range(len(raw) // n)]
def planes(f, w, h): return f[:w * h].reshape(h, w), f[w * h:w * h * 5 // 4].reshape(h // 2, w // 2), f[w * h * 5 // 4:].reshape(h // 2, w // 2)
def full(f, w, h):
    y, u, v = planes(f, w, h); up = lambda p: cv2.resize(p.astype(np.float32), (w, h), interpolation=cv2.INTER_LINEAR)
    return np.dstack([y.astype(np.float32), up(u), up(v)])
def put(f, w, h, G, touched):
    """the frame with G where touched, as new planes"""
    y, u, v = (p.copy() for p in planes(f, w, h)); y[touched] = np.clip(np.round(G[..., 0][touched]), 0, 255)
    half = lambda x: cv2.resize(x, (w // 2, h // 2), interpolation=cv2.INTER_AREA); th = half(touched.astype(np.float32)) > 0
    u[th] = np.clip(np.round(half(G[..., 1])[th]), 0, 255); v[th] = np.clip(np.round(half(G[..., 2])[th]), 0, 255)
    return np.concatenate([y.ravel(), u.ravel(), v.ravel()])
def write(path, src, w, h, frames, crf):
    e = subprocess.Popen(["ffmpeg", "-nostdin", "-v", "error", "-y", "-f", "rawvideo", "-pix_fmt", "yuv420p", "-s", f"{w}x{h}", "-r", str(FPS), "-i", "-", "-i", src, "-map", "0:v", "-map", "1:a?", "-c:a", "copy",
                          "-c:v", "libx264", "-preset", "slow", "-crf", str(crf), "-pix_fmt", "yuv420p", "-color_range", "tv", "-color_primaries", "bt709", "-color_trc", "bt709", "-colorspace", "bt709", *KEYS, "-movflags", "+faststart", path], stdin=subprocess.PIPE)
    for f in frames: e.stdin.write(f.tobytes())
    e.stdin.close(); assert e.wait() == 0; print(path, len(frames), "frames")
KEYS = []
def picture(im):
    return cv2.cvtColor(np.clip(im, 0, 255).astype(np.uint8), cv2.COLOR_YUV2BGR)
def show(name, im, box, zoom, gain=1.45):
    x0, y0, x1, y1 = box; v = im[y0:y1, x0:x1].copy(); v[..., 0] = np.clip((v[..., 0] - 16) * gain + 16, 0, 255)
    if VIEW: cv2.imwrite(f"{VIEW}/{name}.png", cv2.resize(picture(v), None, fx=zoom, fy=zoom, interpolation=cv2.INTER_CUBIC))

# ---- lining up
CRIT = (cv2.TERM_CRITERIA_EPS | cv2.TERM_CRITERIA_COUNT, 200, 1e-7)
def follow(fr, w, h, ref, runs, box, kind=cv2.MOTION_AFFINE, s=1.0, detail=False, least=.97):
    """the move that carries frame ref onto every frame of runs, measured in box (x0, y0, x1, y1) or a mask; detail: ignore light and shadow"""
    def soft(n):
        g = cv2.GaussianBlur(planes(fr[n], w, h)[0].astype(np.float32), (0, 0), s)
        if not detail: return g
        b = cv2.GaussianBlur(g, (0, 0), 6); return (g - b) / (b + 8) * 40
    if isinstance(box, np.ndarray): m = box
    else: m = np.zeros((h, w), np.uint8); m[box[1]:box[3], box[0]:box[2]] = 255
    r = soft(ref); out = {}
    for run in runs:
        T = out[min(out, key=lambda k: abs(k - run[0]))].copy() if out else np.eye(3 if kind == cv2.MOTION_HOMOGRAPHY else 2, 3, dtype=np.float32)
        for n in run:
            cc, T = cv2.findTransformECC(r, soft(n), T, kind, CRIT, m, 1); out[n] = T.copy(); assert cc > least, (n, cc)
    return out

# ---- the passport photo
def passport():
    im = cv2.imread(REPO + "/public/film/img/props/mara-passport-photo.jpg").astype(np.float32); h, w = im.shape[:2]
    b = np.zeros((h, w), bool); b[4:16, 6:-6] = b[-20:-6, 6:-6] = b[6:-6, 3:14] = b[6:-6, -18:-5] = True
    im *= 238 / np.array([np.median(im[..., i][b]) for i in range(3)]); r = np.clip(im, 0, 255) / 255        # its border is white paper again
    L = (.2126 * r[..., 2] + .7152 * r[..., 1] + .0722 * r[..., 0])[..., None]                               # and her hair loses the green cast
    r = r + np.clip(1 - L, 0, 1) ** 1.3 * np.float32([-.030, -.018, .042]) + np.clip(1 - abs(L - .5) / .5, 0, 1) * np.float32([-.035, -.012, .030])
    r = np.clip(r, 0, 1).astype(np.float32); B, G, R = r[..., 0], r[..., 1], r[..., 2]; Y = .2126 * R + .7152 * G + .0722 * B
    return np.dstack([16 + 219 * Y, 128 + 224 * (B - Y) / 1.8556, 128 + 224 * (R - Y) / 1.5748]).astype(np.float32)
PASS = (436, 524); PWHITE = 219.0                                                 # its size in pixels; its border's Y
def quad(centre, width, tilt):
    a = np.radians(tilt); c, s = np.cos(a), np.sin(a); hw, hh = width / 2, width / 2 * PASS[1] / PASS[0]
    return np.float32([[centre[0] + c * x - s * y, centre[1] + s * x + c * y] for x, y in ((-hw, -hh), (hw, -hh), (hw, hh), (-hw, hh))])
def lay(w, h, q, white, tint, soft, black=26.0, chroma=.95, k=4, ink=None):
    """the print in the picture: its Y, U, V and how much of each pixel it covers. white: the Y of white paper there (a number or a field)"""
    ink = passport() if ink is None else ink; ih, iw = ink.shape[:2]
    M = cv2.getPerspectiveTransform(np.float32([[0, 0], [iw, 0], [iw, ih], [0, ih]]), q * k)
    side = np.sqrt(abs(cv2.contourArea(q)) * k * k / (iw * ih)); src = cv2.GaussianBlur(ink, (0, 0), max(.3, .5 / side)) if side < 1 else ink
    big = cv2.warpPerspective(src, M, (w * k, h * k), flags=cv2.INTER_LINEAR, borderMode=cv2.BORDER_REPLICATE)
    m = np.zeros((h * k, w * k), np.uint8); cv2.fillConvexPoly(m, np.round(q * k * 16).astype(np.int32), 255, cv2.LINE_AA, 4)
    sm = lambda x: cv2.GaussianBlur(cv2.resize(x, (w, h), interpolation=cv2.INTER_AREA), (0, 0), soft)
    a = sm(m.astype(np.float32) / 255); p = sm(big); g = (white - black) / (PWHITE - 20)
    Y = black + (p[..., 0] - 20) * g; f = np.clip((Y - 16) / (white - 16), 0, 1.2)
    return np.dstack([Y, 128 + (p[..., 1] - 128) * g * chroma + tint[0] * f, 128 + (p[..., 2] - 128) * g * chroma + tint[1] * f]).astype(np.float32), a
def shadow(a, dx, dy, s, k): return cv2.GaussianBlur(cv2.warpAffine(a, np.float32([[1, 0, dx], [0, 1, dy]]), a.shape[::-1]), (0, 0), s) * k
def darken(im, sh): o = im.copy(); o[..., 0] = 16 + (im[..., 0] - 16) * (1 - sh); return o
def field(w, h, at, value, sx, sy):
    """white paper that dims away from the lamp: value at a point, and the share kept over 100 px to the right and down"""
    yy, xx = np.mgrid[0:h, 0:w].astype(np.float32); return 16 + (value - 16) * sx ** ((xx - at[0]) / 100) * sy ** ((yy - at[1]) / 100)

def on_wood(fr, w, h, T, P, A, sh, plate=None, noise=None):
    """print P (cover A, shadow sh) onto every frame of T, moved with it; plate: the bare wood, for shadows that pass over"""
    out = dict()
    for n, M in T.items():
        F = full(fr[n], w, h); mv = lambda im: cv2.warpAffine(im, M, (w, h), flags=cv2.INTER_CUBIC, borderMode=cv2.BORDER_REPLICATE)
        p, a, s = mv(P), np.clip(mv(A), 0, 1), np.clip(mv(sh), 0, 1)
        if plate is not None:
            g = lambda x: cv2.GaussianBlur(x, (0, 0), 5); L = np.clip((g(F[..., 0] - 16) + .5) / (g(mv(plate)[..., 0] - 16) + .5), .3, 1.3); p = p.copy(); p[..., 0] = 16 + (p[..., 0] - 16) * L; p[..., 1:] = 128 + (p[..., 1:] - 128) * L[..., None]
        G = darken(F, s * (1 - a)); G = G * (1 - a[..., None]) + p * a[..., None]; t = (a > .004) | (s > .01); out[n] = (put(fr[n], w, h, G, t), G)
    return out

# ---- wood grown over a hole
def inpaint(img, target, source_ok, r=6):
    """Criminisi's exemplar inpainting: the most certain edge patch first, copied from the best matching wood"""
    img = img.copy(); conf = (~target).astype(np.float32); todo = target.copy(); k = 2 * r + 1
    ok = cv2.erode(source_ok.astype(np.uint8), np.ones((k, k), np.uint8)).astype(bool)[r:-r, r:-r]; wts = np.float32([1, 2, 2]); base = img * wts
    while todo.any():
        ys, xs = np.nonzero(todo & (cv2.erode(todo.astype(np.uint8), np.ones((3, 3), np.uint8)) == 0)); cc = cv2.boxFilter(conf * (~todo), -1, (k, k))
        g = cv2.GaussianBlur(base[..., 0], (0, 0), 1); gx = cv2.Sobel(g, cv2.CV_32F, 1, 0); gy = cv2.Sobel(g, cv2.CV_32F, 0, 1)
        near = cv2.dilate(np.hypot(gx, gy) * (~cv2.dilate(todo.astype(np.uint8), np.ones((3, 3), np.uint8)).astype(bool)), np.ones((5, 5), np.uint8))
        j = int(np.argmax(cc[ys, xs] * (near[ys, xs] + 3))); y, x = ys[j], xs[j]; at = (slice(y - r, y + r + 1), slice(x - r, x + r + 1)); fill = todo[at].copy()
        d = cv2.matchTemplate(base, base[at], cv2.TM_SQDIFF, mask=np.dstack([(~fill).astype(np.float32)] * 3)); d[~ok] = np.inf
        sy, sx = np.unravel_index(int(np.argmin(d)), d.shape); img[at][fill] = img[sy:sy + k, sx:sx + k][fill]; conf[at][fill] = cc[y, x]; base[at] = img[at] * wts; todo[at] = False
    return img

# ---- one shot each
ROW = np.float32([[820, 238], [1097.5, 360], [1069, 440.5], [784, 316]])          # take B1's row of booth pictures, in frame 165
SHEET = np.float32([[38, 57], [320, 88], [305, 471], [8, 440]]) + np.float32([1180, 260])  # the sheet of six in nw_b251's clip, 1920x1080
def b1(take, out, donor):
    w, h, fr = read(take); runs = [range(165, 173), range(165, 120, -1), range(58, -1, -1)]; T = follow(fr, w, h, 165, runs, (880, 215, 1130, 430), least=.99)
    def poly(pts, grow=0):
        m = np.zeros((h, w), np.uint8); cv2.fillConvexPoly(m, np.round(np.float32(pts) * 16).astype(np.int32), 255, cv2.LINE_AA, 4); m = (m > 127).astype(np.uint8)
        return (cv2.dilate(m, cv2.getStructuringElement(cv2.MORPH_ELLIPSE, (2 * grow + 1,) * 2)) if grow else m).astype(bool)
    # the desk as it was, from the frames where his hand is far off; then the row out and wood in
    P = np.mean([cv2.warpAffine(full(fr[n], w, h), T[n], (w, h), flags=cv2.INTER_CUBIC | cv2.WARP_INVERSE_MAP) for n in range(156, 173)], axis=0).astype(np.float32)
    row = poly(ROW, 6); roi = (slice(182, 520), slice(742, 1180)); good = np.zeros((h, w), bool); good[roi] = True
    for pts, grow in ((ROW, 6), ([[980, 170], [1180, 170], [1180, 300], [1140, 305], [980, 245]], 4), ([[880, 470], [960, 424], [982, 440], [985, 505], [885, 505]], 3),
                      ([[700, 390], [830, 385], [880, 470], [880, 540], [700, 540]], 3), ([[700, 300], [752, 300], [752, 420], [700, 420]], 2)): good &= ~poly(pts, grow)    # telephone, clip, hand, photograph
    g_ = good.astype(np.float32); bl = lambda x, s: cv2.GaussianBlur(x, (0, 0), s); light = np.dstack([bl(P[..., c] * g_, 28) for c in range(3)]) / np.maximum(bl(g_, 28), 1e-3)[..., None]
    flat = np.dstack([P[..., 0] / light[..., 0] * 40, P[..., 1:] - light[..., 1:]]); flat[roi] = inpaint(flat[roi], row[roi], good[roi])
    wood = np.dstack([flat[..., 0] / 40 * light[..., 0], flat[..., 1:] + light[..., 1:]]); a = bl(cv2.erode(row.astype(np.uint8), np.ones((3, 3), np.uint8)).astype(np.float32), 1.0)[..., None]; C = P * (1 - a) + wood * a
    # the sheet of six on, in the light the row had, and the passport photo beside it
    dw, dh, dn = read(donor); d = full(dn[3], dw, dh); c = SHEET.mean(axis=0); to = (SHEET - c) * .377 + np.float32([934, 336]); k = 4; M = cv2.getPerspectiveTransform(SHEET, to * k)
    big = cv2.warpPerspective(bl(d, .7), M, (w * k, h * k), flags=cv2.INTER_CUBIC, borderMode=cv2.BORDER_REPLICATE); m = np.zeros((h * k, w * k), np.uint8)
    cv2.fillConvexPoly(m, np.round(cv2.perspectiveTransform((c + (SHEET - c) * .985)[None], M)[0] * 16).astype(np.int32), 255, cv2.LINE_AA, 4)
    sheet = cv2.resize(big, (w, h), interpolation=cv2.INTER_AREA); al = cv2.resize(m, (w, h), interpolation=cv2.INTER_AREA).astype(np.float32) / 255; on = al > .99; was = poly(ROW)
    top = lambda im, mm: np.percentile(im[..., 0][mm], 97); low = lambda im, mm: np.percentile(im[..., 0][mm], 3); med = lambda im, mm: np.array([np.median(im[..., i][mm]) for i in (1, 2)])
    s = sheet.copy(); s[..., 0] = (sheet[..., 0] - low(sheet, on)) * ((top(P, was) * .96 - low(P, was)) / (top(sheet, on) - low(sheet, on))) + low(P, was); s[..., 1:] = 128 + (sheet[..., 1:] - 128) * .5 + (med(P, was) - 128) * .5
    sh = shadow(al, 1, 2, 1.8, .45); C = darken(C, sh * (1 - al)); C = C * (1 - al[..., None]) + s * al[..., None]
    pp, pa = lay(w, h, quad((1052, 353), 53, -7), field(w, h, (1052, 353), 128, .93, .985), (-1.5, -.5), .6); ps = shadow(pa, 1.2, 2, 1.6, .5); C = darken(C, ps * (1 - pa)); C = C * (1 - pa[..., None]) + pp * pa[..., None]
    change = bl(cv2.dilate((row | (al > 0) | (sh > .02) | (pa > .003) | (ps > .02)).astype(np.uint8), np.ones((5, 5), np.uint8)).astype(np.float32), 1.2); r = {}
    for n, Mt in T.items():
        F = full(fr[n], w, h); mv = lambda im: cv2.warpAffine(im, Mt, (w, h), flags=cv2.INTER_CUBIC, borderMode=cv2.BORDER_REPLICATE); B, Cn, Mn = mv(P), mv(C), np.clip(mv(change), 0, 1)
        # his hand: redder than paper and wood; over the old row also whatever is not the row (the finger's dark side), if it has some skin in it
        box = (slice(230, 470), slice(742, 900)); red = bl(F[..., 2] - F[..., 1] - B[..., 2] + B[..., 1], .8); seed = np.zeros((h, w), np.uint8); seed[box] = red[box] > 12
        seed = cv2.morphologyEx(seed, cv2.MORPH_OPEN, np.ones((3, 3), np.uint8)); far = cv2.dilate(seed, np.ones((61, 61), np.uint8)) == 0; g7 = lambda x: bl(x, 7.)
        f0 = far.astype(np.float32); s0 = np.clip((g7((F[..., 0] - 16) * f0) + .5) / (g7((B[..., 0] - 16) * f0) + .5), .5, 1.25)
        off = np.abs(bl(F[..., 0] - ((B[..., 0] - 16) * s0 + 16), .7)); skin = bl(F[..., 2] - F[..., 1], .8); inrow = mv(row.astype(np.float32)) > .5
        more = np.zeros((h, w), np.uint8); more[box] = ((off > 14) & (skin > 4) & inrow)[box]; every = cv2.morphologyEx(seed | more, cv2.MORPH_CLOSE, cv2.getStructuringElement(cv2.MORPH_ELLIPSE, (9, 9)))
        nl, lab, st, _ = cv2.connectedComponentsWithStats(every); hand = np.zeros((h, w), np.uint8)
        for q in range(1, nl):
            if st[q, cv2.CC_STAT_AREA] > 60 and (st[q, 0] <= 743 or st[q, 1] + st[q, 3] >= 468) and seed[lab == q].any(): hand[lab == q] = 1
        ha = np.zeros((h, w), np.float32)
        if hand.any():
            ins = cv2.erode(hand, np.ones((5, 5), np.uint8)); band = (cv2.dilate(hand, np.ones((7, 7), np.uint8)) > 0) & (ins == 0); wi = ins.astype(np.float32)
            hc = np.dstack([bl(F[..., c_] * wi, 3) for c_ in range(3)]) / np.maximum(bl(wi, 3), 1e-4)[..., None]; q = np.float32([1, 3, 3]); e = (hc - B) * q
            ha = np.clip(((F - B) * q * e).sum(2) / np.maximum((e * e).sum(2), 1), 0, 1) * band; ha[ins > 0] = 1; ha = bl(ha, .5)
        free = (1 - cv2.dilate((ha > .02).astype(np.uint8), np.ones((3, 3), np.uint8))).astype(np.float32) * (B[..., 0] > 24)
        Sg = np.clip((g7((F[..., 0] - 16) * free) + .5) / (g7((B[..., 0] - 16) * free) + .5), .5, 1.25)[..., None]; lit = lambda im: np.concatenate([(im[..., :1] - 16) * Sg + 16, im[..., 1:]], axis=2)
        # away from the hand the new desk with the frame's own noise; along the hand only what is behind it changes, and never past the frame and the new desk
        res = (F - lit(B))[470:560, 1060:1180]; res = np.tile(np.concatenate([res, res[:, ::-1]], 1), (9, 6, 1))[:h, :w]; near = bl((cv2.dilate((ha > .01).astype(np.uint8), np.ones((7, 7), np.uint8)) > 0).astype(np.float32), 1.0)[..., None]
        new = lit(Cn); edge = np.clip(F + (1 - ha[..., None]) * (new - lit(B)), np.minimum(F, new) - 2, np.maximum(F, new) + 2); G = F + Mn[..., None] * (edge * near + (new + res) * (1 - near) - F); r[n] = (put(fr[n], w, h, G, Mn > .002), G)
    for n in (4, 12, 16, 20, 26, 32, 38, 44, 50, 57, 121, 127, 150): show(f"b1-{n:03d}", r[n][1], (740, 200, 1180, 480), 2.5, 1.5); show(f"b1f-{n:03d}", r[n][1], (752, 270, 862, 380), 6, 1.5)
    write(out, take, w, h, [r[n][0] if n in r else f for n, f in enumerate(fr)], CRF)

def b251(clip, out, *_):
    w, h, fr = read(clip); T = follow(fr, w, h, 0, [range(0, 49)], (560, 250, 1840, 900), s=1.5)
    q = quad((1696, 583), 141, -7); W = field(w, h, (1696, 583), 132, .93, .985)
    P, A = lay(w, h, q, W, (-2.8, 1.8), .95); r = on_wood(fr, w, h, T, P, A, shadow(A, 2.5, 3.5, 2.6, .5))
    for n in (0, 24, 48): show(f"b251-{n:03d}", r[n][1], (1100, 250, 1900, 960), 1.5)
    write(out, clip, w, h, [r[n][0] if n in r else f for n, f in enumerate(fr)], CRF)

def b2(take, out, *_):
    w, h, fr = read(take); a, b = 325, 385; T = follow(fr, w, h, 383, [range(383, a - 1, -1), range(384, b)], (1040, 540, 1270, 712), cv2.MOTION_TRANSLATION, 1.0, True, .6)
    print("drift", np.ptp([M[:, 2] for M in T.values()], axis=0)); plate = np.mean([full(fr[n], w, h) for n in range(379, 385)], axis=0).astype(np.float32)
    q = quad((1120, 470), 106, -7); W = field(w, h, (1120, 470), 146, .9, .98)
    P, A = lay(w, h, q, W, (-2.8, 1.8), .62); r = on_wood(fr, w, h, T, P, A, shadow(A, 1.6, 2.4, 1.8, .5), plate)
    for n in (326, 340, 352, 360, 366, 372, 380): show(f"b2-{n:03d}", r[n][1], (640, 200, 1280, 720), 1.5)
    write(out, take, w, h, [r[n][0] if n in r else f for n, f in enumerate(fr)], CRF)

def c(take, out, *_):
    w, h, fr = read(take); a, b = 469, len(fr); T = follow(fr, w, h, 560, [range(560, a - 1, -1), range(561, b)], (640, 520, 900, 636), cv2.MOTION_TRANSLATION, 1.0, True, .5)
    print("drift", np.ptp([M[:, 2] for M in T.values()], axis=0))
    # the desk top in this shot: its corners by the door, the window, Jack and the camera (800 x 1500 mm)
    D = np.float32([[402, 599], [645, 479], [945, 494], [908, 645]]); M = cv2.getPerspectiveTransform(np.float32([[0, 0], [0, 1500], [800, 1500], [800, 0]]), D)
    u, v = cv2.perspectiveTransform(np.float32([[PLACE_C]]), np.linalg.inv(M))[0, 0]; print("on the desk, mm from the door side and the near end:", round(float(u)), round(float(v)))
    t = np.radians(-9); q = np.float32([[u + x * np.sin(t) + y * np.cos(t), v + x * np.cos(t) - y * np.sin(t)] for x, y in ((-22.5, -27), (22.5, -27), (22.5, 27), (-22.5, 27))])
    q = cv2.perspectiveTransform(q[None], M)[0]; print("print corners", q.round(1).tolist())
    P, A = lay(w, h, q, 148., (-4, 4), .6, k=8); r = on_wood(fr, w, h, T, P, A, shadow(A, 1.0, .6, .9, .45))
    for n in (470, 600): show(f"c-{n:03d}", r[n][1], (600, 440, 960, 660), 4)
    write(out, take, w, h, [r[n][0] if n in r else f for n, f in enumerate(fr)], CRF)
PLACE_C = (786, 537)

FAMILY = np.float32([[457, 472], [898, 373], [1091, 562], [610, 678]])             # the family photo's corners in frame 560 of take A
def a(take, out, *_):
    w, h, fr = read(take); ref, b = 560, len(fr)
    T = follow(fr, w, h, ref, [range(ref, 531, -1), range(ref + 1, b)], (880, 180, 1270, 420), cv2.MOTION_TRANSLATION, 1.0, True, .5); print("drift", np.ptp([M[:, 2] for M in T.values()], axis=0))
    top = np.zeros((h, w), np.uint8); cv2.fillConvexPoly(top, np.round(cv2.perspectiveTransform(np.float32([[[.05, .04], [.95, .04], [.95, .62], [.05, .62]]]), cv2.getPerspectiveTransform(np.float32([[0, 0], [1, 0], [1, 1], [0, 1]]), FAMILY))[0]).astype(np.int32), 255)
    K = follow(fr, w, h, ref, [range(ref, 533, -1), range(ref + 1, b)], top, cv2.MOTION_HOMOGRAPHY, 1.5, False, .8)
    lies = {n: cv2.perspectiveTransform(FAMILY[None], M)[0] for n, M in K.items()}; lies[533] = lies[532] = np.float32([[430, 319], [840, 394], [985, 550], [515, 442]])  # it slides in, too blurred to follow: traced by eye
    g = full(fr[ref], w, h); print("paper around it:", {k: g[y, x].round().tolist() for k, (x, y) in {"envelope": (800, 338), "envelope left": (740, 320), "family border": (840, 388), "sheet border": (700, 330)}.items()})
    # the plane of the desk, from the family photo lying on it (178 mm wide)
    M = cv2.getPerspectiveTransform(np.float32([[0, 0], [178, 0], [178, 119], [0, 119]]), FAMILY)
    t = np.radians(6); q = np.float32([[PLACE_A[0] + x * np.cos(t) - y * np.sin(t), PLACE_A[1] + x * np.sin(t) + y * np.cos(t)] for x, y in ((-22.5, -27), (22.5, -27), (22.5, 27), (-22.5, 27))])
    q = cv2.perspectiveTransform(q[None], M)[0]; print("print corners", q.round(1).tolist())
    W = field(w, h, (776, 350), WHITE_A, .96, 1.02); P, A = lay(w, h, q, W, (-6.5, 5.5), .7); sh = shadow(A, 2, .5, 1.6, .42); r = {}
    for n in range(532, b):
        F = full(fr[n], w, h); mv = lambda im: cv2.warpAffine(im, T[n], (w, h), flags=cv2.INTER_CUBIC, borderMode=cv2.BORDER_REPLICATE)
        k = 4; m = np.zeros((h * k, w * k), np.uint8); cv2.fillConvexPoly(m, np.round(lies[n] * k * 16).astype(np.int32), 255, cv2.LINE_AA, 4)
        blur = {532: 5., 533: 1.8, 534: 1.2, 535: 1.0}.get(n, .7); over = cv2.GaussianBlur(cv2.resize(m, (w, h), interpolation=cv2.INTER_AREA).astype(np.float32) / 255, (0, 0), blur)
        p, a_, s = mv(P), np.clip(mv(A), 0, 1), np.clip(mv(sh), 0, 1)
        if n < 535: g = lambda im: cv2.GaussianBlur(im, (0, 0), {532: 4.5, 533: 1.7, 534: .8}[n]); f_ = .7 if n == 532 else 1; p, a_, s = g(p), g(a_) * f_, g(s) * f_
        near = shadow(over, 0, -1.5, 2.2, .45); p = darken(p, near)
        a_ = a_ * (1 - over); s = s * (1 - over) * (1 - a_); G = darken(F, s); G = G * (1 - a_[..., None]) + p * a_[..., None]; t_ = (a_ > .004) | (s > .01); r[n] = (put(fr[n], w, h, G, t_), G)
    for n in (532, 533, 534, 535, 536, 537, 538, 539, 540, 545, 552, 561): show(f"a-{n:03d}", r[n][1], (560, 210, 1080, 510), 2, 1.25)
    write(out, take, w, h, [r[n][0] if n in r else f for n, f in enumerate(fr)], CRF)
PLACE_A = (140, -21); WHITE_A = 168.

if __name__ == "__main__":
    arg = lambda k, d=None: sys.argv[sys.argv.index(k) + 1] if k in sys.argv else d
    VIEW, CRF = arg("--view"), int(arg("--crf", 8)); KEYS = ["-force_key_frames", arg("--keys")] if arg("--keys") else []
    if VIEW: os.makedirs(VIEW, exist_ok=True)
    {"b1": b1, "b251": b251, "b2": b2, "c": c, "a": a}[sys.argv[1]](*[x for x in sys.argv[2:] if x.endswith(".mp4")])
