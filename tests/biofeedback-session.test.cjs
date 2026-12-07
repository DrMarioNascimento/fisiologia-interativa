const test=require('node:test');
const assert=require('node:assert/strict');
const fs=require('node:fs');
const vm=require('node:vm');
const path=require('node:path');
const {createModel,presets}=require('../biofeedback-session.js');
const root=path.resolve(__dirname,'..');
const rhythm={name:'Diafragmática',times:[4,1,6,1]};
const memory=()=>{const data=new Map();return {getItem:k=>data.get(k),setItem:(k,v)=>data.set(k,v),data}};
test('Timed session becomes due at the target and completes only at a cycle boundary',()=>{
 const model=createModel(memory());model.start({targetMs:60000,rhythm});
 assert.equal(model.update(59999,4).due,false);assert.equal(model.update(60000,4).complete,false);
 assert.equal(model.update(61000,4).due,true);assert.equal(model.update(72000,5,true).complete,true);
 const {record,saved}=model.finish();assert.equal(saved,true);assert.equal(record.elapsedMs,72000);assert.equal(record.cycles,5);assert.equal(record.targetMs,60000);
 assert.equal(model.finish(),null);assert.equal(model.list().length,1);
});
test('Free sessions never end automatically; history survives recreation and preserves rhythm changes',()=>{
 const storage=memory(),model=createModel(storage);model.start({rhythm});assert.equal(model.update(3600000,300,true).complete,false);
 model.rhythmChanged({name:'Personalizado',times:[5,0,5,0]},3600000);model.rhythmChanged({name:'Personalizado',times:[5,0,5,0]},3600100);
 model.update(3601000,300);model.finish('completed');const history=createModel(storage).list();assert.equal(history[0].rhythms.length,2);assert.deepEqual(history[0].rhythms[1].times,[5,0,5,0]);
});
test('Storage failure keeps a usable summary and prevents duplicate saves',()=>{
 const model=createModel({getItem(){throw Error('blocked')},setItem(){throw Error('blocked')}});model.start({targetMs:60000,rhythm});model.update(3000,0);
 const result=model.finish('reset');assert.equal(result.saved,false);assert.equal(result.record.status,'interrupted');assert.equal(model.list().length,1);assert.equal(model.finish(),null);
});
class Node {
 constructor(id=''){this.id=id;this.value='';this.checked=false;this.textContent='';this.children=[];this.events={};this.hidden=false;this.options=[];this.min='0';this.max='10';const classes=new Set();this.classList={add:x=>classes.add(x),remove:x=>classes.delete(x),contains:x=>classes.has(x),toggle:(x,on)=>{if(on===undefined)on=!classes.has(x);on?classes.add(x):classes.delete(x);return on}};this.style={setProperty(){}};}
 addEventListener(type,fn){(this.events[type]??=[]).push(fn)}
 get previousElementSibling(){return this.previousSibling??=new Node()}get nextElementSibling(){return this.nextSibling??=new Node()}
 setAttribute(name,value){this[name]=value}removeAttribute(name){delete this[name]}append(...nodes){this.children.push(...nodes)}prepend(...nodes){this.children.unshift(...nodes)}replaceChildren(...nodes){this.children=nodes}
 querySelector(selector){this.selectors??=new Map();if(!this.selectors.has(selector))this.selectors.set(selector,new Node('button'));return this.selectors.get(selector)}querySelectorAll(){return this.rows??=[new Node(),new Node(),new Node()]}setCustomValidity(s){this.validityMessage=s}reportValidity(){this.reported=true;return !this.validityMessage}
}
function page(file='biofeedback-respiratorio-smartphone.html', unlock=async()=>true, location){
 const html=fs.readFileSync(path.join(root,file),'utf8');
 const protocols=[...html.matchAll(/<button class="protocol" data-preset="([^"]+)">/g)].map(([,preset])=>Object.assign(new Node(),{dataset:{preset}}));
 const nodes=new Map(),storage=memory(),frames=new Map();let clock=0,frame=0,beeps=0;
 const ranges={inspiracao:[2,8],pausaCheia:[0,8],expiracao:[2,10],pausaVazia:[0,5]};
 const defaults={inspiracao:'4',pausaCheia:'1',expiracao:'6',pausaVazia:'1',sessionDuration:'free',sessionCustomMinutes:'5'};
 const get=id=>{if(!nodes.has(id)){const n=new Node(id);n.value=defaults[id]??'';if(ranges[id])[n.min,n.max]=ranges[id];if(id==='protocolCurrent')n.textContent='Diafragmática';if(['rpmReference','agendaGoogleBranch','agendaGoogle','agendaLocalTitle','agendaLocalHelp','toracicoProtocolos'].includes(id))n.hidden=true;nodes.set(id,n);}return nodes.get(id)};
 const doc={body:new Node('body'),getElementById:get,createElement:()=>new Node(),querySelectorAll:selector=>selector==='.protocol'?protocols:[],querySelector:()=>new Node(),addEventListener(){},documentElement:new Node('html'),hidden:false,visibilityState:'visible'};
 let audioPrefs=null;const audio={unlock,setRunning(){},phase(){},stop(){},complete(){beeps++},configure(p){audioPrefs={...p};return true},preferences:()=>audioPrefs||{mode:'off',voiceSource:'recorded',voiceURI:'',volume:45}};
 const context=vm.createContext({window:{localStorage:storage,createRespiratoryAudio:()=>audio,addEventListener(){},innerWidth:400,innerHeight:800},document:doc,localStorage:storage,performance:{now:()=>clock},navigator:{userAgent:'test',platform:'',maxTouchPoints:0},requestAnimationFrame(fn){frames.set(++frame,fn);return frame},cancelAnimationFrame:id=>frames.delete(id),setTimeout,clearTimeout,console,location,URLSearchParams});
 vm.runInContext(fs.readFileSync(path.join(root,'biofeedback-session.js'),'utf8'),context);
 const main=[...html.matchAll(/<script([^>]*)>([\s\S]*?)<\/script>/g)].find(m=>!m[1].includes('src=')&&m[2].includes('const ids='))[2];vm.runInContext(main,context);
 return {get,protocols,storage,context,call:s=>vm.runInContext(s,context),setClock:t=>{clock=t},tick(t){clock=t;const callbacks=[...frames.values()];frames.clear();callbacks.forEach(f=>f(t))},get audioPrefs(){return audioPrefs},get beeps(){return beeps},get pending(){return frames.size},history:()=>JSON.parse(storage.getItem('respiratorySessionHistory.v1')||'[]')};
}
for(const file of ['biofeedback-respiratorio-smartphone.html','biofeedback-respiratorio.html'])test(file+': pause time is excluded; completion saves once and restart creates a fresh session',async()=>{
 const p=page(file);p.get('sessionDuration').value='custom';p.get('sessionCustomMinutes').value='1';p.get('sessionEndSound').checked=true;
 await p.call('iniciar()');for(let t=250;t<=3000;t+=250)p.tick(t);await p.call('pausar()');
 p.setClock(20000);await p.call('iniciar()');for(let t=20250;t<=77000;t+=250)p.tick(t);
 assert.equal(p.history().length,1);assert.equal(p.history()[0].elapsedMs,60000);assert.equal(p.history()[0].cycles,10);assert.equal(p.get('fase').textContent,'CONCLUÍDA');assert.equal(p.beeps,1);assert.equal(p.pending,0);
 await p.call('resetar()');assert.equal(p.history().length,1);await p.call('iniciar()');assert.equal(p.get('ciclos').textContent,'0');p.tick(78000);await p.call('encerrarSessao()');assert.equal(p.history().length,2);assert.equal(p.history()[0].status,'interrupted');assert.equal(p.history()[0].elapsedMs,1000);
});
test('Reset saves partial progress, invalid durations cannot start, and sound is off by default',async()=>{
 const p=page();p.get('sessionDuration').value='custom';p.get('sessionCustomMinutes').value='0';await p.call('iniciar()');assert.equal(p.pending,0);assert.equal(p.get('sessionCustomMinutes').reported,true);
 p.get('sessionCustomMinutes').value='1';await p.call('iniciar()');p.tick(3000);await p.call('resetar()');await p.call('resetar()');assert.equal(p.history().length,1);assert.equal(p.history()[0].reason,'reset');assert.equal(p.beeps,0);
});
test('A deadline in the middle of a 13-second cycle waits until 65 seconds',async()=>{
 const p=page();p.get('sessionDuration').value='custom';p.get('sessionCustomMinutes').value='1';p.get('inspiracao').value='4';p.get('pausaCheia').value='1';p.get('expiracao').value='7';await p.call('iniciar()');
 for(let t=250;t<=60000;t+=250)p.tick(t);assert.equal(p.history().length,0);assert.equal(p.get('sessionLive').textContent,'Finalizando o ciclo atual…');
 for(let t=60250;t<=65000;t+=250)p.tick(t);assert.equal(p.history()[0].elapsedMs,65000);assert.equal(p.history()[0].cycles,5);assert.equal(p.pending,0);
});

