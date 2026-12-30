"""dry-tray.py <model-480p.mp4> <out.mp4>: scene 51's ripples on the steel tray, painted out. No credits.

When the little Hive touches down (frame 165) rings run over the steel tray as if it held water. The camera is still, so the tray's own clean
frames go back over it: 165 (just before the rings) and the last three (after them), one fading into the other, left and right of the building.
The building settles 3 px to the right until frame 172: until then the edge of the patch follows it. The hand never gets over the patch.
    python3 -I takes/plans-and-sketches/fix-scripts/dry-tray.py takes/plans-and-sketches/scene-51-model/model-480p.mp4 <out.mp4>"""
import subprocess,sys,numpy as np
from PIL import Image,ImageDraw
from scipy.ndimage import gaussian_filter
src,dst=sys.argv[1:3]; W,H=854,480
raw=subprocess.run(['ffmpeg','-nostdin','-v','error','-i',src,'-f','rawvideo','-pix_fmt','rgb24','-'],capture_output=True,check=True).stdout
f=np.frombuffer(raw,np.uint8).reshape(-1,H,W,3).copy(); n=len(f)
A=f[165].astype(np.float32); B=np.median(f[190:193],0).astype(np.float32)
def poly(p):
    m=Image.new('L',(W*4,H*4)); ImageDraw.Draw(m).polygon([(x*4,y*4) for x,y in p],fill=255)
    return gaussian_filter(np.asarray(m.resize((W,H),Image.LANCZOS),np.float32)/255,1.2)
left=poly([(134,416),(212,334),(232,334),(232,428),(150,422)]); right=poly([(390,346),(424,346),(429,360),(438,374),(456,388),(478,398),(470,420),(452,434),(390,432)])
lum=lambda a:a@np.float32([.3,.59,.11])
box=(slice(330,400),slice(236,392)); ref=lum(B)[box]
def slip(a):
    a=lum(a.astype(np.float32)); best=min(((np.abs(a[330+dy:400+dy,236+dx:392+dx]-ref).mean(),dx,dy) for dx in range(-7,4) for dy in range(-4,5))); return best
def edge(col0,col1,falling):  # per row, where the settled building starts or ends
    g=lum(B)[:,col0:col1]; e=np.zeros(H)
    for y in range(H):
        d=np.diff(g[y]); e[y]=col0+(np.argmin(d) if falling else np.argmax(d))+1
    return e
eL=np.median(edge(214,234,True)[372:424]); eR=np.median(edge(390,408,False)[372:424]); print('settled edges',eL,eR)
xx=np.arange(W)[None,:]
for k in range(165,190):
    err,dx,dy=slip(f[k]); t=np.clip((k-168)/20,0,1); t=t*t*(3-2*t)
    if dx: L=left*np.clip(eL+dx-1.5-xx,0,1); R=right*np.clip(xx-(eR+dx+1.5),0,1); C=B if k>171 else None
    else: L,R=left,right
    cl=A*(1-t)+B*t; strip=np.clip((xx-(eL-16))/4,0,1)[...,None]; cl_l=cl*(1-strip)+B*strip      # the strip the building leaves free is only clean in B
    strip=np.clip((eR+3)-xx,0,1)[...,None]; cl_r=cl*(1-strip)+B*strip if not dx else cl
    x=f[k].astype(np.float32); x=x*(1-L[...,None])+cl_l*L[...,None]; x=x*(1-R[...,None])+cl_r*R[...,None]
    fade=min(1,(k-164)/2); f[k]=np.clip(f[k]*(1-fade)+x*fade+.5,0,255).astype(np.uint8)
    print(k,'building off by',dx,dy,round(float(err),1),end='; ')
p=subprocess.Popen(['ffmpeg','-nostdin','-v','error','-y','-f','rawvideo','-pix_fmt','rgb24','-s',f'{W}x{H}','-r','24','-i','-','-i',src,'-map','0:v','-map','1:a?','-c:v','libx264','-preset','medium','-crf','12','-pix_fmt','yuv420p','-c:a','copy',dst],stdin=subprocess.PIPE)
p.communicate(f.tobytes()); print(f'\n{n} frames')
