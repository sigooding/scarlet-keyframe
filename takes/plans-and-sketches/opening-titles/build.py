"""The title sequence: 57.33 s (1,376 frames) at 1920x1080, cut to the song.
  python3 build.py <out.mp4>            the whole thing, with the song
  python3 build.py <sheet.jpg> --sheet  the middle frame of every shot
EDL: a shot = (seconds in the song where it starts, take, first frame, palette, settings). Its length is the next one's start."""
import sys, os
from concurrent.futures import ProcessPoolExecutor
from scipy.ndimage import label, gaussian_filter
from key import *
HERE = Path(__file__).parent; ROOT = HERE.parents[2]
FPS, N = 24, 1376
TAKE = {0: "silhouettes", 1: "1-the-run", 2: "2-the-hunters", 3: "3-the-sisters-and-the-bird", 4: "4-jack-and-vera", 5: "5-the-city-at-night", 6: "6-the-gun-and-the-smoke", 7: "7-lamplight"}
PAL = dict(silver=SILVER, night=NIGHT, amber=AMBER, red=REDS)
S, L = 118, 38                                                     # size of a name, of the small line over it
small = lambda t: (t, L, 400, .34)
name = lambda t, s=S: (t, s, 600, .10)
EDL = [
    # t, take, first frame, palette, {lo, hi: what counts as light; own: box whose own colours stay; flame; text...}
    (0.00, 3, 2, "night", dict(lo=30, hi=150, fade=14)),                                                    # ink in water
    (3.42, 2, 12, "night", dict(lo=60, hi=140)),                                                             # the train
    (6.16, 4, 4, "night", dict(lo=60, hi=140)),                                                              # the man on the bridge
    (9.20, 4, 86, "night", dict(lo=95, hi=150, flame=True)),                                                 # the lighter: its flame on 10.21
    (11.04, 4, 160, "night", dict(lo=95, hi=160, text=([small("STARRING"), name("JACK")], 1240, 690, "left"))),
    (13.00, 0, 4, "silver", dict(lo=95, hi=140, text=([name("VERA")], 200, 760, "left"))),
    (14.92, 3, 92, "silver", dict(lo=80, hi=135, own=(.55, .10, .76, .38), text=([name("MARA")], 200, 760, "left"))),
    (16.62, 0, 72, "silver", dict(title=True)),                                                              # the title, on the big hit
    (19.62, 2, 205, "night", dict(lo=75, hi=135)),                                                           # three men
    (20.91, 2, 253, "red", dict(lo=70, hi=130)),                                                             # the gun, on the hit
    (24.27, 2, 346, "night", dict(lo=60, hi=130)),                                                           # Vera hides
    (25.64, 2, 408, "silver", dict(lo=70, hi=190)),                                                          # the glass, on the hit
    (28.46, 0, 206, "amber", dict(lo=100, hi=150)),                                                          # the Hive: they run
    (30.92, 1, 97, "amber", dict(lo=70, hi=130)),
    (34.40, 1, 185, "amber", dict(lo=70, hi=130, text=([small("ORIGINAL SCORE"), name("SCOTT GOODING", 84)], 1180, 480, "right-side"))),
    (37.40, 1, 268, "amber", dict(lo=110, hi=160)),                                                          # hands
    (39.36, 1, 338, "amber", dict(lo=45, hi=110)),                                                           # away down the passage
    (42.20, 1, 416, "amber", dict(lo=105, hi=160)),                                                          # by the round light
    (44.80, 3, 170, "silver", dict(lo=70, hi=130, soft=True, own=(.56, .15, .68, .29))),                     # Mara turns to smoke
    (48.78, 3, 266, "silver", dict(lo=70, hi=130)),                                                          # the umbrella becomes birds
    (52.28, 0, 336, "silver", dict(lo=80, hi=140)),                                                          # face to face
    (54.28, 4, 400, "night", dict(lo=70, hi=130, fade_out=20, text=([small("WRITTEN & DIRECTED BY"), name("SCOTT GOODING", 84)], 1130, 470, "left"))),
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
    lo, hi = o.get("lo", 70), o.get("hi", 130); t, k = light(f, lo, hi)
    if o.get("soft"):                                              # smoke: keep its greys
        r = up(f[..., 0].astype(np.float32)); t = np.where(r > lo, np.clip((r - 30) / 175, 0, 1.12), t) * k
    own = bird(f, o["own"]) if "own" in o else None
    if own is not None: t, k = t * (1 - np.clip(own * 2, 0, 1)), k * (1 - np.clip(own * 2, 0, 1))
    out = tone(t, PAL[pal]); a = f.astype(np.float32)
    white = step(up(np.minimum(a[..., 1], a[..., 2])), 80, 215)
    if o.get("flame"):
        fl = step(up(a[..., 1]), 95, 190); return np.clip(out * (1 - fl[..., None]) + fl[..., None] * np.stack([up(a[..., i]) for i in range(3)], -1), 0, 255), k
    out = out + (white * (.55 if pal == "red" else .75))[..., None] * (C(236, 238, 236) - out)
    if own is not None: g = np.clip(own * 1.4, 0, 1)[..., None]; out = out * (1 - g) + g * np.clip(np.stack([up(a[..., i]) for i in range(3)], -1) * 1.12, 0, 255)
    return np.clip(out, 0, 255), k


def shot(i, only=None):
    t0, take, first, pal, o = EDL[i]; a, b = at(t0), (at(EDL[i + 1][0]) if i + 1 < len(EDL) else N); n = b - a
    fs = frames(HERE / f"{TAKE[take]}-480p.mp4", (first + .01) / FPS, (n + 1) / FPS)[:n]
    if len(fs) < n: raise SystemExit(f"shot {i}: {len(fs)} of {n} frames")
    dark = pal != "silver"; out = []; masks = []
    if "title" in o: rows = [lines([("NOBODY'S", 250, 700, .05)], 960, 236, "center"), lines([("WITNESS", 250, 700, .05)], 960, 560, "center"), lines([small("TOKYO IN THE RAIN")], 960, 880, "center")]
    elif "text" in o:
        r, x, y, al = o["text"]; al = "left" if al == "right-side" else al; ys = [y, y + (72 if len(r) > 1 else 0)]
        masks = [lines([q], x, yy, al) for q, yy in zip(r, ys)]
    for j in ([only if only is not None else n // 2] if only is not None else range(n)):
        p, k = picture(fs[j], pal, o)
        if "title" in o:
            p = lay(p, rows[0], ease((j + 1) / 2), k, RED); p = lay(p, rows[1], ease((j - at(.62)) / 3), k, RED); p = lay(p, rows[2], ease((j - 30) / 12), k, INK)
        for q, m in enumerate(masks):
            on = ease((j - 5 - 7 * q) / 9); p = lay(p, m, on, None if dark else k, IVORY if dark else INK)
        if "fade" in o: p = p * ease((j + 1) / o["fade"])
        if "fade_out" in o: p = p * ease((n - 1 - j) / o["fade_out"])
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
    subprocess.run(["ffmpeg", "-nostdin", "-v", "error", "-y", "-f", "concat", "-safe", "0", "-i", str(lst), "-i", str(ROOT / "public/film/audio/title-song.mp3"), "-map", "0:v", "-map", "1:a", "-map_metadata", "-1", "-t", f"{N / FPS:.4f}", "-c:v", "libx264", "-preset", "medium", "-crf", "17", "-pix_fmt", "yuv420p", "-color_range", "tv", "-colorspace", "bt709", "-color_primaries", "bt709", "-color_trc", "bt709", "-c:a", "aac", "-b:a", "192k", "-movflags", "+faststart", out], check=True)
