#!/usr/bin/env python3
"""Lays the whole bar scene into the film (scene 2): whole-scene/whole-480p.mp4, its eleven shots and its own sound.

    python3 takes/plans-and-sketches/bar-mara-hides/install.py <empty work folder>

DRAFT, NOT RUN: the user watches the raw take first, and what they say decides the cuts below. It mends the pictures (shot 7
moved down, the masks' small mouths closed, shots 7 and 11 ended early), makes the scene's sound, and writes lengths, sounds,
lines and subtitles to festival-cut.json; the joined clip goes in with the install_run_clip.py line it prints. For the upscale
at the end of the film: upscale the raw take, and run only the first part and that line again."""
import json, subprocess, sys
from pathlib import Path
import numpy as np
from scipy import ndimage as nd

ROOT = Path(__file__).resolve().parents[3]; HERE = Path(__file__).resolve().parent; W = Path(sys.argv[1]); FPS, SR = 24, 48000
TAKE = HERE / "whole-scene/whole-480p.mp4"
SFX, VOX = ROOT / "public/film/sfx/festival", ROOT / "public/film/voice/s2"
run = lambda *a: subprocess.run([str(x) for x in a], check=True, capture_output=True, text=True).stdout
def lufs(f):
    e = subprocess.run(["ffmpeg", "-hide_banner", "-nostats", "-i", str(f), "-af", "ebur128=framelog=quiet", "-f", "null", "-"], capture_output=True, text=True).stderr
    return float([l.split()[1] for l in e.splitlines() if l.strip().startswith("I:")][-1])
ms = lambda f: round(float(run("ffprobe", "-v", "error", "-show_entries", "format=duration", "-of", "csv=p=0", f)) * 1000)

# ---- the cuts, in the take's frames: a man steps into the back doorway from 510 (shot 7) and reaches it at 878 (shot 11)
KEEP = [(0, 509), (528, 847)]
SHOTS = [("nw_b49", 116), ("nw_b53", 42), ("nw_b53~fc1", 42), ("nw_b55", 84), ("nw_b57", 44), ("nw_b59", 100), ("nw_b60", 81),
         ("nw_b61", 73), ("nw_b63", 82), ("nw_b66", 62), ("nw_b67", 102)]
at, n = {}, 0
for k, f in SHOTS: at[k] = n; n += f
assert n == sum(b - a for a, b in KEEP), n
FRAMES = n
def film(t):                               # seconds of the take -> seconds of the scene
    f = t * FPS; done = 0
    for a, b in KEEP:
        if f <= b: return (done + max(0, f - a)) / FPS
        done += b - a
    return (done + f - KEEP[-1][1]) / FPS

# 1. the pictures
run(sys.executable, ROOT / "scripts/festival/fit-to-take/reframe.py", TAKE, W / "moved.mp4", "428-508:60")
wide, high = 854, 480
def close_mouths(im):                      # the costume's mask has a slit for the eyes and nothing else
    im = im.astype(float); red = im[..., 0] - (im[..., 1] + im[..., 2]) / 2; L = im.mean(2)
    m = (red > 6) & (L > 8); m[:, :225] = 0; m[:, 445:] = 0; m[125:] = 0
    lab, k = nd.label(nd.binary_dilation(m)); out = im.copy()
    for i, s in enumerate(nd.find_objects(lab), 1):
        h, w = s[0].stop - s[0].start, s[1].stop - s[1].start; y, x = (s[0].start + s[0].stop) // 2, (s[1].start + s[1].stop) // 2
        ring = im[max(0, y - 9):y + 10, max(0, x - 11):x + 12]; dark = ring.mean(2)
        if w > 11 or h > 11 or np.median(dark) > 24: continue                                  # an eye slit, or not on a mask
        knit = np.median(ring[dark <= np.median(dark)], 0); yy, xx = np.mgrid[:high, :wide]
        a = np.clip(1.6 - np.hypot((xx - x) / (w / 2 + 2), (yy - y) / (h / 2 + 2)), 0, 1)[..., None]
        out = out * (1 - a) + np.minimum(out, knit + (L - nd.gaussian_filter(L, 2))[..., None] * .5) * a
    return np.clip(out + .5, 0, 255).astype(np.uint8)
