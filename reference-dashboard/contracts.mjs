export const identifier=/^[A-Za-z0-9][A-Za-z0-9_-]{0,80}$/;
export const revision=/^(?:[a-f0-9]{40}|[a-f0-9]{64})$/;
export const axes={scope:['proposed','approved','rejected','superseded','unknown'],execution:['queued','running','blocked','failed','completed','cancelled','uncertain','unknown'],verification:['not_tested','reported','verified_pass','verified_fail','partial','unknown'],delivery:['not_started','local_change','committed','integrated','pr_open','merged','deployed','published','unknown']};
export const types=['overview','milestone','requirement','delivery','test','risk','decision','task','release','schedule'];
export const levels=['fixture','reported','verified'];
export function ensure(ok,code){if(!ok)throw new Error(code);}
export function record(o){return o!==null&&typeof o==='object'&&!Array.isArray(o);}
export function id(x){ensure(typeof x==='string'&&identifier.test(x),'INVALID_ID');return x;}
export function list(v,limit=96){ensure(Array.isArray(v)&&v.length<=limit,'INVALID_LIST');return v;}
export function text(v,limit=320){ensure(typeof v==='string'&&v.trim().length>0&&v.length<=limit&&!/[\x00-\x1f\x7f]/.test(v),'INVALID_TEXT');return v;}
export function option(v,choices){ensure(choices.includes(v),'INVALID_ENUM');return v;}
export function utc(x){ensure(typeof x==='string'&&/^\d{4}-\d\d-\d\dT.*Z$/.test(x)&&Number.isFinite(Date.parse(x)),'INVALID_TIME');return new Date(x).toISOString();}
export const optional=(v,fn)=>v==null?null:fn(v);
export function natural(n){ensure(Number.isSafeInteger(n)&&n>=0,'INVALID_NUMBER');return n;}
export function candidate(x){ensure(record(x)&&revision.test(x.commit??''),'INVALID_CANDIDATE');return {repository:id(x.repository),commit:x.commit,environment:id(x.environment),version:text(x.version,64)};}
export const sameCandidate=(a,b)=>a&&b&&a.repository===b.repository&&a.commit===b.commit&&a.environment===b.environment&&a.version===b.version;
export function distinct(items){ensure(new Set(items).size===items.length,'DUPLICATE_ID');return items;}
const tokens=['input','cached_input','cache_write','output','reasoning'];
export function usage(u){
  ensure(record(u),'INVALID_USAGE');
  return {unit:option(u.unit,['tokens']),cutoff:utc(u.cutoff),partitions:Object.fromEntries(tokens.map(k=>[k,optional(u.partitions?.[k],natural)])),observed_submissions:optional(u.observed_submissions,natural)};
}
export function entity(x,project){
  ensure(record(x)&&x.schema_version==='1.0'&&x.project_id===project,'ENTITY_SCOPE_MISMATCH');
  const type=option(x.entity_type,types);
  return {entity_id:id(x.entity_id),entity_type:type,title:text(x.title,140),summary:optional(x.summary,text),source_id:id(x.source_id),observed_at:utc(x.observed_at),evidence_at:optional(x.evidence_at,utc),level:option(x.level,levels),evidence:distinct(list(x.evidence??[]).map(id)),candidate:optional(x.candidate,candidate),axes:Object.fromEntries(Object.entries(axes).map(([k,allowed])=>[k,option(x.axes?.[k]??'unknown',allowed)])),required_gates:type==='release'?distinct(list(x.required_gates??[],20).map(id)):[],declared_verdict:type==='release'?option(x.declared_verdict??'unknown',['go','no_go','unknown']):null,requirement_stage:type==='requirement'?option(x.requirement_stage??'unstarted',['unstarted','linked','verified_slice','integrated_slice']):null,release_id:type==='requirement'?optional(x.release_id,id):null,release_readiness:type==='requirement'?option(x.release_readiness??'not_recorded',['not_recorded','ready']):null};
}
export function receipt(x,project){
  ensure(record(x)&&x.schema_version==='1.0'&&x.project_id===project,'RECEIPT_SCOPE_MISMATCH');
  const r={project_id:project,run_id:id(x.run_id),attempt:natural(x.attempt),source_id:id(x.source_id),producer:id(x.producer),task_id:optional(x.task_id,id),goal_id:optional(x.goal_id,id),observed_at:utc(x.observed_at),evidence_at:optional(x.evidence_at,utc),started_at:optional(x.started_at,utc),ended_at:optional(x.ended_at,utc),level:option(x.level,levels),execution_status:option(x.execution_status,axes.execution),verification_status:option(x.verification_status??'unknown',axes.verification),delivery_status:option(x.delivery_status??'unknown',axes.delivery),summary:optional(x.summary,text),candidate:optional(x.candidate,candidate),status:optional(x.status,s=>option(s,['no_change','changed','missed'])),occurrence:optional(x.occurrence,o=>({schedule_id:id(o.schedule_id),batch_id:id(o.batch_id),scheduled_at:utc(o.scheduled_at)})),gates:list(x.gates??[],20).map(g=>({id:id(g.id),result:option(g.result,['pass','fail']),evidence:id(g.evidence)})),evidence:distinct(list(x.evidence??[]).map(id)),usage:optional(x.usage,usage)};
  distinct(r.gates.map(g=>g.id));ensure(!r.started_at||!r.ended_at||r.ended_at>=r.started_at,'INVALID_RUN_INTERVAL');return r;
}