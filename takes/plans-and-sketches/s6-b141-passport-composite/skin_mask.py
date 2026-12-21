# Step 0b: mask Vera's finger (bottom left) and thumb (right) where they cover Mara's photo, for clean_photo4.py.
import cv2, numpy as np
W="/tmp/claude-0/s/839781452299/scratchpad/s6/passport"
r=cv2.imread(f"{W}/mara-rect-raw.png").astype(np.float32)
B,G,R=r[...,0],r[...,1],r[...,2]
h,w=r.shape[:2]
def poly(pts):
    m=np.zeros((h,w),np.uint8); cv2.fillPoly(m,[np.int32(pts)],255); return m>0
regionL=cv2.dilate(poly([(0,346),(22,348),(48,362),(72,383),(90,408),(101,438),(108,468),(114,498),(121,524),(0,524)]).astype(np.uint8),np.ones((15,15),np.uint8))>0
regionR=cv2.dilate(poly([(436,262),(408,268),(386,284),(372,306),(365,338),(367,370),(376,396),(391,416),(410,430),(436,436)]).astype(np.uint8),np.ones((15,15),np.uint8))>0
skin=((R-G)>12)&((R-B)>35)&(regionL|regionR)
sk=cv2.morphologyEx(skin.astype(np.uint8)*255,cv2.MORPH_CLOSE,np.ones((7,7),np.uint8))
n,lab,st,_=cv2.connectedComponentsWithStats(sk)
keep=np.zeros_like(sk)
for i in range(1,n):
    if st[i,cv2.CC_STAT_AREA]>300: keep[lab==i]=255
cnts,_=cv2.findContours(keep,cv2.RETR_EXTERNAL,cv2.CHAIN_APPROX_NONE)
filled=np.zeros_like(keep); cv2.drawContours(filled,cnts,-1,255,-1)
np.save(f"{W}/skin.npy",filled>0)
