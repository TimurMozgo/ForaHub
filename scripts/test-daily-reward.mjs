import fs from 'node:fs';
import vm from 'node:vm';
import ts from 'typescript';
import assert from 'node:assert/strict';
let row=null,clock=Date.parse('2026-12-07T21:59:00Z');
class Clock extends Date {constructor(...a){super(...(a.length?a:[clock]));}static now(){return clock;}}
const DB={prepare(sql){return {bind(...args){return {async first(){return row?{...row}:null},async run(){if(row&&row.revision!==args[4])return {meta:{changes:0}};row={snapshot_json:args[1],revision:(row?.revision||0)+1};return {meta:{changes:1}};}}}}}};
let source=fs.readFileSync('app/api/quests/route.ts','utf8').replace(/import .*?;\r?\n/g,'');
const code=ts.transpileModule(source,{compilerOptions:{module:ts.ModuleKind.CommonJS,target:ts.ScriptTarget.ES2022}}).outputText;
const context={exports:{},env:{DB},getChatGPTUser:async()=>({userId:'test'}),Date:Clock,URL,Intl,Response,crypto:globalThis.crypto};vm.runInNewContext(code,context);
const claim=()=>context.exports.POST(new Request('https://hub.test/api/quests',{method:'POST',headers:{origin:'https://hub.test','content-type':'application/json'},body:JSON.stringify({type:'claim',id:'daily'})}));
await Promise.all(Array.from({length:8},claim));assert.equal(JSON.parse(row.snapshot_json).xp,100);
clock+=120000;await claim();assert.equal(JSON.parse(row.snapshot_json).xp,100,'midnight must not reset 24h limit');
clock+=86400000;await claim();assert.equal(JSON.parse(row.snapshot_json).xp,200);
await claim();assert.equal(JSON.parse(row.snapshot_json).xp,200);
console.log('PASS: concurrent claims, midnight cooldown, 24-hour renewal, repeat claim');

