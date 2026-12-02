from pathlib import Path
import sys,json,subprocess,re,hashlib
import numpy as np
from PIL import Image,ImageDraw,ImageFont
P=Path(__file__).resolve().parents[1]
chunks=Path(sys.argv[1]) if len(sys.argv)>1 else P/'out/chunks'
out=Path(sys.argv[2]) if len(sys.argv)>2 else P/'out/tzk-send-the-light-90s.mp4'
out.parent.mkdir(parents=True,exist_ok=True)
def run(a):
 p=subprocess.run(list(map(str,a)),text=True,capture_output=True)
 if p.returncode:raise RuntimeError(p.stderr[-5000:])
 return p.stdout,p.stderr
def probe(p):return json.loads(run(['ffprobe','-v','error','-show_streams','-show_format','-of','json',p])[0])
files=[chunks/f'chunk-{n}.mp4' for n in range(9)]
for n,f in enumerate(files):
 assert f.exists(),f
 v=next(s for s in probe(f)['streams'] if s['codec_type']=='video')
 assert v['nb_frames']=='300',(n,v['nb_frames'])
lst=P/'out/chunks.txt';lst.write_text('\n'.join("file '"+str(f)+"'" for f in files))
run(['ffmpeg','-y','-hide_banner','-v','warning','-f','concat','-safe','0','-i',lst,'-i',P/'public/original-epic2.mp3',
     '-map','0:v:0','-map','1:a:0','-c:v','copy','-af','volume=-0.6dB','-c:a','aac','-b:a','320k','-ar','48000','-t','90',
     '-movflags','+faststart','-metadata','title=送灯 / THE LAST LIGHT','-metadata','comment=Original 210 BPM track. Remotion 4.0.539, rendered locally on Redmi K70.',out])
print('MUX',out.stat().st_size,flush=True)
spec=probe(out);v=next(s for s in spec['streams'] if s['codec_type']=='video');a=next(s for s in spec['streams'] if s['codec_type']=='audio')
assert (v['width'],v['height'],v['r_frame_rate'],v['nb_frames'])==(1920,1080,'30/1','2700')
assert abs(float(v['duration'])-90)<.002 and a['sample_rate']=='48000' and a['channels']==2
_,log=run(['ffmpeg','-hide_banner','-nostats','-i',out,'-af','loudnorm=I=-14:TP=-1:LRA=9:print_format=json','-f','null','-'])
loud=json.loads(re.findall(r'\{\s*"input_i".*?\}',log,re.S)[-1]);print('LOUD',loud,flush=True)
def dec(p):return np.frombuffer(subprocess.check_output(['ffmpeg','-v','error','-i',str(p),'-ac','1','-ar','12000','-f','f32le','-']),np.float32)
x=dec(out);y=dec(P/'public/original-epic2.mp3');n=min(len(x),len(y));corr=float(np.corrcoef(x[:n],y[:n])[0,1])
assert corr>.98,corr
raw=subprocess.check_output(['ffmpeg','-v','error','-i',str(out),'-vf','scale=96:54','-pix_fmt','gray','-f','rawvideo','-an','-'])
fr=np.frombuffer(raw,np.uint8).reshape(-1,54,96);assert len(fr)==2700
luma=fr.mean((1,2))
# Contact sheet straight from the delivered file.
times=[0.6,2.4,5.2,8.6,12.8,17.2,21.4,24.8,28.6,33.0,38.2,41.0,44.0,48.5,52.0,57.0,60.0,64.6,67.4,71.0,75.0,80.0,84.0,88.6]
st=P/'out/final-stills';st.mkdir(exist_ok=True)
fnt=ImageFont.truetype('/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf',18)
sheet=Image.new('RGB',(1440,((len(times)+2)//3)*296),'#0b1c28');d=ImageDraw.Draw(sheet)
for i,t in enumerate(times):
 dst=st/f'{t:05.1f}.jpg';run(['ffmpeg','-v','error','-y','-ss',str(t),'-i',out,'-frames:v','1','-q:v','2',dst])
 im=Image.open(dst).convert('RGB').resize((480,270),Image.Resampling.LANCZOS);x0=(i%3)*480;y0=(i//3)*296;sheet.paste(im,(x0,y0));d.text((x0+10,y0+274),f'{t:.1f}s',font=fnt,fill='#e8dcc0')
sheet.save(P/'out/final-contact.jpg',quality=93)
rep={'status':'PASS','title':'送灯 / THE LAST LIGHT','output':str(out),'bytes':out.stat().st_size,'frames':2700,'duration':90.0,'width':1920,'height':1080,'fps':'30/1','video':v['codec_name'],'audio':a['codec_name'],'sampleRate':a['sample_rate'],'loudness':loud,'audioCorrelation':corr,'audioGainDb':-0.6,'inputSHA256':hashlib.sha256((P/'public/original-epic2.mp3').read_bytes()).hexdigest(),'outputSHA256':hashlib.sha256(out.read_bytes()).hexdigest(),'luma':{'min':round(float(luma.min()),2),'max':round(float(luma.max()),2),'mean':round(float(luma.mean()),2),'framesBelow4':int((luma<4).sum()),'framesAbove70':int((luma>70).sum())}}
assert -15<=float(loud['input_i'])<=-13 and float(loud['input_tp'])<=-1
(P/'QC.json').write_text(json.dumps(rep,ensure_ascii=False,indent=2))
print('QC PASS',json.dumps({k:rep[k] for k in ['bytes','frames','loudness','audioCorrelation','luma']},ensure_ascii=False),flush=True)
