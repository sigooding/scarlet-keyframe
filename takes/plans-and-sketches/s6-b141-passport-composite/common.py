import cv2, numpy as np, json
W="/tmp/claude-0/s/839781452299/scratchpad/s6/passport"
CW,CH=436,524
C=json.load(open(f"{W}/quad-227.json")); Q=np.float32([C["TL"],C["TR"],C["BR"],C["BL"]])
RC=np.float32([[0,0],[CW,0],[CW,CH],[0,CH]])
Hc=cv2.getPerspectiveTransform(RC,Q)          # card -> ref frame
def Hall(): return {int(k):np.array(v) for k,v in json.load(open(f"{W}/H-all.json")).items()}
def frame(f): return cv2.imread(f"{W}/frames/{f:04d}.png").astype(np.float32)
def to_card(img,Hf): return cv2.warpPerspective(img,np.linalg.inv(Hf@Hc),(CW,CH),flags=cv2.INTER_CUBIC,borderMode=cv2.BORDER_REPLICATE)
def to_frame(card,Hf,shape=(720,1280)): return cv2.warpPerspective(card,Hf@Hc,(shape[1],shape[0]),flags=cv2.INTER_LINEAR,borderMode=cv2.BORDER_CONSTANT,borderValue=0)
def coverage(Hf,shape=(720,1280),ss=4):
    # anti-aliased card coverage in frame space (supersampled)
    S=np.diag([ss,ss,1.0])
    q=cv2.perspectiveTransform(RC.reshape(-1,1,2),S@Hf@Hc).reshape(-1,2)
    m=np.zeros((shape[0]*ss,shape[1]*ss),np.uint8); cv2.fillPoly(m,[np.int32(np.round(q))],255)
    return cv2.resize(m.astype(np.float32)/255,(shape[1],shape[0]),interpolation=cv2.INTER_AREA)
