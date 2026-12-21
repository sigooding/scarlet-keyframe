import cv2, numpy as np, json
W="/tmp/claude-0/s/839781452299/scratchpad/s6/passport"
REF=227
C=json.load(open(f"{W}/quad-{REF}.json")); Q=np.float32([C["TL"],C["TR"],C["BR"],C["BL"]])
def gray(f): return cv2.cvtColor(cv2.imread(f"{W}/frames/{f:04d}.png"),cv2.COLOR_BGR2GRAY)
gr=gray(REF); H_,W_=gr.shape
m=np.zeros_like(gr); cv2.fillPoly(m,[np.int32(Q)],255); m=cv2.erode(m,np.ones((9,9),np.uint8))
# keep out the hand at the bottom: only the upper 80% of the card (in card coords)
Hc=cv2.getPerspectiveTransform(np.float32([[0,0],[1,0],[1,1],[0,1]]),Q)
band=np.float32([[0,0],[1,0],[1,0.78],[0,0.78]]).reshape(-1,1,2)
bq=cv2.perspectiveTransform(band,Hc).reshape(-1,2)
mb=np.zeros_like(gr); cv2.fillPoly(mb,[np.int32(bq)],255); refmask=cv2.bitwise_and(m,mb)
sift=cv2.SIFT_create(nfeatures=3000,contrastThreshold=0.02)
kr,dr=sift.detectAndCompute(gr,refmask)
print("ref keypoints",len(kr))
bf=cv2.BFMatcher(cv2.NORM_L2)
res={}
for f in range(208,244):
    g=gray(f)
    k,d=sift.detectAndCompute(g,None)
    if d is None or len(k)<8: print(f,"no feats"); continue
    mm=bf.knnMatch(dr,d,k=2)
    good=[a for a,b in mm if a.distance<0.75*b.distance]
    if len(good)<10: print(f,"few matches",len(good)); continue
    src=np.float32([kr[a.queryIdx].pt for a in good]); dst=np.float32([k[a.trainIdx].pt for a in good])
    H,inl=cv2.findHomography(src,dst,cv2.RANSAC,2.0,maxIters=5000,confidence=0.999)
    if H is None: print(f,"no H"); continue
    ni=int(inl.sum())
    # ECC refinement (ref -> f), masked to the card's upper part
    He=H.astype(np.float32).copy()
    try:
        cc,He=cv2.findTransformECC(gr.astype(np.float32),g.astype(np.float32),He,cv2.MOTION_HOMOGRAPHY,
            (cv2.TERM_CRITERIA_EPS|cv2.TERM_CRITERIA_COUNT,200,1e-6),refmask,3)
        He=He/He[2,2]
    except cv2.error as e:
        cc=None
    q=cv2.perspectiveTransform(Q.reshape(-1,1,2),He.astype(np.float64)).reshape(-1,2)
    qs=cv2.perspectiveTransform(Q.reshape(-1,1,2),H).reshape(-1,2)
    res[f]={"H":He.tolist(),"inliers":ni,"matches":len(good),"ecc":None if cc is None else float(cc),"quad":q.tolist(),"dq_sift_ecc":float(np.abs(q-qs).max())}
    print(f, "matches",len(good),"inl",ni,"ecc",None if cc is None else round(cc,3),"|sift-ecc|max",round(res[f]["dq_sift_ecc"],2))
json.dump(res,open(f"{W}/track.json","w"))
