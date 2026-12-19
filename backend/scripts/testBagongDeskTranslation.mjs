import assert from 'node:assert/strict';
import express from 'express';
import { once } from 'node:events';
import { deskTranslator } from '../src/services/bagongDeskTranslate.js';

const conversation={id:'guest1',regionId:'cs_bagong_desk',source:'WEB',status:'ASSIGNED',assignedAgentId:'a1'};
const customer={id:'q1',senderType:'CUSTOMER',conversationId:'guest1',contentType:'TEXT',content:'Could I borrow a tripod?'};
const db={
 conversation:{findFirst:async ({where})=>{
  assert.deepEqual(where.region,{tenantId:'cs_bagong',isActive:true,tenant:{code:'cs_bagong',industry:'hotel',isActive:true}});
  return Object.keys(conversation).every(k=>conversation[k]===where[k])?conversation:null;
 }},
 message:{findFirst:async({where})=>['id','senderType','conversationId','contentType'].every(k=>where[k]===customer[k])?customer:null},
 tenantPrivacySetting:{findUnique:async()=>({terms:[]})}
};
const app=express();
let calls=0, answer='我能借一个三脚架吗？', last;
app.use(express.json(),(req,res,next)=>{req.user={userId:req.get('user')||'a1',role:'AGENT',regionId:req.get('region')||'cs_bagong_desk'};next()});
app.post('/api/agent/conversation/:conversationId/translate',deskTranslator({db,getModel:()=>async(_,input)=>{
 calls++;last=input.lines[0];if(!answer)throw Error('unavailable');return {lines:[answer]};
}}));
const srv=app.listen(0,'127.0.0.1');await once(srv,'listening');
try {
 const url='http://127.0.0.1:'+srv.address().port+'/api/agent/conversation/guest1/translate';
 async function test(body,status,headers={}) {
   const res=await fetch(url,{method:'POST',body:JSON.stringify(body),headers:{'content-type':'application/json',...headers}});
   assert.equal(res.status,status,JSON.stringify(body));assert.match(res.headers.get('cache-control'),/no-store/);
   const data=await res.json();assert.equal(data.success,status===200);if(data.success)assert.equal(data.translation,answer);
 }
 const q={messageId:'q1'},draft={draft:'我帮您确认一下。'};
 await test(q,200);assert.equal(last,customer.content);
 answer='Let me check for you.';await test(draft,200);
 await test(q,403,{user:'a2'});await test(q,403,{region:'other'});
 await test({messageId:'other'},404);await test({...draft,...q},400);
 await test({draft:'护照号 1234567'},422);await test({draft:'房号 301'},422);
 await test({draft:'预订'.repeat(451)},422);await test({draft:'hello'},422);
 assert.equal(calls,2);answer=null;await test(draft,503);
 answer='中文';await test(draft,502);answer='...';await test(draft,502);
 answer='http://example.com';await test(draft,502);
 assert.equal(customer.content,'Could I borrow a tripod?');
 console.log('14 HTTP cases passed; 200 in both directions, mock model, no writes');
}finally{srv.close()}
