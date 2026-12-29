#!/usr/bin/env python3
"""Turn Mara's denim sleeve in the "clip under the shelf" clip (nw_b63) into her navy wool coat. By hand, no credits.

    <venv with cv2>/bin/python -I sleeve-navy.py <in.mp4> <out.mp4> [--mask <folder>]

Per frame: find the blue cloth in the top right corner, blur away its cuff, stitching and button, darken it to the
coat's own navy, and lay a fine wool nap over it that moves with the arm. Everything outside the sleeve is untouched.
"""
import subprocess, sys
import cv2, numpy as np

src, dst = sys.argv[1:3]
masks = sys.argv[4] if len(sys.argv) > 4 else None
W, H = 1920, 1080
X0, Y1 = 1480, 660                                     # the corner the arm is in
NAVY = np.array([1.34, 1.0, .86])                      # b, g, r of the coat in cast/nw_mara/coat-head.jpg, over its grey

raw = subprocess.run(["ffmpeg", "-nostdin", "-v", "error", "-i", src, "-f", "rawvideo", "-pix_fmt", "bgr24", "-"], capture_output=True, check=True).stdout
clip = np.frombuffer(raw, np.uint8).reshape(-1, H, W, 3).copy()
part = clip[:, :Y1, X0:].astype(np.float32)

def cloth(c):
    s = cv2.GaussianBlur(c, (0, 0), 2.2)
    blue = s[..., 0] - s[..., 2]
    m = ((blue > 8.5) & (blue > .35 * s.max(-1))).astype(np.uint8)                  # not the near-black shadow under the arm
    m = cv2.morphologyEx(m, cv2.MORPH_OPEN, cv2.getStructuringElement(cv2.MORPH_ELLIPSE, (5, 5)))
    m = cv2.morphologyEx(cv2.copyMakeBorder(m, 40, 40, 40, 40, cv2.BORDER_REPLICATE), cv2.MORPH_CLOSE, cv2.getStructuringElement(cv2.MORPH_ELLIPSE, (31, 31)))[40:-40, 40:-40]
    n, lab, st, _ = cv2.connectedComponentsWithStats(m)
    keep = [i for i in range(1, n) if st[i, 0] + st[i, 2] >= m.shape[1] - 2 and st[i, 4] > 400]          # it comes in from the right edge
    m = np.isin(lab, keep).astype(np.uint8)
    cs, _ = cv2.findContours(m, cv2.RETR_EXTERNAL, cv2.CHAIN_APPROX_NONE)
    return cv2.drawContours(np.zeros_like(m), cs, -1, 1, -1).astype(np.float32)

hard = np.stack([cloth(c) for c in part])
soft = np.stack([np.median(hard[max(0, i - 2): i + 3], 0) for i in range(len(hard))])                    # no flicker

rng = np.random.default_rng(63)
nap = cv2.GaussianBlur(rng.normal(size=(Y1 * 2, 1400)).astype(np.float32), (0, 0), 1.1); nap /= nap.std()
grey = [cv2.cvtColor(c.astype(np.uint8), cv2.COLOR_BGR2GRAY).astype(np.float32) for c in part]
at = np.zeros(2)
for i in range(len(clip)):
    if i:                                              # how far the arm moved since the last frame: follow the old stitching and creases
        g0, g1 = (np.clip(grey[k] * 4, 0, 255).astype(np.uint8) for k in (i - 1, i))
        pts = cv2.goodFeaturesToTrack(g0, 120, .02, 6, mask=(soft[i - 1] > .5).astype(np.uint8))
        if pts is not None and len(pts) > 5:
            q, ok, _ = cv2.calcOpticalFlowPyrLK(g0, g1, pts, None, winSize=(25, 25), maxLevel=2)
            d = (q - pts)[ok.ravel() == 1].reshape(-1, 2)
            if len(d) > 5: at += np.median(d, 0)
    if i == 45: moved = at.round(0).tolist()
    m = soft[i]
    if m.sum() < 50: continue
    a = cv2.GaussianBlur(cv2.dilate(m, cv2.getStructuringElement(cv2.MORPH_ELLIPSE, (15, 15))), (0, 0), 1.6)      # over the light edge of the old cuff
    lum = part[i] @ np.array([.114, .587, .299], np.float32)
    big = lambda s: cv2.GaussianBlur(lum * m, (0, 0), s) / (cv2.GaussianBlur(m, (0, 0), s) + 1e-3)
    form = .75 * big(16) + .25 * big(7)                # the arm's shape, without cuff, seams or button
    form = 3.2 + .43 * form
    n = cv2.warpAffine(nap, np.float32([[1, 0, at[0] - 300], [0, 1, at[1] - 200]]), (m.shape[1], m.shape[0]), borderMode=cv2.BORDER_WRAP)
    new = form * (1 + .09 * n)
    out = part[i] * (1 - a[..., None]) + new[..., None] * NAVY * a[..., None]
    clip[i, :Y1, X0:] = np.clip(out + rng.uniform(-.5, .5, out.shape), 0, 255).astype(np.uint8) * (a[..., None] > .004) + clip[i, :Y1, X0:] * (a[..., None] <= .004)
    if masks: cv2.imwrite(f"{masks}/m{i:03}.png", (a * 255).astype(np.uint8))

subprocess.run(["ffmpeg", "-nostdin", "-v", "error", "-y", "-f", "rawvideo", "-pix_fmt", "bgr24", "-s", f"{W}x{H}", "-r", "24", "-i", "-", "-i", src,
                "-map", "0:v", "-map", "1:a?", "-c:v", "libx264", "-crf", "15", "-preset", "slow", "-pix_fmt", "yuv420p", "-c:a", "copy", "-movflags", "+faststart", dst], input=clip.tobytes(), check=True)
print("nap has moved (x, y) by frame 45:", moved, "| arm in the picture until frame", max(i for i in range(len(soft)) if soft[i].sum() > 50), "| cloth pixels", [int(soft[i].sum()) for i in (0, 20, 45, 70, 95, 112)])
