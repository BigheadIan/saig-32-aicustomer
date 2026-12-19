(()=>{
  const topics=window.bagongQuestions;
  const $=s=>document.querySelector(s);
  const choose=(zh,en)=>lang==='en'?en:zh;
  const voice=window.BagongVoice;
  let lang=/^en\b/i.test(navigator.language)?'en':'zh',mode='auto',auto=lang;
  let config,root,refresh,busy,current=null,ready=false;
  const embedded=parent!==window;
  const locale=()=>lang==='en'?'en':'zh-Hans';
  const note=t=>{const el=$('#notice');el.textContent=t;clearTimeout(note.timer);note.timer=setTimeout(()=>el.textContent='',5000)};
  function stopReading(){
    if(!current)return;
    const old=current;current=null;old.button.textContent=old.label;voice.silence();
  }
  function addReader(el,text,code){
    const btn=document.createElement('button');
    btn.type='button';btn.className='readAloud';
    const label=code==='en'?'▷ Listen':'▷ 朗读';
    btn.textContent=label;
    btn.onclick=()=>{
      const stop=current?.button===btn;
      stopReading();
      if(stop)return;
      if(voice.active())return;
      current={button:btn,label};
      btn.textContent=code==='en'?'■ Stop':'■ 停止';
      voice.read(text,code).then(success=>{
        if(current?.button!==btn)return;
        current=null;btn.textContent=label;
        if(!success)note(code==='en'?'Could not play audio. Tap Listen to retry.':'未能播放，请点朗读重试。');
      });
    };
    el.append(btn);
  }
  // The widget's timuxRecord is immutable source text. Only change the rendered
  // bubble. Receipts, source links and replay controls survive a language switch.
  const phrases=[
    ['住客客服未上线，未联系酒店前台。','No guest service agent is online. The hotel front desk has not been contacted.'],
    ['住客客服已接手。','A guest service agent has joined the chat.'],
    ['客服已结束对话。','The agent has ended the chat.'],
    ['已进入住客客服队列，正在等待接取。后续消息将原文发送给本站客服，非酒店前台。','Waiting for a guest service agent. Your next messages will go to guest support, not hotel reception.'],
    ['转人工','Live agent'],['发送中…','Sending…'],['已加入队列，等待接取','Queued for an agent'],
    ['已发送，未确认已读','Sent · no read receipt'],['未送达：请重新转人工。','Not sent. Please reconnect to a live agent.'],
    ['未发送，请勿提供证件信息。','Not sent. Do not share ID details.'],
    ['未确认送达，请检查网络后重试。','Delivery unconfirmed. Check your connection and retry.'],
    ['请勿发送证件或个人资料。','Please do not enter personal or ID details.'],
    ['网页通话已结束。','Call ended.'],['網路連線出現問題，請稍後再試。','There was a network problem. Please try again.'],
    ['抱歉，系統忙碌中，請稍後再試。','Sorry, the service is busy. Please try again shortly.']
  ];
  const lookup=s=>phrases.find(([zh,en])=>[zh,en,zh+' / '+en].includes(s));
  const local=s=>lookup(s)?.[lang==='en'?1:0]||s;
  const bubbles=new Map();
  let translate,render,flushTimer;
  function draw(row){
    const {el,original,values,agent}=row;
    if(!el.isConnected)return;
    const receipt=el.querySelector('[role=status]');
    if(receipt)receipt.textContent=local(receipt.textContent);
    const value=values[lang]||original;
    if(row.shown===value&&row.painted===lang&&row.hasReader===row.readable)return;
    row.shown=value;row.painted=lang;row.hasReader=row.readable;
    render(el,(agent?'🧑‍💼 ':'')+value);
    if(receipt)el.append(receipt);
    if(row.readable)addReader(el,value,lang);
    if(row.request)window.BagongService?.suggest(el,row.request.query,row.request.answer);
    el.lang=values[lang]?locale():row.source;
    if(row.translated && lang!==row.source)el.title=choose('机器翻译 · 切换语言可看原文','Machine translation · Switch languages to see the original');
    else el.removeAttribute('title');
  }
  function redraw(){
    const area=$('.timux-chat-messages');
    const bottom=area&&area.scrollHeight-area.scrollTop-area.clientHeight<50;
    for(const [el,row] of bubbles){
      if(!el.isConnected){bubbles.delete(el);continue}
      draw(row);
    }
    if(bottom)area.scrollTop=area.scrollHeight;
    clearTimeout(flushTimer);flushTimer=setTimeout(flush,80);
  }
  async function flush(){
    const target=lang;
    const todo=[...bubbles.values()].filter(r=>r.stored&&!r.values[target]&&!r.pending&&
      r.stored.length<=900&&!topics.privateText(r.stored));
    for(let i=0;i<todo.length&&lang===target;i+=8){
      const batch=todo.slice(i,i+8).filter(r=>!r.pending&&!r.values[target]);
      if(!batch.length)continue;
      batch.forEach(r=>r.pending=true);
      try{
        const lines=await translate(batch.map(r=>r.stored),target);
        batch.forEach((r,j)=>{
          if(lines[j]){r.values[target]=lines[j];r.translated=true;draw(r)}
        });
        if(batch.some(r=>!r.values[target]))throw Error();
      }catch{
        if(lang===target)note(choose('部分消息暂时无法翻译，保留原文。','Some messages could not be translated. Showing originals.'));
      }finally{batch.forEach(r=>r.pending=false)}
    }
  }
  function remember(el,text,role){
    if(!text||el.dataset.greeting||!render)return;
    const agent=role==='assistant'&&text.startsWith('🧑‍💼 ');
    const original=agent?text.slice('🧑‍💼 '.length):text;
    const source=topics.detectLanguage(original,lang);
    const fixed=role==='assistant'&&!agent&&lookup(original);
    const values=fixed?{zh:fixed[0],en:fixed[1]}:{[source]:original};
    const row={el,original,source,values,agent,stored:agent?original:null};
    bubbles.set(el,row);
    if(agent||fixed)redraw();
  }
  function delivered(el){
    const row=bubbles.get(el);
    if(row){row.stored=row.original;redraw()}
  }
  function answer(el,data,user){
    const ask=bubbles.get(user),reply=bubbles.get(el);
    if(ask){
      const pair=data.localized?.questions||{};
      if(data.intent?.startsWith('DESK'))Object.assign(pair,{zh:'转人工',en:'Live agent'});
      ask.values={...pair,[ask.source]:ask.original};
      ask.stored=data.localized?.stored;
      ask.translated=data.via==='model';
    }
    if(reply){
      Object.assign(reply.values,data.localized?.answers);
      reply.readable=!!data.localized;
      if(!voice.active() && ask){
        reply.request={query:ask.original,answer:{intent:data.intent,transferToHuman:data.transferToHuman}};
        reply.shown=null;
      }
    }
    redraw();
  }
  function callControls(box){
    if(!box)return;
    const set=(s,v)=>{const el=box.querySelector(s);if(el)el.textContent=v};
    set('.phone-hangup',choose('挂断','Hang up'));
    set('.phone-human-playback',choose('点此播放声音','Play audio'));
    set('.phone-human-mute',choose('静音','Mute'));
  }
  function status(s){
    if(!s || lang==='zh')return s;
    if(s.includes(' / '))return s.split(' / ').pop();
    if(/中斷|失敗|無法|尚未建立/.test(s))return 'Call unavailable. Check microphone access or use text chat.';
    if(/麥克風/.test(s))return 'Allow microphone access or use text chat.';
    if(/已結束/.test(s))return 'The call has ended.';
    if(/通話中/.test(s))return 'Connected to guest support';
    if(/聽見/.test(s))return 'Tap to hear the agent';
    if(/已接聽/.test(s))return 'Answered. Connecting audio…';
    if(/忙線|排隊/.test(s))return 'Waiting in the call queue…';
    return 'Calling guest support…';
  }
  function paint(){
    document.documentElement.lang=locale();
    document.documentElement.dataset.mode=mode;
    document.querySelectorAll('[data-mode-choice]').forEach(b=>b.setAttribute('aria-pressed',String(mode===b.dataset.modeChoice)));
    $('header h1').textContent=choose('巴公房子','Bagong House');
    $('header small').textContent=choose('武汉 · 汉口','HANKOU · WUHAN');
    $('#auto').textContent=choose('自动','Auto');
    $('#auto').title=choose('跟随提问语言','Match the question language');
    $('#policy').textContent=choose('住宿须知为示例。本站客服非酒店前台。AI 会处理提问、相关前文及翻译，浏览器可能在线识别语音。请勿提供个人或证件资料。','Sample policies. Support is not hotel reception. AI processes questions, recent context and translations. Speech may be processed online. Do not share personal or ID details.');
    if(!root)return;
    config.responseLanguage=lang==='en'?'en-US':'zh-CN';
    config.greeting=choose('您好，想了解入住安排，还是这栋楼的故事？','Welcome! Ask me about your stay or the history of Bagong House.');
    config.suggestedQuestions=topics.initial(lang);
    const greeting=$('.timux-message.assistant:first-child');
    if(greeting && greeting.dataset.greeting){bubbles.delete(greeting);greeting.textContent=config.greeting}
    redraw();
    if($('.timux-suggested-questions'))refresh();
    const input=$('.timux-chat-input');
    input.placeholder=choose('输入问题…','Ask a question…');input.setAttribute('aria-label',input.placeholder);
    $('.timux-send-button').setAttribute('aria-label',choose('发送','Send'));
    const hint=$('.timux-voice-hint');
    if(hint)hint.textContent=choose('AI 处理问句与翻译 · 未答问题留待复核','AI chat & translation · Unanswered questions saved for review');
    const phone=$('.timux-phone-button');
    if(phone){phone.title=choose('AI 语音问答','AI voice chat');phone.setAttribute('aria-label',phone.title)}
    const desk=$('.timux-bagong-desk');
    desk.textContent=choose('人工客服','Live agent');
    desk.setAttribute('aria-label',choose('人工客服 / Live agent','Live agent'));
  }
  function select(choice){
    mode=choice;lang=mode==='auto'?auto:mode;
    stopReading();paint();if(voice.active())voice.changeLanguage();
  }
  function onQuestion(q){
    stopReading();
    if(!/^(Live agent|转人工)$/i.test(q))auto=topics.detectLanguage(q,auto);
    const next=mode==='auto'?auto:mode;
    if(lang!==next){lang=next;paint()}
  }
  function init(container,settings,refreshQuestions,isBusy,renderer,translator){
    render=renderer;translate=translator;
    root=container;config=settings;refresh=refreshQuestions;busy=isBusy;
    $('#guest').append(root);
    paint();
  }
  document.querySelectorAll('[data-mode-choice]').forEach(b=>b.onclick=()=>select(b.dataset.modeChoice));
  window.addEventListener('timux:ready',()=>{
    ready=true;
    $('.timux-message.assistant')?.setAttribute('data-greeting','true');
    $('#loading').hidden=true;
    if(embedded)parent.postMessage({type:'bagong:ready'},location.origin);
  });
  window.addEventListener('message',e=>{
    if(!embedded||e.origin!==location.origin||e.source!==parent||!ready)return;
    const {type,id,language}=e.data||{};
    if(type==='bagong:minimize'){voice.close();stopReading();return}
    if(type!=='bagong:ask'||!['en','zh'].includes(language))return;
    const q=topics.question(id,language);
    if(!q)return;
    if(busy()||$('.timux-send-button').disabled){note(choose('请先结束人工对话或等候回复。','Finish the live chat or wait for a reply.'));return}
    auto=language;mode='auto';lang=auto;paint();
    $('.timux-chat-input').value=q;$('.timux-send-button').click();
  });
  if(embedded)document.addEventListener('keydown',e=>{
    if(e.key==='Escape')parent.postMessage({type:'bagong:close'},location.origin);
  });
  window.addEventListener('pagehide',stopReading);
  document.addEventListener('visibilitychange',()=>{if(document.hidden)stopReading()});
  setTimeout(()=>{if(!ready)$('#loading').textContent='请重新加载 / Please reload the page.'},12000);
  window.BagongUI={init,remember,delivered,onQuestion,language:()=>lang,answer,status,callControls,stopReading};
  paint();
})();
