# Track the cab (static parts) to frame 100 with KLT + similarity/affine, save per-frame matrices, and the median window plate.
import cv2, numpy as np, sys
cap=cv2.VideoCapture(sys.argv[1]); out=sys.argv[2]; fr=[]
while True:
    ok,f=cap.read()
    if not ok: break
    fr.append(f)
fr=np.array(fr); n,h,w,_=fr.shape; REF=100
g=[cv2.cvtColor(f,cv2.COLOR_BGR2GRAY) for f in fr]
clahe=cv2.createCLAHE(3.0,(8,8)); g=[clahe.apply(x) for x in g]
m=np.zeros((h,w),np.uint8)
m[100:330,0:330]=255      # seat back
m[0:300,300:372]=255      # window's left edge
m[0:60,330:760]=255       # window's top edge
m[170:420,1040:1344]=255  # dash
p0=cv2.goodFeaturesToTrack(g[REF],400,0.01,8,mask=m).astype(np.float32)
Ms=[None]*n; Ms[REF]=np.float32([[1,0,0],[0,1,0]])
def walk(rng):
    prev=np.float32([[1,0,0],[0,1,0]])
    for i in rng:
        guess=(p0.reshape(-1,2)@prev[:,:2].T+prev[:,2]).reshape(-1,1,2).astype(np.float32)
        p1,st,err=cv2.calcOpticalFlowPyrLK(g[REF],g[i],p0,guess.copy(),winSize=(31,31),maxLevel=3,flags=cv2.OPTFLOW_USE_INITIAL_FLOW)
        ok=(st.ravel()==1)&(err.ravel()<30)
        M,inl=cv2.estimateAffinePartial2D(p0[ok],p1[ok],ransacReprojThreshold=1.5)
        Ms[i]=M.astype(np.float32); prev=Ms[i]
        if i%24==0: print(i,int(ok.sum()),int(inl.sum()),np.round(M,3).tolist())
walk(range(REF+1,n)); walk(range(REF-1,-1,-1))
np.save(out,np.array(Ms))
