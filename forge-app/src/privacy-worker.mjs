import {hash} from './workflow.mjs';

const day=86400000;
const key='privacy-progress-v1';
const valid=id=>typeof id==='string'&&id!=='unknown'&&/^[a-zA-Z0-9:-]{1,128}$/.test(id);
const policy='execution-policy-v1';
function subjects(k,v){
 if(k===policy)return [v.by,v.reviewer].filter(valid);
 if(/^(review|claim|result|feedback|scan):/.test(k)&&valid(v.actor))return [v.actor];
 return [];
}
function belongs(k,v,id){
 return subjects(k,v).includes(id)||k==='scope:'+hash(id)||k==='scan:'+hash(id)||k.startsWith('review:'+hash(id)+':');
}
export async function erasePage(db,accountId,cursor){
 if(!valid(accountId))throw Error('Invalid privacy subject');
 const page=await db.page(cursor);
 for(const {key:k,value:v} of page.results){
  if(!belongs(k,v,accountId))continue;
  const current=await db.get(k);
  if(!current||!belongs(k,current,accountId))continue;
  // Retain only an opaque replay marker. Never re-enable a previously claimed edit.
  if(k.startsWith('claim:'))await db.set(k,{status:'Retired'});
  else if(k===policy)await db.set(k,{enabled:false});
  else await db.delete(k);
 }
 return page.nextCursor||null;
}
export async function processPrivacy(db,report,now=Date.now()){
 const state=await db.get(key)||{};
 if(state.pending?.length){
  const [id,...rest]=state.pending;
  const cursor=await erasePage(db,id,state.eraseCursor);
  if(!cursor)await db.delete('privacy-due:'+hash(id));
  await db.set(key,{...state,pending:cursor?state.pending:rest,eraseCursor:cursor});
  return;
 }
 if(state.intervalReview)throw Error('Confirm reporting cycle units');
 if(state.retryAt>now)return;
 const page=await db.page(state.cursor);
 const ids=new Map();
 for(const {key:k,value:v} of page.results){
  for(const id of subjects(k,v)){
   const time=Date.parse(v.at);
   if(!Number.isFinite(time))throw Error('Missing personal data timestamp');
   ids.set(id,Math.min(ids.get(id)??time,time));
  }
 }
 const accounts=[];
 for(const [accountId,time] of ids){
  const due=await db.get('privacy-due:'+hash(accountId));
  if(!due||due.at<=now)accounts.push({accountId,updatedAt:new Date(time).toISOString()});
 }
 const next={cursor:page.nextCursor||null};
 if(accounts.length){
  if(accounts.length>90)throw Error('Privacy batch exceeds service limit');
  const response=await report(accounts);
  if(response.status===429){
   const seconds=Number(response.headers.get('Retry-After'));
   await db.set(key,{...state,retryAt:now+1000*(seconds>0?seconds:3600)});
   return;
  }
  if(![200,204].includes(response.status))throw Error('Privacy reporting unavailable');
  const updates=response.status===204?[]:(await response.json()).accounts;
  if(!Array.isArray(updates)||updates.some(u=>!accounts.some(a=>a.accountId===u.accountId)||!['closed','updated'].includes(u.status)))throw Error('Unexpected privacy response');
  next.pending=[...new Set(updates.map(u=>u.accountId))];
  const cycle=response.headers.get('Cycle-Period');
  // Never guess an undocumented unit. Operator must resolve nonstandard intervals.
  const duration=cycle?cycle.match(/^P([1-9]\d*)D$/):null;
  if(cycle&&!duration)next.intervalReview=true;
  await db.set(key,next);
  for(const {accountId} of accounts){
   if(!next.pending.includes(accountId))await db.set('privacy-due:'+hash(accountId),{at:now+(duration?Number(duration[1]):7)*day});
  }
  if(next.intervalReview)throw Error('Confirm reporting cycle units');
  return;
 }
 await db.set(key,next);
}
