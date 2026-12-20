#!/usr/bin/env python3
"""Build crisp labelled sheets for the unified 3D Boso Coast map (s28-s50 + s59).

Usage:
  python3 boso-sheets.py /tmp/boso-render takes/greybox-guides
"""
import json
import math
import os
import sys
from PIL import Image, ImageDraw, ImageFont

BG = (9, 14, 20)
PANEL = (14, 21, 28)
BORDER = (50, 68, 80)
INK = (232, 238, 242)
MUTED = (152, 170, 180)
GOLD = (242, 198, 102)
CYAN = (110, 226, 240)
RED = (255, 82, 92)

def load_font(size, bold=False):
    paths = (
        ['/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf', '/tmp/fonts/LiberationSans-Bold.ttf']
        if bold else
        ['/usr/share/fonts/truetype/dejavu/DejaVuSans.ttf', '/tmp/fonts/LiberationSans-Regular.ttf']
    )
    for p in paths:
        if os.path.exists(p):
            return ImageFont.truetype(p, size)
    return ImageFont.load_default()

F_TITLE = load_font(22, True)
F_SUB = load_font(12, False)
F_H2 = load_font(14, True)
F_CAP = load_font(13, True)
F_SMB = load_font(11, True)
F_SM = load_font(11, False)
F_XS = load_font(10, False)

def clean(s):
    return str(s).replace('–', '-').replace('—', '-').replace('→', '->').replace('←', '<-').replace('↔', '<->').replace('’', "'")

def hex_rgb(h):
    h = h.lstrip('#')
    return tuple(int(h[i:i + 2], 16) for i in (0, 2, 4))

def header(draw, W, title, sub):
    draw.rectangle([0, 0, W, 72], fill=(6, 10, 15))
    draw.line([0, 72, W, 72], fill=GOLD, width=2)
    draw.text((22, 14), clean(title), font=F_TITLE, fill=GOLD)
    draw.text((22, 44), clean(sub), font=F_SUB, fill=MUTED)

def pill(draw, x, y, text, fg=INK, bg=(10, 15, 22), border=GOLD, font=F_XS, anchor='mm', pad_x=6, pad_y=2):
    text = clean(text)
    bb = draw.textbbox((0, 0), text, font=font)
    tw, th = bb[2] - bb[0], bb[3] - bb[1]
    rw, rh = tw + pad_x * 2, th + pad_y * 2
    if anchor == 'mm':
        x0, y0 = x - rw / 2, y - rh / 2
    elif anchor == 'lm':
        x0, y0 = x, y - rh / 2
    elif anchor == 'rm':
        x0, y0 = x - rw, y - rh / 2
    else:
        x0, y0 = x, y
    draw.rounded_rectangle([x0, y0, x0 + rw, y0 + rh], radius=4, fill=bg, outline=border, width=1)
    draw.text((x0 + pad_x, y0 + pad_y - bb[1]), text, font=font, fill=fg)

def dashed_rect(draw, x0, y0, x1, y1, col, dash=8, gap=6, width=2):
    def seg(ax, ay, bx, by):
        L = math.hypot(bx - ax, by - ay)
        if L < 1:
            return
        t = 0
        while t < L:
            t2 = min(L, t + dash)
            draw.line([ax + (bx - ax) * t / L, ay + (by - ay) * t / L,
                       ax + (bx - ax) * t2 / L, ay + (by - ay) * t2 / L], fill=col, width=width)
            t += dash + gap
    seg(x0, y0, x1, y0); seg(x1, y0, x1, y1); seg(x1, y1, x0, y1); seg(x0, y1, x0, y0)

def draw_compass(draw, cx, cy, r=24):
    draw.ellipse([cx - r, cy - r, cx + r, cy + r], fill=(10, 15, 22), outline=BORDER, width=2)
    draw.polygon([(cx, cy - r + 5), (cx - 6, cy + 4), (cx, cy), (cx + 6, cy + 4)], fill=RED)
    draw.text((cx - 4, cy - r - 14), 'N', font=F_SMB, fill=GOLD)

