#!/usr/bin/env python3
"""The sound track sent with the whole bar scene as one take (39 s): the journalist's lines, the car that comes back, Mara's
"They're here.", the men's coming and going.

    python3 track.py <out.mp3>

Everything comes from the film's own files. Left out on purpose: "Shitsurei shimasu." and "Second position done." (HappyWan
would put them on Mara's face), the earpiece, the television's voices and laugh (the same), and the two shots (the upload
filter stops them; the prompt asks for them). The film's mix plays all of them. No music, no credits.
"""
import subprocess, sys
from pathlib import Path
import numpy as np
from scipy.signal import butter, find_peaks, sosfilt

ROOT = Path(__file__).resolve()
while not (ROOT / "public/film").exists(): ROOT = ROOT.parent
SR, END = 48000, 39.0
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

rain = read("sfx/loop-window-rain.mp3"); slam = band(read("sfx/car-door-heavy.mp3"), 50, 750)
put(rms(long(read("sfx/amb-room-tone.mp3"), 1), -38), 0)
put(rms(band(long(rain, 2), 120, 3200), -34), 0)                       # rain on the windows, from inside
# the open street door lets the rain in: she bursts in, the men come in, the men go out
door = np.interp(t, [0, 5.05, 5.3, 6.1, 6.7, 20.5, 20.9, 22.4, 23.4, 35.2, 35.5, 36.3, 36.8], [0, 0, 1, .7, 0, 0, 1, .7, 0, 0, .9, .6, 0])
put(rms(long(rain, 7), -27) * door, 0)
put(band(read("sfx/crates-clatter.mp3"), 90, 2600), 3.3, -14)          # 3.3 s: crates in the back room
put(read("sfx/door-burst-bell.mp3"), 4.8, -9)                          # 5.1 s: the door is thrown open, its bell
put(loud(read("voice/s2/21-journalist-startled-miss-voss.mp3"), -18), 6.8)                  # Miss Voss?  6.95 to 7.7
put(loud(read("voice/s2/21-journalist-concerned-are-you-okay-where.mp3"), -18), 8.65)       # Are you okay? 8.75 to 9.55  Where's Sakai? 10.0 to 10.85
put(fade(read("sfx/car-stop-wet.mp3")[:int(3.2 * SR)], [(0, 0), (.3, 1), (2.6, 1), (3.2, 0)]), 10.8, -12)   # the car comes back and stops outside at 12.7
put(loud(read("voice/s2/22-mara-low-they-re-here.mp3"), -18), 14.4)    # They're here. 14.5 to 15.2
put(slam, 15.32, -10); put(slam, 16.02, -12)                           # 15.5 and 16.2 s: two car doors, outside in the rain
put(read("sfx/door-open-rain.mp3"), 20.4, -9)                          # 20.6 s: the street door opens
steps = read("sfx/footsteps-wet.mp3")
e = np.sqrt(np.convolve(steps ** 2, np.ones(480) / 480, "same"))      # the file's own single steps
hits, _ = find_peaks(e, height=.35 * e.max(), distance=int(.3 * SR))
one = [fade(band(steps[max(0, h - int(.05 * SR)):h + int(.3 * SR)], 50, 1500), [(0, 0), (.03, 1), (.15, 1), (.33, 0)]) for h in hits]
print("steps found", len(one))
for k, (at, db) in enumerate([(31.45, -13), (32.05, -11), (32.65, -10), (33.35, -10), (33.9, -12), (34.4, -14), (34.9, -17)]):   # he comes nearer, stops, and goes
    y = one[k % len(one)]; put(y * .3 / np.abs(y).max(), at, db + 9)
put(read("sfx/door-open-rain.mp3"), 35.1, -14)                         # 35.3 s: the street door, on their way out
put(slam, 36.2, -20)
put(fade(read("sfx/car-driving-away.mp3"), [(0, 0), (.3, 1), (2.2, .7), (3.0, 0)]), 36.4, -14)   # the car drives away
f = int(.05 * SR); mix[:f] *= np.linspace(0, 1, f); mix[-f:] *= np.linspace(1, 0, f)
print("peak", round(float(np.abs(mix).max()), 2), "at", round(float(np.abs(mix).argmax()) / SR, 2)); mix *= min(1, .89 / np.abs(mix).max())
subprocess.run(["ffmpeg", "-nostdin", "-v", "error", "-y", "-f", "f32le", "-ar", str(SR), "-ac", "1", "-i", "-", "-c:a", "libmp3lame", "-b:a", "192k", sys.argv[1]], input=mix.astype(np.float32).tobytes(), check=True)
