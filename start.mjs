// Loopback only: the local demo desk has no production authentication.
import { openStore } from './backend/preview-store.mjs';
import http from 'node:http';
import {spawn} from 'node:child_process';
import { readFileSync } from 'node:fs';
import { issueToken, ownerId, services, places, requestData } from './backend/src/services/bagongRequests.mjs';
const read=name=>readFileSync(new URL(name,import.meta.url),'utf8');
const {records,sources}=JSON.parse(read('./backend/data/bagong32.json'));
const guide=records.map(row=>({...row,citation:sources[row.source]}));
const assets=new Map(['bagong-theme.css','bagong-theme.js','bagong-topics.js','bagong-service.css','bagong-service.js'].map(name=>['/'+name,read('./admin/public/'+name)]));
for(const name of ['guest.js','desk.js','preview.css'])assets.set('/'+name,read('./demo/'+name));
const main=read('./admin/public/bagong.html');
const guest=main.slice(0,main.indexOf('<section id="guest"'))+read('./demo/guest.html');
const desk=read('./demo/desk.html');
const store=openStore();
const host='127.0.0.1:3200';
const origin='http://'+host;
const server=http.createServer(async(req,res)=>{
 const respond=(status,body,mime='application/json')=>{
   res.writeHead(status,{'Content-Type':mime+'; charset=utf-8','Cache-Control':'no-store','X-Content-Type-Options':'nosniff',
     'Content-Security-Policy':"default-src 'self'; style-src 'self' 'unsafe-inline'; script-src 'self' 'unsafe-inline'; frame-ancestors 'none'; base-uri 'none'; form-action 'self'; object-src 'none'"});
   res.end(mime==='application/json'?JSON.stringify(body):body);
 };
 const fail=(code,error='INVALID')=>respond(code,{success:false,error});
 if(req.headers.host!==host)return fail(403);
 const path=req.url.split('?')[0];
 if(req.method==='GET'){
   if(path==='/'||path==='/desk')return respond(200,path==='/'?guest:desk,'text/html');
   if(path==='/guide')return respond(200,guide);
   if(path==='/favicon.ico')return respond(204,'','text/plain');
   if(assets.has(path))return respond(200,assets.get(path),path.endsWith('css')?'text/css':'text/javascript');
   return fail(404);
 }
 if(req.method!=='POST'||req.headers.origin!==origin||req.headers['x-bagong-service']!=='1'||
   !req.headers['content-type']?.startsWith('application/json'))return fail(403);
 let input;
 try{
   let body='';req.setEncoding('utf8');
   for await (const chunk of req){body+=chunk;if(body.length>4096)return fail(413)}
   input=JSON.parse(body);if(!input||typeof input!=='object')return fail(400);
 }catch{return fail(400)}
 try {
 if(path==='/desk/chat'){
   const result=store.chat(null,input);
   return result?respond(200,result):fail(409);
 }
 if(path==='/desk/api'){
   if(input.action!=='list'&&!store.patch(input))return fail(409);
   return respond(200,{success:true,tickets:store.all()});
 }
 if(!['/api/widget/bagong-service','/api/widget/bagong-service/chat'].includes(path))return fail(404);
 const token=req.headers.cookie?.match(/(?:^|;\s*)bg_preview=([a-f0-9]{64})(?:;|$)/)?.[1];
 const fresh=token||issueToken();
 const owner=ownerId(fresh);
 if(path.endsWith('/chat')){
   if(!token)return fail(409,'COOKIES');
   const result=store.chat(owner,input);
   return result?respond(200,result):fail(409);
 }
 let current;
 if(input.action==='forget'){
   if(token)store.chat(owner,{action:'end'});
   res.setHeader('Set-Cookie','bg_preview=; Max-Age=0; Path=/api/widget/bagong-service; HttpOnly; SameSite=Strict');
   return respond(200,{success:true,tickets:[]});
 }
 if(input.action==='create'){
   if(!token)return fail(409,'COOKIES');
   const next=requestData(input,owner);
   if(!next)return fail(422);
   current=store.create(owner,next);
   if(!current)return fail(409,'CONFLICT');
 }else if(input.action!=='list')return fail(400);
 res.setHeader('Set-Cookie','bg_preview='+fresh+'; Max-Age=86400; Path=/api/widget/bagong-service; HttpOnly; SameSite=Strict');
 return respond(200,{success:true,services,places,tickets:store.list(owner),current});
 } catch { return fail(503,'STORAGE'); }
});
server.listen(3200,process.argv.includes('--container')?'0.0.0.0':'127.0.0.1',()=>{
 if(process.argv.includes('--open')){
   const command=process.platform==='darwin'?'open':process.platform==='win32'?'explorer.exe':'xdg-open';
   const child=spawn(command,[origin+'/'],{stdio:'ignore',detached:true});
   child.on('error',()=>console.log('请在浏览器中打开下方链接。'));
   child.unref();
 }
 console.log('SQLite · .local/bagong.sqlite · tickets: '+store.count());
 console.log('Bagong House · 本地体验（仅限模拟资料）\n住客：'+origin+'/\n客服：'+origin+'/desk\nCtrl+C 停止，重启后保留服务单。');
});
