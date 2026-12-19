// Lightweight offline guardrail. Only report paths and categories, never credential values.
import {execFileSync} from 'node:child_process';
const git=(...args)=>execFileSync('git',args,{maxBuffer:32*1024*1024});
const names=git('ls-files','-z').toString().split('\0').filter(Boolean);
const patterns=[
 ['provider key',/(?:AIza[\w-]{32,}|AQ\.[\w-]{45,}|sk-(?:proj-|ant-)?[\w-]{24,}|gh[pousr]_[\w]{30,}|github_pat_[\w]{35,}|AKIA[A-Z0-9]{16}|xox[baprs]-[\w-]{18,})/],
 ['private key',/-----BEGIN (?:OPENSSH |RSA |EC )?PRIVATE KEY-----/],
 ['credential URL',/(?:postgres(?:ql)?|mysql|mongodb(?:\+srv)?):\/\/[^\s/:]+:[^\s/@]{8,}@/i],
 ['token',/eyJ[\w-]{12,}\.eyJ[\w-]{10,}\.[\w-]{15,}/],
 ['assignment',/(?:api[-_]?key|access[-_]?token|client[-_]?secret|private[-_]?key|password|jwt_secret)["']?\s*[:=]\s*["'][a-z0-9_./+=-]{14,}/i]
];
for(const name of names){
 if(/(^|\/)(\.env($|\.)|.*\.(pem|key|p12|pfx)$|.*(?:credentials|service-account).*\.json$)/i.test(name)&&!name.endsWith('.env.example')){
   console.error('Sensitive filename:',name);process.exitCode=1;
 }
 const data=git('show',':'+name).toString('latin1');
 for(const [kind,re] of patterns)if(re.test(data)){
   console.error('Review '+kind+':',name);process.exitCode=1;
 }
}
console.log('Checked '+names.length+' tracked files (index).');
