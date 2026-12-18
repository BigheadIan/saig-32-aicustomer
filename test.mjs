import {createHash} from 'node:crypto';
import fs from 'node:fs';
import vm from 'node:vm';
import assert from 'node:assert/strict';
const read=f=>fs.readFileSync(new URL(f,import.meta.url),'utf8');
const {records,sources}=JSON.parse(read('./backend/data/bagong32.json'));
const questions=JSON.parse(read('cases.json'));
const context={window:{}};
vm.runInNewContext(read('./admin/public/bagong-topics.js'),context);
const topic=context.window.bagongTopic;
assert.equal(records.length,44);
const {detectLanguage,initial}=context.window.bagongQuestions;
for(const lang of ['zh','en'])assert.equal(new Set(initial(lang)).size,5);
assert.equal(detectLanguage('When was 巴公房子 built?'),'en');
assert.equal(detectLanguage('有 Wi-Fi 嗎？'),'zh');
assert.equal(topic('Live agent','en'),'human agent');
assert.equal(topic('Live agent','zh'),'转人工');
for (const row of records){
 for (const lang of ['zh','en']){
   const q=row['q'+lang];assert.equal(topic(q),q);
   assert.equal(topic(q,lang==='zh'?'en':'zh'),row[lang==='zh'?'qen':'qzh']);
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
for (const probe of ['护 照', '證件', 'passport', '１２３４５６７８９', '身\u200b份证'])assert(context.window.bagongQuestions.privateText(probe));
assert.equal(context.window.bagongQuestions.privateText('The reading light flickers.'),false);
assert.equal(topic('passport ID-BLOCK-TEST'),'No ID');
assert.equal(topic('transfer to a human'),'human agent');
console.log('PASS: 88 canonical, 20 paraphrases, source labels, privacy, human intent');

const {wantsHuman}=context.window.bagongQuestions;
for(const text of ['I need real person','I need a real person please','Can I speak to a human?', 'I want to speak with an agent','Please connect me to reception','I’d like to talk to a real person','live agent','human agent','转人工','转接真人客服','請轉真人','聯絡前台','我需要一位真人','找客服','转前台','我想跟真人通話']){
 assert.equal(wantsHuman(text),true,text);
}
for(const text of ["I don't want to speak to a human","I didn’t ask to speak to a human",'I need real estate info','Where is the front desk?','Is there a real person in the story?','How can I contact reception?','This is a complaint','Can I speak to someone about breakfast?','What time is breakfast?', '不要轉真人','亏了，我要投诉','我不想找人工','我要前台电话','怎么联系前台','不用转人工','我只想了解真人故事','转人工 passport','']){
 assert.equal(wantsHuman(text),false,text);
}
console.log('PASS explicit transfer and negative cases');

vm.runInNewContext(read('./admin/public/bagong-audio/index.js'),context);
for(const lang of ['en','zh']){
 const {greeting,clips}=context.window.BagongAudio[lang];
 assert.ok(clips[greeting]);
 const expected=new Set(['greeting','unknown',...records.map(r=>r.id)]);
 for(const {file,sha256} of Object.values(clips)){
  assert.ok(file.startsWith(lang+'-')&&file.endsWith('.mp3'));
  assert.ok(expected.delete(file.slice(3,-21)),file);
  const data=fs.readFileSync(new URL('./admin/public/bagong-audio/'+file,import.meta.url));
  assert.equal(createHash('sha256').update(data).digest('hex'),sha256);
 }
 assert.equal(expected.size,0);
}
console.log('PASS: bilingual greetings, fallback and 88 answer audio checksums');

// Playback sequencing with neither speechSynthesis nor an active microphone.
// Drive the callbacks ourselves; a stalled or failed greeting must not open the mic.
for(const code of ['zh','en']){
 const elements=new Map();
 function element(id){
  if(!elements.has(id))elements.set(id,{dataset:{}});
  return elements.get(id);
 }
 const panel=element('#voicePanel'), audio=context.window.BagongAudio[code];
 const document={body:element('body'),querySelector:element,addEventListener(){}};
 const window={BagongAudio:context.window.BagongAudio,BagongUI:{language:()=>code},addEventListener(){}};
 const ticks=[], clips=[];let transferred=0;
 vm.runInNewContext(read('./admin/public/bagong-voice.js'),{
  window,document,AbortController,clearTimeout,
  setTimeout(fn,ms){assert.equal(ms,280);ticks.push(fn)}
 });
 const {open,close,read:play,setPlayer}=window.BagongVoice;
 setPlayer((clip,done)=>{clips.push({clip,done});return ()=>done(false)});
 const flush=()=>new Promise(r=>setImmediate(r));
 const call={canCall:true,transfer(){transferred++}};
 open(call);
 assert.equal(panel.dataset.state,'greeting');
 assert.equal(clips[0].clip.file,audio.clips[audio.greeting].file);
 clips[0].done(false);await flush();
 assert.equal(panel.dataset.state,'error');
 assert.equal(ticks.length,0);
 assert.equal(element('#voiceMic').textContent,code==='zh'?'重新播放':'Replay');
 element('#voiceMic').onclick();
 assert.equal(clips[1].clip,clips[0].clip);
 clips[1].done(true);await flush();
 assert.equal(ticks.length,1);
 close();ticks.shift()();await flush();
 assert.equal(panel.hidden,true);
 assert.equal(transferred,0);
 const [answer,clip]=Object.entries(audio.clips).find(([,c])=>c.file.startsWith(code+'-breakfast-'));
 const result=play(answer+'\nSource: https://example.org',code);
 assert.equal(clips[2].clip,clip);clips[2].done(true);assert.equal(await result,true);
 open(call);element('#voiceHuman').onclick();await flush();
 assert.equal(transferred,1);assert.equal(panel.hidden,true);assert.equal(ticks.length,0);
}
console.log('PASS: no native speech, bilingual greeting, retry, hangup, replay, explicit transfer');
