#!/usr/bin/env python3
"""Build 6 labelled guide sheets for Kaneko's New Noodle Bar (s100 & final_scene_new).

Usage:
  python3 kaneko-new-sheets.py /tmp/knew-render takes/greybox-guides
"""
import json, math, os, sys
from PIL import Image, ImageDraw, ImageFont, ImageOps

SRC = sys.argv[1] if len(sys.argv) > 1 else '/tmp/knew-render'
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

FT = load_font(26, True); FS = load_font(13); FH = load_font(14, True)
FB = load_font(12, True); FR = load_font(11.5); FX = load_font(10.5, True)
BG = (13, 18, 24); PANEL = (18, 25, 33); BORDER = (54, 68, 82)
GOLD = (242, 190, 104); CYAN = (118, 196, 240); GREEN = (118, 214, 152)
RED = (232, 104, 96); TXT = (228, 224, 216); MUT = (156, 172, 186)

def header(im, title, sub):
    d = ImageDraw.Draw(im)
    d.text((18, 14), title, font=FT, fill=GOLD)
    d.text((18, 46), sub, font=FS, fill=MUT)
    d.line([(0, 68), (im.width, 68)], fill=GOLD, width=2)
    return d

def pill(d, cx, cy, txt, font=FX, bg=(12, 16, 22), fg=TXT, bd=GOLD, px=6, py=4):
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

def dim_bar(d, x0, y0, x1, y1, txt, col=CYAN):
    d.line([(x0, y0), (x1, y1)], fill=col, width=1)
    if abs(x1 - x0) > abs(y1 - y0):
        d.line([(x0, y0 - 5), (x0, y0 + 5)], fill=col, width=1)
        d.line([(x1, y1 - 5), (x1, y1 + 5)], fill=col, width=1)
    else:
        d.line([(x0 - 5, y0), (x0 + 5, y0)], fill=col, width=1)
        d.line([(x1 - 5, y1), (x1 + 5, y1)], fill=col, width=1)
    pill(d, (x0 + x1) / 2, (y0 + y1) / 2, txt, font=FX, bg=(10, 15, 20), fg=TXT, bd=col, px=5, py=3)

