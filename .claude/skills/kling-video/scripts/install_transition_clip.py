#!/usr/bin/env python3
"""Lays one two-shot clip over two consecutive Festival Cut shots: the first half over the first, the second over the
second, so the action carries across the cut.

    python3 .claude/skills/kling-video/scripts/install_transition_clip.py <beatA> <beatB> <clip.mp4 or URL> <slug>
        [--in S] [--hold]

The clip is made from shot A's picture as the start frame and shot B's as the end frame, with a hard cut asked for at
the seam (see references/full-notes.md). This finds that cut (the strongest picture change in the take; if there is none, it splits in
proportion to the two shots' lengths), plays each half at real time (never sped up or slowed), writes
public/film/video/festival/<slug>-a.mp4 and -b.mp4 and makes them the two shots' videos (videoShots).

TIMELINE FITS VIDEO (docs/timeline-fits-video-plan.md): the take decides the shots' lengths. Each half is trimmed to
its real moving frames (the take's held tail dropped; spare frames are the take's own next frames), and the two shots
are set to the halves' lengths in `retimeShots` and re-pinned. The film's clock moves by the change. `--hold` keeps the
old way (each half speed-fitted to its shot's present length and padded on its last frame), which the festival test
refuses for held frames and which drifts from real time.
The clip's own sound, if it has any, stays in each half, cut with the picture. The film plays its clips muted, so it is
only kept to hand for when it beats the film's own effects (see "Sound" in SKILL.md).
"""
import json, os, subprocess, sys

HERE = os.path.dirname(os.path.abspath(__file__))
sys.path.insert(0, os.path.abspath(os.path.join(HERE, "..", "..", "..", "..", "scripts", "festival")))
import install_common as C
import fit_take as FT

ROOT, FPS = C.ROOT, 24
args, opt, flags = C.parse_opts(sys.argv[1:], {"--in"}, {"--hold"})
if len(args) < 4:
    raise SystemExit(__doc__)
beat_a, beat_b, clip, slug = args[:4]
start = float(opt.get("--in", 0.0))
hold = "--hold" in flags

info = FT.shot_info(beat_a, beat_b)
for i in info:
    if "error" in i:
        sys.exit(f"{i['id']}: {i['error']}")
    if i["split"]:
        sys.exit(f"{i['id']} is split into pieces: not for a transition clip")
fa, fb = int(info[0]["frames"]), int(info[1]["frames"])

raw = C.download(clip)
dur = C.duration(raw)
sound = C.has_sound(raw)
m = FT.measure(raw, start)
avail = m["moving_end"] - start
expected = avail * fa / (fa + fb)
cuts = C.detect_cuts(raw, 1, start, m["end"])
seam = cuts[0] - start if cuts else expected
if cuts:
    print(f"clip {dur:.2f}s, real movement ends {m['moving_end']:.2f}s; cut found at {seam:.2f}s (expected near {expected:.2f}s)")
else:
    print(f"clip {dur:.2f}s, real movement ends {m['moving_end']:.2f}s; no cut found: splitting at {seam:.2f}s in proportion to the shots")

if hold:
    halves = [(beat_a, "a", 0.0, seam, fa), (beat_b, "b", seam, dur - seam, fb)]
else:
    end_b = start + avail
    fa_new, fb_new = C.film_frames(seam), C.film_frames(end_b - start - seam)
    if fa_new < 6 or fb_new < 6:
        sys.exit(f"the take's halves are too short ({fa_new} and {fb_new} frames): make a longer take")
    halves = [(beat_a, "a", start, seam, fa_new), (beat_b, "b", start + seam, end_b - start - seam, fb_new)]

data = C.load_cut()
for beat, part, s0, length, frames in halves:
    out = f"{ROOT}/public/film/video/festival/{slug}-{part}.mp4"
    speed = length / (frames / FPS) if hold else 1.0
    tail_frames = max(0, int((m["moving_end"] - s0) * FPS + 1e-6))
    if hold:
        spare = 12
        pad = 0.2
    else:
        spare = min(12, max(0, tail_frames - frames))
        pad = 0.0 if tail_frames >= frames else 0.2
    vf = (f"trim=start={C.seek(s0)}:duration={length:.3f},setpts=(PTS-STARTPTS)" + (f"/{speed:.5f}" if abs(speed - 1) > 1e-6 else "")
          + ",scale=1920:1080:force_original_aspect_ratio=increase:flags=lanczos,crop=1920:1080,fps=24"
          + (f",tpad=stop_mode=clone:stop_duration={pad:.3f}" if pad > 0 else ""))
    audio = (["-af", f"atrim=start={s0:.3f}:duration={length:.3f},asetpts=PTS-STARTPTS,atempo={speed:.5f},apad,"
                     f"atrim=0:{(frames + spare) / FPS:.4f}", "-c:a", "aac", "-b:a", "160k"] if sound else ["-an"])
    subprocess.run([C.FFMPEG, "-v", "error", "-y", "-i", raw, "-vf", vf, "-frames:v", str(frames + spare), "-c:v", "libx264",
                    "-preset", "slow", "-crf", "20", "-pix_fmt", "yuv420p", *audio, "-movflags", "+faststart", out], check=True)
    data.setdefault("videoShots", {})[beat] = f"/film/video/festival/{slug}-{part}.mp4"
    note = "" if abs(speed - 1) < 1e-6 else f" (speed {speed:.3f}x)"
    print(f"{beat}: {frames} frames ({frames / FPS:.2f}s) from {s0:.2f}s of the clip -> {slug}-{part}.mp4{note}"
          + ("; its own sound kept, in sync" if sound else "; the clip has no sound"))
    if not hold and frames != (fa if part == "a" else fb):
        was = fa if part == "a" else fb
        FT.apply_fit(data, beat, was, frames)
        if frames < was:
            C.allow_l_cuts(data, beat, was, frames)
C.save_cut(data)
if not hold:
    changed = [h[0] for h in halves if h[4] != (fa if h[1] == "a" else fb)]
    if changed:
        subprocess.run(["npx", "vite-node", "scripts/festival/pin-clip-shots.ts", "--repin", *changed], cwd=ROOT)
print("next: npm run build:festival-cut, then npx vite-node scripts/festival/audit-video-fit.ts")
