// Shared by the local preview and the tenant extension. No model has write access.
import { createHash, randomBytes } from 'node:crypto';

export const services = {
  towels:['毛巾补充','Fresh towels'], supplies:['用品借用','Borrow an item'],
  cleaning:['客房清洁','Housekeeping'], luggage:['行李寄存','Luggage storage'],
  checkout:['延迟退房','Late checkout'], repair:['设施报修','Maintenance'],
  taxi:['叫车协助','Taxi assistance'], complaint:['投诉与建议','Feedback'],
  message:['客服留言','Leave a message']
};
export const places = {
  desk:['前台碰面','Meet at reception'], lobby:['大堂碰面','Meet in the lobby'],
  verify:['由客服另行核实','Confirm with staff separately']
};
export const source='bagong_guest';
const digest = value => createHash('sha256').update(value).digest('hex');
export const issueToken = () => randomBytes(32).toString('hex');
export const ownerId = token => 'bg_'+digest(token);
export function cleanNote(value) {
  if (typeof value !== 'string' || value.length>240) return null;
  const text=value.normalize('NFKC').replace(/[\p{Cf}\p{Cc}]/gu,' ').trim();
  if (text.length>240 || /[<>@]|https?:|www\.|证件|證件|身[份分][证證]|护照|護照|房[间間]?号|房[間间]?號|密码|密碼|passport|\b(?:id|password|room\s*(?:no\.?|number|#)?\s*\d)|(?:\d[\s._-]*){3}|(?:[零〇一二三四五六七八九]){3}|\d{2,}\s*(?:房|室)|\b(?:sk-|AIza|ghp_)/iu.test(text))return null;
  return text;
}
export function requestData(input,owner) {
  if (!input || input.confirmed!==true || typeof input.service!=='string' || typeof input.place!=='string' ||
      !Object.hasOwn(services,input.service) || !Object.hasOwn(places,input.place) ||
      !['zh','en'].includes(input.lang) || typeof input.id!=='string' ||
      !/^[a-f0-9]{8}-[a-f0-9]{4}-4[a-f0-9]{3}-[89ab][a-f0-9]{3}-[a-f0-9]{12}$/i.test(input.id))return null;
  const note=cleanNote(input.note);
  if(note===null || (!note && ['message','complaint','supplies','repair'].includes(input.service)))return null;
  const {service,place,lang}=input;
  const qty=service==='towels'?input.qty:1;
  if(!Number.isInteger(qty)||qty<1||qty>9)return null;
  const title=services[service][0]+(service==='towels'?' × '+qty:'');
  return {caseNumber:'BG-'+digest(owner+':'+input.id).slice(0,16).toUpperCase(),source,
    caseType:'hotel_'+service,title,description:[title,places[place][0],lang==='en'?'English':'中文',note].filter(Boolean).join('\n'),
    slots:{service,place,lang,qty},priority:service==='repair'?2:3,status:'WAITING',waitingAt:new Date()};
}
export function publicTicket(row) {
  return {number:row.caseNumber,service:row.slots.service,qty:row.slots.qty,status:row.status,
    updatedAt:row.updatedAt,reply:row.status==='RESOLVED'||row.status==='CLOSED'?row.resolution||'':''};
}
export function transition(item,body,userId) {
  if(!body||!userId||item.assigneeId && item.assigneeId!==userId)return null;
  const now=new Date();
  if(body.action==='accept' && item.status==='WAITING'&&!item.assigneeId)
    return {status:'IN_PROGRESS',assigneeId:userId,confirmedBy:userId,confirmedAt:now};
  if(item.status==='IN_PROGRESS'&&item.assigneeId===userId&&body.status==='RESOLVED'){
    const resolution=cleanNote(body.resolution);
    if(resolution)return {status:'RESOLVED',resolution,resolvedAt:now};
  }
  if(item.status==='RESOLVED'&&item.assigneeId===userId&&body.status==='CLOSED')
    return {status:'CLOSED',closedAt:now};
  return null;
}
