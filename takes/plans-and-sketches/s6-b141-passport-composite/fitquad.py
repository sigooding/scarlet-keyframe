# Fit the old card's pose and motion blur in a blurred frame by synthesis:
# model = bg*(1-blur(coverage)) + gain*blur(plate*coverage), compared over a fixed ROI
# (the init quad dilated) minus occluders (hand below its contour, left fingers polygon).
import sys, os, cv2, numpy as np, json
sys.path.insert(0,"/tmp/claude-0/s/839781452299/scratchpad/s6/passport")
from common import *
from render import motion_kernel, blur
OC=np.load(f"{W}/OC.npy"); INV=np.load(f"{W}/OC_invalid.npy")
VALID=(~INV).astype(np.float32)
def occluders(f,shape=(720,1280)):
    m=np.zeros(shape,np.float32)
    HS=json.load(open(f"{W}/hand-snap.json")); FG=json.load(open(f"{W}/fingers.json")) if os.path.exists(f"{W}/fingers.json") else {}
    if str(f) in HS:
        p=np.array(HS[str(f)]["hand"],np.float32); xs=np.arange(shape[1]); 
        yt=np.interp(xs,p[:,0],p[:,1],left=np.nan,right=np.nan)
        yy=np.arange(shape[0])[:,None]
        m=np.where(np.isfinite(yt)[None,:]&(yy>=yt[None,:]-1),1.0,m)
    if str(f) in FG:
        q=np.int32(np.round(np.array(FG[str(f)]["fing"])))
        cv2.fillPoly(m,[q],1.0)
    return m
def nelder_mead(fun,x0,step,iters=1500,tol=1e-4):
    n=len(x0); pts=[np.array(x0,float)]+[np.array(x0,float)+np.eye(n)[i]*step[i] for i in range(n)]
    vals=[fun(p) for p in pts]
    for it in range(iters):
        o=np.argsort(vals); pts=[pts[i] for i in o]; vals=[vals[i] for i in o]
        if abs(vals[-1]-vals[0])<tol*(abs(vals[0])+1e-9) and it>200: break
        c=np.mean(pts[:-1],0); xr=c+(c-pts[-1]); fr_=fun(xr)
        if fr_<vals[0]:
            xe=c+2*(c-pts[-1]); fe=fun(xe)
            if fe<fr_: pts[-1],vals[-1]=xe,fe
            else: pts[-1],vals[-1]=xr,fr_
        elif fr_<vals[-2]: pts[-1],vals[-1]=xr,fr_
        else:
            xc=c+0.5*(pts[-1]-c); fc=fun(xc)
            if fc<vals[-1]: pts[-1],vals[-1]=xc,fc
            else:
                for i in range(1,len(pts)): pts[i]=pts[0]+0.5*(pts[i]-pts[0]); vals[i]=fun(pts[i])
    i=int(np.argmin(vals)); return pts[i],vals[i]
