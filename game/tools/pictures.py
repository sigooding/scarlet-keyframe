"""The walk's map (the city from above, by its own light) and the film stills for each place.
Run: python pictures.py <exported map> <baked light.npz> <repo>/public/film/img <repo>/game/stage-one/img"""
import os, sys
import numpy as np
from PIL import Image, ImageFilter
from bake_common import *
import bake_common as bc, extras
WORLD, BAKE, FILM, OUT = sys.argv[1:5]; os.makedirs(OUT, exist_ok=True)
# ---- stills: the same pictures the plan uses, large enough to fill a screen
STILLS = {'lane': 's1/383-the-empty-lane.jpg', 'bar': 's2/19-the-bar.jpg', 'mara': 's14/361-the-wall-of-drawings.jpg', 'vera': 's3/29-apartment-block.jpg', 'office': 's10/412-pressed-against-the-railway.jpg', 'hotel': 's66/233-waiting-for-someone.jpg', 'run': 'vera_run_new/73-03-she-runs.jpg', 'police': 's6/51-the-interview-room.jpg', 'toto': 's53a/297-the-glass-office.jpg', 'hive': 's15/432-the-hive.jpg', 'kaneko': 's17/187-you-got-old.jpg', 'road': 's70/394-between-the-pillars.jpg', 'arches': 's22/439-under-the-arch.jpg', 'lockers': 's63/63-00-the-locker-room.jpg', 'kurose': 's83/317-the-envelope-on-the-glass.jpg', 'avenue': 's77a/1290-predawn-avenue.jpg', 'station': 's25a/287-breakfast.jpg'}
if FILM != '-':
    for k, f in STILLS.items(): im = Image.open(f'{FILM}/{f}').convert('RGB'); im.thumbnail((1600, 900), Image.LANCZOS); im.save(f'{OUT}/{k}.webp', quality=74, method=6)
    for k, f, x, y, hh in (('jack', 's16/248-exactly-the-drawing.jpg', .045, .06, .80), ('vera', 'vera_run_new/73-12-the-crossing-chimes.jpg', .245, .12, .74), ('mara', 's2/23-behind-the-counter.jpg', .195, .24, .66)):
        im = Image.open(f'{FILM}/{f}').convert('RGB'); H = im.height * hh; X, Y = im.width * x, im.height * y; im.crop((int(X), int(Y), int(X + H * .8), int(Y + H))).resize((480, 600), Image.LANCZOS).save(f'{OUT}/who-{k}.webp', quality=78, method=6)
if len(sys.argv) > 5: sys.exit()      # stills only
# ---- the map, 5 dots a metre
W = World(WORLD); extras.add(W); B = np.load(BAKE); keep = W.keep & ~W.train; ids = np.flatnonzero(keep); bc.scene(W.P, W.I[keep]); S = 6; X0, X1, Z0, Z1 = -106, 106, -126, 126; w, h = (X1 - X0) * S, (Z1 - Z0) * S
X, Z = np.meshgrid(X0 + (np.arange(w) + .5) / S, Z0 + (np.arange(h) + .5) / S); o = np.stack([X.ravel(), np.full(X.size, 90.), Z.ravel()], 1).astype('f4'); t, p = bc.hit(o, np.tile(np.array([[0, -1, 0]], 'f4'), (len(o), 1))); y = np.where(p >= 0, 90 - t, -1).reshape(h, w)
# light on the ground: the bounced light a metre up
GX, GY, GZ = B['GX'], B['GY'], B['GZ']; n = (len(GX), len(GY), len(GZ)); L = B['L0']; print(n, len(L), GY[:4])
order = [q for q in ((1, 2, 0), (2, 1, 0), (1, 0, 2), (0, 1, 2), (0, 2, 1), (2, 0, 1)) if True][0]; V = L.reshape(n[1], n[2], n[0], 3) if len(L) == n[0] * n[1] * n[2] else None
k = int(np.argmin(np.abs(GY - 1.5))); G = V[k]; fx = np.clip((X[0] - GX[0]) / (GX[1] - GX[0]), 0, n[0] - 1.001); fz = np.clip((Z[:, 0] - GZ[0]) / (GZ[1] - GZ[0]), 0, n[2] - 1.001); i, j = fx.astype(int), fz.astype(int); a, b = (fx - i)[None, :, None], (fz - j)[:, None, None]
g = (G[j][:, i] * (1 - a) + G[j][:, i + 1] * a) * (1 - b) + (G[j + 1][:, i] * (1 - a) + G[j + 1][:, i + 1] * a) * b; g = np.maximum(g, 0); lum = g.mean(2, keepdims=True); g = lum + (g - lum) * 1.5; g = np.clip(g, 0, None); g = g / (g + .16)
street = (y < .6)[..., None]; roof = np.array([.060, .092, .112]) + .055 * np.clip(y / 30, 0, 1)[..., None] + .02 * np.sin(y * 7)[..., None] * (y > 2)[..., None]
img = np.where(street, np.array([.085, .125, .150]) + g * np.array([.95, .90, .85]) * .62, roof)
e = np.abs(np.diff(y, axis=0, prepend=y[:1])) + np.abs(np.diff(y, axis=1, prepend=y[:, :1])); edge = np.clip((e - .8) / 3, 0, 1)[..., None]; img = img * (1 - .5 * edge) + np.array([.30, .40, .45]) * .32 * edge
out = np.maximum(np.maximum(np.abs(X) - 104, np.abs(Z) - 124), 0)[..., None]; img = img * np.clip(1 - out / 3, 0, 1)
im = Image.fromarray((np.clip(img, 0, 1) ** (1 / 1.25) * 255).astype('u1')); im = im.resize((w * 5 // 6, h * 5 // 6), Image.LANCZOS); im.save(f'{OUT}/map.webp', quality=80, method=6); print(im.size, {f: round(os.path.getsize(f'{OUT}/{f}') / 1e3) for f in sorted(os.listdir(OUT))})
