// Integrated host fixtures. No network, credentials, resident data or model required.
import assert from 'node:assert/strict';
import {understand,translateLines,scrub} from '../src/services/bagongDialogue.js';
import {faq,releaseId,guestGuide,simplify} from '../src/services/bagong.js';
const catalog=await guestGuide({region:{findFirst:async()=>({settings:{bagong:true,edition:releaseId}})},knowledgeBase:{findMany:async()=>faq}},simplify);
assert.equal(catalog.length,44);
for(const row of catalog) for(const language of ['zh','en']){
 const got=await understand({catalog,message:row[language].question});
 assert.equal(got.via,'catalog');
 for(const target of ['zh','en'])assert.equal(got.answers[target],row[target].answer);
}
const history=Array.from({length:6},(_,i)=>({question:String(i),ids:['breakfast']}));
const fixture=async (message,plan,opts={})=>{
 let input;
 const result=await understand({catalog,message,history,fallback:[],model:async(_,v)=>{input=v;return plan},...opts});
 if(input)assert.deepEqual(input.history,(opts.history||history).slice(-4));
 return result;
};
const answer={action:'answer',ids:['breakfast'],questionZh:'那九点半呢？',questionEn:'What about 9:30?'};
for(const [id,clock,expected] of [['breakfast','06:30','before breakfast'],['breakfast','09:30','within breakfast'],['breakfast','10:00','closing time'],['breakfast','10:30','after breakfast'],['checkin','14:00','before check-in'],['checkout','13:00','after the check-out']]){
 const got=await fixture('How about '+clock+'?',{...answer,ids:[id],guestClock:clock,clockQuote:clock},{history:[{question:id,ids:[id]}]});
 assert.equal(got.via,'model+context');assert(got.answers.en.includes(expected),got.answers.en);
 assert(got.answers.zh.includes('示例'));
}
const unrelated=await fixture('那我呢',{...answer,guestClock:'09:30',clockQuote:'九点半'});
assert(!unrelated.answers.zh.includes('09:30'));
const multi=await fixture('Both?',{...answer,ids:['breakfast','history']});
assert.match(multi.answers.en,/breakfast/i);assert.match(multi.answers.en,/wuhan.gov.cn/);
for(const plan of [{action:'answer',ids:['alien']},{action:'answer',ids:[]},{action:'transfer',ids:[]},null]){
 const result=await fixture('What is the access code?',plan);
 assert.equal(result.via,'fallback');assert.equal(result.action,'unknown');
}
for(const action of ['unknown','clarify','social']){
 const result=await fixture('A new question',{action,ids:[]});
 assert.equal(result.action,action);assert.equal(result.via,'model');
}
assert.equal((await fixture('Pool?',{...answer,ids:['facilities']})).incomplete,true);
assert.equal((await fixture('unknown',{...answer,ids:['history']},{catalog:catalog.filter(e=>e.id!=='history')})).action,'unknown');
assert.equal((await fixture('when is breakfast?',null,{fallback:['breakfast'],model:async()=>{throw Error('timeout')}})).ids[0],'breakfast');
assert(!scrub('room 312, my name is Jane').includes('312'));
assert(!scrub('请查我订的特殊安排',['特殊安排']).includes('特殊安排'));
assert.deepEqual(await translateLines(['你好'],'en',async()=>({lines:['Hello']})),['Hello']);
assert.deepEqual(await translateLines(['你好'],'en',async()=>({lines:['https://example.org']})),[null]);
await assert.rejects(translateLines(['你好'],'en',async()=>({lines:[]})));
console.log('PASS: 88 questions, bilingual answers, 4-turn limit, time comparisons, evidence gate, unknowns, privacy and translation contracts');

const wrong={...answer,ids:['checkin'],guestClock:'10:30',clockQuote:'10:30',questionZh:'可以入住吗？'};
for (const q of ['What if I get there at 10:30 am?', 'How about 10:30?', '那十点半呢？','那十點半呢？','那上午10:30呢？']){
 const result=await fixture(q,wrong);
 assert.deepEqual(result.ids,['breakfast'],q);assert.match(result.answers.en,/after breakfast/);
 assert(!result.questions.zh.includes('入住'));
}
const change=await fixture('Can I check in at 10:30?',wrong);
assert.deepEqual(change.ids,['checkin']);
const noHistory=await fixture('What about 10:30?',{action:'clarify',ids:[]},{history:[]});
assert.equal(noHistory.action,'clarify');
assert.deepEqual((await fixture('那晚上九点半呢？',wrong)).answers.zh.includes('21:30'),true);
console.log('PASS: time-only follow-up across languages, explicit change of topic, isolated context');

const repeated=await fixture('What if I get there at 10:30 am?',{...answer,guestClock:'10:30',clockQuote:'10:30',questionZh:'早餐几点供应？',questionEn:'What time is breakfast served?'});
assert.match(repeated.questions.zh,/10:30/);assert.match(repeated.questions.en,/10:30/);
assert.match(repeated.answers.en,/after breakfast/);
console.log('PASS: translated time follow-up cannot silently repeat the previous question');
