#!/usr/bin/env python3
"""Labelled sheets for Okada's small bar, drawn from the grey-box renders (bar.js) and their meta JSON.

  node render.cjs stills <R>/stills 0-19 bar.html
  node render.cjs plan   <R>/plan   0    'bar.html?w=1920&h=1080'
  node render.cjs block  <R>/block  0-4  'bar.html?w=1920&h=1080'
  node render.cjs over   <R>/over   0-1  'bar.html?w=1920&h=1080'
  python3 bar-sheets.py <R> <outDir> [--audit <framesDir> <items.json>]

Writes bar-plan.jpg (the floor plan with labels, the ten set cameras, scale, compass and the rules),
bar-views.jpg (the ten set cameras by night and by day), bar-blocking.jpg (the five scenes' moves) and,
with --audit, bar-audit.jpg (the film's bar pictures checked against the plan).
"""
import json, math, os, sys
from PIL import Image, ImageDraw, ImageFont

FONT = '/usr/share/fonts/truetype/dejavu/DejaVuSans.ttf'
BOLD = '/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf'
def font(size, bold=False): return ImageFont.truetype(BOLD if bold else FONT, size)
INK, DIM, GOLD, RED, CYAN = (236, 236, 236), (160, 168, 178), (245, 205, 140), (255, 96, 86), (120, 220, 240)
BG = (14, 15, 18)

def load(path):
    im = Image.open(path).convert('RGB')
    meta = json.load(open(path[:-4] + '.json')) if os.path.exists(path[:-4] + '.json') else None
    return im, meta

def text_box(d, xy, s, f, fill=INK, bg=(0, 0, 0, 170), pad=5, anchor='la'):
    x0, y0, x1, y1 = d.textbbox(xy, s, font=f, anchor=anchor)
    d.rectangle((x0 - pad, y0 - pad, x1 + pad, y1 + pad), fill=bg)
    d.text(xy, s, font=f, fill=fill, anchor=anchor)
    return (x0 - pad, y0 - pad, x1 + pad, y1 + pad)

def wrap(d, s, f, width):
    out, line = [], ''
    for w in s.split(' '):
        t = (line + ' ' + w).strip()
        if d.textlength(t, font=f) <= width: line = t
        else: out.append(line); line = w
    if line: out.append(line)
    return out

def leader(d, frm, to, color=INK, width=2):
    d.line([frm, to], fill=color, width=width)
    d.ellipse((to[0] - 5, to[1] - 5, to[0] + 5, to[1] + 5), fill=color)

def arrow(d, pts, color, width=5, dashed=False):
    for a, b in zip(pts, pts[1:]):
        if dashed:
            L = math.dist(a, b); n = max(1, int(L / 18))
            for i in range(0, n, 2):
                p = (a[0] + (b[0] - a[0]) * i / n, a[1] + (b[1] - a[1]) * i / n)
                q = (a[0] + (b[0] - a[0]) * min(i + 1, n) / n, a[1] + (b[1] - a[1]) * min(i + 1, n) / n)
                d.line([p, q], fill=color, width=width)
        else:
            d.line([a, b], fill=color, width=width, joint='curve')
    (x0, y0), (x1, y1) = pts[-2], pts[-1]
    ang = math.atan2(y1 - y0, x1 - x0); s = 18
    d.polygon([(x1, y1), (x1 - s * math.cos(ang - 0.45), y1 - s * math.sin(ang - 0.45)),
               (x1 - s * math.cos(ang + 0.45), y1 - s * math.sin(ang + 0.45))], fill=color)

