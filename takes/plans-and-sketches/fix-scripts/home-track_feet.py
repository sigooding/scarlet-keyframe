# Track the feet and the floor through C6 (frames 380-504) against frame 440 with a similarity (scale+shift) fit.
import numpy as np, sys
from PIL import Image
from scipy import ndimage as ndi
from concurrent.futures import ProcessPoolExecutor
S='/tmp/claude-0/s/839781452299/scratchpad/ans/C/'
def L(p):
    a=np.asarray(Image.open(p).convert('RGB')).astype(np.float32)/255
    return a@np.array([.2126,.7152,.0722],np.float32)
def pre(a): 
    b=ndi.gaussian_filter(a,1.0); return b-ndi.gaussian_filter(b,14)
REG={'feet':(478,672,528,700),'floor':(350,480,560,712),'wide':(400,760,470,712)}
def fit(T,I,box,init):
    x0,x1,y0,y1=box; Y,X=np.mgrid[y0:y1,x0:x1].astype(np.float32); cx,cy=(x0+x1)/2,(y0+y1)/2
    t=T[y0:y1,x0:x1]; p=np.array(init,float)  # tx,ty,s,r
    gy,gx=np.gradient(I)
    for it in range(40):
        dx,dy=X-cx,Y-cy; c,s_=np.cos(p[3]),np.sin(p[3])
        U=cx+p[0]+(1+p[2])*(c*dx-s_*dy); V=cy+p[1]+(1+p[2])*(s_*dx+c*dy)
        w=ndi.map_coordinates(I,[V,U],order=1,mode='nearest'); Gx=ndi.map_coordinates(gx,[V,U],order=1); Gy=ndi.map_coordinates(gy,[V,U],order=1)
        g=np.sum(w*t)/np.sum(w*w); r=(t-w*g).ravel()
        J=np.stack([Gx*g,Gy*g,(Gx*dx+Gy*dy)*g,(-Gx*dy+Gy*dx)*g],-1).reshape(-1,4)
        W=1/(1+(r/ (2.5*np.median(np.abs(r))+1e-6))**2)
        dp=np.linalg.solve((J*W[:,None]).T@J+1e-9*np.eye(4),(J*W[:,None]).T@r); p+=dp
        if np.all(np.abs(dp)<[1e-3,1e-3,1e-6,1e-6]): break
    cc=np.corrcoef(w.ravel(),t.ravel())[0,1]
    return p,cc
T=pre(L(S+'s6/440.png'))
def run(name):
    out={}
    for rng in (range(440,505),range(439,379,-1)):
        p=np.zeros(4)
        for f in rng:
            p,cc=fit(T,pre(L(S+f's6/{f}.png')),REG[name],p); out[f]=(*p,cc)
    return name,out
if __name__=='__main__':
    with ProcessPoolExecutor(3) as ex: R=dict(ex.map(run,REG))
    for n in REG:
        print(n)
        for f in list(range(380,505,12))+[504]: print(f,' '.join(f'{v:8.4f}' for v in R[n][f]))
    np.save(S+'feet/work/track.npy',np.array([[ [f,*R[n][f]] for f in range(380,505)] for n in REG]))
