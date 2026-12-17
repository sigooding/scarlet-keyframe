#!/usr/bin/env python3
"""Assemble labelled grey-box sheets for Kaneko's noodle bar and storeroom (The Hive, ground floor).

Reads raw renders + JSON metadata produced by `render.cjs` from `kaneko.html` and writes:
  - takes/greybox-guides/kaneko-plan.jpg      North-up locked floor plan, camera cones V1-V12, rules & dims
  - takes/greybox-guides/kaneko-views.jpg     All 24 empty-set stills (V1-V12 day + midnight/raid)
  - takes/greybox-guides/kaneko-blocking.jpg  6 key scene blocking diagrams (s17, s19-s20, s56-s57, s68, s84, s86)
  - takes/greybox-guides/kaneko-shots.jpg     4 staged 3D verification frames with cast
  - takes/greybox-guides/kaneko-over.jpg      3D dollhouse cutaways (day, midnight, raid)
  - takes/greybox-guides/kaneko-audit.jpg     Existing film stills audited against the locked 3D plan

Usage:
  python scripts/festival/greybox/kaneko-sheets.py [render_dir] [out_dir]
"""

import json
import math
import os
import sys
from pathlib import Path
from PIL import Image, ImageDraw, ImageFont

REPO = Path(__file__).resolve().parents[3]
RENDER = Path(sys.argv[1]) if len(sys.argv) > 1 else Path("/tmp/kaneko-render")
OUT = Path(sys.argv[2]) if len(sys.argv) > 2 else REPO / "takes" / "greybox-guides"
OUT.mkdir(parents=True, exist_ok=True)

FONT_REG = "/usr/share/fonts/truetype/dejavu/DejaVuSans.ttf"
FONT_BOLD = "/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf"
FONT_MONO = "/usr/share/fonts/truetype/dejavu/DejaVuSansMono-Bold.ttf"


def F(size, bold=False, mono=False):
    p = FONT_MONO if mono else (FONT_BOLD if bold else FONT_REG)
    return ImageFont.truetype(p, size)


BG = (14, 17, 20)
PANEL = (22, 26, 31)
BORDER = (58, 66, 74)
INK = (234, 232, 224)
MUTED = (162, 168, 174)
GOLD = (242, 198, 102)
CYAN = (118, 214, 234)
RED = (235, 92, 82)
GREEN = (102, 204, 128)
AMBER = (240, 176, 76)
BLUE = (110, 168, 238)
LINEN = (182, 166, 134)
INDIGO = (64, 96, 146)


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
    draw.rectangle([0, 0, w, h], fill=(10, 12, 15))
    draw.line([0, h - 1, w, h - 1], fill=GOLD, width=2)
    draw.text((28, 14), title, fill=GOLD, font=F(28, bold=True))
    draw.text((28, 52), subtitle, fill=MUTED, font=F(16))
    return h


def pill(draw, x, y, text, font, fg=(15, 17, 20), bg=GOLD, pad_x=7, pad_y=3, anchor="lt", outline=None):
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


def draw_arrow(draw, p0, p1, fill, width=3, head_len=12, head_w=6, dashed=False):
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
    pill(draw, mx, my, label, font, fg=INK, bg=(18, 22, 26), pad_x=5, pad_y=2, anchor="mm", outline=color)


def draw_compass(draw, cx, cy, r=32):
    draw.ellipse([cx - r, cy - r, cx + r, cy + r], fill=(16, 19, 23), outline=BORDER, width=2)
    # North red needle
    draw.polygon([(cx, cy - r + 4), (cx - 8, cy), (cx + 8, cy)], fill=RED)
    # South muted needle
    draw.polygon([(cx, cy + r - 4), (cx - 8, cy), (cx + 8, cy)], fill=(96, 104, 112))
    draw.text((cx, cy - r - 18), "N", fill=RED, font=F(20, bold=True), anchor="mm")
    draw.text((cx, cy + r + 14), "S", fill=MUTED, font=F(12, bold=True), anchor="mm")
    draw.text((cx + r + 12, cy), "E", fill=MUTED, font=F(12, bold=True), anchor="mm")
    draw.text((cx - r - 12, cy), "W", fill=MUTED, font=F(12, bold=True), anchor="mm")


def draw_scale_bar(draw, x, y, px_per_m, metres=3):
    bh = 10
    for i in range(metres):
        x0 = x + i * px_per_m
        x1 = x + (i + 1) * px_per_m
        col = INK if i % 2 == 0 else (38, 44, 50)
        draw.rectangle([x0, y, x1, y + bh], fill=col, outline=INK, width=1)
        draw.text((x0, y + bh + 6), f"{i} m" if i == 0 else f"{i}", fill=INK, font=F(12, bold=True), anchor="mt")
    draw.text((x + metres * px_per_m, y + bh + 6), f"{metres} m", fill=INK, font=F(12, bold=True), anchor="mt")
    draw.text((x, y - 18), "SCALE (1:1 METRES)", fill=MUTED, font=F(11, bold=True))


