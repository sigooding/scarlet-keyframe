#!/usr/bin/env python3
"""Cut "I See", the 1960s music video, from its takes, and write it into Scarlet as a built-in film.

    python3 -I scripts/i-see/cut-music-video.py <takes-dir> <song.mp3> [<pictures-dir>]

<takes-dir> holds the five HappyWan takes (720p, 4:3, 1112x834, 24 fps), made from the singer's character sheet and
the empty stage: A.mp4, B.mp4, C.mp4, D.mp4, E.mp4.
<song.mp3> is the song as the user gave it. Only its sound is copied: its tags (title, artist, lyrics, comment) and
its cover picture are left behind. The whispering before the first piano note is silenced (the user, 22 Dec 2026).
<pictures-dir> (optional) holds the two pictures the takes were made from: sheet.jpg (the singer: her face, then full
length from the front, the side and behind) and stage.jpg (the empty stage: the painted moon, the microphone and the
choir in silhouette).

Writes:
  public/i-see/video/NN-<name>.mp4   one clip per shot: the 4:3 picture (960x720) in the middle of a 1280x720 frame,
                                     black at the sides, graded, 24 fps, silent, 12 frames of tail
  public/i-see/audio/i-see.mp3       the song
  public/i-see/img/                  the character sheet, the empty stage, and the singer's face cut from the sheet
  src/data/i-see-film.json           the film: one scene, one beat per shot, the song as its music
  src/data/media-index.json          the new files, so the editor knows they are there

The edit is the one the user was sent (22 Dec 2026): the same takes over the same stretches of the song, the same
lip-sync corrections, the opening flipped to face the way her picture does, the same 1960s grade and fades.
"""
import json
import shutil
import subprocess
import sys
import tempfile
from pathlib import Path

ROOT = Path(__file__).resolve().parents[2]
PUBLIC = ROOT / "public"
WEB = "/i-see"
FPS = 24
TAIL = 12  # frames past the cut in each clip, as in the other built-in films (the last frame, held)
SRC_W, SRC_H = 1112, 834  # the takes' own size
FRAME_W, FRAME_H = 1280, 720  # the editor's frame is 16:9: the 4:3 picture sits in the middle, black at the sides
SONG = f"{WEB}/audio/i-see.mp3"
FILM = ROOT / "src/data/i-see-film.json"

# Which take plays over which stretch of the song (seconds), and how:
#   start   where in the song the take's own clock begins (each take was made over its stretch of the song)
#   delay   the picture plays this much later than the take's own sound, so the lips meet the song
#   mirror  stretches of the take's own clock shown flipped left to right (the opening faces the way her picture does)
# B plays in two parts: its first shot needed the same lip correction as A, the rest none.
TAKES = [
    {"name": "A", "file": "A.mp4", "start": 0.0, "from": 0.0, "to": 19.583, "delay": 11 / FPS, "mirror": [(0, 9.125)]},
    {"name": "B1", "file": "B.mp4", "start": 19.0, "from": 19.583, "to": 23.75, "delay": 11 / FPS},
    {"name": "B2", "file": "B.mp4", "start": 19.0, "from": 23.75, "to": 47.333},
    {"name": "C", "file": "C.mp4", "start": 46.83, "from": 47.333, "to": 67.708},
    {"name": "D", "file": "D.mp4", "start": 67.2, "from": 67.708, "to": 89.333},
    {"name": "E", "file": "E.mp4", "start": 88.83, "from": 89.333, "to": 121.2},
]

# The 1960s look: softened, a lifted black and a gentle roll-off, warm highlights over cool shadows, a soft glow from the
# highlights, a little less colour, a vignette and moving grain. Then a half-second fade in and a fade out at the end.
GRADE = (
    "scale=960:720:flags=lanczos,gblur=sigma=0.55,format=gbrp,"
    "curves=master='0/0.055 0.25/0.245 0.5/0.515 0.75/0.775 1/0.94',"
    "colorbalance=rs=-0.035:gs=0.0:bs=0.045:rm=0.045:gm=0.012:bm=-0.045:rh=0.05:gh=0.025:bh=-0.07,"
    "split[base][hl];[hl]curves=all='0/0 0.62/0 1/1',gblur=sigma=16,colorchannelmixer=rr=1:gg=0.62:bb=0.38,format=gbrp[glow];"
    "[base][glow]blend=all_mode=screen:all_opacity=0.42,format=yuv420p,eq=saturation=0.93,vignette=angle=0.48,"
    "noise=c0s=9:c0f=t+u:c1s=3:c1f=t+u:c2s=3:c2f=t+u"
)
FADE_IN = 0.5
FADE_OUT_AT, FADE_OUT = 120.4, 0.8

