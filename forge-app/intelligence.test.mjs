import test from 'node:test';
import assert from 'node:assert/strict';
import {analyze} from './src/intelligence.mjs';

const decision=(text,id='1')=>({id,text,state:'Approved marker',mentions:[]});
function findings(text,work,link){
 const row=decision(text);
 row.mentions=[{key:'DEV-2',summary:'Implement',text:work,findings:[]}];
 return analyze([row],[{key:'DEV-2',fields:{issuelinks:link?[link]:[]}}])[0].mentions[0].findings;
}
for(const [label,a,b,kind] of [
 ['Architecture','events','polling','Architecture conflict'],
 ['API version','v2','v1','API specification conflict'],
 ['API method','PUT','POST','API specification conflict'],
 ['Authentication','OAuth','Basic','Security inconsistency'],
 ['Encryption','AES','none','Security inconsistency'],
 ['Region','eu-west-1','us-east-1','Infrastructure inconsistency'],
 ['Cloud provider','aws','azure','Infrastructure inconsistency'],
 ['Requirement version','5','3','Outdated requirement']
]){
 test(label+' mismatches require review',()=>{
   const [f]=findings(label+': '+a,label+': '+b);
   assert.equal(f.kind,kind);
   assert.equal(f.status,'Review required');
   assert.equal(findings(label+': '+a,label+': '+a).length,0);
 });
}
test('page conflicts need explicit same scope',()=>{
 const rows=analyze([decision('Scope: billing; Database: mysql'),decision('Scope: billing; Database: postgres','2'),decision('Scope: crm; Database: oracle','3')],[]);
 assert.equal(rows[1].findings.at(-1).kind,'Architecture conflict');
 assert.equal(rows[2].findings.length,1);
});
test('missing link is sample limited',()=>assert.match(analyze([decision('Decision')],[])[0].findings[0].advice,/visible match/));
test('superseded choice matches whole words',()=>{
 assert.equal(findings('Supersedes: Redis','Use Redis')[0].kind,'Superseded technology');
 assert.deepEqual(findings('Supersedes: Redis','Use RedisPlus'),[]);
});
test('open blocking dependency only',()=>{
 const link={type:{inward:'is blocked by'},inwardIssue:{key:'DEV-1',fields:{status:{statusCategory:{key:'new'}}}}};
 assert.equal(findings('','',link)[0].kind,'Blocked dependency');
 link.inwardIssue.fields.status.statusCategory.key='done';
 assert.deepEqual(findings('','',link),[]);
});
test('unversioned prose and ambiguous values do not imply conflict',()=>{
 assert.deepEqual(findings('API version: v3; API version: v1','API version: v2'),[]);
 assert.deepEqual(findings('Requirement version: 2','Requirement version: 3'),[]);
});
