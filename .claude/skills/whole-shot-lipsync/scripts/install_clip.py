#!/usr/bin/env python3
"""Puts one whole-shot lip-sync clip into the Festival Cut.

    python3 .claude/skills/whole-shot-lipsync/scripts/install_clip.py <track.mp3> <clip.mp4 or https URL> <slug>
        [--in S] [--out S] [--hold] [--cut-from F] [--cut-to T] [--text "Vera: ..."] [--single]

<track.mp3> is the voice track made by shot-voice-track.ts (its <track>.json sidecar names the shot and its length).
The script checks that the clip's voice lines up with the track (loudness envelopes cross-correlated; a clip with no
sound is taken as in step) and shifts it if it is early or late, conforms it to 1920x1080 at 24 fps, writes
public/film/video/festival/lipsync-<slug>.mp4, and makes it the shot's video in src/data/festival-cut.json (videoShots).

TIMELINE FITS VIDEO (the rule from Dec 2026, docs/timeline-fits-video-plan.md): the take decides the shot's length.
- The clip is trimmed to its real moving length: a held tail at its end is dropped, never shown.
- The shot is set to that length in `retimeShots` (for a cut in `inserts`, the cut's `to` follows the take and the
  shot's total moves only when the take is its last piece). Nothing is padded with held frames and nothing is sped up.
  The film's clock after the shot moves by the difference.
- `--in S` / `--out S` (seconds of the take) pick the part to keep; by default the whole take from where the voice
  lines up, less its held tail.
- `--hold` keeps the old way (the shot's present length, the take padded with its last frame). The festival test
  refuses a picture that stands still before its cut, so only use it for a shot meant to hold still.

A shot the festival already plays as pieces (another lip sync or a cutaway over part of it) keeps them: the clip is
added as a cut over its own piece. A track made with --from N (the speaker's close-up over a shot whose picture doesn't
show them) goes in as a cut from frame N. --cut-from F starts the cut later than the track did, skipping the clip's
first frames. --cut-to T caps the cut at frame T of the shot (a long shot in several takes: fit this take to the frames
it has, then rebuild the next take's track with `--from`). --text sets the cut's caption. Then run
`npm run build:festival-cut` and `npx vite-node scripts/festival/audit-video-fit.ts`. The shot's pin is re-recorded
here; the line timings are recorded by lipsync-timings.ts at the end.
"""
import json, os, subprocess, sys
import numpy as np

HERE = os.path.dirname(os.path.abspath(__file__))
sys.path.insert(0, os.path.abspath(os.path.join(HERE, "..", "..", "..", "..", "scripts", "festival")))
import install_common as C
import fit_take as FT

ROOT, FPS = C.ROOT, 24
args, opt, flags = C.parse_opts(sys.argv[1:], {"--in", "--out", "--cut-from", "--cut-to", "--text"}, {"--hold", "--single"})
if len(args) < 3:
    raise SystemExit(__doc__)
track, clip, slug = args[:3]
meta = json.load(open(f"{track}.json"))
beat, shot_frames = meta["beatId"], int(meta["frames"])
track_from = int(meta.get("offsetFrames", 0))
cut_from = int(opt["--cut-from"]) if "--cut-from" in opt else track_from
if not track_from <= cut_from < track_from + shot_frames:
    sys.exit(f"--cut-from must fall inside the track's frames ({track_from}-{track_from + shot_frames - 1})")
skip = (cut_from - track_from) / FPS      # lead-in before the cut, dropped from the clip's start
cut_to = int(opt["--cut-to"]) if "--cut-to" in opt else None
if cut_to is not None and not cut_from < cut_to <= track_from + shot_frames:
    sys.exit(f"--cut-to must fall after the cut's start and inside the track ({cut_from + 1}-{track_from + shot_frames})")
piece_now = (cut_to - cut_from) if cut_to is not None else shot_frames - (cut_from - track_from)
text = opt.get("--text", f"{meta.get('speaker', '').title()}: lip sync")
hold = "--hold" in flags
pieces_shortened = False

# a shot in a same-picture run gets one lip sync for the whole run (the user's rule), through install_run_clip.py --lipsync
if not meta.get("split") and not meta.get("cut") and "--single" not in flags:
    run = FT.shot_info(beat)[0].get("sameRun", [])
    if len(run) > 1:
        sys.exit(f"{beat} shares its picture with {', '.join(r for r in run if r != beat)}: join the run's tracks, make one "
                 f"clip, and install it with kling-video's install_run_clip.py --lipsync (or pass --single to override)")

raw = C.download(clip)
dur = C.duration(raw)


def envelope(path):  # 10 ms loudness steps, log scale, mean removed
    pcm = subprocess.check_output([C.FFMPEG, "-v", "error", "-i", path, "-ac", "1", "-ar", "8000", "-f", "s16le", "-"])
    x = np.frombuffer(pcm, np.int16).astype(np.float32)
    n = len(x) // 80
    e = np.log(np.sqrt((x[: n * 80].reshape(n, 80) ** 2).mean(1) + 1e-6))
    return e - e.mean()



