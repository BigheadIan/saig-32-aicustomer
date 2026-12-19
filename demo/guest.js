const rows=await (await fetch('/guide')).json();
const $=s=>document.querySelector(s);
const feed=$('#feed');
let language='zh',mode='auto';
const tr=(zh,en)=>language==='en'?en:zh;
const chat=[];
let live=null, loading=false;
const endpoint='/api/widget/bagong-service';
async function liveAction(action,body){
 if(loading){
  if(action!=='list')$('#feedback').textContent=tr('正在同步，请稍后重试。','Syncing. Please try again.');
  return;
 }
 loading=true;
 const feedback=$('#feedback');
 const post=async(url,obj)=>fetch(url,{method:'POST',headers:{'Content-Type':'application/json','X-Bagong-Service':'1'},body:JSON.stringify(obj)});
 try{
  let r=await post(endpoint+'/chat',{action,body});
  if(!r.ok && (await r.clone().json()).error==='COOKIES'){
    live=null;
    if(action==='list'){render();return}
    if(action==='join'){
      await post(endpoint,{action:'list'});
      r=await post(endpoint+'/chat',{action});
    }
  }
  if(!r.ok)throw Error();
  const next=(await r.json()).chat;
  if(action==='send'&&$('#ask input').value===body)$('#ask input').value='';
  if(action!=='list')feedback.textContent='';
  if(JSON.stringify(live)!==JSON.stringify(next)){
    if(live && !next && action==='list')feedback.textContent=tr('对话已结束。','Chat ended.');
    live=next;render();
  }
 }catch{
  feedback.textContent=tr('未能完成，请检查连接或内容，勿填个人信息。','Check your connection or message. Avoid personal details.');
 }finally{loading=false}
}
$('#handoff').onclick=()=>liveAction(live?'end':'join');
setInterval(()=>{if(live&&!document.hidden)liveAction('list')},1400);
document.addEventListener('visibilitychange',()=>{if(!document.hidden)liveAction('list')});
window.addEventListener('pageshow',()=>liveAction('list'));
$('#serviceDialog').addEventListener('close',()=>liveAction('list'));
function add(el,type,text,cls){
 const item=document.createElement(type);item.textContent=text;item.className=cls||'';el.append(item);return item;
}
function ask(query){
 if(!query.trim())return;
 $('#feedback').textContent='';
 if(mode==='auto')language=bagongQuestions.detectLanguage(query,language);
 if(bagongQuestions.privateText(query)){
   $('#feedback').textContent=tr('请勿发送证件或个人资料。','Please do not send identity or personal details.');
   $('#ask input').value='';return;
 }else{
   if(live)return liveAction('send',query);
   if(bagongQuestions.wantsHuman(query)){$('#ask input').value='';return liveAction('join')}
   const key=bagongTopic(query,'zh');
   chat.push({query,row:rows.find(r=>r.qzh===key)});
 }
 $('#ask input').value='';render();
}
function render(){
 document.documentElement.lang=tr('zh-Hans','en');
 $('h1').textContent=tr('巴公房子','Bagong House');
 $('header small').textContent=tr('武汉 · 汉口','HANKOU · WUHAN');
 $('#policy').textContent=tr('本地体验 · 住宿政策为示例。请勿发送证件或个人资料，客服台不直连酒店。','Local preview · Sample policies. No personal details. Not connected to hotel reception.');
 $('#handoff').textContent=live?tr('结束人工对话','End chat'):tr('人工客服','Live agent');
 const waiting=live?.state==='waiting';
 $('#ask input').disabled=$('#ask button').disabled=waiting;
 $('#ask input').placeholder=waiting?tr('等待接取…','Waiting…'):live?tr('发送给值班客服…','Message the agent…'):tr('输入问题…','Ask a question…');
 $('#auto').textContent=tr('自动','Auto');
 for(const b of document.querySelectorAll('[data-mode-choice]'))b.setAttribute('aria-pressed',String(mode===b.dataset.modeChoice));
 feed.replaceChildren();
 add(feed,'p',tr('您好！想了解酒店，还是提交一项服务需求？','Welcome! Ask about the hotel or request a service.'),'bubble');
 if(!chat.length&&!live)for(const id of ['checkin','breakfast','luggage','metro','history']){
   const q=bagongQuestions.question(id,language);
   add(feed,'button',q+'  ↗','prompt').onclick=()=>ask(q);
 }
 for(const {query,row} of chat){
   add(feed,'p',query,'bubble mine');
   const answer=row?.[language]||tr('没有匹配的资料，请向前台核实。','No match. Please confirm with reception.');
   const box=add(feed,'div',answer,'bubble');
   if(row?.citation?.url){
     const source=add(box,'a',tr('出处：'+row.citation.title,'Source: '+row.citation.en)+' · '+row.citation.date,'citation');
     source.href=row.citation.url;source.target='_blank';source.rel='noopener noreferrer';
   }
   window.BagongService.suggest(box,query,{intent:'FAQ'});
 }
 if(live){
  add(feed,'p',waiting?tr('已进入本地队列，请在客服台接取。也可通过「住客服务」留言。','Waiting for the local desk. You can also leave a message via Services.'):tr('客服已接手。新消息将发给本地客服。','Connected. New messages go to the local agent.'),'bubble');
  for(const m of live.messages)add(feed,'p',m.body,m.sender==='guest'?'bubble mine':'bubble');
 }
 feed.scrollTop=feed.scrollHeight;
}
for(const b of document.querySelectorAll('[data-mode-choice]'))b.onclick=()=>{
 mode=b.dataset.modeChoice;if(mode!=='auto')language=mode;render();
};
$('#ask').onsubmit=e=>{e.preventDefault();ask($('#ask input').value)};
render();