def make_plan():
    raw = Image.open(RENDER / "plan" / "f0000.png").convert("RGBA")
    m = load_meta(RENDER / "plan" / "f0000.json")
    pw, ph = raw.size  # 1920 x 1180

    # Draw semi-transparent camera cones on an overlay
    ov = Image.new("RGBA", (pw, ph), (0, 0, 0, 0))
    od = ImageDraw.Draw(ov)

    store_ids = {"V7", "V8", "V9", "V10", "V11"}
    px_m = m["pxPerM"]

    # Highlight counter & storeroom room perimeters lightly
    c_poly = [(p[0], p[1]) for p in m["counter"]]
    s_poly = [(p[0], p[1]) for p in m["store"]]
    od.polygon(c_poly, outline=(242, 198, 102, 110), width=2)
    od.polygon(s_poly, outline=(118, 214, 234, 110), width=2)

    # Camera cones
    cone_len = {
        "V1": 2.4, "V2": 2.1, "V3": 2.5, "V4": 2.4, "V5": 2.4, "V6": 1.6,
        "V7": 2.3, "V8": 1.5, "V9": 2.0, "V10": 1.5, "V11": 1.6, "V12": 1.6,
    }
    for c in m["cams"]:
        x0, y0 = c["pos"][0], c["pos"][1]
        tx, ty = c["target"][0], c["target"][1]
        ang = math.atan2(ty - y0, tx - x0)
        hfov = math.atan(18.0 / c["mm"]) * 0.62  # tightened slightly for legibility
        L = cone_len.get(c["id"], 2.0) * px_m
        p1 = (x0 + L * math.cos(ang - hfov), y0 + L * math.sin(ang - hfov))
        p2 = (x0 + L * math.cos(ang + hfov), y0 + L * math.sin(ang + hfov))
        col = (118, 214, 234, 34) if c["id"] in store_ids else (242, 198, 102, 32)
        edge = (118, 214, 234, 145) if c["id"] in store_ids else (242, 198, 102, 145)
        od.polygon([(x0, y0), p1, p2], fill=col)
        od.line([(x0, y0), p1], fill=edge, width=1)
        od.line([(x0, y0), p2], fill=edge, width=1)

    plan_img = Image.alpha_composite(raw, ov).convert("RGB")
    pd = ImageDraw.Draw(plan_img)

    A = {k: (v[0], v[1]) for k, v in m["anchors"].items()}

    # s57 sightline (dashed red)
    sl = m["sightline"]
    draw_dashed_line(pd, sl[0][:2], sl[1][:2], RED, width=3, dash=12, gap=7)

    # Highlight the two distinct curtained doorways with thick coloured bars
    # Linen storeroom curtain (x=2.15, z=-1.52..-0.58)
    sc = A["store curtain"]
    pd.line([(sc[0], sc[1] - 0.47 * px_m), (sc[0], sc[1] + 0.47 * px_m)], fill=LINEN, width=8)
    # Indigo noren back exit (x=1.32..2.04, z=-3.10)
    be = A["back exit"]
    pd.line([(be[0] - 0.36 * px_m, be[1]), (be[0] + 0.36 * px_m, be[1])], fill=INDIGO, width=8)

    # Number the 6 stools (1 west to 6 east)
    s1, s6 = A["stool 1"], A["stool 6"]
    for i in range(6):
        t = i / 5.0
        sx = s1[0] + (s6[0] - s1[0]) * t
        sy = s1[1] + (s6[1] - s1[1]) * t
        if i == 2:
            pd.ellipse([sx - 18, sy - 18, sx + 18, sy + 18], outline=RED, width=3)
            pd.text((sx, sy), "3", fill=GOLD, font=F(15, bold=True), anchor="mm")
        else:
            pd.text((sx, sy), str(i + 1), fill=INK, font=F(13, bold=True), anchor="mm")

    # Feature labels (kept crisp and clear of icons)
    def lbl(text, xy, bg=(18, 22, 26), fg=INK, anchor="mm", outline=BORDER, size=13):
        pill(pd, xy[0], xy[1], text, F(size, bold=True), fg=fg, bg=bg, pad_x=6, pad_y=2, anchor=anchor, outline=outline)

    lbl("STOVE + POT", (A["stove + pot"][0], A["stove + pot"][1] - 58), size=12)
    lbl("ALARM PIPE (3x)", (A["iron alarm pipe"][0] - 96, A["iron alarm pipe"][1] + 22), fg=AMBER, size=11)
    lbl("SINK", (A["sink"][0], A["sink"][1] - 52), size=12)
    lbl("KANEKO SIGN (kanji + bowl)", (A["kaneko sign"][0] + 6, A["kaneko sign"][1] - 28), fg=GOLD, size=11)
    lbl("BOWLS CABINET", (A["bowls cabinet"][0] + 10, A["bowls cabinet"][1] + 46), size=11)
    lbl("RACK", (A["stock rack"][0], A["stock rack"][1] + 46), size=11)
    lbl("STRAIGHT COUNTER (3.42 m)", A["counter"], fg=GOLD, bg=(26, 20, 14), size=13)
    lbl("0.88 m GAP", (A["pass-through"][0] - 4, A["pass-through"][1] - 56), fg=GOLD, size=11)
    lbl("STOOL 3 (Jack / Vera)", (A["stool 3"][0], A["stool 3"][1] + 72), fg=RED, size=11, outline=RED)
    lbl("ROLL-DOWN SHUTTER (open / 36% / shut)", (A["shutter"][0] - 45, A["shutter"][1] + 42), fg=GOLD, size=12)

    lbl("INDIGO NOREN BACK EXIT", (be[0] - 4, be[1] - 34), fg=(196, 218, 250), bg=(26, 38, 58), size=12, outline=INDIGO)
    lbl("LINEN CURTAIN", (sc[0] - 2, sc[1] + 10), fg=(24, 20, 14), bg=LINEN, size=11, anchor="mm")
    lbl("0.10 m THIN WALL", (A["thin wall"][0] + 2, A["thin wall"][1] - 46), fg=AMBER, size=11)

    lbl("FUTON (flat / folded s84)", (A["futon"][0] + 6, A["futon"][1] + 18), size=12)
    lbl("CRATES + NEGI", (A["veg crates"][0] - 8, A["veg crates"][1] + 38), fg=GREEN, size=11)
    lbl("TAPED SKETCHES", (A["taped sketches"][0] - 8, A["taped sketches"][1] - 36), fg=CYAN, size=11)
    lbl("FLOUR A & B (6-7 high)", (A["flour stacks"][0], A["flour stacks"][1] - 60), fg=AMBER, size=11)
    lbl("FLOUR C (Jack)", (A["jack sack"][0] - 12, A["jack sack"][1] + 58), fg=AMBER, size=11)
    lbl("SOLID N WALL (no door)", (A["flour stacks"][0] - 10, A["taped sketches"][1] - 86), fg=RED, size=11, outline=RED)
    lbl("BLIND S WALL (no door to passage)", (A["blind wall"][0] + 62, A["blind wall"][1] + 132), fg=CYAN, size=12, outline=CYAN)
    lbl("s57 PEEK SIGHTLINE", ((sl[0][0] + sl[1][0]) / 2, (sl[0][1] + sl[1][1]) / 2 - 22), fg=RED, size=11, outline=RED)

    # Big room banners
    lbl("NOODLE COUNTER STALL  ·  4.30 x 3.10 m  ·  H 2.45 m", (A["serving aisle"][0], A["serving aisle"][1] - 16),
        fg=GOLD, bg=(18, 22, 18), size=13, outline=GOLD)
    lbl("STOREROOM  ·  2.65 x 3.60 m  ·  H 2.35 m", (A["storeroom"][0] - 2, A["storeroom"][1] + 196),
        fg=CYAN, bg=(16, 22, 26), size=13, outline=CYAN)
    lbl("FRONT HIVE PASSAGE (damp concrete + water trickle, 2.25 m wide)", (A["front passage"][0], A["front passage"][1] + 58),
        fg=MUTED, bg=(16, 20, 23), size=13)
    lbl("REAR SERVICE PASSAGE (1.16 m)", (A["rear passage"][0] + 20, A["rear passage"][1] - 12),
        fg=CYAN, bg=(16, 20, 23), size=12)
    lbl("STAIRS UP (9 steps -> dentist)", (A["stairs up"][0], A["stairs up"][1] - 4),
        fg=INK, bg=(26, 30, 34), size=12, outline=CYAN)
    draw_arrow(pd, (A["stairs up"][0] + 120, A["stairs up"][1] + 32), (A["stairs up"][0] - 120, A["stairs up"][1] + 32), CYAN, width=3)

    # Dimension lines
    draw_dim(pd, c_poly[0], c_poly[1], "4.30 m", F(12, bold=True), GOLD, offset=-215)
    draw_dim(pd, s_poly[0], s_poly[1], "2.65 m", F(12, bold=True), CYAN, offset=-142)
    draw_dim(pd, c_poly[3], c_poly[0], "3.10 m", F(12, bold=True), GOLD, offset=-158)
    draw_dim(pd, s_poly[1], s_poly[2], "3.60 m", F(12, bold=True), CYAN, offset=-54)

    # Camera badges (offset slightly where labels/markers crowd)
    offsets = {"V7": (-30, 14), "V8": (30, -8), "V10": (28, -14), "V11": (-16, -24), "V9": (0, 22), "V1": (0, 16), "V3": (0, 14), "V6": (0, 2), "V12": (0, 14)}
    for c in m["cams"]:
        cid = c["id"]
        x, y = c["pos"][0], c["pos"][1]
        dx, dy = offsets.get(cid, (0, 0))
        is_s = cid in store_ids
        bg = CYAN if is_s else GOLD
        pd.ellipse([x - 5, y - 5, x + 5, y + 5], fill=bg, outline=(10, 12, 15), width=2)
        tag = cid + ("*" if c.get("openStoreSouth") else "")
        pill(pd, x + dx, y + dy, tag, F(12, bold=True, mono=True), fg=(12, 14, 16), bg=bg, pad_x=5, pad_y=2, anchor="mm", outline=(10, 12, 15))

    # Compass & scale bar on plan
    draw_compass(pd, 92, 106, r=30)
    draw_scale_bar(pd, pw - int(3 * px_m) - 46, ph - 64, px_m, metres=3)

    # Assemble full canvas with header + right sidebar
    scale = 1560 / pw
    plan_w = 1560
    plan_h = int(round(ph * scale))
    plan_resized = plan_img.resize((plan_w, plan_h), Image.LANCZOS)

    side_w = 560
    hdr_h = 88
    W = plan_w + side_w + 36
    H = hdr_h + plan_h + 24
    canvas = Image.new("RGB", (W, H), BG)
    d = ImageDraw.Draw(canvas)
    draw_header(
        d, W,
        "KANEKO'S NOODLE BAR & STOREROOM  —  LOCKED 3D FLOOR PLAN (NORTH UP)",
        "The Hive (ground floor)  ·  Reconciled from hive-counter.jpg, hive-storeroom.jpg, hive-section.jpg, kaneko-sign-board.jpg & s16-s86 stills  ·  scripts/festival/greybox/kaneko.js",
        h=hdr_h,
    )
    canvas.paste(plan_resized, (12, hdr_h + 12))
    d.rectangle([12, hdr_h + 12, 12 + plan_w, hdr_h + 12 + plan_h], outline=BORDER, width=2)

    # Sidebar
    sx = plan_w + 24
    sy = hdr_h + 12
    sw = side_w
    d.rounded_rectangle([sx, sy, sx + sw, sy + plan_h], radius=8, fill=PANEL, outline=BORDER, width=2)

    cy = sy + 18
    pad = 18
    tw = sw - pad * 2

    def sec_title(text, col=GOLD):
        nonlocal cy
        d.text((sx + pad, cy), text, fill=col, font=F(15, bold=True))
        cy += 22
        d.line([sx + pad, cy, sx + sw - pad, cy], fill=BORDER, width=1)
        cy += 8

    sec_title("FOUR LOCKED SPATIAL RULES")
    rules = [
        ("1. Two adjoining rooms on front passage (z = 0).",
         "Counter stall WEST (4.30 x 3.10 m, open shutter south). Storeroom EAST (2.65 x 3.60 m, blind south wall). One 0.10 m thin partition between them so Mara hears Vera."),
        ("2. Straight counter, 6 stools (1 L to 6 R).",
         "3.42 m long with 0.88 m east pass-through. Stool 3 is Jack's (s17) & Vera's (s56/s58). Looking N: stove/pot & alarm pipe LEFT, canonical Kaneko sign CENTRE, bowls RIGHT. (Rejects bent U-counters in s17/187, s19/190.)"),
        ("3. Two distinct curtained doorways (never swap).",
         "Faded LINEN curtain = east wall into storeroom (V10 peek line hits back of Vera's head on stool 3). Dark INDIGO noren = NE corner to rear passage & stairs UP by dentist (s86)."),
        ("4. Storeroom: ONE entrance, solid north wall.",
         "Looking N (V7): linen curtain LEFT, futon W wall (flat s17-s68, folded s84), veg crates + negi + taped sketches AHEAD, FLOUR stacks RIGHT. Looking S (V9): flour LEFT, curtain RIGHT. (Rejects N-wall door in s68/235.)"),
    ]
    for head, body in rules:
        d.text((sx + pad, cy), head, fill=INK, font=F(13, bold=True))
        cy += 17
        for ln in wrap_text(d, body, F(12), tw):
            d.text((sx + pad + 4, cy), ln, fill=MUTED, font=F(12))
            cy += 15
        cy += 7

    cy += 4
    sec_title("DOORWAY & SIGN KEY", CYAN)
    swatches = [
        (LINEN, "Faded split linen curtain — storeroom doorway (W wall)"),
        (INDIGO, "Dark indigo split noren — NE back exit to stairs"),
        (GOLD, "Counter cameras V1-V6, V12  (* = wild wall removed)"),
        (CYAN, "Storeroom cameras V7-V11  (V7/V8 hide blind S wall)"),
        (RED, "s57 sightline (V10) & stool 3 marker"),
    ]
    for col, txt in swatches:
        d.rectangle([sx + pad, cy + 2, sx + pad + 16, cy + 14], fill=col, outline=INK, width=1)
        d.text((sx + pad + 24, cy), txt, fill=INK, font=F(12))
        cy += 20

    cy += 10
    sec_title("CAMERA LIST (V1 - V12)", GOLD)
    cam_notes = [
        ("V1", "18mm", "Counter front (N, from passage) — master, s19/s56"),
        ("V2", "18mm", "Counter reverse (S, behind counter to passage)"),
        ("V3", "20mm", "Passage approach (ENE, turning W corner — s16/s55)"),
        ("V4", "18mm", "Counter looking E to pass-through & linen curtain"),
        ("V5", "18mm", "Counter looking W to stove & alarm pipe (s86)"),
        ("V6", "28mm", "Across from stool 3 (N) — Kaneko singles"),
        ("V7*", "18mm", "Storeroom N master — s20/s25/s60/s84 (*S removed)"),
        ("V8*", "18mm", "Storeroom high angle — s84/522 swinging bulb"),
        ("V9", "16mm", "Storeroom reverse (S) — flour L, curtain R (s57/224)"),
        ("V10", "28mm", "Curtain peek (W) — Mara POV to stool 3 (s57)"),
        ("V11", "18mm", "Storeroom looking W straight at linen curtain (s68)"),
        ("V12", "22mm", "Back exit (N) through indigo noren to rear stairs"),
    ]
    for cid, mm, desc in cam_notes:
        is_s = cid.replace("*", "") in store_ids
        d.text((sx + pad, cy), f"{cid:<3}", fill=CYAN if is_s else GOLD, font=F(12, bold=True, mono=True))
        d.text((sx + pad + 34, cy), mm, fill=MUTED, font=F(11, mono=True))
        for j, ln in enumerate(wrap_text(d, desc, F(11), tw - 76)):
            d.text((sx + pad + 74, cy + j * 14), ln, fill=INK, font=F(11))
        cy += max(18, 14 * len(wrap_text(d, desc, F(11), tw - 76)) + 3)

    cy += 8
    d.text((sx + pad, cy), "Canonical sign: public/film/img/props/kaneko-sign-board.jpg", fill=MUTED, font=F(11))
    cy += 15
    d.text((sx + pad, cy), "Excluded: s100 epilogue (new brick-arch stall), s99/157.", fill=MUTED, font=F(11))

    out_path = OUT / "kaneko-plan.jpg"
    canvas.save(out_path, quality=92)
    print(f"wrote {out_path} ({canvas.size[0]}x{canvas.size[1]})")


