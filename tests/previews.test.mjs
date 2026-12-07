import test from 'node:test';
import assert from 'node:assert/strict';
import { mkdtemp, mkdir, readFile, rm } from 'node:fs/promises';
import os from 'node:os';
import path from 'node:path';
import { parseMetadata, normalizeEntry, isPublicAddress, httpsURL, resolvePreviews, decodeEntities } from '../scripts/previews.mjs';
import { blogCards } from '../scripts/build.mjs';

test('Open Graph metadata supports attribute order, entities, and relative image URLs',()=>{
 const m=parseMetadata(`<title>Fallback</title><meta content="Evidence &amp; uncertainty" property="og:title"><meta name='description' content='An honest comparison.'><meta property='og:image' content='/cover.webp'><meta property="article:published_time" content="2026-12-08T10:00:00Z">`,'https://blog.example/article/');
 assert.equal(m.title,'Evidence & uncertainty');assert.equal(m.image,'https://blog.example/cover.webp');assert.equal(m.description,'An honest comparison.');assert.equal(m.date,'2026-12-08');
});
test('Twitter and title fallback, script removal, and unsafe image rejection',()=>{
 const m=parseMetadata(`<script>const m='<meta property="og:title" content="WRONG">'</script><title>Actual title</title><meta name='twitter:description' content='A &quot;quote&quot;'><meta property='og:image' content='javascript:alert(1)'>`,'https://blog.example/');
 assert.equal(m.title,'Actual title');assert.equal(m.description,'A "quote"');assert.equal(m.image,null);
});
test('HTML from metadata is never executable in preview cards',()=>{
 const html=blogCards([{title:'<img src=x onerror=alert(1)>',url:'https://blog.example/?q="',publication:'A & B',description:'<script>evil()</script>'}]);
 assert.ok(!html.includes('<script>'));assert.ok(!html.includes('<img src=x'));assert.ok(html.includes('&lt;script&gt;'));assert.ok(html.includes('&quot;'));
});
test('URL-only entries work; invalid schemes, credentials and ports fail',()=>{
 assert.equal(normalizeEntry('https://mine.pages.dev/article/#heading').url,'https://mine.pages.dev/article/');
 for(const s of ['http://a.com','file:///etc/passwd','javascript:alert(1)','https://a:b@a.com/','https://a.com:8443/'])assert.throws(()=>httpsURL(s));
});
test('private, loopback, mapped and special network ranges are excluded',()=>{
 for(const s of ['127.0.0.1','10.1.2.3','192.168.0.1','172.20.0.1','169.254.169.254','100.64.0.1','0.0.0.0','224.0.0.1','::1','::ffff:127.0.0.1','fc00::1','fe80::1'])assert.equal(isPublicAddress(s),false,s);
 assert.equal(isPublicAddress('1.1.1.1'),true);assert.equal(isPublicAddress('2606:4700::1111'),true);
});
test('invalid numeric entities are handled without crashing',()=>{
 assert.equal(decodeEntities('&#x1F642; &amp; &#99999999;'),'🙂 & ');
});
test('URL-only pipeline downloads preview image, caches it, and supports project association',async()=>{
 const root=await mkdtemp(path.join(os.tmpdir(),'augustya-preview-')),out=path.join(root,'dist');await mkdir(out);let calls=0;
 const fetcher=async url=>{calls++;return url.endsWith('.png')?{url,type:'image/png',body:Buffer.from('PNG fixture')}:{url,type:'text/html',body:Buffer.from('<meta property="og:title" content="My published blog"><meta property="og:image" content="/cover.png"><meta name="description" content="Article summary">')}};
 try{
  const a=await resolvePreviews([{url:'https://mine.pages.dev/blog',project:'clinical-evidence'}],{root,out,fetcher});assert.equal(a[0].title,'My published blog');assert.equal(a[0].project,'clinical-evidence');assert.match(a[0].image,/^\/assets\/previews\/.+\.png$/);assert.equal(calls,2);assert.equal((await readFile(path.join(out,a[0].image))).toString(),'PNG fixture');
  const b=await resolvePreviews(['https://mine.pages.dev/blog'],{root,out,fetcher});assert.equal(calls,2);assert.equal(b[0].title,'My published blog');
  const c=await resolvePreviews(['https://mine.pages.dev/blog'],{root,out,refresh:true,fetcher:async()=>{throw new Error('blocked')}});assert.equal(c[0].title,'My published blog');
 }finally{await rm(root,{recursive:true,force:true})}
});
test('blocked publisher degrades to a usable card and permits manual metadata',async()=>{
 const root=await mkdtemp(path.join(os.tmpdir(),'augustya-preview-')),out=path.join(root,'dist');await mkdir(out);
 try{const cards=await resolvePreviews([{url:'https://blog.example/my-post',title:'Manual title',description:'Manual summary'}],{root,out,fetcher:async()=>{throw new Error('403')}});assert.equal(cards[0].title,'Manual title');assert.equal(cards[0].description,'Manual summary');assert.equal(cards[0].status,'unavailable');assert.equal(cards[0].image,null);assert.equal(cards[0].url,'https://blog.example/my-post');}
 finally{await rm(root,{recursive:true,force:true})}
});
