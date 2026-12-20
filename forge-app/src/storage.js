import {kvs,WhereConditions} from '@forge/kvs';
import {hash,ReviewError} from './workflow.mjs';
import {sources} from './sources.js';

export async function once(key,value){
 try{await kvs.set(key,value,{keyPolicy:'FAIL_IF_EXISTS'})}
 catch{
  if(await kvs.get(key))throw new ReviewError('Action already recorded. Refresh history before proceeding.');
  throw new ReviewError('Storage unavailable. Check history before proceeding.');
 }
}
export async function history(actor,cursor){
 let query=kvs.query().where('key',WhereConditions.beginsWith('review:'+hash(actor)+':')).limit(5);
 if(cursor)query=query.cursor(cursor);
 const {results,nextCursor}=await query.getMany();
 const events=await Promise.all(results.map(async ({value:v})=>{
   if(v.actor!==actor)return null;
   try{
    const [page,issue]=await Promise.all([sources.page(v.page),sources.issue(v.key)]);
    if(String(page.id)!==v.page||issue.key!==v.key)return null;
    const [claim,outcome]=await Promise.all([kvs.get('claim:'+v.id),kvs.get('result:'+v.id)]);
    return {review:v,claim:claim?.actor===actor?claim:null,outcome:outcome?.actor===actor?outcome:null};
   }catch{return null}
 }));
 return {events:events.filter(Boolean),withheld:events.filter(e=>!e).length,nextCursor:nextCursor||null};
}
export const storage={once,get:key=>kvs.get(key)};
export const scanKey=actor=>'scan:'+hash(actor);
