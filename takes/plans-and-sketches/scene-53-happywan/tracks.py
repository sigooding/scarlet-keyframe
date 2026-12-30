#!/usr/bin/env python3
"""The two sound tracks sent with scene 52/53 (30 Dec 2026, 480p): the film's own lines at the prompts' times.

    python3 tracks.py            writes door-track.mp3 (7 s) and bath-track.mp3 (45 s) beside this file

Everything comes from the film's own files, no credits. Rain and the room's quiet lie under both, because HappyWan fails
on a near-silent track. No music. AT gives the second at which each voice FILE starts; the words start a little later.
"""
import json, subprocess
from pathlib import Path
import numpy as np
from scipy.signal import butter, sosfilt

HERE = Path(__file__).resolve().parent
ROOT = HERE
while not (ROOT / "public/film").exists(): ROOT = ROOT.parent
SR = 48000

DOOR = [("Vera", "s52/220-vera-oh-my-god", 2.23)]
BATH = [("Vera", "s53/221-vera-who-did-this", 1.66), ("Jack", "s53/221-jack-i-don-t-know", 3.81),
        ("Vera", "s53/221-vera-you-don-t-know", 6.44), ("Jack", "s53/221-jack-two-that-i-saw-masks-they", 8.02),
        ("Vera", "s53/221-vera-you-told-me-it-was-just", 14.60), ("Jack", "s53/221-jack-it-was-just-an-inn", 16.85),
        ("Vera", "s53/221-vera-what", 21.90), ("Vera", "s53/221-vera-jack-what", 25.88),
        ("Jack", "s53/221-jack-nothing-i-m-sorry-nothing", 28.04),
        ("Vera", "s53/275-vera-don-t-go-anywhere-else-without", 38.82), ("Jack", "s53/275-jack-i-won-t", 41.21)]

def read(name):
    return np.frombuffer(subprocess.run(["ffmpeg", "-nostdin", "-v", "error", "-i", str(ROOT / "public/film" / name), "-ac", "1", "-ar", str(SR), "-f", "f32le", "-"], capture_output=True, check=True).stdout, np.float32).astype(float)
def band(y, lo, hi): return sosfilt(butter(2, [lo, hi], "bandpass", fs=SR, output="sos"), y)
def rms(y, db): return y * 10 ** (db / 20) / (np.sqrt((y ** 2).mean()) + 1e-9)
def loud(y, db):                                   # speech level: the louder half of its 50 ms windows
    w = int(.05 * SR); e = np.sort([np.sqrt((y[i:i + w] ** 2).mean()) for i in range(0, len(y) - w, w)])[::-1]
    return y * 10 ** (db / 20) / e[: max(1, len(e) // 2)].mean()
def onsets(y):                                     # the phrases inside a voice file, in seconds from its start
    n = len(y) // 480; e = 20 * np.log10(np.sqrt((y[:n * 480].reshape(n, 480) ** 2).mean(1)) + 1e-6); on = np.where(e > e.max() - 32)[0]
    seg, s, p = [], on[0], on[0]
    for k in on[1:]:
        if k - p > 18: seg.append((s, p)); s = k
        p = k
    return [(a / 100, (b + 1) / 100) for a, b in seg + [(s, p)]]

def track(out, seconds, lines, beds, effects):
    n = int(seconds * SR); mix = np.zeros(n)
    def put(y, at):
        i = int(at * SR); y = y[: n - i]; mix[i: i + len(y)] += y
    for name, db, start, lo, hi in beds:
        y = read(name); y = np.tile(np.roll(y, -int(start * SR)), int(np.ceil(n / len(y))) + 1)[:n]
        put(rms(band(y, lo, hi), db), 0)
    for name, at, db in effects: put(read(name) * 10 ** (db / 20), at)
    said = []
    for who, name, at in lines:
        y = read(f"voice/{name}.mp3"); put(loud(y, -19), at)
        said += [{"who": who, "file": name, "from": round(at + a, 2), "to": round(at + b, 2)} for a, b in onsets(y)]
    f = int(.05 * SR); mix[:f] *= np.linspace(0, 1, f); mix[-f:] *= np.linspace(1, 0, f)
    mix *= min(1, .89 / np.abs(mix).max())
    subprocess.run(["ffmpeg", "-nostdin", "-v", "error", "-y", "-f", "f32le", "-ar", str(SR), "-ac", "1", "-i", "-", "-c:a", "libmp3lame", "-b:a", "192k", str(HERE / out)], input=mix.astype(np.float32).tobytes(), check=True)
    (HERE / out).with_suffix(".json").write_text(json.dumps(said, indent=1) + "\n")
    print(out, seconds, "s"); [print("  %-5s %6.2f to %6.2f  %s" % (s["who"], s["from"], s["to"], s["file"])) for s in said]

ROOM, RAIN = "sfx/amb-room-tone.mp3", "sfx/loop-window-rain.mp3"
track("door-track.mp3", 7.0, DOOR, [(RAIN, -29, 3, 60, 14000)], [("sfx/door-knock-wood.mp3", .35, -7)])
track("bath-track.mp3", 45.0, BATH, [(ROOM, -40, 1, 40, 9000), (RAIN, -41, 5, 120, 2600)], [("sfx/cloth-wring.mp3", 12.55, -13), ("sfx/cloth-wring.mp3", 43.0, -17)])
