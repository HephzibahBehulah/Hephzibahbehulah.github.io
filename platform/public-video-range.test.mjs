import test from 'node:test';
import assert from 'node:assert/strict';
import {publicVideoRange,publicVideoRequest} from './public-video-range.mjs';
const url='https://hephzibahbehulah.com/assets/film-campaigns/native-film.mp4';
const bytes=Uint8Array.from({length:20},(_,i)=>i);
function asset({length=20,headers={},chunks=[bytes.subarray(0,3),bytes.subarray(3,9),bytes.subarray(9)]}={}) {
  let i=0,cancelled=false;
  const body=new ReadableStream({pull(c){if(i<chunks.length)c.enqueue(chunks[i++]);else c.close();},cancel(){cancelled=true;}});
  return {response:new Response(body,{headers:{'content-type':'video/mp4','content-length':String(length),etag:'"native-version"','last-modified':'Sat, 12 Dec 2026 10:00:00 GMT',...headers}}),cancelled:()=>cancelled};
}
async function read(range,expected,start,end) {
  const a=asset();const r=publicVideoRange(new Request(url,{headers:{Range:range}}),a.response);
  assert.equal(r.status,206);assert.equal(r.headers.get('content-range'),`bytes ${start}-${end}/20`);assert.equal(r.headers.get('content-length'),String(expected.length));assert.equal(r.headers.get('accept-ranges'),'bytes');assert.deepEqual(new Uint8Array(await r.arrayBuffer()),Uint8Array.from(expected));
}
test('prefix, middle crossing chunks, open end and suffix yield exact 206 bytes',async()=>{
 await read('bytes=0-2',[0,1,2],0,2);await read('bytes=2-10',[2,3,4,5,6,7,8,9,10],2,10);await read('bytes=17-',[17,18,19],17,19);await read('bytes=-3',[17,18,19],17,19);await read('bytes=18-200',[18,19],18,19);await read('bytes=-100',[...bytes],0,19);
});
test('unsatisfiable ranges return 416 with total length and no body',async()=>{
 for(const range of ['bytes=20-','bytes=8-2','bytes=-0']){const a=asset();const r=publicVideoRange(new Request(url,{headers:{range}}),a.response);assert.equal(r.status,416);assert.equal(r.headers.get('content-range'),'bytes */20');assert.equal(await r.text(),'');assert.equal(a.cancelled(),true);}
});
test('malformed, multipart and unsafe ranges retain complete representation',async()=>{
 for(const range of ['bytes=-','items=0-2','bytes=0-2,4-6','bytes=999999999999999999999-']){const a=asset();const r=publicVideoRange(new Request(url,{headers:{range}}),a.response);assert.equal(r.status,200);assert.equal(r.headers.get('content-range'),null);assert.deepEqual(new Uint8Array(await r.arrayBuffer()),bytes);}
});
test('If-Range requires the current strong validator or unmodified date',async()=>{
 for(const [ifRange,status] of [['"native-version"',206],['"older"',200],['W/"native-version"',200],['Sat, 12 Dec 2026 10:00:00 GMT',206],['Fri, 11 Dec 2026 10:00:00 GMT',200],['Sun, 13 Dec 2026 10:00:00 GMT',200]]){const a=asset();const r=publicVideoRange(new Request(url,{headers:{range:'bytes=0-2','if-range':ifRange}}),a.response);assert.equal(r.status,status);await r.arrayBuffer();}
});
test('full GET and HEAD advertise ranges without changing bytes or length',async()=>{
 const a=asset();const r=publicVideoRange(new Request(url),a.response);assert.equal(r.status,200);assert.equal(r.headers.get('content-length'),'20');assert.equal(r.headers.get('accept-ranges'),'bytes');assert.deepEqual(new Uint8Array(await r.arrayBuffer()),bytes);
 const original=new Response(null,{headers:{'content-type':'video/mp4','content-length':'20'}});const head=publicVideoRange(new Request(url,{method:'HEAD',headers:{range:'bytes=0-2'}}),original);assert.equal(head.status,200);assert.equal(head.body,null);assert.equal(head.headers.get('content-length'),'20');
});
test('unrelated hosts, paths, methods, responses, compressed or unknown-size assets remain untouched',()=>{
 for(const [request,opts] of [[new Request('https://admin.hephzibahbehulah.com/assets/film-campaigns/native-film.mp4'),{}],[new Request(url.replace('/film-campaigns/','/private/')),{}],[new Request(url,{method:'POST'}),{}],[new Request(url),{headers:{'content-encoding':'gzip'}}],[new Request(url),{headers:{'content-length':'unknown'}}],[new Request(url),{headers:{'content-type':'text/html'}}]]){const a=asset(opts);assert.equal(publicVideoRange(request,a.response),a.response);a.response.body.cancel();}
 const upstream=new Response(bytes.subarray(0,3),{status:206,headers:{'content-range':'bytes 0-2/20'}});assert.equal(publicVideoRange(new Request(url,{headers:{range:'bytes=0-2'}}),upstream),upstream);upstream.body.cancel();
});
test('truncated representations error instead of fabricating missing bytes',async()=>{
 const a=asset({chunks:[bytes.subarray(0,4)]});const r=publicVideoRange(new Request(url,{headers:{range:'bytes=2-8'}}),a.response);await assert.rejects(r.arrayBuffer(),/ended before/);
});
test('downstream cancellation stops reading the original asset',async()=>{
 const a=asset();const r=publicVideoRange(new Request(url,{headers:{range:'bytes=5-19'}}),a.response);const reader=r.body.getReader();await reader.read();await reader.cancel();
});


test('known campaign lengths support binding responses without Content-Length',async()=>{
 const data=bytes, sizes={'/assets/film-campaigns/native-film.mp4':20};
 const source=()=>new Response(data,{headers:{'content-type':'video/mp4'}});
 const result=publicVideoRange(new Request(url,{headers:{range:'bytes=5-10'}}),source(),sizes);
 assert.equal(result.status,206);assert.equal(result.headers.get('content-range'),'bytes 5-10/20');assert.deepEqual(new Uint8Array(await result.arrayBuffer()),data.subarray(5,11));
 const full=publicVideoRange(new Request(url),source(),sizes);assert.equal(full.headers.get('content-length'),'20');assert.equal(full.headers.get('accept-ranges'),'bytes');assert.deepEqual(new Uint8Array(await full.arrayBuffer()),data);
});
test('campaign fetches request identity encoding and preserve range and validators',()=>{
 const request=new Request(url,{headers:{'accept-encoding':'gzip, br',range:'bytes=2-10','if-range':'"native-version"',cookie:'existing=value'}});
 const next=publicVideoRequest(request);assert.equal(next.headers.get('accept-encoding'),'identity');for(const name of ['range','if-range','cookie'])assert.equal(next.headers.get(name),request.headers.get(name));
 const other=new Request('https://hephzibahbehulah.com/films');assert.equal(publicVideoRequest(other),other);
 const spice=new Request('https://hephzibahbehulah.com/assets/film-campaigns/product-adigunspice-v2.mp4',{headers:{range:'bytes=2-10'}});assert.equal(publicVideoRequest(spice).headers.get('accept-encoding'),'identity');
 const original=asset().response;const ranged=publicVideoRange(spice,original);assert.equal(ranged.status,206);assert.equal(ranged.headers.get('content-range'),'bytes 2-10/20');ranged.body.cancel();
});
