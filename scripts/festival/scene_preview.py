#!/usr/bin/env python3
"""Renders a stretch of the Festival Cut as one mp4 to look at: its clips and pictures, subtitles, letterbox and the film's own mix.

    python3 scripts/festival/scene_preview.py <first shot> <last shot> <out.mp4> [--no-subs] [--1080]

The sound follows the app's offline mix (src/core/offlineAudioMix.ts): voice 0.95, effects 0.85, music 0.8, ambience 0.55,
and music and ambience dip to 0.65 under a line. Stills are shown without their camera move. 1280x720 (--1080: full size, to
judge how sharp a clip is), for checking and for sending to the user, never for the film.
"""
import json, os, re, subprocess, sys, tempfile
import numpy as np

ROOT = os.path.abspath(os.path.join(os.path.dirname(os.path.abspath(__file__)), "..", ".."))
SR, FPS, LEVEL = 48000, 24, dict(voice=.95, sfx=.85, music=.8, ambience=.55)
Z = 1.5 if "--1080" in sys.argv else 1  # everything below is laid out for 1280x720
W, H, BAR = int(1280 * Z), int(720 * Z), int(88 * Z)
args = [a for a in sys.argv[1:] if not a.startswith("--")]
if len(args) != 3:
    sys.exit(__doc__)
first, last, out = args
film = json.loads(subprocess.run(["npx", "vite-node", "scripts/festival/scene-preview.ts", first, last], cwd=ROOT,
                                 check=True, capture_output=True, text=True).stdout.strip().splitlines()[-1])


def path(src):
    if src.startswith("asset:"):  # a recreated still: recreatedUncut.ts says which file it is
        code = open(f"{ROOT}/src/core/recreatedUncut.ts").read()
        name = re.search(rf'id: "{re.escape(src[6:])}".*?data: (\w+)', code)
        file = name and re.search(rf'import {name[1]} from "\.\./assets/([^"?]+)', code)
        return f"{ROOT}/src/assets/{file[1]}" if file else sys.exit(f"no picture for {src}")
    return f"{ROOT}/public{src}"


total = sum(s["frames"] for s in film["shots"])
N = int(round(total / FPS * SR))


def load(p):
    raw = subprocess.run(["ffmpeg", "-nostdin", "-v", "error", "-i", p, "-map", "0:a:0", "-ac", "2", "-ar", str(SR), "-f", "f32le", "-"],
                         capture_output=True).stdout
    return np.frombuffer(raw, np.float32).reshape(-1, 2).astype(np.float64)


def rain(n):  # the app's drawn rain: band-passed noise
    f = np.fft.rfftfreq(n, 1 / SR)
    band = 1 / np.sqrt(1 + (0.7 * (f / 1100 - 1100 / np.maximum(f, 1))) ** 2)
    x = np.fft.irfft(np.fft.rfft(np.random.default_rng(1).uniform(-1, 1, n)) * band, n) * .22
    return np.stack([x, x], 1)


