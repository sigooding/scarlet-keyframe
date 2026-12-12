#!/usr/bin/env python3
"""Checks a multi-shot take's lips against its voice, shot by shot: is each shot's mouth in step, and if not, by how much?

    <venv>/bin/python -I .claude/skills/whole-shot-lipsync/scripts/lips_by_shot.py <face_landmarker.task> <take.mp4> <cut> [<cut> ...]
        [--voice track.mp3] [--max-lag 2.0] [--show A-B]

<cut> are the take's cut times in seconds (review the take first: its cuts are where the frame difference jumps).
For each shot it follows the biggest face with MediaPipe's face landmarker, measures how far the lips are apart (inner lip
gap over mouth width, so distance from the camera cancels out) and how much they move, and compares that with when the
voice is speaking (its loudness above the room tone): the take's own sound, or --voice when the take has none. It prints
one JSON line per shot:
  r_at_0       how well the mouth follows the voice as the take plays it (1 is perfect, 0 is unrelated)
  best_lag_ms  where the mouth follows the voice best, searched up to --max-lag seconds either way (default 2).
               Positive: the lips move after the voice. Negative: before it.
  verdict      "lips late by ..." / "lips early by ..." when the mouth follows the voice much better (r 0.25 higher, and
               at least 0.4) more than 150 ms away; "unclear" when it barely follows the voice anywhere (look with
               --show); else "in step".
A shot whose face is a back of a head, a hand or a profile too small to track reads "no face", and one where the voice
never rises 6 dB above the room tone reads "no voice in this shot" (there's nothing for the lips to follow; take 3's
silent shot of Jack read "late by 1.33 s" before this check). In a shot where only someone off-screen speaks, the face
followed is the listener's, so read its verdict as "is the mouth shut?" and check it with --show. A one-line shot can read
early when the actor opens the mouth to breathe before the line; --show A-B prints the mouth and the voice frame by frame
between A and B seconds so you can see which it is.

Why: HappyWan's scene 98 take 1 (Dec 2026) sounded right (sync_check.py: the track at 0 ms) but Vera's lips in its first
shot came about 1.4 s after her first three lines, while the other three shots were in step. The user saw it ("the
tracking is out on voice"). mouth_check.py gives one lag for a whole clip and searches only +/-0.5 s, so it missed it.

One-time setup: as for mouth_check.py (apt-get install -y libegl1 libgles2, a venv with mediapipe, face_landmarker.task).
"""
import json, subprocess, sys
import numpy as np, cv2, mediapipe as mp
from mediapipe.tasks.python import BaseOptions, vision

argv = sys.argv[1:]
opt = lambda k, d=None: argv[argv.index(k) + 1] if k in argv else d
plain = [a for i, a in enumerate(argv) if not a.startswith("--") and (i == 0 or argv[i - 1] not in ("--voice", "--max-lag", "--show"))]
model, take, cuts = plain[0], plain[1], [float(c) for c in plain[2:]]
voice = opt("--voice", take)
max_lag = float(opt("--max-lag", 2.0))

cap = cv2.VideoCapture(take)
fps = cap.get(cv2.CAP_PROP_FPS) or 24
marker = vision.FaceLandmarker.create_from_options(vision.FaceLandmarkerOptions(
    base_options=BaseOptions(model_asset_path=model), running_mode=vision.RunningMode.VIDEO, num_faces=1))
opening = []
while True:
    ok, frame = cap.read()
    if not ok:
        break
    found = marker.detect_for_video(mp.Image(image_format=mp.ImageFormat.SRGB, data=cv2.cvtColor(frame, cv2.COLOR_BGR2RGB)),
                                    int(len(opening) * 1000 / fps))
    if found.face_landmarks:
        p = found.face_landmarks[0]
        gap = np.hypot(p[13].x - p[14].x, p[13].y - p[14].y)
        width = np.hypot(p[61].x - p[291].x, p[61].y - p[291].y)
        opening.append(gap / max(width, 1e-6))
    else:
        opening.append(np.nan)
