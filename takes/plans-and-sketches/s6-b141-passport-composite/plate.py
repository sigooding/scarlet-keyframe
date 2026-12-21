import sys; sys.path.insert(0,"/tmp/claude-0/s/839781452299/scratchpad/s6/passport")
from common import *
H=Hall()
cards=[]
for f in range(222,234):
    cards.append(to_card(frame(f),H[f]))
cards=np.array(cards)
ref=np.median(cards,0)
# per-frame gain to the median, then the median again
g=[np.median((c/np.maximum(ref,1)).reshape(-1,3)[::7],0) for c in cards]
cards2=np.array([c/gg for c,gg in zip(cards,g)])
OC=np.median(cards2,0)
var=np.median(np.abs(cards2-OC),0).mean(2)
print("per-frame gains:",np.round(np.array(g)[:,::-1],3).tolist())
# where is the hand in the plate? skin-ish and in the bottom part, or unstable
B,G,R=OC[...,0],OC[...,1],OC[...,2]
yy,xx=np.mgrid[0:CH,0:CW]
hand=((R-B)>40)&((R-G)>18)&(yy>CH*0.55)
hand|=(var>10)&(yy>CH*0.55)
hand=cv2.morphologyEx(hand.astype(np.uint8)*255,cv2.MORPH_CLOSE,np.ones((9,9),np.uint8))
hand=cv2.dilate(hand,cv2.getStructuringElement(cv2.MORPH_ELLIPSE,(15,15)))
np.save(f"{W}/OC.npy",OC.astype(np.float32)); np.save(f"{W}/OC_invalid.npy",hand>0)
vis=OC.copy(); vis[hand>0]=vis[hand>0]*0.5+np.array([0,0,255])*0.5
cv2.imwrite(f"{W}/OC.png",np.clip(np.concatenate([OC,vis],1),0,255).astype(np.uint8))
print("OC mean BGR",OC.reshape(-1,3).mean(0).round(1),"brightest 2%:",np.percentile(OC.reshape(-1,3),98,axis=0).round(1))
M=cv2.imread(f"{W}/mara-clean.png").astype(np.float32)
print("Mara mean BGR",M.reshape(-1,3).mean(0).round(1),"brightest 2%:",np.percentile(M.reshape(-1,3),98,axis=0).round(1))
