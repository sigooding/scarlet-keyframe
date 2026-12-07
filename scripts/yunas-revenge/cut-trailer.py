#!/usr/bin/env python3
"""Cut "Yuna's Revenge", the 36 s trailer, from its takes, and write it into Scarlet as a built-in film.

    python3 -I scripts/yunas-revenge/cut-trailer.py <takes-dir>

<takes-dir> holds the user's two opening videos and the raw MiniMax takes (ElevenLabs flow "Yuna's Revenge trailer"):
  close.mp4           the user's extreme close-up: her eye, the tear (10 s)
  zoom.mp4            the user's zoom out to show her drawing her sword in the dojo (10 s)
  E-clan.mp4          H3, new: the clan walks away from the burning house in the rain
  G-alley.mp4         H3, new: she walks a rain-soaked Shinjuku alley
  C-rooftop.mp4       H3 Max from the user's rooftop picture (lightning)
  I-rooftop-dusk.mp4  H3 Max from the user's dusk rooftop picture (the clan leaps in, the man in the doorway)
  H-trigger.mp4       H3 Max, new: the gloved hand, the revolver, the shot
  D-draw.mp4          H3 Max from the user's draw picture
  B-bridge.mp4        H3 Max from the user's bridge picture
  A3-title-slash.mp4  H3 Max from the user's title picture: her sword cuts through the title

Writes:
  public/yunas-revenge/video/NN-<name>.mp4   one clip per shot: 1920x1080, 24 fps, silent, 12 frames of tail
  exports/yunas-revenge-trailer.mp4          the finished trailer, with the soundtrack (narration and score)
  exports/yunas-revenge-trailer.srt          the narration as subtitles
  src/data/yunas-revenge-film.json           the reel: one scene, one beat per shot, the soundtrack as its music
  src/data/media-index.json                  the new files, so the editor knows they are there
"""
import json
import subprocess
import sys
import tempfile
from pathlib import Path

ROOT = Path(__file__).resolve().parents[2]
PUBLIC = ROOT / "public"
WEB = "/yunas-revenge"
FPS = 24
W, H = 1920, 1080
TAIL = 12  # frames past the cut in each reel clip: a clip shorter than its shot would loop in the editor
SOUNDTRACK = f"{WEB}/audio/justice-has-a-new-name.mp3"

# The narration, as the soundtrack speaks it (ElevenLabs Scribe, word timings in seconds).
LINES = [
    (1.46, 3.14, "In a city that never forgets,"),
    (4.42, 6.38, "one woman is about to make the past pay."),
    (7.84, 10.12, "When a shadow clan takes everything from her,"),
    (10.98, 12.96, "the streets become her battlefield."),
    (13.86, 17.16, "From rain-soaked alleys to the rooftops of Tokyo,"),
    (17.82, 20.78, "she follows the trail of the man who pulled the trigger."),
    (23.06, 23.74, "This winter..."),
    (27.22, 31.14, "Justice has a new name."),
]

# One shot per row: (clip name, take, first frame of the take, frames on screen, what it shows).
# Cuts sit on the narration and the score: the clan arrives on "shadow clan", the rooftop's lightning on "rooftops",
# the man in the doorway on "the man", the muzzle flash on the hit after "trigger" (20.79 s), the draw on the first
# beat of the drums (23.45 s), the bridge on "justice" (27.16 s hit), the title on "new name"; its slash (take frame 22)
# lands on the hit after "name." (31.25 s).
# The dusk rooftop take is split around the gunshot: the shot is a flash of the past, then the fight comes on.
SHOTS = [
    ("01-opening", "opening", 0, 194, "Her eye in red light, a tear; the camera pulls back to show her drawing her sword in the dojo."),
    ("02-clan", "E-clan.mp4", 6, 66, "Night, rain: the four masked swordsmen walk away from her burning house."),
    ("03-alley", "G-alley.mp4", 6, 114, "Yuna walks a rain-soaked Shinjuku alley toward us, katana in hand, neon on the wet street."),
    ("04-rooftop", "C-rooftop.mp4", 0, 51, "Lightning over the rooftop: the masked swordsmen raise their blades; Yuna faces them, her back to us."),
    ("05-doorway", "I-rooftop-dusk.mp4", 6, 49, "Dusk on a Tokyo rooftop: Yuna, sword in hand; the clan runs the roofs toward her; the man in the long coat waits in the lit doorway."),
    ("06-trigger", "H-trigger.mp4", 24, 44, "Rain, a gloved hand, a revolver: the shot."),
    ("07-leap", "I-rooftop-dusk.mp4", 60, 45, "She lifts her sword into a high guard; a masked man leaps from the railing and lands running at her."),
    ("08-draw", "D-draw.mp4", 34, 89, "Her hand tightens on the hilt; the blade slides out red; she looks up at us."),
    ("09-bridge-step", "B-bridge.mp4", 44, 76, "Sunset over Tokyo: on the high walkway she steps toward the man in the long coat."),
    ("10-title", "A3-title-slash.mp4", 0, 136, "YUNA'S REVENGE: her sword slashes through the title, leaving a red cut across it. Fade out."),
]

