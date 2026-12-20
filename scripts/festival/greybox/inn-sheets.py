#!/usr/bin/env python3
"""Build 6 labelled guide sheets for The Roadside Inn standalone flagship set (s30-s49).

Usage:
  python3 inn-sheets.py /tmp/inn-render takes/greybox-guides
"""
import json, math, os, sys
from PIL import Image, ImageDraw, ImageFont, ImageOps

SRC = sys.argv[1] if len(sys.argv) > 1 else '/tmp/inn-render'
OUT = sys.argv[2] if len(sys.argv) > 2 else 'takes/greybox-guides'
REPO = os.path.abspath(os.path.join(os.path.dirname(__file__), '../../..'))
os.makedirs(OUT, exist_ok=True)

def load_font(sz, bold=False):
    names = (['DejaVuSans-Bold.ttf', 'LiberationSans-Bold.ttf'] if bold
             else ['DejaVuSans.ttf', 'LiberationSans-Regular.ttf'])
    for d in ('/usr/share/fonts/truetype/dejavu', '/usr/share/fonts/truetype/liberation', '/usr/share/fonts/TTF'):
        for n in names:
            p = os.path.join(d, n)
            if os.path.exists(p): return ImageFont.truetype(p, sz)
    return ImageFont.load_default()

FT = load_font(26, True); FS = load_font(13); FH = load_font(13.5, True)
FB = load_font(11.5, True); FR = load_font(11); FX = load_font(10, True)
BG = (12, 18, 24); PANEL = (18, 25, 33); BORDER = (54, 68, 82)
GOLD = (242, 190, 104); CYAN = (118, 196, 240); GREEN = (118, 214, 152)
RED = (238, 100, 92); TXT = (228, 224, 216); MUT = (156, 172, 186)

def header(im, title, sub):
    d = ImageDraw.Draw(im)
    d.text((18, 14), title, font=FT, fill=GOLD)
    d.text((18, 46), sub, font=FS, fill=MUT)
    d.line([(0, 68), (im.width, 68)], fill=GOLD, width=2)
    return d

def pill(d, cx, cy, txt, font=FX, bg=(10, 15, 20), fg=TXT, bd=GOLD, px=5, py=3):
    bb = d.textbbox((0, 0), txt, font=font, anchor='mm')
    w = (bb[2] - bb[0]) + px * 2; h = (bb[3] - bb[1]) + py * 2
    d.rounded_rectangle([cx - w / 2, cy - h / 2, cx + w / 2, cy + h / 2], radius=4, fill=bg, outline=bd, width=1)
    d.text((cx, cy), txt, font=font, fill=fg, anchor='mm')

def ld(sub, i):
    im = Image.open(os.path.join(SRC, sub, f'f{i:04d}.png')).convert('RGB')
    with open(os.path.join(SRC, sub, f'f{i:04d}.json')) as f:
        meta = json.load(f)
    return im, meta

def save(im, name):
    p = os.path.join(OUT, name)
    im.save(p, 'JPEG', quality=90, optimize=True)
    print(f'wrote {p} ({im.size[0]}x{im.size[1]})')

def draw_cams(d, cams, ox, oy, pw=960, ph=1080):
    for c in cams:
        cid = c['id']; rx, ry = c['p'][0], c['p'][1]
        if rx < 12 or rx > pw - 12 or ry < 12 or ry > ph - 12: continue
        x0, y0 = ox + rx, oy + ry; x1, y1 = ox + c['t'][0], oy + c['t'][1]
        ang = math.atan2(y1 - y0, x1 - x0); L = 38
        col = GREEN if cid in ('I1', 'I7', 'I10', 'I12') else GOLD
        d.line([(x0, y0), (x0 + math.cos(ang - 0.34) * L, y0 + math.sin(ang - 0.34) * L)], fill=col, width=2)
        d.line([(x0, y0), (x0 + math.cos(ang + 0.34) * L, y0 + math.sin(ang + 0.34) * L)], fill=col, width=2)
        pill(d, x0, y0, cid, font=FX, bg=col, fg=(10, 14, 18), bd=col, px=4, py=2)

