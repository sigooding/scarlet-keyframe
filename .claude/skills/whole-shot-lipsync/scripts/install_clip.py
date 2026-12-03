#!/usr/bin/env python3
"""Puts one whole-shot lip-sync clip into the Festival Cut.

    python3 .claude/skills/whole-shot-lipsync/scripts/install_clip.py <track.mp3> <clip.mp4 or https URL> <slug> [--cut-from F] [--cut-to T] [--text "Vera: ..."]

<track.mp3> is the voice track made by shot-voice-track.ts (its <track>.json sidecar names the shot and its length).
The script checks that the clip's voice lines up with the track (loudness envelopes cross-correlated; a clip with no
sound is taken as in step), shifts it if it is early or late, conforms it to 1920x1080 at 24 fps and to the shot's
length plus half a second held on its last frame (a clip shorter than its shot would loop), writes
public/film/video/festival/lipsync-<slug>.mp4, and makes it the shot's video in src/data/festival-cut.json (videoShots).
A shot the festival already plays as pieces (another lip sync or a cutaway over part of it) keeps them: the clip is
added as a cut over its own piece. A track made with --from N (the speaker's close-up over a shot whose picture doesn't
show them) goes in as a cut from frame N to the shot's end; --cut-from F starts the cut later than the track did, skipping
the clip's first frames (a lead-in made only so the model starts from rest). The shot's own video, if it has one, keeps
playing up to the cut. --cut-to T ends the cut at frame T of the shot instead of the shot's end: a shot longer than one
take (MiniMax makes 15 s at most) is split into takes, each laid as a cut over its own frames (track --from A, --cut-to B).
--text sets the cut's caption. Then run `npm run build:festival-cut` and the festival tests.
"""
import json, os, subprocess, sys, tempfile
import numpy as np

ROOT = os.path.abspath(os.path.join(os.path.dirname(__file__), "../../../.."))
args = [a for i, a in enumerate(sys.argv[1:], 1) if not a.startswith("--") and sys.argv[i - 1] not in ("--cut-from", "--cut-to", "--text")]
track, clip, slug = args[:3]
meta = json.load(open(f"{track}.json"))
beat, frames = meta["beatId"], int(meta["frames"])
track_from = int(meta.get("offsetFrames", 0))
cut_from = int(sys.argv[sys.argv.index("--cut-from") + 1]) if "--cut-from" in sys.argv else track_from
if not track_from <= cut_from < track_from + frames:
    sys.exit(f"--cut-from must fall inside the track's frames ({track_from}-{track_from + frames - 1})")
skip = (cut_from - track_from) / 24        # lead-in to drop from the clip's start
cut_to = int(sys.argv[sys.argv.index("--cut-to") + 1]) if "--cut-to" in sys.argv else None
if cut_to is not None and not cut_from < cut_to <= track_from + frames:
    sys.exit(f"--cut-to must fall after the cut's start and inside the track ({cut_from + 1}-{track_from + frames})")
frames = (cut_to - cut_from) if cut_to is not None else frames - (cut_from - track_from)
text = sys.argv[sys.argv.index("--text") + 1] if "--text" in sys.argv else f"{meta.get('speaker', '').title()}: lip sync"

# a shot in a same-picture run gets one lip sync for the whole run (the user's rule), through install_run_clip.py --lipsync
if not meta.get("split") and not meta.get("cut") and "--single" not in sys.argv:
    run = json.loads(subprocess.check_output(["npx", "vite-node", ".claude/skills/kling-video/scripts/shot-info.ts", beat],
                                             cwd=ROOT).decode())[0].get("sameRun", [])
    if len(run) > 1:
        sys.exit(f"{beat} shares its picture with {', '.join(r for r in run if r != beat)}: join the run's tracks, make one "
                 f"clip, and install it with kling-video's install_run_clip.py --lipsync (or pass --single to override)")

if clip.startswith("http"):
    raw = os.path.join(tempfile.mkdtemp(), "clip.mp4")
    subprocess.run(["curl", "-sfL", "-o", raw, clip], check=True)
else:
    raw = clip

def probe(*args):
    return subprocess.check_output(["ffprobe", "-v", "error", *args, raw]).decode().strip()

