#!/usr/bin/env python3
"""Takes the camera move out of a generated clip: every frame is lined up with one frame's framing (the last by default),
so the shot plays from a locked-off camera. Use it when Kling moved the camera though the prompt said it stays still,
above all with a start and an end frame framed differently: the old man's take 2 pushed in 46% over 4 s.

    python3 .claude/skills/kling-video/scripts/lock_camera.py <in.mp4> <out.mp4> [--to first|last]

It matches the background between each frame and the target (the middle of the frame, where people walk, is left out),
fits the move with a smooth curve so no jitter is added, and warps each frame onto the target's framing. Frames from a
wider part of the move are enlarged to fit, so they come out a little softer; nothing is cropped away from the target.
Then install the result as usual. The output has no sound: take the clip's own sound from the original if it matters.
"""
import subprocess, sys
import cv2, numpy as np

args = [a for a in sys.argv[1:] if not a.startswith("--")]
src, dst = args[0], args[1]
to_first = "--to" in sys.argv and sys.argv[sys.argv.index("--to") + 1] == "first"
cap = cv2.VideoCapture(src); fps = cap.get(cv2.CAP_PROP_FPS)
frames = []
while True:
    ok, f = cap.read()
    if not ok:
        break
    frames.append(f)
n = len(frames); h, w = frames[0].shape[:2]
gray = [cv2.cvtColor(f, cv2.COLOR_BGR2GRAY) for f in frames]
orb = cv2.ORB_create(6000); bf = cv2.BFMatcher(cv2.NORM_HAMMING, crossCheck=True)
target = 0 if to_first else n - 1
mask = np.full((h, w), 255, np.uint8); mask[int(h * .3):, int(w * .3):int(w * .7)] = 0
kT, dT = orb.detectAndCompute(gray[target], mask)
params = []
for g in gray:
    k, d = orb.detectAndCompute(g, None)
    m = sorted(bf.match(d, dT), key=lambda x: x.distance)[:1200]
    M, _ = cv2.estimateAffinePartial2D(np.float32([k[x.queryIdx].pt for x in m]), np.float32([kT[x.trainIdx].pt for x in m]),
                                       method=cv2.RANSAC, ransacReprojThreshold=2.0)
    params.append((np.hypot(M[0, 0], M[1, 0]), np.arctan2(M[1, 0], M[0, 0]), M[0, 2], M[1, 2]))
p = np.array(params); t = np.arange(n)
fit = np.stack([np.polyval(np.polyfit(t, p[:, j], 3), t) for j in range(4)], 1)
print(f"camera move taken out: scale {p[0, 0]:.3f} -> {p[-1, 0]:.3f} against frame {target}")
tmp = dst + ".raw.mp4"
out = cv2.VideoWriter(tmp, cv2.VideoWriter_fourcc(*"mp4v"), fps, (w, h))
for f, (s, a, tx, ty) in zip(frames, fit):
    M = np.array([[s * np.cos(a), -s * np.sin(a), tx], [s * np.sin(a), s * np.cos(a), ty]], np.float32)
    out.write(cv2.warpAffine(f, M, (w, h), flags=cv2.INTER_LANCZOS4, borderMode=cv2.BORDER_REFLECT))
out.release()
subprocess.run(["ffmpeg", "-v", "error", "-y", "-i", tmp, "-c:v", "libx264", "-crf", "16", "-preset", "slow", "-pix_fmt", "yuv420p", dst], check=True)
subprocess.run(["rm", "-f", tmp])
