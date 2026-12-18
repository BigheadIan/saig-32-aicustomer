import fs from 'node:fs';
import vm from 'node:vm';
import assert from 'node:assert/strict';
const read=f=>fs.readFileSync(new URL(f,import.meta.url),'utf8');
const {records,sources}=JSON.parse(read('./backend/data/bagong32.json'));
const questions=JSON.parse(read('cases.json'));
const context={window:{}};
vm.runInNewContext(read('./admin/public/bagong-topics.js'),context);
const topic=context.window.bagongTopic;
assert.equal(records.length,32);
for (const row of records){
 for (const lang of ['zh','en']){
   const q=row['q'+lang];assert.equal(topic(q),q);
   assert(row[lang].length>10);
   if(row.source==='D')assert.match(row[lang],/自[拟擬]|Sample policy|Draft guidance/);
   else assert(sources[row.source].url.startsWith('https://'));
 }
}
for(const c of questions){
 const [key,lang]=c.topic.split('-');
 const r=records.find(x=>x.id===key);assert.equal(topic(c.question),r['q'+lang]);
 assert.match(r[lang],new RegExp(c.expect,'is'));
}
assert.equal(topic('passport ID-BLOCK-TEST'),'No ID');
assert.equal(topic('transfer to a human'),'human agent');
console.log('PASS: 64 canonical, 20 paraphrases, source labels, privacy, human intent');
