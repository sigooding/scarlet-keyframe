#!/usr/bin/env python3
"""Assemble labelled grey-box sheets for the Toto Shimbun Newsroom (東都新聞 編集局).

Reads raw renders + JSON metadata produced by `render.cjs` from `toto.html` and writes:
  - takes/greybox-guides/toto-plan.jpg      North-up locked floor plan, camera cones V1-V12, rules & dims
  - takes/greybox-guides/toto-views.jpg     All 24 empty-set stills (V1-V12 overcast day + after-hours night)
  - takes/greybox-guides/toto-blocking.jpg  6 key scene blocking diagrams (s53a, s82, s82a)
  - takes/greybox-guides/toto-shots.jpg     8 staged 3D verification frames with faceless scale mannequins
  - takes/greybox-guides/toto-over.jpg      3D dollhouse cutaways (day S, night S, reverse day N)
  - takes/greybox-guides/toto-audit.jpg     24 existing film stills audited against the locked 3D plan
  - takes/greybox-guides/toto-V*.jpg        Clean unlabelled 1920x1080 single-camera layout guides (if RENDER/hd exists)

Usage:
  python3 scripts/festival/greybox/toto-sheets.py [render_dir] [out_dir]
"""

import json
import math
import sys
from pathlib import Path
from PIL import Image, ImageDraw, ImageFont

REPO = Path(__file__).resolve().parents[3]
RENDER = Path(sys.argv[1]) if len(sys.argv) > 1 else Path("/tmp/toto-render")
OUT = Path(sys.argv[2]) if len(sys.argv) > 2 else REPO / "takes" / "greybox-guides"
OUT.mkdir(parents=True, exist_ok=True)

FONT_REG = "/usr/share/fonts/truetype/dejavu/DejaVuSans.ttf"
FONT_BOLD = "/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf"
FONT_MONO = "/usr/share/fonts/truetype/dejavu/DejaVuSansMono-Bold.ttf"


def F(size, bold=False, mono=False):
    p = FONT_MONO if mono else (FONT_BOLD if bold else FONT_REG)
    return ImageFont.truetype(p, size)


BG = (11, 16, 20)
PANEL = (19, 25, 31)
BORDER = (54, 68, 74)
INK = (232, 236, 234)
MUTED = (156, 168, 172)
GOLD = (240, 196, 100)
CYAN = (114, 212, 232)
RED = (235, 92, 82)
GREEN = (102, 204, 128)
AMBER = (240, 176, 76)
BLUE = (110, 168, 238)
RAIN = (92, 178, 202)
ALUM = (168, 182, 178)


def load_meta(path):
    with open(path, "r", encoding="utf-8") as f:
        return json.load(f)


def wrap_text(draw, text, font, max_w):
    words = text.split()
    lines, cur = [], ""
    for w in words:
        test = (cur + " " + w).strip()
        if draw.textlength(test, font=font) <= max_w or not cur:
            cur = test
        else:
            lines.append(cur)
            cur = w
    if cur:
        lines.append(cur)
    return lines


def draw_header(draw, w, title, subtitle, h=86):
    draw.rectangle([0, 0, w, h], fill=(7, 11, 14))
    draw.line([0, h - 1, w, h - 1], fill=GOLD, width=2)
    draw.text((28, 14), title, fill=GOLD, font=F(28, bold=True))
    draw.text((28, 52), subtitle, fill=MUTED, font=F(16))
    return h


def pill(draw, x, y, text, font, fg=(14, 17, 20), bg=GOLD, pad_x=6, pad_y=3, anchor="lt", outline=None):
    bbox = draw.textbbox((0, 0), text, font=font)
    tw, th = bbox[2] - bbox[0], bbox[3] - bbox[1]
    bw, bh = tw + pad_x * 2, th + pad_y * 2
    if anchor == "mm":
        x0, y0 = x - bw / 2, y - bh / 2
    elif anchor == "mt":
        x0, y0 = x - bw / 2, y
    elif anchor == "mb":
        x0, y0 = x - bw / 2, y - bh
    elif anchor == "rm":
        x0, y0 = x - bw, y - bh / 2
    elif anchor == "lm":
        x0, y0 = x, y - bh / 2
    else:
        x0, y0 = x, y
    draw.rounded_rectangle([x0, y0, x0 + bw, y0 + bh], radius=5, fill=bg, outline=outline, width=1 if outline else 0)
    draw.text((x0 + pad_x - bbox[0], y0 + pad_y - bbox[1]), text, fill=fg, font=font)
    return (x0, y0, x0 + bw, y0 + bh)


def draw_dashed_line(draw, p0, p1, fill, width=2, dash=10, gap=7):
    dx, dy = p1[0] - p0[0], p1[1] - p0[1]
    dist = math.hypot(dx, dy)
    if dist < 1:
        return
    ux, uy = dx / dist, dy / dist
    t = 0.0
    while t < dist:
        t2 = min(dist, t + dash)
        draw.line([(p0[0] + ux * t, p0[1] + uy * t), (p0[0] + ux * t2, p0[1] + uy * t2)], fill=fill, width=width)
        t += dash + gap


def draw_arrow(draw, p0, p1, fill, width=3, head_len=11, head_w=6, dashed=False):
    if dashed:
        draw_dashed_line(draw, p0, p1, fill, width=width)
    else:
        draw.line([p0, p1], fill=fill, width=width)
    ang = math.atan2(p1[1] - p0[1], p1[0] - p0[0])
    tip = p1
    left = (tip[0] - head_len * math.cos(ang) + head_w * math.sin(ang),
            tip[1] - head_len * math.sin(ang) - head_w * math.cos(ang))
    right = (tip[0] - head_len * math.cos(ang) - head_w * math.sin(ang),
             tip[1] - head_len * math.sin(ang) + head_w * math.cos(ang))
    draw.polygon([tip, left, right], fill=fill)


