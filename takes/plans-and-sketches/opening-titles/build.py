"""The title sequence: 112 s (2,688 frames) at 1920x1080, cut to the song (song.py makes it: the song to 1:10, then its own ending).
  python3 build.py <out.mp4>            the whole thing, with the song
  ... --wide                            with the film's bars, to watch on its own
  python3 build.py <sheet.jpg> --sheet  the middle frame of every shot
EDL: a shot = (seconds in the song where it starts, take, first frame, palette, settings). Its length is the next one's start.
Not used, at the user's word (31 Dec 2026): the whole of take 6, the silver one ("the circle one is too much like bond")."""
import sys, os
from concurrent.futures import ProcessPoolExecutor
from scipy.ndimage import label, gaussian_filter
from key import *
HERE = Path(__file__).parent; ROOT = HERE.parents[2]
FPS, N = 24, 2688
TAKE = {0: "silhouettes", 1: "1-the-run", 2: "2-the-hunters", 3: "3-the-sisters-and-the-bird", 4: "4-jack-and-vera", 5: "5-the-city-at-night", 6: "6-the-gun-and-the-smoke", 7: "7-lamplight", 8: "8-the-long-night"}
PAL = dict(silver=SILVER, night=NIGHT, amber=AMBER, red=REDS)
S, L = 118, 38                                                     # size of a name, of the small line over it
small = lambda t: (t, L, 400, .34)
name = lambda t, s=S: (t, s, 600, .10)
EDL = [
    # t, take, first frame, palette, {lo, hi: what counts as light; ch: the colour to read it from (0 red, 1 green, 2 blue); own: box whose own colours stay; flame; text...}
    (0.00, 5, 0, "night", dict(ch=2, lo=70, hi=190, fade=14)),                                               # Vera before the moon
    (2.54, 2, 0, "night", dict(lo=60, hi=140)),                                                              # the train
    (6.08, 4, 4, "night", dict(lo=60, hi=140)),                                                              # the man on the bridge
    (9.20, 4, 86, "night", dict(lo=95, hi=150, flame=True)),                                                 # the lighter: its flame on 10.21
    (11.04, 4, 160, "night", dict(dy=120, lo=95, hi=160, text=([small("STARRING"), name("JACK")], 1240, 690, "left"))),
    (13.00, 0, 4, "silver", dict(lo=95, hi=140, text=([name("VERA")], 200, 760, "left"))),
    (14.92, 3, 92, "silver", dict(lo=80, hi=135, own=(.55, .10, .76, .38), text=([name("MARA")], 200, 760, "left"))),
    (16.62, 0, 72, "silver", dict(title=True)),                                                              # the title, on the big hit
    (19.62, 2, 205, "night", dict(dy=60, lo=75, hi=135)),                                                           # three men
    (20.91, 2, 253, "red", dict(lo=70, hi=130)),                                                             # the gun, on the hit
    (24.27, 2, 346, "night", dict(dy=60, lo=60, hi=130)),                                                           # Vera hides
    (25.64, 2, 415, "silver", dict(lo=70, hi=190, zoom=1.07)),                                               # the glass, on the hit
    (28.38, 7, 0, "amber", dict(lo=22, hi=130)),                                                             # the Hive, through the keyhole
    (30.92, 1, 97, "amber", dict(dy=90, lo=70, hi=130)),                                                            # they run
    (34.42, 7, 61, "amber", dict(dy=30, lo=70, hi=190)),                                                            # shadows on the sheets
    (38.42, 5, 133, "amber", dict(ch=2, lo=18, hi=120, gain=1.35)),                                                     # the stairs from above
    (40.92, 7, 157, "amber", dict(lo=80, hi=170)),                                                           # the phone left hanging
    (43.42, 7, 222, "amber", dict(lo=70, hi=170, redbird=True, ink=True, text=([small("ORIGINAL SCORE"), name("SCOTT GOODING", 68)], 116, 590, "left"))),
    (46.17, 1, 0, "amber", dict(lo=70, hi=130)),                                                             # the Hive, a train passing
    (49.66, 2, 85, "night", dict(lo=60, hi=140)),                                                            # the hunters' car
    (52.30, 0, 205, "amber", dict(lo=95, hi=140)),                                                           # they run at us
    (54.34, 3, 0, "night", dict(lo=30, hi=120, soft=True)),                                                  # ink in water
    (57.78, 1, 181, "amber", dict(lo=70, hi=130)),                                                           # the iron stairs
    (60.92, 1, 265, "amber", dict(lo=145, hi=178)),                                                          # joined hands
    (62.52, 8, 0, "night", dict(ch=2, lo=60, hi=170)),                                                       # two men wait in the rain
    (64.52, 8, 132, "night", dict(ch=2, lo=60, hi=170)),                                                     # Kaneko strikes the pipe
    (66.64, 0, 265, "night", dict(lo=95, hi=140)),                                                           # they run through the dark
    (68.54, 8, 192, "night", dict(ch=2, lo=60, hi=170)),                                                     # the leap
    (71.54, 1, 325, "amber", dict(lo=70, hi=130)),                                                           # down the passage
    (74.60, 0, 336, "silver", dict(lo=95, hi=140)),                                                          # face to face
    (76.60, 0, 384, "silver", dict(asis=True)),                                      # the bird clip falls
    (78.58, 3, 349, "silver", dict(lo=70, hi=130, own=(.3, .2, .75, .7))),                                   # a hand closes on it
    (80.56, 3, 408, "night", dict(asis=True)),                                                           # the lost shoe
    (83.50, 8, 60, "night", dict(ch=2, lo=60, hi=170)),                                                      # the lit window: dark before the hit
    (85.94, 3, 168, "silver", dict(lo=70, hi=130, soft=True, own=(.56, .15, .68, .29))),                     # Mara goes to smoke
    (89.92, 3, 265, "silver", dict(lo=70, hi=130, dy=50)),                                                   # the umbrella becomes birds
    (93.40, 4, 229, "silver", dict(dy=80, lo=70, hi=130)),                                                          # Vera turns, alone
    (96.84, 4, 312, "night", dict(dy=80, lo=70, hi=130)),                                                           # under one umbrella
    (100.36, 4, 397, "night", dict(lo=70, hi=130)),                                                          # they walk away
    (103.86, 5, 193, "night", dict(ch=2, lo=58, hi=150, gain=1.45, dy=112, fade_out=16)),                    # face to face by the train, on the last hit
    (107.84, None, 0, "night", dict(fade_out=14, text=([small("WRITTEN & DIRECTED BY"), name("SCOTT GOODING", 84)], 960, 500, "center"))),   # on black
]
at = lambda t: round(t * FPS)
ease = lambda x: float(np.clip(x, 0, 1) ** 2 * (3 - 2 * np.clip(x, 0, 1)))


