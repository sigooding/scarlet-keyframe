# Turn the blue of a picture's window light a few degrees toward the flat's teal; everything else keeps its colour.
import sys, numpy as np
from PIL import Image
def ss(x,a,b):
    t=np.clip((x-a)/(b-a),0,1); return t*t*(3-2*t)
def teal(rgb, deg):
    a=rgb.astype(np.float32)/255; mx=a.max(-1); mn=a.min(-1); d=mx-mn
    r,g,b=a[...,0],a[...,1],a[...,2]; dd=np.maximum(d,1e-6); h=np.zeros_like(mx)
    i=(mx==r); h[i]=(((g-b)/dd)%6)[i]
    i=(mx==g)&(mx!=r); h[i]=((b-r)/dd+2)[i]
    i=(mx==b)&(mx!=r)&(mx!=g); h[i]=((r-g)/dd+4)[i]
    h*=60; s=np.where(mx>0,d/np.maximum(mx,1e-6),0)
    w=ss(h,178,192)*(1-ss(h,238,258))*ss(s,0.08,0.25)
    h=(h+deg*w)%360/60; k=np.floor(h).astype(int)%6; f=h-np.floor(h)
    p=mx*(1-s); q=mx*(1-s*f); t=mx*(1-s*(1-f))
    out=np.zeros_like(a)
    for n,(x,y,z) in enumerate([(mx,t,p),(q,mx,p),(p,mx,t),(p,q,mx),(t,p,mx),(mx,p,q)]):
        m=k==n; out[m]=np.stack([x,y,z],-1)[m]
    return np.clip(out*255+0.5,0,255).astype(np.uint8)
if __name__=='__main__':
    src,dst,deg=sys.argv[1],sys.argv[2],float(sys.argv[3])
    Image.fromarray(teal(np.array(Image.open(src).convert('RGB')),deg)).save(dst,quality=94,subsampling=0)
