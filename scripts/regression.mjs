import test from 'node:test';
import assert from 'node:assert/strict';
import {spawnSync} from 'node:child_process';
import {mkdtempSync,writeFileSync,rmSync} from 'node:fs';
import {tmpdir} from 'node:os';
import {join} from 'node:path';
import {fileURLToPath} from 'node:url';
const cli=fileURLToPath(new URL('./coordination.mjs',import.meta.url));
const inventory=fileURLToPath(new URL('./repository-inventory.mjs',import.meta.url));
const h={task:'P1-01',agent:'test',scope:'read',next:'review',status:'blocked',owned_paths:[],evidence:[],tests:[],gaps:['missing']};
const header='| ID | Task | Status | Acceptance |\n|---|---|---|---|\n';
const row='| P1-01 | Task | Done | evidence |';
for(const [name,mode,value,expected] of [
 ['alias','passport',{id:'a',title:'A',entry:'index',platform:'web'},0],['null','passport',null,1],['blank id','passport',{id:' '},1],['numeric platform','passport',{id:'a',platform:2},1],['mixed platform','passport',{id:'a',platform:['web',2]},1],['object name','passport',{id:'a',name:{}},1],['valid handoff','handoff',h,0],['bad status','handoff',{...h,status:'maybe'},1],['blank next','handoff',{...h,next:' '},1],['empty gap','handoff',{...h,gaps:[]},1],['bad evidence','handoff',{...h,evidence:[2]},1],['done without evidence','handoff',{...h,status:'done'},1],['done with evidence','handoff',{...h,status:'done',evidence:['ref'],tests:['check']},0],['valid queue','queue',header+row,0],['CRLF','queue',(header+row).replaceAll('\n','\r\n'),0],['duplicate','queue',header+row+'\n'+row,1],['bad id','queue',header+row.replace('P1-01','oops'),1],['extra column','queue',header+row+' extra |',1],['empty queue','queue',header,1],['malformed JSON','passport','{',1]]){
 test(name,()=>{const dir=mkdtempSync(join(tmpdir(),'coord-'));try{const p=join(dir,'input');writeFileSync(p,mode==='queue'||name==='malformed JSON'?value:JSON.stringify(value));const r=spawnSync(process.execPath,[cli,mode,p],{encoding:'utf8'});assert.equal(r.status,expected,r.stderr);if(name==='alias')assert.equal(JSON.parse(r.stdout).test_command,null);}finally{rmSync(dir,{recursive:true,force:true});}});
}
test('missing args',()=>assert.equal(spawnSync(process.execPath,[cli]).status,1));
for(const [name,scenario,expected,count] of [['pagination','pages',0,101],['empty','empty',0,0],['HTTP failure','http',1,0],['second page failure','second',1,0],['network failure','network',1,0]])test(name,()=>{
 const dir=mkdtempSync(join(tmpdir(),'inventory-'));try{const mock=join(dir,'mock.mjs');writeFileSync(mock,`let calls=0;globalThis.fetch=async url=>{calls++;if(!url.endsWith('page='+calls))throw Error('bad pagination');const s=${JSON.stringify(scenario)};if(s==='network')throw Error('offline');if(s==='http'||(s==='second'&&calls===2))return {ok:false,status:403};return {ok:true,json:async()=>Array.from({length:s==='empty'?0:calls===1?100:1},(_,i)=>({name:'repo'+calls+'-'+i,default_branch:'main',archived:false,fork:false}))};};`);const r=spawnSync(process.execPath,['--import',mock,inventory,'example'],{encoding:'utf8'});assert.equal(r.status,expected,r.stderr);if(!expected)assert.equal(JSON.parse(r.stdout).length,count);else assert.equal(r.stdout,'');}finally{rmSync(dir,{recursive:true,force:true});}
});
