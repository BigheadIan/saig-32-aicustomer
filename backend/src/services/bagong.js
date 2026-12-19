import { textEvidence } from './bagongText.mjs';
import { scrub, understand, translateLines } from './bagongDialogue.js';
import { Converter } from 'opencc-js/t2cn';
export const simplify = Converter({from:'tw',to:'cn'});
import fs from 'node:fs';
import { createHash } from 'node:crypto';
import { getOrCreateConversation, saveMessage, saveBotMessageIfOwned } from './conversationService.js';
import { getOrCreateWidgetCustomer } from './widgetTesterService.js';


export const HOTEL = 'cs_bagong';
export const DESK = HOTEL + '_desk';
const {records, sources} = JSON.parse(fs.readFileSync(new URL('../../data/bagong32.json',import.meta.url),'utf8'));
const digest = s => createHash('sha256').update(s).digest('hex');
export const faq = records.flatMap(r=>['zh','en'].map(lang=>{
 const source=sources[r.source];
 const citation=source.url ? '\n'+(lang==='en'?'Source: '+source.en:'出处：'+source.title)+' · '+source.date+'\n'+source.url : '';
 return {tenantId:HOTEL,faqCode:'BG-'+r.id+'-'+lang,category:(r.type==='demo'?'自拟须知 · Draft':'公开资料 · Public')+' / '+lang,
 question:r['q'+lang],answer:r[lang]+citation,keywords:r.pattern.split('|').filter(w=>/^[\p{L} -]+$/u.test(w)),
 source:source.url || '自拟住宿须知 v1 · 未经酒店确认',status:'ACTIVE',reviewStatus:'PENDING'};
}));
const byCode=new Map(faq.map(row=>[row.faqCode,digest(JSON.stringify([row.question,row.answer,row.source]))]));
// Only this pinned bilingual edition may be shown as the sample guide.
// Draft edits are not published. A supervisor-approved replacement wins.
export const releaseId = digest(JSON.stringify([...byCode]));
export const firstEdition=digest(JSON.stringify([...byCode].slice(0,64)));
export const starters=['checkin','breakfast','facilities','metro','history'];
export function initialQuestions(lang='zh'){
 return starters.map(id=>records.find(r=>r.id===id)['q'+lang]);
}
export function published(row,edition) {
 return row.tenantId===HOTEL && row.status==='ACTIVE' && byCode.has(row.faqCode) &&
  (row.reviewStatus==='APPROVED' || ((edition===releaseId || (edition===firstEdition && faq.slice(0,64).some(q=>q.faqCode===row.faqCode))) && row.reviewStatus==='PENDING' && digest(JSON.stringify([row.question,row.answer,row.source]))===byCode.get(row.faqCode)));
}
const sensitive=/\b(?=[a-z0-9]{7,}\b)(?:[a-z]*\d){3}[a-z0-9]*\b|证件|證件|身[份分][证證]|护照|護照|passport|\bID\b|[0-9]{5}|(?:\d[\s._-]*){6}|@/iu;
export function privateText(text){
 const filtered=text.normalize('NFKC').replace(/\p{Cf}/gu,'');
 return sensitive.test(filtered) || /证件|證件|身[份分][证證]|[护護]照|passport|(?:\d\D{0,3}){6}/iu.test(filtered.replace(/[\s._-]/g,''));
}
export function detectLanguage(q,previous='zh'){
 const clean=String(q).normalize('NFKC').trim();
 const noNames=clean.replace(/巴公房子|黎[黃黄]陂路|大智路|武[汉漢]|咸安坊/g,'');
 if(/[\u3400-\u9fff]/.test(noNames))return 'zh';
 if(/^(wi[ -]?fi|ok|hi|hello|\d+)$/i.test(clean))return previous;
 if(/[a-z]{2}/i.test(noNames))return 'en';
 return /[\u3400-\u9fff]/.test(clean)?'zh':previous;
}
// A reference to reception, a complaint or an ASR failure isn't consent to call.
export function wantsHuman(raw) {
 const q=String(raw||'').normalize('NFKC').toLowerCase().replace(/[’‘]/g,"'").replace(/[，。！？,.!?;:]/g,' ').replace(/\s+/g,' ').trim();
 if(!q||privateText(q))return false;
 if(/\b(no|not|never|don'?t|didn'?t|doesn'?t|wouldn'?t|can'?t|stop|cancel|without|avoid|instead of|how (do|can|would)|if i)\b/.test(q))return false;
 const chinese=q.replace(/\s/g,'');
 if(/不[想用必需希望要转轉叫打找]|[别別][转轉接幫帮]|取消|[无無]需|怎[么麼]|如何|假如|如果|[电電][话話][号號]|[号號][码碼]|地址/.test(chinese))return false;
 if(/^(请|請|帮我|幫我|麻烦|麻煩)?(真人|人工|人工客服|真人客服|客服人员|客服人員|前台人工)(谢谢|謝謝)?$/.test(chinese))return true;
 const request=/(?:转接?|轉接?|接通|联系|聯繫|聯絡|联络|想[找跟和要]|我要|需要|叫|找|让|讓)(?:我|到|给|給|一?位|一下|个|個|一个|一個|酒店|的){0,4}(?:真人(?:客服)?|人工(?:客服)?|前台|前臺|柜台|櫃台|客服(?:人员|人員)?)(?:接听|接聽|接手|接一下|服务|服務|说话|說話|通话|通話|可以吗|可以嗎|谢谢|謝謝|吧|一下|服务员|服務員|好嗎|好吗)*$/;
 if(request.test(chinese))return true;
 const who='(?:(?:a|an|the|your) )?(?:(?:real|live|human) )?(?:agent|person|human|representative|operator|receptionist|staff member|customer service|front desk|reception|someone real|someone from reception)';
 const direct="(?:(?:i |we )?(?:need|want|would like)|i'?d like|can i (?:have|get)|get me|(?:connect|transfer|put|switch|pass|send|route)(?: me)?(?: through)?(?: to)?|(?:talk|speak|chat)(?:ing)? (?:to|with)|call|contact|reach)";
 return new RegExp('(?:^|\\b)'+direct+' '+who+'(?: now| please| thanks| thank you| right now| if possible| for me| instead| about .*)*$').test(q)
   || /^(?:please )?(?:live agent|human agent|real person|real human|human|operator|agent|receptionist|customer service)(?: please| now| thanks)?$/.test(q);
}
export function classify(raw) {
 const q=String(raw||'').normalize('NFKC').trim().slice(0,500);
 const lang=detectLanguage(q);
 if(privateText(q))return {lang,kind:'privacy',ids:[]};
 if(wantsHuman(q))return {lang,kind:'transfer',ids:[]};
 const key=text=>text.normalize('NFKC').trim().toLowerCase().replace(/[?!.。]+$/u,'');
 const exact=records.find(r=>[r.qzh,r.qen].some(v=>key(v)===key(q)));
 const ids=exact?[exact.id]:records.filter(r=>new RegExp(r.pattern,'iu').test(q)).map(x=>x.id);
 const priority=['deposit','breakfastroom','takeaway','smoking','wake','parcel','water','floors','residents','wings','protection','bike','airport','diet','arrival','keycard','lost','tea','builders','original','opening','street','taxi','walk','metro','luggage','history','architecture','parking','access','pets','facilities','booking'].find(id=>ids.includes(id));
 return {lang,kind:'faq',ids:priority?[priority]:ids.slice(0,4)};
}
// Read only public fields from the same fixed set as chat; never expose pending edits.
function cited(row){
 if(!/^BG-(opening|tea)-(zh|en)$/.test(row.faqCode) || row.reviewStatus!=='PENDING')return row.answer;
 const label=row.faqCode.endsWith('-en')?'Further reading: Wuhan Municipal Government · Changjiang Daily':'另见：武汉市政府／长江日报 · 百年巴公房子变身酒店对外开放';
 return row.answer+'\n'+label+' · 2024-12-06\nhttps://www.wuhan.gov.cn/sy/whyw/202412/t20241206_2494358.shtml';
}
export async function guestGuide(db,convert){
 const region=await db.region.findFirst({where:{id:DESK,tenantId:HOTEL,isActive:true,tenant:{isActive:true,code:HOTEL,industry:'hotel'}}});
 if(!region?.settings?.bagong)return null;
 const rows=await db.knowledgeBase.findMany({where:{tenantId:HOTEL,status:'ACTIVE',faqCode:{in:[...byCode.keys()]}}});
 const live=new Map(rows.filter(r=>published(r,region.settings.edition)).map(r=>[r.faqCode,r]));
 const entries=[];
 for(const {id,group,source} of records){
  const entry={id,group,source};
  for(const lang of ['zh','en']){
   const r=live.get('BG-'+id+'-'+lang);
   if(r)entry[lang]={question:convert(r.question),answer:convert(cited(r))};
  }
  if(entry.zh||entry.en)entries.push(entry);
 }
 return entries;
}
async function privacyTerms(db){
 const row=await db.tenantPrivacySetting.findUnique({where:{tenantId:HOTEL},select:{terms:true}});
 return Array.isArray(row?.terms)?row.terms:[];
}

// Translate only messages that already belong to this visitor. Never accept
// arbitrary history, a tenant ID, or translations as conversation evidence.
export async function hotelTranslate({req,res,db,model}){
 const {sessionId,lang,lines}=req.body;
 res.set('Cache-Control','no-store');
 if(!['zh','en'].includes(lang)||!Array.isArray(lines)||!lines.length||lines.length>8||
    lines.some(v=>typeof v!=='string'||!v.trim()||v.length>900||privateText(v)))
   return res.status(400).json({success:false});
 const rows=await db.message.findMany({where:{content:{in:lines},senderType:{in:['CUSTOMER','AGENT']},
   conversation:{regionId:DESK,source:'WEB',sourceUserId:sessionId,
    region:{tenantId:HOTEL,isActive:true,tenant:{code:HOTEL,isActive:true,industry:'hotel'}}}},
    distinct:['content'],select:{content:true}});
 if(lines.some(v=>!rows.some(r=>r.content===v)))return res.status(403).json({success:false});
 const terms=await privacyTerms(db);
 const translated=await translateLines(lines.map(v=>scrub(v,terms)),lang,model);
 return res.json({success:true,lines:translated});
}

export async function hotelChat({req,res,db,sessionId,notify,model,state={},learn}) {
 const {message}=req.body;
 if(typeof message!=='string'||!message.trim()||message.length>400)return res.status(400).json({success:false});
 const initial=classify(message);
 const {kind}=initial;
 const lang=['zh','en'].includes(req.body.lang)?req.body.lang:initial.lang;
 const en=lang==='en';
 const send=(reply,more={})=>res.json({success:true,sessionId,reply,...more});
 if(kind==='privacy')return send(en?'Do not send ID or passport information. Please speak to reception in person.':'请勿发送证件资料，请到前台现场办理。',{intent:'PRIVACY'});
 if(!/^(visitor|tester)_[a-f0-9]{32}$/.test(sessionId))return res.status(400).json({success:false});
 const region=await db.region.findFirst({where:{id:DESK,isActive:true,tenantId:HOTEL,tenant:{code:HOTEL,isActive:true,industry:'hotel'}}});
 if(!region || region.settings?.bagong!==true)return res.status(404).json({success:false,error:'Hotel unavailable'});
 const {customer}=await getOrCreateWidgetCustomer({regionId:DESK,sessionId,origin:req.get('origin')});
 const {conversation:c}=await getOrCreateConversation(customer.id,DESK,'WEB',sessionId);
 let status=c.status;
 if(kind==='transfer'||status!=='BOT')delete state.bagong;
 if(kind==='transfer')notify(c.id,await saveMessage(c.id,'CUSTOMER','前台协助 / Reception'));
 if(kind==='transfer' && status==='BOT'){
  const agents=await db.user.findMany({where:{regionId:DESK,status:'ACTIVE',onlineStatus:'ONLINE'},select:{id:true}});
  if(!agents.some(a=>req.app.locals.hotelSeatConnected?.(a.id)))return send(en?'No guest service agent is online. The hotel front desk has not been contacted.':'住客客服未上线，未联系酒店前台。',{intent:'DESK_OFFLINE',conversationId:c.id});
  await db.conversation.updateMany({where:{id:c.id,regionId:DESK,status:'BOT'},data:{status:'WAITING',botHandoffReason:'住客请求人工接待',botHandoffAt:new Date()}});
  status=(await db.conversation.findUniqueOrThrow({where:{id:c.id},select:{status:true}})).status;
 }
 const handoff=(active)=>send(active?(en?'A guest service agent has joined the chat.':'住客客服已接手。'):(en?'Waiting for a guest service agent. Your next messages will go to guest support, not hotel reception.':'已进入住客客服队列，正在等待接取。后续消息将原文发送给本站客服，非酒店前台。'),{intent:'DESK',conversationId:c.id,transferToHuman:true,agentActive:active});
 if(status==='WAITING'||status==='ASSIGNED')return handoff(status==='ASSIGNED');
 if(status!=='BOT')return res.status(409).json({success:false});
 const terms=await privacyTerms(db);
 const clean=scrub(message,terms);
 const catalog=await guestGuide(db,simplify);
 if(!catalog)return res.status(503).json({success:false});
 const previous=state.bagong;
 const history=previous?.id===c.id && Date.now()-previous.at<15*60*1000?previous.turns:[];
 const result=await understand({message:clean,catalog,history,fallback:initial.ids,
   model:req.body.hotelVoice || req.body.voiceMode ? model : textEvidence(model,catalog)});
 const faqCodes=result.ids.map(id=>'BG-'+id+'-'+lang);
 const reply=result.answers[lang];
 const gap=result.incomplete||['unknown','partial','clarify'].includes(result.action)||
   result.ids.some(id=>!catalog.find(entry=>entry.id===id)?.[lang]);
 const intent=faqCodes.length?'HOTEL_FAQ':result.action==='social'?'HOTEL_SOCIAL':'HOTEL_UNKNOWN';
 const savedQuestion=await saveMessage(c.id,'CUSTOMER',clean);
 notify(c.id,savedQuestion);
 const saved=await saveBotMessageIfOwned(c.id,reply,{preserveLocale:true});
 if(!saved)return res.status(409).json({success:false,error:'Conversation ownership changed'});
 notify(c.id,saved);
 state.bagong={id:c.id,at:Date.now(),turns:[...history,{question:clean,ids:result.ids,action:result.action}].slice(-4)};
 if(gap){
   const previousIds=history.at(-1)?.ids||[];
   await learn({tenantId:HOTEL,question:clean,intent,conversationId:c.id,customerId:customer.id,
     source:req.body.hotelVoice===true?'bagong_voice':'bagong_chat',reasonCategory:'knowledge_gap',
     matchedFaqCode:faqCodes[0]||null,answerAttempt:reply,metadata:{language:lang,previousIds,reason:result.action,via:result.via}});
 }
 return send(reply,{conversationId:c.id,intent,faqCodes,via:result.via,
   localized:{answers:result.answers,questions:result.questions,stored:clean}});

}

// A desk message may only append to this visitor's existing live hotel thread.
// Lock the same row that staff use for acceptance/closure, then publish after commit.
export async function hotelHumanChat({req,res,db,notify}){
 const {sessionId,message}=req.body;
 const text=typeof message==='string'?message.trim():'';
 if(typeof sessionId!=='string'||!/^(visitor|tester)_[a-f0-9]{32}$/.test(sessionId)||!text||text.length>400)
  return res.status(400).json({success:false});
 if(privateText(text))return res.status(422).json({success:false,error:'PRIVACY'});
 const saved=await db.$transaction(async tx=>{
  const region=await tx.region.findFirst({where:{id:DESK,isActive:true,tenantId:HOTEL,tenant:{code:HOTEL,isActive:true,industry:'hotel'}},select:{settings:true}});
  if(region?.settings?.bagong!==true)return null;
  const owner={regionId:DESK,source:'WEB',sourceUserId:sessionId};
  const where={...owner,customer:owner,status:{in:['WAITING','ASSIGNED']}};
  const thread=await tx.conversation.findFirst({where,orderBy:{createdAt:'desc'},select:{id:true}});
  if(!thread)return null;
  const {id}=thread;
  const locked=await tx.conversation.updateMany({where:{id,...where},data:{lastMessageAt:new Date(),messageCount:{increment:1}}});
  if(locked.count!==1)return null;
  const c=await tx.conversation.findUniqueOrThrow({where:{id},select:{status:true,assignedAgentId:true}});
  const row=await tx.message.create({data:{conversationId:id,senderType:'CUSTOMER',contentType:'TEXT',content:text}});
  return {row,...c};
 });
 if(!saved)return res.status(409).json({success:false,error:'NOT_IN_QUEUE'});
 const {row,status,assignedAgentId}=saved;
 notify(row.conversationId,row,assignedAgentId);
 return res.json({success:true,messageId:row.id,conversationId:row.conversationId,status});
}

// Desk-only lookup: use the same publication gate and references as guest chat.
// Do not forward private messages to a model or save suggestions as messages.
export async function deskSuggestion(db, conversationId) {
 const region=await db.region.findFirst({
  where:{id:DESK,tenantId:HOTEL,isActive:true,tenant:{code:HOTEL,industry:'hotel',isActive:true}},
  select:{settings:true}
 });
 if(region?.settings?.bagong!==true)return {reason:'unavailable'};
 const last=await db.message.findMany({
  where:{conversationId,conversation:{regionId:DESK},senderType:'CUSTOMER'},
  orderBy:[{createdAt:'desc'},{id:'desc'}],take:2,
  select:{id:true,content:true,contentType:true}
 });
 // A transfer marker is not a question. Only look back within this conversation.
 const marker='前台协助 / Reception';
 const msg=last.find(row=>row.content!==marker);
 if(!msg){
  if(!last.length)return {reason:'waiting'};
  return {messageId:last[0].id,kind:'welcome',matchedFAQs:[],
   suggestedReply:'您好，请问有什么可以帮您？\nHello! How can I help you today?'};
 }
 if(msg.contentType!=='TEXT'||privateText(msg.content))return {reason:'restricted'};
 const {lang,kind,ids}=classify(msg.content);
 const neutral=msg.content==='其他咨询 / Other enquiry';
 const fallback=()=>({messageId:msg.id,kind:'clarify',matchedFAQs:[],
  suggestedReply:neutral?'请问您需要哪方面的帮助？\nWhat would you like help with?':
    lang==='en'?'Could you tell me a little more about what you need? Please leave out any ID details.':
    '可以再说一下您的具体需求吗？请不要发送证件信息。'});
 if(neutral||kind!=='faq'||!ids.length)return fallback();
 const codes=ids.map(id=>'BG-'+id+'-'+lang);
 const rows=await db.knowledgeBase.findMany({where:{tenantId:HOTEL,status:'ACTIVE',faqCode:{in:codes}}});
 const allowed=new Map(rows.filter(r=>published(r,region.settings.edition)).map(r=>[r.faqCode,r]));
 const matchedFAQs=codes.map(code=>allowed.get(code)).filter(Boolean).map(row=>({
  id:row.id,faqCode:row.faqCode,question:simplify(row.question),answer:simplify(cited(row))
 }));
 if(!matchedFAQs.length)return fallback();
 const first=matchedFAQs[0];
 return {messageId:msg.id,kind:'knowledge',fromFAQ:true,faqId:first.id,matchedFAQs,suggestedReply:first.answer};
}
