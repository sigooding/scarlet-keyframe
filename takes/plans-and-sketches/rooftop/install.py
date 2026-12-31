#!/usr/bin/env python3
"""Puts the three rooftop takes (takes/happywan-tests/, scene 98) in the Festival Cut, 31 Dec 2026.

    python3 takes/plans-and-sketches/rooftop/install.py <empty work folder>

The user: "add rooftop takes". Take 1 is the ORIGINAL, not the paid re-sync: the original's lips say every word, only late, while the
re-sync mumbles and stays shut through the second line. So Vera's three opening lines move onto her lips (WORDS); the rest was in step.
1. The picture: takes 1 and 2 as one clip over nw_b1617 to the start of nw_b1632, take 3 over nw_b1637 to nw_b1648 (from its frame 1, so
   its cuts fall on the shots' own). Shots whose heads touched the black bar sit a little lower (MOVE).
2. nw_b1632: her hand takes the clip (11 frames), then the older "Liar" clip at its own length (89). The two stills round it are gone.
3. The film's own mix stays: its wind, city and trains.
Run it once, from main as it was before. For an upscale at the end of the film: upscale the raw takes and run picture() and laying() only."""
import json, subprocess, sys
from pathlib import Path
import numpy as np

ROOT = Path(__file__).resolve().parents[3]; T = ROOT / "takes/happywan-tests"; SR = 48000
ONE, TWO, THREE = (T / f"s98-{n}.mp4" for n in ("b1617-b1622-take1-30s", "b1622-b1627-take2-15s", "b1637-b1648-take3-33s"))
MOVE = {ONE: ["280-489:20", "622-683:15"], TWO: ["73-112:15"], THREE: ["0-69:25", "70-171:45", "172-525:30", "526-792:45"]}
FIRST = [("nw_b1617", 287), ("nw_b1622", 509), ("nw_b1627", 237), ("nw_b1632", 11)]            # take 1's frames 0 to 683, take 2's 1 to 360
LAST = [("nw_b1637", 69), ("nw_b1638", 102), ("nw_b1640", 354), ("nw_b1648", 246)]             # take 3's 1 to 771
LIAR = 89                                                                                      # the "Liar" clip's own 3.72 s
# clip id -> (recording, its present offsetMs, [(from s, to s in the recording, how many frames later the words play)])
WORDS = {"ac_vox_729": ("155-vera-steadily-mom-flies-home-tonight", -200, [(.14, .94, 23), (.94, 1.62, 25), (1.80, 3.24, 42)]),   # Mom flies home | tonight. | She's taking Mara with her.
         "ac_vox_730": ("155-vera-gently-i-told-her-you-were", 5220, [(.14, 1.71, 38), (1.71, 2.40, 36)]),                         # I told her you were with her | at the end.
         "ac_vox_732": ("155-vera-gently-and-you", 10460, [(.14, 1.0, -3)])}
run = lambda *a: subprocess.run([str(x) for x in a], check=True, capture_output=True, text=True, cwd=ROOT).stdout
KEEP = "-c:v libx264 -preset veryfast -crf 8 -pix_fmt yuv420p -color_range tv -colorspace bt709 -color_primaries bt709 -color_trc bt709".split()


def picture(w):
    for n, take in enumerate(MOVE, 1): run("python3", "scripts/festival/fit-to-take/reframe.py", take, w / f"{n}.mp4", *MOVE[take])
    run("ffmpeg", "-nostdin", "-v", "error", "-y", "-i", w / "1.mp4", "-i", w / "2.mp4", "-filter_complex",
        "[0:v]trim=end_frame=684,setpts=PTS-STARTPTS[a];[1:v]trim=start_frame=1:end_frame=361,setpts=PTS-STARTPTS[b];[a][b]concat=n=2:v=1,fps=24[v]", "-map", "[v]", *KEEP, w / "first.mp4")
    run("ffmpeg", "-nostdin", "-v", "error", "-y", "-i", w / "3.mp4", "-vf", "trim=start_frame=1:end_frame=772,setpts=PTS-STARTPTS,fps=24", "-an", *KEEP, w / "last.mp4")