# 1. Floor Plan
def build_plan():
    pim, m = ld('plan', 0)
    pw, ph = pim.size
    side = 480
    cw, ch = 16 + pw + 16 + side + 16, 82 + ph + 20
    im = Image.new('RGB', (cw, ch), BG)
    d = header(im, "KANEKO'S NEW NOODLE BAR (s100) - LOCKED FLOOR PLAN",
               "Brick railway arch near Kanda Station | 5.60 x 5.20 m clear (29.1 m2), H = 3.15 m | North UP | World (67.0, 0.14, -49.0)")
    ox, oy = 16, 82
    im.paste(pim, (ox, oy))
    d.rectangle([ox - 1, oy - 1, ox + pw, oy + ph], outline=BORDER, width=1)

    p = {k: (ox + v[0], oy + v[1]) for k, v in m['p'].items()}
    # Room labels
    for txt, lx, ly in m['labels']:
        col = GREEN if 'DOOR' in txt or 'GLASS' in txt else CYAN if 'S3' in txt or 'S4' in txt else (180, 188, 196)
        pill(d, ox + lx, oy + ly, txt, font=FX, bg=(10, 14, 19), fg=TXT, bd=col, px=5, py=3)
    # Camera cones
    for c in m['cams']:
        cid = c['id']
        if cid == 'N6': continue
        lbl = 'N1/N6' if cid == 'N1' else cid
        x0, y0 = ox + c['p'][0], oy + c['p'][1]; x1, y1 = ox + c['t'][0], oy + c['t'][1]
        ang = math.atan2(y1 - y0, x1 - x0); L = 52
        col = CYAN if cid in ('N7', 'N8') else GOLD
        d.line([(x0, y0), (x0 + math.cos(ang - 0.34) * L, y0 + math.sin(ang - 0.34) * L)], fill=col, width=2)
        d.line([(x0, y0), (x0 + math.cos(ang + 0.34) * L, y0 + math.sin(ang + 0.34) * L)], fill=col, width=2)
        d.line([(x0, y0), (x0 + math.cos(ang) * L * 0.72, y0 + math.sin(ang) * L * 0.72)], fill=col, width=1)
        pill(d, x0, y0, lbl, font=FX, bg=col, fg=(10, 14, 18), bd=col, px=5, py=3)

    # Dimension bars
    dim_bar(d, p['nw'][0], p['sw'][1] + 28, p['se'][0], p['sw'][1] + 28, '5.60 m CLEAR')
    dim_bar(d, p['nw'][0] - 28, p['nw'][1], p['nw'][0] - 28, p['archW'][1], '1.95 m')
    dim_bar(d, p['nw'][0] - 28, p['archW'][1], p['nw'][0] - 28, p['sw'][1], '3.25 m')
    pill(d, ox + pw - 132, oy + ph - 22, 'N9 -> 9.6 m SE (STREET, 100-03)', font=FX, bg=GREEN, fg=(10, 16, 12), bd=GREEN, px=7, py=4)

    # Scale bar (2 m)
    px2 = p['s2'][0] - p['s0'][0]
    sx, sy = ox + 22, oy + ph - 26
    d.rectangle([sx, sy, sx + px2 / 2, sy + 7], fill=TXT, outline=TXT)
    d.rectangle([sx + px2 / 2, sy, sx + px2, sy + 7], fill=BG, outline=TXT)
    for t, dx in [('0', 0), ('1 m', px2 / 2), ('2 m', px2)]:
        d.text((sx + dx, sy - 10), t, font=FX, fill=TXT, anchor='mm')

    # Compass rose (North UP)
    nx, ny = ox + pw - 42, oy + 44
    d.ellipse([nx - 20, ny - 20, nx + 20, ny + 20], fill=(16, 22, 30), outline=GOLD, width=2)
    d.polygon([(nx, ny - 14), (nx - 6, ny + 2), (nx + 6, ny + 2)], fill=GOLD)
    d.line([(nx, ny + 2), (nx, ny + 13)], fill=GOLD, width=2)
    d.text((nx, ny + 30), 'N', font=FB, fill=GOLD, anchor='mm')

    # Right sidebar
    bx = ox + pw + 16
    d.rectangle([bx, oy, bx + side, oy + ph], fill=PANEL, outline=BORDER, width=1)
    y = oy + 16
    def line(t, font=FR, col=TXT, dy=17, indent=16):
        nonlocal y; d.text((bx + indent, y), t, font=font, fill=col); y += dy
    line('ARCHITECTURE & CONTINUITY RULES', FH, GOLD, 24)
    rules = [
        ('Location (s98 / s100):', 'Brick railway arch gado-shita bay'),
        ('', 'under N-S Yamanote viaduct, just N of Kanda Station.'),
        ('', 'World mount: (67.0, 0.14, -49.0), zero rotation.'),
        ('Brick Arch & Sign:', '3.95 m segmental red-brick arch'),
        ('', 'with 25 radial voussoirs. Faded hand-painted wooden'),
        ('', 'KANEKO sign + noodle bowl hung on twin wires (s1676).'),
        ('Kitchen Galley (N):', 'Corrugated grey metal + dark rear'),
        ('', 'shutter, steaming stockpot, range hood, bowl shelf &'),
        ('', 'silver Showa boombox radio (s100/158, 1676, 1685).'),
        ('Counter & Stools:', 'Dark walnut ledge + raised pass-shelf'),
        ('', 'with 5 main round stools (S1-S5) + 1 spare SE (S6).'),
        ('East Doorway (+x):', '2-panel sliding glass. N open with'),
        ('', '3-panel navy split noren; S closed frosted glass w/'),
        ('', 'taped yellow menu sheet. Twin warm lanterns outside.'),
        ('High Door Shelf:', 'Panasonic CRT TV (Kurose/Ishida news),'),
        ('', 'cardboard box, VHS tapes & black exhaust fan.'),
        ('Known still drifts:', '100-01/05 place a duplicate TV on'),
        ('', 'counter left (locked to door shelf per s100/158/320).'),
        ('', '100-01..05 omit the navy noren (toggleable in viewer).'),
    ]
    for b, r in rules:
        if b:
            d.text((bx + 16, y), '- ' + b, font=FB, fill=TXT)
            tw = d.textlength('- ' + b + ' ', font=FB)
            d.text((bx + 16 + tw, y), r, font=FR, fill=MUT)
        else:
            d.text((bx + 26, y), r, font=FR, fill=MUT)
        y += 16
    y += 10
    d.line([(bx + 14, y), (bx + side - 14, y)], fill=BORDER, width=1); y += 14
    line('CAMERAS (N1-N10) [gold=shipped, cyan=alt, green=ext]', FH, GOLD, 22)
    cams = [
        ('N1', 'Counter Master (s100/158, 161) (27mm)', GOLD),
        ('N2', 'Sign & Steam (s100/1676) (36mm)', GOLD),
        ('N3', 'Doorway Noren (s100/1682) (28mm)', GOLD),
        ('N4', 'TV News & Counter (s100/320) (18mm)', GOLD),
        ('N5', 'Beyond Curtain (gap-1686) (34mm)', GOLD),
        ('N6', 'Alt: Empty Stool (100-01) (27mm)', CYAN),
        ('N7', 'Alt: Jack Silhouette (100-02) (30mm)', CYAN),
        ('N8', 'Alt: Empty Doorway OTS (100-05) (32mm)', CYAN),
        ('N9', 'Alt: Walks Into Rain (100-03) (24mm)', GREEN),
        ('N10', 'Reverse: Kitchen Galley -> Door (24mm)', GOLD),
    ]
    for cid, desc, col in cams:
        d.text((bx + 16, y), cid, font=FB, fill=col)
        d.text((bx + 54, y), desc, font=FR, fill=TXT)
        y += 19
    y += 10
    d.line([(bx + 14, y), (bx + side - 14, y)], fill=BORDER, width=1); y += 14
    line('BOTH ENDINGS SUPPORTED:', FB, GOLD, 18)
    line('Shipped s100: Jack S4, Vera enters & sits S3, leaves yen.', FR, MUT, 16)
    line('Alt final_scene_new: Vera alone S4, Jack hesitates at', FR, MUT, 16)
    line('the doorway (100-02) & walks off into the rain (100-03).', FR, MUT, 16)
    save(im, 'kaneko-new-plan.jpg')

