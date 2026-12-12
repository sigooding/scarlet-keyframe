"""Phrase-level alignment of the film's voice lines to a take's own sound.
   phrases.py <take.mp4> <runs.json> <run name> <out.json> [--search S]
Each line's voice file is split into phrases at pauses (>= 150 ms below the file's peak - 40 dB). Each phrase is then
found in the take's sound by envelope correlation (300-3000 Hz, 50 ms window, 10 ms steps), searching +-S seconds
(default 2.5) around where the track had it. Prints, per phrase, the best lag and r, and the runner-up."""
import json, os, subprocess, sys
import numpy as np
take, runs, name, out = sys.argv[1:5]
S = float(sys.argv[sys.argv.index("--search") + 1]) if "--search" in sys.argv else 2.5
ROOT = os.path.abspath(os.path.join(os.path.dirname(__file__), "../../../../../public"))
def pcm(p, sr, band):
    af = ["-af", "highpass=f=300,lowpass=f=3000"] if band else []
    raw = subprocess.run(["ffmpeg", "-v", "error", "-i", p, "-ac", "1", "-ar", str(sr), *af, "-f", "f32le", "-"], capture_output=True, check=True).stdout
    return np.frombuffer(raw, np.float32).astype(np.float64)
def env(x, sr):  # 50 ms moving average of |x|, every 10 ms
    w = int(sr * 0.05); h = int(sr * 0.01)
    return np.convolve(np.abs(x), np.ones(w) / w, mode="same")[::h]
def dbs(x, sr):  # 20 ms RMS in dB, every 10 ms
    w = int(sr * 0.02); h = int(sr * 0.01)
    return 10 * np.log10(np.convolve(x * x, np.ones(w) / w, mode="same")[::h] + 1e-12)
def phrases_of(x, sr, gap=15, minlen=6):
    d = dbs(x, sr); loud = d > d.max() - 40
    runs_, i = [], 0
    while i < len(loud):
        if loud[i]:
            j = i
            while j < len(loud) and loud[j]: j += 1
            runs_.append([i, j]); i = j
        else: i += 1
    merged = []
    for r in runs_:
        if merged and r[0] - merged[-1][1] < gap: merged[-1][1] = r[1]
        else: merged.append(r)
    # a tiny blip (click, lip smack) joins its nearer neighbour
    out_ = []
    for r in merged:
        if r[1] - r[0] < minlen and out_: out_[-1][1] = r[1]
        else: out_.append(r)
    return out_  # in 10 ms steps
a = env(pcm(take, 16000, True), 16000)
R = json.load(open(runs))[name]
res = []
for L in R["voices"]:
    t0 = round(L["takeMs"] / 10)  # 10 ms steps on the take clock
    x16 = pcm(ROOT + L["src"], 16000, True); v = env(x16, 16000)
    full = pcm(ROOT + L["src"], 44100, False)
    ph = phrases_of(full, 44100)
    if t0 + len(v) < 0 or t0 > len(a): continue
    rows = []
    for (s, e) in ph:
        s0, e0 = max(0, s - 5), min(len(v), e + 5)
        seg = v[s0:e0]
        cands = []
        for lag in range(-int(S * 100), int(S * 100) + 1):
            j0 = t0 + s0 + lag
            if j0 < 0 or j0 + len(seg) > len(a): continue
            w = a[j0:j0 + len(seg)]
            if w.std() == 0 or seg.std() == 0: continue
            cands.append((float(np.corrcoef(seg, w)[0, 1]), lag * 10))
        cands.sort(reverse=True)
        best = cands[0] if cands else (0, 0)
        # runner-up: best lag at least 150 ms away from the best
        second = next((c for c in cands if abs(c[1] - best[1]) >= 150), (0, 0))
        rows.append(dict(s=s / 100, e=e / 100, lag=best[1], r=round(best[0], 2), lag2=second[1], r2=round(second[0], 2)))
    res.append(dict(id=L["id"], src=L["src"], anchorId=L["anchorId"], offsetMs=L["offsetMs"], takeMs=L["takeMs"], durationMs=L["durationMs"], phrases=rows))
    print(f"{L['id']} {L['src'].split('/')[-1][:44]:44s} @{L['takeMs']/1000:6.2f}s")
    for r in rows:
        flag = "" if r["r"] >= 0.85 and r["r"] - r["r2"] >= 0.1 else "  <-- check"
        print(f"    {r['s']:5.2f}-{r['e']:5.2f}  lag {r['lag']:+5d} r {r['r']:.2f}   2nd {r['lag2']:+5d} r {r['r2']:.2f}{flag}")
json.dump(res, open(out, "w"), indent=1)