for(const file of ['biofeedback-respiratorio-smartphone.html','biofeedback-respiratorio.html'])test(file+': a saved plan applies the duration, rhythm and guide before starting, and cannot replace an active session',async()=>{
 const p=page(file);const plan={protocol:'relaxamento',times:[4,0,6,0],minutes:3,endSound:true,audio:{mode:'voice',voiceSource:'device',voiceURI:'pt-local',volume:35}};
 const result=await p.call('iniciarAgenda('+JSON.stringify(plan)+')');assert.equal(result.ok,true);assert.equal(p.get('sessionDuration').value,'3');assert.equal(p.get('sessionEndSound').checked,true);assert.equal(p.get('pausaCheia').value,'0');assert.equal(p.get('protocolCurrent').textContent,'Relaxamento');assert.deepEqual(JSON.parse(JSON.stringify(p.audioPrefs)),plan.audio);
 p.tick(1000);const busy=await p.call('iniciarAgenda('+JSON.stringify({...plan,minutes:10})+')');assert.equal(busy.ok,false);assert.equal(p.get('sessionDuration').value,'3');await p.call('encerrarSessao()');assert.equal(p.history()[0].targetMs,180000);assert.deepEqual(p.history()[0].rhythms[0].times,[4,0,6,0]);
});

for(const file of ['biofeedback-respiratorio-smartphone.html','biofeedback-respiratorio.html'])test(file+': the visual exercise starts while audio unlock is pending',()=>{
 let unlockRequests=0;
 const p=page(file,()=>{unlockRequests++;return new Promise(()=>{})});
 p.call('iniciar()');
 assert.equal(unlockRequests,1);
 assert.equal(p.pending,1);
 p.tick(1000);
 assert.equal(p.get('fase').textContent,'INSPIRAR');
 assert.equal(p.get('pausar').disabled,false);
});