def draw_dim(draw, p0, p1, label, font, color=MUTED, offset=0, tick=7):
    dx, dy = p1[0] - p0[0], p1[1] - p0[1]
    dist = math.hypot(dx, dy)
    if dist < 2:
        return
    nx, ny = -dy / dist, dx / dist
    a = (p0[0] + nx * offset, p0[1] + ny * offset)
    b = (p1[0] + nx * offset, p1[1] + ny * offset)
    draw.line([a, b], fill=color, width=2)
    draw.line([(a[0] - nx * tick, a[1] - ny * tick), (a[0] + nx * tick, a[1] + ny * tick)], fill=color, width=2)
    draw.line([(b[0] - nx * tick, b[1] - ny * tick), (b[0] + nx * tick, b[1] + ny * tick)], fill=color, width=2)
    mx, my = (a[0] + b[0]) / 2, (a[1] + b[1]) / 2
    pill(draw, mx, my, label, font, fg=INK, bg=(14, 19, 23), pad_x=5, pad_y=2, anchor="mm", outline=color)


def draw_compass(draw, cx, cy, r=32):
    draw.ellipse([cx - r, cy - r, cx + r, cy + r], fill=(13, 18, 22), outline=BORDER, width=2)
    draw.polygon([(cx, cy - r + 4), (cx - 8, cy), (cx + 8, cy)], fill=RED)
    draw.polygon([(cx, cy + r - 4), (cx - 8, cy), (cx + 8, cy)], fill=(96, 106, 112))
    draw.text((cx, cy - r - 18), "N", fill=RED, font=F(20, bold=True), anchor="mm")
    draw.text((cx, cy + r + 14), "S", fill=MUTED, font=F(12, bold=True), anchor="mm")
    draw.text((cx + r + 12, cy), "E", fill=MUTED, font=F(12, bold=True), anchor="mm")
    draw.text((cx - r - 12, cy), "W", fill=MUTED, font=F(12, bold=True), anchor="mm")


def draw_scale_bar(draw, x, y, px_per_m, metres=4):
    bh = 10
    for i in range(metres):
        x0 = x + i * px_per_m
        x1 = x + (i + 1) * px_per_m
        col = INK if i % 2 == 0 else (38, 46, 52)
        draw.rectangle([x0, y, x1, y + bh], fill=col, outline=INK, width=1)
        draw.text((x0, y + bh + 6), f"{i} m" if i == 0 else f"{i}", fill=INK, font=F(12, bold=True), anchor="mt")
    draw.text((x + metres * px_per_m, y + bh + 6), f"{metres} m", fill=INK, font=F(12, bold=True), anchor="mt")
    draw.text((x, y - 18), "SCALE (1:1 METRES)", fill=MUTED, font=F(11, bold=True))


def fit_cover(im, tw, th):
    iw, ih = im.size
    sc = max(tw / iw, th / ih)
    nw, nh = int(round(iw * sc)), int(round(ih * sc))
    r = im.resize((nw, nh), Image.LANCZOS)
    x0, y0 = (nw - tw) // 2, (nh - th) // 2
    return r.crop((x0, y0, x0 + tw, y0 + th))


