#!/usr/bin/env python3
"""The sound track sent with the bar take (19 s): the journalist's two lines, the car that comes back, and Mara's "They're here."

    python3 track.py <out.mp3>

Everything comes from the film's own files. Left out on purpose: "Shitsurei shimasu." (HappyWan would put it on Mara's
face), the television's voices and laugh (the same), and the two shots (the upload filter stops them). The film's mix
plays all of them. The rain is louder while the street door stands open. No music, no credits.
"""
import subprocess, sys
from pathlib import Path
import numpy as np
from scipy.signal import butter, sosfilt

ROOT = Path(__file__).resolve()
while not (ROOT / "public/film").exists(): ROOT = ROOT.parent
SR, END = 48000, 19.0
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

rain = read("sfx/loop-window-rain.mp3"); room = read("sfx/amb-room-tone.mp3")
put(rms(long(room, 1), -38), 0)
put(rms(band(long(rain, 2), 120, 3200), -34), 0)                       # rain on the windows, from inside
door = np.interp(t, [0, .25, .5, 1.3, 1.9, 11.4, 11.8, 14.0, 15.2], [0, 0, 1, .7, 0, 0, 1, .7, 0])      # the open door lets it in
put(rms(long(rain, 7), -27) * door, 0)
put(read("sfx/door-burst-bell.mp3"), 0, -9)                            # 0.4 s: the door is thrown open, its bell
put(read("sfx/car-stop-wet.mp3")[:int(3.2 * SR)] * np.interp(np.arange(int(3.2 * SR)) / SR, [0, .3, 2.6, 3.2], [0, 1, 1, 0]), 5.7, -12)   # 5.8 to 8.3 s: the car comes back and stops outside
put(read("sfx/door-open-rain.mp3"), 11.3, -9)                          # 11.5 s: the street door opens again
put(loud(read("voice/s2/21-journalist-startled-miss-voss.mp3"), -18), 1.9)                  # Miss Voss?  2.05 to 2.8
put(loud(read("voice/s2/21-journalist-concerned-are-you-okay-where.mp3"), -18), 3.65)       # Are you okay? 3.75 to 4.55  Where's Sakai? 5.0 to 5.85
put(loud(read("../../takes/plans-and-sketches/bar-mara-hides/voices/first-take-whisper.mp3"), -20), 8.8)                   # They're here. 9.1 to 9.95
f = int(.05 * SR); mix[:f] *= np.linspace(0, 1, f); mix[-f:] *= np.linspace(1, 0, f)
mix *= min(1, .89 / np.abs(mix).max())
subprocess.run(["ffmpeg", "-nostdin", "-v", "error", "-y", "-f", "f32le", "-ar", str(SR), "-ac", "1", "-i", "-", "-c:a", "libmp3lame", "-b:a", "192k", sys.argv[1]], input=mix.astype(np.float32).tobytes(), check=True)
