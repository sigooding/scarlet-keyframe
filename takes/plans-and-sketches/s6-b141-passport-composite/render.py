import sys; sys.path.insert(0,"/tmp/claude-0/s/839781452299/scratchpad/s6/passport")
from common import *
H=Hall()
OC=np.load(f"{W}/OC.npy"); INV=np.load(f"{W}/OC_invalid.npy")
M=cv2.imread(f"{W}/mara-clean.png").astype(np.float32)
k=OC.reshape(-1,3).mean(0)/M.reshape(-1,3).mean(0)
MC=M*k
yy,xx=np.mgrid[0:CH,0:CW]
def motion_kernel(L,ang):
    if L<0.75: return None
    n=int(np.ceil(L))*2+1; K=np.zeros((n,n),np.float32); c=n//2
    dx,dy=np.cos(np.radians(ang)),np.sin(np.radians(ang))
    for t in np.linspace(-L/2,L/2,int(L*4)+1):
        x,y=c+t*dx,c+t*dy; x0,y0=int(np.floor(x)),int(np.floor(y)); fx,fy=x-x0,y-y0
        for (xi,yi,wv) in ((x0,y0,(1-fx)*(1-fy)),(x0+1,y0,fx*(1-fy)),(x0,y0+1,(1-fx)*fy),(x0+1,y0+1,fx*fy)):
            if 0<=xi<n and 0<=yi<n: K[yi,xi]+=wv
    return K/K.sum()
def blur(img,K): return img if K is None else cv2.filter2D(img,-1,K,borderType=cv2.BORDER_REPLICATE)
def render(f,dbg=False,force_kernel=None):
    fr=frame(f); Hf=H[f]
    cw=coverage(Hf)
    CF=to_card(fr,Hf)
    top=(yy<CH*0.7)&~INV
    g=np.median((CF[top]/np.maximum(OC[top],1)),0)
    old=to_frame(OC*g,Hf); valid=to_frame((~INV).astype(np.float32),Hf)
    # interior for blur estimation: well inside the card and valid
    inner=cv2.erode((cw>0.99).astype(np.uint8),np.ones((15,15),np.uint8))>0
    inner&=valid>0.99
    ys,xs=np.where(cw>0); x0,x1,y0,y1=max(xs.min()-30,0),min(xs.max()+30,1280),max(ys.min()-30,0),min(ys.max()+30,720)
    oldc=old*cw[...,None]
    best=(1e18,None,0,0)
    if force_kernel is not None: best=(0,motion_kernel(*force_kernel),*force_kernel)
    else:
        for L in [0,1.5,3,4.5,6,8,10,13,16]:
            for ang in ([0] if L==0 else range(0,180,15)):
                K=motion_kernel(L,ang)
                b=blur(oldc[y0:y1,x0:x1],K)
                d=(b-fr[y0:y1,x0:x1])[inner[y0:y1,x0:x1]]
                e=float(np.mean(np.abs(d)))
                if e<best[0]: best=(e,K,L,ang)
    e,K,L,ang=best
    oldb=blur(oldc,K)
    D=np.abs(fr-oldb).mean(2)
    D=cv2.GaussianBlur(D,(0,0),1.2)
    occ=np.clip((D-14)/14,0,1)
    occ=cv2.morphologyEx(occ,cv2.MORPH_OPEN,np.ones((3,3),np.uint8))
    occ=cv2.GaussianBlur(occ,(0,0),0.8)
    delta=to_frame((MC-OC)*g*(~INV)[...,None],Hf)*cw[...,None]
    deltab=blur(delta,K)
    vis=(1-occ)[...,None]
    out=fr+vis*deltab
    out=np.clip(out,0,255)
    return out,dict(gain=g.round(3).tolist(),blurL=L,blurAng=ang,err=round(e,2)),occ
if __name__=="__main__":
    import os
    os.makedirs(f"{W}/out",exist_ok=True)
    fs=[int(x) for x in sys.argv[1].split(",")]
    for f in fs:
        out,info,occ=render(f)
        cv2.imwrite(f"{W}/out/{f:04d}.png",out.astype(np.uint8))
        np.save(f"{W}/out/occ-{f:04d}.npy",occ.astype(np.float16))
        print(f,info)
