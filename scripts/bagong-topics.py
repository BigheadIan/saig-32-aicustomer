"""Generate the public topic-only matcher from the same questions as the API."""
import json
from pathlib import Path
root=Path(__file__).resolve().parents[1]
src=(root/'backend/src/services/bagong.js').read_text()
data=json.loads((root/'backend/data/bagong32.json').read_text())
rows=[{k:q[k] for k in ('id','qzh','qen','pattern')} for q in data['records']]
js=src[src.index('const sensitive='):src.index('// Read only public fields')].replace('export function','function')
out='(()=>{const records='+json.dumps(rows,ensure_ascii=False,indent=1)+';\n'+js+"""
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
"""
(root/'admin/public/bagong-topics.js').write_text(out)
