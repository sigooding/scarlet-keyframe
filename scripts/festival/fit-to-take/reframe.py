#!/usr/bin/env python3
"""Move the picture up or down inside a take, shot by shot, so that heads and hands sit in the film's wide frame.

    python3 scripts/festival/fit-to-take/reframe.py <take.mp4> <out.mp4> <first frame>-<last frame>:<rows> [...]

The film shows a 16:9 clip through black bars (2.35:1): the top 88 and the bottom 88 of 720 rows are never seen, so a head
that touches the top of the take is cut off in the film. +rows moves the picture down (more of its top shows), -rows moves
it up. Rows are counted on a height of 720, at most 70. The gap is filled by stretching the picture's own last rows, all of
it under the bar, so nothing moves or changes size in the part the film shows. Frames not named stay as they are."""
import subprocess, sys
import numpy as np

src, dst = sys.argv[1:3]
W, H, rate = subprocess.run(["ffprobe", "-v", "error", "-select_streams", "v:0", "-show_entries", "stream=width,height,r_frame_rate", "-of", "csv=p=0", src], capture_output=True, text=True, check=True).stdout.strip().split(",")
W, H = int(W), int(H)
moves = {}
for a in sys.argv[3:]:
    span, by = a.rsplit(":", 1); lo, hi = (int(x) for x in span.split("-")); by = int(by)
    if abs(by) > 70: sys.exit(f"{a}: at most 70 rows, or the gap would show under the bar")
    moves.update({i: by * H // 720 for i in range(lo, hi + 1)})


def rows(by):
    """Which row of the picture each row of the result takes: the picture moved, and its end stretched under the bar (84 of 720)."""
    bar = 84 * H // 720
    if by < 0: return (H - 1) - rows(-by)[::-1]
    y = np.arange(H, dtype=np.float32)
    return np.where(y < bar, y * (bar - by) / bar, y - by)


tables = {by: rows(by) for by in set(moves.values())}
rd = subprocess.Popen(["ffmpeg", "-nostdin", "-v", "error", "-i", src, "-f", "rawvideo", "-pix_fmt", "yuv444p", "-"], stdout=subprocess.PIPE)
wr = subprocess.Popen(["ffmpeg", "-nostdin", "-v", "error", "-y", "-f", "rawvideo", "-pix_fmt", "yuv444p", "-s", f"{W}x{H}", "-r", rate, "-i", "-", "-i", src, "-map", "0:v", "-map", "1:a?", "-c:v", "libx264", "-preset", "medium", "-crf", "12", "-pix_fmt", "yuv420p", "-c:a", "copy", dst], stdin=subprocess.PIPE)
n = 0
while len(buf := rd.stdout.read(W * H * 3)) == W * H * 3:
    if by := moves.get(n):
        f, y = np.frombuffer(buf, np.uint8).reshape(3, H, W), tables[by]
        lo = np.floor(y).astype(int); hi = np.minimum(lo + 1, H - 1); k = (y - lo)[None, :, None]
        buf = np.rint(f[:, lo] * (1 - k) + f[:, hi] * k).astype(np.uint8).tobytes()
    wr.stdin.write(buf); n += 1
wr.stdin.close(); rd.wait()
if wr.wait(): sys.exit("ffmpeg failed")
print(f"{n} frames, {len(moves)} re-framed")
