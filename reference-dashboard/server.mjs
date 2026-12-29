import fs from 'node:fs';
import path from 'node:path';
import http from 'node:http';
import {fileURLToPath,pathToFileURL} from 'node:url';
import {makeObserver} from './model.mjs';
import {limits} from './files.mjs';
import {identifier} from './contracts.mjs';
import {escape,markdown,page} from './markdown.mjs';
const here=path.dirname(fileURLToPath(import.meta.url));
const assets={'/':['index.html','text/html'],'/style.css':['style.css','text/css'],'/dashboard.js':['dashboard.js','text/javascript']};
const security={'Content-Security-Policy':"default-src 'none'; script-src 'self'; style-src 'self'; connect-src 'self'; base-uri 'none'; frame-ancestors 'none'; form-action 'none'",'X-Content-Type-Options':'nosniff','Cross-Origin-Resource-Policy':'same-origin','X-Frame-Options':'DENY','Referrer-Policy':'no-referrer','Permissions-Policy':'camera=(), microphone=(), geolocation=()','Cache-Control':'no-store'};
function send(req,res,status,type,value){const data=Buffer.isBuffer(value)?value:Buffer.from(value);res.writeHead(status,{...security,'Content-Type':`${type}; charset=utf-8`,'Content-Length':data.length,...(status===405?{Allow:'GET, HEAD'}:{})});res.end(req.method==='HEAD'?undefined:data);}
export function server(config,clock){
  const obs=makeObserver(config,clock);
  const s=http.createServer({maxHeaderSize:4096,headersTimeout:5000,requestTimeout:7000,keepAliveTimeout:2500},(req,res)=>{
    const authority=`127.0.0.1:${s.address().port}`,origin=`http://${authority}`;
    const fail=status=>send(req,res,status,'text/plain',http.STATUS_CODES[status]);
    if(req.socket.remoteAddress!=='127.0.0.1'||req.headers.host!==authority||req.headers.origin!==undefined&&req.headers.origin!==origin||req.headers['sec-fetch-site']==='cross-site')return fail(403);
    if(!['GET','HEAD'].includes(req.method))return fail(405);
    if(req.headers['transfer-encoding']||Number(req.headers['content-length']??0)!==0||typeof req.url!=='string'||req.url.length>200||/[?#%\\]/.test(req.url))return fail(400);
    try{
      if(Object.hasOwn(assets,req.url)){const [name,type]=assets[req.url];return send(req,res,200,type,fs.readFileSync(path.join(here,'ui',name)));}
      if(req.url==='/api/state'){
        const body=JSON.stringify(obs.snapshot());return Buffer.byteLength(body)<=limits.output?send(req,res,200,'application/json',body):fail(503);
      }
      const m=/^\/evidence\/([^/]+)(\/raw)?$/.exec(req.url);
      if(m&&identifier.test(m[1])){
        const doc=obs.evidenceDoc(m[1]);if(!doc)return fail(404);
        if(m[2])return send(req,res,200,'text/plain',doc.body);
        return send(req,res,200,'text/html',page(doc.label,`<main><nav><a href="/">Dashboard</a> · <a href="/evidence/${escape(doc.id)}/raw">Raw Markdown</a></nav><h1>${escape(doc.label)}</h1>${markdown(doc.body)}</main>`,'/style.css'));
      }
      return fail(404);
    }catch{return fail(503);}
  });
  s.maxConnections=24;s.maxRequestsPerSocket=30;return s;
}
export async function listen(config,port=8787,clock){
  if(!Number.isInteger(port)||port<0||port>65535)throw new Error('INVALID_PORT');
  const app=server(config,clock);
  await new Promise((ok,err)=>{app.once('error',err);app.listen({host:'127.0.0.1',port,exclusive:true},ok);});
  return {app,url:`http://127.0.0.1:${app.address().port}/`};
}
if(process.argv[1]&&pathToFileURL(path.resolve(process.argv[1])).href===import.meta.url){
  const [config='examples/synthetic/mission-control.json',port='8787',...extra]=process.argv.slice(2);
  if(extra.length)throw new Error('Usage: npm start -- [project-config.json] [port]');
  listen(config,Number(port)).then(({url})=>console.log(url)).catch(e=>{console.error(`Dashboard unavailable: ${e.code??e.message}`);process.exitCode=1;});
}