import fs from 'node:fs';
import path from 'node:path';
import {execFileSync} from 'node:child_process';
const git=(...args)=>execFileSync('git',args,{maxBuffer:12*1024*1024});
const publication=process.argv.includes('--publication');
const patterns=[/https?:\/\/(?:drive|docs)\.google\.com\//i,/[A-Z]:[\\/](?:Users[\\/][^\s]+|\.shortcut-targets-by-id)/i,/\.shortcut-targets-by-id[\\/][A-Za-z0-9_-]{10,}/, /-----BEGIN (?:OPENSSH|RSA|EC|DSA) PRIVATE KEY-----/, /\bgh[pousr]_[A-Za-z0-9]{28,}\b/, /\bAKIA[A-Z0-9]{16}\b/,/\bgithub_pat_[A-Za-z0-9_]{24,}\b/];
let count=0;
function inspect(name,buf){
  if(buf.length>1024*1024||buf.includes(0))throw Error(`Unexpected binary/oversized content: ${name}`);
  if(patterns.some(r=>r.test(buf.toString('utf8'))))throw Error(`Private-content pattern in ${name}`);
  count++;
}
for(const name of git('ls-files','-z').toString('utf8').split('\0').filter(Boolean)){
  const st=fs.lstatSync(name);if(!st.isFile()||st.isSymbolicLink()||st.size>1024*1024)throw Error(`Unsupported working file: ${name}`);inspect(name,fs.readFileSync(name));
  inspect(`index:${name}`,git('show',`:${name}`));
}
let seen=0;
for(const line of git('rev-list','--objects','--all','HEAD').toString('utf8').trim().split('\n')){
  if(++seen>2000)throw Error('History audit bound exceeded');
  const [obj,...file]=line.split(' ');if(!/^[a-f0-9]{40,64}$/.test(obj))throw Error('Unexpected Git object identity');
  const kind=git('cat-file','-t',obj).toString().trim();if(!['blob','commit','tag'].includes(kind))continue;
  if(Number(git('cat-file','-s',obj))>1024*1024)throw Error('Oversized reachable object');
  inspect(`history:${file.join(' ')||kind}`,git('cat-file',kind,obj));
}
function walk(dir){for(const x of fs.readdirSync(dir,{withFileTypes:true})){const f=path.join(dir,x.name);if(x.isDirectory())walk(f);else if(x.isFile())inspect(f,fs.readFileSync(f));else throw Error(`Unsafe artifact: ${f}`);}}
walk('dist');
if(publication){
  if(!fs.existsSync('LICENSE')||!fs.existsSync('docs/RELEASE-AUTHORIZATION.json'))throw Error('Publication blocked: approved outbound license and owner authorization not recorded');
  const a=JSON.parse(fs.readFileSync('docs/RELEASE-AUTHORIZATION.json','utf8'));
  if(a.status!=='approved'||!a.license||!a.rights_confirmed||!a.maintainer||!a.owner_authorization_reference)throw Error('Publication blocked: release authority is incomplete');
  if(git('status','--porcelain').length)throw Error('Publication requires clean exact revision');
  const rev=git('rev-parse','HEAD').toString('utf8').trim();if(fs.readFileSync('dist/revision.txt','utf8').trim()!==rev)throw Error('Build revision mismatch');
}
console.log(`Audited ${count} index, working, reachable and built text objects; manual review and rights gate still apply.`);
