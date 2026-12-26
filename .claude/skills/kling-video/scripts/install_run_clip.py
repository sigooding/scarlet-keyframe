#!/usr/bin/env python3
"""Lays ONE clip across a run of Festival Cut shots, so they play as one continuous take.

    python3 .claude/skills/kling-video/scripts/install_run_clip.py <clip.mp4 or URL> <slug> <beatId> <beatId> [...]
        [--start S] [--lipsync <track.mp3>] [--any] [--frames f1,f2,...] [--fit-cuts] [--hold] [--no-fit]

This is the HappyWan installer: one take for a whole exchange (the user's main method, Dec 2026). `shot-info.ts` lists
a shot's same-picture run (sameRun, runFrames, runGenerateSeconds): generate one take for the run or the exchange, fit
the lines to the take with scripts/festival/fit-to-take/ (repace.py writes the piece lengths; merge.py stores them),
then install it here.

- Without `--any`: the shots must be the whole same-picture run, in order, showing one picture.
- `--any`: one long take over any shots given, in film order (whatever their pictures). Each piece starts where its
  shot starts on the film's clock, measured from the first shot, so shots left out (a cutaway to someone else) keep
  the take in step. Pieces of a shot split by `inserts` (`<id>`, `<id>~fc1`, ...) can be given: the piece's part goes
  in as the insert cut over its frames.

TIMELINE FITS VIDEO (docs/timeline-fits-video-plan.md, code work 8): the take decides the shots' lengths.
- The take's held tail is dropped: nothing past its last moving frame is shown.
- When the timeline as it stands fits inside the take's real movement, nothing is retimed (the normal case after
  merge.py wrote retimeShots from the take's cuts).
- When the take ends before the timeline does, the timeline is fitted to it: at the take's own hard cuts when they are
  found (used when within half a second of the film's cut points; `--fit-cuts` takes them where they are), else the
  pieces keep their lengths and the last is cut where the take's movement ends. The shots changed are written to
  `retimeShots` (or the insert cut moved with install_clip.py) and re-pinned.
- `--hold` / `--no-fit`: the old way. Every shot keeps its length and a short take is padded on its last frame; the
  festival test refuses that (no picture may stand still before its cut).
- `--lipsync <track.mp3>`: pieces are named lipsync-<slug>-<n>.mp4, carry no sound (the film plays its own voices),
  and their line timings are recorded for the sync guard (lipsync-timings.ts). Other clips keep their own sound.
"""
import json, os, re, subprocess, sys

HERE = os.path.dirname(os.path.abspath(__file__))
sys.path.insert(0, os.path.abspath(os.path.join(HERE, "..", "..", "..", "..", "scripts", "festival")))
import install_common as C
import fit_take as FT

ROOT, FPS = C.ROOT, 24
args, opt, flags = C.parse_opts(sys.argv[1:], {"--start", "--lipsync", "--frames"}, {"--any", "--hold", "--no-fit", "--fit-cuts"})
if len(args) < 3:
    raise SystemExit(__doc__)
clip, slug, beats = args[0], args[1], args[2:]
any_shots = "--any" in flags
hold = "--hold" in flags or "--no-fit" in flags
lipsync = "--lipsync" in opt
if len(beats) < 2 and not any_shots:
    sys.exit("give the run's beat ids, at least two (shot-info.ts sameRun), or one shot with --any")
start = float(opt.get("--start", 0))

base_of = lambda b: re.sub(r"~fc\d+$", "", b)
ids = list(dict.fromkeys(beats + [base_of(b) for b in beats]))  # a piece's own shot too, for where the piece starts
by_id = {i["id"]: i for i in json.loads(subprocess.check_output(
    ["npx", "vite-node", f"{ROOT}/.claude/skills/kling-video/scripts/shot-info.ts", *ids], cwd=ROOT).decode())}
info = [by_id[b] for b in beats]
for i in info:
    if "error" in i:
        sys.exit(f"{i['id']}: {i['error']}")
    if i["split"] and not any_shots:
        sys.exit(f"{i['id']} is split into pieces: lay a clip over pieces with --any")
if not any_shots:
    if info[0].get("sameRun", []) != beats:
        sys.exit(f"{beats} isn't the whole same-picture run: shot-info gives {info[0].get('sameRun', [])}")
    if len({i["picture"] for i in info}) > 1:
        sys.exit("the shots show different pictures: not a same-picture run (use --any for an exchange)")

raw = C.download(clip)
dur = C.duration(raw)
sound = (not lipsync) and C.has_sound(raw)
present = [int(i["frames"]) for i in info]

