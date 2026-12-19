// Re-score the published outcomes without an API account. Exact evidence is not semantic grading.
import {readFileSync} from 'node:fs';
import assert from 'node:assert/strict';
const read=f=>JSON.parse(readFileSync(new URL(f+'.json',import.meta.url),'utf8'));
const before=read('baseline'),after=read('candidate'),extra=read('holdout');
const inputs=({group,query,expect,previous,zh,en,lang,checks})=>({group,query,expect,previous,zh,en,lang,checks});
assert.deepEqual(before.rows.map(inputs),after.rows.map(inputs));
assert.equal(new Set([...after.rows,...extra.rows].map(r=>r.query)).size,180);
assert.equal(before.edition,after.edition);assert.equal(after.edition,extra.edition);
function correct(r){
 if(r.failed)return false;
 if(r.group==='control')return r.actual===r.expect;
 if(r.group==='translation')return !!r.actual&&r.checks.every(s=>new RegExp(s,'i').test(r.actual));
 if(r.group==='canonical'?r.via!=='catalog':!r.via?.startsWith('model'))return false;
 if(r.expect==='no-evidence')return !r.actual.length&&['unknown','clarify'].includes(r.action);
 return r.actual.length===1&&r.actual[0]===r.expect&&r.evidence&&
   (!r.zh||r.prefix[0].includes(r.zh)&&r.prefix[1].includes(r.en));
}
for(const [name,run] of Object.entries({baseline:before,candidate:after,holdout:extra})){
 const {rows,usage}=run;
 const times=rows.filter(r=>r.called).map(r=>r.modelMs).sort((a,b)=>a-b);
 assert.equal(times.length,usage.requestCount);
 assert.equal(rows.length,name==='holdout'?16:164);
 for(const r of rows)assert.equal(correct(r),r.pass,r.query);
 const mid=Math.floor(times.length/2);
 console.log(name,run.model,rows.length,'tests;',times.length,'calls; p50/p95 ms:',
   (times[mid]+times[Math.floor((times.length-1)/2)])/2,times[Math.ceil(times.length*.95)-1]);
 for(const group of new Set(rows.map(r=>r.group))){
   const g=rows.filter(r=>r.group===group);
   console.log(' ',group,g.filter(correct).length+'/'+g.length);
 }
 const topics=rows.filter(r=>['paraphrase','new','followup','holdout'].includes(r.group));
 const rule=topics.filter(r=>r.baseline.length===1&&r.baseline[0]===r.expect);
 console.log('  exact topic: rules',rule.length,'system',topics.filter(correct).length,'of',topics.length);
}

// Compare identical published test inputs; do not count non-model control paths as model successes.
const fixed=[...after.rows,...extra.rows].map(inputs);
for (const key of ['lite','flash','minimal']) {
 const {rows,edition,model,thinking,usage}=read('comparison/'+key);
 assert.equal(edition,after.edition);
 assert.equal(model,key==='lite'?'gemini-2.5-flash-lite':'gemini-3.5-flash');
 assert.equal(thinking,key==='minimal'?'minimal':'default');
 assert.deepEqual(rows.map(inputs),fixed);
 for (const row of rows) assert.equal(correct(row),row.pass,row.query);
 const times=rows.filter(r=>r.called).map(r=>r.modelMs).sort((a,b)=>a-b);
 assert.equal(times.length,usage.requestCount);
 assert.equal(times.length,73);
 assert.ok(times.every(ms=>Number.isFinite(ms)&&ms>0));
 const rate=(...groups)=>{
   const g=rows.filter(r=>groups.includes(r.group));
   return g.filter(correct).length+'/'+g.length;
 };
 console.log(model,thinking,'topics',rate('paraphrase','new','followup','holdout'),
   'base',rate('paraphrase','new','followup'),'holdout',rate('holdout'),
   'unknown',rate('unknown','unseen-unknown'),'translation',rate('translation'),
   'canonical',rate('canonical'),'control',rate('control'),
   'p50/p95 ms',times[Math.floor(times.length/2)],times[Math.ceil(.95*times.length)-1]);
}
