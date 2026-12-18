(()=>{const records=[
 {
  "id": "checkin",
  "qzh": "几点可以办理入住？",
  "qen": "When can I check in?",
  "pattern": "入住|check[ -]?in|arrive early|到店|辦理入住|办理入住|early arrival|room ready|入住时间|進房|进房|access my room|when.*get.*room"
 },
 {
  "id": "checkout",
  "qzh": "退房截止时间？可以延迟吗？",
  "qen": "When do I need to check out?",
  "pattern": "退房|check[ -]?out|late departure|離店|离店|leave my room|leave the room|vacate|退間|退房时间"
 },
 {
  "id": "breakfast",
  "qzh": "早餐几点供应，房费是否含早？",
  "qen": "When is breakfast served, and is it included?",
  "pattern": "早餐|早飯|早饭|breakfast|含早|早點|早点|morning meal|morning buffet|早晨自助餐|早餐供應|breakfast hours|自助早|break fast"
 },
 {
  "id": "wifi",
  "qzh": "客房无线网络怎么连接？",
  "qen": "How do I connect to the guest Wi-Fi?",
  "pattern": "wi[ -]?fi|無線|无线|網路|网络|internet|上网|上網|wifi|wi‑fi|wireless|wi‐fi|wi–fi|wi fi|上網密碼"
 },
 {
  "id": "luggage",
  "qzh": "入住前或退房后能寄存行李吗？",
  "qen": "Can I leave my bags before check-in or after check-out?",
  "pattern": "行李|luggage|baggage|bags|寄存|寄放|suitcase|store my bag|leave my bag|keep my bag|store.*bags|locker|left luggage"
 },
 {
  "id": "access",
  "qzh": "有电梯和无障碍通道吗？",
  "qen": "Is there a lift or step-free access?",
  "pattern": "無障礙|无障碍|輪椅|轮椅|電梯|电梯|wheelchair|accessib|elevator|lift|无台阶|無階梯|step.free|barrier.free|step.less"
 },
 {
  "id": "parking",
  "qzh": "自驾住客在哪里停车？",
  "qen": "Where can I park my car?",
  "pattern": "停車|停车|parking|car park|自驾|自駕|车位|車位|park my car"
 },
 {
  "id": "pets",
  "qzh": "能带宠物入住吗？",
  "qen": "Can my pet stay with me?",
  "pattern": "寵物|宠物|pet\\b|pets\\b|dog|cat\\b|带狗|帶狗|带猫|帶貓"
 },
 {
  "id": "location",
  "qzh": "巴公房子在哪里？",
  "qen": "Where is Bagong House?",
  "pattern": "地址|位置|(?:巴公房子|酒店|饭店|飯店|旅馆)(?:位于|位於|在哪)|address|where (?:is|can i find) (?:the hotel|bagong house)|which district|located|怎么走|怎麼走|在哪儿|在哪裡|在哪里|how (?:do|can) i get (?:there|to bagong)|where.*bagong|坐落|怎么去巴公|怎么到巴公|怎麼去巴公|怎麼到巴公|where.*巴公房子"
 },
 {
  "id": "nearby",
  "qzh": "周边有哪些地方适合散步？",
  "qen": "What is there to see nearby?",
  "pattern": "周邊|周边|附近|散步|逛|nearby|around|walk|neighbou?rhood|sightsee|周圍|周围|周遭|景點|景点|things to do|places to visit|attractions|what to see|好玩|near here|sights|visit nearby|what.*see.*area|景区|景區|周围有什么|places of interest|tourist spots|sites nearby|near the hotel"
 },
 {
  "id": "metro",
  "qzh": "怎么乘地铁去黎黄陂路？",
  "qen": "How can I get to Lihuangpi Road by metro?",
  "pattern": "地鐵|地铁|交通|捷運|metro|subway|transport|train station|大智路|轨道交通|軌道交通|underground|dazhi|地铁站|地鐵站|坐几号线|坐幾號線|mrt|tube station|closest station|nearest station|交通方式"
 },
 {
  "id": "taxi",
  "qzh": "坐出租车怎么告诉司机目的地？",
  "qen": "What should I show my taxi driver?",
  "pattern": "計程車|出租車|出租车|打車|打车|taxi|cab\\b|网约车|網約車|司机|司機|driver"
 },
 {
  "id": "history",
  "qzh": "巴公房子哪年建成？",
  "qen": "When was Bagong House built?",
  "pattern": "歷史|历史|幾年|哪年|建成|何時建|何时建|history|when.*built|how old|year.*built|落成|始建|建于|建於|多久了|建的|竣工|建造时间|年代|1910|1901|completed|construction|story behind|什么时候建|什麼時候建|哪一年|when.*construct|date.*built|何年|巴公房子故事|巴公房子的故事|history of|建于哪|built in|when did.*build|哪一年蓋|蓋好|蓋的|建造於|建造于|巴公房子.*老|how long.*been here|tell me about bagong|background of|what is bagong|介绍.*巴公|介紹.*巴公"
 },
 {
  "id": "builders",
  "qzh": "是谁出资建造的？",
  "qen": "Who built Bagong House?",
  "pattern": "誰建|谁建|建造者|巴諾夫|巴诺夫|who.*built|baranov|builder|financ|谁出资|誰出資|谁.*建|誰.*建|茶商|who.*(?:paid|funded|commissioned)|who.*(?:construct|built|build)|建造人"
 },
 {
  "id": "architecture",
  "qzh": "有什么建筑特色？",
  "qen": "What makes the architecture distinctive?",
  "pattern": "建築|建筑|風格|风格|architecture|style|red brick|triangle|三角|红砖|紅磚|外观|外觀|architectural|triangular|red.brick|courtyard|天井"
 },
 {
  "id": "opening",
  "qzh": "酒店什么时候开业？",
  "qen": "When did the hotel open?",
  "pattern": "開業|开业|開幕|开幕|改成|改造|reopen|opened|open as|became.*hotel|converted|开张|開張|when.*hotel open|when did it open|hotel opening"
 },
 {
  "id": "original",
  "qzh": "最初是做什么用的？",
  "qen": "What was it originally used for?",
  "pattern": "原来|原來|用途|最初|前身|以前|originally|original use|used to be|apartments?"
 },
 {
  "id": "tea",
  "qzh": "与万里茶道有什么关系？",
  "qen": "How is it linked to the tea trade?",
  "pattern": "茶道|茶路|tea road|tea trade|tea route|tea merchants.*trade"
 },
 {
  "id": "street",
  "qzh": "黎黄陂路为什么叫街头博物馆？",
  "qen": "Why is Lihuangpi Road called a street museum?",
  "pattern": "街头博物馆|街頭博物館|street museum|黎黄陂路有多长|黎黃陂路有多長|how long is lihuangpi"
 },
 {
  "id": "walk",
  "qzh": "从这里可以走到咸安坊吗？",
  "qen": "Can I walk to Xian’an Lane?",
  "pattern": "咸安坊|xian.?an"
 },
 {
  "id": "arrival",
  "qzh": "深夜到店如何办理？",
  "qen": "What if I arrive late at night?",
  "pattern": "深夜|晚到|夜间入住|夜間入住|半夜|凌晨|late arrival|arrive late|after midnight|late check[ -]?in|check in late|晚上到"
 },
 {
  "id": "amenity",
  "qzh": "可以补充毛巾或洗漱用品吗？",
  "qen": "Can I get fresh towels or toiletries?",
  "pattern": "毛巾|牙刷|洗漱|备品|備品|枕头|枕頭|towels?|toiletries|pillow|toothbrush"
 },
 {
  "id": "cleaning",
  "qzh": "如何安排打扫客房？",
  "qen": "How can I arrange housekeeping?",
  "pattern": "打扫|打掃|清洁|清潔|客房服务|客房服務|housekeeping|clean my room|room cleaning"
 },
 {
  "id": "diet",
  "qzh": "早餐有素食或过敏原标示吗？",
  "qen": "Are there vegetarian options or allergen labels?",
  "pattern": "过敏|過敏|素食|忌口|清真|vegan|vegetarian|allerg|halal"
 },
 {
  "id": "keycard",
  "qzh": "房卡丢了怎么办？",
  "qen": "I lost my room key. What should I do?",
  "pattern": "房卡|门卡|門卡|key card|keycard|room key|locked out|lost my key"
 },
 {
  "id": "lost",
  "qzh": "遗失物品如何联系？",
  "qen": "How do I report a lost item?",
  "pattern": "遗失|遺失|失物|丢东西|丟東西|lost (?:item|property|my bag)|left something"
 },
 {
  "id": "invoice",
  "qzh": "住宿发票怎么开？",
  "qen": "How do I request an invoice?",
  "pattern": "发票|發票|收据|收據|invoice|receipt"
 },
 {
  "id": "booking",
  "qzh": "能查房价、空房或修改订单吗？",
  "qen": "Can I check rates, availability or change a reservation?",
  "pattern": "房价|房價|空房|余房|有房|訂房|订房|預訂|预订|改期|取消|退款|空的房|room rates?|room.{0,8}availab|availab.{0,8}room|^any availability|rooms? (?:left|tonight)|cancel|refund|change.*reservation|my reservation|change my booking|how much.*room|book (?:a|the) room|room price|vacanc|客房价格|reschedule|room cost|vacant|make a booking"
 },
 {
  "id": "airport",
  "qzh": "从机场或火车站怎么来？",
  "qen": "How do I get here from the airport or railway station?",
  "pattern": "机场|機場|火车站|火車站|高铁站|高鐵站|airport|railway station|train station|shuttle"
 },
 {
  "id": "facilities",
  "qzh": "有健身房、泳池或自助洗衣房吗？",
  "qen": "Is there a gym, pool or laundry room?",
  "pattern": "健身|泳池|游泳|洗衣|烘干|烘乾|gym|fitness|pool|laundry|dryer|设施|設施|facilities|amenities|exercise|swimming|wash my clothes|launderette|健身中心|有哪些設備|有哪些设备|amenities"
 },
 {
  "id": "family",
  "qzh": "可以加床或提供婴儿床吗？",
  "qen": "Can I request an extra bed or a cot?",
  "pattern": "加床|婴儿|嬰兒|儿童|兒童|小孩|extra bed|baby|crib|cot\\b|children"
 },
 {
  "id": "quiet",
  "qzh": "房内噪音或空调故障怎么办？",
  "qen": "Who can help with noise or a broken air conditioner?",
  "pattern": "噪音|太吵|空调|空調|维修|維修|坏了|壞了|noise|noisy|air.condition|broken|repair"
 },
 {
  "id": "deposit",
  "qzh": "入住需要交押金吗？",
  "qen": "Is there a security deposit at check-in?",
  "pattern": "押金|保证金|保證金|deposit|payment method|支付方式|付款方式"
 },
 {
  "id": "breakfastroom",
  "qzh": "早餐在哪里吃？",
  "qen": "Where is breakfast served?",
  "pattern": "早餐.{0,5}(哪|几楼|幾樓|位置|地点|地點)|早餐厅|早餐廳|where.*breakfast|breakfast (location|room|venue)|what floor.*breakfast"
 },
 {
  "id": "takeaway",
  "qzh": "一早出发能打包早餐吗？",
  "qen": "Can I get breakfast to go?",
  "pattern": "打包|外带早餐|外帶早餐|breakfast to go|packed breakfast|takeaway breakfast|breakfast box"
 },
 {
  "id": "smoking",
  "qzh": "客房内可以吸烟吗？",
  "qen": "Can I smoke in my room?",
  "pattern": "吸烟|吸煙|抽烟|抽煙|禁烟|禁煙|smok|vaping"
 },
 {
  "id": "parcel",
  "qzh": "能帮忙代收快递吗？",
  "qen": "Can I have a parcel delivered?",
  "pattern": "快递|快遞|包裹|代收|parcel|package delivery|receive a package"
 },
 {
  "id": "wake",
  "qzh": "可以预约叫醒服务吗？",
  "qen": "Can I request a wake-up call?",
  "pattern": "叫醒|晨唤|晨喚|闹钟|鬧鐘|wake[ -]?up|wake me|alarm"
 },
 {
  "id": "water",
  "qzh": "房间里的饮用水还可以补充吗？",
  "qen": "Can I get more drinking water?",
  "pattern": "矿泉水|礦泉水|饮用水|飲用水|瓶装水|瓶裝水|迷你吧|minibar|bottled water|drinking water|more water"
 },
 {
  "id": "bike",
  "qzh": "沿黎黄陂路可以看到哪些老建筑？",
  "qen": "What can I see along Lihuangpi Road?",
  "pattern": "沿线|沿線|沿途|沿街|宋庆龄|宋慶齡|along lihuangpi|soong ching|august 7|八七会议|八七會議|沿黎[黄黃]陂路"
 },
 {
  "id": "floors",
  "qzh": "巴公房子原有几层？",
  "qen": "How many floors did the original building have?",
  "pattern": "几层|幾層|多少层|多少層|how many (floors|storeys|stories)|basement|地下室"
 },
 {
  "id": "protection",
  "qzh": "巴公房子是什么时候受到保护的？",
  "qen": "When did Bagong House receive heritage protection?",
  "pattern": "保护单位|保護單位|文保|受到保护|受到保護|heritage protection|protected building|protected status|1993|2021"
 },
 {
  "id": "wings",
  "qzh": "大巴公和小巴公怎么区分？",
  "qen": "What is the difference between Da Bagong and Xiao Bagong?",
  "pattern": "大巴公|小巴公|da bagong|xiao bagong|two wings"
 },
 {
  "id": "residents",
  "qzh": "最初住在这里的是什么人？",
  "qen": "Who lived here originally?",
  "pattern": "谁住|誰住|住在这里|住在這裡|住过|住過|住户|住戶|who lived|who used to live|early residents|first tenants"
 }
];
const sensitive=/\b(?=[a-z0-9]{7,}\b)(?:[a-z]*\d){3}[a-z0-9]*\b|证件|證件|身[份分][证證]|护照|護照|passport|\bID\b|[0-9]{5}|(?:\d[\s._-]*){6}|@/iu;
function privateText(text){
 const filtered=text.normalize('NFKC').replace(/\p{Cf}/gu,'');
 return sensitive.test(filtered) || /证件|證件|身[份分][证證]|[护護]照|passport|(?:\d\D{0,3}){6}/iu.test(filtered.replace(/[\s._-]/g,''));
}
function detectLanguage(q,previous='zh'){
 const clean=String(q).normalize('NFKC').trim();
 const noNames=clean.replace(/巴公房子|黎[黃黄]陂路|大智路|武[汉漢]|咸安坊/g,'');
 if(/[\u3400-\u9fff]/.test(noNames))return 'zh';
 if(/^(wi[ -]?fi|ok|hi|hello|\d+)$/i.test(clean))return previous;
 if(/[a-z]{2}/i.test(noNames))return 'en';
 return /[\u3400-\u9fff]/.test(clean)?'zh':previous;
}
// A reference to reception, a complaint or an ASR failure isn't consent to call.
function wantsHuman(raw) {
 const q=String(raw||'').normalize('NFKC').toLowerCase().replace(/[’‘]/g,"'").replace(/[，。！？,.!?;:]/g,' ').replace(/\s+/g,' ').trim();
 if(!q||privateText(q))return false;
 if(/\b(no|not|never|don'?t|didn'?t|doesn'?t|wouldn'?t|can'?t|stop|cancel|without|avoid|instead of|how (do|can|would)|if i)\b/.test(q))return false;
 const chinese=q.replace(/\s/g,'');
 if(/不[想用必需希望要转轉叫打找]|[别別][转轉接幫帮]|取消|[无無]需|怎[么麼]|如何|假如|如果|[电電][话話][号號]|[号號][码碼]|地址/.test(chinese))return false;
 if(/^(请|請|帮我|幫我|麻烦|麻煩)?(真人|人工|人工客服|真人客服|客服人员|客服人員|前台人工)(谢谢|謝謝)?$/.test(chinese))return true;
 const request=/(?:转接?|轉接?|接通|联系|聯繫|聯絡|联络|想[找跟和要]|我要|需要|叫|找|让|讓)(?:我|到|给|給|一?位|一下|个|個|一个|一個|酒店|的){0,4}(?:真人(?:客服)?|人工(?:客服)?|前台|前臺|柜台|櫃台|客服(?:人员|人員)?)(?:接听|接聽|接手|接一下|服务|服務|说话|說話|通话|通話|可以吗|可以嗎|谢谢|謝謝|吧|一下|服务员|服務員|好嗎|好吗)*$/;
 if(request.test(chinese))return true;
 const who='(?:(?:a|an|the|your) )?(?:(?:real|live|human) )?(?:agent|person|human|representative|operator|receptionist|staff member|customer service|front desk|reception|someone real|someone from reception)';
 const direct="(?:(?:i |we )?(?:need|want|would like)|i'?d like|can i (?:have|get)|get me|(?:connect|transfer|put|switch|pass|send|route)(?: me)?(?: through)?(?: to)?|(?:talk|speak|chat)(?:ing)? (?:to|with)|call|contact|reach)";
 return new RegExp('(?:^|\\b)'+direct+' '+who+'(?: now| please| thanks| thank you| right now| if possible| for me| instead| about .*)*$').test(q)
   || /^(?:please )?(?:live agent|human agent|real person|real human|human|operator|agent|receptionist|customer service)(?: please| now| thanks)?$/.test(q);
}
function classify(raw) {
 const q=String(raw||'').normalize('NFKC').trim().slice(0,500);
 const lang=detectLanguage(q);
 if(privateText(q))return {lang,kind:'privacy',ids:[]};
 if(wantsHuman(q))return {lang,kind:'transfer',ids:[]};
 const key=text=>text.normalize('NFKC').trim().toLowerCase().replace(/[?!.。]+$/u,'');
 const exact=records.find(r=>[r.qzh,r.qen].some(v=>key(v)===key(q)));
 const ids=exact?[exact.id]:records.filter(r=>new RegExp(r.pattern,'iu').test(q)).map(x=>x.id);
 const priority=['deposit','breakfastroom','takeaway','smoking','wake','parcel','water','floors','residents','wings','protection','bike','airport','diet','arrival','keycard','lost','tea','builders','original','opening','street','taxi','walk','metro','luggage','history','architecture','parking','access','pets','facilities','booking'].find(id=>ids.includes(id));
 return {lang,kind:'faq',ids:priority?[priority]:ids.slice(0,4)};
}

const starters=['checkin','breakfast','facilities','metro','history'];
const question=(id,lang)=>records.find(x=>x.id===id)?.['q'+lang];
window.bagongQuestions={privateText,wantsHuman,detectLanguage,question,initial:lang=>starters.map(id=>question(id,lang))};
window.bagongTopic=(q,preferred)=>{
 const {lang,kind,ids}=classify(q);
 const out=preferred||lang;
 if(kind==='privacy')return out==='en'?'No ID':'证件';
 if(kind==='transfer')return out==='en'?'human agent':'转人工';
 return question(ids[0],out) || (out==='en'?'Other enquiry':'其他咨询');
};
})();
