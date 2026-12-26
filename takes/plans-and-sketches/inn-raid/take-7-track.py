#!/usr/bin/env python3
"""The sound track sent with raid take 7, Jack in the truck (12 s): rain on the roof, the starter, the engine, his line.

    python3 take-7-track.py <out.mp3>

Every sound is one the film already has. The starter is the grinding part of engine-cough-die.mp3, made longer and a
little tired; the take's hands, foot and lips are asked to follow these times. No credits.
"""
import subprocess, sys
from pathlib import Path
import numpy as np
from scipy.signal import butter, sosfilt

ROOT = Path(__file__).resolve()
while not (ROOT / "public/film").exists(): ROOT = ROOT.parent
SR, LONG = 48000, 12.0
rng = np.random.default_rng(7)

def read(name):
    return np.frombuffer(subprocess.run(["ffmpeg", "-nostdin", "-v", "error", "-i", str(ROOT / "public/film" / name), "-ac", "1", "-ar", str(SR), "-f", "f32le", "-"], capture_output=True, check=True).stdout, np.float32).astype(float)

def fades(y, a, b):
    y = y.copy(); i, j = int(a * SR), int(b * SR)
    if i: y[:i] *= np.sin(np.linspace(0, np.pi / 2, i))
    if j: y[-j:] *= np.cos(np.linspace(0, np.pi / 2, j))
    return y

def speed(y, r):
    n = int(len(y) / r); return np.interp(np.arange(n) * r, np.arange(len(y)), y)

ENGINE = read("sfx/engine-cough-die.mp3")

def starter(seconds, first=.94, last=.86):
    """The starter motor turning the engine over: the file's 0.74-1.98 s, joined end to end, its speed sagging or picking up."""
    piece, out, x = ENGINE[int(.74 * SR): int(1.98 * SR)], np.zeros(int(seconds * SR) + SR * 2), 0
    lap = int(.05 * SR)
    while x < seconds * SR:
        y = fades(speed(piece, np.interp(x / SR, [0, seconds], [first, last]) + rng.uniform(-.008, .008)), .05, .05)
        out[x: x + len(y)] += y[: len(out) - x]; x += len(y) - lap
    return fades(out[: int(seconds * SR)], .02, .06)

mix = np.zeros(int(LONG * SR))
def put(y, at, db=0.):
    i = int(at * SR); y = y[: len(mix) - i]; mix[i: i + len(y)] += y * 10 ** (db / 20)

rain = np.tile(read("sfx/loop-window-rain.mp3"), 2)[: len(mix)]
roof = sosfilt(butter(2, [180, 1100], "bandpass", fs=SR, output="sos"), np.roll(rain, SR * 5))
put(rain, 0, -3); put(roof, 0, 5)                                                     # rain on the glass, and on the tin roof over his head
put(starter(3.45, .95, .84), .5, 0)                                                   # 0.5-3.95 s: he turns the key; the starter grinds and sags
put(fades(ENGINE[int(.04 * SR): int(.62 * SR)], .005, .2), 4.0, 1)                    # 4.0 s: one cough, and it dies
put(fades(ENGINE[int(2.05 * SR):], .01, .3), 4.28, 0)
put(read("sfx/windscreen-crack.mp3"), 4.95, 3)                                        # 4.95 s: the round through the windscreen
put(starter(3.25, .88, 1.02), 6.25, -4)                                               # 6.25-9.5 s: the key again; this time it picks up
put(read("voice/s48/216-jack-come-on-come-on.mp3"), 5.95, 4)                          # "Come on." 6.62-7.27 s, "Come on." 7.75-8.47 s
put(fades(read("sfx/car-engine-start.mp3")[int(1.45 * SR):], .02, .1), 9.42, 0)       # 9.5 s: it catches and roars, to the end
mix = np.tanh(mix * .95) / np.tanh(.95) if np.abs(mix).max() > .95 else mix
mix *= 10 ** (-1.5 / 20) / np.abs(mix).max()
subprocess.run(["ffmpeg", "-nostdin", "-v", "error", "-y", "-f", "f32le", "-ar", str(SR), "-ac", "1", "-i", "-", "-c:a", "libmp3lame", "-b:a", "192k", sys.argv[1]], input=mix.astype(np.float32).tobytes(), check=True)
