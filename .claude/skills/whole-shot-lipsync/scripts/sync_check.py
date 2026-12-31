#!/usr/bin/env python3
"""Is a take's sound our voice track, in step? A sliding-window check that works when the track has a room-tone bed.

    python3 .claude/skills/whole-shot-lipsync/scripts/sync_check.py <take.mp4> <track.mp3> [--window 0.8] [--range 0.4]

MiniMax H3 plays the uploaded track as the take's sound. Splitting the track into phrases with silencedetect fails when
room tone fills the gaps (whole lines merge into one window with no room to search), so this slides a window instead:
for every window where the track is loud (a voice), it finds the lag within +-400 ms at which the take's sound best
matches, and the correlation there. A take in step reads 0 ms with |r| near 1 in every window. The sign of r doesn't
matter: MiniMax often flips the track's polarity, which reads -1.00 and is still a perfect match.

A run of unmatched windows on one line can be the model moving that line (test take B, Dec 2026: Okada's two middle lines
came 0.63 s and 0.48 s early). --range 1.5 searches +-1.5 s instead of +-0.4 s and finds how far it moved.
"""
import subprocess, sys
import numpy as np

args = [a for i, a in enumerate(sys.argv[1:], 1) if not a.startswith("--") and sys.argv[i - 1] not in ("--window", "--range")]
take, track = args[:2]
SR = 8000
win = float(sys.argv[sys.argv.index("--window") + 1]) if "--window" in sys.argv else 0.8
reach = float(sys.argv[sys.argv.index("--range") + 1]) if "--range" in sys.argv else 0.4


def pcm(path):
    raw = subprocess.run(["ffmpeg", "-v", "error", "-i", path, "-ac", "1", "-ar", str(SR), "-f", "s16le", "-"],
                         capture_output=True, check=True).stdout
    return np.frombuffer(raw, dtype=np.int16).astype(np.float32)


clip, voice = pcm(take), pcm(track)
W, H, L = int(win * SR), int(win * SR / 2), int(reach * SR)
pad = np.concatenate([np.zeros(L, np.float32), clip, np.zeros(L + W + max(0, len(voice) - len(clip)), np.float32)])   # the track may run past the take
rows = []
for s in range(0, len(voice) - W, H):
    seg = voice[s:s + W]
    db = 20 * np.log10(np.sqrt(np.mean(seg ** 2)) / 32768 + 1e-9)
    if db < -38:
        continue  # room tone or silence: nothing to line up
    best = (0, 0.0)
    for d in range(-L, L + 1, 4):
        o = pad[L + s + d:L + s + d + W]
        c = float(np.dot(seg, o) / (np.linalg.norm(seg) * np.linalg.norm(o) + 1e-9))
        if abs(c) > abs(best[1]):
            best = (d, c)
    rows.append((s / SR, db, best[0] * 1000 / SR, best[1]))

good = [r for r in rows if abs(r[3]) >= 0.6]
lags = sorted(r[2] for r in good)
median = lags[len(lags) // 2] if lags else float("nan")
print(f"{len(rows)} windows with a voice, {len(good)} matched (|r| >= 0.6), median lag {median:+.0f} ms")
print("  " + " ".join(f"{t:.1f}s{lag:+.0f}ms/{c:+.2f}" for t, _, lag, c in rows))
if rows and len(good) < len(rows):
    print("  unmatched windows: " + ", ".join(f"{t:.1f}s" for t, _, _, c in rows if abs(c) < 0.6)
          + " (a mumbled or missing word, or the model's own sound there: listen to those)")
moved = [r for r in good if abs(r[2]) > 40]
if moved:
    print("  matched off time (the model moved these words; the lips follow the take's sound, not the film's): "
          + ", ".join(f"{t:.1f}s {lag:+.0f}ms" for t, _, lag, _ in moved))
