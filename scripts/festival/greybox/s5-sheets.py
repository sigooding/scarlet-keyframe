#!/usr/bin/env python3
"""Build labelled sheets for Kanda Police Station Reception (s5.js)."""
import json, os, sys
from PIL import Image, ImageDraw, ImageFont

def font(sz, bold=False):
    for d in ('/usr/share/fonts/truetype/dejavu', '/usr/share/fonts/truetype/liberation'):
        p = os.path.join(d, 'DejaVuSans-Bold.ttf' if bold else 'DejaVuSans.ttf')
        if os.path.exists(p): return ImageFont.truetype(p, sz)
    return ImageFont.load_default()

FT, FS, FC, FM, FX = font(26, True), font(14), font(14, True), font(12, True), font(11)
BG, PANEL, BORDER, GOLD, INK, MUTED = (10,15,17), (17,25,28), (52,70,74), (240,196,100), (232,240,236), (146,168,162)

def hdr(d, w, t, s):
    d.rectangle([0, 0, w, 68], fill=(7,11,13))
    d.line([0, 67, w, 67], fill=GOLD, width=2)
    d.text((20, 11), t, font=FT, fill=GOLD)
    d.text((20, 43), s, font=FS, fill=MUTED)

def pill(d, x, y, txt, fg, bg=(9,14,16), f=FX):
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
    hdr(d, c.width, "KANDA POLICE STATION - 1F FRONT COUNTER (s5)",
        "INT. POLICE STATION, FRONT COUNTER - NIGHT | 8.80 x 6.40 m, H 2.86 m | North UP | World (-45.80, 0.14, 25.20)")
    ox, oy = pad, 68 + pad
    c.paste(im, (ox, oy))
    d.rectangle([ox-1, oy-1, ox+pw+1, oy+ph+1], outline=BORDER, width=2)
    for lb in meta['labels']:
        pill(d, ox + lb['p'][0], oy + lb['p'][1], lb['txt'], (196,232,218), f=FX)
    for cm in meta['cams']:
        px, py = ox + cm['p'][0], oy + cm['p'][1]
        tx, ty = ox + cm['t'][0], oy + cm['t'][1]
        if ox < px < ox+pw and oy < py < oy+ph:
            d.line([px, py, px + (tx-px)*0.22, py + (ty-py)*0.22], fill=GOLD, width=2)
            pill(d, px, py, cm['id'], (12,16,18), bg=GOLD, f=FM)
    # Scale bar 2 m
    ppm = meta['pxPerM']
    sx, sy = ox + 26, oy + ph - 32
    d.rectangle([sx-6, sy-18, sx+ppm*2+6, sy+12], fill=(9,14,16), outline=BORDER)
    for i in range(4):
        d.rectangle([sx+i*ppm*0.5, sy, sx+(i+1)*ppm*0.5, sy+7], fill=INK if i%2==0 else (60,74,76), outline=INK)
    d.text((sx, sy-14), '0', font=FX, fill=INK); d.text((sx+ppm-6, sy-14), '1m', font=FX, fill=INK); d.text((sx+ppm*2-10, sy-14), '2m', font=FX, fill=INK)
    # Sidebar
    rx = ox + pw + pad
    d.rectangle([rx, oy, rx+side, oy+ph], fill=PANEL, outline=BORDER, width=2)
    y = oy + 16
    d.text((rx+16, y), 'SET NOTES & CAMERAS', font=FC, fill=GOLD); y += 26
    notes = [
        '- True compass: North UP (-z), zero rotation.',
        '- Mounted 1:1 on Kanda Police Station 1F right',
        '  beneath s6 Interview Room (2F, y=3.20 m).',
        '- North double sliding frosted-glass doors align',
        '  at x=-48.0 m (screen LEFT facing counter, s5/50).',
        '- 5-bay glazed partition along x=0.0:',
        '  Bay 1: twin + 8-grid wanted posters & flyers.',
        '  Bay 2: open hatch, 10:39 clock (1 min fast).',
        '  Bay 3: MARA VOSS monitor, keyboard, beige fax.',
        '- Green-teal linoleum floor + wet drip puddle.',
        '- South doorway links up to 2F s6 Interview Room.',
        '- Exterior (s93): RED globe lamp + concrete steps.',
        '',
        'CAMERAS (R1-R8):',
    ] + [f"  {cm['id']}: {cm['name']}" for cm in meta['cams']]
    for ln in notes:
        d.text((rx+16, y), ln, font=FS if ln.startswith('-') else FX, fill=INK if ln.startswith('-') else MUTED)
        y += 22 if ln.startswith('-') else 19
    os.makedirs(out, exist_ok=True)
    p = os.path.join(out, 's5-plan.jpg')
    c.save(p, quality=92, optimize=True); print('wrote', p)

def make_grid(src_dir, n, cols, rows, title, sub, out_p, cw=640, ch=360):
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
              "KANDA POLICE STATION RECEPTION (s5) - CAMERA VIEWS R1-R8",
              "Matched to s5/43-50 & s93/93-00-down-the-steps.jpg | Active blocking & s93 exterior",
              os.path.join(out, 's5-views.jpg'), 600, 338)
    make_grid(os.path.join(src, 'over'), 2, 2, 1,
              "KANDA POLICE STATION RECEPTION (s5) - CUTAWAY OVERVIEWS",
              "SW active cutaway (left) & NW empty cutaway (right)",
              os.path.join(out, 's5-over.jpg'), 880, 495)
