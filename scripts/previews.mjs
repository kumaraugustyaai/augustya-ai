import { lookup } from 'node:dns/promises';
import { isIP } from 'node:net';
import { createHash } from 'node:crypto';
import { mkdir, readFile, writeFile, copyFile } from 'node:fs/promises';
import path from 'node:path';

export function decodeEntities(text='') {
  const names={amp:'&',quot:'"',apos:"'",lt:'<',gt:'>',nbsp:' ',ndash:'–',mdash:'—',hellip:'…'};
  return text.replace(/&(#x[0-9a-f]+|#\d+|[a-z]+);/gi, (m,x)=>{
    if(x[0]!=='#') return names[x.toLowerCase()]??m;
    const n=x[1].toLowerCase()==='x'?parseInt(x.slice(2),16):parseInt(x.slice(1),10);
    return n>0&&n<=0x10ffff&&!(n>=0xd800&&n<=0xdfff)?String.fromCodePoint(n):'';
  });
}
const clean=s=>decodeEntities(s||'').replace(/<[^>]*>/g,'').replace(/\s+/g,' ').trim();
export function httpsURL(value,base) {
  const u=new URL(value,base);
  if(u.protocol!=='https:'||u.username||u.password) throw new Error('Preview URLs must be public HTTPS links without credentials.');
  if(u.port&&u.port!=='443')throw new Error('Preview URLs must use the default HTTPS port.');
  u.hash='';return u;
}
export function isPublicAddress(address) {
  const kind=isIP(address);
  if(kind===6)return /^[23][0-9a-f]{0,3}:/i.test(address); // Global unicast; excludes loopback, mapped, local and link-local addresses.
  if(kind!==4)return false;
  const [a,b]=address.split('.').map(Number);
  return !(a===0||a===10||a===127||a>=224||(a===100&&b>=64&&b<=127)||(a===169&&b===254)||(a===172&&b>=16&&b<=31)||(a===192&&(b===168||b===0))||(a===198&&(b===18||b===19)));
}
export async function assertPublicURL(value) {
  const u=httpsURL(value),host=u.hostname.replace(/^\[|\]$/g,'');
  if(host==='localhost'||host.endsWith('.localhost')||host.endsWith('.local')||!host.includes('.')&&!isIP(host))throw new Error('Local preview URL is not allowed.');
  const addresses=isIP(host)?[{address:host}]:await lookup(host,{all:true});
  if(!addresses.length||addresses.some(a=>!isPublicAddress(a.address)))throw new Error('Preview URL resolves to a nonpublic address.');
  return u;
}
export async function readRemote(url,maxBytes=2_000_000) {
  let current=url;
  for(let hop=0;hop<5;hop++){
    const u=await assertPublicURL(current);
    const response=await fetch(u,{redirect:'manual',signal:AbortSignal.timeout(9000),headers:{'User-Agent':'AugustyaPortfolioPreview/2.0','Accept':'text/html,image/avif,image/webp,image/png,image/jpeg'}});
    if([301,302,303,307,308].includes(response.status)){
      const to=response.headers.get('location');await response.body?.cancel();if(!to)throw new Error('Redirect has no destination.');current=httpsURL(to,u).href;continue;
    }
    if(!response.ok){await response.body?.cancel();throw new Error(`Publisher returned HTTP ${response.status}.`)}
    if(Number(response.headers.get('content-length'))>maxBytes){await response.body?.cancel();throw new Error('Preview response is too large.')}
    const reader=response.body.getReader();const chunks=[];let length=0;
    while(true){const {done,value}=await reader.read();if(done)break;length+=value.length;if(length>maxBytes){await reader.cancel();throw new Error('Preview response exceeded size limit.')}chunks.push(Buffer.from(value))}
    return {body:Buffer.concat(chunks),url:u.href,type:(response.headers.get('content-type')||'').split(';')[0].trim()};
  }
  throw new Error('Too many preview redirects.');
}
export function parseMetadata(html,url) {
  const meta={};
  // Read metadata only; remote scripts and markup are never executed or embedded.
  const head=html.replace(/<script\b[^>]*>[\s\S]*?<\/script>/gi,'').replace(/<!--[\s\S]*?-->/g,'');
  for(const tag of head.match(/<meta\b(?:[^>"']|"[^"]*"|'[^']*')*>/gi)||[]){
    const attrs={};for(const m of tag.matchAll(/([\w:-]+)\s*=\s*(?:"([^"]*)"|'([^']*)'|([^\s>]+))/g))attrs[m[1].toLowerCase()]=m[2]??m[3]??m[4];
    const key=(attrs.property||attrs.name||'').toLowerCase();if(key&&attrs.content&&!meta[key])meta[key]=attrs.content;
  }
  const title=clean(meta['og:title']||meta['twitter:title']||head.match(/<title\b[^>]*>([\s\S]*?)<\/title>/i)?.[1]);
  const description=clean(meta['og:description']||meta['twitter:description']||meta.description).slice(0,400);
  const rawImage=decodeEntities(meta['og:image:secure_url']||meta['og:image']||meta['twitter:image']||'');let image=null;try{if(rawImage)image=httpsURL(rawImage,url).href}catch{}
  const date=clean(meta['article:published_time']||meta['date']||'').slice(0,10);
  return {title:title.slice(0,200),description,image,publication:clean(meta['og:site_name'])||new URL(url).hostname,date:/^\d{4}-\d{2}-\d{2}$/.test(date)?date:'',url};
}
export function normalizeEntry(entry) {
  const e=typeof entry==='string'?{url:entry}:entry;
  if(!e||typeof e.url!=='string')throw new Error('Each blog must be a URL string or an object with a url field.');
  return {...e,url:httpsURL(e.url).href};
}
export async function resolvePreviews(entries,{root,out,refresh=false,fetcher=readRemote}={}) {
  const cacheDir=path.join(root,'.cache'),imageCache=path.join(cacheDir,'images');await mkdir(imageCache,{recursive:true});await mkdir(path.join(out,'assets/previews'),{recursive:true});
  let cache={};try{cache=JSON.parse(await readFile(path.join(cacheDir,'previews.json'),'utf8'))}catch{}
  const results=[];const seen=new Set();
  for(const raw of entries){const e=normalizeEntry(raw);if(seen.has(e.url))continue;seen.add(e.url);let item=cache[e.url];
    if(refresh||!item||Date.now()-item.fetchedAt>86400000){try{
      const remote=await fetcher(e.url);if(!['text/html','application/xhtml+xml'].includes(remote.type))throw new Error('Publisher did not return an HTML page.');
      const m=parseMetadata(remote.body.toString('utf8'),remote.url);item={...m,url:e.url,fetchedAt:Date.now(),status:m.title?'ready':'partial'};
      if(m.image){try{const img=await fetcher(m.image,5_000_000);const ext={'image/png':'.png','image/jpeg':'.jpg','image/webp':'.webp','image/avif':'.avif','image/gif':'.gif'}[img.type];if(ext){const name=createHash('sha256').update(m.image).digest('hex').slice(0,20)+ext;await writeFile(path.join(imageCache,name),img.body);item.imageFile=name}}catch(err){console.warn(`Image unavailable for ${e.url}: ${err.message}`)}}
      delete item.image;cache[e.url]=item;
    }catch(err){console.warn(`Preview unavailable for ${e.url}: ${err.message}`);if(!item)item={url:e.url,publication:new URL(e.url).hostname,title:'',description:'',date:'',status:'unavailable'};}}
    const display={...item,...Object.fromEntries(['title','description','publication','date','project'].filter(k=>typeof e[k]==='string').map(k=>[k,e[k]]))};
    display.title=display.title||decodeURIComponent(new URL(e.url).pathname.split('/').filter(Boolean).pop()||'Published article').replace(/[-_]/g,' ');
    display.image=null;if(item.imageFile){try{await copyFile(path.join(imageCache,item.imageFile),path.join(out,'assets/previews',item.imageFile));display.image='/assets/previews/'+item.imageFile}catch{}}
    if(typeof e.image==='string'&&e.image.startsWith('/assets/')&&!e.image.includes('..'))display.image=e.image;
    results.push(display);
  }
  await writeFile(path.join(cacheDir,'previews.json'),JSON.stringify(cache,null,2));return results;
}
