"""Picture sheet 2's three car park pictures (inn-raid/sheet-2-raw.jpg) put right by hand, no credits, for sets/inn-car-park-night/.
The sheet drew another inn (tiled roof, no board, narrow doors) and another cream car. Here the inn and Jack's car are the film's own:
the front from alive-s31-the-inn.mp4 (1 s), its side view from festival/inn-raid/01-three-black-cars.jpg, the car from alive-inn-jack-arrives-1.mp4 (5 s).
Needs cv2. Run it in an empty folder that holds p1.png to p3.png (the sheet's top row, 1800 x 1012), front.png, still.png and car.png; coordinates are 1920 x 1080."""
import cv2, numpy as np
W, H = 1920, 1080
rd = lambda n: cv2.resize(cv2.imread(n), (W, H), interpolation=cv2.INTER_LANCZOS4).astype(np.float32)
def poly(*rings, r=1.2):
    m = np.zeros((H, W), np.uint8)
    for p in rings: cv2.fillPoly(m, [np.int32(p)], 255)
    return cv2.GaussianBlur(m.astype(np.float32)/255, (0, 0), r)[..., None]
warp = lambda im, M: cv2.warpAffine(im, np.float32(M), (W, H), flags=cv2.INTER_CUBIC, borderMode=cv2.BORDER_REFLECT)
over = lambda a, b, m: a*(1-m) + b*m
def save(n, im):
    cv2.imwrite(n, np.clip(im, 0, 255).astype(np.uint8), [cv2.IMWRITE_JPEG_QUALITY, 93])

# Jack's car, cut out of the frame where it stands parked, nose out; its plate blanked
CAR = [(576,832),(578,823),(587,755),(611,746),(646,727),(640,702),(637,682),(663,682),(665,702),(657,724),(705,711),(799,688),(808,683),(893,589),(916,579),(987,569),(1105,563),(1205,563),(1255,572),
       (1284,596),(1319,648),(1364,652),(1387,664),(1396,702),(1399,729),(1390,749),(1352,770),(1346,808),(1331,849),(1311,867),(1284,864),(1266,841),(1099,882),(1090,902),(1072,938),(1049,949),(1028,938),
       (1000,905),(978,917),(916,920),(787,905),(658,888),(622,867),(605,849)]
SHADOW = [(585,860),(640,915),(790,945),(1000,972),(1085,972),(1240,915),(1375,875),(1385,820),(1300,800),(1100,800),(700,800)]
car = rd('car.png'); plate = poly([(701,861),(776,871),(783,907),(706,898)], r=1)
car = over(car, np.full_like(car, 1)*np.float32([118,124,122]), plate)
def park(ground, M, dark=.12, gain=1.0):
    sh = cv2.warpAffine(poly(SHADOW, r=12), np.float32(M), (W, H)); m = cv2.warpAffine(poly(CAR), np.float32(M), (W, H))
    g = ground*(1-(1-dark)*sh[..., None]); return over(g, warp(car, M)*gain, m[..., None])

# 3. between the parked cars: the film's front, the sheet's black car at the left, Jack's car at the right (mirrored: we see its other side)
K = 1.167; out = warp(rd('front.png'), [[K,0,-155],[0,K,-51]])
BLACK = [(0,617),(118,612),(247,614),(353,622),(412,626),(435,633),(465,658),(500,696),(519,718),(556,715),(565,722),(563,742),(606,746),(623,764),(626,796),(634,802),(632,841),(618,867),(615,905),(603,941),(588,952),(565,946),(553,914),(459,975),(329,1079),(0,1079)]
out *= 1-.8*poly([(330,1079),(470,960),(560,900),(640,930),(610,1000),(500,1079)], r=14)
p3 = rd('p3.png'); g = p3.mean(2, keepdims=True)
black = (p3*.45 + g*.55)*np.float32([.86,.78,.72])
out = over(out, black, poly(BLACK)); out = park(out, [[-K,0,2763],[0,K,-51]])
save('between-the-cars.jpg', out)

# 1. from the roadside: the film's inn over the sheet's, Jack's car before its right-hand end
p1, st = rd('p1.png'), rd('still.png')
HM = cv2.getPerspectiveTransform(np.float32([(1112,352),(1872,200),(1872,672),(1112,606)]), np.float32([(985,362),(1835,165),(1835,712),(985,668)]))
inn = cv2.warpPerspective(st, HM, (W, H), flags=cv2.INTER_CUBIC, borderMode=cv2.BORDER_REPLICATE)
hood = cv2.warpPerspective(poly([(980,530),(1105,540),(1150,585),(1212,612),(1214,664),(980,690)], r=2), HM, (W, H))
wall = poly([(925,364),(1100,312),(1500,208),(1850,112),(1919,104),(1919,715),(1835,716),(1560,705),(1365,694),(1160,680),(960,676),(925,600)], r=5)
roof = poly([(945,366),(1108,272),(1500,166),(1872,66),(1919,66),(1919,130),(1850,150),(1100,330)], r=2)
out = over(p1, cv2.GaussianBlur(p1, (0,0), 5)*np.float32([.42,.40,.38]), roof)   # its tiles go dark, like the film's tin
out = over(out, out*np.float32([.42,.37,.32]), poly([(930,480),(1165,480),(1165,682),(930,675)], r=5))
gravel = warp(p1, [[1,0,560],[0,1,0]])*np.interp(np.arange(W), [1300,1919], [.95,.5])[None, :, None]
out = over(out, gravel, poly([(1370,690),(1560,700),(1919,710),(1919,870),(1370,860)], r=22))
out = over(out, inn, wall*(1-hood[..., None]))
s = .60; out = park(out, [[s,0,1010],[0,s,268]], gain=.95)
save('from-the-road.jpg', out)

# 2. from Jack's window: his car stands nose out, so its wing mirror goes and the glass we see is the rear window
p2 = rd('p2.png'); save('from-jacks-window.jpg', over(p2, warp(p2, [[1,0,-64],[0,1,-30]]), poly([(290,880),(338,880),(338,940),(300,944),(287,915)], r=3)))