def make_plan():
    raw = Image.open(RENDER / "plan" / "f0000.png").convert("RGBA")
    m = load_meta(RENDER / "plan" / "f0000.json")
    pw, ph = raw.size
    ov = Image.new("RGBA", (pw, ph), (0, 0, 0, 0))
    od = ImageDraw.Draw(ov)

    office_ids = {"V6", "V7", "V8", "V9"}
    copy_ids = {"V10", "V11", "V12"}
    px_m = m["pxPerM"]

    o_poly = [(p[0], p[1]) for p in m["office"]]
    b_poly = [(p[0], p[1]) for p in m["bullpen"]]
    c_poly = [(p[0], p[1]) for p in m["corridor"]]
    l_poly = [(p[0], p[1]) for p in m["lobby"]]
    od.polygon(o_poly, outline=(114, 212, 232, 130), width=2)
    od.polygon(b_poly, outline=(240, 196, 100, 130), width=2)
    od.polygon(c_poly, outline=(146, 166, 170, 110), width=2)
    od.polygon(l_poly, outline=(188, 172, 138, 110), width=2)

    cone_len = {
        "V1": 3.4, "V2": 3.2, "V3": 3.4, "V4": 2.9, "V5": 3.1, "V6": 2.8,
        "V7": 2.6, "V8": 2.1, "V9": 2.1, "V10": 3.5, "V11": 2.0, "V12": 2.6,
    }
    for c in m["cams"]:
        cid = c["id"]
        x0, y0 = c["pos"][0], c["pos"][1]
        tx, ty = c["target"][0], c["target"][1]
        ang = math.atan2(ty - y0, tx - x0)
        hfov = math.atan(18.0 / c["mm"]) * 0.56
        L = cone_len.get(cid, 2.6) * px_m
        p1 = (x0 + L * math.cos(ang - hfov), y0 + L * math.sin(ang - hfov))
        p2 = (x0 + L * math.cos(ang + hfov), y0 + L * math.sin(ang + hfov))
        rgb = (102, 204, 128) if cid in copy_ids else (114, 212, 232) if cid in office_ids else (240, 196, 100)
        od.polygon([(x0, y0), p1, p2], fill=rgb + (28,))
        od.line([(x0, y0), p1], fill=rgb + (145,), width=1)
        od.line([(x0, y0), p2], fill=rgb + (145,), width=1)

    plan_img = Image.alpha_composite(raw, ov).convert("RGB")
    pd = ImageDraw.Draw(plan_img)
    A = {k: (v[0], v[1]) for k, v in m["anchors"].items()}

    # Highlight 180-degree axis (dashed red) & V10 copy-edge sightline (dashed cyan)
    ax = m["axis180"]
    draw_dashed_line(pd, ax[0][:2], ax[1][:2], RED, width=3, dash=10, gap=6)
    sl = m["sightline"]
    draw_dashed_line(pd, sl[0][:2], sl[1][:2], CYAN, width=3, dash=12, gap=7)

    # Highlight exterior rain windows (N behind Harada + W wall) & key glass doors
    nw = A["north win"]
    pd.line([(nw[0] - 3.85 * px_m, nw[1] - 4), (nw[0] + 3.85 * px_m, nw[1] - 4)], fill=RAIN, width=7)
    ww = A["west win"]
    pd.line([(ww[0] - 4, o_poly[0][1] + 0.50 * px_m), (ww[0] - 4, o_poly[3][1] - 0.35 * px_m)], fill=RAIN, width=7)
    pd.line([(ww[0] - 4, b_poly[0][1] + 0.35 * px_m), (ww[0] - 4, b_poly[3][1] - 0.40 * px_m)], fill=RAIN, width=7)
    do = A["office door"]
    pd.line([(do[0] - 0.58 * px_m, do[1]), (do[0] + 0.58 * px_m, do[1])], fill=GOLD, width=6)
    de = A["entry doors"]
    pd.line([(de[0] - 1.05 * px_m, de[1]), (de[0] + 1.05 * px_m, de[1])], fill=GOLD, width=6)
    dx = A["east door"]
    pd.line([(dx[0], dx[1] - 0.48 * px_m), (dx[0], dx[1] + 0.48 * px_m)], fill=GREEN, width=6)

    def lbl(text, xy, bg=(14, 19, 23), fg=INK, anchor="mm", outline=BORDER, size=11):
        pill(pd, xy[0], xy[1], text, F(size, bold=True), fg=fg, bg=bg, pad_x=6, pad_y=2, anchor=anchor, outline=outline)

    # Exterior window callouts
    lbl("4-BAY NORTH RAIN WINDOWS (blinds behind Harada)", (nw[0], nw[1] - 26), fg=RAIN, size=10.5, outline=RAIN)
    lbl("WEST RAIN WINDOWS", (ww[0] - 96, b_poly[0][1] + 220), fg=RAIN, size=10.5, outline=RAIN)
    lbl("(5th/6th floor Tokyo)", (ww[0] - 96, b_poly[0][1] + 242), fg=MUTED, size=9.5)
    lbl("W WIN (2-bay)", (ww[0] - 78, (o_poly[0][1] + o_poly[3][1]) / 2), fg=RAIN, size=10, outline=RAIN)

    # Harada's office
    lbl("HARADA'S DESK", (A["harada desk"][0], A["harada desk"][1] - 2), fg=CYAN, bg=(14, 24, 28), size=10)
    lbl("180° LINE (x=0)", (ax[0][0] - 84, ax[0][1] + 24), fg=RED, size=9.5, outline=RED)
    lbl("V7/V8/V9 stay EAST ->", (ax[0][0] + 158, ax[0][1] + 32), fg=CYAN, size=9.5)
    lbl("BOOKCASE", (A["bookcase"][0] - 48, A["bookcase"][1] - 88), fg=MUTED, size=9.5)
    lbl("D_OFFICE (swings N)", (do[0] - 78, do[1] - 20), fg=GOLD, size=10, outline=GOLD)

    # 3 TVs
    lbl("TV1: NEWS", (A["tv1"][0], A["tv1"][1] + 24), fg=BLUE, size=9.5, outline=BLUE)
    lbl("TV2: WEATHER", (A["tv2"][0], A["tv2"][1] + 24), fg=GREEN, size=9.5, outline=GREEN)
    lbl("TV3: BASEBALL", (A["tv3"][0], A["tv3"][1] + 24), fg=AMBER, size=9.5, outline=AMBER)

    # Desk pods & props
    lbl("POD NW (4 desks)", A["pod nw"], size=10, outline=GOLD)
    lbl("POD NE (4 desks)", (A["pod ne"][0] + 18, A["pod ne"][1] + 14), size=10, outline=GOLD)
    lbl("KONDO'S DESK", (A["kondo desk"][0] - 20, A["kondo desk"][1] - 44), fg=AMBER, size=9, outline=AMBER)
    lbl("POD SW (4 desks)", A["pod sw"], size=10, outline=GOLD)
    lbl("POD SE (2 desks)", A["pod se"], size=10, outline=GOLD)
    lbl("1.56 m AISLE", (A["aisle"][0], A["aisle"][1] - 78), fg=GOLD, size=9.5)
    lbl("FAX", (A["fax"][0] - 32, A["fax"][1]), fg=MUTED, size=9)

    # East corridor & SE copy station
    lbl("STAIRS / SAFE", (A["stairs"][0], A["stairs"][1] - 24), fg=GREEN, size=10, outline=GREEN)
    lbl("(downstairs, b1407)", (A["stairs"][0], A["stairs"][1] - 4), fg=MUTED, size=9)
    lbl("D_EAST", (dx[0] + 42, dx[1]), fg=GREEN, size=9.5, outline=GREEN)
    lbl("PHOTOCOPIER", (A["copier"][0] + 20, A["copier"][1] - 66), fg=GREEN, bg=(14, 24, 18), size=10, outline=GREEN)
    lbl("+ corkboard (s82a)", (A["copier"][0] + 20, A["copier"][1] - 46), fg=MUTED, size=9)
    lbl("V10 SIGHTLINE", (sl[0][0] * 0.68 + sl[1][0] * 0.32 + 66, sl[0][1] * 0.68 + sl[1][1] * 0.32 + 28), fg=CYAN, size=9, outline=CYAN)
    lbl("EAST CORRIDOR", (A["corridor"][0], A["corridor"][1] - 10), fg=MUTED, size=10)
    lbl("2.40 m wide", (A["corridor"][0], A["corridor"][1] + 10), fg=MUTED, size=9)

    # South entry & lobby
    lbl("D_ENTRY  (L leaf: TOTO SHIMBUN kanji)", (de[0], de[1] + 22), fg=GOLD, size=10, outline=GOLD)
    lbl("ELEVATOR DOORS", (A["elevator"][0], A["elevator"][1] + 24), fg=ALUM, size=10, outline=ALUM)

    # Room banners
    lbl("HARADA'S GLASS OFFICE  ·  8.80 x 3.60 m  ·  H 2.90 m", (A["office"][0] - 165, o_poly[0][1] + 188),
        fg=CYAN, bg=(14, 22, 26), size=10.5, outline=CYAN)
    lbl("NEWSROOM BULLPEN  ·  8.80 x 9.60 m  ·  H 2.90 m  ·  14 DESKS", (A["bullpen"][0], A["bullpen"][1] + 6),
        fg=GOLD, bg=(18, 22, 18), size=10.5, outline=GOLD)
    lbl("SOUTH ELEVATOR LOBBY  ·  2.40 m (interior, no rain)", (c_poly[0][0] - 40, (l_poly[0][1] + l_poly[3][1]) / 2 + 8),
        fg=ALUM, bg=(18, 20, 22), size=10)

    # Dimensions
    draw_dim(pd, o_poly[0], o_poly[1], "8.80 m", F(12, bold=True), GOLD, offset=-64)
    draw_dim(pd, c_poly[0], c_poly[1], "2.40 m", F(11, bold=True), GREEN, offset=-64)
    draw_dim(pd, o_poly[3], o_poly[0], "3.60 m", F(11, bold=True), CYAN, offset=-170)
    draw_dim(pd, b_poly[3], b_poly[0], "9.60 m", F(12, bold=True), GOLD, offset=-170)
    draw_dim(pd, l_poly[3], l_poly[0], "2.40 m", F(11, bold=True), ALUM, offset=-170)
    draw_dim(pd, c_poly[1], c_poly[2], "15.60 m", F(12, bold=True), MUTED, offset=-54)

    # Camera badges
    offsets = {
        "V1": (-30, 0), "V2": (28, 0), "V3": (30, 0), "V4": (-30, 0),
        "V5": (0, 22), "V6": (-28, 0), "V7": (28, 0), "V8": (28, -12),
        "V9": (28, -6), "V10": (28, 6), "V11": (-28, -8), "V12": (-30, 0),
    }
    for c in m["cams"]:
        cid = c["id"]
        x, y = c["pos"][0], c["pos"][1]
        bg = GREEN if cid in copy_ids else CYAN if cid in office_ids else GOLD
        pd.ellipse([x - 6, y - 6, x + 6, y + 6], fill=bg, outline=(12, 16, 20), width=2)
        ox, oy = offsets.get(cid, (0, -18))
        pill(pd, x + ox, y + oy, cid, F(11, bold=True), fg=(12, 15, 18), bg=bg, pad_x=5, pad_y=1, anchor="mm")

    # Crop unused extreme outer left/right blank space
    x_min = max(0, int(o_poly[0][0] - 210))
    x_max = min(pw, int(c_poly[1][0] + 100))
    y_min = max(0, int(o_poly[0][1] - 102))
    y_max = min(ph, int(l_poly[2][1] + 92))
    plan_crop = plan_img.crop((x_min, y_min, x_max, y_max))
    cw, ch = plan_crop.size

    side_w = 570
    hdr_h = 86
    pad = 16
    W = cw + side_w + pad * 3
    H = hdr_h + ch + pad * 2
    canvas = Image.new("RGB", (W, H), BG)
    cd = ImageDraw.Draw(canvas)
    draw_header(cd, W, "TOTO SHIMBUN NEWSROOM  —  LOCKED 3D FLOOR PLAN (NORTH UP)",
                "Upper-floor NW corner (5th/6th floor, rain)  ·  Bullpen, Harada's glass office, SE copy station & corridors  ·  scripts/festival/greybox/toto.js",
                h=hdr_h)
    canvas.paste(plan_crop, (pad, hdr_h + pad))
    cd.rectangle([pad, hdr_h + pad, pad + cw, hdr_h + pad + ch], outline=BORDER, width=2)

    draw_compass(cd, pad + 64, hdr_h + pad + 72, r=28)
    draw_scale_bar(cd, pad + 26, hdr_h + pad + ch - 46, px_m, metres=4)

    # Right sidebar
    sx = pad * 2 + cw
    sy = hdr_h + pad
    cd.rounded_rectangle([sx, sy, sx + side_w, sy + ch], radius=8, fill=PANEL, outline=BORDER, width=1)
    y = sy + 16
    tw = side_w - 32
    cd.text((sx + 16, y), "FOUR LOCKED SPATIAL RULES", fill=GOLD, font=F(17, bold=True))
    y += 28
    rules = [
        ("1. Upper-floor NW corner (4 connected zones).",
         "Bullpen 8.80 x 9.60 m (center) + Harada's full-width glass office 8.80 x 3.60 m (north) + east corridor 2.40 m wide (stairwell/safe at north end) + south elevator lobby 2.40 m deep. D_ENTRY is interior (NO street rain glass, fixing new-jack-walks-in-1 drift)."),
        ("2. Rain windows, 3 TVs & 14-desk shima layout.",
         "Exterior rain-streaked windows line the WEST wall & NORTH wall behind Harada. 3 evenly spaced ceiling TVs hang at z = -3.42 facing SOUTH: News (W), Weather (C), Baseball (E). Reverses show TV backs. 1.56 m central aisle splits 4 back-to-back desk pods (NW 4, NE 4 w/ Kondo's empty desk, SW 4, SE 2)."),
        ("3. SE copy station & east-edge sightline (s82a).",
         "POD SE holds only 2 aisle-side desks, leaving a 1.55 m walkway in front of the photocopier & corkboard on the glazed east wall. V10 sees Vera & Harada beside the copier with a direct sightline NNW through Harada's glass wall to Jack inside (300 / 512), while V1 crops the copier out."),
        ("4. Harada's desk & 180-degree line (x = 0).",
         "Desk faces N-S (Harada north facing south through D_OFFICE; visitor south facing north; nameplate facing south). All office coverage (V7, V8, V9) stays EAST of x = 0: visitor is ALWAYS screen LEFT (glass/bullpen behind in V9), Harada ALWAYS RIGHT (north blinds in V8)."),
    ]
    for title_r, body_r in rules:
        cd.text((sx + 16, y), title_r, fill=INK, font=F(13, bold=True))
        y += 19
        for ln in wrap_text(cd, body_r, F(12), tw):
            cd.text((sx + 16, y), ln, fill=MUTED, font=F(12))
            y += 16
        y += 10

    cd.text((sx + 16, y), "ZONE & OPENING KEY", fill=GOLD, font=F(14, bold=True))
    y += 22
    for col, txt in [
        (RAIN, "Exterior rain-streaked windows (W & N walls)"),
        (GOLD, "Bullpen cameras V1-V5 & glass doors (D_OFFICE, D_ENTRY)"),
        (CYAN, "Office cameras V6-V9 & V10 copy-edge sightline"),
        (GREEN, "Copy-station cameras V10-V12, D_EAST & stairwell"),
        (RED, "Office 180-degree line (x = 0) — stay EAST"),
    ]:
        cd.rectangle([sx + 16, y + 2, sx + 28, y + 14], fill=col)
        cd.text((sx + 36, y), txt, fill=INK, font=F(12))
        y += 20
    y += 10

    cd.text((sx + 16, y), "CAMERA LIST (V1 - V12)", fill=GOLD, font=F(14, bold=True))
    y += 22
    cam_notes = [
        ("V1", "25mm", "Bullpen master N (new-empty-newsroom / 104 / 108)"),
        ("V2", "24mm", "Entry doors NNW (kanji leaf L — jack-walks-in-1)"),
        ("V3", "25mm", "Aisle reverse S (toward D_ENTRY — jack-walks-in-2)"),
        ("V4", "30mm", "Harada doorway N (jack-walks-in-3/4 & s53a/297)"),
        ("V5", "22mm", "Bullpen floor ESE (toward SE copy station)"),
        ("V6", "24mm", "Harada POV S (TV backs, bullpen — checks 468)"),
        ("V7", "26mm", "Office 2-shot W, east of line (298 / 105)"),
        ("V8", "40mm", "OTS Harada NNW, blinds behind (469 / 510)"),
        ("V9", "40mm", "OTS Visitor SSW, bullpen behind (511 / 106 / 509)"),
        ("V10", "21mm", "SE copy edge NNW (copier + Jack — 300 / 512)"),
        ("V11", "34mm", "Copier CU SSE (lid, scan bar, corkboard — 301)"),
        ("V12", "26mm", "Copy handoff N (Vera L, Harada R, clerk — 302)"),
    ]
    for cid, mm, desc in cam_notes:
        col = GREEN if cid in copy_ids else CYAN if cid in office_ids else GOLD
        cd.text((sx + 16, y), cid, fill=col, font=F(12, bold=True, mono=True))
        cd.text((sx + 54, y), mm, fill=MUTED, font=F(12, mono=True))
        cd.text((sx + 96, y), desc, fill=INK, font=F(11.5))
        y += 20

    y += 10
    cd.text((sx + 16, y), "Hero plate: public/film/img/s82/new-empty-newsroom.jpg", fill=MUTED, font=F(11))
    cd.text((sx + 16, y + 17), "Viewer: node scripts/festival/greybox/serve.cjs toto-view.html 4173", fill=MUTED, font=F(11))

    out = OUT / "toto-plan.jpg"
    canvas.save(out, quality=92)
    print(f"wrote {out} ({W}x{H})")