src = subprocess.Popen(["ffmpeg", "-nostdin", "-v", "error", "-i", str(W / "moved.mp4"), "-f", "rawvideo", "-pix_fmt", "rgb24", "-"], stdout=subprocess.PIPE)
dst = subprocess.Popen(["ffmpeg", "-nostdin", "-v", "error", "-y", "-f", "rawvideo", "-pix_fmt", "rgb24", "-s", f"{wide}x{high}", "-r", str(FPS), "-i", "-", "-c:v", "libx264", "-crf", "8", "-pix_fmt", "yuv420p", str(W / "bar.mp4")], stdin=subprocess.PIPE)
i = 0
while len(b := src.stdout.read(wide * high * 3)) == wide * high * 3:
    if any(p <= i < q for p, q in KEEP):
        im = np.frombuffer(b, np.uint8).reshape(high, wide, 3)
        dst.stdin.write((close_mouths(im) if 528 <= i < 601 else im).tobytes())
    i += 1
dst.stdin.close(); dst.wait(); print("frames", FRAMES, at)

# 2. the sound: the take's own without its lines, under the same cuts; after 35.3 s it plays on over the title card (the car leaves)
cmd = [sys.executable, "-I", ROOT / "scripts/festival/take_sound.py", TAKE, W / "bed.mp3"]
for a, b in ((7.28, 8.15), (8.7, 9.62), (9.92, 10.85), (14.42, 15.25)): cmd += ["--line", f"{a}-{b}"]
for q in ("8.2-8.68", "12.2-13.6", "16.6-18.6", "29.6-32.6"): cmd += ["--quiet", q]
print(run(*cmd))
x = np.frombuffer(subprocess.run(["ffmpeg", "-nostdin", "-v", "error", "-i", str(W / "bed.mp3"), "-ac", "2", "-ar", str(SR), "-f", "f32le", "-"], capture_output=True, check=True).stdout, np.float32).astype(float).reshape(-1, 2)
BED_DB, TAIL, H = -5, 3.5, .06             # the take's sound in the film's mix; seconds after the last picture; half a crossfade
out = np.zeros((int((FRAMES / FPS + TAIL) * SR), 2)); t = 0
for a, b in ((0, KEEP[0][1] / FPS), (KEEP[1][0] / FPS, KEEP[1][1] / FPS + TAIL)):
    i, j = max(0, int((a - H) * SR)), min(len(x), int((b + H) * SR)); y = x[i:j].copy(); f = int(2 * H * SR)
    if a: y[:f] *= np.sin(np.linspace(0, np.pi / 2, f))[:, None]
    y[-f:] *= np.cos(np.linspace(0, np.pi / 2, f))[:, None]
    k = max(0, int((t - (H if a else 0)) * SR)); y = y[: len(out) - k]; out[k:k + len(y)] += y; t += b - a
f = int(1.5 * SR); out[-f:] *= np.linspace(1, 0, f)[:, None]
subprocess.run(["ffmpeg", "-nostdin", "-v", "error", "-y", "-f", "f32le", "-ac", "2", "-ar", str(SR), "-i", "-", "-af", f"volume={BED_DB}dB,alimiter=limit=0.8:attack=1:release=60:level=disabled",
                "-c:a", "libmp3lame", "-b:a", "192k", str(SFX / "s2-mara-hides.mp3")], input=out.astype(np.float32).tobytes(), check=True)
print("bed", lufs(SFX / "s2-mara-hides.mp3"), "LUFS", ms(SFX / "s2-mara-hides.mp3"), "ms")