def make_views():
    cols, tw, th = 4, 480, 270
    gap, cap_h = 12, 42
    hdr_h = 84
    band_h = 34
    rows = 6
    W = cols * tw + (cols + 1) * gap
    H = hdr_h + band_h * 2 + rows * (th + cap_h) + (rows + 2) * gap
    canvas = Image.new("RGB", (W, H), BG)
    d = ImageDraw.Draw(canvas)
    draw_header(
        d, W,
        "KANEKO'S NOODLE BAR & STOREROOM  —  24 EMPTY-SET CAMERA VIEWS (V1 - V12)",
        "Top 12: DAY (shutter open, fluorescent + warm bulb, flat futon, early sketches)  ·  Bottom 12: MIDNIGHT / RAID (36% half-shutter on V1-V6/V12; folded futon + Vera sketches on V7-V11)",
        h=hdr_h,
    )

    def band(y, text, col):
        d.rectangle([gap, y, W - gap, y + band_h], fill=PANEL, outline=col, width=1)
        d.text((gap + 14, y + 8), text, fill=col, font=F(15, bold=True))

    band(hdr_h + gap, "DAY  —  V1 to V12  (s16 / s17 / s55 / s56 / s57 / s58)", GOLD)
    band(hdr_h + gap + band_h + 3 * (th + cap_h + gap) + gap, "MIDNIGHT & RAID  —  V1-V6, V12 midnight half-shutter (s19)  ·  V7-V11 raid folded futon (s84 / s86)", CYAN)

    short = {
        "V1": "Counter front (N, from passage)",
        "V2": "Counter reverse (S, out to passage)",
        "V3": "Passage approach (ENE, W corner)",
        "V4": "Counter east -> linen curtain",
        "V5": "Counter west -> stove & alarm pipe",
        "V6": "Across from stool 3 -> Kaneko sign",
        "V7": "Storeroom N master (*S wall hidden)",
        "V8": "Storeroom high angle (*S wall hidden)",
        "V9": "Storeroom S reverse (flour L, curtain R)",
        "V10": "Curtain peek (W, Mara POV -> stool 3)",
        "V11": "Storeroom W -> linen curtain",
        "V12": "Back exit N -> indigo noren & stairs",
    }
    for i in range(24):
        im = Image.open(RENDER / "stills" / f"f{i:04d}.png").convert("RGB").resize((tw, th), Image.LANCZOS)
        m = load_meta(RENDER / "stills" / f"f{i:04d}.json")
        half = 0 if i < 12 else 1
        r_in_half, col = divmod(i % 12, cols)
        y_base = hdr_h + gap + band_h + gap + half * (3 * (th + cap_h + gap) + band_h + gap)
        x = gap + col * (tw + gap)
        y = y_base + r_in_half * (th + cap_h + gap)
        canvas.paste(im, (x, y))
        d.rectangle([x, y, x + tw, y + th], outline=BORDER, width=1)
        d.rectangle([x, y + th, x + tw, y + th + cap_h], fill=PANEL, outline=BORDER, width=1)
        cid = m["cam"]
        mode = m["light"].upper()
        pill_col = GOLD if mode == "DAY" else (CYAN if mode == "RAID" else BLUE)
        pill(d, x + 6, y + th + 9, cid, F(12, bold=True, mono=True), fg=(12, 14, 16), bg=pill_col, pad_x=6, pad_y=2)
        d.text((x + 56, y + th + 7), f"{short.get(cid, m['name'])}", fill=INK, font=F(12, bold=True))
        d.text((x + 56, y + th + 24), f"{m['name']}  ·  {mode}", fill=MUTED, font=F(11))

    out_path = OUT / "kaneko-views.jpg"
    canvas.save(out_path, quality=90)
    print(f"wrote {out_path} ({canvas.size[0]}x{canvas.size[1]})")


