(()=>{
  const topics=window.bagongQuestions;
  const $=s=>document.querySelector(s);
  const choose=(zh,en)=>lang==='en'?en:zh;
  const synth=window.speechSynthesis;
  let lang=/^en\b/i.test(navigator.language)?'en':'zh',mode='auto',auto=lang;
  let config,root,refresh,busy,current=null,latest=null,guide=null,ready=false;
  const embedded=parent!==window;
  const locale=()=>lang==='en'?'en':'zh-Hans';
  const pickVoice=code=>synth?.getVoices().find(v=>v.localService===true && v.lang?.toLowerCase().startsWith(code));
  const note=t=>{const el=$('#notice');el.textContent=t;clearTimeout(note.timer);note.timer=setTimeout(()=>el.textContent='',5000)};
  function stopReading(){
    if(!current)return;
    const old=current;current=null;old.button.textContent=old.label;synth.cancel();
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
      const voice=pickVoice(code);
      if(!voice||!window.SpeechSynthesisUtterance){
        note(code==='en'?'No on-device English voice is available.':'当前浏览器没有可用的本地中文语音。');return;
      }
      const line=text.split(/\n|https?:\/\//)[0];
      const utter=new SpeechSynthesisUtterance(line);
      utter.lang=voice.lang;utter.voice=voice;
      current={button:btn,label,utter};
      btn.textContent=code==='en'?'■ Stop':'■ 停止';
      utter.onend=utter.onerror=e=>{
        if(current?.utter!==utter)return;
        current=null;btn.textContent=label;
        if(e.type==='error')note(code==='en'?'Playback failed on this device.':'此装置无法播放。');
      };
      synth.speak(utter);
    };
    el.append(btn);
  }
  function answer(el,data){
    const key=data.faqCodes?.[0]?.match(/^BG-([a-z]+)-(zh|en)$/);
    if(!key)return;
    latest={id:key[1],lang:key[2],el};
    addReader(el,data.reply,key[2]);
  }
  async function translateLatest(){
    const target=latest;
    if(!target||target.lang===lang||busy())return;
    try{
      guide ||= fetch('/api/widget/bagong-guide',{cache:'no-store'}).then(r=>r.json()).then(j=>j.entries);
      const rows=await guide;
      if(target!==latest||busy())return;
      const item=rows.find(x=>x.id===target.id)?.[lang];
      if(!item)return;
      target.el.replaceChildren();
      for(const line of item.answer.split('\n')){
        if(/^https:\/\/\S+$/.test(line)){
          const link=document.createElement('a');link.href=line;link.target='_blank';link.rel='noopener noreferrer';link.textContent=line;target.el.append(link);
        }else target.el.append(document.createTextNode(line));
        target.el.append(document.createElement('br'));
      }
      target.lang=lang;addReader(target.el,item.answer,lang);
      target.el.scrollIntoView({block:'nearest'});
    }catch{guide=null}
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
    $('#auto').textContent=choose('自动','Auto');
    $('#auto').title=choose('跟随提问语言','Match the question language');
    $('#policy').textContent=choose('住宿须知为自拟示例。人工和通话联系本站客服，非酒店前台。请勿提供证件资料。','Sample stay policies. Live chat and calls reach guest support, not hotel reception. Do not share ID details.');
    if(!root)return;
    config.responseLanguage=lang==='en'?'en-US':'zh-CN';
    config.greeting=choose('您好，想了解入住安排，还是这栋楼的故事？','Welcome! Ask me about your stay or the history of Bagong House.');
    config.suggestedQuestions=topics.initial(lang);
    const greeting=$('.timux-message.assistant:first-child');
    if(greeting && greeting.dataset.greeting)greeting.textContent=config.greeting;
    if($('.timux-suggested-questions'))refresh();
    const input=$('.timux-chat-input');
    input.placeholder=choose('输入问题…','Ask a question…');input.setAttribute('aria-label',input.placeholder);
    $('.timux-send-button').setAttribute('aria-label',choose('发送','Send'));
    const hint=$('.timux-voice-hint');
    if(hint)hint.textContent=choose('仅发送问题主题 · 电话图标呼叫真人客服','Only the topic is sent · Phone calls a live agent');
    const phone=$('.timux-phone-button');
    if(phone){phone.title=choose('呼叫住客客服','Call a live agent');phone.setAttribute('aria-label',phone.title)}
    const desk=$('.timux-bagong-desk');
    desk.textContent=choose('人工客服\nLive agent','Live agent');
    desk.setAttribute('aria-label',choose('人工客服 / Live agent','Live agent'));
  }
  function select(choice){
    mode=choice;lang=mode==='auto'?auto:mode;
    stopReading();paint();translateLatest();
  }
  function onQuestion(q){
    stopReading();
    if(!/^(Live agent|转人工)$/i.test(q))auto=topics.detectLanguage(q,auto);
    const next=mode==='auto'?auto:mode;
    if(lang!==next){lang=next;paint()}
  }
  function init(container,settings,redraw,isBusy){
    root=container;config=settings;refresh=redraw;busy=isBusy;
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
    if(type==='bagong:minimize'){stopReading();return}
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
  window.BagongUI={init,onQuestion,language:()=>lang,answer,status,callControls,stopReading};
  paint();
})();
