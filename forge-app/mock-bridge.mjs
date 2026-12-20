const reviewer=location.search==='?reviewer';
let attempts=0;
const item={reviewable:reviewer,id:'demo',page:'42',key:'ENG-214',title:'ADR-042',before:'Use MongoDB',after:'Use PostgreSQL',version:1};
export async function invoke(name,p){
 const ok=true;
 if(name==='access')return {ok,manage:false,jira:true,confluence:true,actor:'fixture'};
 if(name==='health')return {ok,writes:reviewer,email:true};
 if(name==='syncAtlassianContext')return {ok,pages:1,issues:1,rows:[{...item,id:'42',mentions:[{key:item.key,review:true}]}]};
 if(name==='review')return {ok,item:p.action==='inspect'?item:{status:p.action==='approve'?'Approved':'Verified description'}};
 if(name==='history')return {ok,events:[{review:{...item,reason:'Fixture approval',actor:'test',status:'Approved'},claim:{status:'Executing'},outcome:{status:'Verified description',expected:'fixture'}}]};
 if(name==='feedback')return attempts++?{ok,status:'Accepted',reference:'TEST'}:{ok:false,message:'Unavailable provider'};
 throw Error('Unknown mock operation');
}
