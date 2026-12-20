import Resolver from '@forge/resolver';
import api,{route,fetch,getAppContext} from '@forge/api';
import {kvs} from '@forge/kvs';
import {workflow,ReviewError,validPair,hash} from './workflow.mjs';
import {sources,json,scan,comments,demoPair} from './sources.js';
import {storage,history,scanKey} from './storage.js';
import {feedback} from './feedback.mjs';
import {graph} from './graph.js';

const resolver=new (Resolver.default ?? Resolver)();
const development=()=>getAppContext().environmentType==='DEVELOPMENT';
const policyKey='execution-policy-v1';
const policy=async()=>{
 if(development()){
  const {NIRNAY_TEST_REVIEWER:reviewer,NIRNAY_TEST_PAGE:page,NIRNAY_TEST_ISSUE:key}=process.env;
  return process.env.NIRNAY_ALLOW_JIRA_WRITES==='true'&&validPair(page,key)?{reviewer,page,key,revision:'dev'}:null;
 }
 const p=await kvs.get(policyKey);
 return p?.enabled===true&&validPair(p.page,p.key)&&p.revision?p:null;
};
const permitted=(p,actor,input)=>Boolean(p&&p.reviewer===actor&&p.page===input.page&&p.key===input.key);
async function admin(){
 const result=await json(api.asUser().requestJira(route`/rest/api/3/mypermissions?permissions=ADMINISTER`));
 return result.permissions?.ADMINISTER?.havePermission===true;
}
const configured=()=>Boolean(process.env.RESEND_API_KEY && /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(process.env.FEEDBACK_FROM_EMAIL||''));
const io={...sources,...storage,
 canEdit:async key=>{
  const result=await json(api.asUser().requestJira(route`/rest/api/3/mypermissions?issueKey=${key}&permissions=EDIT_ISSUES`));
  return result.permissions?.EDIT_ISSUES?.havePermission===true;
 },
 update:(key,description)=>api.asUser().requestJira(route`/rest/api/3/issue/${key}`,{
   method:'PUT',headers:{'Content-Type':'application/json'},body:JSON.stringify({fields:{description}})
 })
};
function define(name,operation){
 resolver.define(name,async({context,payload})=>{
  if(!context?.accountId||context.accountId==='unknown')return {ok:false,message:'Sign in to Atlassian first.'};
  try{return {ok:true,...await operation(context.accountId,payload??{})}}
  catch(error){
   const ref=crypto.randomUUID();
   console.warn('NIRNAY',name,ref);
   return {ok:false,message:error instanceof ReviewError?error.message:'Request unavailable. Check permissions and history before retrying. Reference '+ref};
  }
 });
}
define('health',async actor=>{
 const p=await policy();
 return {demo:development()&&Boolean(demoPair()),writes:p?.reviewer===actor,email:configured(),graph:Boolean(process.env.TEAMWORK_GRAPH_QUERY_KEY),
 last:await kvs.get(scanKey(actor))||null,scope:await kvs.get('scope:'+hash(actor))||null};
});
define('access',async actor=>{
 const [jira,confluence,manager]=await Promise.allSettled([
 json(api.asUser().requestJira(route`/rest/api/3/search/jql?jql=updated%20%3E%3D%20-90d&maxResults=1&fields=summary`)),
 json(api.asUser().requestConfluence(route`/wiki/api/v2/pages?limit=1`)),admin()]);
 const manage=!development()&&manager.status==='fulfilled'&&manager.value===true;
 return {jira:jira.status==='fulfilled',confluence:confluence.status==='fulfilled',manage,actor,
 policy:manage?await policy():null};
});
define('configureExecution',async(actor,input)=>{
 if(development()||!await admin())throw new ReviewError('Jira administrator permission required.');
 if(typeof input.enabled!=='boolean')throw new ReviewError('Choose a safety mode.');
 const next={enabled:input.enabled,revision:crypto.randomUUID(),by:actor,at:new Date().toISOString()};
 if(input.enabled){
  const {page,key,reviewer}=input;
  if(!validPair(page,key)||typeof reviewer!=='string'||reviewer==='unknown'||!/^[A-Za-z0-9:-]{1,128}$/.test(reviewer)||input.confirm!==key)
   throw new ReviewError('Check the exact issue, page, account ID and confirmation.');
  const view=await workflow(io,actor,{page,key,action:'inspect'});
  if(!view.linked||!view.approved||!view.after||view.claimed)throw new ReviewError('Select a linked approved decision with a supported correction.');
  Object.assign(next,{page,key,reviewer});
 }
 await kvs.set(policyKey,next);
 return {writes:next.enabled&&next.reviewer===actor,policy:next.enabled?next:null};
});
define('syncAtlassianContext',async (actor,input)=>{
 if(input.demo===true&&!development())throw new ReviewError('Development scan unavailable.');
 const scope=input.scope;
 if(scope!=null&&(!scope||typeof scope.project!=='string'||!/^[A-Z][A-Z0-9_]{0,49}$/.test(scope.project)||typeof scope.page!=='string'||!/^\d{1,30}$/.test(scope.page)))
  throw new ReviewError('Enter a Jira project key and numeric Confluence page ID.');
 const selected=scope?{project:scope.project,page:scope.page}:null;
 const result=await scan(input.demo===true,selected);
 
 await kvs.set(scanKey(actor),{actor,at:result.at,pages:result.pages,issues:result.issues});
 if(selected)await kvs.set('scope:'+hash(actor),selected);
 return result;
});
define('review',async(actor,input)=>{
 const p=await policy();
 const allowed=permitted(p,actor,input);
 if(input.action!=='inspect'&&!allowed)throw new ReviewError('Jira writes are disabled.');
 const item=await workflow({...io,revision:p?.revision,assertPolicy:async()=>{
  const current=await policy();
  if(!permitted(current,actor,input)||current.revision!==p.revision)throw new ReviewError('Configuration changed. Review again.');
 }},actor,input);
 if(input.action==='inspect')item.reviewable=allowed;
 return {item};
});
define('history',(actor,input)=>history(actor,input.cursor));
define('comments',(_actor,input)=>comments(input.page,input.key));
define('graph',actor=>graph(actor));
define('feedback',(actor,input)=>feedback({...storage,configured:configured(),
 send:async(data,ref)=>fetch('https://api.resend.com/emails',{
  method:'POST',headers:{Authorization:'Bearer '+process.env.RESEND_API_KEY,'Content-Type':'application/json','Idempotency-Key':ref},
  body:JSON.stringify({from:process.env.FEEDBACK_FROM_EMAIL,to:['badalsahu200ns@gmail.com'],reply_to:data.email,
    subject:'NIRNAY '+ref+' '+data.category,text:[data.name,data.email,data.phone,data.message].join('\n')}),
  signal:AbortSignal.timeout(10000)
 })},actor,input));
export const handler=resolver.getDefinitions();
