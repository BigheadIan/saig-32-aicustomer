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
export function published(row,edition) {
 return row.tenantId===HOTEL && row.status==='ACTIVE' && byCode.has(row.faqCode) &&
  (row.reviewStatus==='APPROVED' || (edition===releaseId && row.reviewStatus==='PENDING' && digest(JSON.stringify([row.question,row.answer,row.source]))===byCode.get(row.faqCode)));
}
const sensitive=/\b(?=[a-z0-9]{7,}\b)(?:[a-z]*\d){3}[a-z0-9]*\b|证件|證件|身[份分][证證]|护照|護照|passport|\bID\b|[0-9]{5}|(?:\d[\s._-]*){6}|@/iu;
export function classify(raw) {
 const q=String(raw||'').normalize('NFKC').trim().slice(0,500);
 const lang=/[\u3400-\u9fff]/.test(q)?'zh':'en';
 if(sensitive.test(q))return {lang,kind:'privacy',ids:[]};
 if(/转人工|轉人工|真人|人工客服|转前台|轉前台|联系前台|聯絡前台|找前台|前台服务|前台服務|^前台$|投诉|投訴|front desk|receptionist|human|speak to|talk to|complaint|contact reception|connect me|找人工|前臺|轉櫃台|转接前台|转接人工/i.test(q))return {lang,kind:'transfer',ids:[]};
 const exact=records.find(r=>[r.qzh,r.qen].includes(q));
 const ids=exact?[exact.id]:records.filter(r=>new RegExp(r.pattern,'iu').test(q)).map(x=>x.id);
 const priority=['airport','diet','arrival','keycard','lost','tea','builders','original','opening','street','taxi','walk','metro','luggage','history','architecture','parking','access','pets','facilities','booking'].find(id=>ids.includes(id));
 return {lang,kind:'faq',ids:priority?[priority]:ids.slice(0,4)};
}
export async function hotelChat({req,res,db,sessionId,notify}) {
 const {message}=req.body;
 const {lang,kind,ids}=classify(message);
 const en=lang==='en';
 const send=(reply,more={})=>res.json({success:true,sessionId,reply,...more});
 if(kind==='privacy')return send(en?'Do not send ID or passport information. Please speak to reception in person.':'请勿发送证件资料，请到前台现场办理。',{intent:'PRIVACY'});
 if(!/^(visitor|tester)_[a-f0-9]{32}$/.test(sessionId))return res.status(400).json({success:false});
 const region=await db.region.findFirst({where:{id:DESK,isActive:true,tenantId:HOTEL,tenant:{code:HOTEL,isActive:true,industry:'hotel'}}});
 if(!region || region.settings?.bagong!==true)return res.status(404).json({success:false,error:'Hotel unavailable'});
 const edition=region.settings.edition;
 const {customer}=await getOrCreateWidgetCustomer({regionId:DESK,sessionId,origin:req.get('origin')});
 const {conversation:c}=await getOrCreateConversation(customer.id,DESK,'WEB',sessionId);
 const rows=await db.knowledgeBase.findMany({where:{tenantId:HOTEL,faqCode:{in:ids.map(id=>'BG-'+id+'-'+lang)},status:'ACTIVE'}});
 const valid=rows.filter(row=>published(row,edition));
 // Only canonical topics, never guest free text, reach the shared conversation store.
 const label=kind==='transfer'?'前台协助 / Reception':valid.map(x=>x.question).join(' / ')||'其他咨询 / Other enquiry';
 notify(c.id,await saveMessage(c.id,'CUSTOMER',label));
 let status=c.status;
 if(kind==='transfer' && status==='BOT'){
  const agents=await db.user.findMany({where:{regionId:DESK,status:'ACTIVE',onlineStatus:'ONLINE'},select:{id:true}});
  if(!agents.some(a=>req.app.locals.hotelSeatConnected?.(a.id)))return send(en?'No guest service agent is online. The hotel front desk has not been contacted.':'住客客服未上线，未联系酒店前台。',{intent:'DESK_OFFLINE',conversationId:c.id});
  await db.conversation.updateMany({where:{id:c.id,regionId:DESK,status:'BOT'},data:{status:'WAITING',botHandoffReason:'住客请求人工接待',botHandoffAt:new Date()}});
  status=(await db.conversation.findUniqueOrThrow({where:{id:c.id},select:{status:true}})).status;
 }
 const handoff=(active)=>send(active?(en?'A guest service agent has joined the chat.':'住客客服已接手。'):(en?'Waiting for a guest service agent. This is not the hotel front desk.':'已进入住客客服队列，正在等待接取。未联系酒店前台。'),{intent:'DESK',conversationId:c.id,transferToHuman:true,agentActive:active});
 if(status==='WAITING'||status==='ASSIGNED')return handoff(status==='ASSIGNED');
 if(status!=='BOT')return res.status(409).json({success:false});
 const reply=valid.length?valid.map(x=>x.answer).join('\n\n'):(en?'I can’t confirm that. Please check with reception. No service has been arranged.':'暂无可核实的信息，请向前台确认。未安排任何服务。');
 const saved=await saveBotMessageIfOwned(c.id,reply);
 if(!saved)return res.status(409).json({success:false,error:'Conversation ownership changed'});
 notify(c.id,saved);
 return send(reply,{conversationId:c.id,intent:valid.length?'HOTEL_FAQ':'HOTEL_UNKNOWN',faqCodes:valid.map(x=>x.faqCode)});
}
