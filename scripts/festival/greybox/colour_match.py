# Match a new picture's colours to the film's own frames (Lab space), two ways, for a look test.
import sys, numpy as np
from PIL import Image
def srgb_to_lab(rgb):
    c = rgb / 255.0
    c = np.where(c <= 0.04045, c / 12.92, ((c + 0.055) / 1.055) ** 2.4)
    M = np.array([[0.4124564, 0.3575761, 0.1804375], [0.2126729, 0.7151522, 0.0721750], [0.0193339, 0.1191920, 0.9503041]])
    xyz = c @ M.T / np.array([0.95047, 1.0, 1.08883])
    f = np.where(xyz > 0.008856, np.cbrt(xyz), 7.787 * xyz + 16 / 116)
    L = 116 * f[..., 1] - 16; a = 500 * (f[..., 0] - f[..., 1]); b = 200 * (f[..., 1] - f[..., 2])
    return np.stack([L, a, b], -1)
def lab_to_srgb(lab):
    L, a, b = lab[..., 0], lab[..., 1], lab[..., 2]
    fy = (L + 16) / 116; fx = fy + a / 500; fz = fy - b / 200
    f = np.stack([fx, fy, fz], -1)
    xyz = np.where(f ** 3 > 0.008856, f ** 3, (f - 16 / 116) / 7.787) * np.array([0.95047, 1.0, 1.08883])
    Mi = np.array([[3.2404542, -1.5371385, -0.4985314], [-0.9692660, 1.8760108, 0.0415560], [0.0556434, -0.2040259, 1.0572252]])
    c = np.clip(xyz @ Mi.T, 0, 1)
    c = np.where(c <= 0.0031308, 12.92 * c, 1.055 * c ** (1 / 2.4) - 0.055)
    return np.clip(c * 255 + 0.5, 0, 255).astype(np.uint8)
def load(p, size=None):
    im = Image.open(p).convert('RGB')
    if size: im = im.resize(size, Image.LANCZOS)
    return np.asarray(im).astype(np.float64)
def bands(lab):
    L = lab[..., 0]
    w = [np.clip(1 - L / 30, 0, 1), np.clip(1 - np.abs(L - 40) / 25, 0, 1), np.clip((L - 45) / 30, 0, 1)]
    return w
src_p, out_dir, *tgts = sys.argv[1:]
src = srgb_to_lab(load(src_p))
T = np.concatenate([srgb_to_lab(load(t, (960, 540))).reshape(-1, 3) for t in tgts])
S = src.reshape(-1, 3)
print('src L/a/b mean', S.mean(0).round(1), 'std', S.std(0).round(1))
print('tgt L/a/b mean', T.mean(0).round(1), 'std', T.std(0).round(1))
# 1) global Reinhard, at a given strength
def reinhard(k):
    out = (src - S.mean(0)) * (T.std(0) / S.std(0)) + T.mean(0)
    return src + k * (out - src)
# 2) tint by band: move a/b of shadows, mids and highlights to the film's, and match L's spread
def banded(k):
    out = src.copy()
    Ls, Lt = src[..., 0], T[:, 0]
    out[..., 0] = (Ls - Ls.mean()) * (Lt.std() / Ls.std()) + Lt.mean()
    ws = bands(src); wt = bands(T[None])
    for wsi, wti in zip(ws, wt):
        wti = wti[0]
        for ch in (1, 2):
            ds = (src[..., ch] * wsi).sum() / wsi.sum(); dt = (T[:, ch] * wti).sum() / wti.sum()
            out[..., ch] += wsi * (dt - ds) / np.maximum(sum(ws), 1e-6) * 1.0
    return src + k * (out - src)
import os
for name, lab in [('reinhard-100', reinhard(1.0)), ('reinhard-70', reinhard(0.7)), ('banded-100', banded(1.0)), ('banded-80', banded(0.8))]:
    rgb = lab_to_srgb(lab); Image.fromarray(rgb).save(os.path.join(out_dir, name + '.png'))
    r = srgb_to_lab(rgb.astype(np.float64)).reshape(-1, 3)
    print(name, 'mean', r.mean(0).round(1), 'std', r.std(0).round(1), 'rgb mean', rgb.reshape(-1, 3).mean(0).round(0))
