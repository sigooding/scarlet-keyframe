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
AMBER = (255, 168, 86)
CYAN = (128, 208, 236)
CREAM = (232, 226, 214)
MUTED = (150, 166, 178)
RED = (235, 86, 78)
GREEN = (98, 216, 148)
BORDER = (56, 72, 86)
COL_MAP = {'gold': GOLD, 'amber': AMBER, 'cyan': CYAN, 'red': RED, 'green': GREEN, 'cream': CREAM}
KIND_COL = {'main': CYAN, 'ext': AMBER, 'alt': GREEN}

def font(size, bold=False):
    paths = [
        '/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf' if bold else '/usr/share/fonts/truetype/dejavu/DejaVuSans.ttf',
        '/usr/share/fonts/truetype/liberation/LiberationSans-Bold.ttf' if bold else '/usr/share/fonts/truetype/liberation/LiberationSans-Regular.ttf',
    ]
    for p in paths:
        if os.path.exists(p):
            return ImageFont.truetype(p, size)
    return ImageFont.load_default()

F_TITLE = font(26, True); F_SUB = font(13); F_CAP = font(14, True); F_SM = font(11, True); F_XS = font(10); F_XSB = font(10, True)

def fit_text(d, txt, f, max_w):
    if d.textlength(txt, font=f) <= max_w:
        return txt
    while len(txt) > 3 and d.textlength(txt + '...', font=f) > max_w:
        txt = txt[:-1]
    return txt.rstrip() + '...'

def wrap_lines(d, text, f, max_w):
    out = []
    for raw in text:
        words = raw.split(' ')
        cur = ''
        for w in words:
            cand = (cur + ' ' + w).strip() if cur else w
            if d.textlength(cand, font=f) <= max_w or not cur:
                cur = cand
            else:
                out.append(cur)
                cur = '  ' + w if raw.startswith('  ') else w
        if cur:
            out.append(cur)
    return out

def _overlap_area(a, b):
    ix = max(0, min(a[2], b[2]) - max(a[0], b[0]))
    iy = max(0, min(a[3], b[3]) - max(a[1], b[1]))
    return ix * iy

def pill(d, x, y, text, fill=(14, 20, 26), fg=GOLD, bd=GOLD, f=F_XS, anchor='mm', bounds=None, pad_x=6, pad_y=4, placed=None):
    bb = d.textbbox((0, 0), text, font=f)
    tw, th = bb[2] - bb[0], bb[3] - bb[1]
    pw, ph = tw + pad_x * 2, th + pad_y * 2
    cx, cy = x, y
    if anchor == 'lm': cx += pw / 2
    elif anchor == 'rm': cx -= pw / 2
    if bounds:
        bx0, by0, bx1, by1 = bounds
        if cx < bx0 - 40 or cx > bx1 + 40 or cy < by0 - 40 or cy > by1 + 40:
            return None
        clamp = lambda ux, uy: (max(bx0 + pw / 2 + 4, min(bx1 - pw / 2 - 4, ux)),
                                max(by0 + ph / 2 + 4, min(by1 - ph / 2 - 4, uy)))
        cx, cy = clamp(cx, cy)
    else:
        clamp = lambda ux, uy: (ux, uy)
    if placed is not None:
        best_c, best_ov = (cx, cy), 1e18
        for dx, dy in [(0, 0), (0, -16), (0, 16), (26, 0), (-26, 0), (26, -16), (-26, -16),
                       (26, 16), (-26, 16), (0, -30), (0, 30), (48, 0), (-48, 0), (48, -22), (-48, 22)]:
            tx, ty = clamp(cx + dx, cy + dy)
            box = (tx - pw / 2 - 2, ty - ph / 2 - 2, tx + pw / 2 + 2, ty + ph / 2 + 2)
            ov = sum(_overlap_area(box, p) for p in placed)
            if ov == 0:
                best_c = (tx, ty)
                break
            if ov < best_ov:
                best_ov, best_c = ov, (tx, ty)
        cx, cy = best_c
    rect = (cx - pw / 2, cy - ph / 2, cx + pw / 2, cy + ph / 2)
    d.rounded_rectangle(rect, radius=4, fill=fill, outline=bd, width=1)
    d.text((cx, cy), text, font=f, fill=fg, anchor='mm')
    if placed is not None:
        placed.append((rect[0] - 2, rect[1] - 2, rect[2] + 2, rect[3] + 2))
    return rect

