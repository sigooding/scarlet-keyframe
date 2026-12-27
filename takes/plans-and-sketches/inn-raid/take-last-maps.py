#!/usr/bin/env python3
"""Draws take-1-map.jpg, take-3-map.jpg, take-4-map.jpg and take-5-map.jpg: the inn from above, where each shot's camera stands and who is where.
The cameras come from scripts/festival/greybox/inn-raid.js, the walls from inn-set.js.   python3 take-last-maps.py"""
import json, math, subprocess
from pathlib import Path
from PIL import Image, ImageDraw, ImageFont
HERE = Path(__file__).resolve().parent; ROOT = HERE.parents[2]
SHOTS = json.loads(subprocess.run(["node", "--input-type=module", "-e", f"import {{RAID_SHOTS as s}} from '{ROOT}/scripts/festival/greybox/inn-raid.js'; console.log(JSON.stringify(s.slice(49)))"], capture_output=True, text=True, check=True).stdout)
F = lambda s: ImageFont.truetype("/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf", s)
WALL, WOOD, INK = (214, 205, 180), (122, 88, 58), (238, 236, 228)
MAIN = [(-5.4, -4.8, 5.4, 2.6)]; KIT = (-5.4, .55, .52, 6.6)
G_WALLS = [(-5.4, -1.3, -.9, -1.3), (.4, -1.3, 5.4, -1.3), (-.95, -2.85, -.95, -1.3), (-.95, -1.3, -.95, 1.2), (-.95, 3.8, -.95, 6.6), (.4, -1.3, .4, 6.6), (1.2, -2.75, 5.3, -2.75), (1.2, -3.75, 5.3, -3.75), (-5.4, .55, -.95, .55), (-3, 5.75, -3, 6.6), (-2.25, 5.75, -2.25, 6.6)]
U_WALLS = [(-5.4, -1.6, -.35, -1.6), (.5, -1.6, 5.4, -1.6), (-2.9, -4.8, -2.9, -1.6), (.65, -4.8, .65, -1.6), (-2.87, -.55, -2.87, 2.6)]
MAPS = {
  1: dict(title="THE CAR PARK FROM ABOVE", box=(-13.5, -21, 13, .5), boxes=MAIN, walls=[], labels=[("THE INN", 0, -1.6), ("glass doors", 1.9, -4.1), ("ROAD", 9.5, -19.7), ("Jack's window, upstairs", -1.6, -2.75), ("Jack's cream car", -9.6, -7.0), ("they drive in from here", 9.6, -16.0)],
          cars=[(-7.6, -9.6, (222, 214, 190)), (-2.4, -11.2, (20, 22, 26)), (1.4, -11.6, (20, 22, 26)), (5.2, -11.3, (20, 22, 26))], paths=[((245, 110, 96), [(-2.4, -8.7), (-.8, -6.6), (-.5, -5.2)]), ((245, 110, 96), [(1.4, -9.1), (.5, -6.8), (.3, -5.3)]), ((245, 110, 96), [(-3.8, -10.5), (-6.2, -9.4)])], floor=(74, 78, 82)),
  3: dict(title="UPSTAIRS, AND THE BACK YARD", box=(-9.5, -5.6, 7, 14.4), boxes=MAIN, walls=U_WALLS, labels=[("JACK'S ROOM", -1.1, -3.4), ("STAIRS", 3.9, -3.2), ("paper screens", 1.9, .25), ("BATH", -4.4, .1), ("tub, window", -3.75, 1.9), ("TIN ROOF", -.9, 4.2), ("kitchen under it", -1.2, 5.1), ("shed", -6.2, 6.8), ("gutter", -.9, 7.75), ("MUDDY YARD", -5.5, 12.4)],
          screens=True, roof=True, paths=[((150, 205, 255), [(.1, -1.9), (-.2, -.92), (-3.3, -.7), (-3.5, 1.7), (-3.45, 4.5), (-3.2, 7.4), (-2.5, 7.0)])], floor=(92, 78, 62)),
  4: dict(title="THE KITCHEN FROM ABOVE", box=(-6.2, .2, 1.4, 8.2), boxes=[KIT], walls=G_WALLS, labels=[("CORRIDOR", -.27, 5.0), ("to the lobby", -.27, .75), ("stove", -1.3, 4.6), ("PANTRY", -1.45, 7.0), ("back door", -3.75, 7.35), ("worktop", -4.85, 3.4)], paths=[((150, 205, 255), [(-3.6, 7.6), (-3.55, 6.2), (-2.7, 5.0)])], floor=(70, 80, 84)),
  5: dict(title="THE LOBBY FROM ABOVE", box=(-6.2, -6, 5.6, 1.4), boxes=MAIN, walls=G_WALLS, labels=[("pink phone", -2.75, -5.15), ("key case", -1.6, -5.45), ("glass doors", -.25, -5.15), ("drinks machine", 1.35, -5.45), ("counter", -1.7, -2.65), ("STAIRS", 3.6, -3.25), ("CORRIDOR", -.27, .5), ("light switch", 1.15, -.95), ("television", -1.75, -1.0)], machine=True, paths=[((150, 205, 255), [(-.2, -1.1), (0, -2.0), (.15, -2.7)])], floor=(92, 82, 66)),
}
for take, m in MAPS.items():
    x0, z0, x1, z1 = m["box"]; W = 1300; k = W / (x1 - x0); H = int((z1 - z0) * k) + 90
    im = Image.new("RGB", (W, H), (24, 28, 30)); d = ImageDraw.Draw(im, "RGBA"); P = lambda x, z: ((x - x0) * k, (z - z0) * k + 90)
    if take == 1: d.rectangle([*P(x0, -21), *P(x1, -18.4)], fill=(44, 46, 50)); d.rectangle([*P(x0, -18.4), *P(x1, z1)], fill=(58, 58, 56))
    if take == 3: d.rectangle([*P(x0, 2.6), *P(x1, z1)], fill=(66, 52, 38)); d.rectangle([*P(-6.9, 5.7), *P(-5.5, 8)], fill=(44, 60, 70))
    for b in m["boxes"]: d.rectangle([*P(b[0], b[1]), *P(b[2], b[3])], fill=m["floor"], outline=WALL, width=7)
    if m.get("roof"): d.rectangle([*P(-5.5, 2.6), *P(.7, 7.35)], fill=(88, 104, 112), outline=(150, 166, 172), width=4)
    if take == 5: d.rectangle([*P(-5.4, -1.3), *P(5.4, 1.4)], fill=(58, 52, 44))
    for a, b, c, e in m["walls"]: d.line([P(a, b), P(c, e)], fill=WALL, width=7)
    if m.get("screens"): d.line([P(-2.8, -.3), P(5.4, -.3)], fill=(255, 250, 225), width=8); d.rectangle([*P(-4.55, 1.5), *P(-2.95, 2.45)], fill=WOOD)
    if take in (4, 5): d.rectangle([*P(-1.62, 3.95), *P(-1, 6.5)], fill=(120, 134, 140)); d.rectangle([*P(-5.3, 1), *P(-4.75, 5.2)], fill=(120, 134, 140))
    if m.get("machine"): d.rectangle([*P(.5, -4.64), *P(1.1, -4.02)], fill=(225, 245, 238)); d.rectangle([*P(-2.3, -3), *P(-1.12, -2.35)], fill=WOOD); d.line([P(-1.2, -4.75), P(.3, -4.75)], fill=(150, 200, 230), width=9); d.rectangle([*P(-2.75, -4.7), *P(-2.45, -4.45)], fill=(236, 130, 155)); d.rectangle([*P(-2.15, -4.7), *P(-1.35, -4.55)], fill=WOOD)
    if take == 5: d.rectangle([*P(-1.62, .55), *P(-1, 1.4)], fill=(58, 52, 44))
    for x, z, c in m.get("cars", []): d.rounded_rectangle([*P(x - .85, z - 2.2), *P(x + .85, z + 2.2)], 14, fill=c, outline=(150, 150, 150), width=2)
    for c, pts in m["paths"]:
        q = [P(*p) for p in pts]; d.line(q, fill=c, width=6, joint="curve"); (ax, ay), (bx, by) = q[-2:]; a = math.atan2(by - ay, bx - ax); d.polygon([(bx + 14 * math.cos(a), by + 14 * math.sin(a))] + [(bx + 17 * math.cos(a + s), by + 17 * math.sin(a + s)) for s in (2.4, -2.4)], fill=c)
    spots = {}
    for s in [s for s in SHOTS if s["id"].startswith(f"take {take} ")]:
        n = s["id"].split()[-1]; x, _, z = s["pos"]; tx, _, tz = s["target"]; a = math.atan2(tz - z, tx - x); cx, cy = P(x, z)
        cx, cy = min(max(cx, 34), W - 34), min(max(cy, 124), H - 34)
        while any(math.hypot(cx - u, cy - v) < 48 for u, v in spots.values()): t = a + (math.pi if take == 4 else 1.57); cx += 50 * math.cos(t); cy += 50 * math.sin(t)
        spots[n] = (cx, cy); half = math.atan(18 / s["mm"]); r = 105
        d.polygon([(cx, cy)] + [(cx + r * math.cos(a + h), cy + r * math.sin(a + h)) for h in (-half, half)], fill=(110, 230, 150, 70))
    for n, (cx, cy) in spots.items(): d.ellipse([cx - 23, cy - 23, cx + 23, cy + 23], fill=(120, 232, 158), outline=(10, 14, 12), width=3); d.text((cx, cy), n, font=F(28), fill=(10, 14, 12), anchor="mm")
    for t, x, z in m["labels"]:
        q = P(x, z); f = F(24 if t.isupper() else 20); b = d.textbbox(q, t, font=f, anchor="mm"); d.rectangle([b[0] - 5, b[1] - 3, b[2] + 5, b[3] + 3], fill=(10, 12, 12, 150)); d.text(q, t, font=f, fill=INK, anchor="mm")
    d.rectangle([0, 0, W, 80], fill=(24, 28, 30)); d.text((20, 26), m["title"], font=F(32), fill=(255, 205, 110), anchor="lm"); d.text((20, 60), "green number: the camera of that shot    " + ("blue line: Jack's way" if take != 1 else "red: the three masked men"), font=F(19), fill=INK, anchor="lm")
    im.save(HERE / f"take-{take}-map.jpg", quality=88); print(take, im.size)
