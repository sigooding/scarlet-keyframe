"""Second opinion on phrase lags: match each phrase's log-mel spectrogram (40 bands, 10 ms) against the take's.
   melmatch.py <take.mp4> <align.json> [--search S]   prints envelope lag vs mel lag per phrase"""
import json, os, subprocess, sys
import numpy as np
take, aj = sys.argv[1], sys.argv[2]
S = float(sys.argv[sys.argv.index("--search") + 1]) if "--search" in sys.argv else 2.5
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
T = logmel(pcm(take))
for L in json.load(open(aj)):
    V = logmel(pcm(PUB + L["src"]))
    t0 = round(L["takeMs"] / 10)
    print(f"{L['id']} {L['src'].split('/')[-1][:42]:42s} @{L['takeMs']/1000:6.2f}s")
    for p in L["phrases"]:
        s, e = int(p["s"] * 100), min(int(p["e"] * 100), len(V))
        seg = V[s:e].ravel(); seg = (seg - seg.mean()) / (seg.std() + 1e-9)
        best = []
        for lag in range(-int(S * 100), int(S * 100) + 1):
            j = t0 + s + lag
            if j < 0 or j + (e - s) > len(T): continue
            w = T[j:j + e - s].ravel(); w = (w - w.mean()) / (w.std() + 1e-9)
            best.append((float((seg * w).mean()), lag * 10))
        best.sort(reverse=True)
        b1 = best[0]; b2 = next((c for c in best if abs(c[1] - b1[1]) >= 150), (0, 0))
        agree = "ok" if abs(b1[1] - p["lag"]) <= 40 else "DIFFERS"
        print(f"    {p['s']:5.2f}-{p['e']:5.2f}  env {p['lag']:+5d} (r {p['r']:.2f})   mel {b1[1]:+5d} (r {b1[0]:.2f}, 2nd {b2[1]:+5d} r {b2[0]:.2f})  {agree}")
