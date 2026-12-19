// A suggestion is never an order. Posting requires a separate review + confirmation.
(()=>{
  const bar=document.querySelector('#serviceBar');
  const [open,progress]=bar.querySelectorAll('button');
  const modal=document.querySelector('#serviceDialog');
  const $=s=>modal.querySelector(s);
  const form=$('form'),kind=$('#serviceKind'),place=$('#servicePlace'),qty=$('#serviceQty'),note=$('textarea');
  const msg=$('[role=status]'),send=$('#serviceSend'),review=$('#serviceReview'),list=$('#serviceList');
  const text=(zh,en)=>document.documentElement.lang.startsWith('en')?en:zh;
  const label=pair=>text(...pair);
  const states={WAITING:['待接单','Waiting'],IN_PROGRESS:['处理中','In progress'],RESOLVED:['已处理','Handled'],CLOSED:['已结案','Closed']};
  let data=null, draft=null, busy=false, seq=0, epoch=0, uncertain=false;
  const endpoint='/api/widget/bagong-service';
  const node=(type,value)=>{const el=document.createElement(type);el.textContent=value;return el};
  const status=t=>label(states[t.status]||['请咨询客服','Check with staff']);
  const summary=t=>label(data.services[t.service]||data.services.message)+(t.service==='towels'?' × '+t.qty:'');
  function populate(select,options){
    const saved=select.value;
    select.replaceChildren(...Object.entries(options).map(([key,v])=>new Option(label(v),key)));
    if(Object.hasOwn(options,saved))select.value=saved;
  }
  function render(){
    open.textContent=text('住客服务 · 留言','Services · Message');
    const tickets=data?.tickets||[];
    progress.textContent=tickets.length ? text('进度','Status')+' · '+status(tickets[0]):text('我的进度 →','My requests →');
    for(const el of modal.querySelectorAll('[data-zh]'))el.textContent=text(el.dataset.zh,el.dataset.en);
    if(!data)return;
    populate(kind,data.services);populate(place,data.places);
    list.replaceChildren();
    if(!tickets.length)list.append(node('p',text('暂无服务单。','No requests yet.')));
    for(const t of tickets){
      const row=node('article','');
      row.append(node('strong',summary(t)+' · '+status(t)),node('div',t.number));
      if(t.reply)row.append(node('p',text('客服回复：','Staff reply: ')+t.reply));
      list.append(row);
    }
    $('#serviceForget').hidden=!tickets.length;
    fields();
  }
  function fields(){
    qty.disabled=kind.value!=='towels';
    qty.parentElement.hidden=kind.value!=='towels';
    note.required=['supplies','message','complaint','repair'].includes(kind.value);
    $('#noteTitle').textContent=text('说明','Details')+(note.required?' *':text('（选填）',' (optional)'));
  }
  async function call(body){
    const r=await fetch(endpoint,{method:'POST',headers:{'content-type':'application/json','X-Bagong-Service':'1'},
      credentials:'same-origin',cache:'no-store',body:JSON.stringify(body),signal:AbortSignal.timeout(12000)});
    const result=await r.json();
    if(!r.ok||!result.success)throw Error(result.error||'SERVICE');
    return result;
  }
  function display(next){
    const prev=data?.tickets||[];
    data=next;
    const changed=next.tickets.find(t=>prev.some(old=>old.number===t.number&&old.status!==t.status));
    render();
    if(changed){
      progress.textContent=summary(changed)+' · '+status(changed)+' →';
      progress.classList.add('changed');
    }
  }
  async function refresh(){
    if(busy||document.hidden)return;
    const id=++seq;
    try{
      const next=await call({action:'list'});
      if(id!==seq)return;
      display(next);
      bar.classList.remove('offline');
      if(modal.open&&msg.dataset.network==='1'){msg.textContent='';delete msg.dataset.network}
    }catch{
      if(id!==seq)return;
      bar.classList.add('offline');
      if(modal.open&&!uncertain){
        msg.dataset.network='1';
        msg.textContent=text('暂时无法更新，请检查网络后重试。','Unable to update. Check your connection and retry.');
      }
    }
  }
  function edit(){
    draft=null;uncertain=false;review.hidden=true;form.hidden=false;msg.textContent='';
    delete msg.dataset.network;
  }
  async function show(page,category,amount){
    if(document.body.hasAttribute('data-voice'))return;
    const active=++epoch;
    if(!modal.open)modal.showModal();
    progress.classList.remove('changed');
    if(!draft){
      form.hidden=page!=='new';review.hidden=true;
      $('#serviceHistory').hidden=page==='new';
      msg.textContent='';
    }
    if(!data || page!=='new')await refresh();
    if(active!==epoch || !modal.open)return;
    if(category && data && !draft){
      kind.value=category;qty.value=String(amount||1);fields();
    }
  }
  form.onsubmit=e=>{
    e.preventDefault();
    if(!data||busy)return;
    const details=note.value.trim();
    if((note.required&&!details)||window.bagongQuestions?.privateText(details)||
      /[<>@]|https?:|房[间間]?[号號]|room\s*(?:no\.?|number|#)?\s*\d|\d{3}/iu.test(details)){
      msg.textContent=text('请补充服务内容，勿填房号、证件或联系方式。','Describe the service without room numbers, ID or contact details.');return;
    }
    draft={action:'create',id:crypto.randomUUID(),lang:text('zh','en'),service:kind.value,place:place.value,qty:Number(qty.value),note:details};
    $('#serviceSummary').textContent=[summary(draft),label(data.places[draft.place]),details].filter(Boolean).join('\n');
    msg.textContent='';form.hidden=true;review.hidden=false;send.focus();
  };
  send.onclick=async()=>{
    if(!draft||busy)return;
    busy=true;seq++;send.disabled=true;$('#serviceEdit').disabled=true;
    msg.textContent=text('正在提交…','Submitting…');
    try{
      const response=await call({...draft,confirmed:true});
      display(response);draft=null;uncertain=false;form.reset();review.hidden=true;$('#serviceHistory').hidden=false;
      msg.textContent=text('已收到，待客服确认。','Received, pending staff confirmation. ')+response.current.number;
    }catch(e){
      if(e.message==='INVALID')msg.textContent=text('请返回检查内容，移除个人资料或长串数字。','Edit the details and remove personal data or long numbers.');
      else if(e.message==='COOKIES'){
        data=null;
        msg.textContent=text('请允许本站 Cookie 后重新打开服务页。','Allow site cookies and reopen Services.');
      }
      else if(e.message==='LIMIT')msg.textContent=text('提交过于频繁，请稍后再试。','Too many requests. Please try later.');
      else{uncertain=true;msg.textContent=text('未确认送达。请重试同一单号，不会重复建单。','Delivery unconfirmed. Retry this request without duplicating it.')}
    }finally{busy=false;send.disabled=false;$('#serviceEdit').disabled=false}
  };
  $('#serviceForget').onclick=async()=>{
    if(!confirm(text('移除此浏览器的查询权限？服务单不会取消。','Forget this device? This does not cancel requests.')))return;
    seq++;busy=true;
    try{await call({action:'forget'});data=null;draft=null;form.reset();list.replaceChildren();render();modal.close()}
    catch{msg.textContent=text('未能清除，请重试。','Unable to clear. Retry.')}
    finally{busy=false}
  };
  form.oninput=()=>{if(!msg.dataset.network)msg.textContent=''};
  kind.onchange=fields;
  open.onclick=()=>show('new');
  progress.onclick=()=>show('list');
  $('#serviceClose').onclick=()=>modal.close();
  $('#serviceEdit').onclick=edit;
  $('#serviceRefresh').onclick=refresh;
  modal.oncancel=e=>{if(busy)e.preventDefault()};
  modal.onclose=()=>{epoch++};
  window.addEventListener('online',refresh);
  window.addEventListener('pageshow',refresh);
  document.addEventListener('visibilitychange',()=>{if(!document.hidden)refresh()});
  setInterval(()=>{if(data?.tickets.some(t=>['WAITING','IN_PROGRESS'].includes(t.status)))refresh()},15000);
  new MutationObserver(render).observe(document.documentElement,{attributes:true,attributeFilter:['lang']});
  render();
  window.BagongService={suggest(el,query,answer){
    if(!el||document.body.hasAttribute('data-voice')||answer.transferToHuman||answer.intent==='PRIVACY')return;
    const offline=answer.intent==='DESK_OFFLINE';
    if(!offline&&/不用|不要|无需|取消|\b(?:not|never|don't|no)\b/i.test(query))return;
    const patterns={towels:/毛巾|towel/i,supplies:/借用?|三脚架|borrow|tripod|toiletries/i,cleaning:/打扫|清洁|收拾|housekeeping|clean my room/i,
      luggage:/寄存|寄放|luggage|suitcase|store my bags/i,checkout:/延[迟遲]退房|late check.?out/i,repair:/报修|故障|空调|坏了|broken|repair|air condition/i,
      taxi:/叫车|叫辆车|taxi|a cab/i,complaint:/投诉|抱怨|complaint|feedback/i};
    const category=offline?'message':Object.keys(patterns).find(k=>patterns[k].test(query));
    if(!category)return;
    const amount=/(?:两|二|2|two)\s*(?:条|條|extra |fresh )?(?:毛巾|towels)/i.test(query)?2:1;
    const b=node('button',offline?text('给客服留言 →','Leave a message →'):text('填写服务单 →','Request service →'));
    b.className='service-link';b.type='button';b.onclick=()=>show('new',category,amount);el.append(b);
  }};
})();
