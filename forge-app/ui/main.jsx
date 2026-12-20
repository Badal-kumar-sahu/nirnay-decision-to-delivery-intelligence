import React,{useEffect,useState,useRef,useCallback} from 'react';
import {createRoot} from 'react-dom/client';
import './style.css';

const sections=['Overview','Decision Explorer','Execution Intelligence','Approval Centre','Verification','Audit Trail','Settings'];
async function call(name,payload={}){
 let timer;
 try{
  const result=await Promise.race([
   import('@forge/bridge').then(({invoke})=>invoke(name,payload)).catch(()=>{throw Error('Forge unavailable. Open in Jira and check consent. Check history before retrying.')}),
   new Promise((_,reject)=>{timer=setTimeout(()=>reject(Error('Timeout. Check history before retrying. The action may have run.')),22000)})
  ]);
  if(!result?.ok)throw Error(result?.message||'Invalid response.');
  return result;
 }finally{clearTimeout(timer)}
}
function Contact({dialog}){
 const [draft,set]=useState('');
 const [notice,say]=useState('');
 const [busy,wait]=useState(false);
 const count=draft.trim()?draft.trim().split(/\s+/).length:0;
 async function send(e){
  e.preventDefault();
  const form=e.currentTarget;
  wait(true);say('Submitting…');
  try{
   const result=await call('feedback',Object.fromEntries(new FormData(form)));
   if(result.status==='Accepted'){
    form.reset();set('');say(result.reference+' · Provider accepted. Delivery unconfirmed.');
   }else say(result.reference+' · '+result.status+'. Check status before resending.');
  }catch(error){say(error.message)}finally{wait(false)}
 }
 return <dialog ref={dialog} aria-labelledby="contact-title">
  <button className="right" onClick={()=>dialog.current.close()}>Close</button>
  <h2 id="contact-title">CONTACT &amp; FEEDBACK</h2>
  <p>Connect with the creator or share your experience with NIRNAY.</p>
  <strong>Badal Kumar Sahu</strong><p><a href="mailto:badalsahu200ns@gmail.com">badalsahu200ns@gmail.com</a> · <a href="https://badalsahu200ns-png.github.io/" target="_blank" rel="noopener noreferrer">Portfolio</a> · <a href="https://linkedin.com/in/badalsahu200ns" target="_blank" rel="noopener noreferrer">LinkedIn</a></p>
  <p>When configured, submitting sends these fields to the creator via Resend. Never include credentials or confidential issue text.</p>
  <form onSubmit={send}><fieldset disabled={busy}>
   <label>Username<input name="name" required maxLength={100} pattern=".*\S.*"/></label>
   <label>Email<input type="email" required maxLength={200} name="email"/></label>
   <label>Phone (optional)<input type="tel" name="phone" maxLength={40}/></label>
   <label>Category<select name="category">{['General Feedback','Bug Report','Feature Request','Safety Concern','Collaboration','Other'].map(c=><option key={c}>{c}</option>)}</select></label>
   <label>Message<textarea name="message" required maxLength={20000} rows={5} value={draft} onChange={e=>set(e.target.value)}/></label>
   <p>{count} / 1,000 words</p><button disabled={!count||count>1000}>SEND FEEDBACK</button>
  </fieldset></form><p role="status">{notice}</p>
 </dialog>;
}
class Boundary extends React.Component{
 state={failed:false};
 static getDerivedStateFromError(){return {failed:true}}
 render(){return this.state.failed?<p role="alert">Workspace unavailable. Reopen NIRNAY from Jira.</p>:this.props.children}
}
function App(){
 const [tab,go]=useState(0),[message,say]=useState('Connecting…'),[busy,wait]=useState(true);
 const [config,configure]=useState({}),[scan,save]=useState(null),[query,search]=useState(''),[filter,select]=useState('All');
 const [item,show]=useState(null),[reason,explain]=useState(''),[log,record]=useState(null),[targets,setTargets]=useState([]);
 const [access,setAccess]=useState(null);
 const dialog=useRef(null);
 function diagnose(){
  setAccess(null);
  run('access',{},data=>{setAccess(data);say('Access check finished')});
 }
 function setPolicy(input){
  run('configureExecution',input,data=>{
   show(null);record(null);configure(old=>({...old,writes:data.writes}));
   setAccess(old=>({...old,policy:data.policy}));
   say(data.policy?'Restricted review enabled. Inspect both sources again.':'Read-only mode saved.');
  });
 }
 const [comments,setComments]=useState([]);
 async function openSource(path){
  try{const {router}=await import('@forge/bridge');await router.open(path)}
  catch{say('Could not open source. Check browser permissions.')}
 }
 const run=useCallback(async(name,payload,done)=>{
  wait(true);say('Working…');
  try{const data=await call(name,payload);say('');done(data)}
  catch(e){say(e.message)}finally{wait(false)}
 },[]);
 const health=useCallback(()=>run('health',{},data=>{configure(data);say('Forge connected')}),[run]);
 useEffect(()=>{const timer=setTimeout(health,0);return ()=>clearTimeout(timer)},[health]);
 function history(cursor){
  record(null);run('history',{cursor},data=>record(data));
 }
 function navigate(i){
  go(i);search('');select('All');
  if(i===4||i===5)history();
 }
 function inspect(page,key){
  go(3);setComments([]);show(null);explain('');
  run('review',{page,key,action:'inspect'},data=>show(data.item));
 }
 function decide(action){
  const {page,key,id}=item;
  run('review',{action,page,key,id,reason},data=>{
   show({...item,review:data.item,claimed:action==='execute'});
   say(data.item.status);
  });
 }
 const rows=scan?.rows||[];
 const hits=rows.flatMap(r=>r.mentions.map(m=>({...m,page:r.id,title:r.title,evidence:r.text})));
 const gaps=hits.filter(m=>m.findings?.length||m.review||m.assignee==='Unassigned'||/blocked/i.test(m.status));
 const matches=r=>JSON.stringify(r).toLowerCase().includes(query.toLowerCase());
 const open=()=>dialog.current.showModal();
 return <>
  <header><div><strong>NIRNAY</strong><small>From Decision to Outcome</small></div>
   <button onClick={open}>Contact</button></header>
  <nav>{sections.map((name,i)=><button key={name} disabled={busy} aria-current={tab===i?'page':undefined} onClick={()=>navigate(i)}>{name}</button>)}</nav>
  <div className="bar"><h1>{sections[tab]}</h1><button disabled={busy} onClick={()=>{
    show(null);save(null);record(null);go(0);
    run('syncAtlassianContext',{},d=>{save(d);say(d.partial?'Partial scan · review limits':'Scan complete')});
  }}>Scan workspace</button>
   {config.demo&&<button disabled={busy} onClick={()=>{
    show(null);save(null);record(null);go(0);
    run('syncAtlassianContext',{demo:true},d=>{save(d);say(d.partial?'Partial demo scan':'Demo scan finished')});
  }}>Scan demo project and space</button>}</div>
  <p role="status">{message}</p>
  <strong>{config.writes?'Restricted reviewer · one designated issue only':'Read-only · Jira edits unavailable to you'}</strong>
  {tab===0&&<>
   {!scan&&<article><h2>Welcome to NIRNAY</h2>
    <p>Compare approved Confluence decisions with Jira instructions. Scan your visible work or narrow the search below. Review possible conflicts with the source owner.</p>
    <button disabled={busy} onClick={()=>{navigate(6);diagnose()}}>Check access and safety</button>
    <details><summary>Try a decision and task</summary><p>Use dedicated test records. Write “Implement the database layer using MongoDB as the primary database.” as the first plain paragraph in a Jira task. In Confluence, publish an ADR with “Status: Approved” and “This task must use PostgreSQL.” Include the real Jira key in the page body. Link the page from Jira. Inspect the pair in Approval Centre. A read-only preview needs no reviewer setup.</p></details></article>}
   <details><summary>Choose a Jira project and Confluence space</summary>
    <form onSubmit={e=>{
     e.preventDefault();const scope=Object.fromEntries(new FormData(e.currentTarget));
     scope.project=scope.project.trim().toUpperCase();scope.page=scope.page.trim();
     save(null);show(null);record(null);
     run('syncAtlassianContext',{scope},d=>{save(d);configure(old=>({...old,scope}));say(d.partial?'Partial project scan':'Project scan finished')});
    }} key={JSON.stringify(config.scope)}>
     <label>Jira project key<input required name="project" maxLength={50} defaultValue={config.scope?.project}/></label>
     <label>Page ID from the Confluence space<input required name="page" inputMode="numeric" maxLength={30} defaultValue={config.scope?.page}/></label>
     <p>Use the number after /pages/ in a page URL. This selects its entire visible space. Your last successful selection is saved for this installation.</p>
     <button disabled={busy}>Scan selected sources</button>
    </form></details>
   {scan&&!rows.length&&<p>No decision candidates in this sample. Check access, include ADR or Decision in a page title, or inspect a pair directly.</p>}
   <div className="stats">{[[scan?.pages,'Pages scanned'],[scan?.issues,'Issues scanned'],[scan&&rows.length,'Decision candidates'],[scan&&gaps.length+rows.reduce((sum,r)=>sum+(r.findings?.length||0),0),'Items to review']].map(([v,label])=><article key={label}><b>{v??'—'}</b>{label}</article>)}</div>
   <article><h2>{scan?'Scan summary':'Start with a decision'}</h2>
   <p>{scan?.selected||scan?.demo?'Configured project and space · Up to 75 pages and 120 issues.':'Workspace · Up to 75 pages and 120 issues updated in 90 days.'} {scan?.elapsed!=null&&('Source scan '+scan.elapsed+' ms.')} Mentions are leads for human review. Unseen work may exist.</p>
   {scan?.partial&&<p>Results truncated. Open a specific pair for a direct check.</p>}
   {!!scan?.projects?.length&&<p>Projects in this scan · {scan.projects.join(", ")}</p>}
   <p>Last scan · {scan?.at||config.last?.at||'No scan recorded'}</p>
   <button disabled={busy} onClick={()=>navigate(3)}>Review a page and issue</button></article>
  </>}
  {(tab===1||tab===2)&&<>
    <label>Search evidence<input type="search" value={query} onChange={e=>search(e.target.value)}/></label>
    <label>Filter<select value={filter} onChange={e=>select(e.target.value)}>{['All','Database review','Unassigned','Blocked','No matching issue'].map(v=><option key={v}>{v}</option>)}</select></label>
    {!scan&&<p>Scan the workspace to load evidence.</p>}
    {rows.filter(matches).map(r=>{
      const list=r.mentions.filter(m=>filter==='All'?tab===1||gaps.some(g=>g.page===r.id&&g.key===m.key):filter==='Database review'?m.review:filter==='Unassigned'?m.assignee==='Unassigned':filter==='Blocked'&&(/blocked/i.test(m.status)||m.findings?.some(f=>f.kind==='Blocked dependency')));
      const flags=filter==='All'?r.findings||[]:[];
      if(!list.length&&!flags.length&&(r.mentions.length||!['All','No matching issue'].includes(filter)))return null;
      return <article key={r.id}><small>Confluence {r.id} · Version {r.version??'unknown'}</small><h2>{r.title}</h2><small>{r.state} · Owner {r.owner} · Date {r.date}</small><p>{r.text}</p>
      {flags.map(f=><p key={f.id}><b>{f.severity} · {f.kind}</b> — {f.advice}<br/><small>Rule · Review required · {f.detected}</small></p>)}
      {!r.mentions.length&&!flags.length&&<p>No matching issue in this sample. Confirm the implementation link.</p>}
      {list.map(m=><section key={m.key}><h3>{m.key} · {m.summary}</h3><p>{m.relationship}</p><p>{m.status} · {m.assignee} · {m.project}</p>
       <p>{m.text}</p>{m.findings?.map(f=><p key={f.id}><b>{f.severity} · {f.kind}</b> — {f.advice}<br/><small>{f.detected} · Review required</small></p>)}{m.review&&<strong>Possible PostgreSQL and MongoDB conflict</strong>}
       {!!m.links?.length&&<p>Linked work · {m.links.join(', ')}</p>}
       <p><button disabled={busy} onClick={()=>inspect(r.id,m.key)}>Inspect evidence</button></p></section>)}</article>
    })}
  </>}
  {tab===3&&<>
   <form className="bar" onSubmit={e=>{e.preventDefault();const f=new FormData(e.currentTarget);inspect(f.get('page').trim(),f.get('issue').trim().toUpperCase())}}>
    <label>Confluence page ID<input name="page" required inputMode="numeric"/></label>
    <label>Jira key<input name="issue" required placeholder="ENG-214"/></label>
    <button disabled={busy}>Inspect pair</button>
   </form>
   {item&&<article><small>Page {item.page} · Version {item.version}</small><h2>{item.title}</h2><p>{item.evidence}</p>
    <h3>{item.key} · {item.summary}</h3><p>{item.reason}</p>
    <button onClick={()=>openSource('/wiki/pages/viewpage.action?pageId='+item.page)}>Open Confluence</button>{' '}
    <button onClick={()=>openSource('/browse/'+item.key)}>Open Jira</button>{' '}
    <button disabled={busy} onClick={()=>run('comments',{page:item.page,key:item.key},d=>{setComments(d.comments);if(!d.comments.length)say('No visible comments.')})}>Recent comments</button>
    {comments.map(c=><p key={c.id}>{c.at} · {c.text}</p>)}
    <div className="compare"><section><b>Current description</b><p>{item.before}</p></section>
    {item.after&&<section><b>Proposed description</b><p>{item.after}</p></section>}</div>
    <p>Review the scope and original sources. Verification covers description text and structure only.</p>
    {item.review&&<strong>{item.review.status} · {item.review.reason}</strong>}
    {item.after&&item.reviewable===false&&<p>Review is restricted to the configured demonstration pair and reviewer.</p>}
    {item.after&&config.writes&&item.reviewable===true&&!item.review&&!item.claimed&&<>
     <label>Review reason<textarea maxLength={500} value={reason} onChange={e=>explain(e.target.value)}/></label>
     <button disabled={busy||!reason.trim()} onClick={()=>decide('approve')}>Approve proposal</button>{' '}
     <button disabled={busy||!reason.trim()} onClick={()=>decide('reject')}>Reject</button></>}
    {item.claimed&&<p>Execution claimed. Check the audit trail before taking further action.</p>}
    {item.review?.status==='Approved'&&!item.claimed&&(config.writes&&item.reviewable===true?
      <button disabled={busy} onClick={()=>decide('execute')}>Apply approved description to {item.key}</button>:<p>Jira writes are disabled.</p>)}
   </article>}
  </>}
  {(tab===4||tab===5)&&<>
   <p>Personal history · Source access rechecked on load. <button disabled={busy} onClick={()=>history()}>Refresh</button></p>
   {log?.withheld>0&&<p>Some records could not be authorized.</p>}
   {log&&!log.events.some(e=>tab===5||e.claim)&&<p>No matching records on this page.</p>}
   {log?.events.filter(e=>tab===5||e.claim).map(({review:r,claim,outcome})=><article key={r.id}>
    <h2>{r.key} · Page {r.page} v{r.version}</h2><small>{r.id}</small>
    <p>Reviewer · {r.actor}</p><p>{r.reason}</p>
    {[r,claim,outcome].filter(Boolean).map(e=><p key={e.status}>{e.at} · {e.status}</p>)}
    {claim&&!outcome&&<p>Outcome pending or unknown. Do not repeat the update.</p>}
    {outcome&&<p>Expected hash · {outcome.expected}<br/>Observed hash · {outcome.observed||'Unavailable'}</p>}
    <button disabled={busy} onClick={()=>inspect(r.page,r.key)}>Recheck sources</button></article>)}
   {log?.nextCursor&&<button disabled={busy} onClick={()=>history(log.nextCursor)}>Next records</button>}
  </>}
  {tab===6&&<article><h2>Integration checks</h2>
    <button disabled={busy} onClick={diagnose}>Test Jira and Confluence access</button>
    {access&&<section><p>Jira · {access.jira?'Readable':'Check consent and project access'}<br/>Confluence · {access.confluence?'Readable':'Check installation, consent and space access'}</p>
    <p>Your Atlassian account ID · {access.actor}</p>
    {access.manage?<><h3>Jira administrator · execution controls</h3>
     <p>Only configure a dedicated test pair. Approval and execution require the designated reviewer. Applying an edit replaces one database name in the description. Changes invalidate previous approvals.</p>
     {access.policy&&<p>Currently restricted to {access.policy.key} and page {access.policy.page} · reviewer {access.policy.reviewer}</p>}
     <button disabled={busy} onClick={()=>setPolicy({enabled:false})}>Disable Jira edits for this installation</button>
     <details><summary>Configure one restricted correction</summary>
     <form onSubmit={e=>{e.preventDefault();setPolicy({...Object.fromEntries(new FormData(e.currentTarget)),enabled:true})}}>
      <label>Reviewer Atlassian account ID<input name="reviewer" required maxLength={128}/></label>
      <label>Approved page ID<input name="page" required maxLength={30}/></label>
      <label>Allowed Jira issue key<input name="key" required maxLength={66}/></label>
      <label>Re-enter the issue key to confirm<input name="confirm" required autoComplete="off"/></label>
      <button disabled={busy}>Enable restricted review for this pair</button>
     </form></details></>:<p>Only Jira administrators can change production restrictions. Ask your administrator if the access check fails.</p>}</section>}
    <p>Jira writes · {config.writes?'Restricted to one pair':'Disabled'}</p><p>Resend · {config.email?'Configured':'Unavailable'}</p>
    <p>Analysis · Deterministic rules</p><button disabled={busy} onClick={health}>Check connection</button>
    <h3>Teamwork Graph</h3><p>{config.graph?'Registered query configured':'Query configuration required'}</p>
    {config.graph&&<button disabled={busy} onClick={()=>run('graph',{},data=>setTargets(data.targets))}>Find work I created</button>}
    {targets.map((t,i)=><p key={i}>{t.title||t.summary}</p>)}</article>}
  <footer><button onClick={open}>Contact &amp; Feedback</button></footer><Contact dialog={dialog}/>
 </>;
}
createRoot(document.getElementById('root')).render(<Boundary><App/></Boundary>);