def draw_arrow(d, a, b, col=CYAN, width=3, dash=False, head=9):
    ax, ay = a; bx, by = b
    dx, dy = bx - ax, by - ay
    L = math.hypot(dx, dy)
    if L < 4:
        return
    ux, uy = dx / L, dy / L
    if dash:
        t = 0.0
        while t < L - head * 0.6:
            t2 = min(L - head * 0.6, t + 8)
            d.line([(ax + ux * t, ay + uy * t), (ax + ux * t2, ay + uy * t2)], fill=col, width=width)
            t += 14
    else:
        d.line([(ax, ay), (bx - ux * head * 0.5, by - uy * head * 0.5)], fill=col, width=width)
    px, py = -uy, ux
    d.polygon([(bx, by), (bx - ux * head + px * head * 0.48, by - uy * head + py * head * 0.48),
               (bx - ux * head - px * head * 0.48, by - uy * head - py * head * 0.48)], fill=col)

def draw_dim(d, a, b, txt, side='B', off=22, bounds=None, placed=None):
    ax, ay = a; bx, by = b
    dx, dy = {'L': (-off, 0), 'R': (off, 0), 'T': (0, -off), 'B': (0, off)}.get(side, (0, off))
    p1, p2 = (ax + dx, ay + dy), (bx + dx, by + dy)
    if bounds:
        bx0, by0, bx1, by1 = bounds
        p1 = (max(bx0 + 14, min(bx1 - 14, p1[0])), max(by0 + 14, min(by1 - 14, p1[1])))
        p2 = (max(bx0 + 14, min(bx1 - 14, p2[0])), max(by0 + 14, min(by1 - 14, p2[1])))
    col = (146, 172, 188)
    d.line([(ax, ay), p1], fill=(82, 102, 114), width=1)
    d.line([(bx, by), p2], fill=(82, 102, 114), width=1)
    d.line([p1, p2], fill=col, width=1)
    for px_, py_ in (p1, p2):
        d.line([(px_ - 4, py_ - 4), (px_ + 4, py_ + 4)], fill=CREAM, width=2)
    mx, my = (p1[0] + p2[0]) / 2, (p1[1] + p2[1]) / 2
    pill(d, mx, my, txt, fill=(14, 20, 26), fg=CREAM, bd=(96, 122, 138), f=F_XS, bounds=bounds, pad_x=5, pad_y=3, placed=placed)

def header(im, title, sub, tag):
    d = ImageDraw.Draw(im)
    w = im.width
    d.rectangle([0, 0, w, 72], fill=HDR)
    d.line([(0, 72), (w, 72)], fill=GOLD, width=2)
    d.text((24, 14), title, font=F_TITLE, fill=GOLD)
    d.text((24, 46), sub, font=F_SUB, fill=MUTED)
    pill(d, w - 24, 36, tag, fill=(32, 42, 52), fg=CYAN, bd=CYAN, f=F_SM, anchor='rm')

