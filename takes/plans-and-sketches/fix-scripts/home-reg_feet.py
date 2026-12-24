# Register the edited feet picture to frame 440, then track the feet through C6 (frames 380-504).
import sys, numpy as np
from PIL import Image
from scipy import ndimage as ndi
S='/tmp/claude-0/s/839781452299/scratchpad/ans/C/'
def load(p): return np.asarray(Image.open(p).convert('RGB')).astype(np.float32)/255
def lum(a): return a@np.array([.2126,.7152,.0722],np.float32)
f440=load(S+'s6/440.png'); L440=lum(f440)
ed=load(S+'feet/dl/content.jpg'); H,W=ed.shape[:2]
# picture coordinates: crop 480x270 at (340,450) -> 1376x774 -> centre crop 1376x768
def edit_to_frame(sx,sy,tx,ty):
    # frame x = 340 + (ex*sx+tx) ; returns sampler of the edit at frame coordinates
    return lambda X,Y:(((X-340)-tx)/sx,((Y-450)-ty)/sy)
def sample(img,ex,ey,order=1):
    return np.stack([ndi.map_coordinates(img[...,c],[ey,ex],order=order,mode='nearest') for c in range(3)],-1) if img.ndim==3 else ndi.map_coordinates(img,[ey,ex],order=order,mode='nearest')
Led=lum(ed)
x0,x1,y0,y1=345,815,455,712
Y,X=np.mgrid[y0:y1,x0:x1].astype(np.float32)
T=L440[y0:y1,x0:x1]
# weight: leave out the feet
w=np.ones_like(T); w[(X>470)&(X<690)&(Y>520)]=0
def hp(a): return ndi.gaussian_filter(a,1.2)-ndi.gaussian_filter(a,12)
from scipy.optimize import least_squares
Led_hp=None
def err(p,full=False):
    ex,ey=edit_to_frame(*p)(X,Y)
    a=ndi.map_coordinates(ndi.gaussian_filter(Led,1.2),[ey,ex],order=1,mode='nearest')
    d=(hp(a)-hp(T))*w
    return d if full else d[::2,::2].ravel()*50
best=None
for sx0 in (480/1344.,480/1376.):
    for sy0 in (268/756.,270/774.,480/1344.):
        r=least_squares(err,[sx0,sy0,0,1],x_scale=[1e-3,1e-3,1,1],diff_step=[1e-3,1e-3,.2,.2])
        if best is None or r.cost<best.cost: best=r
print('fit',best.x,best.cost, 'identity cost', 0.5*np.sum(err([480/1344.,268/756.,0,1])**2))
np.save(S+'feet/work/edit_fit.npy',best.x)
Yf,Xf=np.mgrid[0:720,0:1280].astype(np.float32)
ex,ey=edit_to_frame(*best.x)(Xf,Yf)
W0=sample(ed,ex,ey,order=1)
inside=(ex>1)&(ex<W-2)&(ey>1)&(ey<H-2)
np.save(S+'feet/work/edit_in_440.npy',W0.astype(np.float32)); np.save(S+'feet/work/inside.npy',inside)
c=(slice(500,712),slice(440,720))
pair=np.concatenate([f440[c],W0[c]],1); 
im=Image.fromarray((np.clip(pair*1.8,0,1)*255).astype('uint8')).resize((pair.shape[1]*4,pair.shape[0]*4),Image.LANCZOS); im.save(S+'feet/work/pair440.jpg',quality=92)
