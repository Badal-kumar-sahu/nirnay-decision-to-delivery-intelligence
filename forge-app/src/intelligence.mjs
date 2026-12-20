import {hash} from './workflow.mjs';

// Only explicit declarations are comparable. Never derive a Jira edit from a finding.
const labels = {
  'architecture':'Architecture conflict',
  'database':'Architecture conflict',
  'api version':'API specification conflict',
  'api method':'API specification conflict',
  'authentication':'Security inconsistency',
  'encryption':'Security inconsistency',
  'region':'Infrastructure inconsistency',
  'cloud provider':'Infrastructure inconsistency',
  'requirement version':'Outdated requirement'
};
function declared(text,label){
  const matches=[...text.matchAll(new RegExp('\\b'+label+'\\s*:\\s*([a-z0-9_./-]+)(?=\\s*(?:[;,.]|$))','gi'))];
  return matches.length===1?matches[0][1].replace(/\.$/,'').toLowerCase():null;
}
function compare(left,right,add){
  for(const [label,kind] of Object.entries(labels)){
    const expected=declared(left,label), actual=declared(right,label);
    if(!expected||!actual||expected===actual)continue;
    if(label==='requirement version'&&!(Number(actual)<Number(expected)))continue;
    add(kind,'High',label+' · '+expected+' vs '+actual+'. Confirm scope and current version.');
  }
}
export function analyze(rows,issues,at=new Date().toISOString()){
 const fieldsByKey=new Map(issues.map(issue=>[issue.key,issue.fields]));
 const scopes=new Map();
 for(const row of rows){
  row.findings=[];
  function flag(list,key,kind,severity,advice){
   const id=hash([row.id,row.version,key,kind,advice,fieldsByKey.get(key)?.updated]);
   list.push({id,kind,severity,advice,detected:at,source:row.id,key,method:'Rule',status:'Review required'});
  }
  const pageFlag=(...args)=>flag(row.findings,null,...args);
  if(!row.mentions.length&&!row.truncated)pageFlag('Missing implementation link','Medium','No visible match in this scan. Check issue permissions and older work.');
  const scope=declared(row.text,'scope');
  if(scope&&row.state==='Approved marker'){
    const others=scopes.get(scope)||[];
    for(const prev of others){
     compare(row.text,prev.text,(kind,severity,advice)=>{
      if(kind==='Outdated requirement')return;
      pageFlag(kind,severity,'Page '+prev.id+' · '+advice);
     });
     if(row.findings.length>=5)break;
    }
    scopes.set(scope,[...others,row]);
  }
  for(const m of row.mentions){
   const fields=fieldsByKey.get(m.key);
   const add=(...args)=>flag(m.findings,m.key,...args);
   if(row.state==='Approved marker')compare(row.text,m.summary+'; '+m.text,add);
   const old=declared(row.text,'supersedes');
   if(old && new Set((m.summary+' '+m.text).toLowerCase().match(/[a-z0-9_-]+/g)).has(old))
     add('Superseded technology','High','Check the reference to '+old+' against the replacement decision.');
   for(const link of fields?.issuelinks||[]){
     const blocker=link.inwardIssue;
     if(link.type?.inward?.toLowerCase()==='is blocked by'&&blocker?.key&&
       ['new','indeterminate'].includes(blocker.fields?.status?.statusCategory?.key)){
        add('Blocked dependency','High','Confirm the open dependency '+blocker.key+' before scheduling delivery.');
        break;
     }
   }
  }
 }
 return rows;
}