# 2 & 3. Views (5x2) & Shots (5x2)
def build_grid(sub, out_name, title, subtitle):
    tw, th = 440, 248
    pad = 10; cap_h = 26
    cols, rows = 5, 2
    cw = 16 + cols * tw + (cols - 1) * pad + 16
    ch = 82 + rows * (th + cap_h) + (rows - 1) * pad + 16
    im = Image.new('RGB', (cw, ch), BG)
    d = header(im, title, subtitle)
    for i in range(10):
        fi, m = ld(sub, i)
        fi = fi.resize((tw, th), Image.Resampling.LANCZOS)
        r, c = divmod(i, cols)
        x = 16 + c * (tw + pad); y = 82 + r * (th + cap_h + pad)
        im.paste(fi, (x, y))
        d.rectangle([x, y, x + tw - 1, y + th + cap_h - 1], outline=BORDER, width=1)
        d.rectangle([x + 1, y + th, x + tw - 2, y + th + cap_h - 2], fill=PANEL)
        col = GREEN if m['id'] == 'N9' else CYAN if m['id'] in ('N6', 'N7', 'N8') else GOLD
        d.text((x + 8, y + th + 6), f"{m['id']}: {m['name']}", font=FX, fill=col)
    save(im, out_name)

# 4. Blocking (4x2)
def build_blocking():
    tw, th = 420, 420
    pad = 10; cap_h = 30
    cols, rows = 4, 2
    cw = 16 + cols * tw + (cols - 1) * pad + 16
    ch = 82 + rows * (th + cap_h) + (rows - 1) * pad + 16
    im = Image.new('RGB', (cw, ch), BG)
    d = header(im, "KANEKO'S NEW NOODLE BAR - SCENE BLOCKING (8 STAGES)",
               "Top-down north-up blocking covering shipped s100 ending (1-4) and alternate final_scene_new ending (5-7)")
    for i in range(8):
        fi, m = ld('block', i)
        ow, oh = fi.size
        fi = fi.resize((tw, th), Image.Resampling.LANCZOS)
        r, c = divmod(i, cols)
        x = 16 + c * (tw + pad); y = 82 + r * (th + cap_h + pad)
        im.paste(fi, (x, y))
        for ch_info in m['chars']:
            px = x + ch_info['p'][0] * tw / ow; py = y + ch_info['p'][1] * th / oh
            cc = GOLD if ch_info['tag'] == 'K' else CYAN if ch_info['tag'] == 'J' else RED
            d.ellipse([px - 11, py - 11, px + 11, py + 11], fill=cc, outline=(10, 14, 18), width=2)
            d.text((px, py), ch_info['tag'], font=FX, fill=(10, 14, 18), anchor='mm')
        bx = x + tw - 8
        for bd in reversed(m.get('badges', [])):
            bb = d.textbbox((0, 0), bd, font=FX, anchor='mm')
            bw = (bb[2] - bb[0]) + 10
            pill(d, bx - bw / 2, y + 16, bd, font=FX, bg=(10, 14, 20), fg=TXT, bd=GOLD, px=5, py=3)
            bx -= bw + 4
        d.rectangle([x, y, x + tw - 1, y + th + cap_h - 1], outline=BORDER, width=1)
        d.rectangle([x + 1, y + th, x + tw - 2, y + th + cap_h - 2], fill=PANEL)
        col = CYAN if m['id'].startswith('alt-') else GOLD
        d.text((x + 8, y + th + 8), f"{i}. {m['name']}", font=FB, fill=col)
    save(im, 'kaneko-new-blocking.jpg')

