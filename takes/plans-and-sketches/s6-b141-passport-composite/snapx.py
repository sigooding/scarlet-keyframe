# Snap the left fingers' right-hand boundary x(y) (fingers on the left) to the colour boundary.
import sys, cv2, numpy as np, json
sys.path.insert(0,"/tmp/claude-0/s/839781452299/scratchpad/s6/passport")
from snap import feats
W="/tmp/claude-0/s/839781452299/scratchpad/s6/passport"
def snapx(f,poly,band=10,inner=(8,22),lam=1.2,win=16):
    fr=cv2.imread(f"{W}/frames/{f:04d}.png"); F=feats(fr); Hh,Ww=F.shape[:2]
    p=np.array(poly,np.float32); ys=np.arange(int(np.ceil(p[0,1])),int(np.floor(p[-1,1]))+1)
    xp=np.interp(ys,p[:,1],p[:,0]); nb=2*band+1; S=np.zeros((len(ys),nb),np.float32)
    for i,y in enumerate(ys):
        lo,hi=max(0,i-win),min(len(ys),i+win+1); fp=[];cp=[]
        for j in range(lo,hi,2):
            yy=ys[j]; x0=int(round(xp[j]))
            fp.append(F[yy,max(x0-inner[1],0):max(x0-inner[0],0)]); cp.append(F[yy,min(x0+inner[0],Ww-1):min(x0+inner[1],Ww)])
        fp=np.concatenate(fp); cp=np.concatenate(cp)
        def g(Z):
            m=Z.mean(0); C=np.cov(Z.T)+np.eye(Z.shape[1])*4.0; return m,np.linalg.inv(C),np.linalg.slogdet(C)[1]
        mf,If,df=g(fp); mc,Ic,dc=g(cp)
        x0=int(round(xp[i])); cols=np.clip(np.arange(x0-band-6,x0+band+7),0,Ww-1); Z=F[y,cols]
        lf=-0.5*(np.einsum('ij,jk,ik->i',Z-mf,If,Z-mf)+df); lc=-0.5*(np.einsum('ij,jk,ik->i',Z-mc,Ic,Z-mc)+dc)
        L=np.clip(lf-lc,-8,8); c=np.concatenate([[0],np.cumsum(L)]); tot=c[-1]
        for b in range(nb):
            k=b+6; S[i,b]=c[k]-(tot-c[k])      # fingers (L>0) left of k, card right of k
    idx=np.arange(nb); D=S[0].copy(); back=np.zeros((len(ys),nb),np.int32)
    for i in range(1,len(ys)):
        T=D[None,:]-lam*np.abs(idx[:,None]-idx[None,:]); back[i]=T.argmax(1); D=T.max(1)+S[i]
    path=np.zeros(len(ys),np.int32); path[-1]=D.argmax()
    for i in range(len(ys)-1,0,-1): path[i-1]=back[i,path[i]]
    xs=np.round(xp)+(path-band)
    xs=cv2.GaussianBlur(xs.astype(np.float32).reshape(1,-1),(0,0),sigmaX=1.5,sigmaY=0.1,borderType=cv2.BORDER_REPLICATE).ravel()
    return xs,ys
if __name__=="__main__":
    P=json.load(open(f"{W}/fing-prior.json")); import os
    FG=json.load(open(f"{W}/fingers.json")) if os.path.exists(f"{W}/fingers.json") else {}
    for f in [int(v) for v in sys.argv[1].split(",")]:
        xs,ys=snapx(f,P[str(f)])
        pts=[[round(float(x),1),int(y)] for x,y in zip(xs[::2],ys[::2])]+[[round(float(xs[-1]),1),int(ys[-1])]]
        y0,y1=int(ys[0]),int(ys[-1])
        poly=[[560,y0-1],[float(xs[0]),y0-1]]+pts+[[float(xs[-1]),y1+1],[560,y1+1]]
        FG[str(f)]={"fing":poly}
        print(f,"max shift",float(np.abs(xs-np.interp(ys,np.array(P[str(f)])[:,1],np.array(P[str(f)])[:,0])).max().round(1)))
    json.dump(FG,open(f"{W}/fingers.json","w"))
