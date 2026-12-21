global.window=global;global.localStorage={getItem(){return null}};global.addEventListener=()=>{};
for(const k of ['gases','resistido','perfil']) require('../ef-'+k+'.js');
const defs=[['rest','Repouso'],['light','Leve'],['moderate','Moderado'],['vigorous','Intenso'],['max','Máximo'],
['moderate','1.500 mL/min',{mode:'absolute'}],...[50,100,150].map(w=>['moderate',w+' W',{mode:'external',watts:w}]),
['resLight','30% de 1RM'],['resMedium','50% de 1RM'],['resHeavy','70% de 1RM'],
...['Dinâmico','Valsalva breve','Estático'].map((v,i)=>['resCustom',v,{load:60,reps:8,seconds:3,muscle:50,interval:120,contraction:i===2?'static':'dynamic',valsalva:i===1}])];
let rows=[],subjects=[];
for (const sex of ['F','M'])for(const age of [25,45,65])for(const mass of [55,70,85])
for (const [training,sport,label] of [['base','endurance','Sem treino'],['active','endurance','Ativo'],['trained','endurance','Treino aeróbio'],['trained','strength','Treino de força']]){
 const id=subjects.length;const base={custom:true,sex,age,mass,height:170,training,sport};
 subjects.push({...base,label});
 defs.forEach(([scenario,title,opts],k)=>{
 const cfg={...base,scenario,...opts};const m=EFPerfil.state(scenario,cfg);
 m.vo2Rel=m.vo2/m.mass;m.rpt=(m.pam-m.rap)/m.q;
 rows.push({id,k,cfg,m});
 });
}
const assert=require('node:assert/strict');
assert.equal(rows.length,1080);
function near(a,b){assert.ok(Math.abs(a-b)<1e-5,a+' ≠ '+b)}
const at=(i,k)=>rows[i*defs.length+k].m;
for(const {m:s} of rows){
  near(s.q,s.hr*s.sv/1000);
  near(s.vo2,s.q*10*(s.caO2-s.cvO2));
  near(s.va,(s.vt-s.vd)*s.fr);
  assert.ok(s.vo2<=s.vo2max+.01 && s.vo2<=s.demand+.01);
  assert.ok(s.pas>s.pad && s.pad>s.rap && s.svO2<s.saO2);
  if(s.demand>s.vo2max+.01) assert.ok(s.warnings.some(w=>w.includes('ultrapassa')));
}
for(const i of subjects.keys()){
  for(const k of [1,2,3,4,10,11]){
    const s=at(i,k), prev=at(i,k-1);
    assert.ok(s.hr>prev.hr && s.vo2>prev.vo2 && s.pas>prev.pas);
    if(k<=4) assert.ok(s.q>prev.q && s.ve>prev.ve && s.svO2<prev.svO2);
  }
  near(at(i,4).vo2,at(i,4).vo2max);
  assert.ok(at(i,4).paCO2>=30 && at(i,4).paCO2<=35);
  assert.ok(at(i,13).pas>at(i,12).pas && at(i,13).sv<at(i,12).sv);
  if(i%4===2){
    assert.ok(at(i,6).hr<at(i-2,6).hr && at(i,6).sv>at(i-2,6).sv);
    assert.ok(at(i,4).vo2>at(i-1,4).vo2 && at(i,4).ve>at(i-1,4).ve);
  }
  if(subjects[i].age===25)assert.ok(at(i,4).sv>at(i+12,4).sv && at(i+12,4).sv>at(i+24,4).sv);
}
for(const k of [0,2,11])assert.ok(new Set(subjects.map((_,i)=>Math.round(at(i,k).pas))).size>1);
// Verificar se o modelo ainda detecta limitações reais em ajustes manuais.
const scarce=EFPerfil.state('max',{...subjects[46],hb:11,svMax:90,vo2kg:74});
assert.ok(scarce.vo2<scarce.vo2max && scarce.warnings.some(w=>w.includes('oferta')));
// Conferir a interpretação da mesma demanda em perfis com capacidades distintas.
const fixed={...subjects[24],mode:'absolute',scenario:'light'};
const effort=EFPerfil.state('light',fixed);
assert.match(EFPerfil.conditionLabel(fixed),/1\.150 mL\/min/);
assert.doesNotMatch(EFPerfil.conditionLabel(fixed),/leve/i);
near(effort.demand,1150);
const fraction=(effort.vo2-effort.vo2rest)/(effort.vo2max-effort.vo2rest);
assert.ok(fraction>0.98 && fraction<1);
assert.match(EFPerfil.conditionLabel({...fixed,mode:'external',watts:100}),/100 W/);
// Na altitude, verificar que gases e consumo convergem no mesmo ponto.
const hypoxia=EFPerfil.state('max',{...subjects[46],altitude:2500,hb:13.5,svMax:150});
assert.ok(hypoxia.warnings.some(w=>w.includes('oferta')));
const floor=EFGases.content(hypoxia.hb,15,EFGases.po2FromSat(15,hypoxia.p50));
near(hypoxia.vo2,10*hypoxia.q*Math.min(hypoxia.caO2*hypoxia.extractionCeiling,hypoxia.caO2-floor));
near(hypoxia.vo2,10*hypoxia.q*(hypoxia.caO2-hypoxia.cvO2));
if(process.argv.includes('--json'))console.log(JSON.stringify({rows,subjects,defs}));
else console.log('72 perfis × 15 condições, comparações pareadas e restrição de oferta verificadas.');
