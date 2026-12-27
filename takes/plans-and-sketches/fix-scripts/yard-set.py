"""The yard sheet's four pictures (inn-raid/sheet-yard-raw.jpg) repaired by hand, no credits, into sets/inn-yard-night/:
picture 1 loses a second lamp post and its glow, 4 a gate leaf that hung inwards, and all of them the hard rain dashes the model copied from the 3D layout.
Needs cv2. Run it in an empty folder that holds the four pictures cut from the sheet as p1.png to p4.png (2704 x 1514, from 8,8 and 2728,1538).
Coordinates are on a 1700-wide copy, scaled up. The near views: p2 cropped 1240x698+680+478, p4 cropped 2163x1217+318+175, both to 1920x1080."""
import cv2, numpy as np, sys
K = 2704/1700
def rd(n): return cv2.imread(n).astype(np.float32)
def feather(mask, r): return cv2.GaussianBlur(mask.astype(np.float32), (0,0), r)
def poly(shape, pts):
    m = np.zeros(shape[:2], np.uint8); cv2.fillPoly(m, [np.int32(np.array(pts)*K)], 255); return m/255.

def soften_rain(im, sky, keep=.25, thr=16, w=15):
    """The long bright dashes in the sky (copied from the 3D layout's rain lines) fade back to the fine rain round them."""
    out = im.copy(); k = np.ones((1, w), np.uint8)
    g = im.max(2); op = cv2.morphologyEx(g, cv2.MORPH_OPEN, k)
    streak = ((g - op) > thr).astype(np.uint8)
    n, lab, st, _ = cv2.connectedComponentsWithStats(streak, 8)
    big = np.zeros(n, bool); big[1:] = (st[1:, 3] > 28) & (st[1:, 3] > 2.0*st[1:, 2])
    m = cv2.dilate((big[lab]).astype(np.uint8), np.ones((5,5),np.uint8)).astype(np.float32) * (sky > .5)
    m = cv2.GaussianBlur(m, (0,0), 1.4)[..., None]
    # what lies beside the streak: a sideways copy of the picture, matched in brightness
    side = (np.roll(im, 17, 1) + np.roll(im, -17, 1)) / 2
    fine = side + (np.roll(im, 29, 1) - cv2.GaussianBlur(np.roll(im, 29, 1), (0,0), 6))*.6
    return out*(1-m*(1-keep)) + fine*m*(1-keep)

# ---- picture 1
im = rd('p1.png'); H, W = im.shape[:2]
def clone(im, pts, dx, dy, r=3):
    """Fill the polygon from the picture dx, dy (1700-scale) away, blended at its edge."""
    M = np.float32([[1,0,-dx*K],[0,1,-dy*K]])
    src = cv2.warpAffine(im, M, (W, H), borderMode=cv2.BORDER_REFLECT)
    m = feather(poly(im.shape, pts), r)[..., None]
    return im*(1-m) + src*m
# 2. its glow: bring the sky's slow brightness at the left down to what it is over the house
sky = poly(im.shape, [(0,0),(1700,0),(1700,300),(1380,292),(770,350),(790,440),(660,448),(560,462),(560,500),(0,497)])
post = poly(im.shape, [(205,-5),(140,-5),(60,480),(60,622),(150,622),(160,480)])
seen = sky*(1-(cv2.dilate(post,np.ones((9,9)))>0))
sm = cv2.GaussianBlur(im*seen[...,None], (0,0), 60)/np.maximum(cv2.GaussianBlur(seen.astype(np.float32),(0,0),60),1e-3)[...,None]
ys = np.arange(H); ref = np.stack([np.interp(ys, ys[:int(280*K)], sm[:int(280*K), int(1000*K):int(1500*K), c].mean(1)) for c in range(3)], 1)[:,None,:]
gain = np.clip(ref/np.maximum(sm,1), .2, 1.3)
xs = np.arange(W)/K; w = np.interp(xs, [0,620,900], [1,1,0])[None,:,None]
g = 1 + (gain-1)*w*feather(sky, 6)[...,None]
im = im*g
im = clone(im, [(205,-5),(400,-5),(380,40),(215,40)], 260, 0, 9)   # the lamp's own blown-out head
# 1. the second lamp post, from the top down: sky from its right, then the hills, the fence and the grass
im = clone(im, [(146,-5),(196,-5),(150,300),(142,470),(86,470),(108,250)], 78, 0, 5)
im = clone(im, [(88,462),(146,462),(140,500),(132,560),(132,622),(60,622),(68,560),(84,500)], 80, 3.6, 3)
# the wet mud and grass at the left lose a third of the lamp's shine, fading out to the right
ground = poly(im.shape, [(0,500),(560,560),(700,612),(1700,612),(1700,952),(0,952)])
fall = np.interp(xs, [0,500,1000], [.62,.8,1])[None,:]
im = im*(1 + (fall-1)[...,None]*feather(ground, 12)[...,None])
im = soften_rain(im, sky)
cv2.imwrite('p1-fix.png', np.clip(im,0,255).astype(np.uint8)); cv2.imwrite('p1-fix-s.jpg', cv2.resize(np.clip(im,0,255).astype(np.uint8), (1700, 952), interpolation=cv2.INTER_AREA))

