import http from 'node:http';
import { readFile, stat } from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const root=path.resolve(path.dirname(fileURLToPath(import.meta.url)),'..');
const port=Number(process.env.PORT||8123);
const mime={'.html':'text/html; charset=utf-8','.js':'text/javascript; charset=utf-8','.css':'text/css; charset=utf-8','.json':'application/json; charset=utf-8'};
const server=http.createServer(async(req,res)=>{
  try{
    let pathname=new URL(req.url,'http://localhost').pathname;
    if(pathname==='/') pathname='/index.html';
    const target=path.resolve(root,'.'+pathname);
    if(!target.startsWith(root)) throw new Error('bad path');
    const info=await stat(target); if(!info.isFile()) throw new Error('not file');
    const body=await readFile(target); res.writeHead(200,{'content-type':mime[path.extname(target)]||'application/octet-stream','cache-control':'no-store'});res.end(body);
  }catch{ res.writeHead(404);res.end('not found'); }
});
server.listen(port,'127.0.0.1',()=>console.log(`serving http://127.0.0.1:${port}`));
