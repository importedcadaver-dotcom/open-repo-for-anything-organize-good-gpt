import {readFileSync} from 'node:fs';
import {pathToFileURL} from 'node:url';
const obj=x=>x!==null&&typeof x==='object'&&!Array.isArray(x);
const str=x=>typeof x==='string'&&x.trim().length>0;
function normalize(x){
 if(!obj(x)||!str(x.id))throw Error('missing or invalid id');
 const out={id:x.id,name:x.name??x.title??null,version:x.version??null,entrypoint:x.primary_entrypoint??x.entry??null,agent:x.agent_contribution??x.agent??null,platform:Array.isArray(x.platform)?x.platform:x.platform==null?[]:[x.platform],status:x.status??null,test_command:x.test_command??null};
 for(const [k,v] of Object.entries(out))if(k==='platform'?!v.every(str):v!==null&&!str(v))throw Error('invalid '+k);
 return out;
}
function validateHandoff(x){
 if(!obj(x))return ['expected object'];
 const errors=[];
 for(const k of ['task','agent','scope','next','status'])if(!str(x[k]))errors.push('invalid '+k);
 for(const k of ['owned_paths','evidence','tests','gaps'])if(!Array.isArray(x[k])||!x[k].every(str))errors.push('invalid '+k);
 if(!['blocked','done','partial','open'].includes(x.status))errors.push('unknown status');
 if(x.status==='blocked'&&(!Array.isArray(x.gaps)||!x.gaps.length))errors.push('blocked requires gap');
 if(x.status==='done'&&(!x.evidence?.length||!x.tests?.length))errors.push('done requires evidence and tests');
 return errors;
}
function validateQueue(s){
 const errors=[],seen=new Set();let active=false;
 for(const line of s.split(/\r?\n/)){
 const l=line.trim();
 if(/^\|\s*ID\s*\|\s*Task\s*\|\s*Status\s*\|\s*Acceptance\s*\|$/.test(l)){active=true;continue;}
 if(!active)continue;
 if(!l.startsWith('|')){if(seen.size)break;continue;}
 if(/^\|[\s|:-]+\|$/.test(l))continue;
 const cells=l.split('|').slice(1,-1).map(x=>x.trim());
 const [id,task,status,acceptance]=cells;
 if(!l.endsWith('|')||cells.length!==4||!/^P\d+-\d+$/.test(id)||seen.has(id)||!task||!acceptance||!['Done','Open','Blocked','Partial'].includes(status))errors.push('invalid row: '+(id||'?'));
 seen.add(id);
 }
 if(!seen.size)errors.push('no tasks');return errors;
}
export {normalize,validateHandoff,validateQueue};
if(process.argv[1]&&import.meta.url===pathToFileURL(process.argv[1]).href){
 try{const [mode,path,...extra]=process.argv.slice(2);if(!['passport','queue','handoff'].includes(mode)||!path||extra.length)throw Error('usage: node coordination.mjs passport|queue|handoff FILE');const raw=readFileSync(path,'utf8');const result=mode==='passport'?normalize(JSON.parse(raw)):mode==='queue'?validateQueue(raw):validateHandoff(JSON.parse(raw));console.log(JSON.stringify(result,null,2));if(Array.isArray(result)&&result.length)process.exitCode=1;}catch(e){console.error(e.message);process.exitCode=1;}
}
