// Execute na raiz do projeto com node tests/perfil-fisiologico.cjs
'use strict';
const assert = require('node:assert/strict');
global.window = global;
global.addEventListener = () => {};
const store = new Map();
global.localStorage = {getItem:k=>store.get(k), setItem:(k,v)=>store.set(k,v), removeItem:k=>store.delete(k)};
for(const f of ['gases','resistido','perfil']) require('../ef-'+f+'.js');
const {keys,state,defaults}=EFPerfil;
const near=(x,y,tol=1e-5)=>assert.ok(Math.abs(x-y)<tol, x+' ≠ '+y);
const book=[
  [5,250,125,80,97.2,73.1],[10,1150,149,78,97.9,41.8],[12,1500,159,79,97.5,36.5],
  [17.5,2450,177,77,96.6,28.1],[20.5,3100,179,73,96.4,22.4],
  [27.2,4080,193,74,97.0,23.5],[32,5100,194,74,94.2,16.0],
  [7.5,450,149,90,97.9,69.1],[8,700,167,100,97.8,55.3],[8,900,184,110,97.9,43.1]
];
book.forEach(([q,vo2,pas,pad,sa,sv],i)=>{
  const s=state(keys[i]);
  near(s.q,q);near(s.vo2,vo2);near(s.pas,pas);near(s.pad,pad);near(s.saO2,sa,.0501);near(s.svO2,sv,.0501);
});
for(const [watts,dh,ds,dd] of [[50,32.2,25.2,-1.5],[100,54,48.8,1.4],[150,75,62.4,3.2]]){
  const s=state('moderate',{custom:true,mode:'external',watts});
  near(s.hr-70,dh);near(s.pas-125,ds);near(s.pad-80,dd);near(s.vo2,10.8*watts+490);
}
const series={custom:true,load:70,reps:20,seconds:3,interval:120,muscle:80};
const press=state('resCustom',series);
near(press.hr,145);near(press.pas,192.4);near(press.pad,113.1);
assert.ok(state('resCustom',{...series,valsalva:true}).pas>press.pas);
assert.ok(state('moderate',{custom:true,mass:90}).vo2>1500);
near(state('moderate',{custom:true,mass:90,mode:'absolute'}).vo2,1500);
let n=0;
for(const sex of ['M','F'])for(const age of [20,65])for(const mass of [45,65,85,110])
for(const height of [150,170,190])for(const training of ['base','trained'])
for(const altitude of [0,2500])for(const key of keys){
  const s=state(key,{custom:true,age,sex,mass,height,training,altitude,sport:'endurance'});
  near(s.q,s.hr*s.sv/1000);
  near(s.vo2,s.q*(s.caO2-s.cvO2)*10);
  near(s.ve,s.fr*s.vt);
  near(s.pam,(s.pas+2*s.pad)/3);
  assert.ok(s.svO2>=14.999 && s.svO2<s.saO2 && s.saO2<=100);
  assert.ok(s.paCO2>=29.999 && s.paCO2<=44.001 && s.pas>s.pad && s.pad>s.rap);
  assert.ok(s.vo2<=s.vo2max+1e-6 && s.vo2>0 && s.vo2<=s.demand+1e-5);
  n++;
}
EFPerfil.save(EFPerfil.athlete());near(state().q,32);
EFPerfil.save(defaults());near(state().q,5);assert.equal(store.size,0);
console.log(n+' combinações, dez condições do caderno, calibração, modos de comparação e restauração verificados.');
