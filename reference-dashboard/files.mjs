import fs from 'node:fs';
import path from 'node:path';
import {ensure} from './contracts.mjs';
const part=/^[a-z0-9][a-z0-9_.-]{0,95}$/i;
const equal=(a,b)=>a.dev===b.dev&&a.ino===b.ino&&a.size===b.size&&a.mtimeMs===b.mtimeMs&&a.ctimeMs===b.ctimeMs;
export const limits={file:131072, output:1048576, list:128};
export function checkedRoot(p){
  const root=path.resolve(p);const st=fs.lstatSync(root);
  ensure(st.isDirectory()&&!st.isSymbolicLink()&&fs.realpathSync.native(root)===root,'UNSAFE_ROOT');return root;
}
function inside(root,relative,dir=false){
  ensure(typeof relative==='string','UNSAFE_PATH');const parts=relative.split('/');
  ensure(parts.length<=6&&parts.every(x=>part.test(x)),'UNSAFE_PATH');
  const dev=fs.lstatSync(root).dev;let full=root,st;
  for(const [i,x] of parts.entries()){
    full=path.join(full,x);st=fs.lstatSync(full);
    ensure(st.dev===dev&&!st.isSymbolicLink()&&fs.realpathSync.native(full)===full,'UNSAFE_PATH');
    ensure(i<parts.length-1||dir?st.isDirectory():st.isFile()&&st.nlink===1,'UNSAFE_PATH');
  }
  return {full,st};
}
export function read(root,relative){
  checkedRoot(root);const a=inside(root,relative);ensure(a.st.size<=limits.file,'READ_LIMIT');
  const fd=fs.openSync(a.full,fs.constants.O_RDONLY);
  try{
    const st=fs.fstatSync(fd);ensure(equal(st,a.st)&&st.isFile()&&st.nlink===1,'READ_RACE');
    const buf=Buffer.alloc(st.size+1),n=fs.readSync(fd,buf,0,buf.length,0);
    ensure(n===st.size&&equal(st,fs.fstatSync(fd))&&equal(st,inside(root,relative).st),'READ_RACE');
    return buf.subarray(0,n).toString('utf8');
  }finally{fs.closeSync(fd);}
}
export const json=(root,relative)=>JSON.parse(read(root,relative));
export function names(root,relative){
  checkedRoot(root);const {full}=inside(root,relative,true);const d=fs.opendirSync(full),out=[];
  try { for(let e;(e=d.readSync());){ensure(out.length<limits.list,'READ_LIMIT');out.push(e.name);} }
  finally{d.closeSync();}
  return out.filter(x=>/^[a-z0-9][a-z0-9_.-]{0,89}\.json$/i.test(x)).sort();
}