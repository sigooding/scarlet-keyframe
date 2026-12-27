#!/usr/bin/env python3
"""The sound beds sent with raid take 6, the yard: its two halves.

    python3 take-6-track.py a <out.mp3>    5 s: rain, one burst (1 s), the shots on the pickup (3, 3.5 and 4 s)
    python3 take-6-track.py b <out.mp3>    9 s: the pickup through the gate (0.4 s), the board on its windscreen (0.9 s),
                                           the engine passing (1.8 s) and going away, the leader's two sentences

Every sound is one the film already has; the engine is the film's own raid-truck.mp3 from the frame shot 34 starts on. No credits.
"""
import subprocess, sys
from pathlib import Path
import numpy as np
from scipy.signal import butter, sosfilt

ROOT = Path(__file__).resolve()
while not (ROOT / "public/film").exists(): ROOT = ROOT.parent
SR = 48000
half, out = sys.argv[1], sys.argv[2]
LEN = {"a": 5.0, "b": 9.0}[half]

def read(name):
    return np.frombuffer(subprocess.run(["ffmpeg", "-nostdin", "-v", "error", "-i", str(ROOT / "public/film" / name), "-ac", "1", "-ar", str(SR), "-f", "f32le", "-"], capture_output=True, check=True).stdout, np.float32).astype(float)

def fades(y, a, b):
    y = y.copy(); i, j = min(len(y), int(a * SR)), min(len(y), int(b * SR))
    if i: y[:i] *= np.sin(np.linspace(0, np.pi / 2, i))
    if j: y[-j:] *= np.cos(np.linspace(0, np.pi / 2, j))
    return y

mix = np.zeros(int(LEN * SR))
def put(y, at, db=0.):
    i = int(at * SR); y = y[: len(mix) - i]; mix[i: i + len(y)] += y * 10 ** (db / 20)

window, tin = np.tile(read("sfx/loop-window-rain.mp3"), 2), np.tile(read("sfx/rain-tin-roof.mp3"), 3)
put(window[SR * 3:], 0, 2)                                                        # rain on mud and puddles, all round
put(sosfilt(butter(2, 2600, "lowpass", fs=SR, output="sos"), tin), 0, -13)        # and on the tin roof, further off
if half == "a":
    far = sosfilt(butter(2, 5200, "lowpass", fs=SR, output="sos"), read("sfx/smg-burst-suppressed.mp3")[: int(.95 * SR)])
    put(fades(far, .002, .3), 1.0, -7)                                            # the burst, from across the yard
    hits = read("sfx/bullets-car.mp3")                                            # its three hits, one by one, each on its own time
    for a, b, on, at in [(.12, .60, .16, 3.0), (.70, 1.18, .74, 3.5), (1.19, 1.72, 1.22, 4.0)]:
        put(fades(hits[int(a * SR): int(b * SR)], .005, .12), at - (on - a), 0)
else:
    engine = read("sfx/festival/raid-truck.mp3")[int(9.917 * SR):]
    t = np.arange(len(engine)) / SR
    engine *= 10 ** (np.interp(t, [0, .4, 1.5, 1.8, 2.25, 2.35, 5.0], [-5, -3, 0, 2, -5, -13, -20]) / 20)   # past us, then far down the track
    put(fades(engine, .03, .4), 0, -1)
    put(read("sfx/gate-smash.mp3"), .38, 2)
    put(read("sfx/windscreen-crack.mp3"), .80, 7)                                 # its crack is 0.1 s in: on the board, at 0.9 s
    put(read("voice/s49/217-maskedleader-he-s-gone-he-has-what.mp3"), 5.5, 3)      # "He's gone." 5.5-6.3 s, "He has what she gave him." 6.8-8.35 s
mix = fades(mix, .02, .05)
mix *= min(1, .89 / np.abs(mix).max())
subprocess.run(["ffmpeg", "-nostdin", "-v", "error", "-y", "-f", "f32le", "-ar", str(SR), "-ac", "1", "-i", "-", "-c:a", "libmp3lame", "-b:a", "192k", out], input=mix.astype(np.float32).tobytes(), check=True)
w = int(.25 * SR); level = [20 * np.log10(np.sqrt(np.mean(mix[i: i + w] ** 2)) + 1e-9) for i in range(0, len(mix), w)]
print(out, f"{LEN} s, level every 0.25 s:", " ".join(f"{v:.0f}" for v in level))
