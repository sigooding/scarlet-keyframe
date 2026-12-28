#!/usr/bin/env python3
"""The payphone's sound for the raid's takes 5b and 4b, without Jack's line. Two files, no credits:

    python3 raid-phone-sound.py [<folder>]     default: public/film/sfx/festival/

- raid-phone-and-pantry.mp3 (8.25 s, over nw_cut_inn-raid_b25, b26 and nw_b837): it rings close by in the lobby, and rings on
  behind the wall in the pantry, where a door handle and wet steps make the old couple look up. It is silent for "I'm sorry."
- raid-still-ringing.mp3 (3.66 s, over nw_cut_inn-raid_b37): the empty lobby, ringing, and the drinks machine's flicker.

The takes' own bells were weak and uneven, so they are built again from the film's recordings, clean, on the moments the
pictures give: the frames where the receiver trembles, where the couple look up, and where Jack turns and goes."""
import subprocess, sys
from pathlib import Path
import numpy as np
from scipy.signal import butter, fftconvolve, sosfilt

ROOT = Path(__file__).resolve().parents[3]
OUT = Path(sys.argv[1]) if sys.argv[1:] else ROOT / "public/film/sfx/festival"
SR = 48000

def read(name, a=0, b=None):
    raw = subprocess.run(["ffmpeg", "-nostdin", "-v", "error", "-i", str(ROOT / "public/film/sfx" / name), "-ac", "1", "-ar", str(SR), "-f", "f32le", "-"], capture_output=True, check=True).stdout
    return np.frombuffer(raw, np.float32).astype(float)[int(a * SR): None if b is None else int(b * SR)]

def low(y, hz): return sosfilt(butter(2, hz, "lowpass", fs=SR, output="sos"), y)
db = lambda y: 20 * np.log10(np.sqrt(np.mean(y ** 2)) + 1e-9)
level = lambda y, to: y * 10 ** ((to - db(y)) / 20)                              # to this loudness
peak = lambda y, to: y / np.abs(y).max() * 10 ** (to / 20)                       # to this peak
loop = lambda y, n: np.tile(y, n // len(y) + 2)[SR // 2: SR // 2 + n]

rng = np.random.default_rng(5); k = np.arange(int(.45 * SR)) / SR               # a small hard room: the lobby
ROOM = low(rng.standard_normal(len(k)) * 10 ** (-3 * k / .4), 3500); ROOM /= np.sqrt(np.sum(ROOM ** 2))
def ring(a, b, to):                                                              # the bell close by, in the lobby
    y = read("phone.mp3", a, b); on = db(y[: int(.4 * SR)]); y = np.concatenate([y, np.zeros(len(k))])
    return (y + .28 * fftconvolve(y, ROOM)[: len(y)]) * 10 ** ((to - on) / 20)

def put(mix, at, y, fade=.004, out=.06):
    y = y[: max(0, len(mix) - int(at * SR))].copy(); i, j = int(fade * SR), min(len(y), int(out * SR))
    y[:i] *= np.linspace(0, 1, i); y[-j:] *= np.linspace(1, 0, j); mix[int(at * SR): int(at * SR) + len(y)] += y

def lobby(n): return level(low(loop(read("loop-window-rain.mp3"), n), 4200), -37) + level(loop(read("vending-hum.mp3", .2, 1.7), n), -46)
def murmur(n): return level(low(loop(read("loop-window-rain.mp3"), n), 1100), -39)   # the rain as in raid-kitchen.mp3

def write(name, mix):
    i = int(.02 * SR); mix[:i] *= np.linspace(0, 1, i); mix[-i:] *= np.linspace(1, 0, i)
    subprocess.run(["ffmpeg", "-nostdin", "-v", "error", "-y", "-f", "f32le", "-ar", str(SR), "-ac", "1", "-i", "-", "-c:a", "libmp3lame", "-b:a", "192k", str(OUT / name)], input=mix.astype(np.float32).tobytes(), check=True)
    w = SR // 4; print(f"{name} {len(mix) / SR:.2f} s, every 0.25 s:", " ".join(f"{db(mix[i: i + w]):.0f}" for i in range(0, len(mix) - w, w)), "peak", round(20 * np.log10(np.abs(mix).max()), 1))

# 1. the lobby for 53 frames, then the pantry for 61 + 84
N, cut = round(198 / 24 * SR), 53 / 24
t = np.arange(N) / SR; inside = np.interp(t, [cut - .008, cut + .008], [0, 1])
mix = lobby(N) * (1 - inside) + murmur(N) * inside
near = np.zeros(N); put(near, .08, ring(0, 1.0, -19)); mix += near * (1 - inside)
for at in (2.33, 4.58, 6.83): put(mix, at, level(low(read("phone-distant.mp3", 0, 1.16), 2300), -26), out=.12)
for name, a, b, at, hit, to, *hz in [    # file, from, to, where its first loud moment falls (after the cut to the pantry), that moment in the file, peak dB
    ("door-lock-handle.mp3", .10, .50, .66, .20, -20),       # the handle: she opens her eyes
    ("footsteps-wet.mp3", .48, .80, 1.32, .56, -11),         # his wet shoes: both look up
    ("footsteps-wet.mp3", 1.18, 1.62, 1.72, 1.28, -10),
    ("cloth-wring.mp3", .20, .90, 5.08, .30, -28, 3500),     # his coat as his hand leaves the door frame
    ("footsteps-wet.mp3", 1.98, 2.45, 5.55, 2.06, -13),      # he goes
    ("footsteps-wet.mp3", 2.78, 3.10, 5.90, 2.84, -13),
]:
    y = read(name, a, b); y = peak(low(y, hz[0]) if hz else y, to); put(mix, cut + at - (hit - a), y, out=.08)
write("raid-phone-and-pantry.mp3", mix)

# 2. the lobby for 68 frames; its quiet dies away over the next picture
N, cut = round(3.66 * SR), 68 / 24
t = np.arange(N) / SR
mix = lobby(N)
put(mix, 0, ring(.39, 1.0, -20)); put(mix, 1.238, ring(1.628, 2.62, -20))       # the receiver trembles at 0.17 to 0.6 s and 1.25 to 2 s
put(mix, .30, peak(read("vending-machine-buzz.mp3", .2, 1.17), -31), out=.03)   # its light flickers until 1.27 s
write("raid-still-ringing.mp3", mix * np.interp(t, [cut, 3.62], [1, 0]))