def envelope(path):  # 10 ms loudness steps, log scale, mean removed
    pcm = subprocess.check_output(["ffmpeg", "-v", "error", "-i", path, "-ac", "1", "-ar", "8000", "-f", "s16le", "-"])
    x = np.frombuffer(pcm, np.int16).astype(np.float32)
    n = len(x) // 80
    e = np.log(np.sqrt((x[: n * 80].reshape(n, 80) ** 2).mean(1) + 1e-6))
    return e - e.mean()

dur = float(probe("-show_entries", "format=duration", "-of", "csv=p=0"))
lag = 0
speaking = [l for l in meta.get("lines", []) if l.get("speaker") == str(meta.get("speaker", "")).lower()]
# a listening clip (track made with --listen) has no line to line up: room tone alone would give a meaningless offset
if speaking and probe("-select_streams", "a", "-show_entries", "stream=index", "-of", "csv=p=0"):
    a, b = envelope(track), envelope(raw)
    def score(l):  # positive l: the clip's voice is l steps late
        t0, t1 = max(0, -l), min(len(a), len(b) - l)
        return float(np.dot(a[t0:t1], b[t0 + l : t1 + l]) / max(1, t1 - t0))
    lags = list(range(-30, 31))
    lag = lags[int(np.argmax([score(l) for l in lags]))] * 10  # ms

extra = 12  # held past the shot's end so the player never runs out of clip
T = frames / 24
net = lag / 1000 + skip                    # how much of the clip's start to drop (negative: hold its first frame instead)
shift = max(0.0, net)
lead = max(0.0, -net)
pad = max(0.0, T + extra / 24 - (dur - shift + lead)) + 0.1
name = f"lipsync-{slug}"
out = f"{ROOT}/public/film/video/festival/{name}.mp4"
vf = (f"trim=start={shift:.3f},setpts=PTS-STARTPTS,scale=1920:1080:force_original_aspect_ratio=increase:flags=lanczos,"
      f"crop=1920:1080,fps=24,tpad=start_mode=clone:start_duration={lead:.3f}:stop_mode=clone:stop_duration={pad:.3f}")
subprocess.run(["ffmpeg", "-v", "error", "-y", "-i", raw, "-an", "-vf", vf, "-frames:v", str(frames + extra), "-c:v", "libx264",
                "-preset", "slow", "-crf", "19", "-pix_fmt", "yuv420p", "-movflags", "+faststart", out], check=True)

F = f"{ROOT}/src/data/festival-cut.json"
data = json.load(open(F, encoding="utf-8"))
base = meta.get("baseId", beat)
insert = next((i for i in data.get("inserts", []) if i["beatId"] == base), None)
if meta.get("split") or meta.get("cut") or insert or cut_from or cut_to is not None:
    # The shot already plays as pieces (another lip sync or a cutaway over part of it): keep them, and lay this clip
    # over its own piece as one more cut, replacing only a cut it overlaps.
    start = cut_from
    cut = {"from": start, "to": start + frames, "picture": f"video:/film/video/festival/{name}.mp4", "text": text}
    if insert is None:
        insert = {"beatId": base, "cuts": []}
        data.setdefault("inserts", []).append(insert)
    insert["cuts"] = sorted([c for c in insert["cuts"] if c["to"] <= start or c["from"] >= start + frames] + [cut], key=lambda c: c["from"])
    # The shot's own video plays as its first piece, so it stays unless a cut now starts at the shot's first frame.
    if any(c["from"] == 0 for c in insert["cuts"]):
        data.get("videoShots", {}).pop(base, None)
else:
    data.setdefault("videoShots", {})[beat] = f"/film/video/festival/{name}.mp4"
with open(F, "w", encoding="utf-8") as fh:
    fh.write(json.dumps(data, indent=1, ensure_ascii=False) + "\n")
print(f"{beat}: clip {dur:.2f}s for a {T:.2f}s shot, voice offset {lag:+d} ms -> {name}.mp4 ({frames} + {extra} frames)")
# record where its lines fall, so the festival test catches any later edit that would put lips and voice out of step
subprocess.run(["npx", "vite-node", ".claude/skills/whole-shot-lipsync/scripts/lipsync-timings.ts", "--write",
                f"/film/video/festival/{name}.mp4"], cwd=ROOT, check=True)
