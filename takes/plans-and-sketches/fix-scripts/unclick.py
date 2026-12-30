"""unclick.py <take> <out.wav> <click from s> <click to s> <fill from s> [split Hz]: the switch click taken out. Above the split the sound is
replaced by the same length from just before; below it (the train's rumble) nothing is touched. 12 ms crossfades. No credits.

The light going out, seen from outside (the user, 30 Dec 2026: "no lightswitch sound needed"):
    python3 -I takes/plans-and-sketches/fix-scripts/unclick.py takes/plans-and-sketches/scene-53-happywan/outside-480p.mp4 <out.wav> 2.935 3.09 2.72"""
import sys,subprocess,numpy as np
from scipy.signal import butter,sosfiltfilt
t,o,a,b,s=sys.argv[1],sys.argv[2],*map(float,sys.argv[3:6]); hz=float(sys.argv[6]) if len(sys.argv)>6 else 900; SR=48000
x=np.frombuffer(subprocess.run(['ffmpeg','-nostdin','-v','error','-i',t,'-vn','-ac','2','-ar',str(SR),'-f','f32le','-'],capture_output=True,check=True).stdout,np.float32).astype(np.float64).reshape(-1,2)
lo=sosfiltfilt(butter(4,hz,'low',fs=SR,output='sos'),x,axis=0); hi=x-lo
i,j,k=int(a*SR),int(b*SR),int(s*SR); f=int(.012*SR); n=j-i
fill=hi[k:k+n].copy(); w=np.ones(n); r=np.sin(np.linspace(0,np.pi/2,f)); w[:f]=r; w[-f:]=r[::-1]; v=np.zeros(n); q=np.cos(np.linspace(0,np.pi/2,f)); v[:f]=q; v[-f:]=q[::-1]
hi[i:j]=hi[i:j]*v[:,None]+fill*w[:,None]
y=(lo+hi).astype(np.float32)
subprocess.run(['ffmpeg','-nostdin','-v','error','-y','-f','f32le','-ac','2','-ar',str(SR),'-i','-','-c:a','pcm_s24le',o],input=y.tobytes(),check=True)
