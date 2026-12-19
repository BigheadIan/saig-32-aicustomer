import { consumeLiveGrantQuota } from './widgetLiveQuotaService.js';
import config from '../config.js';
import { GoogleGenerativeAI } from '@google/generative-ai';
import { withAiUsageContext } from './aiUsageService.js';
import { HOTEL } from './bagong.js';

export function hotelModel(req,feature,sessionId=req.body.sessionId){
 return async (systemInstruction,input,responseSchema)=>{
  const quota=consumeLiveGrantQuota({ip:req.ip||'unknown',tenantCode:HOTEL+':'+feature,sessionId});
  if(!quota.allowed)throw Error('Hotel model quota');
  const genAI = new GoogleGenerativeAI(config.gemini.apiKey);
  const model=genAI.getGenerativeModel({model:config.gemini.model,systemInstruction});
  if(!model.__timuxUsageTracked)throw Error('Privacy gateway unavailable');
  const result=await withAiUsageContext({tenantId:HOTEL,feature},()=>model.generateContent({
    contents:[{role:'user',parts:[{text:JSON.stringify(input)}]}],
    generationConfig:{temperature:0,responseMimeType:'application/json',responseSchema,maxOutputTokens:2048}
  },{timeout:7500}));
  return JSON.parse(result.response.text());
 };
}