# ---------------------------------------------------------------- the plan
# where each label's text goes (frame pixels, 1920x1080 plan render), and how: 'in' = written at the item
# itself; otherwise the text sits at (x, y) with a leader to the item.
PLAN_LABELS = {
    'the lane': ('at', (150, 575), 'THE LANE (rain)'), 'street door': ('lead', (150, 705), None),
    'umbrella stand': ('lead', (300, 800), None),
    'beer fridge': ('in', None, None), 'beer tap': ('lead', (355, 215), 'beer tap'), 'till / register': ('lead', (485, 160), 'till (Showa register)'), 'sink': ('in', None, None), 'cash drawer': ('in', None, None),
    'counter': ('at', (1040, 478), 'COUNTER'), 'serving aisle': ('in', None, "SERVING AISLE (Okada's side)"),
    'customer aisle': ('in', None, 'CUSTOMER AISLE'), 'stool 1': ('in', None, None),
    'stool 6 (the far stool)': ('in', None, "stool 6: the journalist's"),
    'ice bin': ('in', None, None), 'counter flap + gate': ('at', (1330, 506), 'FLAP + GATE'),
    'menu tags': ('lead', (640, 205), 'menu tags (handwritten)'), 'back bar: bottles': ('lead', (830, 160), 'back bar: bottles on three shelves'),
    'radio': ('lead', (1010, 215), None), 'THE GAP': ('gap', (1120, 105), None),
    'TV (high shelf)': ('lead', (1250, 200), 'TV on a high shelf, angled at the stools'),
    'crates': ('lead', (1500, 250), None), 'back doorway (noren)': ('lead', (1480, 795), 'back doorway (indigo noren)'),
    'back room': ('in', None, 'BACK ROOM: crates, stock, sink'), 'back door': ('lead', (1700, 690), 'steel back door'),
    'window table A': ('in', None, 'table'), 'window table B': ('in', None, 'table'),
    'windows (rain)': ('lead', (760, 790), 'WINDOWS: rain on the glass; the side passage beyond'),
    'side passage': ('in', None, 'SIDE PASSAGE (rain)'),
}
CAM_NUDGE = {'V4': (30, -32), 'V7': (-40, -26), 'V5': (-70, 26), 'V6': (-70, -30), 'V1': (-10, 28)}
RULES = [
    ('THE MIRROR LAW', [
        'Looking IN from the street door (north): counter, six red stools and the bottle wall on the LEFT; the rain windows on the RIGHT; the TV high in the far left corner; the noren doorway at the far end of the aisle.',
        'Looking OUT at the street door (south): the sides swap: windows LEFT, counter RIGHT; the beer fridge at the near end of the counter.',
        'Okada works behind the counter (west wall). Customers sit on the six stools facing the bottles, their backs to the windows.']),
    ('THE FAR END (north)', [
        'The counter ends in a lifting flap with a slatted gate under it: the only way behind the counter, next to the back doorway. At night in scene 2 they stand open (Okada has gone to the back).',
        'Behind it, under the counter\'s end: THE GAP between the beer crates and the steel ice bin. Mara hides there (scene 2); Vera crouches there and sees the TV (27a).',
        'The back doorway, hung with an indigo noren, leads to the back room: crates, a steel shelf, a sink, the steel back door.']),
    ('THE NEAR END (south)', [
        'The street door: wooden, glazed top half, a noren outside, the amber sign and a red lantern over it; the lane outside, raining.',
        'An umbrella stand inside the door; the beer tap, compact Showa mechanical till/register, and sink at the near end of the counter; the wooden compartmentalised cash drawer in the middle (with removable coin/note tray, coin saucer, and hidden cassette under-bay for s64/s81).']),
    ('SIZES', ['The bar 3.7 m wide, 8.0 m deep, ceiling 2.55 m. Counter top 1.05 m high; stool seats 0.74 m. The back room 2.5 x 2.6 m.']),
    ('NIGHT AND DAY', [
        'Night (scenes 2, 64): the pendants lit, the bottles glowing, the TV on (off in 64), blue rain light in the windows.',
        'Day (scenes 8, 27a, 81): grey daylight through the east windows; the chairs upside down on the window tables; from scene 8 on, a new mat on the floor by the far end.']),
]

