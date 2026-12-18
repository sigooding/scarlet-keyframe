#!/usr/bin/env python3
"""Universal production-sheet assembler for the 9 new Nobody's Witness grey-box sets.
Usage: python3 suite-sheets.py <set_id> <frames_dir> <out_dir>
Generates:
  - Flagship (ishida, bridge-car, yakitori): plan, over, views, shots, blocking, audit (6 sheets)
  - Companion (mara, ueno, rooftop, service, noodle-arch, breakfast): plan, over, views, audit (4 sheets)
"""
import json, math, os, sys
from PIL import Image, ImageDraw, ImageFont, ImageOps

REPO = os.path.abspath(os.path.join(os.path.dirname(__file__), '..', '..', '..'))
IMG_ROOT = os.path.join(REPO, 'public', 'film', 'img')

BG = (14, 19, 24)
HDR = (19, 26, 33)
CARD = (22, 30, 38)
GOLD = (242, 190, 104)
CYAN = (128, 208, 236)
CREAM = (232, 226, 214)
MUTED = (150, 166, 178)
RED = (235, 86, 78)
GREEN = (98, 216, 148)

def font(size, bold=False):
    paths = [
        '/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf' if bold else '/usr/share/fonts/truetype/dejavu/DejaVuSans.ttf',
        '/usr/share/fonts/truetype/liberation/LiberationSans-Bold.ttf' if bold else '/usr/share/fonts/truetype/liberation/LiberationSans-Regular.ttf',
    ]
    for p in paths:
        if os.path.exists(p):
            return ImageFont.truetype(p, size)
    return ImageFont.load_default()

F_TITLE = font(26, True); F_SUB = font(13); F_CAP = font(14, True); F_SM = font(11, True); F_XS = font(10)

def pill(d, x, y, text, fill=(14, 20, 26, 220), fg=GOLD, bd=GOLD, f=F_XS, anchor='mm', bounds=None):
    bb = d.textbbox((0, 0), text, font=f)
    tw, th = bb[2] - bb[0], bb[3] - bb[1]
    pw, ph = tw + 12, th + 8
    cx, cy = x, y
    if anchor == 'lm': cx += pw / 2
    elif anchor == 'rm': cx -= pw / 2
    if bounds:
        bx0, by0, bx1, by1 = bounds
        if cx < bx0 + 4 or cx > bx1 - 4 or cy < by0 + 4 or cy > by1 - 4:
            return
        cx = max(bx0 + pw / 2 + 3, min(bx1 - pw / 2 - 3, cx))
        cy = max(by0 + ph / 2 + 3, min(by1 - ph / 2 - 3, cy))
    d.rounded_rectangle([cx - pw / 2, cy - ph / 2, cx + pw / 2, cy + ph / 2], radius=4, fill=fill, outline=bd, width=1)
    d.text((cx, cy), text, font=f, fill=fg, anchor='mm')

def header(im, title, sub, tag):
    d = ImageDraw.Draw(im)
    w = im.width
    d.rectangle([0, 0, w, 72], fill=HDR)
    d.line([(0, 72), (w, 72)], fill=GOLD, width=2)
    d.text((24, 14), title, font=F_TITLE, fill=GOLD)
    d.text((24, 46), sub, font=F_SUB, fill=MUTED)
    pill(d, w - 24, 36, tag, fill=(32, 42, 52), fg=CYAN, bd=CYAN, f=F_SM, anchor='rm')

def compass(d, cx, cy, r=24):
    d.ellipse([cx - r, cy - r, cx + r, cy + r], fill=(14, 20, 26), outline=GOLD, width=2)
    d.polygon([(cx, cy - r + 4), (cx - 6, cy + 4), (cx, cy), (cx + 6, cy + 4)], fill=GOLD)
    d.text((cx, cy + 12), 'N', font=F_SM, fill=CREAM, anchor='mm')

def load_frame(src, key, idx):
    p = os.path.join(src, f'{key}_{idx:02d}.png')
    m = os.path.join(src, f'{key}_{idx:02d}.json')
    im = Image.open(p).convert('RGB')
    meta = json.load(open(m)) if os.path.exists(m) else {}
    return im, meta

