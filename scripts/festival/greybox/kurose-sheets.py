#!/usr/bin/env python3
"""Build labelled sheets for Kurose Development 40F Penthouse (kurose.js)."""
import json, os, sys
from PIL import Image, ImageDraw, ImageFont

def font(sz, bold=False):
    for d in ('/usr/share/fonts/truetype/dejavu', '/usr/share/fonts/truetype/liberation'):
        p = os.path.join(d, 'DejaVuSans-Bold.ttf' if bold else 'DejaVuSans.ttf')
        if os.path.exists(p): return ImageFont.truetype(p, sz)
    return ImageFont.load_default()

FT, FS, FC, FM, FX = font(26, True), font(14), font(14, True), font(12, True), font(11)
BG, PANEL, BORDER, GOLD, INK, MUTED = (12,16,22), (20,25,32), (61,72,84), (230,198,138), (238,242,246), (152,166,180)

def hdr(d, w, t, s):
    d.rectangle([0, 0, w, 68], fill=(8,11,15))
    d.line([0, 67, w, 67], fill=GOLD, width=2)
    d.text((20, 11), t, font=FT, fill=GOLD)
    d.text((20, 43), s, font=FS, fill=MUTED)

def pill(d, x, y, txt, fg, bg=(12,16,22), f=FX):
    bb = d.textbbox((0, 0), txt, font=f)
    tw, th = bb[2]-bb[0], bb[3]-bb[1]
    d.rounded_rectangle([x-tw/2-5, y-th/2-2, x+tw/2+5, y+th/2+2], radius=4, fill=bg, outline=fg, width=2)
    d.text((x-tw/2, y-th/2-bb[1]), txt, font=f, fill=fg)

def make_plan(src, out):
    im = Image.open(os.path.join(src, 'plan', 'f0000.png')).convert('RGB')
    meta = json.load(open(os.path.join(src, 'plan', 'f0000.json')))
    pw, ph = im.size
    side, pad = 420, 16
    c = Image.new('RGB', (pw + side + pad*3, ph + 68 + pad*2), BG)
    d = ImageDraw.Draw(c)
    hdr(d, c.width, "KUROSE DEVELOPMENT - 40F PENTHOUSE PLAN (kurose.js)",
        "s51 Dawn & s83 Day | 11.00 x 8.80 m, H 3.40 m | North UP | World (30.00, 26.00, -88.00) compressed 40F")
    ox, oy = pad, 68 + pad
    c.paste(im, (ox, oy))
    d.rectangle([ox-1, oy-1, ox+pw+1, oy+ph+1], outline=BORDER, width=2)
    for lb in meta['labels']:
        pill(d, ox + lb['p'][0], oy + lb['p'][1], lb['txt'], (224,210,178), f=FX)
    for cm in meta['cams']:
        px, py = ox + cm['p'][0], oy + cm['p'][1]
        tx, ty = ox + cm['t'][0], oy + cm['t'][1]
        if ox < px < ox+pw and oy < py < oy+ph:
            d.line([px, py, px + (tx-px)*0.22, py + (ty-py)*0.22], fill=GOLD, width=2)
            pill(d, px, py, cm['id'], (14,16,18), bg=GOLD, f=FM)
    ppm = meta['pxPerM']
    sx, sy = ox + 26, oy + ph - 32
    d.rectangle([sx-6, sy-18, sx+ppm*2+6, sy+12], fill=(12,16,22), outline=BORDER)
    for i in range(4):
        d.rectangle([sx+i*ppm*0.5, sy, sx+(i+1)*ppm*0.5, sy+7], fill=INK if i%2==0 else BORDER, outline=INK)
    d.text((sx, sy-14), '0', font=FX, fill=INK); d.text((sx+ppm-6, sy-14), '1m', font=FX, fill=INK); d.text((sx+ppm*2-10, sy-14), '2m', font=FX, fill=INK)
    rx = ox + pw + pad
    d.rectangle([rx, oy, rx+side, oy+ph], fill=PANEL, outline=BORDER, width=2)
    y = oy + 16
    d.text((rx+16, y), 'SET NOTES & CAMERAS', font=FC, fill=GOLD); y += 26
    notes = [
        '- True compass: North UP (-z), zero rotation.',
        '- Mounted atop the newer glass Kurose Development HQ',
        '  highrise north of the Chuo viaduct at world',
        '  (30.0, 26.0, -88.0) - compressed 40F overlooking',
        '  Kanda and The Hive due south.',
        '- Glass curtain walls on 3 sides (E, S, W); solid',
        '  dark-walnut entry wall on N with double doors at',
        '  x=+2.20 so Vera passes the scale model exiting.',
        '- Tokyo Tower sits due south outside S glass (s83/113).',
        '- Cantilevered stone plinth + clear glass vitrine',
        '  holds the redevelopment model (3 white towers,',
        '  fountain, lawns, tiny people) + removable mini Hive.',
        '- s51 side table holds brushed-silver tray & teacup.',
        '- Note: s83/317 shows a glass-topped desk with the',
        '  model behind (slight still drift vs s83/109 walnut).',
        '',
        'CAMERAS (K1-K8):',
    ] + [f"  {cm['id']}: {cm['name']}" for cm in meta['cams']]
    for ln in notes:
        d.text((rx+16, y), ln, font=FS if ln.startswith('-') else FX, fill=INK if ln.startswith('-') else MUTED)
        y += 22 if ln.startswith('-') else 18
    os.makedirs(out, exist_ok=True)
    p = os.path.join(out, 'kurose-plan.jpg')
    c.save(p, quality=92, optimize=True); print('wrote', p)

def make_grid(src_dir, n, cols, rows, title, sub, out_p, cw=600, ch=338):
    pad, cap = 14, 30
    c = Image.new('RGB', (cols*cw+(cols+1)*pad, 68+rows*(ch+cap)+(rows+1)*pad), BG)
    d = ImageDraw.Draw(c); hdr(d, c.width, title, sub)
    for i in range(n):
        im = Image.open(os.path.join(src_dir, f'f{i:04d}.png')).convert('RGB').resize((cw, ch), Image.Resampling.LANCZOS)
        m = json.load(open(os.path.join(src_dir, f'f{i:04d}.json')))
        r, col = divmod(i, cols)
        x, y = pad + col*(cw+pad), 68 + pad + r*(ch+cap+pad)
        d.rectangle([x-1, y-1, x+cw+1, y+ch+cap+1], fill=PANEL, outline=BORDER, width=2)
        c.paste(im, (x, y))
        lbl = f"{m['id']} - {m['name']} ({m['mm']}mm)" if 'id' in m else m['title']
        d.text((x+10, y+ch+7), lbl, font=FC, fill=GOLD)
    c.save(out_p, quality=91, optimize=True); print('wrote', out_p)

if __name__ == '__main__':
    src, out = sys.argv[1], sys.argv[2]
    make_plan(src, out)
    make_grid(os.path.join(src, 'views'), 8, 4, 2,
              "KUROSE DEVELOPMENT 40F PENTHOUSE - CAMERA VIEWS K1-K8",
              "Matched to s51/310-311, kurose-plaza-model.jpg & s83/109-114, 317, 515 | Active blocking per camera",
              os.path.join(out, 'kurose-views.jpg'), 600, 338)
    make_grid(os.path.join(src, 'over'), 2, 2, 1,
              "KUROSE DEVELOPMENT 40F PENTHOUSE - CUTAWAY OVERVIEWS",
              "SW s83 day cutaway (left) & NW s51 dawn cutaway (right)",
              os.path.join(out, 'kurose-over.jpg'), 880, 495)
