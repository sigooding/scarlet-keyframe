#!/usr/bin/env python3
"""The hotel pianist's dark hair turned silver in the one shot where it was dark (lipsync-vera-the-call-from-ishida-1, frames 121 to 156), no credits.

    python3 hotel-pianist-hair.py <folder of frames 121.png to 156.png> <out folder> [<the clip> <the new clip>]

A locked camera and a head that only drifts: one hand-drawn outline of the hair (on frame 140), moved with the head by template
matching, its light lifted to white hair in the room's amber light, with its own shading kept. 1920x1080 frames.
With the clip named, it also writes the new clip: every other frame, and everything outside a box round his head, stays as it was.
"""
import subprocess
import sys
import cv2
import numpy as np

src, out = sys.argv[1:3]
REF, FRAMES = 140, range(121, 157)
HAIR = [(474, 313), (482, 307), (491, 303.5), (502, 303), (512, 305), (521, 309), (527, 315), (531, 323), (533, 332), (533, 342), (532, 350),
        (530, 357), (525, 356), (521, 351.5), (516, 349.5), (511, 349.5), (506, 352.5), (501, 356.5), (495, 357.5), (489, 355.5), (486, 351),
        (483, 345), (480, 339.5), (476, 335.5), (472.5, 336.5), (471.5, 343), (470, 348), (468, 344), (466.5, 336), (467, 326), (470, 318.5)]
F = {i: cv2.imread(f"{src}/{i:03d}.png") for i in FRAMES}
T = cv2.cvtColor(F[REF], cv2.COLOR_BGR2GRAY)[300:372, 455:545]
P = []
for i in FRAMES:
    r = cv2.matchTemplate(cv2.cvtColor(F[i], cv2.COLOR_BGR2GRAY)[270:410, 420:590], T, cv2.TM_CCOEFF_NORMED)
    x, y = cv2.minMaxLoc(r)[3]
    a, b, c = r[y, x - 1], r[y, x], r[y, x + 1]
    d, e, f = r[y - 1, x], r[y, x], r[y + 1, x]
    P.append((x + (a - c) / (2 * (a - 2 * b + c)) - 35, y + (d - f) / (2 * (d - 2 * e + f)) - 30))
k = np.exp(-np.arange(-6, 7) ** 2 / 8.0)
P = np.stack([np.convolve(np.pad(v, 6, mode="edge"), k / k.sum(), mode="valid") for v in np.array(P).T], 1)   # smooth the path
for (dx, dy), i in zip(P, FRAMES):
    m = np.zeros(F[i].shape[:2], np.uint8)
    cv2.fillPoly(m, [np.round((np.array(HAIR) + (dx, dy)) * 16).astype(np.int32)], 255, cv2.LINE_AA, 4)
    m = cv2.GaussianBlur(m.astype(np.float32) / 255, (0, 0), 1.4)
    g = F[i].astype(np.float32)
    L = g @ np.array([.114, .587, .299], np.float32)
    skin = np.clip((g[..., 2] - g[..., 0] - 38) / 30, 0, 1) * np.clip((L - 60) / 30, 0, 1)   # the ear and the neck stay as they are
    m *= 1 - cv2.GaussianBlur(skin, (0, 0), .8)
    L = cv2.GaussianBlur(L, (0, 0), .8)   # the model's grain, not the hair's
    white = np.clip(74 + 1.0 * np.minimum(L, 120) + .5 * (L - cv2.GaussianBlur(L, (0, 0), 2.6)), 0, 200)
    silver = np.stack([white * .87, white * .97, white * 1.03], 2)
    F[i] = np.clip(g + (silver - g) * m[..., None], 0, 255).astype(np.uint8)
    cv2.imwrite(f"{out}/{i:03d}.png", F[i])
print("head travel", P[0].round(1), "to", P[-1].round(1))
if len(sys.argv) > 4:   # only the difference is added, on the clip's own colour planes: nothing outside his hair changes
    W, H, X, Y, w, h = 1920, 1080, 440, 284, 130, 112
    def planes(f):
        a = cv2.cvtColor(f[Y:Y + h, X:X + w], cv2.COLOR_BGR2YUV_I420).astype(np.int16).ravel()
        return a[:w * h].reshape(h, w), a[w * h:w * h * 5 // 4].reshape(h // 2, w // 2), a[w * h * 5 // 4:].reshape(h // 2, w // 2)
    r = subprocess.Popen(["ffmpeg", "-nostdin", "-v", "error", "-i", sys.argv[3], "-f", "rawvideo", "-pix_fmt", "yuv420p", "-"], stdout=subprocess.PIPE)
    e = subprocess.Popen(["ffmpeg", "-v", "error", "-y", "-f", "rawvideo", "-pix_fmt", "yuv420p", "-s", f"{W}x{H}", "-r", "24", "-i", "-", "-an", "-c:v", "libx264",
                          "-preset", "slow", "-crf", "15", "-pix_fmt", "yuv420p", "-movflags", "+faststart", sys.argv[4]], stdin=subprocess.PIPE)
    n, size = 0, W * H * 3 // 2
    while len(b := r.stdout.read(size)) == size:
        a = np.frombuffer(b, np.uint8).copy()
        if n in F:
            new, old = planes(F[n]), planes(cv2.imread(f"{src}/{n:03d}.png"))
            at = [(0, W, X, Y, w, h), (W * H, W // 2, X // 2, Y // 2, w // 2, h // 2), (W * H * 5 // 4, W // 2, X // 2, Y // 2, w // 2, h // 2)]
            for (o, stride, x, y, cw, ch), q, z in zip(at, new, old):
                for k in range(ch):
                    c = o + (y + k) * stride + x
                    a[c:c + cw] = np.clip(a[c:c + cw].astype(np.int16) + q[k] - z[k], 0, 255)
        e.stdin.write(a.tobytes())
        n += 1
    e.stdin.close()
    r.wait()
    print(n, "frames written", "ok" if e.wait() == 0 else "FAILED")
