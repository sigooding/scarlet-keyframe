#!/usr/bin/env python3
"""Build crisp labelled sheets for the unified 3D Tokyo world map (all 22 sets).

Usage:
  python3 world-sheets.py /tmp/world-render takes/greybox-guides
"""
import json
import os
import sys
from PIL import Image, ImageDraw, ImageFont

FONT_DIRS = [
    '/usr/share/fonts/truetype/dejavu',
    '/usr/share/fonts/truetype/liberation',
    '/usr/share/fonts/TTF',
]

def load_font(size, bold=False):
    names = (['DejaVuSans-Bold.ttf', 'LiberationSans-Bold.ttf'] if bold
             else ['DejaVuSans.ttf', 'LiberationSans-Regular.ttf'])
    for d in FONT_DIRS:
        for n in names:
            p = os.path.join(d, n)
            if os.path.exists(p):
                return ImageFont.truetype(p, size)
    return ImageFont.load_default()

F_TITLE = load_font(28, True)
F_SUB = load_font(15, False)
F_H2 = load_font(18, True)
F_CAP = load_font(14, True)
F_SM = load_font(12, False)
F_SMB = load_font(12, True)
F_XS = load_font(11, False)

BG = (11, 16, 22)
PANEL = (18, 25, 33)
BORDER = (54, 70, 82)
GOLD = (242, 198, 102)
INK = (232, 238, 242)
MUTED = (152, 168, 178)

def hex_rgb(h):
    h = h.lstrip('#')
    return tuple(int(h[i:i+2], 16) for i in (0, 2, 4))

def header(draw, w, title, sub):
    draw.rectangle([0, 0, w, 74], fill=(7, 11, 16))
    draw.line([0, 73, w, 73], fill=GOLD, width=2)
    draw.text((22, 13), title, font=F_TITLE, fill=GOLD)
    draw.text((22, 47), sub, font=F_SUB, fill=MUTED)

def pill(draw, x, y, text, fg, bg=(10, 15, 21), border=None, font=F_SMB, anchor='mm', pad_x=7, pad_y=3):
    bb = draw.textbbox((0, 0), text, font=font)
    tw, th = bb[2] - bb[0], bb[3] - bb[1]
    rw, rh = tw + pad_x * 2, th + pad_y * 2
    if anchor == 'mm':
        x0, y0 = x - rw / 2, y - rh / 2
    elif anchor == 'lm':
        x0, y0 = x, y - rh / 2
    elif anchor == 'rm':
        x0, y0 = x - rw, y - rh / 2
    elif anchor == 'mt':
        x0, y0 = x - rw / 2, y
    else:
        x0, y0 = x, y
    draw.rounded_rectangle([x0, y0, x0 + rw, y0 + rh], radius=5, fill=bg, outline=border or fg, width=2)
    draw.text((x0 + pad_x, y0 + pad_y - bb[1]), text, font=font, fill=fg)
    return (x0, y0, x0 + rw, y0 + rh)

def dashed_rect(draw, x0, y0, x1, y1, col, width=2, dash=7, gap=5):
    def seg(ax, ay, bx, by):
        dx, dy = bx - ax, by - ay
        L = max(1e-6, (dx*dx + dy*dy) ** 0.5)
        t = 0.0
        while t < L:
            t2 = min(L, t + dash)
            draw.line([ax + dx*t/L, ay + dy*t/L, ax + dx*t2/L, ay + dy*t2/L], fill=col, width=width)
            t += dash + gap
    seg(x0, y0, x1, y0); seg(x1, y0, x1, y1); seg(x1, y1, x0, y1); seg(x0, y1, x0, y0)

def draw_compass(draw, cx, cy, r=26):
    draw.ellipse([cx - r, cy - r, cx + r, cy + r], fill=(10, 15, 21), outline=GOLD, width=2)
    draw.polygon([(cx, cy - r + 5), (cx - 7, cy + 5), (cx, cy)], fill=(235, 78, 78))
    draw.polygon([(cx, cy - r + 5), (cx + 7, cy + 5), (cx, cy)], fill=(180, 52, 52))
    draw.polygon([(cx, cy + r - 5), (cx - 6, cy + 1), (cx + 6, cy + 1)], fill=(150, 165, 175))
    draw.text((cx - 5, cy - r - 17), 'N', font=F_CAP, fill=GOLD)

