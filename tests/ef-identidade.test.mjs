import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import vm from 'node:vm';
const root=new URL('../',import.meta.url),read=p=>fs.readFileSync(new URL(p,root),'utf8');
const manifest=JSON.parse(read('ef-simuladores-manifest.json')),script=read('ef-simuladores.js');
const catalog=JSON.parse(read('inicio/dados-ef.js').replace(/^[\s\S]*?window\.FI_DADOS\s*=\s*/,'').replace(/;\s*$/,''));
const standaloneViagem='/viagem-o2/cabine/';
const standaloneLinfa='/da-agua-a-linfa/';
const cardPath=href=>new URL(href,'https://site.test/').pathname;
const isStandalone=href=>[standaloneViagem,standaloneLinfa].includes(cardPath(href));

test('Os simuladores de Educação Física com tema compartilhado seguem a identidade de suas unidades',()=>{
 assert.equal(catalog.unidades.length,13);let count=0;
 for(const u of catalog.unidades)for(const s of u.sims){if(isStandalone(s.href))continue;count++;const path=s.href.split(/[?#]/)[0];assert.ok(manifest[path],path);assert.equal(manifest[path].unit,u.id);assert.equal(manifest[path].number,u.num);assert.match(read(path),/ef-simuladores\.js/);}
 assert.equal(count,34);assert.equal(manifest['endocrino/index.html'].number,'06');assert.equal(manifest['cardiopulmonar-integrado.html'].number,'');
});
test('Cortisol entra como aprofundamento endócrino com identidade e leitura publicada',()=>{
 const unit=catalog.unidades.find(u=>u.id==='endocrino'),cards=unit.sims.filter(s=>s.href==='endocrino/cortisol.html');
 assert.equal(cards.length,1);assert.equal(cards[0].deep,'módulo de aprofundamento');assert.match(cards[0].leitura,/^assets\/leituras\/Cortisol_Guia_Visual_Prof_Mario_Nascimento\.pdf(?:\?|$)/);
 const readingPath=cards[0].leitura.split('?')[0];assert.equal(fs.readFileSync(new URL(readingPath,root)).subarray(0,5).toString(),'%PDF-');
 assert.ok(read('endocrino/cortisol.html').includes('../'+cards[0].leitura));
 assert.equal(manifest[cards[0].href].unit,'endocrino');assert.equal(manifest[cards[0].href].number,'06');
 assert.match(read('endocrino/cortisol.html'),/ef-simuladores\.js/);assert.match(read('endocrino/cortisol.html'),/© Prof\. Mário César Nascimento, PhD · Fisiologia Interativa/);
 assert.match(read('endocrino/index.html'),/class="button module-deep" href="cortisol\.html"/);
});
test('O acesso seleciona o manifesto do próprio curso sem levar a identidade da EF para Fisioterapia',()=>{
 for(const href of ['https://site.test/fisioterapia/index.html','https://site.test/potencial-acao-membrana.html?percurso=fisioterapia','https://site.test/neuronio-interativo.html?curso=fi']){
  const requests=[];vm.runInNewContext(script,{URL,location:new URL(href),document:{currentScript:{src:'https://site.test/ef-simuladores.js'}},fetch:u=>{requests.push(u.href);return new Promise(()=>{});}});assert.equal(requests.length,1,href);assert.match(requests[0],/\/fi-simuladores-manifest\.json\?/);
 }
 let requests=0;vm.runInNewContext(script,{URL,location:new URL('https://site.test/tutor-fisio.html'),document:{currentScript:{src:'https://site.test/ef-simuladores.js'}},fetch:()=>{requests++;}});assert.equal(requests,0);
});
test('Os simuladores de Fisioterapia com tema compartilhado seguem a identidade de suas unidades',()=>{
 const data=JSON.parse(read('inicio/dados-fi.js').replace(/^[\s\S]*?window\.FI_DADOS\s*=\s*/,'').replace(/;\s*$/,'')),fi=JSON.parse(read('fi-simuladores-manifest.json'));let count=0;
 assert.equal(data.unidades.length,11);
 for(const u of data.unidades)for(const s of u.sims){if(isStandalone(s.href))continue;count++;const url=new URL(s.href,'https://site.test/fisioterapia/'),p=url.pathname.slice(1);assert.equal(url.searchParams.get('percurso'),'fisioterapia');assert.ok(fi[p],p);assert.equal(fi[p].unit,u.id);assert.equal(fi[p].number,u.num);assert.match(read(p),/ef-simuladores\.js/);}
 assert.equal(count,27);assert.equal(fi['hemodinamica-pa-dc-rpt.html'].number,'03');assert.equal(fi['ventilacao-pulmonar-neonatal.html'].number,'04');assert.equal(fi['fisioterapia/uti-fisiologica.html'].number,'');
 assert.equal(manifest['hemodinamica-pa-dc-rpt.html'].number,'04');assert.equal(manifest['ventilacao-pulmonar.html'].number,'05');
});
test('Viagem do Oxigênio integra os dois cursos e carrega seus próprios recursos',()=>{
 const fisioterapia=JSON.parse(read('inicio/dados-fi.js').replace(/^[\s\S]*?window\.FI_DADOS\s*=\s*/, '').replace(/;\s*$/, ''));
 for(const [dados, curso, base] of [[catalog,'educacao-fisica','/'],[fisioterapia,'fisioterapia','/fisioterapia/']]){
  const cards=dados.unidades.flatMap(u=>u.sims.filter(s=>cardPath(s.href)===standaloneViagem).map(s=>[u.id,s]));
  assert.equal(cards.length,1);
  const [[unidade,card]]=cards;
  assert.equal(unidade,'integracao');
  assert.equal(card.t,'Viagem do Oxigênio');
  assert.equal(new URL(card.href,'https://site.test'+base).searchParams.get('curso'),curso);
  const icon=new URL(card.icone,'https://site.test'+base).pathname;
  assert.equal(icon,'/viagem-o2/assets/icons/o2.svg');
  assert.match(read(icon.slice(1)),/<svg\b/);
 }
 const cabine=read('viagem-o2/cabine/index.html');
 assert.match(cabine,/<title>Viagem do Oxigênio<\/title>/);
 assert.match(cabine,/src="\.\.\/js\/explorer\.js/);
 assert.match(cabine,/href="\.\.\/css\/fontes\.css"/);
 assert.doesNotMatch(cabine,/(?:src|href)="https?:\/\/|ef-simuladores\.js/);
});

test('Da água à linfa usa o cabeçalho próprio da unidade de cada curso',()=>{
 const fisioterapia=JSON.parse(read('inicio/dados-fi.js').replace(/^[\s\S]*?window\.FI_DADOS\s*=\s*/, '').replace(/;\s*$/, ''));
 const html=read('da-agua-a-linfa/index.html');
 assert.doesNotMatch(html, /<script[^>]+src=["'][^"']*ef-simuladores\.js/);
 const header=html.match(/<p\b[^>]+id="courseHeader"[^>]*>([^<]*)<\/p>/);
 assert.ok(header,'Cabeçalho próprio presente');
 const headerScript=[...html.matchAll(/<script\b[^>]*>([\s\S]*?)<\/script>/gi)]
  .find(([,code])=>code.includes("getElementById('courseHeader')"));
 assert.ok(headerScript,'Script do cabeçalho presente');
 for(const [dados,curso,base,numero,nome] of [
  [catalog,'educacao-fisica','/','07','Educação Física'],
  [fisioterapia,'fisioterapia','/fisioterapia/','06','Fisioterapia']
 ]){
  const cards=dados.unidades.flatMap(u=>u.sims.filter(s=>cardPath(s.href)===standaloneLinfa).map(s=>[u,s]));
  assert.equal(cards.length,1,curso);
  const [[unidade,card]]=cards;
  assert.equal(unidade.id,'linfatico');
  assert.equal(unidade.num,numero);
  const location=new URL(card.href,'https://site.test'+base);
  assert.equal(location.searchParams.get('percurso'),curso);
  const courseHeader={textContent:header[1]};
  vm.runInNewContext(headerScript[1],{URLSearchParams,location,document:{getElementById:id=>{
   assert.equal(id,'courseHeader');
   return courseHeader;
  }}});
  assert.equal(courseHeader.textContent,`Fisiologia Interativa · ${nome} · Unidade ${numero}`);
 }
});

test('A página de Fisioterapia também funciona por endereço de pasta',async()=>{
 let mounted=0;vm.runInNewContext(script,{URL,location:new URL('https://site.test/fisioterapia/'),document:{currentScript:{src:'https://site.test/ef-simuladores.js'},readyState:'complete',get body(){mounted++;return null;}},fetch:async()=>({ok:true,json:async()=>JSON.parse(read('fi-simuladores-manifest.json'))}),console});
 await new Promise(setImmediate);assert.equal(mounted,1);
});
test('Rotas EF usam o manifesto sem alterar o estado fisiológico ou persistir escolhas de curso',()=>{
 let requests=0;vm.runInNewContext(script,{URL,location:new URL('https://site.test/endocrino/index.html'),document:{currentScript:{src:'https://site.test/ef-simuladores.js'}},fetch:()=>{requests++;return new Promise(()=>{});}});assert.equal(requests,1);
 assert.doesNotMatch(script,/localStorage|sessionStorage|setInterval|\.onclick\s*=|\.value\s*=/);
 assert.match(script,/childList:true,subtree:true/);
});
test('Endereços de pasta recebem a mesma identidade que index.html, no domínio e no GitHub Pages',async()=>{
 for(const prefix of ['/','/fisiologia-interativa/'])for(const path of ['', 'endocrino/', 'endocrino/ciclo/', 'endocrino/menopausa/']){
  let mounted=0;
  const document={currentScript:{src:'https://site.test'+prefix+'ef-simuladores.js'},readyState:'complete',get body(){mounted++;return null;}};
  vm.runInNewContext(script,{URL,location:new URL('https://site.test'+prefix+path),document,fetch:async()=>({ok:true,json:async()=>manifest}),console});
  await new Promise(setImmediate);
  assert.equal(mounted,1,prefix+path);
 }
});
test('Carregadores preservam o original em quadro acompanhado mesmo quando o documento interno é reescrito',async()=>{
 for(const file of ['homeostase-do-calcio.html','contracao-muscular-sarcomero.html']){
  const original='<!doctype html><title>Original</title><main>Simulador</main>',frame={};let removed=false;
  const document={getElementById:id=>id==='simulator'?frame:{remove:()=>{removed=true;}}};
  const code=[...read(file).matchAll(/<script\b([^>]*)>([\s\S]*?)<\/script>/gi)].find(m=>!m[1].includes('src='))[2];
  await vm.runInNewContext(code,{document,fetch:async()=>({ok:true,text:async()=>original}),console});
  assert.equal(frame.srcdoc,original,file);assert.ok(removed,file);
  assert.match(read(file),/<iframe[^>]*title=/);
 }
});
test('Cards dos eixos hipofisários e etapas dinâmicas usam a lateral curva',()=>{
 for(const name of ['.hypothalamus-origin','.pituitary-group','.lactation-bridge','.stage'])assert.ok(script.includes(name),name);
});
test('Logo preserva o recorte completo, a moldura e a cabeça acima; cards usam borda curva',()=>{
 const css=read('ef-simuladores.css');assert.match(script,/viewBox="0 0 420 405"/);assert.match(css,/width:100px!important;height:62px!important/);assert.match(css,/bottom:7px!important/);assert.match(css,/border-radius:18px!important;border-left:5px/);assert.match(css,/fi-ef-flat-strip::before/);
});
test('Carregadores preservam modelos e incluem o tema no documento final',()=>{
 for(const p of ['homeostase-do-calcio.html','contracao-muscular-sarcomero.html']){
  const html=read(p);const archived=html.match(/assets\/simulator-sources\/[^"]+\.html/)?.[0];assert.ok(archived,p);
  // O blob original é copiado sem transformação; a página só adiciona apresentação.
  assert.match(html,/\.srcdoc=html/);assert.match(html,/ef-simuladores\.js/);
 }
 assert.match(read('da-intencao-ao-movimento.html'),/h=h\.replace/);assert.match(read('sangue.html'),/html=html\.replace/);
 assert.match(script,/frame\.addEventListener\('load',apply\)/);
});
test('Scripts inline dos documentos alterados continuam sintaticamente válidos',()=>{
 const paths=new Set([...Object.keys(manifest),...Object.keys(JSON.parse(read('fi-simuladores-manifest.json')))]);
 for(const p of paths){
  if(p==='mecanotransducao-lei-de-wolff-loader.html')continue;
  const html=read(p);
  for(const m of html.matchAll(/<script\b([^>]*)>([\s\S]*?)<\/script>/gi)){
   if(/\bsrc\s*=|type\s*=\s*["'](?:module|application\/)/i.test(m[1])||!m[2].trim())continue;
   assert.doesNotThrow(()=>new vm.Script(m[2]),p);
  }
 }
});
