# Render Mara's card into take 2b frames. Occluders: traced hand contour + traced fingers where
# available (frame space), else render2's automatic hand edge (card space).
import sys, os, json; sys.path.insert(0,"/tmp/claude-0/s/839781452299/scratchpad/s6/passport")
from common import *
from render import motion_kernel, blur
import render2 as R2
H=Hall()
QF=json.load(open(f"{W}/quads-fit.json"))
for k,v in QF.items():
    Hcf=cv2.getPerspectiveTransform(RC,np.float32(v["quad"])).astype(np.float64)
    H[int(k)]=Hcf@np.linalg.inv(Hc)
HS=json.load(open(f"{W}/hand-snap.json")); FG=json.load(open(f"{W}/fingers.json"))
OC,INV,MC=R2.OC,R2.INV,R2.MC
def occ_masks(f,shape=(720,1280),feather=1.4):
    hand=None; fing=None
    if str(f) in HS:
        p=np.array(HS[str(f)]["hand"],np.float32); xs=np.arange(shape[1],dtype=np.float32)
        yt=np.interp(xs,p[:,0],p[:,1],left=np.nan,right=np.nan)
        yy=np.arange(shape[0],dtype=np.float32)[:,None]
        d=np.where(np.isfinite(yt)[None,:],yy-yt[None,:],-1e3)    # >0 below the contour (hand)
        hand=np.clip(d/(2*feather)+0.5,0,1).astype(np.float32)
    if str(f) in FG:
        m=np.zeros(shape,np.uint8); cv2.fillPoly(m,[np.int32(np.round(np.array(FG[str(f)]["fing"])*4))],255,shift=2)
        fing=cv2.GaussianBlur(m.astype(np.float32)/255,(0,0),feather)
    return hand,fing
def render(f,prev_top=None,fixK=None):
    fr=frame(f); Hf=H[f]; cw=coverage(Hf)
    CF=to_card(fr,Hf)
    hand,fing=occ_masks(f)
    occ=np.zeros((720,1280),np.float32)
    if hand is not None: occ=np.maximum(occ,hand)
    if fing is not None: occ=np.maximum(occ,fing)
    occ_card=to_card(np.repeat(occ[...,None],3,2),Hf)[...,0]
    vis0=(~INV)&(R2.V<0.6)&(R2.U>0.04)&(R2.U<0.96)&(R2.V>0.03)&(occ_card<0.05)
    if vis0.sum()<3000: vis0=(~INV)&(R2.V<0.6)&(occ_card<0.05)
    G,coefs=R2.plane_gain(CF,vis0)
    oldL=OC*G; marL=MC*G
    old_c=to_frame(oldL,Hf)*cw[...,None]
    inner=(cv2.erode((cw>0.99).astype(np.uint8),np.ones((15,15),np.uint8))>0)&(to_frame(vis0.astype(np.float32),Hf)>0.99)
    ys,xs=np.where(cw>0); box=(max(xs.min()-40,0),min(xs.max()+40,1280),max(ys.min()-40,0),min(ys.max()+40,720))
    if fixK is not None:
        L,ang=fixK; K=motion_kernel(L,ang); e=-1
    else:
        e,K,L,ang=R2.est_blur(fr,old_c,inner,box)
    old_b=blur(old_c,K)
    top=None
    if hand is None:
        D=cv2.GaussianBlur(np.abs(fr-old_b).mean(2),(0,0),2.0)
        Dcard=to_card(D[...,None].repeat(3,2),Hf)[...,0]
        top=R2.hand_top(Dcard,f)
        if prev_top is not None: top=0.5*top+0.5*np.minimum(top,prev_top)
        soft=4.0+L*0.6
        Vc=np.clip((top[None,:]-R2.yy)/soft+0.5,0,1)
        Vh=to_frame(np.repeat(Vc[...,None],3,2),Hf)[...,0]
        Vh=blur(Vh,K) if K is not None else Vh
        Vf=Vh*(1-(fing if fing is not None else 0))
    else:
        Vf=(1-occ)
    mar_c=to_frame(marL,Hf)*cw[...,None]
    mar_b=blur(mar_c,K); cwb=blur(cw,K)
    diff=fr+Vf[...,None]*(mar_b-old_b)
    direct=fr*(1-Vf*cwb)[...,None]+Vf[...,None]*mar_b
    wint=np.clip((cwb-0.92)/0.08,0,1)[...,None]
    out=np.clip(wint*direct+(1-wint)*diff,0,255)
    info=dict(f=f,blurL=L,ang=ang,err=round(float(e),2),gain=coefs[:,0].round(3)[::-1].tolist(),traced=hand is not None)
    return out,info,top
if __name__=="__main__":
    os.makedirs(f"{W}/out3",exist_ok=True)
    a,b=[int(v) for v in sys.argv[1].split("-")]
    prev=None; log=[]
    for f in range(a,b+1):
        fixK=(QF[str(f)]["L"],QF[str(f)]["ang"]) if str(f) in QF else None
        out,info,top=render(f,prev_top=prev,fixK=fixK); prev=top
        cv2.imwrite(f"{W}/out3/{f:04d}.png",out.astype(np.uint8)); print(info); log.append(info)
    json.dump(log,open(f"{W}/out3/log-{a}-{b}.json","w"))
