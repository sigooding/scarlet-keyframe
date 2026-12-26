#!/usr/bin/env python3
"""Raid take 7, Jack in the truck: the cut of it that is in the film. No credits.

    python3 truck-recut.py <the raw take> <out.mp4>

- Out: frames 67-111, the first pedal shot. His shoe pumps the floor beside the gas pedal, which nobody touches.
- Out: frames 136-141, so that he ducks sooner after the windscreen is hit.
- Painted over: a small orange flash far off beyond the gate in frames 119-123. It put a gunman ahead of him, where
  nobody is. The camera is still there, so a soft-edged patch of the same place from five frames earlier hides it.
"""
import subprocess, sys
import numpy as np

W, H, KEEP = 1280, 720, [(0, 67), (112, 136), (142, 222), (222, 289)]
FLASH = {119: (598, 318), 120: (603, 312), 121: (615, 302), 122: (641, 284), 123: (678, 248)}      # frame: x, y
raw = subprocess.run(["ffmpeg", "-nostdin", "-v", "error", "-i", sys.argv[1], "-f", "rawvideo", "-pix_fmt", "rgb24", "-"], capture_output=True, check=True).stdout
F = np.frombuffer(raw, np.uint8).reshape(-1, H, W, 3)
yy, xx = np.mgrid[0:H, 0:W]
out = []
for a, b in KEEP:
    for n in range(a, b):
        f = F[n]
        if n in FLASH:
            x, y = FLASH[n]
            m = np.clip((62 - np.hypot(xx - x, yy - y)) / 24, 0, 1)[..., None]                    # full to 38 px, gone at 62
            f = np.round(f * (1 - m) + F[n - 5] * m).astype(np.uint8)
        out.append(f)
print(len(out), "frames; shots of", [b - a for a, b in KEEP])
subprocess.run(["ffmpeg", "-nostdin", "-v", "error", "-y", "-f", "rawvideo", "-pix_fmt", "rgb24", "-s", f"{W}x{H}", "-r", "24", "-i", "-",
                "-c:v", "libx264", "-crf", "8", "-preset", "medium", "-pix_fmt", "yuv420p", sys.argv[2]], input=np.stack(out).tobytes(), check=True)