def make_plan(src, out):
    im = Image.open(os.path.join(src, 'plan', 'f0000.png')).convert('RGB')
    with open(os.path.join(src, 'plan', 'f0000.json')) as f:
        meta = json.load(f)
    pw, ph = im.size
    side_w = 520
    pad = 18
    W = pw + side_w + pad * 3
    H = ph + 74 + pad * 2
    canvas = Image.new('RGB', (W, H), BG)
    draw = ImageDraw.Draw(canvas)
    header(draw, W,
           "NOBODY'S WITNESS - UNIFIED 3D TOKYO WORLD MAP (ALL 25 SETS)",
           'North UP | True 1:1 metre scale | Kurose 40F & s77a Ave N | Police 1F-3F SW | m18 Walk | 5 Yamanote Arches')

    ox, oy = pad, 74 + pad
    canvas.paste(im, (ox, oy))
    draw.rectangle([ox - 1, oy - 1, ox + pw + 1, oy + ph + 1], outline=BORDER, width=2)

    # Footprint boxes for all 25 mounted sets
    for p in meta['places']:
        col = hex_rgb(p['color'])
        (ax, ay), (bx, by) = p['rect']
        x0, x1 = ox + min(ax, bx), ox + max(ax, bx)
        y0, y1 = oy + min(ay, by), oy + max(ay, by)
        if p['link'] == 'district':
            dashed_rect(draw, x0, y0, x1, y1, col, width=2)
        else:
            draw.rectangle([x0, y0, x1, y1], outline=col, width=2)

    # Clean non-overlapping pill offsets (in pixels relative to projected center)
    offsets = {
        'lane': (-26, -24, 'rm'),
        'bar': (-26, -24, 'rm'),
        's5': (-26, -48, 'rm'),
        's6': (-26, 56, 'rm'),
        'ishida': (78, -6, 'lm'),
        'vera': (-26, 48, 'rm'),
        'mara': (-28, 34, 'rm'),
        'office': (0, 56, 'mm'),
        'rooftop': (0, -48, 'mm'),
        'kurose': (-28, -56, 'rm'),
        'hotel': (-18, -52, 'mm'),
        'breakfast': (24, -20, 'lm'),
        'run': (-120, 44, 'mm'),
        'toto': (-14, 72, 'mm'),
        'hive': (-128, -32, 'rm'),
        'service': (-24, 34, 'rm'),
        'kaneko': (-16, 54, 'mm'),
        'kaneko-new': (30, -8, 'lm'),
        'bridge-car': (32, -8, 'lm'),
        'yakitori': (30, -8, 'lm'),
        'noodle-arch': (30, -8, 'lm'),
        'ueno': (30, -8, 'lm'),
        'pachinko': (34, -22, 'lm'),
        'hive-walk': (-32, 92, 'rm'),
        'kurose-street': (-36, -12, 'rm'),
    }
    for p in meta['places']:
        col = hex_rgb(p['color'])
        cx, cy = ox + p['center'][0], oy + p['center'][1]
        dx, dy, anc = offsets.get(p['id'], (0, 0, 'mm'))
        lx, ly = cx + dx, cy + dy
        if abs(dx) > 25 or abs(dy) > 25:
            draw.line([cx, cy, lx, ly], fill=col, width=2)
            draw.ellipse([cx - 3, cy - 3, cx + 3, cy + 3], fill=col)
        elev = ' (1F)' if p['id'] == 's5' else ' (40F)' if p['id'] == 'kurose' else ' (inside Hive 1F SE)' if p['id'] == 'kaneko' else (f" ({p['y']:.1f}m)" if p['y'] >= 2.0 else '')
        sc_short = 's3-79' if p['id'] == 'vera' else p['scenes'].replace('–', '-')
        tag = f"{p['short']}{elev} [{sc_short}]"
        pill(draw, lx, ly, tag, col, bg=(10, 15, 22), border=col, font=F_SMB, anchor=anc)

    # Infrastructure anchors
    anc = meta['anchors']
    def infra_tag(key, txt, col=(185, 210, 224), dx=0, dy=0):
        if key not in anc:
            return
        x, y = ox + anc[key][0] + dx, oy + anc[key][1] + dy
        pill(draw, x, y, txt, col, bg=(14, 21, 28), border=(78, 102, 118), font=F_XS, anchor='mm', pad_x=5, pad_y=2)

    infra_tag('chuo', 'CHUO ELEVATED BRANCH (E-W, y=4.65m)', (245, 166, 98), dx=-20, dy=-22)
    infra_tag('yamanote', 'YAMANOTE VIADUCT (N-S, x=62..71)', (148, 220, 128), dx=-108, dy=-28)
    infra_tag('kandaSta', 'KANDA STA. CANOPY', (220, 238, 232), dx=-118, dy=0)
    infra_tag('ramp', 'SMOOTH RAMP 4.65 -> 8.60 m (36 m, z=42..78)', (255, 198, 110), dx=-148, dy=0)
    infra_tag('sedan', 'S1 SEDAN (S mouth -> N)', (255, 236, 168), dx=-24, dy=26)
    infra_tag('stationAve', 'STATION AVE (z = 0)', (190, 210, 222), dx=110, dy=20)
    infra_tag('kandaAve', 'KANDA AVE', (190, 210, 222), dx=0, dy=0)
    infra_tag('precinctAve', 'PRECINCT AVE', (150, 198, 232), dx=0, dy=0)

    # Scale bar + compass
    ppm = meta['pxPerM']
    sb_m = 40
    sb_px = sb_m * ppm
    sx, sy = ox + 28, oy + ph - 36
    draw.rectangle([sx - 10, sy - 22, sx + sb_px + 10, sy + 18], fill=(10, 15, 21), outline=BORDER, width=1)
    for i in range(4):
        c = INK if i % 2 == 0 else (58, 72, 82)
        draw.rectangle([sx + i * sb_px / 4, sy - 2, sx + (i + 1) * sb_px / 4, sy + 7], fill=c, outline=INK)
    for i, m in enumerate([0, 10, 20, 30, 40]):
        draw.text((sx + i * sb_px / 4 - 8, sy - 18), f'{m}m', font=F_XS, fill=INK)
    draw_compass(draw, ox + pw - 48, oy + 58, 26)

    # Right sidebar: all 22 places directory + seam honesty legend + route legend
    rx = ox + pw + pad
    ry = oy
    draw.rectangle([rx, ry, rx + side_w, ry + ph], fill=PANEL, outline=BORDER, width=2)
    y = ry + 12
    draw.text((rx + 16, y), 'ALL 25 INTEGRATED 3D SETS', font=F_H2, fill=GOLD); y += 20
    draw.text((rx + 16, y), 'Loaded live from standalone .js modules (true N).', font=F_SM, fill=MUTED); y += 16
    draw.line([rx + 14, y, rx + side_w - 14, y], fill=BORDER, width=1); y += 6

    info_path = os.path.join(src, 'info.json')
    info_data = json.load(open(info_path)) if os.path.exists(info_path) else {}
    stats = info_data.get('stats', {})

    def fit_text(txt, fnt, max_w):
        if draw.textlength(txt, font=fnt) <= max_w:
            return txt
        while len(txt) > 4 and draw.textlength(txt + '...', font=fnt) > max_w:
            txt = txt[:-1]
        return txt.rstrip() + '...'

    for idx, p in enumerate(meta['places'], 1):
        col = hex_rgb(p['color'])
        draw.rectangle([rx + 14, y, rx + side_w - 14, y + 27], fill=(13, 19, 26), outline=BORDER, width=1)
        draw.rectangle([rx + 14, y, rx + 20, y + 27], fill=col)
        badge = '1:1' if p['link'] in ('exact', 'anchor') else 'DIST'
        st = stats.get(p['id'], {})
        mtxt = f" | {st['kept']}m" if 'kept' in st else ''
        sc = 's3-79' if p['id'] == 'vera' else p['scenes'].replace('–', '-')
        draw.text((rx + 26, y + 1), fit_text(f"{idx}. {p['name']} [{sc}]", F_SM, side_w - 92), font=F_SM, fill=col)
        draw.text((rx + 26, y + 14), fit_text(f"{p['id']}.js | y={p['y']:.1f}m{mtxt} - {p['note']}", F_XS, side_w - 92), font=F_XS, fill=MUTED)
        pill(draw, rx + side_w - 18, y + 13, badge,
             (15, 22, 26) if badge == '1:1' else (210, 232, 245),
             bg=col if badge == '1:1' else (30, 48, 62),
             border=col, font=F_XS, anchor='rm', pad_x=4, pad_y=1)
        y += 29

    y += 5
    draw.line([rx + 14, y, rx + side_w - 14, y], fill=BORDER, width=1); y += 10
    draw.text((rx + 16, y), 'STORY ROUTES & LINKS', font=F_H2, fill=GOLD); y += 22
    legend = [
        ((255, 94, 168), False, "Vera's Run (s73-s75, ~91 m, solid 1:1)"),
        ((255, 64, 72), False, 'The Hive Escape (s85-s92, ~102 m, solid 1:1)'),
        ((56, 226, 255), False, "Mara's Ambush Walk (s69-s71, solid 1:1)"),
        ((255, 216, 102), False, "Sakai's Kanda Lane Walk (s1, solid 1:1)"),
        ((255, 94, 180), True, "s63a->s64 Pachinko escape to Okada's Bar (dashed)"),
        ((78, 230, 168), True, "m18 Jack's cutscene walk to Kaneko's (dashed)"),
        ((88, 192, 255), True, 's77a Kurose HQ -> Black Glass Ave (dashed)'),
        ((110, 220, 235), True, 'Compressed Tokyo district link (dashed)'),
    ]
    for col, is_dash, label in legend:
        if is_dash:
            for k in range(0, 38, 10):
                draw.line([rx + 20 + k, y + 7, rx + 26 + k, y + 7], fill=col, width=3)
        else:
            draw.line([rx + 20, y + 7, rx + 58, y + 7], fill=col, width=4)
        draw.text((rx + 68, y), label, font=F_SM, fill=INK)
        y += 21

    y += 8
    draw.line([rx + 14, y, rx + side_w - 14, y], fill=BORDER, width=1); y += 12
    draw.text((rx + 16, y), 'CONTINUITY & SEAM NOTES', font=F_H2, fill=GOLD); y += 24
    tot_l = info_data.get('totalLightsCaptured', '115+')
    notes = [
        '- Compass: 24 of the 25 sets face true North (-z);',
        '  Jack\'s office is turned: its window faces East (412).',
        '- Exact 1:1 seams (solid boxes):',
        '  * lane <-> bar: Okada Bar at N end (-48.9, -50.1);',
        '    s1 sedan at S mouth (-48, -2); shops screen S view.',
        '  * hotel <-> run: exact (-5.20, +0.42, -13.00) shift.',
        '  * kaneko c hive: exact (+3.60, 0, 0) 1F SE embed.',
        '  * s5 <-> s6 <-> ishida: Police 1F/2F/3F vertical stack,',
        '    relocated far SW on Precinct Ave (z=74..91, +52 m).',
        '  * office <-> rooftop: s98 roof (y=6.65 m) atop 2F office.',
        '  * run <-> hive: viaduct west edge flush at x=62.0.',
        '- 5 Yamanote arches (N-S): s100, s23, s22, s63, s63a pachinko.',
        '- Kurose HQ (40F, compressed y=26 m): glass highrise',
        '  north of Chuo (30, 26, -88), facing Kanda & The Hive.',
        '- Viaduct ramp: 36 m grade ramp (z=42..78, 4.65->8.6 m).',
        '- Vera Home (3F, y=5.80 m) & Mara (2F, y=3.0 m): S of Chuo.',
        f'- {tot_l} native PointLights pooled into 36 live slots.',
    ]
    for line in notes:
        if y > ry + ph - 18:
            break
        draw.text((rx + 16, y), line, font=F_SM, fill=INK if line.startswith('-') else MUTED)
        y += 18

    os.makedirs(out, exist_ok=True)
    path = os.path.join(out, 'world-plan.jpg')
    canvas.save(path, quality=92, optimize=True)
    print(f'wrote {path} ({canvas.size[0]}x{canvas.size[1]})')

