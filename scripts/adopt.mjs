import fs from 'node:fs';
import path from 'node:path';
import {fileURLToPath,pathToFileURL} from 'node:url';
const repo=path.resolve(path.dirname(fileURLToPath(import.meta.url)),'..');
export function adopt(target){
  const out=path.resolve(target);fs.mkdirSync(out,{recursive:true});
  if(fs.readdirSync(out).length)throw new Error('Choose an empty target; merge existing instructions manually.');
  const copy=(src,dest)=>{const to=path.join(out,dest);fs.mkdirSync(path.dirname(to),{recursive:true});fs.copyFileSync(path.join(repo,src),to,fs.constants.COPYFILE_EXCL);};
  const skill='.agents/skills/mission-control';
  copy(`${skill}/SKILL.md`,`${skill}/SKILL.md`);
  for(const name of ['mission-control-v1.1.md','goal-and-loop-v1.0.md'])copy(`specs/${name}`,`${skill}/references/${name}`);
  copy('docs/adapters.md',`${skill}/references/adapters.md`);
  copy('templates/AGENTS.md','AGENTS.md');
  copy('templates/goal.json','goal.json');
  fs.cpSync(path.join(repo,'examples/synthetic'),path.join(out,'project'),{recursive:true,errorOnExist:true,force:false});
  fs.writeFileSync(path.join(out,'.gitignore'),'.mc-local/\n');
  return out;
}
if(process.argv[1]&&pathToFileURL(path.resolve(process.argv[1])).href===import.meta.url){
  const [out,...extra]=process.argv.slice(2);
  if(!out||extra.length){console.error('Usage: npm run adopt -- EMPTY_TARGET');process.exitCode=2;}
  else try{console.log(adopt(out));}catch(e){console.error(e.message);process.exitCode=1;}
}
