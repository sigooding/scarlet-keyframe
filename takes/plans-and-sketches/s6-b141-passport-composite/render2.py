import sys, os, json; sys.path.insert(0,"/tmp/claude-0/s/839781452299/scratchpad/s6/passport")
from common import *
from render import motion_kernel, blur
H=Hall()
OC=np.load(f"{W}/OC.npy"); INV=np.load(f"{W}/OC_invalid.npy")
M=cv2.imread(f"{W}/mara-clean.png").astype(np.float32)
k=OC.reshape(-1,3).mean(0)/M.reshape(-1,3).mean(0)
MC=M*k
yy,xx=np.mgrid[0:CH,0:CW].astype(np.float32)
U,V=xx/CW,yy/CH
def est_blur(fr,old_c,inner,box):
    x0,x1,y0,y1=box; best=(1e18,None,0,0)
    for L in [0,1.5,3,4.5,6,8,10,13,16,20]:
        for ang in ([0] if L==0 else range(0,180,15)):
            K=motion_kernel(L,ang); b=blur(old_c[y0:y1,x0:x1],K)
            e=float(np.mean(np.abs((b-fr[y0:y1,x0:x1])[inner[y0:y1,x0:x1]])))
            if e<best[0]: best=(e,K,L,ang)
    return best
def plane_gain(CF,mask):
    A=np.stack([np.ones(mask.sum()),U[mask],V[mask]],1); G=np.zeros((CH,CW,3),np.float32); coefs=[]
    for c in range(3):
        y=CF[...,c][mask]/np.maximum(OC[...,c][mask],1)
        coef,*_=np.linalg.lstsq(A,y,rcond=None)
        # robust: refit without outliers
        r=y-A@coef; keep=np.abs(r)<2.5*np.median(np.abs(r))+1e-3
        coef,*_=np.linalg.lstsq(A[keep],y[keep],rcond=None)
        G[...,c]=coef[0]+coef[1]*U+coef[2]*V; coefs.append(coef)
    return G,np.array(coefs)
def hand_top(Dcard,f):
    # per column: topmost row of the hand coming up from the bottom
    thr=22 if f<=221 else 30
    B=(Dcard>thr).astype(np.uint8)
    B=cv2.morphologyEx(B,cv2.MORPH_CLOSE,cv2.getStructuringElement(cv2.MORPH_ELLIPSE,(21,21)))
    n,lab,st,_=cv2.connectedComponentsWithStats(B)
    keep=np.zeros_like(B)
    for i in range(1,n):
        x,y,w,h,a=st[i]
        if y+h>=CH-4 and a>400: keep[lab==i]=1      # touches the bottom edge
    keep|=INV.astype(np.uint8)
    top=np.full(CW,CH+12.0,np.float32)
    for u in range(CW):
        rows=np.where(keep[:,u]>0)[0]
        rows=rows[rows>CH*0.35]
        if len(rows): top[u]=rows.min()
    # smooth: median then gaussian, but never let it drop below what the plate's thumb needs
    pad=np.pad(top,(7,7),mode="edge")
    top=np.array([np.median(pad[i:i+15]) for i in range(CW)],np.float32)
    top=cv2.GaussianBlur(top.reshape(1,-1),(0,0),sigmaX=4,sigmaY=0.1,borderType=cv2.BORDER_REPLICATE).ravel()
    return top
def render(f,info_only=False,prev_top=None):
    fr=frame(f); Hf=H[f]; cw=coverage(Hf)
    CF=to_card(fr,Hf)
    vis0=(~INV)&(V<0.6)&(U>0.04)&(U<0.96)&(V>0.03)
    G,coefs=plane_gain(CF,vis0)
    oldL=OC*G; marL=MC*G
    old_c=to_frame(oldL,Hf)*cw[...,None]
    inner=(cv2.erode((cw>0.99).astype(np.uint8),np.ones((15,15),np.uint8))>0)&(to_frame(vis0.astype(np.float32),Hf)>0.99)
    ys,xs=np.where(cw>0); box=(max(xs.min()-40,0),min(xs.max()+40,1280),max(ys.min()-40,0),min(ys.max()+40,720))
    e,K,L,ang=est_blur(fr,old_c,inner,box)
    old_b=blur(old_c,K)
    D=cv2.GaussianBlur(np.abs(fr-old_b).mean(2),(0,0),2.0)
    Dcard=to_card(D[...,None].repeat(3,2),Hf)[...,0]
    top=hand_top(Dcard,f)
    if prev_top is not None: top=0.5*top+0.5*np.minimum(top,prev_top)
    soft=4.0+L*0.6
    Vc=np.clip((top[None,:]-yy)/soft+0.5,0,1)          # 1 above the hand edge, 0 below
    if f<=219:   # left fingertips over the top-left corner
        fing=np.clip(((0.075-U)/0.02)+0.5,0,1)*np.clip((0.24-V)/0.03+0.5,0,1)*np.clip((V-0.02)/0.02+0.5,0,1)
        Vc=Vc*(1-fing)
    Vf=to_frame(np.repeat(Vc[...,None],3,2),Hf)[...,0]
    Vf=blur(Vf,K) if K is not None else Vf
    mar_c=to_frame(marL,Hf)*cw[...,None]
    mar_b=blur(mar_c,K); cwb=blur(cw,K)
    diff=fr+Vf[...,None]*(mar_b-old_b)
    direct=fr*(1-Vf*cwb)[...,None]+Vf[...,None]*mar_b
    wint=np.clip((cwb-0.92)/0.08,0,1)[...,None]
    out=np.clip(wint*direct+(1-wint)*diff,0,255)
    info=dict(f=f,blurL=L,ang=ang,err=round(e,2),gain=coefs[:,0].round(3)[::-1].tolist())
    return out,info,top
if __name__=="__main__":
    os.makedirs(f"{W}/out2",exist_ok=True)
    fs=[int(x) for x in sys.argv[1].split(",")] if "," in sys.argv[1] else list(range(int(sys.argv[1].split("-")[0]),int(sys.argv[1].split("-")[1])+1))
    prev=None; log=[]
    for f in fs:
        out,info,top=render(f,prev_top=prev); prev=top
        cv2.imwrite(f"{W}/out2/{f:04d}.png",out.astype(np.uint8)); print(info); log.append(info)
    json.dump(log,open(f"{W}/out2/log-{fs[0]}-{fs[-1]}.json","w"))
