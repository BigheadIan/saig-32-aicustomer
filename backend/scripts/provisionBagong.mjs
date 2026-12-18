import {PrismaClient} from '@prisma/client';
import {readFileSync} from 'node:fs';
import {HOTEL, DESK, faq, releaseId} from '../src/services/bagong.js';
const db = new PrismaClient();
const users = [
 ['AGENT','住客客服',['workbench','case_center']],
 ['REGION_ADMIN','客服主管',['dashboard','workbench','case_center','customers','knowledges','training','quick_replies','reports','users','audit_logs','tenant_test']]
];
const scope = new Set(['case_center','knowledges','training','tenant_test']);
async function provision() {
 const input=JSON.parse(readFileSync(0,'utf8'));
 if(input.tenant!==HOTEL || input.seats?.length!==2 || input.seats.some(s=>!s.email?.endsWith('@bagong.timux.site')|| !/^\$2[aby]\$12\$[./A-Za-z0-9]{53}$/.test(s.hash))) throw Error('Invalid seat input');
 const local=process.argv[2]==='local';
 if(!local && process.argv[2]!=='activate-bagong')throw Error('Select target');
 const [target]=await db.$queryRaw`SELECT current_database() as name`;
 if(target.name!==(local?'bagong32_stage':'aics_db'))throw Error('Database mismatch');
 await db.$transaction(async tx=>{
  if(!local && !(await tx.tenant.count({where:{code:'__LEGACY_CODE__',isActive:true}})))throw Error('Service mismatch');
  if(await tx.tenant.count({where:{OR:[{id:HOTEL},{code:HOTEL}]}})) throw Error('Refusing to overwrite tenant');
  if(faq.length!==64||new Set(faq.map(x=>x.faqCode)).size!==64)throw Error('Incomplete release');
  await tx.tenant.create({data:{id:HOTEL,code:HOTEL,name:'巴公房子 · Bagong House',industry:'hotel',isActive:true,
   modules:{aiCs:true,workOrders:false},profile:{kind:'hotel',name:'巴公房子',code:HOTEL,title:'住客服务中心',tagline:'Guest services · 武汉汉口'},
   styleGuide:{primaryColor:'#823e32',greeting:'您好，想了解入住、交通，还是这栋楼的故事？\nWelcome! Ask about your stay, directions or the history of Bagong House.'},
   llmConfig:{widgetVoiceEnabled:true,widgetSuggestedQuestions:['几点入住？','When is breakfast served?','地铁怎么走？','Who built Bagong House?']}}});
  await tx.region.create({data:{id:DESK,tenantId:HOTEL,code:DESK,name:'巴公房子 · 住客客服',isActive:true,settings:{bagong:true,edition:releaseId}}});
  for(const [idx,[role,name,features]] of users.entries()){
   const seat=input.seats[idx];
   const u=await tx.user.create({data:{email:seat.email,passwordHash:seat.hash,name,role,regionId:DESK,onlineStatus:'OFFLINE',status:'ACTIVE'}});
   await tx.userFeaturePermission.createMany({data:features.map(featureKey=>({userId:u.id,featureKey,enabled:true,tenantId:scope.has(featureKey)?HOTEL:null}))});
  }
  await tx.knowledgeBase.createMany({data:faq});
  for(const [title,content] of [['接待','您好，我是住客客服。请勿发送证件信息。'],['Welcome','Hello, how can I help? Please do not send ID details.'],['住宿须知','住宿须知为自拟示例，实际安排请以酒店确认为准。'],['Hotel policy','The guest guide contains examples. Please confirm current arrangements with the hotel.']]){
   await tx.quickReply.create({data:{regionId:DESK,title,content}});
  }
 });
 console.log('cs_bagong created; 2 seats, 64 FAQs, 4 replies');
}
try{await provision()}catch(e){console.error('Provisioning stopped',e.code || (e.name==='Error'?e.message:'invalid input'));process.exitCode=1}finally{await db.$disconnect()}
