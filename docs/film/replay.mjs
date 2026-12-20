const reviewer=location.search==='?reviewer';
let attempts=0;
const item={reviewable:reviewer,id:'Development review',page:'4882752',key:'NIR-1',title:'ADR-042 — Approved Database Architecture',summary:'Implement database layer for the demonstration service',evidence:'PostgreSQL is required for transaction integrity and reporting.',reason:'Primary database requirements conflict.',state:'Approved',owner:'Badal Kumar Sahu',date:'December 2026',text:'PostgreSQL is required. Related work · NIR-1',before:'Implement the database layer using MongoDB as the primary database.',after:'Implement the database layer using PostgreSQL as the primary database.',version:1};
export async function invoke(name,p){
 const ok=true;
 if(name==='access')return {ok,manage:false,jira:true,confluence:true,actor:'fixture'};
 if(name==='health')return {ok,writes:reviewer,email:true};
 if(name==='syncAtlassianContext')return {ok,pages:1,issues:1,rows:[{...item,id:item.page,mentions:[{key:item.key,summary:item.summary,relationship:'Bidirectional reference',assignee:'Unassigned',status:'To Do',project:'NIR',review:true}]}]};
 if(name==='review')return {ok,item:p.action==='inspect'?item:{status:p.action==='approve'?'Approved':'Verified description'}};
 if(name==='history')return {ok,events:[{review:{...item,reason:'Scope limited to NIR-1 (summary)',actor:'Redacted',at:'06:27:22.019 UTC',status:'Approved'},claim:{at:'06:27:40.158 UTC',status:'Executing'},outcome:{at:'06:27:41.017 UTC',status:'Verified description',expected:'3078c21fee5ce0076768b4f5121570622f8a471d38ce8e38392dd68626451beb',observed:'3078c21fee5ce0076768b4f5121570622f8a471d38ce8e38392dd68626451beb'}}]};
 if(name==='feedback')return attempts++?{ok,status:'Accepted',reference:'TEST'}:{ok:false,message:'Unavailable provider'};
 throw Error('Unknown mock operation');
}
