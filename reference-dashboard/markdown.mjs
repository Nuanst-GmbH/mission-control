export const escape=s=>String(s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'})[c]);
function inline(str,links){
  const tokens=/`([^`]+)`|\[([^\]]+)\]\(([^\s<>()]+)\)|\*\*([^*]+)\*\*/g;
  let out='',i=0;
  for(const m of str.matchAll(tokens)){
    out+=escape(str.slice(i,m.index));i=m.index+m[0].length;
    if(m[1])out+=`<code>${escape(m[1])}</code>`;
    else if(m[3]){
      const safe=links(m[3]);out+=safe?`<a href="${escape(safe)}" rel="noreferrer">${escape(m[2])}</a>`:escape(m[2]);
    }else out+=`<strong>${escape(m[4])}</strong>`;
  }
  return out+escape(str.slice(i));
}
export function markdown(source,{link=u=>/^https:\/\//.test(u)?u:null}={}){
  const parts=source.split(/\r?\n/),out=[],f=s=>inline(s,link);
  for(let i=0;i<parts.length;i++){
    const line=parts[i];if(!line.trim())continue;
    if(/^```/.test(line)){
      const code=[];while(++i<parts.length&&!/^```/.test(parts[i]))code.push(parts[i]);out.push(`<pre><code>${escape(code.join('\n'))}</code></pre>`);continue;
    }
    const head=line.match(/^(#{1,6}) (.*)$/);if(head){const n=head[1].length;out.push(`<h${n}>${f(head[2])}</h${n}>`);continue;}
    if(/^\s*[-*] /.test(line)){
      out.push('<ul>');do{out.push(`<li>${f(parts[i].replace(/^\s*[-*] /,''))}</li>`);i++;}while(i<parts.length&&/^\s*[-*] /.test(parts[i]));out.push('</ul>');i--;continue;
    }
    if(/^\|.*\|\s*$/.test(line)&&/^\|(?:\s*:?-+:?\s*\|)+\s*$/.test(parts[i+1]??'')){
      const row=(s,tag)=>'<tr>'+s.trim().slice(1,-1).split('|').map(v=>`<${tag}>${f(v.trim())}</${tag}>`).join('')+'</tr>';
      out.push(`<div class="scroll"><table><thead>${row(line,'th')}</thead><tbody>`);i+=2;for(;i<parts.length&&/^\|.*\|\s*$/.test(parts[i]);i++)out.push(row(parts[i],'td'));i--;out.push('</tbody></table></div>');continue;
    }
    out.push(`<p>${f(line)}</p>`);
  }
  return out.join('\n');
}
export function page(title,body,css){return `<!doctype html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1"><title>${escape(title)}</title><link rel="stylesheet" href="${escape(css)}"></head><body>${body}</body></html>\n`;}