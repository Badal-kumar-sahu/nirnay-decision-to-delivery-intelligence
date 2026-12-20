import api,{getAppContext,route} from '@forge/api';
import {kvs} from '@forge/kvs';
import {processPrivacy} from './privacy-worker.mjs';

const db={
 get:k=>kvs.get(k),set:(k,v)=>kvs.set(k,v),delete:k=>kvs.delete(k),
 page:cursor=>{
  const query=kvs.query().limit(30);
  return (cursor?query.cursor(cursor):query).getMany();
 }
};
export async function run(){
 const context=getAppContext();
 // A deployment alone must never alter protected or unapproved installations.
 if(!context.installationAri?.installationId||context.installationAri?.installationId!==process.env.NIRNAY_PRIVACY_INSTALLATION)return;
 await processPrivacy(db,accounts=>api.asApp().requestAtlassian(route`/app/report-accounts`,{
  method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({accounts})
 }));
}
