#!/usr/bin/env python3
"""Draws the bar sheet's pictures, views-*.jpg, from the 3D bar: python3 sheet-views.py <folder with f0001.png ... f0007.png>
The seven renders: cd scripts/festival/greybox && node render.cjs shots <folder> 1-7 'bar.html?w=1280&h=720'"""
import sys
from pathlib import Path
from PIL import Image, ImageDraw, ImageFont
src, here = Path(sys.argv[1]), Path(__file__).resolve().parent
font = ImageFont.truetype("/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf", 54)
for name, shots in {"views-1-2": (1, 2), "view-3": (3,), "views-4-5": (4, 5), "view-6": (6,), "view-7": (7,)}.items():
    page = Image.new("RGB", (1600, 900), (16, 16, 18)); n = len(shots); w = 1600 // n - (8 if n > 1 else 0); h = w * 9 // 16
    for i, s in enumerate(shots):
        x, y = i * (w + 16), (900 - h) // 2
        page.paste(Image.open(src / f"f{s:04d}.png").convert("RGB").resize((w, h)), (x, y))
        d = ImageDraw.Draw(page); d.rectangle((x, y, x + 74, y + 74), fill=(16, 16, 18)); d.text((x + 37, y + 37), str(s), font=font, fill="white", anchor="mm")
    page.save(here / f"{name}.jpg", quality=88)
