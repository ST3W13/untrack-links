const trackers=new Set(['fbclid','gclid','dclid','gbraid','wbraid','msclkid','twclid','ttclid','yclid','igshid','mc_cid','mc_eid','mkt_tok','_hsenc','_hsmi']);
const utm=/^utm_(source|medium|campaign|term|content|id|source_platform|creative_format|marketing_tactic)$/;
const protectedKeys=/^(x-amz-|x-goog-|x-ms-)|^(signature|sig|hmac|token|access_token|auth|oauth_signature|policy|key-pair-id|expires|sastoken|awsaccesskeyid|googleaccessid)$/;
function keyOf(part){
  const key=part.split('=',1)[0].replaceAll('+',' ');
  try{return decodeURIComponent(key).toLowerCase()}catch{return ''}
}
export function cleanLink(line){
  if(!/^https?:\/\/[^/?#]/i.test(line)||/[\s\\\x00-\x1f\x7f]/u.test(line))return {state:'invalid'};
  let parsed;
  try{parsed=new URL(line)}catch{return {state:'invalid'}}
  if(!parsed.host||parsed.username||parsed.password)return {state:'invalid'};
  const hash=line.indexOf('#'), query=line.indexOf('?');
  const end=hash===-1?line.length:hash;
  if(query===-1||query>end)return {state:'unchanged',url:line};
  const parts=line.slice(query+1,end).split('&');
  if(parts.some(part=>protectedKeys.test(keyOf(part))))return {state:'protected',url:line};
  // Legacy semicolon separators are ambiguous. Leave these queries untouched.
  if(parts.some(part=>part.includes(';')))return {state:'protected',url:line};
  const removed=[], kept=[];
  for(const part of parts){
    const key=keyOf(part);
    (trackers.has(key)||utm.test(key))?removed.push(key):kept.push(part);
  }
  if(!removed.length)return {state:'unchanged',url:line};
  return {state:'cleaned',url:line.slice(0,query)+(kept.length?'?'+kept.join('&'):'')+line.slice(end),removed};
}
export function reviewLinks(input){
  if(input.length>500000)throw new RangeError('The list is too long.');
  const urls=[], results=[], seen=new Set(), lines=input.split(/\r\n|\n|\r/);
  let count=0;
  for(const [index, raw] of lines.entries()){
    const line=raw.trim();
    if(!line)continue;
    if(++count>2000)throw new RangeError('Please use at most 2,000 links at a time.');
    const result=cleanLink(line);
    if(result.url){
      if(seen.has(result.url))result.duplicate=true;
      else{seen.add(result.url);urls.push(result.url)}
    }
    results.push({...result,line:index+1});
  }
  return {urls,results};
}
