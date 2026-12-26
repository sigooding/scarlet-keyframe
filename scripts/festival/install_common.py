"""Shared pieces of the clip installers (scripts/festival/install_*.py) and the fitters.

A clip file is made of real moving frames followed, very often, by held frames: a model pads its output, an installer
used to clone the last frame to fill the shot, or the film's mouth rests at the end. The "real" part ends at the last
moving frame (same measure as scripts/festival/clip-facts.mjs: mean absolute difference at 96x54 grey, below 0.05 is
held). A take that stops moving is over: nothing after it is used.
"""
import json, os, subprocess

ROOT = os.path.abspath(os.path.join(os.path.dirname(os.path.abspath(__file__)), "..", ".."))
FFMPEG = os.environ.get("FFMPEG", "ffmpeg")
FFPROBE = os.environ.get("FFPROBE", "ffprobe")
HELD = 0.05
W, H = 96, 54


def run(*args, **kw):
    return subprocess.run(args, check=True, **kw)


def ffprobe(*args):
    return subprocess.check_output([FFPROBE, *args]).decode().strip()


def duration(raw):
    return float(ffprobe("-v", "error", "-show_entries", "format=duration", "-of", "csv=p=0", raw))


def stream_fps(raw):
    rate = ffprobe("-v", "error", "-select_streams", "v:0", "-show_entries", "stream=r_frame_rate", "-of", "csv=p=0", raw).split()[0].rstrip(",")
    a, b = rate.split("/") if "/" in rate else (rate, "1")
    return float(a) / (float(b) or 1.0)


def last_moving(raw):
    """(frames, last_moving frame index) of a clip: where its real movement ends."""
    data = subprocess.check_output([FFMPEG, "-nostdin", "-v", "error", "-i", raw, "-vf", f"scale={W}:{H},format=gray", "-f", "rawvideo", "-"])
    n = len(data) // (W * H)
    diff = [0.0] * n
    for i in range(1, n):
        base, prev = i * W * H, (i - 1) * W * H
        diff[i] = sum(abs(data[base + p] - data[prev + p]) for p in range(W * H)) / (W * H)
    last = 0
    for i in range(1, n):
        if diff[i] >= HELD and ((diff[i - 1] if i > 1 else 0.0) >= HELD or (diff[i + 1] if i + 1 < n else 0.0) >= HELD):
            last = i
    return n, last


def has_sound(raw):
    return ffprobe("-v", "error", "-select_streams", "a", "-show_entries", "stream=index", "-of", "csv=p=0", raw) != ""


def download(clip):
    import tempfile
    if clip.startswith("http"):
        raw = os.path.join(tempfile.mkdtemp(), "clip.mp4")
        run("curl", "-sfL", "-o", raw, clip)
        return raw
    return clip


