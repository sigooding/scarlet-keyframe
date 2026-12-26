# Scene 10, the photographs on Jack's desk (lipsync-vera-and-jack-thats-us.mp4, its first 49 frames): the take drew
# a round red fish on a pin for Mara's hair clip. This paints it out with wood from beside it, lays the film's own
# red bird (public/film/img/props/red-bird-clip.jpg) in its place with a shadow, follows the camera's small drift, and
# writes only the difference onto the clip's own planes. No credits. Dec 2026.
#   <venv with cv2>/bin/python -I office-red-bird.py <clip.mp4> <red-bird-clip.jpg> <work folder> <out.mp4> [crf, 15]
import subprocess,numpy as np,cv2,sys
V,B,O,OUT=sys.argv[1:5]; W,H=1920,1080; N=49
p=subprocess.run(['ffmpeg','-nostdin','-v','error','-i',V,'-frames:v',str(N),'-f','rawvideo','-pix_fmt','bgr24','-'],capture_output=True).stdout
f=np.frombuffer(p,np.uint8).reshape(-1,H,W,3)
x0,y0,x1,y1=1060,560,1660,1010                       # working region
R=[a[y0:y1,x0:x1] for a in f]; r0=R[0]; h,w=r0.shape[:2]
# 1. the wood without the wrong clip: a mask of the clip, then filled from the wood round it
hsv=cv2.cvtColor(r0,cv2.COLOR_BGR2HSV); m=np.zeros((h,w),np.uint8)
poly=np.array([[1258,738],[1300,736],[1336,744],[1362,736],[1400,737],[1412,750],[1412,776],[1402,792],[1430,824],[1432,850],[1396,852],[1330,836],[1306,846],[1264,840],[1258,812],[1252,798],[1258,776]])-[x0,y0]
cv2.fillPoly(m,[poly],255); m=cv2.dilate(m,np.ones((9,9),np.uint8)); m[:742-y0-2,1330-x0:]=0
# fill with wood moved from below the clip, joined in the gradient domain, so the grain goes on
src=np.roll(r0,(-26,-172),axis=(0,1)); c=cv2.boundingRect(m); ctr=(c[0]+c[2]//2,c[1]+c[3]//2)
plate=cv2.seamlessClone(src,r0,m.copy(),ctr,cv2.NORMAL_CLONE)
# 2. the bird, at its size on this desk, with its own shadow and a finger of its own wood
b=cv2.imread(B); sc=0.40; bx0,by0,bx1,by1=430,180,930,580
bc=b[by0:by1,bx0:bx1]; bs=cv2.resize(bc,None,fx=sc,fy=sc,interpolation=cv2.INTER_AREA); bs=cv2.GaussianBlur(bs,(0,0),0.7)
hb,wb=bs.shape[:2]; cx,cy=1342-x0,806-y0             # where its middle goes
ox,oy=cx-wb//2,cy-hb//2
# the bird itself (enamel, silver) cut from its picture
hs=cv2.cvtColor(bc,cv2.COLOR_BGR2HSV); red=((hs[...,1]>150)&((hs[...,0]<8)|(hs[...,0]>172))&(hs[...,2]>45)).astype(np.uint8)
red=cv2.morphologyEx(red,cv2.MORPH_CLOSE,cv2.getStructuringElement(cv2.MORPH_ELLIPSE,(11,11)))
n,lab,st,_=cv2.connectedComponentsWithStats(red); red=(lab==1+np.argmax(st[1:,4])).astype(np.uint8)
cs,_=cv2.findContours(red,cv2.RETR_EXTERNAL,cv2.CHAIN_APPROX_NONE); red=np.zeros_like(red); cv2.drawContours(red,cs,-1,1,-1)
red=cv2.morphologyEx(red,cv2.MORPH_OPEN,cv2.getStructuringElement(cv2.MORPH_ELLIPSE,(5,5)))
# the glare on its head and neck belongs to it too
cv2.fillPoly(red,[np.array([[499,395],[498,375],[504,359],[517,348],[536,343],[556,345],[576,353],[590,362],[600,370],[610,367],[625,358],[642,352],[642,420],[560,420]])-[bx0,by0]],1)
a=cv2.GaussianBlur(red.astype(np.float32),(0,0),1.0); a=np.clip((a-.35)/.5,0,1)
# the silver: beak, the two loops of the pin, the feet, the ring behind the tail
v=hs[...,2].astype(np.float32); sa=hs[...,1].astype(np.float32); wire=np.clip((v-88)/45,0,1)*np.clip((165-sa)/50,0,1)
box=np.zeros_like(a)
for poly in ([[478,396],[512,390],[516,420],[478,424]],[[470,418],[520,414],[552,444],[548,466],[480,470]],[[512,448],[552,444],[582,482],[540,512],[514,500]],[[670,484],[730,480],[730,512],[690,534],[670,530]],[[776,362],[826,312],[870,308],[872,352],[840,360],[788,374]]):
    cv2.fillPoly(box,[np.array(poly)-[bx0,by0]],1.)
a=np.maximum(a,cv2.dilate(wire*box,np.ones((3,3),np.uint8)))
cv2.imwrite(O+'/cut.png',np.dstack([bc,(a*255).astype(np.uint8)]))
al=cv2.GaussianBlur(cv2.resize(a,(wb,hb),interpolation=cv2.INTER_AREA),(0,0),0.6)
comp=plate.astype(np.float32)
def lay(img,x,y):
    z=np.zeros((h,w)+img.shape[2:],np.float32); z[y:y+hb,x:x+wb]=img; return z
sh=cv2.GaussianBlur(lay(al,ox+4,oy+5),(0,0),3.2)*0.62+cv2.GaussianBlur(lay(al,ox+1,oy+2),(0,0),1.2)*0.35
comp*=(1-np.clip(sh,0,.8))[...,None]
# its light here: a touch darker and cooler than on its own warm picture
tone=np.array([1.12,0.96,0.88],np.float32)
A=lay(al,ox,oy)[...,None]; comp=comp*(1-A)+np.clip(lay(bs.astype(np.float32)*tone,ox,oy),0,255)*A
comp=np.clip(comp,0,255); cv2.imwrite(O+'/region0.png',comp.astype(np.uint8))
# 3. the area that is replaced, with soft edges
z=((np.clip(sh,0,1)>.02)|(A[...,0]>.01)|(m>0)).astype(np.uint8); z=cv2.dilate(z,np.ones((9,9),np.uint8)); M=cv2.GaussianBlur(z.astype(np.float32),(0,0),3)
# 4. the camera's small drift, from the wood and the prints round the clip
g0=cv2.cvtColor(r0,cv2.COLOR_BGR2GRAY); keep=(cv2.dilate(m,np.ones((15,15),np.uint8))==0).astype(np.uint8)*255; keep[360:, :430]=0  # not the hand
T=np.eye(2,3,dtype=np.float32); out=[]; log=[]
for i in range(N):
    g=cv2.cvtColor(R[i],cv2.COLOR_BGR2GRAY)
    e,T=cv2.findTransformECC(g0,g,T,cv2.MOTION_AFFINE,(3,120,1e-6),keep,5)
    k=lambda im:cv2.warpAffine(im,T,(w,h),flags=cv2.INTER_CUBIC|cv2.WARP_INVERSE_MAP if False else cv2.INTER_CUBIC,borderMode=cv2.BORDER_REPLICATE)
    Mi=np.clip(k(M),0,1)[...,None]; ci=k(comp); base=k(r0.astype(np.float32))
    # light change of this frame against the first, kept
    d=cv2.GaussianBlur(R[i].astype(np.float32)-base,(0,0),12)*0
    out.append(np.clip(R[i]*(1-Mi)+(ci+d)*Mi,0,255).astype(np.uint8)); c=T@np.array([282,246,1]); log.append((round(float(c[0]-282),2),round(float(c[1]-246),2),round(float(e),4)))
print('drift at the clip, every 6 frames:',log[::6],log[-1])
np.save(O+'/out.npy',np.array(out)); 
for i in (0,24,48): cv2.imwrite(f'{O}/o{i}.png',out[i])
cv2.imwrite(O+'/plate.png',plate)
# ---- write it into the clip
n=W*H*3//2; new=np.array(out)
d=subprocess.Popen(['ffmpeg','-nostdin','-v','error','-i',V,'-f','rawvideo','-pix_fmt','yuv420p','-'],stdout=subprocess.PIPE)
o=subprocess.run(['ffmpeg','-nostdin','-v','error','-i',V,'-frames:v',str(N),'-f','rawvideo','-pix_fmt','bgr24','-'],capture_output=True).stdout
o=np.frombuffer(o,np.uint8).reshape(-1,H,W,3)
e=subprocess.Popen(['ffmpeg','-v','error','-y','-f','rawvideo','-pix_fmt','yuv420p','-s',f'{W}x{H}','-r','24','-color_range','tv','-colorspace','bt709','-i','-','-c:v','libx264','-preset','slow','-crf',sys.argv[5] if len(sys.argv)>5 else '15','-pix_fmt','yuv420p','-color_range','tv','-colorspace','bt709','-color_primaries','bt709','-color_trc','bt709','-force_key_frames','0,2.041667,6.375,8.416667','-movflags','+faststart',OUT],stdin=subprocess.PIPE)
M=np.array([[0.0722,0.7152,0.2126],[0.5,-0.3854,-0.1146],[-0.0458,-0.4542,0.5]])   # bgr -> y,cb,cr (bt709)
i=0
while True:
    b=d.stdout.read(n)
    if len(b)<n: break
    if i<N:
        a=np.frombuffer(b,np.uint8).copy(); h,w=new.shape[1:3]
        df=new[i].astype(np.float32)-o[i][y0:y0+h,x0:x0+w].astype(np.float32)
        yy=(df@M[0])*219/255; cb=(df@M[1])*224/255; cr=(df@M[2])*224/255
        Y=a[:W*H].reshape(H,W); U=a[W*H:W*H*5//4].reshape(H//2,W//2); Z=a[W*H*5//4:].reshape(H//2,W//2)
        def add(p,q,x,y): r=p[y:y+q.shape[0],x:x+q.shape[1]]; r[:]=np.clip(np.round(r+q),16,240)
        add(Y,yy,x0,y0); half=lambda q:cv2.resize(q,(w//2,h//2),interpolation=cv2.INTER_AREA)
        add(U,half(cb),x0//2,y0//2); add(Z,half(cr),x0//2,y0//2); b=a.tobytes()
    e.stdin.write(b); i+=1
e.stdin.close(); e.wait(); print(i,'frames')
