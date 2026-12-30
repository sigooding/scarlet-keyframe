"""unglass.py <model picture> <out.png>: the glass case off the chairman's model (scene 51), by hand and for free. The case's top is filled down each column from the
view just above and just below it, its three upright edges across each row; the picture's own fine grain goes back on top."""
import sys,numpy as np
from PIL import Image
from scipy.ndimage import gaussian_filter
im=np.asarray(Image.open(sys.argv[1]).convert('RGB')).astype(np.float64); H,W=im.shape[:2]; out=im.copy()
grain=im-np.stack([gaussian_filter(im[...,c],2.0) for c in range(3)],-1)
L,F,R,B=(240,539),(684,572),(1275,517),(734,497)
def line(p,q,x): return p[1]+(q[1]-p[1])*(x-p[0])/(q[0]-p[0])
rng=np.random.default_rng(5)
# the three uprights: top point, bottom point
for (x0,y0),(x1,y1),w in (((L[0]+2,L[1]-6),(278,1013),8),((F[0]+2,F[1]-8),(712,1121),9),((R[0],R[1]-6),(1276,930),8)):
    for y in range(int(y0),int(y1)+1):
        c=x0+(x1-x0)*(y-y0)/(y1-y0); a,b=int(round(c-w)),int(round(c+w))
        l=im[max(0,y-1):y+2,a-5:a].mean((0,1)); r=im[max(0,y-1):y+2,b+1:b+6].mean((0,1)); t=np.linspace(0,1,b-a+1)[:,None]
        out[y,a:b+1]=l*(1-t)+r*t+grain[y,a-(b-a+1)-6:a-6]
# the top: one column at a time
base=out.copy()
for x in range(L[0]-8,R[0]+9):
    xc=min(max(x,L[0]),R[0])
    top=line(L,B,xc) if xc<B[0] else line(B,R,xc); bot=line(L,F,xc) if xc<F[0] else line(F,R,xc)
    a,b=int(top)-9,int(bot)+8
    u=base[a-6:a,max(0,x-2):x+3].mean((0,1)); d=base[b+1:b+4,max(0,x-2):x+3].mean((0,1)); t=np.linspace(0,1,b-a+1)[:,None]; t=t*t*(3-2*t)
    out[a:b+1,x]=u*(1-t)+d*t+grain[a-(b-a+1)-4:a-4,x]
Image.fromarray(np.clip(out+.5,0,255).astype(np.uint8)).save(sys.argv[2],optimize=True)
