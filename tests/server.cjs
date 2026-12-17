const http=require('node:http'),fs=require('node:fs'),path=require('node:path');
const root=path.resolve(__dirname,'../docs'),prefix='/Data-consulting-business/';
const mime={'.webp':'image/webp','.jpg':'image/jpeg','.json':'application/json; charset=utf-8','.md':'text/markdown; charset=utf-8','.csv':'text/csv; charset=utf-8','.sql':'text/plain; charset=utf-8','.txt':'text/plain; charset=utf-8','.html':'text/html; charset=utf-8','.js':'text/javascript; charset=utf-8','.css':'text/css; charset=utf-8','.svg':'image/svg+xml','.xml':'application/xml'};
http.createServer((req,res)=>{let pathname;try{pathname=decodeURIComponent(new URL(req.url,'http://localhost').pathname)}catch{res.writeHead(400).end();return}if(!pathname.startsWith(prefix)){res.writeHead(404).end();return}
let file=path.resolve(root,pathname.slice(prefix.length)||'index.html');
if(!path.extname(file)&&fs.existsSync(file+'.html'))file+='.html';
if(!file.startsWith(root+path.sep)||!mime[path.extname(file)]||!fs.existsSync(file)||!fs.statSync(file).isFile()){res.writeHead(404).end();return}
const headers=Object.fromEntries(fs.readFileSync(path.join(root,'_headers'),'utf8').split('\n').filter(line=>/^\s+[\w-]+:/.test(line)).map(line=>{const i=line.indexOf(':');return [line.slice(0,i).trim(),line.slice(i+1).trim()]}));
res.writeHead(200,{'Content-Type':mime[path.extname(file)],...headers});fs.createReadStream(file).pipe(res)
}).listen(4173,'127.0.0.1');
