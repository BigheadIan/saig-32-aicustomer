// Local reviewer sandbox: no production API, external packages, credentials or disk writes.
import http from 'node:http';
import {spawn} from 'node:child_process';
import { readFileSync } from 'node:fs';
import { issueToken, ownerId, services, places, requestData, publicTicket, transition } from './backend/src/services/bagongRequests.mjs';
const read=name=>readFileSync(new URL(name,import.meta.url),'utf8');
const records=JSON.parse(read('./backend/data/bagong32.json')).records;
const assets=new Map(['bagong-theme.css','bagong-theme.js','bagong-topics.js','bagong-service.css','bagong-service.js'].map(name=>['/'+name,read('./admin/public/'+name)]));
for(const name of ['guest.js','desk.js','preview.css'])assets.set('/'+name,read('./demo/'+name));
const main=read('./admin/public/bagong.html');
const guest=main.slice(0,main.indexOf('<section id="guest"'))+read('./demo/guest.html');
const desk=read('./demo/desk.html');
const rows=new Map();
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
   if(path==='/guide')return respond(200,records);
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
 if(path==='/desk/api'){
   const row=rows.get(input.number);
   if(input.action!=='list'){
     const change=row&&transition(row,input,'preview');
     if(!change)return fail(409);
     Object.assign(row,change,{updatedAt:new Date()});
   }
   return respond(200,{success:true,tickets:[...rows.values()].reverse().map(r=>({...publicTicket(r),description:r.description}))});
 }
 if(path!=='/api/widget/bagong-service')return fail(404);
 const token=req.headers.cookie?.match(/(?:^|;\s*)bg_preview=([a-f0-9]{64})(?:;|$)/)?.[1];
 const fresh=token||issueToken();
 const owner=ownerId(fresh);
 let current;
 if(input.action==='forget'){
   res.setHeader('Set-Cookie','bg_preview=; Max-Age=0; Path=/api/widget/bagong-service; HttpOnly; SameSite=Strict');
   return respond(200,{success:true,tickets:[]});
 }
 if(input.action==='create'){
   if(!token)return fail(409,'COOKIES');
   const next=requestData(input,owner);
   if(!next)return fail(422);
   const prev=rows.get(next.caseNumber);
   if(prev&&(prev.owner!==owner||prev.description!==next.description))return fail(409,'CONFLICT');
   if(!prev&&rows.size>=200)return fail(429,'LIMIT');
   if(!prev)rows.set(next.caseNumber,{...next,owner,updatedAt:new Date()});
   current=publicTicket(rows.get(next.caseNumber));
 }else if(input.action!=='list')return fail(400);
 res.setHeader('Set-Cookie','bg_preview='+fresh+'; Max-Age=86400; Path=/api/widget/bagong-service; HttpOnly; SameSite=Strict');
 const tickets=[...rows.values()].reverse().filter(r=>r.owner===owner).slice(0,20).map(publicTicket);
 return respond(200,{success:true,services,places,current,tickets});
});
server.listen(3200,process.argv.includes('--container')?'0.0.0.0':'127.0.0.1',()=>{
 if(process.argv.includes('--open')){
   const command=process.platform==='darwin'?'open':process.platform==='win32'?'explorer.exe':'xdg-open';
   const child=spawn(command,[origin+'/'],{stdio:'ignore',detached:true});
   child.on('error',()=>console.log('请在浏览器中打开下方链接。'));
   child.unref();
 }
 console.log('Bagong House · 本地体验（仅限模拟资料）\n住客：'+origin+'/\n客服：'+origin+'/desk\nCtrl+C 停止，数据随进程清空。');
});
