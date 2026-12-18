import {PrismaClient} from '@prisma/client';
import {HOTEL,DESK,faq,firstEdition,releaseId} from '../src/services/bagong.js';
const db=new PrismaClient();
const mode=process.argv[2];
try{
 const [info]=await db.$queryRaw`SELECT current_database() as name`;
 if(!['stage','production'].includes(mode)||info.name!==(mode==='stage'?'bagong32_stage':'aics_db'))throw Error('Wrong database');
 await db.$transaction(async tx=>{
  const r=await tx.region.findFirstOrThrow({where:{id:DESK,tenantId:HOTEL,tenant:{code:HOTEL,industry:'hotel'}}});
  const prev=r.settings?.edition;
  if(!r.settings?.bagong || ![firstEdition,releaseId].includes(prev) || faq.length!==88)throw Error('Unexpected guide version');
  const prior=await tx.knowledgeBase.count({where:{tenantId:HOTEL,faqCode:{in:faq.slice(0,64).map(x=>x.faqCode)}}});
  if(prior!==64)throw Error('Original questions missing');
  if(prev===firstEdition) {
   await tx.knowledgeBase.createMany({data:faq.slice(64)});
   await tx.region.update({where:{id:DESK},data:{settings:{...r.settings,edition:releaseId}}});
  }
  const total=await tx.knowledgeBase.count({where:{tenantId:HOTEL,faqCode:{in:faq.map(x=>x.faqCode)}}});
  if(total!==88)throw Error('Incomplete extension');
  console.log('Validated',total,'rows; prior rows untouched');
 });
}catch(e){console.error('Upgrade stopped:',e.code||e.name);process.exitCode=1}finally{await db.$disconnect()}
