import { readFile, readdir, stat } from 'node:fs/promises';
import path from 'node:path';
import { root } from './build.mjs';
const out=path.join(root,'dist');
async function walk(dir){let result=[];for(const entry of await readdir(dir,{withFileTypes:true})){const p=path.join(dir,entry.name);if(entry.isDirectory())result.push(...await walk(p));else result.push(p)}return result}
const files=await walk(out),htmls=files.filter(p=>p.endsWith('.html'));let errors=[];
for(const file of htmls){const text=await readFile(file,'utf8');if((text.match(/<h1\b/g)||[]).length!==1)errors.push(`${file}: h1 count`);const ids=[...text.matchAll(/\bid="([^"]+)"/g)].map(m=>m[1]);if(new Set(ids).size!==ids.length)errors.push(`${file}: duplicate IDs`);if(/#lab|demo-dialog|lab-canvas/.test(text))errors.push(`${file}: removed playground remains`);
 for(const m of text.matchAll(/(?:href|src)="([^"]+)"/g)){const v=m[1];if(/^(https?:|mailto:|data:)/.test(v))continue;const [pathname,hash]=v.split('#');let target=pathname.startsWith('/')?path.join(out,pathname):pathname?path.join(path.dirname(file),pathname):file;try{if((await stat(target)).isDirectory())target=path.join(target,'index.html');await stat(target);if(hash&&target.endsWith('.html')){const body=await readFile(target,'utf8');if(!body.includes(`id="${hash}"`))errors.push(`${file}: missing fragment ${v}`)}}catch{errors.push(`${file}: missing asset ${v}`)}}
}
const projects=JSON.parse(await readFile(path.join(root,'content/projects.json')));if(projects.length!==5)errors.push('Expected only the five supplied projects.');
for(const p of projects)if(!p.stages?.length||!p.limitation||!p.economics)errors.push(`Missing walkthrough or scope: ${p.slug}`);
if(files.some(f=>/\.openai|\.git\//.test(f)))errors.push('Hosting identity or git data in output');
if(errors.length)throw new Error(errors.join('\n'));console.log(`PASS: ${htmls.length} HTML pages, links, assets, anchors, walkthroughs, and five-project scope.`);
