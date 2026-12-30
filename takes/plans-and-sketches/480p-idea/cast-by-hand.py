"""Two cast pictures for "She pulls him in", made by hand from pictures the film already has (no credits):
Jack's cut head with the dark grey shirt he wears in the bathroom right after, and Vera in her cream roll-neck on plain grey.
python -I cast-by-hand.py <selfie_multiclass.tflite> <img folder>"""
import sys, numpy as np, cv2, mediapipe as mp
from mediapipe.tasks import python as mpp
from mediapipe.tasks.python import vision
model, P = sys.argv[1:3]
im = cv2.imread(P + '/cast/nw_jack/coat-head-cut.jpg'); h, w = im.shape[:2]; k = w / 1288
lab = cv2.cvtColor(im, cv2.COLOR_BGR2LAB).astype(np.float32); a, b = lab[..., 1] - 128, lab[..., 2] - 128
pts = [(554, 408), (566, 412), (582, 470), (600, 528), (618, 572), (642, 622), (666, 676), (690, 642), (714, 592), (734, 532), (748, 470), (756, 412), (764, 408),
       (772, 470), (768, 540), (762, 600), (750, 719), (578, 719), (566, 600), (556, 520), (552, 470)]
m = np.zeros((h, w), np.uint8); cv2.fillPoly(m, [(np.array(pts) * k).astype(np.int32)], 1)
m = cv2.dilate(m, np.ones((9, 9))) * ((a < 10) & (b < 27)).astype(np.uint8)
m = cv2.GaussianBlur(cv2.morphologyEx(m, cv2.MORPH_CLOSE, np.ones((15, 15))).astype(np.float32), (0, 0), 1.6)[..., None]
g = cv2.cvtColor(im, cv2.COLOR_BGR2GRAY).astype(np.float32)[..., None] / 255
dark = (g ** 1.15) * np.float32([66, 62, 60]) + 5
cv2.imwrite(P + '/cast/nw_jack/coat-head-cut-dark-shirt.jpg', np.clip(im * (1 - m) + dark * m, 0, 255).astype(np.uint8), [cv2.IMWRITE_JPEG_QUALITY, 92])
seg = vision.ImageSegmenter.create_from_options(vision.ImageSegmenterOptions(base_options=mpp.BaseOptions(model_asset_path=model), output_confidence_masks=True))
def cut(src, box, out, up=1.0, keep=None):
    x0, y0, W, H = box; c = cv2.imread(P + src)[y0:y0 + H, x0:x0 + W]
    r = seg.segment(mp.Image(image_format=mp.ImageFormat.SRGB, data=cv2.cvtColor(c, cv2.COLOR_BGR2RGB)))
    A = cv2.resize(1 - r.confidence_masks[0].numpy_view().astype(np.float32).squeeze(), (W, H), interpolation=cv2.INTER_CUBIC); A = np.clip((A - .35) / .4, 0, 1)
    if keep is not None:
        z = np.zeros((H, W), np.uint8); cv2.fillPoly(z, [np.int32(keep)], 1); A = A * cv2.GaussianBlur(z.astype(np.float32), (0, 0), 3)
    n, L, st, _ = cv2.connectedComponentsWithStats((A > .5).astype(np.uint8)); big = 1 + st[1:, cv2.CC_STAT_AREA].argmax()
    A = A * cv2.GaussianBlur((L == big).astype(np.float32), (0, 0), 2); A = cv2.GaussianBlur(cv2.erode(A, np.ones((3, 3))), (0, 0), 1.2)[..., None]
    grey = np.float32([112, 112, 112]) * (1.12 - .25 * np.linspace(0, 1, H)[:, None, None]) * np.ones((H, W, 1), np.float32)
    o = np.clip(c.astype(np.float32) * A + grey * (1 - A), 0, 255).astype(np.uint8); cv2.imwrite(P + out, o, [cv2.IMWRITE_JPEG_QUALITY, 94])
cut('/s53/467-it-frightens-her.jpg', (250, 0, 720, 770), '/cast/nw_vera/sweater-head.jpg')
