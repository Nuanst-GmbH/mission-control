import fs from 'node:fs';
import path from 'node:path';
import os from 'node:os';
import test from 'node:test';
import assert from 'node:assert/strict';
import {contract,open} from '../scripts/goal.mjs';
import {axes} from '../reference-dashboard/contracts.mjs';
function fixture(t){const r=fs.mkdtempSync(path.join(os.tmpdir(),'mc-goal-'));t.after(()=>fs.rmSync(r,{recursive:true,force:true}));const file=path.join(r,'plan.json');fs.copyFileSync('templates/goal.json',file);return {file,state:path.join(r,'state.json')};}
test('resumes cumulative time, continues an independent branch and waits for exact owner evidence',t=>{
  const f=fixture(t);const run=(cmd,args=[],at=1000)=>open(f.file,f.state,cmd,args,at);
  assert.deepEqual(run('init').eligible,['parse','docs']);
  run('start',['parse'],1100);assert.throws(()=>run('finish',['parse','passed','wrong'],1250),/WRONG_ACCEPTANCE_POINTER/);
  run('finish',['parse','failed','remediable'],1350);assert.deepEqual(run('next',[],1400).eligible,['docs']);
  run('start',['docs'],1500);run('finish',['docs','passed','docs-review'],1700);
  run('requeue',['parse','explicit-header'],1750);run('start',['parse'],1800);run('finish',['parse','failed','remediable'],1900);
  assert.throws(()=>run('requeue',['parse','explicit-header'],2000),/UNCHANGED_HYPOTHESIS/);
  run('requeue',['parse','escaped-delimiter'],2100);run('start',['parse'],2200);run('finish',['parse','passed','sample-test'],2300);
  const v=run('status',[],2400);assert.equal(v.active_ms,650);assert.equal(v.started_ms,1000);assert.equal(v.remaining.wall_ms,3598600);
  assert.equal(v.state,'awaiting_owner');assert.deepEqual(v.unmet,['owner-approval']);
  assert.throws(()=>run('start',['approval'],2500),/TASK_NOT_ELIGIBLE/);
  assert.equal(run('record-owner-evidence',['approval','owner-approval'],2600).state,'complete');
});
test('budget stops selection and reinitialization does not renew state',t=>{
  const f=fixture(t);open(f.file,f.state,'init',[],1000);
  assert.throws(()=>open(f.file,f.state,'init',[],1100),/CHECKPOINT_ALREADY_EXISTS/);
  assert.equal(open(f.file,f.state,'next',[],3400000).state,'budget_stop');
  assert.throws(()=>open(f.file,f.state,'start',['parse'],3400000),/TASK_NOT_ELIGIBLE/);
});
test('refuses circular work and changes to a frozen contract',t=>{
  const f=fixture(t);open(f.file,f.state,'init',[],1000);const v=JSON.parse(fs.readFileSync(f.file));v.tasks[0].deps=['approval'];assert.throws(()=>contract(v),/DEPENDENCY_CYCLE/);
  v.tasks[0].deps=[];v.objective='A changed objective.';fs.writeFileSync(f.file,JSON.stringify(v));assert.throws(()=>open(f.file,f.state,'next',[],1100),/CONTRACT_CHANGED/);
});
test('checked-in schema execution and delivery vocabularies match runtime validation',()=>{
  const r=JSON.parse(fs.readFileSync('schemas/receipt.schema.json'));assert.deepEqual(r.properties.execution_status.enum,axes.execution);assert.deepEqual(r.properties.delivery_status.enum,axes.delivery);
});