test('Professional protocol loads into the complete biofeedback, rests between series and saves the completed session',async()=>{
 const location={pathname:'/biofeedback-respiratorio-smartphone.html',search:'?percurso=fisioterapia&versao=fisioterapeuta'};
 const p=page(undefined,undefined,location);
 assert.equal(p.call('document.title'),'Biofeedback Respiratório — Versão Fisioterapeuta');
 assert.equal(p.get('agendaDropdown').hidden,false);
 assert.equal(p.get('audioDropdown').hidden,false);
 assert.equal(p.get('configDropdown').hidden,false);
 assert.equal(p.call('aplicarPlanoClinico({name:"Inválido",times:[3.25,0,4.5,1.5],reps:1,sets:2,rest:2})'),false);
 assert.equal(p.call('aplicarPlanoClinico({name:"Modelo clínico",times:[3.5,0,4.5,1.5],reps:1,sets:2,rest:2})'),true);
 assert.equal(p.get('protocolCurrent').textContent,'Modelo clínico');
 assert.equal(p.get('inspiracao').value,'3.5');
 assert.equal(p.get('rpm').textContent,'6,3');
 await p.call('iniciar()');
 assert.equal(p.get('inspiracao').disabled,true);
 for(let time=500;time<=21000;time+=500){
  p.tick(time);
  if(time===3500)assert.equal(p.get('fase').textContent,'INSPIRAR');
  if(time===4000)assert.equal(p.get('fase').textContent,'EXPIRAR');
  if(time===10000)assert.equal(p.get('fase').textContent,'DESCANSAR');
  if(time===12000)assert.equal(p.get('fase').textContent,'INSPIRAR');
 }
 assert.equal(p.get('ciclos').textContent,2);
 assert.equal(p.get('fase').textContent,'CONCLUÍDA');
 assert.equal(p.get('inspiracao').disabled,false);
 assert.equal(p.pending,0);
 assert.equal(p.history()[0].status,'completed');
 assert.deepEqual(p.history()[0].rhythms[0].times,[3.5,0,4.5,1.5]);
 const general=page(undefined,undefined,{...location,search:'?percurso=fisioterapia'});
 assert.equal(general.call('profissional'),false);
});