# Where each piece starts in the take
if any_shots:
    s0 = int(info[0]["startFrame"])
    offsets = [start + (int(i["startFrame"]) - s0) / FPS for i in info]
else:
    offsets, at = [], start
    for f in present:
        offsets.append(at)
        at += f / FPS
film_span = offsets[-1] - start + present[-1] / FPS

m = FT.measure(raw, start)
avail = m["moving_end"] - start
if hold:
    frames, offsets, why = list(present), offsets, "held to the present lengths"
else:
    explicit = [int(x) for x in opt["--frames"].split(",")] if "--frames" in opt else None
    if explicit is not None and len(explicit) != len(beats):
        sys.exit(f"--frames needs one frame count per shot ({len(beats)}), got {len(explicit)}")
    if explicit is not None:
        frames, why = explicit, "frames from --frames"
        new_off, acc = [], start
        for k, f in enumerate(frames):
            new_off.append(acc)
            acc += f / FPS
        offsets = new_off
    elif avail + 0.05 >= film_span:
        frames, why = list(present), f"the timeline fits the take (movement ends {m['moving_end']:.2f}s, timeline {film_span:.2f}s)"
    else:
        cuts = C.detect_cuts(raw, len(beats) - 1, start, m["end"]) if len(beats) > 1 else []
        film_cuts = [o - start for o in offsets[1:]]
        take_cuts = [c - start for c in cuts] if cuts else []
        close = bool(cuts) and ("--fit-cuts" in flags or all(abs(t - f) <= 0.5 for t, f in zip(take_cuts, film_cuts)))
        if close:
            pts = [0.0] + take_cuts + [avail]
            frames = [C.film_frames(b - a) for a, b in zip(pts, pts[1:])]
            new_off, acc = [], start
            for k, f in enumerate(frames):
                new_off.append(acc if k == 0 else new_off[-1] + frames[k - 1] / FPS)
            if any_shots:
                # shots left out keep their place on the film's clock: a piece moves by what the film's clock moved
                # before it; simple case (all cuts taken): each piece starts where the film's clock now puts its shot
                for k in range(1, len(beats)):
                    gap = offsets[k] - (offsets[k - 1] + present[k - 1] / FPS)
                    new_off[k] = new_off[k - 1] + frames[k - 1] / FPS + gap
            offsets = new_off
            why = f"at the take's own cuts {[round(c, 2) for c in cuts]} (movement ends {m['moving_end']:.2f}s)"
        else:
            frames = list(present)
            acc = start
            for k in range(len(frames)):
                room = max(0, C.film_frames(m["moving_end"] - acc))
                frames[k] = min(frames[k], room)
                acc += frames[k] / FPS
            if any(f < 6 for f in frames):
                sys.exit(f"the take's real movement ({avail:.2f}s from {start:.2f}s) is too short for the shots {beats} "
                         f"(film {film_span:.2f}s): pass --start/--out or remake the take")
            why = f"the take's movement ends at {m['moving_end']:.2f}s: the run is cut there"

print(f"clip {dur:.2f}s from {start:.2f}s; movement ends {m['moving_end']:.2f}s; {len(beats)} shots, film {film_span:.2f}s "
      f"-> {sum(frames) / FPS:.2f}s ({why})")

