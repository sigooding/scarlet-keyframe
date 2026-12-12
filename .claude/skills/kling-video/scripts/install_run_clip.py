#!/usr/bin/env python3
"""Lays ONE clip across a run of neighbouring Festival Cut shots that show the same picture, so the run plays as one
continuous take (the user's rule: merge same-picture shots before making video).

    python3 .claude/skills/kling-video/scripts/install_run_clip.py <clip.mp4 or URL> <slug> <beatId> <beatId> [...] [--start S] [--lipsync <track.mp3>]

shot-info.ts lists a shot's run (sameRun) and its length (runFrames, runGenerateSeconds): generate one clip that long
from the picture, then install it here with the run's beat ids in order. The clip is cut at the shots' exact frame
boundaries, at its real speed (no stretching). Each piece is 1920x1080 at 24 fps, carries 12 more frames past its shot
(the clip's own next frames where it has them, else a hold), keeps the clip's sound in step, and becomes its shot's video:
public/film/video/festival/<slug>-<n>.mp4 in videoShots.
--start S   skips the clip's first S seconds.
--lipsync   for a lip-sync clip made from one track over the whole run (the shots' tracks joined): the pieces are named
            lipsync-<slug>-<n>.mp4, carry no sound (the film plays its own voices), and their line timings are recorded
            for the sync guard (lipsync-timings.ts).
--any       lays one long clip (one generation for a whole exchange, the user's rule for dialogue scenes) over the
            shots given, in film order, whatever their pictures. Each piece starts where its shot starts on the film's
            clock, measured from the first shot, so shots left out (a cutaway to someone else) keep the clip in step.
            A piece of a split shot (<id>~fcN, made by the festival's inserts: the shot/reverse-shot of most dialogue
            scenes) can be one of them: its part of the clip goes in as the insert cut over that piece's exact frames,
            replacing the still or cut it had, and the shot's other pieces stay as they are.
Without --any, a shot already split into pieces is refused.
"""
import json, os, re, subprocess, sys, tempfile

ROOT = os.path.abspath(os.path.join(os.path.dirname(__file__), "../../../.."))
argv = sys.argv[1:]
opts = {k: argv[argv.index(k) + 1] for k in ("--start", "--lipsync") if k in argv}
args = [a for i, a in enumerate(argv) if not a.startswith("--") and (i == 0 or argv[i - 1] not in ("--start", "--lipsync"))]
clip, slug, beats = args[0], args[1], args[2:]
if len(beats) < 2 and "--any" not in argv:
    sys.exit("give the run's beat ids, at least two (shot-info.ts sameRun), or one shot with --any")
start = float(opts.get("--start", 0))
lipsync = "--lipsync" in opts

base_of = lambda b: re.sub(r"~fc\d+$", "", b)
ids = list(dict.fromkeys(beats + [base_of(b) for b in beats]))  # a piece's own shot too, for where the piece starts
by_id = {i["id"]: i for i in json.loads(subprocess.check_output(
    ["npx", "vite-node", ".claude/skills/kling-video/scripts/shot-info.ts", *ids], cwd=ROOT).decode())}
info = [by_id[b] for b in beats]
for i in info:
    if "error" in i:
        sys.exit(f"{i['id']}: {i['error']}")
    if i["split"] and "--any" not in argv:
        sys.exit(f"{i['id']} is split into pieces: lay a clip over pieces with --any")
run = info[0].get("sameRun", [])
if "--any" not in argv and run != beats:
    sys.exit(f"{beats} isn't the whole same-picture run: shot-info gives {run}")
frames = [int(i["frames"]) for i in info]

if clip.startswith("http"):
    raw = os.path.join(tempfile.mkdtemp(), "clip.mp4")
    subprocess.run(["curl", "-sfL", "-o", raw, clip], check=True)
else:
    raw = clip
dur = float(subprocess.check_output(["ffprobe", "-v", "error", "-show_entries", "format=duration", "-of", "csv=p=0", raw]))
sound = (not lipsync) and subprocess.check_output(
    ["ffprobe", "-v", "error", "-select_streams", "a", "-show_entries", "stream=index", "-of", "csv=p=0", raw]).strip() != b""
