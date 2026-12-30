"""Exact cut frames of a take: frame-to-frame difference peaks near the expected cut times.
   cuts.py <take.mp4> <expected_s>...   prints, per expected cut, the frame where the picture changes (first frame of the new shot)"""
import os, subprocess, sys
import numpy as np
take = sys.argv[1]; want = [float(x) for x in sys.argv[2:]]
W, H = 96, 54
raw = subprocess.run(["ffmpeg", "-v", "error", "-i", take, "-vf", f"scale={W}:{H},format=gray", "-f", "rawvideo", "-"], capture_output=True, check=True).stdout
f = np.frombuffer(raw, np.uint8).reshape(-1, H, W).astype(np.float32)
d = np.abs(np.diff(f, axis=0)).mean(axis=(1, 2))  # d[i]: change from frame i to i+1
n = len(f)
print(f"{os.path.basename(os.path.dirname(os.path.abspath(take)))}: {n} frames ({n/24:.3f}s); median change {np.median(d):.2f}")
for t in want:
    c = int(round(t * 24))
    lo, hi = max(0, c - 14), min(len(d), c + 14)
    i = lo + int(np.argmax(d[lo:hi]))
    srt = np.sort(d[lo:hi])[::-1]
    print(f"  expected {t:7.3f}s (frame {c}): change {i}->{i+1}, new shot starts at frame {i+1} = {(i+1)/24:.3f}s  peak {d[i]:.1f} next-best {srt[1]:.1f}  [{' '.join(f'{v:.0f}' for v in d[i-3:i+4])}]")
top = np.argsort(d)[::-1][:8]
print("  biggest changes:", ", ".join(f"{i+1}({d[i]:.0f})" for i in sorted(top)))
