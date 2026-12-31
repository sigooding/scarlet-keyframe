#!/usr/bin/env python3
"""Puts the new opening of scene 1 (over the city, then a crane down to Mara) in the Festival Cut, over nw_b6.

    python3 takes/plans-and-sketches/opening-crane/install.py <empty work folder>

1. The picture: opening-480p.mp4 at 1920x1080, moved down inside the film's black bars where they would hide the tower's red
   lamps (shot 1) and the top of Mara's hair (the end of shot 2). Both moves go the way the take's own camera goes.
2. Its own sound (rain over the roofs, a far train, her steps): public/film/sfx/festival/s1-over-the-city.mp3, at -24 LUFS.
3. The film: the clip over nw_b6 at its full length; the scene's rain and vending machine come in under it as the camera
   reaches the street; the song starts later by as much as the shot grew, so it still falls silent just before Sakai is shot.
Run it once, from main as it was before (nw_b6 at 95 frames)."""
import json, os, subprocess, sys
import numpy as np

HERE = os.path.dirname(os.path.abspath(__file__)); ROOT = os.path.abspath(f"{HERE}/../../..")
TAKE, SLUG = f"{HERE}/opening-480p.mp4", "s1-over-the-city-down-to-mara"
W, H, SW, SH, CUT, LAST = 1920, 1080, 854, 480, 135, 312
OLD = "lipsync-mara-opening-not-tonight-1.mp4"
SONG_MS, RAIN_MS = 138828, 107334


def down(n):
    """How far down the picture sits at frame n, in rows of 720."""
    if n < CUT: return 45 * (1 - n / (CUT - 1))
    x = min(1, max(0, (n - 236) / (304 - 236)))
    return 70 * x * x * (3 - 2 * x)


def lanczos(y, size, scale):
    """Weights that read a picture of `size` rows at the rows y (floats), enlarging it by `scale` (a=3)."""
    k = np.arange(size)[None, :]; d = y[:, None] - k
    w = np.sinc(d) * np.sinc(d / 3) * (np.abs(d) < 3)
    return (w / w.sum(1, keepdims=True)).astype(np.float32)


def picture(out):
    bar = 84 * H / 720
    across = (np.arange(W) + .5) * (H / SH) ** -1 + (SW - W * SH / H) / 2 - .5      # the height fits, the sides lose 1 px
    X = lanczos(np.clip(across, 0, SW - 1), SW, 1).T
    rd = subprocess.Popen(["ffmpeg", "-nostdin", "-v", "error", "-i", TAKE, "-f", "rawvideo", "-pix_fmt", "yuv444p", "-"], stdout=subprocess.PIPE)
    tags = ["-color_range", "tv", "-colorspace", "bt709", "-color_primaries", "bt709", "-color_trc", "bt709"]
    wr = subprocess.Popen(["ffmpeg", "-nostdin", "-v", "error", "-y", "-f", "rawvideo", "-pix_fmt", "yuv444p", "-s", f"{W}x{H}", "-r", "24", "-i", "-", "-i", TAKE,
                           "-map", "0:v", "-map", "1:a", "-c:v", "libx264", "-preset", "veryfast", "-crf", "8", "-pix_fmt", "yuv420p", *tags, "-c:a", "copy", out], stdin=subprocess.PIPE)
    n = 0
    while len(buf := rd.stdout.read(SW * SH * 3)) == SW * SH * 3:
        by = down(n) * H / 720
        y = np.arange(H, dtype=np.float64)
        y = np.where(y < bar, y * (bar - by) / bar, y - by)                          # the gap closes under the black bar
        Y = lanczos(np.clip((y + .5) * SH / H - .5, 0, SH - 1), SH, 1)
        f = np.frombuffer(buf, np.uint8).reshape(3, SH, SW).astype(np.float32)
        wr.stdin.write(np.stack([np.rint(np.clip(Y @ (p @ X), 0, 255)).astype(np.uint8) for p in f]).tobytes()); n += 1
    wr.stdin.close(); rd.wait()
    if wr.wait() or n != LAST + 1: sys.exit(f"picture: {n} frames")


def sound(out):
    """The whole take's own sound at -24 LUFS; it ends in a half-second fade, with the scene's rain already under it."""
    log = subprocess.run(["ffmpeg", "-nostdin", "-hide_banner", "-i", TAKE, "-vn", "-af", "ebur128=framelog=quiet", "-f", "null", "-"], capture_output=True, text=True).stderr
    lufs = float([l for l in log.splitlines() if l.strip().startswith("I:")][-1].split()[1]); end = (LAST + 1) / 24
    chain = f"volume={-24 - lufs:.2f}dB,alimiter=limit=0.7:attack=1:release=60:level=disabled,atrim=0:{end:.3f},afade=t=in:d=0.3,afade=t=out:st={end - .5:.3f}:d=0.5"
    subprocess.run(["ffmpeg", "-nostdin", "-v", "error", "-y", "-i", TAKE, "-vn", "-map_metadata", "-1", "-af", chain, "-ar", "48000", "-c:a", "libmp3lame", "-b:a", "192k", out], check=True)
    print(f"sound: {lufs} LUFS raised to -24")


def film(work):
    """The clip over nw_b6 at its full length, its sound, the scene's rain and machine from 8 s on, the song 218 frames later."""
    subprocess.run(["python3", f"{ROOT}/.claude/skills/kling-video/scripts/install_motion_clip.py", "nw_b6", f"{work}/framed.mp4", SLUG], cwd=ROOT, check=True)
    path = f"{ROOT}/src/data/festival-cut.json"; d = json.load(open(path, encoding="utf-8"))
    if d["retimeShots"]["nw_b6"] != LAST + 1: sys.exit(f"nw_b6 came out at {d['retimeShots']['nw_b6']} frames")
    ms = float(subprocess.run(["ffprobe", "-v", "error", "-show_entries", "format=duration", "-of", "csv=p=0", f"{ROOT}/public/film/sfx/festival/s1-over-the-city.mp3"], capture_output=True, text=True).stdout) * 1000
    # gain: her steps' rain at the level of the film's own rain (-36 dB in the mix), the city and its train a little over it
    d["sfx"].append({"id": "fc_sfx_74", "lane": "sfx", "src": "/film/sfx/festival/s1-over-the-city.mp3", "anchorId": "nw_b6", "gain": 0.62, "fileMs": round(ms), "offsetMs": 0, "fadeInMs": 0, "fadeOutMs": 0, "loop": False})
    # both end on the same pictures as before (found with the film's own clock: song to frame 4102, rain to frame 3294)
    d["clipPatches"]["ac_mus_760"] = {"offsetMs": 11713, "durationMs": SONG_MS}
    d["clipPatches"]["ac_amb_776"] = {"offsetMs": 8000, "durationMs": RAIN_MS, "fadeInMs": 4000}
    del d["lipSyncTimings"][f"/film/video/festival/{OLD}"]
    open(path, "w", encoding="utf-8").write(json.dumps(d, indent=1, ensure_ascii=False) + "\n")
    subprocess.run(["git", "mv", f"public/film/video/festival/{OLD}", "takes/scene-1-previous/"], cwd=ROOT, check=True)


if __name__ == "__main__":
    work = sys.argv[1]; os.makedirs(work, exist_ok=True)
    picture(f"{work}/framed.mp4"); sound(f"{ROOT}/public/film/sfx/festival/s1-over-the-city.mp3"); film(work)
