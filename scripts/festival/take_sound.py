#!/usr/bin/env python3
"""Split a take's own sound into a bed (rain, steps, blows) and its spoken lines, so the film can play the take's sound
with the song over the top (the user, 21 Dec 2026, on Vera's run: "keep the sounds in the video as they are realistic and
then just have music over top"; 22 Dec 2026, on the meeting's take M2: "own sound is good").

    python3 -I scripts/festival/take_sound.py <take.mp4> <bed.mp3> [--line A-B[=<line.mp3>]] ... [--quiet A-B] ...

- <bed.mp3> is the whole take's sound with each --line taken out and filled with the take's own quiet rain, so it runs
  without a gap. It goes in `sfx` (src/data/festival-cut.json), anchored to the take's first shot.
- --line A-B=<line.mp3>: a spoken line, A to B seconds on the take's clock, breath included. It is written to <line.mp3>
  with short fades and goes in the film's own voice clip for that line (`clipPatches`: src, durationMs, offsetMs, gain),
  so its subtitle stays, the song still dips under it, and the lip-sync test still watches it. Without =<line.mp3> the
  line is only taken out of the bed (the film keeps its own recording of it).
- --quiet A-B: stretches with no voice and no knock in them, to fill from. The nearest one is used for each line, looped
  if it is short, at the level of the sound either side of the line.

One take, one level: the voice lane plays at 0.95 and the effects lane at 0.85 (src/core/offlineAudioMix.ts), so a line at
gain g matches a bed at gain g * 0.95 / 0.85. A line's gain is multiplied by voiceGainDb for the voice file it replaces.
Prints each line's loudness (the film's dialogue sits at `dialogueLufs`, -19) and the bed's level under it."""
import subprocess
import sys

import numpy as np

SR, FADE = 48000, 0.08


def ranges(flag):
    out = []
    for i, a in enumerate(sys.argv):
        if a == flag:
            span, _, name = sys.argv[i + 1].partition("=")
            a0, b0 = (float(x) for x in span.split("-"))
            out.append((a0, b0, name))
    return out


def decode(path):
    raw = subprocess.run(["ffmpeg", "-v", "error", "-i", path, "-vn", "-ac", "2", "-ar", str(SR), "-f", "f32le", "-"], capture_output=True, check=True).stdout
    return np.frombuffer(raw, np.float32).astype(np.float64).reshape(-1, 2)


def encode(x, path):
    pcm = np.clip(x, -1, 1).astype(np.float32).tobytes()
    subprocess.run(["ffmpeg", "-v", "error", "-y", "-f", "f32le", "-ac", "2", "-ar", str(SR), "-i", "-", "-c:a", "libmp3lame", "-b:a", "192k", path], input=pcm, check=True)


def lufs(path):
    err = subprocess.run(["ffmpeg", "-hide_banner", "-nostats", "-i", path, "-af", "ebur128=framelog=quiet", "-f", "null", "-"], capture_output=True, text=True).stderr
    return [line.split()[1] for line in err.splitlines() if line.strip().startswith("I:")][-1]


def db(x):
    return 20 * np.log10(np.sqrt((x ** 2).mean()) + 1e-9)


def ramp(n):  # equal power: the bed and its filling are different stretches of rain
    return np.sin(np.linspace(0, np.pi / 2, n))[:, None]


def main():
    take, bed_out = sys.argv[1:3]
    lines, quiet = ranges("--line"), ranges("--quiet")
    if lines and not quiet:
        sys.exit("--line needs at least one --quiet A-B to fill from")
    x = decode(take)
    bed, f = x.copy(), int(FADE * SR)
    for a, b, name in lines:
        i, j = int(a * SR), int(b * SR)
        near = min(quiet, key=lambda q: max(q[0] - b, a - q[1], 0))
        src = x[int(near[0] * SR):int(near[1] * SR)]
        need = j - i
        fill = src[:need].copy()
        while len(fill) < need:  # loop a short stretch, faded over itself
            more = src[:min(len(src), need - len(fill) + f)].copy()
            more[:f] *= ramp(f)
            fill[-f:] = fill[-f:] * ramp(f)[::-1] + more[:f]
            fill = np.vstack([fill, more[f:]])
        side = int(0.25 * SR)
        want = np.mean([db(x[max(0, i - side):i]), db(x[j:j + side])]) if i > side and j + side < len(x) else db(src)
        fill *= 10 ** (np.clip(want - db(src), -6, 6) / 20)
        part = fill[:need]
        part[:f] = part[:f] * ramp(f) + bed[i:i + f] * ramp(f)[::-1]
        part[-f:] = part[-f:] * ramp(f)[::-1] + bed[j - f:j] * ramp(f)
        bed[i:j] = part
        if name:
            line = x[i:j].copy()
            line[:f] *= ramp(f)
            line[-f:] *= ramp(f)[::-1]
            encode(line, name)
            print(f"line {a:.2f}-{b:.2f} s ({round((j - i) / SR * 1000)} ms) {lufs(name)} LUFS -> {name}; bed under it {db(bed[i:j]):.1f} dB")
        else:
            print(f"line {a:.2f}-{b:.2f} s taken out; bed there {db(bed[i:j]):.1f} dB")
    encode(bed, bed_out)
    print(f"bed {len(bed) / SR:.3f} s {lufs(bed_out)} LUFS -> {bed_out}")


main()