def make_views():
    cols, tw, th = 4, 474, 267
    gap, cap_h, pad = 12, 42, 16
    sec_h = 34
    hdr_h = 86
    W = pad * 2 + cols * tw + (cols - 1) * gap
    block_h = sec_h + 3 * (th + cap_h) + 3 * gap
    H = hdr_h + pad + block_h * 2 + pad * 2
    canvas = Image.new("RGB", (W, H), BG)
    d = ImageDraw.Draw(canvas)
    draw_header(d, W, "TOTO SHIMBUN NEWSROOM  —  24 EMPTY-SET CAMERA VIEWS (V1 - V12)",
                "Top 12: OVERCAST DAY RAIN (s53a / s82)  ·  Bottom 12: AFTER-HOURS NIGHT (half fluorescents off, Harada desk lamp on)",
                h=hdr_h)

    office_ids = {"V6", "V7", "V8", "V9"}
    copy_ids = {"V10", "V11", "V12"}
    short = {
        "V1": "Bullpen master (N, 104 / new-empty)", "V2": "Entry doors (NNW, kanji leaf L)",
        "V3": "Aisle reverse (S, toward D_ENTRY)", "V4": "Harada doorway (N, 297 / walk-3)",
        "V5": "Bullpen east (ESE -> copy station)", "V6": "Harada POV (S, TV backs)",
        "V7": "Office 2-shot (W, east of 180°)", "V8": "OTS Harada (NNW, north blinds)",
        "V9": "OTS Visitor (SSW, bullpen behind)", "V10": "SE copy edge (NNW -> Jack, 300)",
        "V11": "Copier CU (SSE, lid & corkboard)", "V12": "Copy handoff (N, 302)",
    }
    for band, (label, start_i, col) in enumerate([
        ("OVERCAST DAY RAIN  —  V1 to V12 (s53a / s82)", 0, GOLD),
        ("AFTER-HOURS NIGHT  —  V1 to V12 (empty floor, desk lamp on, dark Tokyo skyline)", 12, CYAN),
    ]):
        by = hdr_h + pad + band * (block_h + pad)
        d.rectangle([pad, by, W - pad, by + sec_h - 4], fill=(16, 23, 28), outline=col, width=1)
        d.text((pad + 12, by + 7), label, fill=col, font=F(15, bold=True))
        for k in range(12):
            idx = start_i + k
            im = Image.open(RENDER / "stills" / f"f{idx:04d}.png").convert("RGB").resize((tw, th), Image.LANCZOS)
            m = load_meta(RENDER / "stills" / f"f{idx:04d}.json")
            r, c = divmod(k, cols)
            x = pad + c * (tw + gap)
            y = by + sec_h + r * (th + cap_h + gap)
            canvas.paste(im, (x, y))
            d.rectangle([x, y, x + tw, y + th], outline=BORDER, width=1)
            cid = m["cam"]
            bg = GREEN if cid in copy_ids else CYAN if cid in office_ids else GOLD
            _, _, bx1, _ = pill(d, x + 2, y + th + 6, cid, F(11, bold=True), fg=(12, 15, 18), bg=bg, pad_x=5, pad_y=1)
            tx0 = bx1 + 8
            d.text((tx0, y + th + 6), short.get(cid, m["name"]), fill=INK, font=F(12, bold=True))
            d.text((tx0, y + th + 23), f"{m['name']}  ·  {m['light'].upper()}", fill=MUTED, font=F(10.5))

    out = OUT / "toto-views.jpg"
    canvas.save(out, quality=91)
    print(f"wrote {out} ({W}x{H})")


