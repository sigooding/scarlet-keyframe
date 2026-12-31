#!/usr/bin/env python3
"""Puts the shooting (shooting-480p.mp4) in the Festival Cut up to the men getting in the car, and the floor scene's words on T6's lips.

    python3 takes/plans-and-sketches/shooting-one-take/install.py <empty work folder>

The user, 31 Dec 2026, on the floor scene: "is the earlier shoot of them on floor better?", "the new take has voice out too", "just fix
old take instead". So the take's shots 1 to 7 are in, and nw_b39 to nw_b42 keep T6's pictures.
1. The picture: shots 1 to 7 at 1920x1080, two of them a little lower inside the film's black bars (MOVE).
2. The sound: the take's own without its lines, with the car pulling away under T6's first shot: s1-the-shooting.mp3.
3. The voices: Mara's and Sakai's four floor lines, their words moved to where T6's mouths say them (WORDS). Never a word changed.
4. The film's data: lengths, the gunshot on the light, subtitles, the blood already in the puddle. The song still ends on its picture.
Run it once, from main as it was before (nw_b26 at 65 frames). For an upscale at the end of the film: upscale the raw take, set SW and
SH in opening-crane/install.py, and run picture() and the install_run_clip.py line only."""
import importlib.util, json, subprocess, sys
from pathlib import Path
import numpy as np

HERE = Path(__file__).resolve().parent; ROOT = HERE.parents[2]; FEST = ROOT / "public/film/video/festival"; SR = 48000
spec = importlib.util.spec_from_file_location("crane", HERE.parent / "opening-crane/install.py"); crane = importlib.util.module_from_spec(spec); spec.loader.exec_module(crane)
TAKE = HERE / "shooting-480p.mp4"
MOVE = [(241, 305, 50), (466, 577, 45)]                                      # take frames, rows of 720 down: his cap, the masks
SHOTS = [("nw_b26", 58), ("nw_b27", 28), ("nw_b28", 59), ("nw_b29", 96), ("nw_b31", 64), ("nw_b32", 96), ("nw_b33", 65), ("nw_b35", 111), ("nw_b37", 32), ("nw_b38", 32)]
FRAMES = sum(n for _, n in SHOTS); assert FRAMES == 641                       # shot 8 looks down the same lane as T6's first shot: it would jump
SLUG = "oldman-and-maskedman-the-shooting"
# T6's lips: clip id -> (recording, its present offsetMs, [(from s, to s in the recording, how many frames later the words play)])
WORDS = {"ac_vox_13": ("14-mara-trembling-voice-mr-sakai", 4650, [(.22, .87, -14), (.87, 1.76, 0)]),                    # Mister | Sakai?
         "ac_vox_14": ("14-mara-breathless-hold-on-i-ll-call", 6727, [(.14, .90, 2), (1.06, 2.56, -2)]),               # Hold on, | I'll call an ambulance.
         "ac_vox_15": ("15-oldman-strained-don-t-let-them-have", 1607, [(.20, .53, -7), (.55, .90, 6), (.91, 1.92, 13)]),  # Don't | let | them have it.
         "ac_vox_16": ("15-mara-bewildered-have-what-i-don-t", 3769, [(.19, .69, 28), (.69, 1.24, 34), (1.60, 2.12, 34)])}  # Have | what? | I don't (over his face)
run = lambda *a: subprocess.run([str(x) for x in a], check=True, capture_output=True, text=True, cwd=ROOT).stdout

def picture(w):
    crane.TAKE, crane.LAST = str(TAKE), 1080
    crane.down = lambda n: next((m for a, b, m in MOVE if a <= n < b), 0)
    if not (w / "framed.mp4").exists(): crane.picture(str(w / "framed.mp4"))
    run("ffmpeg", "-nostdin", "-v", "error", "-y", "-i", w / "framed.mp4", "-frames:v", FRAMES, "-an", "-c:v", "libx264", "-preset", "veryfast", "-crf", "8", "-pix_fmt", "yuv420p",
        *"-color_range tv -colorspace bt709 -color_primaries bt709 -color_trc bt709".split(), w / "scene.mp4")