def fit(im, w, h):
    return ImageOps.fit(im, (w, h), method=Image.Resampling.LANCZOS)

SPECS = {
    'ishida': {
        'flagship': True, 'title': "ISHIDA'S DETECTIVES' ROOM (KANDA POLICE 3F)",
        'sub': 'Scenes 7, 80, 96  |  11.40 x 10.60 m, H = 2.95 m  |  True North (-z)  |  Mounted atop s6 (2F) & s5 (1F)',
        'notes': [
            'LOCKED ORIENTATION: True N = -z (back wall w/ clock).',
            'Hero desk: warm wood-top steel desk, aisle-right (x=+1.72).',
            'Props: glowing green-dial vintage radio, toggleable open',
            'bottom drawer w/ bagged brown handbag (s7/64), s96 box.',
            'Back wall: twin square columns, half-wall, frosted office',
            'window, single door, round white clock (1 min fast).',
            'West: double cream corridor doors. East: rain windows.',
            'CONTINUITY NOTE: s7/63 centers Ishida desk between wing',
            'desks; s80/94 & s96/143 open the center aisle & place it',
            'aisle-right. Locked to s80/94 & s96/143 for aisle walk.',
        ],
        'audit': [
            ('stills', 0, 's7/63-the-detectives-room.jpg', 'D1 Long Room vs s7/63'),
            ('stills', 2, 's80/94-the-long-room.jpg', 'D3 Jack Walks Aisle vs s80/94'),
            ('stills', 3, 's80/95-ishida-doesnt-look-up.jpg', 'D4 Desk Confront vs s80/95'),
            ('stills', 7, 's96/143-the-box.jpg', 'D8 Packing the Box vs s96/143'),
        ],
    },
    'bridge-car': {
        'flagship': True, 'title': "ISHIDA'S CAR - UNDER THE EXPRESSWAY (SCENE 61)",
        'sub': 'nw_s61 / jack_ishida_new/  |  1990s RHD Bottle-Green Saloon  |  True North (-z)  |  180-deg Windscreen Lock',
        'notes': [
            'LOCKED RHD SEATING (facing NORTH -z):',
            '  * ISHIDA = driver, RIGHT (+x), wheel + green gauges.',
            '  * JACK = passenger, LEFT (-x), bare dash.',
            '  * Seen from front windscreen: Ishida L, Jack R!',
            '  * Rear velour bench seats ALWAYS EMPTY.',
            'Plain rear-view mirror (NOTHING hanging from it).',
            'Headlights OFF, wipers parked, idling at LEFT kerb.',
            'Left (-x): guardrail, T-cap pillars, amber sodium lamps.',
            'Rainwater run-off pours from deck spout onto car roof.',
            '180-DEG RULE: ALL 11 cameras stay on windscreen side.',
        ],
        'audit': [
            ('stills', 0, 'jack_ishida_new/61-01-under-the-expressway.jpg', 'C1 EXT Front 3/4 vs 61-01'),
            ('stills', 1, 'jack_ishida_new/61-02-neither-looks.jpg', 'C2 Front Two-Shot vs 61-02'),
            ('stills', 6, 'jack_ishida_new/style-sheets/car-seating-plan.jpg', 'C7 Two-Shot Lock vs Seating Plan'),
            ('over', 0, 'jack_ishida_new/style-sheets/car-ishidas-saloon.jpg', 'EXT 3/4 vs Saloon Style Sheet'),
        ],
    },
    'yakitori': {
        'flagship': True, 'title': 'YAKITORI STALL UNDER THE TRACKS (SCENE 23)',
        'sub': 'nw_s23 "You never call"  |  Meal w/ Jack & Ishida  |  True North (-z)  |  Yamanote/Chuo Gado-Shita Bay',
        'notes': [
            'LOCKED STAGING (facing NORTH -z along arcade):',
            '  * LEFT (-x): open timber stall, vinyl wind-curtain,',
            '    8 glowing red round paper chochin lanterns, menus.',
            '  * HERO TABLE: bright red folding X-leg table.',
            '  * ISHIDA = LEFT (-x, stall side), beer mug + skewer.',
            '  * JACK = RIGHT (+x, street side), dark overcoat.',
            '  * Center: stainless charcoal shichirin grill + smoke,',
            '    tall brown sake bottle, 2 white skewer plates.',
            '  * OVERHEAD: Chuo Line viaduct w/ orange-striped train.',
            '  * RIGHT (+x): wet rain-slicked street, vending machine.',
        ],
        'audit': [
            ('stills', 0, 's23/197-you-never-call.jpg', 'Y1 Two-Shot vs s23/197'),
            ('stills', 1, 's23/198-the-lanterns-sway.jpg', 'Y2 Chuo Train Passes vs s23/198'),
            ('stills', 2, 's23/350-the-skewer-turns.jpg', 'Y3 Skewer Grill CU vs s23/350'),
            ('stills', 3, 's23/442-he-puts-down-his-chopsticks.jpg', 'Y4 Jack OTS vs s23/442'),
        ],
    },
    'mara': {
        'flagship': False, 'title': "MARA'S APARTMENT (SCENE 14)",
        'sub': 'nw_s14 "Someone who meant to come back"  |  3.40 x 3.80 m Tatami Studio  |  True North (-z)',
        'notes': ['Tatami studio: NE & E walls plastered with Mara sketches.', 'NW shelving, microwave & white mini-fridge (cake inside).', 'Low white futon + open dark suitcase; E art desk.', 'West entry door where Vera stands watching Jack (s14/182).'],
        'audit': [
            ('stills', 0, 's14/182-someone-who-meant-to-come-back.jpg', 'M1 Master Entry vs s14/182'),
            ('stills', 1, 's14/361-the-wall-of-drawings.jpg', 'M2 Wall of Drawings vs s14/361'),
            ('stills', 2, 's14/423-the-fridge.jpg', 'M3 Open Fridge vs s14/423'),
        ],
    },
    'ueno': {
        'flagship': False, 'title': 'KATO RENTAL LOCKERS, UENO & ARCHES (SCENES 63 / 63A)',
        'sub': 'nw_s63 & nw_s63a  |  Barrel-Vaulted Brick Tunnel (Locker #114) & Wet Railway-Arch Street',
        'notes': ['INT: twin banks of green-grey steel lockers; #114 open.', 'Back wall: "MONTHLY. YEARLY. NO QUESTIONS." + attendant.', 'EXT: wet rainy brick arches, shuttered bays, warm shop.', 'Toggleable waiting black sedan facing north (s63a/293).'],
        'audit': [
            ('stills', 0, 's63/63-00-the-locker-room.jpg', 'U1 Quiet Vault vs 63-00'),
            ('stills', 1, 's63/230-no-questions.jpg', 'U2 Locker #114 Open vs 63/230'),
            ('stills', 5, 's63a/293-the-sedan-waits.jpg', 'U6 Waiting Sedan vs 63a/293'),
        ],
    },
    'rooftop': {
        'flagship': False, 'title': "ROOFTOP OF JACK'S BUILDING (SCENE 98)",
        'sub': 'nw_s98 "The rain has stopped"  |  7.20 x 5.70 m  |  Mounted directly atop office.js (2F)',
        'notes': ['Flat damp concrete roof + galvanised perimeter railing.', 'Stair penthouse w/ open steel door (Vera emerges).', 'Elevated stainless water tank + twin drying racks.', 'North railing faces E-W Chuo viaduct & passing train.'],
        'audit': [
            ('stills', 0, 's98/153-the-rain-has-stopped.jpg', 'RT1 Vera Emerges vs s98/153'),
            ('stills', 1, 's98/154-this-is-yours.jpg', 'RT2 Red Bird Clip vs s98/154'),
            ('stills', 2, 's98/527-they-watch-it-pass.jpg', 'RT3 Watch Train Pass vs s98/527'),
        ],
    },
    'service': {
        'flagship': False, 'title': "MARA'S MEMORIAL SERVICE ROOM & LANE (SCENE 97A)",
        'sub': 's97a / service_new/  |  4.60 x 4.40 m Tatami Back Room + Rain Lane  |  Locked to continuity.md',
        'notes': ['7 locked cast: Vera, mother, Jack (only black tie) LEFT;', '3 Hive neighbours RIGHT; Kaneko kneels at foot (host).', 'Altar: chrysanthemums, incense, Mara photo, tea, drawings.', 'Right genkan umbrella stand: lone pale-blue umbrella.'],
        'audit': [
            ('views', 0, 'service_new/style-sheets/loc-service-room.jpg', 'SV1 Empty Room vs Style Sheet'),
            ('stills', 5, 'service_new/style-sheets/loc-lane-and-door.jpg', 'SV6 Rain Lane vs Style Sheet'),
            ('stills', 0, 'service_new/style-sheets/loc-service-room.jpg', 'SV1 7 Seated vs Room Shell'),
        ],
    },
    'noodle-arch': {
        'flagship': False, 'title': 'ALL-NIGHT NOODLE COUNTER UNDER TRACKS (SCENE 22)',
        'sub': 'nw_s22 "Somewhere like this"  |  4.80 x 6.80 m Brick Arch  |  Pale-Green Tile & L-Counter',
        'notes': ['Dark-brick barrel vault w/ pale-green subway tile dado.', 'Warm amber bulkhead lamps + suspended fluorescents.', 'L-shaped pale-laminate counter, radio, ticket machine.', 'Vera (L) & Jack (R) across corner; cook & rear clock.'],
        'audit': [
            ('stills', 0, 's22/195-somewhere-like-this.jpg', 'A1 Corner Two-Shot vs s22/195'),
        ],
    },
    'breakfast': {
        'flagship': False, 'title': 'TINY BREAKFAST COUNTER NEAR STATION (SCENE 25A)',
        'sub': 'nw_s25a  |  3.20 x 5.20 m Retro Showa Kissaten  |  Wood Wainscoting & Siphon Coffee',
        'notes': ['Narrow counter w/ frosted rain-streaked sliding door.', 'Polished wood counter right + 5 round stools.', 'Glowing glass siphon coffee maker + high-shelf CRT TV.', 'Jack serves thick-cut toast & egg to seated Vera.'],
        'audit': [
            ('stills', 0, 's25a/287-breakfast.jpg', 'BF1 Breakfast Served vs s25a/287'),
        ],
    },
}

