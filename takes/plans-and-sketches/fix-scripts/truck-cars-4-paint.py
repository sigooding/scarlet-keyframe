# Paint the two parked cars out of the truck clip's side window. Works in the tracked (steady) frame, then puts only the
# change back into each original frame, so everything outside the glass stays the clip's own pixels.
import cv2, numpy as np, sys
src,D,out=sys.argv[1:4]; only=[int(x) for x in sys.argv[4].split(',')] if len(sys.argv)>4 else None
st=np.load(D+'/st.npy',mmap_mode='r'); seg=np.load(D+'/seg.npy'); Ms=np.load(D+'/M.npy'); n,h,w,_=st.shape
yy,xx=np.mgrid[0:h,0:w].astype(np.float32)
def poly(pts,f=0.8):
    m=np.zeros((h*4,w*4),np.uint8); cv2.fillPoly(m,[np.array([[x*4,y*4] for x,y in pts],np.int32)],255)
    return cv2.GaussianBlur(cv2.resize(m,(w,h),interpolation=cv2.INTER_AREA).astype(np.float32)/255,(0,0),f)
def ramp(y0,y1): return np.clip((yy-y0)/(y1-y0),0,1)
G=lambda a,s: cv2.GaussianBlur(a,(0,0),s)
# --- the glass, in the steady frame (traced on a grid)
main=poly([(391,112),(393,99),(398,89),(406,80),(416,73),(431,67),(452,62),(500,55),(545,49),(600,41),(660,32),(740,22),(750,23),(755,31),(756,80),(757,120),(758.5,160),(760,201),(752,220),(743.5,240),(735,260),(727,280),(718,299.5),(700,302.5),(660,306),(600,311.5),(560,315),(500,318),(460,319.5),(440,320.5),(420,321),(409,318.5),(400,312),(394,301),(391,282),(390,240)])
mirror=poly([(702,204),(705,197),(712,190),(722,185.5),(740,183),(752,184),(757,190),(760,200),(752,220),(743.5,240),(735,260),(727,280),(723,287),(710,286),(702,282),(698.5,272),(698.5,250)],0.7)
knob=poly([(432.5,322),(434,313),(438.5,313),(439,322)],0.7)
vent=np.maximum.reduce([poly([(781,46),(800,80),(818,104),(807,120),(795,140),(783,160),(780.5,160),(779,80)]),
     poly([(828,137),(820,160),(812,185),(805,207),(799,230),(794,254),(785,255),(784.5,215),(787,200),(793,187),(801,173),(810,158),(820,143)]),
     poly([(852,158),(866,178),(880,203),(892,222),(898,235),(899,247),(895,258),(885,268),(872,274),(845,278),(840,274),(840,268),(832,264),(827,262),(829,248),(836,235),(836.5,222),(841,205),(845,190),(849,176),(851,166)])])
mirror=np.clip((cv2.GaussianBlur(cv2.erode(mirror,np.ones((5,5),np.uint8)),(0,0),0.9)),0,1)
glass=main*(1-knob)*(1-mirror)
# --- the old still window (behind his head: the brightest it gets while he ducks)
P=cv2.imread(D+'/plate.png').astype(np.float32)
low=np.array([st[i] for i in range(0,206,3)]).astype(np.float32); hi=np.percentile(low[:,270:330,480:720],88,axis=0)
P2=P.copy(); k=(ramp(284,296)[270:330,480:720])[...,None]; P2[270:330,480:720]=P2[270:330,480:720]*(1-k)+hi*k; P=P2
# --- the new still window
clean=main*(1-ramp(140,146)); ml=np.maximum(G(clean,13),1e-3); L=G(P*clean[...,None],13)/ml[...,None]; tex=P/np.maximum(L,1)
base=np.median(P[(yy>85)&(yy<130)&(main>0.99)],axis=0)
ys=np.arange(h,dtype=np.float32); xl=np.interp(ys,[60,66,72,76,80,85,90,98,110,150,300],[455,434,418,412,406,401,397,394,392,391,391]).astype(np.float32)
def tile(dy,dx=0):
    sx=xx-0.145*dy-dx; sy=yy-dy; e=426.0; sx=np.where(sx>750,1500-sx,sx); k=np.clip((e+10-sx)/10,0,1)[...,None]     # left of the clean glass: the same slant, taken 64 px further in
    at=lambda q: cv2.remap(tex,q.astype(np.float32),sy.astype(np.float32),cv2.INTER_LINEAR,borderMode=cv2.BORDER_REFLECT)
    return at(np.maximum(sx,e))*(1-k)+at(sx+64)*k
