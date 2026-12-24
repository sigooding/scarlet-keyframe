# Vera at home: one sound bed from the takes' own sound.  Usage: python3 -I home_sound.py <takeA> <takeB> <takeC> <film voice clip "Vera? Honey?"> <out dir>
# message: takes A and B in the film's order (see SEQ), B raised 8 dB to A's level, short crossfades at the cuts.
# call: take C, its loud rain brought down to the same level, and the mother's own voice taken out of her kitchen (the film plays its own clips).
import subprocess, sys, numpy as np
from scipy import signal as sg
SR=48000; FPS=24
def rd(p):
    o=subprocess.run(['ffmpeg','-nostdin','-v','error','-i',p,'-map','0:a:0','-ac','2','-ar',str(SR),'-f','f32le','-'],capture_output=True).stdout
    return np.frombuffer(o,np.float32).reshape(-1,2).astype(np.float64)
def lufs(x):
    subprocess.run(['ffmpeg','-nostdin','-v','error','-y','-f','f32le','-ar',str(SR),'-ac','2','-i','-','/tmp/claude-0/s/839781452299/scratchpad/ans/snd/_t.wav'],input=x.astype(np.float32).tobytes())
    e=subprocess.run(['ffmpeg','-nostdin','-hide_banner','-i','/tmp/claude-0/s/839781452299/scratchpad/ans/snd/_t.wav','-af','ebur128','-f','null','-'],capture_output=True,text=True).stderr
    return float(e.split('Integrated loudness:')[1].split('I:')[1].split('LUFS')[0])
hp=lambda x,f: sg.sosfiltfilt(sg.butter(2,f,'high',fs=SR,output='sos'),x,axis=0)
db=lambda v:10**(v/20)
def take(x,a,b,xf):                                # samples a-b with xf/2 of handle either side (mirrored where the take ends)
    i=np.arange(int(round((a-xf/2)*SR)),int(round((b+xf/2)*SR))); n=len(x); i=np.abs(i); i=np.where(i>=n,2*n-2-i,i); return x[i]
def join(parts,xf):                                # equal-power crossfades of xf seconds centred on each cut
    n=int(round(xf*SR)); r=np.sin(np.linspace(0,np.pi/2,n))[:,None]; out=parts[0].copy()
    for p in parts[1:]:
        q=p.copy(); out[-n:]=out[-n:]*r[::-1]+q[:n]*r; out=np.concatenate([out,q[n:]])
    h=n//2; return out[h:len(out)-h]
def cap(x,peak):                                  # hold single clicks and sobs under a peak (dBFS), with a soft 8 ms look-ahead
    from scipy import ndimage as ndi
    e=ndi.maximum_filter1d(np.abs(x).max(1),int(.016*SR)); g=np.minimum(1,db(peak)/np.maximum(e,1e-9)); g=ndi.uniform_filter1d(ndi.minimum_filter1d(g,int(.008*SR)),int(.008*SR)); return x*g[:,None]
def main(a,b,c,vox,out):
    A,B,C=hp(rd(a),45),hp(rd(b),45)*db(8),hp(rd(c),60)
    f=lambda n:n/FPS; xf=.05
    SEQ=[(A,0,351),(B,0,94),(B,224,293),(B,94,224),(A,351,385),(B,293,481)]
    msg=join([take(x,f(p),f(q),xf) for x,p,q in SEQ],xf)
    # B's third shot opens with a low thump that belongs to nothing in the picture: ease it in
    at=f(351+94+69+130+34); i=int(at*SR); n=int(.35*SR); msg[i:i+n]*=np.linspace(.25,1,n)[:,None]**1.0
    msg=cap(msg,-13)
    print('message bed',round(len(msg)/SR,3),'s',lufs(msg),'LUFS; A alone',lufs(A[:int(f(351)*SR)]))
    # take C
    rain=np.concatenate([C[:int(f(125)*SR)],C[int(f(211)*SR):]]); g=-29.0-lufs(rain); print('take C rain brought by',round(g,1),'dB'); C=C*db(g)
    k=C[int(7.30*SR):int(8.70*SR)]                 # her kitchen with nobody speaking (the hum and the room)
    need=f(211-125)+xf; n=int(.25*SR); r=np.sin(np.linspace(0,np.pi/2,n))[:,None]; bed=k.copy()
    while len(bed)<need*SR: bed=np.concatenate([bed[:-n],bed[-n:]*r[::-1]+k[:n]*r,k[n:]])
    kit=bed[:int(round(need*SR))]; kit=kit*db(-37.0-lufs(np.concatenate([kit,kit]))); 
    tail=.45
    call=join([take(C,0,f(125),xf),kit,take(C,f(211),f(505)+tail,xf)],xf)
    n=int((tail)*SR); call[-n:]*=np.cos(np.linspace(0,np.pi/2,n))[:,None]
    call[:int(.02*SR)]*=np.linspace(0,1,int(.02*SR))[:,None]; msg[:int(.02*SR)]*=np.linspace(0,1,int(.02*SR))[:,None]
    call=cap(call,-12)
    print('call bed',round(len(call)/SR,3),'s; rain',lufs(call[int(9*SR):int(21*SR)]),'kitchen',lufs(np.concatenate([call[int(5.3*SR):int(8.7*SR)]]*2)))
    for name,x in (('home-message-own-sound',msg),('home-mother-call-own-sound',call)):
        print(name,'peak',round(20*np.log10(np.abs(x).max()),1),'dB'); x=np.clip(x,-.98,.98)
        subprocess.run(['ffmpeg','-nostdin','-v','error','-y','-f','f32le','-ar',str(SR),'-ac','2','-i','-','-c:a','libmp3lame','-b:a','192k','-map_metadata','-1',f'{out}/{name}.mp3'],input=x.astype(np.float32).tobytes(),check=True)
        x.astype(np.float32).tofile(f'{out}/{name}.f32')
main(*sys.argv[1:])
