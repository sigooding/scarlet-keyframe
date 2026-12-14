"""Fit the timeline to a take (docs/timeline-fits-video-plan.md, code work 8).

The rule (the user, Dec 2026: "i want smooth cuts not pauses you see"): the take decides the shot's length. Never pad
a take with held frames, never speed-fit it to its shot, never let a shot outlast its clip. A take's real part ends at
its last moving frame: what it holds after that is not shown.

The installers call these helpers. They measure the take's real length, trim the clip to it, and write the new length
into src/data/festival-cut.json: `retimeShots` for a shot that is not cut up, the cut's `to` (and the shot's total
when the take is the shot's last piece) for a shot with `inserts`.

    python3 scripts/festival/fit_take.py <shot> <take.mp4> [--in S] [--out S]

Prints the take's length, its last moving frame and the shot length the take wants; changes nothing.
"""
import json, os, subprocess, sys

sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import install_common as C

ROOT = C.ROOT
FPS = 24


def measure(raw, start=0.0, end=None, frames=None, last=None, fps=None, dur=None):
    """The part of a take to install: `start` s to `end` s; by default to the end of its last moving frame.

    A held tail (a model padding its output, a mouth resting) is not part of the take: the piece ends on the last
    frame that moves. Returns {start, end, frames, fps, raw_frames, last_moving, duration, moving_end, held} with
    `end`/`frames` in 24 fps film frames.
    """
    if frames is None:
        fps = fps or C.stream_fps(raw)
        dur = dur if dur is not None else C.duration(raw)
        frames, last = C.last_moving(raw)
    moving_end = min(dur, (last + 1) / fps) if frames > 1 else dur
    end_s = moving_end if end is None else min(float(end), dur)
    start_s = min(max(0.0, float(start)), dur)
    if end_s - start_s < 1.0 / FPS:  # no measurable motion in the part asked for: use the whole take
        end_s = dur
        start_s = 0.0 if end is None else start_s
    n = max(1, int(round((end_s - start_s) * FPS)))
    return {"start": start_s, "end": end_s, "frames": n, "fps": fps, "raw_frames": frames,
            "last_moving": last, "duration": dur, "moving_end": moving_end, "held": max(0.0, dur - end_s)}


def load():
    return C.load_cut()


def save(data):
    C.save_cut(data)


def set_shot_length(data, beat, want_frames):
    """Make the shot `beat` play `want_frames` film frames on screen (retimeShots, less any moveCuts on it)."""
    want = int(want_frames)
    if want <= 0:
        raise SystemExit(f"{beat}: refusing a shot of {want} frames")
    moved = int((data.get("moveCuts") or {}).get(beat, 0))
    val = want - moved
    existing = (data.get("retimeShots") or {}).get(beat)
    if existing == val:
        return None
    data.setdefault("retimeShots", {})[beat] = val
    return (existing, val)


def apply_fit(data, beat, frames_before, frames_after):
    """Write the fitted length for a shot (or report that it already matches). Returns True when it changed."""
    if frames_before == frames_after:
        return False
    change = set_shot_length(data, beat, frames_after)
    moved = int((data.get("moveCuts") or {}).get(beat, 0))
    print(f"{beat}: shot {frames_before} -> {frames_after} frames ({(frames_after - frames_before) / FPS:+.2f}s)"
          + (f", retimeShots[{beat}] = {change[1]}" if change else " (already set)") + (f" (plus moveCuts {moved:+d} frames)" if moved else ""))
    print(f"  the film's clock moves by {(frames_after - frames_before) / FPS:+.2f}s from here on. A line or sound that "
          "ended inside the old length is added to `lCuts` by the installer so it plays on over the next picture; "
          "a refusal in report.retimeRefused means one was missed — list it in `lCuts`, or keep the shot's frames "
          "(--hold or --out, see the skill).")
    return True


def shot_info(*ids):
    return json.loads(subprocess.check_output(
        ["npx", "vite-node", f"{ROOT}/.claude/skills/kling-video/scripts/shot-info.ts", *ids], cwd=ROOT).decode())


def main(argv):
    args, opt, _ = C.parse_opts(argv, {"--in", "--out"}, {"--help"})
    if len(args) < 2 or "--help" in _:
        raise SystemExit(__doc__)
    beat, raw = args[0], args[1]
    m = measure(raw, float(opt.get("--in", 0)), float(opt["--out"]) if "--out" in opt else None)
    info = shot_info(beat)[0]
    if "error" in info:
        raise SystemExit(f"{beat}: {info['error']}")
    print(f"{raw}: {m['duration']:.2f}s at {m['fps']:.3f} fps, last moving frame {m['last_moving']} "
          f"({m['moving_end']:.2f}s), held tail {m['held']:.2f}s")
    print(f"keep {m['start']:.2f}s to {m['end']:.2f}s -> {m['frames']} film frames ({m['frames'] / FPS:.2f}s); "
          f"{beat} plays {info['frames']} of {info['totalFrames']} frames ({info['seconds']}s)")
    print(f"the installer fits {beat} to {m['frames']} frames ({(m['frames'] - int(info['totalFrames'])) / FPS:+.2f}s)")
    return 0


if __name__ == "__main__":
    sys.exit(main(sys.argv[1:]))