# 1. Dual-panel 1F & 2F Blueprint
def build_plan():
    im1, m1 = ld('plan', 0)
    im2, m2 = ld('plan', 1)
    pw, ph = im1.size
    foot = 165
    cw = 16 + pw + 16 + pw + 16
    ch = 104 + ph + 16 + foot + 16
    im = Image.new('RGB', (cw, ch), BG)
    d = header(im, 'THE ROADSIDE INN - 1F & 2F LOCKED ARCHITECTURAL PLAN (s30-s49)',
               'North UP (-z) | 1:1 metre scale | Main block 10.8 x 9.6 m + 1F kitchen ext 6.8 x 3.2 m | Locked to roadside/style-sheets/continuity.md')
    d.text((16, 80), '1F GROUND FLOOR, WET GRAVEL LOT & MUDDY YARD (y = 0.00 m)', font=FH, fill=CYAN)
    d.text((16 + pw + 16, 80), '2F UPPER FLOOR & SLOPING TIN ROOF (y = 2.75 m)', font=FH, fill=CYAN)
    for idx, (pim, m, ox) in enumerate([(im1, m1, 16), (im2, m2, 16 + pw + 16)]):
        oy = 104
        im.paste(pim, (ox, oy))
        d.rectangle([ox - 1, oy - 1, ox + pw, oy + ph], outline=BORDER, width=1)
        for txt, lx, ly in m['labels']:
            if ly < 16 or ly > ph - 16 or lx < 20 or lx > pw - 20: continue
            col = RED if 'GATE' in txt or 'BACK DOOR' in txt or 'SWOLLEN' in txt or 'GUTTER' in txt else CYAN if 'VEND' in txt or 'SIGN' in txt or 'LAMP' in txt or 'SHOJI' in txt else (188, 196, 204)
            pill(d, ox + lx, oy + ly, txt, font=FX, bg=(10, 14, 19), fg=TXT, bd=col, px=4, py=2)
        draw_cams(d, m['cams'], ox, oy)
        # Scale bar
        sx, sy = ox + 20, oy + ph - 24
        if idx == 0:
            px10 = abs(m['s10'][0] - m['s0'][0])
            for k in range(5):
                d.rectangle([sx + k * px10 / 5, sy, sx + (k + 1) * px10 / 5, sy + 7], fill=TXT if k % 2 == 0 else BG, outline=TXT)
            for t, f in [('0m', 0), ('5m', 0.5), ('10m', 1)]:
                d.text((sx + px10 * f, sy - 9), t, font=FX, fill=TXT, anchor='mm')
        else:
            px5 = abs(m['s5'][0] - m['s0'][0])
            for k in range(5):
                d.rectangle([sx + k * px5 / 5, sy, sx + (k + 1) * px5 / 5, sy + 7], fill=TXT if k % 2 == 0 else BG, outline=TXT)
            for t, f in [('0m', 0), ('2.5m', 0.5), ('5m', 1)]:
                d.text((sx + px5 * f, sy - 9), t, font=FX, fill=TXT, anchor='mm')
    # Compass on 2F panel
    nx, ny = 16 + pw + 16 + pw - 36, 104 + 38
    d.ellipse([nx - 18, ny - 18, nx + 18, ny + 18], fill=(16, 22, 30), outline=GOLD, width=2)
    d.polygon([(nx, ny - 12), (nx - 5, ny + 2), (nx + 5, ny + 2)], fill=GOLD)
    d.text((nx, ny + 26), 'N', font=FB, fill=GOLD, anchor='mm')

    # Footer: 6-step escape legend + continuity rules
    fy = 104 + ph + 16
    d.rectangle([16, fy, cw - 16, fy + foot], fill=PANEL, outline=BORDER, width=1)
    d.text((30, fy + 12), 'FIXED RAID ESCAPE ROUTE (s39-s49, RED = JACK | CYAN = GUNMEN) & CONTINUITY RULES', font=FH, fill=RED)
    left_lines = [
        '1. s39: Jack hears gravel, peers out 2F NORTH window at 4 black sedans & 8 masked men (SMGs) -> grabs Sakai receipts.',
        '2. s41: Gunmen climb stairs (E); Jack sprints SOUTH down 2F hall -> gunfire stitches RIGHT-hand (W) shoji screens.',
        '3. s42: Jack bars 2F bath door (S end) and forces the high swollen frosted window above the deep wooden hinoki tub.',
        '4. s43-44: Drops onto sloping 1F tin kitchen roof -> catches gutter -> swings into bolted-open 1F BACK DOOR -> kitchen.',
        '5. s45-46: Kills lobby light switch at corridor mouth (ONLY blue CRT baseball TV stays lit) -> drops gunman -> Nodas to pantry.',
        '6. s47-49: Out back door -> mud yard -> crooked pale wooden-slat pickup (cracked windscreen) -> smashes FARM GATE -> track.',
    ]
    for i, t in enumerate(left_lines):
        d.text((30, fy + 38 + i * 19), t, font=FR, fill=TXT)
    right_lines = [
        'CANON SCREEN-DIRECTION LOCK (facing S from highway):',
        '- LEFT (East +x): half-dead pole sign (L dead, R lit),',
        '  reception counter + keyring case, stairs, pantry door.',
        '- RIGHT (West -x): cold-cyan vending machine + bin,',
        '  pink rotary payphone, baseball CRT, kitchen, 2F shoji.',
        '- Mrs. Noda: teal work shirt + beige apron (23 Oct lock).',
    ]
    rx = cw // 2 + 120
    for i, t in enumerate(right_lines):
        d.text((rx, fy + 38 + i * 19), t, font=FB if i == 0 else FR, fill=GOLD if i == 0 else MUT)
    save(im, 'inn-plan.jpg')

