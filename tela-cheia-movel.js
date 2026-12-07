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
// Only measured groups on these routes are reflowed; no global button/grid reset.
const compactGroups={
 'homeostase-integrada-tricompartimental.html':'.modes',
 'contracao-muscular-esqueletica.html':'#statesBar',
 'contracoes-musculares-interativas.html':'.selector-side, .mechanics-line.top-ui, .actions.top-ui',
 'acoplamento-excitacao-contracao.html':'.controls-actions, #quickStates',
 'recrutamento-unidades-motoras.html':'#rum-sim .actions',
 'hemodinamica-pa-dc-rpt.html':'.controls:has(> #btnStart), #quickStates',
 'lei-de-poiseuille.html':'.controls.action-controls',
 'curva-dissociacao-hemoglobina.html':'.controls.action-controls, .controls.state-controls',
 'fick-integrado-cardiorrespiratorio.html':'#states',
 'ventilacao-pulmonar.html':'.controls:has(> #btnStart), #stateRow',
 'ventilacao-pulmonar-neonatal.html':'.controls:has(> #btnStart)',
 'consumo-o2-debito-cardiaco-diferenca-av.html':'.controls-actions',
 'atleta-box.html':'#abas, #modos',
 'fisioterapia/uti-fisiologica.html':'#abas',
 'endocrino/index.html':'.panel.toolbar',
 'endocrino/ciclo/index.html':'.panel.toolbar, #legend',
 'endocrino/ciclo.html':'#landmarks',
 'endocrino/menopausa/index.html':'.panel.toolbar',
 'endocrino/thyroid.html':'#daily-legend, .chart-actions',
 'eletrocardiografia.html':'.trace-panel .transport',
 'espirometria.html':'.test-panel .transport, .test-panel .transport > .grow',
 'pletismografia.html':'.test-panel .transport, .test-panel .transport > .grow',
 'variabilidade-cardiovascular.html':'#monitor .live-controls',
 'variabilidade-experimental.html':'.monitor > .bar'
};
const framedGroups={
 'contracao-muscular-sarcomero.html':'section.controls',
 'mecanotransducao-lei-de-wolff.html':'#menopauseSeg'
};
function rowSpans(n){
 const spans=[];
 while(n>0){
  if(n===1){spans.push(6);break;}
  // Convert a potential last row of one into two rows of two.
  const columns=n===2||n===4?2:3;
  spans.push(...Array(columns).fill(6/columns));n-=columns;
 }
 return spans;
}
if(typeof module==='object'&&module.exports){module.exports=profiles;Object.defineProperty(module.exports,'rowSpans',{value:rowSpans});return;}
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
const actionsSelectors=['.controls-top','.monitor-actions','.header-tools','.top-actions','.toolbar','.controls','.topline','.action-controls','.scenario-panel','.settings-panel','.selector','.mobile-tabnav','[data-tabnav]'];
function visible(el){
 if(!el?.getClientRects().length||el.closest('[hidden],.cortina,dialog'))return false;
 const r=el.getBoundingClientRect();return r.width>0&&r.height>0&&el.ownerDocument.defaultView.getComputedStyle(el).visibility!=='hidden';
}
function firstVisible(scope, selector){return [...scope.querySelectorAll(selector)].find(visible);}
function jump(el, dock){
 if(!el)return;
 const offset=(dock.getBoundingClientRect().height||56)+8;
 el.ownerDocument.defaultView.scrollBy(0,el.getBoundingClientRect().top-offset);
}
function command(name, action){
 const b=doc.createElement('button');b.type='button';b.className='fi-mf-action';b.textContent=name;b.addEventListener('click',action);return b;
}
function bar(){
 const el=doc.createElement('div');el.className='fi-mf-bar';el.setAttribute('role','group');el.setAttribute('aria-label','Controles de visualização');return el;
}
function dockStyle(){
 style(doc,`
 .fi-mf-bar{display:flex;align-items:center;gap:5px;box-sizing:border-box;color:#effaff;background:linear-gradient(180deg,#254756,#152e3b);border:1px solid #6f9aa999;border-radius:14px;padding:3px;box-shadow:inset 0 1px 0 #d6faff26;max-width:100%}
 .fi-mf-bar[hidden]{display:none!important}
 .fi-mf-dock{position:fixed!important;z-index:2147483000;top:max(4px,env(safe-area-inset-top));right:max(8px,env(safe-area-inset-right));max-width:calc(100% - max(8px,env(safe-area-inset-left)) - max(8px,env(safe-area-inset-right)));white-space:nowrap}
 .fi-mf-inline{width:max-content;margin:4px max(8px,env(safe-area-inset-left));}
 .fi-mf-action,.fi-mf-button{display:inline-grid!important;place-items:center;box-sizing:border-box;min-width:44px!important;min-height:44px!important;margin:0!important;padding:7px 9px!important;color:inherit;border-radius:10px;touch-action:manipulation;cursor:pointer;line-height:1!important;flex:none}
 .fi-mf-action,.fi-mf-bar .fi-mf-button,.fi-mf-introduced{background:linear-gradient(#3c6475,#1c3b4b)!important;color:#f4fcff!important;border:1px solid #9ecadb8c!important;box-shadow:inset 0 1px 0 #d6faff30,0 2px 0 #091a263f!important}
 .fi-mf-action{font:700 clamp(.73rem,3.5vw,.9rem) system-ui,sans-serif}
 .fi-mf-bar .fi-mf-exit{margin-inline-start:2px!important;background:linear-gradient(#4d7889,#254858)!important}
 .fi-mf-button svg{width:24px;height:24px;display:block;pointer-events:none}
 .fi-mf-action:focus-visible,.fi-mf-button:focus-visible{outline:2px solid #baf1ff;outline-offset:-3px}
 .fi-mf-entry-point{flex-wrap:wrap}
 @media(max-width:360px){.fi-mf-dock{gap:3px}.fi-mf-action{padding-inline:6px!important}}
 `);
}
function plantao(header, button){
 const uti=path==='fisioterapia/uti-fisiologica.html';
 if(!header||(!uti&&path!=='atleta-box.html'))return false;
 header.classList.add('fi-mf-plantao',uti?'fi-mf-uti':'fi-mf-atleta');
 button.classList.add('btn');
 header.append(button);
 style(doc,`
 html:not(.fi-mf-active) .fi-mf-plantao{display:grid;grid-template-columns:repeat(2,minmax(0,1fr)) 44px;align-items:stretch;gap:7px;min-width:0;max-width:100%;box-sizing:border-box;padding-inline:max(12px,env(safe-area-inset-left)) max(12px,env(safe-area-inset-right))}
 html:not(.fi-mf-active) .fi-mf-uti{grid-template-columns:repeat(3,minmax(0,1fr)) 44px}
 html:not(.fi-mf-active) .fi-mf-plantao :is(.marca,.caso,.relogio,.velocidades){grid-column:1/-1;min-width:0}
 html:not(.fi-mf-active) .fi-mf-plantao :is(.espaco,.progresso){display:none}
 html:not(.fi-mf-active) .fi-mf-plantao .velocidades{display:grid;grid-template-columns:minmax(49px,1.12fr) repeat(4,minmax(42px,1fr));gap:4px}
 html:not(.fi-mf-active) .fi-mf-atleta .velocidades{grid-template-columns:minmax(48px,1.1fr) repeat(5,minmax(42px,1fr))}
 html:not(.fi-mf-active) .fi-mf-plantao .btn:is([data-vel],#btnPular,#btnSom,#btnNovo,.fi-mf-button){min-width:0!important;max-width:none!important;min-height:44px!important;margin:0!important;padding:4px 2px!important;text-align:center;line-height:1.12!important;font-size:clamp(11px,3.3vw,14px)!important;box-sizing:border-box}
 html:not(.fi-mf-active) .fi-mf-plantao .btn[data-vel]{gap:0}
 html:not(.fi-mf-active) .fi-mf-plantao .fi-mf-button{width:100%;padding:4px!important}
 html:not(.fi-mf-active) .fi-mf-plantao #btnSom{gap:5px}
 html:not(.fi-mf-active) .fi-mf-plantao #btnSom .som-compacto{display:inline!important}
 html:not(.fi-mf-active) .fi-mf-plantao #btnSom .som-completo{display:none}
 html:not(.fi-mf-active) .fi-mf-plantao #btnSom::after{content:'';width:7px;height:7px;border:1px solid currentColor;border-radius:50%}
 html:not(.fi-mf-active) .fi-mf-plantao #btnSom[aria-pressed=true]::after{background:#82ffcc;color:#82ffcc}
 `);
 return true;
}
const groupedDocs=new WeakSet();
function formatGroups(d, selector){
 if(!selector||groupedDocs.has(d))return;
 const groups=d.querySelectorAll(selector);
 if(!groups.length)return;
 groupedDocs.add(d);
 style(d,`
 @media(max-width:560px){
 html:not(.fi-mf-active) body:not(.focus-mode) .fi-mf-compact:is(.fi-mf-compact,#fi-mf-priority):not([hidden]):not([data-tab]:not(.tab-active)){display:grid!important;grid-template-columns:repeat(6,minmax(0,1fr))!important;gap:6px!important;justify-items:stretch;align-items:stretch;min-width:0;max-width:100%;box-sizing:border-box}
 html:not(.fi-mf-active) body:not(.focus-mode) .fi-mf-compact:is(.fi-mf-compact,#fi-mf-priority)>[style*="--fi-span"]{grid-column:span var(--fi-span)!important;grid-row:auto!important;min-inline-size:0!important;inline-size:100%!important;max-inline-size:none!important;min-block-size:44px!important;padding-inline:5px!important;margin:0!important;box-sizing:border-box;white-space:normal!important;overflow-wrap:break-word;line-height:1.17!important;justify-content:center;text-align:center}
 html:not(.fi-mf-active) body:not(.focus-mode) .fi-mf-compact:is(.fi-mf-compact,#fi-mf-priority)>:not([style*="--fi-span"]){grid-column:1/-1!important;min-width:0;max-width:100%;box-sizing:border-box}
 html:not(.fi-mf-active) body:not(.focus-mode) .fi-mf-cv-bar{display:grid;grid-template-columns:minmax(0,1fr) auto 44px;gap:6px}
 html:not(.fi-mf-active) body:not(.focus-mode) .fi-mf-cv-bar>button{min-width:0!important;white-space:nowrap;padding-inline:6px!important;margin:0!important}
 html:not(.fi-mf-active) body:not(.focus-mode) .fi-mf-cv-bar h2{min-width:0;line-height:1.15}
 `);
 for(const group of groups){
  const arrange=()=>{
   let run=[];
   function finish(){
    if(!run.length)return;
    rowSpans(run.length).forEach((span,i)=>{const style=run[i].style;if(style.getPropertyValue('--fi-span')!==String(span))style.setProperty('--fi-span',span);});run=[];
   }
   for(const el of group.children){
    if(el.hidden||el.getAttribute('aria-hidden')==='true'||d.defaultView.getComputedStyle(el).display==='none')continue;
    if(el.matches('button, a[role=button], a.btn'))run.push(el);else finish();
   }
   finish();
  };
  arrange();group.classList.add('fi-mf-compact');
  const observe=new d.defaultView.MutationObserver(arrange);
  observe.observe(group,{childList:true,subtree:true,attributes:true,attributeFilter:['hidden','class','aria-hidden']});
  const backpack=group.querySelector('#abaMochila');
  if(backpack)observe.observe(backpack,{attributes:true,attributeFilter:['style']});
 }
}
function createDock(exit, entries){
 const dock=bar();dock.classList.add('fi-mf-dock');dock.hidden=true;
 for(const [name,action] of entries)dock.append(command(name,action));
 const closer=command('',exit);closer.className='fi-mf-button fi-mf-exit';
 closer.setAttribute('aria-label',label(true));closer.title=label(true);closer.innerHTML=svg(exitPath).replace('<svg ','<svg aria-hidden="true" ');
 dock.append(closer);doc.body.prepend(dock);return {dock,closer};
}
function enhanceExisting(){
 const btn=doc.querySelector(profile.existing);
 if(!btn)return;
 btn.classList.add('fi-mf-adapter');btn.setAttribute('data-fi-mobile-focus','existing');
 dockStyle();
 style(doc,`
 .fi-mf-adapter{position:relative;min-width:44px!important;min-height:44px!important;padding:8px!important;font-size:0!important;line-height:1!important;vertical-align:middle}
 .fi-mf-adapter::after{content:'';display:inline-block;width:24px;height:24px;background:currentColor;mask:${iconUrl(enterPath)} center/contain no-repeat;-webkit-mask:${iconUrl(enterPath)} center/contain no-repeat}
 .fi-mf-adapter:focus-visible{outline:3px solid #5c85d9;outline-offset:3px}
 body.focus-mode .fi-mf-adapter{display:none!important}
 body.focus-mode main{padding-block-start:calc(61px + env(safe-area-inset-top))!important}
 `);
 const panel=btn.closest('.test-panel,.trace-panel');
 const row=panel?.querySelector('.transport > .grow')||panel?.querySelector('.transport')||panel?.querySelector('.speed-buttons');
 if(row){
  row.classList.add('fi-mf-entry-point');
  const loop=row.querySelector(':scope > #loop');
  if(path==='eletrocardiografia.html'&&loop)loop.after(btn);else row.append(btn);
 }
 formatGroups(doc,compactGroups[path]);
 const bodyJump=el=>{if(el)doc.body.scrollTop+=el.getBoundingClientRect().top-dock.getBoundingClientRect().bottom-8;};
 const {dock,closer}=createDock(()=>btn.click(),[
  ['Traçado',()=>bodyJump(firstVisible(panel,'canvas')||panel)],
  ['Comandos',()=>bodyJump(panel)]
 ]);
 let on=false;
 const sync=()=>{
  const next=btn.getAttribute('aria-pressed')==='true', value=label(next);
  btn.setAttribute('aria-label',value);btn.title=value;dock.hidden=!next;
  if(next&&!on)root.requestAnimationFrame(()=>{bodyJump(panel);closer.focus({preventScroll:true});});
  else if(!next&&on)btn.focus({preventScroll:true});
  on=next;
 };
 sync();new root.MutationObserver(sync).observe(btn,{attributes:true,attributeFilter:['aria-pressed']});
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
 dockStyle();style(doc,focusCSS+`
 html.fi-mf-active [data-fi-entry-only]{display:none!important}
 html.fi-mf-active .fi-mf-dock{display:flex}
 html.fi-mf-active .fi-mf-inline{display:none!important}
 `);
 const holder=bar();holder.classList.add('fi-mf-inline');
 const btn=profile.button?doc.querySelector(profile.button):doc.createElement('button');
 if(!btn)return;
 const frame=profile.frame?doc.querySelector(profile.frame):null;
 function visualTarget(){
  const scope=frame?.contentDocument||doc;
  return firstVisible(scope,profile.primary||'[data-fi-no-primary]')||firstVisible(scope,'canvas, svg[role="img"], svg[id]')||firstVisible(scope,profile.inner||profile.keep);
 }
 function actionTarget(){
  const scope=frame?.contentDocument||doc;
  const controls=path==='fisioterapia/uti-fisiologica.html'?['.cel-ctrl']:actionsSelectors;
  return controls.map(selector=>firstVisible(scope,selector)).find(Boolean)||firstVisible(scope,profile.inner||profile.keep);
 }
 function navigate(get, dock){
  try{
   const el=get();
   if(frame){root.scrollTo(0,0);el?.scrollIntoView({block:'start'});}
   else jump(el,dock);
  }catch(_){root.scrollTo(0,0);}
 }
 const shortcuts=[
  ['Painel',()=>navigate(visualTarget,dock)],
  ['Comandos',()=>navigate(actionTarget,dock)]
 ];
 if(path==='fisioterapia/uti-fisiologica.html')shortcuts.push(['Tendências',()=>jump(doc.querySelector('.cel-tend'),dock)]);
 const {dock,closer}=createDock(()=>void leave(),shortcuts);
 btn.setAttribute('data-fi-entry-only','');
 if(!profile.button){
  // Choose an actual command's row, not a global floating button. Framed labs get a shared navigation bar.
  const selectors=['#btnNovo','.mobile-topbar button','.mobile-sticky button','.dim-mhead button','.top-actions button','.top-ui button','.toolbar button','.topline button','.controls button','.controls-top button','.action-controls button','.scenario-panel button','.selector button','.experiment button','main button'];
  const peer=selectors.map(x=>firstVisible(doc,x)).find(el=>el&&!el.closest('.mobile-tabnav,[data-tab]')&&!el.matches('[data-fi-entry-only], [role="tab"]'))||null;
  if(path==='endocrino/thyroid.html'){
   for(const [name,act] of shortcuts)holder.append(command(name,act));
   holder.append(btn);doc.querySelector('.profile-views')?.before(holder);
  } else if(plantao(doc.querySelector('header.topo'),btn)){
   // Keep the compact normal-mode toolbar separate from the approved focus layout.
  } else if(peer&&!frame){
   btn.classList.add('fi-mf-introduced');
   peer.parentElement.classList.add('fi-mf-entry-point');
   if(path==='variabilidade-cardiovascular.html')peer.parentElement.classList.add('fi-mf-cv-bar');
   peer.after(btn);
  } else {
   for(const [name,act] of shortcuts)holder.append(command(name,act));
   holder.append(btn);
   const spot=doc.querySelector('.mobile-topbar,.mobile-tabnav');
   if(spot&&!frame)spot.after(holder);else doc.body.prepend(holder);
  }
 }
 for(const local of doc.querySelectorAll('button[data-expand], button#expandScene')){
  if(!/^Tela cheia$/i.test(local.textContent.trim()))continue;
  const text=/graph|chart/i.test(local.dataset.expand||'')?'Ampliar gráfico':'Ampliar animação';
  local.textContent=text;local.setAttribute('aria-label',text);local.title=text;
 }
 btn.type='button';btn.classList.add('fi-mf-button');btn.setAttribute('data-fi-mobile-focus','ready');
 formatGroups(doc,compactGroups[path]);
 let active=false, sawNative=false, previousScroll=[0,0], innerDoc=null, innerStyle=null;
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
 if(frame){
  const updateFrame=()=>{inner();try{if(frame.contentDocument?.body)formatGroups(frame.contentDocument,framedGroups[path]);}catch(_){}};
  frame.addEventListener('load',updateFrame);updateFrame();
  if(framedGroups[path]){
   let attempts=0;
   const monitor=root.setInterval(()=>{
    updateFrame();
    try{if(groupedDocs.has(frame.contentDocument)||++attempts>=20)root.clearInterval(monitor);}catch(_){root.clearInterval(monitor);}
   },250);
  }
 }
 function reveal(){
  if(!active)return;
  if(frame){root.scrollTo(0,0);return;}
  const el=visualTarget();
  if(!el){root.scrollTo(0,0);return;}
  jump(el,dock);
 }
 function openInline(){
  active=true;previousScroll=[root.scrollX,root.scrollY];
  marks(doc,profile.keep+', .mobile-topbar, .mobile-tabnav, .mobile-sticky, dialog, .cortina');
  dock.classList.add('fi-mf-keep');dock.hidden=false;
  if(frame)frame.classList.add('fi-mf-screen');
  doc.documentElement.classList.add('fi-mf-active');toggleVisual(true);closer.focus({preventScroll:true});
  inner();resized(root);root.requestAnimationFrame(reveal);
 }
 function finish(){
  if(!active)return;
  active=false;clear(doc);clear(innerDoc);innerStyle?.remove();innerStyle=null;innerDoc=null;
  dock.hidden=true;toggleVisual(false);resized(root);if(frame)try{resized(frame.contentWindow);}catch(_){}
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