a,b,c=tile(62),tile(121,3),tile(184,-4); T=tex.copy()
for t,(y0,y1) in ((a,(128,141)),(b,(190,204)),(c,(252,266))): k=ramp(y0,y1)[...,None]; T=T*(1-k)+t*k
f=np.interp(yy,[125,170,210,260,322],[1.06,0.96,0.84,0.70,0.55]).astype(np.float32)[...,None]
k=ramp(100,146)[...,None]; lowN=np.minimum(L,base*1.25)*(1-k)+base*f*k
Tm=np.clip(T,0,3.2); new=lowN*Tm
r=np.hypot(xx-563.5,yy-155); k=np.clip((19-r)/11,0,1)[...,None]; new=np.maximum(new,P*k+new*(1-k)) if True else new     # one far lamp stays
# the small front window and the mirror: the same light level, the drops kept
vl=G(P*vent[...,None],11)/np.maximum(G(vent,11),1e-3)[...,None]; vt=base*np.interp(yy,[40,150,280],[1.15,1.0,0.72]).astype(np.float32)[...,None]
vn=P/np.maximum(vl,1)*np.minimum(vl,vt); g=vn.mean(2,keepdims=True); vn=0.25*vn+0.75*g*(base/base.mean())
ml2=np.clip((714-xx)/9,0,1)*ramp(190,204); mn=P*(0.52-0.30*ml2[...,None])
W=np.clip(glass+vent+mirror,0,1); newP=new*(glass*(1-vent))[...,None]+vn*vent[...,None]+mn*(mirror*(1-glass)*(1-vent))[...,None]
newP=newP/np.maximum(glass*(1-vent)+vent+mirror*(1-glass)*(1-vent),1e-3)[...,None]
wheelside=poly([(826,96),(860,120),(862,150),(850,165),(838,215),(836,236),(828,262),(818,300),(790,345),(700,345),(708,322),(718,300),(735,260),(752,220),(772,180),(795,140),(810,115)],1.0)
full=np.clip(main+vent,0,1); ring=np.clip(cv2.GaussianBlur(cv2.dilate(full,np.ones((11,11),np.uint8)),(0,0),1.5)-full,0,1)*(1-wheelside)*ramp(120,190)
gain=np.clip(G(newP,6)/np.maximum(G(P,6),1),0,1)
if only is None:
    cap=cv2.VideoCapture(src); vw=cv2.VideoWriter(out,cv2.VideoWriter_fourcc(*'FFV1'),24,(w,h))
frames=[]; hz=np.clip((xx-640)/80,0,1)[...,None]
prev=None
for i in (only if only is not None else range(n)):
    S0=st[i].astype(np.float32); d=S0-P; dl=G(d,9); haze=0.0
    if 56<=i<=96: haze=np.interp(i,[56,58,80,96],[0,1,1,0])
    res=(d-dl)*gain+dl*(gain*(1-haze*hz)+haze*hz)
    N=np.clip(newP+res,0,255)
    m=np.zeros((h,w),np.float32); m[0:700,300:1000]=seg[i].astype(np.float32)/255; m=np.clip((m-0.35)/0.4,0,1)
    # hair and strands over the old glow: dark on bright
    lum=G(S0.mean(2),0.8); pl=G(P.mean(2),2.5); near=G(cv2.dilate(m,np.ones((13,13),np.uint8)),3); dk=np.clip((0.62*pl-lum)/(0.22*pl+1),0,1)*near*ramp(180,215)*(pl>70)
    m=np.maximum(m,dk); vd=np.clip((G(np.abs(d).mean(2),4)-14)/14,0,1); m=m*(1-vent)+m*vd*vent
    m=np.clip(G(cv2.erode(m,np.ones((3,3),np.uint8)),0.8),0,1)
    delta=(N-S0)*(W*(1-m))[...,None]
    q=S0.mean(2,keepdims=True); delta+=((0.25*S0+0.75*q)*0.6-S0)*(ring*(1-W)*(1-m))[...,None]
    if only is not None: frames.append(np.clip(S0+delta,0,255).astype(np.uint8)); continue
    ok,F=cap.read(); dw=cv2.warpAffine(delta,Ms[i],(w,h),flags=cv2.INTER_LINEAR); vw.write(np.clip(F.astype(np.float32)+dw,0,255).astype(np.uint8))
if only is not None:
    ims=[cv2.resize(f[0:430,330:960],None,fx=1.25,fy=1.25,interpolation=cv2.INTER_CUBIC) for f in frames]
    for q,i in zip(ims,only): cv2.putText(q,str(i),(6,24),0,0.7,(0,255,255),2)
    R=[np.hstack(ims[k:k+3]) for k in range(0,len(ims),3)]; cv2.imwrite(out,np.vstack(R))
else: vw.release()
