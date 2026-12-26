import cv2, numpy as np, sys, mediapipe as mp
D,model=sys.argv[1:3]
st=np.load(D+'/st.npy',mmap_mode='r')
V=mp.tasks.vision; opt=V.ImageSegmenterOptions(base_options=mp.tasks.BaseOptions(model_asset_path=model),running_mode=V.RunningMode.IMAGE,output_confidence_masks=True,output_category_mask=False)
X0,Y0,X1,Y1=300,0,1000,700
out=[]
with V.ImageSegmenter.create_from_options(opt) as sg:
    for i in range(len(st)):
        c=cv2.cvtColor(np.ascontiguousarray(st[i][Y0:Y1,X0:X1]),cv2.COLOR_BGR2RGB)
        c=np.clip(c.astype(np.float32)*1.5,0,255).astype(np.uint8)
        r=sg.segment(mp.Image(image_format=mp.ImageFormat.SRGB,data=c)); bg=np.squeeze(r.confidence_masks[0].numpy_view())
        out.append((np.clip(1-bg,0,1)*255).astype(np.uint8))
np.save(D+'/seg.npy',np.array(out)); print(np.array(out).shape)
