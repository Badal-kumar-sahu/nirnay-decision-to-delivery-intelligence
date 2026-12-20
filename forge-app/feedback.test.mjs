import test from 'node:test';
import assert from 'node:assert/strict';
import {feedback,validate} from './src/feedback.mjs';
const draft={name:' Nina ',email:'test@example.invalid',message:'One',category:'General Feedback'};
test('feedback validates, trims and enforces the boundary',()=>{
 assert.equal(validate(draft).name,'Nina');
 assert.equal(validate({...draft,message:'x '.repeat(1000)}).message.length,1999);
 for(const patch of [{message:'x '.repeat(1001)},{name:' '},{message:' '},{email:'bad'},{category:'spam'}]){
   assert.throws(()=>validate({...draft,...patch}));
 }
});
test('missing feedback credentials never contacts provider',async()=>{
 await assert.rejects(feedback({get:async()=>null},'user',draft),/not configured/);
});
for(const status of ['Accepted','Rejected','Uncertain']){
 test('feedback '+status+' is stored without duplicate sends or raw draft',async()=>{
  const records=new Map();let sends=0;
  const io={configured:true,get:key=>records.get(key),once:(key,value)=>records.set(key,value),
   send:async()=>{sends++;return {ok:status!=='Rejected',status:400,json:async()=>status==='Accepted'?{id:'fixture'}:{}}}};
  const result=await feedback(io,'user',draft);
  assert.equal(result.status,status);
  assert.deepEqual(await feedback(io,'user',draft),result);
  assert.equal(sends,1);
  assert.equal(JSON.stringify([...records]).includes(draft.email),false);
 });
}
