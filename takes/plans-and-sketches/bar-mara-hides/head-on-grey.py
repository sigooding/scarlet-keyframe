"""The journalist on plain grey, like the other cast heads: his own frame from the film, the room behind him taken out. No credits."""
import sys, numpy as np, cv2, mediapipe as mp
from mediapipe.tasks import python as mpp
from mediapipe.tasks.python import vision
model, src, out = sys.argv[1:4]; x0, y0, w, h = map(int, sys.argv[4:8])
im = cv2.imread(src)[y0:y0 + h, x0:x0 + w]
seg = vision.ImageSegmenter.create_from_options(vision.ImageSegmenterOptions(base_options=mpp.BaseOptions(model_asset_path=model), output_confidence_masks=True, output_category_mask=False))
r = seg.segment(mp.Image(image_format=mp.ImageFormat.SRGB, data=cv2.cvtColor(im, cv2.COLOR_BGR2RGB)))
a = 1 - r.confidence_masks[0].numpy_view().astype(np.float32).squeeze()
a = cv2.resize(a, (w, h), interpolation=cv2.INTER_CUBIC); a = np.clip((a - .35) / .4, 0, 1)
n, lab, st, _ = cv2.connectedComponentsWithStats((a > .5).astype(np.uint8)); keep = 1 + st[1:, cv2.CC_STAT_AREA].argmax(); a *= cv2.GaussianBlur((lab == keep).astype(np.float32), (0, 0), 2)
a = cv2.GaussianBlur(cv2.erode(a, np.ones((3, 3))), (0, 0), 1.2)[..., None]
yy = np.linspace(0, 1, h)[:, None, None]; grey = np.float32([112, 112, 112]) * (1.12 - .25 * yy) * np.ones((h, w, 1), np.float32)
o = im.astype(np.float32) * a + grey * (1 - a); cv2.imwrite(out, np.clip(o, 0, 255).astype(np.uint8), [cv2.IMWRITE_JPEG_QUALITY, 95])
