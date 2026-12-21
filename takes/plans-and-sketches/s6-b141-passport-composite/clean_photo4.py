import cv2, numpy as np
W="/tmp/claude-0/s/839781452299/scratchpad/s6/passport"
r8=cv2.imread(f"{W}/mara-rect-raw.png"); r=r8.astype(np.float32)
h,w=r.shape[:2]
yy,xx=np.mgrid[0:h,0:w].astype(np.float32)
E=lambda k: cv2.getStructuringElement(cv2.MORPH_ELLIPSE,(k,k))
skin=np.load(f"{W}/skin.npy")
hole=cv2.dilate(skin.astype(np.uint8),E(15))>0
g=r.mean(2)
L,T,R,Bm=16.5,21.0,415.5,502.5
inner_soft=(np.clip(xx-L+0.5,0,1)*np.clip(R-xx+0.5,0,1)*np.clip(yy-T+0.5,0,1)*np.clip(Bm-yy+0.5,0,1)).astype(np.float32)
inner_soft=cv2.GaussianBlur(inner_soft,(0,0),0.7); inner=inner_soft>0.5
d_out=np.minimum.reduce([xx,w-1-xx,yy,h-1-yy])
far=~(cv2.dilate(hole.astype(np.uint8),E(13))>0)
def fit(mask):
    A=np.stack([np.ones(mask.sum()),xx[mask]/w,yy[mask]/h],1); out=np.zeros((h,w,3),np.float32)
    for c in range(3):
        coef,*_=np.linalg.lstsq(A,r[...,c][mask],rcond=None); out[...,c]=coef[0]+coef[1]*xx/w+coef[2]*yy/h
    return out
border=fit((~inner)&(d_out>=4)&(g>178)&far)
# local backdrop: fit just above each hole
bgL=fit(inner&far&(xx>=20)&(xx<72)&(yy>=250)&(yy<345)&(g<170))
bgR=fit(inner&far&(xx>=372)&(xx<412)&(yy>=180)&(yy<262)&(g<170))
bg=np.where((xx<218)[...,None],bgL,bgR)
top_mean=r[inner&far&(yy>=445)&(yy<Bm-3)&(((xx>=118)&(xx<165))|((xx>=322)&(xx<410)))].mean(0)
mir=cv2.flip(r,1); hole_m=cv2.flip(hole.astype(np.uint8),1)>0
shoulder=392+0.000495*(xx-218)**2
rng=np.random.default_rng(7)
tex=cv2.GaussianBlur(rng.normal(0,1,(h,w)).astype(np.float32),(0,0),1.2)*5
s=np.clip((yy-shoulder)/4.0+0.5,0,1)[...,None]
synth=s*(top_mean+tex[...,None]*np.array([0.6,0.8,1.0]))+(1-s)*(bg+tex[...,None]*0.4)
# soft choice between mirror and synth: where the mirrored source is near its own hole, lean to synth
mw=cv2.GaussianBlur((~hole_m).astype(np.float32),(0,0),1.5)[...,None]
fill=mw*mir+(1-mw)*synth
fill=inner_soft[...,None]*fill+(1-inner_soft[...,None])*border
alpha=np.clip(cv2.GaussianBlur(hole.astype(np.float32),(0,0),1.0)*1.6,0,1)[...,None]
res=alpha*fill+(1-alpha)*r
res[d_out<1.5]=border[d_out<1.5]
res8=np.clip(res,0,255).astype(np.uint8)
cv2.imwrite(f"{W}/mara-clean.png",res8)
a=cv2.resize(res8[230:470,300:436],None,fx=3,fy=3,interpolation=cv2.INTER_CUBIC)
b=cv2.resize(res8[320:524,0:180],None,fx=3,fy=3,interpolation=cv2.INTER_CUBIC)
H=max(a.shape[0],b.shape[0]); pad=lambda x:np.pad(x,((0,H-x.shape[0]),(0,10),(0,0)))
z=np.concatenate([pad(b),pad(a)],1)
# as it will play: ~0.52x, softened, then shown 3x for inspection
small=cv2.GaussianBlur(cv2.resize(res8,None,fx=0.52,fy=0.52,interpolation=cv2.INTER_AREA),(0,0),0.6)
sm=cv2.resize(small,None,fx=3,fy=3,interpolation=cv2.INTER_CUBIC)
cv2.imwrite(f"{W}/z-clean.png",z)
cv2.imwrite(f"{W}/z-asplayed.png",sm)
