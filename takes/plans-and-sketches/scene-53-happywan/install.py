#!/usr/bin/env python3
"""Lays the 480p takes of scenes 51 to 53 into the film (30 Dec 2026): the model at dawn, the bathroom, the light seen from outside.

    python3 takes/plans-and-sketches/scene-53-happywan/install.py <empty work folder>

It makes the re-framed clips and the sounds and writes the shots' lengths, sounds and voices to festival-cut.json; the clips themselves go in
with the install_run_clip.py lines it prints. For the upscaled clips at the end of the film: only those lines are run again."""
import json, subprocess, sys
from pathlib import Path

ROOT = Path(__file__).resolve().parents[3]; HERE = Path(__file__).resolve().parent; W = Path(sys.argv[1]); FPS = 24
FIX = HERE.parent / "fix-scripts"; BATH, OUT, MODEL = HERE / "bath-480p.mp4", HERE / "outside-480p.mp4", HERE.parent / "scene-51-model/model-480p.mp4"
SFX, VOX = ROOT / "public/film/sfx/festival", ROOT / "public/film/voice/s53"
run = lambda *a: subprocess.run([str(x) for x in a], check=True, capture_output=True, text=True).stdout
def lufs(f):
    e = subprocess.run(["ffmpeg", "-hide_banner", "-nostats", "-i", str(f), "-af", "ebur128=framelog=quiet", "-f", "null", "-"], capture_output=True, text=True).stderr
    return float([l.split()[1] for l in e.splitlines() if l.strip().startswith("I:")][-1])
ms = lambda f: round(float(run("ffprobe", "-v", "error", "-show_entries", "format=duration", "-of", "csv=p=0", f)) * 1000)

# the film's shots over the takes, in frames
BATHSHOTS = [("nw_b876", 302), ("nw_b883", 40), ("nw_b884", 108), ("nw_b887", 35), ("nw_b888", 30), ("nw_b888~fc1", 48), ("nw_b891", 49), ("nw_b892", 8),
             ("nw_b893", 38), ("nw_b894", 103), ("nw_b899", 259), ("nw_b899~fc1", 61)]
MODELSHOTS = [("nw_b866", 68), ("nw_b871", 125)]; OUTSIDE = 187    # the take's last 6 frames hardly move
at, n = {}, 0
for k, f in BATHSHOTS: at[k] = n; n += f
assert n == 1081
# clip, its shot, the take's seconds, the new file, the film's voiceGainDb for the old file
LINES = [(443, "nw_b876", 2.52, 3.34, "221-vera-who-did-this"), (444, "nw_b876", 4.97, 6.05, "221-jack-i-don-t-know"), (445, "nw_b876", 6.52, 7.40, "221-vera-you-don-t-know"),
         (446, "nw_b876", 8.15, 12.56, "221-jack-two-that-i-saw-masks-they"), (448, "nw_b884", 15.88, 17.55, "221-vera-you-told-me-it-was-just"),
         (449, "nw_b884", 17.78, 18.92, "221-jack-it-was-just-an-inn"), (450, "nw_b888", 22.40, 23.28, "221-vera-what"), (451, "nw_b893", 25.8334, 27.40, "221-vera-jack-what"),
         (452, "nw_b894", 27.60, 31.25, "221-jack-nothing-i-m-sorry-nothing"), (453, "nw_b899", 34.60, 36.65, "275-vera-don-t-go-anywhere-else-without"),
         (454, "nw_b899", 37.03, 37.75, "275-jack-i-won-t")]
QUIET = "0.9-1.5 3.7-4.9 19.0-20.1 23.6-25.7 31.9-34.3 38.0-42.9".split()

# 1. pictures: heads and hands into the wide frame (rows of 720), the ripples off the tray
run(sys.executable, ROOT / "scripts/festival/fit-to-take/reframe.py", BATH, W / "bath.mp4", "83-147:50", "148-184:45", "302-341:-45", "342-449:40", "515-562:45", "761-1019:48")
run(sys.executable, ROOT / "scripts/festival/fit-to-take/reframe.py", OUT, W / "outside.mp4", "0-192:40")
run(sys.executable, "-I", FIX / "dry-tray.py", MODEL, W / "model.mp4")

# 2. sounds: the bathroom's own quiet and its lines apart; the outside without the light switch; the model louder
cmd = [sys.executable, "-I", ROOT / "scripts/festival/take_sound.py", BATH, W / "bed.mp3"]
for _, _, a, b, name in LINES: cmd += ["--line", f"{a}-{b}={VOX / (name + '-take.mp3')}"]
for q in QUIET: cmd += ["--quiet", q]
run(*cmd)
run(sys.executable, "-I", FIX / "unclick.py", OUT, W / "outside.wav", 2.935, 3.09, 2.72)
LIMIT = "alimiter=limit=0.8:attack=1:release=60:level=disabled"
def sound(src, dst, db, long, extra=""):
    run("ffmpeg", "-nostdin", "-v", "error", "-y", "-i", src, "-vn", "-af", f"volume={db}dB{extra},{LIMIT},afade=t=in:d=0.04,afade=t=out:st={long - .25:.3f}:d=0.25,atrim=0:{long:.4f}", "-ar", "48000", "-c:a", "libmp3lame", "-b:a", "192k", dst)
