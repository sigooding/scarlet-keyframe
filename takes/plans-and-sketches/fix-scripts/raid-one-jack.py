#!/usr/bin/env python3
"""Inn raid, take 4a, shot 3 (28 Dec 2026): HappyWan put two Jacks in front of Mrs. Noda, one at each side. The left one is
right (the shot before looks over her shoulder at him, on the left). This takes out the right one: behind him is the open
pantry door, which the take drew from our own picture of the pantry, so the door from the picture goes back in his place.

    raid-one-jack.py <take4a.mp4> <pantry-open.jpg> <out.mp4>

The picture is laid on the door by hand (its left edge and the shelves' spacing give the size and the place), follows the
camera's small drift (ECC on the wall, the shelf and the door's near edge, smoothed), takes the frame's own light from the
wood that shows in both, and joins it on plain wood, to the right of her sleeve, with a soft edge."""
import subprocess, sys
import cv2, numpy as np

src, pic, dst = sys.argv[1:4]
W, H, A, B = 1280, 720, 160, 213                                                                  # shot 3: frames 160 to 213
raw = subprocess.run(["ffmpeg", "-nostdin", "-v", "error", "-i", src, "-f", "rawvideo", "-pix_fmt", "bgr24", "-"], capture_output=True, check=True).stdout
F = np.frombuffer(raw, np.uint8).reshape(-1, H, W, 3).copy()

# the camera: every frame against the last one, on what never moves (the top shelf, the wall, the door's near edge)
still = np.zeros((H, W), np.uint8)
for q in ([(300, 0), (905, 0), (890, 330), (780, 330), (700, 260), (690, 48), (300, 48)], [(845, 330), (900, 330), (905, 520), (880, 520)]):
    cv2.fillPoly(still, [np.array(q)], 255)
flat = lambda f: (lambda g: g - cv2.GaussianBlur(g, (0, 0), 12))(cv2.GaussianBlur(cv2.cvtColor(f, cv2.COLOR_BGR2GRAY).astype(np.float32), (0, 0), 1.2))
last, w, found = flat(F[B]), np.eye(2, 3, dtype=np.float32), {}
for i in range(B, A - 1, -1):
    _, w = cv2.findTransformECC(last, flat(F[i]), w.copy(), cv2.MOTION_AFFINE, (cv2.TERM_CRITERIA_EPS | cv2.TERM_CRITERIA_COUNT, 60, 1e-5), still, 1)   # last frame's place -> frame i's place
    found[i] = w.copy()
t = np.arange(A, B + 1); p = np.array([found[i].ravel() for i in t]); u = (t - A) / (B - A)
smooth = np.stack([np.polyval(np.polyfit(u, p[:, k], 5), u) for k in range(6)], 1)
at = lambda m, x, y: (m[:, 0] * x + m[:, 1] * y + m[:, 2], m[:, 3] * x + m[:, 4] * y + m[:, 5])
print("camera: at the door's edge it moves %.1f, %.1f px over the shot; smoothing changes it by at most %.2f px" % (at(p, 860, 200)[0][0] - 860, at(p, 860, 200)[1][0] - 200, max(np.abs(np.subtract(at(p, x, y), at(smooth, x, y))).max() for x, y in ((860, 100), (1200, 300)))))

# the door from the picture, in the last frame's place
k = 1.306
P = cv2.imread(pic).astype(np.float32)
door = cv2.warpAffine(P, np.float32([[k, 0, 857 - k * 1205], [0, k, 45 - k * 350]]), (W, H), flags=cv2.INTER_CUBIC, borderMode=cv2.BORDER_REPLICATE)

# its light: the frame's own, from the strip of wood that shows in both, row by row, then a slow fall-off to the right
strip = slice(870, 1000)
own = np.median(np.stack([cv2.warpAffine(F[i], smooth[i - A].reshape(2, 3).astype(np.float32), (W, H), flags=cv2.INTER_LINEAR | cv2.WARP_INVERSE_MAP) for i in range(204, B + 1, 3)]), 0).astype(np.float32)
rows = np.stack([np.median(own[:, strip, c], 1) / np.maximum(np.median(door[:, strip, c], 1), 1) for c in range(3)], 1)
rows[:130] = rows[130:170].mean(0)                                                                # his chin is in the strip up there
yy = np.arange(H); rows = np.stack([np.polyval(np.polyfit(yy[130:700], rows[130:700, c], 3), np.clip(yy, 130, 700)) for c in range(3)], 1)
xx = np.arange(W, dtype=np.float32)
side = 1 - 0.42 * np.clip((xx - 960) / 320, 0, 1) ** 1.3
brown = np.clip(((door.max(2) - door.min(2)) / np.maximum(door.max(2), 1) - 0.22) / 0.25, 0, 1)[..., None]   # steel and plaster take the light without the wood's colour
door = door * (rows[:, None, :] * brown + rows.mean(1)[:, None, None] * 0.9 * (1 - brown)) * side[None, :, None]
door = cv2.GaussianBlur(door.astype(np.float32), (0, 0), 0.9)                                      # as soft as the tins behind her
print("light: the frame's wood is %.2f, %.2f, %.2f (B, G, R) of the picture's at mid height" % tuple(rows[360]))

# where it goes: right of her sleeve and its shadow, left of the man in every frame
edge = np.interp(yy, [0, 120, 240, 420, 720], [893, 893, 912, 934, 938]).astype(np.float32)
half = np.interp(yy, [0, 120, 240, 420, 720], [9, 9, 14, 20, 20]).astype(np.float32)
mask = np.clip((xx[None] - (edge - half)[:, None]) / (2 * half[:, None]), 0, 1); mask = (mask * mask * (3 - 2 * mask))[..., None].astype(np.float32)
for i in range(A, B + 1):
    m = smooth[i - A].reshape(2, 3).astype(np.float32)
    put = lambda a: cv2.warpAffine(a, m, (W, H), flags=cv2.INTER_LINEAR, borderMode=cv2.BORDER_REPLICATE)
    f = F[i].astype(np.float32)
    a = put(mask); a = a[..., None] if a.ndim == 2 else a
    F[i] = np.clip(f * (1 - a) + put(door.astype(np.float32)) * a, 0, 255).astype(np.uint8)

subprocess.run(["ffmpeg", "-nostdin", "-v", "error", "-y", "-f", "rawvideo", "-pix_fmt", "bgr24", "-s", f"{W}x{H}", "-r", "24", "-i", "-", "-i", src, "-map", "0:v", "-map", "1:a?", "-c:v", "libx264", "-preset", "medium", "-crf", "12", "-pix_fmt", "yuv420p", "-c:a", "copy", dst], input=F.tobytes(), check=True)
print("ok", len(F), "frames")