def make_grid(src_dir, count, cols, rows, title, sub, out_path, cap_fn, cell_w=960, cell_h=540):
    pad = 16
    cap_h = 34
    W = cols * cell_w + (cols + 1) * pad
    H = 74 + rows * (cell_h + cap_h) + (rows + 1) * pad
    canvas = Image.new('RGB', (W, H), BG)
    draw = ImageDraw.Draw(canvas)
    header(draw, W, title, sub)
    for i in range(count):
        im = Image.open(os.path.join(src_dir, f'f{i:04d}.png')).convert('RGB')
        if im.size != (cell_w, cell_h):
            im = im.resize((cell_w, cell_h), Image.Resampling.LANCZOS)
        with open(os.path.join(src_dir, f'f{i:04d}.json')) as f:
            meta = json.load(f)
        r, c = divmod(i, cols)
        x = pad + c * (cell_w + pad)
        y = 74 + pad + r * (cell_h + cap_h + pad)
        draw.rectangle([x - 1, y - 1, x + cell_w + 1, y + cell_h + cap_h + 1], fill=PANEL, outline=BORDER, width=2)
        canvas.paste(im, (x, y))
        txt, col = cap_fn(i, meta)
        cap_str = txt.replace('–', '-')
        cf = F_CAP if draw.textlength(cap_str, font=F_CAP) <= cell_w - 22 else F_SMB
        draw.text((x + 12, y + cell_h + 9), cap_str, font=cf, fill=col)
    if count < cols * rows:
        for i in range(count, cols * rows):
            r, c = divmod(i, cols)
            x = pad + c * (cell_w + pad)
            y = 74 + pad + r * (cell_h + cap_h + pad)
            draw.rectangle([x - 1, y - 1, x + cell_w + 1, y + cell_h + cap_h + 1], fill=(13, 19, 26), outline=BORDER, width=2)
            draw.text((x + 24, y + 44), "NOBODY'S WITNESS", font=F_H2, fill=GOLD)
            draw.text((x + 24, y + 72), '22 INTEGRATED TOKYO SETS' if i == count else 'BOSO COAST COMPANION', font=F_CAP, fill=INK)
            lines = ([
                '- True North (-z) across all 25 sets',
                '- Police 1F s5 / 2F s6 / 3F Ishida',
                '- Jack 2F office + s98 rooftop above',
                '- 4 Yamanote arches (s22/s23/s63/s100)',
                '- Ishida car (s61), Mara (s14),',
                '  Service (s97a), Breakfast (s25a)',
                '- Open world-view.html for orbit',
            ] if i == count else [
                '- Unified s28-s50 + s59 map (boso.js)',
                '- Sakai house & fishing town (E)',
                '- Roadside Inn standalone flagship',
                '  (inn.js / inn-view.html, s30-s49)',
                '- 1F/2F cutaway & escape ribbon',
                '- Open boso-view.html or inn-view.html',
            ])
            for k, ln in enumerate(lines):
                draw.text((x + 24, y + 106 + k * 21), ln, font=F_SM, fill=MUTED)
    canvas.save(out_path, quality=91, optimize=True)
    print(f'wrote {out_path} ({canvas.size[0]}x{canvas.size[1]})')

