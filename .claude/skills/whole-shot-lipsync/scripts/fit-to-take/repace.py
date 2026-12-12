"""Fit the film's lines to a take: rebuild each line from its own recording with the take's pauses, move it to where the
take says it, move its subtitles with it, and give the shots the take's cuts.
   repace.py <work> <name>   (reads <work>/runs.json, <work>/align/<name>.json and <work>/plan.json; writes
                             <work>/plan-out/<name>.json, the voice files, and <work>/plan-out/<name>-voices.wav: the
                             run's lines at their new times, for checking against the take with slide.py)
plan.json[name]: {"shots": [ids in the take, in order], "frames": {id: frames}, "lines": [clip ids], "lags": {clip id: [lag ms
per phrase]} (optional overrides), "write": true to write the voice files into public/}"""
import json, os, re, subprocess, sys
import numpy as np
PUB = os.path.abspath(os.path.join(os.path.dirname(__file__), "../../../../../public"))
HW, name = sys.argv[1], sys.argv[2]
R = json.load(open(f"{HW}/runs.json"))[name]
A = {L["id"]: L for L in json.load(open(f"{HW}/align/{name}.json"))}
P = json.load(open(f"{HW}/plan.json"))[name]
SR = 44100
FPS = 24
def decode(p):
    raw = subprocess.run(["ffmpeg", "-v", "error", "-i", p, "-ac", "1", "-ar", str(SR), "-f", "f32le", "-"], capture_output=True, check=True).stdout
    return np.frombuffer(raw, np.float32).astype(np.float64)

# shots: old and new starts on the take clock (ms)
byid = {s["id"]: s for s in R["shots"]}
old_start = {s["id"]: s["takeFrame"] * 1000 / FPS for s in R["shots"]}
new_start, at = {}, 0
for sid in P["shots"]:
    new_start[sid] = at * 1000 / FPS
    at += P["frames"][sid]
new_len = {sid: P["frames"][sid] for sid in P["shots"]}
# a split shot (nw_bX~fcN pieces) is one beat for its subtitles and its lines: its pieces' frames add up
base = lambda s: s.split("~")[0]
beats = list(dict.fromkeys(base(s) for s in P["shots"]))
beat_old_start = {b: old_start[b] for b in beats}
beat_new_start = {b: new_start[b] for b in beats}
beat_old_len = {b: sum(byid[s]["frames"] for s in byid if base(s) == b) for b in beats}
beat_new_len = {b: sum(P["frames"][s] for s in P["shots"] if base(s) == b) for b in beats}

out = {"clipPatches": {}, "textPatches": {}, "retimeShots": {}, "pieces": {}, "lines": []}
for b in beats:
    if beat_new_len[b] != beat_old_len[b]: out["retimeShots"][b] = beat_new_len[b]
for s in P["shots"]:
    if "~" in s or any(x.startswith(s + "~") for x in P["shots"]): out["pieces"][s] = P["frames"][s]