def compass(d, cx, cy, r=24):
    d.ellipse([cx - r, cy - r, cx + r, cy + r], fill=(12, 18, 24), outline=GOLD, width=2)
    d.polygon([(cx, cy - r + 4), (cx - 6, cy + 4), (cx, cy)], fill=(235, 78, 78))
    d.polygon([(cx, cy - r + 4), (cx + 6, cy + 4), (cx, cy)], fill=(180, 52, 52))
    d.polygon([(cx, cy + r - 4), (cx - 5, cy + 1), (cx + 5, cy + 1)], fill=(146, 162, 174))
    d.text((cx, cy - r - 10), 'N', font=F_SM, fill=GOLD, anchor='mm')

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
            '180-DEG RULE: ALL 10 cameras stay on windscreen side.',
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
    'pachinko': {
        'flagship': False, 'title': 'PACHINKO PARLOUR & AC-UNIT BACK ALLEY (SCENE 63A)',
        'sub': 'nw_s63a "Not another day"  |  8.4 m Vault + 8.4 m Alley  |  Ueno Arch -> Fire Door -> Cross-Street',
        'notes': ['Passes E-W straight through Yamanote arch north of ueno.js.', 'Twin banks of 11 glowing machines, toppers, stools & buckets.', 'West grey steel fire door w/ green EXIT sign -> AC alley.', 'Dripping AC condensers frame 2 shrugging men + black sedan.'],
        'audit': [
            ('stills', 4, 's63a/293-the-sedan-waits.jpg', 'P5 Waiting Sedan vs s63a/293'),
            ('stills', 0, 's63a/294-through-the-parlour.jpg', 'P1 Through Parlour vs s63a/294'),
            ('stills', 1, 's63a/295-they-give-up.jpg', 'P2 AC Alley Shrug vs s63a/295'),
            ('stills', 5, 's63a/296-not-another-day.jpg', 'P6 Vending Cassette vs s63a/296'),
        ],
    },
    'hive-walk': {
        'flagship': False, 'title': "JACK'S CUTSCENE WALK TO KANEKO'S (MONTAGE 18)",
        'sub': 'nw_m18 "after the last train"  |  6.0 x 26.0 m Linear Cutscene Strip  |  Office -> The Hive',
        'notes': ['Links office.js (m18/01) into kaneko.js shutter (m18/06).', 'A: Enclosed concrete stairwell (m18/02, wet landing).', 'B: Chuo girder overpass w/ lit orange-striped train (m18/03).', 'C: White-tiled underpass (m18/04); D: Shuttered arcade (05).'],
        'audit': [
            ('stills', 0, 'montage18/02.jpg', 'W1 Stairwell vs montage18/02'),
            ('stills', 1, 'montage18/03.jpg', 'W2 Chuo Overpass vs montage18/03'),
            ('stills', 2, 'montage18/04.jpg', 'W3 Tiled Underpass vs montage18/04'),
            ('stills', 3, 'montage18/05.jpg', 'W4 Shuttered Arcade vs montage18/05'),
            ('stills', 4, 'montage18/06.jpg', "W5 Kaneko's Shutter vs montage18/06"),
        ],
    },
    'kurose-street': {
        'flagship': False, 'title': 'BLACK GLASS AVENUE — JACK & KUROSE (SCENE 77A)',
        'sub': 'nw_s77a "The black glass"  |  9.9 x 23.0 m Core Avenue  |  Pre-Dawn Financial District',
        'notes': ['Pre-dawn steel-blue avenue w/ vertical LED column poles.', 'Long black chauffeur sedan (tan-leather cabin, also s94).', 'Openable rear window w/ Kurose hand & gold watch on sill.', 'Mounts flush inside Kanda Ave canyon W of Kurose 40F HQ.'],
        'audit': [
            ('stills', 0, 's77a/1290-predawn-avenue.jpg', 'KS1 Predawn Avenue vs s77a/1290'),
            ('stills', 1, 's77a/1293-sedan-keeps-pace.jpg', 'KS2 Sedan Keeps Pace vs s77a/1293'),
            ('stills', 2, 's77a/1296-everyone-is-allowed-one.jpg', 'KS3 Rear-Window POV vs s77a/1296'),
            ('stills', 4, 's77a/1304-sedan-turns-off.jpg', 'KS5 Taillights Away vs s77a/1304'),
        ],
    },
}

