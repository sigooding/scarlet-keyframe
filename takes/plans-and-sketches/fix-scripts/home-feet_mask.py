# Colour and softness match of the edited feet to frame 440, a hand-drawn mask, and a test on frame 440.
import numpy as np
from PIL import Image, ImageDraw
from scipy import ndimage as ndi
S='/tmp/claude-0/s/839781452299/scratchpad/ans/C/'
def load(p): return np.asarray(Image.open(p).convert('RGB')).astype(np.float32)/255
A=load(S+'s6/440.png'); B=np.load(S+'feet/work/edit_in_440.npy'); ins=np.load(S+'feet/work/inside.npy')
B[~ins]=A[~ins]
G=lambda a,s: ndi.gaussian_filter(a,(s,s,0)) if a.ndim==3 else ndi.gaussian_filter(a,s)
# the region that really changed, by hand (frame 440 coordinates)
k=8
def poly(pts):
    im=Image.new('L',(1280*2,720*2)); ImageDraw.Draw(im).polygon([(x*2,y*2) for x,y in pts],fill=255); return np.asarray(im.resize((1280,720),Image.BOX)).astype(np.float32)/255
P=[(486,536),(502,534),(520,560),(533,577),(560,585),(572,590),(590,594),(612,594),(630,597),(650,600),(662,611),(667.5,622),(669,650),(668,692),(640,712),(500,712),(486,690),(484,650),(484,600)]
M=poly(P)
# colour: ratio of the two pictures at low frequency, measured only where both show the same thing
chg=ndi.binary_dilation(M>0.02,iterations=6)
box=np.zeros_like(chg); box[470:712,360:800]=True
ok=(box&~chg&ins).astype(np.float32)
def sm(a,s): return ndi.gaussian_filter(a*ok,s)/np.maximum(ndi.gaussian_filter(ok,s),1e-4)
ratio=np.stack([ (sm(A[...,c],22)+.004)/(sm(B[...,c],22)+.004) for c in range(3)],-1)
Bc=B*ratio
# softness: sigma that gives the edit the same fine detail as the film on the legs and the floor
lum=lambda a:a@np.array([.2126,.7152,.0722],np.float32)
def fine(a,m): h=lum(a)-ndi.gaussian_filter(lum(a),1.5); return np.sqrt(np.mean(h[m]**2))
mm=(ok>0)
tgt=fine(A,mm)
for s in (0,.4,.5,.6,.7,.8,.9,1.0,1.2): print(s, round(fine(G(Bc,s) if s else Bc,mm)/tgt,3))
np.save(S+'feet/work/edit_colour.npy',Bc.astype(np.float32)); np.save(S+'feet/work/mask.npy',M)
d=np.abs(lum(G(Bc,1))-lum(G(A,1)))
def show(a,g=1.9): return (np.clip(a*g,0,1)*255).astype('uint8')
c=(slice(500,712),slice(440,720))
edge=(ndi.gaussian_filter(M,1)>.3)&(ndi.gaussian_filter(M,1)<.7)
v=show(A[c]).copy(); v[edge[c]]=[0,255,0]; v2=show(Bc[c]).copy(); v2[edge[c]]=[0,255,0]
v3=np.repeat((np.clip(d[c]*14,0,1)*255).astype('uint8')[...,None],3,-1).copy(); v3[edge[c]]=[0,255,0]
im=Image.fromarray(np.concatenate([v,v2,v3],1)); im.resize((im.width*3,im.height*3),Image.LANCZOS).save(S+'feet/work/mask.jpg',quality=92)
