// Run in the integrated host. These read-only fixtures need no model or API key.
import assert from 'node:assert/strict';
import { DESK, HOTEL, deskSuggestion, faq, releaseId, guestGuide, simplify } from '../src/services/bagong.js';

const rows=faq.map(row=>({...row,id:row.faqCode}));
let messages=[], edition=releaseId, candidates=rows;
const db={
 region:{findFirst:async({where})=>{
  assert.equal(where.id,DESK);assert.equal(where.tenantId,HOTEL);
  return {settings:{bagong:true,edition}};
 }},
 message:{findMany:async ({where,take})=>{
  assert.equal(where.senderType,'CUSTOMER');
  assert.equal(where.conversation.regionId,DESK);assert.equal(where.conversationId,'test');
  return messages.slice(0,take);
 }},
 knowledgeBase:{findMany:async ({where})=>{
  assert.equal(where.tenantId,HOTEL);assert.equal(where.status,'ACTIVE');
  return candidates.filter(r=>where.faqCode.in.includes(r.faqCode));
 }}
};
const reply=async (...texts)=>{
 messages=texts.map((content,i)=>({id:'guest-'+i,contentType:'TEXT',content}));
 const answer=await deskSuggestion(db,'test');
 assert(!('customerMessage' in answer));
 return answer;
};
const guide=await guestGuide(db,simplify);
assert.equal(guide.length,44);
for(const entry of guide)for(const lang of ['zh','en']){
 const {question,answer}=entry[lang];
 const data=await reply(question);
 assert.equal(data.kind,'knowledge');
 assert.equal(data.suggestedReply,answer);
 assert.equal(data.matchedFAQs[0].faqCode,'BG-'+entry.id+'-'+lang);
}
const marker='前台协助 / Reception';
assert.equal((await reply()).reason,'waiting');
assert.equal((await reply(marker)).kind,'welcome');
assert.match((await reply(marker,'What time is breakfast?')).suggestedReply,/7:00/);
assert.equal((await reply('Could I have a pink umbrella?','What time is breakfast?')).kind,'clarify');
assert.equal((await reply('其他咨询 / Other enquiry','When was Bagong House built?')).kind,'clarify');
assert.equal((await reply('passport ID-BLOCK-TEST')).reason,'restricted');
const target=rows.find(row=>row.faqCode==='BG-breakfast-zh');
for(const changes of [{tenantId:'different'},{status:'INACTIVE'},{answer:'Unpublished change'},{reviewStatus:'REJECTED'}]){
 candidates=[{...target,...changes}];
 assert.equal((await reply(target.question)).kind,'clarify');
}
candidates=[target];edition='unpublished-edition';
assert.equal((await reply(target.question)).kind,'clarify');
candidates=[{...target,reviewStatus:'APPROVED',answer:'Approved reply'}];
assert.equal((await reply(target.question)).suggestedReply,'Approved reply');
console.log('PASS 88 bilingual suggestions, handoff, no match, privacy, tenant scope and publication controls');
