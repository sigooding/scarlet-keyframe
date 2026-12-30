#!/usr/bin/env python3
"""The sound track sent with the redo of the bar take's shots 5 and 6 (8 s): Mara's new "They're here.", then the men.

    python3 redo-track.py <out.mp3>

Everything comes from the film's own files. Her line is reading 1 of the six in voices/ (the user's pick, 30 Dec 2026). The car
doors are heard through the wall; the second one falls in the empty aisle. No music, no credits.
"""
import subprocess, sys
from pathlib import Path
import numpy as np
from scipy.signal import butter, sosfilt

ROOT = Path(__file__).resolve()
while not (ROOT / "public/film").exists(): ROOT = ROOT.parent
SR, END = 48000, 8.0
N = int(END * SR); t = np.arange(N) / SR

def read(name):
    return np.frombuffer(subprocess.run(["ffmpeg", "-nostdin", "-v", "error", "-i", str(ROOT / "public/film" / name), "-ac", "1", "-ar", str(SR), "-f", "f32le", "-"], capture_output=True, check=True).stdout, np.float32).astype(float)
def band(y, lo, hi): return sosfilt(butter(2, [lo, hi], "bandpass", fs=SR, output="sos"), y)
def rms(y, db): return y * 10 ** (db / 20) / (np.sqrt((y ** 2).mean()) + 1e-9)
def long(y, start): return np.tile(np.roll(y, -int(start * SR)), int(np.ceil(N / len(y))) + 1)[:N]
def loud(y, db):                                   # speech level: the louder half of its 50 ms windows
    w = int(.05 * SR); e = np.sort([np.sqrt((y[i:i + w] ** 2).mean()) for i in range(0, len(y) - w, w)])[::-1]
    return y * 10 ** (db / 20) / e[: max(1, len(e) // 2)].mean()

mix = np.zeros(N)
def put(y, at, db=0.):
    i = int(at * SR); y = y[: N - i]; mix[i: i + len(y)] += y * 10 ** (db / 20)

rain = read("sfx/loop-window-rain.mp3"); slam = band(read("sfx/car-door-heavy.mp3"), 50, 750)
put(rms(long(read("sfx/amb-room-tone.mp3"), 1), -38), 0)
put(rms(band(long(rain, 2), 120, 3200), -34), 0)                       # rain on the windows, from inside
put(loud(read("voice/s2/22-mara-low-they-re-here.mp3"), -18), 1.0)     # They're here. 1.1 to 1.8
put(slam, 1.82, -10); put(slam, 2.52, -12)                             # 2.0 and 2.7 s: two car doors, outside in the rain
put(rms(long(rain, 7), -27) * np.interp(t, [0, 5.9, 6.3, 8], [0, 0, 1, .8]), 0)   # the open door lets the rain in
put(read("sfx/door-open-rain.mp3"), 5.8, -9)                           # 6.0 s: the street door opens
f = int(.05 * SR); mix[:f] *= np.linspace(0, 1, f); mix[-f:] *= np.linspace(1, 0, f)
mix *= min(1, .89 / np.abs(mix).max())
subprocess.run(["ffmpeg", "-nostdin", "-v", "error", "-y", "-f", "f32le", "-ar", str(SR), "-ac", "1", "-i", "-", "-c:a", "libmp3lame", "-b:a", "192k", sys.argv[1]], input=mix.astype(np.float32).tobytes(), check=True)