def make_blocking():
    cols, tw, th = 2, 920, 565
    gap, top_h, bot_h = 16, 38, 108
    hdr_h = 84
    rows = 3
    W = cols * tw + (cols + 1) * gap
    H = hdr_h + rows * (top_h + th + bot_h) + (rows + 1) * gap
    canvas = Image.new("RGB", (W, H), BG)
    d = ImageDraw.Draw(canvas)
    draw_header(
        d, W,
        "KANEKO'S NOODLE BAR & STOREROOM  —  SCENE BLOCKING (6 KEY SEQUENCES)",
        "Top-down north-up  ·  Proves every movement, entrance, phone cord, peek sightline & escape route inside one locked footprint  ·  s17 -> s86",
        h=hdr_h,
    )

    for i in range(6):
        raw = Image.open(RENDER / "block" / f"f{i:04d}.png").convert("RGB")
        m = load_meta(RENDER / "block" / f"f{i:04d}.json")
        rw, rh = raw.size
        sx, sy = tw / rw, th / rh
        im = raw.resize((tw, th), Image.LANCZOS)
        idraw = ImageDraw.Draw(im)

        b = m["block"]
        for p in b["paths"]:
            col = p["color"]
            pts = [(pt[0] * sx, pt[1] * sy) for pt in p["px"]]
            dashed = bool(p.get("dashed"))
            for k in range(len(pts) - 1):
                if k == len(pts) - 2:
                    draw_arrow(idraw, pts[k], pts[k + 1], col, width=3, head_len=11, head_w=5, dashed=dashed)
                else:
                    if dashed:
                        draw_dashed_line(idraw, pts[k], pts[k + 1], col, width=3)
                    else:
                        idraw.line([pts[k], pts[k + 1]], fill=col, width=3)
            if pts:
                idraw.ellipse([pts[0][0] - 4, pts[0][1] - 4, pts[0][0] + 4, pts[0][1] + 4], fill=col, outline=(10, 12, 15))
        for n in b["notes"]:
            nx, ny = n["px"][0] * sx, n["px"][1] * sy
            pill(idraw, nx, ny, n["text"], F(11, bold=True), fg=INK, bg=(16, 20, 24), pad_x=5, pad_y=2, anchor="mm", outline=GOLD)

        r, col = divmod(i, cols)
        x = gap + col * (tw + gap)
        y = hdr_h + gap + r * (top_h + th + bot_h + gap)
        d.rectangle([x, y, x + tw, y + top_h], fill=(26, 31, 37), outline=GOLD, width=1)
        d.text((x + 12, y + 10), b["title"], fill=GOLD, font=F(13, bold=True))
        canvas.paste(im, (x, y + top_h))
        d.rectangle([x, y + top_h, x + tw, y + top_h + th], outline=BORDER, width=1)
        d.rectangle([x, y + top_h + th, x + tw, y + top_h + th + bot_h], fill=PANEL, outline=BORDER, width=1)
        cy = y + top_h + th + 10
        for p in b["paths"]:
            d.rectangle([x + 14, cy + 4, x + 28, cy + 12], fill=p["color"])
            d.text((x + 36, cy), p["label"], fill=INK, font=F(12))
            cy += 28

    out_path = OUT / "kaneko-blocking.jpg"
    canvas.save(out_path, quality=90)
    print(f"wrote {out_path} ({canvas.size[0]}x{canvas.size[1]})")


