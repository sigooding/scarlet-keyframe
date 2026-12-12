"""Review a HappyWan take: cuts (frame difference), a contact sheet at given times, and basic stats.
   review.py <take.mp4> <sheet.jpg> <time s> [<time s> ...]
Look at the sheet before anything else: the rooms against their empty sets, the faces against the cast pictures, the
props, the rain. cuts.py gives each cut's exact frame."""
import subprocess, sys, json
import numpy as np
from PIL import Image, ImageDraw, ImageFont
take, out = sys.argv[1], sys.argv[2]
times = [float(t) for t in sys.argv[3:]]
probe = json.loads(subprocess.run(['ffprobe','-v','error','-show_streams','-show_format','-of','json',take],capture_output=True,text=True).stdout)
v = [s for s in probe['streams'] if s['codec_type']=='video'][0]
W,H = int(v['width']), int(v['height'])
fr = eval(v['r_frame_rate'])
print('size', W, H, 'fps', round(fr,3), 'duration', probe['format']['duration'], 'audio', [s['codec_name'] for s in probe['streams'] if s['codec_type']=='audio'])
# cuts: mean abs diff between consecutive downscaled frames
w,h = 160, 90
raw = subprocess.run(['ffmpeg','-v','error','-i',take,'-vf',f'scale={w}:{h},format=gray','-f','rawvideo','-'],capture_output=True).stdout
fr_arr = np.frombuffer(raw,dtype=np.uint8).reshape(-1,h,w).astype(np.float32)
d = np.abs(np.diff(fr_arr,axis=0)).mean(axis=(1,2))
med = np.median(d)
cuts = [ (i+1)/fr for i,x in enumerate(d) if x > max(18, 6*med) ]
print('frames', len(fr_arr), 'median diff', round(float(med),2))
print('cuts at', [round(c,2) for c in cuts])
# contact sheet
try: f = ImageFont.truetype('/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf', 22)
except Exception: f = ImageFont.load_default()
tw = 480; th = int(tw*H/W)
cols = 4; rows = (len(times)+cols-1)//cols
sheet = Image.new('RGB',(cols*tw, rows*(th+30)),(15,15,15))
dr = ImageDraw.Draw(sheet)
for k,t in enumerate(times):
    png = subprocess.run(['ffmpeg','-v','error','-ss',str(t),'-i',take,'-frames:v','1','-vf',f'scale={tw}:{th}','-f','image2pipe','-vcodec','png','-'],capture_output=True).stdout
    import io
    im = Image.open(io.BytesIO(png)).convert('RGB')
    x = (k%cols)*tw; y = (k//cols)*(th+30)
    sheet.paste(im,(x,y+30)); dr.text((x+6,y+4),f'{t:.2f} s',fill=(255,210,90),font=f)
sheet.save(out, quality=86)
print('sheet', out, sheet.size)
