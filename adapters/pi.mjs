import fs from 'node:fs';
import path from 'node:path';
import {fileURLToPath,pathToFileURL} from 'node:url';
import {ensure,id,receipt} from '../reference-dashboard/contracts.mjs';
import {checkedRoot,json} from '../reference-dashboard/files.mjs';
const phases={planned:'queued',ready:'queued',dispatched:'running','result-received':'running',validating:'running',accepted:'completed',committed:'completed',rejected:'failed',blocked:'blocked',stopped:'cancelled',uncertain:'uncertain'};
export function mapPi(input,project){
  ensure(Object.hasOwn(phases,input.phase),'UNKNOWN_PI_PHASE');
  // A Pi terminal state is observational, not a verification or release decision.
  const value={schema_version:'1.0',project_id:project,run_id:input.run_id,attempt:input.attempt,source_id:input.source_id,producer:'pi',task_id:input.task_id,goal_id:input.goal_id,observed_at:input.observed_at,level:input.fixture===true?'fixture':'reported',execution_status:phases[input.phase],verification_status:'unknown',delivery_status:'unknown',summary:input.summary,evidence:input.evidence??[],usage:input.usage??null};
  receipt(value,project);return value;
}
export function append(inputFile,receiptDir,project){
  id(project);const f=path.resolve(inputFile),root=checkedRoot(path.resolve(receiptDir));
  const value=mapPi(json(checkedRoot(path.dirname(f)),path.basename(f)),project);const key=`pi-${value.run_id}-${value.attempt}`;
  const dest=path.join(root,`${key}.json`),tmp=path.join(root,`${key}.tmp`);
  ensure(path.basename(dest).length<=90,'RECEIPT_NAME_LIMIT');
  try{fs.writeFileSync(tmp,JSON.stringify(value,null,2)+'\n',{flag:'wx',mode:0o600});}
  catch(e){throw e;}
  try{fs.linkSync(tmp,dest);}finally{fs.unlinkSync(tmp);}
  return dest;
}
if(process.argv[1]&&pathToFileURL(path.resolve(process.argv[1])).href===import.meta.url){
  const [input,dir,project,...extra]=process.argv.slice(2);
  try{ensure(input&&dir&&project&&!extra.length,'Usage: node adapters/pi.mjs INPUT_JSON RECEIPT_DIR PROJECT_ID');console.log(path.basename(append(input,dir,project)));}
  catch(e){console.error(e.code??e.message);process.exitCode=1;}
}