def detect_cuts(raw, want, start=0.0, end=None, min_gap=0.4):
    """Times (seconds) of the strongest picture changes inside the take, or [] unless `want` clear cuts are found.

    A cut is a hard change of scene; a median-based scene check misses two angles of one person in one room, so this
    takes the `want` biggest frame-to-frame jumps (separated by at least `min_gap`) that stand well above the rest.
    Pure Python (no numpy), at 96x54 grey.
    """
    fps = stream_fps(raw)
    dur = duration(raw)
    lo, hi = (start or 0.0), (end if end is not None else dur)
    data = subprocess.check_output([FFMPEG, "-nostdin", "-v", "error", "-i", raw, "-vf", f"scale={W}:{H},format=gray", "-f", "rawvideo", "-"])
    px = W * H
    n = len(data) // px
    diffs = []
    for i in range(1, n):
        base, prev = i * px, (i - 1) * px
        diffs.append(sum(abs(data[base + k] - data[prev + k]) for k in range(px)) / px)
    cand = [(diffs[i], (i + 1) / fps) for i in range(n - 1) if lo + 0.2 < (i + 1) / fps < hi - 0.2]
    if not cand:
        return []
    med = sorted(diffs)[len(diffs) // 2]
    picked = []
    for diff, t in sorted(cand, reverse=True):
        if diff < max(8.0, 5.0 * med):
            break
        if all(abs(t - p) >= min_gap for p in picked):
            picked.append(t)
        if len(picked) == want:
            break
    return sorted(picked) if len(picked) == want else []


def seek(seconds):
    """A trim start 4 ms before the frame asked for: a rounded start can land just past the frame and drop it."""
    return f"{max(0.0, seconds - 0.004):.4f}"


def film_frames(seconds):
    return max(1, int(round(seconds * 24)))


def trim_cut_picture(path):
    return f"video:{path}" if path.startswith("/film/") else path


def load_cut():
    with open(f"{ROOT}/src/data/festival-cut.json", encoding="utf-8") as fh:
        return json.load(fh)


def save_cut(data):
    with open(f"{ROOT}/src/data/festival-cut.json", "w", encoding="utf-8") as fh:
        fh.write(json.dumps(data, indent=1, ensure_ascii=False) + "\n")


def allow_l_cuts(data, beat, was_frames, new_frames):
    """A shortened shot must not chop a sound that ended inside it: add those clips to `lCuts` so they play on over
    the next picture (docs/timeline-fits-video-plan.md, decision 1a). Same list as festivalCut.ts soundEnds/retimeRefused.
    Returns the ids added (and their worst overrun in frames)."""
    if new_frames >= was_frames:
        return []
    export = load_export()
    removed = set(data.get("removeClips") or [])
    ids = set(data.get("lCuts") or [])
    clip_patches = data.get("clipPatches") or {}
    ends = []  # (id, end frames from the shot's start)
    for raw in export.get("audioClips", []) if isinstance(export, dict) else []:
        if raw.get("id") in removed:
            continue
        clip = {**raw, **clip_patches.get(raw.get("id"), {})} if clip_patches.get(raw.get("id")) else raw
        if clip.get("anchorId") == beat and clip.get("lane") in ("voice", "sfx"):
            ends.append((clip["id"], ((clip.get("offsetMs", 0) + clip.get("durationMs", 0)) / 1000.0) * 24))
    for sound in list(data.get("sfx") or []) + list(data.get("voices") or []):
        if sound.get("anchorId") != beat or sound.get("untilAnchorId") or sound.get("loop"):
            continue
        ms = min(sound.get("maxMs", float("inf")), (sound.get("fileMs") or 0) - (sound.get("inMs") or 0))
        if 0 < ms < float("inf"):
            ends.append((sound["id"], ((sound.get("offsetMs", 0) + ms) / 1000.0) * 24))
    added, worst = [], 0.0
    for cid, end in ends:
        if was_frames + 0.5 >= end > new_frames + 0.5 and cid not in ids:
            ids.add(cid)
            added.append(cid)
            worst = max(worst, end - new_frames)
    if added:
        data["lCuts"] = sorted(ids)
        print(f"  {beat}: shortened {was_frames} -> {new_frames} frames; added to lCuts so they play on over the next "
              f"picture: {', '.join(added)} (up to {worst:.0f} frames = {worst / 24:.2f}s past the new end)")
    return added


def load_export():
    with open(os.path.join(ROOT, "src", "data", "director-export.json"), encoding="utf-8") as fh:
        return json.load(fh)


def parse_opts(argv, valued, booleans=()):
    """Split `argv` into positional args, `--flag value` options and boolean flags; any other --flag is an error."""
    opts, flags, args = {}, set(), []
    i = 0
    while i < len(argv):
        a = argv[i]
        if a in valued:
            if i + 1 >= len(argv):
                raise SystemExit(f"{a} needs a value")
            opts[a] = argv[i + 1]
            i += 2
        elif a in booleans:
            flags.add(a)
            i += 1
        elif a.startswith("--"):
            raise SystemExit(f"unknown option {a} (known: {' '.join(sorted([*valued, *booleans]))})")
        else:
            args.append(a)
            i += 1
    return args, opts, flags