wring = ",volume='1+0.78*min(1,max(0,min((t-12.5)/0.15,(14.3-t)/0.2)))':eval=frame"       # she wrings the cloth: 5 dB nearer
sound(W / "bed.mp3", SFX / "s53-the-bathroom.mp3", 4, 1081 / FPS, wring)
sound(W / "outside.wav", SFX / "s53-the-light-goes-out.mp3", 4, OUTSIDE / FPS)
sound(MODEL, SFX / "s51-the-model.mp3", 10, 193 / FPS)

# 3. the film's data
DATA = ROOT / "src/data/festival-cut.json"; d = json.loads(DATA.read_text(encoding="utf-8"))
for num, shot, a, b, name in LINES:
    f = VOX / f"{name}-take.mp3"; base = d["voiceGainDb"].get(f"/film/voice/s53/{name}.mp3", 0)
    d["clipPatches"][f"ac_vox_{num}"] = {"src": f"/film/voice/s53/{name}-take.mp3", "durationMs": min(ms(f), round((b - a) * 1000)), "offsetMs": round((a - at[shot] / FPS) * 1000), "gain": round(10 ** ((-19 - lufs(f) - base) / 20), 3)}
    print(num, shot, d["clipPatches"][f"ac_vox_{num}"], lufs(f))
for i, (src, shot) in enumerate([("s51-the-model", "nw_b866"), ("s53-the-bathroom", "nw_b876"), ("s53-the-light-goes-out", "nw_b899")], 70):
    d["sfx"] = [x for x in d["sfx"] if x["src"] != f"/film/sfx/festival/{src}.mp3"]
    d["sfx"].append({"id": f"fc_sfx_{i}", "lane": "sfx", "src": f"/film/sfx/festival/{src}.mp3", "anchorId": shot, "gain": 1, "fileMs": ms(SFX / f"{src}.mp3"),
                     "offsetMs": round(320 / FPS * 1000, 1) if shot == "nw_b899" else 0, "fadeInMs": 0, "fadeOutMs": 0, "loop": False})
for x in ("ac_sfx_447", "ac_amb_821"):                                                       # the film's cloth and room tone: the take has its own
    if x not in d["removeClips"]: d["removeClips"].append(x)
if "ac_vox_449" not in d["lCuts"]: d["lCuts"].append("ac_vox_449")                         # "inn" rings 4 frames into the next shot
R = d["retimeShots"]
for k, f in BATHSHOTS + MODELSHOTS:
    if "~" not in k: R[k] = f
R["nw_b888"], R["nw_b899"] = 78, 259 + 61 + OUTSIDE
# the subtitles, in their shots' frames, as the take speaks them (one that runs past its shot goes on over the next)
SUBS = {"nw_b876": [("Who did this?", 60, 108, "VERA"), ("I don't know.", 119, 154, "JACK"), ("You don't know?", 156, 192, "VERA"),
                    ("Two that I saw. Masks. They didn't introduce themselves.", 195, 318, "JACK")],
        "nw_b884": [("You told me it was just an inn.", 39, 83, "VERA"), ("It was just an inn.", 85, 126, "JACK")],
        "nw_b888": [("What is it?", 52, 90, "VERA")], "nw_b893": [("Jack. What!", 0, 38, "VERA")], "nw_b894": [("Nothing. I'm sorry. Nothing.", 4, 101, "JACK")],
        "nw_b899": [("Don't go anywhere else without telling me.", 69, 125, "VERA"), ("I won't.", 128, 164, "JACK")]}
for k, L in SUBS.items():
    d["textPatches"][k] = {"captions": [{"text": t, "inFrame": a, "outFrame": b, "speaker": who, "isNarration": False} for t, a, b, who in L]}
CLIP = "video:/film/video/festival/"                                                       # the old clips hold the places until the installer comes
d["inserts"] = [x for x in d["inserts"] if x["beatId"] not in ("nw_b888", "nw_b899")] + [
    {"beatId": "nw_b888", "cuts": [{"from": 30, "to": 78, "picture": CLIP + "lipsync-vera-wrings-the-cloth.mp4", "text": "Vera: \"What is it?\""}]},
    {"beatId": "nw_b899", "cuts": [{"from": 259, "to": 320, "picture": CLIP + "lipsync-jack-and-vera-before-the-kiss.mp4", "text": "The kiss over, he lays the phone face down."},
                                   {"from": 320, "to": 320 + OUTSIDE, "picture": CLIP + "lipsync-vera-wrings-the-cloth.mp4", "text": "Outside, rain. Vera's window goes dark. He stays."}]}]
DATA.write_text(json.dumps(d, indent=1, ensure_ascii=False) + "\n", encoding="utf-8")
K = "python3 .claude/skills/kling-video/scripts/install_run_clip.py"
print(f"\n{K} {W}/bath.mp4 jack-and-vera-the-bathroom {' '.join(k for k, _ in BATHSHOTS)} --any --frames {','.join(str(f) for _, f in BATHSHOTS)} --lipsync {HERE}/bath-track.mp3")
print(f"{K} {W}/model.mp4 alive-s51-the-model {' '.join(k for k, _ in MODELSHOTS)} --any --frames 68,125")
print(f"{K} {W}/outside.mp4 alive-s53-the-light-goes-out nw_b899~fc2 --any --frames {OUTSIDE}")
