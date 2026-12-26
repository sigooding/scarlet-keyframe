import cv2, numpy as np, sys
cap=cv2.VideoCapture(sys.argv[1]); Ms=np.load(sys.argv[2]); out=sys.argv[3]; fr=[]
while True:
    ok,f=cap.read()
    if not ok: break
    fr.append(f)
n=len(fr); h,w=fr[0].shape[:2]
st=[cv2.warpAffine(fr[i],Ms[i],(w,h),flags=cv2.INTER_LINEAR|cv2.WARP_INVERSE_MAP,borderMode=cv2.BORDER_REPLICATE) for i in range(n)]
np.save(out+'/st.npy',np.array(st))
early=np.array(st[:57]); late=np.array(st[70:190])
med_all=np.median(np.array(st[0:190:3]),axis=0).astype(np.uint8)
cv2.imwrite(out+'/plate.png',med_all)
x0,y0,x1,y1=280,0,900,360
def up(a): return cv2.resize(a[y0:y1,x0:x1],None,fx=2,fy=2,interpolation=cv2.INTER_CUBIC)
cv2.imwrite(out+'/plate-crop.png',up(med_all))
b=np.clip(up(med_all).astype(np.float32)*2.2,0,255).astype(np.uint8)
cv2.imwrite(out+'/plate-bright.png',b)
sd=np.array(st[0:190:3]).astype(np.float32).std(0).mean(2); cv2.imwrite(out+'/sd.png',np.clip(up(sd.astype(np.float32))*8,0,255).astype(np.uint8))