# The recording opens with about three seconds of whispering. It is silent up to here (seconds); the first soft piano
# note starts at 3.19 s.
QUIET_UNTIL = 3.18

# One shot per row: (clip name, first frame on the song's clock, frames on screen, what it shows). The cuts are the
# takes' own cuts and the joins between takes.
SHOTS = [
    ("01-profile-pull-back", 0, 230, "Fade in on her profile at the microphone, the painted moon behind her; the camera pulls back to a medium shot, the children's choir in silhouette at the right."),
    ("02-the-stage", 230, 125, "Wide: the whole stage and the painted moon; she stands small at the microphone in a pool of light, the choir in silhouette at the right."),
    ("03-front", 355, 115, "From the front: she sings into the microphone, framed by the moon."),
    ("04-profile", 470, 100, "Close-up in profile at the microphone, the moon and the choir's silhouettes behind her."),
    ("05-push-in", 570, 232, "Close-up from the front, the camera pushing in slowly to her face as she sings; the choir's silhouettes at the right."),
    ("06-the-stage", 802, 106, "Wide, from the side of the stage: she sings at the microphone stand under the moon; the camera drifts."),
    ("07-eyes-closed", 908, 141, "Medium shot from the side: she sings, closes her eyes and turns toward the microphone as the camera moves round her."),
    ("08-three-quarter", 1049, 87, "Medium shot, three-quarter: she sings, one hand at her side, the choir's silhouettes under the moon."),
    ("09-close-up", 1136, 74, "Close-up, straight on: she sings into the microphone, the moon filling the frame behind her."),
    ("10-from-above", 1210, 93, "From high above: she looks up from her pool of light on the dark stage, singing."),
    ("11-her-eyes", 1303, 167, "Extreme close-up of her eyes; the camera eases back to her face as she closes her eyes and sings."),
    ("12-wide-push-in", 1470, 155, "Wide from the front, pushing in: she sings at the microphone in front of the moon, the choir at the right."),
    ("13-profile", 1625, 94, "Close-up in profile at the microphone, the choir's silhouettes below the moon."),
    ("14-smile", 1719, 45, "Close-up from the front: she ends the line and smiles."),
    ("15-hands-together", 1764, 170, "Wide, pushing in: she stands at the microphone with her hands together, the choir at the right."),
    ("16-eyes-closed", 1934, 126, "Medium shot from the side: eyes closed and hands together, she sways a little; the camera moves with her."),
    ("17-smile", 2060, 84, "Pushing in from a medium shot to a close-up: she opens her eyes and smiles."),
    ("18-the-stage", 2144, 128, "Wide: the whole stage again; she stands at the microphone in the light, the choir at the right."),
    ("19-profile", 2272, 170, "Close-up in profile, eyes closed, singing softly into the microphone."),
    ("20-the-moon", 2442, 128, "The painted moon alone; the camera sinks to the children's choir standing in silhouette against it."),
    ("21-close-up-smile", 2570, 88, "Close-up from the side, eyes closed; she opens them and smiles."),
    ("22-pull-back", 2658, 251, "At the microphone; the camera pulls back to the whole stage under the moon, and the picture fades to black."),
]
TOTAL = 2909  # 121.2 s: the song's length, to the frame


def run(cmd):
    subprocess.run(cmd, check=True)


def frames_of(path):
    out = subprocess.check_output(
        ["ffprobe", "-v", "error", "-count_frames", "-select_streams", "v:0", "-show_entries", "stream=nb_read_frames", "-of", "csv=p=0", str(path)]
    )
    return int(out.strip())


