import fs from 'node:fs';
import path from 'node:path';
import {execFileSync} from 'node:child_process';
import {escape,markdown,page} from '../reference-dashboard/markdown.mjs';
import {makeObserver} from '../reference-dashboard/model.mjs';
const out=path.resolve('dist');
if(fs.existsSync(out)&&(!fs.lstatSync(out).isDirectory()||fs.realpathSync.native(out)!==out))throw new Error('Unsafe output directory');
fs.rmSync(out,{recursive:true,force:true});fs.mkdirSync(path.join(out,'demo'),{recursive:true});fs.mkdirSync(path.join(out,'docs'));
const rootDocs=['README.md','CONTRIBUTING.md','SECURITY.md','CODE_OF_CONDUCT.md','GOVERNANCE.md','CHANGELOG.md','docs/licensing.md','docs/cla-draft.md','LICENSE','AGENTS.md','docs/adoption.md','docs/requirements.md','docs/adapters.md','docs/migration.md','docs/compatibility.md','docs/development.md','docs/validation.md','docs/release.md','docs/adr/README.md','specs/mission-control-v1.1.md','specs/goal-and-loop-v1.0.md','schemas/README.md','.agents/skills/mission-control/SKILL.md'];
for(let i=1;i<=7;i++)rootDocs.push(`docs/adr/MC-ADR-00${i}.md`);
const slug=s=>s.replace(/\.md$/,'').replace(/[^a-z0-9-]+/ig,'-').replace(/^-+/,'').toLowerCase()+'.html';
const docs=new Map(rootDocs.map(x=>[x,slug(x)]));
if(new Set(docs.values()).size!==docs.size)throw new Error('Duplicate document output');
const navigation=`<nav aria-label="Site"><a href="./">Home</a><a href="./docs/docs-adoption.html">Quickstart</a><a href="./demo/">Synthetic demo</a><a href="./docs/contributing.html">Contribute</a><a href="./docs/security.html">Security</a></nav>`;
for(const [file,target] of docs){
  const source=fs.readFileSync(file,'utf8');const name=source.match(/^# (.+)/m)?.[1]??target;
  const render=markdown(source,{link:u=>{
    const [pathname]=u.split('#');const ref=path.posix.normalize(path.posix.join(path.posix.dirname(file),pathname));
    if(docs.has(ref))return `./${docs.get(ref)}`;
    return null;
  }});
  fs.writeFileSync(path.join(out,'docs',target),page(name,`<header><nav><a href="../">Mission Control</a><a href="../demo/">Synthetic demo</a></nav></header><main>${render}</main>`,'../style.css'));
}
const rev=execFileSync('git',['rev-parse','--verify','HEAD'],{encoding:'utf8',stdio:['ignore','pipe','ignore']}).trim();
const pkg=JSON.parse(fs.readFileSync('package.json','utf8'));
const cards=[['Adopt the framework','Use an empty workspace, the project skill, and a working example.','docs/docs-adoption.html'],['Read the standards','Separate execution, verification, delivery, and release.','docs/specs-mission-control-v1-1.html'],['Run an evidence adapter','Observe the Pi export adapter or write a manual receipt.','docs/docs-adapters.html'],['Follow release evidence','Check the versioned gates and known limitations.','docs/docs-release.html'],['Read the skill','Install locally or use the agent instructions fallback.','docs/agents-skills-mission-control-skill.html'],['See changes and license status','Read the candidate changelog and publication constraints.','docs/changelog.html']];
const body=`<a class="skip" href="#content">Skip to content</a><header>${navigation}</header><main id="content"><section class="hero"><p class="eyebrow">A read-only companion for agentic work</p><h1>Mission Control</h1><p>Know what is approved, what changed, and what is actually verified. Independently track execution, delivery and release without adding a task database or a required AI provider.</p><p><a href="./docs/docs-adoption.html">Start with the guide</a> · <a href="./demo/">Explore the synthetic demo</a></p></section><h2>Explore the framework</h2><section class="cards">${cards.map(([name,desc,url])=>`<article class="card"><h3><a href="./${escape(url)}">${escape(name)}</a></h3><p>${escape(desc)}</p></article>`).join('')}</section><section><h2>Version and provenance</h2><p>Version ${escape(pkg.version)}. This static site contains synthetic examples only. It is not a live operational dashboard or proof of a release.</p><p>Repository revision: <code>${escape(rev)}</code></p><p><a href="./docs/docs-licensing.html">License and CLA</a> · <a href="./docs/docs-adr-readme.html">Decision register</a></p></section></main>`;
fs.writeFileSync(path.join(out,'index.html'),page('Mission Control',body,'./style.css'));
const ui='reference-dashboard/ui';const css=fs.readFileSync(`${ui}/style.css`,'utf8')+'\n.hero { padding:clamp(1rem,5vw,4rem); background:#e4eff1; border-radius:.6rem; margin-bottom:2rem; } .hero h1 { font-size:clamp(2rem,7vw,4rem); } .hero p { max-width:42rem; }\n';
fs.writeFileSync(path.join(out,'style.css'),css);
for(const name of ['style.css','dashboard.js'])fs.copyFileSync(`${ui}/${name}`,path.join(out,'demo',name));
const demo=fs.readFileSync(`${ui}/index.html`,'utf8').replace('<body>','<body data-demo="true">').replace('<header><p','<header><a href="../">← Documentation</a><p');
fs.writeFileSync(path.join(out,'demo','index.html'),demo);
const now=Date.parse('2026-01-01T10:00:00Z');const data=makeObserver('examples/synthetic/mission-control.json',()=>now).snapshot();if(data.project.profile!=='synthetic'||data.health.status!=='ok')throw new Error('Demo must be healthy and synthetic');
fs.writeFileSync(path.join(out,'demo','demo.json'),JSON.stringify(data,null,2)+'\n');
fs.writeFileSync(path.join(out,'revision.txt'),`${rev}\n`);fs.writeFileSync(path.join(out,'.nojekyll'),'');
console.log(`Built Pages candidate ${pkg.version} · ${rev}`);
