import cv2, numpy as np, json
W="/tmp/claude-0/s/839781452299/scratchpad/s6/passport"
REF=227
C=json.load(open(f"{W}/quad-{REF}.json")); Q=np.float32([C["TL"],C["TR"],C["BR"],C["BL"]])
T=json.load(open(f"{W}/track.json"))
def gray(f,s=0):
    g=cv2.cvtColor(cv2.imread(f"{W}/frames/{f:04d}.png"),cv2.COLOR_BGR2GRAY).astype(np.float32)
    return cv2.GaussianBlur(g,(0,0),s) if s else g
Hc=cv2.getPerspectiveTransform(np.float32([[0,0],[1,0],[1,1],[0,1]]),Q)
def cardmask(y1=0.78,shape=(720,1280)):
    bq=cv2.perspectiveTransform(np.float32([[0,0],[1,0],[1,y1],[0,y1]]).reshape(-1,1,2),Hc).reshape(-1,2)
    m=np.zeros(shape,np.uint8); cv2.fillPoly(m,[np.int32(bq)],255); return cv2.erode(m,np.ones((7,7),np.uint8))
refmask=cardmask()
H={int(k):np.array(v["H"],np.float64) for k,v in T.items() if v["ecc"] and v["ecc"]>0.85 and int(k)<=235}
def ecc(f,init,s):
    t=gray(REF,s); i=gray(f,s); Hm=init.astype(np.float32).copy()
    try:
        cc,Hm=cv2.findTransformECC(t,i,Hm,cv2.MOTION_HOMOGRAPHY,(cv2.TERM_CRITERIA_EPS|cv2.TERM_CRITERIA_COUNT,300,1e-6),refmask,5)
        return cc,(Hm/Hm[2,2]).astype(np.float64)
    except cv2.error: return None,init
def extrap(a,b):   # motion from b to a, applied again to a
    return a@np.linalg.inv(b)@a
out={}
for direction,frames in (("back",range(214,209,-1)),("fwd",range(236,241))):
    for f in frames:
        n1,n2=(f+1,f+2) if direction=="back" else (f-1,f-2)
        init=extrap(H[n1],H[n2]) if n2 in H else H[n1]
        best=None
        for s in (3.0,1.5):
            cc,Hm=ecc(f,init if best is None else best[1],s)
            if cc is not None: best=(cc,Hm,s)
        if best is None: print(f,"ECC failed; extrapolated"); H[f]=init; out[f]=None; continue
        cc,Hm,s=best
        q=cv2.perspectiveTransform(Q.reshape(-1,1,2),Hm).reshape(-1,2); qi=cv2.perspectiveTransform(Q.reshape(-1,1,2),init).reshape(-1,2)
        print(f,"ecc",round(cc,3),"moved from extrapolation by",round(float(np.abs(q-qi).max()),1),"px")
        H[f]=Hm; out[f]=cc
json.dump({str(k):v.tolist() for k,v in sorted(H.items())},open(f"{W}/H-all.json","w"))
tiles=[]
for f in list(range(210,217))+list(range(233,241)):
    im=cv2.imread(f"{W}/frames/{f:04d}.png")
    if f in H:
        q=cv2.perspectiveTransform(Q.reshape(-1,1,2),H[f]).reshape(-1,2); cv2.polylines(im,[np.int32(q)],True,(0,0,255),1,cv2.LINE_AA)
    c=cv2.resize(im[100:620,540:1280],(370,260)); cv2.putText(c,str(f),(4,16),cv2.FONT_HERSHEY_SIMPLEX,0.5,(0,255,255),1); tiles.append(c)
tiles.append(np.zeros_like(tiles[0]))
rows=[np.concatenate(tiles[i:i+4],1) for i in range(0,16,4)]
cv2.imwrite(f"{W}/track-ends.jpg",np.concatenate(rows,0),[cv2.IMWRITE_JPEG_QUALITY,85])
