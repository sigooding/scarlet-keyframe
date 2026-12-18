#!/usr/bin/env python3
"""Assemble full flagship labelled grey-box sheets for Vera's Apartment (vera.js v2).

Writes to out_dir (default: takes/greybox-guides):
  - vera-plan.jpg      North-up locked 3F floor plan, V1-V12 camera cones, dims & continuity notes
  - vera-views.jpg     4x3 grid of clean empty-set camera views V1-V12
  - vera-shots.jpg     4x3 grid of staged camera views V1-V12 w/ cast mannequins & active props
  - vera-blocking.jpg  5x2 grid of 10 annotated ortho scene-blocking diagrams (s4 -> s79)
  - vera-over.jpg      2x2 grid of dollhouse cutaways (SW, SE bath, NW reverse, 4F exterior 3/4)
  - vera-audit.jpg     4x2 side-by-side audit pairs (real film stills vs matched grey-box frames)

Usage:
  python3 scripts/festival/greybox/vera-sheets.py <render_dir> <out_dir>
"""

import json
import math
import os
import sys
from pathlib import Path
from PIL import Image, ImageDraw, ImageFont

REPO = Path(__file__).resolve().parents[3]


def font(sz, bold=False):
    for d in ('/usr/share/fonts/truetype/dejavu', '/usr/share/fonts/truetype/liberation'):
        p = os.path.join(d, 'DejaVuSans-Bold.ttf' if bold else 'DejaVuSans.ttf')
        if os.path.exists(p):
            return ImageFont.truetype(p, sz)
    return ImageFont.load_default()


FT = font(26, True)
FS = font(14)
FC = font(14, True)
FM = font(12, True)
FX = font(11)
FXB = font(10, True)

BG = (12, 15, 19)
PANEL = (20, 24, 30)
BORDER = (62, 64, 58)
GOLD = (242, 194, 102)
CYAN = (114, 214, 232)
GREEN = (108, 206, 134)
AMBER = (242, 174, 78)
CORAL = (232, 104, 96)
INK = (240, 236, 228)
MUTED = (164, 160, 148)


def hdr(d, w, title, sub, h=70):
    d.rectangle([0, 0, w, h], fill=(8, 10, 14))
    d.line([0, h - 1, w, h - 1], fill=GOLD, width=2)
    d.text((22, 11), title, font=FT, fill=GOLD)
    d.text((22, 44), sub, font=FS, fill=MUTED)
    return h


def pill(d, x, y, txt, fg, bg=(12, 15, 19), f=FXB, outline=None, px=6, py=4):
    bb = d.textbbox((0, 0), txt, font=f, anchor='mm')
    tw, th = bb[2] - bb[0], bb[3] - bb[1]
    pad_x = max(px, 5)
    pad_y = max(py, 4)
    x0, y0 = x - tw / 2 - pad_x, y - th / 2 - pad_y
    x1, y1 = x + tw / 2 + pad_x, y + th / 2 + pad_y
    d.rounded_rectangle([x0, y0, x1, y1],
                        radius=4, fill=bg, outline=outline or fg, width=1)
    d.text((x, y), txt, font=f, fill=fg, anchor='mm')


def draw_arrow(d, p0, p1, fill, width=2, hl=10, hw=5):
    d.line([p0, p1], fill=fill, width=width)
    ang = math.atan2(p1[1] - p0[1], p1[0] - p0[0])
    d.polygon([
        p1,
        (p1[0] - hl * math.cos(ang) + hw * math.sin(ang), p1[1] - hl * math.sin(ang) - hw * math.cos(ang)),
        (p1[0] - hl * math.cos(ang) - hw * math.sin(ang), p1[1] - hl * math.sin(ang) + hw * math.cos(ang)),
    ], fill=fill)