# 3. the film's data
DATA = ROOT / "src/data/festival-cut.json"; d = json.loads(DATA.read_text(encoding="utf-8")); P = d["clipPatches"]
def put(cid, shot, seconds, **more): P[cid] = {**P.get(cid, {}), "anchorId": shot, "offsetMs": round((film(seconds) - at[shot] / FPS) * 1000), **more}
put("ac_vox_19", "nw_b53", 7.20); put("ac_vox_20", "nw_b55", 8.65)                             # where the take says them
put("ac_vox_22", "nw_b61", 22.1); put("ac_vox_25", "nw_b66", 29.26); put("ac_sfx_26", "nw_b67", 33.24)
her = VOX / "22-mara-low-they-re-here.mp3"                                                     # the user's pick
d["voices"] = [v for v in d["voices"] if v["id"] != "fc_vox_mara_theyre_here"] + [
    {"id": "fc_vox_mara_theyre_here", "lane": "voice", "src": f"/film/voice/s2/{her.name}", "anchorId": "nw_b59", "offsetMs": round((14.40 - 328 / FPS) * 1000),
     "gain": round(10 ** ((-19 - lufs(her)) / 20), 3), "fadeInMs": 12, "fadeOutMs": 24, "fileMs": ms(her)}]
d["sfx"] = [s for s in d["sfx"] if s["id"] != "fc_sfx_73"] + [
    {"id": "fc_sfx_73", "lane": "sfx", "src": "/film/sfx/festival/s2-mara-hides.mp3", "anchorId": "nw_b49", "gain": 1, "fileMs": ms(SFX / "s2-mara-hides.mp3"), "offsetMs": 0, "fadeInMs": 0, "fadeOutMs": 0, "loop": False}]
for s in ("ac_sfx_17", "ac_sfx_18", "ac_sfx_21", "ac_sfx_23"):                                 # crates, both doors, the shots: the take has its own
    if s not in d["removeClips"]: d["removeClips"].append(s)
for k in {s.split("~")[0] for s, _ in SHOTS}: d["retimeShots"][k] = sum(f for s, f in SHOTS if s.split("~")[0] == k)
P["ac_mus_760"]["durationMs"] = 138870                                                         # out before the song comes back in (141.55 s): check its end after the build
cap = lambda t, a, b, who: {"text": t, "inFrame": a, "outFrame": b, "speaker": who, "isNarration": False}
TEXT = {"nw_b53": (None, [cap("Miss Voss?", 60, 84, "JOURNALIST")]),
        "nw_b55": (None, [cap("Are you okay? Where's Sakai?", 11, 80, "JOURNALIST")]),
        "nw_b57": ("Through the wet window: the black car has come back. It stops outside.", []),
        "nw_b59": ("\"They're here.\" She runs, behind his back, for the counter.", [cap("They're here.", 20, 50, "MARA")]),
        "nw_b60": ("She folds herself into the gap between the crates and the ice bin. The journalist doesn't get up.", None),
        "nw_b61": ("Two men in masks, inside the door.", [cap("Shitsurei shimasu. (Excuse me.)", 3, 45, "MASKED MAN")]),
        "nw_b63": ("Two shots. She doesn't make a sound.", []),
        "nw_b66": ("The red bird clip has fallen from her hair. It lies by the crate.", [cap("Second position done.", 20, 62, "MASKED MAN")]),
        "nw_b67": ("He takes one step toward the counter. A voice in his earpiece: one word. He turns and goes.", None)}
for k, (text, caps) in TEXT.items(): d["textPatches"][k] = {**({"text": text} if text else {}), **({"captions": caps} if caps is not None else {})}
CLIP = "video:/film/video/festival/"                                                           # the old clips hold the places until the installer comes
d["inserts"] = [x for x in d["inserts"] if x["beatId"] != "nw_b53"] + [
    {"beatId": "nw_b53", "cuts": [{"from": 0, "to": 42, "picture": CLIP + "alive-s2-mara-bursts-in.mp4", "text": "Mara bursts in, the key in her fist."},
                                  {"from": 42, "to": 84, "picture": CLIP + "lipsync-journalist-at-the-door.mp4", "text": "Journalist: \"Miss Voss?\""}]}]
for old in ("lipsync-journalist-at-the-door.mp4", "lipsync-journalist-knows-her-name.mp4"): d["lipSyncTimings"].pop(old, None)
DATA.write_text(json.dumps(d, indent=1, ensure_ascii=False) + "\n", encoding="utf-8")
print(f"\npython3 .claude/skills/kling-video/scripts/install_run_clip.py {W}/bar.mp4 journalist-and-mara-theyre-here {' '.join(k for k, _ in SHOTS)} --any --frames {','.join(str(f) for _, f in SHOTS)} --lipsync whole-scene/track.mp3")
