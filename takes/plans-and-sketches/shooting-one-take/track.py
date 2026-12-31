#!/usr/bin/env python3
"""The sound track sent with the shooting as one take (45 s): the car that comes and goes, the men's steps, and the six lines
of scene 1 from "After twenty years." to "Have what? I don't -", over the rain.

    python3 track.py <out.mp3>

Everything comes from the film's own files. Left out on purpose: the shot itself (the upload filter stops a gun's sound; the
prompt asks for it in plain words, and the film's own is laid in afterwards). No music, no credits.
"""
import subprocess, sys
from pathlib import Path
import numpy as np
from scipy.signal import butter, find_peaks, sosfilt

ROOT = Path(__file__).resolve()
while not (ROOT / "public/film").exists(): ROOT = ROOT.parent
SR, END = 48000, 44.9                                                 # under the model's 45 s limit once it is an mp3
N = int(END * SR); t = np.arange(N) / SR

def read(name):
    return np.frombuffer(subprocess.run(["ffmpeg", "-nostdin", "-v", "error", "-i", str(ROOT / "public/film" / name), "-ac", "1", "-ar", str(SR), "-f", "f32le", "-"], capture_output=True, check=True).stdout, np.float32).astype(float)
def band(y, lo, hi): return sosfilt(butter(2, [lo, hi], "bandpass", fs=SR, output="sos"), y)
def rms(y, db): return y * 10 ** (db / 20) / (np.sqrt((y ** 2).mean()) + 1e-9)
def long(y, start): return np.tile(np.roll(y, -int(start * SR)), int(np.ceil(N / len(y))) + 1)[:N]
def loud(y, db):                                   # speech level: the louder half of its 50 ms windows
    w = int(.05 * SR); e = np.sort([np.sqrt((y[i:i + w] ** 2).mean()) for i in range(0, len(y) - w, w)])[::-1]
    return y * 10 ** (db / 20) / e[: max(1, len(e) // 2)].mean()
def fade(y, pts): return y * np.interp(np.arange(len(y)) / SR, *zip(*pts))

mix = np.zeros(N)
def put(y, at, db=0.):
    i = int(at * SR); y = y[: N - i]; mix[i: i + len(y)] += y * 10 ** (db / 20)

put(rms(band(long(read("sfx/loop-window-rain.mp3"), 3), 180, 9000), -31), 0)            # the rain in the lane
put(rms(long(read("sfx/amb-vending.mp3"), 5), -40), 0)                                  # the vending machine's hum
# the car: turns in, stops at 2.4 s, its engine runs, two doors open at 3.6 s
put(fade(read("sfx/car-stop-wet.mp3")[:int(3.2 * SR)], [(0, .35), (.4, 1), (2.4, 1), (3.2, 0)]), 0, -9)
idle = np.interp(t, [0, 2.0, 2.8, 9.8, 10.2, 12.7, 26.6, 27.4, 28.4], [0, 0, 1, 1, .6, .7, .7, .5, 0])
put(rms(long(read("sfx/loop-car-idle-rain.mp3"), 2), -34) * idle, 0)
put(read("sfx/car-doors-open.mp3"), 3.55, -8)
# their steps: two men, slow and even
steps = read("sfx/footsteps-wet.mp3")
e = np.sqrt(np.convolve(steps ** 2, np.ones(480) / 480, "same"))
hits, _ = find_peaks(e, height=.35 * e.max(), distance=int(.3 * SR))
one = [fade(steps[max(0, h - int(.05 * SR)):h + int(.3 * SR)], [(0, 0), (.03, 1), (.15, 1), (.33, 0)]) for h in hits]
print("steps found", len(one))
def step(k, at, db):
    y = one[k % len(one)]; put(y * .3 / np.abs(y).max(), at - .05, db)
for k, at in enumerate(np.arange(4.4, 9.35, .62)):  step(k, at, -9);  step(k + 2, at + .27, -12)      # they come
for k, at in enumerate(np.arange(23.1, 25.4, .6)):  step(k + 1, at, -10 - k); step(k + 3, at + .25, -13 - k)   # and go back
put(read("sfx/car-door-heavy.mp3"), 25.55, -11); put(read("sfx/car-door-heavy.mp3"), 25.95, -13)      # two doors shut
put(read("sfx/car-driving-away.mp3"), 27.1, -10)                                         # it backs out and drives off
for k, at in enumerate([31.5, 31.95, 32.3, 32.6]): step(k, at, -6)                      # Mara runs to him
put(read("sfx/bag-spill.mp3"), 32.0, -6)                                                 # 32.4 s: her bag falls and spills
V = "voice/s1/"
put(loud(read(V + "09-oldman-twenty-years.mp3"), -18), 10.48)                                             # 10.70 to 12.34
put(loud(read(V + "12-maskedman-first-position-done-moving-to-second-repaced.mp3"), -18), 20.4)          # 20.50 to 22.56
put(loud(read(V + "14-mara-trembling-voice-mr-sakai.mp3"), -18), 34.7)                                   # 35.06 to 36.40
put(loud(read(V + "14-mara-breathless-hold-on-i-ll-call.mp3"), -18), 36.7)                               # 36.94 to 39.16
put(loud(read(V + "15-oldman-strained-don-t-let-them-have.mp3"), -18), 39.9)                             # 40.14 to 41.70
put(loud(read(V + "15-mara-bewildered-have-what-i-don-t.mp3"), -18), 42.2)                               # 42.42 to 44.32
f = int(.05 * SR); mix[:f] *= np.linspace(0, 1, f); mix[-f:] *= np.linspace(1, 0, f)
print("peak", round(float(np.abs(mix).max()), 2), "at", round(float(np.abs(mix).argmax()) / SR, 2)); mix *= min(1, .89 / np.abs(mix).max())
subprocess.run(["ffmpeg", "-nostdin", "-v", "error", "-y", "-f", "f32le", "-ar", str(SR), "-ac", "1", "-i", "-", "-c:a", "libmp3lame", "-b:a", "192k", sys.argv[1]], input=mix.astype(np.float32).tobytes(), check=True)
