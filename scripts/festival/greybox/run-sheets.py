#!/usr/bin/env python3
"""Assemble labelled grey-box sheets for Vera's Run (Station Ave -> Crossing -> Viaduct -> The Hive).

Reads raw renders + JSON metadata produced by `render.cjs` from `run.html` and writes:
  - takes/greybox-guides/run-plan.jpg      North-up locked route & district plan, cameras V1-V12 & rules
  - takes/greybox-guides/run-views.jpg     All 24 empty-set stills (V1-V12 rain-run + coda aftermath)
  - takes/greybox-guides/run-blocking.jpg  6 zoomed blocking panels along the route (Hotel -> The Hive)
  - takes/greybox-guides/run-shots.jpg     8 staged 3D verification frames with faceless mannequins
  - takes/greybox-guides/run-over.jpg      3 elevated 3D aerial cutaways
  - takes/greybox-guides/run-audit.jpg     24 existing stills & route sheet audited against the locked map
  - takes/greybox-guides/run-V*.jpg        Clean unlabelled 1920x1080 single-camera layout guides

Usage:
  python3 scripts/festival/greybox/run-sheets.py [render_dir] [out_dir]
"""

import json
import math
import sys
from pathlib import Path
from PIL import Image, ImageDraw, ImageFont

REPO = Path(__file__).resolve().parents[3]
RENDER = Path(sys.argv[1]) if len(sys.argv) > 1 else Path("/tmp/run-render")
OUT = Path(sys.argv[2]) if len(sys.argv) > 2 else REPO / "takes" / "greybox-guides"
OUT.mkdir(parents=True, exist_ok=True)

FONT_REG = "/usr/share/fonts/truetype/dejavu/DejaVuSans.ttf"
FONT_BOLD = "/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf"
FONT_MONO = "/usr/share/fonts/truetype/dejavu/DejaVuSansMono-Bold.ttf"

F = lambda sz, bold=False, mono=False: ImageFont.truetype(FONT_MONO if mono else (FONT_BOLD if bold else FONT_REG), sz)

BG = (9, 14, 19)
PANEL = (17, 23, 29)
BORDER = (52, 66, 74)
INK = (232, 236, 238)
MUTED = (154, 166, 172)
GOLD = (240, 196, 100)
CYAN = (114, 212, 232)
RED = (255, 82, 92)
GREEN = (56, 224, 140)
AMBER = (240, 176, 76)
BLUE = (110, 168, 238)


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
    draw.rectangle([0, 0, w, h], fill=(6, 10, 14))
    draw.line([0, h - 1, w, h - 1], fill=RED, width=2)
    draw.text((28, 14), title, fill=GOLD, font=F(28, bold=True))
    draw.text((28, 52), subtitle, fill=MUTED, font=F(15.5))
    return h


def pill(draw, x, y, text, font, fg=(14, 17, 20), bg=GOLD, pad_x=6, pad_y=2, anchor="lt", outline=None):
    bbox = draw.textbbox((0, 0), text, font=font)
    tw, th = bbox[2] - bbox[0], bbox[3] - bbox[1]
    bw, bh = tw + pad_x * 2, th + pad_y * 2
    if anchor == "mm":
        x0, y0 = x - bw / 2, y - bh / 2
    elif anchor == "rm":
        x0, y0 = x - bw, y - bh / 2
    elif anchor == "lm":
        x0, y0 = x, y - bh / 2
    else:
        x0, y0 = x, y
    draw.rounded_rectangle([x0, y0, x0 + bw, y0 + bh], radius=5, fill=bg, outline=outline, width=1 if outline else 0)
    draw.text((x0 + pad_x - bbox[0], y0 + pad_y - bbox[1]), text, fill=fg, font=font)
    return (x0, y0, x0 + bw, y0 + bh)


def draw_dashed(draw, p0, p1, fill, width=3, dash=10, gap=6):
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


def draw_arrow(draw, p0, p1, fill, width=4, head_len=13, head_w=7, dashed=False):
    if dashed:
        draw_dashed(draw, p0, p1, fill, width=width)
    else:
        draw.line([p0, p1], fill=fill, width=width)
    ang = math.atan2(p1[1] - p0[1], p1[0] - p0[0])
    left = (p1[0] - head_len * math.cos(ang) + head_w * math.sin(ang), p1[1] - head_len * math.sin(ang) - head_w * math.cos(ang))
    right = (p1[0] - head_len * math.cos(ang) - head_w * math.sin(ang), p1[1] - head_len * math.sin(ang) + head_w * math.cos(ang))
    draw.polygon([p1, left, right], fill=fill)


def draw_compass(draw, cx, cy, r=28):
    draw.ellipse([cx - r, cy - r, cx + r, cy + r], fill=(12, 17, 22), outline=BORDER, width=2)
    draw.polygon([(cx, cy - r + 4), (cx - 8, cy), (cx + 8, cy)], fill=RED)
    draw.polygon([(cx, cy + r - 4), (cx - 8, cy), (cx + 8, cy)], fill=(96, 106, 112))
    draw.text((cx, cy - r - 16), "N", fill=RED, font=F(18, bold=True), anchor="mm")
    draw.text((cx, cy + r + 13), "S", fill=MUTED, font=F(11, bold=True), anchor="mm")
    draw.text((cx + r + 11, cy), "E", fill=MUTED, font=F(11, bold=True), anchor="mm")
    draw.text((cx - r - 11, cy), "W", fill=MUTED, font=F(11, bold=True), anchor="mm")


