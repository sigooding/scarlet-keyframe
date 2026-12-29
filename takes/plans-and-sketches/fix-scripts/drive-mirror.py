#!/usr/bin/env python3
"""The truck's mirror shows the road the right way round (the drive away, take's shot 3, frames 102 to 127). No credits.

  python -I drive-mirror.py <raw take.mp4> <out.mp4> [--look sheet.jpg]

Jack keeps left, so in his mirror the yellow centre line must run down to the RIGHT of where the road vanishes, with
the white edge line near him on the left. The take drew it the other way round. Only the picture inside the glass is
turned: mirrored, a little larger (so that it fills the glass to its rim), and level with the mirror itself. The rim,
the ceiling and the headlights outside stay as they are. The mirror trembles, so its place is found again in each frame.
"""
import subprocess, sys
import cv2, numpy as np

W, H, FPS = 1280, 720, 24
FIRST, LAST = 102, 127
CENTRE, TILT, SCALE = (661, 337), 1.2, 1.08


def soft(im):
    return cv2.GaussianBlur(np.log1p(cv2.cvtColor(im, cv2.COLOR_BGR2GRAY).astype(np.float32)), (0, 0), 2)


def ring():
    """where the rim is: used to follow the mirror, not what is in it"""
    m = np.zeros((H, W), np.uint8)
    cv2.rectangle(m, (95, 180), (1215, 490), 255, -1)
    cv2.rectangle(m, (215, 232), (1100, 428), 0, -1)
    return m


def rim(mean):
    """the inner edge of the black rim, from the middle outwards, all the way round"""
    g = cv2.GaussianBlur(cv2.cvtColor(mean.astype(np.float32), cv2.COLOR_BGR2GRAY), (0, 0), 1)
    guess = np.array([(150, 262), (175, 226), (300, 214), (500, 211), (650, 212), (800, 217), (1000, 229), (1100, 237), (1145, 254),
                      (1170, 290), (1178, 340), (1178, 400), (1162, 436), (1100, 457), (1000, 462), (800, 462), (500, 456), (300, 445),
                      (200, 440), (165, 428), (146, 400), (141, 350), (143, 300)], np.float32)
    c = np.array(CENTRE, np.float32)
    # walk along the guess and move each point to where the light falls half way to the rim's black
    pts = []
    for i in range(len(guess)):
        a, b = guess[i], guess[(i + 1) % len(guess)]
        for t in np.linspace(0, 1, max(2, int(np.linalg.norm(b - a) / 12)), endpoint=False):
            pts.append(a + (b - a) * t)
    pts = np.array(pts, np.float32)
    off = []
    for p in pts:
        n = p - c; n = n / np.array([520, 125]); n /= np.linalg.norm(n)          # outwards, for a wide flat shape
        d = np.arange(-14, 15)
        v = cv2.remap(g, (p[0] + n[0] * d)[None].astype(np.float32), (p[1] + n[1] * d)[None].astype(np.float32), cv2.INTER_LINEAR)[0]
        k = int(np.argmin(v[8:])) + 8
        inside = np.median(v[:6]); dark = v[k]
        hit = [j for j in range(k) if v[j] <= dark + .5 * (inside - dark)]
        off.append(d[hit[0]] if inside > dark + 3 and hit else np.nan)
    off = np.array(off, np.float32)
    n = len(off); full = np.array([np.nanmedian([off[(i + k) % n] for k in range(-6, 7)]) for i in range(n)])
    out = []
    for p, o in zip(pts, full):
        m = p - c; m = m / np.array([520, 125]); m /= np.linalg.norm(m)
        out.append(p + m * (0 if np.isnan(o) else o))
    return np.array(out, np.float32)


def main():
    raw, out = sys.argv[1:3]
    look = sys.argv[sys.argv.index('--look') + 1] if '--look' in sys.argv else None
    cap = cv2.VideoCapture(raw); frames = []
    while True:
        ok, im = cap.read()
        if not ok:
            break
        frames.append(im)
    shot = frames[FIRST:LAST + 1]
    base, mask = soft(shot[0]), ring()
    moves, last = [], np.eye(2, 3, dtype=np.float32)
    for im in shot:
        _, last = cv2.findTransformECC(base, soft(im), last.copy(), cv2.MOTION_EUCLIDEAN,
                                       (cv2.TERM_CRITERIA_EPS | cv2.TERM_CRITERIA_COUNT, 120, 1e-5), mask, 5)
        moves.append(last.copy())
    still = [cv2.warpAffine(im, m, (W, H), flags=cv2.INTER_LINEAR | cv2.WARP_INVERSE_MAP) for im, m in zip(shot, moves)]
    edge = rim(np.mean(still, axis=0))
    big = np.zeros((H * 2, W * 2), np.uint8)
    cv2.fillPoly(big, [(edge * 2).round().astype(np.int32)], 255)
    glass = cv2.GaussianBlur(cv2.resize(big, (W, H), interpolation=cv2.INTER_AREA).astype(np.float32) / 255, (0, 0), 2.2)
    # output -> input inside the glass, in the first frame's place: undo the size, undo the tilt, mirror
    a = np.radians(TILT); cx, cy = CENTRE
    turn = np.array([[-np.cos(a), -np.sin(a)], [-np.sin(a), np.cos(a)]]) / SCALE
    flip = np.eye(3); flip[:2, :2] = turn; flip[:2, 2] = np.array([cx, cy]) - turn @ np.array([cx, cy])
    for i, (im, m) in enumerate(zip(shot, moves)):
        t = np.vstack([m, [0, 0, 1]])                                           # first frame -> this frame
        back = np.linalg.inv(t)
        src = (t @ flip @ back)[:2]
        turned = cv2.warpAffine(im, src, (W, H), flags=cv2.INTER_CUBIC | cv2.WARP_INVERSE_MAP, borderMode=cv2.BORDER_REFLECT)
        g = cv2.warpAffine(glass, back[:2], (W, H), flags=cv2.INTER_LINEAR | cv2.WARP_INVERSE_MAP)[..., None]
        frames[FIRST + i] = np.clip(im * (1 - g) + turned * g, 0, 255).round().astype(np.uint8)
    print('mirror moves', np.round([m[:, 2] for m in moves][::5], 1).tolist())
    if look:
        rows = []
        for k in (0, 6, 12, 18, 25):
            pair = [shot[k][170:500], frames[FIRST + k][170:500]]
            rows.append(np.hstack([np.clip(p * 2.0, 0, 255).astype(np.uint8)[:, 60:1260] for p in pair]))
        cv2.imwrite(look, cv2.resize(np.vstack(rows), None, fx=.78, fy=.78, interpolation=cv2.INTER_AREA))
        if out == '-':
            return
    enc = subprocess.Popen(['ffmpeg', '-nostdin', '-v', 'error', '-y', '-f', 'rawvideo', '-pix_fmt', 'bgr24', '-s', f'{W}x{H}', '-r', str(FPS),
                            '-i', '-', '-i', raw, '-map', '0:v', '-map', '1:a?', '-c:a', 'copy', '-c:v', 'libx264', '-crf', '12',
                            '-preset', 'medium', '-pix_fmt', 'yuv420p', '-movflags', '+faststart', out], stdin=subprocess.PIPE)
    for im in frames:
        enc.stdin.write(im.tobytes())
    enc.stdin.close(); enc.wait()
    print(len(frames), 'frames')


if __name__ == '__main__':
    main()
