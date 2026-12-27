# Draws take-6-map.jpg: the inn's yard from above for the yard take (27 Dec 2026), from the numbers of the 3D set.
# Metres as in scripts/festival/greybox/inn-set.js (x = east, z = south; north is up on the map). The five cameras are
# boards 44-48 of inn-raid.js. Run from the repository's root: python3 takes/plans-and-sketches/inn-raid/take-6-map.py <out.jpg>
import json, math, subprocess, sys
from PIL import Image, ImageDraw, ImageFont
OUT = sys.argv[1]
cams = json.loads(subprocess.run(['node', '--no-warnings', '--input-type=module', '-e',
  "import {RAID_SHOTS} from './scripts/festival/greybox/inn-raid.js'; console.log(JSON.stringify(RAID_SHOTS.slice(44, 49)))"], capture_output=True, text=True, check=True).stdout)
X0, X1, Z0, Z1, S = -11.5, 25.5, -11, 21, 84
im = Image.new('RGB', (int((X1 - X0) * S), int((Z1 - Z0) * S)), (23, 32, 27)); d = ImageDraw.Draw(im, 'RGBA')
P = lambda x, z: ((x - X0) * S, (z - Z0) * S)
F = lambda n, b=True: ImageFont.truetype(f"/usr/share/fonts/truetype/dejavu/DejaVuSans{'-Bold' if b else ''}.ttf", n)
rect = lambda a, b, c, e, col, **k: d.rectangle([P(a, b), P(c, e)], fill=col, **k)
def text(x, z, s, n=46, col=(236, 232, 222), anchor='mm', bg=True):
    p = P(x, z); f = F(n)
    if bg:
        bb = d.multiline_textbbox(p, s, font=f, anchor=anchor, align='center'); d.rounded_rectangle([bb[0] - 10, bb[1] - 7, bb[2] + 10, bb[3] + 9], 8, fill=(14, 17, 19, 205))
    d.multiline_text(p, s, font=f, fill=col, anchor=anchor, align='center')
def path(pts, col, w=13, dash=34, gap=22):
    q = [P(*a) for a in pts]; seg = []
    for a, b in zip(q, q[1:]):
        L = math.hypot(b[0] - a[0], b[1] - a[1]); n = max(1, int(L / 6)); seg += [(a[0] + (b[0] - a[0]) * i / n, a[1] + (b[1] - a[1]) * i / n) for i in range(n)]
    seg.append(q[-1]); t = 0
    for a, b in zip(seg, seg[1:]):
        L = math.hypot(b[0] - a[0], b[1] - a[1])
        if t % (dash + gap) < dash: d.line([a, b], fill=col, width=w)
        t += L
    a, b = seg[-6], seg[-1]; g = math.atan2(b[1] - a[1], b[0] - a[0])
    d.polygon([(b[0] + 40 * math.cos(g), b[1] + 40 * math.sin(g))] + [(b[0] + 27 * math.cos(g + s), b[1] + 27 * math.sin(g + s)) for s in (2.0, -2.0)], fill=col)

