import {test} from 'node:test';
import assert from 'node:assert/strict';
import {candidates} from '../forge-app/src/evidence.mjs';
test('Forge candidate matches exact keys and ADF evidence',()=>{
  const pages=[{id:'1',title:'ADR-042',body:{storage:{value:'<p>PostgreSQL required for ENG-214</p>'}}}];
  const issues=['ENG-21','ENG-214'].map(key=>({key,fields:{summary:'Database',description:{content:[{text:'Provision MongoDB'}]}}}));
  const [row]=candidates(pages,issues);
  assert.deepEqual(row.mentions.map(i=>i.key),['ENG-214']);
  assert.equal(row.mentions[0].review,true);
  assert.equal(row.text,'PostgreSQL required for ENG-214');
});
test('No inferred issue when the page lacks a key',()=>{
  assert.deepEqual(candidates([{id:'1',title:'Decision'}],[{key:'ENG-2'}])[0].mentions,[]);
});