# lines
mix = np.zeros(int(SR * (at / FPS + 3)))
mapping = {}  # clip id -> list of (old_start_ms, old_end_ms, lag_ms) per phrase, on the take clock
for cid in P["lines"]:
    L = A[cid]
    ph = L["phrases"]
    lags = P.get("lags", {}).get(cid) or [p["lag"] for p in ph]
    # gaps only: a part may close the pause before it (less 20 ms) but never run into the part before; the closest fit
    # to the wanted lags under that rule (pool-adjacent-violators on the lags plus the pauses' slack)
    slack = [0.0]
    for k in range(len(ph) - 1): slack.append(slack[-1] + max(0.0, (ph[k + 1]["s"] - ph[k]["e"]) * 1000 - 20))
    blocks = []
    for k in range(len(ph)):
        blocks.append([lags[k] + slack[k], 1])
        while len(blocks) > 1 and blocks[-2][0] / blocks[-2][1] > blocks[-1][0] / blocks[-1][1]:
            sm, c = blocks.pop(); blocks[-1][0] += sm; blocks[-1][1] += c
    fit = [b[0] / b[1] for b in blocks for _ in range(b[1])]
    fitted = [round(fit[k] - slack[k]) for k in range(len(ph))]
    if fitted != list(lags): print(f"  {cid}: wanted {list(lags)} -> fitted {fitted}")
    lags = fitted
    x = decode(PUB + L["src"])
    t0 = L["takeMs"]
    mapping[cid] = [(t0 + p["s"] * 1000, t0 + p["e"] * 1000, lg) for p, lg in zip(ph, lags)]
    repaced = max(lags) - min(lags) > 20
    if repaced:
        # cut at the middle of each pause; segment k moves by lags[k] - lags[0]
        cuts = [0] + [int(SR * (ph[k - 1]["e"] + ph[k]["s"]) / 2) for k in range(1, len(ph))] + [len(x)]
        segs = [(int(cuts[k] + SR * (lags[k] - lags[0]) / 1000), x[cuts[k]:cuts[k + 1]].copy()) for k in range(len(ph))]
        n = max(st + len(sg) for st, sg in segs)
        y = np.zeros(n)
        fade = int(SR * 0.01)
        for k, (st, sg) in enumerate(segs):
            if k > 0: sg[:fade] *= np.linspace(0, 1, fade)
            if k < len(segs) - 1: sg[-fade:] *= np.linspace(1, 0, fade)
            prev_end = segs[k - 1][0] + len(segs[k - 1][1]) if k else 0
            if k and st < prev_end and (prev_end - st) > int(SR * ((ph[k]["s"] - ph[k - 1]["e"]) * 0.95)):
                print(f"  !! {cid}: phrase {k} would overlap phrase {k-1}'s voice")
            y[st:st + len(sg)] += sg
        stem = L["src"].rsplit(".", 1)[0]
        src = f"{stem}-repaced.mp3"
        if P.get("write"):
            subprocess.run(["ffmpeg", "-v", "error", "-y", "-f", "f32le", "-ar", str(SR), "-ac", "1", "-i", "-", "-c:a", "libmp3lame", "-b:a", "128k", PUB + src],
                           input=y.astype(np.float32).tobytes(), check=True)
            dec = decode(PUB + src)
            dur = int(np.ceil(len(dec) / SR * 1000))
        else:
            dec, dur = y, int(np.ceil(len(y) / SR * 1000))
    else:
        src, dec, dur = L["src"], x, L["durationMs"]
    new_take = t0 + lags[0]
    b = L["anchorId"]
    if b not in beat_new_start: raise SystemExit(f"{cid} hangs on {b}, which isn't one of the take's shots")
    off = round(new_take - beat_new_start[b])
    patch = {"offsetMs": off}
    if repaced: patch.update({"src": src, "durationMs": dur})
    if off != L["offsetMs"] or repaced: out["clipPatches"][cid] = patch
    i0 = int(SR * new_take / 1000)
    mix[max(0, i0):i0 + len(dec)] += dec[max(0, -i0):len(mix) - i0] if i0 < len(mix) else 0
    out["lines"].append(dict(id=cid, src=src, oldTakeMs=t0, newTakeMs=new_take, lags=lags, repaced=repaced, offsetMs=off, was=L["offsetMs"]))
    print(f"{cid} {L['src'].split('/')[-1][:40]:40s} {t0/1000:6.2f}s -> {new_take/1000:6.2f}s  lags {lags}  offset {L['offsetMs']} -> {off}" + ("  REPACED" if repaced else ""))

# subtitles: each beat's captions on its own clock (a split beat's pieces joined back)
def beat_captions(b):
    pieces = [s for s in R["shots"] if base(s["id"]) == b]
    caps, off = [], 0
    for s in pieces:
        for c in s["captions"]:
            c = dict(c, inFrame=c["inFrame"] + off, outFrame=c["outFrame"] + off)
            if caps and caps[-1]["text"] == c["text"] and caps[-1]["outFrame"] == c["inFrame"]: caps[-1]["outFrame"] = c["outFrame"]
            else: caps.append(c)
        off += s["frames"]
    return caps
