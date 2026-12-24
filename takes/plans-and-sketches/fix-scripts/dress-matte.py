# Take the wet glare off the silk: inside the dress only, bright washed-out pixels go back to the dress's own wine red.
import sys, numpy as np
from PIL import Image, ImageFilter
def closing(m, r):
    im = Image.fromarray((m*255).astype(np.uint8)); k = 2*r+1
    small = im.resize((im.width//3, im.height//3), Image.BILINEAR); ks = max(3, (k//3)|1)
    c = small.filter(ImageFilter.MaxFilter(ks)).filter(ImageFilter.MinFilter(ks)).resize(im.size, Image.BILINEAR)
    return np.asarray(c).astype(np.float32)/255
def blur(a, r):
    if a.ndim == 2: return np.asarray(Image.fromarray(a.astype(np.float32), "F").filter(ImageFilter.GaussianBlur(r))) if False else gauss(a, r)
    return np.stack([gauss(a[..., i], r) for i in range(a.shape[2])], 2)
def gauss(a, r):
    # three box passes
    k = int(r)*2+1; p = k//2
    for _ in range(3):
        for ax in (0, 1):
            q = np.pad(a, [(p+1, p) if i == ax else (0, 0) for i in range(2)], mode="edge").cumsum(ax, dtype=np.float64)
            a = ((np.take(q, range(k, q.shape[ax]), ax) - np.take(q, range(0, q.shape[ax]-k), ax))/k).astype(np.float32)
    return a
def dress_mask(a, box):
    R, G, B = a[..., 0], a[..., 1], a[..., 2]
    m = (R > 26) & (G < 0.56*R) & (B < 0.86*R) & (B > 0.30*R) & (R < 190)
    H, W = R.shape; keep = np.zeros_like(m); x0, y0, x1, y1 = box
    keep[int(y0*H):int(y1*H), int(x0*W):int(x1*W)] = True
    return (m & keep).astype(np.float32)
def matte(a, box, w):
    core = dress_mask(a, box); core = (gauss(core, 2) > 0.45).astype(np.float32)
    body = closing(core, 21); body = np.clip(gauss(body, 2)*1.6-0.4, 0, 1)
    # the dress's own colour round each point
    wgt = core + 1e-4; base = blur(a*wgt[..., None], 26)/gauss(wgt, 26)[..., None]
    lum = a @ np.array([.3, .59, .11], np.float32); bl = base @ np.array([.3, .59, .11], np.float32)
    lim = bl*1.55 + 4
    over = np.clip(lum - lim, 0, None)
    newl = np.minimum(lum, lim) + over*0.16
    target = base * (newl/np.maximum(bl, 1))[..., None]
    sat = np.clip((lum - bl*1.2)/(bl*0.9+4), 0, 1)          # only the brighter-than-cloth pixels change
    m = (body*sat*w)[..., None]
    return a*(1-m) + target*m, body
if __name__ == "__main__":
    S = sys.argv[1]
    tests = [(17, (0.18, 0.12, 0.44, 0.86)), (24, (0.24, 0.08, 0.50, 0.86)), (34, (0.32, 0.10, 0.62, 0.99)), (46, (0.38, 0.10, 0.66, 0.99)), (58, (0.38, 0.10, 0.66, 0.99)), (70, (0.36, 0.10, 0.68, 0.99))]
    tiles = []
    for f, box in tests:
        a = np.asarray(Image.open(f"{S}/hd/{f:03d}.png").convert("RGB")).astype(np.float32)
        b, body = matte(a, box, 1.0); H, W = a.shape[:2]
        cx = (box[0]+box[2])/2; x0 = int(max(0, cx*W-240*1.3)); y0 = int(0.10*H); w, h = int(480*1.3), int(720*1.3)
        for im in (a, b): tiles.append(Image.fromarray(np.clip(im, 0, 255).astype(np.uint8)).crop((x0, y0, x0+w, min(H, y0+h))).resize((320, int(320*(min(H, y0+h)-y0)/w)), Image.LANCZOS))
    hh = max(t.height for t in tiles); sheet = Image.new("RGB", (320*6, hh*2))
    for i, t in enumerate(tiles): sheet.paste(t, ((i % 6)*320, (i//6)*hh))
    sheet.save(f"{S}/matte.jpg", quality=92); print(sheet.size)
