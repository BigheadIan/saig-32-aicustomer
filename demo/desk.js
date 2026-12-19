import {mountTheme} from './bagong-theme.js';
mountTheme(document.querySelector('.bagong-theme'));
const $=s=>document.querySelector(s);
let busy=false,last='';
function append(box,tag,text){const el=document.createElement(tag);el.textContent=text;box.append(el);return el}
async function refresh(body={action:'list'}){
 if(busy)return;
 busy=true;
 try{
  const res=await fetch('/desk/api',{method:'POST',headers:{'Content-Type':'application/json','X-Bagong-Service':'1'},body:JSON.stringify(body)});
  if(!res.ok)throw Error();
  const {tickets}=await res.json();
  const fingerprint=JSON.stringify(tickets);
  if(last===fingerprint)return;
  last=fingerprint;
  const drafts=new Map([...document.querySelectorAll('textarea')].map(t=>[t.id,t.value]));
  const list=$('#tickets');list.replaceChildren();
  if(!tickets.length)append(list,'p','尚无服务单。在住客页点击「住客服务 · 留言」，核对并提交后，服务单会自动显示在这里。');
  for(const t of tickets){
    const row=append(list,'article','');
    append(row,'small',t.number);
    append(row,'h2',({WAITING:'待接单',IN_PROGRESS:'处理中',RESOLVED:'已处理',CLOSED:'已结案'})[t.status]);
    append(row,'p',t.description);
    const number=t.number;
    if(t.status==='WAITING')append(row,'button','接单').onclick=()=>refresh({number,action:'accept'});
    if(t.status==='IN_PROGRESS'){
      const answer=append(row,'textarea','');answer.id=number;answer.maxLength=240;answer.value=drafts.get(number)||'';
      answer.placeholder='回复将直接显示给住客';answer.setAttribute('aria-label','给住客的回复');
      append(row,'button','回复并标记已处理').onclick=()=>{if(answer.value.trim()&&confirm('向住客发送以下回复？\n'+answer.value))refresh({number,status:'RESOLVED',resolution:answer.value})};
    }
    if(t.reply)append(row,'p','回复：'+t.reply);
    if(t.status==='RESOLVED')append(row,'button','结案').onclick=()=>refresh({number,status:'CLOSED'});
  }
  $('#notice').textContent='';
 }catch{$('#notice').textContent='请检查连接、服务单状态及回复内容，勿填个人资料。'}
 finally{busy=false}
}
$('#reload').onclick=()=>refresh();refresh();
setInterval(()=>{if(!document.hidden&&!document.querySelector('textarea:focus'))refresh()},3500);
