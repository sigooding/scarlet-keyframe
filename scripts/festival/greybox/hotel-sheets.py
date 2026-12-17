#!/usr/bin/env python3
"""Assemble labelled grey-box sheets for the old hotel by the station (lounge bar, marble lobby & street entrance).

Reads raw renders + JSON metadata produced by `render.cjs` from `hotel.html` and writes:
  - takes/greybox-guides/hotel-plan.jpg      North-up locked floor plan, camera cones V1-V12, rules & dims
  - takes/greybox-guides/hotel-views.jpg     All 24 empty-set stills (V1-V12 service 10:00 + closed 1:15)
  - takes/greybox-guides/hotel-blocking.jpg  6 key scene blocking diagrams (s66-arrive -> s75-empty)
  - takes/greybox-guides/hotel-shots.jpg     8 staged 3D verification frames with faceless scale mannequins
  - takes/greybox-guides/hotel-over.jpg      3D dollhouse cutaways (service, closed, reverse north)
  - takes/greybox-guides/hotel-audit.jpg     24 existing film stills & style sheet audited against the locked plan
  - takes/greybox-guides/hotel-V*.jpg        Clean unlabelled 1920x1080 single-camera layout guides (if RENDER/hd exists)

Usage:
  python3 scripts/festival/greybox/hotel-sheets.py [render_dir] [out_dir]
"""

import json
import math
import sys
from pathlib import Path
from PIL import Image, ImageDraw, ImageFont

REPO = Path(__file__).resolve().parents[3]
RENDER = Path(sys.argv[1]) if len(sys.argv) > 1 else Path("/tmp/hotel-render")
OUT = Path(sys.argv[2]) if len(sys.argv) > 2 else REPO / "takes" / "greybox-guides"
OUT.mkdir(parents=True, exist_ok=True)

FONT_REG = "/usr/share/fonts/truetype/dejavu/DejaVuSans.ttf"
FONT_BOLD = "/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf"
FONT_MONO = "/usr/share/fonts/truetype/dejavu/DejaVuSansMono-Bold.ttf"


def F(size, bold=False, mono=False):
    p = FONT_MONO if mono else (FONT_BOLD if bold else FONT_REG)
    return ImageFont.truetype(p, size)


BG = (12, 16, 20)
PANEL = (20, 25, 31)
BORDER = (56, 66, 75)
INK = (234, 232, 224)
MUTED = (162, 168, 174)
GOLD = (242, 198, 102)
CYAN = (118, 214, 234)
RED = (235, 92, 82)
GREEN = (102, 204, 128)
AMBER = (240, 176, 76)
BLUE = (110, 168, 238)
BRASS = (196, 158, 78)
RAIN = (82, 172, 196)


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
    draw.rectangle([0, 0, w, h], fill=(8, 11, 14))
    draw.line([0, h - 1, w, h - 1], fill=GOLD, width=2)
    draw.text((28, 14), title, fill=GOLD, font=F(28, bold=True))
    draw.text((28, 52), subtitle, fill=MUTED, font=F(16))
    return h


def pill(draw, x, y, text, font, fg=(14, 17, 20), bg=GOLD, pad_x=7, pad_y=3, anchor="lt", outline=None):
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
    pill(draw, mx, my, label, font, fg=INK, bg=(16, 20, 24), pad_x=5, pad_y=2, anchor="mm", outline=color)


def draw_compass(draw, cx, cy, r=30):
    draw.ellipse([cx - r, cy - r, cx + r, cy + r], fill=(14, 18, 22), outline=BORDER, width=2)
    draw.polygon([(cx, cy - r + 4), (cx - 8, cy), (cx + 8, cy)], fill=RED)
    draw.polygon([(cx, cy + r - 4), (cx - 8, cy), (cx + 8, cy)], fill=(96, 104, 112))
    draw.text((cx, cy - r - 18), "N", fill=RED, font=F(20, bold=True), anchor="mm")
    draw.text((cx, cy + r + 14), "S", fill=MUTED, font=F(12, bold=True), anchor="mm")
    draw.text((cx + r + 12, cy), "E", fill=MUTED, font=F(12, bold=True), anchor="mm")
    draw.text((cx - r - 12, cy), "W", fill=MUTED, font=F(12, bold=True), anchor="mm")