# ---- pictures 2 and 3
box = lambda *v: [(v[0],v[1]),(v[2],v[1]),(v[2],v[3]),(v[0],v[3])]
def save(im, n):
    out = np.clip(im,0,255).astype(np.uint8); cv2.imwrite(n+'.png', out); cv2.imwrite(n+'-s.jpg', cv2.resize(out, (1700, int(1700*out.shape[0]/out.shape[1])), interpolation=cv2.INTER_AREA))
# 2: along the pickup
im = rd('p2.png'); air = poly(im.shape, [(0,0),(1700,0),(1700,452),(1110,480),(900,455),(860,390),(720,385),(640,330),(600,300),(0,155)])
air = air*(1-poly(im.shape, box(1166,140,1212,600)))*(1-poly(im.shape, box(1090,60,1230,200)))
save(soften_rain(im, air), 'p2-fix')
# 3: the gate from outside
im = rd('p3.png'); air = poly(im.shape, [(0,0),(1700,0),(1700,590),(1390,560),(1420,340),(1275,225),(830,398),(790,455),(640,452),(590,430),(580,470),(0,450)])
air = air*(1-poly(im.shape, box(325,0,415,480)))
save(soften_rain(im, air), 'p3-fix')

# ---- picture 4
im = rd('p4.png'); H, W = im.shape[:2]; src0 = im.copy()
def put(im, box, to, r=3, src=None, flip=False):
    """Copy a box (x0,y0,x1,y1) of the picture over another box, stretched to it, blended at the edges."""
    src = src0 if src is None else src
    a = [int(round(v*K)) for v in box]; b = [int(round(v*K)) for v in to]
    p = src[a[1]:a[3], a[0]:a[2]]
    if flip: p = p[:, ::-1]
    p = cv2.resize(p, (b[2]-b[0], b[3]-b[1]), interpolation=cv2.INTER_CUBIC)
    lay = im.copy(); lay[b[1]:b[3], b[0]:b[2]] = p
    m = np.zeros((H, W), np.float32); m[b[1]:b[3], b[0]:b[2]] = 1
    e = int(r*2*K); 
    if e: m = cv2.erode(m, np.ones((e, e)))
    m = cv2.GaussianBlur(m, (0,0), r*K/2)[..., None]
    return im*(1-m) + lay*m
# the leaf that had swung inwards, against the truck's way: the fence runs on to the gatepost instead
# 1. fence, field and grass from the stretch left of it (between the fence posts), carried on to the gatepost
im = put(im, (292,440,434,640), (428,440,520,640), 2)
im = put(im, (292,440,434,640), (512,440,604,640), 2)
# 2. the grass in front of the fence, and the leaf's long shadow
im = put(im, (20,600,190,722), (170,606,345,728), 8)
im = put(im, (20,606,190,722), (320,606,500,722), 8)
im = put(im, (60,612,150,690), (470,612,570,690), 8)
# 3. the gatepost without the leaf's cut ends: the other gatepost's plain wood
im = put(im, (1063,452,1091,636), (603,452,631,642), 1.2)
box = lambda *v: [(v[0],v[1]),(v[2],v[1]),(v[2],v[3]),(v[0],v[3])]
air = poly(im.shape, box(0,0,1700,640))
for b in [(1276,0,1330,660),(596,440,730,650),(1000,440,1096,640),(256,470,292,650),(1326,470,1360,640),(1578,470,1614,640),(1200,0,1290,20),(720,530,780,580)]:
    air = air*(1-poly(im.shape, box(*b)))
im = soften_rain(im, air)
out = np.clip(im,0,255).astype(np.uint8); cv2.imwrite('p4-fix.png', out); cv2.imwrite('p4-fix-s.jpg', cv2.resize(out, (1700, 952), interpolation=cv2.INTER_AREA))
im = cv2.imread('p4-fix.png')
m = poly(im.shape, [(727,533),(748,533),(775,556),(775,577),(760,577),(727,556)]) + poly(im.shape, [(652,556),(661,556),(661,646),(652,646)])
m = (np.clip(m,0,1)*255).astype(np.uint8)
out = cv2.inpaint(im, m, 9, cv2.INPAINT_TELEA)
rng = np.random.default_rng(1); n = cv2.GaussianBlur(rng.normal(0,14,im.shape[:2]).astype(np.float32),(0,0),1.2)[...,None]
out = np.clip(out + n*(cv2.GaussianBlur(m,(0,0),3)/255.)[...,None],0,255).astype(np.uint8)
cv2.imwrite('p4-fix.png', out)
print('bottom rows', out[-6:, 800:1800].mean((1,2)).round(1), 'near crop bottom', out[1380:1392, 800:1800].mean((1,2)).round(1))