# 2 & 3. Views & Shots (4x3)
def build_grid(sub, out_name, title, subtitle):
    tw, th = 490, 276; pad = 10; cap_h = 26; cols, rows = 4, 3
    cw = 16 + cols * tw + (cols - 1) * pad + 16
    ch = 82 + rows * (th + cap_h) + (rows - 1) * pad + 16
    im = Image.new('RGB', (cw, ch), BG)
    d = header(im, title, subtitle)
    for i in range(12):
        fi, m = ld(sub, i)
        r, c = divmod(i, cols)
        x = 16 + c * (tw + pad); y = 82 + r * (th + cap_h + pad)
        im.paste(fi.resize((tw, th), Image.Resampling.LANCZOS), (x, y))
        d.rectangle([x, y, x + tw - 1, y + th + cap_h - 1], outline=BORDER, width=1)
        d.rectangle([x + 1, y + th, x + tw - 2, y + th + cap_h - 2], fill=PANEL)
        col = RED if m['id'] == 'I11' else GREEN if m['id'] in ('I1', 'I7', 'I10', 'I12') else GOLD
        d.text((x + 8, y + th + 6), f"{m['id']}: {m['name']} ({m['mm']}mm)", font=FX, fill=col)
    save(im, out_name)

# 4. Blocking (5x2)
def build_blocking():
    tw, th = 360, 390; pad = 10; cap_h = 28; cols, rows = 5, 2
    cw = 16 + cols * tw + (cols - 1) * pad + 16
    ch = 82 + rows * (th + cap_h) + (rows - 1) * pad + 16
    im = Image.new('RGB', (cw, ch), BG)
    d = header(im, 'THE ROADSIDE INN - STORY & RAID BLOCKING (10 STAGES)',
               'Auto-sliced 1F / 2F north-up diagrams from arrival (s31) through blackout & farm-gate escape (s49)')
    for i in range(10):
        fi, m = ld('block', i); ow, oh = fi.size
        r, c = divmod(i, cols)
        x = 16 + c * (tw + pad); y = 82 + r * (th + cap_h + pad)
        im.paste(fi.resize((tw, th), Image.Resampling.LANCZOS), (x, y))
        for ch_info in m['chars']:
            rx0, ry0 = ch_info['p'][0], ch_info['p'][1]
            if rx0 < 12 or rx0 > ow - 12 or ry0 < 12 or ry0 > oh - 12: continue
            px = x + rx0 * tw / ow; py = y + ry0 * th / oh
            tag = ch_info['tag']
            cc = CYAN if tag == 'J' else RED if tag == 'G' else GOLD
            d.ellipse([px - 10, py - 10, px + 10, py + 10], fill=cc, outline=(10, 14, 18), width=2)
            d.text((px, py), tag, font=FX, fill=(10, 14, 18), anchor='mm')
        bx = x + tw - 6
        for bd in reversed(m.get('badges', [])):
            bb = d.textbbox((0, 0), bd, font=FX, anchor='mm')
            bw = (bb[2] - bb[0]) + 10
            pill(d, bx - bw / 2, y + 15, bd, font=FX, bg=(10, 14, 20), fg=TXT, bd=GOLD, px=4, py=2)
            bx -= bw + 3
        d.rectangle([x, y, x + tw - 1, y + th + cap_h - 1], outline=BORDER, width=1)
        d.rectangle([x + 1, y + th, x + tw - 2, y + th + cap_h - 2], fill=PANEL)
        d.text((x + 8, y + th + 7), f"{i}. {m['name']}", font=FB, fill=RED if 's4' in m['id'] or 's39' in m['id'] else GOLD)
    save(im, 'inn-blocking.jpg')

