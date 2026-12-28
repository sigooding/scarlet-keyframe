#!/usr/bin/env python3
"""Draws the two pictures on the drive's shot sheet, three shots in each, out of the pictures the take gets.
   They only show the framing: <venv with cv2>/bin/python -I sheet-views.py <repository> <out folder>"""
import sys, numpy as np, cv2
R, OUT = sys.argv[1:3]; I = R + '/public/film/img/'; rd = lambda p: cv2.imread(I + p).astype(np.float32) / 255
ahead, cab, jack, rec = (rd(p) for p in ('sets/truck-cab-night/ahead-road.jpg', 'sets/truck-cab-night/cab-road.jpg', 'cast/nw_jack/coat-head-cut.jpg', 'props/receipts-soaked.jpg'))
def fit(a, w, h):
    k = max(w / a.shape[1], h / a.shape[0]); a = cv2.resize(a, None, fx=k, fy=k, interpolation=cv2.INTER_AREA if k < 1 else cv2.INTER_CUBIC); y, x = (a.shape[0] - h) // 2, (a.shape[1] - w) // 2; return a[y:y + h, x:x + w]
small = cv2.resize(jack, None, fx=.5, fy=.5, interpolation=cv2.INTER_AREA); u8 = (small * 255).astype(np.uint8); m = np.zeros((u8.shape[0] + 2, u8.shape[1] + 2), np.uint8); b = cv2.GaussianBlur(u8, (0, 0), 2)
for x in (4, u8.shape[1] - 5): cv2.floodFill(b, m, (x, 4), 0, (3, 3, 3), (3, 3, 3), 4 | cv2.FLOODFILL_MASK_ONLY | (255 << 8))
him = cv2.GaussianBlur(1 - (m[1:-1, 1:-1] > 0).astype(np.float32), (0, 0), 1.6)[..., None]
back = cv2.GaussianBlur(fit(cab[60:760, 60:860], small.shape[1], small.shape[0]), (0, 0), 6) * .8
h, w = small.shape[:2]; yy, xx = np.mgrid[0:h, 0:w].astype(np.float32); light = .42 * np.exp(-((xx - w * .47) / (w * .26)) ** 2) + .10
night = small ** 1.15 * light[..., None] * np.float32([1.12, 1.0, .90]); face = night * him + back * (1 - him)
def crop(cx, cy, wd): hd = wd * 9 / 16; return face[int(cy - hd / 2):int(cy + hd / 2), int(cx - wd / 2):int(cx + wd / 2)]
views = [ahead, crop(690, 385, 1340), ahead[190:760, 1310:2323], cab, rec[60:544, 0:860], crop(690, 262, 900)]
def label(a, n): a = (a * 255).astype(np.uint8); cv2.rectangle(a, (0, 0), (54, 54), (0, 0, 0), -1); cv2.putText(a, str(n), (14, 41), cv2.FONT_HERSHEY_SIMPLEX, 1.25, (90, 217, 255), 3, cv2.LINE_AA); return a.astype(np.float32) / 255
for name, ks in (('views-1-to-3', (0, 1, 2)), ('views-4-to-6', (3, 4, 5))):
    W, H, g = 1920, 1080, 8; s = np.zeros((H, W, 3), np.float32); bw, sw = 1100, W - 1100 - g; sh = (H - g) // 2
    big = fit(views[ks[0]], bw, 619); y0 = (H - 619) // 2; s[y0:y0 + 619, :bw] = label(np.clip(big * 1.35, 0, 1), ks[0] + 1)
    for j, k in enumerate(ks[1:]): v = fit(views[k], sw, 456); y = (H - g) // 2 * j + g * j + (sh - 456) // 2; s[y:y + 456, bw + g:bw + g + sw] = label(np.clip(v * 1.35, 0, 1), k + 1)
    cv2.imwrite(f'{OUT}/{name}.jpg', (s * 255).astype(np.uint8), [cv2.IMWRITE_JPEG_QUALITY, 90])
