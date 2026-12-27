#!/usr/bin/env python3
"""The yard takes' own sound for the film (the raid, takes 6a and 6b, 27 Dec 2026): the shots and the crash brought to the level
of the effects they replace, and the quiet parts (rain, steps, his fall) lifted so they carry under the music. No credits.

    python3 -I takes/plans-and-sketches/fix-scripts/raid-yard-sound.py takes/happywan-inn/raid-take-6a-yard-5s.mp4 public/film/sfx/festival/raid-yard-1.mp3 \\
        0:6 .92:6 .99:0 1.42:0 1.6:6 2.35:6 2.45:5 2.92:5 2.99:-1.5 4.35:-1.5 4.5:6 tail=.4
    python3 -I takes/plans-and-sketches/fix-scripts/raid-yard-sound.py takes/happywan-inn/raid-take-6b-gate-9s.mp4 public/film/sfx/festival/raid-yard-2.mp3 \\
        0:2 .36:2 .42:0 .55:4 2.2:4 2.7:8 9.1:8 words=5.45-5.88,5.98-6.78,7.55-8.55 quiet=3.3-4.6 tail=.4 gain=-2

Each pair is a time in the take and the change in dB there, with straight lines between them.
words=a-b,c-d   spoken words to take out (the film plays its own recording of them), filled with the scene's own rain
quiet=a-b       from here, where nothing but the rain is heard
tail=s          the last s seconds, turned over, fade away over the next shot, so the rain doesn't stop with the cut
gain=dB         the whole sound up or down at the end, to keep the loudest peak below zero"""
import subprocess, sys
import numpy as np

SR = 48000
curve = [tuple(float(v) for v in a.split(":")) for a in sys.argv[3:] if ":" in a]
opt = dict(a.split("=") for a in sys.argv[3:] if "=" in a)
span = lambda t: tuple(int(float(v) * SR) for v in t.split("-"))
raw = subprocess.run(["ffmpeg", "-nostdin", "-v", "error", "-i", sys.argv[1], "-vn", "-ac", "2", "-ar", str(SR), "-f", "f32le", "-"], capture_output=True, check=True).stdout
x = np.frombuffer(raw, np.float32).astype(np.float64).reshape(-1, 2).copy()
n = int(.06 * SR); f = np.sin(np.linspace(0, np.pi / 2, n))[:, None]  # crossfades
for w in filter(None, opt.get("words", "").split(",")):
    (a, b), (c, d) = span(w), span(opt["quiet"])
    a, b, q = a - n, b + n, x[c:d]; loop = q.copy()
    while len(loop) < b - a:  # forwards, then backwards, so no join repeats
        q = q[::-1]; loop = np.vstack([loop[:-n], loop[-n:] * f[::-1] + q[:n] * f, q[n:]])
    fill = loop[:b - a].copy(); fill[:n] = fill[:n] * f + x[a:a + n] * f[::-1]; fill[-n:] = fill[-n:] * f[::-1] + x[b - n:b] * f
    x[a:b] = fill
y = x * 10 ** (np.interp(np.arange(len(x)) / SR, *zip(*curve)) / 20)[:, None]
tail = int(float(opt.get("tail", 0)) * SR)
if tail: y = np.concatenate([y, y[::-1][:tail]])
n, i = tail or int(.08 * SR), int(.02 * SR); y[:i] *= np.linspace(0, 1, i)[:, None]; y[-n:] *= np.cos(np.linspace(0, np.pi / 2, n))[:, None]
peak = np.abs(y).max()
y = np.where(np.abs(y) > .8, np.sign(y) * (.8 + .17 * np.tanh((np.abs(y) - .8) / .17)), y)  # the loudest peaks rounded off
y = y * 10 ** (float(opt.get("gain", 0)) / 20)
subprocess.run(["ffmpeg", "-nostdin", "-v", "error", "-y", "-f", "f32le", "-ac", "2", "-ar", str(SR), "-i", "-", "-map_metadata", "-1", "-c:a", "libmp3lame", "-b:a", "192k", sys.argv[2]],
               input=y.astype(np.float32).tobytes(), check=True)
w = int(.25 * SR); print(f"{len(y) / SR:.2f} s, peak before rounding {peak:.2f}, level every 0.25 s:",
                         " ".join(f"{20 * np.log10(np.sqrt(np.mean(y[i:i + w] ** 2)) + 1e-9):.0f}" for i in range(0, len(y) - w // 2, w)))
