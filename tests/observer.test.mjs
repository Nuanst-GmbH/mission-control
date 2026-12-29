import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import http from 'node:http';
import test from 'node:test';
import {makeObserver} from '../reference-dashboard/model.mjs';
import {read} from '../reference-dashboard/files.mjs';
import {listen} from '../reference-dashboard/server.mjs';
import {markdown} from '../reference-dashboard/markdown.mjs';
import {verify} from '../scripts/reconcile.mjs';
import {append,mapPi} from '../adapters/pi.mjs';
const d='2026-01-01T10:00:00.000Z';const t=Date.parse(d);
const j=(p)=>JSON.parse(fs.readFileSync(p,'utf8'));const write=(p,x)=>fs.writeFileSync(p,JSON.stringify(x));
function fixture(test){const r=fs.realpathSync.native(fs.mkdtempSync(path.join(os.tmpdir(),'mc-observer-')));test.after(()=>fs.rmSync(r,{recursive:true,force:true}));fs.cpSync('examples/synthetic',r,{recursive:true});return {r,c:path.join(r,'mission-control.json'),p:path.join(r,'project.json'),run:path.join(r,'receipts/run-1.json'),new(name){return path.join(r,'receipts',name+'.json');}};}

test('adds a Pi receipt to the existing observer without a restart; reported completion is not approval',tst=>{
  const f=fixture(tst),o=makeObserver(f.c,()=>t);const before=o.snapshot();
  assert.equal(before.receipts.length,2);assert.equal(before.health.status,'ok');
  const input=path.join(f.r,'pi-export.json');append(input,path.join(f.r,'receipts'),'orchard-demo');
  const after=o.snapshot();assert.equal(after.receipts.length,3);assert.equal(after.receipts.find(x=>x.producer==='pi').execution_status,'blocked');
  assert.equal(after.entities.find(x=>x.entity_id==='REL-001').release.status,'no_go');
  assert.throws(()=>append(input,path.join(f.r,'receipts'),'orchard-demo'),{code:'EEXIST'});
  assert.equal(mapPi({...j(input),phase:'committed',fixture:false},'orchard-demo').delivery_status,'unknown');
});
test('retains the last good snapshot on corrupt data and reports recovery and observation age',tst=>{
  const f=fixture(tst);let time=t;const o=makeObserver(f.c,()=>time);
  assert.equal(o.snapshot().health.status,'ok');fs.writeFileSync(f.run,'{');
  const old=o.snapshot();assert.equal(old.health.status,'last_good');assert.equal(old.receipts.length,2);
  fs.unlinkSync(f.run);assert.equal(o.snapshot().receipts.length,1);
  time+=120000;assert.equal(o.snapshot().health.status,'stale');
});
test('rejects cross-project input and fixture promotion',tst=>{
  const f=fixture(tst),data=j(f.run);write(f.run,{...data,project_id:'other'});
  assert.equal(makeObserver(f.c,()=>t).snapshot().health.reason,'RECEIPT_SCOPE_MISMATCH');
  write(f.run,{...data,level:'verified'});
  assert.equal(makeObserver(f.c,()=>t).snapshot().health.reason,'FIXTURE_BOUNDARY');
});
test('deduplicates equivalent scheduled occurrences and preserves the last good view on conflict',tst=>{
  const f=fixture(tst),scheduled=j(f.new('run-2'));const o=makeObserver(f.c,()=>t);
  write(f.new('republished'),{...scheduled,run_id:'RUN-OTHER'});assert.equal(o.snapshot().receipts.length,2);
  write(f.new('republished'),{...scheduled,run_id:'RUN-OTHER',status:'changed'});assert.equal(o.snapshot().health.reason,'CONFLICTING_RECEIPT');
  assert.equal(o.snapshot().health.status,'last_good');
});
test('requires exact candidate and independent release evidence; explicit fail remains binding',tst=>{
  const f=fixture(tst),p=j(f.p),c=j(f.c);c.project.profile='local';write(f.c,c);
  const rel=p.entities.find(x=>x.entity_id==='REL-001');rel.declared_verdict='go';rel.level='verified';
  const req=p.entities.find(x=>x.entity_id==='REQ-001');Object.assign(req,{level:'verified',release_id:'REL-001',candidate:rel.candidate,release_readiness:'ready',axes:{scope:'approved',verification:'verified_pass'}});write(f.p,p);
  const r={...j(f.run),run_id:'GATE-RUN',task_id:'REL-001',level:'verified',verification_status:'verified_pass',candidate:rel.candidate,gates:[{id:'smoke',result:'pass',evidence:'demo-note'},{id:'approval',result:'pass',evidence:'demo-note'}]};
  const obs=makeObserver(f.c,()=>t);const release=()=>obs.snapshot().entities.find(x=>x.entity_id==='REL-001').release.status;
  write(f.new('gate'),{...r,candidate:{...r.candidate,environment:'production'}});assert.equal(release(),'no_go');
  write(f.new('gate'),r);assert.equal(release(),'go');assert.equal(obs.snapshot().entities.find(x=>x.entity_id==='REQ-001').requirement_stage,'release_ready');
  assert.equal(verify(obs.snapshot(),{project:'orchard-demo',entity:'REL-001',axis:'release',expected:'go',commit:rel.candidate.commit,evidence:'demo-note'}).status,'pass');
  assert.deepEqual(verify(obs.snapshot(),{project:'orchard-demo',entity:'REL-001',axis:'release',expected:'go',commit:'b'.repeat(40)}).gaps,['REVISION_MISMATCH']);
  write(f.new('negative'),{...r,run_id:'GATE-FAIL',verification_status:'verified_fail',gates:[{id:'approval',result:'fail',evidence:'demo-note'}]});assert.equal(release(),'no_go');
});
test('refuses noncanonical evidence paths and oversized files',tst=>{
  const f=fixture(tst);assert.throws(()=>read(f.r,'../other.md'),/UNSAFE_PATH/);
  const p=path.join(f.r,'limit.md');fs.writeFileSync(p,'a'.repeat(131073));assert.throws(()=>read(f.r,'limit.md'),/READ_LIMIT/);
  const fake=path.join(f.r,'alias');fs.symlinkSync(path.join(f.r,'evidence'),fake,process.platform==='win32'?'junction':'dir');
  assert.throws(()=>read(f.r,'alias/note.md'),/UNSAFE_PATH/);
});
test('opens only approved Markdown and escapes embedded HTML',async tst=>{
  const f=fixture(tst);fs.appendFileSync(path.join(f.r,'evidence/note.md'),'\n<script>plain source only</script>\n');
  const {app,url}=await listen(f.c,0,()=>t);tst.after(()=>{app.closeAllConnections();app.close();});
  const r=await fetch(url+'evidence/demo-note');assert.equal(r.status,200);assert.match(r.headers.get('content-security-policy'),/default-src 'none'/);assert.match(await r.text(),/&lt;script&gt;/);
  const raw=await fetch(url+'evidence/demo-note/raw');assert.match(raw.headers.get('content-type'),/^text\/plain/);
  assert.equal((await fetch(url+'evidence/not-listed')).status,404);
  assert.equal((await fetch(url+'api/state',{method:'POST'})).status,405);
  assert.equal((await fetch(url+'api/state',{headers:{Origin:'https://example.invalid'}})).status,403);
  const unexpected=await new Promise((ok,no)=>http.get(url+'api/state',{headers:{Host:'example.invalid'}},res=>{res.resume();ok(res.statusCode);}).on('error',no));assert.equal(unexpected,403);
  assert.equal((await fetch(url+'evidence/unlisted?path=note.md')).status,400);
  assert.equal(markdown('[Click](javascript:alert())').includes('href='),false);
});