#!/usr/bin/env python3
"""Lays Mara in the bar into the film (scene 2): shots 1 to 4, 7 and 8 of the first take, shots 5 and 6 of the redo.

    python3 takes/plans-and-sketches/bar-mara-hides/install.py <empty work folder>

It re-frames and joins the takes, makes the scene's sound and voices, and writes lengths, sounds, lines and subtitles to
festival-cut.json; the joined clip goes in with the install_run_clip.py line it prints. For the upscale at the end of the film: upscale the
two raw takes, and run only the first part and that line again."""
import json, shutil, subprocess, sys
from pathlib import Path
import numpy as np

ROOT = Path(__file__).resolve().parents[3]; HERE = Path(__file__).resolve().parent; W = Path(sys.argv[1]); FPS, SR = 24, 48000
TAKE, REDO = HERE / "bar-480p.mp4", HERE / "redo-480p.mp4"
SFX, VOX = ROOT / "public/film/sfx/festival", ROOT / "public/film/voice/s2"
run = lambda *a: subprocess.run([str(x) for x in a], check=True, capture_output=True, text=True).stdout
def lufs(f):
    e = subprocess.run(["ffmpeg", "-hide_banner", "-nostats", "-i", str(f), "-af", "ebur128=framelog=quiet", "-f", "null", "-"], capture_output=True, text=True).stderr
    return float([l.split()[1] for l in e.splitlines() if l.strip().startswith("I:")][-1])
ms = lambda f: round(float(run("ffprobe", "-v", "error", "-show_entries", "format=duration", "-of", "csv=p=0", f)) * 1000)

# ---- what the redo decides (frames of the redo; seconds for its sounds)
CUT, END = 77, 192                         # shot 5 is 0 to CUT, shot 6 CUT to END
HERS = (1.00, 1.92)                        # her line in the redo's sound
DOOR = 6.0                                 # the street door opens
QUIET2 = ["0.1-0.9", "3.4-4.4"]
MOVE2 = ["0-76:30", "77-191:-30"]          # rows of 720: + shows more of the top
BED_DB, SHOT_DB = -5, -2                   # the takes' sound, and the film's own shots, in the film's mix

# 1. the pictures: heads and feet into the wide frame, then the takes joined in the film's order
run(sys.executable, ROOT / "scripts/festival/fit-to-take/reframe.py", TAKE, W / "take.mp4", "0-39:20", "80-160:45", "296-372:40")
run(sys.executable, ROOT / "scripts/festival/fit-to-take/reframe.py", REDO, W / "redo.mp4", *MOVE2)
PIECES = [("take", 0, 203), ("redo", 0, END), ("take", 296, 457)]
cut = "".join(f"[{0 if k == 'take' else 1}:v]trim=start_frame={a}:end_frame={b},setpts=PTS-STARTPTS[v{i}];" for i, (k, a, b) in enumerate(PIECES))
run("ffmpeg", "-nostdin", "-v", "error", "-y", "-i", W / "take.mp4", "-i", W / "redo.mp4", "-filter_complex", cut + "[v0][v1][v2]concat=n=3:v=1[v]", "-map", "[v]", "-r", FPS, "-c:v", "libx264", "-crf", "8", "-pix_fmt", "yuv420p", W / "bar.mp4")
SHOTS = [("nw_b53", 40), ("nw_b53~fc1", 40), ("nw_b55", 81), ("nw_b57", 42), ("nw_b57~fc1", CUT), ("nw_b59", END - CUT), ("nw_b60", 77), ("nw_b61", 84)]
at, n = {}, 0
for k, f in SHOTS: at[k] = n; n += f
FRAMES = n
print("frames", FRAMES, at)

