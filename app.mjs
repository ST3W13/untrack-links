import {reviewLinks} from './model.mjs';
const $=id=>document.getElementById(id);
const source=$('source'), output=$('output'), status=$('status'), details=$('details'), changes=$('changes'), copy=$('copy'), download=$('download');
const examples=['https://example.org/recipes?lang=en&utm_source=newsletter#ingredients','https://example.org/recipes?utm_source=social&lang=en#ingredients','https://files.example.org/manual.pdf?sig=example&utm_source=message','not a link'].join('\n');
function say(message,error=false){status.textContent=message;status.dataset.error=String(error)}
function reset(){output.value='';details.hidden=true;details.open=false;changes.replaceChildren();copy.disabled=download.disabled=true}
function review(){
  reset();
  let evaluated;
  try{evaluated=reviewLinks(source.value)}catch(error){say(error.message,true);return}
  const {urls,results}=evaluated;
  if(!results.length){say('Paste at least one link first.',true);return}
  output.value=urls.join('\n');copy.disabled=download.disabled=!urls.length;
  const counts={cleaned:0,protected:0,invalid:0,duplicate:0};
  for(const result of results){
    if(Object.hasOwn(counts,result.state))counts[result.state]++;
    if(result.duplicate)counts.duplicate++;
    const messages=[];
    if(result.state==='cleaned')messages.push('Removed '+result.removed.join(', ')+'.');
    if(result.state==='protected')messages.push('Left untouched: possible signature or ambiguous query.');
    if(result.state==='invalid')messages.push('Skipped: not a complete HTTP(S) link without credentials.');
    if(result.duplicate)messages.push('Duplicate omitted from output.');
    if(!messages.length)continue;
    const li=document.createElement('li');
    li.textContent='Line '+result.line+': '+messages.join(' ');
    changes.append(li);
  }
  details.hidden=!changes.childElementCount;
  details.open=!!changes.childElementCount;
  const info=[counts.cleaned&&counts.cleaned+' cleaned',counts.duplicate&&counts.duplicate+' duplicate',counts.protected&&counts.protected+' protected',counts.invalid&&counts.invalid+' skipped'].filter(Boolean).join(' · ');
  say(urls.length+' unique '+(urls.length===1?'link':'links')+(info?' · '+info:'.'),!urls.length);
}
$('review').addEventListener('click',review);
$('example').addEventListener('click',()=>{source.value=examples;review()});
source.addEventListener('input',()=>{reset();say('Select Review links to update the results.')});
copy.addEventListener('click',async()=>{
  try{await navigator.clipboard.writeText(output.value);say('Link list copied.')}
  catch{output.focus();output.select();say('Clipboard unavailable. The list is selected so you can copy it manually.')}
});
download.addEventListener('click',()=>{
  const url=URL.createObjectURL(new Blob([output.value+'\n'],{type:'text/plain;charset=utf-8'}));
  const link=document.createElement('a');link.href=url;link.download='clean-links.txt';
  document.body.append(link);link.click();link.remove();setTimeout(()=>URL.revokeObjectURL(url),2000);
});