def draw_scale_bar(draw, x, y, px_per_m, metres=4):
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
    pw, ph = raw.size
    ov = Image.new("RGBA", (pw, ph), (0, 0, 0, 0))
    od = ImageDraw.Draw(ov)

    lobby_ids = {"V9", "V10", "V11", "V12"}
    px_m = m["pxPerM"]

    l_poly = [(p[0], p[1]) for p in m["lounge"]]
    b_poly = [(p[0], p[1]) for p in m["lobby"]]
    p_poly = [(p[0], p[1]) for p in m["pantry"]]
    od.polygon(l_poly, outline=(242, 198, 102, 120), width=2)
    od.polygon(b_poly, outline=(118, 214, 234, 120), width=2)
    od.polygon(p_poly, outline=(150, 172, 182, 110), width=2)

    cone_len = {
        "V1": 3.2, "V2": 2.9, "V3": 3.2, "V4": 2.8, "V5": 3.0, "V6": 2.1,
        "V7": 2.2, "V8": 2.8, "V9": 3.4, "V10": 3.2, "V11": 3.4, "V12": 3.8,
    }
    for c in m["cams"]:
        x0, y0 = c["pos"][0], c["pos"][1]
        tx, ty = c["target"][0], c["target"][1]
        ang = math.atan2(ty - y0, tx - x0)
        hfov = math.atan(18.0 / c["mm"]) * 0.56
        L = cone_len.get(c["id"], 2.6) * px_m
        p1 = (x0 + L * math.cos(ang - hfov), y0 + L * math.sin(ang - hfov))
        p2 = (x0 + L * math.cos(ang + hfov), y0 + L * math.sin(ang + hfov))
        col = (118, 214, 234, 30) if c["id"] in lobby_ids else (242, 198, 102, 30)
        edge = (118, 214, 234, 145) if c["id"] in lobby_ids else (242, 198, 102, 145)
        od.polygon([(x0, y0), p1, p2], fill=col)
        od.line([(x0, y0), p1], fill=edge, width=1)
        od.line([(x0, y0), p2], fill=edge, width=1)

    plan_img = Image.alpha_composite(raw, ov).convert("RGB")
    pd = ImageDraw.Draw(plan_img)
    A = {k: (v[0], v[1]) for k, v in m["anchors"].items()}

    # Continuous V11 umbrella-to-exit sightline (dashed red)
    sl = m["sightline"]
    draw_dashed_line(pd, sl[0][:2], sl[1][:2], RED, width=3, dash=12, gap=7)

    # Highlight west 3-bay rain window, north 2-bay east-bay rain window & key doorways
    ww = A["west window"]
    pd.line([(ww[0] - 4, ww[1] - 2.20 * px_m), (ww[0] - 4, ww[1] + 2.20 * px_m)], fill=RAIN, width=7)
    nw = A["north window"]
    pd.line([(nw[0] - 0.82 * px_m, nw[1] - 4), (nw[0] + 0.82 * px_m, nw[1] - 4)], fill=RAIN, width=7)
    ds = A["staff door"]
    pd.line([(ds[0] - 0.53 * px_m, ds[1]), (ds[0] + 0.53 * px_m, ds[1])], fill=BRASS, width=7)
    dl = A["lounge doors"]
    pd.line([(dl[0], dl[1] - 1.05 * px_m), (dl[0], dl[1] + 1.05 * px_m)], fill=BRASS, width=7)
    st = A["stanchions"]
    draw_dashed_line(pd, (st[0], st[1] - 0.72 * px_m), (st[0], st[1] + 0.72 * px_m), GOLD, width=5, dash=8, gap=6)
    dstr = A["street doors"]
    pd.line([(dstr[0] - 0.85 * px_m, dstr[1]), (dstr[0] + 0.85 * px_m, dstr[1])], fill=BRASS, width=7)

    # Number stools 1-5 (west to east)
    s1, s5 = A["stool 1"], A["stool 5"]
    for i in range(5):
        t = i / 4.0
        sx = s1[0] + (s5[0] - s1[0]) * t
        sy = s1[1] + (s5[1] - s1[1]) * t
        if i == 2:
            pd.ellipse([sx - 15, sy - 15, sx + 15, sy + 15], outline=RED, width=3)
            pd.text((sx, sy), "3", fill=GOLD, font=F(14, bold=True), anchor="mm")
        elif i == 3:
            pd.ellipse([sx - 15, sy - 15, sx + 15, sy + 15], outline=CYAN, width=3)
            pd.text((sx, sy), "4", fill=CYAN, font=F(14, bold=True), anchor="mm")
        else:
            pd.text((sx, sy), str(i + 1), fill=INK, font=F(12, bold=True), anchor="mm")

    def lbl(text, xy, bg=(16, 20, 24), fg=INK, anchor="mm", outline=BORDER, size=12):
        pill(pd, xy[0], xy[1], text, F(size, bold=True), fg=fg, bg=bg, pad_x=6, pad_y=2, anchor=anchor, outline=outline)

    lbl("STAFF PANTRY (BOH)", A["pantry"], fg=MUTED, size=10.5)
    lbl("D_STAFF (frosted)", (ds[0] - 10, ds[1] + 20), fg=BRASS, size=10.5)
    lbl("PIANO (W wall)", (A["piano"][0] + 28, A["piano"][1] - 78), fg=INK, size=10.5, outline=GOLD)
    lbl("CLOCK PIER (0.48 m)", (A["clock pier"][0] + 4, A["clock pier"][1] - 22), fg=GOLD, size=10.5)
    lbl("BOTTLE SHRINE", (A["bottle shrine"][0], A["bottle shrine"][1] - 22), fg=AMBER, size=10.5)
    lbl("0.84 m AISLE", (A["aisle"][0] + 74, A["aisle"][1] - 2), fg=MUTED, size=9.5)
    lbl("STRAIGHT BAR (4.30 m)", (A["bar"][0] + 24, A["bar"][1] - 10), fg=GOLD, bg=(28, 20, 12), size=11)
    lbl("1.5 m GAP", (A["pass-through"][0] - 6, A["pass-through"][1] + 14), fg=GOLD, size=9.5)
    lbl("STOOL 3: Vera", (A["stool 3"][0] - 32, A["stool 3"][1] + 26), fg=RED, size=9.5, outline=RED)
    lbl("4: Umbrella", (A["stool 4"][0] + 42, A["stool 4"][1] + 26), fg=CYAN, size=9.5, outline=CYAN)

    lbl("3-BAY RAIN WINDOW (W)", (ww[0] - 106, ww[1]), fg=RAIN, size=10.5, outline=RAIN)
    lbl("2-BAY RAIN WIN (N)", (nw[0], nw[1] - 28), fg=RAIN, size=10, outline=RAIN)
    lbl("SW PALM", (A["sw palm"][0], A["sw palm"][1] + 34), fg=GREEN, size=9.5)
    lbl("GRP A", (A["group A"][0], A["group A"][1] - 14), size=9.5)
    lbl("GRP B", (A["group B"][0], A["group B"][1] - 14), size=9.5)
    lbl("GRP C", (A["group C"][0], A["group C"][1] - 14), size=9.5)
    lbl("GRP D (D2 exit path)", (A["group D"][0] + 8, A["group D"][1] + 54), size=9.5)
    lbl("GRP E: EAST BAY (492 / 72-04)", (A["group E"][0] - 4, A["group E"][1] + 82), fg=GOLD, bg=(24, 22, 16), size=10, outline=GOLD)
    lbl("GRP F (73-01)", (A["group F"][0], A["group F"][1] - 46), size=9.5)
    lbl("SOLID SOUTH WALL (no window)", (A["lounge south"][0] - 20, A["lounge south"][1] + 26), fg=GOLD, size=10.5, outline=GOLD)

    lbl("LILIES", (A["lily"][0] - 32, A["lily"][1] - 18), fg=INK, size=9.5)
    lbl("WALNUT PIER", (A["walnut pier"][0] + 58, A["walnut pier"][1] - 24), fg=AMBER, size=9.5)
    lbl("D_LOUNGE (open E)", (dl[0] + 72, dl[1] - 52), fg=BRASS, size=10.5, outline=BRASS)
    lbl("BRASS STANCHIONS", (st[0] + 4, st[1] + 26), fg=GOLD, size=9.5)

    lbl("ELEVATOR DOORS", (A["elevator"][0], A["elevator"][1] - 24), fg=BRASS, size=10.5)
    lbl("NE ALCOVE", A["ne corridor"], fg=MUTED, size=9.5)
    lbl("RECEPTION DESK", (A["reception"][0] - 22, A["reception"][1] - 10), fg=CYAN, bg=(18, 22, 26), size=10.5)
    lbl("KEY RACK", (A["key rack"][0] + 46, A["key rack"][1]), fg=AMBER, size=9.5)
    lbl("D_STREET (2 steps down)", (dstr[0], A["steps"][1] + 32), fg=CYAN, size=10.5, outline=CYAN)
    lbl("3-PANEL AMBER CANOPY (above)", (dstr[0], A["steps"][1] + 54), fg=AMBER, size=9.5)
    lbl("V11 SIGHTLINE (umbrella -> exit)", ((sl[0][0] + sl[1][0]) / 2 - 58, (sl[0][1] + sl[1][1]) / 2 - 44), fg=RED, size=9.5, outline=RED)

    # Room banners
    lbl("HOTEL LOUNGE  ·  10.60 x 7.30 m  ·  H 3.05 m (coffer 3.42 m)", (A["lounge"][0] + 14, A["lounge"][1] + 80),
        fg=GOLD, bg=(18, 22, 18), size=11.5, outline=GOLD)
    lbl("MARBLE LOBBY  ·  5.60 x 7.30 m  ·  H 3.35 m", (A["lobby"][0] + 12, A["lobby"][1] + 190),
        fg=CYAN, bg=(14, 22, 26), size=11, outline=CYAN)
    lbl("WET SIDEWALK (y = -0.28 m)  ·  ASPHALT (y = -0.42 m)  ·  ELEVATED RAILWAY S/E", (A["sidewalk"][0] - 40, A["sidewalk"][1] + 86),
        fg=MUTED, bg=(14, 18, 22), size=11)
    draw_arrow(pd, (dstr[0] + 95, A["sidewalk"][1] + 14), (dstr[0] + 250, A["sidewalk"][1] + 14), CYAN, width=3)
    lbl("VERA RUNS E (facade L)", (dstr[0] + 172, A["sidewalk"][1] - 8), fg=CYAN, size=9.5)

    # Dimensions
    draw_dim(pd, l_poly[0], l_poly[1], "10.60 m", F(12, bold=True), GOLD, offset=-122)
    draw_dim(pd, b_poly[0], b_poly[1], "5.60 m", F(12, bold=True), CYAN, offset=-122)
    draw_dim(pd, l_poly[3], l_poly[0], "7.30 m", F(12, bold=True), GOLD, offset=-192)
    draw_dim(pd, b_poly[1], b_poly[2], "7.30 m", F(12, bold=True), CYAN, offset=-86)

    # Camera badges
    offsets = {
        "V1": (26, 16), "V2": (24, 14), "V3": (26, 0), "V4": (-14, -18),
        "V5": (-26, 18), "V6": (-26, 0), "V7": (24, -12), "V8": (-26, -10),
        "V9": (0, 20), "V10": (0, -20), "V11": (-44, 4), "V12": (0, -22),
    }
    for c in m["cams"]:
        cid = c["id"]
        x, y = c["pos"][0], c["pos"][1]
        dx, dy = offsets.get(cid, (0, 0))
        bg = CYAN if cid in lobby_ids else GOLD
        pd.ellipse([x - 5, y - 5, x + 5, y + 5], fill=bg, outline=(10, 12, 15), width=2)
        pill(pd, x + dx, y + dy, cid, F(11, bold=True, mono=True), fg=(10, 13, 16), bg=bg, pad_x=5, pad_y=2, anchor="mm", outline=(10, 12, 15))

    draw_compass(pd, 82, 98, r=28)
    draw_scale_bar(pd, pw - int(4 * px_m) - 42, ph - 58, px_m, metres=4)

    # Assemble canvas with header + right sidebar (2156 x 1071 style matching kaneko-plan.jpg)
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
        "OLD HOTEL BY THE STATION  —  LOCKED 3D FLOOR PLAN (NORTH UP)",
        "Lounge bar, marble lobby, staff pantry & street entrance (night, rain)  ·  Reconciled from loc-hotel.jpg & s66-s75 stills  ·  scripts/festival/greybox/hotel.js",
        h=hdr_h,
    )
    canvas.paste(plan_resized, (12, hdr_h + 12))
    d.rectangle([12, hdr_h + 12, 12 + plan_w, hdr_h + 12 + plan_h], outline=BORDER, width=2)

    sx, sy, sw = plan_w + 24, hdr_h + 12, side_w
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
        ("1. Three connected zones (NE corner plot).",
         "Lounge WEST (10.60 x 7.30 m, carpet — expanded +3.30 m east of bar for GRP E seating bay) + marble lobby EAST (pulled back to 5.60 x 7.30 m) + rusticated stone street entrance SOUTH (2 wet steps to sidewalk y = -0.28 m). Lobby separates street rain from lounge."),
        ("2. Straight 4.30 m bar & west-wall piano.",
         "Upright piano rotated 90 deg flush against WEST wall (keys E, pianist faces W — matches 1176). North wall W->E: frosted D_STAFF (to pantry), walnut clock pier (10:00 / 11:52 / 1:15), bottle shrine, 2-bay north rain window behind GRP E. Closed walnut east L-return caps bar. 5 stools: 3 = Vera, 4 = umbrella."),
        ("3. East seating bay & threshold (x = +6.40 m).",
         "GRP E sits at right end of bar, directly to Vera's right entering D_LOUNGE (4 chairs, round lamp tables, brass side lamp, palm — matches 492 & 72-04). Threshold: olive wall w/ mirror, dark walnut pier + lilies, open D_LOUNGE (doormat inside), 4-post stanchions bordering GRP F."),
        ("4. Lobby & continuous V11 exit sightline.",
         "Looking S (V9, 73-01): reception desk + 3 dome lamps + key rack LEFT (E); stanchions + GRP F RIGHT (W); grand D_STREET + 2 palms AHEAD (S). V11 tracks glass + umbrella on 4 -> south of GRP E -> D_LOUNGE -> D_STREET. Exiting S then E keeps stone facade on Vera's left."),
    ]
    for head, body in rules:
        d.text((sx + pad, cy), head, fill=INK, font=F(13, bold=True))
        cy += 17
        for ln in wrap_text(d, body, F(11.5), tw):
            d.text((sx + pad + 4, cy), ln, fill=MUTED, font=F(11.5))
            cy += 14
        cy += 6

    cy += 4
    sec_title("ZONE & OPENING KEY", CYAN)
    swatches = [
        (BRASS, "Brass doors: D_STAFF, D_LOUNGE (open E), D_STREET"),
        (RAIN, "Rain windows: 3-bay W wall & 2-bay N (east bay)"),
        (GOLD, "Lounge cameras V1-V8 & brass stanchion rail"),
        (CYAN, "Lobby / exit / street cameras V9-V12 & stool 4"),
        (RED, "V11 umbrella-to-exit sightline & stool 3 (Vera)"),
    ]
    for col, txt in swatches:
        d.rectangle([sx + pad, cy + 2, sx + pad + 16, cy + 14], fill=col, outline=INK, width=1)
        d.text((sx + pad + 24, cy), txt, fill=INK, font=F(11.5))
        cy += 19

    cy += 8
    sec_title("CAMERA LIST (V1 - V12)", GOLD)
    cam_notes = [
        ("V1", "28mm", "Lounge master (WNW, via D_LOUNGE — s66/491)"),
        ("V2", "29mm", "Bar hero (NNW — 233 / 69 / 70 / 72-01 / s75/78)"),
        ("V3", "21mm", "Lounge north (bar + east bay GRP E — 72-04)"),
        ("V4", "22mm", "Bar reverse (S/SW, behind bar -> solid S wall)"),
        ("V5", "22mm", "Entry reverse (ENE, D_LOUNGE + GRP E — s66/492)"),
        ("V6", "55mm", "Clock close-up (N — 278 / 497 / closed 1:15)"),
        ("V7", "38mm", "Stool 3 reverse (S, behind bar -> bartender POV)"),
        ("V8", "19mm", "Piano to bar (NNW, W-wall piano — matches 1176)"),
        ("V9", "22mm", "Lobby south (S, from lift — locks 73-01)"),
        ("V10", "22mm", "Lobby north (N, from D_STREET — loc-hotel C)"),
        ("V11", "20mm", "Umbrella -> D_LOUNGE -> D_STREET (fixes 72-05)"),
        ("V12", "24mm", "Exterior street (ENE, facade L — 73-02 / s73/69)"),
    ]
    for cid, mm, desc in cam_notes:
        is_l = cid in lobby_ids
        d.text((sx + pad, cy), f"{cid:<3}", fill=CYAN if is_l else GOLD, font=F(12, bold=True, mono=True))
        d.text((sx + pad + 34, cy), mm, fill=MUTED, font=F(11, mono=True))
        lines = wrap_text(d, desc, F(11), tw - 76)
        for j, ln in enumerate(lines):
            d.text((sx + pad + 74, cy + j * 14), ln, fill=INK, font=F(11))
        cy += max(18, 14 * len(lines) + 2)

    cy += 8
    d.text((sx + pad, cy), "Ref sheet: public/film/img/vera_run_new/style-sheets/loc-hotel.jpg", fill=MUTED, font=F(10.5))
    cy += 14
    d.text((sx + pad, cy), "Viewer: node scripts/festival/greybox/serve.cjs hotel-view.html 4173", fill=MUTED, font=F(10.5))

    out_path = OUT / "hotel-plan.jpg"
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
        "OLD HOTEL BY THE STATION  —  24 EMPTY-SET CAMERA VIEWS (V1 - V12)",
        "Top 12: SERVICE (10:00, warm chandelier, table lamps, piano open, s66)  ·  Bottom 12: CLOSED (1:15, chandelier off, cool rain wash, piano shut, stool 3 nudged, s75)",
        h=hdr_h,
    )

    def band(y, text, col):
        d.rectangle([gap, y, W - gap, y + band_h], fill=PANEL, outline=col, width=1)
        d.text((gap + 14, y + 8), text, fill=col, font=F(15, bold=True))

    band(hdr_h + gap, "SERVICE  (10:00)  —  V1 to V12  (s66)", GOLD)
    band(hdr_h + gap + band_h + 3 * (th + cap_h + gap) + gap, "CLOSED  (1:15)  —  V1 to V12  (s75, chandelier off, piano shut, stool 3 nudged, umbrella remains)", CYAN)

    short = {
        "V1": "Lounge master (WNW, via D_LOUNGE)",
        "V2": "Bar hero (NNW, 233/69/72-01)",
        "V3": "Lounge north (bar + east bay GRP E)",
        "V4": "Bar reverse (S/SW -> solid S wall)",
        "V5": "Entry reverse (ENE, 492 + GRP E)",
        "V6": "Clock close-up (N, walnut pier)",
        "V7": "Stool 3 reverse (S, behind bar)",
        "V8": "Piano to bar (NNW, matches 1176)",
        "V9": "Lobby south (S, desk L, GRP F R)",
        "V10": "Lobby north (N, lift & NE alcove)",
        "V11": "Umbrella -> D_LOUNGE -> D_STREET",
        "V12": "Exterior street (ENE, facade L)",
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
        pill_col = GOLD if mode == "SERVICE" else CYAN
        pill(d, x + 6, y + th + 9, cid, F(12, bold=True, mono=True), fg=(12, 14, 16), bg=pill_col, pad_x=6, pad_y=2)
        d.text((x + 56, y + th + 7), short.get(cid, m["name"]), fill=INK, font=F(12, bold=True))
        d.text((x + 56, y + th + 24), f"{m['name']}  ·  {mode}", fill=MUTED, font=F(11))

    out_path = OUT / "hotel-views.jpg"
    canvas.save(out_path, quality=90)
    print(f"wrote {out_path} ({canvas.size[0]}x{canvas.size[1]})")


def make_blocking():
    cols, tw, th = 2, 920, 565
    gap, top_h, bot_h = 16, 38, 86
    hdr_h = 84
    rows = 3
    W = cols * tw + (cols + 1) * gap
    H = hdr_h + rows * (top_h + th + bot_h) + (rows + 1) * gap
    canvas = Image.new("RGB", (W, H), BG)
    d = ImageDraw.Draw(canvas)
    draw_header(
        d, W,
        "OLD HOTEL BY THE STATION  —  SCENE BLOCKING (6 KEY SEQUENCES)",
        "Top-down north-up  ·  Continuous movement across street, marble lobby, lounge bar & staff pantry  ·  s66 (10:00) -> s72 (11:52) -> s73 -> s75 (1:15)",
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
            pill(idraw, nx, ny, n["text"], F(11, bold=True), fg=INK, bg=(14, 18, 22), pad_x=5, pad_y=2, anchor="mm", outline=GOLD)

        r, col = divmod(i, cols)
        x = gap + col * (tw + gap)
        y = hdr_h + gap + r * (top_h + th + bot_h + gap)
        d.rectangle([x, y, x + tw, y + top_h], fill=(24, 30, 36), outline=GOLD, width=1)
        d.text((x + 12, y + 10), b["title"], fill=GOLD, font=F(12.5, bold=True))
        canvas.paste(im, (x, y + top_h))
        d.rectangle([x, y + top_h, x + tw, y + top_h + th], outline=BORDER, width=1)
        d.rectangle([x, y + top_h + th, x + tw, y + top_h + th + bot_h], fill=PANEL, outline=BORDER, width=1)
        cy = y + top_h + th + 12
        for p in b["paths"]:
            d.rectangle([x + 14, cy + 4, x + 28, cy + 12], fill=p["color"])
            d.text((x + 36, cy), p["label"], fill=INK, font=F(12))
            cy += 30

    out_path = OUT / "hotel-blocking.jpg"
    canvas.save(out_path, quality=90)
    print(f"wrote {out_path} ({canvas.size[0]}x{canvas.size[1]})")


def make_shots():
    cols, tw, th = 2, 920, 518
    gap, cap_h = 16, 56
    hdr_h = 84
    rows = 4
    W = cols * tw + (cols + 1) * gap
    H = hdr_h + rows * (th + cap_h) + (rows + 1) * gap
    canvas = Image.new("RGB", (W, H), BG)
    d = ImageDraw.Draw(canvas)
    draw_header(
        d, W,
        "OLD HOTEL BY THE STATION  —  STAGED 3D SIGHTLINE & CAST CHECKS (8 SHOTS)",
        "Faceless scale mannequins (Vera 1.70 m, Bartender 1.74 m, Pianist 1.68 m, Clerk 1.72 m, patrons) verifying continuity against key stills",
        h=hdr_h,
    )
    for i in range(8):
        im = Image.open(RENDER / "shots" / f"f{i:04d}.png").convert("RGB").resize((tw, th), Image.LANCZOS)
        m = load_meta(RENDER / "shots" / f"f{i:04d}.json")
        r, col = divmod(i, cols)
        x = gap + col * (tw + gap)
        y = hdr_h + gap + r * (th + cap_h + gap)
        canvas.paste(im, (x, y))
        d.rectangle([x, y, x + tw, y + th], outline=BORDER, width=1)
        d.rectangle([x, y + th, x + tw, y + th + cap_h], fill=PANEL, outline=BORDER, width=1)
        pill(d, x + 10, y + th + 15, m["name"].upper(), F(11.5, bold=True, mono=True), fg=(12, 14, 16), bg=GOLD, pad_x=7, pad_y=3)
        for j, ln in enumerate(wrap_text(d, m["title"], F(12.5, bold=True), tw - 178)):
            d.text((x + 158, y + th + 10 + j * 18), ln, fill=INK, font=F(12.5, bold=True))

    out_path = OUT / "hotel-shots.jpg"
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
        "OLD HOTEL BY THE STATION  —  3D DOLLHOUSE CUTAWAYS",
        "Three connected zones: lounge bar (west/left), marble lobby (east/right), staff pantry (rear NW) & rusticated stone street entrance (south)",
        h=hdr_h,
    )
    caps = [
        ("SERVICE  (10:00, south cutaway)", "Roof & south wall removed. Lounge (10.60 m) w/ W-wall piano, bar + east return, GRP E seating bay (492), open D_LOUNGE, GRP F & lobby."),
        ("CLOSED  (1:15, south cutaway, s75)", "Chandelier off, cool rain wash, piano fallboard shut, stool 3 nudged, umbrella remains on stool 4."),
        ("REVERSE  (11:52, north cutaway)", "North wall removed: proves solid olive lounge S wall, GRP F behind stanchions, D_STREET, 2 steps & amber canopy."),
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
        d.text((x + 10, y1 + sh + 11), f"{idx + 1}. {caps[idx][0]}", fill=CYAN if idx == 1 else AMBER, font=F(13, bold=True))

    out_path = OUT / "hotel-over.jpg"
    canvas.save(out_path, quality=90)
    print(f"wrote {out_path} ({canvas.size[0]}x{canvas.size[1]})")


def make_audit():
    # 24-tile (4x6) audit of existing hotel stills & triptych style sheet against the locked 3D plan.
    items = [
        ("public/film/img/vera_run_new/style-sheets/loc-hotel.jpg", "NOTE", "sheet: loc-hotel (triptych)", "V1/10/12", "3-panel sheet (lounge | lobby | street); seams caused AI bleed below."),
        ("public/film/img/s66/491-to-almost-no-one.jpg", "MINOR", "s66/491-to-almost-no-one", "V1", "Hero V1 master; clock ~11:57 vs 10:00, piano faces N (updated lock: W wall)."),
        ("public/film/img/s66/492-shaking-the-rain.jpg", "MINOR", "s66/492-shaking-the-rain", "V5", "Right-side GRP E seating/pier/doormat now match! Only slip: rain glass on D_LOUNGE."),
        ("public/film/img/s66/233-waiting-for-someone.jpg", "MINOR", "s66/233-waiting-for-someone", "V2", "Hero V2 (stool 3, umbrella on 4, barman); clock ~11:57, piano N vs W-wall lock."),

        ("public/film/img/s66/278-the-clock-reads-ten.jpg", "OK", "s66/278-the-clock-reads-ten", "V6", "Locks round brass clock on fluted walnut pier reading 10:00."),
        ("public/film/img/s72/497-eleven-fifty-two.jpg", "OK", "s72/497-eleven-fifty-two", "V6", "Matches V6 clock close-up on walnut pier reading 11:52."),
        ("public/film/img/s72/69-the-wait.jpg", "MINOR", "s72/69-the-wait", "V2", "Hero V2; barman absent (clock ~11:57 vs 11:52; piano N vs W-wall lock)."),
        ("src/assets/recreated-uncut/1176-something-slow.jpg", "OK", "uncut/1176-something-slow", "V8", "Matches V8: piano flush on W wall, pianist profile, D_STAFF, Vera on 3 (~11:57)."),

        ("src/assets/recreated-uncut/1177-no-messages.jpg", "DRIFT", "uncut/1177-no-messages", "V2", "Curved doubled lower bar counter + silhouette in frosted D_STAFF."),
        ("public/film/img/s72/498-open-shut.jpg", "OK", "s72/498-open-shut", "V2/INS", "Tight insert on bar (lighter, glass, phone); matches walnut slab."),
        ("public/film/img/s72/499-the-screen.jpg", "OK", "s72/499-the-screen", "V2/CU", "Tight front CU at stool 3 looking NNW toward olive wall & bar."),
        ("public/film/img/s72/70-the-call.jpg", "MINOR", "s72/70-the-call", "V2", "Vera standing at stool 3; piano, D_STAFF & clock (~11:57) behind."),

        ("public/film/img/retakes_2026_10_25/70-the-call-r1.jpg", "MINOR", "retake/70-the-call-r1", "V2", "Unused retake r1; matches V2 framing & ~11:57 clock (active = Route 2 C)."),
        ("public/film/img/vera_run_new/72-01-the-piano-plays-on.jpg", "MINOR", "72-01-the-piano-plays-on", "V2", "Matches V2 (no barman); seated again after 70; piano N vs W-wall lock."),
        ("public/film/img/vera_run_takes/72-02-the-phone-lowers--r1.jpg", "OK", "72-02-phone-lowers--r1", "V2/CU", "Active retake (looking N toward bar); fixes backwards phone."),
        ("public/film/img/vera_run_new/72-02-the-phone-lowers.jpg", "DRIFT", "72-02-the-phone-lowers", "V2/CU", "Unused original: phone held backwards displaying 'ISHIDA'."),

        ("public/film/img/vera_run_new/72-03-the-lighter-into-the-bag.jpg", "DRIFT", "72-03-lighter-into-bag", "V2", "Rain window behind bar, rocks glass, bar lamp, white-coat barman."),
        ("public/film/img/vera_run_takes/72-04-walking-very-carefully--r1.jpg", "DRIFT", "72-04-walking--r1", "V3", "Active: bar cut (drops stools 4-5/umbrella), though R seating & N win now match!"),
        ("public/film/img/vera_run_new/72-05-the-umbrella-stays.jpg", "DRIFT", "72-05-the-umbrella-stays", "V11", "Triptych fusion: duplicate foreground bar/stool, street door on N."),
        ("public/film/img/vera_run_new/73-01-the-lobby.jpg", "OK", "73-01-the-lobby (unused)", "V9", "Locks S-facing lobby: desk L (E), stanchions R (W), D_STREET S."),

        ("public/film/img/vera_run_new/73-02-into-the-rain.jpg", "DRIFT", "73-02-into-the-rain", "V12", "Unused: skips lobby (bar sits right inside street door); 2 steps OK."),
        ("public/film/img/s73/69-vera-runs.jpg", "MINOR", "s73/69-vera-runs", "V12", "Active tight exit: facade L, tracks R; omits canopy & 2 steps."),
        ("public/film/img/s75/78-the-empty-lounge.jpg", "MINOR", "s75/78-the-empty-lounge", "V2", "Unused: clean V2 empty lounge, umbrella on 4; clock ~10:02 vs 1:15; piano N."),
        ("public/film/img/vera_run_new/75-02-the-empty-lounge.jpg", "DRIFT", "75-02-the-empty-lounge", "V1/V2", "Active: triptych fusion (dup bar, street door N, tiny chair frames)."),
    ]
    # Also check s75/78 note in subtitle (and keep exact 24 tiles = 4x6)
    present = [it for it in items if (REPO / it[0]).exists()]
    counts = {k: sum(1 for it in present if it[1] == k) for k in ("OK", "MINOR", "DRIFT", "NOTE")}
    cols, tw, th = 4, 460, 258
    gap, cap_h = 12, 54
    hdr_h = 96
    rows = (len(present) + cols - 1) // cols
    W = cols * tw + (cols + 1) * gap
    H = hdr_h + rows * (th + cap_h) + (rows + 1) * gap
    canvas = Image.new("RGB", (W, H), BG)
    d = ImageDraw.Draw(canvas)
    draw_header(
        d, W,
        f"OLD HOTEL BY THE STATION  —  EXISTING STILL AUDIT ({len(present)} FRAMES: {counts['OK']} OK · {counts['MINOR']} MINOR · {counts['DRIFT']} DRIFT · {counts['NOTE']} NOTE)",
        "Checked against hotel.js  ·  GREEN = matches  ·  AMBER = minor slip  ·  RED = spatial drift  ·  BLUE = note  ·  (Also audited: 72-04 orig & alt1 match 72-04--r1 drift; Route 2 C-s72-the-call.mp4 matches V2)",
        h=hdr_h,
    )
    badge_col = {"OK": GREEN, "MINOR": AMBER, "DRIFT": RED, "NOTE": BLUE}
    for i, (rel, st, label, cam, note) in enumerate(present):
        im = Image.open(REPO / rel).convert("RGB")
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

    out_path = OUT / "hotel-audit.jpg"
    canvas.save(out_path, quality=88)
    print(f"wrote {out_path} ({canvas.size[0]}x{canvas.size[1]}) counts={counts}")


def copy_hd_guides():
    hd_dir = RENDER / "hd"
    if not hd_dir.exists():
        return
    for meta_path in sorted(hd_dir.glob("f*.json")):
        m = load_meta(meta_path)
        png_path = meta_path.with_suffix(".png")
        if not png_path.exists():
            continue
        out_name = f"hotel-{m['name']}.jpg"
        im = Image.open(png_path).convert("RGB")
        im.save(OUT / out_name, quality=92)
        print(f"wrote {OUT / out_name} ({im.size[0]}x{im.size[1]})")


if __name__ == "__main__":
    make_plan()
    make_views()
    make_blocking()
    make_shots()
    make_over()
    make_audit()
    copy_hd_guides()
