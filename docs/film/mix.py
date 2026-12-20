import numpy as np,soundfile as sf,subprocess as sp
sr=48000
x=np.zeros((270*sr,2),np.float32)
def note(t,f,d,g,p=.5,attack=.012,decay=3):
 i=int(t*sr);s=np.arange(min(len(x)-i,int(sr*d)))/sr
 z=g*np.sin(2*np.pi*f*s)*(1-np.exp(-s/attack))*np.exp(-decay*s/d)*np.minimum(1,(d-s)*10)
 x[i:i+len(z),0]+=z*(1-p)**.5
 x[i:i+len(z),1]+=z*p**.5
for j in range(54):
 chord=[[38,45,53,60,64],[34,41,50,57,60],[41,48,55,57,64],[36,43,52,55,62]][j%4 if j<51 else 2]
 hz=lambda n:440*2**((n-69)/12)
 for l,m in enumerate(chord):
  for det in [-.35,.35]:note(j*5,hz(m)+det,7,.011,.3+det*.6,.54,1.45)
 for l in range(8):
  t=5*j+l*.625
  if j>2 and j<52:
   note(t,55,.42,.019,.5,.009,6)
   note(t+.31,2200,.055,.002,.65)
  if l in ([0,3,5,7] if j>=22 else [0,5]):
   note(t,hz(chord[[2,4,3,4,2,3,4,3][l]]+12),1.6,.011,.25+.5*(l%2),.035,4)
for t in [9,25,45,49,53,73,100,118,135,158,172,179,190,210,255,262]:
 for j,f in enumerate([440,659.25,880] if t!=100 else [329.6,293.66]):
  note(t+.15*j,f,1.35,.024,.33+.15*j)
x[-sr*3:]*=np.linspace(1,0,sr*3)[:,None]
sf.write('Score.wav',x,sr)
for j,t in enumerate([0,25,45,65,90,110,135,165,190,210,230,255]):
 v,r=sf.read('n%d.wav'%j,dtype='float32')
 i=int((t+.45)*sr)
 assert r==sr and i+len(v)<len(x)
 x[i:i+len(v)]+=v[:,None]
print(x.max(),x.min())
sf.write('Mix.wav',x,sr)

