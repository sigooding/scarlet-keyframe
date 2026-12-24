import sys, numpy as np
from multiprocessing import Pool
from PIL import Image
S = sys.argv[1]; sys.path.insert(0, S)
from matte import dress_mask, gauss, closing, blur
LW = np.array([.3, .59, .11], np.float32)
KEYS = [(1, .16, .30), (17, .18, .44), (24, .24, .50), (34, .32, .62), (46, .37, .67), (70, .36, .68), (84, .40, .72), (127, .40, .80)]
def box(f):
    fs = [k[0] for k in KEYS]
    return (float(np.interp(f, fs, [k[1] for k in KEYS])), .08, float(np.interp(f, fs, [k[2] for k in KEYS])), .995)
def weight(f):                      # frame 1 is the shot's first: dry at the doors, wet again as she runs
    t = (f-1)/24.0
    return float(np.interp(t, [0, 2.1, 3.3, 4.4], [1, 1, .55, 0]))
def one(f):
    a = np.asarray(Image.open(f"{S}/hd/{f:03d}.png").convert("RGB")).astype(np.float32); w = weight(f)
    if w > 0:
        x0, y0, x1, y1 = box(f); H, W = a.shape[:2]
        cx0, cx1 = max(0, int(x0*W)-90), min(W, int(x1*W)+90); c = a[:, cx0:cx1]
        bx = ((x0*W-cx0)/c.shape[1], y0, (x1*W-cx0)/c.shape[1], y1)
        core = (gauss(dress_mask(c, bx), 2) > .45).astype(np.float32)
        body = np.clip(gauss(closing(core, 21), 2)*1.6-.4, 0, 1)
        wg = core+1e-4; base = blur(c*wg[..., None], 26)/gauss(wg, 26)[..., None]
        lum, bl = c @ LW, base @ LW; ov = np.clip(lum-bl, 0, None); knee = bl*.55+3
        newl = np.minimum(lum, bl) + np.minimum(ov, knee)*.62 + np.clip(ov-knee, 0, None)*.10
        tgt = base*(newl/np.maximum(bl, 1))[..., None]
        sat = np.clip((lum-bl*1.02)/(bl*.35+3), 0, 1)
        cs = blur(c, 1); pink = (cs[..., 2]-cs[..., 1])/np.maximum(cs[..., 0], 8)     # cloth and its glare lean pink, skin leans orange
        gate = np.clip((pink+.03)/.05, 0, 1); gate = np.clip(gauss(gate, 1), 0, 1)
        m = (body*sat*gate*w)[..., None]
        a = a.copy(); a[:, cx0:cx1] = c*(1-m)+tgt*m
    Image.fromarray(np.clip(a+.5, 0, 255).astype(np.uint8)).save(f"{S}/out/{f:03d}.png", compress_level=1)
if __name__ == "__main__":
    n = int(sys.argv[2])
    with Pool(4) as p: p.map(one, range(1, n+1), chunksize=4)
    tiles = []
    for f in (10, 20, 28, 38, 50, 62, 74, 86, 98, 110):
        for d in ("hd", "out"):
            im = Image.open(f"{S}/{d}/{f:03d}.png").convert("RGB"); W, H = im.size
            x0, _, x1, _ = box(f); cx = (x0+x1)/2*W; w, h = 640, 960
            l = int(min(max(0, cx-w/2), W-w)); tiles.append(im.crop((l, 70, l+w, 70+h)).resize((320, 480), Image.LANCZOS))
    sh = Image.new("RGB", (320*6, 480*4))
    for i, t in enumerate(tiles): sh.paste(t, ((i % 6)*320, (i//6)*480))
    sh.save(f"{S}/matte2.jpg", quality=90)
