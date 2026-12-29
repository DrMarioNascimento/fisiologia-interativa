(() => {
'use strict';
const practice=document.getElementById('pratica-unidade'), cards=document.getElementById('cards'), axes=document.getElementById('axes');
if(new URLSearchParams(location.search).get('percurso')==='fisioterapia')return;
if(!practice || !cards || !axes || document.getElementById('flashcards'))return;
const keys=['','celular','muscular','osteoarticular','cardiovascular','respiratorio','endocrino','linfatico','urinario','digestorio','reprodutor','snc'];
const labels=['','Fisiologia celular','Excitabilidade e contração muscular','Sistema osteoarticular','Sistema cardiovascular','Sistema respiratório','Sistema endócrino','Sistema linfático','Líquidos corporais e rim','Sistema digestório','Sistema reprodutor','Neurofisiologia e reflexos'];
const tone=["","#bca5ff","#ff95d6","#f6b274","#ff9093","#86c8ff","#66e2d1","#ade776","#62d4f6","#ffa372","#ffd264","#a5b4ff"];const ordinals=["","I","II","III","IV","V","VI","VII","VIII","IX","X","XI"];const totals=[0,75,77,14,28,14,12,12,12,12,12,12];
const style=document.createElement('style');
style.textContent=`
#flashcards .fc-body h2,#flashcards .fc-body p{overflow-wrap:anywhere}
#flashcards .fc-line .fc-body{flex-basis:155px}
#flashcards .fc-field button{flex-shrink:0}
#flashcards .fc-form :disabled{cursor:wait}
@media(max-width:390px){#flashcards .fc-options{gap:10px}}
#flashcards .fc-step{line-height:1.35}
#flashcards .fc-open{min-height:48px}
#flashcards{--c:var(--fc);scroll-margin-top:94px;margin:6px 0 18px;border-radius:20px;padding:0;display:block;background:linear-gradient(118deg,color-mix(in srgb,var(--fc) 11%,#0c151e),#0c131a 78%);border:1px solid color-mix(in srgb,var(--fc) 48%,#11222b);color:#eff9ff}
#flashcards[hidden],#flashcards [hidden],.fc-view[hidden]{display:none!important}
#flashcards .fc-line{display:flex;align-items:center;gap:18px;padding:20px 24px}
#flashcards .fc-body{flex:1;min-width:0}
#flashcards .fc-step{font-size:11px;font-weight:750;letter-spacing:.12em;color:var(--fc);text-transform:uppercase}
#flashcards h2{font-size:clamp(22px,3vw,29px);margin:3px 0;color:#fafaff;line-height:1.2}
#flashcards p{font-size:14px;line-height:1.45;color:#cad7df}
#flashcards .fc-art{width:65px;height:64px;position:relative;flex:none}
#flashcards .fc-pilha i{position:absolute;top:7px;left:14px;width:40px;height:50px;border-radius:8px;border:1px solid var(--fc);background:linear-gradient(155deg,var(--fc),#294057);box-shadow:inset 0 2px 2px #fffc,0 4px 9px #0006;transform-origin:50% 88%}
#flashcards .fc-pilha i:first-child{transform:rotate(-22deg);opacity:.6}
#flashcards .fc-pilha i:last-child{transform:rotate(16deg);background:linear-gradient(145deg,white,var(--fc) 72%);display:grid;place-items:center}
#flashcards .fc-pilha b{width:22px;height:3px;border-radius:3px;background:#20304a;box-shadow:0 7px #20304a88,0 -7px #20304a88}
html body .btn.fc-open{border:1px solid var(--fc);background:linear-gradient(180deg,color-mix(in srgb,var(--fc) 55%,white),var(--fc) 63%,color-mix(in srgb,var(--fc) 85%,#21263d));box-shadow:inset 0 2px 0 #ffffff85,0 4px 0 color-mix(in srgb,var(--fc) 50%,#182338),0 7px 13px #0005;color:#0a1a26;font-size:14px;font-weight:750;min-height:44px;padding:8px 20px;cursor:pointer}
#flashcards .fc-form{margin:0 24px 20px;padding-top:16px;border-top:1px solid #ffffff25}
#flashcards label{display:flex;align-items:center;gap:8px;color:#eff7fb;font-size:14px;line-height:1.4;cursor:pointer}
#flashcards .fc-field{display:flex;gap:10px;max-width:620px;margin:10px 0 12px}
#fc-password,#fc-selector{background:#070e19;color:white;font:inherit;font-size:16px;min-width:0;min-height:46px;padding:9px 12px;border:1px solid #99b3cb;border-radius:12px}
#fc-password{flex:1}
#fc-selector{margin-top:9px;max-width:100%}
#flashcards .fc-options{display:flex;gap:14px;align-items:center;flex-wrap:wrap}
#flashcards input[type=checkbox]{width:19px;height:19px;margin:0;accent-color:var(--fc)}
#flashcards .fc-erase{padding:6px 0;background:none;font:inherit;font-size:14px;color:var(--fc);text-decoration:underline;border:0;cursor:pointer}
#fc-msg:not(:empty){color:#ffd6a9;padding:0 0 12px;font-size:14px}
#flashcards :focus-visible,.fc-open:focus-visible{outline:3px solid #fff;outline-offset:3px}
.fc-view{position:fixed;inset:0;height:100%;height:100dvh;width:100%;border:0;z-index:2147483600;background:#f4f6f8}
@media(max-width:610px){#flashcards .fc-line{padding:16px;gap:12px;flex-wrap:wrap}#flashcards .fc-line .btn{width:100%}#flashcards .fc-form{margin:0 16px 16px}#flashcards .fc-art{width:57px;transform:scale(.86)}#flashcards .fc-step{font-size:10px}#flashcards h2{font-size:21px}#flashcards p{font-size:13px}#flashcards .fc-field .btn{padding:8px 12px}#flashcards{scroll-margin-top:90px}}
#flashcards .fc-art.fc-dupla{width:auto;display:flex;align-items:center;gap:10px}
#flashcards .fc-art.fc-dupla .fc-pilha{width:65px;height:64px;position:relative;flex:none}
#flashcards .fc-jogos-ico{width:58px;height:58px;border-radius:16px;flex:none;object-fit:cover;border:1px solid #ffffff3d;box-shadow:inset 0 2px 1px #ffffff55,0 4px 0 #071a33,0 8px 14px #0007}
#flashcards .fc-livre{margin:0 24px 20px;padding-top:16px;border-top:1px solid #ffffff25;display:flex;gap:22px;align-items:flex-start}
#flashcards .fc-abrir{flex:none;display:flex;flex-direction:column;align-items:center;gap:8px;width:150px;min-height:118px;padding:14px 10px;border-radius:18px;font:inherit;font-size:15px;font-weight:750;color:#0a1a26;cursor:pointer;border:1px solid var(--fc);background:linear-gradient(180deg,color-mix(in srgb,var(--fc) 55%,white),var(--fc) 63%,color-mix(in srgb,var(--fc) 85%,#21263d));box-shadow:inset 0 2px 0 #ffffff85,0 5px 0 color-mix(in srgb,var(--fc) 50%,#182338),0 9px 15px #0006;transition:transform .08s,box-shadow .08s}
#flashcards .fc-abrir:active{transform:translateY(4px);box-shadow:inset 0 2px 0 #ffffff85,0 1px 0 color-mix(in srgb,var(--fc) 50%,#182338),0 3px 6px #0006}
#flashcards .fc-abrir:disabled{cursor:wait;opacity:.7}
#flashcards .fc-abrir .fc-pilha{width:65px;height:64px;position:relative;display:block}
#flashcards .fc-abrir .fc-pilha i{border-color:#20304a}
#flashcards .jaf{flex:1;min-width:0}
#flashcards .jaf h3{margin:0;font-size:17px;line-height:1.25;color:#fafaff}
#flashcards .jaf-sub{margin:3px 0 12px;font-size:13px;color:#cad7df}
#flashcards .jaf-pontas{display:flex;justify-content:space-between;font-size:13px;font-weight:800;letter-spacing:.08em;text-transform:uppercase;margin-bottom:6px}
#flashcards .jaf-pontas span:first-child{color:#ff8d8d}
#flashcards .jaf-pontas span:last-child{color:#8fbcff}
#flashcards .jaf-regua{position:relative;height:18px;border-radius:10px;background:linear-gradient(90deg,#ff4d57,#ff7a59 22%,#c56ad6 50%,#6f86ff 78%,#2f8bff);border:1px solid #ffffff40;box-shadow:inset 0 3px 1px #ffffff70,inset 0 -4px 3px #00000055,0 4px 0 #0a1422,0 8px 12px #0006}
#flashcards .jaf-regua b{position:absolute;top:50%;width:12px;height:12px;margin:-6px 0 0 -6px;border-radius:50%;background:radial-gradient(circle at 35% 30%,#fff,#dfe8f2 55%,#8a98a8);box-shadow:0 1px 2px #000a}
#flashcards .jaf-trilho{position:relative;margin-top:12px}
#flashcards .jaf-bloco{position:absolute;left:0;right:0;display:flex;align-items:center;gap:10px;font-size:12px;font-weight:800;letter-spacing:.1em;text-transform:uppercase;color:#dbe6ee}
#flashcards .jaf-bloco::after{content:"";flex:1;height:1px;background:#ffffff2e}
#flashcards .jaf-jogo{position:absolute;width:30%;display:flex;flex-direction:column;align-items:center;gap:6px;padding:8px 4px 6px;border-radius:16px;text-decoration:none;text-align:center;color:#f3f8fc;background:linear-gradient(180deg,#1c2836,#111a25);border:1px solid color-mix(in srgb,var(--p) 65%,#1b2a3a);box-shadow:inset 0 2px 0 #ffffff1f,0 4px 0 #070d15,0 8px 12px #0006;transition:transform .08s,box-shadow .08s}
#flashcards .jaf-jogo:active{transform:translateY(3px);box-shadow:inset 0 2px 0 #ffffff1f,0 1px 0 #070d15,0 3px 6px #0006}
#flashcards .jaf-jogo::before{content:"";position:absolute;top:-9px;left:50%;margin-left:-7px;border:7px solid transparent;border-top:0;border-bottom:9px solid var(--p)}
#flashcards .jaf-jogo img{width:58px;height:58px;border-radius:14px;object-fit:cover;box-shadow:inset 0 2px 1px #ffffff55,0 3px 0 #05090f,0 6px 9px #0007}
#flashcards .jaf-jogo span{font-size:12px;font-weight:700;line-height:1.25;overflow-wrap:break-word;max-width:100%}
@media(max-width:760px){#flashcards .fc-livre{flex-direction:column;gap:18px}#flashcards .fc-abrir{width:100%;min-height:0;flex-direction:row;justify-content:center;gap:14px;padding:10px 14px}#flashcards .jaf{width:100%}}
@media(max-width:610px){#flashcards .fc-livre{margin:0 16px 16px}#flashcards .fc-art.fc-dupla{transform:none;width:auto}#flashcards .fc-art.fc-dupla .fc-pilha{transform:scale(.86);width:57px}#flashcards .fc-jogos-ico{width:52px;height:52px}}
`;
document.head.append(style);
const root=document.createElement('article');
root.className='card'; root.id='flashcards';
root.innerHTML=`<div class="fc-line"><div class="fc-art fc-dupla" aria-hidden="true"><span class="fc-pilha"><i></i><i></i><i><b></b></i></span><img class="fc-jogos-ico" alt="" width="58" height="58" hidden></div>
<div class="fc-body"><div class="fc-step">Primeira atividade</div><h2 id="fc-title"></h2><p>Estudou o glossário no livro-guia? Tente explicar cada termo antes de virar o cartão.</p>
<select aria-label="Unidade dos flashcards" id="fc-selector" hidden><option value="4">Cardiovascular</option><option value="5">Respiratório</option></select></div>
<button type="button" class="btn fc-open" aria-controls="fc-gate" aria-expanded="false">Flashcards</button></div>
<form hidden id="fc-gate" class="fc-form" autocomplete="off"><label for="fc-password">Senha da unidade · Responda em uma palavra à pergunta do quadro.</label>
<div class="fc-field"><input type="password" id="fc-password" maxlength="90" autocapitalize="none" autocomplete="off" spellcheck="false" aria-describedby="fc-msg" placeholder="Sua resposta" required>
<button type="submit" class="btn btn-primary">Entrar</button></div>
<div role="status" id="fc-msg" aria-live="polite"></div>
<div class="fc-options"><label><input type="checkbox" id="fc-save"> Lembrar neste navegador por 120 dias</label><label><input type="checkbox" id="fc-show"> Mostrar resposta</label></div></form>
<div class="fc-livre" id="fc-livre" hidden><button type="button" class="fc-abrir"><span class="fc-pilha" aria-hidden="true"><i></i><i></i><i><b></b></i></span><span>Abrir flashcards</span></button>
<section class="jaf" aria-labelledby="jaf-t"><h3 id="jaf-t">Jogos de Aprendizagem em Fisiologia</h3><p class="jaf-sub">Da ação à dedução: escolha pelo que você quer fazer agora.</p>
<div class="jaf-pontas" aria-hidden="true"><span>Ação</span><span>Dedução</span></div><div class="jaf-regua" aria-hidden="true"></div><div class="jaf-trilho" role="list"></div></section></div>
<div style="padding:0 24px 12px" id="fc-saved" hidden><button class="fc-erase" type="button">Esquecer acesso neste navegador</button></div>`;
practice.before(root);
// Jogos de Aprendizagem em Fisiologia: p = posição na régua (0 = ação, 1 = dedução).
const jogosURL='https://lab-ra.dragongames.dev.br/';
// Cada unidade: blocos na ordem do conteúdo da disciplina, de cima para baixo.
const jogos=[null,
 [['Célula e membrana',[['fisio-arena','Fisio Arena','fisio-arena/',0],['deducao-membrana','Dedução Fisiológica · Membrana','deducao-fisiologica/transporte-membrana/',1]]],
  ['Potenciais e sinapse',[['fogo-cruzado','Fogo cruzado','fisiologia-na-mira/sinapse/',0],['olho-na-figura','Olho na Figura · Membrana','olho-na-figura/membrana/',.75]]]],
 [['Do nervo à contração',[['golpe-tres-pulsos','O Golpe dos Três Pulsos','golpe-tres-pulsos/',.5],['deducao-musculo','Dedução Fisiológica · Músculo','deducao-fisiologica/nervo-musculo/',1]]],
  ['Fibras e energia',[['rio-da-forca','Rio da Força','rio-da-forca/',0]]],
  ['Reflexos e controle motor',[['deducao-reflexos','Dedução Fisiológica · Reflexos','deducao-fisiologica/controle-motor/',1]]]],
 [['Osso vivo e cálcio',[['osso-em-acao','Osso em ação','osso-em-acao/',0],['sabotagem-calcio','Sabotagem do Cálcio','sabotagem-calcio/',.5],['deducao-osso','Dedução Fisiológica · Osso','deducao-fisiologica/osso-calcio/',1]]],
  ['Articulações',[['deducao-articulacoes','Dedução Fisiológica · Articulações','deducao-fisiologica/articulacoes/',1]]]],
 [['Sangue e defesa',[['zona-de-invasao','Zona de invasão','fisiologia-na-mira/imune/',0],['deducao-sangue','Dedução Fisiológica · Sangue','deducao-fisiologica/sangue/',1],['operacao-ruptura','Operação Ruptura','fisiologia-na-mira/ruptura/',0]]],
  ['Coração e vasos',[['precisao-cardiaca','Precisão cardíaca','fisiologia-na-mira/pulso/',0],['sobe-ou-cai','Sobe ou Cai? · Coração','sobe-ou-cai/coracao/',.5],['deducao-coracao','Dedução Fisiológica · Coração','deducao-fisiologica/coracao-vasos/',1]]]],
 [['Ventilação, hematose e gases',[['missao-hematose','Missão Hematose','fisiologia-na-mira/hematose/',0],['sobe-ou-cai','Sobe ou Cai? · Respiração','sobe-ou-cai/respiracao/',.5],['deducao-respiracao','Dedução Fisiológica · Respiração','deducao-fisiologica/respiracao/',1]]]]];
// Integração (baralho único das unidades 4 e 5, com a senha do respiratório).
const INTEGRA=45;
jogos[INTEGRA]=[['Rotina, esforço e adaptação',[['deriva-fisiologico','DERIVA Fisiológico','deriva-fisiologico/?edicao=travessia',.25],['mosaico-alostase','Mosaico Alostase','mosaico-alostase/',.75],['mosaico-homeodinamico','Mosaico Homeo\u00addinâmico','mosaico-lastro/',.75]]]];
const jogosIcones=new URL('jogos/',new URL('.',document.currentScript.src));
const get=q=>root.querySelector(q),livre=get('#fc-livre'),abrir=get('.fc-abrir'),trilho=get('.jaf-trilho'),regua=get('.jaf-regua'),jogosIco=get('.fc-jogos-ico'),gate=get('form'),open=get('.fc-open'),pw=get('#fc-password'),keep=get('#fc-save'),peek=get('#fc-show'),msg=get('#fc-msg'),select=get('select'),saved=get('#fc-saved');
const viewer=document.createElement('iframe');
viewer.title='Flashcards da unidade';viewer.className='fc-view';viewer.hidden=true;viewer.allowFullscreen=true;document.body.append(viewer);
let unit=0,epoch=0,axis='',busy=false,scroll='',anchor=document.querySelector('header');
jogosIco.src=new URL('jogos.webp',jogosIcones);
const temJogos=()=>!!jogos[unit];
const cor=p=>{const a=[[255,77,87],[197,106,214],[47,139,255]],i=p<.5?0:1,t=(p-i*.5)*2;return 'rgb('+a[i].map((v,k)=>Math.round(v+(a[i+1][k]-v)*t)).join(',')+')'};
const onde=p=>p<.2?'jogo de ação':p>.8?'jogo de dedução':p===.5?'meio ação, meio dedução':p<.5?'mais para ação':'mais para dedução';
function ajusta(){
 const t=[...trilho.querySelectorAll('.jaf-jogo')];if(!t.length||livre.hidden)return;
 const alto=Math.max(...t.map(a=>a.offsetHeight));let y=0;
 for(const g of trilho.querySelectorAll('.jaf-bloco')){
  g.style.top=y+'px';y+=g.offsetHeight+14;
  const meus=t.filter(a=>a.dataset.g===g.dataset.g);
  for(const a of meus)a.style.top=(y+a.dataset.l*(alto+20))+'px';
  y+=(Math.max(...meus.map(a=>+a.dataset.l))+1)*(alto+20)+2;
 }
 trilho.style.height=(y-12)+'px';
}
window.addEventListener('resize',ajusta);
document.fonts?.ready.then(ajusta);
function desenhaJogos(){
 trilho.textContent='';regua.textContent='';
 if(!temJogos())return;
 const marcas=new Set();
 jogos[unit].forEach(([bloco,lista],g)=>{
  const h=document.createElement('div');h.className='jaf-bloco';h.dataset.g=g;h.textContent=bloco;trilho.append(h);
  const linhas=[];
  for(const [id,nome,rota,p] of lista){
   let l=0;while((linhas[l]||(linhas[l]=[])).some(q=>Math.abs(q-p)*70<31))l++;
   linhas[l].push(p);marcas.add(p);
   const a=document.createElement('a');a.className='jaf-jogo';a.href=jogosURL+rota;a.setAttribute('role','listitem');
   a.style.setProperty('--p',cor(p));a.style.left=(p*70)+'%';a.dataset.l=l;a.dataset.g=g;a.setAttribute('aria-label',nome.replace('\u00ad','')+' · '+bloco+' · '+onde(p));
   const img=document.createElement('img');img.alt='';img.width=58;img.height=58;img.loading='lazy';img.src=new URL(id+'.webp',jogosIcones);
   const t=document.createElement('span');t.textContent=nome;a.append(img,t);trilho.append(a);
  }
 });
 ajusta();
 for(const p of marcas){const b=document.createElement('b');b.style.left=(15+p*70)+'%';regua.append(b)}
}
function libera(on){
 const v=on&&temJogos();livre.hidden=!v;open.hidden=v;
 if(v&&!trilho.childElementCount)desenhaJogos();
 if(v)ajusta();
}
// A resposta é normalizada como no acervo docente. O Firebase recebe somente
// o identificador derivado. A chave de leitura nunca vai para o armazenamento local.
const semester='ef2027_1';
const firebaseURL='https://tutor-fisiologia-mcn-d37b5-default-rtdb.firebaseio.com/';
const salts=["c14d5ba00d8113682cee47a70bf8275a", "fa6efb139d7edc491a2075e5df87490c", "d5052f6480447379d5261cc100b89374", "63dc851f731f24beed4c9023b5a5fdf8", "26f9476c2466764eaa6c64f6eeb99b79", "c9e7b38b32e0011e0e752698bdf078b1", "57b50bbb6a24efca2612a9c72c86fd4b", "1a2e07af0c48a627c85bcf3edaba05d7", "ac89ddec71970db2aebbc254180bd705", "1ef31dbb9cb138236c6e0f5a9a7304c1", "2a7a9316e42e37a32f8f5d116f5769cf"];
const dataDir=new URL('.',document.currentScript.src);
const bytes=s=>Uint8Array.from(s.match(/../g),b=>parseInt(b,16));
const encode=s=>new TextEncoder().encode(s);
const hex=buf=>Array.from(new Uint8Array(buf),b=>b.toString(16).padStart(2,'0')).join('');
async function accessID(word,n) {
  const clean=word.trim().toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g,'');
  const input=await crypto.subtle.digest('SHA-256',encode(clean));
  const material=await crypto.subtle.importKey('raw',input,'PBKDF2',false,['deriveBits']);
  return hex(await crypto.subtle.deriveBits({name:'PBKDF2',hash:'SHA-256',
    iterations:600000,salt:bytes(salts[n-1])},material,256));
}
async function req(op,n,word='',remember=false){
  const code='u'+String(n).padStart(2,'0'), path=semester+'/'+code, id='tutor:'+path;
  const sal=n===INTEGRA?5:n, irmao=n===INTEGRA?'tutor:'+semester+'/u05':'';
  const valid=s=>typeof s==='string' && /^[a-f0-9]{64}$/.test(s);
  const clear=()=>{try{localStorage.removeItem(id)}catch(_){}try{sessionStorage.removeItem(id)}catch(_){}};
  if(op==='forget'){clear();return {}}
  let stored;
  try{stored=JSON.parse(localStorage.getItem(id))}catch(_){}
  if(!stored&&irmao)try{const v=JSON.parse(localStorage.getItem(irmao));if(v&&v.until>Date.now())stored=v}catch(_){}
  const current=!!(stored && stored.until>Date.now() && valid(stored.ticket));
  if(!current && stored) clear();
  let aba;
  try{aba=sessionStorage.getItem(id)||(irmao&&sessionStorage.getItem(irmao))}catch(_){}
  if(!valid(aba))aba='';
  const pass=current?stored.ticket:aba;
  if(op==='status'||(op==='resume'&&!pass))return {remembered:current,aberto:!!pass};
  if(!window.crypto?.subtle || !window.DecompressionStream)throw Error('Atualize o navegador para abrir os flashcards.');
  const ticket=op==='resume'?pass:await accessID(word,sal);
  const ctrl=new AbortController(), timeout=setTimeout(()=>ctrl.abort(),25000);
  const opts={signal:ctrl.signal,referrerPolicy:'no-referrer',credentials:'omit',redirect:'error'};
  try{
    const reply=await fetch(firebaseURL+path+'_'+ticket+'.json',{...opts,cache:'no-store'});
    if(reply.status===429)throw Error('Aguarde um momento e tente de novo.');
    if(reply.status===401||reply.status===403){clear();return {}}
    if(!reply.ok)throw Error();
    const key=await reply.json();
    if(!valid(key)){clear();return {}}
    const k=await crypto.subtle.importKey('raw',bytes(key),'AES-GCM',false,['decrypt']);
    const res=await fetch(new URL(code+'.bin',dataDir),{...opts,mode:'same-origin'});
    if(!res.ok)throw Error();
    const body=new Uint8Array(await res.arrayBuffer());
    const gz=await crypto.subtle.decrypt({name:'AES-GCM',iv:body.subarray(0,12),
      additionalData:encode(path)},k,body.subarray(12));
    const viewer=await new Response(new Blob([gz]).stream().pipeThrough(new DecompressionStream('gzip'))).text();
    let remembered=current;
    try{sessionStorage.setItem(id,ticket)}catch(_){}
    if(op==='open'&&remember){
      try{localStorage.setItem(id,JSON.stringify({ticket,until:Date.now()+120*86400000}));remembered=true}catch(_){}
    }
    return {remembered,viewer,aberto:true};
  }finally{clearTimeout(timeout)}
}
function focusCard(){
  root.style.scrollMarginTop=(Math.ceil(anchor?.getBoundingClientRect().height||0)+16)+'px';
  root.scrollIntoView({block:'start',behavior:'instant'});
}
function panel(on){
  gate.hidden=!on;open.setAttribute('aria-expanded',String(on));
  if(on){focusCard();pw.focus({preventScroll:true})}
  else{gate.reset();pw.type='password';msg.textContent=''}
}
function mostra(html){
  scroll=document.body.style.overflow;document.body.style.overflow='hidden';document.querySelector('main').inert=true;viewer.srcdoc=html;viewer.hidden=false;viewer.focus();
}
function done(refocus=true){
  if(viewer.hidden)return;
  viewer.hidden=true;viewer.removeAttribute('srcdoc');document.querySelector('main').inert=false;document.body.style.overflow=scroll;
  if(refocus){focusCard();open.focus({preventScroll:true})}
}
window.addEventListener('message',ev=>{if(ev.source===viewer.contentWindow&&ev.data==='ef:voltar')done()});
window.addEventListener('pagehide',()=>{epoch++;lock(false);done(false);panel(false)});
function lock(v){busy=v;open.disabled=v;abrir.disabled=v;open.textContent=v?'Aguarde…':rotulo();gate.querySelector('button').disabled=v}
function rotulo(){return temJogos()&&livre.hidden?'Flashcards e jogos':'Flashcards'}
async function check(op,word='',remember=false,direto=true){
 if(busy||unit<1)return;
 const rev=epoch;lock(true);msg.textContent=op==='open'?'Conferindo a resposta…': '';
 try{
  const r=await req(op,unit,word,remember);
  if(rev!==epoch)return;
  saved.hidden=!r.remembered;
  if(op==='forget'){libera(false);panel(false);open.focus();return}
  if(!r.viewer){libera(false);panel(true);if(op==='open'){pw.value='';msg.textContent='Resposta incorreta. Confira a unidade e tente de novo.'}return}
  panel(false);libera(true);
  if(direto||!temJogos())mostra(r.viewer);
  else{focusCard();abrir.focus({preventScroll:true})}
 }catch(err){if(rev===epoch){panel(true);pw.value='';msg.textContent=/^(Aguarde|Atualize)/.test(err.message)?err.message:'Não foi possível abrir os cartões. Confira a conexão e tente novamente.'}}
 finally{if(rev===epoch)lock(false)}
}
function tap(){if(!gate.hidden){focusCard();pw.focus({preventScroll:true});return}check('resume')}
abrir.onclick=()=>check('resume');
open.onclick=()=>{if(!gate.hidden){panel(false);return}tap()};
get('.fc-erase').onclick=()=>check('forget');
peek.onchange=()=>{pw.type=peek.checked?'text':'password'};
gate.onsubmit=e=>{e.preventDefault();const val=pw.value.trim();if(!val||/\s/.test(val)){msg.textContent='Digite uma única palavra.';pw.focus();return}check('open',val,keep.checked,false)};
gate.onkeydown=e=>{if(e.key==='Escape'){panel(false);open.focus()}};
function choose(n){
 epoch++;done(false);panel(false);unit=n;trilho.textContent='';libera(false);lock(false);saved.hidden=true;root.hidden=unit<1;
 if(root.hidden)return;
 jogosIco.hidden=!temJogos();
 const integra=n===INTEGRA,tom=integra?'#7fe3d0':tone[n];
 root.style.setProperty('--fc',tom);
 get('h2').textContent=integra?'Integração Cardiorrespiratória das Unidades 4 e 5':labels[n];
 root.querySelector('.fc-step').textContent=integra?'Integração · Primeira atividade':'Unidade '+ordinals[n]+' · Primeira atividade';
 gate.querySelector('label').textContent=integra?'Senha da Integração · É a mesma do Sistema respiratório.':'Senha da unidade · Responda em uma palavra à pergunta do quadro.';
 root.querySelector('.fc-body p').textContent=(integra?'Glossário do coração e da respiração num baralho só.':'Glossário essencial · '+totals[n]+' termos.')+' Tente explicar cada um antes de virar o cartão.'+(temJogos()?(integra?' A mesma senha abre os jogos de integração.':' A mesma senha abre os jogos da unidade.'):'');
 cards.querySelectorAll('.fc-open').forEach(z=>z.style.setProperty('--fc',tom));
 const rev=epoch;
 req('status',unit).then(r=>{if(rev===epoch&&!busy){saved.hidden=!r.remembered;libera(!!r.aberto);open.textContent=rotulo()}}).catch(()=>{});
}
select.onchange=()=>choose(Number(select.value));
function refresh(){
 const key=axes.querySelector('[aria-pressed=true]')?.dataset.id;
 if(!key)return;
 if(axis!==key){axis=key;select.hidden=true;
 choose(key==='integracao'?INTEGRA:key==='snp'?11:keys.indexOf(key));}
 if(root.hidden)return;
 for(const row of cards.querySelectorAll('.actions')){
  if(row.querySelector('.fc-open')||!row.querySelector('[data-open]')&&![...row.children].some(x=>x.textContent.trim()==='Questões do simulador'))continue;
  const jump=open.cloneNode(true);jump.removeAttribute('aria-expanded');jump.textContent='Flashcards';jump.disabled=false;jump.setAttribute('aria-controls','flashcards');jump.style.setProperty('--fc',unit===INTEGRA?'#7fe3d0':tone[unit]);jump.onclick=()=>{focusCard();tap()};row.append(jump)
 }
}
// Mantém o endereço compartilhável ao trocar de eixo a partir do livro.
axes.addEventListener('click',e=>{
 const target=e.target.closest('[data-id]')?.dataset.id;
 if(!target)return;
 const link=new URL(location.href);
 link.searchParams.set('eixo',target);
 history.replaceState(history.state,'',link);
});
let queued=false;
const sync=()=>{if(!queued){queued=true;queueMicrotask(()=>{queued=false;refresh()})}};
new MutationObserver(sync).observe(cards,{childList:true});
new MutationObserver(sync).observe(axes,{childList:true});
refresh();
function direct(){if(location.hash==='#flashcards'&&!root.hidden)requestAnimationFrame(()=>{focusCard();open.focus({preventScroll:true})})}
window.addEventListener('hashchange',direct);window.addEventListener('load',direct);direct();
})();