# 2. the sound: each take's own, its lines apart, joined under the same cuts; the film's own shots on her flinches
T1 = [(2.02, 2.24, ""), (2.44, 3.14, "21-journalist-startled-miss-voss"), (3.70, 5.84, "21-journalist-concerned-are-you-okay-where"), (8.95, 9.95, "")]
cmd = [sys.executable, "-I", ROOT / "scripts/festival/take_sound.py", TAKE, W / "bed1.mp3"]
for a, b, name in T1: cmd += ["--line", f"{a}-{b}" + (f"={VOX / (name + '-take.mp3')}" if name else "")]
for q in ("6.8-8.3", "10.6-11.2"): cmd += ["--quiet", q]
print(run(*cmd))
cmd = [sys.executable, "-I", ROOT / "scripts/festival/take_sound.py", REDO, W / "bed2.mp3", "--line", f"{HERS[0]}-{HERS[1]}={VOX / '22-mara-low-they-re-here-take.mp3'}"]
for q in QUIET2: cmd += ["--quiet", q]
print(run(*cmd))
def read(f): return np.frombuffer(subprocess.run(["ffmpeg", "-nostdin", "-v", "error", "-i", str(f), "-ac", "2", "-ar", str(SR), "-f", "f32le", "-"], capture_output=True, check=True).stdout, np.float32).astype(float).reshape(-1, 2)
bed1, bed2, shots = read(W / "bed1.mp3"), read(W / "bed2.mp3"), read(ROOT / "public/film/sfx/shot2-fall-late.mp3")
def quiet(x, spans):                       # the usual level of a stretch of rain
    v = [np.sqrt((x[i:i + 2400] ** 2).mean()) for a, b in spans for i in range(int(a * SR), int(b * SR) - 2400, 2400)]
    return np.median(v)
bed2 = bed2 * quiet(bed1, [(7.0, 8.2), (10.6, 11.2)]) / quiet(bed2, [tuple(float(v) for v in q.split("-")) for q in QUIET2])
TAIL, H = 2.4, .06                         # the fall rings on into the next shot; short crossfades where two takes meet
out = np.zeros((int((FRAMES / FPS + TAIL) * SR), 2))
def lay(x, a, b, t, h0=H, h1=H):           # seconds a to b of x, from t, with a fade each side of the cut
    i, j = max(0, int((a - h0) * SR)), min(len(x), int((b + h1) * SR)); y = x[i:j].copy(); f = int(2 * H * SR)
    if h0: y[:f] *= np.sin(np.linspace(0, np.pi / 2, f))[:, None]
    if h1: y[-f:] *= np.cos(np.linspace(0, np.pi / 2, f))[:, None]
    k = int(t * SR) - (int(a * SR) - i); y = y[: len(out) - k]; out[k:k + len(y)] += y
t7 = at["nw_b60"] / FPS; t8 = at["nw_b61"] / FPS
lay(bed1, 0, 203 / FPS, 0, h0=0)
lay(bed2, 0, END / FPS, 203 / FPS)
lay(bed1, 296 / FPS, 457 / FPS - .06, t7)
lay(bed1, 13.3, 13.3 + TAIL, FRAMES / FPS - .06)                                              # the rain goes on under the next shot
for a, b, when in ((.985, 1.355, 15.88), (1.355, 2.0, 17.70), (2.0, 4.6, 18.33)):             # shot, shot, fall: the film's own, on her flinches
    y = shots[int(a * SR):int(b * SR)].copy(); f = int(.012 * SR); y[-f:] *= np.linspace(1, 0, f)[:, None]
    k = int((t8 + when - 373 / FPS) * SR); y = y[: len(out) - k]; out[k:k + len(y)] += y * 10 ** (SHOT_DB / 20) / 10 ** (BED_DB / 20)
f = int(.5 * SR); out[-f:] *= np.linspace(1, 0, f)[:, None]
subprocess.run(["ffmpeg", "-nostdin", "-v", "error", "-y", "-f", "f32le", "-ac", "2", "-ar", str(SR), "-i", "-", "-af", f"volume={BED_DB}dB,alimiter=limit=0.8:attack=1:release=60:level=disabled",
                "-c:a", "libmp3lame", "-b:a", "192k", str(SFX / "s2-mara-hides.mp3")], input=out.astype(np.float32).tobytes(), check=True)
print("bed", lufs(SFX / "s2-mara-hides.mp3"), "LUFS", ms(SFX / "s2-mara-hides.mp3"), "ms")

# 3. the film's data
DATA = ROOT / "src/data/festival-cut.json"; d = json.loads(DATA.read_text(encoding="utf-8"))
gain = lambda f: round(10 ** ((-19 - lufs(f)) / 20), 3)
for cid, shot, a, b, name in (("ac_vox_19", "nw_b53", *T1[1]), ("ac_vox_20", "nw_b55", *T1[2])):
    f = VOX / f"{name}-take.mp3"
    d["clipPatches"][cid] = {"src": f"/film/voice/s2/{f.name}", "durationMs": min(ms(f), round((b - a) * 1000)), "offsetMs": round((a - at[shot] / FPS) * 1000), "gain": gain(f)}
    print(cid, d["clipPatches"][cid])
