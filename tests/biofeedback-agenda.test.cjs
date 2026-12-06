const test=require('node:test');
const assert=require('node:assert/strict');
const {normalize,nextOccurrence,createStore}=require('../biofeedback-agenda.js');
const base=()=>({enabled:true,days:[1,3,5],time:'08:30',protocol:'coerencia',times:[5,0,5,0],minutes:5,endSound:false,audio:{mode:'voice',voiceSource:'device',voiceURI:'pt-BR-local',volume:40}});
test('Agenda normalizes days and preset timing and retains device voice preferences',()=>{
 const p=normalize({...base(),days:[5,1,1],times:[2,0,2,0]});assert.deepEqual(p.days,[1,5]);assert.deepEqual(p.times,[5,0,5,0]);assert.equal(p.audio.voiceURI,'pt-BR-local');
});
test('Local next occurrence handles today, a passed time, weekends and a week rollover',()=>{
 const p=normalize(base());const monday=new Date(2026,9,19,8,0,0);
 assert.equal(nextOccurrence(p,monday).getDate(),19);
 assert.equal(nextOccurrence(p,new Date(2026,9,19,8,31)).getDate(),21);
 assert.equal(nextOccurrence(p,new Date(2026,9,23,9)).getDate(),26);
 const friday={...p,days:[5]};assert.equal(nextOccurrence(friday,new Date(2026,9,23,8,30)).getDate(),23);assert.equal(nextOccurrence(friday,new Date(2026,9,23,8,30,1)).getDate(),30);
 assert.equal(nextOccurrence({...p,enabled:false},monday),null);
});
test('Invalid times, durations and custom rhythms are rejected before storage',()=>{
 for(const patch of [{days:[]},{days:[9]},{time:'25:00'},{time:'08:99'},{minutes:0},{minutes:1.5},{minutes:181},{protocol:'unknown'},{protocol:'custom',times:[0,0,0,0]},{audio:{mode:'voice',voiceSource:'device',volume:101}}])assert.throws(()=>normalize({...base(),...patch}));
 assert.equal(normalize({...base(),enabled:false,days:[]}).enabled,false);
 assert.equal(normalize({...base(),minutes:null}).minutes,null);
});
test('Saving and restoring the agenda works without network and failed writes preserve the previous plan',()=>{
 const data=new Map();let fail=false;const storage={getItem:k=>data.get(k),setItem(k,v){if(fail)throw Error('full');data.set(k,v)}};
 const first=createStore(storage);first.save(base());assert.deepEqual(createStore(storage).get(),normalize(base()));
 fail=true;assert.throws(()=>first.save({...base(),time:'21:00'}));assert.equal(first.get().time,'08:30');
 data.set('respiratoryAgenda.v1','bad json');assert.equal(createStore(storage).get(),null);
});
test('Custom half-second rhythms survive an agenda save and reload',()=>{
 const data=new Map();
 const storage={getItem:key=>data.get(key),setItem:(key,value)=>data.set(key,value)};
 const times=[3.5,0,4.5,1.5];
 const plan={...base(),protocol:'custom',times};
 createStore(storage).save(plan);
 assert.deepEqual(createStore(storage).get().times,times);
 assert.deepEqual(normalize({...plan,times:[3.5,0.5,4.5,1.5]}).times,[3.5,0.5,4.5,1.5]);
 for(const invalid of [3.25,'3.5',null,NaN,Infinity,8.5]){
  assert.throws(()=>normalize({...plan,times:[invalid,0,4.5,1.5]}));
 }
});

test('The guided and resting presets keep their exact cycle times in the agenda',()=>{
 for(const [protocol,times,rpm] of [['guiado10',[2,0,3,1],10],['repouso12',[2,0,2.5,0.5],12]]){
  const plan=normalize({...base(),protocol});
  assert.deepEqual(plan.times,times);
  assert.equal(60/plan.times.reduce((a,b)=>a+b),rpm);
 }
});

test('Restore a saved Diafragmática without silently adopting a newer preset',async()=>{
 const fs=require('node:fs'),vm=require('node:vm');
 const name='respiratoryAgenda.v1';
 const old={...base(),protocol:'diafragmatica',times:[4,1,6,1]};
 const data=new Map([[name,JSON.stringify(old)]]);let writes=0,started;
 const storage={getItem:key=>data.get(key),setItem(key,value){writes++;data.set(key,value);}};
 const store=createStore(storage);
 assert.equal(writes,0);
 assert.equal(store.restoredPreset(),'Diafragmática');
 assert.deepEqual(store.get(),{...old,protocol:'custom'});
 const nodes=new Map();
 const get=id=>{
  if(!nodes.has(id))nodes.set(id,{textContent:'',events:{},value:id.startsWith('agendaDay')?id.slice(-1):'',addEventListener(event,fn){this.events[event]=fn;}});
  return nodes.get(id);
 };
 const window={respiratoryRhythm:require('../biofeedback-session.js'),localStorage:storage,setInterval:()=>1,addEventListener(){}};
 vm.runInNewContext(fs.readFileSync(require.resolve('../biofeedback-agenda.js'),'utf8'),{window,document:{getElementById:get,addEventListener(){}},Date});
 window.createRespiratoryAgendaUI({getCurrent:()=>({}),isBusy:()=>false,startPlan:async plan=>{started=plan;return {ok:true};}});
 assert.equal(get('agendaProtocol').value,'custom');assert.match(get('agendaRhythm').textContent,/4–1–6–1.+5 irpm/);
 assert.match(get('agendaStatus').textContent,/Mantivemos os tempos/);
 assert.equal(writes,0);
 await get('agendaStart').events.click();
 assert.deepEqual(Array.from(started.times),old.times);
 get('agendaTime').value='09:00';get('agendaSave').events.click();
 assert.equal(writes,1);
 assert.deepEqual(createStore(storage).get().times,old.times);
 get('agendaProtocol').value='diafragmatica';get('agendaProtocol').events.change();
 assert.match(get('agendaRhythm').textContent,/2,5–0–3,5–0.+10 irpm/);
 get('agendaSave').events.click();
 assert.deepEqual(createStore(storage).get().times,[2.5,0,3.5,0]);
 await get('agendaStart').events.click();
 assert.deepEqual(Array.from(started.times),[2.5,0,3.5,0]);
});
test('A known saved preset without valid timing falls back to the catalogue',()=>{
 for(const times of [undefined,[0,0,0,0],[null,0,3.5,0]]){
  const storage={getItem:()=>JSON.stringify({...base(),protocol:'diafragmatica',times})};
  const store=createStore(storage);
  assert.equal(store.restoredPreset(),null);
  assert.deepEqual(store.get().times,[2.5,0,3.5,0]);
 }
});