def bird(f, box):
    """the red bird clip: the small lit patch inside the black head, in its own colours"""
    r = f[..., 0].astype(np.float32); h, w = r.shape; x0, y0, x1, y1 = int(box[0] * w), int(box[1] * h), int(box[2] * w), int(box[3] * h)
    m = np.zeros_like(r); m[y0:y1, x0:x1] = r[y0:y1, x0:x1] > 58; lab, n = label(gaussian_filter(m, 1.6) > .3); keep = np.zeros_like(r)
    for i in range(1, n + 1):
        c = lab == i; ys, xs = np.where(c)
        if ys.min() > y0 and ys.max() < y1 - 1 and xs.min() > x0 and xs.max() < x1 - 1 and c.sum() > 25: keep[c] = 1
    return up(gaussian_filter(keep, 1.2))


def picture(f, pal, o):
    if "dy" in o: d = round(o["dy"] / 1.5); f = np.concatenate([np.repeat(f[:1] * 0, d, 0), f[:-d]])          # lower the picture: heads clear of the film's top bar
    if o.get("asis"): q = np.stack([up(f[..., i].astype(np.float32)) for i in range(3)], -1); return np.clip((q - 10) * 1.12, 0, 255), None   # its own colours
    raw = f; ch = o.get("ch", 0)
    if ch: f = np.repeat(f[..., ch:ch + 1], 3, -1).copy(); f[..., 1:] = np.minimum(raw[..., 0], raw[..., 1])[..., None]      # read the light from the take's own colour; what is near white stays white
    lo, hi = o.get("lo", 70), o.get("hi", 130); t, k = light(f, lo, hi)
    t = t * o.get("gain", 1)
    if o.get("soft"):                                              # smoke: keep its greys
        r = up(f[..., 0].astype(np.float32)); t = np.where(r > lo, np.clip((r - 30) / 175, 0, 1.12), t) * k
    if o.get("plain"): t = np.clip(up(f[..., 0].astype(np.float32)) / 185, 0, 1.12) * k                                    # a grey picture: keep its greys
    own = bird(f, o["own"]) if "own" in o else None
    if own is not None: t, k = t * (1 - np.clip(own * 2, 0, 1)), k * (1 - np.clip(own * 2, 0, 1))
    out = tone(t, PAL[pal]); a = f.astype(np.float32)
    if o.get("redbird"):                                           # only the bird is red: much more red than green in it
        rb = gaussian_filter(step(a[..., 0], 26, 52) * step(a[..., 0] / (a[..., 1] + 8), 1.9, 2.8), .8); rb = up(rb)[..., None]; return np.clip(out * (1 - rb) + rb * np.clip(up(a[..., 0]) / 85, .3, 1.1)[..., None] * RED, 0, 255), k * (1 - rb[..., 0])
    white = step(up(np.minimum(a[..., 1], a[..., 2])), *((42, 120) if pal == "red" else (80, 215)))
    if o.get("flame"):
        fl = step(up(a[..., 1]), 95, 190); return np.clip(out * (1 - fl[..., None]) + fl[..., None] * np.stack([up(a[..., i]) for i in range(3)], -1), 0, 255), k
    out = out + (white * (.55 if pal == "red" else .75))[..., None] * (C(236, 238, 236) - out)
    if own is not None: g = np.clip(own * 1.4, 0, 1)[..., None]; out = out * (1 - g) + g * np.clip(np.stack([up(a[..., i]) for i in range(3)], -1) * 1.12, 0, 255)
    return np.clip(out, 0, 255), k


