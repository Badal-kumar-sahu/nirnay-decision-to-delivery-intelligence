from PIL import Image,ImageDraw,ImageFont
import numpy as np,subprocess,os,math
from functools import lru_cache
@lru_cache(None)
def font(size,w):
 f=ImageFont.truetype('Inter.ttf',size)
 f.set_variation_by_axes([24,w])
 return f
A='#F59E0B';G='#44E197';R='#FF6969';W='#FFFFFF';M='#A6BED7';B='#192D48'
y,x=np.mgrid[:1080,:1920]
q=np.exp(-((x-1480)**2+(y-230)**2)/530000)
base=Image.fromarray(np.stack([11+q*10,17+q*24,32+q*41],axis=-1).astype('uint8'))
shots=[]
def tx(x,y,s,size,c=W,w=600,a='lm',width=1710):
 while font(size,w).getlength(s)>width:size-=1
 d.text((x,y),s,c,font=font(size,w),anchor=a)
def begin(t,tag,title,proof=''):
 global im,d
 im=base.copy();d=ImageDraw.Draw(im)
 shots.append(t)
 for i in range(12):
  for j in range(7):
   X=1470+i*40;Y=140+j*40
   d.ellipse((X,Y,X+3,Y+3),'#37506B')
 d.rounded_rectangle((91,61,147,117),13,A)
 tx(119,89,'N',39,'#101929',850,'mm')
 tx(166,90,'N I R N A Y',29,W,760)
 tx(1825,90,tag.upper(),26,M,620,'rm')
 d.line((92,148,1828,148),'#32435A',2)
 tx(94,240,title,75,W,680)
 tx(95,1007,proof or 'ATLASSIAN CODEGEIST 2026     /     APPS FOR SOFTWARE TEAMS',24,M,550)
 tx(1824,1007,f'{t//60:02}   /   {t%60:02}',24,A,650,'rm')
def end():
 im.save('frame%d.png'%shots[-1],compress_level=1)
def card(x,y,w,h,label,value,note,c):
 d.rounded_rectangle((x,y,x+w,y+h),32,'#111F34','#314663',2)
 d.rounded_rectangle((x+38,y+42,x+50,y+68),6,c)
 tx(x+72,y+56,label.upper(),26,c,650,width=w-110)
 tx(x+40,y+h*.49,value,66,W,680,width=w-80)
 tx(x+40,y+h-60,note,33,M,470,width=w-75)
def pair(t,title,l,r,proof='DEVELOPMENT DEMONSTRATION    /    HISTORICAL EVIDENCE'):
 begin(t,'Decision to delivery',title,proof)
 for i,v in enumerate([l,r]):card(96+i*938,400,790,395,*v)
 d.line((886,597,1034,597),A,4);d.ellipse((946,583,974,611),A)
 end()
def hero(t,title,sub,note,tag='From Decision to Outcome',c=A):
 begin(t,tag,'')
 for i in range(4):
  rad=180+i*86
  d.ellipse((960-rad,534-rad,960+rad,534+rad),'#0F1B30' if i==0 else None,'#263957',2)
  u=i*1.59+t
  X=960+rad*math.cos(u);Y=534+rad*math.sin(u)
  d.ellipse((X-8,Y-8,X+8,Y+8),c)
 tx(960,380,sub,34,c,660,'mm')
 tx(960,540,title,134,W,740,'mm',1650)
 tx(960,710,note,43,M,480,'mm')
 end()
