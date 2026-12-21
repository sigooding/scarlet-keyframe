# Fit the old card in the exit frames: base quad (237) moved by dx,dy, scaled sx (about its centre),
# blurred by (L,ang). Model = bg*(1-Cb)+g*Pb with the empty background plate; hands excluded.
import sys, os, cv2, numpy as np, json
sys.path.insert(0,"/tmp/claude-0/s/839781452299/scratchpad/s6/passport")
from common import *
from render import motion_kernel, blur
from fitquad import nelder_mead
OC=np.load(f"{W}/OC.npy"); INV=np.load(f"{W}/OC_invalid.npy"); VALID=(~INV).astype(np.float32)
BG=np.load(f"{W}/bg-exit.npy")
A=json.load(open(f"{W}/quads-auto.json"))
def quad_of(base,p):
    q=np.float32(base); c=q.mean(0); dx,dy,sx,sy=p[0],p[1],p[2],p[3]
    q2=(q-c)*np.float32([sx,sy])+c+np.float32([dx,dy]); return q2
def fit(f,base,p0,step):
    fr=frame(f); hm=np.load(f"{W}/hand-exit-{f}.npy").astype(np.float32)
    roi=(hm<0.05); roi[:120]=False; roi[480:]=False; roi[:, :760]=False
    x0,x1,y0,y1=760,1280,120,480
    FR=fr[y0:y1,x0:x1]; B=BG[y0:y1,x0:x1]; R=roi[y0:y1,x0:x1]
    T=np.array([[1,0,-x0],[0,1,-y0],[0,0,1]],np.float64); sz=(x1-x0,y1-y0)
    def model(p):
        q=quad_of(base,p); Hb=T@cv2.getPerspectiveTransform(RC,q).astype(np.float64)
        P=cv2.warpPerspective(OC,Hb,sz,flags=cv2.INTER_LINEAR,borderValue=0)
        V=cv2.warpPerspective(VALID,Hb,sz,flags=cv2.INTER_LINEAR,borderValue=0)
        C=cv2.warpPerspective(np.ones((CH,CW),np.float32),Hb,sz,flags=cv2.INTER_LINEAR,borderValue=0)
        K=motion_kernel(max(0,p[4]),p[5]); return blur(P,K),blur(V*C,K),blur(C,K)
    def err(p,ret=False):
        if p[2]<0.2 or p[3]<0.5 or p[4]<0 or p[4]>160: return 1e9
        Pb,Vb,Cb=model(p)
        use=R&((Cb<0.02)|(Vb>Cb-0.03))
        w=Cb[use]; Y=FR[use]-B[use]*(1-w)[:,None]; Am=Pb[use]
        g=np.clip((Am*Y).sum(0)/np.maximum((Am*Am).sum(0),1e-6),0.6,1.4)
        M=B*(1-Cb)[...,None]+Pb*g; e=np.abs(M-FR)[use].mean()
        if ret: return e,g,M
        return e
    best=None
    for a0 in (0,165,15):
        x,v=nelder_mead(err,np.r_[p0[:5],a0],step,iters=1500)
        if best is None or v<best[1]: best=(x,v)
    x,v=nelder_mead(err,best[0],np.array(step)*0.3,iters=1500)
    e,g,M=err(x,ret=True)
    cv2.imwrite(f"{W}/fitexit-{f}.jpg",np.clip(np.hstack([FR,M,np.abs(M-FR)*3]),0,255).astype(np.uint8))
    q=quad_of(base,x)
    return dict(f=f,quad=q.round(1).tolist(),p=np.round(x,3).tolist(),L=round(float(x[4]),1),ang=round(float(x[5])%180,1),err=round(float(e),2),gain=np.round(g,3).tolist())
if __name__=="__main__":
    out=json.load(open(f"{W}/quads-exit.json")) if os.path.exists(f"{W}/quads-exit.json") else {}
    base=A["237"]
    inits={236:[-37,8,1.15,1.0,30],237:[0,0,1.0,1.0,40],238:[80,-8,0.85,1.0,60],239:[170,0,0.75,1.0,70],240:[260,0,0.65,1.0,70]}
    for f in [int(v) for v in sys.argv[1].split(",")]:
        r=fit(f,base,inits[f],[15,8,0.08,0.05,15,20]); print(json.dumps(r)); out[str(f)]=r
    json.dump(out,open(f"{W}/quads-exit.json","w"),indent=0)
