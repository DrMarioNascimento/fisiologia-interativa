/* Perfis explícitos de foco: seletores do simulador real, sem recriar seus controles. */
(function(root){
'use strict';
const profiles={
 'osmose-equilibrio-hidroeletrolitico.html':{button:'#fullscreenBtn',primary:'.stage-wrap',keep:'.layout',note:'Compartimentos, cenário, curva e comandos de execução.'},
 'homeostase-integrada-tricompartimental.html':{primary:'section.stage',keep:'.layout, .header-tools',note:'Três compartimentos, intervenção e velocidade.'},
 'potencial-acao-membrana.html':{keep:'.controls, .mode-line, .stage-map, .status-grid, .ion-key, .layout',note:'Potencial, fase, canais e comandos.'},
 'neuronio-interativo.html':{keep:'.controls, .mode-line, .status-grid, .ion-key, .layout',note:'Propagação, gráfico, passo e velocidade.'},
 'transporte-ativo-secundario-sglt.html':{keep:'.controls, .layout, .status-grid, .plot-options',note:'Transporte, curva e controle do gradiente.'},
 'potencial-acao-cardiaco.html':{keep:'.controls, .mode-line, .stage-map, .status-grid, .ion-key, .layout',note:'Traçado, fases, parâmetros e execução.'},
 'contracao-muscular-esqueletica.html':{keep:'.controls, .states, .timeline, .mode-line, .status-grid, .layout',note:'Animação, curva, estado e linha do tempo.'},
 'acoplamento-excitacao-contracao.html':{keep:'.controls, #quickStates, .status-grid, .layout',note:'Cena e curva de acoplamento, condição e execução.'},
 'contracao-muscular-sarcomero.html':{keep:'iframe#simulator',frame:'iframe#simulator',inner:'main > .workspace, dialog',note:'Área de comparação e composição dentro do iframe.'},
 'contracoes-musculares-interativas.html':{keep:'.top-ui, #mechanicsDashboard, .main-layout',note:'Cena e medidas, seleção de modalidade e comandos.'},
 'modelos-hill-isocinetico.html':{keep:'.model-selector, .badge-line, .controls, .quick, .main-layout',note:'Cena, condição comparada e parâmetros de ambos os modelos.'},
 'recrutamento-unidades-motoras.html':{keep:'#rum-sim .topline, #rum-sim .chain, #rum-animation, #rum-sim .quad',note:'Recrutamento, força e disparos, com controles de tarefa.'},
 'da-intencao-ao-movimento.html':{primary:'.dim-shell',keep:'#dim-mhead, .dim-mtabs, #dim-root .dim-shell',note:'Cena e etapas sem remover a navegação móvel.'},
 'homeostase-do-calcio.html':{keep:'iframe#simulator',frame:'iframe#simulator',inner:'.layout, .controls, .status-grid, .mode-line, dialog',note:'Esquema, curva e estímulos no iframe didático.'},
 'mecanotransducao-lei-de-wolff.html':{keep:'iframe[src*="mecanotransducao-lei-de-wolff-loader"]',frame:'iframe[src*="mecanotransducao-lei-de-wolff-loader"]',inner:'.wrap, .mobile-topbar, .mobile-tabnav, dialog, #wolff-dialog',note:'Diagrama, carga e abas no iframe, mantendo a ampliação do osso.'},
 'hemodinamica-pa-dc-rpt.html':{keep:'.selector, .controls, .status-grid, .layout',note:'Curvas, estado e ajustes PA/DC/RPT.'},
 'retorno-venoso.html':{keep:'.toolbar, .mode-line, .top-grid, .states, .metrics-wide, .main-layout',note:'Curvas e ajustes de volume, tônus, resistência e postura.'},
 'loop-cardiaco-funcional.html':{primary:'.graphs-panel',keep:'.top-actions, .hero-grid, .graphs-panel, .phase-panel, .controls, .param-panel, .mobile-topbar, .mobile-tabnav',note:'Loop pressão-volume, traçado, fase e comandos.'},
 'lei-de-poiseuille.html':{keep:'.controls, .plot-options, .quick, .mode-line, .status-grid, .layout',note:'Vaso, gráfico, raio e demais ajustes de fluxo.'},
 'sangue.html':{button:'#dashFull', replaceClick:true,primary:'#physioEngineCard',keep:'.mobile-topbar, .mobile-tabnav, .scenario-panel, .wrap',note:'Cenário e painel de hematopoiese no documento recomposto.'},
 'ventilacao-pulmonar.html':{keep:'.controls, .mode-panel, .state-section, .layout, .mode-line, .status-grid, .settings-panel, .mobile-sticky',note:'Cena, traçados de pressões e ajustes ventilatórios.'},
 'ventilacao-pulmonar-neonatal.html':{keep:'.mobile-sticky, .layout, .mode-line, .status-grid, .settings-panel, .state-section, .controls, .mode-panel',note:'Curvas e pressões neonatal, mantendo abas e controle do ciclo.'},
 'curva-dissociacao-hemoglobina.html':{keep:'.controls, .layout',note:'Curva de dissociação, condição e parâmetros.'},
 'cardiopulmonar-integrado.html':{keep:'.toolbar, .hero-grid, .dashboard-panel, .tabs, .mobile-topbar, .mobile-tabnav',note:'Painéis integrados e comando de cenário, com legenda.'},
 'fick-integrado-cardiorrespiratorio.html':{keep:'.toolbar, .top-grid, .states, .metrics-wide, .main-layout',note:'Variáveis, comparação de Fick e escolha de condição.'},
 'consumo-o2-debito-cardiaco-diferenca-av.html':{keep:'.controls, #quickStates, .selector, .main-layout',note:'Extração de O₂ e controles de débito, diferença arteriovenosa e massa.'},
 'atleta-box.html':{primary:'.monitor',keep:'header.topo, main.grade, .cortina',note:'Monitor, percurso e decisões da simulação, sem a leitura de apoio.'},
 'endocrino/index.html':{keep:'#simulacao .toolbar, #tabs, .scenario-panel, .flow-panel, #simulacao .layout',note:'Eixo selecionado, cenário e gráfico de resposta.'},
 'endocrino/ciclo/index.html':{keep:'#simulacao .tabs, #simulacao .toolbar, #simulacao .layout',note:'Ciclo e Gestação: marcadores temporais, traçados e seleção de modo.'},
 'endocrino/ciclo.html':{keep:'main#simulacao',note:'Formato legado: linha do tempo, traçados e controles.'},
 'endocrino/menopausa/index.html':{keep:'#stages, .stage-context, .toolbar, #experiment-status, #simulacao .layout',note:'Fases, perfis, intervenções e tecidos-alvo.'},
 'endocrino/thyroid.html':{keep:'.experiment, .axis-panel, .experiment-workspace',note:'Experimento, eixo e perfis por escala temporal.'},
 'endocrino/cortisol.html':{keep:'#experiment, main > .panel:has(#chart)',note:'Cenário, ajustes da rotina e curva de cortisol.'},
 'fisioterapia/uti-fisiologica.html':{primary:'.monitor',keep:'header.topo, main.grade, .cortina',note:'Monitor, relógio, intervenções, alertas e sobreposições do caso.'},
 'eletrocardiografia.html':{existing:'#focus',note:'Traçados e comandos no foco nativo da página, com redimensionamento.'},
 'espirometria.html':{existing:'#focus',note:'Curvas e comandos de manobra no foco da página, com redimensionamento.'},
 'pletismografia.html':{existing:'#focus',note:'Curvas, oclusor e etapas no foco da página, com redimensionamento.'},
 'variabilidade-cardiovascular.html':{primary:'#monitor',keep:'.mobile-topbar, .mobile-tabnav, .app',note:'Monitor e abas de análise; preserva navegação entre aquisição e gráficos.'},
 'variabilidade-experimental.html':{primary:'.monitor',keep:'main > .layout, main > .results',note:'Amostras, traçados e laboratório de ratos, sem a introdução e o rodapé.'}
};
if(typeof module==='object'&&module.exports){module.exports=profiles;return;}
const doc=root.document, script=doc.currentScript;
if(!script)return;
const site=new URL('.',script.src);
const path=root.location.pathname.slice(site.pathname.length);
const profile=profiles[path.endsWith('/')?path+'index.html':path];
if(!profile||root.__fiMobileFocusMounted)return;
root.__fiMobileFocusMounted=true;
const enterPath='M9 4H4v5m11-5h5v5M4 15v5h5m11-5v5h-5';
const exitPath='M4 9h5V4m11 5h-5V4M4 15h5v5m11-5h-5v5';
const svg=path=>'<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="'+path+'"/></svg>';
const iconUrl=path=>'url("data:image/svg+xml,'+encodeURIComponent(svg(path))+'")';
function style(d, css){
 const s=d.createElement('style');s.textContent=css;d.head.append(s);return s;
}
function label(active){return active?'Sair da tela cheia':'Tela cheia';}
function enhanceExisting(){
 const btn=doc.querySelector(profile.existing);
 if(!btn)return;
 btn.classList.add('fi-mf-adapter');
 btn.setAttribute('data-fi-mobile-focus','existing');
 style(doc,`
 .fi-mf-adapter{position:relative;min-width:44px!important;min-height:44px!important;padding:8px!important;font-size:0!important;line-height:1!important;vertical-align:middle}
 .fi-mf-adapter::after{content:'';display:inline-block;width:24px;height:24px;background:currentColor;mask:${iconUrl(enterPath)} center/contain no-repeat;-webkit-mask:${iconUrl(enterPath)} center/contain no-repeat}
 .fi-mf-adapter[aria-pressed=true]::after{mask-image:${iconUrl(exitPath)};-webkit-mask-image:${iconUrl(exitPath)}}
 .fi-mf-adapter:focus-visible{outline:3px solid #5c85d9;outline-offset:3px}
 body.focus-mode .fi-mf-adapter{position:fixed!important;top:max(7px,env(safe-area-inset-top));right:max(10px,env(safe-area-inset-right));z-index:2147483000}
 body.focus-mode :is(.test-panel,.trace-panel){scroll-margin-block-start:57px}
 `);
 let on=false;
 const sync=()=>{
  const next=btn.getAttribute('aria-pressed')==='true', text=label(next);
  btn.setAttribute('aria-label',text);btn.title=text;
  if(next&&!on)root.requestAnimationFrame(()=>btn.closest('.test-panel,.trace-panel')?.scrollIntoView({block:'start'}));
  on=next;
 };
 sync();
 new root.MutationObserver(sync).observe(btn,{attributes:true,attributeFilter:['aria-pressed']});
}
const focusCSS=`
 html.fi-mf-active{scroll-behavior:auto!important;overscroll-behavior-y:contain;min-height:100vh;min-height:100dvh}
 html.fi-mf-active body{min-width:0!important;max-width:100%!important;min-height:100vh;min-height:100dvh;overflow-x:hidden;padding-top:calc(57px + env(safe-area-inset-top))!important}
 html.fi-mf-active.fi-mf-inside body{padding-top:2px!important}
 html.fi-mf-active :is(body,.fi-mf-path){box-sizing:border-box}
 html.fi-mf-active :is(body,.fi-mf-path:not(.fi-mf-keep))>:not(.fi-mf-path,.fi-mf-keep,script,style,template){display:none!important}
 html.fi-mf-active .fi-mf-path:not(.fi-mf-keep){min-width:0!important;max-width:100%!important;grid-template-columns:minmax(0,1fr)!important}
 html.fi-mf-active iframe.fi-mf-screen{display:block;width:100%!important;height:calc(100vh - 58px)!important;height:calc(100dvh - 58px - env(safe-area-inset-top))!important;max-width:100%!important;border:0}
`;
function mount(){
 if(!doc.body)return;
 if(profile.existing){enhanceExisting();return;}
 if(!doc.querySelector(profile.keep))return;
 style(doc,focusCSS+`
 .fi-mf-row{display:flex;justify-content:flex-end;padding:6px max(10px,env(safe-area-inset-right)) 4px;box-sizing:border-box;width:100%}
 .fi-mf-button{display:inline-grid!important;place-items:center;box-sizing:border-box;min-width:44px!important;min-height:44px!important;max-width:56px;padding:8px!important;line-height:1!important;border:1px solid #85b3c7!important;border-radius:12px!important;background:linear-gradient(#37596a,#112735)!important;color:#effaff!important;box-shadow:inset 0 1px 0 #ffffff36,0 3px 8px #0004;cursor:pointer;touch-action:manipulation;flex:none}
 .fi-mf-button svg{width:24px;height:24px;display:block;pointer-events:none}
 .fi-mf-button:focus-visible{outline:3px solid #57a7ff;outline-offset:3px}
 html.fi-mf-active .fi-mf-row{position:fixed!important;z-index:2147483000;top:0;left:0;right:0;padding-top:max(6px,env(safe-area-inset-top));pointer-events:none}
 html.fi-mf-active .fi-mf-button{pointer-events:auto}
 html.fi-mf-active .fi-mf-reused{position:fixed!important;top:max(6px,env(safe-area-inset-top));right:max(10px,env(safe-area-inset-right));z-index:2147483000}
 `);
 const holder=doc.createElement('div');holder.className='fi-mf-row';
 const btn=profile.button?doc.querySelector(profile.button):doc.createElement('button');
 if(!btn)return;
 if(profile.button)btn.classList.add('fi-mf-reused');
 else{holder.append(btn);doc.body.prepend(holder);}
 const controlRoot=profile.button?btn:holder;
 for(const local of doc.querySelectorAll('button[data-expand], button#expandScene')){
  if(!/^Tela cheia$/i.test(local.textContent.trim()))continue;
  const text=/graph|chart/i.test(local.dataset.expand||'')?'Ampliar gráfico':'Ampliar animação';
  local.textContent=text;local.setAttribute('aria-label',text);local.title=text;
 }
 btn.type='button';btn.classList.add('fi-mf-button');btn.setAttribute('data-fi-mobile-focus','ready');
 let active=false, sawNative=false, previousScroll=[0,0], innerDoc=null, innerStyle=null;
 const frame=profile.frame?doc.querySelector(profile.frame):null;
 const request=doc.documentElement.requestFullscreen||doc.documentElement.webkitRequestFullscreen;
 const native=()=>doc.fullscreenElement||doc.webkitFullscreenElement||null;
 const toggleVisual=on=>{
  const value=label(on);btn.title=value;btn.setAttribute('aria-label',value);btn.setAttribute('aria-pressed',String(on));
  btn.innerHTML=svg(on?exitPath:enterPath).replace('<svg ','<svg aria-hidden="true" focusable="false" ');
 };
 function markPath(d, el){
  // A wholly retained region already exposes its descendants; don't cut their siblings.
  if(el.parentElement?.closest('.fi-mf-keep'))return;
  for(let p=el.parentElement;p&&p!==d.body;p=p.parentElement)p.classList.add('fi-mf-path');
 }
 function marks(d, selector){
  if(!d.body)return;
  const kept=[...d.body.querySelectorAll(selector)];
  for(const el of kept)el.classList.add('fi-mf-keep');
  for(const el of kept)markPath(d,el);
 }
 function clear(d){
  if(!d?.body)return;
  for(const el of d.body.querySelectorAll('.fi-mf-path,.fi-mf-keep,.fi-mf-screen'))el.classList.remove('fi-mf-path','fi-mf-keep','fi-mf-screen');
  d.documentElement.classList.remove('fi-mf-active','fi-mf-inside');
 }
 function resized(win){try{win.requestAnimationFrame(()=>win.dispatchEvent(new win.Event('resize')));}catch(_){}}
 function inner(){
  if(!active||!frame)return;
  try{
   const d=frame.contentDocument;
   if(!d?.body||!profile.inner||!d.querySelector(profile.inner))return;
   if(innerDoc!==d){clear(innerDoc);innerStyle?.remove();innerDoc=d;innerStyle=null;}
   if(!innerStyle?.isConnected)innerStyle=style(d,focusCSS);
   marks(d,profile.inner);d.documentElement.classList.add('fi-mf-active','fi-mf-inside');
   resized(d.defaultView);
  }catch(_){/* The real frame remains in place even if its document is unavailable. */}
 }
 if(frame)frame.addEventListener('load',inner);
 function reveal(){
  if(!active)return;
  if(frame){root.scrollTo(0,0);return;}
  const visible=el=>{const r=el.getBoundingClientRect();return r.width>80&&r.height>35&&root.getComputedStyle(el).visibility!=='hidden';};
  const candidates=[...doc.querySelectorAll(profile.primary||'[data-fi-no-primary]'),
    ...doc.querySelectorAll('canvas, svg[role="img"], svg[id]')];
  const el=candidates.find(visible);
  if(!el){root.scrollTo(0,0);return;}
  root.scrollTo(0,Math.max(0,root.scrollY+el.getBoundingClientRect().top-58));
 }
 function openInline(){
  active=true;previousScroll=[root.scrollX,root.scrollY];
  marks(doc,profile.keep+', .mobile-topbar, .mobile-tabnav, .mobile-sticky, dialog, .cortina');
  // A reused control can be nested inside a branch not selected by the profile.
  controlRoot.classList.add('fi-mf-keep');
  markPath(doc,controlRoot);
  if(frame)frame.classList.add('fi-mf-screen');
  doc.documentElement.classList.add('fi-mf-active');toggleVisual(true);
  inner();resized(root);root.requestAnimationFrame(reveal);
 }
 function finish(){
  if(!active)return;
  active=false;clear(doc);clear(innerDoc);innerStyle?.remove();innerStyle=null;innerDoc=null;
  toggleVisual(false);resized(root);if(frame)try{resized(frame.contentWindow);}catch(_){}
  btn.focus({preventScroll:true});root.requestAnimationFrame(()=>root.scrollTo(...previousScroll));
 }
 async function leave(){
  finish();
  const exit=doc.exitFullscreen||doc.webkitExitFullscreen;
  if(native()===doc.documentElement&&exit)try{await exit.call(doc);}catch(_){}
 }
 function sync(){
  if(native()===doc.documentElement){sawNative=true;if(!active)void leave();else root.requestAnimationFrame(reveal);}
  else if(sawNative){sawNative=false;finish();}
 }
 btn.addEventListener('click',async event=>{
  if(profile.replaceClick){event.preventDefault();event.stopImmediatePropagation();}
  if(active){await leave();return;}
  openInline();
  if(request&&!native())try{await request.call(doc.documentElement);}catch(_){/* Keep the usable in-page view. */}
 },{capture:!!profile.replaceClick});
 for(const event of ['fullscreenchange','webkitfullscreenchange'])doc.addEventListener(event,sync);
 doc.addEventListener('keydown',event=>{
  if(event.key==='Escape'&&active&&!native()&&!event.defaultPrevented){event.preventDefault();void leave();}
 });
 toggleVisual(false);
}
if(doc.readyState==='loading')doc.addEventListener('DOMContentLoaded',mount,{once:true});else mount();
})(typeof window==='object'?window:null);
