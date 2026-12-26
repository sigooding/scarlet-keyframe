#!/usr/bin/env python3
"""The lobby take's own sound for the film (the raid, take 2, 26 Dec 2026): Mr. Noda's line taken out (the film plays its own
recording of it) and the quiet parts lifted, so the door and the boots carry under the music while the burst and the glass
stay about where the film's own effects were. scripts/festival/take_sound.py fills a line at the level either side of it;
here the right side is the gun being raised, so the filling came out too loud, and this fills it at the room's own level.

    python3 -I takes/plans-and-sketches/fix-scripts/raid-lobby-sound.py takes/happywan-inn/raid-take-2-lobby-12s.mp4 public/film/sfx/festival/raid-lobby.mp3"""
import subprocess
import sys

import numpy as np

SR = 48000
LINE, QUIET, X = (4.84, 5.82), (4.28, 4.80), .06       # his line; the room with nobody moving; crossfades
# seconds on the take's clock, and the lift in dB; straight lines between them
LIFT = [(0, 12), (3.2, 12), (3.3, 8), (5.8, 8), (6.22, 1.2), (7.3, 1.2), (7.8, 5), (8.1, 5), (8.24, 1.2), (9.2, 1.2), (9.9, 7), (10.02, 14.5), (12.1, 14.5)]
raw = subprocess.run(["ffmpeg", "-nostdin", "-v", "error", "-i", sys.argv[1], "-vn", "-ac", "2", "-ar", str(SR), "-f", "f32le", "-"], capture_output=True, check=True).stdout
x = np.frombuffer(raw, np.float32).astype(np.float64).reshape(-1, 2).copy()
s = lambda sec: int(round(sec * SR))
n, f = s(X), np.sin(np.linspace(0, np.pi / 2, s(X)))[:, None]
q = x[s(QUIET[0]):s(QUIET[1])]
loop = q.copy()
while len(loop) < s(LINE[1] - LINE[0]) + 2 * n:        # forwards, then backwards, so no join repeats
    q = q[::-1]
    loop = np.vstack([loop[:-n], loop[-n:] * f[::-1] + q[:n] * f, q[n:]])
a, b = s(LINE[0]) - n, s(LINE[1]) + n
fill = loop[:b - a].copy()
fill[:n] = fill[:n] * f + x[a:a + n] * f[::-1]
fill[-n:] = fill[-n:] * f[::-1] + x[b - n:b] * f
x[a:b] = fill
y = x * 10 ** (np.interp(np.arange(len(x)) / SR, *zip(*LIFT)) / 20)[:, None]
y[-s(.12):] *= np.linspace(1, 0, s(.12))[:, None]
peak = np.abs(y).max()
y = np.where(np.abs(y) > .8, np.sign(y) * (.8 + .17 * np.tanh((np.abs(y) - .8) / .17)), y)  # the loudest peaks rounded off
subprocess.run(["ffmpeg", "-nostdin", "-v", "error", "-y", "-f", "f32le", "-ac", "2", "-ar", str(SR), "-i", "-", "-map_metadata", "-1", "-c:a", "libmp3lame", "-b:a", "192k", sys.argv[2]],
               input=y.astype(np.float32).tobytes(), check=True)
print(f"peak before rounding {peak:.2f}, {len(y) / SR:.2f} s")
