#!/usr/bin/env python3
"""Is there music in a take's own sound? Models add some even when the prompt says "No music".

    python3 scripts/festival/music_check.py <take or sound> [<take or sound>...]

Music leaves notes: narrow tones that hold still for a second or more. Rain, steps, cloth and speech don't. For every
2.5 s it counts the tones between 80 and 2500 Hz that stand 9 dB over the sound beside them, and says where they are.
Tones that are all multiples of 100 or 120 Hz are named as a mains hum. A phone or an engine shows too, so look at what
the picture does there before calling it music. No credits.
"""
import subprocess, sys
import numpy as np
from scipy.ndimage import median_filter
from scipy.signal import stft

SR, WIN, HOP = 24000, 2.5, 1.25

def tones(x):
    f, _, Z = stft(x, SR, nperseg=4096, noverlap=3072)
    held = np.percentile(10 * np.log10(np.abs(Z) ** 2 + 1e-13), 35, axis=1)        # what is there nearly all the time
    over = held - median_filter(held, 61); over[held < -100] = 0
    keep = (f > 80) & (f < 2500) & (over > 9) & (over == median_filter(over, 1))
    peaks = [i for i in np.flatnonzero(keep) if over[i] == over[max(0, i - 3): i + 4].max()]
    return [(f[i], over[i]) for i in peaks]

for path in sys.argv[1:]:
    raw = subprocess.run(["ffmpeg", "-nostdin", "-v", "error", "-i", path, "-vn", "-ac", "1", "-ar", str(SR), "-f", "f32le", "-"], capture_output=True).stdout
    x = np.frombuffer(raw, np.float32).astype(float)
    if len(x) < SR: print(f"{path}: no sound, or under a second"); continue
    n, spans = int(WIN * SR), []
    for a in range(0, max(1, len(x) - n + 1), int(HOP * SR)):
        t = tones(x[a: a + n]); spans.append((a / SR, t))
    hot = [(a, t) for a, t in spans if len(t) >= 4]
    if len(hot) < 2 and not (hot and len(spans) < 4): print(f"{path}: no music found"); continue
    runs = []
    for a, t in hot:
        if runs and a <= runs[-1][1] + .1: runs[-1][1] = a + WIN; runs[-1][2] += t
        else: runs.append([a, a + WIN, list(t)])
    print(path + ":")
    for a, b, t in runs:
        best = []
        for hz, db in sorted(t, key=lambda v: -v[1]):
            if all(abs(hz - o) > 8 for o in best): best.append(hz)
        best = sorted(best[:7])
        hum = any(sum(abs(hz - round(hz / m) * m) < 5 for hz in best) >= .8 * len(best) for m in (100, 120))
        print(f"   {'a hum, ' if hum else 'MUSIC? '}{a:.1f}-{min(b, len(x) / SR):.1f} s, tones at {', '.join(f'{hz:.0f}' for hz in best)} Hz")