def ui(t,title,f,focus=False):
 begin(t,'Forge Custom UI   /   Local replay','', 'LOCAL UI REPLAY    /    TRANSCRIBED DEMO DATA    /    NO LIVE WRITE')
 tx(95,205,title,46)
 p=Image.open(f+'.png').convert('RGB')
 bottom=focus or f in ['verify','audit','explorer']
 top=max(0,p.height-994) if bottom else 42
 p=p.crop((86,top,1789,top+912))
 p.thumbnail((1690,695),Image.Resampling.LANCZOS)
 im.paste(p,((1920-p.width)//2,605-p.height//2))
 end()
def steps(t,title,labels,n,tag):
 begin(t,tag,title)
 for i,(s,desc) in enumerate(labels):
  x=98+(i%3)*583;y=356+(i//3)*278
  c=G if i<n else M
  card(x,y,550,245,'0'+str(i+1),s,desc,c)
 end()
hero(0,'The decision gap','ENGINEERING   /   ARCHITECTURE','Great decisions do not always become great outcomes.')
l=('Confluence   /   ADR-042','PostgreSQL','Approved architecture',G)
r=('Jira   /   NIR-1','MongoDB','Original task description',R)
pair(9,'One team. Two instructions.',l,r)
hero(18,'Which one gets built?','REQUIREMENT DRIFT','The answer depends on which record you read.',c=R)
hero(25,'NIRNAY','DECISION-TO-DELIVERY INTELLIGENCE','From Decision to Outcome.')
ui(32,'Start in Jira  /  Read-only by default','welcome')
ui(39,'Choose the work to inspect','overview')
flow=[('Discover','Confluence pages'),('Extract','Approved clauses'),('Connect','Linked Jira work'),('Detect','Conflicting wording'),('Explain','Source evidence'),('Recommend','Proposed correction')]
for t,n in [(45,2),(49,4),(53,6)]:steps(t,'From a decision to a proposal',flow,n,'Workflow    /    01')
steps(58,'A person controls the change',[('Approve','Named reviewer'),('Execute','One Jira description'),('Verify','Fresh Jira retrieval'),('Audit','Persistent history'),('Recheck','Both sources'),('Investigate','Read-only Rovo')],6,'Workflow    /    02')
ui(65,'Find the approved architecture decision','explorer')
pair(73,'ADR-042   /   Approved Database Architecture',l,('Decision owner','Badal Kumar Sahu','Linked Jira task   /   NIR-1',A))
hero(82,'PostgreSQL','APPROVED PRIMARY DATABASE','Transaction integrity and reporting relationships','Confluence    /    Decision summary',G)
begin(90,'Jira    /    Historical transcript','NIR-1 before correction','ORIGINAL DESCRIPTION    /    BEFORE CORRECTION')
tx(100,476,'Implement the database layer using',76)
tx(100,602,'MongoDB',105,R,750);tx(667,613,'as the primary database.',70)
end()
pair(100,'Architecture contradiction detected',l,r)
ui(110,'Target the relevant project and decision','overview')
ui(118,'Follow the reference in both directions','explorer')
ui(126,'Compare the two instructions','review',True)
pair(135,'The proposal changes one word',r,('Proposed   /   NIR-1','PostgreSQL','Keep all acceptance criteria',G))
ui(143,'Approval Centre  /  Review the proposed edit','review')
ui(151,'Only the primary database changes','review',True)
steps(158,'Explicit human approval',[('Review','One designated issue'),('Approve','06:27:22.019 UTC'),('Execute','06:27:40.158 UTC'),('Permission','Check Jira edit access'),('Freshness','Check both records'),('Replay guard','Claim the request once')],6,'Recorded sequence    /    Development')
begin(165,'Jira    /    Verified transcript','NIR-1 after correction','INDEPENDENT JIRA RETRIEVAL    /    DEVELOPMENT')
tx(96,425,'Implement the database layer using',70);tx(96,535,'PostgreSQL',84,G,750);tx(647,540,'as the primary database.',65)
tx(96,736,'Preserved     /     ADR-042 link     /     Three acceptance criteria',44)
tx(96,818,'Keep the existing invoice export unchanged.',40,M)
end()
ui(172,'The expected and observed SHA-256 hashes match','verify')
ui(179,'Audit Trail  /  Verified at 06:27:41.017 UTC','audit')
hero(185,'Requirement verified','RECHECK   /   BOTH SOURCES','No supported database mismatch detected.','Jira description only    /    No code verification',G)
hero(190,'Decision Investigator','ROVO   /   READ-ONLY ACTION','Do ADR-042 and NIR-1 agree?','Investigation    /    Question paraphrased')
pair(199,'Rovo confirmed alignment',l,('Jira   /   NIR-1','PostgreSQL','Corrected requirement',G),'ROVO    /    RECORDED RESPONSE SUMMARY    /    DEVELOPMENT')
arch=[('Jira + Confluence','Source records'),('Forge Custom UI','Review in Jira'),('Resolvers','User permissions'),('Decision rules','Evidence and gaps'),('Forge storage','Policy and audit'),('Rovo agent','Read-only investigation')]
for t,n in [(210,3),(216,6)]:steps(t,'Built on Atlassian Forge',arch,n,'Architecture')
ui(223,'Production starts in read-only mode','welcome')
pair(230,'Catch drift before implementation',('Architect','Trace the decision','See which work refers to it',A),('Engineering lead','Reduce rework risk','Inspect the original instruction',G),'TEAM WORKFLOW    /    INTENDED BENEFITS')
ui(238,'Keep the reviewer’s evidence available','audit')
pair(246,'One conflict resolved. One open question.',('Database','Aligned','PostgreSQL',G),('Task ownership','Unassigned','Who takes the next step?',A))
hero(255,'One verified change','DECISION   /   REVIEW   /   EVIDENCE','A record that survives the next deployment.')
hero(262,'NIRNAY','FROM DECISION TO OUTCOME','Created by Badal Kumar Sahu')
import json
json.dump(shots+[270],open('shots.json','w'))

