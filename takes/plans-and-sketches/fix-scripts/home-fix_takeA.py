# Vera at home, take A: two free fixes on the raw take.
#  1. Shot 2 (frames 47-93): her LEFT foot came out bare; it still wears the heel. The foot falls into the chest's
#     shadow: everything below y0 (which follows the hem of her dress down) and right of her other foot goes dark.
#     From frame 62 on, as she kneels, her body below the collarbones goes into that shadow too.
#  2. Shot 3 (frames 94-164): the window is bluer than in the rest of the flat; its blue is turned toward the teal.
# Usage: python3 -I fix_takeA.py <raw.mp4> <out.mp4>
import sys, os, subprocess, numpy as np
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from teal import teal, ss
W,H=1280,720
KEY=[(47,470),(53,480),(56,500),(59,520),(62,545),(65,570),(68,575),(70,600),(72,660),(74,740)]
def y0(f): return float(np.interp(f,[k for k,_ in KEY],[v for _,v in KEY]))
Y,X=np.mgrid[0:H,0:W].astype(np.float32)
xr=ss(X,240,318)
# As she sinks, her body goes into the same shadow, so the eye stays on her face and the red light.
def y1(f): return float(np.interp(f,[64,72,78,84,93],[640,470,340,300,290]))
xl=1-ss(X,430,560)
def shade(img,f):
    m=xr*ss(Y,y0(f),y0(f)+85)*0.9 if f<=74 else np.zeros_like(X)
    m=1-(1-m)*(1-xl*ss(Y,y1(f),y1(f)+190)*0.72*float(np.interp(f,[62,74],[0,1])))
    return np.clip(img*(1-m[...,None])+0.5,0,255).astype(np.uint8)
src,dst=sys.argv[1],sys.argv[2]
rd=subprocess.Popen(['ffmpeg','-v','error','-nostdin','-i',src,'-f','rawvideo','-pix_fmt','rgb24','-'],stdout=subprocess.PIPE)
wr=subprocess.Popen(['ffmpeg','-v','error','-y','-f','rawvideo','-pix_fmt','rgb24','-s',f'{W}x{H}','-r','24','-i','-','-i',src,'-map','0:v','-map','1:a','-c:v','libx264','-crf','12','-preset','slow','-pix_fmt','yuv420p','-colorspace','bt709','-color_primaries','bt709','-color_trc','bt709','-vf','scale=out_color_matrix=bt709:out_range=tv','-c:a','copy',dst],stdin=subprocess.PIPE)
f=0
while True:
    b=rd.stdout.read(W*H*3)
    if len(b)<W*H*3: break
    a=np.frombuffer(b,np.uint8).reshape(H,W,3)
    if 47<=f<=93: a=shade(a.astype(np.float32),f)
    elif 94<=f<=164: a=teal(a,-10)
    wr.stdin.write(a.tobytes()); f+=1
wr.stdin.close(); wr.wait(); print(f,'frames')
