#!/usr/bin/env python3
"""Labelled sheets for scene 6, the interview room, drawn from the grey-box renders (s6.js) and their meta JSON.

  node render.cjs plan     <R>/plan     0     's6.html?w=1400&h=1620'
  node render.cjs plan     <R>/plan2    1     's6.html?w=1400&h=860'
  node render.cjs stills   <R>/stills   0-7   's6.html?w=1920&h=1080'
  node render.cjs over     <R>/over     0-1   's6.html?w=1920&h=1080'
  node render.cjs block    <R>/block    0-5   's6.html?w=1920&h=1080'
  node render.cjs coverage <R>/cov      0-35  's6.html?w=960&h=540'
  python3 s6-sheets.py <R> <outDir> [--audit <framesDir>]

Writes s6-plan.jpg (the floor plan: labels, the eight set cameras, the table with the film's coverage cameras,
the line, sizes, scale, compass and the rules), s6-views.jpg (the set cameras V1-V8 and the cutaway overview),
s6-coverage.jpg (each shot's camera in the model), s6-blocking.jpg (who and what moves where, and where the
props are, beat by beat) and, with --audit, s6-audit.jpg (the film's 35 shots beside the model's camera for each,
checked against the plan). The audit pulls a frame of each shot from the Festival Cut's own pictures and clips
into <framesDir> (NN-p.jpg for a picture, NN-1.jpg for the middle of a clip) unless they are there already.
"""
import json, math, os, subprocess, sys
from PIL import Image, ImageDraw, ImageFont

HERE = os.path.dirname(os.path.abspath(__file__))
REPO = os.path.abspath(os.path.join(HERE, '..', '..', '..'))
FONT = '/usr/share/fonts/truetype/dejavu/DejaVuSans.ttf'
BOLD = '/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf'
def font(size, bold=False): return ImageFont.truetype(BOLD if bold else FONT, size)
INK, DIM, GOLD, RED, CYAN = (236, 236, 236), (160, 168, 178), (245, 205, 140), (255, 96, 86), (120, 220, 240)
ORANGE = (255, 170, 70)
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

def dashed(d, a, b, color, width=3, dash=16):
    L = math.dist(a, b); n = max(1, int(L / dash))
    for i in range(0, n, 2):
        p = (a[0] + (b[0] - a[0]) * i / n, a[1] + (b[1] - a[1]) * i / n)
        q = (a[0] + (b[0] - a[0]) * min(i + 1, n) / n, a[1] + (b[1] - a[1]) * min(i + 1, n) / n)
        d.line([p, q], fill=color, width=width)

def arrow(d, pts, color, width=5, dashed_=False, head=18):
    for a, b in zip(pts, pts[1:]):
        if dashed_: dashed(d, a, b, color, width, 18)
        else: d.line([a, b], fill=color, width=width, joint='curve')
    (x0, y0), (x1, y1) = pts[-2], pts[-1]
    ang = math.atan2(y1 - y0, x1 - x0); s = head
    d.polygon([(x1, y1), (x1 - s * math.cos(ang - 0.45), y1 - s * math.sin(ang - 0.45)),
               (x1 - s * math.cos(ang + 0.45), y1 - s * math.sin(ang + 0.45))], fill=color)

def wedge(d, pos, target, mm, color, L, fill_alpha=70):
    (px, py), (tx, ty) = pos[:2], target[:2]
    ang = math.atan2(ty - py, tx - px); half = math.atan(18 / mm)
    d.polygon([(px, py), (px + L * math.cos(ang - half), py + L * math.sin(ang - half)), (px + L * math.cos(ang + half), py + L * math.sin(ang + half))],
              fill=color + (fill_alpha,), outline=color)
    d.ellipse((px - 6, py - 6, px + 6, py + 6), fill=color)
    return ang

def paragraphs(D, x, y, sections, width, f=None, fh=None):
    """Write (heading, [items]) sections at (x, y); returns the y below them."""
    f = f or font(18); fh = fh or font(21, True)
    for head, items in sections:
        D.text((x, y), head, font=fh, fill=GOLD); y += 32
        for it in items:
            for i, line in enumerate(wrap(D, it, f, width - 20)):
                D.text((x, y), ('- ' if i == 0 else '  ') + line, font=f, fill=INK); y += 24
            y += 5
        y += 12
    return y

def measure(sections, width, f=None):
    probe = ImageDraw.Draw(Image.new('RGB', (10, 10)))
    f = f or font(18)
    return sum(32 + 12 + sum(5 + 24 * len(wrap(probe, it, f, width - 20)) for it in items) for _, items in sections)

