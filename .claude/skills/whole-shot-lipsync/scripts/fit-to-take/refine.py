"""Refine chosen phrases' lags in a narrow window around a centre (from the transcript), by envelope and log-mel match.
   refine.py <take> <align.json> <clip>:<phrase>:<centre_ms>:<half_ms> ... [--write]"""
import json, os, subprocess, sys
import numpy as np
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
take, aj = sys.argv[1], sys.argv[2]
specs = [a for a in sys.argv[3:] if not a.startswith("--")]
PUB = os.path.abspath(os.path.join(os.path.dirname(__file__), "../../../../../public"))
def pcm(p, sr, band):
    af = ["-af", "highpass=f=300,lowpass=f=3000"] if band else []
    raw = subprocess.run(["ffmpeg", "-v", "error", "-i", p, "-ac", "1", "-ar", str(sr), *af, "-f", "f32le", "-"], capture_output=True, check=True).stdout
    return np.frombuffer(raw, np.float32).astype(np.float64)
def env(x):
    return np.convolve(np.abs(x), np.ones(800) / 800, mode="same")[::160]
a = env(pcm(take, 16000, True))
from melmatch_lib import logmel
T = logmel(pcm(take, 16000, False))
data = json.load(open(aj)); by = {L["id"]: L for L in data}
for sp in specs:
    cid, k, c, h = sp.split(":"); k, c, h = int(k), int(c), int(h)
    L = by[cid]; p = L["phrases"][k]; t0 = round(L["takeMs"] / 10)
    v = env(pcm(PUB + L["src"], 16000, True)); V = logmel(pcm(PUB + L["src"], 16000, False))
    s, e = int(p["s"] * 100), int(p["e"] * 100)
    s0, e0 = max(0, s - 5), min(len(v), e + 5)
    seg = v[s0:e0]; e1 = min(e, len(V)); ms = V[s:e1].ravel(); ms = (ms - ms.mean()) / (ms.std() + 1e-9)
    best_e, best_m = (-2, 0), (-2, 0)
    for lag in range(int((c - h) / 10), int((c + h) / 10) + 1):
        j = t0 + s0 + lag
        if 0 <= j and j + len(seg) <= len(a):
            r = np.corrcoef(seg, a[j:j + len(seg)])[0, 1]
            if r > best_e[0]: best_e = (r, lag * 10)
        j = t0 + s + lag
        if 0 <= j and j + (e1 - s) <= len(T):
            w = T[j:j + e1 - s].ravel(); w = (w - w.mean()) / (w.std() + 1e-9)
            r = float((ms * w).mean())
            if r > best_m[0]: best_m = (r, lag * 10)
    print(f"{cid} p{k} {p['s']:.2f}-{p['e']:.2f}: was {p['lag']:+d} (r {p['r']})  env {best_e[1]:+d} (r {best_e[0]:.2f})  mel {best_m[1]:+d} (r {best_m[0]:.2f})")
    if "--write" in sys.argv:
        p["lag"], p["r"], p["refined"] = best_e[1], round(best_e[0], 2), f"centre {c} +-{h}; mel {best_m[1]} r {best_m[0]:.2f}"
if "--write" in sys.argv: json.dump(data, open(aj, "w"), indent=1)
