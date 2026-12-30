#!/usr/bin/env python3
"""Draws the pictures of the whole-scene sheet: python3 views.py <folder with the 3D renders f0010.png .. f0016.png>

Shots 2 to 5, 8 and 9 are frames of the first take and shot 7 is the redo's, because the new take repeats them; shots 1, 6 and
11 are the grey 3D set (scripts/festival/greybox/bar.js, cameras s2-hides-10 to 16); shot 10 is the clip's own picture.
Everything is cropped to the film's wide frame. Nothing here is sent to the model."""
import subprocess, sys
from pathlib import Path
from PIL import Image
HERE = Path(__file__).resolve().parent; TAKE = HERE.parent; ROOT = TAKE.parents[2]; G = Path(sys.argv[1])
W, H = 1280, 544
def take(name, s):
    raw = subprocess.run(["ffmpeg", "-nostdin", "-v", "error", "-ss", str(s), "-i", str(TAKE / name), "-frames:v", "1", "-vf", "scale=1280:720:flags=lanczos", "-f", "rawvideo", "-pix_fmt", "rgb24", "-"], capture_output=True, check=True).stdout
    return Image.frombytes("RGB", (1280, 720), raw).crop((0, 88, 1280, 632))
def grey(n): return Image.open(G / f"f{n:04d}.png").convert("RGB").crop((0, 88, 1280, 632))
def beside(*ims):
    out = Image.new("RGB", (W, H)); w = (W - 8 * (len(ims) - 1)) // len(ims)
    for i, im in enumerate(ims):
        x = max(0, (im.width - w) // 2) if im.width > w else 0
        out.paste(im.crop((x, 0, x + w, H)), (i * (w + 8), 0))
    return out
def whole(*ims):                                       # whole frames side by side, for the grey views where people stand far apart
    out = Image.new("RGB", (W, H)); w = (W - 8 * (len(ims) - 1)) // len(ims); h = round(w * H / W)
    for i, im in enumerate(ims): out.paste(im.resize((w, h), Image.LANCZOS), (i * (w + 8), (H - h) // 2))
    return out
clip = Image.open(ROOT / "public/film/img/props/red-bird-clip.jpg").convert("RGB"); k = W / clip.width
clip = clip.resize((W, round(clip.height * k))); clip = clip.crop((0, (clip.height - H) // 2, W, (clip.height - H) // 2 + H))
A, B = "bar-480p.mp4", "redo-480p.mp4"
views = {1: whole(grey(10), grey(11)), 2: take(A, 1.1), 3: take(A, 2.4), 4: take(A, 4.4), 5: take(A, 7.9), 6: whole(grey(12), grey(13)),
         7: beside(take(B, 4.3), take(B, 6.6)), 8: beside(take(A, 12.6), take(A, 15.2)), 9: take(A, 18.4), 10: clip, 11: whole(grey(14), grey(16))}
for n, im in views.items(): im.save(HERE / f"view-{n:02d}.jpg", quality=84, optimize=True)
print("drawn", len(views))
