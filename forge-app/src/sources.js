import {analyze} from './intelligence.mjs';
import api,{route} from '@forge/api';
import {hash,ReviewError,validPair,inspect} from './workflow.mjs';
import {adfText,candidates} from './evidence.mjs';

export async function json(request) {
  const response=await request;
  if(!response.ok)throw new ReviewError([401,403].includes(response.status)?'Access denied. Check Jira and Confluence consent.':
    response.status===429?'Atlassian rate limit reached. Retry later.':'Source unavailable. Check the page and issue.');
  return response.json();
}
export const sources={
  page:id=>json(api.asUser().requestConfluence(route`/wiki/api/v2/pages/${id}?body-format=storage`)),
  issue:key=>json(api.asUser().requestJira(route`/rest/api/3/issue/${key}?fields=summary,description,status,assignee,updated,project,issuelinks`))
};
export async function evidence(page,key){
  if(!validPair(page,key))throw new ReviewError('Enter the numeric page ID and issue key.');
  const [p,i]=await Promise.all([sources.page(page),sources.issue(key)]);
  const result=inspect(p,i);
  delete result.afterDoc;
  return result;
}
export async function comments(page,key){
 if(!validPair(page,key))throw new ReviewError('Invalid source.');
 await sources.page(page);
 const result=await json(api.asUser().requestJira(route`/rest/api/3/issue/${key}/comment?maxResults=5&orderBy=-created`));
 return {comments:result.comments.map(c=>({id:c.id,at:c.created,text:adfText(c.body).slice(0,500)}))};
}
export function demoPair(){
 const {NIRNAY_TEST_PAGE:page,NIRNAY_TEST_ISSUE:key}=process.env;
 return validPair(page,key)?{page,project:key.split('-')[0]}:null;
}
export async function scan(demo=false,selected=null){
 const pair=selected||(demo?demoPair():null);
 if(demo&&!pair)throw new ReviewError('Demo scan is not configured.');
 const start=Date.now();
 let space;
 if(pair){
   const seed=await sources.page(pair.page);
   if(String(seed.id)!==pair.page||!/^\d+$/.test(seed.spaceId))throw new ReviewError('Selected page not accessible.');
   space=seed.spaceId;
 }
 const issues=[],pages=[];
 let token,cursor;
 const jql=pair?`project = "${pair.project}" ORDER BY updated DESC`:'updated >= -90d ORDER BY updated DESC';
 for(let n=0;n<3;n++){
  const [jira,conf]=await Promise.all([
    n&&!token?null:json(api.asUser().requestJira(token?
      route`/rest/api/3/search/jql?jql=${jql}&fields=summary,description,status,assignee,updated,project,issuelinks&maxResults=40&nextPageToken=${token}`:
      route`/rest/api/3/search/jql?jql=${jql}&fields=summary,description,status,assignee,updated,project,issuelinks&maxResults=40`)),
    n&&!cursor?null:pair?json(api.asUser().requestConfluence(cursor?
      route`/wiki/api/v2/spaces/${space}/pages?limit=25&body-format=storage&cursor=${cursor}`:route`/wiki/api/v2/spaces/${space}/pages?limit=25&body-format=storage`)):json(api.asUser().requestConfluence(cursor?
      route`/wiki/api/v2/pages?limit=25&body-format=storage&cursor=${cursor}`:route`/wiki/api/v2/pages?limit=25&body-format=storage`))
  ]);
  if((jira&&!Array.isArray(jira.issues))||(conf&&!Array.isArray(conf.results)))throw new ReviewError('Unexpected source format.');
  issues.push(...(jira?.issues||[]));pages.push(...(conf?.results||[]));
  token=jira?.nextPageToken;
  cursor=conf?._links?.next?new URL(conf._links.next,'https://example.invalid').searchParams.get('cursor'):null;
  if(!token&&!cursor)break;
 }
 const rows=candidates(pages,issues);
 let count=0;
 for(const row of rows){
   const matches=row.mentions;
   row.state=/\bsuperseded\b/i.test(row.text)?'Superseded':/\bstatus\s*:\s*approved\b/i.test(row.text)?'Approved marker':'Unknown';
   row.owner=row.text.match(/\bDecision owner:\s*([^;|.\n]{1,60}?)\s+Related implementation task:/i)?.[1]?.trim()||row.text.match(/\bOwner:\s*([^;|.\n]{1,60})(?:[;|.]|$)/i)?.[1]||'Unknown';
   row.date=row.text.match(/\bDate:\s*(\d{4}-\d\d-\d\d)/i)?.[1]||'Unknown';
   row.mentions=matches.slice(0,Math.min(8,Math.max(0,100-count)));
   row.truncated=matches.length>row.mentions.length;
   count+=row.mentions.length;
   for(const m of row.mentions){
     const fields=issues.find(i=>i.key===m.key).fields;
     m.status=fields.status?.name||'Unknown';
     m.assignee=fields.assignee===null?'Unassigned':fields.assignee?.displayName||'Unknown';
     m.project=fields.project?.key;
     const reverse=JSON.stringify(fields.description||{}).includes('/pages/'+row.id+'/');
     m.relationship=reverse?'Bidirectional reference':'Page mention only · confirm scope';
     m.findings=[];
     const flag=(kind,severity,advice)=>m.findings.push({id:hash([kind,row.id,row.version,m.key,fields.updated]),kind,severity,advice,detected:new Date().toISOString()});
     if(m.review)flag('Possible database conflict','High','Check the scope before applying a database change.');
     if(row.state==='Superseded')flag('Superseded reference','High','Check the replacement decision and update the plan.');
     if(fields.assignee===null)flag('Unassigned work','Medium','Confirm accountability with the project lead.');
     if(/blocked/i.test(m.status))flag('Blocked work','High','Review dependencies with the assignee.');
     m.links=(fields.issuelinks||[]).slice(0,8).map(l=>l.inwardIssue?.key||l.outwardIssue?.key).filter(Boolean);
   }
 }
 analyze(rows,issues);
 const projects=[...new Set(issues.map(i=>i.fields.project?.key).filter(Boolean))];
 return {demo,selected,elapsed:Date.now()-start,projects,issues:issues.length,pages:pages.length,rows,partial:Boolean(token||cursor||rows.some(r=>r.truncated)),at:new Date().toISOString()};
}
