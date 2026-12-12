"""Second opinion on phrase lags: match each phrase's log-mel spectrogram (40 bands, 10 ms) against the take's.
   melmatch.py <take.mp4> <align.json> [--search S]   prints envelope lag vs mel lag per phrase"""
import json, os, subprocess, sys
import numpy as np
PUB = os.path.abspath(os.path.join(os.path.dirname(__file__), "../../../../../public"))
SR = 16000
def pcm(p):
    raw = subprocess.run(["ffmpeg", "-v", "error", "-i", p, "-ac", "1", "-ar", str(SR), "-f", "f32le", "-"], capture_output=True, check=True).stdout
    return np.frombuffer(raw, np.float32).astype(np.float64)
def melfb(n=40, nfft=512, lo=100, hi=7000):
    m = lambda f: 2595 * np.log10(1 + f / 700); im = lambda x: 700 * (10 ** (x / 2595) - 1)
    pts = im(np.linspace(m(lo), m(hi), n + 2)); bins = np.floor((nfft + 1) * pts / SR).astype(int)
    fb = np.zeros((n, nfft // 2 + 1))
    for i in range(n):
        a, b, c = bins[i], bins[i + 1], bins[i + 2]
        fb[i, a:b] = (np.arange(a, b) - a) / max(1, b - a); fb[i, b:c] = (c - np.arange(b, c)) / max(1, c - b)
    return fb
FB = melfb()
def logmel(x):
    w, h = 400, 160
    n = 1 + (len(x) - w) // h
    idx = np.arange(w)[None, :] + h * np.arange(n)[:, None]
    fr = x[idx] * np.hanning(w)
    spec = np.abs(np.fft.rfft(fr, 512)) ** 2
    lm = np.log(spec @ FB.T + 1e-8)
    return lm - lm.mean(0)  # per-band mean removal (channel/level differences)
