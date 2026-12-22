#!/usr/bin/env python3
"""Assemble labelled grey-box sheets for Jack's office (office.js).

Expects rendered frames in <render_dir> (1600x1000 or 1280x720):
  plan.png                 — GB.setShot('plan'), frame(0)
  over-night.png           — GB.setShot('over'), frame(0)
  over-day.png             — GB.setShot('over'), frame(1)
  stills/f0000..f0015.png  — GB.setShot('stills'), frames 0..15 (8 cams night, 8 cams day)
  shots/f0000..f0003.png   — GB.setShot('shots'), frames 0..3
  block/f0000..f0003.png   — GB.setShot('block'), frames 0..3

Writes to <out_dir>:
  office-plan.jpg, office-views.jpg, office-shots.jpg, office-blocking.jpg,
  office-over-night.jpg, office-over-day.jpg (1600x1000 each).
"""
import json
import os
import sys
from PIL import Image, ImageDraw, ImageFont

FONT = '/usr/share/fonts/truetype/dejavu/DejaVuSans.ttf'
BOLD = '/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf'


def font(size, bold=False):
    return ImageFont.truetype(BOLD if bold else FONT, size)


def save_jpg(im, path):
    im.convert('RGB').save(path, 'JPEG', quality=90, optimize=True)


def make_grid(tiles, cols, rows, title, subtitle, out_path, W=1600, H=1000):
    bg = Image.new('RGB', (W, H), (14, 16, 20))
    D = ImageDraw.Draw(bg)
    hdr = 52
    D.rectangle([0, 0, W, hdr], fill=(20, 23, 29))
    D.line([0, hdr, W, hdr], fill=(212, 168, 92), width=2)
    D.text((18, 9), title, font=font(20, True), fill=(244, 238, 224))
    D.text((18, 33), subtitle, font=font(12, False), fill=(166, 174, 184))
    pad = 8
    tw = (W - pad * (cols + 1)) // cols
    th = (H - hdr - pad * (rows + 1)) // rows
    for i, (img_path, label) in enumerate(tiles):
        r, c = divmod(i, cols)
        x0 = pad + c * (tw + pad)
        y0 = hdr + pad + r * (th + pad)
        im = Image.open(img_path).convert('RGB')
        im.thumbnail((tw, th), Image.Resampling.LANCZOS)
        # Center-crop/fit cleanly to exact tile rect
        scale = max(tw / im.width, th / im.height)
        nw, nh = int(round(im.width * scale)), int(round(im.height * scale))
        im_full = Image.open(img_path).convert('RGB').resize((nw, nh), Image.Resampling.LANCZOS)
        cx, cy = (nw - tw) // 2, (nh - th) // 2
        bg.paste(im_full.crop((cx, cy, cx + tw, cy + th)), (x0, y0))
        D.rectangle([x0, y0, x0 + tw - 1, y0 + th - 1], outline=(58, 64, 74), width=1)
        if label:
            bar_h = 20
            D.rectangle([x0 + 1, y0 + 1, x0 + tw - 2, y0 + bar_h], fill=(12, 14, 18))
            D.text((x0 + 7, y0 + 4), label, font=font(11 if cols >= 4 else 13, True), fill=(238, 232, 214))
    save_jpg(bg, out_path)


def main():
    rdir = sys.argv[1] if len(sys.argv) > 1 else '/tmp/gb-office'
    odir = sys.argv[2] if len(sys.argv) > 2 else 'takes/greybox-guides'
    os.makedirs(odir, exist_ok=True)

    meta_path = os.path.join(rdir, 'manifest.json')
    manifest = json.load(open(meta_path)) if os.path.exists(meta_path) else {}
    stills_meta = manifest.get('stills', [])
    shots_meta = manifest.get('shots', [])
    blocks_meta = manifest.get('blocks', [])

    # Direct single-frame sheets
    for src, dst in [
        ('plan.png', 'office-plan.jpg'),
        ('over-night.png', 'office-over-night.jpg'),
        ('over-day.png', 'office-over-day.jpg'),
    ]:
        p = os.path.join(rdir, src)
        if os.path.exists(p):
            save_jpg(Image.open(p), os.path.join(odir, dst))

    # Views grid: 4x4 (V1-V4 night, V5-V8 night, V1-V4 day, V5-V8 day)
    view_tiles = []
    for i in range(16):
        name = stills_meta[i]['name'] if i < len(stills_meta) else f'still {i}'
        parts = name.split('-')
        lbl = f"{parts[0]} {'-'.join(parts[1:-1]).upper()}  ({parts[-1]})" if len(parts) >= 3 else name
        view_tiles.append((os.path.join(rdir, 'stills', f'f{i:04d}.png'), lbl))
    make_grid(
        view_tiles, 4, 4,
        "JACK'S OFFICE — SET CAMERAS V1–V8 (NIGHT & DAY)",
        "Desk rotated 90 deg N-S (0.90 x 1.80 m) per 164/165/415: Jack east facing west — banker's lamp LEFT (SW), rotary phone RIGHT (the north end), 3 drawers NE",
        os.path.join(odir, 'office-views.jpg'),
    )

    # Shots grid: 2x2
    shot_tiles = []
    for i in range(4):
        lbl = shots_meta[i]['title'] if i < len(shots_meta) else f'shot {i}'
        shot_tiles.append((os.path.join(rdir, 'shots', f'f{i:04d}.png'), lbl))
    make_grid(
        shot_tiles, 2, 2,
        "JACK'S OFFICE — KEY STAGED SHOTS (s10 & s21)",
        "Vera on west long side (CHAIR 1), Jack on east long side (CHAIR 2); narrow desk end facing south camera",
        os.path.join(odir, 'office-shots.jpg'),
    )

    # Blocking grid: 2x2
    block_tiles = []
    for i in range(4):
        lbl = blocks_meta[i]['title'] if i < len(blocks_meta) else f'block {i}'
        block_tiles.append((os.path.join(rdir, 'block', f'f{i:04d}.png'), lbl))
    make_grid(
        block_tiles, 2, 2,
        "JACK'S OFFICE — SCENE BLOCKING (s10, s11, s18, s21)",
        "North up; 3.8 x 4.6 m interior; N-S desk 0.90 x 1.80 m with clear cupboard & sofa walk aisles",
        os.path.join(odir, 'office-blocking.jpg'),
    )
    print('wrote office sheets to', odir)


if __name__ == '__main__':
    main()
