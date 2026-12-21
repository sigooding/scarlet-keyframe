# Snap a rough hand contour (frame space, a function of x) to the hand/photo boundary with
# local two-class Gaussian models (Lab + saturation) and a Viterbi path across columns.
import sys, cv2, numpy as np, json
W="/tmp/claude-0/s/839781452299/scratchpad/s6/passport"
def feats(fr):
    lab=cv2.cvtColor(fr,cv2.COLOR_BGR2LAB).astype(np.float32)
    hsv=cv2.cvtColor(fr,cv2.COLOR_BGR2HSV).astype(np.float32)
    F=np.dstack([lab[...,0]*0.5,lab[...,1]*2.0,lab[...,2]*1.5,hsv[...,1]*0.6])
    return cv2.GaussianBlur(F,(0,0),1.0)
def prior_y(poly,xs):
    p=np.array(poly,np.float32); return np.interp(xs,p[:,0],p[:,1])
def snap(f,poly,band=14,inner=(10,28),lam=1.2,win=24):
    fr=cv2.imread(f"{W}/frames/{f:04d}.png"); F=feats(fr); Hh,Ww=F.shape[:2]
    p=np.array(poly,np.float32); xs=np.arange(int(np.ceil(p[0,0])),int(np.floor(p[-1,0]))+1)
    yp=prior_y(poly,xs)
    nb=2*band+1; S=np.zeros((len(xs),nb),np.float32)
    for i,x in enumerate(xs):
        lo,hi=max(0,i-win),min(len(xs),i+win+1)
        hp=[];pp=[]
        for j in range(lo,hi,2):
            xx=xs[j]; y0=int(round(yp[j]))
            hp.append(F[min(y0+inner[0],Hh-1):min(y0+inner[1],Hh),xx]); pp.append(F[max(y0-inner[1],0):max(y0-inner[0],0),xx])
        hp=np.concatenate(hp); pp=np.concatenate(pp)
        def g(Z):
            m=Z.mean(0); C=np.cov(Z.T)+np.eye(Z.shape[1])*4.0; return m,np.linalg.inv(C),np.linalg.slogdet(C)[1]
        mh,Ih,dh=g(hp); mp,Ip,dp=g(pp)
        y0=int(round(yp[i])); rows=np.arange(y0-band-6,y0+band+7); rows=np.clip(rows,0,Hh-1)
        Z=F[rows,x]
        lh=-0.5*(np.einsum('ij,jk,ik->i',Z-mh,Ih,Z-mh)+dh); lp=-0.5*(np.einsum('ij,jk,ik->i',Z-mp,Ip,Z-mp)+dp)
        L=np.clip(lh-lp,-8,8)       # >0 hand, <0 photo
        c=np.concatenate([[0],np.cumsum(L)])
        tot=c[-1]
        # boundary at index k (rows[k] first hand row): score = -sum(L[:k]) + sum(L[k:])
        for b in range(nb):
            k=b+6; S[i,b]=-(c[k])+(tot-c[k])
    # Viterbi: maximise sum S - lam*|db|
    nb_idx=np.arange(nb); D=S[0].copy(); back=np.zeros((len(xs),nb),np.int32)
    for i in range(1,len(xs)):
        T=D[None,:]-lam*np.abs(nb_idx[:,None]-nb_idx[None,:])*1.0
        # account for prior slope: compare offsets, not absolute rows
        back[i]=T.argmax(1); D=T.max(1)+S[i]
    path=np.zeros(len(xs),np.int32); path[-1]=D.argmax()
    for i in range(len(xs)-1,0,-1): path[i-1]=back[i,path[i]]
    ys=np.round(yp).astype(np.float32)+(path-band)
    ys=cv2.GaussianBlur(ys.reshape(1,-1),(0,0),sigmaX=2.0,sigmaY=0.1,borderType=cv2.BORDER_REPLICATE).ravel()
    return xs,ys
if __name__=="__main__":
    P=json.load(open(f"{W}/hand-prior.json")); out={}
    for f in [int(v) for v in sys.argv[1].split(",")]:
        xs,ys=snap(f,P[str(f)]["hand"])
        out[str(f)]={"hand":[[int(x),round(float(y),1)] for x,y in zip(xs[::3],ys[::3])]+[[int(xs[-1]),round(float(ys[-1]),1)]]}
        print(f,"max shift vs prior",float(np.abs(ys-prior_y(P[str(f)]["hand"],xs)).max().round(1)))
    old=json.load(open(f"{W}/hand-snap.json")) if __import__("os").path.exists(f"{W}/hand-snap.json") else {}
    old.update(out); json.dump(old,open(f"{W}/hand-snap.json","w"))
