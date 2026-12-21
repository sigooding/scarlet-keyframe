"""Clean the edges of Mara's passport photo for the prop picture public/film/img/props/mara-passport-photo.jpg
(made from the b141 composite's card, mara-clean.png). The card was rectified from a hand-held view, so its
border was broken where fingers covered it, and a fingertip's patch beside her hair left a faint seam.
1. Tone the patch right of her hair to the background grey.
2. Inpaint the thin seam lines (the curve right of her hair, the faint arc left of it).
3. Redraw a straight, even border round the photo (inner photo rect 19..412 x 22..496), which also hides
   the step in the bottom border and the broken right border.
(A fuller refill of the background beside the hair was tried and smeared the hair strands: not used.)
Usage: repair_prop.py <mara-clean.png> <out.png>"""
import sys, cv2, numpy as np
src, out = sys.argv[1], sys.argv[2]
im = cv2.imread(src).astype(np.float32)
H, W = im.shape[:2]
x0, y0, x1, y1 = 19, 22, 412, 496          # inner photo rect (inclusive x0,y0; exclusive x1,y1)

curve = np.array([(412,284),(404,292),(396,298),(388,306),(381,316),(376,328),(373,340),(371,352),(371,366),(372,380)], np.int32)
bump = np.zeros((H, W), np.uint8)
poly = np.vstack([curve, [(372,380),(374,392),(380,402),(412,404),(412,284)]])
cv2.fillPoly(bump, [poly], 255)
bg = np.median(im[200:270, 385:410].reshape(-1,3), 0)
bm = np.median(im[300:380, 395:410].reshape(-1,3), 0)
near = (np.abs(im - bm).max(2) < 16) & (bump > 0)
w = cv2.GaussianBlur(near.astype(np.float32), (0,0), 2.0)[..., None]
im = im - w * (bm - bg)

seam = np.zeros((H, W), np.uint8)
cv2.polylines(seam, [curve], False, 255, 4)
left_arc = np.array([(56,396),(58,384),(61,372),(65,360),(70,348),(75,336),(79,326)], np.int32)
cv2.polylines(seam, [left_arc], False, 255, 3)
im = cv2.inpaint(np.clip(im, 0, 255).astype(np.uint8), seam, 3, cv2.INPAINT_TELEA).astype(np.float32)

border = np.median(im[3:14, 40:400].reshape(-1,3), 0)
rng = np.random.default_rng(7)
card = np.empty_like(im); card[:] = border
card += rng.normal(0, 2.2, card.shape).astype(np.float32)
card = cv2.GaussianBlur(card, (0,0), 0.6)
mask = np.zeros((H, W), np.float32); mask[y0:y1, x0:x1] = 1
mask = cv2.GaussianBlur(mask, (0,0), 0.5)[..., None]
res = im * mask + card * (1 - mask)
edge = np.zeros((H, W), np.float32)
cv2.rectangle(edge, (x0, y0), (x1-1, y1-1), 1.0, 1)
res = res * (1 - 0.10 * edge[..., None])
cv2.imwrite(out, np.clip(res, 0, 255).astype(np.uint8))