def sound(w):
    cmd = [sys.executable, "-I", ROOT / "scripts/festival/take_sound.py", TAKE, w / "bed.mp3"]
    for l in ("10.55-12.5", "20.35-22.7", "34.9-36.55"): cmd += ["--line", l]
    for q in ("12.8-13.7", "16.9-19.2", "29.7-31.2"): cmd += ["--quiet", q]
    print(run(*cmd))
    x = np.frombuffer(subprocess.run(["ffmpeg", "-nostdin", "-v", "error", "-i", str(w / "bed.mp3"), "-ac", "2", "-ar", str(SR), "-f", "f32le", "-"], capture_output=True, check=True).stdout, np.float32).astype(float).reshape(-1, 2)
    out = x[:int((FRAMES / 24 + 3.4) * SR)].copy()                             # the car pulls away under T6's first shot, and is gone
    f = int(2.2 * SR); out[-f:] *= np.cos(np.linspace(0, np.pi / 2, f))[:, None]; f = int(.05 * SR); out[:f] *= np.linspace(0, 1, f)[:, None]
    raw = out.astype(np.float32).tobytes(); pipe = ["ffmpeg", "-nostdin", "-hide_banner", "-f", "f32le", "-ac", "2", "-ar", str(SR), "-i", "-"]
    log = subprocess.run([*[p for p in pipe if p != "-nostdin"], "-af", "ebur128=framelog=quiet", "-f", "null", "-"], input=raw, capture_output=True).stderr.decode()
    lufs = float([l for l in log.splitlines() if l.strip().startswith("I:")][-1].split()[1]); print("bed", lufs, "LUFS, to -26")
    subprocess.run([*[p for p in pipe if p != "-nostdin"], "-v", "error", "-y", "-af", f"volume={-26 - lufs:.2f}dB,alimiter=limit=0.7:attack=1:release=60:level=disabled", "-c:a", "libmp3lame", "-b:a", "192k",
                    str(ROOT / "public/film/sfx/festival/s1-the-shooting.mp3")], input=raw, check=True)


def voices(P):
    for clip, (name, offset, words) in WORDS.items():
        src = ROOT / f"public/film/voice/s1/{name}.mp3"
        x = np.frombuffer(subprocess.run(["ffmpeg", "-nostdin", "-v", "error", "-i", str(src), "-ac", "1", "-ar", str(SR), "-f", "f32le", "-"], capture_output=True, check=True).stdout, np.float32).astype(float)
        t0 = words[0][0] + words[0][2] / 24; out = np.zeros(int((words[-1][1] + words[-1][2] / 24 - t0 + .03) * SR))
        for a, b, late in words:
            y = x[int(a * SR):int(b * SR)].copy(); i, o = int(.012 * SR), int(.03 * SR)
            y[:i] *= np.linspace(0, 1, i); y[-o:] *= np.linspace(1, 0, o)
            k = round((a + late / 24 - t0) * SR); out[k:k + len(y)] += y[:len(out) - k]
        new = src.with_name(f"{name}-on-the-lips.mp3")
        subprocess.run(["ffmpeg", "-nostdin", "-v", "error", "-y", "-f", "f32le", "-ac", "1", "-ar", str(SR), "-i", "-", "-c:a", "libmp3lame", "-b:a", "128k", str(new)], input=out.astype(np.float32).tobytes(), check=True)
        P[clip] = {**P.get(clip, {}), "src": f"/film/voice/s1/{new.name}", "offsetMs": round(offset + t0 * 1000), "durationMs": round(len(out) / SR * 1000)}


