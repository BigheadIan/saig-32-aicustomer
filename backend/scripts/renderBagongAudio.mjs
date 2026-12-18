// Build voice assets only for pinned, public hotel FAQ text. No guest or session input.
import { createHash } from 'node:crypto';
import { mkdir, readFile, writeFile } from 'node:fs/promises';
import { synthesize } from '../src/services/edgeTts.js';
import { speakClockTimes } from '../src/services/spokenTimeService.js';
import { faq, guestGuide, releaseId, simplify } from '../src/services/bagong.js';
const dir=new URL('../../admin/public/bagong-audio/',import.meta.url);
const guide=await guestGuide({
 region:{findFirst:async()=>({settings:{bagong:true,edition:releaseId}})},
 knowledgeBase:{findMany:async()=>faq}
},simplify);
const languages={
 en:{voice:'en-US-JennyNeural',greeting:'Welcome to Bagong House. How can I help you today?',unknown:'I can’t confirm that. Please check with reception. No service has been arranged.'},
 zh:{voice:'zh-CN-XiaoxiaoNeural',greeting:'您好，欢迎致电巴公房子。请问有什么可以帮您？',unknown:'暂无可核实的信息，请向前台确认。未安排任何服务。'}
};
const readOnly=process.argv.includes('--check');
const hash=v=>createHash('sha256').update(v).digest('hex');
const jobs=[],index={};
for(const [lang,{voice,greeting,unknown}] of Object.entries(languages)){
 const texts={greeting,unknown,...Object.fromEntries(guide.map(item=>[item.id,item[lang].answer.split('\n')[0].trim()]))};
 index[lang]={greeting,clips:{}};
 for(const [id,text] of Object.entries(texts)){
  if(!text||text.includes('://'))throw Error('Only public answer text is allowed');
  const line=lang==='zh'?speakClockTimes(text).replace(/點/g,'点').replace(/【([^】]+)】/g,'$1。').replace(/–/g,'到'):text;
  const file=lang+'-'+id+'-'+hash(voice+'\n'+line).slice(0,16)+'.mp3';
  jobs.push({voice,line,text,file,lang});
 }
}
if(!readOnly)await mkdir(dir,{recursive:true});
let cursor=0,failed=0;
async function render(){
 while(cursor<jobs.length){
  const {voice,line,text,file,lang}=jobs[cursor++];
  const path=new URL(file,dir);
  let data=await readFile(path).catch(()=>null);
  if(!data&&!readOnly){
   try{
    for(let attempt=0;attempt<3;attempt++){
     try { data=await synthesize(line,{voice,rate:'+0%'});break }
     catch(e){
      if(attempt===2)throw e;
      await new Promise(r=>setTimeout(r,2000*(attempt+1)));
     }
    }
    if(data.length<4500)throw Error('short clip');
    await writeFile(path,data);
   }catch(e){console.error('Could not render',file,e.code||e.name);failed++;continue}
  }
  if(!data||data.length<4500)throw Error('Missing clip: '+file);
  index[lang].clips[text]={file,sha256:hash(data)};
 }
}
await render();
if(failed)throw Error('Missing clips: '+failed);
for(const lang of Object.keys(index))index[lang].clips=Object.fromEntries(Object.entries(index[lang].clips).sort(([a],[b])=>a<b?-1:a>b?1:0));
const js='window.BagongAudio='+JSON.stringify(index,null,1)+';\n';
const manifest=new URL('index.js',dir);
if(readOnly){
 if(await readFile(manifest,'utf8')!==js)throw Error('Audio manifest mismatch');
}else await writeFile(manifest,js);
console.log('Verified public audio files:',jobs.length);
