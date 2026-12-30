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
#flashcards .fc-open .fc-rots{display:block;text-align:center}
#flashcards .fc-open .fc-rot{display:block;width:max-content;margin:0 auto;line-height:1.25;white-space:nowrap}
#flashcards{--c:var(--fc);scroll-margin-top:94px;margin:6px 0 18px;border-radius:20px;padding:0;display:block;background:linear-gradient(118deg,color-mix(in srgb,var(--fc) 11%,#0c151e),#0c131a 78%);border:1px solid color-mix(in srgb,var(--fc) 48%,#11222b);color:#eff9ff}
#flashcards[hidden],#flashcards [hidden],.fc-view[hidden]{display:none!important}
#flashcards .fc-line{display:flex;align-items:center;gap:18px;padding:20px 24px}
#flashcards .fc-body{flex:1;min-width:0}
#flashcards .fc-step{font-size:11px;font-weight:750;letter-spacing:.12em;color:var(--fc);text-transform:uppercase}
#flashcards h2{font-size:clamp(22px,3vw,29px);margin:3px 0;color:#fafaff;line-height:1.2}
#flashcards p{font-size:14px;line-height:1.45;color:#cad7df}
#flashcards .fc-art{position:relative;flex:none}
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
@media(max-width:610px){#flashcards .fc-line{padding:16px;gap:12px;flex-wrap:wrap}#flashcards .fc-line .btn{width:100%}#flashcards .fc-form{margin:0 16px 16px}#flashcards .fc-step{font-size:10px}#flashcards h2{font-size:21px}#flashcards p{font-size:13px}#flashcards .fc-field .btn{padding:8px 12px}#flashcards{scroll-margin-top:90px}}
#flashcards .fc-art.fc-dupla{width:auto;display:flex;align-items:center;gap:10px}
#flashcards .fc-art img{width:58px;height:58px}
#flashcards .fc-livre{margin:0 24px 20px;padding-top:16px;border-top:1px solid #ffffff25;display:flex;gap:22px;align-items:flex-start}
#flashcards .fc-abrir{flex:none;display:flex;flex-direction:column;align-items:center;gap:8px;width:150px;min-height:118px;padding:14px 10px;border-radius:18px;font:inherit;font-size:15px;font-weight:750;color:#0a1a26;cursor:pointer;border:1px solid var(--fc);background:linear-gradient(180deg,color-mix(in srgb,var(--fc) 55%,white),var(--fc) 63%,color-mix(in srgb,var(--fc) 85%,#21263d));box-shadow:inset 0 2px 0 #ffffff85,0 5px 0 color-mix(in srgb,var(--fc) 50%,#182338),0 9px 15px #0006;transition:transform .08s,box-shadow .08s}
#flashcards .fc-abrir:active{transform:translateY(4px);box-shadow:inset 0 2px 0 #ffffff85,0 1px 0 color-mix(in srgb,var(--fc) 50%,#182338),0 3px 6px #0006}
#flashcards .fc-abrir:disabled{cursor:wait;opacity:.7}
#flashcards .fc-abrir img{width:64px;height:64px}
#flashcards .jaf{flex:1;min-width:0}
@media(max-width:760px){#flashcards .fc-livre{flex-direction:column;gap:18px}#flashcards .fc-abrir{width:100%;min-height:0;flex-direction:row;justify-content:center;gap:14px;padding:10px 14px}#flashcards .jaf{width:100%}}
@media(max-width:610px){#flashcards .fc-livre{margin:0 16px 16px}#flashcards .fc-art.fc-dupla{width:100%;gap:10px;justify-content:center}#flashcards .fc-art img{width:60px;height:60px}#flashcards .fc-line .fc-body{flex-basis:100%}}
`;
document.head.append(style);
const root=document.createElement('article');
root.className='card'; root.id='flashcards';
root.innerHTML=`<div class="fc-line"><div class="fc-art fc-dupla" aria-hidden="true"><img class="jaf-ico fc-cartas-ico" alt="" width="58" height="58"><img class="jaf-ico fc-jogos-ico" alt="" width="58" height="58" hidden></div>
<div class="fc-body"><div class="fc-step">Primeira atividade</div><h2 id="fc-title"></h2><p>Estudou o glossário no livro-guia? Tente explicar cada termo antes de virar o cartão.</p>
<select aria-label="Unidade dos flashcards" id="fc-selector" hidden><option value="4">Cardiovascular</option><option value="5">Respiratório</option></select></div>
<button type="button" class="btn fc-open" aria-controls="fc-gate" aria-expanded="false">Flashcards</button></div>
<form hidden id="fc-gate" class="fc-form" autocomplete="off"><label for="fc-password">Senha da unidade · Responda em uma palavra à pergunta do quadro.</label>
<div class="fc-field"><input type="password" id="fc-password" maxlength="90" autocapitalize="none" autocomplete="off" spellcheck="false" aria-describedby="fc-msg" placeholder="Sua resposta" required>
<button type="submit" class="btn btn-primary">Entrar</button></div>
<div role="status" id="fc-msg" aria-live="polite"></div>
<div class="fc-options"><label><input type="checkbox" id="fc-save"> Lembrar neste navegador por 120 dias</label><label><input type="checkbox" id="fc-show"> Mostrar resposta</label></div></form>
<div class="fc-livre" id="fc-livre" hidden><button type="button" class="fc-abrir"><img class="jaf-ico" alt="" width="64" height="64"><span>Abrir flashcards</span></button>
<section class="jaf" aria-label="Jogos de Aprendizagem em Fisiologia"></section></div>
<div style="padding:0 24px 12px" id="fc-saved" hidden><button class="fc-erase" type="button">Esquecer acesso neste navegador</button></div>`;
practice.before(root);
// A régua dos Jogos de Aprendizagem em Fisiologia vem de jogos/regua.js (window.JAF).
const INTEGRA=45,JAF=window.JAF||{tem:()=>false,monta:()=>false,ajusta(){},icones:{}};
const get=q=>root.querySelector(q),livre=get('#fc-livre'),abrir=get('.fc-abrir'),quadro=get('.jaf'),jogosIco=get('.fc-jogos-ico'),gate=get('form'),open=get('.fc-open'),pw=get('#fc-password'),keep=get('#fc-save'),peek=get('#fc-show'),msg=get('#fc-msg'),select=get('select'),saved=get('#fc-saved');
const viewer=document.createElement('iframe');
viewer.title='Flashcards da unidade';viewer.className='fc-view';viewer.hidden=true;viewer.allowFullscreen=true;document.body.append(viewer);
let unit=0,epoch=0,axis='',busy=false,scroll='',anchor=document.querySelector('header');
jogosIco.src=JAF.icones.jogos||'';
for(const i of root.querySelectorAll('.fc-cartas-ico,.fc-abrir img'))i.src=JAF.icones.flashcards||'';
const tema=()=>unit===INTEGRA?'integracao':keys[unit]||'';
const temJogos=()=>JAF.tem(tema());
function libera(on){
 const v=on&&temJogos();livre.hidden=!v;open.hidden=v;
 if(v&&!quadro.childElementCount)JAF.monta(quadro,tema());
 if(v)JAF.ajusta(quadro);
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
function lock(v){busy=v;open.disabled=v;abrir.disabled=v;pinta(v);gate.querySelector('button').disabled=v}
// No celular, o termo mais comprido ocupa toda a largura do botão e a linha de cima usa a mesma letra.
function cabe(){
 const c=open.querySelector('.fc-rots');if(!c||root.hidden)return;
 c.style.fontSize='';
 if(!matchMedia('(max-width:610px)').matches)return;
 const st=getComputedStyle(open),livreW=open.clientWidth-parseFloat(st.paddingLeft)-parseFloat(st.paddingRight);
 const base=parseFloat(getComputedStyle(c).fontSize),larg=c.lastElementChild.getBoundingClientRect().width;
 if(livreW>0&&larg>0)c.style.fontSize=Math.max(12,Math.min(22,base*livreW/larg*.985)).toFixed(2)+'px';
}
window.addEventListener('resize',cabe);document.fonts?.ready.then(cabe);
function pinta(v){
 if(v||!(temJogos()&&livre.hidden)){open.textContent=v?'Aguarde…':'Flashcards';return}
 const a=document.createElement('span'),b=document.createElement('span');a.textContent='Flashcards e';b.textContent='Jogos de Aprendizagem em Fisiologia';
 a.className=b.className='fc-rot';const c=document.createElement('span');c.className='fc-rots';c.append(a,b);open.replaceChildren(c);cabe();
}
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
 epoch++;done(false);panel(false);unit=n;quadro.textContent='';libera(false);lock(false);saved.hidden=true;root.hidden=unit<1;
 if(root.hidden)return;
 jogosIco.hidden=!temJogos();
 const integra=n===INTEGRA,tom=integra?'#7fe3d0':tone[n];
 root.style.setProperty('--fc',tom);
 get('h2').textContent=integra?'Integração Cardiorrespiratória das Unidades 4 e 5':labels[n];
 root.querySelector('.fc-step').textContent=integra?'Integração · Primeira atividade':'Unidade '+ordinals[n]+' · Primeira atividade';
 gate.querySelector('label').textContent=integra?'Senha da Integração · É a mesma do Sistema respiratório.':'Senha da unidade · Responda em uma palavra à pergunta do quadro.';
 root.querySelector('.fc-body p').textContent=(integra?'Glossário do coração e da respiração num baralho só.':'Glossário essencial · '+totals[n]+' termos.')+' Tente explicar cada um antes de virar o cartão.'+(temJogos()?(integra?' A mesma senha abre os Jogos de Aprendizagem em Fisiologia de integração.':' A mesma senha abre os Jogos de Aprendizagem em Fisiologia da unidade.'):'');
 cards.querySelectorAll('.fc-open').forEach(z=>z.style.setProperty('--fc',tom));
 const rev=epoch;
 req('status',unit).then(r=>{if(rev===epoch&&!busy){saved.hidden=!r.remembered;libera(!!r.aberto);pinta(false)}}).catch(()=>{});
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
