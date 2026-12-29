import fs from 'node:fs';
import path from 'node:path';
import {pathToFileURL} from 'node:url';
import {createHash} from 'node:crypto';
import {distinct,ensure,id,list,natural,option,text} from '../reference-dashboard/contracts.mjs';
const terminal=['passed','failed','blocked','skipped'];
const sha=x=>createHash('sha256').update(x).digest('hex');
export function contract(x){
  ensure(x.schema_version==='1.0','INVALID_CONTRACT');
  const tasks=list(x.tasks,80).map(t=>({id:id(t.id),title:text(t.title,140),deps:distinct(list(t.deps??[]).map(id)),evidence:id(t.evidence),owner_gate:t.owner_gate===true}));
  distinct(tasks.map(t=>t.id));const all=new Map(tasks.map(t=>[t.id,t]));
  const visiting=new Set(),visited=new Set();
  function cycle(t){if(visited.has(t.id))return;ensure(!visiting.has(t.id),'DEPENDENCY_CYCLE');visiting.add(t.id);for(const d of t.deps){ensure(all.has(d),'UNKNOWN_DEPENDENCY');cycle(all.get(d));}visiting.delete(t.id);visited.add(t.id);}
  for(const t of tasks)cycle(t);
  const gates=distinct(list(x.acceptance).map(id));ensure(gates.length&&gates.every(g=>tasks.some(t=>t.evidence===g)),'UNBOUND_ACCEPTANCE');
  const budget={wall_ms:natural(x.budget?.wall_ms),active_ms:natural(x.budget?.active_ms),closeout_ms:natural(x.budget?.closeout_ms)};
  ensure(budget.wall_ms>budget.closeout_ms&&budget.active_ms>0,'INVALID_BUDGET');
  return {schema_version:'1.0',goal_id:id(x.goal_id),objective:text(x.objective),scope:text(x.scope),owner:id(x.owner),authorization:text(x.authorization),start_ms:x.start_ms==null?null:natural(x.start_ms),budget,tasks,acceptance:gates};
}
function classify(plan,state,now){
  ensure(now>=state.updated_ms,'CLOCK_MOVED_BACK');
  const task=k=>state.tasks[k],running=Object.entries(state.tasks).find(([,x])=>x.phase==='running');
  const allowance={wall_ms:Math.max(0,plan.budget.wall_ms-(now-state.started_ms)),active_ms:Math.max(0,plan.budget.active_ms-state.active_ms-(running?now-running[1].started_ms:0))};
  const enough=allowance.wall_ms>plan.budget.closeout_ms&&allowance.active_ms>0;
  const eligible=plan.tasks.filter(t=>task(t.id).phase==='pending'&&!t.owner_gate&&t.deps.every(x=>task(x).phase==='passed'));
  const evidence=new Set(Object.values(state.tasks).filter(t=>t.phase==='passed').map(t=>t.evidence));
  const complete=plan.acceptance.every(k=>evidence.has(k));
  const awaiting=plan.tasks.some(t=>(t.owner_gate&&task(t.id).phase==='pending'||task(t.id).blocker==='owner')&&t.deps.every(x=>task(x).phase==='passed'));
  return {state:running?'running':complete?'complete':!enough?'budget_stop':eligible.length?'ready':awaiting?'awaiting_owner':'blocked',eligible:!running&&!complete&&enough?eligible.map(t=>t.id):[],remaining:allowance,unmet:plan.acceptance.filter(k=>!evidence.has(k)),active_task:running?.[0]??null};
}
export function change(plan,state,command,args,now){
  const view=classify(plan,state,now);if(command==='status'||command==='next')return view;
  ensure(state.events.length<400,'EVENT_LIMIT');
  const [task,proof,classification]=args;const row=Object.hasOwn(state.tasks,task)?state.tasks[task]:null;
  const def=plan.tasks.find(t=>t.id===task);ensure(row&&def,'UNKNOWN_TASK');
  if(command==='start'){
    ensure(view.eligible.includes(task)&&args.length===1,'TASK_NOT_ELIGIBLE');
    row.phase='running';row.started_ms=now;row.attempts++;
  }else if(command==='record-owner-evidence'){
    ensure(def.owner_gate&&row.phase==='pending'&&!view.active_task&&def.deps.every(x=>state.tasks[x].phase==='passed')&&args.length===2&&proof===def.evidence,'OWNER_EVIDENCE_NOT_RECONCILABLE');
    row.phase='passed';row.evidence=proof;
  }else if(command==='requeue'){
    ensure(row.phase==='failed'&&row.blocker==='remediable'&&args.length===2,'CANNOT_REQUEUE');
    const hypothesis=id(proof);ensure(!row.hypotheses.includes(hypothesis),'UNCHANGED_HYPOTHESIS');
    row.hypotheses.push(hypothesis);row.phase='pending';
  }else if(command==='finish'){
    const phase=option(proof,terminal);ensure(view.active_task===task,'NO_ACTIVE_ATTEMPT');
    state.active_ms+=now-row.started_ms;row.phase=phase;
    if(phase==='passed'){ensure(classification===def.evidence,'WRONG_ACCEPTANCE_POINTER');row.evidence=classification;}
    else{row.evidence=null;row.blocker=option(classification,['remediable','excluded','owner','unknown']);}
    row.started_ms=null;
  }else throw new Error('UNKNOWN_COMMAND');
  state.updated_ms=now;state.events.push({time:new Date(now).toISOString(),task,command,attempt:row.attempts,outcome:row.phase,pointer:proof??null,classification:classification??null});
  return classify(plan,state,now);
}
export function open(file,stateFile,command='status',args=[],now=Date.now()){
  const plan=contract(JSON.parse(fs.readFileSync(file,'utf8')));const digest=sha(JSON.stringify(plan));
  const local=path.resolve(stateFile);fs.mkdirSync(path.dirname(local),{recursive:true});
  const lock=local+'.lock';fs.mkdirSync(lock);
  try{
    const exists=fs.existsSync(local);
    ensure(exists||command==='init','NO_CHECKPOINT');
    ensure(!exists||command!=='init','CHECKPOINT_ALREADY_EXISTS');
    const create=()=>({goal_id:plan.goal_id,contract_sha256:digest,started_ms:plan.start_ms??now,updated_ms:now,active_ms:0,events:[],tasks:Object.fromEntries(plan.tasks.map(t=>[t.id,{phase:'pending',attempts:0,started_ms:null,evidence:null,hypotheses:[]}]))});
    const state=exists?JSON.parse(fs.readFileSync(local,'utf8')):create();ensure(state.contract_sha256===digest,'CONTRACT_CHANGED');
    const result=command==='init'?classify(plan,state,now):change(plan,state,command,args,now);
    if(!['status','next'].includes(command)){const tmp=local+'.tmp';fs.writeFileSync(tmp,JSON.stringify(state,null,2)+'\n',{flag:'wx',mode:0o600});fs.renameSync(tmp,local);}
    return {goal_id:state.goal_id,started_ms:state.started_ms,active_ms:state.active_ms,...result};
  }finally{fs.rmdirSync(lock);}
}
if(process.argv[1]&&pathToFileURL(path.resolve(process.argv[1])).href===import.meta.url){
  const [command,file,state,...args]=process.argv.slice(2);
  try{ensure(command&&file&&state,'Usage: npm run goal -- COMMAND CONTRACT STATE [TASK OUTCOME POINTER]');console.log(JSON.stringify(open(file,state,command,args),null,2));}
  catch(e){console.error(e.message);process.exitCode=1;}
}