TITLE_START = sum(s[3] for s in SHOTS[:-1])  # frame 728 (30.33 s)
FADE_FROM = round(33.5 * FPS) - TITLE_START  # the score fades from 33.5 s: the title fades with it, black by 34.75 s
FADE_FRAMES = 30


def run(cmd):
    subprocess.run(cmd, check=True)


def frames_of(path):
    out = subprocess.check_output(
        ["ffprobe", "-v", "error", "-count_frames", "-select_streams", "v:0", "-show_entries", "stream=nb_read_frames", "-of", "csv=p=0", str(path)]
    )
    return int(out.strip())


def size_of(path):
    out = subprocess.check_output(["ffprobe", "-v", "error", "-select_streams", "v:0", "-show_entries", "stream=width,height", "-of", "csv=p=0", str(path)])
    w, h = out.decode().strip().split(",")
    return int(w), int(h)


def fill_height(w, h):
    """Height a w x h frame scales to at the reel's width, and how much is cropped off the top to fill 1080."""
    sh = round(h * W / w)
    return sh, (sh - H) // 2


def conform(w, h):
    """Fill 1920x1080 from a take: scale to the width, crop the height evenly (MiniMax's 1344x768 is 1.75:1)."""
    sh, top = fill_height(w, h)
    if sh == H:
        return f"scale={W}:{H}:flags=lanczos"
    return f"scale={W}:{sh}:flags=lanczos,crop={W}:{H}:0:{top}"


def segment(src, first, count, out, fade_from=None):
    """`count` frames of a take from `first`, conformed, near-lossless; the last frame is held if the take runs out.

    With `fade_from`, the shot fades to black from that frame of its own over FADE_FRAMES."""
    fade = f",fade=t=out:s={fade_from}:n={FADE_FRAMES}" if fade_from is not None else ""
    vf = f"trim=start_frame={first},setpts=PTS-STARTPTS,{conform(*size_of(src))},tpad=stop_mode=clone:stop=-1,trim=end_frame={count}{fade},format=yuv420p"
    run(["ffmpeg", "-v", "error", "-y", "-i", str(src), "-vf", vf, "-an", "-r", str(FPS), "-c:v", "libx264", "-crf", "10", "-preset", "medium", str(out)])


def opening(takes, count, out):
    """The user's close-up for 2 s, then a quarter-second dissolve into their zoom out (both start on the same eye)."""
    hold, fade = 48, 6
    vf = (
        f"[0:v]trim=end_frame={hold + fade},setpts=PTS-STARTPTS,{conform(*size_of(takes / 'close.mp4'))},fps={FPS},format=yuv420p[a];"
        f"[1:v]trim=end_frame={count - hold},setpts=PTS-STARTPTS,{conform(*size_of(takes / 'zoom.mp4'))},fps={FPS},format=yuv420p[b];"
        f"[a][b]xfade=transition=fade:duration={fade / FPS}:offset={hold / FPS}[v]"
    )
    run(["ffmpeg", "-v", "error", "-y", "-i", str(takes / "close.mp4"), "-i", str(takes / "zoom.mp4"), "-filter_complex", vf, "-map", "[v]", "-an", "-c:v", "libx264", "-crf", "10", "-preset", "medium", str(out)])


# ---------------------------------------------------------------- the reel