def make_shots():
    cols, tw, th = 2, 920, 518
    gap, cap_h = 16, 56
    hdr_h = 84
    W = cols * tw + (cols + 1) * gap
    H = hdr_h + 2 * (th + cap_h) + 3 * gap
    canvas = Image.new("RGB", (W, H), BG)
    d = ImageDraw.Draw(canvas)
    draw_header(
        d, W,
        "KANEKO'S NOODLE BAR & STOREROOM  —  STAGED 3D SIGHTLINE & CAST CHECKS",
        "Figures are simple faceless scale mannequins (Kaneko 1.54 m, Mara 1.66 m, Vera 1.70 m, Jack 1.80 m) placed inside the locked 3D set",
        h=hdr_h,
    )
    for i in range(4):
        im = Image.open(RENDER / "shots" / f"f{i:04d}.png").convert("RGB").resize((tw, th), Image.LANCZOS)
        m = load_meta(RENDER / "shots" / f"f{i:04d}.json")
        r, col = divmod(i, cols)
        x = gap + col * (tw + gap)
        y = hdr_h + gap + r * (th + cap_h + gap)
        canvas.paste(im, (x, y))
        d.rectangle([x, y, x + tw, y + th], outline=BORDER, width=1)
        d.rectangle([x, y + th, x + tw, y + th + cap_h], fill=PANEL, outline=BORDER, width=1)
        pill(d, x + 10, y + th + 15, m["name"].upper(), F(12, bold=True, mono=True), fg=(12, 14, 16), bg=GOLD, pad_x=7, pad_y=3)
        for j, ln in enumerate(wrap_text(d, m["title"], F(13, bold=True), tw - 148)):
            d.text((x + 128, y + th + 10 + j * 18), ln, fill=INK, font=F(13, bold=True))

    out_path = OUT / "kaneko-shots.jpg"
    canvas.save(out_path, quality=90)
    print(f"wrote {out_path} ({canvas.size[0]}x{canvas.size[1]})")


