import test from 'node:test';
import assert from 'node:assert/strict';
import {workflow} from './src/workflow.mjs';

function setup(){
 const page={id:'42',title:'ADR-042',version:{number:3},body:{storage:{value:'Status: Approved. ENG-214 must use PostgreSQL.'}}};
 const issue={key:'ENG-214',fields:{summary:'Billing',updated:'yesterday',description:{type:'doc',version:1,content:[
   {type:'paragraph',content:[{type:'text',text:'Use MongoDB for billing.'}]},
   {type:'paragraph',content:[{type:'text',text:'Keep this.',marks:[{type:'strong'}]}]}]}}};
 const records=new Map();
 const io={page:async()=>page,issue:async()=>issue,canEdit:async()=>true,get:async k=>records.get(k),
   once:async(k,v)=>{if(records.has(k)) throw Error('Duplicate'); records.set(k,v)},
   update:async(k,doc)=>{issue.fields.description=doc;return {ok:true}}};
 let id;
 async function run(action,actor='alice'){
   const result=await workflow(io,actor,{page:'42',key:'ENG-214',action,id,reason:'Match ADR-042'});
   if(action==='inspect')id=result.id;
   return result;
 }
 return {io,records,page,issue,run};
}
test('review, approve, execute, verify, preserve marks and audit',async()=>{
 const {run,issue,records}=setup();
 assert.match((await run('inspect')).after,/PostgreSQL/);
 await assert.rejects(run('execute'),/approval/);
 await run('approve');
 await assert.rejects(run('execute','bob'),/approval/);
 assert.equal((await run('execute')).status,'Verified description');
 assert.equal(issue.fields.description.content[1].content[0].marks[0].type,'strong');
 assert.equal(records.size,3);
});
for(const scenario of ['stale page','stale issue','denied','rejected','timeout','failure','ignored','race']){
 test(scenario,async()=>{
  const {run,page,issue,io}=setup();
  await run('inspect');
  await run(scenario==='rejected'?'reject':'approve');
  let writes=0;
  io.update=async()=>{writes++;if(scenario==='timeout')throw Error();return scenario==='failure'?{ok:false,status:403}:{ok:true}};
  if(scenario==='stale page')page.version.number++;
  if(scenario==='stale issue')issue.fields.updated='today';
  if(scenario==='denied')io.canEdit=async()=>false;
  if(scenario==='race'){
   await Promise.allSettled([run('execute'),run('execute')]);
   assert.equal(writes,1);
  }else if(['timeout','failure','ignored'].includes(scenario)){
   assert.equal((await run('execute')).status,({timeout:'Outcome uncertain',failure:'Update rejected',ignored:'Verification failed'})[scenario]);
   await assert.rejects(run('execute'));
   assert.equal(writes,1);
  }else {await assert.rejects(run('execute'));assert.equal(writes,0)}
 });
}
test('unlinked and superseded pages cannot produce corrections',async()=>{
 const {run,page}=setup();
 for(const text of ['Status: Approved. ENG-2140 must use PostgreSQL','Superseded. ENG-214 must use PostgreSQL']){
   page.body.storage.value=text;
   assert.equal((await run('inspect')).after,null);
 }
});
test('ADR-042 exact wording permits one substitution and preserves other content',async()=>{
 const {run,page,issue}=setup();
 page.body.storage.value='Decision status: Approved. Related implementation task: ENG-214. PostgreSQL is the approved mandatory database technology for the NIRNAY demonstration service. MongoDB must not be used as the primary database for this implementation.';
 issue.fields.description.content[0].content[0].text='Implement the database layer using MongoDB as the primary database.';
 const result=await run('inspect');
 assert.equal(result.after,result.before.replace('MongoDB','PostgreSQL'));
 await run('approve');
 assert.equal((await run('execute')).status,'Verified description');
 assert.equal((await run('inspect')).conflict,false);
});
test('smart link and acceptance criteria survive a single approved update and replay is denied',async()=>{
 const {run,issue,io}=setup();
 issue.fields.description.content.push({type:'paragraph',content:[{type:'inlineCard',attrs:{url:'https://example.invalid/wiki/pages/42'}}]});
 const saved=structuredClone(issue.fields.description.content.slice(1));
 let count=0;
 const update=io.update;
 io.update=async(...args)=>{count++;return update(...args)};
 await run('inspect');
 await run('approve');
 assert.equal((await run('execute')).status,'Verified description');
 await assert.rejects(run('execute'));
 assert.equal(count,1);
 assert.deepEqual(issue.fields.description.content.slice(1),saved);
});