def assemble(takes, tmp):
    """The picture of the whole video, ungraded and near-lossless: each take over its stretch of the song, frame-exact."""
    segs = []
    for t in TAKES:
        f0, f1 = round(t["from"] * FPS), round(t["to"] * FPS)
        n = f1 - f0
        first = round((t["from"] - t["start"] - t.get("delay", 0.0)) * FPS)
        pad = max(0, -first)
        first = max(0, first)
        vf = [f"hflip=enable='between(t,{a},{b - 0.001})'" for a, b in t.get("mirror", [])]
        vf += [f"trim=start_frame={first}:end_frame={first + n - pad}", "setpts=PTS-STARTPTS"]
        if pad:
            vf.append(f"tpad=start={pad}:start_mode=clone")
        vf.append(f"scale={SRC_W}:{SRC_H}:flags=lanczos,setsar=1,format=yuv420p")
        seg = tmp / f"seg_{t['name']}.mp4"
        run(["ffmpeg", "-v", "error", "-y", "-i", str(takes / t["file"]), "-vf", ",".join(vf), "-an", "-r", str(FPS),
             "-c:v", "libx264", "-preset", "fast", "-crf", "10", str(seg)])
        assert frames_of(seg) == n, (t["name"], n)
        segs.append(seg)
    lst = tmp / "list.txt"
    lst.write_text("".join(f"file '{s}'\n" for s in segs))
    picture = tmp / "picture.mp4"
    run(["ffmpeg", "-v", "error", "-y", "-f", "concat", "-safe", "0", "-i", str(lst), "-c", "copy", str(picture)])
    assert frames_of(picture) == TOTAL
    return picture


def cut_shot(picture, first, count, out, fade):
    """One shot of the picture with its tail, graded, in the 16:9 frame. The tail is held before the grade, so its
    grain still moves."""
    graph = (
        f"[0:v]trim=start_frame={first}:end_frame={first + count},setpts=PTS-STARTPTS,"
        f"tpad=stop={TAIL}:stop_mode=clone,{GRADE}{fade},"
        f"pad={FRAME_W}:{FRAME_H}:(ow-iw)/2:(oh-ih)/2:black,setsar=1,format=yuv420p[v]"
    )
    run(["ffmpeg", "-v", "error", "-y", "-i", str(picture), "-filter_complex", graph, "-map", "[v]", "-an", "-r", str(FPS),
         "-map_metadata", "-1", "-c:v", "libx264", "-preset", "slow", "-crf", "21", "-tune", "grain", "-g", str(FPS),
         "-pix_fmt", "yuv420p", "-profile:v", "high", "-movflags", "+faststart", str(out)])
    got = frames_of(out)
    assert got == count + TAIL, (out.name, got, count + TAIL)


def quiet_opening(mp3, until):
    """Silence an MP3 up to `until` seconds, then let it in over about 60 ms, without re-encoding: each 12 ms granule
    carries its own volume (global_gain, 1.5 dB a step), so only those few numbers change and the rest of the song stays
    bit for bit the same."""
    rates = [0, 32, 40, 48, 56, 64, 80, 96, 112, 128, 160, 192, 224, 256, 320]
    data = bytearray(mp3)
    ramp = [2, 5, 9, 15, 24]  # steps turned down in the last granules before `until`, nearest first
    at = frame = 0
    while at + 4 <= len(data):
        head = data[at:at + 4]
        assert head[0] == 0xFF and head[1] in (0xFA, 0xFB) and (head[2] >> 2) & 3 == 1, "expected a 48 kHz MPEG-1 Layer III file"
        size = 144 * rates[head[2] >> 4] * 1000 // 48000 + ((head[2] >> 1) & 1)
        side = at + 4 + (0 if head[1] & 1 else 2)
        assert head[3] >> 6 != 3 and head[1] & 1, "expected stereo frames without a checksum"
        if data[side + 32:side + 36] not in (b"Xing", b"Info"):
            for granule in range(2):
                # Where this granule sounds: its place in the stream, less the encoder's and decoder's delay (1105 samples).
                starts = ((frame * 2 + granule) * 576 - 1105 + 528) / 48000
                left = int((until - starts) / 0.012)
                if starts >= until:
                    return bytes(data)
                for channel in range(2):
                    bit = side * 8 + 20 + (granule * 2 + channel) * 59 + 21  # past part2_3_length and big_values
                    byte, shift = bit // 8, 8 - bit % 8
                    pair = data[byte] << 8 | data[byte + 1]
                    gain = pair >> shift & 0xFF
                    new = max(0, gain - ramp[left]) if left < len(ramp) else 0
                    pair = pair & ~(0xFF << shift) | new << shift
                    data[byte], data[byte + 1] = pair >> 8, pair & 0xFF
            frame += 1
        at += size
    return bytes(data)


def song(src, out):
    """The song's sound (no re-encoding), with no tags, no cover picture and no whispering before the first note."""
    run(["ffmpeg", "-v", "error", "-y", "-i", str(src), "-map", "0:a:0", "-c:a", "copy", "-map_metadata", "-1",
         "-id3v2_version", "0", "-write_id3v1", "0", str(out)])
    out.write_bytes(quiet_opening(out.read_bytes(), QUIET_UNTIL))
    head, tail = out.read_bytes()[:10], out.read_bytes()[-128:]
    assert not head.startswith(b"ID3") and not tail.startswith(b"TAG"), "the song still has tags"


