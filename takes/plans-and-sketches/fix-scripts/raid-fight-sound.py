#!/usr/bin/env python3
"""The sound of the fight in the dark lobby (the raid's take 5a), without the machine's voice, which the film plays itself.

    python3 -I raid-fight-sound.py <raw take.mp4> [<out.mp3>]     default: public/film/sfx/festival/raid-fight.mp3

11.04 s, over nw_cut_inn-raid_b20 to b24. The take's own sound is kept where it fits the picture: the four shots with the
falling plaster, and the struggle. The rest is built from the film's recordings on the frames the picture gives: the lobby's
television and drinks machine until the switch, the switch on the frame where the lights go, the rain alone in the dark, the
machine as it lights up, and the two men going down. The take fired a shot before its first flash: that one is left out."""
import subprocess, sys
from pathlib import Path
import numpy as np
from scipy.signal import butter, sosfilt

ROOT = Path(__file__).resolve().parents[3]
OUT = sys.argv[2] if sys.argv[2:] else str(ROOT / "public/film/sfx/festival/raid-fight.mp3")
SR, N = 48000, round(265 / 24 * 48000)

def load(path, a=0, b=None):
    raw = subprocess.run(["ffmpeg", "-nostdin", "-v", "error", "-i", str(path), "-vn", "-ac", "1", "-ar", str(SR), "-f", "f32le", "-"], capture_output=True, check=True).stdout
    return np.frombuffer(raw, np.float32).astype(float)[int(a * SR): None if b is None else int(b * SR)]

read = lambda name, a=0, b=None: load(ROOT / "public/film/sfx" / name, a, b)
own = lambda a, b: load(sys.argv[1], a, b)
low = lambda y, hz: sosfilt(butter(2, hz, "lowpass", fs=SR, output="sos"), y)
high = lambda y, hz: sosfilt(butter(2, hz, "highpass", fs=SR, output="sos"), y)
db = lambda y: 20 * np.log10(np.sqrt(np.mean(y ** 2)) + 1e-9)
level = lambda y, to: y * 10 ** ((to - db(y)) / 20)
gain = lambda y, d: y * 10 ** (d / 20)
loop = lambda y: np.tile(y, N // len(y) + 2)[SR // 2: SR // 2 + N]
t = np.arange(N) / SR
shape = lambda *points: 10 ** (np.interp(t, *zip(*points)) / 20)                   # (second, dB), straight lines between

mix = np.zeros(N)
def put(at, y, fade=.004, out=.06):
    y = y[: max(0, N - int(at * SR))].copy(); i, j = int(fade * SR), min(len(y), int(out * SR))
    y[:i] *= np.linspace(0, 1, i); y[-j:] *= np.linspace(1, 0, j); mix[int(at * SR): int(at * SR) + len(y)] += y

DARK, LIT, OFF = 75 / 24, 156 / 24, -90                                            # the lights go out; the machine lights up
mix += level(low(loop(read("loop-window-rain.mp3")), 4200), -37)                   # the rain outside, all through
mix += level(loop(read("vending-hum.mp3", .2, 1.7)), -44) * shape((0, 0), (DARK, 0), (DARK + .05, OFF), (LIT, OFF), (LIT + .1, 2), (11, 0))
tv = np.resize(low(read("tv-baseball-inn.mp3"), 3800), N)
mix += level(tv, -31) * shape((0, 0), (61 / 24 - .01, 0), (61 / 24 + .01, -4), (DARK, -4), (DARK + .04, OFF), (12, OFF))    # it dies with the lights
put(DARK - .37, gain(read("main-switch-blackout.mp3", 0, 1.68), -3), out=.45)      # its click on the frame, the power dying away
put(3.28, level(low(read("cloth-wring.mp3", .20, .90), 3500), -35), .1, .3)        # he drops behind the door frame
put(3.62, gain(read("footsteps-wet.mp3", .48, .80), -9), out=.1)
put(4.435, gain(own(4.435, 5.95), 4.5), .006, .35)                                 # four shots, wood and plaster
put(LIT - .02, level(high(read("vending-machine-buzz.mp3", .2, .74), 500), -18), .004, .2)   # the machine: only its crackle, the hum is lost under the music
put(8.92, gain(own(8.92, 10.95), 3), .05, .2)                                      # the struggle: the take's own...
put(8.72, gain(read("festival/struggle-gun-drop.mp3", .95, 3.2), -3), .05, .2)     # ...and the film's, its first grab on the same frame
put(10.33, gain(read("body-fall-doorway.mp3", .08, .56), 2))                      # they go down
put(10.81, gain(read("body-fall-doorway.mp3", .56, .84), -4))                     # his leg, and it's over
over = np.abs(mix) > .8
mix = np.where(over, np.sign(mix) * (.8 + .17 * np.tanh((np.abs(mix) - .8) / .17)), mix)
i = int(.02 * SR); mix[:i] *= np.linspace(0, 1, i); mix[-i:] *= np.linspace(1, 0, i)
subprocess.run(["ffmpeg", "-nostdin", "-v", "error", "-y", "-f", "f32le", "-ar", str(SR), "-ac", "1", "-i", "-", "-map_metadata", "-1", "-c:a", "libmp3lame", "-b:a", "192k", OUT], input=mix.astype(np.float32).tobytes(), check=True)
w = SR // 4; print(f"{N / SR:.2f} s, every 0.25 s:", " ".join(f"{db(mix[k: k + w]):.0f}" for k in range(0, N - w, w)), "peak", round(20 * np.log10(np.abs(mix).max()), 1))
