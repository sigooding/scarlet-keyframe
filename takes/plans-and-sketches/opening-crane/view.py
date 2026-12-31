"""Draws view.jpg for the sheet: the city picture and eight moments of the crane move from the 3D set (lane.js, job `crane`).

python3 view.py <folder of the 3D frames>     (cd scripts/festival/greybox; node render.cjs crane <folder> 0,36,60,78,96,120,149,172)
"""
import glob, os, sys
from PIL import Image, ImageDraw
here = os.path.dirname(os.path.abspath(__file__)); root = os.path.join(here, "../../..")
W, H = 1440, 810; w, h = 480, 270
city = Image.open(os.path.join(root, "public/film/img/sets/backstreet-kanda-night/city.jpg")).convert("RGB").resize((W, H), Image.LANCZOS)
frames = sorted(glob.glob(os.path.join(sys.argv[1], "f*.png")))
frames = [f for f in frames if int(f[-8:-4]) in (0, 60, 96, 120, 149, 172)]
out = Image.new("RGB", (W, H + 2 * h)); out.paste(city, (0, 0))
def bars(d, x, y, ww, hh):
    b = round(hh * 88 / 720); d.rectangle((x, y, x + ww, y + b), fill=(0, 0, 0, 120)); d.rectangle((x, y + hh - b, x + ww, y + hh), fill=(0, 0, 0, 120))
for i, f in enumerate(frames):
    out.paste(Image.open(f).convert("RGB").resize((w, h), Image.LANCZOS), ((i % 3) * w, H + (i // 3) * h))
d = ImageDraw.Draw(out, "RGBA"); bars(d, 0, 0, W, H); d.text((10, 8), "Shot 1, 0 to 5.6 s: where it starts", fill=(255, 255, 0))
for i, f in enumerate(frames):
    x, y = (i % 3) * w, H + (i // 3) * h; bars(d, x, y, w, h); d.text((x + 8, y + 6), "Shot 2, %.1f s" % (5.6 + int(f[-8:-4]) / 24), fill=(255, 255, 0))
out.save(os.path.join(here, "view.jpg"), quality=88); print(out.size)
