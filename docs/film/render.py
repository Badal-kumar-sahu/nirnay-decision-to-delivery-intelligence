import subprocess as sp,json,os
shots=json.load(open('shots.json'))
with open('clips.txt','w') as out:
 for a,b in zip(shots,shots[1:]):
  path='clip%d.mp4'%a
  print("file '"+path+"'",file=out)
  if os.path.exists(path) and os.stat(path).st_mtime>os.stat('frame%d.png'%a).st_mtime:continue
  t=b-a
  filt=f"[0]format=yuv420p,loop=loop={30*t-1}:size=1:start=0,setpts=N/(30*TB)[main];color=c=0xF59E0B:s=1920x8:r=30:duration={t}[bar];[main][bar]overlay=x='-1920+1920*({a}+t)/270':y=1072:shortest=1,fade=in:d=0.33,fade=out:st={t-.27}:d=0.27"
  if a in [9,73,100,135,199,230,246]:
   filt=filt.replace("[main];",f"[still];color=c=0xF59E0B:s=24x24:r=30:duration={t}[signal];[still][signal]overlay=x='888+120*mod(t/2,1)':y=585[main];")
  sp.run(['ffmpeg','-loglevel','error','-y','-framerate','30','-i','frame%d.png'%a,'-filter_complex',filt,'-frames:v',str(t*30),'-c:v','libx264','-threads','4','-preset','ultrafast','-crf','15','-pix_fmt','yuv420p',path],check=True)
  print(path,flush=True)
sp.run(['ffmpeg','-loglevel','error','-y','-f','concat','-safe','0','-i','clips.txt','-c','copy','visual.mp4'],check=True)