def shot(i, only=None):
    t0, take, first, pal, o = EDL[i]; a, b = at(t0), (at(EDL[i + 1][0]) if i + 1 < len(EDL) else N); n = b - a
    black = take is None; fs = [np.zeros((720, 1280, 3), np.uint8)] * n if black else frames(HERE / f"{TAKE[take]}-480p.mp4", max(first - .5, 0) / FPS, (n + 1) / FPS)[:n]
    if len(fs) < n: raise SystemExit(f"shot {i}: {len(fs)} of {n} frames")
    if "zoom" in o: z = o["zoom"]; x, y = int(640 * (1 - 1 / z)), int(360 * (1 - 1 / z)); fs = [np.asarray(Image.fromarray(q[y:720 - y, x:1280 - x]).resize((1280, 720), Image.LANCZOS)) for q in fs]
    dark = pal != "silver" and not o.get("ink"); out = []; masks = []
    if "title" in o: rows = [lines([("NOBODY'S", 250, 700, .05)], 960, 200, "center"), lines([("WITNESS", 250, 700, .05)], 960, 520, "center"), lines([small("TOKYO IN THE RAIN")], 960, 775, "center")]
    elif "text" in o:
        r, x, y, al = o["text"]; ys = [y, y + (72 if len(r) > 1 else 0)]
        masks = [lines([q], x, yy, al) for q, yy in zip(r, ys)]
    for j in ([only if only is not None else n // 2] if only is not None else range(n)):
        p, k = (np.zeros((H, W, 3), np.float32), None) if black else picture(fs[j], pal, o)
        if "title" in o:
            p = lay(p, rows[0], ease((j + 1) / 2), k, RED); p = lay(p, rows[1], ease((j - at(.62)) / 3), k, RED); p = lay(p, rows[2], ease((j - 30) / 12), k, INK)
        for q, m in enumerate(masks):
            on = ease((j - 5 - 7 * q) / 9); p = lay(p, m, on, None if dark else k, IVORY if dark else INK)
        if "fade" in o: p = p * ease((j + 1) / o["fade"])
        if "fade_out" in o: p = p * ease((n - 1 - j) / o["fade_out"])
        if "--wide" in sys.argv: p[:132] = 0; p[948:] = 0          # as the film shows it (the app adds its own bars, so not in the file for the film)
        out.append(p.astype(np.uint8))
    return out


def render(i):
    p = Path(os.environ["TITLES_TMP"]) / f"{i:02d}.mkv"; q = subprocess.Popen(["ffmpeg", "-nostdin", "-v", "error", "-y", "-f", "rawvideo", "-pix_fmt", "rgb24", "-s", f"{W}x{H}", "-r", "24", "-i", "-", "-vf", "scale=out_color_matrix=bt709:out_range=tv", "-c:v", "libx264", "-preset", "veryfast", "-crf", "8", "-threads", "1", "-pix_fmt", "yuv420p", "-color_range", "tv", "-colorspace", "bt709", "-color_primaries", "bt709", "-color_trc", "bt709", str(p)], stdin=subprocess.PIPE)
    for f in shot(i): q.stdin.write(f.tobytes())
    q.stdin.close(); assert q.wait() == 0; return p


if __name__ == "__main__":
    out = sys.argv[1]
    with ProcessPoolExecutor(4) as ex:
        if "--sheet" in sys.argv:
            ln = [(at(EDL[i + 1][0]) if i + 1 < len(EDL) else N) - at(EDL[i][0]) for i in range(len(EDL))]
            ims = [Image.fromarray(r[0]).resize((640, 360)) for r in ex.map(shot, range(len(EDL)), [int(n * .62) for n in ln])]
            s = Image.new("RGB", (2560, 360 * -(-len(ims) // 4)))
            for i, im in enumerate(ims): s.paste(im, (i % 4 * 640, i // 4 * 360))
            s.save(out, quality=88); sys.exit()
        parts = list(ex.map(render, range(len(EDL))))
    lst = Path(os.environ["TITLES_TMP"]) / "list.txt"; lst.write_text("".join(f"file '{p}'\n" for p in parts))
    subprocess.run(["ffmpeg", "-nostdin", "-v", "error", "-y", "-f", "concat", "-safe", "0", "-i", str(lst), "-i", str(ROOT / "public/film/audio/title-song-intro.mp3"), "-map", "0:v", "-map", "1:a", "-map_metadata", "-1", "-t", f"{N / FPS:.4f}", "-c:v", "libx264", "-preset", "medium", "-crf", "17", "-pix_fmt", "yuv420p", "-color_range", "tv", "-colorspace", "bt709", "-color_primaries", "bt709", "-color_trc", "bt709", "-c:a", "aac", "-b:a", "192k", "-movflags", "+faststart", out], check=True)
