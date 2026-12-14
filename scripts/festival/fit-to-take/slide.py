"""Sliding check: where the voice track speaks, how far is the take's own sound from it? 1.5 s windows every 0.5 s.
   slide.py <take.mp4> <voices.wav>"""
import subprocess, sys
import numpy as np
def env(p):
    raw = subprocess.run(["ffmpeg", "-v", "error", "-i", p, "-ac", "1", "-ar", "16000", "-af", "highpass=f=300,lowpass=f=3000", "-f", "f32le", "-"], capture_output=True, check=True).stdout
    x = np.frombuffer(raw, np.float32).astype(np.float64)
    return np.convolve(np.abs(x), np.ones(800) / 800, mode="same")[::160]
a, b = env(sys.argv[1]), env(sys.argv[2])
thr = np.percentile(b, 95) * 0.15
rows = []
for i0 in range(0, len(b) - 150, 50):
    seg = b[i0:i0 + 150]
    if (seg > thr).mean() < 0.3: continue
    best = (-2, 0)
    for lag in range(-60, 61):
        j0 = i0 + lag
        if j0 < 0 or j0 + 150 > len(a): continue
        r = np.corrcoef(seg, a[j0:j0 + 150])[0, 1]
        if r > best[0]: best = (r, lag)
    rows.append((i0 / 100, best[1] * 10, best[0]))
print(" ".join(f"{t:.1f}:{l:+d}({r:.2f})" for t, l, r in rows))
bad = [(t, l) for t, l, r in rows if abs(l) > 40 and r > 0.6]
print(f"{len(rows)} windows; {sum(1 for t,l,r in rows if abs(l)<=40)} within 40 ms; off by more:", bad)