def plan_sheet(R, out):
    im, m = load(os.path.join(R, 'plan', 'f0000.png'))
    d = ImageDraw.Draw(im, 'RGBA')
    A = m['anchors']; S = font(19); SB = font(19, True); Z = font(24, True)
    for name, (mode, at, label) in PLAN_LABELS.items():
        if name not in A: continue
        x, y, _ = A[name]; s = label or name
        big = name in ('counter', 'serving aisle', 'customer aisle', 'back room', 'side passage', 'the lane', 'counter flap + gate')
        if mode == 'gap':
            d.ellipse((x - 34, y - 34, x + 34, y + 34), outline=RED, width=4)
            leader(d, (at[0] + 120, at[1] + 26), (x, y - 34), RED, 3)
            text_box(d, at, 'THE GAP: Mara hides here (scene 2); Vera crouches here (27a)', SB, RED)
        elif mode == 'in':
            text_box(d, (x, y), s, SB if big else S, GOLD if big else INK, anchor='mm', pad=4)
        elif mode == 'at':
            text_box(d, at, s, SB if big else S, GOLD if big else INK, anchor='mm', pad=4)
        elif mode == 'lead':
            leader(d, at, (x, y), (230, 230, 230, 220), 2)
            text_box(d, at, s, S)
    # the mat (scene 8 on): a dashed outline where it lies
    def mx(x): return m['room']['corners'][0][1] + (x + 1.85) * m['pxPerM']
    def mz(z): return m['room']['corners'][0][0] + (-z) * m['pxPerM']
    x0, x1, y0, y1 = mz(-5.55), mz(-7.15), mx(0.2), mx(1.6)
    for i in range(int(x0), int(x1), 16): d.line([(i, y0), (min(i + 8, x1), y0)], fill=GOLD, width=2); d.line([(i, y1), (min(i + 8, x1), y1)], fill=GOLD, width=2)
    for j in range(int(y0), int(y1), 16): d.line([(x0, j), (x0, min(j + 8, y1))], fill=GOLD, width=2); d.line([(x1, j), (x1, min(j + 8, y1))], fill=GOLD, width=2)
    text_box(d, ((x0 + x1) / 2, y1 - 16), 'the mat (scene 8 on)', font(16), GOLD, anchor='mm', pad=3)
    # cameras: a wedge for each, its field of view, and its name
    for c in m['cams']:
        (px, py, _), (tx, ty, _) = c['pos'], c['target']
        if px < 0:                      # V10 stands out in the lane, off the plan: an arrow at the edge
            arrow(d, [(12, py), (70, py)], CYAN, 5)
            text_box(d, (16, py + 16), f"{c['id']}: from across the lane", font(18, True), (10, 30, 36), bg=(120, 220, 240, 235), pad=3)
            continue
        ang = math.atan2(ty - py, tx - px); half = math.atan(18 / c['mm']); L = 92
        d.polygon([(px, py), (px + L * math.cos(ang - half), py + L * math.sin(ang - half)), (px + L * math.cos(ang + half), py + L * math.sin(ang + half))], fill=(120, 220, 240, 70), outline=CYAN)
        d.ellipse((px - 7, py - 7, px + 7, py + 7), fill=CYAN)
        nx, ny = CAM_NUDGE.get(c['id'], (10, -30))
        text_box(d, (px + nx, py + ny), c['id'], font(18, True), (10, 30, 36), bg=(120, 220, 240, 235), pad=3)
    # room size, scale bar, compass
    (ax, ay, _), (bx, by, _), (cx, cy, _), _ = m['room']['corners']
    k = m['pxPerM']
    d.line([(ax, 1005), (cx, 1005)], fill=DIM, width=2); d.line([(ax, 995), (ax, 1015)], fill=DIM, width=2); d.line([(cx, 995), (cx, 1015)], fill=DIM, width=2)
    text_box(d, ((ax + cx) / 2, 1005), '8.0 m, street door to far wall', S, DIM, anchor='mm', bg=BG + (255,))
    d.line([(395, ay), (395, by)], fill=DIM, width=2); d.line([(385, ay), (405, ay)], fill=DIM, width=2); d.line([(385, by), (405, by)], fill=DIM, width=2)
    text_box(d, (395, (ay + by) / 2 - 70), '3.7 m', S, DIM, anchor='mm', bg=BG + (255,))
    x0, y0 = 60, 1040
    for i in range(3):
        d.rectangle((x0 + i * k, y0, x0 + (i + 1) * k, y0 + 10), fill=INK if i % 2 == 0 else (90, 94, 100))
    d.text((x0, y0 - 28), '0', font=S, fill=INK); d.text((x0 + 3 * k - 30, y0 - 28), '3 m', font=S, fill=INK)
    cx0, cy0 = 120, 120
    arrow(d, [(cx0 - 40, cy0), (cx0 + 50, cy0)], GOLD, 5)
    d.text((cx0 + 62, cy0), 'N', font=font(30, True), fill=GOLD, anchor='lm')
    d.text((cx0 - 52, cy0), 'S', font=font(22, True), fill=DIM, anchor='rm')
    d.text((cx0, cy0 - 44), 'W', font=font(22, True), fill=DIM, anchor='mm'); d.text((cx0, cy0 + 44), 'E', font=font(22, True), fill=DIM, anchor='mm')
    # the sheet: title, the plan, the rules panel (as tall as the rules need)
    probe = ImageDraw.Draw(Image.new('RGB', (10, 10)))
    need = 120 + sum(34 + 12 + sum(6 + 25 * len(wrap(probe, it, font(18), 560)) for it in items) for _, items in RULES) + 70
    W = Image.new('RGB', (1920 + 620, max(1080 + 100, need)), BG); D = ImageDraw.Draw(W)
    D.text((24, 16), "OKADA'S SMALL BAR, KANDA: the floor plan", font=font(34, True), fill=GOLD)
    D.text((24, 62), 'North to the RIGHT, so "looking in" from the street door reads left to right. Grey-box model: scripts/festival/greybox/bar.js', font=font(20), fill=DIM)
    W.paste(im, (0, 100))
    x, y = 1950, 120
    for head, items in RULES:
        D.text((x, y), head, font=font(22, True), fill=GOLD); y += 34
        for it in items:
            for i, line in enumerate(wrap(D, it, font(18), 560)):
                D.text((x + (0 if i else 0), y), ('- ' if i == 0 else '  ') + line, font=font(18), fill=INK); y += 25
            y += 6
        y += 12
    D.text((x, y + 4), 'CAMERAS (blue): V1-V10, the set views;', font=font(18, True), fill=CYAN)
    D.text((x, y + 30), 'see bar-views.jpg for what each one sees.', font=font(18), fill=CYAN)
    W.save(out, quality=90)
    return W.size

