import sys, cv2, numpy as np
W="/tmp/claude-0/s/839781452299/scratchpad/s6/passport"
fs=[int(x) for x in sys.argv[1].split(",")]; out=sys.argv[2]
x0,x1,y0,y1=[int(v) for v in sys.argv[3].split(",")] if len(sys.argv)>3 else (600,1110,130,580)
sc=float(sys.argv[4]) if len(sys.argv)>4 else 0.8
rows=[]
for f in fs:
    a=cv2.imread(f"{W}/frames/{f:04d}.png")[y0:y1,x0:x1]
    import os
    sub=sys.argv[5] if len(sys.argv)>5 else "out2"; p=f"{W}/{sub}/{f:04d}.png"
    b=cv2.imread(p)[y0:y1,x0:x1] if os.path.exists(p) else np.zeros_like(a)
    a=cv2.resize(a,None,fx=sc,fy=sc,interpolation=cv2.INTER_AREA); b=cv2.resize(b,None,fx=sc,fy=sc,interpolation=cv2.INTER_AREA)
    for im,t in ((a,f"{f} take"),(b,f"{f} new")): cv2.putText(im,t,(6,22),cv2.FONT_HERSHEY_SIMPLEX,0.7,(0,255,255),2)
    rows.append(np.hstack([a,np.full((a.shape[0],6,3),0,np.uint8),b]))
cv2.imwrite(out,np.vstack(rows),[cv2.IMWRITE_JPEG_QUALITY,90])
