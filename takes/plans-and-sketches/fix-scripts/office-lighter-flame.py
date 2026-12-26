#!/usr/bin/env python3
"""Scene 10, take D (Jack alone with the lighter): the old lighter never lights, but the take flashed a blue flame for
one frame each time the lid shut (frames 10 and 34, counting from 0, and a trace in 9). This paints the flame out with
the clean frames on either side: the room behind from the frame before, the shut lid from the frame after. No credits.

    python office-lighter-flame.py <take D .mp4> <out .mp4> [--view <picture>]
Needs numpy and opencv.
"""
import subprocess, sys
import numpy as np, cv2

W, H = 1280, 720
X, Y = 330, 385                       # the corner every polygon below is counted from
take, out = sys.argv[1:3]
raw = subprocess.run(["ffmpeg", "-nostdin", "-v", "error", "-i", take, "-an", "-pix_fmt", "yuv420p", "-f", "rawvideo", "-"], stdout=subprocess.PIPE, check=True).stdout
n = W * H * 3 // 2; fr = [np.frombuffer(raw, np.uint8, n, k * n).copy() for k in range(len(raw) // n)]
def planes(f): return f[:W * H].reshape(H, W), f[W * H:W * H * 5 // 4].reshape(H // 2, W // 2), f[W * H * 5 // 4:].reshape(H // 2, W // 2)
def full(f):
    y, u, v = planes(f); up = lambda p: cv2.resize(p.astype(np.float32), (W, H), interpolation=cv2.INTER_LINEAR)
    return np.dstack([y.astype(np.float32), up(u), up(v)])
def align(a, b, box, kind):
    """the move that lays frame a over frame b, measured inside box (x0, y0, x1, y1)"""
    m = np.zeros((H, W), np.uint8); m[box[1]:box[3], box[0]:box[2]] = 255
    g = lambda k: cv2.GaussianBlur(planes(fr[k])[0], (0, 0), 1).astype(np.float32)
    cc, M = cv2.findTransformECC(g(b), g(a), np.eye(2, 3, dtype=np.float32), kind, (3, 200, 1e-7), m, 1); print(a, "->", b, "match %.4f" % cc, "shift", M[:, 2].round(2)); return M
def over(a, M): return cv2.warpAffine(full(fr[a]), M, (W, H), flags=cv2.INTER_CUBIC | cv2.WARP_INVERSE_MAP, borderMode=cv2.BORDER_REPLICATE)
def soft(pts, s=1.2):
    m = np.zeros((H, W), np.uint8); cv2.fillPoly(m, [np.round((np.float32(pts) + [X, Y]) * 16).astype(np.int32)], 255, cv2.LINE_AA, 4); return cv2.GaussianBlur(m.astype(np.float32) / 255, (0, 0), s)[..., None]
def put(k, im, a):
    y, u, v = planes(fr[k]); F = full(fr[k]); G = F * (1 - a) + im * a; t = a[..., 0] > .003
    y[t] = np.clip(np.round(G[..., 0][t]), 0, 255); h = lambda q: cv2.resize(q, (W // 2, H // 2), interpolation=cv2.INTER_AREA); th = h(t.astype(np.float32)) > 0
    u[th] = np.clip(np.round(h(G[..., 1])[th]), 0, 255); v[th] = np.clip(np.round(h(G[..., 2])[th]), 0, 255)

room = (340, 300, 520, 398)           # books and telephone above the hand: they move with the camera only
LID = [(26, 65), (50, 46), (63, 57), (63, 66), (56, 70), (45, 76), (34, 79)]
before = {k: over(k - s, align(k - s, k, room, cv2.MOTION_EUCLIDEAN)) for k, s in ((9, 1), (10, 2), (34, 1))}
put(9, before[9], soft([(52, 34), (64, 34), (62, 47), (58, 53), (52, 52)], .9))
put(10, before[10], soft([(42, -4), (77, -4), (74, 28), (67, 38), (64, 49), (61, 48), (55, 51), (46, 40)], .9))
lid = over(35, align(35, 34, (372, 468, 440, 495), cv2.MOTION_TRANSLATION))   # by the hand that holds it
put(34, before[34], soft([(6, -4), (70, -4), (66, 36), (60, 48), (57, 58), (40, 68), (24, 72), (10, 64), (4, 40)], .9))
put(34, lid, soft(LID, .8))
enc = subprocess.Popen(["ffmpeg", "-nostdin", "-v", "error", "-y", "-f", "rawvideo", "-pix_fmt", "yuv420p", "-s", f"{W}x{H}", "-r", "24", "-i", "-", "-i", take, "-map", "0:v", "-map", "1:a?", "-c:a", "copy",
                        "-c:v", "libx264", "-preset", "slow", "-crf", "8", "-pix_fmt", "yuv420p", "-color_primaries", "bt709", "-color_trc", "bt709", "-colorspace", "bt709", out], stdin=subprocess.PIPE)
for f in fr: enc.stdin.write(f.tobytes())
enc.stdin.close(); assert enc.wait() == 0; print(len(fr), "frames")
if "--view" in sys.argv:
    t = []
    for k in (8, 9, 10, 11, 33, 34, 35, 36):
        b = cv2.cvtColor(np.clip(full(fr[k])[Y:Y + 110, X:X + 130], 0, 255).astype(np.uint8), cv2.COLOR_YUV2BGR); t.append(cv2.resize(np.clip(b.astype(np.float32) * 1.33, 0, 255).astype(np.uint8), None, fx=5, fy=5, interpolation=cv2.INTER_CUBIC))
    cv2.imwrite(sys.argv[sys.argv.index("--view") + 1], np.vstack([np.hstack(t[:4]), np.hstack(t[4:])]))