# 5. Overviews (2x2)
def build_over():
    tw, th = 820, 462; pad = 12; cap_h = 28
    cw = 16 + 2 * tw + pad + 16; ch = 82 + 2 * (th + cap_h) + pad + 16
    im = Image.new('RGB', (cw, ch), BG)
    d = header(im, 'THE ROADSIDE INN - 3D CUTAWAY & EXTERIOR OVERVIEWS',
               'Front storm exterior, SW 1F+2F cutaway w/ escape ribbon, 1F-only lobby/kitchen, and back yard tin roof')
    for i in range(4):
        fi, m = ld('over', i)
        r, c = divmod(i, 2)
        x = 16 + c * (tw + pad); y = 82 + r * (th + cap_h + pad)
        im.paste(fi.resize((tw, th), Image.Resampling.LANCZOS), (x, y))
        d.rectangle([x, y, x + tw - 1, y + th + cap_h - 1], outline=BORDER, width=1)
        d.rectangle([x + 1, y + th, x + tw - 2, y + th + cap_h - 2], fill=PANEL)
        d.text((x + 10, y + th + 7), m['cap'], font=FB, fill=GOLD)
    save(im, 'inn-over.jpg')

# 6. Audit (8 pairs, 2x4)
def build_audit():
    pairs = [
        ('public/film/img/roadside/style-sheets/loc-inn-front.jpg', 0, 'OK', 'loc-inn-front -> I1: Gable porch, sign L, vending R'),
        ('public/film/img/roadside/style-sheets/loc-lobby.jpg', 1, 'OK', 'loc-lobby -> I2: Counter/keys L, stairs, pink phone/CRT R'),
        ('public/film/img/roadside/s35/35-01-mr-noda-asleep.jpg', 2, 'DRIFT', 's35/35-01 -> I3: Still shifts pink phone L (locked R)'),
        ('public/film/img/roadside/style-sheets/loc-corridor-kitchen.jpg', 3, 'OK', 'loc-corridor -> I4: Pantry L, kitchen pans R, open door'),
        ('public/film/img/roadside/s34/34-01-twenty-years-of-januaries.jpg', 5, 'OK', 's34/34-01 -> I6: Corkboard receipts, low table & futon'),
        ('public/film/img/roadside/style-sheets/loc-upstairs-bath.jpg', 7, 'OK', 'loc-upstairs -> I8: Doors L, shoji R, 2 steps -> bath'),
        ('public/film/img/roadside/s33/33-02-the-deep-wooden-tub.jpg', 8, 'OK', 's33/33-02 -> I9: Hinoki tub, wood stool, blue bucket'),
        ('public/film/img/roadside/style-sheets/loc-back-yard.jpg', 9, 'OK', 'loc-back-yard -> I10: 2F bath win, tin roof, lamp, truck'),
    ]
    pw, ph = 420, 236; gap = 4; cap_h = 26; pad = 12
    cw = 16 + 2 * (pw * 2 + gap) + pad + 16; ch = 82 + 4 * (ph + cap_h) + 3 * pad + 16
    im = Image.new('RGB', (cw, ch), BG)
    d = header(im, 'THE ROADSIDE INN - STYLE SHEET VS. 3D AUDIT (8 PAIRS)',
               'Left: roadside/ style sheet or still | Right: matched inn.js render | 7 OK, 1 DRIFT (s35 pink phone side)')
    for i, (rel, si, status, note) in enumerate(pairs):
        r, c = divmod(i, 2)
        x = 16 + c * (pw * 2 + gap + pad); y = 82 + r * (ph + cap_h + pad)
        sp = os.path.join(REPO, rel)
        if os.path.exists(sp):
            im.paste(ImageOps.fit(Image.open(sp).convert('RGB'), (pw, ph), Image.Resampling.LANCZOS), (x, y))
        gb, _ = ld('stills', si)
        im.paste(gb.resize((pw, ph), Image.Resampling.LANCZOS), (x + pw + gap, y))
        d.rectangle([x, y, x + pw * 2 + gap - 1, y + ph + cap_h - 1], outline=BORDER, width=1)
        d.rectangle([x + 1, y + ph, x + pw * 2 + gap - 2, y + ph + cap_h - 2], fill=PANEL)
        sc = GREEN if status == 'OK' else RED
        pill(d, x + 32, y + ph + cap_h / 2, status, font=FX, bg=sc, fg=(10, 14, 18), bd=sc, px=6, py=2)
        d.text((x + 68, y + ph + 6), note, font=FR, fill=TXT)
    save(im, 'inn-audit.jpg')

build_plan()
build_grid('views', 'inn-views.jpg', 'THE ROADSIDE INN - EMPTY CAMERA VIEWS (I1-I12)', 'Empty set camera verification (gold=interior, green=exterior, red=blackout)')
build_grid('stills', 'inn-shots.jpg', 'THE ROADSIDE INN - STAGED STORY SHOTS (I1-I12)', 'Staged verification frames from arrival (s31) through blackout (s45) & gate escape (s49)')
build_blocking()
build_over()
build_audit()
