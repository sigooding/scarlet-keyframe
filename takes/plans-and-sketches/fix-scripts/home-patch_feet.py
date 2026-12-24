# Home take C, last wide (frames 380-504): lay the corrected feet (heel on the foot nearer the camera, the far foot bare)
# over every frame, following the shot's slow pull-back. Usage: python3 -I patch_feet.py [frame ...]   (no frames = all)
import numpy as np, sys, os
from PIL import Image, ImageDraw
from scipy import ndimage as ndi
from concurrent.futures import ProcessPoolExecutor
S='/tmp/claude-0/s/839781452299/scratchpad/ans/C/'; OUT=S+'feet/out/'
def load(p): return np.asarray(Image.open(p).convert('RGB')).astype(np.float32)/255
lum=lambda a:a@np.array([.2126,.7152,.0722],np.float32)
def poly(pts):
    im=Image.new('L',(1280*3,720*3)); ImageDraw.Draw(im).polygon([(x*3,y*3) for x,y in pts],fill=255)
    return np.asarray(im.resize((1280,720),Image.BOX)).astype(np.float32)/255
P=[(485,536),(503,533),(520,559),(533,576),(560,584),(575,588),(590,586),(607,584),(623,574),(640,556),(652,543),(668,540),(690,546),(700,556),(700,600),(702,618),(700,632),(692,640),(690,692),(664,712),(500,712),(486,690),(483,600)]
X0,X1,Y0,Y1=430,780,470,720                       # working window, frame 440 coordinates
CX,CY=(478+672)/2,(528+700)/2                     # centre of the tracked box
def smooth(a,b,x): t=np.clip((x-a)/(b-a),0,1); return t*t*(3-2*t)
def prepare():
    A=load(S+'s6/440.png'); B=np.load(S+'feet/work/edit_colour.npy').copy()
    Y,X=np.mgrid[0:720,0:1280].astype(np.float32)
    # bend the front shin so that its outline meets the film's at the join (5 px at y<=550, gone by y=622)
    D=5.0*(1-smooth(550,622,Y))*smooth(612,642,X)*(1-smooth(690,701,X))
    B=np.stack([ndi.map_coordinates(B[...,c],[Y,X-D],order=1,mode='nearest') for c in range(3)],-1)
    # the shoe a little darker and wine-red like the one in the take
    r,g,b=B[...,0],B[...,1],B[...,2]; red=np.clip((r-1.9*np.maximum(g,b))/(.02+0*r),0,1)*(Y>600)*(X>515)*(X<672)
    red=ndi.gaussian_filter(red.astype(np.float32),.8)[...,None]
    B=B*(1-red)+B*np.array([.72,.8,1.05],np.float32)*red
    B=ndi.gaussian_filter(B,(.75,.75,0))
    M=poly(P); M=ndi.gaussian_filter(M,2.2)
    return A,B,M
def track():
    T=np.load(S+'feet/work/track.npy')[0]; f=T[:,0]; out={}
    fit=[np.polynomial.Polynomial.fit(f,T[:,i],5) for i in (1,2,3,4)]
    P5=np.stack([q(f) for q in fit],1); z=np.where(f==440)[0][0]; 
    print('largest distance between the smooth path and the measured one:',np.abs(P5-T[:,1:5]).max(0).round(4)); P5-=P5[z]
    return {int(a):P5[i] for i,a in enumerate(f)}
A,B,M=prepare(); TR=track(); np.save(S+'feet/work/M.npy',M)
OKW=((M<.01)&(ndi.binary_dilation(M>.02,iterations=26))).astype(np.float32)
def back(I,p):                                    # frame t seen in frame 440's coordinates
    Y,X=np.mgrid[Y0:Y1,X0:X1].astype(np.float32); dx,dy=X-CX,Y-CY; c,s=np.cos(p[3]),np.sin(p[3])
    U=CX+p[0]+(1+p[2])*(c*dx-s*dy); V=CY+p[1]+(1+p[2])*(s*dx+c*dy)
    return np.stack([ndi.map_coordinates(I[...,k],[V,U],order=1,mode='nearest') for k in range(3)],-1)
def gain(f):
    b=back(load(S+f's6/{f}.png'),TR[f]); w=OKW[Y0:Y1,X0:X1]
    return f,[float((b[...,k]*w).sum()/(A[Y0:Y1,X0:X1,k]*w).sum()) for k in range(3)]
def one(a):
    f,g=a; I=load(S+f's6/{f}.png'); p=TR[f]
    V,U=np.mgrid[0:720,0:1280].astype(np.float32); du,dv=(U-CX-p[0])/(1+p[2]),(V-CY-p[1])/(1+p[2]); c,s=np.cos(p[3]),np.sin(p[3])
    X=CX+c*du+s*dv; Y=CY-s*du+c*dv
    m=ndi.map_coordinates(M,[Y,X],order=1,mode='constant')[...,None]
    pt=np.stack([ndi.map_coordinates(B[...,k],[Y,X],order=1,mode='nearest') for k in range(3)],-1)*np.array(g,np.float32)
    o=I*(1-m)+pt*m
    Image.fromarray((np.clip(o,0,1)*255+.5).astype('uint8')).save(OUT+f'{f}.png')
    return f
if __name__=='__main__':
    os.makedirs(OUT,exist_ok=True); fr=[int(a) for a in sys.argv[1:]] or list(range(380,505))
    with ProcessPoolExecutor(4) as ex:
        G=dict(ex.map(gain,range(380,505)))
        ga=ndi.gaussian_filter1d(np.array([G[f] for f in range(380,505)]),2,axis=0); print('light against frame 440, lowest and highest:',ga.min(0).round(3),ga.max(0).round(3))
        list(ex.map(one,[(f,ga[f-380]) for f in fr]))
