#!/usr/bin/env python3
"""A check sheet: each film picture beside the same view in a grey-box set, with a line under each pair.

The layout of takes/greybox-guides/run-take-a-check.jpg and run-take-b-check.jpg: a title, a subtitle, then
pairs two to a row (the film's picture on the left, the 3D render on the right), each with its own caption.

    python3 scripts/festival/greybox/check-sheet.py <out.jpg> --title "..." --sub "..." \
        --pair "<picture>|<render>|<label>|<caption>" [--pair ...]

<label> names the picture's panel ("164", "b14 board", "the empty set"); the render's panel is labelled "3D set".
"""
import argparse
import textwrap

from PIL import Image, ImageDraw, ImageFont

PW, PH = 470, 264          # one panel
GAP, PAD, ROWH = 8, 24, 336  # between the two panels of a pair; page margin; one row of pairs with its caption
BG = (10, 14, 19)
GOLD, BLUE, GREY, WHITE = (232, 190, 110), (140, 200, 230), (160, 168, 176), (225, 228, 232)


def font(size, bold=False):
    name = 'DejaVuSans-Bold.ttf' if bold else 'DejaVuSans.ttf'
    try:
        return ImageFont.truetype(f'/usr/share/fonts/truetype/dejavu/{name}', size)
    except OSError:
        return ImageFont.load_default()


def panel(path):
    im = Image.open(path).convert('RGB')
    r = max(PW / im.width, PH / im.height)                 # cover the panel, centred
    im = im.resize((round(im.width * r), round(im.height * r)), Image.LANCZOS)
    x, y = (im.width - PW) // 2, (im.height - PH) // 2
    return im.crop((x, y, x + PW, y + PH))


def tag(d, x, y, text, colour):
    f = font(15, True)
    w = d.textlength(text, font=f)
    d.rectangle([x, y, x + max(190, w + 16), y + 26], fill=(0, 0, 0))
    d.text((x + 6, y + 4), text, font=f, fill=colour)


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument('out')
    ap.add_argument('--title', required=True)
    ap.add_argument('--sub', default='')
    ap.add_argument('--pair', action='append', required=True, help='picture|render|label|caption')
    a = ap.parse_args()

    pairs = [p.split('|', 3) for p in a.pair]
    rows = (len(pairs) + 1) // 2
    W = PAD * 2 + 2 * (2 * PW + GAP) + 24
    H = 92 + rows * ROWH
    sheet = Image.new('RGB', (W, H), BG)
    d = ImageDraw.Draw(sheet)
    d.text((PAD, 16), a.title, font=font(26, True), fill=GOLD)
    d.text((PAD, 56), a.sub, font=font(15), fill=GREY)
    cf = font(14)
    for i, (pic, ren, label, cap) in enumerate(pairs):
        x = PAD + (i % 2) * (2 * PW + GAP + 24)
        y = 92 + (i // 2) * ROWH
        sheet.paste(panel(pic), (x, y))
        sheet.paste(panel(ren), (x + PW + GAP, y))
        tag(d, x, y, f'{i + 1} {label}', GOLD)
        tag(d, x + PW + GAP, y, '3D set', BLUE)
        for j, line in enumerate(textwrap.wrap(cap, 128)[:3]):
            d.text((x, y + PH + 8 + j * 17), line, font=cf, fill=WHITE)
    sheet.save(a.out, quality=88)
    print(a.out, sheet.size)


if __name__ == '__main__':
    main()