# ground, building, yard
rect(-11.5, -11, 13, -4.8, (58, 61, 63)); rect(-9.4, 2.6, 9, 20, (74, 60, 45)); rect(-9.4, -4.8, -5.4, 5.6, (52, 50, 42)); rect(9, 7.8, 25.5, 11.2, (88, 73, 55))
rect(-5.4, -4.8, 5.4, 2.6, (104, 112, 115), outline=(20, 22, 24), width=6); rect(-5.4, 2.6, 0.5, 6.6, (86, 97, 102), outline=(20, 22, 24), width=6); rect(-6.9, 5.7, -5.5, 8.0, (40, 58, 68), outline=(20, 22, 24), width=5)
rect(-4.6, 6.6, -2.7, 7.6, (122, 94, 60)); rect(-4.0, 6.5, -3.1, 6.75, (8, 9, 10)); rect(-4.2, 2.35, -2.9, 2.8, (255, 214, 110))
fence = (150, 122, 88)
for a, b in [((5.4, 2.6), (9, 2.6)), ((9, 2.6), (9, 7.7)), ((9, 11.3), (9, 20)), ((9, 20), (-9.4, 20)), ((-9.4, 20), (-9.4, 5.6))]: d.line([P(*a), P(*b)], fill=fence, width=11)
d.line([P(9, 7.7), P(9, 9.45)], fill=(240, 214, 160), width=20); d.line([P(9, 9.55), P(9, 11.3)], fill=(240, 214, 160), width=20)
x, y = P(8.5, 12.8); d.ellipse([x - 70, y - 70, x + 70, y + 70], fill=(210, 235, 250, 60)); d.ellipse([x - 22, y - 22, x + 22, y + 22], fill=(240, 250, 255))
for cx, cz in [(1.0, -8.6), (5.0, -8.9), (9.0, -8.7)]: rect(cx - 0.9, cz - 2.0, cx + 0.9, cz + 2.0, (16, 18, 21), outline=(120, 126, 130), width=4)
# the pickup, pointing at the gate
r = math.pi / 2 + 0.37; hx, hz = math.sin(r), math.cos(r); rx, rz = -hz, hx
q = lambda a, b: P(2.8 + hx * a + rx * b, 11.9 + hz * a + rz * b)
d.polygon([q(-2.55, -.93), q(2.55, -.93), q(2.55, .93), q(-2.55, .93)], fill=(28, 38, 48), outline=(190, 205, 215)); d.polygon([q(-.1, -.8), q(1.2, -.8), q(1.2, .8), q(-.1, .8)], fill=(120, 158, 176))
# who goes where
path([(-3.55, 6.9), (-2.3, 9.3), (-0.7, 12.5), (0.3, 14.2), (1.5, 14.35), (3.0, 13.55)], (255, 246, 220, 255))
path([(-7.7, -5.4), (-7.9, 2), (-7.8, 7.5), (-6.9, 8.75), (-5.75, 8.75)], (238, 92, 82, 255))
path([(5.7, 10.75), (8.6, 9.6), (12, 9.45), (24.4, 9.4)], (120, 196, 244, 255))
# cameras: a cone as wide as the lens sees
for i, c in enumerate(cams):
    px, pz = c['pos'][0], c['pos'][2]; g = math.atan2(c['target'][2] - pz, c['target'][0] - px); h = math.atan(18 / c['mm']); L = 3.4 if i < 4 else 2.3; col = (250, 200, 80) if i < 2 else (120, 226, 150)
    d.polygon([P(px, pz)] + [P(px + L * math.cos(g + a), pz + L * math.sin(g + a)) for a in (-h, h)], fill=col + (88,), outline=col + (255,))
for n, (mx, mz) in {'leader': (7.6, 10.6), 'g1': (7.0, 11.45), 'g2': (7.5, 7.75)}.items():
    x, y = P(mx, mz); d.ellipse([x - 27, y - 27, x + 27, y + 27], fill=(238, 92, 82), outline=(20, 10, 10), width=5)
x, y = P(-5.35, 8.7); d.ellipse([x - 27, y - 27, x + 27, y + 27], fill=(238, 92, 82), outline=(20, 10, 10), width=5)
for i, c in enumerate(cams):
    x, y = P(c['pos'][0] + (-0.75, 0.65, 0, 0, 0)[i], c['pos'][2] + (0.1, 0.35, 0, 0, 0)[i]); col = (250, 200, 80) if i < 2 else (120, 226, 150)   # 1 and 2 stand side by side: drawn a little apart
    d.ellipse([x - 44, y - 44, x + 44, y + 44], fill=col, outline=(15, 15, 15), width=6); d.text((x, y), str(i + 1), font=F(58), fill=(12, 12, 12), anchor='mm')
text(0, -1.4, 'THE INN\nall its lights are out', 60, bg=False, col=(18, 22, 24)); text(-2.45, 4.6, 'KITCHEN', 48, bg=False, col=(14, 18, 20)); text(-0.3, 1.75, 'the broken window, upstairs:\nthe only light in the house', 36, col=(255, 222, 140))
text(-8.55, 10.0, 'the third man\ncomes round\nthe shed', 40, (255, 150, 140)); text(-4.6, 11.3, 'Jack runs\nfrom the\nback door', 44, (255, 246, 220)); text(5.0, -5.6, 'their three cars, at the front: never seen here', 40)
text(3.1, 11.75, 'PICKUP', 40, bg=False, col=(240, 244, 248)); text(11.6, 13.4, 'the only lamp', 42, (225, 242, 252)); text(11.2, 6.6, 'FARM GATE', 48, (246, 224, 176)); text(19.6, 8.2, 'he smashes through and is gone', 44, (150, 212, 250), bg=False)
text(4.95, 7.3, 'three men\nstop here', 42, (255, 150, 140)); text(-7.9, 19.0, 'FENCE', 40, bg=False, col=(190, 165, 130)); text(17.8, 16.6, 'dark fields', 50, (120, 150, 132), bg=False)
x, y = P(24.3, -8.9); d.polygon([(x, y - 90), (x - 36, y + 20), (x + 36, y + 20)], fill=(236, 232, 222)); text(24.3, -7.9, 'N', 60, bg=False)
text(18.0, -9.6, 'THE YARD FROM ABOVE', 60, bg=False); text(18.0, -8.2, 'a number is where the camera\nstands for that shot', 40, (200, 196, 186), bg=False)
im.resize((im.width // 2, im.height // 2), Image.LANCZOS).save(OUT, quality=88, optimize=True); print(OUT, im.width // 2, im.height // 2)