def main():
    src, out = sys.argv[1], sys.argv[2]
    make_plan(src, out)
    make_grid(
        os.path.join(src, 'over'), 4, 2, 2,
        "NOBODY'S WITNESS - UNIFIED 3D WORLD OVERVIEWS",
        'SW/SE/NE night cutaways (roofs off, story routes & trains active) + SW overcast day with full city shells',
        os.path.join(out, 'world-over.jpg'),
        lambda i, m: (f"{i+1}. {m['title']}", GOLD),
        cell_w=960, cell_h=540,
    )
    make_grid(
        os.path.join(src, 'places'), 25, 5, 5,
        "NOBODY'S WITNESS - ALL 25 MOUNTED 3D PLACES (IN-WORLD CHECK)",
        'Every standalone grey-box set rendered inside the single unified Tokyo world scene with pooled local lighting',
        os.path.join(out, 'world-places.jpg'),
        lambda i, m: (f"{i+1}. {m['name']} [{'s3-79' if m['id']=='vera' else 's16-86' if m['id']=='kaneko' else m['scenes']}]", hex_rgb(
            {'run':'#ff5ea8','hotel':'#f5be58','hive':'#ff524c','kaneko':'#ff9842','kaneko-new':'#ff7840','lane':'#ffd866',
             'bar':'#ffae52','vera':'#f0b86e','office':'#58d6b8','kurose':'#e6c68a','s5':'#52d8b4',
             's6':'#6cb8ff','toto':'#6ee2f0','ishida':'#74e8a8','bridge-car':'#46c89a','yakitori':'#ff5c3c',
             'mara':'#f2c879','ueno':'#78b89a','rooftop':'#a8e4d4','service':'#e8a87c','noodle-arch':'#86d4be',
             'breakfast':'#e8c484','pachinko':'#ff5eb4','hive-walk':'#4ee6a8','kurose-street':'#58c0ff'}.get(m['id'], '#e8dfd0'))),
        cell_w=440, cell_h=248,
    )
    make_grid(
        os.path.join(src, 'links'), 9, 3, 3,
        "NOBODY'S WITNESS - STITCHED SEAM & SIGHTLINE VERIFICATION",
        'Close-up checks of physical junctions, Police 1F-3F stack, s1 lane sightline, Vera 3F, Kurose 40F, & Jack\'s building from the street',
        os.path.join(out, 'world-links.jpg'),
        lambda i, m: (m['title'], GOLD),
        cell_w=540, cell_h=304,
    )

if __name__ == '__main__':
    main()