def allow_l_cuts(data, lines, piece_frames, old_frames, was_cut):
    """A shortened piece must not chop a line. A line that ends within the breath after the new end (and used to end
    inside the shot) goes into `lCuts`: its voice plays on over the next picture (docs/timeline-fits-video-plan.md,
    decision 1a). A line that runs longer than that means the take is too short for its lines: stop."""
    new_end_ms = piece_frames * 1000 / FPS
    old_end_ms = old_frames * 1000 / FPS
    inside_before = [l for l in lines if new_end_ms + 10 < l.get("endMs", 0) <= old_end_ms + 10]
    if not inside_before:
        return []
    worst = max(l["endMs"] for l in inside_before) - new_end_ms
    if worst > 600:
        raise SystemExit(
            f"the fitted {'cut' if was_cut else 'shot'} ends at {new_end_ms:.0f} ms but a line of this track runs to "
            f"{max(l['endMs'] for l in inside_before):.0f} ms ({worst / 1000:.2f} s past it): the take is too short for its "
            "own lines. Make a longer take, or take the part of this one that covers the line (--in/--out), or pass --hold")
    export = json.load(open(f"{ROOT}/src/data/director-export.json", encoding="utf-8"))
    src2id = {}
    for c in export.get("audioClips", []):
        if c.get("lane") == "voice":
            src2id.setdefault(c["src"], []).append(c["id"])
    ids = set(data.get("lCuts") or [])
    added = []
    for l in inside_before:
        for cid in src2id.get(l["src"], []):
            if cid not in ids:
                ids.add(cid)
                added.append(cid)
    if added:
        data["lCuts"] = sorted(ids)
        print(f"  the line ends up to {worst / 1000:.2f} s past the fitted end (its breath): added to lCuts so the voice "
              f"plays on over the next picture: {', '.join(added)}")
    return added


lag = 0
speaking = [l for l in meta.get("lines", []) if l.get("speaker") == str(meta.get("speaker", "")).lower()]
# a listening clip (track made with --listen) has no line to line up: room tone alone would give a meaningless offset
if speaking and C.has_sound(raw):
    a, b = envelope(track), envelope(raw)

    def score(l):  # positive l: the clip's voice is l steps late
        t0, t1 = max(0, -l), min(len(a), len(b) - l)
        return float(np.dot(a[t0:t1], b[t0 + l: t1 + l]) / max(1, t1 - t0))

    lags = list(range(-30, 31))
    lag = lags[int(np.argmax([score(l) for l in lags]))] * 10  # ms

extra = 12  # spare frames past the shot's end, so the player never runs out of clip
if hold:
    # the old way: the shot's present length, the take padded with its last frame
    start_s = max(0.0, lag / 1000 + skip)
    end_s = min(dur, start_s + piece_now / FPS)
    frames = piece_now
    spare = extra
    pad_stop = max(0.0, (frames + extra) / FPS - (dur - start_s)) + 0.1
    pad_start = max(0.0, -(lag / 1000 + skip))
else:
    # the take decides: keep from `--in` (default: where the voice lines up) to the end of its real movement (or `--out`)
    start_s = float(opt["--in"]) if "--in" in opt else max(0.0, skip + lag / 1000)
    if "--in" not in opt and skip + lag / 1000 < -0.05:
        print(f"  note: the clip's voice is {abs(lag)} ms early; starting at the take's first frame")
    if start_s < 0 or start_s >= dur:
        sys.exit(f"--in {start_s} is outside the take (0-{dur:.2f}s)")
    m = FT.measure(raw, start_s, float(opt["--out"]) if "--out" in opt else None)
    start_s, end_s, frames = m["start"], m["end"], m["frames"]
    spare = 0 if cut_to is not None else min(extra, int(max(0.0, m["moving_end"] - end_s) * FPS + 1e-6))
    if cut_to is not None and frames < piece_now:
        sys.exit(
            f"the take's real movement is {frames} frames ({frames / FPS:.2f}s) but the piece is {piece_now} frames "
            f"({piece_now / FPS:.2f}s). Fit the piece to the take: --cut-to {cut_from + frames}, then build the next "
            f"take's track with `--from {cut_from + frames}` (or pass --hold to keep the old padded way)")
    if cut_to is not None and frames > piece_now:
        frames = piece_now
        end_s = start_s + frames / FPS
        print(f"  --cut-to caps the piece at {piece_now} frames ({piece_now / FPS:.2f}s); the rest of the take is not used")
    if m["held"] > 0.1:
        print(f"  the take ends on {m['held']:.2f}s of held frames: dropped (the shot ends on its last moving frame)")
    if frames != piece_now and cut_to is None:
        print(f"  the take's real movement is {frames} frames ({frames / FPS:.2f}s); the piece was {piece_now} "
              f"frames ({piece_now / FPS:.2f}s): the shot is fitted to the take ({(frames - piece_now) / FPS:+.2f}s)")
    pad_stop, pad_start = 0.0, 0.0

