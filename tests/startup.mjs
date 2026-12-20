import {test} from 'node:test';
import assert from 'node:assert/strict';
import {spawn} from 'node:child_process';
import {once} from 'node:events';
import {setTimeout as delay} from 'node:timers/promises';
import {existsSync} from 'node:fs';

test('production preview returns the page and a fixture workspace', async () => {
  const port = 39187;
  const base = 'http://127.0.0.1:' + port;
  assert.ok(!existsSync('.env.local') && !existsSync('.env.production') && !existsSync('.env'));
  const child = spawn(process.execPath, ['node_modules/next/dist/bin/next','start','-H','127.0.0.1','-p',String(port)], {stdio:'inherit', env:{...process.env,NIRNAY_FIXTURE_RUN:crypto.randomUUID(),ATLASSIAN_API_TOKEN:'',RESEND_API_KEY:'',GEMINI_API_KEY:''}});
  try {
    let ready = false;
    for(let i=0;i<60;i++){
      assert.equal(child.exitCode,null);
      try {
        const response = await fetch(base,{signal:AbortSignal.timeout(5000)});
        assert.equal(response.status,200);
        const html = await response.text();
        assert.match(html,/NIRNAY/);
        assert.doesNotMatch(html,/NEXT_HTTP_ERROR_FALLBACK|NEXT_REDIRECT|Could not open the workspace/i);
        ready = true;
        break;
      } catch(error) {
        if(error.cause?.code !== 'ECONNREFUSED') throw error;
        await delay(500);
      }
    }
    assert.ok(ready);
    const api = await fetch(base+'/api/workspace',{signal:AbortSignal.timeout(5000)});
    assert.equal(api.status,200);
    const {workspace} = await api.json();
    assert.equal(workspace.mode,'fixture');
    assert.ok(workspace.decisions.some(d=>d.code==='ADR-042'));
    assert.ok(workspace.issues.some(i=>i.key==='ENG-214'));
    if (process.env.CHECK_BROWSER) {
      const {createRequire} = await import('node:module');
      const {chromium} = createRequire(import.meta.url)('playwright');
      const browser = await chromium.launch({executablePath:process.env.CHROME_PATH});
      try {
        const page = await browser.newPage();
        const errors = [];
        page.on('pageerror', e => errors.push(e.message));
        page.on('response', r => {if(r.status() >= 400) errors.push(r.status() + ' ' + r.url())});
        page.setDefaultTimeout(8000);
        await page.goto(base, {waitUntil:'networkidle'});
        await page.getByText('Decision Explorer',{exact:true}).first().click();
        await page.getByText('Contact & Feedback',{exact:true}).last().click();
        await page.getByRole('dialog').waitFor();
        await page.keyboard.press('Escape');
        await page.getByRole('dialog').waitFor({state:'hidden'});
        await page.setViewportSize({width:390,height:844});
        await page.getByText('Contact & Feedback',{exact:true}).last().click();
        await page.getByRole('dialog').waitFor();
        assert.deepEqual(errors,[]);
        console.log('Chromium desktop, mobile and Escape passed');
      } finally {await browser.close()}
    }
    const proposal = workspace.proposals.find(p=>p.targetIssueKey==='ENG-214' && p.decisionCode==='ADR-042');
    const post = (action, body={}) => fetch(base+'/api/proposals/'+proposal.id+'/'+action,{
      method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify(body),signal:AbortSignal.timeout(6000)
    });
    assert.equal((await post('execute')).status,403);
    assert.equal((await post('decision',{decision:'APPROVE',actorName:'Test reviewer',actorRole:'Fixture reviewer',reason:'ADR-042 alignment'})).status,200);
    assert.equal((await post('execute')).status,200);
    assert.equal((await post('execute')).status,409);
    const latest = (await (await fetch(base+'/api/workspace')).json()).workspace;
    assert.equal(latest.verifications[0].status,'verified');
    assert.equal(latest.issues.find(i=>i.key==='ENG-214').description,proposal.proposedValue);
    assert.ok(latest.auditTrail.length>workspace.auditTrail.length);
  } finally {
    if(child.exitCode===null){
      const exit = once(child,'exit');
      child.kill();
      await exit;
    }
  }
});


