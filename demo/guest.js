const rows=await (await fetch('/guide')).json();
const $=s=>document.querySelector(s);
const feed=$('#feed');
let language='zh',mode='auto';
const tr=(zh,en)=>language==='en'?en:zh;
const chat=[];
function add(el,type,text,cls){
 const item=document.createElement(type);item.textContent=text;item.className=cls||'';el.append(item);return item;
}
function ask(query){
 if(!query.trim())return;
 if(mode==='auto')language=bagongQuestions.detectLanguage(query,language);
 if(bagongQuestions.privateText(query)){
   chat.push({blocked:true});
 }else{
   const key=bagongTopic(query,'zh');
   chat.push({query,row:rows.find(r=>r.qzh===key),offline:bagongQuestions.wantsHuman(query)});
 }
 $('#ask input').value='';render();
}
function render(){
 document.documentElement.lang=tr('zh-Hans','en');
 $('h1').textContent=tr('巴公房子','Bagong House');
 $('header small').textContent=tr('武汉 · 汉口','HANKOU · WUHAN');
 $('#policy').textContent=tr('离线体验 · 本地匹配 44 个主题，不调用模型。仅用虚构资料，服务单不会送到酒店。','Local FAQ preview · No model calls. Use fictional details. No requests are sent to the hotel.');
 $('#ask input').placeholder=tr('输入问题…','Ask a question…');
 $('#auto').textContent=tr('自动','Auto');
 for(const b of document.querySelectorAll('[data-mode-choice]'))b.setAttribute('aria-pressed',String(mode===b.dataset.modeChoice));
 feed.replaceChildren();
 add(feed,'p',tr('您好！想了解酒店，还是提交一项服务需求？','Welcome! Ask about the hotel or request a service.'),'bubble');
 if(!chat.length)for(const id of ['amenity','breakfast','luggage','metro','history']){
   const q=bagongQuestions.question(id,language);
   add(feed,'button',q+'  ↗','prompt').onclick=()=>ask(q);
 }
 for(const {blocked,query,row,offline} of chat){
   if(blocked){add(feed,'p',tr('请勿输入个人信息。','Please omit personal information.'),'bubble');continue}
   add(feed,'p',query,'bubble mine');
   const answer=offline?tr('请在本地客服台处理留言。','Use the local desk to handle messages.'):
      row?.[language]||tr('没有匹配的资料，请向前台核实。','No match. Please confirm with reception.');
   const box=add(feed,'div',answer,'bubble');
   window.BagongService.suggest(box,query,{intent:offline?'DESK_OFFLINE':'FAQ'});
 }
 feed.scrollTop=feed.scrollHeight;
}
for(const b of document.querySelectorAll('[data-mode-choice]'))b.onclick=()=>{
 mode=b.dataset.modeChoice;if(mode!=='auto')language=mode;render();
};
$('#ask').onsubmit=e=>{e.preventDefault();ask($('#ask input').value)};
render();
