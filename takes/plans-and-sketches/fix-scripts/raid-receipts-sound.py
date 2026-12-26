#!/usr/bin/env python3
"""The sounds of Jack waking and taking the receipts (nw_cut_inn-raid_b1 and _b4), without the music HappyWan put in the take.

    python3 raid-receipts-sound.py <inn-take-E...21s.mp4> <vera-gathers-her-photographs.mp3> <out folder>

The music's tones all lie under 2 kHz, the paper's and the cloth's noise over 2.5 kHz: a steep high-pass keeps only the
rustle, in time with his hands. A dry paper sound the film already has gives it its body back. No credits.
"""
import subprocess, sys
import numpy as np
from scipy.signal import butter, sosfiltfilt

SR = 48000
take, paper, out = sys.argv[1:4]

def read(path, a=None, b=None):
    x = np.frombuffer(subprocess.run(["ffmpeg", "-nostdin", "-v", "error", "-i", path, "-vn", "-ac", "1", "-ar", str(SR), "-f", "f32le", "-"], capture_output=True, check=True).stdout, np.float32).astype(float)
    return x[int((a or 0) * SR): None if b is None else int(b * SR)]

def curve(n, points):
    """Gain over time, from (second, dB) points."""
    t, d = zip(*points)
    return 10 ** (np.interp(np.arange(n) / SR, t, d) / 20)

def write(name, y, seconds):
    y = y[: int(seconds * SR)]
    k = int(.03 * SR); y[:k] *= np.linspace(0, 1, k); y[-k:] *= np.linspace(1, 0, k)
    y *= 10 ** (-8 / 20) / np.abs(y).max()
    subprocess.run(["ffmpeg", "-nostdin", "-v", "error", "-y", "-f", "f32le", "-ar", str(SR), "-ac", "1", "-i", "-", "-c:a", "libmp3lame", "-q:a", "2", f"{out}/{name}"], input=y.astype(np.float32).tobytes(), check=True)

high = butter(10, 2600, "highpass", fs=SR, output="sos")
# the receipts: his hands reach the paper at 0.33 s, sweep it up until 0.95 s, push it into his coat from 1.45 s
r = sosfiltfilt(high, read(take, 308 / 24, 356 / 24))
r *= curve(len(r), [(0, -14), (.28, -14), (.34, 0), (1.2, 0), (1.35, -6), (2, -6)])
body = read(paper, .28, 1.24); k = int(.02 * SR); body[:k] *= np.linspace(0, 1, k); body[-4 * k:] *= np.linspace(1, 0, 4 * k)
at = int(.33 * SR); r[at: at + len(body)] += .8 * body[: len(r) - at]
write("raid-receipts.mp3", r, 2.0)
