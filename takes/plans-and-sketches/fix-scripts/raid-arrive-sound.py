#!/usr/bin/env python3
"""Take 1's sound for the film (the raid: the men arrive, 27 Dec 2026), one file across four shots. No credits.

    python3 -I takes/plans-and-sketches/fix-scripts/raid-arrive-sound.py takes/happywan-inn/raid-take-1-arrive-9s.mp4 public/film/sfx/gravel-tyres.mp3 public/film/sfx/festival/raid-arrive.mp3

The take's own rain, engines and car doors play with its three shots. It has hardly any gravel in it, and "tyres on gravel" is what
wakes Jack: so the film's own gravel-tyres.mp3 lies softly under the first shot, and goes on through the wall, dull, while he wakes
(the shot in between, over the take's rain as his window lets it in)."""
import subprocess, sys
import numpy as np
from scipy.signal import butter, sosfiltfilt

SR = 48000
rd = lambda f: np.frombuffer(subprocess.run(["ffmpeg", "-nostdin", "-v", "error", "-i", f, "-vn", "-ac", "2", "-ar", str(SR), "-f", "f32le", "-"], capture_output=True, check=True).stdout, np.float32).astype(np.float64).reshape(-1, 2)
take, gravel = rd(sys.argv[1]), rd(sys.argv[2])
F = lambda frames: round(frames / 24 * SR)
S = lambda s: round(s * SR)
db = lambda v: 10 ** (v / 20)
curve = lambda n, *pts: db(np.interp(np.arange(n) / SR, *zip(*pts)))[:, None]
dull = lambda x, hz: sosfiltfilt(butter(1, hz, "low", fs=SR, output="sos"), x, axis=0)
A, B, C, D = F(93), F(67), F(54), F(57)  # the film's lengths: the cars, Jack wakes, from his window, at the door

def under(n, src, start):  # n samples of src from start seconds, silence after its end
    p = src[S(start):S(start) + n]; return np.vstack([p, np.zeros((n - len(p), 2))])

cars = take[:A] * curve(A, (0, 3), (4, 3)) + under(A, gravel, .9) * db(-7)
rain = take[S(4.35):S(6.1)]; n = S(.2); f = np.sin(np.linspace(0, np.pi / 2, n))[:, None]
bed = rain.copy()
while len(bed) < B: rain = rain[::-1]; bed = np.vstack([bed[:-n], bed[-n:] * f[::-1] + rain[:n] * f, rain[n:]])
wakes = bed[:B] * db(5) + dull(under(B, gravel, 1.7), 900) * curve(B, (0, 0), (1.7, 0), (2.5, -14), (2.8, -40))
window = take[F(93):F(93) + C] * curve(C, (0, 1), (.3, 1), (.55, 5), (3, 5))
door = take[F(160):F(160) + D] * curve(D, (0, 0), (.3, 0), (.55, 7), (3, 7))
out, n = cars, S(.012); f = np.linspace(0, 1, n)[:, None]  # each change of place falls on its cut, without a click
for part in (wakes, window, door):
    part[:n] *= f; out[-n:] *= f[::-1]; out = np.vstack([out, part])
tail = S(.4); end = out[::-1][:tail] * np.cos(np.linspace(0, np.pi / 2, tail))[:, None]  # the rain dies away over the next shot
out = np.vstack([out, end]); out[:S(.02)] *= np.linspace(0, 1, S(.02))[:, None]
print(f"{len(out) / SR:.2f} s, peak {np.abs(out).max():.2f}")
subprocess.run(["ffmpeg", "-nostdin", "-v", "error", "-y", "-f", "f32le", "-ac", "2", "-ar", str(SR), "-i", "-", "-map_metadata", "-1", "-c:a", "libmp3lame", "-b:a", "192k", sys.argv[3]],
               input=np.clip(out, -.98, .98).astype(np.float32).tobytes(), check=True)
w = S(.25); print("level every 0.25 s:", " ".join(f"{20 * np.log10(np.sqrt(np.mean(out[i:i + w] ** 2)) + 1e-9):.0f}" for i in range(0, len(out) - w // 2, w)))
