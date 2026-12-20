import {createHash} from 'node:crypto';
import {adfText} from './evidence.mjs';

export const hash = data => createHash('sha256').update(JSON.stringify(data,(_,v)=>v && typeof v==='object' && !Array.isArray(v)?Object.fromEntries(Object.keys(v).sort().map(k=>[k,v[k]])):v)).digest('hex');
export const validPair = (page,key) => typeof page==='string' && /^\d{1,30}$/.test(page)
  && typeof key==='string' && /^[A-Z][A-Z0-9_]{0,49}-[1-9]\d{0,15}$/.test(key);
export class ReviewError extends Error {}
function check(ok,message){if(!ok) throw new ReviewError(message)}

export function inspect(page,issue){
  const text=(page.body?.storage?.value||'').replace(/<[^>]*>/g,' ').replace(/&nbsp;/g,' ').replace(/\s+/g,' ').trim();
  const fields=issue.fields;
  const original=fields.description;
  const before=adfText(original);
  const linked=(text.match(/\b[A-Z][A-Z0-9_]*-\d+\b/g)||[]).includes(issue.key);
  const approved=/\bstatus\s*:\s*approved\b/i.test(text) && !/\b(draft|rejected|superseded|withdrawn|not approved)\b/i.test(text);
  const positive=!/\b(?:not|never|avoid|without|deprecated|exclude)\b[^.!?]{0,60}\bPostgreSQL\b|PostgreSQL\s+(?:is\s+)?(?:not|optional|deprecated)/i.test(text);
  const required=positive && /\b(must use|requires?|use|standardize on)\s+PostgreSQL\b|\bPostgreSQL (?:is )?(?:required|mandatory|the approved mandatory database technology)\b/i.test(text);
  const afterDoc=structuredClone(original);
  let changes=0;
  function visit(n){
    if(!n)return;
    if(n.type==='text' && !n.marks?.length && (/^\s*(?:use|provision|implement|configure|deploy)\s+MongoDB\b/i.test(n.text) || n.text.trim()==='Implement the database layer using MongoDB as the primary database.')){
      n.text=n.text.replace(/\bMongoDB\b/i,'PostgreSQL');changes++;
    }
    if(n.type==='doc')n.content?.forEach(visit);
    if(n.type==='paragraph'&&n.content?.length===1)visit(n.content[0]);
  }
  visit(afterDoc);
  const conflict=required && /\bmongodb\b/i.test(before+' '+fields.summary);
  const allowed=text.length<=3000 && linked && approved && conflict && changes===1 && original?.type==='doc'
    && !/mongodb|mongoose|atlas\b/i.test(adfText(afterDoc)+' '+fields.summary)
    && page.version?.number && fields.updated && before.length<12000 && !/\b(?:do not|never|avoid)\s+(?:use|provision|configure|deploy)\s+MongoDB/i.test(before);
  const after=allowed?adfText(afterDoc):null;
  const id=hash([page.id,page.version?.number,text,issue.key,fields.updated,original,fields.summary,afterDoc]);
  return {id,page:String(page.id),key:issue.key,title:page.title,version:page.version?.number??null,
    evidence:text.slice(0,3000),summary:fields.summary,before:before.slice(0,12000),after,
    linked,approved,conflict,afterDoc:allowed?afterDoc:null,issueUpdated:fields.updated,
    status:fields.status?.name||'Unknown',owner:fields.assignee?.displayName||'Unassigned',
    reason:!linked?'No explicit issue key in this page.':!approved?'Approval status missing or ambiguous.':
      !conflict?'No supported database mismatch detected.':!allowed?'Review manually. No safe single substitution.':
      'The page requires PostgreSQL. Confirm that the MongoDB instruction concerns the same workload.'};
}

export async function workflow(io,actor,input){
  const {page,key,action,id,reason}=input||{};
  check(actor && validPair(page,key),'Select a valid Confluence page and Jira key.');
  const read=async()=>{
    const [p,i]=await Promise.all([io.page(page),io.issue(key)]);
    check(String(p.id)===page&&i.key===key,'Source identity changed.');
    return inspect(p,i);
  };
  const pair=await read();
  const {afterDoc,...view}=pair;
  const reviewId=io.revision&&io.revision!=='dev'?hash([pair.id,io.revision]):pair.id;
  const prefix='review:'+hash(actor)+':'+reviewId;
  const stamp=(status,extra={})=>({actor,page,key,id:pair.id,version:view.version,issueUpdated:view.issueUpdated,
    at:new Date().toISOString(),status,...extra});
  if(action==='inspect'){
    const review=await io.get(prefix);
    return {...view,review:review??null,claimed:Boolean(await io.get('claim:'+pair.id))};
  }
  check(afterDoc && id===pair.id,'Stale or unsupported proposal. Review both sources again.');
  if(action==='approve'||action==='reject'){
    check(typeof reason==='string'&&reason.trim()&&reason.length<=500,'Enter a reason up to 500 characters.');
    check(!await io.get('claim:'+id),'Execution already started.');
    const event=stamp(action==='approve'?'Approved':'Rejected',{reason:reason.trim(),expected:hash(afterDoc)});
    await io.assertPolicy?.();
    await io.once(prefix,event);
    return event;
  }
  check(action==='execute','Unknown action.');
  const approval=await io.get(prefix);
  check(approval?.actor===actor && approval.status==='Approved' && approval.expected===hash(afterDoc),'Your approval is required.');
  check(await io.canEdit(key),'Jira edit permission denied.');
  check((await read()).id===id,'Sources changed during review.');
  await io.assertPolicy?.();
  await io.once('claim:'+id,stamp('Executing'));
  let status='Outcome uncertain';
  let observed=null;
  try {
    const response=await io.update(key,afterDoc);
    if(response.ok){
      status='Accepted, verification unavailable';
      const [fresh,source]=await Promise.all([io.issue(key),io.page(page)]);
      observed=hash(fresh.fields.description);
      status=fresh.key===key && observed===approval.expected && source.version?.number===pair.version
        && String(source.id)===page && fresh.fields.summary===pair.summary && !inspect(source,fresh).conflict
        ?'Verified description':'Verification failed';
    }else if([400,401,403,404,409,422,429].includes(response.status))status='Update rejected';
  }catch{/* Never replay a write after an ambiguous response. */}
  const result=stamp(status,{observed,expected:approval.expected});
  await io.once('result:'+id,result);
  return result;
}