# ---------------------------------------------------------------- the plan
RULES = [
    ('THE LINE (red)', [
        "Vera (west end of the table) and Ishida (east end) face each other along z = -0.6. Every camera stays SOUTH of that line, the side the film's wides look from: Vera is always screen LEFT of Ishida.",
        "Looking at Vera (from Ishida's side): the west wall behind her; the window, if it shows at all, at the RIGHT edge. Looking at Ishida (from Vera's side): the east wall behind him; the window at the LEFT edge.",
        "Ten of the film's 35 shots break this (the window straight behind Vera, or on Ishida's right): s6-audit.jpg lists them and the camera to remake each from."]),
    ('THE ROOM', [
        'Small and concrete: 3.0 m wide (east-west), 5.0 m deep (north-south), 2.4 m high. Pale grey-green walls with old stains, a black skirting, a dark grey-green floor; acoustic ceiling tiles, one fluorescent fitting, a vent.',
        'ONE window, in the north wall, centred: 1.0 x 1.05 m, frosted, rain running down it, a box of tissues on its deep sill that nobody touches. A pilaster in the north-west corner.',
        'The door is in the south wall, west of centre, behind the wide camera. It opens OUT into a lit corridor; the light switch is east of it.']),
    ('THE TABLE AND CHAIRS', [
        'A grey table, 1.38 x 0.72 m, its long side east-west, its centre 1.64 m from the window wall. Two plain chairs with tan seats at its ends; her pale-blue umbrella leans on the south side of her chair.']),
    ('LIGHT', [
        'The fluorescent fitting (cold, a little green), grey rain light through the frosted window, the pale walls bouncing both: soft and flat. The Festival Cut adds no grade.']),
]

