#!/usr/bin/env python3
"""Lays the whole bar scene into the film (scene 2): whole-scene/whole-480p.mp4, its eleven shots and its own sound.

    python3 takes/plans-and-sketches/bar-mara-hides/install.py <work folder> [pictures | sound | data]      all three, or one of them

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

# 1. the pictures: worked on in the clip's own YUV, so no colour changes
def pictures():
    run(sys.executable, ROOT / "scripts/festival/fit-to-take/reframe.py", TAKE, W / "moved.mp4", "428-508:60", "528-600:70")
    wide, high = (int(v) for v in run("ffprobe", "-v", "error", "-select_streams", "v:0", "-show_entries", "stream=width,height", "-of", "csv=p=0", TAKE).split(","))
    z, size = high / 480, wide * high * 3
    def frames():
        src = subprocess.Popen(["ffmpeg", "-nostdin", "-v", "error", "-i", str(W / "moved.mp4"), "-f", "rawvideo", "-pix_fmt", "yuv444p", "-"], stdout=subprocess.PIPE)
        while len(b := src.stdout.read(size)) == size: yield np.frombuffer(b, np.uint8).reshape(3, high, wide)
    # the costume's mask has a slit for the eyes and nothing else: follow the small red mark on each man's dark knit through
    # shot 8 (where it roughly is, in rows and columns of 480 lines, after the move above), then paint it over with the knit at its two sides
    rough = [{528: (325, 126), 540: (294, 108), 552: (280, 92), 564: (286, 68), 574: (282, 56)},
             {532: (374, 158), 536: (379, 152), 545: (384, 142), 552: (381, 136), 564: (383, 118), 576: (406, 107), 586: (420, 102), 600: (408, 98)}]
    marks, found = {}, 0
    for n, im in enumerate(frames()):
        if not 528 <= n < 601: continue
        lab, _ = nd.label((im[2].astype(float) - 128 > -2.5) & (im[0] < 75)); marks[n] = []
        spots = [((s[1].start + s[1].stop - 1) / 2, (s[0].start + s[0].stop - 1) / 2) for s in nd.find_objects(lab)
                 if 3 * z <= s[1].stop - s[1].start <= 14 * z and 3 * z <= s[0].stop - s[0].start <= 13 * z]
        for way in rough:
            ks = sorted(way)
            if not ks[0] <= n <= ks[-1]: continue
            x, y = (np.interp(n, ks, [way[k][c] for k in ks]) * z for c in (0, 1))
            near = min(spots, key=lambda q: np.hypot(q[0] - x, q[1] - y), default=(1e9, 1e9))
            hit = np.hypot(near[0] - x, near[1] - y) < 6 * z; found += hit; marks[n].append(near if hit else (x, y))
    print("mouths followed:", found, "of", sum(len(v) for v in marks.values()))
    dst = subprocess.Popen(["ffmpeg", "-nostdin", "-v", "error", "-y", "-f", "rawvideo", "-pix_fmt", "yuv444p", "-s", f"{wide}x{high}", "-r", str(FPS), "-color_range", "tv", "-colorspace", "bt709", "-i", "-",
                            "-c:v", "libx264", "-crf", "8", "-pix_fmt", "yuv420p", "-color_range", "tv", "-colorspace", "bt709", "-color_primaries", "bt709", "-color_trc", "bt709", str(W / "bar.mp4")], stdin=subprocess.PIPE)
    yy, xx = np.mgrid[:high, :wide]
    for n, im in enumerate(frames()):
        if not any(p <= n < q for p, q in KEEP): continue
        if marks.get(n):
            im = im.astype(float)
            for x, y in marks[n]:
                far = np.hypot((xx - x) / (8 * z), (yy - y) / (7 * z)); soft = np.clip((1.35 - far) / .35, 0, 1)
                knit = nd.gaussian_filter(((far > .9) & (im[0] < 44) & (im[2] < 126)).astype(float), 1)      # only the dark wool round it, never the lit window behind him
                near = np.exp(-((xx - x) ** 2 + (yy - y) ** 2) / (2 * (9 * z) ** 2)) * knit
                fill = np.stack([nd.gaussian_filter(c * near, 3 * z) for c in im]) / (nd.gaussian_filter(near, 3 * z) + 1e-9)
                soft = soft * np.clip((58 - nd.gaussian_filter(im[0], 1)) / 8, 0, 1)
                im = im * (1 - soft) + fill * soft
            im = np.rint(im).clip(0, 255).astype(np.uint8)
        dst.stdin.write(im.tobytes())
    dst.stdin.close(); dst.wait(); print("frames", FRAMES, at)


# 2. the sound: the take's own without its lines, under the same cuts; after 35.3 s it plays on over the title card (the car leaves)
def sound():
    cmd = [sys.executable, "-I", ROOT / "scripts/festival/take_sound.py", TAKE, W / "bed.mp3"]
    for a, b in ((6.88, 7.12), (7.28, 8.15), (8.7, 9.62), (9.92, 10.85), (14.42, 15.25)): cmd += ["--line", f"{a}-{b}"]
    for q in ("8.2-8.68", "12.2-13.6", "16.6-18.6", "29.6-32.6"): cmd += ["--quiet", q]
    print(run(*cmd))
    def read(f): return np.frombuffer(subprocess.run(["ffmpeg", "-nostdin", "-v", "error", "-i", str(f), "-ac", "2", "-ar", str(SR), "-f", "f32le", "-"], capture_output=True, check=True).stdout, np.float32).astype(float).reshape(-1, 2)
    BED_DB, SHOT_DB, TAIL, H = -4, -4, 3.5, .06    # the take's sound and the film's own shots, in the film's mix; seconds after the last picture; half a crossfade
    x = read(W / "bed.mp3"); own = read(ROOT / "public/film/sfx/shot2-fall-late.mp3"); clock = np.arange(len(x)) / SR
    level = np.full(len(x), float(BED_DB))
    for s in (25.7103, 27.2096): level = np.maximum(level, np.interp(clock, [s - .02, s - .01, s + .15, s + .5], [BED_DB, 0, 0, BED_DB]))   # the two shots keep their full level
    x *= 10 ** (level / 20)[:, None]
    for a, b, when in ((.985, 1.355, 25.7103 - .02), (1.355, 2.0, 27.2096 - .03), (2.0, 4.6, 27.2096 + .615)):    # the film's own shots on top of them, and the fall
        y = own[int(a * SR):int(b * SR)].copy(); f = int(.012 * SR); y[-f:] *= np.linspace(1, 0, f)[:, None]
        k = int(when * SR); x[k:k + len(y)] += y * 10 ** (SHOT_DB / 20)
    out = np.zeros((int((FRAMES / FPS + TAIL) * SR), 2)); t = 0
    for a, b in ((0, KEEP[0][1] / FPS), (KEEP[1][0] / FPS, KEEP[1][1] / FPS + TAIL)):
        i, j = max(0, int((a - H) * SR)), min(len(x), int((b + H) * SR)); y = x[i:j].copy(); f = int(2 * H * SR)
        if a: y[:f] *= np.sin(np.linspace(0, np.pi / 2, f))[:, None]
        y[-f:] *= np.cos(np.linspace(0, np.pi / 2, f))[:, None]
        k = max(0, int((t - (H if a else 0)) * SR)); y = y[: len(out) - k]; out[k:k + len(y)] += y; t += b - a
    out *= 10 ** (np.interp(np.arange(len(out)) / SR, [FRAMES / FPS - .1, FRAMES / FPS + .9], [0, -7]) / 20)[:, None]     # the car leaves under the title song, not over it
    f = int(1.5 * SR); out[-f:] *= np.linspace(1, 0, f)[:, None]
    subprocess.run(["ffmpeg", "-nostdin", "-v", "error", "-y", "-f", "f32le", "-ac", "2", "-ar", str(SR), "-i", "-", "-af", f"alimiter=limit=0.8:attack=1:release=60:level=disabled",
                    "-c:a", "libmp3lame", "-b:a", "192k", str(SFX / "s2-mara-hides.mp3")], input=out.astype(np.float32).tobytes(), check=True)
    print("bed", lufs(SFX / "s2-mara-hides.mp3"), "LUFS", ms(SFX / "s2-mara-hides.mp3"), "ms")

# 3. the film's data
def data():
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
    for old in ("lipsync-journalist-at-the-door.mp4", "lipsync-journalist-knows-her-name.mp4"): d["lipSyncTimings"].pop("/film/video/festival/" + old, None)
    DATA.write_text(json.dumps(d, indent=1, ensure_ascii=False) + "\n", encoding="utf-8")
    print(f"\npython3 .claude/skills/kling-video/scripts/install_run_clip.py {W}/bar.mp4 journalist-and-mara-theyre-here {' '.join(k for k, _ in SHOTS)} --any --frames {','.join(str(f) for _, f in SHOTS)} --lipsync {TAKE.parent}/track.mp3")

for part in (pictures, sound, data):
    if sys.argv[2:] in ([], [part.__name__]): part()
