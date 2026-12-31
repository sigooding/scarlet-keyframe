#!/usr/bin/env python3
"""Is each line on the speaker's lips? The sync guard only proves that a line hasn't moved since it was recorded.

    <venv>/bin/python -I lips_vs_voice.py <face_landmarker.task> --film [<part of a clip's name>...]
        Lists, for the film's talking clips (all 250: about 4 minutes), a mouth that talks while no line sounds, and a
        line that sounds while every mouth in the picture is shut. Then look at each: a speaker with their back to us,
        lips just parted, a hum ("Mmm") and a mumble are not mistakes.
    <venv>/bin/python -I lips_vs_voice.py <face_landmarker.task> <clip.mp4> <voice.mp3> <ms from the clip's start> <out.jpg> [A-B]
        Draws the voice's spectrum over the mouth, frame by frame (frames A to B). In step, the lips are shut in the black
        gaps before a b or a p and through an m, and widest on the loud vowels. Move each sentence until they are.

Found this way, 31 Dec 2026: "Not tonight" (4.6 s early, on parted lips) and two sentences of nw_b555 (1.9 s late).
Setup (venv, model): mouth_check.py's header."""
import json, os, subprocess, sys
from multiprocessing import Pool
import cv2, numpy as np, mediapipe as mp
from mediapipe.tasks.python import BaseOptions, vision

ROOT = os.path.abspath(os.path.join(os.path.dirname(__file__), "../../../.."))
PUB, MODEL = ROOT + "/public", sys.argv[1] if len(sys.argv) > 1 else sys.exit(__doc__)

def voice(path):  # 24 kHz: 1,000 samples to a frame of film
    return np.frombuffer(subprocess.run(["ffmpeg", "-nostdin", "-v", "error", "-i", path, "-ac", "1", "-ar", "24000", "-f", "f32le", "-"], capture_output=True, check=True).stdout, np.float32)

def level(path):
    a = voice(path); e = np.array([np.sqrt((a[i:i + 1000] ** 2).mean()) for i in range(0, max(1, len(a) - 999), 1000)])
    return 20 * np.log10(e / (e.max() + 1e-9) + 1e-9)

