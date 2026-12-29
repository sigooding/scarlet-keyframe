#!/usr/bin/env python3
"""The sound of the drive away from the inn (41:00): the truck, the rain, the wipers, the hole in the glass, the
receipts, Jack's breath.

    python3 track.py <out.mp3>                      the 12 s track sent with the take
    python3 track.py <out.mp3> --film name=time...  the film's version, with the same sounds moved to where the take
                                                    shows them (it leaves out the breath, which the film plays itself),
                                                    and the next shot after them: the truck from outside, driving on

The film plays music over it, so there the coat and the paper are louder. Every sound is made from recordings the film
already has; the wipers and the wind in the hole are shaped out of its rain and its rooftop wind. Times are seconds:
coat=from-to (his hand goes into the coat and comes out), paper (the receipts unfold), breath (his breath starts), end, and
on (how long the truck drives on outside, 0 for none). No music, no voices, no credits.

In the film (raid-drive-away.mp3, 29 Dec 2026): --film coat=5.45-6.45 paper=6.5 end=12.042 on=3.958
"""
import subprocess, sys
from pathlib import Path
import numpy as np
from scipy.signal import butter, sosfilt

ROOT = Path(__file__).resolve()
while not (ROOT / "public/film").exists(): ROOT = ROOT.parent
SR = 48000
rng = np.random.default_rng(856)
T = dict(coat=(5.5, 6.5), paper=6.6, breath=6.9, end=12.0, on=0.)
FILM = "--film" in sys.argv
for a in sys.argv[2:]:
    if "=" in a: k, v = a.split("="); T[k] = tuple(map(float, v.split("-"))) if "-" in v else float(v)
N = int(T["end"] * SR)

def read(name):
    return np.frombuffer(subprocess.run(["ffmpeg", "-nostdin", "-v", "error", "-i", str(ROOT / "public/film/sfx" / name), "-ac", "1", "-ar", str(SR), "-f", "f32le", "-"], capture_output=True, check=True).stdout, np.float32).astype(float)

def band(y, lo, hi, order=2): return sosfilt(butter(order, [lo, hi], "bandpass", fs=SR, output="sos"), y)
def rms(y, db): return y * 10 ** (db / 20) / (np.sqrt((y ** 2).mean()) + 1e-9)
def long(y, start=0.): return np.tile(np.roll(y, -int(start * SR)), int(np.ceil(N / len(y))) + 1)[:N]
def fades(y, a, b):
    y = y.copy(); i, j = min(len(y), int(a * SR)), min(len(y), int(b * SR))
    if i: y[:i] *= np.sin(np.linspace(0, np.pi / 2, i))
    if j: y[-j:] *= np.cos(np.linspace(0, np.pi / 2, j))
    return y

mix = np.zeros(N); t = np.arange(N) / SR
def put(y, at, db=0.):
    i = int(at * SR); y = y[: N - i]; mix[i: i + len(y)] += y * 10 ** (db / 20)

rain = read("loop-window-rain.mp3"); wind = read("loop-rooftop-wind.mp3")
put(rms(long(read("loop-pickup-truck.mp3"), 3), -23), 0)                               # the old engine, steady
put(rms(band(long(rain, 9), 180, 1500), -29), 0)                                       # rain on the tin roof over his head
put(rms(long(rain, 2), -34), 0)                                                        # and on what is left of the glass
gust = .55 + .45 * np.sin(2 * np.pi * t / 5.3 + 1) * np.sin(2 * np.pi * t / 2.1)
put(rms(band(long(wind, 1), 260, 800, 1) * gust + .3 * band(long(wind, 6), 700, 2400, 1) * gust ** 2, -34), 0)     # wind blowing in through the hole: wide bands, or it whistles
raw = long(rain, 14)                                                                   # the wipers: across, a soft knock, back, a soft knock
x, k = .25, 0
while x < T["end"] - .1:
    n = int(.50 * SR); s = np.linspace(0, 1, n); env = np.sin(np.pi * s) ** .7 * (.75 + .25 * s)
    i = int(rng.uniform(0, 8) * SR) % (N - n); sw = band(raw[i: i + n], 700 if k % 2 else 900, 3800 if k % 2 else 4600)
    put(rms(sw, -22.5) * env, x, 0 if k % 2 else -1.5)
    m = int(.09 * SR); knock = np.sin(2 * np.pi * (92 if k % 2 else 108) * np.arange(m) / SR) * np.exp(-np.arange(m) / SR / .018) * .16
    put(fades(knock, .002, .02), x + .49, 0 if k % 2 else -3)
    x += .66; k += 1
a, b = T["coat"]
c = read("festival/fist-coat.mp3"); c = c[: int((b - a) * SR)]
put(rms(fades(band(c, 150, 5000), .05, .15), -23 if FILM else -27), a)                                  # his hand in the wet wool
p = read("festival/tissue-paper.mp3"); q = int(np.argmax(np.convolve(np.abs(p), np.ones(SR // 5), "same")))
put(rms(fades(band(p[max(0, q - SR // 2): q + SR // 2], 250, 4200), .05, .25), -20 if FILM else -29), T["paper"])                # wet paper
if not FILM: put(fades(read("jack-shaky-breath.mp3"), .02, .2), T["breath"], 1)          # and he breathes out
if T["on"]:                                                                              # outside, from behind: engine, rain on the road, the tyres in the wet
    X, TAIL = int(.03 * SR), int(.6 * SR); M = int(T["on"] * SR) + TAIL; N = M + X
    out = rms(long(read("loop-pickup-truck.mp3"), 5), -27) + rms(band(long(rain, 4), 300, 9000), -27)
    tyres = band(read("car-pass.mp3")[int(3.2 * SR): int(4.6 * SR)], 500, 6000); out += rms(np.resize(np.concatenate([tyres, tyres[::-1]]), N), -31)
    out *= np.interp(np.arange(N) / SR, [0, T["on"] * .5, T["on"], N / SR], [1, 1, .7, 0])      # it draws away, and dies over the next picture
    inside = fades(mix, 0, .03); mix = np.zeros(len(inside) + M); mix[:len(inside)] = inside; mix[len(inside) - X:] += fades(out, .03, .05)
mix = np.tanh(mix * .95) / np.tanh(.95) if np.abs(mix).max() > .95 else mix
mix *= 10 ** (-3 / 20) / np.abs(mix).max()
subprocess.run(["ffmpeg", "-nostdin", "-v", "error", "-y", "-f", "f32le", "-ar", str(SR), "-ac", "1", "-i", "-", "-c:a", "libmp3lame", "-b:a", "192k", sys.argv[1]], input=mix.astype(np.float32).tobytes(), check=True)