def draw_scale(draw, x, y, ppm, meters, step):
    px = meters * ppm
    draw.rectangle([x - 8, y - 20, x + px + 14, y + 14], fill=(10, 15, 22), outline=BORDER, width=1)
    n = int(meters // step)
    for i in range(n):
        c = INK if i % 2 == 0 else (58, 72, 82)
        draw.rectangle([x + i * px / n, y - 2, x + (i + 1) * px / n, y + 6], fill=c, outline=INK)
    for i in range(n + 1):
        draw.text((x + i * px / n - 6, y - 16), f'{i * step}m', font=F_XS, fill=INK)

def draw_cams(draw, ox, oy, cams, ids=None, pw=None, ph=None):
    for c in cams:
        if ids and c['id'] not in ids:
            continue
        rx, ry = c['p'][0], c['p'][1]
        if pw is not None and ph is not None and not (12 <= rx <= pw - 12 and 12 <= ry <= ph - 12):
            continue
        px, py = ox + rx, oy + ry
        tx, ty = ox + c['t'][0], oy + c['t'][1]
        dx, dy = tx - px, ty - py
        L = math.hypot(dx, dy)
        if L > 1:
            ex, ey = px + dx / L * min(44, L), py + dy / L * min(44, L)
            draw.line([px, py, ex, ey], fill=GOLD, width=2)
        tag = c['short'].split()[0]
        pill(draw, px, py, tag, (12, 16, 20), bg=GOLD, border=(24, 28, 32), font=F_XS, pad_x=4, pad_y=2)

def make_master_plan(src, out):
    im = Image.open(os.path.join(src, 'plan', 'f0000.png')).convert('RGB')
    meta = json.load(open(os.path.join(src, 'plan', 'f0000.json')))
    pw, ph = im.size
    pad, side_w = 18, 490
    W, H = pad + pw + pad + side_w + pad, 74 + pad + ph + pad
    canvas = Image.new('RGB', (W, H), BG)
    draw = ImageDraw.Draw(canvas)
    header(draw, W,
           "NOBODY'S WITNESS - UNIFIED 3D BOSO COAST MAP (s28-s50 + s59)",
           'North UP (-z) | Pacific Ocean EAST (+x) | Fishing Town & Mrs. Sakai (E) -> Country Highway -> Roadside Inn (W) -> Tokyo NW')

    ox, oy = pad, 74 + pad
    canvas.paste(im, (ox, oy))
    draw.rectangle([ox - 1, oy - 1, ox + pw + 1, oy + ph + 1], outline=BORDER, width=2)

    # Footprint boxes for key zones
    for p in meta['places']:
        if p['id'] in ('inn-lobby', 'inn-kitchen', 'inn-2f'):
            continue
        col = hex_rgb(p['color'])
        (ax, ay), (bx, by) = p['rect']
        x0, x1, y0, y1 = ox + min(ax, bx), ox + max(ax, bx), oy + min(ay, by), oy + max(ay, by)
        if p['link'] == 'district':
            dashed_rect(draw, x0, y0, x1, y1, col, width=2)
        else:
            draw.rectangle([x0, y0, x1, y1], outline=col, width=2)

    # Zone labels
    offsets = {
        'town': (0, 215, 'mm'),
        'sakai': (-110, -28, 'rm'),
        'inn-front': (-28, -124, 'mm'),
        'inn-yard': (98, 46, 'lm'),
    }
    for p in meta['places']:
        if p['id'] not in offsets:
            continue
        col = hex_rgb(p['color'])
        cx, cy = ox + p['centerPx'][0], oy + p['centerPx'][1]
        dx, dy, anc = offsets[p['id']]
        lx, ly = cx + dx, cy + dy
        draw.line([cx, cy, lx, ly], fill=col, width=2)
        draw.ellipse([cx - 3, cy - 3, cx + 3, cy + 3], fill=col)
        pill(draw, lx, ly, f"{p['name']} [{p['scenes']}]", col, border=col, font=F_SMB, anchor=anc)

    anc = meta['anchors']
    def tag(k, txt, col=(195, 216, 228), dx=0, dy=0):
        if k in anc:
            pill(draw, ox + anc[k][0] + dx, oy + anc[k][1] + dy, txt, col, bg=(12, 18, 25), border=(72, 96, 112), font=F_XS)

    tag('pacific', 'PACIFIC OCEAN (EAST)', (148, 214, 240))
    tag('steps', 'SEA WALL STEPS + 4 BOATS', (168, 224, 244), dy=32)
    tag('highway', 'COUNTRY HIGHWAY (s30)', (210, 224, 232), dy=-22)
    tag('tokyoArrow', '<- TO TOKYO (~75 km NW)', GOLD, dx=32, dy=-22)
    tag('compress', 'COMPRESSED INLAND DRIVE', (198, 214, 226), dy=160)
    tag('paddies', 'BLACK RICE PADDIES', (168, 196, 168))
    tag('farmTrack', 'FARM TRACK -> HWY (s49)', (255, 138, 138), dx=-48)
    tag('poleSign', 'HALF-DEAD SIGN', GOLD, dx=66, dy=-12)

    draw_scale(draw, ox + 26, oy + ph - 32, meta['pxPerM'], 40, 10)
    draw_compass(draw, ox + pw - 42, oy + 52, 24)

    # Sidebar
    rx, ry = ox + pw + pad, oy
    draw.rectangle([rx, ry, rx + side_w, ry + ph], fill=PANEL, outline=BORDER, width=2)
    y = ry + 14
    draw.text((rx + 16, y), 'ALL 8 BOSO COAST LOCATIONS', font=F_H2, fill=GOLD); y += 22
    draw.text((rx + 16, y), 'Companion to Tokyo world.js (s28-s50 + s59 cutaways).', font=F_SM, fill=MUTED); y += 18
    draw.line([rx + 14, y, rx + side_w - 14, y], fill=BORDER, width=1); y += 10

    for i, p in enumerate(meta['places'], 1):
        col = hex_rgb(p['color'])
        draw.rectangle([rx + 14, y, rx + side_w - 14, y + 48], fill=(12, 18, 25), outline=BORDER, width=1)
        draw.rectangle([rx + 14, y, rx + 20, y + 48], fill=col)
        badge = '1:1 SET' if p['link'] == 'exact' else 'COMPRESSED'
        draw.text((rx + 28, y + 4), f"{i}. {clean(p['name'])}", font=F_CAP, fill=col)
        pill(draw, rx + side_w - 20, y + 13, badge, (12, 16, 20) if badge == '1:1 SET' else (210, 232, 245),
             bg=col if badge == '1:1 SET' else (30, 48, 62), border=col, font=F_XS, anchor='rm', pad_x=5, pad_y=2)
        draw.text((rx + 28, y + 20), f"{clean(p['scenes'])} | y={p['y']:.2f} m", font=F_XS, fill=INK)
        draw.text((rx + 28, y + 33), clean(p['note'])[:74], font=F_XS, fill=MUTED)
        y += 53

    y += 4
    draw.line([rx + 14, y, rx + side_w - 14, y], fill=BORDER, width=1); y += 10
    draw.text((rx + 16, y), 'STORY ROUTES & LINKS', font=F_H2, fill=GOLD); y += 22
    for col, dash, lbl in [
        ((245, 193, 86), False, "Jack's drive: Fishing Town -> Hwy -> Inn (s28-s31)"),
        ((255, 68, 72), False, "Jack's Inn Raid escape: 2F -> Roof -> Gate (s39-s49)"),
        ((78, 224, 255), False, '4 black sedans & 8 masked men entry (s38-s42)'),
        ((255, 116, 184), True, 'Phone links to Tokyo (s35/45 payphone, s59 house)'),
    ]:
        if dash:
            for k in range(0, 34, 9):
                draw.line([rx + 18 + k, y + 6, rx + 24 + k, y + 6], fill=col, width=3)
        else:
            draw.line([rx + 18, y + 6, rx + 52, y + 6], fill=col, width=4)
        draw.text((rx + 62, y), lbl, font=F_SM, fill=INK); y += 18

    y += 6
    draw.line([rx + 14, y, rx + side_w - 14, y], fill=BORDER, width=1); y += 10
    draw.text((rx + 16, y), 'CONTINUITY RECONCILIATION NOTES', font=F_H2, fill=GOLD); y += 20
    for ln in [
        '- Compass: North UP (-z), Pacific Ocean EAST (+x).',
        '  Matches s28/203 (houses left, car broadside, sea right)',
        '  and roadside/style-sheets/continuity.md.',
        '- Inn locked to continuity.md & loc-*.jpg sheets:',
        '  * 2F Bath at south end of 2F hall (over 1F tin roof)',
        '    so s42-43 escape works (note: s33/206 put bath 1F).',
        '  * Lobby counter E/left, pink payphone & CRT W/right',
        '    (note: shipped s32/32-00 flipped left/right).',
        '  * Vending machine W/right of door (s31/31-00 left).',
        '  * Pickup is pale & muddy (s37/49 stills show darker).',
        '- Dashed grey band = compressed inland drive (km).',
        '- Open boso-view.html for live 3D & 7 stage presets.',
    ]:
        draw.text((rx + 16, y), ln, font=F_SM, fill=INK if ln.startswith('-') else MUTED); y += 16

    p = os.path.join(out, 'boso-plan.jpg')
    canvas.save(p, quality=92, optimize=True)
    print(f'wrote {p} ({canvas.size[0]}x{canvas.size[1]})')

def make_inn_plan(src, out):
    im1 = Image.open(os.path.join(src, 'plan', 'f0001.png')).convert('RGB')
    m1 = json.load(open(os.path.join(src, 'plan', 'f0001.json')))
    im2 = Image.open(os.path.join(src, 'plan', 'f0002.png')).convert('RGB')
    m2 = json.load(open(os.path.join(src, 'plan', 'f0002.json')))
    pad, cap_h, foot_h = 18, 30, 145
    pw1, ph = im1.size
    pw2 = im2.size[0]
    W = pad + pw1 + pad + pw2 + pad
    H = 74 + pad + cap_h + ph + pad + foot_h + pad
    canvas = Image.new('RGB', (W, H), BG)
    draw = ImageDraw.Draw(canvas)
    header(draw, W,
           "ROADSIDE INN - 1F & 2F ARCHITECTURAL FLOOR PLAN (s31-s49)",
           'North UP (-z) | 1:1 metre scale | Locked to public/film/img/roadside/style-sheets/continuity.md | Main block 10.8 x 9.6 m + 1F kitchen ext.')

    oy = 74 + pad + cap_h
    ox1, ox2 = pad, pad + pw1 + pad
    draw.text((ox1, oy - 22), '1F GROUND FLOOR, GRAVEL LOT & MUDDY YARD (y = 0.00 m)', font=F_H2, fill=GOLD)
    draw.text((ox2, oy - 22), '2F UPPER FLOOR & 1F SLOPING TIN ROOF (y = 2.75 m)', font=F_H2, fill=CYAN)
    canvas.paste(im1, (ox1, oy))
    canvas.paste(im2, (ox2, oy))
    draw.rectangle([ox1 - 1, oy - 1, ox1 + pw1 + 1, oy + ph + 1], outline=BORDER, width=2)
    draw.rectangle([ox2 - 1, oy - 1, ox2 + pw2 + 1, oy + ph + 1], outline=BORDER, width=2)

    def lbl(ox, m, k, txt, col=INK, dx=0, dy=0):
        if k in m['anchors']:
            pill(draw, ox + m['anchors'][k][0] + dx, oy + m['anchors'][k][1] + dy, txt, col, border=col, font=F_XS, pad_x=4, pad_y=2)

    for k, t, c, dx, dy in [
        ('poleSign', 'HALF-DEAD SIGN', GOLD, -58, 0), ('lot', 'WET GRAVEL LOT (4 SEDANS + JACK)', (210, 224, 232), 0, 28),
        ('vend', 'VENDING', CYAN, -18, -16), ('lobby', 'LOBBY', (255, 196, 128), 0, -4),
        ('counter', 'COUNTER+KEYS', GOLD, 58, 0), ('payphone', 'PINK PHONE', (255, 130, 188), -66, -12),
        ('tv', 'BASEBALL CRT', CYAN, -70, 14), ('stairs1', 'STAIRS UP -> S', GOLD, 54, 0),
        ('parlour', 'PARLOUR', MUTED, -14, -38), ('kitchen', '1F KITCHEN', (108, 228, 196), 0, 0),
        ('corridor1', '1F HALL', INK, 0, -18), ('pantry', 'PANTRY (NODAS)', (108, 228, 196), 44, 0),
        ('backDoor', 'BACK DOOR (OPEN)', RED, 66, 0), ('porch', 'PORCH STEP (s37)', GOLD, 56, 16),
        ('yard', 'MUDDY YARD', MUTED, 46, 0), ('pickup', 'PICKUP (CROOKED)', GOLD, -54, -14),
        ('yardLamp', 'YARD LAMP', CYAN, -46, 0), ('gate', 'FARM GATE -> TRACK', RED, 0, 16),
    ]:
        lbl(ox1, m1, k, t, c, dx, dy)
    for k, t, c, dx, dy in [
        ('jackWin', 'JACK WINDOW (s39 POV -> LOT)', GOLD, 0, -24), ('jackRoom', "JACK'S ROOM (s34)", (255, 206, 128), 24, -46),
        ('neRoom', 'SPARE ROOM', MUTED, 0, 0), ('landing2', 'STAIR LANDING', GOLD, 64, 0),
        ('hall2', '2F HALL', INK, 0, 0), ('shoji', 'SHOJI WALL (W)', (255, 132, 132), -56, 0),
        ('swRoom', 'SW ROOM', MUTED, -10, 0), ('bath2', '2F BATH + TUB', CYAN, 0, 0),
        ('bathWin', 'SWOLLEN WINDOW (s42)', RED, 0, 14), ('tinRoof', '1F SLOPING TIN ROOF (s43)', (255, 168, 112), 0, 12),
        ('gutter', 'GUTTER -> DROP TO DOOR', RED, 0, 18),
    ]:
        lbl(ox2, m2, k, t, c, dx, dy)

    draw_cams(draw, ox1, oy, m1['cams'], {'b4-innfront', 'b5-lobby', 'b8-gate'}, pw1, ph)
    draw_cams(draw, ox2, oy, m2['cams'], {'b6-curtain', 'b7-tinroof'}, pw2, ph)
    draw_scale(draw, ox1 + 20, oy + ph - 26, m1['pxPerM'], 10, 2)
    draw_scale(draw, ox2 + 20, oy + ph - 26, m2['pxPerM'], 5, 1)
    draw_compass(draw, ox2 + pw2 - 38, oy + 44, 22)

    # Bottom footer: numbered escape route + continuity locks
    fy = oy + ph + pad
    draw.rectangle([pad, fy, W - pad, H - pad], fill=PANEL, outline=BORDER, width=2)
    draw.text((pad + 18, fy + 12), 'FIXED RAID ESCAPE ROUTE (s39-s49, RED RIBBON) - EVERY BEAT VERIFIED IN 1:1 GEOMETRY', font=F_H2, fill=RED)
    steps = [
        "1. s39: Jack hears gravel, peers out 2F NORTH window at 4 black sedans & 8 masked men -> grabs receipts.",
        "2. s41: Gunmen climb stairs (E); Jack sprints SOUTH down 2F hall -> gunfire stitches RIGHT (west) shoji wall.",
        "3. s42: Jack bars 2F BATH door (south end) and forces the high swollen frosted window above the hinoki tub.",
        "4. s43-44: Drops onto sloping 1F tin kitchen roof -> catches gutter -> swings into 1F BACK DOOR -> PANTRY.",
        "5. s45-46: 1F LOBBY mouth -> kills light switch (blue baseball CRT only) -> drops gunman -> Mr. Noda to pantry.",
        "6. s47-49: Out back door -> dives behind crooked pale pickup -> smashes FARM GATE -> track loops W to highway.",
    ]
    for i, s in enumerate(steps):
        col = 0 if i < 3 else 1
        row = i % 3
        draw.text((pad + 18 + col * (W // 2 - 14), fy + 40 + row * 28), s, font=F_SM, fill=INK)

    p = os.path.join(out, 'boso-inn-plan.jpg')
    canvas.save(p, quality=92, optimize=True)
    print(f'wrote {p} ({canvas.size[0]}x{canvas.size[1]})')

def make_sakai_plan(src, out):
    im = Image.open(os.path.join(src, 'plan', 'f0003.png')).convert('RGB')
    m = json.load(open(os.path.join(src, 'plan', 'f0003.json')))
    pw, ph = im.size
    pad, side_w = 18, 430
    W, H = pad + pw + pad + side_w + pad, 74 + pad + ph + pad
    canvas = Image.new('RGB', (W, H), BG)
    draw = ImageDraw.Draw(canvas)
    header(draw, W,
           "BOSO FISHING TOWN & MRS. SAKAI'S HOUSE - 1:1 PLAN (s28, s29, s59)",
           'North UP (-z) | Pacific Ocean EAST (+x) | Sea wall steps, 4 boats & 6-tatami main room | Boso Coast companion plan')

    ox, oy = pad, 74 + pad
    canvas.paste(im, (ox, oy))
    draw.rectangle([ox - 1, oy - 1, ox + pw + 1, oy + ph + 1], outline=BORDER, width=2)
    for k, t, c, dx, dy in [
        ('kotatsu', 'KOTATSU + TEA', GOLD, 0, -24), ('altar', 'BUTSUDAN ALTAR', GOLD, -58, 12),
        ('sakaiTv', 'CRT TV (OFF)', CYAN, 42, 16), ('laceWin', 'LACE WINDOW', INK, 54, 0),
        ('genkan', 'GENKAN', MUTED, 0, -20), ('sakaiKit', 'KITCHEN', MUTED, -10, 0),
        ('steps', 'SEA WALL STEPS', CYAN, 0, 14), ('slipway', 'SLIPWAY + 4 BOATS', (168, 224, 244), 48, -14),
    ]:
        if k in m['anchors']:
            pill(draw, ox + m['anchors'][k][0] + dx, oy + m['anchors'][k][1] + dy, t, c, border=c, font=F_XS, pad_x=4, pad_y=2)
    draw_cams(draw, ox, oy, m['cams'], {'b1-seawall', 'b2-sakai'}, pw, ph)
    draw_scale(draw, ox + 22, oy + ph - 28, m['pxPerM'], 10, 2)
    draw_compass(draw, ox + pw - 38, oy + 44, 22)

    rx, ry = ox + pw + pad, oy
    draw.rectangle([rx, ry, rx + side_w, ry + ph], fill=PANEL, outline=BORDER, width=2)
    y = ry + 16
    draw.text((rx + 16, y), 'SET NOTES (s28 / s29 / s59)', font=F_H2, fill=GOLD); y += 26
    for ln in [
        '- Compass: North UP (-z), Pacific Ocean EAST (+x).',
        '- s28/203 Sea Wall Steps (B1 looking N):',
        '  * Jack walks down 11 wide weathered concrete steps',
        '    flanked by 4 blue/white fishing boats w/ tarps.',
        "  * Jack's old silver saloon sits broadside on the",
        '    quay terrace directly behind him, facing east.',
        '  * Salt-scoured 1-storey timber houses climb left',
        '    (west); grey Pacific Ocean opens right (east).',
        '- s28/uncut-716 Coastal Road (looking N):',
        '  * Weathered houses left (west), low seawall and',
        '    ocean right (east), low fisherman shed on edge.',
        '- s29/204 Mrs. Sakai House (B2 looking S):',
        '  * 6-tatami room (4.4 x 5.0 m, H 2.65 m).',
        '  * Screen LEFT (east): wide lace-curtain window.',
        '  * Centre: patchwork kotatsu (Mrs. Sakai E, Jack W),',
        '    muted grey CRT TV on low cabinet against S wall.',
        '  * Screen RIGHT (SW): black-and-gold lacquer',
        '    butsudan altar w/ Sakai portrait & receipts drawer',
        '    (KATO RENTAL LOCKERS, UENO - No. 114).',
        '- s59 Empty House Cutaway:',
        '  * Empty room, teacup tipped on its side on tatami,',
        '    beige push-button phone ringing (red LED).',
    ]:
        draw.text((rx + 16, y), ln, font=F_SM, fill=INK if ln.startswith('-') else MUTED); y += 20

    p = os.path.join(out, 'boso-sakai-plan.jpg')
    canvas.save(p, quality=92, optimize=True)
    print(f'wrote {p} ({canvas.size[0]}x{canvas.size[1]})')

def make_grid(src_dir, count, cols, rows, title, sub, out_path, cap_fn, cell_w=960, cell_h=540):
    pad, cap_h = 16, 34
    W = cols * cell_w + (cols + 1) * pad
    H = 74 + rows * (cell_h + cap_h) + (rows + 1) * pad
    canvas = Image.new('RGB', (W, H), BG)
    draw = ImageDraw.Draw(canvas)
    header(draw, W, title, sub)
    for i in range(count):
        im = Image.open(os.path.join(src_dir, f'f{i:04d}.png')).convert('RGB')
        if im.size != (cell_w, cell_h):
            im = im.resize((cell_w, cell_h), Image.Resampling.LANCZOS)
        meta = json.load(open(os.path.join(src_dir, f'f{i:04d}.json')))
        r, c = divmod(i, cols)
        x, y = pad + c * (cell_w + pad), 74 + pad + r * (cell_h + cap_h + pad)
        draw.rectangle([x - 1, y - 1, x + cell_w + 1, y + cell_h + cap_h + 1], fill=PANEL, outline=BORDER, width=2)
        canvas.paste(im, (x, y))
        txt, col = cap_fn(i, meta)
        draw.text((x + 12, y + cell_h + 9), clean(txt), font=F_CAP, fill=col)
    canvas.save(out_path, quality=91, optimize=True)
    print(f'wrote {out_path} ({canvas.size[0]}x{canvas.size[1]})')

def main():
    src, out = sys.argv[1], sys.argv[2]
    os.makedirs(out, exist_ok=True)
    make_master_plan(src, out)
    make_inn_plan(src, out)
    make_sakai_plan(src, out)
    make_grid(
        os.path.join(src, 'over'), 4, 2, 2,
        "NOBODY'S WITNESS - BOSO COAST 3D OVERVIEWS",
        'South hero night cutaway, SE coastal day, inn raid aerial cutaway (2F + escape path), and full shells overcast day',
        os.path.join(out, 'boso-over.jpg'),
        lambda i, m: (f"{i + 1}. {m['title']}", GOLD),
        cell_w=960, cell_h=540,
    )
    make_grid(
        os.path.join(src, 'places'), 8, 4, 2,
        "NOBODY'S WITNESS - ALL 8 BOSO COAST PLACES (IN-WORLD CHECK)",
        'Every Boso Peninsula location (s28-s50 + s59) rendered in its natural scene lighting inside boso.js',
        os.path.join(out, 'boso-places.jpg'),
        lambda i, m: (f"{i + 1}. {m['name']} [{m['scenes']}]", hex_rgb(m['color'])),
        cell_w=540, cell_h=304,
    )
    make_grid(
        os.path.join(src, 'links'), 8, 4, 2,
        "NOBODY'S WITNESS - BOSO COAST CAMERA & SIGHTLINE CHECKS (B1-B8)",
        'Matched to s28/203, s29/204, s30/205, s38/173, loc-lobby.jpg, s39/175, s43/211 + loc-back-yard.jpg, and s49/463',
        os.path.join(out, 'boso-links.jpg'),
        lambda i, m: (m['title'], GOLD),
        cell_w=540, cell_h=304,
    )

if __name__ == '__main__':
    main()