def make_blocking():
    cols, rows = 3, 2
    tw, th = 600, 740
    gap, top_h, foot_h, pad = 16, 36, 76, 20
    hdr_h = 86
    W = pad * 2 + cols * tw + (cols - 1) * gap
    H = hdr_h + pad + rows * (top_h + th + foot_h + gap) + pad
    canvas = Image.new("RGB", (W, H), BG)
    d = ImageDraw.Draw(canvas)
    draw_header(d, W, "TOTO SHIMBUN NEWSROOM  —  SCENE BLOCKING (6 KEY SEQUENCES)",
                "Top-down north-up  ·  Continuous movement across lobby, bullpen, Harada's glass office & SE copy station  ·  s53a -> s82 -> s82a",
                h=hdr_h)

    for i in range(6):
        raw = Image.open(RENDER / "block" / f"f{i:04d}.png").convert("RGB")
        m = load_meta(RENDER / "block" / f"f{i:04d}.json")
        # Crop tightly around the building footprint (11.2 x 15.6 m)
        o0, c2 = m["office"][0], m["corridor"][2]
        x0, x1 = max(0, o0[0] - 48), min(raw.width, c2[0] + 48)
        y0, y1 = max(0, o0[1] - 40), min(raw.height, c2[1] + 40)
        cw, ch = x1 - x0, y1 - y0
        crop = raw.crop((x0, y0, x1, y1))
        sc = min(tw / cw, th / ch)
        nw, nh = int(round(cw * sc)), int(round(ch * sc))
        crop = crop.resize((nw, nh), Image.LANCZOS)
        tile = Image.new("RGB", (tw, th), (10, 14, 18))
        ox, oy = (tw - nw) // 2, (th - nh) // 2
        tile.paste(crop, (ox, oy))
        td = ImageDraw.Draw(tile)
        tx = lambda p: (ox + (p[0] - x0) * sc, oy + (p[1] - y0) * sc)

        b = m["block"]
        for path in b["paths"]:
            pts = [tx(p) for p in path["px"]]
            col = tuple(int(path["color"][j:j + 2], 16) for j in (1, 3, 5))
            for a, bpt in zip(pts[:-1], pts[1:]):
                if path.get("dashed"):
                    draw_dashed_line(td, a, bpt, col, width=3, dash=9, gap=6)
                else:
                    td.line([a, bpt], fill=col, width=3)
            if len(pts) >= 2 and path.get("who") != "line":
                draw_arrow(td, pts[-2], pts[-1], col, width=3, head_len=12, head_w=6, dashed=path.get("dashed", False))
            td.ellipse([pts[0][0] - 4, pts[0][1] - 4, pts[0][0] + 4, pts[0][1] + 4], fill=col)
        for n in b["notes"]:
            p = tx(n["px"])
            pill(td, p[0], p[1], n["text"], F(11, bold=True), fg=INK, bg=(12, 16, 20), pad_x=6, pad_y=2, anchor="mm", outline=GOLD)

        r, c = divmod(i, cols)
        x = pad + c * (tw + gap)
        y = hdr_h + pad + r * (top_h + th + foot_h + gap)
        d.rectangle([x, y, x + tw, y + top_h], fill=(16, 23, 28), outline=BORDER, width=1)
        d.text((x + 12, y + 9), f"{i + 1}. {b['title']}", fill=GOLD, font=F(13.5, bold=True))
        canvas.paste(tile, (x, y + top_h))
        d.rectangle([x, y + top_h, x + tw, y + top_h + th], outline=BORDER, width=1)
        d.rectangle([x, y + top_h + th, x + tw, y + top_h + th + foot_h], fill=PANEL, outline=BORDER, width=1)
        fy = y + top_h + th + 8
        for path in b["paths"]:
            col = tuple(int(path["color"][j:j + 2], 16) for j in (1, 3, 5))
            d.rectangle([x + 10, fy + 3, x + 20, fy + 13], fill=col)
            for ln in wrap_text(d, path["label"], F(11), tw - 36)[:2]:
                d.text((x + 26, fy), ln, fill=INK, font=F(11))
                fy += 15
            fy += 4

    out = OUT / "toto-blocking.jpg"
    canvas.save(out, quality=91)
    print(f"wrote {out} ({W}x{H})")


