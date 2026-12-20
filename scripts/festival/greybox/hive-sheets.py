#!/usr/bin/env python3
"""Assemble labelled grey-box sheets for The Hive unified 3D set (s15-s16, s67-s71, s85-s92).

Writes to takes/greybox-guides/:
  - hive-plan.jpg      Unified 2-panel blueprint: LEFT = North-Up 1F + Full Under-Viaduct Carpark
                       (s67-s71 + s85-s92); RIGHT = Clipped Vertical Cross-Section + 4 Locked Rules & Key
  - hive-floors.jpg    4 top-down north-up floor-plan slices (1F, 2F, 3F, 4F/Roof)
  - hive-views.jpg     24 empty-set stills (H1-H12 active/blackout + lit/alarm/relit)
  - hive-blocking.jpg  6 zoomed top-down blocking panels (s70 carpark, s71 Mara dies, s85-88 1F bypass, 2F, 3F, s91 exit)
  - hive-shots.jpg     8 staged 3D verification frames with faceless scale mannequins
  - hive-over.jpg      3 elevated 3D cutaways
  - hive-audit.jpg     24 stills & sheets (s16, s67, s69, s70, s71, s85-s92, thehiveescape/) audited against the model
  - hive-H*.jpg        11 clean unlabelled 1920x1080 single-camera layout guides
"""

import json
import math
import sys
from pathlib import Path
from PIL import Image, ImageDraw, ImageFont

REPO = Path(__file__).resolve().parents[3]
RENDER = Path(sys.argv[1]) if len(sys.argv) > 1 else Path("/tmp/hive-render")
OUT = Path(sys.argv[2]) if len(sys.argv) > 2 else REPO / "takes" / "greybox-guides"
OUT.mkdir(parents=True, exist_ok=True)

F = lambda sz, bold=False, mono=False: ImageFont.truetype(
    "/usr/share/fonts/truetype/dejavu/" + ("DejaVuSansMono-Bold.ttf" if mono else "DejaVuSans-Bold.ttf" if bold else "DejaVuSans.ttf"),
    sz,
)

BG, PANEL, BORDER = (9, 14, 19), (17, 23, 29), (52, 66, 74)
INK, MUTED = (232, 236, 238), (154, 166, 172)
GOLD, CYAN, RED, GREEN, AMBER, BLUE = (240, 196, 100), (114, 212, 232), (255, 82, 92), (56, 224, 140), (244, 166, 70), (110, 168, 238)


def load_meta(p):
    with open(p, "r", encoding="utf-8") as f:
        return json.load(f)


def wrap(draw, text, font, max_w):
    lines, cur = [], ""
    for w in text.split():
        t = (cur + " " + w).strip()
        if draw.textlength(t, font=font) <= max_w or not cur:
            cur = t
        else:
            lines.append(cur); cur = w
    if cur:
        lines.append(cur)
    return lines


def header(draw, w, title, sub, h=86):
    draw.rectangle([0, 0, w, h], fill=(6, 10, 14))
    draw.line([0, h - 1, w, h - 1], fill=AMBER, width=2)
    draw.text((28, 14), title, fill=GOLD, font=F(28, bold=True))
    draw.text((28, 52), sub, fill=MUTED, font=F(15))
    return h


def pill(draw, x, y, text, font, fg=(14, 17, 20), bg=GOLD, px=5, py=2, anchor="lt", outline=None):
    bb = draw.textbbox((0, 0), text, font=font)
    bw, bh = bb[2] - bb[0] + px * 2, bb[3] - bb[1] + py * 2
    if anchor == "mm":
        x0, y0 = x - bw / 2, y - bh / 2
    elif anchor == "rm":
        x0, y0 = x - bw, y - bh / 2
    elif anchor == "lm":
        x0, y0 = x, y - bh / 2
    else:
        x0, y0 = x, y
    draw.rounded_rectangle([x0, y0, x0 + bw, y0 + bh], radius=4, fill=bg, outline=outline, width=1 if outline else 0)
    draw.text((x0 + px - bb[0], y0 + py - bb[1]), text, fill=fg, font=font)
    return (x0, y0, x0 + bw, y0 + bh)


def dashed(draw, p0, p1, fill, width=3, dash=9, gap=6):
    dx, dy = p1[0] - p0[0], p1[1] - p0[1]
    d = math.hypot(dx, dy)
    if d < 1:
        return
    ux, uy, t = dx / d, dy / d, 0.0
    while t < d:
        t2 = min(d, t + dash)
        draw.line([(p0[0] + ux * t, p0[1] + uy * t), (p0[0] + ux * t2, p0[1] + uy * t2)], fill=fill, width=width)
        t += dash + gap


def arrow(draw, p0, p1, fill, width=4, hl=11, hw=5.5):
    if math.hypot(p1[0] - p0[0], p1[1] - p0[1]) < 4:
        return
    draw.line([p0, p1], fill=fill, width=width)
    a = math.atan2(p1[1] - p0[1], p1[0] - p0[0])
    L = (p1[0] - hl * math.cos(a) + hw * math.sin(a), p1[1] - hl * math.sin(a) - hw * math.cos(a))
    R = (p1[0] - hl * math.cos(a) - hw * math.sin(a), p1[1] - hl * math.sin(a) + hw * math.cos(a))
    draw.polygon([p1, L, R], fill=fill)


def draw_contiguous(draw, pts, y0, y1, sx, sy, col, width=4, hl=10, hw=5):
    runs, cur = [], []
    for e in pts:
        if y0 <= e["y"] < y1:
            cur.append((e["px"][0] * sx, e["px"][1] * sy))
        elif cur:
            runs.append(cur); cur = []
    if cur:
        runs.append(cur)
    for run in runs:
        for a, b in zip(run[:-1], run[1:]):
            arrow(draw, a, b, col, width=width, hl=hl, hw=hw)


