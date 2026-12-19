import { rateLimit } from 'express-rate-limit';
import { HOTEL, DESK, privateText } from './bagong.js';
import { scrub } from './bagongDialogue.js';
import { issueToken, ownerId, services, places, requestData, source, publicTicket, transition } from './bagongRequests.mjs';

const channel={tenantId:HOTEL,intakeRegionId:DESK,source};
const cookieName='bg_service';
const active={id:DESK,tenantId:HOTEL,isActive:true,tenant:{code:HOTEL,isActive:true,industry:'hotel'}};
export const serviceLimit=rateLimit({windowMs:60000,limit:30,skip:req=>req.body?.action!=='create',
  handler:(_req,res)=>res.status(429).json({success:false,error:'LIMIT'})});

export function guestService(db) {
 return async (req,res)=>{
  res.set('Cache-Control','private, no-store');
  const fail=(code,error)=>res.status(code).json({success:false,error});
  const origin=req.get('origin');
  const local=process.env.NODE_ENV!=='production'&&/^http:\/\/(localhost|127\.0\.0\.1):\d+$/.test(origin||'');
  if(!(origin==='https://ai-customer-service.timux.site'||local) ||
     req.get('x-bagong-service')!=='1'||!req.is('application/json'))return fail(403,'ORIGIN');
  const action=req.body?.action;
  if(!['list','create','forget'].includes(action))return fail(400,'INVALID');
  const options={httpOnly:true,sameSite:'strict',secure:!local,path:'/api/widget/bagong-service'};
  if(action==='forget'){
    res.clearCookie(cookieName,options);
    return res.json({success:true,tickets:[]});
  }
  try{
    const region=await db.region.findFirst({where:active,select:{settings:true}});
    if(region?.settings?.bagong!==true)return fail(404,'INACTIVE');
    let token=req.get('cookie')?.match(/(?:^|;\s*)bg_service=([a-f0-9]{64})(?:;|$)/)?.[1];
    if(!token){
      if(action==='create')return fail(409,'COOKIES');
      token=issueToken();
    }
    const customer={regionId:DESK,source:'WEB',sourceUserId:ownerId(token)};
    const where={...channel,customer};
    let current;
    if(action==='create'){
      const body=requestData(req.body,customer.sourceUserId);
      if(!body)return fail(422,'INVALID');
      const rules=await db.tenantPrivacySetting.findUnique({where:{tenantId:HOTEL},select:{terms:true}});
      const note=req.body.note.normalize('NFKC').trim();
      if(privateText(note)||scrub(note,Array.isArray(rules?.terms)?rules.terms:[])!==note.replace(/[\p{Cf}\p{Cc}]/gu,' '))return fail(422,'INVALID');
      const {id}=await db.customer.upsert({where:{regionId_source_sourceUserId:customer},update:{},
        create:{...customer,displayName:'住客服务'},select:{id:true}});
      // One request ID always maps to the same unique number; retries never overwrite staff progress.
      const row=await db.customerServiceCase.upsert({where:{caseNumber:body.caseNumber},update:{},
        create:{...body,...channel,customerId:id}});
      if(row.customerId!==id||row.tenantId!==HOTEL||row.source!==source||row.description!==body.description)
        return fail(409,'CONFLICT');
      current=publicTicket(row);
    }
    res.cookie(cookieName,token,{...options,maxAge:86400000});
    const tickets=await db.customerServiceCase.findMany({where,orderBy:{createdAt:'desc'},take:20});
    return res.json({success:true,services,places,tickets:tickets.map(publicTicket),current});
  }catch{return fail(503,'UNAVAILABLE')}
 };
}

// Guest messages are not billable AI outcomes. Replies are explicitly public, not internal notes.
export async function staffService(db,item,req,res) {
  if(req.user.regionId!==DESK||item.tenantId!==HOTEL||item.intakeRegionId!==DESK||
     !req.caseTenants.includes(HOTEL))return res.status(403).json({success:false});
  const data=transition(item,req.body||{},req.user.userId);
  if(!data)return res.status(409).json({success:false,error:'请检查案件状态、承办人或公开回复内容。'});
  const rules=data.resolution && await db.tenantPrivacySetting.findUnique({where:{tenantId:HOTEL},select:{terms:true}});
  if(data.resolution&&(privateText(data.resolution)||scrub(data.resolution,Array.isArray(rules?.terms)?rules.terms:[])!==data.resolution))
    return res.status(422).json({success:false,error:'请勿填写个人信息。'});
  const result=await db.customerServiceCase.updateMany({
    where:{...channel,id:item.id,status:item.status,assigneeId:item.assigneeId},data});
  if(!result.count)return res.status(409).json({success:false,error:'案件已更新，请刷新。'});
  return res.json({success:true,case:{...item,...data}});
}
