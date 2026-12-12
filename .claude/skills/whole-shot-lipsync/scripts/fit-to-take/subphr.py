"""Split chosen phrases at the dips inside them and find each part in the take.
   subphr.py <take> <align.json> <clip>:<phrase>[:<half_ms>] ... [--write]
Dips: 10 ms RMS below the file's peak - 26 dB for >= 40 ms; parts under 0.2 s join their neighbour. Each part is searched
+-half_ms (default 350) around its phrase's lag. --write replaces the phrase by its parts in align.json."""
import json, os, subprocess, sys
import numpy as np
take, aj = sys.argv[1], sys.argv[2]
specs = [a for i, a in enumerate(sys.argv[3:], 3) if not a.startswith("--") and sys.argv[i - 1] not in ("--db", "--min")]
PUB = os.path.abspath(os.path.join(os.path.dirname(__file__), "../../../../../public"))
def pcm(p, band):
    af = ["-af", "highpass=f=300,lowpass=f=3000"] if band else []
    raw = subprocess.run(["ffmpeg", "-v", "error", "-i", p, "-ac", "1", "-ar", "16000", *af, "-f", "f32le", "-"], capture_output=True, check=True).stdout
    return np.frombuffer(raw, np.float32).astype(np.float64)
env = lambda x: np.convolve(np.abs(x), np.ones(800) / 800, mode="same")[::160]
a = env(pcm(take, True))
data = json.load(open(aj)); by = {L["id"]: L for L in data}
for sp in specs:
    parts = sp.split(":"); cid, k = parts[0], int(parts[1]); half = int(parts[2]) if len(parts) > 2 else 350
    centre = int(parts[3]) if len(parts) > 3 else None
    L = by[cid]; p = L["phrases"][k]; t0 = round(L["takeMs"] / 10)
    x = pcm(PUB + L["src"], False)
    rms = np.sqrt(np.convolve(x ** 2, np.ones(160) / 160, mode="same")[::160] + 1e-12)
    db = 20 * np.log10(rms / rms.max())
    v = env(pcm(PUB + L["src"], True))
    s, e = int(round(p["s"] * 100)), int(round(p["e"] * 100))
    DB = float(sys.argv[sys.argv.index("--db") + 1]) if "--db" in sys.argv else -26
    MIN = int(sys.argv[sys.argv.index("--min") + 1]) if "--min" in sys.argv else 4
    low = db[s:e] < DB
    cuts, i = [], 0
    while i < len(low):
        if low[i]:
            j = i
            while j < len(low) and low[j]: j += 1
            if j - i >= MIN and i > 0 and j < len(low): cuts.append((s + i, s + j))
            i = j
        else: i += 1
    bounds = [s] + [c for c in cuts for c in c] + [e]
    segs = [(bounds[2 * m], bounds[2 * m + 1]) for m in range(len(bounds) // 2)]
    merged = []
    for g in segs:
        if merged and (g[1] - g[0] < 20 or merged[-1][1] - merged[-1][0] < 20): merged[-1] = (merged[-1][0], g[1])
        else: merged.append(g)
    out = []
    for (gs, ge) in merged:
        seg = v[max(0, gs - 3):ge + 3]
        best = (-2, 0)
        c0 = p["lag"] if centre is None else centre
        for lag in range(int((c0 - half) / 10), int((c0 + half) / 10) + 1):
            j = t0 + max(0, gs - 3) + lag
            if 0 <= j and j + len(seg) <= len(a):
                r = np.corrcoef(seg, a[j:j + len(seg)])[0, 1]
                if r > best[0]: best = (r, lag * 10)
        out.append({"s": gs / 100, "e": ge / 100, "lag": best[1], "r": round(best[0], 2), "sub": True})
        print(f"{cid} p{k} part {gs/100:.2f}-{ge/100:.2f}: lag {best[1]:+d} r {best[0]:.2f}   (take {(L['takeMs'] + gs*10 + best[1])/1000:.2f}s)")
    if "--write" in sys.argv:
        L["phrases"] = L["phrases"][:k] + out + L["phrases"][k + 1:]
if "--write" in sys.argv: json.dump(data, open(aj, "w"), indent=1)
