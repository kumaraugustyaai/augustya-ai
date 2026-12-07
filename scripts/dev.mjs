import http from 'node:http';
import path from 'node:path';
import { stat, readFile } from 'node:fs/promises';
import { build, root } from './build.mjs';
if(!process.argv.includes('--dist'))await build();
const out=path.join(root,'dist'),port=Number(process.env.PORT)||4173;
const types={'.html':'text/html; charset=utf-8','.css':'text/css; charset=utf-8','.js':'text/javascript; charset=utf-8','.json':'application/json','.svg':'image/svg+xml','.webp':'image/webp','.png':'image/png','.jpg':'image/jpeg','.avif':'image/avif','.ttf':'font/ttf','.pdf':'application/pdf'};
http.createServer(async(req,res)=>{try{
 const url=new URL(req.url,'http://localhost');let file=path.resolve(out,'.'+decodeURIComponent(url.pathname));if(file!==out&&!file.startsWith(out+path.sep)){res.writeHead(403);res.end();return;}
 let info;try{info=await stat(file)}catch{}
 if(info?.isDirectory())file=path.join(file,'index.html');
 let body;try{body=await readFile(file)}catch{file=path.join(out,'404.html');body=await readFile(file);res.statusCode=404;}
 res.setHeader('Content-Type',types[path.extname(file)]||'application/octet-stream');res.setHeader('X-Content-Type-Options','nosniff');res.setHeader('Cache-Control','no-store');res.end(req.method==='HEAD'?undefined:body);
 }catch{res.writeHead(400);res.end('Bad request');}}).listen(port,'127.0.0.1',()=>console.log(`Portfolio: http://localhost:${port}\nRe-run npm run build after content changes, then refresh. Ctrl+C to stop.`));
