import test from 'node:test';
import assert from 'node:assert/strict';
import {processPrivacy,erasePage} from './src/privacy-worker.mjs';
import {hash} from './src/workflow.mjs';
const at='2026-12-01T00:00:00.000Z',now=Date.parse(at);
const row={actor:'test-user',at,reason:'Private text',key:'TEST-23'};
function fixture(){
 const data=new Map([['review:sample',row],['claim:sample',row],['result:sample',row],['review:other',{...row,actor:'other'}],['scan:'+hash(row.actor),row],['scope:'+hash(row.actor),{page:'1'}],['feedback:sample',row],['execution-policy-v1',{reviewer:row.actor,by:'other',at,enabled:true}]]);
 const db={get:k=>data.get(k),set:(k,v)=>data.set(k,v),delete:k=>data.delete(k),page:async()=>({results:[...data].map(([key,value])=>({key,value}))})};
 return {db,data};
}
const response=(status,accounts=[],header=null)=>({status,json:async()=>({accounts}),headers:{get:()=>header}});
test('privacy reports minimal unique account data and respects interval',async()=>{
 const {db,data}=fixture();
 data.set('scan:unknown',{actor:'unknown',at});
 let calls=0;
 const send=async accounts=>{
  assert.deepEqual(accounts,[{accountId:'test-user',updatedAt:at},{accountId:'other',updatedAt:at}]);
  calls++;return response(204,[],'P5D');
 };
 await processPrivacy(db,send,now);
 await processPrivacy(db,send,now+86400000);
 assert.equal(calls,1);
 await processPrivacy(db,send,now+5*86400000);
 assert.equal(calls,2);
});
for(const status of ['closed','updated'])test('privacy '+status+' retires claims and isolates users',async()=>{
 const {db,data}=fixture();
 const send=async()=>response(200,[{accountId:row.actor,status}]);
 await processPrivacy(db,send,now);
 await processPrivacy(db,send,now+1);
 assert.deepEqual(data.get('claim:sample'),{status:'Retired'});
 assert.equal(data.get('execution-policy-v1').enabled,false);
 assert.ok(data.get('review:other'));
 for(const k of ['feedback:sample','result:sample','review:sample','scope:'+hash(row.actor),'scan:'+hash(row.actor)])assert.equal(data.has(k),false);
});
test('privacy malformed and unexpected responses cannot erase records',async()=>{
 const {db,data}=fixture();
 for(const r of [response(500),response(200,[{accountId:'unrequested',status:'closed'}]),response(200,[{accountId:row.actor,status:'bad'}])])
  await assert.rejects(processPrivacy(db,async()=>r,now));
 await assert.rejects(erasePage(db,'unknown'));
 assert.deepEqual(data.get('claim:sample'),row);
});
test('privacy rate limit postpones reporting',async()=>{
 const {db}=fixture();let calls=0;
 const report=async()=>{calls++;return response(429,[],'3600')};
 await processPrivacy(db,report,now);await processPrivacy(db,report,now+1);
 assert.equal(calls,1);
});
test('privacy resumes erasure pages and ignores unrelated data',async()=>{
 const {db,data}=fixture();
 db.page=async cursor=>cursor?{results:[{key:'result:sample',value:row}]}:{results:[{key:'review:sample',value:row}],nextCursor:'next'};
 const send=async()=>response(200,[{accountId:row.actor,status:'closed'}]);
 await processPrivacy(db,send,now);await processPrivacy(db,send,now+1);await processPrivacy(db,send,now+2);
 assert.equal(data.has('result:sample'),false);
 assert.ok(data.has('review:other'));
});
