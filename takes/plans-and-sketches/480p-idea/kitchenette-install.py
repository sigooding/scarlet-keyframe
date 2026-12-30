#!/usr/bin/env python3
"""Lays the kitchenette take into the film, after the kiss and before the newsroom (nw_b899, 42:31). Run it once the user likes the look.

    python3 takes/plans-and-sketches/480p-idea/kitchenette-install.py <take.mp4: the upscaled one, or kitchenette-480p.mp4>

It moves the picture down 25 of 720 rows (the lamp and her hair were under the film's top bar), makes it 1920x1080 at 24 fps,
takes the sound from the 480p take (Topaz may drop it) and writes the shot, its length and its sound to festival-cut.json.
Then: npm run build:festival-cut, pin-clip-shots.ts, the previews and the tests, as after any clip."""
import json, os, subprocess, sys, tempfile

HERE = os.path.dirname(os.path.abspath(__file__)); ROOT = os.path.abspath(f"{HERE}/../../..")
CLIP, SOUND, DATA = "/film/video/festival/alive-s53-the-light-goes-out.mp4", "/film/sfx/festival/kitchenette-light-out.mp3", f"{ROOT}/src/data/festival-cut.json"
KISS_ENDS = 230  # frames of nw_b899 that the lip sync and the kiss already fill


def run(*a): return subprocess.run(a, check=True, capture_output=True, text=True).stdout.strip()


def frames(f): return int(run("ffprobe", "-v", "error", "-count_packets", "-select_streams", "v:0", "-show_entries", "stream=nb_read_packets", "-of", "csv=p=0", f).split(",")[0])


take = os.path.abspath(sys.argv[1]); n = frames(take)
with tempfile.TemporaryDirectory() as tmp:
    run(sys.executable, f"{ROOT}/scripts/festival/fit-to-take/reframe.py", take, f"{tmp}/r.mp4", f"0-{n - 1}:25")
    run("ffmpeg", "-nostdin", "-v", "error", "-y", "-i", f"{tmp}/r.mp4", "-an", "-vf",
        "scale=1920:1080:force_original_aspect_ratio=increase:flags=lanczos,crop=1920:1080,setsar=1,fps=24", "-c:v", "libx264", "-preset", "medium",
        "-crf", "16", "-pix_fmt", "yuv420p", "-colorspace", "bt709", "-color_primaries", "bt709", "-color_trc", "bt709", "-color_range", "tv",
        "-movflags", "+faststart", f"{ROOT}/public{CLIP}")
n = frames(f"{ROOT}/public{CLIP}"); long = n / 24
run("ffmpeg", "-nostdin", "-v", "error", "-y", "-i", f"{HERE}/kitchenette-480p.mp4", "-vn", "-af",
    f"volume=3dB,afade=t=in:d=0.12,afade=t=out:st={long - .28:.2f}:d=0.28", "-c:a", "libmp3lame", "-q:a", "2", f"{ROOT}/public{SOUND}")
ms = round(float(run("ffprobe", "-v", "error", "-show_entries", "format=duration", "-of", "csv=p=0", f"{ROOT}/public{SOUND}")) * 1000)

d = json.load(open(DATA, encoding="utf-8"))
kiss = next(x for x in d["inserts"] if x["beatId"] == "nw_b899")
kiss["cuts"] = [c for c in kiss["cuts"] if c["from"] < KISS_ENDS] + [{
    "from": KISS_ENDS, "to": KISS_ENDS + n, "picture": f"video:{CLIP}", "text": "Night, the kitchenette. She puts out the light, and he stays."}]
d["retimeShots"]["nw_b899"] = KISS_ENDS + n
d["sfx"] = [x for x in d["sfx"] if x["src"] != SOUND]
free = max(int(x["id"].rsplit("_", 1)[1]) for x in d["sfx"] if x["id"].startswith("fc_sfx_")) + 1
d["sfx"].append({"id": f"fc_sfx_{free}", "lane": "sfx", "src": SOUND, "anchorId": "nw_b899", "gain": 1, "fileMs": ms,
                 "offsetMs": round(KISS_ENDS / 24 * 1000, 1), "durationMs": round(long * 1000), "fadeInMs": 0, "fadeOutMs": 0, "loop": False})
open(DATA, "w", encoding="utf-8").write(json.dumps(d, indent=1, ensure_ascii=False) + "\n")
print(f"{n} frames after the kiss, sound fc_sfx_{free}")
