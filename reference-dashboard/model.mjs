import path from 'node:path';
import {distinct,ensure,entity,id,list,natural,option,receipt,record,sameCandidate,text} from './contracts.mjs';
import {checkedRoot,json,names,read} from './files.mjs';
const key=(r)=>JSON.stringify([r.project_id,r.source_id,r.occurrence?[r.occurrence.schedule_id,r.occurrence.batch_id,r.occurrence.scheduled_at]:r.run_id,r.attempt]);
function compact(listed){
  const unique=new Map();
  for(const r of listed){
    const k=key(r),prev=unique.get(k);
    // Republished occurrences may use a new export run ID; don't count them twice.
    const compare=x=>JSON.stringify({...x,run_id:x.occurrence?null:x.run_id,observed_at:null});
    ensure(!prev||compare(prev)===compare(r),'CONFLICTING_RECEIPT');
    if(!prev||r.observed_at>prev.observed_at)unique.set(k,r);
  }
  return [...unique.values()].sort((a,b)=>b.observed_at.localeCompare(a.observed_at));
}
function releaseVerdict(spec,receipts,available){
  if(spec.declared_verdict==='no_go')return {status:'no_go',reason:'Explicit NO-GO recorded.',gates:[]};
  if(spec.level!=='verified'||spec.declared_verdict!=='go'||!spec.candidate||!spec.required_gates.length)return {status:'unverified',reason:'No independently verified GO record for this candidate.',gates:[]};
  const exact=receipts.filter(r=>r.level==='verified'&&sameCandidate(r.candidate,spec.candidate)&&r.task_id===spec.entity_id);
  const gates=spec.required_gates.map(k=>{
    const rows=exact.flatMap(r=>r.gates.filter(g=>g.id===k&&available.has(g.evidence)).map(g=>({g,r}))); // A newer pass never erases a failure.
    return {id:k,status:rows.some(x=>x.g.result==='fail'&&x.r.verification_status==='verified_fail')?'fail':rows.some(x=>x.g.result==='pass'&&x.r.verification_status==='verified_pass'&&x.r.execution_status==='completed')?'pass':'missing'};
  });
  return {status:gates.every(g=>g.status==='pass')?'go':'no_go',reason:'Exact repository, revision, version and environment gates; explicit failures are retained.',gates};
}
export function makeObserver(configFile,clock=()=>Date.now()){
  const root=checkedRoot(path.dirname(path.resolve(configFile)));const config=json(root,path.basename(configFile));
  ensure(config.schema_version==='1.0'&&record(config.project),'INVALID_CONFIG');
  const project={id:id(config.project.id),title:text(config.project.title,140),profile:option(config.project.profile,['synthetic','local'])};
  const stale=natural(config.stale_after_ms??90000);ensure(stale>=1000,'INVALID_STALE_LIMIT');
  const evidence=new Map();
  for(const item of list(config.evidence??[])){
    const k=id(item.id);ensure(!evidence.has(k)&&item.shareable===true&&typeof item.file==='string'&&/\.md$/i.test(item.file),'UNSAFE_EVIDENCE_REGISTRY');
    evidence.set(k,{id:k,label:text(item.label,140),file:item.file});
  }
  const entityFile=config.entities??'project.json',receiptDir=config.receipts??'receipts';let last=null;
  function evidenceDoc(k){
    const item=evidence.get(k);if(!item)return null;
    try{return {id:item.id,label:item.label,body:read(root,item.file)};}catch{return null;}
  }
  return {evidenceDoc, snapshot(){
    const now=new Date(clock()).toISOString();
    try{
      const spec=json(root,entityFile);ensure(spec.schema_version==='1.0'&&spec.project_id===project.id,'PROJECT_SCOPE_MISMATCH');
      const entities=list(spec.entities,80).map(x=>entity(x,project.id));distinct(entities.map(x=>x.entity_id));
      const r=compact(names(root,receiptDir).map(n=>receipt(json(root,`${receiptDir}/${n}`),project.id)));
      if(project.profile==='synthetic')ensure(entities.every(x=>x.level==='fixture')&&r.every(x=>x.level==='fixture'),'FIXTURE_BOUNDARY');
      const docs=[...evidence.values()].map(({id,label})=>({id,label,available:!!evidenceDoc(id)}));
      const available=new Set(docs.filter(x=>x.available).map(x=>x.id));
      const observed=[...entities,...r].map(e=>e.observed_at).sort().at(-1);
      const age=observed?Date.parse(now)-Date.parse(observed):null;
      const releases=new Map(entities.filter(x=>x.entity_type==='release').map(x=>[x.entity_id,{spec:x,verdict:releaseVerdict(x,r,available)}]));
      const shaped=entities.map(x=>{
        const rel=releases.get(x.release_id);
        const ready=x.entity_type==='requirement'&&x.release_readiness==='ready'&&x.level==='verified'&&x.axes.scope==='approved'&&x.axes.verification==='verified_pass'&&x.evidence.some(k=>available.has(k))&&rel?.verdict.status==='go'&&sameCandidate(x.candidate,rel.spec.candidate);
        return {...x,requirement_stage:ready?'release_ready':x.requirement_stage,release:releases.get(x.entity_id)?.verdict??null};
      });
      last={schema_version:'1.0',project,health:{status:age===null||age>stale||age< -5000?'stale':'ok',checked_at:now,last_good_at:now,observed_at:observed??null,reason:age===null?'NO_OBSERVATIONS':age>stale?'OBSERVATION_AGE':age< -5000?'FUTURE_OBSERVATION':null},entities:shaped,receipts:r,evidence:docs};
      return last;
    }catch(error){
      const code=error.code==='ENOENT'?'MISSING_SOURCE':/^[A-Z_]{4,45}$/.test(error.message)?error.message:'INVALID_SOURCE';
      return {...(last??{schema_version:'1.0',project,entities:[],receipts:[],evidence:[]}),health:{status:last?'last_good':'unavailable',checked_at:now,last_good_at:last?.health.last_good_at??null,observed_at:last?.health.observed_at??null,reason:code}};
    }
  }};
}