for(const file of ['biofeedback-respiratorio-smartphone.html','biofeedback-respiratorio.html','respirar/index.html'])test(file+': frequency card counts complete cycles per minute',()=>{
 const p=page(file);
 assert.equal(p.get('rpm').textContent,'10');
 assert.equal(p.get('protocolCurrent').textContent,'Ritmo guiado');
 assert.match(p.get('rpmSub').textContent,/1 incursão a cada 6 s/);
 p.get('expiracao').value='2.5';p.get('pausaVazia').value='0.5';
 p.call('marcarPreset(presetDosValores()); atualizarControles()');
 assert.equal(p.get('rpm').textContent,'12');
 assert.equal(p.get('protocolCurrent').textContent,'Respiração em repouso');
 assert.match(p.get('rpmSub').textContent,/1 incursão a cada 5 s/);
 p.call('resetTudo()');assert.equal(p.get('rpm').textContent,'10');
});

for(const file of ['biofeedback-respiratorio-smartphone.html','biofeedback-respiratorio.html','respirar/index.html'])test(file+': all protocol buttons and manual slider input use the displayed cycle frequency',()=>{
 const p=page(file);
 const expected={guiado10:'10',repouso12:'12',coerencia:'6',relaxamento:'6','478':'3,2',diafragmatica:'10'};
 assert.equal(p.protocols.length,Object.keys(expected).length);
 for(const button of p.protocols){
  assert.ok(Object.hasOwn(expected,button.dataset.preset));
  button.events.click[0]();
  const id=button.dataset.preset;
  assert.equal(p.get('rpm').textContent,expected[id],id);
  assert.equal(button.querySelector('.protocol-rate').textContent,expected[id]+' irpm');
  assert.equal(button.querySelector('.protocol-seq').textContent,presets[id].times.map(n=>n.toLocaleString('pt-BR')).join(' • '));
  assert.deepEqual(['inspiracao','pausaCheia','expiracao','pausaVazia'].map(key=>Number(p.get(key).value)),presets[id].times);
  assert.deepEqual(JSON.parse(p.call('JSON.stringify(fases().map(phase=>phase.dur))')),presets[id].times.filter(time=>time>0));
 }
 const resting=p.protocols.find(b=>b.dataset.preset==='repouso12');
 resting.events.click[0]();
 p.get('pausaVazia').value='1';
 p.get('pausaVazia').events.input[0]();
 assert.equal(p.get('rpm').textContent,'10,9');
 assert.match(p.get('rpmSub').textContent,/1 incursão a cada 5,5 s/);
});

test('Photographed professional rhythm runs six breaths in sixty seconds, and the resting preset runs twelve',async()=>{
 const location={pathname:'/biofeedback-respiratorio-smartphone.html',search:'?percurso=fisioterapia&versao=fisioterapeuta'};
 const p=page(undefined,undefined,location);
 const ids=['inspiracao','pausaCheia','expiracao','pausaVazia'];
 [5,0,4,1].forEach((value,i)=>{
  p.get(ids[i]).value=String(value);p.get(ids[i]).events.input[0]();
 });
 assert.equal(p.get('protocolCurrent').textContent,'Personalizado');
 assert.equal(p.get('rpm').textContent,'6');
 await p.call('iniciar()');
 for(let time=250;time<=60000;time+=250)p.tick(time);
 assert.equal(p.get('ciclos').textContent,6);
 await p.call('resetar()');
 p.protocols.find(button=>button.dataset.preset==='repouso12').events.click[0]();
 assert.deepEqual(ids.map(id=>Number(p.get(id).value)),[2,0,2.5,0.5]);
 assert.equal(p.get('rpm').textContent,'12');
 await p.call('iniciar()');
 for(let time=60250;time<=120000;time+=250)p.tick(time);
 assert.equal(p.get('ciclos').textContent,12);
});

test('Diaphragmatic preset completes ten cycles in one minute without programmed holds',async()=>{
 const loc={pathname:'/biofeedback-respiratorio-smartphone.html',search:'?percurso=fisioterapia&versao=fisioterapeuta'};
 const p=page(undefined,undefined,loc);
 p.protocols.find(button=>button.dataset.preset==='diafragmatica').events.click[0]();
 assert.deepEqual(presets.diafragmatica.times,[2.5,0,3.5,0]);
 assert.equal(p.get('rpm').textContent,'10');
 assert.deepEqual(JSON.parse(p.call('JSON.stringify(fases().map(fase=>fase.nome))')),['INSPIRAR','EXPIRAR']);
 await p.call('iniciar()');
 for(let t=125;t<=60000;t+=125){p.tick(t);assert.equal(Number(p.get('ciclos').textContent),Math.floor(t/6000));}
});

