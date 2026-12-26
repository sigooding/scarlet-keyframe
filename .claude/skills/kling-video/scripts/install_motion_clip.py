#!/usr/bin/env python3
"""Puts one real-motion clip over a whole shot of the Festival Cut.

    python3 .claude/skills/kling-video/scripts/install_motion_clip.py <beatId> <clip.mp4 or https URL> <slug>
        [--start S] [--out S] [--hold] [--single]

Reads the shot's length from shot-info.ts, conforms the clip to 1920x1080 at 24 fps, trims it to its real moving
part (a held tail is never shown), writes public/film/video/festival/<slug>.mp4 and makes it the shot's video
(videoShots in src/data/festival-cut.json).

TIMELINE FITS VIDEO (docs/timeline-fits-video-plan.md, code work 8): the take decides the shot's length.
- The shot is set to the take's real length in `retimeShots` (the film's clock after the shot moves by the
  difference), and its pin is re-recorded. Nothing is padded with held frames and nothing is sped up.
- `--start S` skips the first S seconds of the take; `--out S` ends it at S seconds (default: its last moving frame).
- `--hold` keeps the old way (the shot's present length, a short take padded on its last frame): the festival test
  refuses a picture that stands still before its cut, so only use it for a shot meant to hold still.

The clip's own sound, if it has any, stays in the file, trimmed in step with the picture and padded with silence. The film
plays its clips muted, so this changes nothing you hear. It keeps the sound to hand for when it beats the film's own effects
(see "Sound" in SKILL.md).
A shot already split into pieces is refused: lay a clip over one piece with install_clip.py / install_run_clip.py (a
HappyWan take uses those). So is a shot in a same-picture run: the run gets ONE clip, through install_run_clip.py
(`--single` overrides).
"""
import json, os, re, subprocess, sys

HERE = os.path.dirname(os.path.abspath(__file__))
sys.path.insert(0, os.path.abspath(os.path.join(HERE, "..", "..", "..", "..", "scripts", "festival")))
import install_common as C
import fit_take as FT

ROOT, FPS = C.ROOT, 24
args, opt, flags = C.parse_opts(sys.argv[1:], {"--start", "--out"}, {"--hold", "--single"})
if len(args) < 3:
    raise SystemExit(__doc__)
beat, clip, slug = args[:3]
start = float(opt.get("--start", 0.0))
hold = "--hold" in flags

info = FT.shot_info(beat)[0]
if "error" in info:
    sys.exit(f"{beat}: {info['error']}")
if info["split"]:
    sys.exit(f"{beat} is split into pieces: lay the clip over a piece with install_clip.py or install_run_clip.py --any")
if len(info.get("sameRun", [])) > 1 and "--single" not in flags:
    sys.exit(f"{beat} shares its picture with {', '.join(r for r in info['sameRun'] if r != beat)}: make ONE clip for the "
             f"whole run ({info.get('runGenerateSeconds')} s) and install it with install_run_clip.py <clip> <slug> "
             f"{' '.join(info['sameRun'])} (or pass --single to override)")
shot_frames = int(info["frames"])

raw = C.download(clip)
dur = C.duration(raw)
sound = C.has_sound(raw)

if hold:
    frames = shot_frames
    end_s = min(dur, start + frames / FPS)
    spare = 12
    pad = max(0.0, (frames + 12) / FPS - (dur - start)) + 0.1
else:
    m = FT.measure(raw, start, float(opt["--out"]) if "--out" in opt else None)
    start, end_s, frames = m["start"], m["end"], m["frames"]
    tail_frames = max(0, int((m["moving_end"] - end_s) * FPS + 1e-6)) if "--out" in opt else 0
    spare = min(12, tail_frames)
    pad = 0.2 if tail_frames < 0 else 0.0
    if m["held"] > 0.1:
        print(f"  the take ends on {m['held']:.2f}s of held frames: dropped (the shot ends on its last moving frame)")

out = f"{ROOT}/public/film/video/festival/{slug}.mp4"
vf = (f"trim=start={C.seek(start)},setpts=PTS-STARTPTS,scale=1920:1080:force_original_aspect_ratio=increase:flags=lanczos,"
      f"crop=1920:1080,fps=24" + (f",tpad=stop_mode=clone:stop_duration={pad:.3f}" if pad > 0 else ""))
total = (frames + spare) / FPS
audio = (["-af", f"atrim=start={start:.3f},asetpts=PTS-STARTPTS,apad,atrim=0:{total:.4f}", "-c:a", "aac", "-b:a", "160k"]
         if sound else ["-an"])
subprocess.run([C.FFMPEG, "-v", "error", "-y", "-i", raw, "-vf", vf, "-frames:v", str(frames + spare), "-c:v", "libx264",
                "-preset", "slow", "-crf", "20", "-pix_fmt", "yuv420p", *audio, "-movflags", "+faststart", out], check=True)


def loudness(path):
    log = subprocess.run([C.FFMPEG, "-hide_banner", "-i", path, "-vn", "-af", "ebur128=framelog=quiet", "-f", "null", "-"],
                         capture_output=True, text=True).stderr
    found = re.findall(r"I:\s+(-?[0-9.]+|-inf) LUFS", log)
    return found[-1] if found else "?"


data = C.load_cut()
data.setdefault("videoShots", {})[beat] = f"/film/video/festival/{slug}.mp4"
if not hold:
    FT.apply_fit(data, beat, shot_frames, frames)
    if frames < shot_frames:
        C.allow_l_cuts(data, beat, shot_frames, frames)
C.save_cut(data)
if not hold and frames != shot_frames:
    subprocess.run(["npx", "vite-node", "scripts/festival/pin-clip-shots.ts", "--repin", beat], cwd=ROOT)
state = "held to the shot + 12" if hold else f"fitted to {frames} frames ({frames / FPS:.2f}s)"
print(f"{beat}: {dur:.2f}s clip (from {start:.2f}s), kept to {end_s:.2f}s for a {shot_frames / FPS:.2f}s shot -> {slug}.mp4, "
      f"{frames} + {spare} frames ({state}); "
      + (f"its own sound kept in the file ({loudness(out)} LUFS)" if sound else "the clip has no sound"))
print("next: npm run build:festival-cut, then npx vite-node scripts/festival/audit-video-fit.ts")
