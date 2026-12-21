# Exit frames: erase the old card with the empty background plate, draw Mara's card at the fitted
# pose and blur, keep the hands (redness mattes) from the take.
import sys, os, json; sys.path.insert(0,"/tmp/claude-0/s/839781452299/scratchpad/s6/passport")
from common import *
from render import motion_kernel, blur
import render2 as R2
from render4 import warp_ss
BG=np.load(f"{W}/bg-exit.npy")
QE=json.load(open(f"{W}/quads-exit-final.json"))
MC=R2.MC; OC=R2.OC
def render(f):
    fr=frame(f); hm=np.load(f"{W}/hand-exit-{f}.npy").astype(np.float32)
    r=QE[str(f)]; q=np.float32(r["quad"]); g=np.float32(r["gain"])
    Hn=cv2.getPerspectiveTransform(RC,q).astype(np.float64)@np.linalg.inv(Hc)
    K=motion_kernel(r["L"],r["ang"])
    P,A=warp_ss(MC*g,Hn); Pb=blur(P,K); Ab=blur(A,K)
    # old footprint: same pose and blur (the old card sat there) + anything that differs from the plate
    _,Ao=warp_ss(OC,Hn); Aob=blur(Ao,K)
    D=np.abs(fr-BG).mean(2); D=cv2.GaussianBlur(D,(0,0),2)
    near=cv2.dilate((Aob>0.01).astype(np.uint8),np.ones((61,61),np.uint8))>0
    diffm=(D>9)&near
    Rm=((Aob>0.004)|(Ab>0.004)|diffm).astype(np.uint8)
    Rm[480:]=0; Rm[:, :760]=0
    Rm=cv2.dilate(Rm,cv2.getStructuringElement(cv2.MORPH_ELLIPSE,(25,25)))
    Rs=cv2.GaussianBlur(Rm.astype(np.float32),(0,0),5)
    # match the plate's exposure to this frame on a ring outside the card, away from the hands
    ring=(cv2.dilate(Rm,np.ones((41,41),np.uint8))>0)&(Rm==0)&(hm<0.02); ring[480:]=False
    gb=(fr[ring].mean(0)/np.maximum(BG[ring].mean(0),1)) if ring.sum()>500 else np.ones(3,np.float32)
    bgf=BG*gb
    new=bgf*(1-Ab)[...,None]+Pb
    inside=hm[...,None]*fr+(1-hm[...,None])*new
    out=Rs[...,None]*inside+(1-Rs[...,None])*fr
    return np.clip(out,0,255),dict(f=f,L=r["L"],ang=r["ang"],bg_gain=np.round(gb,3).tolist())
if __name__=="__main__":
    os.makedirs(f"{W}/out4",exist_ok=True)
    for f in [int(v) for v in sys.argv[1].split(",")]:
        out,info=render(f); cv2.imwrite(f"{W}/out4/{f:04d}.png",out.astype(np.uint8)); print(info)