mouth = np.array(opening)
n = len(mouth)
pcm = subprocess.check_output(["ffmpeg", "-v", "error", "-i", voice, "-ac", "1", "-ar", "24000", "-f", "s16le", "-"])
x = np.frombuffer(pcm, np.int16).astype(np.float32)
hop = int(round(24000 / fps))
loud = np.array([np.sqrt((x[k * hop:(k + 1) * hop] ** 2).mean()) if (k + 1) * hop <= len(x) else 0.0 for k in range(n)])
db = 20 * np.log10(loud + 1e-3)
smooth = lambda v: np.convolve(v, np.ones(7) / 7, mode="same")
speaking = smooth(np.clip(db - np.percentile(db, 20), 0, None))  # the voice above the room tone
filled = np.where(np.isfinite(mouth), mouth, np.nanmedian(mouth) if np.isfinite(mouth).any() else 0.0)
moving = smooth(np.abs(np.diff(filled, prepend=filled[0])) + 0.5 * filled)  # lips moving, and how open
moving[~np.isfinite(mouth)] = np.nan

def corr(a, b):
    m = np.isfinite(a) & np.isfinite(b)
    return float(np.corrcoef(a[m], b[m])[0, 1]) if m.sum() > 12 and a[m].std() > 0 and b[m].std() > 0 else float("nan")

bounds = [0.0] + cuts + [n / fps]
for a, b in zip(bounds[:-1], bounds[1:]):
    s, e = int(round(a * fps)) + 2, int(round(b * fps)) - 2
    row = {"shot": f"{a:.2f}-{b:.2f} s", "face_found": round(float(np.isfinite(mouth[s:e]).mean()), 2) if e > s else 0}
    if e - s < 24 or row["face_found"] < 0.5:
        row["verdict"] = "no face" if e - s >= 24 else "too short"
        print(json.dumps(row))
        continue
    if np.percentile(db[s:e], 90) - np.percentile(db, 20) < 6:  # nobody speaks: nothing for the lips to follow
        row["verdict"] = "no voice in this shot"
        print(json.dumps(row))
        continue
    lags = []
    for lag in range(-int(max_lag * fps), int(max_lag * fps) + 1):  # the mouth at t + lag against the voice at t
        i0, i1 = max(s + lag, 0), min(e + lag, n)
        if i1 - i0 < 24:
            continue
        lags.append((corr(moving[i0:i1], speaking[i0 - lag:i1 - lag]), lag))
    lags = [l for l in lags if np.isfinite(l[0])]
    r0 = next((r for r, lag in lags if lag == 0), float("nan"))
    r_best, best = max(lags) if lags else (float("nan"), 0)
    ms = round(best * 1000 / fps)
    off = abs(ms) > 150 and r_best >= 0.4 and (not np.isfinite(r0) or r_best - r0 >= 0.25)
    verdict = (f"lips late by {ms / 1000:.2f} s" if ms > 0 else f"lips early by {-ms / 1000:.2f} s") if off \
        else "unclear: look with --show" if not (np.isfinite(r0) and r0 >= 0.3) else "in step"
    row.update({"r_at_0": round(r0, 2), "best_lag_ms": ms, "r_best": round(r_best, 2), "verdict": verdict})
    print(json.dumps(row))

if "--show" in argv:
    a, b = (float(t) for t in opt("--show").split("-"))
    for k in range(int(a * fps), min(int(b * fps), n), 3):
        o = np.nanmean(mouth[k:k + 3]) if np.isfinite(mouth[k:k + 3]).any() else float("nan")
        bar = "" if not np.isfinite(o) else "#" * int(min(40, o * 120))
        print(f"{k / fps:6.2f}s  mouth {o:5.3f} {bar:40s} voice {db[k:k + 3].mean():5.1f} dB")
