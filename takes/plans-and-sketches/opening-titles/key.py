"""The look: every figure pure black, one blood red, crisp at 1920x1080. Shared by build.py."""
import subprocess
import numpy as np
from PIL import Image, ImageFilter

W, H = 1920, 1080
RED = np.array([206, 16, 26], np.float32)            # the one red of the titles
HOT = np.array([255, 214, 190], np.float32)          # where the light itself is seen
step = lambda x, a, b: (lambda t: t * t * (3 - 2 * t))(np.clip((x - a) / (b - a), 0, 1))


def frames(path, start=0.0, seconds=None, w=1280, h=720, rate=24, crop=None):
    cmd = ["ffmpeg", "-nostdin", "-v", "error", "-ss", f"{start:.4f}", "-i", str(path)] + (["-t", f"{seconds:.4f}"] if seconds else [])
    vf = (f"crop={crop}," if crop else "") + f"scale={w}:{h}:flags=lanczos,fps={rate}"
    raw = subprocess.run(cmd + ["-vf", vf, "-f", "rawvideo", "-pix_fmt", "rgb24", "-"], capture_output=True, check=True).stdout
    return np.frombuffer(raw, np.uint8).reshape(-1, h, w, 3)


def up(a, w=W, h=H):
    """one channel, 0-1, to full size"""
    return np.asarray(Image.fromarray(a.astype(np.float32), "F").resize((w, h), Image.BICUBIC))


def red(f, lo=70, hi=130, gain=1.0, pale=.35, colour=False):
    """a take's frame -> black figures on the titles' red. lo/hi: how much red light counts as light (raise lo to bury detail)."""
    a = f.astype(np.float32); r, g, b = a[..., 0], a[..., 1], a[..., 2]
    light = step(up(r), lo, hi) * np.clip(up(r) / 205, 0, 1.15) * gain          # keeps the backdrop's own soft fall-off
    white = step(up(np.minimum(g, b)), 95, 215) * pale * step(up(r), lo, hi)      # rain, smoke, headlights
    out = light[..., None] * RED + white[..., None] * (HOT - RED)
    if colour:                                                                     # the bird, the flame, the shoe: their own colours
        c = np.stack([up(a[..., i]) for i in range(3)], -1); return c
    return np.clip(out, 0, 255)


def duo(f, p=45, q=90, gain=1.0, blur=1.2):
    """any shot of the film -> the same black and red, by its own light"""
    l = np.asarray(Image.fromarray(f).convert("L").filter(ImageFilter.GaussianBlur(blur))).astype(np.float32)
    lo, hi = np.percentile(l[::4, ::4], p), np.percentile(l[::4, ::4], q); t = step(up(l), lo, hi + 1) * gain
    return t[..., None] * RED


# ---- lettering ----
from PIL import ImageDraw, ImageFont
from pathlib import Path
FONTS = Path(__file__).resolve().parents[3] / "public/fonts"
IVORY = np.array([244, 234, 220], np.float32)


def word(text, size, weight=500, track=.12, font="oswald-normal.woff2"):
    """a line of spaced capitals as a 0-1 mask, tightly cropped on its letters; also each letter's left edge"""
    f = ImageFont.truetype(str(FONTS / font), size * 2); f.set_variation_by_axes([weight])
    x, xs = 0.0, []
    for i, c in enumerate(text): xs.append(x); x += f.getlength(text[i:i + 2]) - (f.getlength(text[i + 1]) if i + 1 < len(text) else 0) + track * size * 2
    im = Image.new("L", (int(x) + 8, int(size * 3))); d = ImageDraw.Draw(im)
    for c, a in zip(text, xs): d.text((a, size * .3), c, font=f, fill=255)
    im = im.resize((im.width // 2, im.height // 2), Image.LANCZOS); b = im.getbbox()
    return np.asarray(im.crop((0, b[1], im.width, b[3]))).astype(np.float32) / 255, [a / 2 for a in xs]


def lines(rows, x, y, align="left", gap=26):
    """rows of (text, size, weight, track) stacked from (x, y) on a full-size mask"""
    m = np.zeros((H, W), np.float32)
    for t, size, weight, track in rows:
        a, _ = word(t, size, weight, track); w = a.shape[1] - int(track * size)
        left = int(x if align == "left" else x - w if align == "right" else x - w / 2)
        l0, r0 = max(left, 0), min(left + a.shape[1], W); m[y:y + a.shape[0], l0:r0] = np.maximum(m[y:y + a.shape[0], l0:r0], a[:, l0 - left:r0 - left]); y += a.shape[0] + gap
    return m


def lay(out, mask, amount=1.0, behind=None, colour=IVORY):
    """lay lettering over the picture; `behind` (0-1, the lit backdrop) lets the black figures pass in front of it"""
    m = mask * amount * (behind if behind is not None else 1); return out * (1 - m[..., None]) + m[..., None] * colour


# ---- the palette (the user, 31 Dec 2026: "think we have too much use of red?") ----
# Night blue for the city, silver for Vera and the title, amber for the Hive. Red only for the film's name, the bird
# (its own colours) and one or two key moments. See palette.jpg.
C = lambda *a: np.array(a, np.float32)
SILVER, NIGHT = (C(20, 24, 30), C(196, 202, 204)), (C(3, 8, 14), C(62, 104, 122))
AMBER, REDS = (C(14, 7, 2), C(214, 140, 58)), (C(10, 0, 1), C(206, 16, 26))
INK = C(12, 12, 14)                                                                # lettering on silver


def light(f, lo=70, hi=130):
    """a red-lit take's frame -> (how bright the backdrop is, where the backdrop is); figures are 0 in both"""
    r = up(f[..., 0].astype(np.float32)); k = step(r, lo, hi); return k * np.clip(r / 205, 0, 1.12), k


def tone(t, pal):
    """that light in one of the palette's colours; black stays pure black"""
    a, b = pal; t = np.clip(t, 0, 1.1)[..., None]; return np.clip(t * b * (.55 + .45 * t) + a * np.clip(t * 4, 0, 1) * (1 - t), 0, 255)
