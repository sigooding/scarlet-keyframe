#!/usr/bin/env python3
"""The photo frame at home, emptied by hand in ten stills (28 Dec 2026, no credits). Vera takes the family photo out
of it in scene 10 and carries it with her (props/vera-family-photo-print.jpg), so from then on the frame holds only its
plain backing card. The last two jobs are the empty flat itself, the pictures its takes are made from.
The user: "veras family photo after taking out its frame needs to stay consistant".

    python3 empty-frame.py [<folder>]     default: public/film/img/festival/

Each still gives the four corners of the picture inside the frame. They are filled with a card in the still's own light
(a share of the photo's own whites), shaded towards the lip of the frame, with as much grain as the wall beside it."""
import sys
from pathlib import Path
import numpy as np
from PIL import Image, ImageDraw
from scipy.ndimage import gaussian_filter

ROOT = Path(__file__).resolve().parents[3]
IMG, REC = ROOT / "public/film/img", ROOT / "src/assets/recreated-uncut"
OUT = Path(sys.argv[1]) if sys.argv[1:] else IMG / "festival"

# file, folder and name in festival/, corners (top left, top right, bottom right, bottom left), the card's colour as a
# share of the photo's whites, its light at the left, the right, the top and the bottom, edge softness in pixels, a
# bare 20 x 20 piece of the still to take the grain from, how much of the light on the glass to keep
JOBS = [
    (IMG / "s65/489-out-of-practice.jpg", "s65/489-out-of-practice", [(-70, 421), (25.5, 421), (34.5, 539.5), (-70, 539.5)], (.80, .78, .72), (1.0, .92, 1.06, .92), 1.1, (90, 440), 0),
    (IMG / "s65/490-the-old-steel-lighter.jpg", "s65/490-the-old-steel-lighter", [(-190, 447), (53, 322), (122, 577.5), (-121, 703)], (.78, .74, .66), (1.05, .86, 1.12, .9), .9, (330, 300), 0),
    (IMG / "festival/s65/277-borrowing-it-lipstick.jpg", "s65/277-borrowing-it-lipstick", [(129, 264.5), (233.6, 275), (259.7, 385.4), (153.9, 378.9)], (.78, .74, .66), (1.05, .9, .96, 1.04), 1.1, (1800, 1010), 0),
    (IMG / "s78/1309-vera-opens-door-dawn.jpg", "s78/1309-vera-opens-door-dawn", [(466.4, 416), (547.8, 422.4), (586.4, 524.6), (508, 524.6)], (.62, .64, .66), (1.0, .8, .94, 1.04), .9, (600, 420), .55),
    (IMG / "s78/90-daniel-voss.jpg", "s78/90-daniel-voss", [(412.4, 269.4), (463.8, 272.4), (487.6, 346.2), (434.8, 343.2)], (.62, .64, .66), (1.0, .8, .94, 1.04), .9, (500, 240), .55),
    (IMG / "s79/91-grey-light.jpg", "s79/91-grey-light", [(169.8, 527), (244.6, 523.7), (265.4, 592.4), (188, 598.6)], (.66, .64, .58), (.92, 1.0, .94, 1.04), .9, (262, 500), 0),
    (REC / "1316-vera-reads-letter.jpg", "s79/1316-vera-reads-letter", [(129.9, 337.9), (201.5, 337.9), (216.7, 399.1), (143, 399.9)], (.66, .64, .58), (.92, 1.0, .94, 1.04), .9, (218, 325), 0),
    (IMG / "s79/506-faster.jpg", "s79/506-faster", [(170, 422.5), (243.9, 423.3), (263.2, 495.8), (187.4, 498.9)], (.66, .64, .58), (.92, 1.0, .94, 1.04), 1.5, (262, 400), 0),
    (REC / "1332-reading-notebook.jpg", "s79/1332-reading-notebook", [(110.2, 221.4), (157.9, 219.7), (170.6, 268.2), (121.5, 270.6)], (.66, .64, .58), (.92, 1.0, .94, 1.04), .9, (160, 195), 0),
    (IMG / "s79/93-against-her-chest.jpg", "s79/93-against-her-chest", [(164.6, 528.3), (242.3, 523.4), (262.5, 592), (181.8, 598)], (.66, .64, .58), (.92, 1.0, .94, 1.04), .9, (252, 500), 0),
    # the empty flat by day, for the takes after scene 10
    (IMG / "sets/vera-apartment-day/wide.jpg", "../sets/vera-apartment-day/wide", [(258.6, 777), (369, 773), (391, 868.8), (285.5, 880.6)], (.66, .64, .58), (.94, 1.0, .94, 1.04), 1.2, (300, 735), 0),
    (IMG / "sets/vera-apartment-day/reverse.jpg", "../sets/vera-apartment-day/reverse", [(331.8, 738.4), (415.5, 734), (440, 815.4), (355.6, 823.2)], (.66, .64, .58), (.94, 1.0, .94, 1.04), 1, (350, 690), 0),
]

