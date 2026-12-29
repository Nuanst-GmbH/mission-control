const main=document.querySelector('#view');
const nav=document.querySelector('#sections');
const refresh=document.querySelector('#refresh');
const health=document.querySelector('#health');
const demo=document.body.dataset.demo==='true';
const views={overview:['Overview',['overview']],roadmap:['Roadmap & releases',['milestone','release']],requirements:['Requirements',['requirement']],delivery:['Delivery',['delivery']],testing:['Testing & compatibility',['test']],risks:['Architecture & risks',['decision','risk']],operations:['Agent operations & schedules',['task','schedule']]};
let view='overview',data,timer,busy=false,previous='',query='';
function add(p,tag,value,cls){const node=document.createElement(tag);if(value!=null)node.textContent=value;if(cls)node.className=cls;p.append(node);return node;}
for(const [id,[label]] of Object.entries(views)){const a=add(nav,'a',label);a.href=`#${id}`;}
const stageNames=['Linked work','Verified local slice','Integrated local slice','Ready for release'];
const title=s=>String(s??'Unknown').replaceAll('_',' ');
function evidence(p,ids){
  const box=add(p,'ul',null,'evidence');
  for(const id of ids){
    const item=data.evidence.find(x=>x.id===id);const li=add(box,'li');
    if(!item?.available||demo)add(li,'span',item?`${item.label}${demo?' (demo excerpt only)':' (unavailable)'}`:'Unregistered evidence');
    else{const a=add(li,'a',item.label);a.href=`./evidence/${encodeURIComponent(id)}`;}
  }
  if(!box.childElementCount)box.remove();
}
function stage(p,phase){
  const labels={unstarted:[0,'Not started'],linked:[1,stageNames[0]],verified_slice:[2,stageNames[1]],integrated_slice:[3,stageNames[2]],release_ready:[4,stageNames[3]]};
  const [n,label]=labels[phase]??labels.unstarted;
  meter(p,n,label,stageNames,phase==='release_ready');
}
function meter(p,n,label,names,green=false){
  const box=add(p,'div',null,`progress${green?' release-ready':''}`);box.title=`Current: ${label}. Stages: ${names.join(' → ')}.`;
  const bar=add(box,'div',null,'segments');bar.setAttribute('role','img');bar.setAttribute('aria-label',box.title);
  names.forEach((s,i)=>{const span=add(bar,'span',null,i<n?'reached':'');span.title=`Stage ${i+1}: ${s}. Current: ${label}.`;});add(box,'span',label);
}
function taskMeter(p,x){
  const execution=x.axes.execution;const steps={queued:1,running:2,completed:3};
  const level=x.level==='verified'&&execution==='completed'&&x.axes.verification==='verified_pass'?4:steps[execution]??0;
  meter(p,level,title(execution),['Queued','Running','Execution completed','Independently verified']);
}
function facts(p,rows){const dl=add(p,'dl');for(const [key,value] of rows){add(dl,'dt',key);add(dl,'dd',value??'Unknown');}}
function entry(p,x){
  const card=add(p,'article',null,'card');card.id=`entity-${x.entity_id}`;card.tabIndex=-1;
  add(card,'h3',x.title);add(card,'p',`${x.entity_id} · ${title(x.level)}`,'meta');if(x.summary)add(card,'p',x.summary);
  if(x.entity_type==='requirement')stage(card,x.requirement_stage);
  if(x.entity_type==='task')taskMeter(card,x);
  facts(card,[...Object.entries(x.axes).map(([k,v])=>[title(k),title(v)]),['Source',x.source_id],['Observed',x.observed_at],['Evidence date',x.evidence_at]]);
  if(x.candidate)facts(card,[['Version',x.candidate.version],['Environment',x.candidate.environment],['Revision',x.candidate.commit]]);
  if(x.release){add(card,'p',`Verdict: ${title(x.release.status).toUpperCase()} · ${x.release.reason}`,'verdict');facts(card,x.release.gates.map(g=>[g.id,title(g.status)]));}
  evidence(card,x.evidence);return card;
}
function operations(p){
  const activity=add(p,'section');add(activity,'h3','Recorded activity and usage');
  if(!data.receipts.length)add(activity,'p','No receipts. Usage and execution outcome are unknown.');
  for(const [i,r] of data.receipts.entries()){
    const task=data.entities.find(x=>x.entity_id===r.task_id);const row=add(activity,'details');row.id=`run-${i}`;
    add(row,'summary',`${task?.title??r.task_id??r.run_id} · ${title(r.execution_status)} · ${title(r.level)}`);
    if(task){const a=add(row,'a','Open task');a.href=`#operations/${task.entity_id}`;}
    facts(row,[['Run / attempt',`${r.run_id} / ${r.attempt}`],['Producer / source',`${r.producer} / ${r.source_id}`],['Observed',r.observed_at],['Verification',title(r.verification_status)],['Delivery',title(r.delivery_status)]]);
    if(r.summary)add(row,'p',r.summary);
    if(r.occurrence)facts(row,[['Schedule',r.occurrence.schedule_id],['Scheduled time',r.occurrence.scheduled_at],['Batch',r.occurrence.batch_id],['Outcome',title(r.status)]]);
    if(r.usage){facts(row,[['Usage unit',r.usage.unit],['Snapshot cutoff',r.usage.cutoff],['Observed submissions',r.usage.observed_submissions],...Object.entries(r.usage.partitions).map(([k,v])=>[title(k),v])]); add(row,'p','Observed receipt only; no billing inferred.','meta');}
    else add(row,'p','No usage receipt linked; not a recorded zero.','meta');
    evidence(row,r.evidence);
  }
}
function display(){
  if(!data)return;
  for(const a of nav.querySelectorAll('a'))if(a.hash===`#${view}`)a.setAttribute('aria-current','page');else a.removeAttribute('aria-current');
  document.querySelector('#project').textContent=data.project.title;
  health.textContent=`${data.project.profile==='synthetic'?'Synthetic example · ':''}${title(data.health.status)}${data.health.reason?` · ${title(data.health.reason)}`:''} · checked ${data.health.checked_at} · last good ${data.health.last_good_at??'unknown'}`;
  const signature=JSON.stringify([view,data.entities,data.receipts,data.evidence,query]);if(signature===previous)return;previous=signature;
  main.replaceChildren();const [label,types]=views[view];add(main,'h2',label);
  if(view==='overview'){
    const n=data.entities.filter(x=>x.entity_type==='requirement').length;
    add(main,'p',`${n} tracked requirements. Counts describe coverage, not percent complete.`);
    for(const x of data.entities.filter(x=>x.entity_type==='release'))add(main,'p',`${x.title}: ${title(x.release?.status).toUpperCase()}`);
  }
  if(view==='requirements'){
    const l=add(main,'label','Filter requirements ');const input=add(l,'input');input.type='search';input.value=query;
    input.oninput=()=>{const cursor=input.selectionStart;query=input.value;display();const updated=main.querySelector('input');updated?.focus();if(cursor!=null)updated?.setSelectionRange(cursor,cursor);};
    add(main,'p','Hover over a segment to read its stage. Local verification does not imply release readiness.','meta');
  }
  const grid=add(main,'div',null,'cards');
  const rows=data.entities.filter(x=>types.includes(x.entity_type)&&(!query||view!=='requirements'||`${x.title} ${x.entity_id} ${x.requirement_stage}`.toLowerCase().includes(query.toLowerCase())));
  for(const x of rows)entry(grid,x);
  if(!rows.length)add(grid,'p','No matching evidence in this view.');
  if(view==='operations')operations(main);
  focusTarget();
}
function focusTarget(){const m=/^#operations\/([a-z0-9_-]+)$/i.exec(location.hash);if(m){const node=document.getElementById(`entity-${m[1]}`);node?.scrollIntoView();node?.focus({preventScroll:true});}}
function navigate(){const k=location.hash.slice(1).split('/')[0];view=Object.hasOwn(views,k)?k:'overview';display();focusTarget();}
async function read(){
  if(busy||document.hidden)return;
  busy=true;clearTimeout(timer);
  try{const r=await fetch(demo?'./demo.json':'./api/state',{cache:'no-store',signal:AbortSignal.timeout(6000)});if(!r.ok)throw Error();data=await r.json();display();}
  catch{health.textContent=data?'Refresh unavailable · showing the last displayed snapshot.':'Dashboard data unavailable.';}
  finally{busy=false;if(!demo&&!document.hidden)timer=setTimeout(read,3000);}
}
window.addEventListener('hashchange',navigate);document.addEventListener('visibilitychange',()=>{clearTimeout(timer);if(!document.hidden&&!demo)void read();});refresh.onclick=read;
navigate();void read();