def draw_dim(d, x0, y0, x1, y1, label, col=CYAN):
    d.line([x0, y0, x1, y1], fill=col, width=2)
    if abs(y1 - y0) < 2:
        for x in (x0, x1):
            d.line([x, y0 - 5, x, y0 + 5], fill=col, width=2)
    else:
        for y in (y0, y1):
            d.line([x0 - 5, y, x0 + 5, y], fill=col, width=2)
    pill(d, (x0 + x1) / 2, (y0 + y1) / 2, label, col, bg=(12, 16, 22), f=FXB, px=4, py=1)


def fit_cover(im, w, h):
    sw, sh = im.size
    sc = max(w / sw, h / sh)
    nw, nh = int(round(sw * sc)), int(round(sh * sc))
    r = im.resize((nw, nh), Image.Resampling.LANCZOS)
    return r.crop(((nw - w) // 2, (nh - h) // 2, (nw - w) // 2 + w, (nh - h) // 2 + h))


def make_plan(src, out):
    im = Image.open(os.path.join(src, 'plan', 'f0000.png')).convert('RGB')
    meta = json.load(open(os.path.join(src, 'plan', 'f0000.json')))
    pw, ph = im.size
    side, pad = 470, 16
    c = Image.new('RGB', (pw + side + pad * 3, ph + 70 + pad * 2), BG)
    d = ImageDraw.Draw(c)
    hdr(d, c.width,
        "VERA'S APARTMENT (3F, UNIT 302) - LOCKED FLOOR PLAN (vera.js v2)",
        "s3-4, s36, s52-53, s65, s76, s78-79 | 4.40 x 6.40 m clear (28.2 m2) + N balcony + E walkway | North UP | World (-10.80, 5.80, -52.80)")
    ox, oy = pad, 70 + pad
    c.paste(im, (ox, oy))
    d.rectangle([ox - 1, oy - 1, ox + pw + 1, oy + ph + 1], outline=BORDER, width=2)

    # Dimension bars from projected architectural bounds
    b = meta['bounds']
    bx0, bx1, bxw = ox + b['x0'], ox + b['x1'], ox + b['xw']
    bzn, bzs, bzb, bzm = oy + b['zn'], oy + b['zs'], oy + b['zb'], oy + b['zm']
    draw_dim(d, bx0, bzs + 42, bx1, bzs + 42, "4.40 m CLEAR", CYAN)
    draw_dim(d, bx1, bzs + 42, bxw, bzs + 42, "1.25 m", CYAN)
    draw_dim(d, bx0 - 44, bzn, bx0 - 44, bzm, "4.35 m", CYAN)
    draw_dim(d, bx0 - 44, bzm, bx0 - 44, bzs, "2.05 m", CYAN)
    draw_dim(d, bx0 - 44, bzb, bx0 - 44, bzn, "0.85 m", CYAN)

    # Camera sightlines & badges V1-V12
    for cm in meta['cams']:
        px, py = ox + cm['p'][0], oy + cm['p'][1]
        tx, ty = ox + cm['t'][0], oy + cm['t'][1]
        if ox + 12 < px < ox + pw - 12 and oy + 12 < py < oy + ph - 12:
            ang = math.atan2(ty - py, tx - px)
            half = math.radians(max(16, min(38, 22 * 28 / cm['mm'])))
            ln = 56
            p_l = (px + ln * math.cos(ang - half), py + ln * math.sin(ang - half))
            p_r = (px + ln * math.cos(ang + half), py + ln * math.sin(ang + half))
            col = CYAN if cm['id'] in ('V5', 'V6') else GREEN if cm['id'] in ('V4', 'V9', 'V11') else GOLD
            d.line([px, py, p_l[0], p_l[1]], fill=col, width=1)
            d.line([px, py, p_r[0], p_r[1]], fill=col, width=1)
            draw_arrow(d, (px, py), (px + ln * 0.65 * math.cos(ang), py + ln * 0.65 * math.sin(ang)), col, width=2, hl=8, hw=4)
            pill(d, px, py, cm['id'], (14, 12, 10), bg=col, f=FM, px=4, py=1)

    # Labels (zone/door/prop hierarchy)
    for lb in meta['labels']:
        lx, ly = ox + lb['p'][0], oy + lb['p'][1]
        k = lb.get('kind', 'prop')
        if k == 'zone':
            pill(d, lx, ly, lb['txt'], (246, 224, 168), bg=(18, 20, 24), f=FXB, outline=GOLD, px=5, py=2)
        elif k == 'door':
            pill(d, lx, ly, lb['txt'], AMBER, bg=(18, 16, 12), f=FXB, outline=AMBER, px=4, py=1)
        else:
            pill(d, lx, ly, lb['txt'], (224, 220, 208), bg=(12, 15, 19), f=font(9), outline=(108, 104, 92), px=3, py=1)

    # North arrow (top-right inside plan)
    nx, ny = ox + pw - 36, oy + 42
    d.ellipse([nx - 20, ny - 20, nx + 20, ny + 20], fill=(12, 15, 19), outline=GOLD, width=2)
    draw_arrow(d, (nx, ny + 12), (nx, ny - 13), GOLD, width=3, hl=9, hw=6)
    d.text((nx - 5, ny + 23), 'N', font=FM, fill=GOLD)

    # Off-plan V12 street indicator
    pill(d, (bx0 + bx1) / 2, oy + ph - 20, "V12 -> 18.6 m SOUTH (STREET, s3/29)", (14, 12, 10), bg=GREEN, f=FXB, px=8, py=3)

    # Scale bar (bottom-left)
    ppm = meta['pxPerM']
    sx, sy = ox + 22, oy + ph - 30
    d.rectangle([sx - 6, sy - 18, sx + ppm * 2 + 8, sy + 12], fill=(12, 15, 19), outline=BORDER)
    for i in range(4):
        d.rectangle([sx + i * ppm * 0.5, sy, sx + (i + 1) * ppm * 0.5, sy + 7],
                    fill=INK if i % 2 == 0 else (68, 64, 56), outline=INK)
    d.text((sx, sy - 14), '0', font=FX, fill=INK)
    d.text((sx + ppm - 8, sy - 14), '1 m', font=FX, fill=INK)
    d.text((sx + ppm * 2 - 14, sy - 14), '2 m', font=FX, fill=INK)

    # Right sidebar
    rx = ox + pw + pad
    d.rectangle([rx, oy, rx + side, oy + ph], fill=PANEL, outline=BORDER, width=2)
    y = oy + 14
    d.text((rx + 16, y), 'ARCHITECTURE & CONTINUITY RULES', font=FC, fill=GOLD); y += 24
    notes = [
        ('- True compass: North UP (-z), zero rotation.', True),
        ('  Matches world.js 3F podium at (-10.80, 5.80, -52.80).', False),
        ('- 4-storey Showa concrete block (s3/29-30):', True),
        ('  W black steel switchback stairs, E stacked walkways', False),
        ('  + corrugated tin canopies, flanked by 5F beige blocks,', False),
        ('  E-W Chuo viaduct + lit train behind (z = -12.8 m).', False),
        ('- Unit 302 vs 502 plaque drift:', True),
        ('  s3 script puts Vera on 3F; s52/541 still reads "502".', False),
        ('  Built at 3F, plaque defaults "302" (toggleable "502").', False),
        ('- SE Bathroom L/R FIXED (s53/219 & 275):', True),
        ('  Looking S: Vera kneels LEFT (E), Jack sits RIGHT (W).', False),
        ('  Phone rests on E foreground tiled ledge (s53/466, 539).', False),
        ('- Walkway door axis note:', True),
        ('  s52/541 & style sheet show side door on E wall (locked', False),
        ('  to fit s3/29 block); s52/218 & s78/88 frame end-cap.', False),
        ('- Umbrella & wardrobe continuity:', True),
        ('  Pale-blue umbrella sits dry in NW stand s4-s65, empty', False),
        ('  s76-s79 (76-02 shows a cylinder beside entry door).', False),
        ('  Single 1K room (no separate bedroom): sofa-bed folds', False),
        ('  0.86 m (s4/day) or pulls out 1.24 m (s36/s65/s76).', False),
        ('  Pale-oak wardrobe + TOKYO box sits W beside bed (s65).', False),
    ]
    for ln, bold in notes:
        d.text((rx + 14, y), ln, font=FM if bold else FX, fill=INK if bold else MUTED)
        y += 18 if bold else 16

    y += 10
    d.line([rx + 14, y, rx + side - 14, y], fill=BORDER, width=1); y += 10
    d.text((rx + 16, y), 'CAMERAS (V1-V12)  [gold=int, cyan=bath, green=ext]', font=FM, fill=GOLD); y += 22
    for cm in meta['cams']:
        col = CYAN if cm['id'] in ('V5', 'V6') else GREEN if cm['id'] in ('V4', 'V9', 'V11', 'V12') else GOLD
        d.text((rx + 16, y), f"{cm['id']:3s}", font=FM, fill=col)
        d.text((rx + 52, y), f"{cm['name']} ({cm['mm']}mm)", font=FX, fill=INK)
        y += 19

    y += 10
    d.line([rx + 14, y, rx + side - 14, y], fill=BORDER, width=1); y += 10
    d.text((rx + 16, y), '6 ZONES: N Balcony | Main Room | Genkan Entry |', font=FXB, fill=MUTED); y += 16
    d.text((rx + 16, y), 'SE Tile Bathroom | SW Kitchenette | E 3F Walkway', font=FXB, fill=MUTED)

    os.makedirs(out, exist_ok=True)
    p = os.path.join(out, 'vera-plan.jpg')
    c.save(p, quality=92, optimize=True)
    print('wrote', p)


def make_grid(src_dir, n, cols, rows, title, sub, out_p, cw=540, ch=304, show_block=False):
    pad, cap = 12, 32
    c = Image.new('RGB', (cols * cw + (cols + 1) * pad, 70 + rows * (ch + cap) + (rows + 1) * pad), BG)
    d = ImageDraw.Draw(c)
    hdr(d, c.width, title, sub)
    for i in range(n):
        im = Image.open(os.path.join(src_dir, f'f{i:04d}.png')).convert('RGB').resize((cw, ch), Image.Resampling.LANCZOS)
        m = json.load(open(os.path.join(src_dir, f'f{i:04d}.json')))
        r, col = divmod(i, cols)
        x, y = pad + col * (cw + pad), 70 + pad + r * (ch + cap + pad)
        d.rectangle([x - 1, y - 1, x + cw + 1, y + ch + cap + 1], fill=PANEL, outline=BORDER, width=2)
        c.paste(im, (x, y))
        if 'id' in m:
            lbl = f"{m['id']} - {m['name']} ({m['mm']}mm)"
            d.text((x + 10, y + ch + 8), lbl, font=FM, fill=GOLD)
            if show_block and 'block' in m:
                bf = font(9, True)
                bt = m['block']
                bw = d.textlength(bt, font=bf) + 14
                pill(d, x + cw - bw / 2 - 8, y + 15, bt, INK, bg=(12, 15, 19), f=bf, outline=GOLD, px=6, py=3)
        else:
            d.text((x + 10, y + ch + 7), m['title'], font=FC, fill=GOLD)
    c.save(out_p, quality=91, optimize=True)
    print('wrote', out_p)


def make_blocking(src, out):
    # Render 10 active stages (indices 1..10 of block/) in a 5x2 grid
    cols, rows, cw, ch, pad, cap = 5, 2, 340, 380, 12, 54
    c = Image.new('RGB', (cols * cw + (cols + 1) * pad, 70 + rows * (ch + cap) + (rows + 1) * pad), BG)
    d = ImageDraw.Draw(c)
    hdr(d, c.width,
        "VERA'S APARTMENT (3F) - SCENE BLOCKING DIAGRAMS (s4 -> s79)",
        "10 active story beats (orthographic north-up, roof off) | V = Vera (gold), J = Jack (cyan) | Arrows show facing")
    for idx in range(10):
        fi = idx + 1
        raw = Image.open(os.path.join(src, 'block', f'f{fi:04d}.png')).convert('RGB')
        m = json.load(open(os.path.join(src, 'block', f'f{fi:04d}.json')))
        rw, rh = raw.size
        im = raw.resize((cw, ch), Image.Resampling.LANCZOS)
        r, col = divmod(idx, cols)
        x, y = pad + col * (cw + pad), 70 + pad + r * (ch + cap + pad)
        d.rectangle([x - 1, y - 1, x + cw + 1, y + ch + cap + 1], fill=PANEL, outline=BORDER, width=2)
        c.paste(im, (x, y))
        sx, sy = cw / rw, ch / rh
        for p in m.get('cast', []):
            px, py = x + p['p'][0] * sx, y + p['p'][1] * sy
            fx, fy = x + p['f'][0] * sx, y + p['f'][1] * sy
            col_c = GOLD if p['tag'] == 'V' else CYAN
            draw_arrow(d, (px, py), (fx, fy), col_c, width=3, hl=9, hw=5)
            d.ellipse([px - 11, py - 11, px + 11, py + 11], fill=col_c, outline=(12, 14, 18), width=2)
            d.text((px - 4, py - 7), p['tag'], font=FM, fill=(12, 14, 18))
        d.text((x + 10, y + ch + 6), f"{fi:02d}. {m['name']}", font=FM, fill=GOLD)
        bx = x + 10
        for bd in m.get('badges', []):
            bf = font(9, True)
            bb = d.textbbox((0, 0), bd, font=bf)
            bw = bb[2] - bb[0] + 12
            bc = CORAL if 'EMPTY' in bd or '1 SHOE' in bd else GREEN if 'FIXED' in bd or 'L/R' in bd else (138, 148, 156)
            d.rounded_rectangle([bx, y + ch + 28, bx + bw, y + ch + 46], radius=3, fill=(14, 18, 22), outline=bc, width=1)
            d.text((bx + bw / 2, y + ch + 37), bd, font=bf, fill=bc, anchor='mm')
            bx += bw + 5
    p = os.path.join(out, 'vera-blocking.jpg')
    c.save(p, quality=91, optimize=True)
    print('wrote', p)


def make_audit(src, out):
    pairs = [
        ("public/film/img/s4/33-the-apartment.jpg", 0, "MATCH", "s4/33 vs V1 Master", "NW sideboard/lamp/photo/umbrella, CRT E, opposite block + green lamp"),
        ("public/film/img/s36/208-come-back-safe-anyway.jpg", 1, "MATCH", "s36/208 vs V2 Bed/Floor", "Daybed W, Vera on floor, slatted table, drop-beam, dark rain glass"),
        ("public/film/img/s52/218-she-pulls-him-in.jpg", 2, "NOTE", "s52/218 vs V3 Entry Door", "Film frames door straight down hall; plan locks narrow E-wall entry"),
        ("public/film/img/s52/541-a-knock-at-the-door.jpg", 3, "NOTE", "s52/541 vs V4 Walkway S", "Matches E-wall side door & rail L; still plaque reads 502 (3F = 302)"),
        ("public/film/img/s53/219-pink-water.jpg", 4, "FIXED", "s53/219 vs V5 Bathroom", "v1 L/R flip fixed: Vera kneels L (E), Jack sits toilet R (W), phone ledge E"),
        ("public/film/img/s65/487-the-top-of-the-wardrobe.jpg", 6, "FIXED", "s65/487 vs V7 Wardrobe", "Pale-oak wardrobe + TOKYO box + chair moved W beside bed; mirror R"),
        ("public/film/img/s78/1307-jack-knocks-once.jpg", 8, "NOTE", "s78/1307 vs V9 Walkway N", "PS door, meter, high window L, viaduct NE; still shows end-cap door"),
        ("public/film/img/s3/29-apartment-block.jpg", 11, "FIXED", "s3/29 vs V12 4F Block", "Replaced bare box w/ W switchback stairs, canopies, bikes, poles & train"),
    ]
    cols, rows = 2, 4
    tw, th = 420, 236
    gap_in, pad, cap = 6, 14, 40
    pw_pair = tw * 2 + gap_in
    c = Image.new('RGB', (cols * pw_pair + (cols + 1) * pad, 70 + rows * (th + cap) + (rows + 1) * pad), BG)
    d = ImageDraw.Draw(c)
    hdr(d, c.width,
        "VERA'S APARTMENT (3F) - FILM STILL CONTINUITY AUDIT (8 PAIRS)",
        "Left: canonical shipped film still | Right: matched vera.js v2 render | Green = MATCH, Cyan = FIXED in v2, Amber = canon drift NOTE")
    for i, (rel, cam_i, verdict, title, note) in enumerate(pairs):
        r, col = divmod(i, cols)
        x, y = pad + col * (pw_pair + pad), 70 + pad + r * (th + cap + pad)
        d.rectangle([x - 1, y - 1, x + pw_pair + 1, y + th + cap + 1], fill=PANEL, outline=BORDER, width=2)
        sp = REPO / rel
        if sp.exists():
            c.paste(fit_cover(Image.open(sp).convert('RGB'), tw, th), (x, y))
        else:
            d.rectangle([x, y, x + tw, y + th], fill=(32, 24, 24))
            d.text((x + 20, y + 100), f"MISSING: {rel}", font=FM, fill=CORAL)
        gb = Image.open(os.path.join(src, 'views', f'f{cam_i:04d}.png')).convert('RGB')
        c.paste(fit_cover(gb, tw, th), (x + tw + gap_in, y))
        pill(d, x + 48, y + 16, "FILM STILL", INK, bg=(10, 12, 16), f=font(9, True), outline=MUTED)
        pill(d, x + tw + gap_in + 56, y + 16, f"GREY-BOX V{cam_i + 1}", INK, bg=(10, 12, 16), f=font(9, True), outline=GOLD)
        vc = GREEN if verdict == 'MATCH' else CYAN if verdict == 'FIXED' else AMBER
        pill(d, x + 36, y + th + 19, verdict, (12, 14, 18), bg=vc, f=FXB, px=7, py=2)
        d.text((x + 76, y + th + 5), title, font=FM, fill=GOLD)
        d.text((x + 76, y + th + 22), note, font=FX, fill=INK)
    p = os.path.join(out, 'vera-audit.jpg')
    c.save(p, quality=91, optimize=True)
    print('wrote', p)


if __name__ == '__main__':
    src, out = sys.argv[1], sys.argv[2]
    make_plan(src, out)
    make_grid(os.path.join(src, 'stills'), 12, 4, 3,
              "VERA'S APARTMENT (3F) - EMPTY SET CAMERA VIEWS V1-V12",
              "Clean unblocked architectural framing across all 12 cameras (doors opened for interior sightlines)",
              os.path.join(out, 'vera-views.jpg'), 520, 292, show_block=False)
    make_grid(os.path.join(src, 'views'), 12, 4, 3,
              "VERA'S APARTMENT (3F) - STAGED SHOTS V1-V12 (s3-s79)",
              "Active story blocking, articulated mannequins & continuity props (dusk / night / dawn lighting)",
              os.path.join(out, 'vera-shots.jpg'), 520, 292, show_block=True)
    make_blocking(src, out)
    make_grid(os.path.join(src, 'over'), 4, 2, 2,
              "VERA'S APARTMENT (3F) - DOLLHOUSE CUTAWAYS & 4F EXTERIOR",
              "A: SW dusk main room | B: SE dawn bathroom (corrected L/R) | C: NW reverse | D: Full 4-storey block + Chuo viaduct",
              os.path.join(out, 'vera-over.jpg'), 820, 461, show_block=False)
    make_audit(src, out)