def data():
    path = ROOT / "src/data/festival-cut.json"; d = json.loads(path.read_text(encoding="utf-8")); P = d["clipPatches"]
    at, n = {}, 0
    for k, f in SHOTS: at[k] = n; n += f
    put = lambda c, shot, s: P.__setitem__(c, {**P.get(c, {}), "offsetMs": round((s - at[shot] / 24) * 1000)})
    put("ac_vox_7", "nw_b31", 10.48); put("ac_vox_9", "nw_b35", 20.4); voices(P)
    put("ac_sfx_8", "nw_b32", 13.82)                                         # the gunshot, on the first frame of the light
    P["ac_sfx_12"] = {"offsetMs": 2960}   # her bag spills when it falls
    for s in ("ac_sfx_5", "ac_sfx_6", "ac_sfx_10", "ac_sfx_11"):
        if s not in d["removeClips"]: d["removeClips"].append(s)
    f = ROOT / "public/film/sfx/festival/s1-the-shooting.mp3"
    d["sfx"].append({"id": "fc_sfx_75", "lane": "sfx", "src": "/film/sfx/festival/s1-the-shooting.mp3", "anchorId": "nw_b26", "gain": 1,
                     "fileMs": round(float(run("ffprobe", "-v", "error", "-show_entries", "format=duration", "-of", "csv=p=0", f)) * 1000), "offsetMs": 0, "fadeInMs": 0, "fadeOutMs": 0, "loop": False})
    cap = lambda t, shot, a, b, who: {"text": t, "inFrame": round(a * 24) - at[shot], "outFrame": round(b * 24) - at[shot], "speaker": who, "isNarration": False}
    floor = lambda t, a, b, who: {"text": t, "inFrame": a, "outFrame": b, "speaker": who, "isNarration": False}
    TEXT = {"nw_b32": ("Behind the crates, Mara. A suppressed SHOT lights her face.", []), "nw_b33": ("Flat and ordinary, like a door closing. The old man lies in the rain.", []),
            "nw_b31": (None, [cap("After twenty years.", "nw_b31", 10.6, 12.65, "OLD MAN")]),
            "nw_b35": (None, [cap("First position done. Moving to second.", "nw_b35", 20.4, 23.0, "MASKED MAN")]),
            "nw_b38": ("They get in, and the sedan pulls away.", []),
            "nw_b39": (None, [floor("Mr. Sakai?", 107, 160, "MARA"), floor("Hold on, I'll call an ambulance.", 168, 233, "MARA")]),
            "nw_b42": (None, [floor("Don't let them have it.", 36, 98, "OLD MAN"), floor("Have what? I don't \u2014", 122, 184, "MARA")])}
    for k, (text, caps) in TEXT.items(): d["textPatches"][k] = {**({"text": text} if text else {}), "captions": caps}
    for k in dict.fromkeys(s.split("~")[0] for s, _ in SHOTS): d["retimeShots"][k] = sum(f for s, f in SHOTS if s.split("~")[0] == k)
    for c in ("maskedman-first-position-done-1", "maskedman-first-position-done-2", "oldman-after-twenty-years"): d["lipSyncTimings"].pop(f"/film/video/festival/lipsync-{c}.mp4", None)
    d["retimeShots"]["nw_b46"] = d["clipShotFrames"]["nw_b46"] = 67           # its 68th frame was already the clear puddle
    path.write_text(json.dumps(d, indent=1, ensure_ascii=False) + "\n", encoding="utf-8")


if __name__ == "__main__":
    W = Path(sys.argv[1]).resolve(); picture(W); sound(W); data()
    K = ".claude/skills/kling-video/scripts/"
    print(run("npm", "run", "-s", "build:festival-cut")[-600:])
    print(run("python3", K + "install_run_clip.py", W / "scene.mp4", SLUG, *[s for s, _ in SHOTS], "--any", "--frames", ",".join(str(f) for _, f in SHOTS), "--lipsync", HERE / "track.mp3")[-2500:])
    if not (old := FEST / "s1-the-key-she-runs-2.mp4").exists(): old = ROOT / "takes/scene-1-previous" / old.name
    print(run("python3", K + "install_motion_clip.py", "nw_b1724", old, "s1-the-puddle", "--start", "0.8333", "--out", "1.8333"))   # the blood is already in the water