test('The same labelled three-row indicator is inside every published grid',()=>{
 for(const file of ['biofeedback-respiratorio.html','biofeedback-respiratorio-smartphone.html','respirar/index.html']){
  const html=fs.readFileSync(path.join(root,file),'utf8');
  const grid=html.match(/<aside class="indicators card">([\s\S]+?)<\/aside>/)?.[1];
  assert.ok(grid,file);
  assert.match(grid,/<div class="metric metric-rhythm" role="group" aria-labelledby="rpmTitle">\s*<div id="rpmTitle"[^>]+>(?:Incursões\/min|Ritmo programado)<\/div>\s*<div id="rpm"[^>]+aria-live="polite"[^>]*>…<\/div>\s*<div class="metric-sub" id="rpmSub">/);
  assert.match(html,/\.indicators \.metric-rhythm \.metric-sub \{ display:block;/);
 }
});

test('All five web editions share the same default, presets, half-second settings and reset',()=>{
 const mobile='/biofeedback-respiratorio-smartphone.html';
 const modes=[
  ['biofeedback-respiratorio.html'],['biofeedback-respiratorio-smartphone.html'],
  [undefined,{pathname:mobile,search:'?percurso=fisioterapia&versao=fisioterapeuta'}],
  [undefined,{pathname:mobile,search:'?percurso=fisioterapia&versao=usuario'}],
  [undefined,{pathname:mobile,search:'?versao=usuario'}],['respirar/index.html']
 ];
 const sliders=['inspiracao','pausaCheia','expiracao','pausaVazia'];
 for(const [file,location] of modes){
  const p=page(file,undefined,location), user=location?.search.includes('versao=usuario');
  const values=()=>sliders.map(id=>Number(p.get(id).value));
  assert.equal(p.get('protocolCurrent').textContent,'Ritmo guiado');
  assert.deepEqual(values(),[2,0,3,1]);
  for(const button of p.protocols){
   const excluded=Boolean(user&&button.dataset.preset==='repouso12');
   assert.equal(button.hidden,excluded);
   if(excluded){assert.equal(button.events.click,undefined);continue;}
   const preset=presets[button.dataset.preset];
   button.events.click[0]();
   assert.deepEqual(values(),preset.times);
   assert.equal(p.get('rpm').textContent,require('../biofeedback-session.js').formatRate(60/preset.times.reduce((a,b)=>a+b,0)));
   assert.equal(button.querySelector('.protocol-seq').textContent,preset.times.map(v=>v.toLocaleString('pt-BR')).join(' • '));
   assert.match(button.querySelector('.protocol-rate').textContent,user?/ movimentos torácicos por minuto$/:/ irpm$/);
   if(user)assert.equal(p.get('rpmSub').textContent,'movimentos torácicos por minuto');
  }
  for(const [i,v] of [2,.5,3,.5].entries()){
   const el=p.get(sliders[i]);el.value=String(v);el.events.input[0]();
  }
  assert.deepEqual(values(),[2,.5,3,.5]);assert.equal(p.get('rpm').textContent,'10');
  // Changing just the hold changes the grid; a different combination that totals 5 s restores 12.
  for(const [id,v,expected] of [['pausaCheia',0,'10,9'],['expiracao',2.5,'12']]){
   const el=p.get(id);el.value=String(v);el.events.input[0]();
   assert.equal(p.get('rpm').textContent,expected);
  }
  assert.equal(p.get('protocolCurrent').textContent,user?'Personalizado':'Respiração em repouso');
  p.call('resetTudo()');assert.equal(p.get('rpm').textContent,'10');assert.deepEqual(values(),[2,0,3,1]);
  if(user){
   assert.equal(p.get('rpmSub').textContent,'movimentos torácicos por minuto');
   assert.equal(p.get('rpmTitle').textContent,'Movimentação torácica');
   assert.match(p.get('notaRitmo').textContent,/movimentos torácicos por minuto/);
   assert.doesNotMatch(p.get('notaRitmo').textContent,/irpm|incursões|Hz/);
   assert.match(p.get('notaCoerencia').textContent,/6 movimentos torácicos por minuto/);
   assert.equal(p.get('ciclos').previousElementSibling.textContent,'Movimentos torácicos');
   assert.equal(p.get('rpmReference').hidden,true);
  }else assert.equal(p.get('rpmTitle').textContent,'Incursões/min');
 }
});

test('User grid displays 6 movimentos torácicos por minuto for a ready-made and a custom rhythm',()=>{
 const p=page(undefined,undefined,{pathname:'/biofeedback-respiratorio-smartphone.html',search:'?percurso=fisioterapia&versao=usuario'});
 const grid=()=>p.get('rpm').textContent+' '+p.get('rpmSub').textContent;
 p.protocols.find(b=>b.dataset.preset==='coerencia').events.click[0]();
 assert.equal(grid(),'6 movimentos torácicos por minuto');
 for(const [id,v] of [['inspiracao',3.5],['pausaCheia',.5],['expiracao',5],['pausaVazia',1]]){
  const el=p.get(id);el.value=String(v);el.events.input[0]();
 }
 assert.equal(p.get('protocolCurrent').textContent,'Personalizado');
 assert.equal(grid(),'6 movimentos torácicos por minuto');
 assert.doesNotMatch(p.get('rpmTitle').textContent+' '+grid(),/incurs|irpm/i);
});

for(const file of ['biofeedback-respiratorio-smartphone.html','biofeedback-respiratorio.html'])test(file+': scheduled phase timing does not drift on irregular frames',async()=>{
 const p=page(file);
 p.protocols.find(button=>button.dataset.preset==='repouso12').events.click[0]();
 await p.call('iniciar()');
 for(let time=17;time<=60017;time+=17)p.tick(time);
 assert.equal(p.get('ciclos').textContent,12);
});

for(const file of ['biofeedback-respiratorio-smartphone.html','biofeedback-respiratorio.html','respirar/index.html'])test(file+': resting reference is optional and separate from the exercise rate',()=>{
 const p=page(file);
 assert.equal(p.get('rpmReference').hidden,false);
 const html=fs.readFileSync(path.join(root,file),'utf8');
 assert.match(html,/<details id="rpmReference" class="rpm-reference" hidden>/);
 assert.match(html,/12 a 20 incursões\/min/);
 assert.match(html,/10 incursões\/min ou menos/);
 assert.match(html,/Acima de 20 incursões\/min/);
 const sliders=['inspiracao','pausaCheia','expiracao','pausaVazia'];
 [5,1,5,1].forEach((value,i)=>{const slider=p.get(sliders[i]);slider.value=String(value);slider.events.input[0]();});
 assert.equal(p.get('rpm').textContent,'5');
 [2,0,3,1].forEach((value,i)=>{const slider=p.get(sliders[i]);slider.value=String(value);slider.events.input[0]();});
 assert.equal(p.get('rpm').textContent,'10');
});

test('Professional mode exposes Google Calendar and both navigation labels without showing them on the academic page',()=>{
 const location={pathname:'/biofeedback-respiratorio-smartphone.html',search:'?percurso=fisioterapia&versao=fisioterapeuta'};
 const p=page(undefined,undefined,location);
 assert.equal(p.get('agendaGoogle').hidden,false);
 assert.equal(p.get('agendaGoogleBranch').hidden,false);
 assert.equal(p.get('agendaLocalTitle').hidden,false);
 assert.equal(p.get('agendaLocalBranch').open,false);
 assert.equal(p.get('protocolDropdown').classList.contains('open'),true);
 assert.equal(p.get('toracicoProtocolos').hidden,false);
 assert.match(p.get('protocolToggleLabel').textContent,/1 a 4/);
 const academic=page(undefined,undefined,{...location,search:'?percurso=fisioterapia'});
 assert.equal(academic.get('agendaGoogleBranch').hidden,true);
 assert.equal(academic.get('agendaLocalTitle').hidden,true);
 assert.equal(academic.get('toracicoProtocolos').hidden,true);
 assert.equal(academic.get('protocolDropdown').classList.contains('open'),false);
 assert.equal(academic.get('protocolToggleLabel').textContent,'');
});

test('Professional guide adapts the same four steps to the selected situation',()=>{
 const nodes=new Map(), applied=[], contextChanges=[];
 class Choice extends Node{focus(){this.focused=true;}dispatchEvent(event){for(const listener of this.events[event.type]??[])listener(event);}replaceChildren(...nodes){super.replaceChildren(...nodes);this.value=nodes[0]?.value??'';}}
 const frame={querySelector(selector){
  if(!nodes.has(selector))nodes.set(selector,new Choice(selector));
  return nodes.get(selector);
 }};
 const document={createElement:tag=>new Node(tag)};
 const runtime=vm.createContext({window:{respiratoryRhythm:require('../biofeedback-session.js')},document,localStorage:memory(),Option:class{constructor(label,value){Object.assign(this,{label,value});}},Event:class{constructor(type){this.type=type;}}});
 const source=fs.readFileSync(path.join(root,'guia-respiratorio-toracico.js'),'utf8').replace(/export function /g,'function ');
 vm.runInContext(source,runtime);
 runtime.montarProtocolos(frame,{apply:p=>{applied.push(p);return true;},state:()=>({times:[2,0,3,1],plan:null,busy:false}),changeContext:info=>contextChanges.push(info.acute)});
 const el=id=>frame.querySelector('#'+id);
 const select=(id,value)=>{const e=el(id);e.value=value;e.events.change[0]();};
 const list=()=>el('torModels').children;
 const clickChoice=(id,label)=>{
  const menu=el(id+'Menu');menu.open=true;menu.events.toggle[0]();
  const button=el(id+'Choices').children.find(item=>item.children[0].textContent===label)?.children[0];
  assert.ok(button,'Opção não encontrada: '+label);
  button.events.click[0]();
  assert.equal(menu.open,false);
  assert.equal(el(id+'Value').textContent,label);
  assert.equal(el(id+'Toggle').focused,true);
 };
 assert.deepEqual(el('torSituation').children.slice(1,3).map(x=>x.label),['Pré-operatório torácico','Pós-operatório torácico']);
 const firstChoice=el('torSituationChoices').children[0].children[0];
 const menu=el('torSituationMenu');menu.open=true;
 firstChoice.events.click[0]();
 assert.equal(menu.open,false);
 assert.equal(firstChoice['aria-pressed'],'true');
 assert.equal(el('torSituationValue').textContent,'Pré-operatório torácico');
 assert.equal(el('torSituationToggle').focused,true);
 assert.equal(el('torProcedure').children.find(x=>x.value==='lobectomia').label,'Lobectomia pulmonar');
 clickChoice('torProcedure','Lobectomia pulmonar');
 assert.equal(el('torSurgicalBox').hidden,false);assert.equal(el('torContextBox').hidden,true);
 clickChoice('torAccess','Videotoracoscopia (VATS)');
 assert.equal(el('torSideField').hidden,false);
 clickChoice('torSide','Direito');
 clickChoice('torObjective','Familiarização');
 el('torAccessMenu').open=true;el('torAccessMenu').events.toggle[0]();
 el('torObjectiveMenu').open=true;el('torObjectiveMenu').events.toggle[0]();
 assert.equal(el('torAccessMenu').open,false);
 assert.equal(el('torObjectiveMenu').open,true);
 assert.match(el('torSurgicalContext').textContent,/Preparação/);
 const thoracic=list().find(item=>item.id==='article');assert.match(thoracic.children[0].textContent,/Familiarização/);thoracic.children[0].events.click[0]();
 assert.deepEqual(JSON.parse(JSON.stringify(applied[0].times)),[4,3,6,0]);
 assert.equal(thoracic.children.length,2);
 assert.ok(!list().some(item=>item.id==='button'));
 select('torSituation','toracicaPos');select('torProcedure','lobectomia');select('torAccess','vats');
 assert.equal(el('torSurgicalContext').hidden,true);
 assert.match(list().find(item=>item.id==='article').children[0].textContent,/Expansão/);
 assert.ok(!list().some(item=>item.children.some(child=>child.textContent.includes('Familiarização'))));
 select('torProcedure','costal');select('torAccess','doador');
 assert.match(list()[0].textContent,/Não há um modelo pronto.+Configuração da Respiração/);
 assert.doesNotMatch(list()[0].textContent,/guard/);
 assert.equal(list().length,1);
 select('torSituation','condicao');select('torProcedure','asma');
 assert.equal(el('torSurgicalBox').hidden,true);assert.equal(el('torContextBox').hidden,false);
 assert.equal(el('torObjectiveToggle')['aria-disabled'],'true');
 clickChoice('torContext','Sessão programada');clickChoice('torObjective','Relaxamento');
 assert.ok(!list().some(item=>item.id==='a'));
 assert.ok(!list().some(item=>item.id==='button'));
 assert.equal(applied.length,1);
 clickChoice('torContext','Crise ou piora aguda');assert.equal(contextChanges.at(-1),true);assert.equal(el('torObjectiveToggle')['aria-disabled'],'true');assert.equal(el('torObjective').disabled,true);assert.equal(list().length,1);assert.match(list()[0].textContent,/não é indicado para crise/);
 select('torProcedure','fibrose');select('torContext','programada');select('torObjective','secrecoes');assert.equal(contextChanges.at(-1),false);
 assert.ok(!list().some(item=>item.id==='a'));assert.equal(applied.length,1);
 clickChoice('torSituation','Pré-operatório não torácico');clickChoice('torProcedure','Cirurgia abdominal');
 clickChoice('torContext','Orientação pré-operatória');clickChoice('torObjective','Familiarização com o ritmo');
 assert.equal(el('torSurgicalBox').hidden,true);assert.ok(!list().some(item=>item.id==='button'));
 el('torSituationChoices').children.at(-1).children[0].events.click[0]();
 assert.equal(el('torProcedureBox').hidden,true);
 assert.equal(el('torSituationValue').textContent,'Selecione');
 menu.open=true;menu.events.keydown[0]({key:'Escape',preventDefault(){}});
 assert.equal(menu.open,false);
});

test('Support references sit before the signature and stay empty until a topic is selected',()=>{
 const html=fs.readFileSync(path.join(root,'biofeedback-respiratorio-smartphone.html'),'utf8');
 assert.match(html,/<details class="card" id="referenciasApoio" hidden>[\s\S]*?<\/details>\s*<footer class="signature">/);
 const nodes=new Map(['torRefSituation','torRefList'].map(id=>['#'+id,new Node(id)]));
 const host={hidden:true,querySelector:id=>nodes.get(id)};
 const runtime=vm.createContext({document:{createElement:tag=>new Node(tag)},Option:class{constructor(label,value){Object.assign(this,{label,value});}}});
 const source=fs.readFileSync(path.join(root,'guia-respiratorio-toracico.js'),'utf8').replace(/export function /g,'function ');
 vm.runInContext(source,runtime);
 runtime.montarReferencias(host);
 const combo=nodes.get('#torRefSituation'), panel=nodes.get('#torRefList');
 assert.equal(host.hidden,false);
 assert.equal(panel.children.length,0);
 const select=value=>{combo.value=value;combo.events.change[0]();};
 const urls=()=>panel.children[0].children.map(item=>item.children[0].href);
 select('toracicaPre');assert.ok(urls().some(url=>url.includes('nhsgoldenjubilee')));
 select('toracicaPos');assert.ok(urls().some(url=>url.includes('nnuh.nhs.uk')));assert.ok(!urls().some(url=>url.includes('nhsgoldenjubilee')));
 select('condicao');assert.ok(urls().some(url=>url.includes('ginasthma.org')));assert.ok(urls().some(url=>url.includes('cff.org')));
 select('');assert.equal(panel.children.length,0);
});

test('Professional context invalidates an old plan and acute context blocks all start paths until changed',async()=>{
 const loc={pathname:'/biofeedback-respiratorio-smartphone.html',search:'?percurso=fisioterapia&versao=fisioterapeuta'};
 const p=page(undefined,undefined,loc);
 const plan='{name:"Familiarização",times:[4,3,6,0],reps:3,sets:1,rest:0}';
 assert.equal(p.call('aplicarPlanoClinico('+plan+')'),true);
 p.call('trocarContextoProfissional({acute:false})');
 assert.equal(p.call('estadoClinico().plan'),null);
 assert.equal(p.get('rpm').textContent,'10');
 assert.equal(p.call('aplicarPlanoClinico('+plan+')'),true);
 await p.call('iniciar()');
 assert.equal(p.call('estadoClinico().busy'),true);
 p.call('trocarContextoProfissional({acute:true})');
 assert.equal(p.call('estadoClinico().plan'),null);
 assert.equal(p.call('estadoClinico().busy'),false);
 assert.equal(p.pending,0);
 assert.equal(p.get('iniciar').disabled,true);
 assert.equal(p.get('bloqueioClinico').hidden,false);
 await p.call('iniciar()');
 const planned=await p.call('iniciarAgenda({})');
 assert.equal(planned.ok,false);
 assert.equal(p.call('estadoClinico().busy'),false);
 assert.equal(p.call('aplicarPlanoClinico('+plan+')'),false);
 await p.call('resetar()');
 assert.equal(p.get('iniciar').disabled,true);
 p.call('trocarContextoProfissional({acute:false})');
 assert.equal(p.get('iniciar').disabled,false);
 assert.equal(p.get('bloqueioClinico').hidden,true);
 assert.equal(p.call('estadoClinico().plan'),null);
 assert.equal(p.call('aplicarPlanoClinico('+plan+')'),true);
});
