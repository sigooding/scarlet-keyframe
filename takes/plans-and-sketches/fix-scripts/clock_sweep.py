"""A still of a clock becomes a clip: a thin second hand sweeps round (as in bad-guy-hotel-4), with a very slow push in. No credits.

    python3 clock_sweep.py <still> <out.mp4> <frames> <start second> <hub x,y> <vector to 12> <vector to 3> <hub radius> <hand width> <zoom from,to>
"""
import subprocess, sys
import cv2, numpy as np
still, out, frames, sec, hub, v12, v3, hr, hw, zoom = sys.argv[1:]
P = lambda s: np.array([float(v) for v in s.split(",")])
frames, sec, hub, v12, v3, hr, hw, zoom = int(frames), float(sec), P(hub), P(v12), P(v3), float(hr), float(hw), P(zoom)
img = cv2.imread(still).astype(np.float32); H, W = img.shape[:2]
SS = 4; r = int(max(np.hypot(*v12), np.hypot(*v3))) + 20
x0, y0 = int(hub[0]) - r, int(hub[1]) - r; box = 2 * r
yy, xx = np.mgrid[0:box, 0:box]
cap = np.clip(hr + .5 - np.hypot(xx + x0 - hub[0], yy + y0 - hub[1]), 0, 1)[..., None]
ink = np.array([14, 18, 20], np.float32)
def stroke(a, b, w):
    m = np.zeros((box * SS, box * SS), np.uint8); q = lambda p: tuple(int(round(v)) for v in ((p - [x0, y0]) * SS * 16))
    cv2.line(m, q(a), q(b), 255, max(1, int(round(w * SS))), cv2.LINE_AA, 4)
    return cv2.resize(m, (box, box), interpolation=cv2.INTER_AREA).astype(np.float32) / 255
p = subprocess.Popen(["ffmpeg", "-nostdin", "-v", "error", "-y", "-f", "rawvideo", "-pix_fmt", "bgr24", "-s", f"{W}x{H}", "-r", "24", "-i", "-", "-c:v", "libx264",
                      "-preset", "slow", "-crf", "15", "-vf", "scale=out_color_matrix=bt709:out_range=tv", "-pix_fmt", "yuv420p", "-colorspace", "bt709", "-color_primaries", "bt709", "-color_trc", "bt709", "-movflags", "+faststart", out], stdin=subprocess.PIPE)
for i in range(frames):
    t = np.deg2rad((sec + i / 24) * 6); d = np.cos(t) * v12 + np.sin(t) * v3
    m = stroke(hub - d * .2, hub + d * .84, hw)
    sh = cv2.GaussianBlur(np.roll(m, (int(round(hw * 1.2)), int(round(hw * .8))), (0, 1)), (0, 0), hw * .9)[..., None] * .22
    f = img.copy(); c = f[y0:y0 + box, x0:x0 + box] if y0 >= 0 else None
    ys = max(0, -y0); c = f[max(0, y0):y0 + box, x0:x0 + box]
    m, sh, k = m[ys:, :, None] * .94, sh[ys:], cap[ys:]; base = c.copy()
    c[:] = c * (1 - sh); c[:] = c * (1 - m) + ink * m; c[:] = c * (1 - k) + base * k
    z = zoom[0] + (zoom[1] - zoom[0]) * i / (frames - 1); cx, cy = W / 2, H / 2
    M = np.float32([[z, 0, cx - z * cx], [0, z, cy - z * cy]])
    g = cv2.warpAffine(f, M, (W, H), flags=cv2.INTER_LANCZOS4)
    p.stdin.write(np.clip(g + .5, 0, 255).astype(np.uint8).tobytes())
p.stdin.close(); p.wait()