def speaks(speaker, cid):
    # a subtitle's speaker ("MRS. NODA") against the voice file's name (".../172-mrsnoda-just-one-night.mp3")
    return f"-{re.sub(r'[^a-z]', '', speaker.lower())}-" in A[cid]["src"].split("/")[-1].lower()
def lag_for(speaker, t, edge):
    best = None
    for cid, ph in mapping.items():
        if not speaks(speaker, cid): continue
        for (s, e, lg) in ph:
            d = abs((s if edge == "in" else e) - t)
            if best is None or d < best[0]: best = (d, lg)
    return best[1] if best and best[0] < 2500 else 0
for b in beats:
    caps = beat_captions(b)
    if not caps: continue
    new = []
    for k, c in enumerate(caps):
        tin = beat_old_start[b] + c["inFrame"] * 1000 / FPS
        tout = beat_old_start[b] + c["outFrame"] * 1000 / FPS
        nin = tin + lag_for(c["speaker"], tin, "in")
        new.append(dict(c, _in=nin, _tout=tout))
    for k, c in enumerate(new):
        old = caps[k]
        if k + 1 < len(caps) and caps[k + 1]["inFrame"] == old["outFrame"]:
            # contiguous: up to the next subtitle, unless the take opened a long gap before it; then the old length,
            # or half a second past this speaker's voice, whichever is later
            nxt = new[k + 1]["_in"]
            ends = [e + lg for cid, ph in mapping.items() if speaks(c["speaker"], cid)
                    for (s, e, lg) in ph if c["_in"] - 300 <= s + lg < nxt]
            want = max(c["_in"] + (old["outFrame"] - old["inFrame"]) * 1000 / FPS, (max(ends) + 500) if ends else 0)
            c["_out"] = nxt if nxt - want < 500 else want
        elif old["outFrame"] == beat_old_len[b]: c["_out"] = beat_new_start[b] + beat_new_len[b] * 1000 / FPS
        else: c["_out"] = c["_tout"] + lag_for(c["speaker"], c["_tout"], "out")
    res = []
    for c in new:
        fi = max(0, min(beat_new_len[b], round((c["_in"] - beat_new_start[b]) * FPS / 1000)))
        fo = max(0, min(beat_new_len[b], round((c["_out"] - beat_new_start[b]) * FPS / 1000)))
        if res and res[-1]["outFrame"] > fi: res[-1]["outFrame"] = fi
        cc = {k: v for k, v in c.items() if not k.startswith("_")}
        cc.update(inFrame=fi, outFrame=fo)
        if fo <= fi: print(f"  !! {b}: subtitle '{c['text'][:30]}' has no time left ({fi}-{fo})")
        res.append(cc)
    if [(c["inFrame"], c["outFrame"]) for c in res] != [(c["inFrame"], c["outFrame"]) for c in caps]:
        out["textPatches"][b] = {"captions": res}
    for c0, c1 in zip(caps, res):
        flag = "" if (c0["inFrame"], c0["outFrame"]) == (c1["inFrame"], c1["outFrame"]) else "  *"
        print(f"  {b} {c0['speaker']:7s} {c0['inFrame']:4d}-{c0['outFrame']:4d} -> {c1['inFrame']:4d}-{c1['outFrame']:4d}  {c0['text'][:46]}{flag}")
os.makedirs(f"{HW}/plan-out", exist_ok=True)
json.dump(out, open(f"{HW}/plan-out/{name}.json", "w"), indent=1)
subprocess.run(["ffmpeg", "-v", "error", "-y", "-f", "f64le", "-ar", str(SR), "-ac", "1", "-i", "-", f"{HW}/plan-out/{name}-voices.wav"], input=mix[: int(SR * at / FPS)].tobytes(), check=True)
print("retimeShots", out["retimeShots"], "pieces", out["pieces"])