her = VOX / "22-mara-low-they-re-here-take.mp3"
d["voices"] = [v for v in d["voices"] if v["id"] != "fc_vox_mara_theyre_here"] + [
    {"id": "fc_vox_mara_theyre_here", "lane": "voice", "src": f"/film/voice/s2/{her.name}", "anchorId": "nw_b57", "offsetMs": round((42 / FPS + HERS[0]) * 1000), "gain": gain(her), "fadeInMs": 12, "fadeOutMs": 24, "fileMs": ms(her)}]
excuse = DOOR + .75 - CUT / FPS                                                              # she hears the man's voice from her hiding place
d["clipPatches"]["ac_vox_22"] = {"anchorId": "nw_b59", "offsetMs": round(excuse * 1000)}
d["sfx"] = [x for x in d["sfx"] if x["id"] != "fc_sfx_73"] + [
    {"id": "fc_sfx_73", "lane": "sfx", "src": "/film/sfx/festival/s2-mara-hides.mp3", "anchorId": "nw_b53", "gain": 1, "fileMs": ms(SFX / "s2-mara-hides.mp3"), "offsetMs": 0, "fadeInMs": 0, "fadeOutMs": 0, "loop": False}]
for x in ("ac_sfx_18", "ac_sfx_21", "ac_sfx_23"):                                            # the door, the door again, the shots: the take has its own
    if x not in d["removeClips"]: d["removeClips"].append(x)
for k in ("nw_b53", "nw_b55", "nw_b57", "nw_b59", "nw_b60", "nw_b61"): d["retimeShots"][k] = sum(f for s, f in SHOTS if s.split("~")[0] == k)
cap = lambda t, a, b, who: {"text": t, "inFrame": a, "outFrame": b, "speaker": who, "isNarration": False}
hers = 42 + round((HERS[0] + .1) * FPS)
d["textPatches"]["nw_b53"] = {"captions": [cap("Miss Voss?", 59, 80, "JOURNALIST")]}
d["textPatches"]["nw_b55"] = {"captions": [cap("Are you okay? Where's Sakai?", 10, 74, "JOURNALIST")]}
d["textPatches"]["nw_b57"] = {"text": "Through the wet window she sees the black car come back and stop. \"They're here.\"", "captions": [cap("They're here.", hers, hers + 30, "MARA")]}
d["textPatches"]["nw_b59"] = {"captions": [cap("Shitsurei shimasu. (Excuse me.)", round(excuse * FPS) + 2, round(excuse * FPS) + 40, "MASKED MAN")]}
CLIP = "video:/film/video/festival/"                                                          # the old clips hold the places until the installer comes
d["inserts"] = [x for x in d["inserts"] if x["beatId"] not in ("nw_b53", "nw_b57")] + [
    {"beatId": "nw_b53", "cuts": [{"from": 0, "to": 40, "picture": CLIP + "alive-s2-mara-bursts-in.mp4", "text": "Mara bursts in, the key in her fist."},
                                  {"from": 40, "to": 80, "picture": CLIP + "lipsync-journalist-at-the-door.mp4", "text": "Journalist: \"Miss Voss?\""}]},
    {"beatId": "nw_b57", "cuts": [{"from": 0, "to": 42, "picture": CLIP + "alive-s2-door-opens-behind-her.mp4", "text": "Through the wet window: the black car has come back."},
                                  {"from": 42, "to": 42 + CUT, "picture": CLIP + "alive-s2-door-opens-behind-her.mp4", "text": "Mara: \"They're here.\""}]}]
shutil.copy(HERE / "b63-navy-sleeve.mp4", ROOT / "public/film/video/festival/alive-s2-the-clip-by-the-crates.mp4")
d["videoShots"]["nw_b63"] = "/film/video/festival/alive-s2-the-clip-by-the-crates.mp4"        # her sleeve is the coat's navy
DATA.write_text(json.dumps(d, indent=1, ensure_ascii=False) + "\n", encoding="utf-8")
print(f"\npython3 .claude/skills/kling-video/scripts/install_run_clip.py {W}/bar.mp4 journalist-and-mara-theyre-here {' '.join(k for k, _ in SHOTS)} --any --frames {','.join(str(f) for _, f in SHOTS)} --lipsync {W}/track.mp3")
