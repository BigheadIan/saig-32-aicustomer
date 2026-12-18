(()=>{
  const $=s=>document.querySelector(s), panel=$('#voicePanel'), mic=$('#voiceMic');
  let synth;
  try { synth=window.speechSynthesis } catch {}
  let playClip=null;
  const library=window.BagongAudio||{};
  const clipFor=(text,code)=>library[code]?.clips[text.split('\n')[0].trim()];
  const Rec=window.SpeechRecognition||window.webkitSpeechRecognition;
  const choose=(zh,en)=>window.BagongUI.language()==='en'?en:zh;
  const pause=ms=>new Promise(done=>setTimeout(done,ms));
  const voices=()=>{try{return synth?.getVoices()||[]}catch{return []}};
  voices(); // start asynchronous enumeration before the first tap
  let job=null,call=null,turn=null;
  function pick(code){
    const preferred=code==='en'?/Samantha|Ava\b|Daniel\b|Karen\b|Serena|Jenny|Aria|Google US English/i:/婷婷|Ting.?Ting|Mei.?Jia|美佳|Xiao.?Xiao|Google 普通话/i;
    const target=code==='en'?'en-us':'zh-cn';
    const rank=v=>(preferred.test(v.name)?80:0)+(v.lang.toLowerCase().replace('_','-')===target?24:0)+(v.default?5:0)+(v.localService?40:0)+(/enhanced|premium|natural/i.test(v.name)?8:0);
    const effect=/^(Albert|Bad News|Bahh|Bells|Boing|Bubbles|Cellos|Good News|Jester|Junior|Organ|Trinoids|Whisper|Wobble|Zarvox|Grandma|Grandpa|Superstar)\b/i;
    return voices().filter(v=>v.lang.toLowerCase().split(/[-_]/)[0]===code&&!effect.test(v.name)).sort((a,b)=>rank(b)-rank(a))[0];
  }
  function silence(){
    if(!job)return;
    const old=job;job=null;clearTimeout(old.timer);old.done(false);old.cancel?.();if(old.utter)synth?.cancel();
  }
  // Only public FAQ text and fixed system prompts go to the speech synthesizer.
  async function read(text,code){
    silence();
    const clip=clipFor(text,code);
    const line=text.split(/\r?\n/).filter(s=>!(/^(?:https?:|出处|出處|另见|Source:|Further reading:)/i.test(s.trim()))).join(' ').replace(/https?:\/\/\S+/g,'').trim();
    if(!line)return false;
    return new Promise(resolve=>{
      const item={done:resolve};job=item;
      const finish=ok=>{if(job!==item)return;clearTimeout(item.timer);job=null;resolve(ok)};
      const play=async()=>{
        if(clip&&playClip){
          // The first call runs in the click handler, before any await (mobile autoplay).
          const ok=await new Promise(done=>{
            try{item.cancel=playClip(clip,done)}catch{done(false)}
          });
          if(job!==item)return;
          item.cancel=null;
          if(ok)return finish(true);
        }
        if(!synth||!window.SpeechSynthesisUtterance)return finish(false);
        for(let i=0;i<8&&!voices().length&&job===item;i++)await pause(80);
        if(job!==item)return;
        const voice=pick(code);
        if(!voice&&voices().some(v=>v.lang.toLowerCase().startsWith(code)))return finish(false);
        const utter=new SpeechSynthesisUtterance(line);
        item.utter=utter;
        if(voice)utter.voice=voice;
        utter.lang=voice?.lang||(code==='en'?'en-US':'zh-CN');
        utter.rate=code==='en'?0.97:1;
        utter.onend=()=>finish(true);utter.onerror=()=>finish(false);
        item.timer=setTimeout(()=>{if(job===item)silence()},Math.max(11000,Math.min(90000,5000+line.length*(code==='en'?120:350))));
        if(synth.paused)synth.resume();
        synth.speak(utter);
      };
      play().catch(()=>finish(false));
    });
  }
  function state(kind,zh,en){
    if(!call)return;
    panel.dataset.state=kind;
    $('#voiceName').textContent=call.humanOnly?choose('人工对话中','Live chat active'):choose('AI 语音问答 · 中文','AI voice chat · English');
    $('#voiceStatus').textContent=choose(zh,en);
    mic.hidden=call.humanOnly;
    mic.textContent=kind==='paused'?choose('继续','Resume'):kind==='error'?choose('重试','Retry'):choose('暂停','Pause');
    $('#voiceHuman').disabled=!call.canCall;
    $('#voiceHuman').textContent=choose('转人工','Live agent');
    $('#voiceEnd').textContent=choose('挂断','End call');
  }
  function release(t){
    if(!t)return;
    clearTimeout(t.timer);
    const rec=t.rec;t.rec=null;
    if(rec){rec.onend=rec.onerror=rec.onresult=rec.onstart=null;try{rec.abort()}catch{}}
    t.stream?.getTracks().forEach(track=>track.stop());t.stream=null;
  }
  function stop(){
    const old=turn;turn=null;
    old?.controller.abort();release(old);silence();
  }
  function close(){
    if(!call)return;
    stop();call=null;panel.hidden=true;delete document.body.dataset.voice;
  }
  function transfer(){
    if(!call?.canCall)return;
    const connect=call.transfer;close();connect();
  }
  function failed(t,reason){
    if(turn!==t)return;
    stop();
    if(/not-allowed|NotAllowed|SecurityError/.test(reason))state('error','请允许使用麦克风，或挂断后改用文字。','Allow microphone access or end the call to type.');
    else if(reason==='no-speech')state('error','没听清，请重试。也可在右上角切换语言。','I didn’t catch that. Retry or change the language above.');
    else if(reason==='unsupported')state('error','当前浏览器不支持语音识别，请改用文字。','Speech recognition is unavailable in this browser. End the call to type.');
    else if(reason==='privacy')state('error','请不要说出证件信息，请换个说法。','Please leave out ID details and try again.');
    else if(reason==='playback'){
      state('error','声音未播放。请点「重新播放」，或挂断后使用文字。','Audio did not start. Tap Replay, or end the call to type.');
      mic.textContent=choose('重新播放','Replay');
    }
    else if(reason==='language-not-supported')state('error','浏览器不支持当前识别语言，请切换语言或改用文字。','This speech recognition language is unavailable. Switch languages or type.');
    else if(reason==='permission-timeout')state('error','还没收到麦克风许可。请允许浏览器使用麦克风后重试。','Still waiting for microphone permission. Allow access and retry.');
    else state('error','语音暂不可用，请检查网络或麦克风后重试。','Voice unavailable. Check your microphone or connection and retry.');
  }
  async function heard(t,text){
    if(t!==turn||t.handled)return;
    t.handled=true;release(t);
    if(!text||text.length>400)return failed(t,'no-speech');
    if(window.bagongQuestions.privateText(text))return failed(t,'privacy');
    if(window.bagongQuestions.wantsHuman(text)){
      if(call.canCall)return transfer();
      stop();return state('error','当前无法呼叫真人，请挂断后使用文字客服。','Live calls are unavailable. End the call to use text chat.');
    }
    window.BagongUI.onQuestion(text);
    const code=window.BagongUI.language();
    state('thinking','正在查找回答…','Looking up your question…');
    t.timer=setTimeout(()=>failed(t,'network'),14000);
    try{
      const answer=await call.ask(text,code,t.controller.signal);
      clearTimeout(t.timer);if(t!==turn)return;
      if(!answer)return failed(t,'network');
      await sayThenListen(answer,code,false);
    }catch{failed(t,'network')}
  }
  async function sayThenListen(text,code,greeting){
    if(!call||call.humanOnly)return;
    stop();
    const t={controller:new AbortController()};turn=t;
    call.replay={text,code,greeting};
    if(greeting)state('greeting',text,text);
    else state('speaking','正在朗读，结束后会继续听您说。','Speaking. I’ll listen again after the answer.');
    const ok=await read(text,code);
    if(turn!==t)return;
    if(!ok)return failed(t,'playback');
    call.replay=null;
    await pause(280);
    if(turn===t)listen();
  }
  function greet(){
    const code=window.BagongUI.language();
    const text=library[code]?.greeting||choose('您好，欢迎致电巴公房子。请问有什么可以帮您？','Welcome to Bagong House. How can I help you today?');
    sayThenListen(text,code,true);
  }
  async function listen(){
    if(!call||call.humanOnly)return;
    stop();
    const t={controller:new AbortController()};turn=t;
    if(!Rec||!navigator.mediaDevices?.getUserMedia)return failed(t,'unsupported');
    state('connecting','请允许浏览器使用麦克风…','Allow microphone access to ask your question…');
    t.timer=setTimeout(()=>failed(t,'permission-timeout'),15000);
    try{
      const rec=new Rec();t.rec=rec;
      rec.lang=choose('zh-CN','en-US');rec.continuous=false;rec.interimResults=false;rec.maxAlternatives=1;
      if(Rec.available&&'processLocally' in rec){
        const result=await Promise.race([Rec.available({langs:[rec.lang],processLocally:true}).catch(()=>null),pause(700)]);
        if(t!==turn)return;
        if(result==='available')rec.processLocally=true;
      }
      const stream=await navigator.mediaDevices.getUserMedia({audio:{echoCancellation:true,noiseSuppression:true},video:false});
      if(turn!==t){stream.getTracks().forEach(track=>track.stop());return}
      t.stream=stream;
      rec.onstart=()=>{if(t===turn)state('listening','正在听，请说出问题。需要真人时请说“转真人”。','Listening. Ask a question or say “I need a real person.”')};
      rec.onresult=e=>{const last=e.results[e.resultIndex||0];if(last?.isFinal!==false)heard(t,last?.[0]?.transcript?.trim()||'')};
      rec.onerror=e=>failed(t,e.error);
      rec.onend=()=>{if(!t.handled)failed(t,'no-speech')};
      clearTimeout(t.timer);t.timer=setTimeout(()=>failed(t,'no-speech'),30000);
      // Newer browsers use our live audio track; older engines open their own mic.
      try{rec.start(stream.getAudioTracks()[0])}catch(e){if(e.name!=='TypeError')throw e;rec.start()}
    }catch(e){failed(t,e.name)}
  }
  function changeLanguage(){
    if(!call)return;
    if(call.humanOnly)return state('paused','已在人工对话中，需要通话请点“转人工”。','You are in live chat. Tap Live agent to call.');
    call.replay=null;
    if(panel.dataset.state==='paused')return state('paused','已暂停','Paused');
    greet();
  }
  function open(options){
    close();call=options;
    document.body.dataset.voice='ai';panel.hidden=false;
    if(call.humanOnly)return changeLanguage();
    greet();
  }
  mic.onclick=()=>{
    if(!turn&&call?.replay){
      const {text,code,greeting}=call.replay;
      return sayThenListen(text,code,greeting);
    }
    if(!turn)return listen();
    stop();state('paused','已暂停，麦克风已关闭。','Paused. The microphone is off.');
  };
  $('#voiceEnd').onclick=close;
  $('#voiceHuman').onclick=transfer;
  window.addEventListener('pagehide',close);
  document.addEventListener('visibilitychange',()=>{if(document.hidden)close()});
  window.BagongVoice={setPlayer:player=>{playClip=player},open,close,active:()=>!!call,read,silence,changeLanguage};
})();