class Fit:
    def __init__(s,f,q0,pad=28):
        s.f=f; s.fr=frame(f); s.q0=np.float32(q0)
        m=np.zeros((720,1280),np.uint8); cv2.fillPoly(m,[np.int32(np.round(s.q0))],255)
        roi=cv2.dilate(m,cv2.getStructuringElement(cv2.MORPH_ELLIPSE,(2*pad+1,2*pad+1)))>0
        occ=occluders(f)>0.5
        s.roi=roi&~occ
        # background: inpaint the dilated card region from outside
        big=cv2.dilate(m,cv2.getStructuringElement(cv2.MORPH_ELLIPSE,(2*pad+31,2*pad+31)))
        s.bg=cv2.inpaint(np.clip(s.fr,0,255).astype(np.uint8),big,9,cv2.INPAINT_TELEA).astype(np.float32)
        ys,xs=np.where(cv2.dilate(m,np.ones((2*pad+81,2*pad+81),np.uint8))>0)
        s.box=(max(xs.min(),0),min(xs.max()+1,1280),max(ys.min(),0),min(ys.max()+1,720))
        x0,x1,y0,y1=s.box; s.T=np.array([[1,0,-x0],[0,1,-y0],[0,0,1]],np.float64)
        s.sz=(x1-x0,y1-y0); s.FR=s.fr[y0:y1,x0:x1]; s.BG=s.bg[y0:y1,x0:x1]; s.R=s.roi[y0:y1,x0:x1]
    def model(s,p,full=False):
        q=s.q0+np.float32(p[:8]).reshape(4,2); L=max(0.0,p[8]); ang=p[9]
        Hcf=cv2.getPerspectiveTransform(RC,q).astype(np.float64)
        Hb=s.T@Hcf
        P=cv2.warpPerspective(OC,Hb,s.sz,flags=cv2.INTER_LINEAR,borderMode=cv2.BORDER_CONSTANT,borderValue=0)
        V=cv2.warpPerspective(VALID,Hb,s.sz,flags=cv2.INTER_LINEAR,borderMode=cv2.BORDER_CONSTANT,borderValue=0)
        C=cv2.warpPerspective(np.ones((CH,CW),np.float32),Hb,s.sz,flags=cv2.INTER_LINEAR,borderMode=cv2.BORDER_CONSTANT,borderValue=0)
        K=motion_kernel(L,ang)
        Pb=blur(P,K); Vb=blur(V*C,K); Cb=blur(C,K)
        return q,Pb,Vb,Cb,K
    def err(s,p,ret=False):
        q,Pb,Vb,Cb,K=s.model(p)
        use=s.R&((Cb<0.02)|(Vb>Cb-0.02))      # skip pixels where the plate is unknown
        if use.sum()<500: return 1e9
        # closed-form per-channel gain on the card part
        w=Cb[use]; A=Pb[use]; Y=s.FR[use]-s.BG[use]*(1-w)[:,None]
        g=np.clip((A*Y).sum(0)/np.maximum((A*A).sum(0),1e-6),0.6,1.4)
        M=s.BG*(1-Cb)[...,None]+Pb*g
        e=np.abs(M-s.FR)[use].mean()
        reg=1e-3*float(np.sum(np.square(p[:8])))
        if ret: return e,g,M,use
        return e+reg
def run(f,q0,L0=10,a0=90,out=None):
    F=Fit(f,q0)
    best=None
    for a in ([a0] if a0 is not None else [0,45,90,135]):
        x,v=nelder_mead(F.err,np.r_[np.zeros(8),L0,a],np.r_[np.full(8,6.0),4,20],iters=2500)
        if best is None or v<best[1]: best=(x,v)
    x,v=best
    x2,v2=nelder_mead(F.err,x,np.r_[np.full(8,2.0),2,8],iters=2500)
    if v2<v: x,v=x2,v2
    e,g,M,use=F.err(x,ret=True)
    q=F.q0+np.float32(x[:8]).reshape(4,2)
    res=dict(f=f,quad=q.round(1).tolist(),L=round(float(max(0,x[8])),2),ang=round(float(x[9])%180,1),err=round(float(e),2),gain=np.round(g,3).tolist())
    if out:
        x0,x1,y0,y1=F.box; vis=np.hstack([F.FR,M,np.abs(M-F.FR)*3]); 
        cv2.imwrite(out,np.clip(vis,0,255).astype(np.uint8))
    return res
if __name__=="__main__":
    f=int(sys.argv[1]); q0=json.loads(sys.argv[2]); L0=float(sys.argv[3]); a0=None if sys.argv[4]=="any" else float(sys.argv[4])
    r=run(f,q0,L0,a0,out=f"{W}/fit-{f}.jpg"); print(json.dumps(r))
    D=json.load(open(f"{W}/quads-fit.json")) if os.path.exists(f"{W}/quads-fit.json") else {}
    D[str(f)]=r; json.dump(D,open(f"{W}/quads-fit.json","w"),indent=0)