def make_shots():
    cols, rows = 2, 4
    tw, th = 916, 515
    gap, cap_h, pad = 16, 50, 20
    hdr_h = 86
    W = pad * 2 + cols * tw + gap
    H = hdr_h + pad + rows * (th + cap_h + gap) + pad
    canvas = Image.new("RGB", (W, H), BG)
    d = ImageDraw.Draw(canvas)
    draw_header(d, W, "TOTO SHIMBUN NEWSROOM  —  STAGED 3D SIGHTLINE & CAST CHECKS (8 SHOTS)",
                "Faceless scale mannequins (Jack 1.80 m, Vera 1.70 m, Harada 1.63 m, Clerk 1.69 m, Reporters) verifying continuity across s53a, s82 & s82a",
                h=hdr_h)

    for i in range(8):
        im = Image.open(RENDER / "shots" / f"f{i:04d}.png").convert("RGB").resize((tw, th), Image.LANCZOS)
        m = load_meta(RENDER / "shots" / f"f{i:04d}.json")
        r, c = divmod(i, cols)
        x = pad + c * (tw + gap)
        y = hdr_h + pad + r * (th + cap_h + gap)
        canvas.paste(im, (x, y))
        d.rectangle([x, y, x + tw, y + th], outline=BORDER, width=1)
        d.rectangle([x, y + th, x + tw, y + th + cap_h], fill=PANEL, outline=BORDER, width=1)
        tag = m["name"].upper()
        pill(d, x + 12, y + th + 13, tag, F(11, bold=True), fg=(12, 15, 18), bg=GOLD, pad_x=7, pad_y=3)
        lines = wrap_text(d, m["title"], F(12.5, bold=True), tw - 150)
        ly = y + th + (10 if len(lines) > 1 else 16)
        for ln in lines[:2]:
            d.text((x + 136, ly), ln, fill=INK, font=F(12.5, bold=True))
            ly += 17

    out = OUT / "toto-shots.jpg"
    canvas.save(out, quality=92)
    print(f"wrote {out} ({W}x{H})")