dry, bed, lines = np.zeros((N, 2)), np.zeros((N, 2)), []
for c in film["sounds"]:
    n = int(c["durationMs"] / 1000 * SR)
    x = np.zeros((n, 2))
    for part in c["src"].split("+"):
        if part == "rain":
            x += rain(n)
            continue
        p = path(part.removeprefix("file:"))
        if not os.path.exists(p):
            print("no file for", c["id"], part)
            continue
        y = load(p)[int(c.get("inMs", 0) / 1000 * SR):]
        if c.get("loop") and len(y):
            y = np.tile(y, (n // len(y) + 1, 1))
        y = y[:n]
        x[:len(y)] += y
    ms = np.arange(n) / SR * 1000
    g = np.full(n, c["gain"] * LEVEL[c["lane"]])
    if c.get("fadeInMs"):
        g *= np.clip(ms / c["fadeInMs"], 0, 1)
    if c.get("fadeOutMs"):
        g *= np.clip((c["durationMs"] - ms) / c["fadeOutMs"], 0, 1)
    if c.get("volumeKeys"):
        k = sorted(c["volumeKeys"], key=lambda v: v["atMs"])
        g *= np.interp(ms, [v["atMs"] for v in k], [v["gain"] for v in k])
    x *= g[:, None]
    i = int(round(c["at"] * SR))
    a, b = max(0, i), min(N, i + n)
    if b > a:
        (bed if c["lane"] in ("music", "ambience") else dry)[a:b] += x[a - i:b - i]
        if c["lane"] == "voice":
            lines.append((c["at"], c["at"] + n / SR))
dip, t = np.ones(N), np.arange(N) / SR
for a, b in lines:
    dip = np.minimum(dip, np.interp(t, [a - .08, a, b, b + .22], [1, .65, .65, 1]))
mix = dry + bed * dip[:, None]
print(f"{total} frames, {total / FPS:.2f} s, sound peak {20 * np.log10(max(np.abs(mix).max(), 1e-9)):.1f} dB")
mix = np.clip(mix, -.98, .98).astype(np.float32)

with tempfile.TemporaryDirectory() as tmp:
    mix.tofile(f"{tmp}/mix.f32")
    cmd, chain, joined, at = ["ffmpeg", "-nostdin", "-v", "error", "-y"], [], "", 0
    font = next((f for f in ("/usr/share/fonts/truetype/dejavu/DejaVuSans.ttf", "/usr/share/fonts/truetype/liberation/LiberationSans-Regular.ttf")
                 if os.path.exists(f)), "")
    for k, s in enumerate(film["shots"]):
        src, n = s["picture"], s["frames"]
        if src.startswith("video:"):
            cmd += ["-i", path(src[6:])]
        else:
            cmd += ["-loop", "1", "-framerate", str(FPS), "-t", f"{n / FPS + .5}", "-i", path(src)]
        chain.append(f"[{k}:v]fps={FPS},scale={W}:{H}:force_original_aspect_ratio=increase:flags=bicubic,crop={W}:{H},setsar=1,"
                     f"format=yuv420p,tpad=stop_mode=clone:stop_duration=1,trim=end_frame={n},setpts=PTS-STARTPTS[v{k}]")
        joined += f"[v{k}]"
    draw = f"drawbox=0:0:{W}:{BAR}:black:fill,drawbox=0:{H - BAR}:{W}:{BAR}:black:fill"
    if "--no-subs" not in sys.argv:
        n = 0
        for s in film["shots"]:
            for c in s["captions"]:
                words, rows = c["text"].split(), [""]
                for w in words:
                    rows = rows[:-1] + [f"{rows[-1]} {w}".strip()] if len(rows[-1]) + len(w) < 46 else rows + [w]
                n += 1
                open(f"{tmp}/{n}.txt", "w", encoding="utf-8").write("\n".join(rows))
                draw += (f",drawtext=textfile={tmp}/{n}.txt:fontfile={font}:fontsize={27 * Z:.0f}:fontcolor=white:borderw={2 * Z:.0f}:bordercolor=black:line_spacing={6 * Z:.0f}:"
                         f"text_align=C:x=(w-text_w)/2:y={612 * Z:.0f}-text_h:enable='between(n,{at + c['in']},{at + c['out'] - 1})'")
            at += s["frames"]
    chain.append(f"{joined}concat=n={len(film['shots'])}:v=1[all];[all]{draw}[v]")
    cmd += ["-f", "f32le", "-ar", str(SR), "-ac", "2", "-i", f"{tmp}/mix.f32", "-filter_complex", ";".join(chain), "-map", "[v]",
            "-map", f"{len(film['shots'])}:a", "-c:v", "libx264", "-preset", "medium", "-crf", "19", "-pix_fmt", "yuv420p", "-r", str(FPS),
            "-c:a", "aac", "-b:a", "192k", "-movflags", "+faststart", out]
    subprocess.run(cmd, check=True)
print(out)