def voices(P):
    for clip, (name, offset, words) in WORDS.items():
        src = ROOT / f"public/film/voice/s98/{name}.mp3"
        x = np.frombuffer(subprocess.run(["ffmpeg", "-nostdin", "-v", "error", "-i", str(src), "-ac", "1", "-ar", str(SR), "-f", "f32le", "-"], capture_output=True, check=True).stdout, np.float32).astype(float)
        t0 = words[0][0] + words[0][2] / 24; out = np.zeros(int((words[-1][1] + words[-1][2] / 24 - t0 + .03) * SR))
        for a, b, late in words:
            y = x[int(a * SR):int(b * SR)].copy(); i, o = int(.006 * SR), int(.012 * SR)
            y[:i] *= np.linspace(0, 1, i); y[-o:] *= np.linspace(1, 0, o)
            k = round((a + late / 24 - t0) * SR); m = min(len(y), len(out) - k); out[k:k + m] += y[:m]
        new = src.with_name(f"{name}-on-the-lips.mp3")
        subprocess.run(["ffmpeg", "-nostdin", "-v", "error", "-y", "-f", "f32le", "-ac", "1", "-ar", str(SR), "-i", "-", "-c:a", "libmp3lame", "-b:a", "128k", str(new)], input=out.astype(np.float32).tobytes(), check=True)
        P[clip] = {**P.get(clip, {}), "src": f"/film/voice/s98/{new.name}", "offsetMs": round(offset + t0 * 1000), "durationMs": round(len(out) / SR * 1000)}


def data():
    path = ROOT / "src/data/festival-cut.json"; d = json.loads(path.read_text(encoding="utf-8")); voices(d["clipPatches"])
    cap = lambda t, a, b: {"text": t, "inFrame": a, "outFrame": b, "speaker": "VERA", "isNarration": False}
    d["textPatches"]["nw_b1617"] = {**d["textPatches"].get("nw_b1617", {}), "captions": [cap("Mom flies home tonight. She's taking Mara with her.", 20, 130), cap("I told her you were with her at the end.", 165, 232), cap("And you?", 247, 287)]}
    cut = next(i for i in d["inserts"] if i["beatId"] == "nw_b1632"); liar = cut["cuts"][0]
    cut["cuts"] = [{"from": 0, "to": FIRST[3][1], "picture": "/film/img/s98/154-this-is-yours.jpg", "text": "She takes the bird clip."}, {**liar, "from": FIRST[3][1], "to": FIRST[3][1] + LIAR}]
    d["clipPatches"]["ac_vox_740"] = {**d["clipPatches"].get("ac_vox_740", {}), "offsetMs": round(FIRST[3][1] / 24 * 1000)}      # still starts with her clip
    d["textPatches"]["nw_b1632"] = {**d["textPatches"].get("nw_b1632", {}), "captions": [cap("Liar. It was mine.", FIRST[3][1], FIRST[3][1] + LIAR)]}
    d["retimeShots"]["nw_b1632"] = FIRST[3][1] + LIAR; d["clipShotFrames"].pop("nw_b1632~fc1", None)
    path.write_text(json.dumps(d, indent=1, ensure_ascii=False) + "\n", encoding="utf-8")


def laying(w):
    for clip, slug, shots in ((w / "first.mp4", "vera-and-jack-on-the-roof", FIRST), (w / "last.mp4", "vera-and-jack-the-train-passes", LAST)):
        print(run("python3", ".claude/skills/kling-video/scripts/install_run_clip.py", clip, slug, *[s for s, _ in shots], "--any", "--frames", ",".join(str(f) for _, f in shots), "--lipsync", w / "track.mp3")[-1800:])


if __name__ == "__main__":
    W = Path(sys.argv[1]).resolve(); picture(W); data()
    print(run("npm", "run", "-s", "build:festival-cut")[-400:])
    run("ffmpeg", "-nostdin", "-v", "error", "-y", "-i", ONE, "-vn", "-c:a", "libmp3lame", W / "track.mp3")
    laying(W)