def scale_bar(draw, x, y, px_m, metres=10, step=2):
    for i in range(0, metres, step):
        x0, x1 = x + i * px_m, x + (i + step) * px_m
        draw.rectangle([x0, y, x1, y + 8], fill=INK if (i // step) % 2 == 0 else (38, 46, 52), outline=INK, width=1)
        draw.text((x0, y + 11), f"{i}m" if i == 0 else str(i), fill=INK, font=F(10.5, bold=True), anchor="mt")
    draw.text((x + metres * px_m, y + 11), f"{metres}m", fill=INK, font=F(10.5, bold=True), anchor="mt")
    draw.text((x, y - 14), "SCALE (1:1 METRES)", fill=MUTED, font=F(9.5, bold=True))


def compass_rose(draw, cx, cy, r=24):
    draw.ellipse([cx - r, cy - r, cx + r, cy + r], fill=(10, 16, 20), outline=BORDER, width=2)
    draw.polygon([(cx, cy - r + 4), (cx - 7, cy + 4), (cx + 7, cy + 4)], fill=RED)
    draw.polygon([(cx, cy + r - 4), (cx - 7, cy + 4), (cx + 7, cy + 4)], fill=(96, 108, 114))
    draw.text((cx, cy - r + 14), "N", fill=INK, font=F(9.5, bold=True), anchor="mm")


def fit_cover(im, tw, th):
    iw, ih = im.size
    sc = max(tw / iw, th / ih)
    r = im.resize((int(round(iw * sc)), int(round(ih * sc))), Image.LANCZOS)
    return r.crop(((r.width - tw) // 2, (r.height - th) // 2, (r.width + tw) // 2, (r.height + th) // 2))


def make_plan():
    # LEFT: Full North-Up 1F + East Service Road / Under-Viaduct Carpark
    raw = Image.open(RENDER / "plan" / "f0000.png").convert("RGB")
    m = load_meta(RENDER / "plan" / "f0000.json")
    d = ImageDraw.Draw(raw)
    A = {k: (v[0], v[1]) for k, v in m["anchors"].items()}
    px_m = m["pxPerM"]

    # Draw subtle viaduct concrete pillar footprints (since viaduct deck is hidden to expose carpark!)
    for pair in m["pillars"]:
        for px, py in pair:
            r = 0.66 * px_m
            d.rectangle([px - r, py - r, px + r, py + r], fill=(74, 86, 94), outline=(146, 164, 174), width=2)

    # Three paths on 1F: Cyan = Mara s69-s71, Red = Escape s85-s92, Dashed Amber = 4 masked men
    mpts = [(p[0] - 4, p[1]) for p in m["mara"]]
    for a, b in zip(mpts[:-1], mpts[1:]):
        arrow(d, a, b, CYAN, width=4, hl=11, hw=5.5)
    draw_contiguous(d, m["escape"], 0.0, 2.7, 1.0, 1.0, RED, width=4, hl=12, hw=6)
    kpts = [(p[0] + 6, p[1]) for p in m["masked"]]
    for a, b in zip(kpts[:-1], kpts[1:]):
        dashed(d, a, b, AMBER, width=3, dash=8, gap=6)
    # Shooter sightlines (s70/394)
    dashed(d, A["shooter"], A["halfway"], (255, 110, 90), width=2, dash=6, gap=5)
    dashed(d, A["shooter"], A["dumpster"], (255, 110, 90), width=2, dash=6, gap=5)
    # 20 m dimension line (back door -> sedan) placed cleanly in the service road
    bx, by = A["backDoor"][0], A["backDoor"][1]
    sy_car = A["sedan"][1]
    dx_dim = bx + 98
    d.line([(bx + 4, by), (dx_dim + 6, by)], fill=GOLD, width=1)
    d.line([(bx + 4, sy_car), (dx_dim + 6, sy_car)], fill=GOLD, width=1)
    d.line([(dx_dim, by), (dx_dim, sy_car)], fill=GOLD, width=2)
    pill(d, dx_dim, (by + sy_car) / 2, "20 m", F(10.5, bold=True), fg=GOLD, bg=(12, 16, 20), px=5, py=2, anchor="mm", outline=GOLD)

    def lbl(txt, xy, fg=INK, outline=BORDER, sz=10, bg=(12, 17, 22)):
        pill(d, xy[0], xy[1], txt, F(sz, bold=True), fg=fg, bg=bg, px=4, py=1, anchor="mm", outline=outline)

    # 1F Building Labels
    lbl("STAIRWELL", (A["stair"][0], A["stair"][1] - 18), fg=GOLD, outline=GOLD, sz=9.5)
    lbl("1F DENTIST", (A["dent1"][0] - 32, A["dent1"][1] - 6), fg=INK, sz=9.2)
    lbl("(s16/249, by stairs)", (A["dent1"][0] - 32, A["dent1"][1] + 13), fg=MUTED, sz=8)
    lbl("1F FAMILY / BAT", (A["fam1"][0] - 38, A["fam1"][1] - 6), fg=INK, sz=9.2)
    lbl("(s16, s69, s71)", (A["fam1"][0] - 38, A["fam1"][1] + 13), fg=MUTED, sz=8)
    lbl("1F OLD WOMAN", (A["oldW1"][0] - 38, A["oldW1"][1] - 6), fg=INK, sz=9.2)
    lbl("(sumo TV)", (A["oldW1"][0] - 38, A["oldW1"][1] + 13), fg=MUTED, sz=8)
    lbl("W STAIR", (A["wStair"][0], A["wStair"][1] - 26), fg=CYAN, sz=8)

    lbl("MARA DIES (s71)", (A["maraDies"][0] + 44, A["maraDies"][1] - 38), fg=CYAN, outline=CYAN, sz=10)
    lbl("1F RADIO SHOP", (A["radio"][0] - 4, A["radio"][1] - 9), fg=AMBER, outline=AMBER, sz=10)
    lbl("+ MAIN SWITCH", (A["radio"][0] - 4, A["radio"][1] + 12), fg=RED, sz=9)
    lbl("BYPASS", (A["bypass"][0] + 6, A["bypass"][1] + 2), fg=RED, sz=8)
    lbl("KANEKO", (A["kaneko"][0] - 4, A["kaneko"][1] + 2), fg=GOLD, outline=GOLD, sz=10)
    lbl("STORE", (A["store"][0] + 4, A["store"][1] + 2), fg=MUTED, sz=8.5)
    lbl("0. 4 MEN", (A["men4"][0], A["men4"][1] + 18), fg=AMBER, outline=AMBER, sz=9.8)

    # Carpark / Service Road Labels (hive-service-road-plan.jpg!)
    lbl("LIT BOOTH", (A["booth"][0], A["booth"][1] - 24), fg=GOLD, sz=9.8)
    lbl("8:52 SIGN", (A["clock852"][0] - 54, A["clock852"][1]), fg=RED, outline=RED, sz=9.8)
    lbl("CLOSED GARAGES", (A["garages"][0] - 22, A["garages"][1]), fg=MUTED, sz=10.8)
    lbl("(shutters)", (A["garages"][0] - 22, A["garages"][1] + 20), fg=MUTED, sz=9)
    lbl("GREY SEDAN (s67/70)", (A["sedan"][0] + 132, A["sedan"][1] - 42), fg=CYAN, outline=CYAN, sz=10)
    lbl("nose WSW · open rear-L S", (A["sedan"][0] + 132, A["sedan"][1] - 21), fg=MUTED, sz=8.5)
    lbl("SODIUM LAMP", (A["sedan"][0] + 122, A["sedan"][1] + 28), fg=AMBER, sz=9)
    lbl("SHOOTER (S)", (A["shooter"][0] + 34, A["shooter"][1] - 20), fg=RED, outline=RED, sz=10)
    lbl("HALFWAY 10m", (A["halfway"][0] - 58, A["halfway"][1] + 20), fg=CYAN, sz=9)
    lbl("DUMPSTER", (A["dumpster"][0] + 54, A["dumpster"][1]), fg=GREEN, outline=GREEN, sz=9.5)
    lbl("BACK DOOR", (A["backDoor"][0] + 54, A["backDoor"][1] + 16), fg=GOLD, outline=GOLD, sz=9.5)
    lbl("s91 LADDER", (A["ladder"][0] + 64, A["ladder"][1] + 18), fg=RED, outline=RED, sz=9)
    lbl("UNDER-VIADUCT", (A["carpark"][0] + 4, A["carpark"][1] - 10), fg=MUTED, sz=10.5)
    lbl("CARPARK / PILLARS", (A["carpark"][0] + 4, A["carpark"][1] + 10), fg=MUTED, sz=9.5)
    lbl("VIADUCT OVERHEAD", (A["viaduct"][0] + 4, A["viaduct"][1] + 40), fg=MUTED, sz=9.5)
    lbl("(deck y=8.6 m)", (A["viaduct"][0] + 4, A["viaduct"][1] + 58), fg=MUTED, sz=8.5)
    lbl("PLANK 3F ABOVE", (A["maraDies"][0] + 4, A["maraDies"][1] + 26), fg=RED, sz=7.8)

    # Camera badges on 1F plan
    cam_offs = {
        "H1": (-16, 18), "H2": (0, 26), "H3": (0, -24), "H4": (18, 20),
        "H5": (-18, -14), "H6": (-22, 6), "H7": (24, 10), "H12": (30, -8),
    }
    for c in m["cams"]:
        if c["id"] in cam_offs:
            ox, oy = cam_offs[c["id"]]
            pill(d, c["pos"][0] + ox, c["pos"][1] + oy, c["id"], F(9.2, bold=True), fg=(12, 15, 18), bg=CYAN, px=3, py=1, anchor="mm")

    B = m["bounds"]
    crop = raw.crop((max(0, int(B["x0"] - 42)), max(0, int(B["y0"] - 42)), min(raw.width, int(B["x1"] + 56)), min(raw.height, int(B["y1"] + 56))))
    target_h = 1520
    sc_l = target_h / crop.height
    left_im = crop.resize((int(round(crop.width * sc_l)), target_h), Image.LANCZOS)
    lw, lh = left_im.size
    ld = ImageDraw.Draw(left_im)
    compass_rose(ld, lw - 44, 44, r=24)
    scale_bar(ld, 24, lh - 38, px_m * sc_l, metres=10, step=2)

    # RIGHT TOP: Clipped north-facing vertical cross-section at z = -9.6 (shows Mara's spot directly under 3F plank!)
    sec_raw = Image.open(RENDER / "plan" / "f0005.png").convert("RGB")
    sm = load_meta(RENDER / "plan" / "f0005.json")
    sd = ImageDraw.Draw(sec_raw)
    SA = {k: (v[0], v[1]) for k, v in sm["anchors"].items()}
    pill(sd, SA["maraDies"][0], SA["maraDies"][1] - 18, "MARA DIES (1F)", F(11.5, bold=True), fg=CYAN, bg=(10, 16, 20), px=4, py=1, anchor="mm", outline=CYAN)
    pill(sd, SA["plank3"][0] - 28, SA["plank3"][1] - 54, "3F PLANK (ABOVE MARA!)", F(11.5, bold=True), fg=RED, bg=(10, 16, 20), px=4, py=1, anchor="mm", outline=RED)
    pill(sd, SA["backDoor"][0] - 4, SA["backDoor"][1] - 18, "BACK DOOR", F(11, bold=True), fg=GOLD, bg=(10, 16, 20), px=4, py=1, anchor="mm", outline=GOLD)
    pill(sd, SA["fam1"][0] - 22, SA["fam1"][1] - 22, "1F FAMILY", F(10.5, bold=True), fg=INK, bg=(10, 16, 20), px=4, py=1, anchor="mm")
    pill(sd, SA["kit2"][0] - 22, SA["kit2"][1] - 22, "2F KITCHEN", F(10.5, bold=True), fg=AMBER, bg=(10, 16, 20), px=4, py=1, anchor="mm")
    pill(sd, SA["shrine3"][0] - 26, SA["shrine3"][1] - 22, "3F SHRINE", F(10.5, bold=True), fg=AMBER, bg=(10, 16, 20), px=4, py=1, anchor="mm")
    pill(sd, SA["pipe3"][0] + 44, SA["pipe3"][1] - 20, "3F PIPES", F(10.5, bold=True), fg=AMBER, bg=(10, 16, 20), px=4, py=1, anchor="mm")
    pill(sd, SA["viaduct"][0] + 10, SA["viaduct"][1] - 530, "TRAIN + VIADUCT (y=8.6 m)", F(11.5, bold=True), fg=AMBER, bg=(10, 16, 20), px=5, py=2, anchor="mm", outline=AMBER)
    pill(sd, SA["viaduct"][0], SA["viaduct"][1] - 32, "CARPARK BELOW", F(11, bold=True), fg=MUTED, bg=(10, 16, 20), px=4, py=1, anchor="mm")
    # Vertical dashed connector showing plank sits right above Mara's 1F death spot
    dashed(sd, SA["maraDies"], SA["plank3"], RED, width=3, dash=7, gap=5)

    rw = 860
    sec_h = 540
    sec_im = sec_raw.resize((rw, sec_h), Image.LANCZOS)

    hdr_h, pad = 86, 16
    W, H = pad * 3 + lw + rw, hdr_h + pad * 2 + lh
    canvas = Image.new("RGB", (W, H), BG)
    cd = ImageDraw.Draw(canvas)
    header(cd, W, "THE HIVE  —  UNIFIED 3D PLAN: 1F, MARA'S DEATH, CARPARK & ESCAPE",
           f"s15–s16, s67–s71 & s85–s92  ·  Kaneko, 1F radio shop + switch, Mara's death & carpark all share 1F  ·  ~{m['escapeMetres']} m escape  ·  hive.js",
           h=hdr_h)
    canvas.paste(left_im, (pad, hdr_h + pad))
    cd.rectangle([pad, hdr_h + pad, pad + lw, hdr_h + pad + lh], outline=BORDER, width=2)
    pill(cd, pad + 14, hdr_h + pad + 14, "1F MASTER PLAN + UNDER-VIADUCT CARPARK (NORTH UP)", F(12, bold=True), fg=GOLD, bg=(10, 15, 20), px=8, py=4, outline=GOLD)

    rx, ry = pad * 2 + lw, hdr_h + pad
    canvas.paste(sec_im, (rx, ry))
    cd.rectangle([rx, ry, rx + rw, ry + sec_h], outline=BORDER, width=2)
    pill(cd, rx + 12, ry + 12, "NORTH-FACING SECTION AT z = -9.6 m (MARA -> 3F PLANK)", F(11.5, bold=True), fg=CYAN, bg=(10, 15, 20), px=7, py=3, outline=CYAN)

    # RIGHT BOTTOM: Four Locked Rules + Locked vs Invented + Camera Key
    py0 = ry + sec_h + pad
    ph0 = lh - sec_h - pad
    cd.rounded_rectangle([rx, py0, rx + rw, py0 + ph0], radius=8, fill=PANEL, outline=BORDER, width=1)
    y, tw = py0 + 14, rw - 28
    cd.text((rx + 14, y), "FOUR LOCKED SPATIAL RULES (RECONCILED WITH s16, s67–s71 & s85–s92)", fill=GOLD, font=F(15.5, bold=True)); y += 26
    for tr, br in [
        ("1. One shared 1F ground floor (Kaneko, radio shop & Mara's death).",
         "Kaneko's counter & storeroom (SE, matches kaneko.js), the 1F radio repairman's shop + rusty main breaker switch (E, door opening WEST directly onto the 1F central passage under the red sign — matches s16/186, s69/236, s71/238, s87/124 & hive-passages-roof.jpg), the bolted back door (x=8.45, z=-11.6), AND the open-lightwell T-junction where Mara dies (s71) ALL sit on 1F. Opposite west: 1F old woman, 1F family flat / father w/ bat, and 1F curtained dentist's chair right beside the main stairwell (s16/249, 'stairs by the dentist')."),
        ("2. East service road & under-viaduct carpark (matches hive-service-road-plan.jpg).",
         "Back door at z=-11.6; green dumpster NORTH of door (z=-14.5; Jack & Mara duck on the DOOR side); halfway 10 m mark (z=-21.6); grey sedan 20 m north (z=-31.6) under sodium lamp, nose angled WSW toward Hive wall, rear-left door open south; shooter between massive viaduct pillars (x=17.3, z=-21.0); closed garage shutters north (z=-46..-18), red 8:52 clock sign (z=-39.5), lit booth at far north (z=-48.8)."),
        (f"3. Continuous ~{m['escapeMetres']} m 3D escape route (s85–s92) + blackout discipline.",
         "4 full-balaclava men enter 1F central passage from the south. Kaneko hits the alarm pipe 3x (piped north into the 1F radio shop), drops shutter, pushes Vera & Jack out NE noren. 1F repairman hears pipe & boots and pulls the 1F main switch -> TOTAL BLACKOUT (all bulbs, tubes, red sign & TVs OFF; only candles, lantern, 4 flashlights & train ON). Vera & Jack slip the 1F rear bypass past Mara's death spot & the exposed back door -> main stairwell -> 2F (old woman -> candle kitchen -> dentist) -> west stair -> 3F (violin -> wardrobe -> barber -> laundry -> shrine hatch) -> wet plank DIRECTLY ABOVE Mara's spot -> pipe gallery -> shuttered window -> iron fire ladder down into the exact same s67/s70 carpark/service road under the roaring train."),
        ("4. Honest screenplay & concept-sheet reconciliation notes.",
         "s16/s69/s71 show the old woman, family, dentist & violin girl on 1F, while s90 visits them after s89's stairwell climb: canonical 1F doorways stay live for s16/s69/s71, and the s90 escape traverses upper 2F/3F rooms directly above. Also hive-section.jpg was an AI concept sheet that duplicated the radio shop (1F/5F), added an extra 2F breaker box, and showed 4 East Annex storeys — superseded here by the actual film stills (3 interior East Annex floors + 4F roof deck)."),
    ]:
        cd.text((rx + 14, y), tr, fill=INK, font=F(12.2, bold=True)); y += 17
        for ln in wrap(cd, br, F(11.2), tw):
            cd.text((rx + 14, y), ln, fill=MUTED, font=F(11.2)); y += 14.8
        y += 7

    cd.text((rx + 14, y), "INVENTED CONNECTORS & ELEVATION NOTES", fill=AMBER, font=F(13, bold=True)); y += 19
    for ln in wrap(cd, "• Narrow 1F rear bypass corridor (x=6.75..8.45, z=-4.2..-11.6) behind the 1F radio shop so Vera & Jack reach the stairwell without stepping into the 4 masked men's torch beams.   • Tight west wooden stair (x=-12.8, 2F->3F) so they bypass the masked men on the main stair.   • Exact upper bay partitions & 2F East Annex quiet tenant flats (replacing the moved radio shop).   • Viaduct deck at y=8.6..10.2 m (raised vs run.js's 4.65..6.25 m to match hive-section.jpg & s67/s70 pillar height); includes 4F catwalk (s91/134) & caged pillar ladder (s92/135).   • Note: the section clip at z = -9.6 m hides the iron exit ladder (z = -6.0 m).", F(10.8), tw):
        cd.text((rx + 14, y), ln, fill=INK, font=F(10.8)); y += 14.2
    y += 8

    # Path key + 2-column camera table
    cd.text((rx + 14, y), "PATHS & LOCKED CAMERAS (H1–H12)", fill=GOLD, font=F(13, bold=True)); y += 20
    for ix, (col, txt) in enumerate([(RED, f"s85–s92 Escape (~{m['escapeMetres']} m)"), (CYAN, "s69–s71 Mara walk/ambush"), (AMBER, "4 masked men pursuit")]):
        kx = rx + 14 + ix * 270
        cd.rectangle([kx, y + 2, kx + 14, y + 12], fill=col)
        cd.text((kx + 20, y), txt, fill=INK, font=F(11))
    y += 22
    cams_list = [
        ("H1", "1F central passage S (s16/s85/s88)"), ("H7", "Main stairwell up (s89/128, 319)"),
        ("H2", "1F Kaneko counter N (s68/s86)"), ("H8", "2F candlelit kitchen NW (90-02)"),
        ("H3", "1F radio shop & breaker N (s87/124)"), ("H9", "3F barber -> wet laundry N (378-379)"),
        ("H4", "Carpark Cam A N (s67/s70 20m)"), ("H10", "3F shrine -> plank above Mara (381)"),
        ("H5", "Carpark ambush Cam B S (s70/394)"), ("H11", "3F pipe gallery & lantern N (382)"),
        ("H6", "Where Mara dies 1F S (s71/238)"), ("H12", "Rear ladder & carpark N (s91/s92)"),
    ]
    for i, (cid, desc) in enumerate(cams_list):
        col_i, row_i = i % 2, i // 2
        cx = rx + 14 + col_i * 415
        cy = y + row_i * 19
        cd.text((cx, cy), cid, fill=CYAN, font=F(11.5, bold=True, mono=True))
        cd.text((cx + 38, cy), desc, fill=INK, font=F(11.2))
    y += 6 * 19 + 10
    cd.text((rx + 14, y), "Interactive viewer: node scripts/festival/greybox/serve.cjs hive-view.html 4175", fill=MUTED, font=F(10.5))

    out = OUT / "hive-plan.jpg"
    canvas.save(out, quality=92)
    print(f"wrote {out} ({W}x{H})")


def make_floors():
    cols, rows, tw, th = 2, 2, 920, 620
    gap, top_h, pad, hdr_h = 16, 36, 20, 86
    W, H = pad * 2 + cols * tw + gap, hdr_h + pad + rows * (top_h + th + gap) + pad
    canvas = Image.new("RGB", (W, H), BG)
    d = ImageDraw.Draw(canvas)
    header(d, W, "THE HIVE  —  TOP-DOWN FLOOR PLANS (NORTH UP, ZOOMED)",
           "1F (Kaneko, radio shop, Mara's death & back door)  ·  2F (N->S sweep)  ·  3F (S->N sweep & plank above Mara)  ·  4F Roof & viaduct",
           h=hdr_h)
    specs = [
        ("1F GROUND (y=0.0m) — Cyan: Mara s69-71 | Red: s85-88 escape via bypass + s91 ladder exit", 0.0, 2.7, True,
         [("OLD W.", "oldW1"), ("FAMILY", "fam1"), ("DENTIST", "dent1"), ("STAIR", "stair"), ("MARA s71", "maraDies"),
          ("RADIO+SW", "radio"), ("BYP", "bypass"), ("KANEKO", "kaneko"), ("STORE", "store"), ("DOOR", "backDoor"), ("DUMP", "dumpster"), ("LADDER", "ladder")]),
        ("2F SECOND FLOOR (y=2.8m) — Stair -> Old woman -> Candle kitchen -> Dentist -> West stair | Quiet flats E", 2.7, 5.5, False,
         [("OLD W. 2F", "oldW2"), ("KITCHEN", "kit2"), ("DENTIST 2F", "dent2"), ("W-ST", "wStair"), ("STAIR", "stair")]),
        ("3F THIRD FLOOR (y=5.6m) — Violin -> Wardrobe -> Barber -> Laundry -> Shrine -> PLANK -> Pipes -> Exit", 5.5, 8.3, False,
         [("VIOLIN", "violin3"), ("WARD", "ward3"), ("BARBER", "barber3"), ("LAUNDRY", "laundry3"), ("SHRINE", "shrine3"),
          ("PLANK", "plank3"), ("PIPES", "pipe3"), ("EXIT RM", "exit3")]),
        ("4F ROOFTOP (y=8.4m) — East Annex water tanks, laundry poles & pigeon cage beside viaduct catwalk (s91/134)", 8.3, 12.0, False,
         [("7F CROWN", "crown4"), ("WATER TANKS", "roof4"), ("CATWALK", "catwalk4")]),
    ]
    for i, (title, y0, y1, show_mara, tags) in enumerate(specs):
        im = Image.open(RENDER / "plan" / f"f{i + 1:04d}.png").convert("RGB").resize((tw, th), Image.LANCZOS)
        m = load_meta(RENDER / "plan" / f"f{i + 1:04d}.json")
        td = ImageDraw.Draw(im)
        sx, sy = tw / m["w"], th / m["h"]
        if show_mara:
            mp = [(p[0] * sx - 3, p[1] * sy) for p in m["mara"]]
            for a, b in zip(mp[:-1], mp[1:]):
                arrow(td, a, b, CYAN, width=4, hl=10, hw=5)
        draw_contiguous(td, m["escape"], y0, y1, sx, sy, RED, width=4, hl=11, hw=5.5)
        A = {k: (v[0] * sx, v[1] * sy) for k, v in m["anchors"].items()}
        for txt, key in tags:
            if key in A:
                lx = max(36, min(tw - 42, A[key][0]))
                ly = max(16, min(th - 16, A[key][1]))
                pill(td, lx, ly, txt, F(10, bold=True), fg=INK, bg=(12, 18, 22), px=4, py=1, anchor="mm", outline=BORDER)
        r, c = divmod(i, cols)
        x, y = pad + c * (tw + gap), hdr_h + pad + r * (top_h + th + gap)
        d.rectangle([x, y, x + tw, y + top_h], fill=(15, 22, 27), outline=BORDER, width=1)
        d.text((x + 12, y + 10), title, fill=GOLD, font=F(12, bold=True))
        canvas.paste(im, (x, y + top_h))
        d.rectangle([x, y + top_h, x + tw, y + top_h + th], outline=BORDER, width=1)
    out = OUT / "hive-floors.jpg"
    canvas.save(out, quality=91)
    print(f"wrote {out} ({W}x{H})")


def make_views():
    cols, tw, th = 4, 474, 267
    gap, cap_h, pad, sec_h, hdr_h = 12, 38, 16, 34, 86
    W = pad * 2 + cols * tw + (cols - 1) * gap
    bh = sec_h + 3 * (th + cap_h) + 3 * gap
    H = hdr_h + pad + bh * 2 + pad * 2
    canvas = Image.new("RGB", (W, H), BG)
    d = ImageDraw.Draw(canvas)
    header(d, W, "THE HIVE  —  24 EMPTY-SET CAMERA VIEWS (H1–H12)",
           "Top 12: ACTIVE SCENE / BLACKOUT (H4-H5 s70 carpark, H6 s71 Mara passage, others blackout)  ·  Bottom 12: LIT / ALARM (H12 s92 re-lit)",
           h=hdr_h)
    for band, (label, start, col) in enumerate([
        ("ACTIVE / BLACKOUT ESCAPE  —  H1 to H12 (s70 carpark, s71 waking lightwell, s87-s91 blackout)", 0, CYAN),
        ("LIT / PRE-BLACKOUT ALARM  —  H1 to H12 (all electric bulbs ON; H12 shows s92 re-lit + sirens)", 12, AMBER),
    ]):
        by = hdr_h + pad + band * (bh + pad)
        d.rectangle([pad, by, W - pad, by + sec_h - 4], fill=(15, 22, 27), outline=col, width=1)
        d.text((pad + 12, by + 7), label, fill=col, font=F(15, bold=True))
        for k in range(12):
            idx = start + k
            im = Image.open(RENDER / "stills" / f"f{idx:04d}.png").convert("RGB").resize((tw, th), Image.LANCZOS)
            m = load_meta(RENDER / "stills" / f"f{idx:04d}.json")
            r, c = divmod(k, cols)
            x, y = pad + c * (tw + gap), by + sec_h + r * (th + cap_h + gap)
            canvas.paste(im, (x, y))
            d.rectangle([x, y, x + tw, y + th], outline=BORDER, width=1)
            _, _, bx1, _ = pill(d, x + 2, y + th + 6, m["cam"], F(11, bold=True), fg=(12, 15, 18), bg=col, px=5, py=1)
            d.text((bx1 + 8, y + th + 7), m["name"], fill=INK, font=F(11.5, bold=True))
            d.text((bx1 + 8, y + th + 22), m["mode"].upper(), fill=MUTED, font=F(10))
    out = OUT / "hive-views.jpg"
    canvas.save(out, quality=91)
    print(f"wrote {out} ({W}x{H})")


def make_blocking():
    cols, rows, tw, th = 3, 2, 608, 430
    gap, top_h, foot_h, pad, hdr_h = 16, 34, 48, 20, 86
    W, H = pad * 2 + cols * tw + 2 * gap, hdr_h + pad + rows * (top_h + th + foot_h + gap) + pad
    canvas = Image.new("RGB", (W, H), BG)
    d = ImageDraw.Draw(canvas)
    header(d, W, "THE HIVE  —  TOP-DOWN BLOCKING STAGES (6 PANELS, NORTH UP)",
           "Cyan = Mara s69-s71  ·  Red = Vera & Jack s85-s92 escape  ·  Dashed amber = 4 masked men pursuit",
           h=hdr_h)
    yranges = {1: (0.0, 2.7), 2: (2.7, 5.5), 3: (5.5, 8.3)}
    for i in range(6):
        im = Image.open(RENDER / "block" / f"f{i:04d}.png").convert("RGB").resize((tw, th), Image.LANCZOS)
        m = load_meta(RENDER / "block" / f"f{i:04d}.json")
        td = ImageDraw.Draw(im)
        sx, sy = tw / m["w"], th / m["h"]
        b = m["block"]
        if b["kind"] in ("s70", "s71") or i == 5:
            mp = [(p[0] * sx, p[1] * sy) for p in b["mara"]]
            for a, bp in zip(mp[:-1], mp[1:]):
                arrow(td, a, bp, CYAN, width=3, hl=9, hw=4.5)
        if b["kind"] == "escape":
            y0, y1 = yranges[b["floor"]]
            draw_contiguous(td, b["escape"], y0, y1, sx, sy, RED, width=4, hl=10, hw=5)
            if b["floor"] == 1:
                kp = [(p[0] * sx + 5, p[1] * sy) for p in b["masked"]]
                for a, bp in zip(kp[:-1], kp[1:]):
                    dashed(td, a, bp, AMBER, width=3, dash=7, gap=5)
        r, c = divmod(i, cols)
        x, y = pad + c * (tw + gap), hdr_h + pad + r * (top_h + th + foot_h + gap)
        d.rectangle([x, y, x + tw, y + top_h], fill=(15, 22, 27), outline=BORDER, width=1)
        d.text((x + 10, y + 8), b["title"], fill=GOLD, font=F(12.5, bold=True))
        canvas.paste(im, (x, y + top_h))
        d.rectangle([x, y + top_h, x + tw, y + top_h + th], outline=BORDER, width=1)
        d.rectangle([x, y + top_h + th, x + tw, y + top_h + th + foot_h], fill=PANEL, outline=BORDER, width=1)
        for k, ln in enumerate(wrap(d, b["note"], F(11), tw - 20)[:2]):
            d.text((x + 10, y + top_h + th + 8 + k * 16), ln, fill=INK, font=F(11))
    out = OUT / "hive-blocking.jpg"
    canvas.save(out, quality=91)
    print(f"wrote {out} ({W}x{H})")


def make_shots():
    cols, rows, tw, th = 2, 4, 916, 515
    gap, cap_h, pad, hdr_h = 16, 48, 20, 86
    W, H = pad * 2 + cols * tw + gap, hdr_h + pad + rows * (th + cap_h + gap) + pad
    canvas = Image.new("RGB", (W, H), BG)
    d = ImageDraw.Draw(canvas)
    header(d, W, "THE HIVE  —  STAGED 3D SIGHTLINE & CAST CHECKS (8 SHOTS)",
           "Faceless scale mannequins verifying s70 carpark ambush, s71 Mara's death on 1F, 1F radio shop switch, and s85-s91 escape",
           h=hdr_h)
    for i in range(8):
        im = Image.open(RENDER / "shots" / f"f{i:04d}.png").convert("RGB").resize((tw, th), Image.LANCZOS)
        m = load_meta(RENDER / "shots" / f"f{i:04d}.json")
        r, c = divmod(i, cols)
        x, y = pad + c * (tw + gap), hdr_h + pad + r * (th + cap_h + gap)
        canvas.paste(im, (x, y))
        d.rectangle([x, y, x + tw, y + th], outline=BORDER, width=1)
        d.rectangle([x, y + th, x + tw, y + th + cap_h], fill=PANEL, outline=BORDER, width=1)
        _, _, bx1, _ = pill(d, x + 10, y + th + 12, m["name"].upper(), F(11, bold=True), fg=(12, 15, 18), bg=AMBER, px=7, py=3)
        for k, ln in enumerate(wrap(d, m["title"], F(12, bold=True), tw - (bx1 - x) - 22)[:2]):
            d.text((bx1 + 10, y + th + 9 + k * 16), ln, fill=INK, font=F(12, bold=True))
    out = OUT / "hive-shots.jpg"
    canvas.save(out, quality=92)
    print(f"wrote {out} ({W}x{H})")


def make_over():
    pad, gap, hdr_h = 16, 16, 86
    tw1, th1 = 1600, 900
    tw2, th2 = (tw1 - gap) // 2, int(((tw1 - gap) // 2) * 9 / 16)
    W, H = tw1 + pad * 2, hdr_h + pad + th1 + 36 + gap + th2 + 36 + pad
    canvas = Image.new("RGB", (W, H), BG)
    d = ImageDraw.Draw(canvas)
    header(d, W, "THE HIVE  —  3D ELEVATED CUTAWAYS",
           "1. 1F Roof-Off + Full s70 Carpark (SW)  ·  2. Blackout Ladder & Train (SE catwalk)  ·  3. Re-lit Exterior (s92)",
           h=hdr_h)
    canvas.paste(Image.open(RENDER / "over" / "f0000.png").convert("RGB").resize((tw1, th1), Image.LANCZOS), (pad, hdr_h + pad))
    d.text((pad + 10, hdr_h + pad + th1 + 9), "1. 1F ROOF-OFF + CARPARK (SW) — Kaneko, 1F radio shop, Mara's death junction, back door, dumpster, angled grey sedan (20 m) & 8:52 sign.", fill=GOLD, font=F(14, bold=True))
    y2 = hdr_h + pad + th1 + 36 + gap
    for k, (cap, col) in enumerate([
        ("2. BLACKOUT EXIT (SE) — 3F plank -> pipe gallery -> iron ladder down into carpark under train.", CYAN),
        ("3. RE-LIT AFTERMATH (s92) — South facade on; windows amber again above service road & sirens.", AMBER),
    ]):
        im = Image.open(RENDER / "over" / f"f{k + 1:04d}.png").convert("RGB").resize((tw2, th2), Image.LANCZOS)
        x = pad + k * (tw2 + gap)
        canvas.paste(im, (x, y2))
        d.text((x + 10, y2 + th2 + 9), cap, fill=col, font=F(13, bold=True))
    out = OUT / "hive-over.jpg"
    canvas.save(out, quality=92)
    print(f"wrote {out} ({W}x{H})")


def make_audit():
    items = [
        ("public/film/img/sheets/hive-service-road-plan.jpg", "NOTE", "sheet: service-road-plan", "H4/H5", "Locks east service road/carpark: door, dumpster N, 10m halfway, 20m angled sedan, shooter, 8:52."),
        ("public/film/img/sheets/hive-passages-roof.jpg", "NOTE", "sheet: passages-roof", "H1/H3", "Locks narrow 1F passage, radio shop ('tiny ground floor business'), stairwell & 4F catwalk."),
        ("public/film/img/sheets/hive-section.jpg", "MINOR", "sheet: hive-section", "SEC", "Locks Tower/lightwell/viaduct; AI sheet duplicated radio shop (1F/5F) & put extra breaker on 2F."),
        ("public/film/img/s16/186-everybody-sees-him.jpg", "OK", "ship: s16/186-sees-him", "H1", "Locks 1F passage looking S: radio shop L (east), family dinner R (west), open sky above."),

        ("public/film/img/s16/249-the-chair.jpg", "OK", "ship: s16/249-the-chair", "H7", "Locks 1F curtained dentist's chair right off the 1F passage ('stairs by the dentist')."),
        ("public/film/img/s67/234-a-different-clock.jpg", "OK", "ship: s67/234-clock", "H4", "Locks carpark: 8:52 sign, closed garages L, sodium lamp & grey sedan nose WSW under pillars R."),
        ("public/film/img/s69/236-vera-would-love-this.jpg", "OK", "ship: s69/236-vera-love", "H1", "Reverse (looking N): family L (west), 1F radio shop + red sign R (east), stairs ahead — matches!"),
        ("public/film/img/s69/495-other-lives.jpg", "MINOR", "ship: s69/495-other-lives", "H1", "Places violin girl on 1F east (vs 3F after stair climb in s90); flagged in floor reconciliation."),

        ("public/film/img/s70/389-out-of-the-back-door.jpg", "OK", "ship: s70/389-back-door", "H4", "Locks Cam A: steel back door L, lit booth far N, grey sedan 20 m ahead beside viaduct pillars R."),
        ("public/film/img/s70/395-behind-the-dumpster.jpg", "OK", "ship: s70/395-dumpster", "H4", "Jack & Mara crouch on the DOOR (south) side of green dumpster L, angled sedan behind R."),
        ("public/film/img/s70/396-five-metres-three.jpg", "DRIFT", "ship: s70/396-five-metres", "H5", "Mara runs AWAY from door toward sedan (flagged by service-road-plan.jpg: needs Cam B reverse)."),
        ("public/film/img/s71/399-the-bolt.jpg", "MINOR", "ship: s71/399-the-bolt", "H6", "Back door changes from steel (389/397) to splintered wood w/ iron bolt (script says wood)."),

        ("public/film/img/s71/238-everyones-awake.jpg", "OK", "ship: s71/238-awake", "H6", "Locks Mara's death on 1F: east wall L, 1F radio shop + torch behind, Kaneko, father w/ bat R!"),
        ("public/film/img/s71/402-the-windows-wake.jpg", "OK", "ship: s71/402-windows", "H6/H10", "Looking straight up open rainy lightwell canyon from Mara's 1F spot (3F plank spans above!)."),
        ("public/film/img/s85/120-the-hive-is-watching.jpg", "DRIFT", "ship: s85/120-watching", "H1", "Exact same 1F passage & red sign as s71, but shows 3 half-masked men (vs 4 full balaclavas)."),
        ("public/film/img/thehiveescape/s85/85-02-single-file.jpg", "OK", "new: 85-02-single-file", "H1", "Locks all 4 full-balaclava men advancing down the narrow wet 1F central passage."),

        ("public/film/img/s86/122-through-the-back.jpg", "MINOR", "ship: s86/122-back", "H2", "Bends Kaneko's straight counter into an L-shape (vs kaneko.js); NE indigo noren & pot match."),
        ("public/film/img/hive_raid_takes/124-the-repairman-v1.jpg", "OK", "ship: s87/124-repairman", "H3", "Locks 1F radio shop: open door to wet 1F passage L, radios C, rusty main breaker switch R!"),
        ("public/film/img/s88/126-dark.jpg", "DRIFT", "ship: s88/126-dark", "H1", "Only 3 half-masked men AND right-wall fluorescent tube stays LIT during the blackout."),
        ("public/film/img/thehiveescape/s88/88-02-flashlights.jpg", "OK", "new: 88-02-flashlights", "H1", "True blackout: all 4 full-balaclava men sweep bright flashlights down the dark 1F passage."),

        ("public/film/img/s90/130-the-roof.jpg", "DRIFT", "ship: s90/130-the-roof", "H8", "Old woman's electric sumo TV & corridor fluorescent stay ON during blackout; wrong filename."),
        ("public/film/img/s90/378-the-barbers-shop.jpg", "DRIFT", "ship: s90/378-barber", "H9", "Overhead bulb & fluorescent stay ON during blackout; Jack leads ahead of Vera (same in 379)."),
        ("public/film/img/s90/381-the-plank.jpg", "MINOR", "ship: s90/381-the-plank", "H10", "Great rainy balcony plank, but Vera wears white sneakers (vs black shoes) & only 1 vest man."),
        ("public/film/img/s92/135-below-the-viaduct.jpg", "MINOR", "ship: s92/135-viaduct", "H12", "Re-lit Hive L matches; caged ladder on viaduct pillar R (both included; exits into carpark!)."),
    ]
    present = [it for it in items if (REPO / it[0]).exists()]
    counts = {k: sum(1 for it in present if it[1] == k) for k in ("OK", "MINOR", "DRIFT", "NOTE")}
    cols, tw, th = 4, 460, 258
    gap, cap_h, hdr_h = 12, 54, 96
    rows = (len(present) + cols - 1) // cols
    W, H = cols * tw + (cols + 1) * gap, hdr_h + rows * (th + cap_h) + (rows + 1) * gap
    canvas = Image.new("RGB", (W, H), BG)
    d = ImageDraw.Draw(canvas)
    header(d, W, "THE HIVE  —  STILL CONTINUITY AUDIT (24 STILLS / SHEETS)",
           f"s16, s67–s71 (Mara/carpark) + s85–s92 / thehiveescape/ checked against unified 3D model  ·  {counts['OK']} OK  ·  {counts['MINOR']} MINOR  ·  {counts['DRIFT']} DRIFT  ·  {counts['NOTE']} NOTE",
           h=hdr_h)
    vc_map = {"OK": GREEN, "MINOR": AMBER, "DRIFT": RED, "NOTE": BLUE}
    for i, (rel, verdict, label, ref, note) in enumerate(present):
        r, c = divmod(i, cols)
        x, y = gap + c * (tw + gap), hdr_h + gap + r * (th + cap_h + gap)
        canvas.paste(fit_cover(Image.open(REPO / rel).convert("RGB"), tw, th), (x, y))
        vc = vc_map[verdict]
        d.rectangle([x, y, x + tw, y + th], outline=vc, width=2)
        d.rectangle([x, y + th, x + tw, y + th + cap_h], fill=PANEL, outline=BORDER, width=1)
        pill(d, x + 6, y + th + 6, verdict, F(10, bold=True), fg=(12, 15, 18), bg=vc, px=5, py=1)
        d.text((x + 62, y + th + 6), label, fill=INK, font=F(11.5, bold=True))
        pill(d, x + tw - 6, y + th + 13, ref, F(10, bold=True), fg=CYAN, bg=(16, 26, 30), px=5, py=1, anchor="rm")
        for k, ln in enumerate(wrap(d, note, F(10.5), tw - 14)[:2]):
            d.text((x + 7, y + th + 24 + k * 13), ln, fill=MUTED, font=F(10.5))
    out = OUT / "hive-audit.jpg"
    canvas.save(out, quality=90)
    print(f"wrote {out} ({W}x{H}) counts={counts}")


def copy_hd():
    hd = RENDER / "hd"
    if not hd.exists():
        return
    mapping = {
        0: "hive-H1-passage-1f-blackout.jpg",
        13: "hive-H2-kaneko-alarm.jpg",
        14: "hive-H3-radio-shop-1f-alarm.jpg",
        3: "hive-H4-carpark-cam-a.jpg",
        4: "hive-H5-carpark-cam-b.jpg",
        5: "hive-H6-mara-dies-1f.jpg",
        6: "hive-H7-stairwell-blackout.jpg",
        8: "hive-H9-barber-laundry.jpg",
        9: "hive-H10-plank-over-mara.jpg",
        11: "hive-H12-ladder-carpark-blackout.jpg",
        23: "hive-H12-ladder-carpark-relit.jpg",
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
    make_floors()
    make_views()
    make_blocking()
    make_shots()
    make_over()
    make_audit()
    copy_hd()