def draw_scale_bar(draw, x, y, px_per_m, metres=20, step=5):
    bh = 10
    for i in range(0, metres, step):
        x0, x1 = x + i * px_per_m, x + (i + step) * px_per_m
        col = INK if (i // step) % 2 == 0 else (38, 46, 52)
        draw.rectangle([x0, y, x1, y + bh], fill=col, outline=INK, width=1)
        draw.text((x0, y + bh + 5), f"{i} m" if i == 0 else f"{i}", fill=INK, font=F(11, bold=True), anchor="mt")
    draw.text((x + metres * px_per_m, y + bh + 5), f"{metres} m", fill=INK, font=F(11, bold=True), anchor="mt")
    draw.text((x, y - 16), "SCALE (1:1 METRES)", fill=MUTED, font=F(10.5, bold=True))


def fit_cover(im, tw, th):
    iw, ih = im.size
    sc = max(tw / iw, th / ih)
    nw, nh = int(round(iw * sc)), int(round(ih * sc))
    r = im.resize((nw, nh), Image.LANCZOS)
    return r.crop(((nw - tw) // 2, (nh - th) // 2, (nw + tw) // 2, (nh + th) // 2))


def make_plan():
    raw = Image.open(RENDER / "plan" / "f0000.png").convert("RGBA")
    m = load_meta(RENDER / "plan" / "f0000.json")
    pw, ph = raw.size
    ov = Image.new("RGBA", (pw, ph), (0, 0, 0, 0))
    od = ImageDraw.Draw(ov)
    px_m = m["pxPerM"]
    cross_ids = {"V5", "V6", "V7"}
    via_ids = {"V8", "V9", "V10", "V11", "V12"}

    # Subtle camera cones
    cone_len = {"V1": 11, "V2": 18, "V3": 9, "V4": 14, "V5": 11, "V6": 9, "V7": 13, "V8": 15, "V9": 15, "V10": 12, "V11": 10, "V12": 16}
    for c in m["cams"]:
        cid = c["id"]
        x0, y0 = c["pos"][0], c["pos"][1]
        tx, ty = c["target"][0], c["target"][1]
        ang = math.atan2(ty - y0, tx - x0)
        hfov = math.atan(18.0 / c["mm"]) * 0.56
        L = cone_len.get(cid, 12) * px_m
        p1 = (x0 + L * math.cos(ang - hfov), y0 + L * math.sin(ang - hfov))
        p2 = (x0 + L * math.cos(ang + hfov), y0 + L * math.sin(ang + hfov))
        rgb = (255, 82, 92) if cid in cross_ids else (114, 212, 232) if cid in via_ids else (240, 196, 100)
        od.polygon([(x0, y0), p1, p2], fill=rgb + (30,))
        od.line([(x0, y0), p1], fill=rgb + (150,), width=1)
        od.line([(x0, y0), p2], fill=rgb + (150,), width=1)

    plan_img = Image.alpha_composite(raw, ov).convert("RGB")
    pd = ImageDraw.Draw(plan_img)
    A = {k: (v[0], v[1]) for k, v in m["anchors"].items()}

    # Draw Vera's run path (bold crimson-red) & Jack's path (dashed cyan) & 180-deg line (dashed gold)
    rpts = [(p[0], p[1]) for p in m["route"]]
    for a, b in zip(rpts[:-1], rpts[1:]):
        pd.line([a, b], fill=RED, width=5)
    draw_arrow(pd, rpts[1], rpts[2], RED, width=5, head_len=14, head_w=7)
    draw_arrow(pd, rpts[4], rpts[5], RED, width=5, head_len=14, head_w=7)
    draw_arrow(pd, rpts[6], rpts[7], RED, width=5, head_len=14, head_w=7)
    draw_arrow(pd, rpts[-2], rpts[-1], RED, width=5, head_len=14, head_w=7)

    jpts = [(p[0], p[1]) for p in m["jackPath"]]
    for a, b in zip(jpts[:-1], jpts[1:]):
        draw_dashed(pd, a, b, CYAN, width=4, dash=10, gap=6)
    draw_arrow(pd, jpts[-2], jpts[-1], CYAN, width=4, head_len=12, head_w=6, dashed=True)

    ax = m["axis180"]
    draw_dashed(pd, ax[0], ax[1], GOLD, width=3, dash=8, gap=6)

    # Highlight lost red shoe marker
    sh = A["shoe"]
    pd.ellipse([sh[0] - 8, sh[1] - 8, sh[0] + 8, sh[1] + 8], fill=RED, outline=INK, width=2)

    def lbl(text, xy, bg=(12, 17, 22), fg=INK, outline=BORDER, size=10.5):
        pill(pd, xy[0], xy[1], text, F(size, bold=True), fg=fg, bg=bg, pad_x=6, pad_y=2, anchor="mm", outline=outline)

    # Locked landmarks (gold/cyan/red borders) vs invented connecting blocks (muted dashed note)
    lbl("1. OLD HOTEL BY THE STATION", (A["hotel"][0] + 10, A["hotel"][1] - 12), fg=GOLD, outline=GOLD, size=11)
    lbl("(links hotel.js · D_STREET)", (A["hotel"][0] + 10, A["hotel"][1] + 10), fg=MUTED, size=9.5)
    lbl("2. BREATH (shutters)", (A["breath"][0] - 78, A["breath"][1] - 32), fg=GOLD, size=9.5)
    lbl("3. VM-1 ALLEY", (A["vm1"][0], A["vm1"][1] - 58), fg=CYAN, outline=CYAN, size=10)
    lbl("(loc-the-route p.2)", (A["vm1"][0], A["vm1"][1] - 38), fg=MUTED, size=9)
    lbl("4. TV STATIC SHOP", (A["tvShop"][0] + 20, A["tvShop"][1] - 10), fg=CYAN, outline=CYAN, size=10)
    lbl("(coda 75-05)", (A["tvShop"][0] + 20, A["tvShop"][1] + 10), fg=MUTED, size=9)

    lbl("STATION AVENUE  (E -> toward elevated tracks)", (A["aveMid"][0] - 36, A["aveMid"][1] + 28), fg=GOLD, outline=GOLD, size=10.5)
    lbl("INVENTED SOUTH OFFICES", A["southOffices"], fg=MUTED, size=9.5)
    lbl("(cool cyan lamps · bridges 73-05)", (A["southOffices"][0], A["southOffices"][1] + 20), fg=MUTED, size=8.5)

    lbl("5. RED CROSSING (73-13)", (A["northZebra"][0] + 20, A["northZebra"][1] - 54), fg=RED, outline=RED, size=10)
    lbl("6. LOST RIGHT RED SHOE", (sh[0] + 102, sh[1] + 10), fg=RED, outline=RED, size=10)
    lbl("(73-15 / 75-01 · SE kerb)", (sh[0] + 102, sh[1] + 30), fg=MUTED, size=9)

    lbl("ELEVATED RAILWAY", (A["viaductBridge"][0] + 108, A["viaductBridge"][1] - 120), fg=AMBER, outline=AMBER, size=10)
    lbl("(N-S steel viaduct + train)", (A["viaductBridge"][0] + 108, A["viaductBridge"][1] - 100), fg=MUTED, size=9)

    lbl("TEAL AWNING SHOP", (A["tealAwning"][0] - 88, A["tealAwning"][1] + 4), fg=CYAN, size=9.5)
    lbl("(74-01 / 75-04 R)", (A["tealAwning"][0] - 88, A["tealAwning"][1] + 22), fg=MUTED, size=8.5)
    lbl("7. TWIN VM-2/3 + GREEN DOOR", (A["vmTwin"][0] + 114, A["vmTwin"][1] + 4), fg=CYAN, outline=CYAN, size=9.5)
    lbl("VERA (z=22.8) — L", (A["vmTwin"][0] + 84, A["vmTwin"][1] + 28), fg=RED, size=9.5)

    lbl("VACANT LOT (invented)", (A["vacantLot"][0] - 58, A["vacantLot"][1] - 8), fg=MUTED, size=9.5)
    lbl("(V9/V10 camera setback)", (A["vacantLot"][0] - 58, A["vacantLot"][1] + 12), fg=MUTED, size=8.5)
    lbl("180° AXIS (x=58.6)", (A["vmTwin"][0] + 88, A["vacantLot"][1] - 46), fg=GOLD, outline=GOLD, size=9.5)
    lbl("V8-V11 stay WEST", (A["vmTwin"][0] + 88, A["vacantLot"][1] - 26), fg=MUTED, size=8.5)
    lbl("8. JACK (z=42.8) — 20 m", (A["vmTwin"][0] + 100, A["vacantLot"][1] + 58), fg=CYAN, outline=CYAN, size=9.5)
    lbl("(dark striped awnings)", (A["vmTwin"][0] + 100, A["vacantLot"][1] + 78), fg=MUTED, size=8.5)

    lbl("CLOSED GARAGES", (A["garages"][0] - 46, A["garages"][1] - 8), fg=MUTED, size=9.5)
    lbl("8:52 CLOCK SIGN", (A["garages"][0] - 46, A["garages"][1] + 14), fg=RED, size=9)
    lbl("9. THE HIVE (7-storey)", (A["hive"][0] - 32, A["hive"][1] - 10), fg=GOLD, outline=GOLD, size=10.5)
    lbl("(s70 back door + dumpster)", (A["hive"][0] - 32, A["hive"][1] + 12), fg=MUTED, size=9)
    lbl("KANEKO SHUT (75-03)", (A["kaneko"][0] + 16, A["kaneko"][1] + 34), fg=AMBER, size=9)
    lbl("KUROSE HOARDING", (A["kurose"][0] - 18, A["kurose"][1] + 34), fg=MUTED, size=9)
    lbl("OPEN VIADUCT PILLARS", (A["openPillars"][0] + 86, A["openPillars"][1]), fg=MUTED, size=9.5)
    lbl("(s70 ambush · dark under)", (A["openPillars"][0] + 86, A["openPillars"][1] + 20), fg=MUTED, size=8.5)

    # Camera badges
    offsets = {
        "V1": (-24, 0), "V2": (-24, 0), "V3": (0, 20), "V4": (0, -18),
        "V5": (-24, 0), "V6": (-26, 6), "V7": (-24, -12), "V8": (-26, 0),
        "V9": (-24, 0), "V10": (-28, 0), "V11": (-28, -4), "V12": (28, 0),
    }
    for c in m["cams"]:
        cid = c["id"]
        x, y = c["pos"][0], c["pos"][1]
        bg = RED if cid in cross_ids else CYAN if cid in via_ids else GOLD
        pd.ellipse([x - 5, y - 5, x + 5, y + 5], fill=bg, outline=(10, 14, 18), width=2)
        ox, oy = offsets.get(cid, (0, -18))
        pill(pd, x + ox, y + oy, cid, F(10.5, bold=True), fg=(12, 15, 18), bg=bg, pad_x=4, pad_y=1, anchor="mm")

    B = m["bounds"]
    x_min = max(0, int(B["x0"] - 42))
    x_max = min(pw, int(B["x1"] + 74))
    y_min = max(0, int(B["z0"] - 42))
    y_max = min(ph, int(B["z1"] + 36))
    crop = plan_img.crop((x_min, y_min, x_max, y_max))
    cw, ch = crop.size

    side_w, hdr_h, pad = 560, 86, 16
    W, H = cw + side_w + pad * 3, hdr_h + ch + pad * 2
    canvas = Image.new("RGB", (W, H), BG)
    cd = ImageDraw.Draw(canvas)
    draw_header(cd, W, "VERA'S RUN  —  LOCKED 3D DISTRICT & ROUTE PLAN (NORTH UP)",
                f"s73–s75 / nw_song_bad-guy_07..47  ·  Continuous ~{m['routeMetres']} m route linking hotel.js -> elevated viaduct -> The Hive  ·  scripts/festival/greybox/run.js",
                h=hdr_h)
    canvas.paste(crop, (pad, hdr_h + pad))
    cd.rectangle([pad, hdr_h + pad, pad + cw, hdr_h + pad + ch], outline=BORDER, width=2)

    draw_compass(cd, pad + 62, hdr_h + pad + ch - 420, r=28)
    draw_scale_bar(cd, pad + 28, hdr_h + pad + ch - 52, px_m, metres=20, step=5)

    # Sidebar
    sx, sy = pad * 2 + cw, hdr_h + pad
    cd.rounded_rectangle([sx, sy, sx + side_w, sy + ch], radius=8, fill=PANEL, outline=BORDER, width=1)
    y, tw = sy + 16, side_w - 32
    cd.text((sx + 16, y), "FOUR LOCKED ROUTE RULES", fill=GOLD, font=F(17, bold=True))
    y += 28
    rules = [
        ("1. Hotel exit -> East down Station Ave (links hotel.js).",
         "Vera bursts south out of D_STREET (2 steps, 3-panel amber canopy) and turns EAST (+x). Warm amber stone facades stay on her LEFT (north); cool cyan offices sit RIGHT (south); the N-S elevated steel viaduct crosses dead ahead (locks 69-vera-runs & 73-05)."),
        ("2. Mid-block landmarks & 4-way crossing (x = 50..60.5).",
         "Mid-block north side holds the dark breath-catch shutters (x = 27.5), the narrow alley gap with lone glowing vending machine VM-1 (x = 30.5, loc-the-route p.2), and the NW-corner TV static shop (75-05). She crosses the north zebra on RED (73-13), turns RIGHT (south) toward The Hive, and drops her RIGHT red heel in the SE kerb puddle (59.95, +5.95 — 73-15 / 75-01)."),
        ("3. Viaduct Road confrontation & 180-deg line (x = 58.6).",
         "Running south (+z), the shuttered viaduct wall is on her LEFT (east) and the teal-and-white striped awning shop is RIGHT (west, locks 74-01 / 75-04). She stops at z = 22.8 beside twin cream vending machines VM-2/3 & the green shutter; Jack walks north from The Hive and stops 20 m away at z = 42.8 by the dark striped awnings. V8-V11 stay WEST: Vera ALWAYS screen LEFT (bare right foot), Jack ALWAYS RIGHT."),
        ("4. Direct link to The Hive & s70 service road.",
         "Closed garages with the red 8:52 clock sign bridge south to The Hive's 7-storey tower (lit back door, dumpster north of door, open viaduct pillars — matching hive-service-road-plan.jpg). South face shows Kaneko's shuttered noodle shop (75-03) and the KUROSE DEVELOPMENT hoarding."),
    ]
    for tr, br in rules:
        cd.text((sx + 16, y), tr, fill=INK, font=F(12.5, bold=True))
        y += 18
        for ln in wrap_text(cd, br, F(11.5), tw):
            cd.text((sx + 16, y), ln, fill=MUTED, font=F(11.5))
            y += 15
        y += 8

    cd.text((sx + 16, y), "LOCKED VS. INVENTED CONNECTORS", fill=RED, font=F(13.5, bold=True))
    y += 20
    for ln in wrap_text(cd, "Locked from stills/sheets: Hotel facade/canopy/steps, Station Ave amber-L/cyan-R palette, lone VM-1 alley, corner static TV, 4-way crossing, right red shoe, twin VM-2/3 + green shutter, pale shutters + dark awnings, opposite teal-striped awning, Hive back door/dumpster/8:52 clock/open pillars/Kurose hoarding & Kaneko shutter.", F(11), tw):
        cd.text((sx + 16, y), ln, fill=INK, font=F(11)); y += 14
    y += 4
    for ln in wrap_text(cd, "Invented / adjusted to bridge gaps: exact block lengths (~54 m Ave + ~36 m Viaduct Rd), south-side office block masses, 3 pale shutter bays between green door & dark awnings (matches s74/73 & scripted 20 m; s74/74 & 74-06 compress to 2), recessed vacant lot (x = 34..47.5, z = 28.5..48) for V9/V10 camera setback, connecting garages (z = 48..64), and east konbini.", F(11), tw):
        cd.text((sx + 16, y), ln, fill=MUTED, font=F(11)); y += 14
    y += 10

    cd.text((sx + 16, y), "ROUTE & CAMERA KEY", fill=GOLD, font=F(13.5, bold=True))
    y += 20
    for col, txt in [
        (RED, "Vera's run path (~91 m) & lost right red shoe dot"),
        (CYAN, "Jack's path north from The Hive back door (s70 -> s74)"),
        (GOLD, "180-deg confrontation line (x = 58.6) — cameras stay WEST"),
    ]:
        cd.rectangle([sx + 16, y + 3, sx + 28, y + 13], fill=col)
        cd.text((sx + 36, y), txt, fill=INK, font=F(11.5))
        y += 19
    y += 8

    cd.text((sx + 16, y), "CAMERA LIST (V1 - V12)", fill=GOLD, font=F(13.5, bold=True))
    y += 20
    cams = [
        ("V1", "26mm", "Hotel exit ENE (links hotel.js V12 / 69-vera-runs)"),
        ("V2", "34mm", "Station Ave master E (73-05-toward-the-tracks)"),
        ("V3", "28mm", "Mid-block VM-1 alley N (loc-the-route panel 2)"),
        ("V4", "30mm", "Passing car WNW (fixes 73-10 barefoot drift)"),
        ("V5", "26mm", "North zebra crossing NE (RED 73-13 / GREEN 314)"),
        ("V6", "38mm", "Lost right red shoe low N (73-15 / 75-01)"),
        ("V7", "24mm", "TV static corner window E (75-05 coda)"),
        ("V8", "28mm", "Viaduct Rd south S (74-01 / 74-02 / 75-04)"),
        ("V9", "22mm", "20 m confrontation wide E (s74/74 & 73-two-small)"),
        ("V10", "24mm", "Train overhead low E (504-nobody-looks-down)"),
        ("V11", "36mm", "Confrontation 2-shot E (74-06 / 75-one-blow)"),
        ("V12", "26mm", "Hive service road link N (hive-service-road-plan)"),
    ]
    for cid, mm, desc in cams:
        col = RED if cid in cross_ids else CYAN if cid in via_ids else GOLD
        cd.text((sx + 16, y), cid, fill=col, font=F(11.5, bold=True, mono=True))
        cd.text((sx + 52, y), mm, fill=MUTED, font=F(11.5, mono=True))
        cd.text((sx + 92, y), desc, fill=INK, font=F(11))
        y += 19
    y += 10
    cd.text((sx + 16, y), "Interactive viewer: node scripts/festival/greybox/serve.cjs run-view.html 4174", fill=MUTED, font=F(10.5))
    cd.text((sx + 16, y + 16), "Includes Play Run / 0-91 m scrubber + Follow camera + Train slider.", fill=MUTED, font=F(10.5))

    out = OUT / "run-plan.jpg"
    canvas.save(out, quality=92)
    print(f"wrote {out} ({W}x{H})")


def make_views():
    cols, tw, th = 4, 474, 267
    gap, cap_h, pad, sec_h, hdr_h = 12, 42, 16, 34, 86
    W = pad * 2 + cols * tw + (cols - 1) * gap
    block_h = sec_h + 3 * (th + cap_h) + 3 * gap
    H = hdr_h + pad + block_h * 2 + pad * 2
    canvas = Image.new("RGB", (W, H), BG)
    d = ImageDraw.Draw(canvas)
    draw_header(d, W, "VERA'S RUN  —  24 EMPTY-SET CAMERA VIEWS (V1 - V12)",
                "Top 12: RAIN RUN (RED crossing signal, glowing hotel canopy, lit train)  ·  Bottom 12: CODA 1:30 AM (GREEN signal, dimmed hotel, quiet drizzle)",
                h=hdr_h)
    cross_ids = {"V5", "V6", "V7"}
    via_ids = {"V8", "V9", "V10", "V11", "V12"}
    short = {
        "V1": "Hotel exit (ENE, 69-vera-runs)", "V2": "Station Ave E (73-05)",
        "V3": "VM-1 alley gap N (route sheet)", "V4": "Passing car (WNW, 73-10)",
        "V5": "North zebra crossing NE", "V6": "Lost red shoe (low N, 75-01)",
        "V7": "TV static window (E, 75-05)", "V8": "Viaduct Rd south (74-01 / 75-04)",
        "V9": "Confront 20 m wide (s74/74 / 73)", "V10": "Train overhead low (504)",
        "V11": "Confront 2-shot (74-06 / 75)", "V12": "Hive service road link N (s70)",
    }
    for band, (label, start_i, col) in enumerate([
        ("RAIN RUN  —  V1 to V12 (s73 / s74: RED crossing signal, train passing)", 0, RED),
        ("CODA AFTERMATH  —  V1 to V12 (s75: GREEN crossing signal, single red shoe, cooler drizzle)", 12, GREEN),
    ]):
        by = hdr_h + pad + band * (block_h + pad)
        d.rectangle([pad, by, W - pad, by + sec_h - 4], fill=(15, 22, 27), outline=col, width=1)
        d.text((pad + 12, by + 7), label, fill=col, font=F(15, bold=True))
        for k in range(12):
            idx = start_i + k
            im = Image.open(RENDER / "stills" / f"f{idx:04d}.png").convert("RGB").resize((tw, th), Image.LANCZOS)
            m = load_meta(RENDER / "stills" / f"f{idx:04d}.json")
            r, c = divmod(k, cols)
            x, y = pad + c * (tw + gap), by + sec_h + r * (th + cap_h + gap)
            canvas.paste(im, (x, y))
            d.rectangle([x, y, x + tw, y + th], outline=BORDER, width=1)
            cid = m["cam"]
            bg = RED if cid in cross_ids else CYAN if cid in via_ids else GOLD
            _, _, bx1, _ = pill(d, x + 2, y + th + 6, cid, F(11, bold=True), fg=(12, 15, 18), bg=bg, pad_x=5, pad_y=1)
            d.text((bx1 + 8, y + th + 6), short.get(cid, m["name"]), fill=INK, font=F(12, bold=True))
            d.text((bx1 + 8, y + th + 23), f"{m['name']}  ·  {m['mode'].upper()}", fill=MUTED, font=F(10.5))
    out = OUT / "run-views.jpg"
    canvas.save(out, quality=91)
    print(f"wrote {out} ({W}x{H})")


def make_blocking():
    cols, rows = 3, 2
    tw, th = 608, 490
    gap, top_h, foot_h, pad, hdr_h = 16, 36, 84, 20, 86
    W = pad * 2 + cols * tw + (cols - 1) * gap
    H = hdr_h + pad + rows * (top_h + th + foot_h + gap) + pad
    canvas = Image.new("RGB", (W, H), BG)
    d = ImageDraw.Draw(canvas)
    draw_header(d, W, "VERA'S RUN  —  ROUTE BLOCKING (6 ZOOMED STAGES)",
                "Top-down north-up  ·  Continuous movement from Station Hotel through crossing & viaduct confrontation to The Hive link",
                h=hdr_h)
    for i in range(6):
        raw = Image.open(RENDER / "block" / f"f{i:04d}.png").convert("RGB")
        m = load_meta(RENDER / "block" / f"f{i:04d}.json")
        sc = min(tw / raw.width, th / raw.height)
        nw, nh = int(round(raw.width * sc)), int(round(raw.height * sc))
        tile = Image.new("RGB", (tw, th), (9, 13, 17))
        ox, oy = (tw - nw) // 2, (th - nh) // 2
        tile.paste(raw.resize((nw, nh), Image.LANCZOS), (ox, oy))
        td = ImageDraw.Draw(tile)
        tx = lambda p: (ox + p[0] * sc, oy + p[1] * sc)
        b = m["block"]
        for path in b["paths"]:
            pts = [tx(p) for p in path["px"]]
            col = tuple(int(path["color"][j:j + 2], 16) for j in (1, 3, 5))
            for a, bpt in zip(pts[:-1], pts[1:]):
                if path.get("dashed"):
                    draw_dashed(td, a, bpt, col, width=3, dash=9, gap=6)
                else:
                    td.line([a, bpt], fill=col, width=4)
            if len(pts) >= 2 and path.get("who") != "line":
                draw_arrow(td, pts[-2], pts[-1], col, width=3, head_len=12, head_w=6, dashed=path.get("dashed", False))
            td.ellipse([pts[0][0] - 4, pts[0][1] - 4, pts[0][0] + 4, pts[0][1] + 4], fill=col)
        for n in b["notes"]:
            p = tx(n["px"])
            pill(td, p[0], p[1], n["text"], F(10.5, bold=True), fg=INK, bg=(12, 16, 20), pad_x=5, pad_y=2, anchor="mm", outline=GOLD)
        r, c = divmod(i, cols)
        x, y = pad + c * (tw + gap), hdr_h + pad + r * (top_h + th + foot_h + gap)
        d.rectangle([x, y, x + tw, y + top_h], fill=(15, 22, 27), outline=BORDER, width=1)
        d.text((x + 12, y + 9), b["title"], fill=GOLD, font=F(13.5, bold=True))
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
    out = OUT / "run-blocking.jpg"
    canvas.save(out, quality=91)
    print(f"wrote {out} ({W}x{H})")


def make_shots():
    cols, rows = 2, 4
    tw, th = 916, 515
    gap, cap_h, pad, hdr_h = 16, 50, 20, 86
    W = pad * 2 + cols * tw + gap
    H = hdr_h + pad + rows * (th + cap_h + gap) + pad
    canvas = Image.new("RGB", (W, H), BG)
    d = ImageDraw.Draw(canvas)
    draw_header(d, W, "VERA'S RUN  —  STAGED 3D SIGHTLINE & CAST CHECKS (8 SHOTS)",
                "Faceless scale mannequins (Vera 1.70 m in crimson dress, right heel toggled off past SE crossing; Jack 1.80 m) verifying s73-s75 continuity",
                h=hdr_h)
    for i in range(8):
        im = Image.open(RENDER / "shots" / f"f{i:04d}.png").convert("RGB").resize((tw, th), Image.LANCZOS)
        m = load_meta(RENDER / "shots" / f"f{i:04d}.json")
        r, c = divmod(i, cols)
        x, y = pad + c * (tw + gap), hdr_h + pad + r * (th + cap_h + gap)
        canvas.paste(im, (x, y))
        d.rectangle([x, y, x + tw, y + th], outline=BORDER, width=1)
        d.rectangle([x, y + th, x + tw, y + th + cap_h], fill=PANEL, outline=BORDER, width=1)
        _, _, bx1, _ = pill(d, x + 12, y + th + 13, m["name"].upper(), F(11, bold=True), fg=(12, 15, 18), bg=RED, pad_x=7, pad_y=3)
        lines = wrap_text(d, m["title"], F(12.5, bold=True), tw - (bx1 - x) - 24)
        ly = y + th + (10 if len(lines) > 1 else 16)
        for ln in lines[:2]:
            d.text((bx1 + 12, ly), ln, fill=INK, font=F(12.5, bold=True))
            ly += 17
    out = OUT / "run-shots.jpg"
    canvas.save(out, quality=92)
    print(f"wrote {out} ({W}x{H})")


def make_over():
    pad, gap, hdr_h = 16, 16, 86
    tw1, th1 = 1600, 900
    tw2, th2 = (tw1 - gap) // 2, int(((tw1 - gap) // 2) * 9 / 16)
    W, H = tw1 + pad * 2, hdr_h + pad + th1 + 36 + gap + th2 + 36 + pad
    canvas = Image.new("RGB", (W, H), BG)
    d = ImageDraw.Draw(canvas)
    draw_header(d, W, "VERA'S RUN  —  3D AERIAL DISTRICT CUTAWAYS",
                "Station Hotel (top-left) -> Station Avenue -> 4-way signalised crossing -> N-S elevated steel viaduct -> Confrontation -> The Hive (bottom-right)",
                h=hdr_h)
    im0 = Image.open(RENDER / "over" / "f0000.png").convert("RGB").resize((tw1, th1), Image.LANCZOS)
    canvas.paste(im0, (pad, hdr_h + pad))
    d.rectangle([pad, hdr_h + pad, pad + tw1, hdr_h + pad + th1], outline=BORDER, width=1)
    d.text((pad + 12, hdr_h + pad + th1 + 9),
           "1. FULL ROUTE (SW aerial, south offices hidden) — Hotel D_STREET -> Station Ave E -> crossing & viaduct bridge -> Viaduct Rd S -> The Hive.",
           fill=GOLD, font=F(14, bold=True))
    y2 = hdr_h + pad + th1 + 36 + gap
    for k, (cap, col) in enumerate([
        ("2. VIADUCT FOCUS (NW aerial) — Crossing, lost shoe, twin VM, vacant lot & Hive.", CYAN),
        ("3. REVERSE AERIAL (SE, east of tracks) — Looking NW across viaduct to Hive & Hotel.", GOLD),
    ]):
        im = Image.open(RENDER / "over" / f"f{k + 1:04d}.png").convert("RGB").resize((tw2, th2), Image.LANCZOS)
        x = pad + k * (tw2 + gap)
        canvas.paste(im, (x, y2))
        d.rectangle([x, y2, x + tw2, y2 + th2], outline=BORDER, width=1)
        d.text((x + 10, y2 + th2 + 9), cap, fill=col, font=F(13, bold=True))
    out = OUT / "run-over.jpg"
    canvas.save(out, quality=92)
    print(f"wrote {out} ({W}x{H})")


def make_audit():
    items = [
        ("public/film/img/vera_run_new/style-sheets/loc-the-route.jpg", "NOTE", "sheet: loc-the-route", "ALL", "5-panel style sheet (ave+viaduct, VM-1 alley, red crossing, kerb, viaduct Rd) + schematic."),
        ("public/film/img/s73/69-vera-runs.jpg", "MINOR", "s73/69-vera-runs (active)", "V1", "Locks hotel stone facade & brass doors L; viaduct runs parallel on R instead of ahead."),
        ("public/film/img/vera_run_takes/73-03-she-runs--69-vera-runs-v2.jpg", "MINOR", "take/73-03-she-runs (active)", "V1", "Plain plaster doorway (not rusticated hotel stone/canopy); runs E correctly L->R."),
        ("public/film/img/vera_run_new/73-05-toward-the-tracks.jpg", "OK", "73-05-toward-the-tracks", "V2", "HERO MASTER: Station Ave E, amber stone L, cyan offices R, glowing train viaduct ahead."),

        ("public/film/img/vera_run_new/74-09-his-silence.jpg", "DRIFT", "74-09-his-silence (active)", "V11/CU", "180-deg eyeline flip: Jack looks screen RIGHT instead of LEFT toward Vera."),
        ("public/film/img/vera_run_takes/73-08-she-slips--70-not-elegantly-badly-playframe.jpg", "OK", "take/73-08-she-slips", "V4/CU", "Tight front tracking slip on wet avenue; amber lamps L, cool lamps R match."),
        ("public/film/img/vera_run_new/73-09-she-cannot-breathe.jpg", "OK", "73-09-she-cannot-breathe", "V3", "Pauses at dark north shutters L, facing E with glowing elevated railway rising ahead R."),
        ("public/film/img/vera_run_new/73-10-a-car-passes.jpg", "DRIFT", "73-10-a-car-passes (active)", "V4", "Already BAREFOOT 4 beats early (before bad-guy_19) AND runs away from viaduct behind."),

        ("public/film/img/vera_run_takes/73-11-the-vending-machine--71-the-machine-glows-v2.jpg", "DRIFT", "take/73-11-vending-machine", "V3/V8", "Places her on viaduct stretch (running R->L past crossing behind) BEFORE bad-guy_18."),
        ("public/film/img/s73/549-the-crossing-chimes.jpg", "OK", "s73/549-crossing-chimes", "V5", "4-way zebra crossing & red pedestrian signal on right; hem of red dress enters R."),
        ("public/film/img/vera_run_new/73-13-on-red.jpg", "OK", "73-13-on-red (active)", "V5", "Runs L->R (E) across zebra crossing on RED (both heels on); viaduct visible back L."),
        ("public/film/img/s73/72-the-lost-heel.jpg", "MINOR", "s73/72-the-lost-heel (active)", "V6/V8", "RIGHT foot bare (correct!), but black heel on dark road under viaduct; 75-01 = red shoe."),

        ("public/film/img/vera_run_new/73-15-the-shoe-stays-behind.jpg", "OK", "73-15-shoe-stays-behind", "V6", "Red heel in kerb puddle beside zebra stripes & red signal; Vera runs on (1 shoe, R bare)."),
        ("public/film/img/vera_run_new/74-01-no-one-else-is-here.jpg", "OK", "74-01-no-one-else-is-here", "V8", "HERO VIADUCT: 2 cream VM + shutters + viaduct L, teal-striped awning shop R."),
        ("public/film/img/vera_run_new/74-02-jack-out-of-the-dark.jpg", "MINOR", "74-02-jack-out-of-dark", "V8", "Same Viaduct Rd looking S, Jack ahead R; spawns 3rd cream vending machine L."),
        ("public/film/img/s74/74-twenty-metres-apart.jpg", "MINOR", "s74/74-twenty-metres-apart", "V9", "Locks 2 VM + green door L, dark awning R, Vera L / Jack R (2 bays, ~5 m vs 20 m script)."),

        ("public/film/img/vera_run_new/74-06-dont.jpg", "OK", "74-06-dont (active)", "V11", "Exact 180-deg lock: 2 VM + green door L, Vera L (R foot bare), Jack R."),
        ("public/film/img/s74/501-one-shoe.jpg", "OK", "s74/501-one-shoe (active)", "V11/CU", "Locks bare RIGHT foot + red LEFT heel; twin vending machines & green door behind."),
        ("public/film/img/s74/75-one-desperate-blow.jpg", "OK", "s74/75-one-desperate-blow", "V11", "Exact 180-deg lock; 2 VM L, shutters, dark awning R, bare right foot."),
        ("public/film/img/s74/73-two-small-figures.jpg", "OK", "s74/73-two-small-figures", "V9", "Wide from vacant-lot setback: 2 VM L, 3 shutters, 2 awnings R, Vera & Jack, train above."),

        ("public/film/img/s74/504-nobody-looks-down.jpg", "OK", "s74/504-nobody-looks-down", "V10", "Low E-facing angle: 2 VM L, Vera kneeling L, Jack crouching R, lit train overhead."),
        ("public/film/img/vera_run_new/75-01-the-red-shoe.jpg", "OK", "75-01-the-red-shoe (active)", "V6", "Locks single red heel beside kerb R & zebra stripes L in coda (matches 73-15, not 72)."),
        ("public/film/img/vera_run_new/75-04-the-machines-wait.jpg", "MINOR", "75-04-the-machines-wait", "V8", "Matches 2 VM L & teal-striped awning R; adds extra perpendicular cross-viaduct overhead."),
        ("public/film/img/vera_run_new/75-05-static-in-a-window.jpg", "OK", "75-05-static-in-a-window", "V7", "Locks NW-corner static CRT TV L looking straight E down Station Ave to lit viaduct."),
    ]
    present = [it for it in items if (REPO / it[0]).exists()]
    counts = {k: sum(1 for it in present if it[1] == k) for k in ("OK", "MINOR", "DRIFT", "NOTE")}
    cols, tw, th = 4, 460, 258
    gap, cap_h, hdr_h = 12, 54, 96
    rows = (len(present) + cols - 1) // cols
    W, H = cols * tw + (cols + 1) * gap, hdr_h + rows * (th + cap_h) + (rows + 1) * gap
    canvas = Image.new("RGB", (W, H), BG)
    d = ImageDraw.Draw(canvas)
    draw_header(d, W, "VERA'S RUN  —  STILL CONTINUITY AUDIT (24 STILLS / SHEET)",
                f"Checked against locked 3D route  ·  {counts['OK']} OK  ·  {counts['MINOR']} MINOR  ·  {counts['DRIFT']} DRIFT  ·  {counts['NOTE']} NOTE  ·  "
                "All s74 wides lock RIGHT foot bare, LEFT foot red heel & 180-deg line (Vera L, Jack R); 74-09 flips eyeline",
                h=hdr_h)
    vcols = {"OK": GREEN, "MINOR": AMBER, "DRIFT": RED, "NOTE": BLUE}
    for i, (rel, verdict, label, ref, note) in enumerate(present):
        r, c = divmod(i, cols)
        x, y = gap + c * (tw + gap), hdr_h + gap + r * (th + cap_h + gap)
        canvas.paste(fit_cover(Image.open(REPO / rel).convert("RGB"), tw, th), (x, y))
        vc = vcols[verdict]
        d.rectangle([x, y, x + tw, y + th], outline=vc, width=2)
        d.rectangle([x, y + th, x + tw, y + th + cap_h], fill=PANEL, outline=BORDER, width=1)
        pill(d, x + 6, y + th + 6, verdict, F(10, bold=True), fg=(12, 15, 18), bg=vc, pad_x=5, pad_y=1)
        d.text((x + 62, y + th + 6), label, fill=INK, font=F(11.5, bold=True))
        pill(d, x + tw - 6, y + th + 13, ref, F(10, bold=True), fg=CYAN, bg=(16, 26, 30), pad_x=5, pad_y=1, anchor="rm")
        ny = y + th + 24
        for ln in wrap_text(d, note, F(10.5), tw - 14)[:2]:
            d.text((x + 7, ny), ln, fill=MUTED, font=F(10.5))
            ny += 13
    out = OUT / "run-audit.jpg"
    canvas.save(out, quality=90)
    print(f"wrote {out} ({W}x{H}) counts={counts}")


def copy_hd():
    hd = RENDER / "hd"
    if not hd.exists():
        return
    mapping = {
        0: "run-V1-hotel-exit.jpg",
        1: "run-V2-avenue-east.jpg",
        2: "run-V3-alley-vending.jpg",
        4: "run-V5-crossing-red.jpg",
        16: "run-V5-crossing-green.jpg",
        5: "run-V6-lost-shoe-cu.jpg",
        6: "run-V7-tv-static-window.jpg",
        7: "run-V8-viaduct-south.jpg",
        8: "run-V9-confront-wide.jpg",
        9: "run-V10-confront-low.jpg",
        11: "run-V12-hive-link-north.jpg",
    }
    for idx, name in mapping.items():
        src = hd / f"f{idx:04d}.png"
        if src.exists():
            im = Image.open(src).convert("RGB")
            dst = OUT / name
            im.save(dst, quality=91)
            print(f"wrote {dst} ({im.size[0]}x{im.size[1]})")


if __name__ == "__main__":
    make_plan()
    make_views()
    make_blocking()
    make_shots()
    make_over()
    make_audit()
    copy_hd()
