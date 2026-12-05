// Tiny static server for DRIFTWARD: node serve.ts serves game/ at http://localhost:8080
import { createReadStream, statSync } from 'node:fs';
import { createServer } from 'node:http';
import { extname, join, normalize, resolve, sep } from 'node:path';
import { fileURLToPath } from 'node:url';
const root = resolve(fileURLToPath(new URL('./game', import.meta.url)));
const port = 8080;
const MIME = { '.html':'text/html; charset=utf-8', '.js':'text/javascript; charset=utf-8', '.css':'text/css; charset=utf-8', '.json':'application/json', '.png':'image/png', '.jpg':'image/jpeg' };
createServer((req,res)=>{ const url=new URL(req.url??'/','http://localhost'); let p=decodeURIComponent(url.pathname); if(p.endsWith('/')) p+='index.html'; const file=resolve(join(root,normalize(p))); if(file!==root && !file.startsWith(root+sep)){res.writeHead(403).end('forbidden');return;} try{ const s=statSync(file); if(!s.isFile()) throw 0; res.writeHead(200,{'content-type':MIME[extname(file)]??'application/octet-stream','content-length':s.size,'cache-control':'no-store'}); createReadStream(file).pipe(res);}catch{res.writeHead(404).end('not found');} }).listen(port,'127.0.0.1',()=>console.log('DRIFTWARD on http://localhost:'+port));