# 5. Overviews (2x2)
def build_over():
    tw, th = 820, 462
    pad = 12; cap_h = 28
    cw = 16 + 2 * tw + pad + 16; ch = 82 + 2 * (th + cap_h) + pad + 16
    im = Image.new('RGB', (cw, ch), BG)
    d = header(im, "KANEKO'S NEW NOODLE BAR - 3D CUTAWAY & VIADUCT OVERVIEWS",
               "SW hero cutaway, SE reverse (alt ending), NW kitchen galley, and exterior 3-bay brick railway arch street")
    for i in range(4):
        fi, m = ld('over', i)
        fi = fi.resize((tw, th), Image.Resampling.LANCZOS)
        r, c = divmod(i, 2)
        x = 16 + c * (tw + pad); y = 82 + r * (th + cap_h + pad)
        im.paste(fi, (x, y))
        d.rectangle([x, y, x + tw - 1, y + th + cap_h - 1], outline=BORDER, width=1)
        d.rectangle([x + 1, y + th, x + tw - 2, y + th + cap_h - 2], fill=PANEL)
        d.text((x + 10, y + th + 7), m['cap'], font=FB, fill=GOLD)
    save(im, 'kaneko-new-over.jpg')

# 6. Audit (8 still vs grey-box pairs, 2x4)
def build_audit():
    pairs = [
        ('public/film/img/s100/158-the-third-stool.jpg', 0, 'OK', 's100/158 -> N1: Arch, sign, boombox, TV & doorway match'),
        ('public/film/img/s100/1676-the-kaneko-sign.jpg', 1, 'OK', 's100/1676 -> N2: KANEKO sign, steam pot & bulb match'),
        ('public/film/img/s100/1682-the-curtain-moves.jpg', 2, 'OK', 's100/1682 -> N3: Vera parts 3-panel navy noren + clip'),
        ('public/film/img/s100/320-the-news-nobody-watches.jpg', 3, 'OK', 's100/320 -> N4: High door-shelf CRT TV Kurose/Ishida'),
        ('public/film/img/s100/gap-1686-beyond-the-curtain.png', 4, 'OK', 'gap-1686 -> N5: Wet street & lit warm opposite window'),
        ('public/film/img/final_scene_new/100-01-the-empty-stool.jpg', 5, 'DRIFT', '100-01 -> N6: Alt still moves TV left & hides noren'),
        ('public/film/img/final_scene_new/100-02-his-silhouette-in-the-doorway.jpg', 6, 'MINOR', '100-02 -> N7: Jack doorway silhouette (noren omitted)'),
        ('public/film/img/final_scene_new/100-03-into-the-rain.jpg', 8, 'OK', '100-03 -> N9: Brick arch + lanterns L, viaduct piers R'),
    ]
    pw, ph = 420, 236; gap = 4; cap_h = 26; pad = 12
    cw = 16 + 2 * (pw * 2 + gap) + pad + 16
    ch = 82 + 4 * (ph + cap_h) + 3 * pad + 16
    im = Image.new('RGB', (cw, ch), BG)
    d = header(im, "KANEKO'S NEW NOODLE BAR - FILM STILL VS. 3D AUDIT (8 PAIRS)",
               "Left: canonical s100 / final_scene_new still | Right: matched kaneko-new.js camera render | 6 OK, 1 MINOR, 1 DRIFT")
    for i, (rel, si, status, note) in enumerate(pairs):
        r, c = divmod(i, 2)
        x = 16 + c * (pw * 2 + gap + pad); y = 82 + r * (ph + cap_h + pad)
        sp = os.path.join(REPO, rel)
        if os.path.exists(sp):
            st = ImageOps.fit(Image.open(sp).convert('RGB'), (pw, ph), Image.Resampling.LANCZOS)
            im.paste(st, (x, y))
        gb, _ = ld('stills', si)
        im.paste(gb.resize((pw, ph), Image.Resampling.LANCZOS), (x + pw + gap, y))
        d.rectangle([x, y, x + pw * 2 + gap - 1, y + ph + cap_h - 1], outline=BORDER, width=1)
        d.rectangle([x + 1, y + ph, x + pw * 2 + gap - 2, y + ph + cap_h - 2], fill=PANEL)
        sc = GREEN if status == 'OK' else GOLD if status == 'MINOR' else RED
        pill(d, x + 32, y + ph + cap_h / 2, status, font=FX, bg=sc, fg=(10, 14, 18), bd=sc, px=6, py=2)
        d.text((x + 68, y + ph + 6), note, font=FR, fill=TXT)
    save(im, 'kaneko-new-audit.jpg')

build_plan()
build_grid('views', 'kaneko-new-views.jpg', "KANEKO'S NEW NOODLE BAR - EMPTY CAMERA VIEWS (N1-N10)",
           "Empty set camera checks covering shipped s100 (gold), alternate final_scene_new (cyan), and viaduct exterior (green)")
build_grid('stills', 'kaneko-new-shots.jpg', "KANEKO'S NEW NOODLE BAR - STAGED STORY SHOTS (N1-N10)",
           "Staged blocking verification frames for both shipped s100 & alternate final_scene_new endings")
build_blocking()
build_over()
build_audit()