def make_over():
    gap = 16
    hdr_h = 84
    bw, bh = 1600, 900
    sw, sh = (bw - gap) // 2, int(round(((bw - gap) // 2) * 9 / 16))
    cap_h = 38
    W = bw + gap * 2
    H = hdr_h + bh + cap_h + sh + cap_h + gap * 3
    canvas = Image.new("RGB", (W, H), BG)
    d = ImageDraw.Draw(canvas)
    draw_header(
        d, W,
        "KANEKO'S NOODLE BAR & STOREROOM  —  3D DOLLHOUSE CUTAWAYS",
        "Looking north-down from above the front Hive passage  ·  Roofs, viaduct I-beam, opposite passage wall & storeroom blind south wall cut away",
        h=hdr_h,
    )
    caps = [
        ("DAY  (shutter hidden for cutaway)", "Fluorescent + warm bulb, unrolled futon, rear stairs to dentist visible behind NW wall, linen curtain closed."),
        ("MIDNIGHT  (36% half-shutter, s19)", "Single warm bulb in counter, linen curtain parted open, dark passage outside."),
        ("RAID  (cutaway, s84 / s86)", "Shut state with shutter hidden so interior stays readable: folded futon upright, indigo noren back exit open toward stairs."),
    ]
    im0 = Image.open(RENDER / "over" / "f0000.png").convert("RGB").resize((bw, bh), Image.LANCZOS)
    y0 = hdr_h + gap
    canvas.paste(im0, (gap, y0))
    d.rectangle([gap, y0, gap + bw, y0 + bh], outline=BORDER, width=1)
    d.rectangle([gap, y0 + bh, gap + bw, y0 + bh + cap_h], fill=PANEL, outline=BORDER, width=1)
    d.text((gap + 14, y0 + bh + 10), f"1. {caps[0][0]}  —  {caps[0][1]}", fill=GOLD, font=F(14, bold=True))

    y1 = y0 + bh + cap_h + gap
    for idx in (1, 2):
        im = Image.open(RENDER / "over" / f"f{idx:04d}.png").convert("RGB").resize((sw, sh), Image.LANCZOS)
        x = gap + (idx - 1) * (sw + gap)
        canvas.paste(im, (x, y1))
        d.rectangle([x, y1, x + sw, y1 + sh], outline=BORDER, width=1)
        d.rectangle([x, y1 + sh, x + sw, y1 + sh + cap_h], fill=PANEL, outline=BORDER, width=1)
        d.text((x + 10, y1 + sh + 11), f"{idx + 1}. {caps[idx][0]}", fill=CYAN if idx == 2 else BLUE, font=F(13, bold=True))

    out_path = OUT / "kaneko-over.jpg"
    canvas.save(out_path, quality=90)
    print(f"wrote {out_path} ({canvas.size[0]}x{canvas.size[1]})")


