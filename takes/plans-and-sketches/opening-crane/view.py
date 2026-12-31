"""Draws view.jpg for the sheet: the city picture and five moments of the crane move from the 3D set (lane.js, job `crane`).

python3 view.py <folder of the 3D frames>     (cd scripts/festival/greybox; node render.cjs crane <folder> 0,36,60,78,96,120,149,172)
"""
import glob, os, sys
from PIL import Image, ImageDraw, ImageFont
here = os.path.dirname(os.path.abspath(__file__)); root = os.path.join(here, "../../..")
w, h = 640, 360
cells = [(1280, 0), (1280, 360), (0, 720), (640, 720), (1280, 720)]  # the city takes the other four of the nine
city = Image.open(os.path.join(root, "public/film/img/sets/backstreet-kanda-night/city.jpg")).convert("RGB").resize((2 * w, 2 * h), Image.LANCZOS)
frames = [f for f in sorted(glob.glob(os.path.join(sys.argv[1], "f*.png"))) if int(f[-8:-4]) in (0, 60, 96, 120, 172)]
out = Image.new("RGB", (3 * w, 3 * h)); out.paste(city, (0, 0))
for f, at in zip(frames, cells):
    out.paste(Image.open(f).convert("RGB").resize((w, h), Image.LANCZOS), at)
d = ImageDraw.Draw(out, "RGBA"); font = ImageFont.load_default(26)
for x, y, ww, hh, text in [(0, 0, 2 * w, 2 * h, "Shot 1: where it starts")] + [(x, y, w, h, "Shot 2, at %.1f s" % (5.6 + int(f[-8:-4]) / 24)) for f, (x, y) in zip(frames, cells)]:
    b = round(hh * 88 / 720)  # the film's black bars
    d.rectangle((x, y, x + ww, y + b), fill=(0, 0, 0, 120)); d.rectangle((x, y + hh - b, x + ww, y + hh), fill=(0, 0, 0, 120))
    d.text((x + 12, y + 6), text, fill=(255, 220, 90), font=font)
out.save(os.path.join(here, "view.jpg"), quality=88); print(out.size)