def film_json():
    starts, t = [], 0
    for s in SHOTS:
        starts.append(t)
        t += s[3]
    beats = []
    for i, (name, _take, _first, count, desc) in enumerate(SHOTS):
        caps = []
        for a, b, text in LINES:
            fa, fb = round(a * FPS), round(b * FPS) + 6
            if starts[i] <= fa < starts[i] + count:
                caps.append({"text": text, "inFrame": fa - starts[i], "outFrame": fb - starts[i], "free": True, "speaker": "Narrator", "isNarration": True})
        beats.append({
            "id": f"yr_b{i + 1:02d}",
            "characterId": "yr_stage",
            "text": "",
            "shotDescription": desc,
            "background": f"video:{WEB}/video/{name}.mp4",
            "backgroundHold": False,
            "durationFrames": count,
            "captions": caps,
        })
    return {
        "id": "yunas-revenge-film",
        "title": "Yuna's Revenge (trailer)",
        "tagline": "Justice has a new name.",
        "gameKind": "storyboard",
        "startSceneId": "yr_trailer",
        "characters": [
            {"id": "yr_stage", "name": "Action", "role": "Visual and sound directions", "avatarUrl": ""},
            {"id": "yr_narrator", "name": "Narrator", "role": "Trailer voice", "avatarUrl": ""},
            {"id": "yr_yuna", "name": "Yuna", "role": "A swordswoman out for revenge", "avatarUrl": f"{WEB}/img/ref-face.jpg"},
        ],
        "captionStyle": {"position": "bottom", "size": "M", "backgroundBox": False, "showSpeaker": False, "italicNarration": True},
        "cutOptions": {"aspectFraming": "16:9"},
        "productionStatus": "Finished trailer: 36 s, ten shots cut to the narration and score",
        "independentStoryboardPictures": True,
        "scenes": [{
            "id": "yr_trailer",
            "title": "Yuna's Revenge: trailer",
            "animaticMark": "01",
            "nodeType": "cutscene",
            "prose": "",
            "musicMode": "track",
            "musicUrl": SOUNDTRACK,
            "musicLevel": 1,
            "musicLoop": False,
            "musicFadeSeconds": 0,
            "dialogueBeats": beats,
            "choices": [],
        }],
    }


def srt():
    def ts(sec):
        ms = round(sec * 1000)
        return f"{ms // 3600000:02d}:{ms // 60000 % 60:02d}:{ms // 1000 % 60:02d},{ms % 1000:03d}"

    return "".join(f"{i}\n{ts(a)} --> {ts(b + 0.25)}\n{text}\n\n" for i, (a, b, text) in enumerate(LINES, 1))


def main():
    args = sys.argv[1:]
    if not args:
        sys.exit(__doc__)
    takes = Path(args[0])
    total = sum(s[3] for s in SHOTS)
    assert total == 36 * FPS, total

    video_dir = PUBLIC / "yunas-revenge/video"
    video_dir.mkdir(parents=True, exist_ok=True)
    (ROOT / "exports").mkdir(exist_ok=True)
    with tempfile.TemporaryDirectory() as tmp:
        tmp = Path(tmp)
        segs = []
        for name, take, first, count, _desc in SHOTS:
            seg = tmp / f"{name}.mkv"
            if take == "opening":
                opening(takes, count + TAIL, seg)
            else:
                segment(takes / take, first, count + TAIL, seg, fade_from=FADE_FROM if name == SHOTS[-1][0] else None)
            got = frames_of(seg)
            assert got == count + TAIL, (name, got, count + TAIL)
            run(["ffmpeg", "-v", "error", "-y", "-i", str(seg), "-c:v", "libx264", "-crf", "19", "-preset", "slow", "-pix_fmt", "yuv420p", "-movflags", "+faststart", "-an", str(video_dir / f"{name}.mp4")])
            segs.append((seg, count))
            print(f"{name}: {count} frames ({count / FPS:.2f} s)")

        inputs, chains = [], []
        for i, (seg, count) in enumerate(segs):
            inputs += ["-i", str(seg)]
            chains.append(f"[{i}:v]trim=end_frame={count},setpts=PTS-STARTPTS[v{i}]")
        graph = ";".join(chains) + ";" + "".join(f"[v{i}]" for i in range(len(segs))) + f"concat=n={len(segs)}:v=1:a=0[v]"
        master = ROOT / "exports/yunas-revenge-trailer.mp4"
        run(["ffmpeg", "-v", "error", "-y", *inputs, "-i", str(PUBLIC / SOUNDTRACK.lstrip("/")), "-filter_complex", graph, "-map", "[v]", "-map", f"{len(segs)}:a",
             "-c:v", "libx264", "-crf", "17", "-preset", "slow", "-pix_fmt", "yuv420p", "-c:a", "aac", "-b:a", "256k", "-t", "36", "-movflags", "+faststart", str(master)])
        print(f"trailer: {master.relative_to(ROOT)} ({frames_of(master)} frames)")

    (ROOT / "exports/yunas-revenge-trailer.srt").write_text(srt())
    (ROOT / "src/data/yunas-revenge-film.json").write_text(json.dumps(film_json(), indent=1, ensure_ascii=False) + "\n")
    index_path = ROOT / "src/data/media-index.json"
    index = set(json.loads(index_path.read_text()))
    index |= {f"{WEB}/video/{s[0]}.mp4" for s in SHOTS} | {SOUNDTRACK} | {f"{WEB}/img/{p.name}" for p in (PUBLIC / "yunas-revenge/img").iterdir()}
    index_path.write_text(json.dumps(sorted(index), indent=2) + "\n")


if __name__ == "__main__":
    main()
