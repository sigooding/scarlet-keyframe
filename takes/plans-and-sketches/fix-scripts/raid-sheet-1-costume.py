# The masked man's costume with empty hands: the gun is taken out of the front, side and back views of picture sheet 1.
import cv2,numpy as np
T='/tmp/claude-0/s/839781452299/scratchpad/raid/t2/'
exec(open(T+'sheets.py').read().split('H=998; W=1774')[0])          # rd, close_mouth, side_mouth, join, save, and the cells c1..c4
rng=np.random.default_rng(3)
def poly(shape,pts,blur=1.6):
    m=np.zeros(shape[:2],np.uint8); cv2.fillPoly(m,[np.array(pts,np.int32)],255); return np.clip(cv2.GaussianBlur(m,(0,0),blur).astype(np.float32)/255,0,1)[...,None]
def other_hand(im,axis,pts,wall_here,wall_there,y0,y1):              # the empty hand from the other side of the same figure, mirrored, with the wall's own brightness
    H,W=im.shape[:2]; x=np.arange(W); src=np.clip(2*axis-x,0,W-1).astype(int); mir=im[:,src]
    here=cv2.GaussianBlur(im[:,wall_here[0]:wall_here[1]].mean(1,keepdims=True),(1,31),0).reshape(H,1,3); there=cv2.GaussianBlur(mir[:,wall_there[0]:wall_there[1]].mean(1,keepdims=True),(1,31),0).reshape(H,1,3)
    mir=mir*(here/there); m=poly(im.shape,pts,3); return im*(1-m)+mir*m
c2=other_hand(c2,895,[(690,492),(806,492),(806,600),(800,728),(776,740),(772,775),(690,775)],(692,704),(692,704),480,780)
c4=other_hand(c4,895,[(984,492),(1100,492),(1118,560),(1118,785),(990,785),(984,600)],(1104,1116),(1104,1116),480,790)
# the side view: wall under the hem first, then coat over the gun, each row carried on from the clean cloth on either side of it
k=lambda p:[(670+x/2,430+y/2) for x,y in p]                          # points read off the 2x enlargement
a=c3.copy(); H,W=a.shape[:2]; f=lambda v,sx,sy: cv2.GaussianBlur(v,(0,0),sigmaX=sx,sigmaY=sy)
wallm=poly(c3.shape,k([(493,604),(520,602),(545,599),(570,594),(592,587),(606,580),(606,712),(493,712)]),.9)
left=f(np.repeat(a[:,970:985].mean(1,keepdims=True),3,1),0.1,6)[:,:1]
a=a*(1-wallm)+(np.repeat(left,W,1)+f(rng.normal(0,2.2,a.shape).astype(np.float32),.8,.8))*wallm
coat=poly(c3.shape,k([(488,184),(556,184),(592,236),(614,270),(618,470),(622,568),(613,574),(592,584),(570,591),(545,596),(520,599),(495,601),(486,500),(338,503),(312,455),(328,404),(438,404),(434,366),(474,402),(495,396),(505,330),(503,262)]),.9)
x=np.arange(W); g=lambda v: v.mean(2)                                # the same coat's cloth from the front view, brought down to this side's own light
one=c2[:,np.clip(x-35,0,W-1)]; two=c2[:,np.clip(x+20,0,W-1)]; r=np.clip((x-908)/12,0,1)[None,:,None]
own=np.median(g(a[560:700,795:822])); one=one*(own/np.median(g(one[632:690,826:905]))); two=two*(own*1.15/np.median(g(two[525:725,915:978])))
fill=one*(1-r)+two*r; print('coat',round(float(own),1))
c3=a*(1-coat)+fill*coat
for n,c in (('e2',c2),('e3',c3),('e4',c4)): cv2.imwrite(T+n+'.png',np.clip(c,0,255).astype(np.uint8)[430:950,670:1130])
s=join([c1[:, 899-356:899+356], c2[:, 650:1100], c3[:, 677:1107], c4[:, 701:1151]],36)
save(R+'cast/nw_masked_men/costume-sheet.jpg',s)
