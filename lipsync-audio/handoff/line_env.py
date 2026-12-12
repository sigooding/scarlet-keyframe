"""Per line: does the take's sound carry this line of the track, and where? Speech-band envelopes, +-1.5 s search."""
import json, subprocess, sys
import numpy as np
take, track, linesjson, offset = sys.argv[1], sys.argv[2], sys.argv[3], float(sys.argv[4])
SR = 8000
def pcm(p):
    raw = subprocess.run(["ffmpeg","-v","error","-i",p,"-ac","1","-ar",str(SR),"-af","highpass=f=300,lowpass=f=3000","-f","s16le","-"],capture_output=True,check=True).stdout
    return np.frombuffer(raw,np.int16).astype(np.float32)
def env(x):
    e = np.convolve(np.abs(x), np.ones(400)/400, mode="same")  # 50 ms smoothing
    return e[::80]  # 100 Hz
a, b = env(pcm(take)), env(pcm(track))
lines = json.load(open(linesjson))["lines"]
for L in lines:
    s, e = (L["startMs"]/1000 - offset), (L["endMs"]/1000 - offset)
    if e <= 0 or s >= len(b)/100: continue
    s = max(s, 0); i0, i1 = int(s*100), min(int(e*100), len(b))
    seg = b[i0:i1]
    best = (-2, 0)
    for lag in range(-150, 151):
        j0, j1 = i0+lag, i1+lag
        if j0 < 0 or j1 > len(a): continue
        r = np.corrcoef(seg, a[j0:j1])[0,1]
        if r > best[0]: best = (r, lag)
    r0 = np.corrcoef(seg, a[i0:i1])[0,1] if i1 <= len(a) else float("nan")
    print(f"{L['speaker']:7s} {s:6.2f}-{e:6.2f}  r@0 {r0:+.2f}  best {best[0]:+.2f} at {best[1]*10:+5d} ms  {L['src'].split('/')[-1][:40]}")
