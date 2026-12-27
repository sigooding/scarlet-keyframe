#!/usr/bin/env python3
"""The sound of raid take 7, Jack in the truck: rain on the roof, the starter, the engine, the glass, his line.

    python3 take-7-track.py <out.mp3>                      the 12 s track sent with the take
    python3 take-7-track.py <out.mp3> --film name=time...  the film's version: the same sounds moved to where the take
                                                           shows them, without his line (the film plays its own voice
                                                           file), and with the truck driving off after the last cut

Every sound is one the film already has. The starter is the grinding part of engine-cough-die.mp3, made longer and a
little tired. Times are seconds on the sound's own clock: key1=from-to, cough, glass, key2=from-to, catch (the engine
fires), end (the cut to the next shot: the rain stops there), away (the engine has faded out), words=from-to (the
starter gives way to his line there), under (how many dB the engine drops at that cut, 4 if not given). No credits.

In the film (27 Dec 2026):  python3 take-7-track.py public/film/sfx/festival/raid-truck.mp3 --film key1=0.5-2.45 \
    cough=2.5 glass=3.333 key2=4.2-7.35 words=5.4-7.25 catch=7.35 end=9.917 away=14.6 under=10
(from the cut on, take 6b's own engine, crash and rain play: raid-yard-2.mp3. Before that take: away=15.125, no under)
"""
import subprocess, sys
from pathlib import Path
import numpy as np
from scipy.signal import butter, sosfilt

ROOT = Path(__file__).resolve()
while not (ROOT / "public/film").exists(): ROOT = ROOT.parent
SR = 48000
rng = np.random.default_rng(7)
T = dict(key1=(.5, 3.95), cough=4.0, glass=4.95, key2=(6.25, 9.5), catch=9.5, end=12.0, away=12.0)
FILM = "--film" in sys.argv
for a in sys.argv[2:]:
    if "=" in a: k, v = a.split("="); T[k] = tuple(map(float, v.split("-"))) if "-" in v else float(v)

def read(name):
    return np.frombuffer(subprocess.run(["ffmpeg", "-nostdin", "-v", "error", "-i", str(ROOT / "public/film" / name), "-ac", "1", "-ar", str(SR), "-f", "f32le", "-"], capture_output=True, check=True).stdout, np.float32).astype(float)

def fades(y, a, b):
    y = y.copy(); i, j = min(len(y), int(a * SR)), min(len(y), int(b * SR))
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

mix = np.zeros(int(max(T["end"], T["away"]) * SR))
def put(y, at, db=0.):
    i = int(at * SR); y = y[: len(mix) - i]; mix[i: i + len(y)] += y * 10 ** (db / 20)

rain = np.tile(read("sfx/loop-window-rain.mp3"), 2)[: int(T["end"] * SR)]
roof = sosfilt(butter(2, [180, 1100], "bandpass", fs=SR, output="sos"), np.roll(rain, SR * 5))
ends = (.04, .06) if FILM else (0, 0)
put(fades(rain, *ends), 0, -3); put(fades(roof, *ends), 0, 5)                          # rain on the glass, and on the tin roof over his head
put(starter(T["key1"][1] - T["key1"][0], .95, .84), T["key1"][0])                      # he turns the key; the starter grinds and sags
put(fades(ENGINE[int(.04 * SR): int(.62 * SR)], .005, .2), T["cough"], 1)              # one cough, and it dies
put(fades(ENGINE[int(2.05 * SR):], .01, .3), T["cough"] + .28)
put(read("sfx/windscreen-crack.mp3"), T["glass"], 9 if FILM else 3)                                   # the round through the windscreen
again = starter(T["key2"][1] - T["key2"][0], .88, 1.02)                                # the key again; this time it picks up
if "words" in T:
    a, b = (w - T["key2"][0] for w in T["words"]); s = np.arange(len(again)) / SR
    again *= 10 ** (np.interp(s, [a - .12, a, b, b + .08], [0, -4, -4, 0]) / 20)
put(again, T["key2"][0], -4)
if not FILM: put(read("voice/s48/216-jack-come-on-come-on.mp3"), 5.95, 4)              # "Come on." 6.62-7.27 s, "Come on." 7.75-8.47 s
fires = read("sfx/car-engine-start.mp3")[int(1.45 * SR):]                              # it catches and roars
if FILM:                                                                               # and carries on under the gate and away down the track
    left = T["away"] - T["catch"]; low = np.tile(read("sfx/loop-pickup-truck.mp3")[SR * 2: SR * 20], 2)
    body = fires[int(1.6 * SR): int(3.2 * SR)]                                         # its steady roar, turned over to last
    long = fires[: int(3.2 * SR)]
    while len(long) < left * SR:
        body = body[::-1]; n = int(.25 * SR); f = np.sin(np.linspace(0, np.pi / 2, n))
        long = np.concatenate([long[:-n], long[-n:] * f[::-1] + body[:n] * f, body[n:]])
    t = np.arange(int(left * SR)) / SR; off = T["end"] - T["catch"]
    far = np.clip((t - off) / max(.01, left - off), 0, 1)                              # 0 in the cab, 1 gone
    drop = 10 ** (-(T.get("under", 4) * np.clip((t - off) / .3, 0, 1)) / 20)
    thin = sosfilt(butter(1, 500, "lowpass", fs=SR, output="sos"), long[: len(t)])
    put((long[: len(t)] * (1 - far) + thin * far) * np.cos(far * np.pi / 2) ** 1.3 * drop, T["catch"] - .08)
    put(fades(low[: len(t)], .8, .8) * np.cos(far * np.pi / 2) * (drop if "under" in T else 1), T["catch"], 6)
else: put(fades(fires, .02, .1), T["catch"] - .08)
mix = np.tanh(mix * .95) / np.tanh(.95) if np.abs(mix).max() > .95 else mix
mix *= 10 ** (-1.5 / 20) / np.abs(mix).max()
subprocess.run(["ffmpeg", "-nostdin", "-v", "error", "-y", "-f", "f32le", "-ar", str(SR), "-ac", "1", "-i", "-", "-c:a", "libmp3lame", "-b:a", "192k", sys.argv[1]], input=mix.astype(np.float32).tobytes(), check=True)