def make_over():
    pad, gap, hdr_h = 16, 16, 86
    tw1, th1 = 1600, 900
    tw2, th2 = (tw1 - gap) // 2, int(((tw1 - gap) // 2) * 9 / 16)
    W = tw1 + pad * 2
    H = hdr_h + pad + th1 + 36 + gap + th2 + 36 + pad
    canvas = Image.new("RGB", (W, H), BG)
    d = ImageDraw.Draw(canvas)
    draw_header(d, W, "TOTO SHIMBUN NEWSROOM  —  3D DOLLHOUSE CUTAWAYS",
                "Upper-floor NW corner: bullpen & 14 desks, Harada's glass office (N), SE copy station, east corridor & south elevator lobby",
                h=hdr_h)

    im0 = Image.open(RENDER / "over" / "f0000.png").convert("RGB").resize((tw1, th1), Image.LANCZOS)
    canvas.paste(im0, (pad, hdr_h + pad))
    d.rectangle([pad, hdr_h + pad, pad + tw1, hdr_h + pad + th1], outline=BORDER, width=1)
    d.text((pad + 12, hdr_h + pad + th1 + 9),
           "1. OVERCAST DAY (south cutaway) — Roof & south entry wall removed. Bullpen (4 pods), 3 TVs, Harada's glass office, SE copier & east corridor.",
           fill=GOLD, font=F(14, bold=True))

    y2 = hdr_h + pad + th1 + 36 + gap
    for k, (cap, col) in enumerate([
        ("2. AFTER-HOURS NIGHT (south cutaway) — Half fluorescents off, Harada desk lamp on, TVs glowing.", CYAN),
        ("3. REVERSE 3D (north cutaway) — North windows removed: Harada's office, 3 TV backs, D_ENTRY & lobby.", GOLD),
    ]):
        im = Image.open(RENDER / "over" / f"f{k + 1:04d}.png").convert("RGB").resize((tw2, th2), Image.LANCZOS)
        x = pad + k * (tw2 + gap)
        canvas.paste(im, (x, y2))
        d.rectangle([x, y2, x + tw2, y2 + th2], outline=BORDER, width=1)
        d.text((x + 10, y2 + th2 + 9), cap, fill=col, font=F(13, bold=True))

    out = OUT / "toto-over.jpg"
    canvas.save(out, quality=92)
    print(f"wrote {out} ({W}x{H})")


