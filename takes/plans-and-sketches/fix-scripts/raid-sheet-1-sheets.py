import cv2,numpy as np
D='/tmp/claude-0/s/839781452299/scratchpad/raid/sheet1/'; T='/tmp/claude-0/s/839781452299/scratchpad/raid/t2/'
R='/home/user/scarlet-keyframe/public/film/img/'
rd=lambda n: cv2.imread(D+n+'.png').astype(np.float32)
def close_mouth(im,box):                 # the red marks of the same mouth hole in the small views: paint them as wool
    x0,y0,x1,y1=box; a=im[y0:y1,x0:x1]; red=((a[...,2]-a[...,0])>5)&(a[...,2]>18)
    m=cv2.dilate(red.astype(np.uint8),np.ones((3,3),np.uint8),iterations=1)
    f=cv2.inpaint(np.clip(a,0,255).astype(np.uint8),m,3,cv2.INPAINT_TELEA).astype(np.float32)
    s=np.clip(cv2.GaussianBlur(m.astype(np.float32),(0,0),.8)*1.4,0,1)[...,None]; im[y0:y1,x0:x1]=a*(1-s)+f*s
    print('mouth marks',int(red.sum())); return im
def side_mouth(im):                      # the side view: the hole sits on the outline, so darken the wool and leave the grey wall alone
    x0,y0,x1,y1=925,150,965,192; a=im[y0:y1,x0:x1]; lum=a.mean(2); wall=np.median(im[150:192,975:1000].reshape(-1,3),0)
    red=(a[...,2]-a[...,0]>4)
    t=np.clip((lum-30)/(wall.mean()-30),0,1)[...,None]                       # how much of the pixel is wall
    wool=np.array([24,20,18],np.float32)
    clean=wool*(1-t)+wall*t
    m=cv2.GaussianBlur(cv2.dilate(red.astype(np.uint8),np.ones((3,3),np.uint8)).astype(np.float32),(0,0),.6)
    m=np.clip(m*1.6,0,1)[...,None]
    # reddish pixels brighter than wool but darker than the wall belong to the lip: call them wool
    lip=(red&(lum<wall.mean()*.8))[...,None]; clean=np.where(lip,wool,clean)
    r=a*(1-m)+clean*m; b=np.clip(r,0,255).astype(np.uint8); md=cv2.medianBlur(b,5).astype(np.float32); dot=(np.abs(r-md).mean(2)>45)[...,None]&(lum<wall.mean()*1.05)[...,None]&(md.mean(2)<60)[...,None]; im[y0:y1,x0:x1]=np.where(dot,md,r); print('side marks',int(red.sum())); return im
c1=rd('c1-knit'); c2=close_mouth(rd('c2'),(884,170,912,188)); c3=side_mouth(rd('c3')); c4=rd('c4'); c5=rd('c5'); c6=rd('c6')
def join(parts,feather=36):              # crops side by side on one grey wall: each pair of edges is blended over a few pixels
    W=sum(p.shape[1] for p in parts)-feather*(len(parts)-1); out=np.zeros((parts[0].shape[0],W,3),np.float32); w=np.zeros((1,W,1),np.float32); x=0
    for i,p in enumerate(parts):
        a=np.ones(p.shape[1],np.float32); r=np.linspace(0,1,feather+2)[1:-1]
        if i: a[:feather]=r
        if i<len(parts)-1: a[-feather:]=r[::-1]
        out[:,x:x+p.shape[1]]+=p*a[None,:,None]; w[:,x:x+p.shape[1]]+=a[None,:,None]; x+=p.shape[1]-feather
    return out/w
def save(p,im,q=94): cv2.imwrite(p,np.clip(im+.5,0,255).astype(np.uint8),[cv2.IMWRITE_JPEG_QUALITY,q]); print(p.split('img/')[-1],im.shape[1],im.shape[0])
H=998; W=1774
# the masked man: close up, front, right side, behind. Figures are centred on x = 900, 892 and 903 in their cells
f=36
s=join([c1[:, 899-356:899+356], c2[:, 650:1100], c3[:, 677:1107], c4[:, 701:1151]],f)
import os
os.makedirs(R+'cast/nw_masked_men',exist_ok=True); os.makedirs(R+'cast/nw_mr_noda',exist_ok=True)
save(R+'cast/nw_masked_men/raid-sheet.jpg',s); save(R+'cast/nw_masked_men/raid-head.jpg',c1[:,7:7+W])
n=join([c5[:, 260:1510], c6[:, 894-280:894-280+560]],f); save(R+'cast/nw_mr_noda/cardigan-sheet.jpg',n); save(R+'cast/nw_mr_noda/cardigan-head.jpg',c5[:,7:7+W])
