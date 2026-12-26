"""Lips against the fitted voice, frame by frame: the last check on a fit, before merge.py.

    <venv>/bin/python -I scripts/festival/fit-to-take/lip_rows.py <face_landmarker.task> <take> <work> <name> <cut>... [--fresh]

For every line in <work>/plan-out/<name>.json (repace.py writes it) it prints one character a frame:
    lips   how open the lips of the biggest face are: . shut, 0-9 open, ? no face
    voice  how loud the film's own voice file is there: . silent, 0-9
    hiss   ^ on s, sh, t
Shut lips (m, b, p, f, v) must sit on the dips in the voice. Slide a line with "lags" in plan.json (42 ms is one frame),
run repace.py again, and look again. A breath opens the lips up to 0.4 s before a line: that is no error.
<cut> is the first frame of each shot in the take. The lips are measured once and kept in <work>/lips-<name>.json; --fresh
measures them again. The venv is the one in mouth_check.py's header (mediapipe, cv2, numpy).
"""
import json, os, subprocess, sys
import numpy as np

FPS, SR = 24, 24000
PUB = os.path.abspath(os.path.join(os.path.dirname(os.path.abspath(__file__)), "..", "..", "..", "public"))
args = [a for a in sys.argv[1:] if a != "--fresh"]
if len(args) < 4:
    sys.exit(__doc__)
model, take, work, name = args[:4]
cache = f"{work}/lips-{name}.json"


def measure():
    import cv2, mediapipe as mp
    from mediapipe.tasks.python import BaseOptions, vision
    cap = cv2.VideoCapture(take)
    options = vision.FaceLandmarkerOptions(base_options=BaseOptions(model_asset_path=model), running_mode=vision.RunningMode.IMAGE, num_faces=1)
    face, out = vision.FaceLandmarker.create_from_options(options), []
    while True:
        ok, frame = cap.read()
        if not ok:
            face.close()
            return out
        h, w = frame.shape[:2]
        found = face.detect(mp.Image(image_format=mp.ImageFormat.SRGB, data=cv2.cvtColor(frame, cv2.COLOR_BGR2RGB))).face_landmarks
        if not found:
            out.append(None)
            continue
        p = found[0]
        far = lambda a, b: np.hypot((p[a].x - p[b].x) * w, (p[a].y - p[b].y) * h)
        out.append(round(float(far(13, 14) / max(far(61, 291), 1e-6)), 3))  # the gap between the lips over the mouth's width


def pcm(path):
    raw = subprocess.run(["ffmpeg", "-nostdin", "-v", "error", "-i", path, "-ac", "1", "-ar", str(SR), "-f", "f32le", "-"], capture_output=True, check=True).stdout
    return np.frombuffer(raw, np.float32)


if "--fresh" in sys.argv or not os.path.exists(cache):
    json.dump(measure(), open(cache, "w"))
lips = json.load(open(cache))
cuts = sorted({0, *map(int, args[4:]), len(lips)})
voices, hop = pcm(f"{work}/plan-out/{name}-voices.wav"), SR // FPS
for line in json.load(open(f"{work}/plan-out/{name}.json"))["lines"]:
    start = int(line["newTakeMs"] * FPS / 1000)
    shot = max(c for c in cuts if c <= start + 3)
    end = min([c for c in cuts if c > start + 3] or [len(lips)])
    frames = list(range(max(shot, start - 10), min(end, start + int(len(pcm(PUB + line["src"])) / SR * FPS) + 9)))
    if not frames:
        print(f"{line['id']}: starts after the take ends ({start / FPS:.2f} s): is this the right take for {name}?")
        continue
    level, hiss = [], []
    for i in frames:
        s = voices[i * hop:(i + 1) * hop]
        s = s if len(s) == hop else np.zeros(hop)
        power = np.abs(np.fft.rfft(s * np.hanning(hop))) ** 2
        level.append(10 * np.log10(np.mean(s ** 2) + 1e-9))
        hiss.append(power[np.fft.rfftfreq(hop, 1 / SR) > 3000].sum() / (power.sum() + 1e-12))
    top = max(level)
    print(f"{line['id']} {line['src'].split('/')[-1]}, from frame {frames[0]} ({frames[0] / FPS:.2f} s)")
    for q in range(0, len(frames), 120):
        part = range(q, min(q + 120, len(frames)))
        print("       ", "".join(str(frames[k] // 10 % 10) if frames[k] % 10 == 0 else " " for k in part))
        print("  lips ", "".join("?" if lips[frames[k]] is None else "." if lips[frames[k]] < .035 else str(min(9, int(lips[frames[k]] * 25))) for k in part))
        print("  voice", "".join("." if level[k] < top - 30 else str(int(9 + (level[k] - top) / 3.4)) for k in part))
        print("  hiss ", "".join("^" if hiss[k] > .45 and level[k] > top - 36 else " " for k in part).rstrip())
