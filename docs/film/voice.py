import sys,os,json,numpy as np,soundfile as sf,subprocess
sys.path.insert(0,'runtime')
import onnxruntime as ort
from kokoro_onnx import Kokoro
import espeakng_loader
espeakng_loader.get_data_path=lambda:os.path.join(os.environ['ESPEAK_DATA_PATH'],'espeak-ng-data')
opt=ort.SessionOptions()
opt.intra_op_num_threads=4
k=Kokoro.from_session(ort.InferenceSession('model.onnx',sess_options=opt),'voice.bin')
v=sum(k.get_voice_style(a)*b for a,b in [('hm_omega',.57),('bm_george',.28),('am_michael',.15)])
subs=[]
times=[0,25,45,65,90,110,135,165,190,210,230,255,270]
def stamp(t):
 m,s=divmod(int(t*1000),60000)
 return f'00:{m:02}:{s//1000:02},{s%1000:03}'
for i,line in enumerate(json.load(open('lines.json',encoding='utf8'))):
 text=line
 for a,b in [('NIRNAY','Near-nay'),('Jira','Jeera'),('PostgreSQL','Post gres Q L'),('MongoDB','Mongo D B'),('ADR-042','A D R zero four two'),('Rovo','Roh voh')]:text=text.replace(a,b)
 f=f'v{i}.wav'
 if not os.path.exists(f):
  x,r=k.create(text,voice=v,speed=.94,lang='en-us')
  sf.write(f,x,r)
 d=sf.info(f).duration
 target=min(times[i+1]-times[i]-1,max(d,len(line.split())*.436))
 print(i,d,target,flush=True)
 subprocess.run(['ffmpeg','-loglevel','error','-y','-i',f,'-af',f'atempo={d/target},loudnorm=I=-17:TP=-3:LRA=7','-ar','48000','-ac','1',f'n{i}.wav'],check=True)
 import textwrap
 a=times[i]+.45
 chunks=textwrap.wrap(line,74)
 for chunk in chunks:
  b=a+target*len(chunk)/len(line)
  subs.append(str(len(subs)+1)+'\n'+stamp(a)+' --> '+stamp(b)+'\n'+textwrap.fill(chunk,40))
  a=b
open('Film.en.srt','w',encoding='utf8').write('\n\n'.join(subs))
