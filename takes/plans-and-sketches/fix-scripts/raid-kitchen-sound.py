#!/usr/bin/env python3
"""The kitchen's own sound for the raid's take 4a (12.04 s, over nw_cut_inn-raid_b16 to nw_b819), without its three lines.

    python3 raid-kitchen-sound.py [<out.mp3>]     default: public/film/sfx/festival/raid-kitchen.mp3

HappyWan played the track it was sent and added nothing of its own, so the bed is built again from the same recordings,
clean, with each sound on its action in the picture: the back door lets the rain in, Jack's wet shoes, the door shut softly,
the pantry's latch, and its door shut on the dark. The lines stay in the film's own voice clips. No credits."""
import subprocess, sys
from pathlib import Path
import numpy as np
from scipy.signal import butter, sosfilt

ROOT = Path(__file__).resolve().parents[3]
OUT = Path(sys.argv[1]) if sys.argv[1:] else ROOT / "public/film/sfx/festival/raid-kitchen.mp3"
SR, N = 48000, round(289 / 24 * 48000)

def read(name):
    raw = subprocess.run(["ffmpeg", "-nostdin", "-v", "error", "-i", str(ROOT / "public/film/sfx" / name), "-ac", "1", "-ar", str(SR), "-f", "f32le", "-"], capture_output=True, check=True).stdout
    return np.frombuffer(raw, np.float32).astype(float)

def low(y, hz): return sosfilt(butter(2, hz, "lowpass", fs=SR, output="sos"), y)
db = lambda y: 20 * np.log10(np.sqrt(np.mean(y ** 2)) + 1e-9)
t = np.arange(N) / SR
mix = np.zeros(N)

# the rain: a murmur through the shut door, and the yard's own (on the tin roof, as in the shot before) while it stands open
loop = lambda y: np.tile(y, N // len(y) + 2)[SR // 2: SR // 2 + N]
murmur, yard = low(loop(read("loop-window-rain.mp3")), 1100), loop(read("rain-tin-roof.mp3"))
open_ = np.interp(t, [.79, .92, 1.62, 1.84], [0, 1, 1, 0])
mix += murmur * 10 ** ((-39 - db(murmur)) / 20) * (1 - .6 * open_) + yard * 10 ** ((-23 - db(yard)) / 20) * np.sin(open_ * np.pi / 2)

# (file, from, to, where in the take its first loud moment falls, that moment in the file, peak dB)
for name, a, b, at, hit, peak, *hz in [
    ("door-lock-handle.mp3", .10, .50, .79, .20, -21),        # the back door's handle
    ("footsteps-wet.mp3", .48, .80, 1.10, .50, -20),          # his wet shoes on the boards
    ("footsteps-wet.mp3", 1.18, 1.62, 1.45, 1.22, -19),
    ("footsteps-wet.mp3", 1.98, 2.45, 1.74, 2.00, -21),
    ("doors-close-softly.mp3", 2.93, 3.70, 1.83, 3.00, -15),  # the back door, shut softly
    ("door-lock-handle.mp3", .10, .50, 2.20, .20, -20),       # the pantry's knob
    ("footsteps-wet.mp3", 2.78, 3.10, 2.62, 2.80, -24),
    ("cloth-wring.mp3", .20, .90, 2.95, .30, -30, 3500),      # his wet sleeve as she takes his hand
    ("door-lock-handle.mp3", 3.90, 4.80, 11.63, 4.05, -14),   # the pantry door shuts
]:
    y = read(name)[int(a * SR): int(b * SR)]
    if hz: y = low(y, hz[0])
    y = y / np.abs(y).max() * 10 ** (peak / 20)
    i, j = int(.004 * SR), int(.08 * SR); y[:i] *= np.linspace(0, 1, i); y[-j:] *= np.linspace(1, 0, j)
    k = int((at - (hit - a)) * SR); y = y[: N - k]; mix[k: k + len(y)] += y

i = int(.03 * SR); mix[:i] *= np.linspace(0, 1, i); mix[-i:] *= np.linspace(1, 0, i)
subprocess.run(["ffmpeg", "-nostdin", "-v", "error", "-y", "-f", "f32le", "-ar", str(SR), "-ac", "1", "-i", "-", "-c:a", "libmp3lame", "-b:a", "192k", str(OUT)], input=mix.astype(np.float32).tobytes(), check=True)
w = SR // 4; print(OUT.name, "every 0.25 s:", " ".join(f"{db(mix[i: i + w]):.0f}" for i in range(0, N - w, w)), "peak", round(20 * np.log10(np.abs(mix).max()), 1))