data = C.load_cut()
for n, (beat, fr) in enumerate(zip(beats, frames), 1):
    name = f"lipsync-{slug}-{n}" if lipsync else f"{slug}-{n}"
    out = f"{ROOT}/public/film/video/festival/{name}.mp4"
    off = offsets[n - 1]
    tail_frames = max(0, int((m["moving_end"] - off) * FPS + 1e-6))
    if hold:
        spare, pad = 12, max(0.0, (fr + 12) / FPS - tail_frames / FPS) + 0.1
    else:
        spare = min(12, max(0, tail_frames - fr))
        pad = 0.0 if tail_frames >= fr else 0.2  # the take ends inside the piece (only when --frames or --fit-cuts overreached)
    vf = (f"trim=start={C.seek(off)},setpts=PTS-STARTPTS,scale=1920:1080:force_original_aspect_ratio=increase:flags=lanczos,"
          f"crop=1920:1080,fps=24" + (f",tpad=stop_mode=clone:stop_duration={pad:.3f}" if pad > 0 else ""))
    audio = (["-af", f"atrim=start={off:.4f},asetpts=PTS-STARTPTS,apad,atrim=0:{(fr + spare) / FPS:.4f}", "-c:a", "aac", "-b:a", "160k"]
             if sound else ["-an"])
    subprocess.run([C.FFMPEG, "-v", "error", "-y", "-i", raw, "-vf", vf, "-frames:v", str(fr + spare), "-c:v", "libx264",
                    "-preset", "slow", "-crf", "20", "-pix_fmt", "yuv420p", *audio, "-movflags", "+faststart", out], check=True)
    piece = info[n - 1]["split"]
    if piece:
        base = base_of(beat)
        frm = int(info[n - 1]["startFrame"]) - int(by_id[base]["startFrame"])
        insert = next((e for e in data.setdefault("inserts", []) if e["beatId"] == base), None)
        if insert is None:
            if beat != base:
                sys.exit(f"{beat}: {base} has no inserts to lay a piece over")
            insert = {"beatId": base, "cuts": []}
            data["inserts"].append(insert)
        old = [c for c in insert["cuts"] if c["from"] < frm + fr and c["to"] > frm]
        if old and any(c["from"] != frm or c["to"] != frm + fr for c in old):
            sys.exit(f"{beat}: frames {frm}-{frm + fr} of {base} don't match its cuts {[(c['from'], c['to']) for c in old]}: "
                     "install one piece at a time with install_clip.py (which moves its cut), or fit the shot first")
        if not old and beat != base:
            sys.exit(f"{beat}: no insert cut at frames {frm}-{frm + fr} of {base}: cuts are {[(c['from'], c['to']) for c in insert['cuts']]}")
        cut = {"from": frm, "to": frm + fr, "picture": f"video:/film/video/festival/{name}.mp4",
               "text": old[0]["text"] if old else info[n - 1].get("text", "")}
        insert["cuts"] = sorted([c for c in insert["cuts"] if c not in old] + [cut], key=lambda c: c["from"])
        if any(c["from"] == 0 for c in insert["cuts"]):
            data.get("videoShots", {}).pop(base, None)
        where = f"the insert cut over frames {frm}-{frm + fr} of {base}"
    else:
        data.setdefault("videoShots", {})[beat] = f"/film/video/festival/{name}.mp4"
        where = "its shot's video"
    print(f"{beat}: {fr} frames ({fr / FPS:.2f}s) from {off:.2f}s -> {name}.mp4, {where}"
          + (f", {spare} spare" if spare else "") + ("; sound kept" if sound else ""))

if not hold:
    retimed = False
    for n, (beat, fr) in enumerate(zip(beats, frames), 1):
        if fr == present[n - 1]:
            continue
        if info[n - 1]["split"]:
            base = base_of(beat)
            frm = int(info[n - 1]["startFrame"]) - int(by_id[base]["startFrame"])
            insert = next((e for e in data["inserts"] if e["beatId"] == base), None)
            last = max((insert or {"cuts": []})["cuts"], key=lambda c: c["to"], default=None)
            if last and last["from"] == frm and last["to"] == frm + fr and frm + fr != int(by_id[base]["totalFrames"]):
                was = int(by_id[base]["totalFrames"])
                retimed = FT.apply_fit(data, base, was, frm + fr) or retimed
                if frm + fr < was:
                    C.allow_l_cuts(data, base, was, frm + fr)
            else:
                sys.exit(f"{beat}: the fitted piece moved, but it is not the last cut of any insert of {base}; fit the "
                         "lines to the take with scripts/festival/fit-to-take/ first (repace.py/merge.py), or install "
                         "the piece with install_clip.py")
        else:
            was = int(by_id[beat]["frames"])
            retimed = FT.apply_fit(data, beat, was, fr) or retimed
            if fr < was:
                C.allow_l_cuts(data, beat, was, fr)

with open(f"{ROOT}/src/data/festival-cut.json", "w", encoding="utf-8") as fh:
    fh.write(json.dumps(data, indent=1, ensure_ascii=False) + "\n")
if retimed:
    changed = [b for b, fr, p in zip(beats, frames, present) if fr != p]
    subprocess.run(["npx", "vite-node", "scripts/festival/pin-clip-shots.ts", "--repin", *changed], cwd=ROOT)
if lipsync:
    subprocess.run(["npx", "vite-node", ".claude/skills/whole-shot-lipsync/scripts/lipsync-timings.ts", "--write",
                    *[f"/film/video/festival/lipsync-{slug}-{n}.mp4" for n in range(1, len(beats) + 1)]], cwd=ROOT, check=True)
print("next: npm run build:festival-cut, then npx vite-node scripts/festival/audit-video-fit.ts")
