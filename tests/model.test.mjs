import test from 'node:test';
import assert from 'node:assert/strict';
import {cleanLink,reviewLinks} from '../model.mjs';
test('removes recognized trackers without normalizing the rest',()=>{
 const input='https://EXAMPLE.org/p%2Fx?x=%2f+1&UTM_Source=a&x=%20&%67clid=123#part?x=5';
 assert.deepEqual(cleanLink(input),{state:'cleaned',url:'https://EXAMPLE.org/p%2Fx?x=%2f+1&x=%20#part?x=5',removed:['utm_source','gclid']});
});
test('retains the fragment when the full query is removed',()=>assert.equal(cleanLink('https://example.org?fbclid=1#a').url,'https://example.org#a'));
test('retains unknown parameters, empty pairs, and query order',()=>{
 assert.equal(cleanLink('https://example.org/?utm_unknown=x&&utm_medium=x&a=1').url,'https://example.org/?utm_unknown=x&&a=1');
});
test('does not rewrite likely signed links or semicolon queries',()=>{
 for(const key of ['X-Amz-Signature','x-goog-credential','SIG','Key-Pair-Id','access_token','x-ms-version']){
  const url='https://example.org/?utm_source=email&'+key+'=fake';assert.deepEqual(cleanLink(url),{state:'protected',url});
 }
 assert.equal(cleanLink('https://example.org/?utm_source=a;foo=b').state,'protected');
});
test('rejects credentials, non-web schemes and invisible parser corrections',()=>{
 for(const line of ['https://u:p@example.org/','javascript:alert(1)','www.example.org','https:///path','https://ex ample.org','https://example.org\\a']){
  assert.equal(cleanLink(line).state,'invalid');
 }
});
test('does not treat a question mark in the fragment as a query',()=>assert.equal(cleanLink('https://example.org/#x?fbclid=a').state,'unchanged'));
test('deduplicates cleaned results and reports original line numbers',()=>{
 const {urls,results}=reviewLinks('\n https://example.org/?fbclid=3\r\nhttps://example.org/\ninvalid');
 assert.deepEqual(urls,['https://example.org/']);assert.equal(results[1].duplicate,true);assert.equal(results[2].line,4);
});
test('enforces input bounds',()=>assert.throws(()=>reviewLinks('https://example.org/\n'.repeat(2001)),RangeError));
