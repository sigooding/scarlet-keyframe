#!/usr/bin/env python3
"""The song for the titles: python3 song.py <out.wav> [leave join]. It plays to `leave` seconds and goes on from `join`, into its own ending.
The two places are the same music (69.99 and 188.32 s: the closest match of every pair, by harmony and beat); the join is set to the sample by the loudest match and crossfaded over 60 ms."""
import subprocess, sys
from pathlib import Path
import numpy as np
SR = 48000; ROOT = Path(__file__).resolve().parents[3]
raw = subprocess.run(["ffmpeg", "-nostdin", "-v", "error", "-i", str(ROOT / "public/film/audio/title-song.mp3"), "-map", "0:a:0", "-ac", "2", "-ar", str(SR), "-f", "f32le", "-"], capture_output=True, check=True).stdout
a = np.frombuffer(raw, np.float32).reshape(-1, 2); m = a.mean(1)
leave, join = (float(x) for x in (sys.argv[2:4] or (69.99, 188.32)))
A, B = round(leave * SR), round(join * SR); w = SR; ref = m[A - w:A + w]; r = int(.15 * SR)          # 2 s round the join, moved by up to 150 ms
seg = m[B - w - r:B + w + r]; n = 1 << (len(seg) + len(ref)).bit_length()
c = np.fft.irfft(np.fft.rfft(seg, n) * np.conj(np.fft.rfft(ref, n)), n)[:2 * r + 1]
e = np.sqrt(np.convolve(seg ** 2, np.ones(len(ref)), "valid")[:2 * r + 1] * (ref ** 2).sum()); k = int(np.argmax(c / e)); B += k - r
env = np.abs(m[A - int(.4 * SR):A + int(.4 * SR)]); hop = 480; q = np.sqrt((env[:len(env) // hop * hop].reshape(-1, hop) ** 2).mean(1)); s = (int(np.argmin(np.convolve(q, np.ones(6) / 6, "same")[4:-4])) + 4) * hop - int(.4 * SR); A += s; B += s   # at the quietest moment near it
f = int(.03 * SR); x = np.linspace(0, 1, 2 * f)[:, None]; mid = a[A - f:A + f] * np.cos(x * np.pi / 2) + a[B - f:B + f] * np.sin(x * np.pi / 2)
out = np.concatenate([a[:A - f], mid, a[B + f:]])
subprocess.run(["ffmpeg", "-nostdin", "-v", "error", "-y", "-f", "f32le", "-ar", str(SR), "-ac", "2", "-i", "-", "-c:a", "pcm_s16le", sys.argv[1]], input=out.astype(np.float32).tobytes(), check=True)
print(f"leaves at {A / SR:.3f} s, joins at {B / SR:.3f} s, waveform match {c[k] / e[k]:.2f} ({(k - r) / SR * 1000:+.1f} ms), {len(out) / SR:.2f} s")