def build(sid, src, out):
    sp = SPECS[sid]
    os.makedirs(out, exist_ok=True)
    info = json.load(open(os.path.join(src, 'info.json')))
    tag = f"{info['meshes']} MESHES  |  {info['cams']} CAMS  |  {info['blocks']} BLOCKS"

    # 1. PLAN SHEET (2200 x 1240)
    plan_raw, pmeta = load_frame(src, 'plan', 0)
    sh = Image.new('RGB', (2200, 1240), BG)
    header(sh, sp['title'], sp['sub'], tag)
    px, py, pw, ph = 24, 92, 1620, 1120
    pf = fit(plan_raw, pw, ph)
    sh.paste(pf, (px, py))
    d = ImageDraw.Draw(sh)
    d.rectangle([px, py, px + pw, py + ph], outline=GOLD, width=2)
    # Map projection coords from source frame to fitted tile
    rw, rh = plan_raw.size
    sc = max(pw / rw, ph / rh)
    ox, oy = (rw * sc - pw) / 2, (rh * sc - ph) / 2
    mp = lambda pt: (px + pt[0] * sc - ox, py + pt[1] * sc - oy)
    bounds = (px, py, px + pw, py + ph)
    for c in pmeta.get('cams', []):
        p0, p1 = mp(c['p']), mp(c['t'])
        if px <= p0[0] <= px + pw and py <= p0[1] <= py + ph:
            ang = math.atan2(p1[1] - p0[1], p1[0] - p0[0])
            for da in (-0.34, 0.34):
                d.line([p0, (p0[0] + math.cos(ang + da) * 72, p0[1] + math.sin(ang + da) * 72)], fill=CYAN, width=2)
            d.ellipse([p0[0] - 5, p0[1] - 5, p0[0] + 5, p0[1] + 5], fill=CYAN)
            pill(d, p0[0], p0[1] - 16, c['id'], fill=(14, 24, 32), fg=CYAN, bd=CYAN, f=F_SM, bounds=bounds)
    for txt, lx, ly in pmeta.get('labels', []):
        tx, ty = mp((lx, ly))
        pill(d, tx, ty, txt, fill=(14, 20, 26), fg=GOLD, bd=(190, 150, 82), f=F_SM, bounds=bounds)
    if 's0' in pmeta and 's4' in pmeta:
        a, b = mp(pmeta['s0']), mp(pmeta['s4'])
        d.line([a, b], fill=CREAM, width=4)
        d.line([(a[0], a[1] - 7), (a[0], a[1] + 7)], fill=CREAM, width=3)
        d.line([(b[0], b[1] - 7), (b[0], b[1] + 7)], fill=CREAM, width=3)
        pill(d, (a[0] + b[0]) / 2, a[1] - 18, f"0 --- {pmeta.get('scaleM', 4)} m", fill=(14, 20, 26), fg=CREAM, bd=CREAM, f=F_SM, bounds=bounds)
    compass(d, px + pw - 48, py + 48, 28)
    # Right sidebar notes
    sx = px + pw + 24
    d.rectangle([sx, py, 2176, py + ph], fill=CARD, outline=(56, 72, 86), width=1)
    d.text((sx + 20, py + 20), 'ARCHITECTURAL & CONTINUITY NOTES', font=F_CAP, fill=GOLD)
    d.line([(sx + 20, py + 44), (2156, py + 44)], fill=GOLD, width=1)
    yy = py + 62
    for ln in sp['notes']:
        d.text((sx + 20, yy), ln, font=F_SUB, fill=CREAM)
        yy += 24
    d.text((sx + 20, yy + 26), 'CAMERA ROSTER', font=F_CAP, fill=CYAN)
    d.line([(sx + 20, yy + 50), (2156, yy + 50)], fill=CYAN, width=1)
    cy = yy + 66
    for i in range(info['cams']):
        _, cm = load_frame(src, 'stills', i)
        d.text((sx + 20, cy), f"{cm.get('id', i)}  ({cm.get('mm', 28)}mm)  {cm.get('name', '')}"[:48], font=F_SUB, fill=CREAM)
        cy += 24
    d.text((sx + 20, py + ph - 40), f"Viewer: {sid}-view.html  |  Nobody's Witness Grey-Box", font=F_XS, fill=MUTED)
    sh.save(os.path.join(out, f'{sid}-plan.jpg'), quality=90)

    # 2. OVERVIEWS SHEET
    n_ov = len([x for x in os.listdir(src) if x.startswith('over_') and x.endswith('.png')])
    cols, rows = (2, 2) if n_ov >= 4 else (2, 1)
    tw, th = 1040, 585
    sh = Image.new('RGB', (cols * tw + (cols + 1) * 24, rows * (th + 34) + 116), BG)
    header(sh, f"{sp['title']} - OVERVIEWS", sp['sub'], f'{n_ov} ANGLES')
    d = ImageDraw.Draw(sh)
    for i in range(n_ov):
        im, m = load_frame(src, 'over', i)
        r, c = divmod(i, cols)
        x, y = 24 + c * (tw + 24), 94 + r * (th + 34)
        sh.paste(fit(im, tw, th), (x, y))
        d.rectangle([x, y, x + tw, y + th], outline=(68, 86, 100), width=1)
        d.text((x + 6, y + th + 7), m.get('cap', f'Overview {i + 1}'), font=F_CAP, fill=CREAM)
    sh.save(os.path.join(out, f'{sid}-over.jpg'), quality=88)

    # 3. VIEWS / SHOTS GRIDS
    def grid_sheet(key, label, fname):
        n = info['cams']
        cols = 5 if n >= 9 else 4 if n >= 6 else 2
        rows = math.ceil(n / cols)
        tw, th = (420, 236) if cols == 5 else (520, 292) if cols == 4 else (960, 540)
        sh = Image.new('RGB', (cols * tw + (cols + 1) * 20, rows * (th + 32) + 110), BG)
        header(sh, f"{sp['title']} - {label}", sp['sub'], f'{n} CAMERAS')
        d = ImageDraw.Draw(sh)
        for i in range(n):
            im, m = load_frame(src, key, i)
            r, c = divmod(i, cols)
            x, y = 20 + c * (tw + 20), 92 + r * (th + 32)
            sh.paste(fit(im, tw, th), (x, y))
            d.rectangle([x, y, x + tw, y + th], outline=(68, 86, 100), width=1)
            d.text((x + 4, y + th + 6), f"{m.get('id', i)} | {m.get('mm', 28)}mm | {m.get('name', '')}"[:46], font=F_SM, fill=CREAM)
        sh.save(os.path.join(out, fname), quality=88)

    if sp['flagship']:
        grid_sheet('views', 'EMPTY SHELL CAMERA VIEWS', f'{sid}-views.jpg')
        grid_sheet('stills', 'DRESSED & BLOCKED SHOTS', f'{sid}-shots.jpg')
    else:
        grid_sheet('stills', 'CAMERA VIEWS & STILLS', f'{sid}-views.jpg')

    # 4. BLOCKING SHEET (flagship only)
    if sp['flagship']:
        nb = info['blocks']
        cols = 3 if nb >= 5 else 2
        rows = math.ceil(nb / cols)
        tw, th = (680, 400) if cols == 3 else (980, 550)
        sh = Image.new('RGB', (cols * tw + (cols + 1) * 24, rows * (th + 36) + 116), BG)
        header(sh, f"{sp['title']} - BLOCKING STAGES", sp['sub'], f'{nb} STAGES')
        d = ImageDraw.Draw(sh)
        for i in range(nb):
            im, m = load_frame(src, 'block', i)
            r, c = divmod(i, cols)
            x, y = 24 + c * (tw + 24), 94 + r * (th + 36)
            sh.paste(fit(im, tw, th), (x, y))
            d.rectangle([x, y, x + tw, y + th], outline=(68, 86, 100), width=1)
            rw, rh = im.size; sc = max(tw / rw, th / rh); ox, oy = (rw * sc - tw) / 2, (rh * sc - th) / 2
            for ch in m.get('chars', []):
                cx, cy = x + ch['p'][0] * sc - ox, y + ch['p'][1] * sc - oy
                pill(d, cx, cy, ch['tag'], fill=(14, 20, 26), fg=GOLD, bd=GOLD, f=F_SM, bounds=(x, y, x + tw, y + th))
            d.text((x + 4, y + th + 7), m.get('name', f'Stage {i}'), font=F_CAP, fill=CREAM)
        sh.save(os.path.join(out, f'{sid}-blocking.jpg'), quality=88)

    # 5. AUDIT SHEET (side-by-side 3D grey-box vs canonical film still!)
    pairs = [(k, idx, os.path.join(IMG_ROOT, rp), cap) for (k, idx, rp, cap) in sp['audit'] if os.path.exists(os.path.join(IMG_ROOT, rp))]
    if pairs:
        tw, th = 860, 484
        sh = Image.new('RGB', (tw * 2 + 72, len(pairs) * (th + 38) + 112), BG)
        header(sh, f"{sp['title']} - CANONICAL STILL AUDIT", sp['sub'], f'{len(pairs)} PAIRS')
        d = ImageDraw.Draw(sh)
        for i, (k, idx, rp, cap) in enumerate(pairs):
            gb_im, _ = load_frame(src, k, idx)
            ref_im = Image.open(rp).convert('RGB')
            y = 92 + i * (th + 38)
            sh.paste(fit(gb_im, tw, th), (24, y))
            sh.paste(fit(ref_im, tw, th), (48 + tw, y))
            d.rectangle([24, y, 24 + tw, y + th], outline=CYAN, width=2)
            d.rectangle([48 + tw, y, 48 + tw * 2, y + th], outline=GOLD, width=2)
            d.text((28, y + th + 8), f'3D GREY-BOX: {cap}', font=F_CAP, fill=CYAN)
            d.text((52 + tw, y + th + 8), f'CANON STILL: {os.path.relpath(rp, IMG_ROOT)}', font=F_CAP, fill=GOLD)
        sh.save(os.path.join(out, f'{sid}-audit.jpg'), quality=88)
    print(f'ok {sid}: sheets built in {out}')

if __name__ == '__main__':
    build(sys.argv[1], sys.argv[2], sys.argv[3])
