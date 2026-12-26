import cv2,numpy as np,os
D='/tmp/claude-0/s/839781452299/scratchpad/raid/sheet1/'; T='/tmp/claude-0/s/839781452299/scratchpad/raid/t2/'; R='/home/user/scarlet-keyframe/public/film/img/'
im=cv2.imread(D+'c7.png').astype(np.float32); w=cv2.imread(R+'sets/inn-lobby-night/wide.jpg').astype(np.float32)
dst=np.array([(148,150),(972,142),(970,692),(150,700)],np.float32)/4+np.array([755,90],np.float32)
src=np.array([(182,300),(872,205),(872,738),(192,796)],np.float32)/5.44+np.array([965,25],np.float32)
H=cv2.getPerspectiveTransform(src,dst); g=cv2.warpPerspective(w,H,(im.shape[1],im.shape[0]),flags=cv2.INTER_CUBIC,borderMode=cv2.BORDER_REPLICATE)
# the lit tube of the new picture: bright and blue, inside its bezel
x0,y0,x1,y1=785,118,1003,268; a=im[y0:y1,x0:x1]; m=np.zeros(im.shape[:2],np.uint8)
lit=((a[...,0]>120)&(a.mean(2)>95)).astype(np.uint8); lit[int(262.5-y0):]=0
n,l,st,_=cv2.connectedComponentsWithStats(lit); k=1+np.argmax(st[1:,4]); m[y0:y1,x0:x1]=(l==k)
print('tube',st[k]); s=np.clip(cv2.GaussianBlur(cv2.erode(m,np.ones((3,3),np.uint8)).astype(np.float32),(0,0),1.1),0,1)[...,None]
out=im*(1-s)+g*s
c=lambda a:np.clip(a+.5,0,255).astype(np.uint8)
def save(p,a): cv2.imwrite(R+p,c(a[:,7:1781]),[cv2.IMWRITE_JPEG_QUALITY,94]); print(p,a[:,7:1781].shape)
save('sets/inn-lobby-night/counter.jpg',out); save('sets/inn-lobby-night/key-case.jpg',cv2.imread(D+'c8.png').astype(np.float32)); save('props/black-saloon.jpg',cv2.imread(D+'c9.png').astype(np.float32))
# one stray white pixel on the side view of the mask
p=R+'cast/nw_masked_men/raid-sheet.jpg'
cv2.imwrite(T+'tvnow.png',cv2.resize(c(out[60:320,730:1130]),None,fx=3,fy=3,interpolation=cv2.INTER_CUBIC))
