# Final renderer: supersampled warps; traced occluders where available; "direct" mode with a soft
# photo and crisp edges for the blurred lift frames (212-214); render2's scheme elsewhere.
import sys, os, json; sys.path.insert(0,"/tmp/claude-0/s/839781452299/scratchpad/s6/passport")
from common import *
from render import motion_kernel, blur
import render2 as R2
import render3 as R3
H=R3.H; QF=R3.QF
OC,INV,MC=R2.OC,R2.INV,R2.MC
SS=3
def warp_ss(card,Hf,shape=(720,1280)):
    """card-space image -> frame, rendered at SSx and area-averaged (anti-aliased)."""
    q=cv2.perspectiveTransform(RC.reshape(-1,1,2),Hf@Hc).reshape(-1,2)
    x0=int(max(np.floor(q[:,0].min())-4,0)); x1=int(min(np.ceil(q[:,0].max())+4,shape[1]))
    y0=int(max(np.floor(q[:,1].min())-4,0)); y1=int(min(np.ceil(q[:,1].max())+4,shape[0]))
    T=np.array([[SS,0,-x0*SS+(SS-1)/2],[0,SS,-y0*SS+(SS-1)/2],[0,0,1]],np.float64)   # pixel-centre aligned
    c=card if card.ndim==3 else card[...,None]
    pre=np.dstack([c,np.ones(c.shape[:2],np.float32)])        # premultiplied with coverage
    big=cv2.warpPerspective(pre,T@Hf@Hc,((x1-x0)*SS,(y1-y0)*SS),flags=cv2.INTER_LINEAR,borderMode=cv2.BORDER_CONSTANT,borderValue=0)
    small=cv2.resize(big,(x1-x0,y1-y0),interpolation=cv2.INTER_AREA)
    out=np.zeros(shape+(pre.shape[2],),np.float32); out[y0:y1,x0:x1]=small
    return out[...,:-1],out[...,-1]          # premultiplied colour, coverage
DIRECT={212:dict(sig=4.0,L=8),213:dict(sig=3.0,L=5),214:dict(sig=2.2,L=5)}
def render(f,prev_top=None):
    fr=frame(f); Hf=H[f]
    hand,fing=R3.occ_masks(f,feather=1.4+(DIRECT[f]["L"]/6 if f in DIRECT else 0))
    occ=np.zeros((720,1280),np.float32)
    if hand is not None: occ=np.maximum(occ,hand)
    if fing is not None: occ=np.maximum(occ,fing)
    if f in DIRECT:
        d=DIRECT[f]; g=np.array(QF[str(f)]["gain"],np.float32)      # BGR, constant
        # photo content softened in card space (frame px -> card px: ~2x)
        mc=cv2.GaussianBlur(MC*g,(0,0),d["sig"]*2.0)
        q=np.float32(QF[str(f)]["quad"]); cen=q.mean(0); qd=cen+(q-cen)*1.012
        Hd=cv2.getPerspectiveTransform(RC,qd).astype(np.float64)@np.linalg.inv(Hc)
        P,A=warp_ss(mc,Hd)
        K=motion_kernel(d["L"],QF[str(f)]["ang"])
        Pb=blur(P,K); Ab=blur(A,K)
        vis=(1-occ)
        out=fr*(1-vis*Ab)[...,None]+vis[...,None]*Pb
        return np.clip(out,0,255),dict(f=f,mode="direct",L=d["L"],sig=d["sig"]),None
    # standard: plate-based gain/blur, direct interior + difference fringe
    cw_old=coverage(Hf)
    CF=to_card(fr,Hf)
    occ_card=to_card(np.repeat(occ[...,None],3,2),Hf)[...,0]
    vis0=(~INV)&(R2.V<0.6)&(R2.U>0.04)&(R2.U<0.96)&(R2.V>0.03)&(occ_card<0.05)
    if vis0.sum()<3000: vis0=(~INV)&(R2.V<0.6)&(occ_card<0.05)
    G,coefs=R2.plane_gain(CF,vis0)
    oldP,cw=warp_ss(OC*G,Hf); old_c=oldP
    inner=(cv2.erode((cw>0.99).astype(np.uint8),np.ones((15,15),np.uint8))>0)&(to_frame(vis0.astype(np.float32),Hf)>0.99)
    ys,xs=np.where(cw>0); box=(max(xs.min()-40,0),min(xs.max()+40,1280),max(ys.min()-40,0),min(ys.max()+40,720))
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
        Vf=1-occ
    mar_c,_=warp_ss(MC*G,Hf)
    mar_b=blur(mar_c,K); cwb=blur(cw,K)
    diff=fr+Vf[...,None]*(mar_b-old_b)
    direct=fr*(1-Vf*cwb)[...,None]+Vf[...,None]*mar_b
    wint=np.clip((cwb-0.92)/0.08,0,1)[...,None]
    out=np.clip(wint*direct+(1-wint)*diff,0,255)
    return out,dict(f=f,mode="std",blurL=L,ang=ang,err=round(float(e),2),traced=hand is not None),top
if __name__=="__main__":
    os.makedirs(f"{W}/out4",exist_ok=True)
    a,b=[int(v) for v in sys.argv[1].split("-")]
    prev=None; log=[]
    for f in range(a,b+1):
        out,info,top=render(f,prev_top=prev); prev=top
        cv2.imwrite(f"{W}/out4/{f:04d}.png",out.astype(np.uint8)); print(info); log.append(info)
    json.dump(log,open(f"{W}/out4/log-{a}-{b}.json","w"))