def plan_sheet(R, out):
    im, m = load(os.path.join(R, 'plan', 'f0000.png'))
    d = ImageDraw.Draw(im, 'RGBA')
    A = m['anchors']; k = m['pxPerM']; S = font(19); SB = font(20, True)
    (ax, ay, _), (bx, by, _), (cx, cy, _), (qx, qy, _) = m['room']['corners']        # SW, SE, NE, NW
    def P(x, z):                                                                      # world -> plan pixels
        return (ax + (x + 1.5) * k, cy + (z + 2.24) * k)
    # the ceiling: fitting and vent, dashed outlines
    fx, fy = A['fluorescent fitting'][:2]; vx, vy = A['vent'][:2]
    for (x0, y0, x1, y1) in ((fx - 0.64 * k, fy - 0.09 * k, fx + 0.64 * k, fy + 0.09 * k), (vx - 0.2 * k, vy - 0.12 * k, vx + 0.2 * k, vy + 0.12 * k)):
        for a, b in (((x0, y0), (x1, y0)), ((x1, y0), (x1, y1)), ((x1, y1), (x0, y1)), ((x0, y1), (x0, y0))): dashed(d, a, b, DIM, 2, 10)
    text_box(d, (fx, fy - 0.2 * k), 'fluorescent fitting (ceiling)', font(16), DIM, anchor='mm', pad=3)
    text_box(d, (vx - 0.3 * k, vy), 'vent (ceiling)', font(16), DIM, anchor='rm', pad=3)
    # window, pilaster
    wx, wy = A['window (frosted, rain)'][:2]
    text_box(d, (wx, 40), 'WINDOW: frosted, rain running; tissues on the sill', SB, GOLD, anchor='mm', pad=4)
    leader(d, (wx, 54), (wx, cy + 4), GOLD, 2)
    px_, py_ = A['pilaster'][:2]
    leader(d, (150, 150), (px_, py_), (230, 230, 230, 220), 2); text_box(d, (40, 138), 'pilaster', S)
    # the table, chairs, umbrella, names
    tx, ty = A['table'][:2]
    text_box(d, (tx, ty - 0.52 * k), 'TABLE 1.38 x 0.72 m', SB, GOLD, anchor='mm', pad=4)
    vx_, vy_ = A['VERA'][:2]; ix_, iy_ = A['ISHIDA'][:2]
    text_box(d, (vx_ - 0.05 * k, vy_ + 0.62 * k), 'VERA', font(26, True), GOLD, anchor='mm', pad=4)
    text_box(d, (ix_ + 0.05 * k, iy_ + 0.62 * k), 'ISHIDA', font(26, True), GOLD, anchor='mm', pad=4)
    leader(d, (190, 410), A["Vera's chair"][:2], (230, 230, 230, 220), 2); text_box(d, (20, 398), "Vera's chair", S)
    leader(d, (1215, 360), A["Ishida's chair"][:2], (230, 230, 230, 220), 2); text_box(d, (1220, 348), "Ishida's chair", S)
    ux, uy = A['umbrella'][:2]
    leader(d, (190, 640), (ux, uy), (230, 230, 230, 220), 2); text_box(d, (20, 628), 'her umbrella', S); text_box(d, (20, 658), 'on her chair', S)
    # the line
    (l0x, l0y, _), (l1x, l1y, _) = m['line']
    dashed(d, (l0x, l0y), (l1x, l1y), RED, 4, 18)
    text_box(d, (l1x + 6, l1y - 26), 'THE LINE', font(18, True), RED, pad=3)
    text_box(d, (l1x + 6, l1y + 4), 'cameras stay south', font(16), RED, pad=3)
    # the door: its swing, out into the corridor; the switch; the corridor
    hx, hy, _ = m['door']['hinge']; fx2, fy2, _ = m['door']['free']; ox, oy, _ = m['door']['open']
    r = math.dist((hx, hy), (fx2, fy2))
    d.arc((hx - r, hy - r, hx + r, hy + r), 0, 90, fill=GOLD, width=3)
    d.line([(hx, hy), (ox, oy)], fill=GOLD, width=5)
    for j, line in enumerate(('CORRIDOR (lit), beyond the door:', 'the door opens OUT into it;', 'she leaves by it (b179)')):
        text_box(d, (hx - 18, by + 34 + j * 30), line, S, GOLD, anchor='ra', pad=4)
    sx, sy = A['light switch'][:2]
    leader(d, (1215, by + 40), (sx, sy), (230, 230, 230, 220), 2); text_box(d, (1220, by + 28), 'light switch', S)
    text_box(d, ((hx + fx2) / 2, hy - 26), 'DOOR', font(18, True), GOLD, anchor='mm', pad=3)
    # the set cameras V1-V8 (cyan)
    NUDGE = {'V1': (14, -12), 'V2': (16, 6), 'V3': (16, 10), 'V4': (-62, 14), 'V5': (-62, 8), 'V6': (14, 10), 'V7': (12, 10), 'V8': (14, -34)}
    for c in m['cams']:
        wedge(d, c['pos'], c['target'], c['mm'], CYAN, 74, 60)
        nx, ny = NUDGE.get(c['id'], (10, -30))
        text_box(d, (c['pos'][0] + nx, c['pos'][1] + ny), c['id'], font(17, True), (10, 30, 36), bg=(120, 220, 240, 235), pad=3)
    # sizes, scale bar, compass
    yd = oy + 36                                    # below the door's swing
    d.line([(ax, yd), (bx, yd)], fill=DIM, width=2)
    for x in (ax, bx): d.line([(x, yd - 10), (x, yd + 10)], fill=DIM, width=2)
    text_box(d, ((ax + bx) / 2 + 120, yd), '3.0 m', S, DIM, anchor='mm', bg=BG + (255,))
    d.line([(bx + 110, cy), (bx + 110, by)], fill=DIM, width=2)
    for y in (cy, by): d.line([(bx + 100, y), (bx + 120, y)], fill=DIM, width=2)
    text_box(d, (bx + 110, (cy + by) / 2 + 160), '5.0 m', S, DIM, anchor='mm', bg=BG + (255,))
    x0, y0 = 40, im.height - 36
    for i in range(2): d.rectangle((x0 + i * k, y0, x0 + (i + 1) * k, y0 + 10), fill=INK if i % 2 == 0 else (90, 94, 100))
    d.text((x0, y0 - 28), '0', font=S, fill=INK); d.text((x0 + 2 * k - 30, y0 - 28), '2 m', font=S, fill=INK)
    cx0, cy0 = 120, 280
    arrow(d, [(cx0, cy0 + 45), (cx0, cy0 - 45)], GOLD, 5)
    d.text((cx0, cy0 - 70), 'N', font=font(30, True), fill=GOLD, anchor='mm')
    d.text((cx0, cy0 + 66), 'S', font=font(22, True), fill=DIM, anchor='mm')
    d.text((cx0 - 52, cy0), 'W', font=font(22, True), fill=DIM, anchor='mm'); d.text((cx0 + 52, cy0), 'E', font=font(22, True), fill=DIM, anchor='mm')

    # ---- the table and the film's coverage cameras
    t2, m2 = load(os.path.join(R, 'plan2', 'f0001.png'))
    e = ImageDraw.Draw(t2, 'RGBA'); k2 = m2['pxPerM']
    (l0x, l0y, _), (l1x, l1y, _) = m2['line']
    dashed(e, (l0x, l0y), (l1x, l1y), RED, 4, 18)
    text_box(e, (l0x + 14, l0y - 30), 'THE LINE: every camera on this (south) side', font(18, True), RED, pad=3)
    W2, H2 = t2.size
    OFF = {'A': 'A: the wide, from the door wall (4.8 m from the window)', 'X': 'X: her exit, from the south-east corner'}
    NUDGE2 = {'B': (-46, -36), 'C': (-20, 20), 'D': (-40, 14), 'E': (12, 16), 'F': (14, 12), 'K': (16, -26), 'G': (-36, -26), 'H': (14, 10), 'J': (-36, 18),
              'I1': (8, -34), 'I2': (-44, 16), 'I3': (16, -30), 'I4': (-46, -28), 'I5': (-48, 18), 'I6': (12, 14), 'I7': (-48, -6)}
    for s in m2['setups']:
        (px, py, _), (tx2, ty2, _) = s['pos'], s['target']
        if not (0 <= px < W2 and 0 <= py < H2):            # A and X stand beyond the panel: an arrow at its south edge
            ex = min(max(px, 60), W2 - 60)
            arrow(e, [(ex, H2 - 8), (ex + (tx2 - px) * 0.02, H2 - 70)], GOLD, 5)
            text_box(e, (ex - 20, H2 - 46), OFF[s['id']], font(17, True), (30, 22, 6), bg=GOLD + (235,), pad=3, anchor='ra')
            continue
        col = GOLD if not s['id'].startswith('I') else ORANGE
        wedge(e, s['pos'], s['target'], s['mm'], col, 92 if not s['id'].startswith('I') else 70, 55)
        nx, ny = NUDGE2.get(s['id'], (10, -30))
        text_box(e, (px + nx, py + ny), s['id'], font(18, True), (30, 22, 6), bg=col + (235,), pad=3)
    text_box(e, (m2['anchors']['VERA'][0], m2['anchors']['VERA'][1] - 130), 'VERA', font(24, True), GOLD, anchor='mm', pad=4)
    text_box(e, (m2['anchors']['ISHIDA'][0], m2['anchors']['ISHIDA'][1] - 130), 'ISHIDA', font(24, True), GOLD, anchor='mm', pad=4)
    text_box(e, (20, 20), 'north', font(18, True), GOLD, pad=3)

    # ---- the sheet
    setups = m2['setups']
    def shots_of(s): return ' '.join(x['beat'].replace('nw_', '') + (x['part'] or '') for x in s['shots'])
    legend = [f"{s['id']}  {s['mm']:g} mm  {s['name']}:  {shots_of(s)}" for s in setups]
    rules_w = 1400 * 2 + 40
    probe = ImageDraw.Draw(Image.new('RGB', (10, 10)))
    rules_h = max(measure(RULES[:2], rules_w // 2), measure(RULES[2:], rules_w // 2))
    H = 110 + im.height + 30 + rules_h + 40
    W = Image.new('RGB', (1400 * 2 + 40, H), BG); D = ImageDraw.Draw(W)
    D.text((24, 16), "SCENE 6, THE INTERVIEW ROOM: the floor plan", font=font(34, True), fill=GOLD)
    D.text((24, 62), 'North UP: the film\'s wides look north, from the door wall. Grey-box model: scripts/festival/greybox/s6.js (rebuilt 16 Dec 2026 from the film\'s pictures)', font=font(20), fill=DIM)
    W.paste(im, (0, 110))
    W.paste(t2, (1440, 110))
    y = 110 + 860 + 18
    D.text((1450, y), "THE TABLE: the film's cameras (gold: the people; orange: inserts on the table). One camera per shot; the beats each one films:", font=font(18, True), fill=GOLD); y += 30
    for line in legend:
        for j, l in enumerate(wrap(D, line, font(17), 1360)):
            D.text((1450 + (0 if j == 0 else 40), y), l, font=font(17), fill=INK if j == 0 else DIM); y += 23
    D.text((1450, y + 6), 'CAMERAS V1-V8 (blue, on the room plan): the set views: s6-views.jpg shows what each one sees.', font=font(17, True), fill=CYAN)
    y0 = 110 + im.height + 30
    paragraphs(D, 24, y0, RULES[:2], rules_w // 2 - 20)
    paragraphs(D, rules_w // 2 + 24, y0, RULES[2:], rules_w // 2 - 40)
    W.save(out, quality=90)
    return W.size

# ---------------------------------------------------------------- the views
def views_sheet(R, out):
    tw, th, cap = 720, 405, 36
    stills = [load(os.path.join(R, 'stills', f'f{i:04d}.png')) for i in range(8)]
    overs = [load(os.path.join(R, 'over', f'f{i:04d}.png')) for i in range(2)]
    probe = ImageDraw.Draw(Image.new('RGB', (10, 10)))
    texts = [f"{m['cam']}: {m['what']}" for _, m in stills]
    th_text = sum(max(len(wrap(probe, texts[i], font(17), 1400)), len(wrap(probe, texts[i + 1], font(17), 1400))) * 23 + 12 for i in range(0, 8, 2))
    H = 80 + 2 * (th + cap) + 20 + th_text + 60 + 720 + 40
    W = Image.new('RGB', (4 * tw, H), BG); D = ImageDraw.Draw(W)
    D.text((20, 20), 'SCENE 6, THE INTERVIEW ROOM: the eight set cameras (the empty room), and the room from above', font=font(30, True), fill=GOLD)
    for i, (im, m) in enumerate(stills):
        x, y = (i % 4) * tw, 80 + (i // 4) * (th + cap)
        D.text((x + 10, y + 6), f"{m['cam']}  {m['name'].split('-', 1)[1].upper()}", font=font(20, True), fill=CYAN)
        W.paste(im.resize((tw, th), Image.LANCZOS), (x, y + cap))
    y = 80 + 2 * (th + cap) + 20
    for i in range(0, 8, 2):
        h = 0
        for j in (0, 1):
            lines = wrap(D, texts[i + j], font(17), 1400)
            for n, line in enumerate(lines):
                D.text((20 + j * 1440, y + n * 23), line, font=font(17), fill=INK)
            h = max(h, len(lines) * 23)
        y += h + 12
    y += 20
    D.text((20, y), "THE OVERVIEW: the room from above its south-west corner, the ceiling, the south and west walls and the door taken away (left mid-scene, right empty)", font=font(20, True), fill=GOLD)
    y += 40
    for j, (im, m) in enumerate(overs):
        W.paste(im.resize((1280, 720), Image.LANCZOS), ((4 * tw - 2 * 1280 - 40) // 2 + j * 1320, y))
    W.save(out, quality=88)
    return W.size

# ---------------------------------------------------------------- the coverage
def coverage_sheet(R, out):
    tw, th, cap = 480, 270, 66; cols = 6
    segs = [load(os.path.join(R, 'cov', f'f{i:04d}.png')) for i in range(36)]
    rows = math.ceil(len(segs) / cols)
    W = Image.new('RGB', (cols * tw, 90 + rows * (th + cap)), BG); D = ImageDraw.Draw(W)
    D.text((16, 16), "SCENE 6 IN THE MODEL: each shot's camera, in film order (setup letters as on s6-plan.jpg)", font=font(30, True), fill=GOLD)
    D.text((16, 56), 'The middle of each shot (b119: the cup going down; b179a: both hands on the card). A remake of a shot starts from its camera here.', font=font(18), fill=DIM)
    for i, (im, m) in enumerate(segs):
        x, y = (i % cols) * tw, 90 + (i // cols) * (th + cap)
        W.paste(im.resize((tw, th), Image.LANCZOS), (x, y))
        t = m['frame'] / 24
        D.text((x + 6, y + th + 4), f"{m['shot']}{m['part'] or ''}  {m['beat'].replace('nw_', '')}  ·  {m['setup']} {m['mm']:g} mm  ·  {int(t // 60)}:{t % 60:04.1f}", font=font(17, True), fill=INK)
        lab = m['label'].split(' ', 1)[1] if ' ' in m['label'] else m['label']
        for n, line in enumerate(wrap(D, lab, font(15), tw - 12)[:2]):
            D.text((x + 6, y + th + 26 + n * 19), line, font=font(15), fill=DIM)
    W.save(out, quality=86)
    return W.size

# ---------------------------------------------------------------- the blocking
WHO = {'ishida': (110, 170, 255), 'vera': (255, 140, 110), 'form': (238, 238, 226), 'photo': (120, 225, 200),
       'cup': (225, 160, 90), 'tissue': (200, 190, 255), 'card': (255, 225, 110)}
LABELS = {
    'b119': ['Ishida sets the cup before her from the near side, then walks round to his chair'],
    'b127': ['the form and the pen: he slides them across; she draws the form in and writes (right hand)'],
    'b141': ['the form: she pushes it back to him', 'the photo: out of her wallet, held up, passed across; he squares it to the form\'s corner'],
    'b167': ['the cup: crushed in her right fist, the tea runs', 'his tissue, pushed across to her'],
    'b179': ['his card, slid across the wet table: she takes it', 'Vera stands, takes her umbrella and goes out by the door'],
    'b184': ['the tissue: half out of his chair, he wipes the tea away'],
}
CONTINUITY = [
    ('WHERE THINGS ARE (continuity across takes)', [
        "THE CUP (paper, tea): set before Vera at b119, by her right hand; untouched until b163. Crushed in her right fist at b167: the tea runs. The crushed cup stays by her; it goes over on its side as she rises (b179).",
        "THE FORM AND PEN: he slides them across at b127; she writes with her right hand (b129); the pen stops (b137); she pushes the form back. From b145 it lies on his side, the photo squared to its corner.",
        "THE WALLET: out of her coat at b141; it lies open on the table at her left until she goes (b179).",
        "THE PHOTO (her sister's passport photo): from the wallet at b141, held up, passed across; squared to the form (b145); at b185 he looks at it and puts it in his inside pocket.",
        "THE TISSUE: from his pocket at b168; pushed to her (b173); he wipes the table with it after she has gone (b184).",
        "THE CARD: from his inside pocket at b179, slid across the wet table; she takes it, into her coat pocket.",
        "THE UMBRELLA (pale blue): leans on the south side of her chair all scene; she takes it as she leaves.",
        "THE DOOR: shut all scene; she opens it (b179), it closes softly behind her."]),
]

def blocking_sheet(R, out):
    PW = 1100                                       # panel width
    k_table = None
    panels = []
    for i in range(6):
        im, m = load(os.path.join(R, 'block', f'f{i:04d}.png'))
        b = m['block']; labels = LABELS.get(b['id'], [])
        if b['id'] != 'b179':
            x0 = 0; scale = PW / im.width
            k_table = k_table or m['pxPerM'] * scale
        else:                                       # her way out: the room's width, at the table panels' scale
            (ax, _, _), (bx, _, _) = m['room']['corners'][0], m['room']['corners'][1]
            x0 = int(ax - 0.25 * m['pxPerM']); im = im.crop((x0, 0, int(bx + 0.25 * m['pxPerM']), im.height))
            scale = (k_table or 314) / m['pxPerM']
        im = im.resize((int(im.width * scale), int(im.height * scale)), Image.LANCZOS)
        T = lambda q: ((q[0] - x0) * scale, q[1] * scale)
        d = ImageDraw.Draw(im, 'RGBA')
        for p in b['paths']:
            arrow(d, [T(q) for q in p['px']], WHO[p['who']], 6, head=20)
        boxes = []
        for nt in b['notes']:
            x, y = T(nt['px']); f = font(19, True)
            w = d.textlength(nt['text'], font=f)
            x = min(max(8, x), im.width - 8 - w)
            bx0, by0, bx1, by1 = d.textbbox((x, y), nt['text'], font=f)
            while any(not (bx1 + 8 < q[0] or bx0 - 8 > q[2] or by1 + 8 < q[1] or by0 - 8 > q[3]) for q in boxes):
                y += (by1 - by0) + 16; by0 += (by1 - by0) + 16; by1 = by0 + (bx1 - bx0) * 0 + (by1 - by0)
                bx0, by0, bx1, by1 = d.textbbox((x, y), nt['text'], font=f)
            if nt.get('to'):
                tx, ty = T(nt['to'])
                sx, sy = min(max(tx, bx0), bx1), min(max(ty, by0 - 5), by1 + 5)
                leader(d, (sx, sy), (tx, ty), (240, 240, 240, 230), 2)
            boxes.append(text_box(d, (x, y), nt['text'], f, INK))
        placed = []
        for n, p in enumerate(b['paths']):
            x, y = T(p['px'][0])
            while any(math.dist((x, y), q) < 36 for q in placed): y += 38
            placed.append((x, y))
            d.ellipse((x - 17, y - 17, x + 17, y + 17), fill=WHO[p['who']], outline=(10, 10, 10), width=2)
            d.text((x, y), str(n + 1), font=font(20, True), fill=(10, 10, 10), anchor='mm')
        panels.append((im, b, labels))
    probe = ImageDraw.Draw(Image.new('RGB', (10, 10)))
    def panel_h(p): return 18 + 28 * len(wrap(probe, '0  ' + p[1]['title'], font(22, True), PW - 10)) + p[0].height + 14 + 32 * len(p[2]) + 26
    left, right = panels[:3], panels[3:]
    cont_h = measure(CONTINUITY, PW) + 20
    H = 100 + max(sum(panel_h(p) for p in left) + cont_h, sum(panel_h(p) for p in right)) + 20
    W = Image.new('RGB', (2 * PW + 60, H), BG); D = ImageDraw.Draw(W)
    D.text((20, 18), 'SCENE 6, THE INTERVIEW ROOM: who and what moves where (north up; read down the left, then the right)', font=font(30, True), fill=GOLD)
    D.text((20, 60), 'Top-down, the cast and props at the moment named. Numbered arrows: the moves, in order. White text: what happens there.', font=font(19), fill=DIM)
    for col, items in ((0, left), (1, right)):
        x = 20 + col * (PW + 20); y = 100
        for n, (im, b, labels) in enumerate(items):
            idx = col * 3 + n + 1
            tl = wrap(D, f"{idx}  {b['title']}", font(22, True), PW - 10)
            for j, line in enumerate(tl):
                D.text((x, y + 6 + j * 28), line, font=font(22, True), fill=INK)
            y += 18 + 28 * len(tl)
            ox = x + (PW - im.width) // 2
            W.paste(im, (ox, y)); y += im.height + 14
            for j, (p, lab) in enumerate(zip(b['paths'], labels)):
                D.rectangle((x + 4, y + 6, x + 24, y + 24), fill=WHO[p['who']])
                D.text((x + 36, y + 2), f"{j + 1}  {lab}", font=font(20), fill=INK); y += 32
            y += 26
        if col == 0:
            paragraphs(D, x, y + 6, CONTINUITY, PW, font(18), font(22, True))
    W.save(out, quality=88)
    return W.size

# ---------------------------------------------------------------- the audit of the film's shots
SHARE = {12: 10, 18: 16, 24: 22, 26: 22}           # shots that play an earlier shot's picture
SEG = {**{i: i for i in range(32)}, 32: 32, 33: 34, 34: 35}   # shot -> coverage segment (b179 has two)
ASSET = {'asset:recreated-uncut-148': 'public/film/img/s6/uncut-148-how-did-she-seem.png'}
AUDIT = {
    0: ('ok', 'the wide: window centred, her chair left, his right'), 1: ('ok', 'he sets the cup from the near side'),
    2: ('mirror', 'the window on his RIGHT (picture 54 too): remake from C'), 3: ('ok', 'the cup, her sleeve at the left'),
    4: ('behind', 'the clip puts the window behind her (picture 55 has it right ✓): remake from F'),
    5: ('ok', 'across Vera from the south-west'), 6: ('minor', 'the umbrella hangs on the far wall; it leans on her chair'),
    7: ('ok', 'across Vera, writing'), 8: ('mirror', 'the window on his right: remake from C'), 9: ('ok', 'across Vera, writing'),
    10: ('behind', 'picture 323: the window behind her: remake from E'), 11: ('behind', 'the clip of 323: remake from E'),
    12: ('behind', 'picture 323 again: remake from E'), 13: ('ok', 'the photo held up, the window beyond'),
    14: ('behind', 'the window behind her: remake from F'), 15: ('ok', 'his hands square the photo to the form'),
    16: ('ok', 'the wide'), 17: ('ok', 'the wide'), 18: ('ok', 'the wide'),
    19: ('mirror', 'picture 57: the window on his right: remake from C'), 20: ('mirror', 'the window on his right: remake from C'),
    21: ('ok', 'over Ishida; the window to her right'), 22: ('ok', 'the window to her right ✓'), 23: ('ok', 'the window to her right ✓'),
    24: ('ok', 'picture 157 again'), 25: ('ok', 'the window to her right ✓'), 26: ('ok', 'picture 157 again'),
    27: ('ok', 'the wide'), 28: ('ok', 'her fist on the crushed cup, the spill'),
    29: ('mirror', 'over Vera, the window on his right (picture 408): remake from D'),
    30: ('ok', 'from behind Ishida, the window beyond'), 31: ('ok', 'the spill, her fist, the window beyond'),
    32: ('ok', 'her hand left, his right, the card; the cup top-left'), 33: ('ok', 'the cup on its side, his hand wiping from the right'),
    34: ('ok', 'the window at the left edge ✓'),
}
KIND = {'ok': ((92, 190, 110), 'FITS THE PLAN'), 'minor': ((230, 200, 80), 'FITS, small slip'),
        'mirror': ((255, 96, 86), "WINDOW ON ISHIDA'S RIGHT: mirrored, remake"),
        'behind': ((255, 150, 60), 'WINDOW BEHIND VERA: cannot be, remake')}

def film_frames(frames_dir):
    track = json.load(open(os.path.join(HERE, 's6', 'nw_s6.json')))
    os.makedirs(frames_dir, exist_ok=True)
    out = {}
    for s in track['shots']:
        i = SHARE.get(s['index'], s['index'])
        src = track['shots'][i]
        pic = ASSET.get(src['picture'], 'public' + src['picture'])
        path = os.path.join(REPO, pic)
        if src['isVideo']:
            f = os.path.join(frames_dir, f'{i:02d}-1.jpg')
            if not os.path.exists(f):
                dur = float(subprocess.run(['ffprobe', '-v', 'error', '-show_entries', 'format=duration', '-of', 'csv=p=0', path], capture_output=True, text=True).stdout.strip() or 0)
                subprocess.run(['ffmpeg', '-v', 'error', '-y', '-ss', f'{dur * 0.5:.2f}', '-i', path, '-frames:v', '1', '-vf', 'scale=640:-2', f])
        else:
            f = os.path.join(frames_dir, f'{i:02d}-p.jpg')
            if not os.path.exists(f): subprocess.run(['ffmpeg', '-v', 'error', '-y', '-i', path, '-vf', 'scale=640:-2', f])
        out[s['index']] = (f, s, src)
    return out

def audit_sheet(R, frames_dir, out):
    frames = film_frames(frames_dir)
    tw, th, cap = 340, 191, 64; cols = 4; gap = 26
    pair = 2 * tw + gap
    rows = math.ceil(35 / cols)
    head = 250
    W = Image.new('RGB', (cols * pair + 10, head + rows * (th + cap + 12) + 20), BG); D = ImageDraw.Draw(W)
    D.text((16, 16), "SCENE 6'S 35 SHOTS IN THE FESTIVAL CUT, CHECKED AGAINST THE PLAN (left: the film; right: the model's camera)", font=font(30, True), fill=GOLD)
    counts = {}
    for i in range(35): counts[AUDIT[i][0]] = counts.get(AUDIT[i][0], 0) + 1
    x = 16
    for k in ('ok', 'minor', 'mirror', 'behind'):
        col, lab = KIND[k]
        D.rectangle((x, 66, x + 22, 88), fill=col); s = f'{lab}: {counts.get(k, 0)}'
        D.text((x + 30, 64), s, font=font(21, True), fill=INK); x += 50 + int(D.textlength(s, font=font(21, True)))
    notes = [
        "The plan is the film's wides (b118, b119, b147-b149, b163): the window centred in the north wall, Vera LEFT at the west end of the table, Ishida RIGHT at the east end; every camera on the south side of the line.",
        "So a single of Vera (from Ishida's side) has the west wall behind her and the window at her RIGHT, if at all; a single of Ishida (from Vera's side) has the east wall behind him and the window at his LEFT.",
        "Ten shots break this: five singles of Ishida have the window on his right (mirrored), five of Vera have it straight behind her head. The wides, the over-shoulders and the inserts all fit.",
        "To remake one: start from the model's camera on the right (s6-coverage.jpg has them bigger; the letter is the setup on s6-plan.jpg), and keep the window where the model puts it.",
    ]
    y = 104
    for n in notes:
        for j, line in enumerate(wrap(D, n, font(18), cols * pair - 40)):
            D.text((16, y), ('- ' if j == 0 else '  ') + line, font=font(18), fill=INK); y += 24
        y += 4
    for i in range(35):
        f, s, src = frames[i]
        x, y = (i % cols) * pair + 8, head + (i // cols) * (th + cap + 12)
        fim = Image.open(f).convert('RGB'); fim = fim.resize((tw, int(fim.height * tw / fim.width)), Image.LANCZOS).crop((0, 0, tw, th))
        W.paste(fim, (x, y))
        cim, cm = load(os.path.join(R, 'cov', f'f{SEG[i]:04d}.png'))
        W.paste(cim.resize((tw, th), Image.LANCZOS), (x + tw + 4, y))
        kind, note = AUDIT[i]; col = KIND[kind][0]
        D.rectangle((x, y + th + 2, x + 2 * tw + 4, y + th + 8), fill=col)
        pic = src['picture'].split('/')[-1].rsplit('.', 1)[0]
        pic = pic.replace('lipsync-', 'clip: ').replace('ltx-', 'clip: ')[:34]
        shared = f' (as {SHARE[i]})' if i in SHARE else ''
        D.text((x, y + th + 12), f"{i}  {s['beatId'].replace('nw_', '')}  ·  {cm['setup']} {cm['mm']:g} mm  ·  {pic}{shared}", font=font(15, True), fill=INK)
        D.text((x, y + th + 33), note, font=font(15), fill=col if kind != 'ok' else DIM)
    W.save(out, quality=88)
    return W.size

if __name__ == '__main__':
    R, outdir = sys.argv[1], sys.argv[2]
    os.makedirs(outdir, exist_ok=True)
    print('plan', plan_sheet(R, os.path.join(outdir, 's6-plan.jpg')))
    print('views', views_sheet(R, os.path.join(outdir, 's6-views.jpg')))
    print('coverage', coverage_sheet(R, os.path.join(outdir, 's6-coverage.jpg')))
    print('blocking', blocking_sheet(R, os.path.join(outdir, 's6-blocking.jpg')))
    if '--audit' in sys.argv:
        print('audit', audit_sheet(R, sys.argv[sys.argv.index('--audit') + 1], os.path.join(outdir, 's6-audit.jpg')))