def unit(corners):  # the homography that takes the four corners to the unit square
    A, b = [], []
    for (x, y), (u, v) in zip(corners, [(0, 0), (1, 0), (1, 1), (0, 1)]):
        A += [[x, y, 1, 0, 0, 0, -u * x, -u * y], [0, 0, 0, x, y, 1, -v * x, -v * y]]; b += [u, v]
    return np.append(np.linalg.solve(np.array(A, float), np.array(b, float)), 1).reshape(3, 3)

for src, name, quad, share, (left, right, top, bottom), soft, wall, glass in JOBS:
    im = Image.open(src).convert("RGB"); a = np.asarray(im).astype(float); H, W = a.shape[:2]
    m = 24
    x0, y0 = max(0, int(min(p[0] for p in quad)) - m), max(0, int(min(p[1] for p in quad)) - m)
    x1, y1 = min(W, int(max(p[0] for p in quad)) + m), min(H, int(max(p[1] for p in quad)) + m)
    h, w = y1 - y0, x1 - x0
    big = Image.new("L", (w * 8, h * 8)); ImageDraw.Draw(big).polygon([((x - x0) * 8, (y - y0) * 8) for x, y in quad], fill=255)
    hard = np.asarray(big.resize((w, h), Image.BOX)).astype(float) / 255
    # soften as the still does, without letting go of the picture's own edge
    pad = 12; mask = gaussian_filter(np.pad(hard, pad, mode="edge"), soft)[pad:-pad, pad:-pad]
    part = a[y0:y1, x0:x1]
    yy, xx = np.mgrid[y0:y1, x0:x1] + .5
    P = unit(quad); q = P @ np.stack([xx.ravel(), yy.ravel(), np.ones(xx.size)])
    u, v = (q[0] / q[2]).reshape(h, w).clip(0, 1), (q[1] / q[2]).reshape(h, w).clip(0, 1)
    inside = part[hard > .99]; lum = inside.mean(1); white = inside[lum > np.percentile(lum, 90)].mean(0)
    shade = (left + (right - left) * u) * (top + (bottom - top) * v)
    shade *= (1 - .32 * np.exp(-v / .05)) * (1 - .22 * np.exp(-u / .04)) * (1 - .22 * np.exp(-(1 - u) / .04)) * (1 - .1 * np.exp(-(1 - v) / .03))
    card = white * np.array(share) * shade[..., None]
    if glass:  # the door's light lies on the glass: keep it, without the photo behind it
        sheen = np.stack([gaussian_filter(part[..., c] * hard, 9) / np.maximum(gaussian_filter(hard, 9), .05) for c in range(3)], -1)
        card = card * (1 - glass) + sheen * glass * shade[..., None]
    g = a[wall[1]:wall[1] + 20, wall[0]:wall[0] + 20]     # the still's own amount of grain
    g = np.std(g - np.stack([gaussian_filter(g[..., c], 2) for c in range(3)], -1))
    n = gaussian_filter(np.random.default_rng(3).standard_normal((h, w)), .8); card += (n / n.std() * g)[..., None]
    a[y0:y1, x0:x1] = part * (1 - mask[..., None]) + card * mask[..., None]
    out = OUT / f"{name}-empty-frame.jpg"; out.parent.mkdir(parents=True, exist_ok=True)
    Image.fromarray(a.clip(0, 255).round().astype(np.uint8)).save(out, quality=95, subsampling=0)
    print(out.relative_to(OUT), (W, H), "white", white.round(), f"grain {g:.1f}", f"{out.stat().st_size / 1e6:.2f} MB, was {src.stat().st_size / 1e6:.2f}")