def faces(clip, step, count):  # frame, picture, then each face's points
    det = vision.FaceLandmarker.create_from_options(vision.FaceLandmarkerOptions(base_options=BaseOptions(model_asset_path=MODEL), num_faces=count, min_face_detection_confidence=0.3))
    cap, f = cv2.VideoCapture(clip), 0
    while cap.grab():
        if f % step == 0:
            im = cap.retrieve()[1]; h, w = im.shape[:2]
            if w > 1280: im = cv2.resize(im, (1280, 1280 * h // w), interpolation=cv2.INTER_AREA); h, w = im.shape[:2]
            r = det.detect(mp.Image(image_format=mp.ImageFormat.SRGB, data=cv2.cvtColor(im, cv2.COLOR_BGR2RGB)))
            yield f, im, [np.array([(q.x * w, q.y * h) for q in face]) for face in r.face_landmarks]
        f += 1

def gap(p): return np.linalg.norm(p[13] - p[14]) / np.linalg.norm(p[10] - p[152])

def check(job):
    clip, rec = job; tracks, n = [], 0
    for f, _, found in faces(PUB + clip, 2, 3):
        n = f + 2
        for p in found:
            c, h = p.mean(0), np.linalg.norm(p[10] - p[152])
            t = min((t for t in tracks if f - t["last"] < 12), key=lambda t: np.hypot(*(t["at"] - c)), default=None)
            if t is None or np.hypot(*(t["at"] - c)) > h * 0.8: t = {"g": []}; tracks.append(t)
            t.update(at=c, last=f); t["g"].append((f, gap(p)))
    talk, loud, mouth = np.zeros(n, bool), np.zeros(n, bool), np.full(n, np.nan)
    for line in rec["lines"]:
        for i, x in enumerate(level(PUB + line["voice"])):
            q = round(line["atMs"] * 0.024 + i)
            if 0 <= q < n: talk[q] |= x > -30; loud[q] |= x > -26
    near, out = np.convolve(talk, np.ones(15), "same") > 0, []
    for t in tracks:
        g = np.array(t["g"])
        if len(g) < 6: continue
        fr, mv, run = g[:, 0].astype(int), g[:, 1] - np.percentile(g[:, 1], 10), []
        for f, m in zip(fr, mv):
            mouth[f:f + 2] = np.fmax(mouth[f:f + 2], m)
            if m > 0.022 and not near[f]:
                if run and f - run[-1][1] <= 4: run[-1][1] = f; run[-1][2] = max(m, run[-1][2])
                else: run.append([f, f, m])
        out += [f"a mouth talks, no line sounds   frames {a}-{b}" for a, b, m in run if b - a >= 8 and m > 0.04]
    run = 0
    for f in range(n + 1):
        if f < n and loud[f] and mouth[f] < 0.012: run += 1; continue
        if run >= 14: out.append(f"a line sounds, every mouth shut frames {f - run}-{f}")
        run = 0
    return rec["shot"], clip.split("/")[-1], out

def film(parts):
    timings = json.load(open(ROOT + "/src/data/festival-cut.json", encoding="utf-8"))["lipSyncTimings"]
    jobs = [j for j in timings.items() if not parts or any(p in j[0] for p in parts)]
    with Pool(3) as pool: results = pool.map(check, jobs, chunksize=2)
    for shot, clip, out in results:
        for line in out: print(f"{shot:14s} {line}  {clip}")
    print(len(jobs), "clips checked")

def draw(clip, path, ms, out, frames=None):
    a, z = map(int, frames.split("-")) if frames else (0, 10 ** 6)
    x, off, F, N, seen = voice(path), float(ms) * 0.024, 44, 36, {}
    for f, im, found in faces(clip, 1, 1):
        if f > z: break
        if f < a or not found: continue
        p = found[0]; h = np.linalg.norm(p[10] - p[152]); m = (p[13] + p[14]) / 2; kx, ky = int(h * 0.17), int(h * 0.2)
        c = im[max(0, int(m[1] - ky)):int(m[1] + ky), max(0, int(m[0] - kx)):int(m[0] + kx)]
        if c.size: seen[f] = cv2.resize(c, (F, 52), interpolation=cv2.INTER_AREA), int(min(40, gap(p) * 400))
    rows, w = [], N * F
    for s in range(a, max(seen) + 1, N):
        tick, spec, lips, bars = (np.zeros((h, w, 3), np.uint8) for h in (14, 90, 52, 40))
        for i in range(0, w, 2):
            t = int((s + i / F - off) * 1000)
            if t < 300 or t + 300 > len(x): continue
            v = np.clip((20 * np.log10(np.abs(np.fft.rfft(x[t - 300:t + 300] * np.hanning(600)))[:100] + 1e-6) + 30) / 55, 0, 1)
            spec[:, i:i + 2] = cv2.applyColorMap((cv2.resize(v[::-1][:, None].astype(np.float32), (2, 90)) * 255).astype(np.uint8), cv2.COLORMAP_INFERNO)
        for k in range(N):
            if s + k in seen: lips[:, k * F:k * F + F] = seen[s + k][0]; bars[40 - seen[s + k][1]:, k * F + 3:k * F + F - 3] = (200, 160, 60)
            if (s + k) % 2 == 0: cv2.putText(tick, str(s + k), (k * F + 2, 11), 0, 0.36, (0, 255, 255), 1)
        rows += [tick, spec, lips, bars, np.full((6, w, 3), 60, np.uint8)]
    cv2.imwrite(out, np.vstack(rows), [cv2.IMWRITE_JPEG_QUALITY, 90]); print(out, flush=True)

if __name__ == "__main__":
    film(sys.argv[3:]) if sys.argv[2:3] == ["--film"] else draw(*sys.argv[2:])
