"""Put a folder of pictures on one sheet with labels. python sheet.py <folder> <views.json> <out.jpg> [columns]"""
import sys, json, glob
from PIL import Image, ImageDraw
f = sorted(glob.glob(sys.argv[1] + '/*.jpg')); v = json.load(open(sys.argv[2])); C = int(sys.argv[4]) if len(sys.argv) > 4 else 3; ims = [Image.open(x) for x in f]; w, h = ims[0].size; s = Image.new('RGB', (C * w, -(-len(ims) // C) * h)); d = ImageDraw.Draw(s)
for i, im in enumerate(ims[:len(v)]): s.paste(im, (i % C * w, i // C * h)); d.text((i % C * w + 6, i // C * h + 4), v[i]['label'], fill='yellow')
s.save(sys.argv[3], quality=88); print(s.size)