META_CARD = {
    'ishida':      ('s7 / s80 / s96', '11.4 x 10.6 m', 'Police 3F (-48, 5.8, 82)', 'DRIFT LOCK: Open center aisle w/ Ishida desk aisle-right (s80/94, s96/143) vs s7/63 centered; wide rectangular green radio dial.'),
    'bridge-car':  ('s61 (new)', '4.78 x 1.78 m', 'E Viaduct (74, 0, -68)', 'CANON LOCK: jack_ishida_new/ RHD (Ishida R driver / screen-L from front, Jack L pass). Plain mirror, empty rear bench, lights off.'),
    'yakitori':    ('s23', '8.8 x 7.2 m bay', 'Yamanote (67, 0.1, -79)', 'DRIFT LOCK: 197/198/350 tall brown bottle & 2 square skewer plates vs 442 OTS 2nd mug. Ishida L (stall), Jack R (street).'),
    'mara':        ('s14', '3.4 x 3.8 m', 'S Chuo (-19, 3, -38)', 'CONTINUITY: Tatami studio above 1F podium; NE/E drawings wall, open suitcase, toggleable fridge w/ cake & milk (s14/423).'),
    'ueno':        ('s63 / s63a', '3.7 x 7.0 m', 'Ueno Arch (67, 0.1, -99)', 'CONTINUITY: Barrel-vault brick tunnel, twin green-grey locker banks, #114 open. EXT wet arches w/ toggleable waiting black sedan.'),
    'rooftop':     ('s98', '7.2 x 5.7 m', 'Atop 2F (18, 6.65, -57.5)', 'CONTINUITY: Exact mount atop office.js (2F). North railing faces E-W Chuo tracks; penthouse ladder, X-braced tank & red bird clip.'),
    'service':     ('s97a (new)', '4.6 x 4.4 m', 'W of Hive (29, 0.1, 96)', 'CANON LOCK: service_new/ 7 seated (Vera/Mom/Jack in black tie L, 3 neighbours R, Kaneko foot). Lone pale-blue umbrella in stand.'),
    'noodle-arch': ('s22', '4.8 x 6.8 m', 'Yamanote (67, 0.1, -89)', 'CONTINUITY: Dark soot-stained brick barrel vault, twin right-of-crown fluorescents, pale-green tile dado, L-counter & ticket machine.'),
    'breakfast':     ('s25a', '3.2 x 5.2 m', 'Kanda (47, 0, -36)', 'CONTINUITY: Retro Showa kissaten, frosted N sliding door, wood counter R, siphon coffee, CRT TV angled SW toward BF1.'),
    'pachinko':      ('s63a', '16.8 x 4.8 m', 'Ueno (67, 0.1, -109)', 'CONTINUITY: Adjacent N of ueno.js. E-W barrel vault (22 machines) -> fire door -> AC-unit alley -> 2 men & sedan -> dashed route to s64 Okada Bar.'),
    'hive-walk':     ('m18', '6.0 x 26.0 m', 'W of Hive (15.5, 0.1, 95)', 'DRIFT NOTE: Linear cutscene strip linking office.js (01) -> stairwell (02, enclosed concrete vs world iron stair) -> Chuo (03) -> underpass (04) -> arcade (05) -> kaneko.js (06).'),
    'kurose-street': ('s77a', '9.9 x 23.0 m', 'Kanda Ave (-29, 0, -89)', 'CONTINUITY: Flush on Kanda Ave north financial canyon. Kurose sedan includes tan-leather cabin (matches s94) & lowered rear sill w/ hand & gold watch.'),
}

