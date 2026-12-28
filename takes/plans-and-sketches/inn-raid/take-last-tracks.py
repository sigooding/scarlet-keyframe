#!/usr/bin/env python3
"""The sound beds sent with the raid's last takes: 1, 3a, 3b, 4a, 4b, 5a and 5b.

    python3 take-last-tracks.py [<name>...]   writes take-<name>-track.mp3 beside this file, all seven if none is named

Every sound is one the film already has, on the times of the prompts (take-<name>-prompt.txt). No credits.
"""
import subprocess, sys
from pathlib import Path
import numpy as np
from scipy.signal import butter, sosfilt

HERE = Path(__file__).resolve().parent
ROOT = HERE
while not (ROOT / "public/film").exists(): ROOT = ROOT.parent
SR = 48000

def read(name):
    return np.frombuffer(subprocess.run(["ffmpeg", "-nostdin", "-v", "error", "-i", str(ROOT / "public/film" / name), "-ac", "1", "-ar", str(SR), "-f", "f32le", "-"], capture_output=True, check=True).stdout, np.float32).astype(float)

def fades(y, a, b):
    y = y.copy(); i, j = min(len(y), int(a * SR)), min(len(y), int(b * SR))
    if i: y[:i] *= np.sin(np.linspace(0, np.pi / 2, i))
    if j: y[-j:] *= np.cos(np.linspace(0, np.pi / 2, j))
    return y

def low(y, hz): return sosfilt(butter(2, hz, "lowpass", fs=SR, output="sos"), y)

# a sound: (file, at, dB[, from, to[, lowpass Hz]]), seconds in the take and in the file. A bed: (file, from, to, dB[, lowpass Hz]), looped
S = "sfx/"; V = "voice/"
TAKES = {
    "1": (9, [(S + "loop-roadside-night.mp3", 0, 3.8, 0), (S + "loop-window-rain.mp3", 0, 3.8, -2), (S + "loop-window-rain.mp3", 3.8, 6.6, 0, 3000), (S + "loop-roadside-night.mp3", 6.6, 9, 0), (S + "loop-window-rain.mp3", 6.6, 9, -2)],
          [(S + "gravel-tyres.mp3", .3, 0, 1.0, 4.4), (S + "car-doors-open.mp3", 4.0, -12, 0, 2, 1800), (S + "car-doors-open.mp3", 6.65, 0, .0, .5)]),
    "3a": (8, [(S + "loop-inn-night.mp3", 0, 8, 9), (S + "loop-window-rain.mp3", 0, 8, -6, 1800)],
           [(S + "jack-running.mp3", 0, 0, 0, 4.2), (S + "smg-burst-suppressed.mp3", 2.4, -5, 0, .9), (S + "door-bolt.mp3", 4.75, 4), (S + "festival/window-stuck.mp3", 5.95, 4, 0, 2.05)]),
    "3b": (7, [(S + "loop-window-rain.mp3", 0, 7, 3), (S + "rain-tin-roof.mp3", 0, 7, -4)],
           [(S + "window-forced.mp3", .1, 2, 2.0, 2.9), (S + "glass-case-shatter.mp3", .5, -8, 0, 1.4), (S + "tin-roof-slide.mp3", 1.6, 8, 0, 2.5), (S + "footsteps-wet.mp3", 4.1, -4, 0, .5)]),
    "4a": (12, [(S + "loop-inn-night.mp3", 0, 12, 4), (S + "loop-window-rain.mp3", 0, .9, -6, 1800), (S + "loop-window-rain.mp3", .9, 1.8, 2), (S + "loop-window-rain.mp3", 1.8, 12, -6, 1800)],
           [(S + "doors-close-softly.mp3", 1.7, -12, 2.95, 3.6), (V + "s44/214-jack-stay-whatever-you-hear.mp3", 3.6, 0), (V + "s44/214-mrsnoda-my-husband.mp3", 6.95, -2), (V + "s44/214-jack-i-ll-get-him.mp3", 8.6, 0), (S + "doors-close-softly.mp3", 11.55, -8, 2.9, 3.35)]),
    "4b": (6, [(S + "loop-window-rain.mp3", 0, 6, -8, 1800), (S + "amb-room-tone.mp3", 0, 6, 4)],
           [(S + "phone-distant.mp3", 0, -4, 0, 3.1), (S + "phone-distant.mp3", 3.2, -4, 0, 2.8), (V + "s46/215-jack-i-m-sorry.mp3", 3.6, 0)]),
    "5a": (11, [(S + "loop-inn-night.mp3", 0, 3.3, 9), (S + "loop-window-rain.mp3", 0, 11, -2, 2500), (S + "amb-room-tone.mp3", 3.3, 11, 4)],
           [(S + "main-switch-blackout.mp3", 3.05, 0, 0, 1.0), (S + "smg-burst-suppressed.mp3", 4.5, -2, 0, 1.2), (S + "vending-machine-buzz.mp3", 6.5, -16), (S + "vending-machine-buzz.mp3", 8.4, -18), (V + "s45/180-vendingmachine-thank-you-very-much.mp3", 6.9, 0),
            (S + "festival/struggle-gun-drop.mp3", 8.85, 10, 1.1, 3.2)]),
    "5b": (5, [(S + "loop-window-rain.mp3", 0, 5, -8, 2500), (S + "amb-room-tone.mp3", 0, 5, 4), (S + "vending-hum.mp3", 2.3, 5, -16)],
           [(S + "phone.mp3", .2, -3, 0, 3.0), (S + "phone.mp3", 3.4, -5, 0, 1.55)]),
}

if __name__ == "__main__":
    for name, (sec, beds, sounds) in TAKES.items():
        if sys.argv[1:] and name not in sys.argv[1:]: continue
        mix = np.zeros(sec * SR)
        for src, a, b, db, *hz in beds:
            y = read(src); n = int((b - a) * SR); y = np.tile(y, n // len(y) + 2)[SR // 2: SR // 2 + n]
            if hz: y = low(y, hz[0])
            mix[int(a * SR): int(a * SR) + n] += fades(y, .02, .02) * 10 ** (db / 20)
        for src, at, db, *cut in sounds:
            y = read(src)
            if cut: y = y[int(cut[0] * SR): int(cut[1] * SR)]
            if len(cut) > 2: y = low(y, cut[2])
            i = int(at * SR); y = fades(y, .004, .06)[: len(mix) - i]; mix[i: i + len(y)] += y * 10 ** (db / 20)
        mix = fades(mix, .02, .05); mix *= min(1, .89 / np.abs(mix).max())
        out = HERE / f"take-{name}-track.mp3"
        subprocess.run(["ffmpeg", "-nostdin", "-v", "error", "-y", "-f", "f32le", "-ar", str(SR), "-ac", "1", "-i", "-", "-c:a", "libmp3lame", "-b:a", "192k", str(out)], input=mix.astype(np.float32).tobytes(), check=True)
        w = SR // 2; print(name, f"{sec} s, every 0.5 s:", " ".join(f"{20 * np.log10(np.sqrt(np.mean(mix[i: i + w] ** 2)) + 1e-9):.0f}" for i in range(0, len(mix), w)))
