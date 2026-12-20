import {hash,ReviewError} from './workflow.mjs';
export const categories=['General Feedback','Bug Report','Feature Request','Safety Concern','Collaboration','Other'];
export function validate(data){
 const [name,email,phone,category,message]=['name','email','phone','category','message'].map(k=>typeof data?.[k]==='string'?data[k].trim():'');
 if(!name||name.length>100||/[\r\n]/.test(name)||!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)||email.length>200
 ||!categories.includes(category)||!message||message.length>20000||message.split(/\s+/).length>1000||phone.length>40)
 throw new ReviewError('Check your name, email, category and message (up to 1,000 words and 20,000 characters).');
 return {name,email,phone,category,message};
}
export async function feedback(io,actor,data){
 const input=validate(data);
 const id=hash([actor,input]);
 const reference='NRN-'+id.slice(0,20);
 const key='feedback:'+id;
 const saved=await io.get(key+':result');
 if(saved)return {reference:saved.reference,status:saved.status,at:saved.at};
 if(!io.configured)throw new ReviewError('Email is not configured. Your draft is preserved.');
 await io.once(key,{actor,reference,status:'Pending',at:new Date().toISOString()});
 let status='Uncertain';
 try{
  const response=await io.send(input,reference);
  if(response.ok){
   const body=await response.json();
   if(typeof body?.id==='string' && body.id.trim())status='Accepted';
  }else if(response.status>=400&&response.status<500)status='Rejected';
 }catch{/* The provider may have accepted the request. */}
 const result={reference,status,at:new Date().toISOString()};
 await io.once(key+':result',{...result,actor});
 return result;
}