def build(sid, src, out):
    sp = SPECS[sid]
    mc_sc, mc_fp, mc_wc, mc_lock = META_CARD[sid]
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
    rw, rh = plan_raw.size
    sc = max(pw / rw, ph / rh)
    ox, oy = (rw * sc - pw) / 2, (rh * sc - ph) / 2
    mp = lambda pt: (px + pt[0] * sc - ox, py + pt[1] * sc - oy)
    bounds = (px, py, px + pw, py + ph)
    placed = [
        (px + pw - 96, py + 8, px + pw - 6, py + 104),       # reserve compass
        (px + 10, py + ph - 78, px + 420, py + ph - 8),      # reserve bottom-left scale bar
    ]
    # Reserve bottom-right edgeCams strip
    edge_cams = pmeta.get('edgeCams', [])
    if edge_cams:
        placed.append((px + pw - 360, py + ph - 18 - len(edge_cams) * 28, px + pw - 8, py + ph - 8))
    # Dimension lines
    for dm in pmeta.get('dims', []):
        draw_dim(d, mp(dm['a']), mp(dm['b']), dm['txt'], side=dm.get('side', 'B'), off=dm.get('off', 22), bounds=bounds, placed=placed)
    # Cameras (cones + dots + anti-collided pills)
    for c in pmeta.get('cams', []):
        p0, p1 = mp(c['p']), mp(c['t'])
        if px <= p0[0] <= px + pw and py <= p0[1] <= py + ph:
            col = KIND_COL.get(c.get('kind', 'main'), CYAN)
            ang = math.atan2(p1[1] - p0[1], p1[0] - p0[0])
            for da in (-0.34, 0.34):
                d.line([p0, (p0[0] + math.cos(ang + da) * 74, p0[1] + math.sin(ang + da) * 74)], fill=col, width=2)
            d.line([p0, (p0[0] + math.cos(ang) * 30, p0[1] + math.sin(ang) * 30)], fill=col, width=1)
            d.ellipse([p0[0] - 5, p0[1] - 5, p0[0] + 5, p0[1] + 5], fill=col, outline=(10, 14, 18), width=1)
            odx, ody = c.get('off') or (0, -16)
            pill(d, p0[0] + odx, p0[1] + ody, c['id'], fill=(12, 20, 28), fg=col, bd=col, f=F_SM, bounds=bounds, placed=placed)
    # Feature labels (anti-collided against cams & each other)
    for txt, lx, ly in pmeta.get('labels', []):
        tx, ty = mp((lx, ly))
        pill(d, tx, ty, txt, fill=(14, 20, 26), fg=GOLD, bd=(190, 150, 82), f=F_SM, bounds=bounds, placed=placed)
    # Off-plan edge camera callout badges (bottom-right margin)
    for idx_e, etxt in enumerate(reversed(edge_cams)):
        ey = py + ph - 26 - idx_e * 28
        pill(d, px + pw - 18, ey, etxt, fill=(18, 24, 30), fg=AMBER, bd=AMBER, f=F_XSB, anchor='rm')
    # Scale bar relocated into crisp bottom-left margin box (always clean round metres!)
    if 's0' in pmeta and 's4' in pmeta:
        a, b = mp(pmeta['s0']), mp(pmeta['s4'])
        ref_m = max(0.5, float(pmeta.get('scaleM', 4)))
        ppm = math.hypot(b[0] - a[0], b[1] - a[1]) / ref_m
        sm = 1.0
        for cand in (0.5, 1.0, 2.0, 4.0, 5.0, 8.0, 10.0):
            if cand * ppm <= 350.0:
                sm = cand
        sb_px = max(80.0, sm * ppm)
        bx0, by0 = px + 26, py + ph - 34
        d.rounded_rectangle([bx0 - 12, by0 - 26, bx0 + sb_px + 14, by0 + 18], radius=5, fill=(12, 18, 24), outline=BORDER, width=1)
        segs = 2 if sm in (0.5, 1.0) else (5 if sm == 5.0 else 4)
        for i in range(segs):
            fc = CREAM if i % 2 == 0 else (56, 70, 80)
            d.rectangle([bx0 + i * sb_px / segs, by0 - 2, bx0 + (i + 1) * sb_px / segs, by0 + 7], fill=fc, outline=CREAM)
        for i in range(segs + 1):
            val = sm * i / segs
            lbl = f"{int(val)}m" if abs(val - round(val)) < 1e-3 else f"{val:.1f}m"
            d.text((bx0 + i * sb_px / segs, by0 - 14), lbl, font=F_XS, fill=CREAM, anchor='mm')
    compass(d, px + pw - 48, py + 58, 26)
    # Right sidebar (508 px wide)
    sx = px + pw + 24
    sw = 2176 - sx
    d.rectangle([sx, py, 2176, py + ph], fill=CARD, outline=BORDER, width=1)
    # KPI strip
    ky = py + 16
    kw = (sw - 48) // 3
    for i, (kl, kv, kc) in enumerate([('SCENES', mc_sc, GOLD), ('FOOTPRINT', mc_fp, CYAN), ('WORLD MOUNT', mc_wc, GREEN)]):
        kx = sx + 16 + i * (kw + 8)
        d.rounded_rectangle([kx, ky, kx + kw, ky + 48], radius=4, fill=(14, 20, 26), outline=BORDER, width=1)
        d.text((kx + 8, ky + 8), kl, font=F_XS, fill=MUTED)
        d.text((kx + 8, ky + 24), fit_text(d, kv, F_XSB, kw - 14), font=F_XSB, fill=kc)
    yy = ky + 66
    d.text((sx + 20, yy), 'ARCHITECTURAL & CONTINUITY NOTES', font=F_CAP, fill=GOLD)
    d.line([(sx + 20, yy + 22), (2156, yy + 22)], fill=GOLD, width=1)
    yy += 34
    for ln in wrap_lines(d, sp['notes'], F_SUB, sw - 42):
        d.text((sx + 20, yy), ln, font=F_SUB, fill=CREAM)
        yy += 21
    yy += 16
    d.text((sx + 20, yy), f"CAMERA ROSTER ({info['cams']})", font=F_CAP, fill=CYAN)
    d.line([(sx + 20, yy + 22), (2156, yy + 22)], fill=CYAN, width=1)
    cy = yy + 34
    for i in range(info['cams']):
        _, cm = load_frame(src, 'stills', i)
        cid = str(cm.get('id', i))
        ck = cm.get('kind', 'main')
        ccol = KIND_COL.get(ck, CYAN)
        pill(d, sx + 38, cy + 7, cid, fill=(12, 20, 26), fg=ccol, bd=ccol, f=F_XSB, pad_x=5, pad_y=2)
        d.text((sx + 68, cy + 1), f"{cm.get('mm', 28)}mm", font=F_SM, fill=MUTED)
        d.text((sx + 114, cy), fit_text(d, cm.get('name', ''), F_SUB, sw - 134), font=F_SUB, fill=CREAM)
        cy += 24
    # Continuity Lock callout box
    lock_lines = wrap_lines(d, [mc_lock], F_SUB, sw - 56)
    lh = len(lock_lines) * 19 + 34
    ly = min(cy + 20, py + ph - 178 - lh)
    d.rounded_rectangle([sx + 18, ly, 2158, ly + lh], radius=5, fill=(28, 25, 18), outline=(196, 152, 74), width=1)
    d.text((sx + 30, ly + 9), 'CANON & CONTINUITY LOCK', font=F_SM, fill=GOLD)
    for k, ln in enumerate(lock_lines):
        d.text((sx + 30, ly + 26 + k * 19), ln, font=F_SUB, fill=CREAM)
    # Symbol Legend anchored near bottom
    leg_y = py + ph - 156
    d.line([(sx + 20, leg_y), (2156, leg_y)], fill=BORDER, width=1)
    d.text((sx + 20, leg_y + 10), 'PLAN SYMBOL LEGEND', font=F_SM, fill=MUTED)
    leg_items = [
        (CYAN, 'Interior / Main Camera (FOV cone)'),
        (AMBER, 'Exterior / Off-Plan Camera'),
        (GREEN, 'Alternate Beat / Detail Camera'),
        (GOLD, 'Architectural / Prop Callout'),
    ]
    for i, (lc, lt) in enumerate(leg_items):
        lx_ = sx + 22 + (i % 2) * 238
        ly_ = leg_y + 34 + (i // 2) * 26
        d.ellipse([lx_, ly_ + 2, lx_ + 10, ly_ + 12], fill=lc)
        d.text((lx_ + 18, ly_), lt, font=F_XS, fill=CREAM)
    d.line([(sx + 20, py + ph - 58), (2156, py + ph - 58)], fill=BORDER, width=1)
    d.text((sx + 20, py + ph - 42), f"Interactive viewer: {sid}-view.html", font=F_SM, fill=CYAN)
    d.text((sx + 20, py + ph - 24), "Nobody's Witness Grey-Box Suite  |  True North (-z)  |  1:1 Metres", font=F_XS, fill=MUTED)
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
            ccol = KIND_COL.get(m.get('kind', 'main'), CYAN)
            d.rectangle([x, y, x + tw, y + th], outline=(68, 86, 100), width=1)
            pill(d, x + 22, y + th + 15, str(m.get('id', i)), fill=(12, 20, 26), fg=ccol, bd=ccol, f=F_XSB, pad_x=5, pad_y=2)
            d.text((x + 48, y + th + 8), fit_text(d, f"{m.get('mm', 28)}mm | {m.get('name', '')}", F_SM, tw - 54), font=F_SM, fill=CREAM)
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
            tb = (x, y, x + tw, y + th)
            for ar in m.get('arrows', []):
                a = (x + ar['a'][0] * sc - ox, y + ar['a'][1] * sc - oy)
                b = (x + ar['b'][0] * sc - ox, y + ar['b'][1] * sc - oy)
                draw_arrow(d, a, b, col=COL_MAP.get(ar.get('col', 'cyan'), CYAN), width=3, dash=bool(ar.get('dash')), head=10)
            b_placed = []
            for ch in m.get('chars', []):
                cx, cy = x + ch['p'][0] * sc - ox, y + ch['p'][1] * sc - oy
                ccol = COL_MAP.get(ch.get('col', 'gold'), GOLD)
                pill(d, cx, cy, ch['tag'], fill=(14, 20, 26), fg=ccol, bd=ccol, f=F_SM, bounds=tb, placed=b_placed)
            if m.get('banner'):
                pill(d, x + tw / 2, y + 22, m['banner'], fill=(34, 16, 16), fg=AMBER, bd=RED, f=F_XSB, bounds=tb)
            bx_r = x + tw - 12
            for bg_txt in reversed(m.get('badges', [])):
                r_box = pill(d, bx_r, y + 20, str(bg_txt), fill=(12, 18, 24), fg=CYAN, bd=BORDER, f=F_XSB, anchor='rm')
                if r_box:
                    bx_r = r_box[0] - 6
            d.text((x + 4, y + th + 7), fit_text(d, m.get('name', f'Stage {i}'), F_CAP, tw - 10), font=F_CAP, fill=CREAM)
        # Fill any trailing empty slot (e.g. bridge-car 5 of 6) with summary & legend card
        for i in range(nb, cols * rows):
            r, c = divmod(i, cols)
            x, y = 24 + c * (tw + 24), 94 + r * (th + 36)
            d.rectangle([x, y, x + tw, y + th], fill=CARD, outline=BORDER, width=1)
            d.text((x + 28, y + 28), 'BLOCKING KEY & CONTINUITY LOCK', font=F_CAP, fill=GOLD)
            d.line([(x + 28, y + 52), (x + tw - 28, y + 52)], fill=GOLD, width=1)
            ky_ = y + 72
            for col_k, lbl_k in [(GOLD, 'I  — Ishida (RHD driver / stall side / hero desk)'),
                                 (CYAN, 'J  — Jack (RHD passenger / street side / aisle)'),
                                 (GREEN, 'C / D1 / D2 / DP — Secondary cast / Cook / Detectives'),
                                 (CYAN, 'Solid arrow — Active gaze / eyeline direction'),
                                 (RED, 'Dashed / Red arrow — Walk path, strike, or train pass')]:
                d.rounded_rectangle([x + 28, ky_ + 3, x + 44, ky_ + 15], radius=3, fill=col_k)
                d.text((x + 56, ky_), lbl_k, font=F_SUB, fill=CREAM)
                ky_ += 28
            ky_ += 14
            d.line([(x + 28, ky_), (x + tw - 28, ky_)], fill=BORDER, width=1)
            ky_ += 16
            for ln in wrap_lines(d, [mc_lock], F_SUB, tw - 56):
                d.text((x + 28, ky_), ln, font=F_SUB, fill=MUTED)
                ky_ += 21
            d.text((x + 28, y + th - 36), f"Interactive scrub: [ / ] keys in {sid}-view.html", font=F_SM, fill=CYAN)
            d.text((x + 4, y + th + 7), 'Summary & Legend', font=F_CAP, fill=MUTED)
        sh.save(os.path.join(out, f'{sid}-blocking.jpg'), quality=88)

    # 5. AUDIT SHEET (side-by-side 3D grey-box vs canonical film still!)
    pairs = [(k, idx, os.path.join(IMG_ROOT, rp), cap) for (k, idx, rp, cap) in sp['audit'] if os.path.exists(os.path.join(IMG_ROOT, rp))]
    if pairs:
        tw, th = 860, 484
        sh = Image.new('RGB', (tw * 2 + 72, len(pairs) * (th + 38) + 112), BG)
        ptag = f"{len(pairs)} {'PAIR' if len(pairs) == 1 else 'PAIRS'}"
        header(sh, f"{sp['title']} - CANONICAL STILL AUDIT", sp['sub'], ptag)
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