def make_audit():
    # Existing stills & design sheets checked against the locked 3D plan.
    # (rel_path, status, label, cam, note)
    items = [
        ("public/film/img/props/kaneko-sign-board.jpg", "OK", "prop: kaneko-sign-board", "V6", "CANONICAL sign: vertical kanji + noodle bowl & chopsticks."),
        ("public/film/img/sheets/hive-counter.jpg", "MINOR", "sheet: hive-counter", "V1", "Locks straight counter & olive walls; P2 swaps noren, P4 shutter."),
        ("public/film/img/sheets/hive-storeroom.jpg", "OK", "sheet: hive-storeroom", "V7", "Locks plywood N wall, crates/negi, flour sacks right, futon left."),
        ("public/film/img/thehiveescape/style-sheets/kaneko-and-counter.jpg", "OK", "sheet: kaneko-and-counter", "V1", "Style sheet: Kaneko look & counter (olive walls, warm lamp)."),

        ("public/film/img/s16/248-exactly-the-drawing.jpg", "MINOR", "s16/248-exactly-the-drawing", "V3", "Approach angle matches V3; uses older horizontal kanji plaque."),
        ("public/film/img/s17/187-you-got-old.jpg", "DRIFT", "s17/187-you-got-old", "V1", "Counter bends into L/U-shape; older horizontal plaque."),
        ("public/film/img/s17/188-something-moves.jpg", "DRIFT", "s17/188-something-moves", "V4", "Bent counter wrap; curtain doorway position matches E wall."),
        ("public/film/img/s17/358-the-empty-third-stool.jpg", "OK", "s17/358-the-empty-third-stool", "V6", "Straight counter & wooden stools align with locked plan."),

        ("public/film/img/s19/190-she-stands-aside.jpg", "DRIFT", "s19/190-she-stands-aside", "V1", "Half-shutter & single bulb OK; counter wraps into L/U-shape."),
        ("public/film/img/s55/221-they-match.jpg", "MINOR", "s55/221-they-match", "V1", "Straight counter & olive walls OK; older horizontal plaque."),
        ("public/film/img/s56/223-the-third-stool.jpg", "OK", "s56/223-the-third-stool", "V1", "Hero ref: straight counter, 6 stools, Vera stool 3, canonical sign."),
        ("public/film/img/s58/225-bring-her-r1.jpg", "DRIFT", "s58/225-bring-her-r1", "V1", "Retake r1: counter returns at front + older horizontal kanji sign."),

        ("public/film/img/s58/476-too-much.jpg", "DRIFT", "s58/476-too-much", "V5", "Retake (4 Nov): L/U counter return + older horizontal kanji sign."),
        ("public/film/img/s58/276-slides-down-the-wall.jpg", "OK", "s58/276-slides-down-the-wall", "V9", "180-deg reverse (V9, facing S): flour L (E), parted curtain R (W)."),
        ("public/film/img/s57/224-three-feet-away.jpg", "OK", "s57/224-three-feet-away", "V9", "180-deg reverse (facing S): flour L (E), parted curtain R (W)."),
        ("public/film/img/s20/191-prove-it.jpg", "OK", "s20/191-prove-it", "V7", "Hero storeroom master: futon L, crates N, flour R, I-beam."),

        ("public/film/img/s20/344-he-makes-himself-smaller.jpg", "OK", "s20/344-makes-himself-smaller", "V7", "Matches V7: solid plywood N wall, Jack on E flour sack stack C."),
        ("public/film/img/s60/479-a-new-drawing.jpg", "OK", "s60/479-a-new-drawing", "V7", "Matches V7 (solid N wall); Vera's drawing first taped up here."),
        ("public/film/img/s68/235-rice-balls-for-the-car.jpg", "DRIFT", "s68/235-rice-balls-for-the-car", "V11", "Puts indigo-noren door on storeroom N wall (should be W linen)."),
        ("public/film/img/s68/494-like-a-grandmother.jpg", "DRIFT", "s68/494-like-a-grandmother", "V11", "Same N-wall indigo-noren door behind them (should be plywood)."),

        ("public/film/img/s68/1706-jack-at-the-curtain.jpg", "DRIFT", "s68/1706-jack-at-the-curtain", "V11", "Extra udon noren + rice-sack print; doorway should be W linen."),
        ("public/film/img/s68/1719-kanekos-telephone.jpg", "DRIFT", "s68/1719-kanekos-telephone", "V7", "Corded phone prop OK, but shows N-wall indigo-noren door."),
        ("public/film/img/s84/115-the-storeroom.jpg", "OK", "s84/115-the-storeroom", "V7", "Hero s84 master: folded futon L, sketches N, flour R, I-beam."),
        ("public/film/img/s84/522-the-bulb-swings.jpg", "OK", "s84/522-the-bulb-swings", "V8", "High-angle V8: folded futon, swinging bulb, solid N wall."),

        ("public/film/img/thehiveescape/s86/86-02-three-strikes.jpg", "OK", "s86/86-02-three-strikes", "V5", "NW rusty alarm pipe struck 3x with spanner beside stove."),
        ("public/film/img/thehiveescape/s86/86-03-shutter-down-light-out.jpg", "OK", "s86/86-03-shutter-down", "V5", "Shut shutter S, dark counter, escaping toward E pass-through."),
        ("public/film/img/thehiveescape/s86/86-04-go-now-they-will-help-you.jpg", "OK", "s86/86-04-go-now", "V12", "Indigo-noren NE back exit out to rear stairs ('by the dentist')."),
        ("public/film/img/s86/122-through-the-back.jpg", "OK", "s86/122-through-the-back", "V12", "Back exit corridor aligns with rear service passage + stairs."),

        ("public/film/img/s99/157-the-sign.jpg", "DRIFT", "s99/157-the-sign", "V6", "Post-demolition group; sign reads 'men...ten', not canonical board."),
        ("public/film/img/s99a/531-six-old-stools.jpg", "NOTE", "s99a/531-six-old-stools", "V1", "Demolished Hive shell (post-raid; title refs 6 old stools)."),
        ("public/film/img/s100/1676-the-kaneko-sign.jpg", "NOTE", "s100/1676-the-kaneko-sign", "V6", "Epilogue (new brick-arch stall, excluded); uses canonical sign."),
        ("public/film/img/s100/158-the-third-stool.jpg", "NOTE", "s100/158-the-third-stool", "V1", "Epilogue (excluded); keeps straight counter + canonical sign."),
    ]
    present = [it for it in items if (REPO / it[0]).exists()]
    cols, tw, th = 4, 460, 258
    gap, cap_h = 12, 54
    hdr_h = 92
    rows = (len(present) + cols - 1) // cols
    W = cols * tw + (cols + 1) * gap
    H = hdr_h + rows * (th + cap_h) + (rows + 1) * gap
    canvas = Image.new("RGB", (W, H), BG)
    d = ImageDraw.Draw(canvas)
    draw_header(
        d, W,
        f"KANEKO'S NOODLE BAR & STOREROOM  —  EXISTING STILL AUDIT ({len(present)} FRAMES)",
        "Checked against the locked 3D plan (kaneko.js)  ·  GREEN = matches  ·  AMBER = minor/sign/check  ·  RED = spatial drift to fix on future retakes  ·  BLUE = epilogue/note",
        h=hdr_h,
    )
    badge_col = {"OK": GREEN, "MINOR": AMBER, "DRIFT": RED, "NOTE": BLUE}
    for i, (rel, st, label, cam, note) in enumerate(present):
        im = Image.open(REPO / rel).convert("RGB")
        # fit/cover to 16:9
        iw, ih = im.size
        target_r = tw / th
        cur_r = iw / ih
        if cur_r > target_r:
            nw = int(ih * target_r)
            im = im.crop(((iw - nw) // 2, 0, (iw + nw) // 2, ih))
        else:
            nh = int(iw / target_r)
            im = im.crop((0, (ih - nh) // 2, iw, (ih + nh) // 2))
        im = im.resize((tw, th), Image.LANCZOS)

        r, col = divmod(i, cols)
        x = gap + col * (tw + gap)
        y = hdr_h + gap + r * (th + cap_h + gap)
        canvas.paste(im, (x, y))
        sc = badge_col[st]
        d.rectangle([x, y, x + tw, y + th], outline=sc, width=2)
        pill(d, x + 8, y + 8, st, F(12, bold=True, mono=True), fg=(12, 14, 16), bg=sc, pad_x=7, pad_y=2)
        pill(d, x + tw - 8, y + 8, cam, F(11, bold=True, mono=True), fg=INK, bg=(14, 17, 20), pad_x=6, pad_y=2, anchor="rm", outline=BORDER)
        d.rectangle([x, y + th, x + tw, y + th + cap_h], fill=PANEL, outline=BORDER, width=1)
        d.text((x + 8, y + th + 6), label, fill=sc, font=F(12, bold=True))
        for j, ln in enumerate(wrap_text(d, note, F(11), tw - 16)[:2]):
            d.text((x + 8, y + th + 23 + j * 14), ln, fill=INK, font=F(11))

    out_path = OUT / "kaneko-audit.jpg"
    canvas.save(out_path, quality=88)
    print(f"wrote {out_path} ({canvas.size[0]}x{canvas.size[1]})")


if __name__ == "__main__":
    make_plan()
    make_views()
    make_blocking()
    make_shots()
    make_over()
    make_audit()