def pictures(src, img):
    """The character sheet and the empty stage as they were made, and the singer's face cut from the sheet's first
    panel for the cast list."""
    shutil.copyfile(src / "sheet.jpg", img / "singer-sheet.jpg")
    shutil.copyfile(src / "stage.jpg", img / "stage.jpg")
    run(["ffmpeg", "-v", "error", "-y", "-i", str(src / "sheet.jpg"), "-vf", "crop=680:880:0:40,scale=512:-2:flags=lanczos",
         "-map_metadata", "-1", "-q:v", "2", str(img / "singer-face.jpg")])


def film_json():
    beats = [
        {
            "id": f"isee_b{i + 1:02d}",
            "characterId": "isee_stage",
            "text": "",
            "shotDescription": desc,
            "background": f"video:{WEB}/video/{name}.mp4",
            "backgroundHold": False,
            "durationFrames": count,
            "captions": [],
        }
        for i, (name, _first, count, desc) in enumerate(SHOTS)
    ]
    return {
        "id": "i-see-film",
        "title": "I See (music video)",
        "tagline": "A 1960s music video",
        "gameKind": "storyboard",
        "startSceneId": "isee_video",
        "characters": [
            {"id": "isee_stage", "name": "Action", "role": "Visual and sound directions", "avatarUrl": ""},
            {"id": "isee_singer", "name": "The singer", "role": "Sings \"I See\" on a stage with a painted moon", "avatarUrl": f"{WEB}/img/singer-face.jpg"},
            {"id": "isee_choir", "name": "The choir", "role": "Children, heard but seen only as silhouettes against the moon", "avatarUrl": ""},
        ],
        "captionStyle": {"position": "bottom", "size": "M", "backgroundBox": False, "showSpeaker": False, "italicNarration": True},
        "cutOptions": {"aspectFraming": "16:9"},
        "productionStatus": "Finished music video: 2:01, 22 shots cut to the song, 4:3 inside the 16:9 frame",
        "independentStoryboardPictures": True,
        "scenes": [{
            "id": "isee_video",
            "title": "I See: music video",
            "animaticMark": "01",
            "nodeType": "cutscene",
            "prose": "",
            "musicMode": "track",
            "musicUrl": SONG,
            "musicLevel": 1,
            "musicLoop": False,
            "musicFadeSeconds": 0,
            "dialogueBeats": beats,
            "choices": [],
        }],
    }


def main():
    args = sys.argv[1:]
    if len(args) < 2:
        sys.exit(__doc__)
    takes, song_src = Path(args[0]), Path(args[1])
    pics = Path(args[2]) if len(args) > 2 else None
    at = 0
    for name, first, count, _desc in SHOTS:
        assert first == at, (name, first, at)
        at += count
    assert at == TOTAL, at

    video_dir = PUBLIC / "i-see/video"
    for sub in ("video", "audio", "img"):
        (PUBLIC / "i-see" / sub).mkdir(parents=True, exist_ok=True)
    with tempfile.TemporaryDirectory() as tmp:
        picture = assemble(takes, Path(tmp))
        for i, (name, first, count, _desc) in enumerate(SHOTS):
            fade = ""
            if i == 0:
                fade = f",fade=t=in:st=0:d={FADE_IN}"
            if i == len(SHOTS) - 1:
                fade = f",fade=t=out:st={FADE_OUT_AT - first / FPS:.4f}:d={FADE_OUT}"
            cut_shot(picture, first, count, video_dir / f"{name}.mp4", fade)
            print(f"{name}: {count} frames ({count / FPS:.2f} s)")
    song(song_src, PUBLIC / SONG.lstrip("/"))
    if pics:
        pictures(pics, PUBLIC / "i-see/img")

    FILM.write_text(json.dumps(film_json(), indent=1, ensure_ascii=False) + "\n")
    index_path = ROOT / "src/data/media-index.json"
    index = set(json.loads(index_path.read_text()))
    index |= {f"{WEB}/video/{s[0]}.mp4" for s in SHOTS} | {SONG} | {f"{WEB}/img/{p.name}" for p in (PUBLIC / "i-see/img").iterdir()}
    index_path.write_text(json.dumps(sorted(index), indent=2) + "\n")
    print(f"film: {FILM.relative_to(ROOT)} ({TOTAL} frames, {TOTAL / FPS:.2f} s)")


if __name__ == "__main__":
    main()
