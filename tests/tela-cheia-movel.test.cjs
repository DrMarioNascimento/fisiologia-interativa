const test=require('node:test');
const assert=require('node:assert/strict');
const fs=require('node:fs');
const path=require('node:path');
const vm=require('node:vm');
const profiles=require('../tela-cheia-movel.js');
const read=relative=>fs.readFileSync(path.join(__dirname,'..',relative),'utf8');
const origin='https://fisiologia.drmarionascimento.com.br';
test('Todos os simuladores dos catálogos, exceto Biofeedback Respiratório, têm perfil móvel explícito',()=>{
 const urls=new Set();
 for(const course of ['ef','fi']){
  const scope={window:{}};
  vm.runInNewContext(read('inicio/dados-'+course+'.js'),scope);
  const base=origin+(course==='fi'?'/fisioterapia/':'/');
  for(const unit of scope.window.FI_DADOS.unidades){
   for(const item of unit.sims??[]){
    const url=new URL(item.href,base);
    if(url.origin===origin&&!/biofeedback-respiratorio/i.test(url.pathname))urls.add(url.pathname.slice(1));
   }
  }
 }
 for(const route of ['eletrocardiografia','espirometria','pletismografia','variabilidade-cardiovascular','variabilidade-experimental'])urls.add(route+'.html');
 for(const route of urls)assert.ok(profiles[route],route);
 assert.ok(urls.size>30);
 assert.ok(Object.keys(profiles).every(p=>!/biofeedback-respiratorio/i.test(p)));
});
test('Modos de foco já integrados não ganham segundo botão; carregadores de iframe são explícitos',()=>{
 assert.deepEqual(Object.keys(profiles).filter(name=>profiles[name].existing).sort(),[
  'eletrocardiografia.html','espirometria.html','pletismografia.html'
 ]);
 assert.equal(profiles['osmose-equilibrio-hidroeletrolitico.html'].button,'#fullscreenBtn');
 assert.equal(profiles['sangue.html'].button,'#dashFull');
 const frames=Object.entries(profiles).filter(([,p])=>p.frame);
 assert.equal(frames.length,3);
 assert.ok(frames.every(([,p])=>p.frame===p.keep&&p.inner));
});
test('Grade compacta balanceia de 2 a 18 comandos sem deixar uma última célula solta',()=>{
 for(let n=2;n<=18;n++){
  const spans=profiles.rowSpans(n);
  assert.equal(spans.length,n);
  let width=0,count=0;
  for(const span of spans){
   width+=span;count++;
   assert.ok(width<=6);
   if(width===6){assert.ok(count>=2);width=0;count=0;}
  }
  assert.equal(width,0);
 }
});