name = f"lipsync-{slug}"
out = f"{ROOT}/public/film/video/festival/{name}.mp4"
vf = (f"trim=start={C.seek(start_s)},setpts=PTS-STARTPTS,scale=1920:1080:force_original_aspect_ratio=increase:flags=lanczos,"
      f"crop=1920:1080,fps=24"
      + (f",tpad=start_mode=clone:start_duration={pad_start:.3f}" if pad_start > 0 else "")
      + (f",tpad=stop_mode=clone:stop_duration={pad_stop:.3f}" if pad_stop > 0 else ""))
subprocess.run([C.FFMPEG, "-v", "error", "-y", "-i", raw, "-an", "-vf", vf, "-frames:v", str(frames + spare), "-c:v", "libx264",
                "-preset", "slow", "-crf", "19", "-pix_fmt", "yuv420p", "-movflags", "+faststart", out], check=True)

data = C.load_cut()
base = meta.get("baseId", beat)
insert = next((i for i in data.get("inserts", []) if i["beatId"] == base), None)
is_cut = bool(meta.get("split") or meta.get("cut") or insert or cut_from or cut_to is not None)
before = int(FT.shot_info(base)[0]["totalFrames"])
if is_cut:
    # The shot already plays as pieces (another lip sync or a cutaway over part of it): keep them, and lay this clip
    # over its own piece as one more cut, replacing only a cut it overlaps.
    start = cut_from
    cut = {"from": start, "to": start + frames, "picture": f"video:/film/video/festival/{name}.mp4", "text": text}
    if insert is None:
        insert = {"beatId": base, "cuts": []}
        data.setdefault("inserts", []).append(insert)
    old = [c for c in insert["cuts"] if c["from"] < start + frames and c["to"] > start]
    old_len = sum(c["to"] - c["from"] for c in old)
    others = [c for c in insert["cuts"] if c not in old]
    end_now = start + frames
    clash = [c for c in others if c["from"] < end_now < c["to"]]
    if clash:
        sys.exit(f"{base}: the fitted cut ({start}-{end_now}) would run into another cut "
                 f"({[(c['from'], c['to']) for c in clash]}): trim the take with --out")
    last_piece = all(c["to"] <= start for c in others)
    insert["cuts"] = sorted(others + [cut], key=lambda c: c["from"])
    if any(c["from"] == 0 for c in insert["cuts"]):
        data.get("videoShots", {}).pop(base, None)
    if not hold:
        # The shot's total follows the take when this cut is its last piece (nothing starts at or after it): the shot
        # grows or shrinks to end with it. A cut inside the shot keeps the shot's length: the still beside it grows or
        # shrinks by the same frames.
        want_total = end_now if last_piece else before
        if not last_piece and end_now > before:
            sys.exit(f"{base}: the fit would make the cut end past the shot ({end_now} > {before} frames): "
                     f"trim the take with --out, or re-plan the shot's pieces")
        if last_piece and want_total != before:
            FT.apply_fit(data, base, before, want_total)
            pieces_shortened = want_total < before
        elif not last_piece:
            pieces_shortened = frames < old_len
            print(f"{base}: the piece is fitted to {frames} frames (was {old_len}); the shot keeps its {before} frames "
                  f"(the gap beside the cut is now {before - end_now - sum(c['to'] - c['from'] for c in others if c['from'] >= end_now)} frames)")
else:
    data.setdefault("videoShots", {})[beat] = f"/film/video/festival/{name}.mp4"
    if not hold:
        FT.apply_fit(data, beat, before, frames)
        pieces_shortened = frames < before

if not hold:
    # Any line of this track that would now end past the fitted piece's end is listed in lCuts so it plays on over the
    # next picture (the shot is shorter than the line: a breath after the line plays on the next shot, never a freeze).
    piece_window = (frames + (cut_from - track_from)) if is_cut else frames
    old_window = (old_len + (cut_from - track_from)) if (is_cut and old_len) else before
    if pieces_shortened:
        allow_l_cuts(data, meta.get("lines", []), piece_window, old_window, is_cut)

C.save_cut(data)
state = "held to the shot + 12" if hold else f"fitted to {frames} frames ({frames / FPS:.2f}s)"
print(f"{beat}: clip {dur:.2f}s, kept {start_s:.2f}-{end_s:.2f}s, voice offset {lag:+d} ms -> {name}.mp4 "
      f"({frames} + {spare} frames, {state})")
if not hold:
    # the shot's pin follows the length we just set, so the festival test passes without a manual --repin
    subprocess.run(["npx", "vite-node", "scripts/festival/pin-clip-shots.ts", "--repin", base], cwd=ROOT)
# record where its lines fall, so the festival test catches any later edit that would put lips and voice out of step
subprocess.run(["npx", "vite-node", ".claude/skills/whole-shot-lipsync/scripts/lipsync-timings.ts", "--write",
                f"/film/video/festival/{name}.mp4"], cwd=ROOT, check=True)
print("next: npm run build:festival-cut, then npx vite-node scripts/festival/audit-video-fit.ts")