def make_audit():
    # 24-tile (4x6) audit of existing Toto Shimbun stills (s53a, s82, s82a) against the locked 3D plan.
    items = [
        ("public/film/img/s53a/297-the-glass-office.jpg", "DRIFT", "s53a/297-the-glass-office", "V4", "Office shrunk to W half & 3 TVs clustered right (locks W window & inward E-hinge door)."),
        ("public/film/img/s53a/468-the-photograph-on-her-desk.jpg", "MINOR", "s53a/468-photo-on-desk", "V6", "Full-width glass, E door L, W win R & 3 TVs match! Slip: TVs face N instead of backs."),
        ("public/film/img/s53a/469-what-they-are-told.jpg", "DRIFT", "s53a/469-what-they-are-told", "V8", "Harada shows bullpen & 3 clustered TVs behind her (real V8 = north rain blinds)."),
        ("public/film/img/s53a/298-there-was-no-car.jpg", "DRIFT", "s53a/298-there-was-no-car", "V7", "Desk rotated 90° (bullpen straight behind both); real V7 puts W window behind desk."),

        ("public/film/img/s53a/299-the-card-on-the-desk.jpg", "OK", "s53a/299-card-on-desk", "V7/INS", "Tight desk insert (card, Kondo photo, phone); minor English newspaper headline."),
        ("public/film/img/s82/new-empty-newsroom.jpg", "OK", "s82/new-empty-newsroom", "V1", "HERO MASTER: locks V1, 5-bay glass, 3 TVs, W rain windows, D_EAST & north blinds."),
        ("public/film/img/s82/104-the-newsroom.jpg", "OK", "s82/104-the-newsroom (unused)", "V1", "Exact match to hero master plate with Jack seated across from Harada in center."),
        ("public/film/img/s82/new-jack-walks-in-1.jpg", "MINOR", "s82/new-jack-walks-in-1", "V2", "Locks kanji door L & aisle view! Slip: raindrops & street reflected on interior D_ENTRY."),

        ("public/film/img/s82/new-jack-walks-in-2.jpg", "MINOR", "s82/new-jack-walks-in-2", "V3", "Great reverse! E glass L & D_ENTRY match. Slips: drops overcoat; W wall (R) lacks windows."),
        ("public/film/img/s82/new-jack-walks-in-3.jpg", "OK", "s82/new-jack-walks-in-3", "V4", "Strong V4 push-in down aisle; 5-bay glass, 3 TVs, W windows & Harada dead-center."),
        ("public/film/img/s82/new-jack-walks-in-4.jpg", "MINOR", "s82/new-jack-walks-in-4", "V4", "Matches 5-bay glass & TVs; Jack strides laterally E->W across aisle instead of straight N."),
        ("public/film/img/s82/105-the-tape-between-them.jpg", "DRIFT", "s82/105-tape-between-them", "V7", "Desk rotated 90° (bullpen & TV behind); real V7 = W win behind. Kondo photo 3rd variant."),

        ("public/film/img/s82/106-play.jpg", "MINOR", "s82/106-play", "V9/INS", "Cassette insert w/ bullpen behind (V9); white-sleeved hand from L, TVs face N, photo v3."),
        ("public/film/img/s82/509-twenty-years-younger.jpg", "OK", "s82/509-twenty-years-younger", "V9/INS", "Tight cassette insert; bullpen bokeh behind matches looking SSW from Harada's side."),
        ("public/film/img/s82/510-very-far-away.jpg", "DRIFT", "s82/510-very-far-away", "V8", "Harada OTS puts bullpen behind her (impossible w/ E-W desk; real V8 = north blinds)."),
        ("public/film/img/s82/511-twenty-years-ago.jpg", "MINOR", "s82/511-twenty-years-ago", "V9", "Jack OTS looking SSW: glass & bullpen behind match! Slip: TVs face N toward camera."),

        ("public/film/img/retakes_2026_10_20/107-her-dead-reporter-r1.jpg", "DRIFT", "retake/107-dead-reporter-r1", "V8", "Harada faces camera with 3-TV bullpen directly behind her (reuses 468 POV plate)."),
        ("public/film/img/s82/108-not-silent.jpg", "OK", "s82/108-not-silent", "V1", "Exact match to hero master plate; Jack talking across desk, Harada taking notes."),
        ("public/film/img/s82a/300-at-the-edge-of-the-newsroom.jpg", "MINOR", "s82a/300-edge-of-newsroom", "V10", "Locks SE copier, E glass & W win! Slips: 3 TVs clustered R; Jack sits facing S on phone."),
        ("public/film/img/s82a/301-the-bar-of-light.jpg", "MINOR", "s82a/301-the-bar-of-light", "V11", "Locks open copier + corkboard L & Harada R! Slip: outside turns dark night w/ warm lamps."),

        ("public/film/img/s82a/512-he-hasnt-stopped.jpg", "MINOR", "s82a/512-he-hasnt-stopped", "V10", "Matches V10 edge framing & copier R; same clustered TVs & Jack facing S (no Harada)."),
        ("public/film/img/s82a/513-i-will-take-care-of-it.jpg", "MINOR", "s82a/513-take-care-of-it", "V10/CU", "Matches copier & W win behind Harada; inherits clustered TVs from 300 plate."),
        ("public/film/img/s82a/514-hell-want-to-look-at-me.jpg", "DRIFT", "s82a/514-want-to-look-at-me", "V10/CU", "OTS shoulder is dark-suited man w/ glasses (not Harada); BG still shows north wall & 3 TVs."),
        ("public/film/img/s82a/302-the-copies.jpg", "OK", "s82a/302-the-copies", "V12", "Locks V12 handoff: Vera L, Harada R, E glass & copier + clerk R, W window & clock L."),
    ]
    present = [it for it in items if (REPO / it[0]).exists()]
    counts = {k: sum(1 for it in present if it[1] == k) for k in ("OK", "MINOR", "DRIFT", "NOTE")}
    cols, tw, th = 4, 460, 258
    gap, cap_h, hdr_h = 12, 54, 96
    rows = (len(present) + cols - 1) // cols
    W = cols * tw + (cols + 1) * gap
    H = hdr_h + rows * (th + cap_h) + (rows + 1) * gap
    canvas = Image.new("RGB", (W, H), BG)
    d = ImageDraw.Draw(canvas)
    draw_header(d, W, "TOTO SHIMBUN NEWSROOM  —  STILL CONTINUITY AUDIT (24 STILLS)",
                f"Checked against locked 3D plan (hero master: s82/new-empty-newsroom.jpg)  ·  "
                f"{counts['OK']} OK  ·  {counts['MINOR']} MINOR  ·  {counts['DRIFT']} DRIFT  ·  "
                "Main findings: office desk rotated 90° in 298/105, double-sided bullpen in 469/510/107, clustered TVs in 297/300",
                h=hdr_h)

    vcols = {"OK": GREEN, "MINOR": AMBER, "DRIFT": RED, "NOTE": BLUE}
    for i, (rel, verdict, label, ref, note) in enumerate(present):
        r, c = divmod(i, cols)
        x = gap + c * (tw + gap)
        y = hdr_h + gap + r * (th + cap_h + gap)
        im = fit_cover(Image.open(REPO / rel).convert("RGB"), tw, th)
        canvas.paste(im, (x, y))
        vc = vcols[verdict]
        d.rectangle([x, y, x + tw, y + th], outline=vc, width=2)
        d.rectangle([x, y + th, x + tw, y + th + cap_h], fill=PANEL, outline=BORDER, width=1)
        pill(d, x + 6, y + th + 6, verdict, F(10, bold=True), fg=(12, 15, 18), bg=vc, pad_x=5, pad_y=1)
        d.text((x + 62, y + th + 6), label, fill=INK, font=F(11.5, bold=True))
        pill(d, x + tw - 6, y + th + 13, ref, F(10, bold=True), fg=CYAN, bg=(16, 26, 30), pad_x=5, pad_y=1, anchor="rm")
        lines = wrap_text(d, note, F(10.5), tw - 14)
        ny = y + th + 24
        for ln in lines[:2]:
            d.text((x + 7, ny), ln, fill=MUTED, font=F(10.5))
            ny += 13

    out = OUT / "toto-audit.jpg"
    canvas.save(out, quality=90)
    print(f"wrote {out} ({W}x{H}) counts={counts}")


def copy_hd():
    hd = RENDER / "hd"
    if not hd.exists():
        return
    mapping = {
        0: "toto-V1-bullpen-master-day.jpg",
        1: "toto-V2-entry-doors-day.jpg",
        2: "toto-V3-aisle-reverse-day.jpg",
        6: "toto-V7-office-twoshot-day.jpg",
        7: "toto-V8-office-ots-harada-day.jpg",
        8: "toto-V9-office-ots-visitor-day.jpg",
        9: "toto-V10-copy-edge-north-day.jpg",
        11: "toto-V12-copy-handoff-day.jpg",
        12: "toto-V1-bullpen-master-night.jpg",
    }
    for idx, name in mapping.items():
        src = hd / f"f{idx:04d}.png"
        if src.exists():
            im = Image.open(src).convert("RGB")
            dst = OUT / name
            im.save(dst, quality=92)
            print(f"wrote {dst} ({im.size[0]}x{im.size[1]})")


if __name__ == "__main__":
    make_plan()
    make_views()
    make_blocking()
    make_shots()
    make_over()
    make_audit()
    copy_hd()
