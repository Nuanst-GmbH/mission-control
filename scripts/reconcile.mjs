import path from 'node:path';
import {pathToFileURL} from 'node:url';
import {revision,ensure,id} from '../reference-dashboard/contracts.mjs';

export function verify(p,s){
  ensure(p?.schema_version==='1.0','INVALID_PROJECTION');
  const gaps=[];
  if(p.project.id!==s.project)gaps.push('PROJECT_MISMATCH');
  if(p.health.status!=='ok')gaps.push(`SOURCE_${p.health.status.toUpperCase()}`);
  const selected=p.entities.find(x=>x.entity_id===s.entity);
  if(!selected)gaps.push('ENTITY_MISSING');
  else{
    const value=s.axis==='release'?selected.release?.status:selected.axes[s.axis];
    if(value!==s.expected)gaps.push('STATUS_MISMATCH');
    if(s.commit&&selected.candidate?.commit!==s.commit)gaps.push('REVISION_MISMATCH');
    if(s.evidence&&(!selected.evidence.includes(s.evidence)||!p.evidence.some(x=>x.id===s.evidence&&x.available)))gaps.push('EVIDENCE_MISSING');
  }
  return {status:gaps.length?'fail':'pass',project:s.project,entity:s.entity,last_good_at:p.health.last_good_at,gaps};
}
if(process.argv[1]&&pathToFileURL(path.resolve(process.argv[1])).href===import.meta.url){
  const [addr,project,entity,axis,expected,commit,evidence,...more]=process.argv.slice(2);
  try{
    const u=new URL(addr);ensure(u.protocol==='http:'&&u.hostname==='127.0.0.1'&&u.port&&u.pathname==='/'&&!u.username&&!u.password&&!u.search&&!u.hash,'EXPECTED_LOOPBACK_BASE');
    id(project);id(entity);ensure(['scope','execution','verification','delivery','release'].includes(axis)&&expected&&more.length===0,'EXPECTED_AXIS_AND_STATE');
    if(commit&&commit!=='-')ensure(revision.test(commit),'INVALID_COMMIT');if(evidence)id(evidence);
    const r=await fetch(new URL('/api/state',u),{signal:AbortSignal.timeout(6000),redirect:'error'});ensure(r.ok,'SOURCE_HTTP_ERROR');const body=await r.text();ensure(body.length<=1048576,'SOURCE_READ_LIMIT');
    const result=verify(JSON.parse(body),{project,entity,axis,expected,commit:commit==='-'?null:commit,evidence});console.log(JSON.stringify(result));if(result.status!=='pass')process.exitCode=1;
  }catch(e){console.log(JSON.stringify({status:'unavailable',reason:e.message}));process.exitCode=1;}
}
