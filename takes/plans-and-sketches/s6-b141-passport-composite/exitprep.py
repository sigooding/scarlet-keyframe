# Background plate for the exit frames + hand mattes (everything below the hands' top edge, found by redness).
import cv2, numpy as np, json
W="/tmp/claude-0/s/839781452299/scratchpad/s6/passport"
def fr(f): return cv2.imread(f"{W}/frames/{f:04d}.png").astype(np.float32)
yy,xx=np.mgrid[0:720,0:1280]
bg=fr(241).copy(); b230=fr(230)
use230=(xx>1060)
bg[use230]=b230[use230]
hole=((xx>895)&(xx<=1060)&(yy>=455)).astype(np.uint8)*255
bg=cv2.inpaint(np.clip(bg,0,255).astype(np.uint8),hole,7,cv2.INPAINT_TELEA).astype(np.float32)
np.save(f"{W}/bg-exit.npy",bg); cv2.imwrite(f"{W}/bg-exit.png",bg.astype(np.uint8))
def hand_matte(f):
    im=cv2.imread(f"{W}/frames/{f:04d}.png")
    a=cv2.GaussianBlur(cv2.cvtColor(im,cv2.COLOR_BGR2LAB).astype(np.float32)[...,1],(0,0),1.2)
    m=(a>132.0).astype(np.uint8); m[:385]=0
    m=cv2.morphologyEx(m,cv2.MORPH_OPEN,np.ones((3,3),np.uint8))
    n,lab,st,_=cv2.connectedComponentsWithStats(m)
    keep=np.zeros_like(m)
    for i in range(1,n):
        if st[i,4]>500: keep[lab==i]=1
    top=np.full(1280,np.nan,np.float32)
    for x in range(1280):
        r=np.where(keep[:,x]>0)[0]
        if len(r): top[x]=r.min()
    # smooth the top edge where defined
    ok=np.isfinite(top); t=top.copy()
    if ok.sum()>3:
        idx=np.where(ok)[0]; t[~ok]=np.interp(np.where(~ok)[0],idx,top[idx])
        tm=np.array([np.median(t[max(0,i-6):i+7]) for i in range(1280)],np.float32)
        tm=cv2.GaussianBlur(tm.reshape(1,-1),(0,0),sigmaX=3,sigmaY=0.1).ravel()
        # only keep columns that have hand pixels (with a little margin)
        okd=cv2.dilate(ok.astype(np.uint8).reshape(1,-1),np.ones((1,9),np.uint8)).ravel()>0
        tm[~okd]=np.nan; top=tm
    d=np.where(np.isfinite(top)[None,:],yy-top[None,:],-1e3)
    hm=np.clip(d/4.0+0.5,0,1).astype(np.float32)        # soft edge ~4px (blurred hands)
    return hm,top
TOPS={}
for f in range(234,241):
    hm,top=hand_matte(f); np.save(f"{W}/hand-exit-{f}.npy",hm.astype(np.float16)); TOPS[f]=top
tiles=[]
for f in range(235,241):
    im=cv2.imread(f"{W}/frames/{f:04d}.png").astype(np.float32); m=np.load(f"{W}/hand-exit-{f}.npy").astype(np.float32)
    vis=im*(1-0.45*m[...,None])+np.dstack([m*0,m*0,m*255])*0.45
    tiles.append(cv2.resize(np.clip(vis[150:560,700:1280],0,255).astype(np.uint8),None,fx=0.55,fy=0.55))
cv2.imwrite(f"{W}/hand-exit.jpg",np.vstack([np.hstack(tiles[i:i+3]) for i in (0,3)]),[cv2.IMWRITE_JPEG_QUALITY,85])
