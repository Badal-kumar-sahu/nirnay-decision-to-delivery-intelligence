import {test,mock} from 'node:test';
import assert from 'node:assert/strict';
let environmentType='DEVELOPMENT',isAdmin=false;
const db=new Map();
const kvs={get:async key=>db.get(key),set:async(key,value,opts)=>{
 if(opts?.keyPolicy==='FAIL_IF_EXISTS'&&db.has(key))throw Error('Duplicate');
 db.set(key,value);
},query:()=>({where(k,p){this.prefix=p;return this},limit(){return this},
 async getMany(){return {results:[...db.entries()].filter(([key])=>key.startsWith(this.prefix)).map(([,value])=>({value}))}}})};
const page={id:'42',title:'ADR-042',version:{number:1},body:{storage:{value:'Status: Approved. ENG-214 must use PostgreSQL.'}}};
const issue={key:'ENG-214',fields:{updated:'now',summary:'Ledger',description:{version:1,type:'doc',content:[{type:'paragraph',content:[{type:'text',text:'Use MongoDB.'}]}]}}};
let empty=false,denied=false,writes=0;
const response=data=>({ok:true,json:async()=>structuredClone(data)});
const api={asUser:()=>({
 requestConfluence:async route=>{
  if(empty)return response({results:[]});
  if(route.includes('/pages/4882752?'))return response({id:'4882752',spaceId:'777',title:'ADR-042 — mock'});
  if(route.includes('/spaces/777/pages?'))return response({results:[{id:'4882752',version:{number:1},title:'ADR-042',body:{storage:{value:'NIR-1 PostgreSQL'}}}]});
  if(denied)return {ok:false,status:403};
  if(route.includes('/42?'))return response(page);
  return response(route.includes('cursor=second')?{results:[page]}:{results:[],_links:{next:'?cursor=second'}});
 },
 requestJira:async(route,options)=>{
  if(empty)return response({issues:[]});
  if(route.includes('project = "NIR" ORDER BY updated DESC'))return response({issues:[{key:'NIR-1',fields:{project:{key:'NIR'},summary:'Demo',description:{text:'MongoDB /pages/4882752/'}}}]});
  if(route.includes('mypermissions'))return response({permissions:{ADMINISTER:{havePermission:isAdmin},EDIT_ISSUES:{havePermission:true}}});
  if(route.includes('search/jql'))return response(route.includes('nextPageToken=second')?{issues:[issue]}:{issues:[],nextPageToken:'second'});
  if(options?.method==='PUT'){
    writes++;
    issue.fields.description=JSON.parse(options.body).fields.description;
  }
  return response(issue);
 },
 requestTeamworkGraph:async()=>response({data:{customQuery:{edges:[{node:{columns:[{key:'target',value:{data:{title:'ADR-042'}}}]}}]}}})
})};
mock.module('@forge/api',{defaultExport:api,namedExports:{getAppContext:()=>({environmentType}),route:String.raw,fetch:async()=>response({id:'mock-provider'})}});
mock.module('@forge/kvs',{namedExports:{kvs,WhereConditions:{beginsWith:k=>k}}});
const {handler}=await import('./src/index.js');
const invoke=(functionKey,payload={},actor='one')=>handler({call:{functionKey,payload},context:{accountId:'spoof'}},{principal:{accountId:actor}});
test('real Forge resolver rejects untrusted client identity',async()=>{
 assert.equal((await invoke('health',{},null)).ok,false);
});
test('scan follows Jira and Confluence pagination and records metrics per user',async()=>{
 const r=await invoke('syncAtlassianContext');
 assert.equal(r.rows[0].mentions[0].key,'ENG-214');
 assert.equal((await invoke('health')).last.pages,1);
 assert.equal((await invoke('health',{},'other')).last,null);
});
test('read-only action shares the evidence check',async()=>{
 const {investigateDecisionGap}=await import('./src/rovo-agent.js');
 const r=await investigateDecisionGap({confluencePageId:'42',jiraIssueKey:'ENG-214'});
 assert.equal(r.possibleConflict,true);
 assert.equal(writes,0);
});
test('resolver uses stored approval and recomputes allowed payload, history requires current visibility',async()=>{
 const base={page:'42',key:'ENG-214',action:'inspect'};
 const view=await invoke('review',base);
 const data={...base,id:view.item.id,reason:'Approve ADR-042',description:'client text'};

 delete process.env.NIRNAY_ALLOW_JIRA_WRITES;
 assert.equal((await invoke('review',{...data,action:'execute'})).ok,false);
 process.env.NIRNAY_ALLOW_JIRA_WRITES='true';
 Object.assign(process.env,{NIRNAY_TEST_PAGE:'42',NIRNAY_TEST_ISSUE:'ENG-214',NIRNAY_TEST_REVIEWER:'one'});
 assert.equal((await invoke('review',{...data,action:'approve'},'other')).ok,false);
 assert.equal((await invoke('review',{...data,action:'approve'})).item.actor,'one');
 for(const patch of [{key:'ENG-215'},{page:'43'}]){
  assert.match((await invoke('review',{...data,...patch,action:'execute'})).message,/disabled/);
 }
 assert.match((await invoke('review',{...data,action:'execute'},'other')).message,/disabled/);
 assert.equal((await invoke('review',{...data,action:'execute'})).item.status,'Verified description');
 assert.equal(writes,1);
 assert.equal(issue.fields.description.content[0].content[0].text,'Use PostgreSQL.');
 assert.equal((await invoke('history')).events.length,1);
 assert.equal((await invoke('history',{},'two')).events.length,0);
 denied=true;
 assert.equal((await invoke('history')).events.length,0);
 denied=false;
});
test('Graph unavailable and configured paths',async()=>{
 delete process.env.TEAMWORK_GRAPH_QUERY_KEY;
 assert.equal((await invoke('graph')).ok,false);
 process.env.TEAMWORK_GRAPH_QUERY_KEY='fixture';
 assert.equal((await invoke('graph')).targets[0].title,'ADR-042');
});
test('unassigned, blocked, superseded and project evidence remain distinguishable',async()=>{
 issue.fields.assignee=null;
 issue.fields.project={key:'ENG'};
 issue.fields.status={name:'Blocked'};
 page.body.storage.value='Status: Superseded. ENG-214';
 const r=await invoke('syncAtlassianContext');
 assert.deepEqual(r.projects,['ENG']);
 assert.deepEqual(r.rows[0].mentions[0].findings.map(f=>f.kind),['Superseded reference','Unassigned work','Blocked work']);
});
test('hidden assignee data does not imply an unassigned issue',async()=>{
 delete issue.fields.assignee;
 const r=await invoke('syncAtlassianContext');
 assert.equal(r.rows[0].mentions[0].findings.some(f=>f.kind==='Unassigned work'),false);
});
test('demo scan restricts both services and reports provenance',async()=>{
 Object.assign(process.env,{NIRNAY_TEST_PAGE:'4882752',NIRNAY_TEST_ISSUE:'NIR-1'});
 const r=await invoke('syncAtlassianContext',{demo:true});
 assert.equal(r.pages,1);
 assert.deepEqual(r.projects,['NIR']);
 assert.equal(r.rows[0].mentions[0].relationship,'Bidirectional reference');
 assert.equal(r.partial,false);
});
test('owner stops at the next ADR field after HTML flattening',async()=>{
 page.body.storage.value='<p>Decision owner: Example Reviewer</p><p>Related implementation task: ENG-214</p><p>Decision requires PostgreSQL.</p>';
 const r=await invoke('syncAtlassianContext');
 assert.equal(r.rows[0].owner,'Example Reviewer');
});
test('unconfigured installation denies targeted requests and keeps general scan available',async()=>{
 delete process.env.NIRNAY_TEST_PAGE;
 const h=await invoke('health');
 assert.equal(h.demo,false);
 assert.equal(h.writes,false);
 assert.equal((await invoke('syncAtlassianContext',{demo:true})).ok,false);
 assert.equal((await invoke('syncAtlassianContext')).ok,true);
});
test('invalid project key cannot become a query',async()=>{
 Object.assign(process.env,{NIRNAY_TEST_PAGE:'42',NIRNAY_TEST_ISSUE:'ENG OR 1=1-2'});
 assert.equal((await invoke('syncAtlassianContext',{demo:true})).ok,false);
});
test('empty visible workspace reports zero counts without fabricating evidence',async()=>{
 empty=true;
 try{
  const r=await invoke('syncAtlassianContext',{},'new-user');
  assert.deepEqual([r.pages,r.issues,r.rows,r.partial],[0,0,[],false]);
  assert.deepEqual((await invoke('history',{},'new-user')).events,[]);
 }finally{empty=false}
});
test('production ignores all demo variables and denies self-grants',async()=>{
 db.clear(); // A different Forge installation has its own KVS.
 environmentType='PRODUCTION';
 Object.assign(process.env,{NIRNAY_TEST_PAGE:'42',NIRNAY_TEST_ISSUE:'ENG-214',NIRNAY_TEST_REVIEWER:'one',NIRNAY_ALLOW_JIRA_WRITES:'true'});
 const h=await invoke('health');
 assert.equal(h.demo,false);
 assert.equal(h.writes,false);
 assert.equal((await invoke('syncAtlassianContext',{demo:true})).ok,false);
 assert.equal((await invoke('configureExecution',{enabled:true,admin:true,reviewer:'one',key:'ENG-214',confirm:'ENG-214',page:'42'})).ok,false);
 assert.equal((await invoke('access')).manage,false);
});
test('admin policy is persistent, scoped, revocable and cannot reuse an earlier approval',async()=>{
 environmentType='PRODUCTION';
 page.body.storage.value='Status: Approved. ENG-214 must use PostgreSQL.';
 issue.fields.description.content[0].content[0].text='Use MongoDB.';
 const p={enabled:true,reviewer:'one',key:'ENG-214',confirm:'ENG-214',page:'42'};
 isAdmin=true;
 assert.equal((await invoke('configureExecution',{...p,confirm:'OTHER'})).ok,false);
 const setup=await invoke('configureExecution',p);
 assert.equal(setup.ok,true,setup.message);
 isAdmin=false;
 assert.equal((await invoke('health')).writes,true);
 assert.equal((await invoke('health',{},'two')).writes,false);
 assert.equal((await invoke('access')).policy,null);
 const v=await invoke('review',{...p,action:'inspect'});
 const request={...p,id:v.item.id,action:'approve',reason:'Verified scope'};
 assert.equal((await invoke('review',request,'two')).ok,false);
 assert.equal((await invoke('review',request)).ok,true);
 const count=writes;
 isAdmin=true;
 await invoke('configureExecution',{enabled:false});
 request.action='execute';
 assert.equal((await invoke('review',request)).ok,false);
 assert.equal((await invoke('configureExecution',p)).ok,true);
 assert.equal((await invoke('review',request)).ok,false);
 assert.equal(writes,count);
 isAdmin=false;
});
test('scope is validated and personal to each user',async()=>{
 const scope={project:'NIR',page:'4882752'};
 assert.equal((await invoke('syncAtlassianContext',{scope:{...scope,project:'X OR 1=1'}})).ok,false);
 assert.equal((await invoke('syncAtlassianContext',{scope})).ok,true);
 assert.deepEqual((await invoke('health')).scope,scope);
 assert.equal((await invoke('health',{},'two')).scope,null);
});