total = sum(frames) / 24
if "--any" in argv:
    total = (int(info[-1]["startFrame"]) + frames[-1] - int(info[0]["startFrame"])) / 24
print(f"clip {dur:.2f}s from {start:.2f}s for a {total:.2f}s run of {len(beats)} shots"
      + ("" if dur - start >= total else f"  (short by {total - (dur - start):.2f}s: the last shot holds its final frame)"))

F = f"{ROOT}/src/data/festival-cut.json"
data = json.load(open(F, encoding="utf-8"))
offset = start
for n, (beat, fr) in enumerate(zip(beats, frames), 1):
    name = f"lipsync-{slug}-{n}" if lipsync else f"{slug}-{n}"
    out = f"{ROOT}/public/film/video/festival/{name}.mp4"
    length = (fr + 12) / 24
    vf = (f"trim=start={offset:.4f},setpts=PTS-STARTPTS,scale=1920:1080:force_original_aspect_ratio=increase:flags=lanczos,"
          f"crop=1920:1080,fps=24,tpad=stop_mode=clone:stop_duration={length + 0.2:.3f}")
    audio = (["-af", f"atrim=start={offset:.4f},asetpts=PTS-STARTPTS,apad,atrim=0:{length:.4f}", "-c:a", "aac", "-b:a", "160k"]
             if sound else ["-an"])
    subprocess.run(["ffmpeg", "-v", "error", "-y", "-i", raw, "-vf", vf, "-frames:v", str(fr + 12), "-c:v", "libx264",
                    "-preset", "slow", "-crf", "20", "-pix_fmt", "yuv420p", *audio, "-movflags", "+faststart", out], check=True)
    if info[n - 1]["split"]:
        # a piece: the clip goes in as the insert cut over its frames (a gap piece, the shot's own picture, gets a cut)
        base = base_of(beat)
        frm = int(info[n - 1]["startFrame"]) - int(by_id[base]["startFrame"])
        insert = next((e for e in data.setdefault("inserts", []) if e["beatId"] == base), None)
        if insert is None:
            insert = {"beatId": base, "cuts": []}
            data["inserts"].append(insert)
        old = [c for c in insert["cuts"] if c["from"] < frm + fr and c["to"] > frm]
        if any(c["from"] != frm or c["to"] != frm + fr for c in old):
            sys.exit(f"{beat}: frames {frm}-{frm + fr} of {base} don't match its cuts {[(c['from'], c['to']) for c in old]}")
        cut = {"from": frm, "to": frm + fr, "picture": f"video:/film/video/festival/{name}.mp4",
               "text": old[0]["text"] if old else info[n - 1].get("text", "")}
        insert["cuts"] = sorted([c for c in insert["cuts"] if c not in old] + [cut], key=lambda c: c["from"])
        if any(c["from"] == 0 for c in insert["cuts"]):
            data.get("videoShots", {}).pop(base, None)
        where = f"the insert cut over frames {frm}-{frm + fr} of {base}"
    else:
        data.setdefault("videoShots", {})[beat] = f"/film/video/festival/{name}.mp4"
        where = "its shot's video"
    print(f"{beat}: {fr} frames from {offset:.2f}s of the clip -> {name}.mp4, {where}" + ("; sound kept" if sound else ""))
    offset += fr / 24
    if "--any" in argv and n < len(beats):
        offset = start + (int(info[n]["startFrame"]) - int(info[0]["startFrame"])) / 24
with open(F, "w", encoding="utf-8") as fh:
    fh.write(json.dumps(data, indent=1, ensure_ascii=False) + "\n")
if lipsync:
    subprocess.run(["npx", "vite-node", ".claude/skills/whole-shot-lipsync/scripts/lipsync-timings.ts", "--write",
                    *[f"/film/video/festival/lipsync-{slug}-{n}.mp4" for n in range(1, len(beats) + 1)]], cwd=ROOT, check=True)