# ---------------------------------------------------------------- the views
def views_sheet(R, out):
    tw, th, cap = 640, 360, 34
    stills = [load(os.path.join(R, 'stills', f'f{i:04d}.png')) for i in range(20)]
    cols = 5
    rows = [stills[0:5], stills[10:15], stills[5:10], stills[15:20]]
    W = Image.new('RGB', (cols * tw, 80 + 4 * (th + cap) + 30 + 5 * 52 + 20), BG); D = ImageDraw.Draw(W)
    D.text((20, 20), "OKADA'S SMALL BAR: the ten set cameras, by night (scene 2) and by day (scenes 8, 27a, 81)", font=font(30, True), fill=GOLD)
    for r, row in enumerate(rows):
        for c, (im, m) in enumerate(row):
            x, y = c * tw, 80 + r * (th + cap)
            D.text((x + 10, y + 5), f"{m['cam']}  {m['name'].split('-', 1)[1].rsplit('-', 1)[0].upper()}  ·  {m['light']}", font=font(20, True), fill=INK)
            W.paste(im.resize((tw, th), Image.LANCZOS), (x, y + cap))
    y = 80 + 4 * (th + cap) + 20
    cams = stills[0][1]['cams']
    for i, c in enumerate(cams):
        x = 20 + (i % 2) * 1600; yy = y + (i // 2) * 52
        for j, line in enumerate(wrap(D, f"{c['id']} ({c['mm']} mm): {c['what']}", font(17), 1560)[:2]):
            D.text((x, yy + j * 22), line, font=font(17), fill=INK if j == 0 else DIM)
    W.save(out, quality=88)
    return W.size

# ---------------------------------------------------------------- the blocking
def blocking_sheet(R, out):
    X0, Y0, X1, Y1 = 240, 70, 1880, 850
    strips = []
    for i in range(5):
        im, m = load(os.path.join(R, 'block', f'f{i:04d}.png'))
        b = m['block']; d = ImageDraw.Draw(im, 'RGBA')
        for p in b['paths']:
            arrow(d, [(q[0], q[1]) for q in p['px']], p['color'], 6, p.get('dashed', False))
        placed = []
        for p in b['paths']:
            num = p['label'].split(' ', 1)[0] if p['label'][0].isdigit() else '·'
            x, y = p['px'][0][0], p['px'][0][1]
            while any(math.dist((x, y), q) < 36 for q in placed): y += 38      # two moves that start at one place
            placed.append((x, y))
            d.ellipse((x - 17, y - 17, x + 17, y + 17), fill=p['color'], outline=(10, 10, 10), width=2)
            d.text((x, y), num, font=font(20, True), fill=(10, 10, 10), anchor='mm')
        for n in b['notes']:
            x, y, _ = n['px']; f = font(20, True)
            w = d.textlength(n['text'], font=f)
            if x + 16 + w > X1 - 12: text_box(d, (x - 16 - w, y - 26), n['text'], f, INK)     # keep it inside the strip
            else: text_box(d, (x + 16, y - 26), n['text'], f, INK)
        crop = im.crop((X0, Y0, X1, Y1))
        strips.append((crop, b))
    tw = X1 - X0; th = Y1 - Y0
    legend_h = lambda b: 40 + 30 * len(b['paths'])
    H = 70 + sum(60 + th + legend_h(b) for _, b in strips)
    W = Image.new('RGB', (tw, H), BG); D = ImageDraw.Draw(W)
    D.text((20, 18), "OKADA'S SMALL BAR: who moves where, scene by scene (north to the RIGHT, street door on the left)", font=font(28, True), fill=GOLD)
    y = 70
    for crop, b in strips:
        D.text((20, y + 12), b['title'], font=font(26, True), fill=INK); y += 60
        W.paste(crop, (0, y)); y += th + 12
        for p in b['paths']:
            D.rectangle((24, y + 6, 44, y + 22), fill=p['color'])
            D.text((56, y + 2), p['label'] + ('  (dashed: a look or a reach)' if p.get('dashed') else ''), font=font(20), fill=INK); y += 30
        y += 28
    W.save(out, quality=88)
    return W.size

# ---------------------------------------------------------------- the audit of the film's pictures
# verdict per picture (index in items.json): ok, minor, mirror, stage; the 3D view to remake it from
AUDIT = {
    0: ('ok', 'looks in: counter left, windows right'), 1: ('minor', 'looks out ✓; TV by the door (plan: far end)'),
    2: ('ok', 'looks in'), 3: ('ok', 'looks in'),
    4: ('stage', 'Mara hides on the customer side by the door; she hides behind the counter, by the crates (V5)'),
    5: ('ok', 'looks out at the door ✓'),
    6: ('stage', 'the man comes from the far end; he comes in by the street door'),
    7: ('ok', 'looks in'), 8: ('ok', 'the gap, the crates, the clip'), 9: ('ok', 'low, at the stools'),
    10: ('minor', 'looks out ✓; TV by the door'),
    11: ('mirror', 'door at the far end, counter LEFT: remake from V2 day'), 12: ('mirror', 'remake from V2 day'),
    13: ('mirror', 'background mirrored: remake from V7 day'), 14: ('mirror', 'video of 14: remake after it'), 15: ('mirror', 'video of 14: remake after it'),
    16: ('ok', 'looks out, counter right ✓'), 17: ('mirror', 'remake from V2 day'), 18: ('mirror', 'remake from V2 day'),
    19: ('mirror', 'remake from V2 / V7 day'), 20: ('mirror', 'remake from V7 day'), 21: ('mirror', 'remake from V2 day'),
    22: ('mirror', 'background mirrored: remake from V8 day'),
    23: ('ok', 'the flap'), 24: ('ok', 'the gap'), 25: ('ok', 'the crate'), 26: ('ok', 'the card'),
    27: ('ok', 'looks in'), 28: ('ok', 'the cash drawer'), 29: ('mirror', 'remake from V2 day'), 30: ('mirror', 'remake from V7 day'),
    31: ('ok', 'the cassette'), 32: ('mirror', 'remake from V2 day'),
}
KIND = {'ok': ((92, 190, 110), 'FITS THE PLAN'), 'minor': ((230, 200, 80), 'FITS, small slip'),
        'mirror': ((255, 96, 86), 'MIRRORED: remake'), 'stage': ((255, 150, 60), 'STAGING: remake (Mara hides behind the counter, by the crates)')}

def audit_sheet(R, frames, items_path, out):
    items = json.load(open(items_path))
    tw, th, cap = 420, 236, 80; cols = 6
    rows = math.ceil(len(items) / cols)
    head = 380
    W = Image.new('RGB', (cols * tw + 10, head + rows * (th + cap + 10) + 20), BG); D = ImageDraw.Draw(W)
    D.text((16, 16), "THE BAR'S 33 PICTURES IN THE FESTIVAL CUT, CHECKED AGAINST THE PLAN", font=font(32, True), fill=GOLD)
    counts = {}
    for i in range(len(items)): counts[AUDIT[i][0]] = counts.get(AUDIT[i][0], 0) + 1
    x = 16
    for k in ('ok', 'minor', 'mirror', 'stage'):
        col, lab = KIND[k]
        D.rectangle((x, 66, x + 22, 88), fill=col); s = f'{lab}: {counts.get(k, 0)}'
        D.text((x + 30, 64), s, font=font(21, True), fill=INK); x += 50 + int(D.textlength(s, font=font(21, True)))
    # how to read it: a picture that fits next to its 3D view, and a mirrored one next to the view it should match
    pairs = [(0, 'stills/f0000.png', 'FITS: picture 1 and 3D V1 (in, night). Door behind the camera: counter left.'),
             (18, 'stills/f0011.png', 'MIRRORED: picture 19 and 3D V2 (out, day). The door is ahead, so the counter belongs on the RIGHT.')]
    x = 16
    for idx, rend, cap_s in pairs:
        a = Image.open(items[idx]['file']).convert('RGB').resize((320, 180), Image.LANCZOS)
        b = Image.open(os.path.join(R, rend)).convert('RGB').resize((320, 180), Image.LANCZOS)
        W.paste(a, (x, 110)); W.paste(b, (x + 330, 110))
        for j, line in enumerate(wrap(D, cap_s, font(19), 650)): D.text((x, 300 + j * 25), line, font=font(19), fill=INK)
        x += 700
    D.text((1416, 110), 'Remake list (12 stills, 2 clips made from one of them,', font=font(19, True), fill=INK)
    D.text((1416, 136), 'and 2 scene 2 clips: Mara hides behind the counter, by the crates):', font=font(19, True), fill=INK)
    lines = ['Scene 8: pictures 12, 13, 14 (+ its clips 15, 16), 18', 'Scene 27a: pictures 19, 20, 21, 22, 23',
             'Scene 81: pictures 30, 31, 33', 'Scene 2: clips 5 (Mara hides) and 7 (the man comes in)',
             'Flipping left to right would fix the geography for nothing,', 'but the menu tags\' writing would read backwards.']
    for j, line in enumerate(lines): D.text((1416, 170 + j * 27), line, font=font(19), fill=INK if j < 4 else DIM)
    for i, it in enumerate(items):
        k, note = AUDIT[i]; col, lab = KIND[k]
        x = 5 + (i % cols) * tw; y = head + (i // cols) * (th + cap + 10)
        im = Image.open(it['file']).convert('RGB').resize((tw - 12, th - 12), Image.LANCZOS)
        D.rectangle((x, y, x + tw - 6, y + th - 6), fill=col); W.paste(im, (x + 6 - 3, y + 6 - 3))
        sc = it['scene'].replace('s', 'Sc ')
        D.text((x + 2, y + th), f"{i + 1}. {sc} {it['at']} {it['kind'].lower()}", font=font(17, True), fill=col)
        for j, line in enumerate(wrap(D, note, font(16), tw - 10)[:2]): D.text((x + 2, y + th + 24 + j * 21), line, font=font(16), fill=INK)
    W.save(out, quality=86)
    return W.size

if __name__ == '__main__':
    R, out = sys.argv[1], sys.argv[2]
    os.makedirs(out, exist_ok=True)
    print('plan', plan_sheet(R, os.path.join(out, 'bar-plan.jpg')))
    print('views', views_sheet(R, os.path.join(out, 'bar-views.jpg')))
    print('blocking', blocking_sheet(R, os.path.join(out, 'bar-blocking.jpg')))
    if '--audit' in sys.argv:
        i = sys.argv.index('--audit')
        print('audit', audit_sheet(R, sys.argv[i + 1], sys.argv[i + 2], os.path.join(out, 'bar-audit.jpg')))
