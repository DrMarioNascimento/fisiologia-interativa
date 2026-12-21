/* Perfil didático compartilhado. O painel só envia ajustes depois de Aplicar. */
(() => {
 'use strict';
 const icon = (path, side=20) => '<svg aria-hidden="true" width="'+side+'" height="'+side+'" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round">'+path+'</svg>';
 const person = icon('<circle cx="10" cy="7" r="4"/><path d="M2 21v-2c0-4 4-6 8-6M11 18h3l2-5 3 8 2-4h2"/>',24);
 const tune = icon('<path d="M3 6h5m4 0h9M3 18h10m4 0h4"/><circle cx="10" cy="6" r="2.3"/><circle cx="15" cy="18" r="2.3"/>');
 const arrow = icon('<path d="m9 6 6 6-6 6"/>',16);
 const close = icon('<path d="m6 6 12 12M6 18 18 6"/>');
 const back = icon('<path d="M4 11a8 8 0 1 1 1 6M4 5v6h6"/>',17);
 const styles = `
 :host{display:block;min-width:0;max-width:1480px;margin:0 auto 12px;width:100%;grid-column:1/-1;color-scheme:dark;--fg:#f2faff;--muted:#b8d2de;--mint:#88f2d9;--line:#436579;--dark:#0b2130;--ring:#f8cf76}
 *,*::before,*::after{box-sizing:border-box}
 :host,dialog,button,select,input{font:500 14px/1.35 system-ui,-apple-system,"Segoe UI",sans-serif;text-align:left;letter-spacing:normal;text-transform:none;color:var(--fg)}
 [hidden]{display:none!important}
 h2,p,h3,fieldset{margin:0;padding:0;border:none}
 button,a,input,select{touch-action:manipulation}
 button,a{display:inline-flex;align-items:center;justify-content:center;gap:8px;padding:9px 14px;min-height:42px;border-radius:11px;border:1px solid var(--line);color:var(--fg);background:linear-gradient(#28485c,#153246);text-decoration:none;font-weight:700;cursor:pointer;transition:filter .15s,background-color .15s;box-shadow:inset 0 1px 1px #ffffff14,0 3px 5px #00121d33}
 button:hover,a:hover{filter:brightness(1.15)}
 button:active,a:active{filter:brightness(.94)}
 :focus-visible{outline:3px solid var(--ring);outline-offset:2px}
 svg{flex:none}
 .entry{width:100%;gap:12px;justify-content:flex-start;padding:8px 14px;min-height:50px;background:linear-gradient(110deg,#174859,#133749 45%,#102e43);border:1px solid #4f8795;box-shadow:inset 0 1px 1px #cbf2ff22,0 4px 9px #0316212b;border-radius:15px;line-height:1.25}
 .entry>svg,.cap>svg{color:var(--mint)}
 .info{display:flex;align-items:baseline;flex-wrap:wrap;min-width:0;gap:3px 14px}
 .info strong{font-size:14px;font-weight:750}
 #summary{font-weight:500;color:#ceedf3;font-size:13px;overflow-wrap:anywhere}
 .action{display:flex;align-items:center;flex:none;gap:5px;margin-left:auto;font-size:13px;color:var(--mint)}
 dialog{position:fixed;inset:0;width:min(754px,calc(100% - 24px));padding:0;border-radius:21px;border:1px solid #52768b;margin:auto;background:linear-gradient(145deg,#143548,#0b2434 70%);min-width:0;max-width:100%;max-height:calc(100vh - 24px);max-height:calc(100dvh - 24px);overflow:hidden;box-shadow:0 22px 86px #0009;overscroll-behavior:contain}
 dialog::backdrop{background:#02111fcc;backdrop-filter:blur(4px)}
 dialog[open]{display:flex;flex-direction:column}
 .cap{display:flex;gap:12px;align-items:center;padding:15px 22px 11px}
 #showWarnings{font-size:13px;color:#ffe4b7;background:#462f20;border-color:#ac804b;min-height:36px;padding:6px 9px;flex:none;margin-left:auto}
 #showWarnings:not([hidden])+.exit{margin-left:0}
 h2{font-size:20px;line-height:1.2;letter-spacing:-.5px}
 .exit{padding:8px;margin-left:auto;width:42px}
 .nav{display:flex;gap:4px;padding:4px;margin:0 22px 4px;background:#061d2b99;border-radius:14px}
 .nav button{flex:1;min-width:0;background:none;color:var(--muted);border-color:transparent;box-shadow:none;text-align:center}
 .nav button[aria-pressed=true]{background:#245163;color:#a5ffe3;border-color:#559987;box-shadow:inset 0 1px 1px #9fffe11a}
 .body{min-height:0;overflow:auto;overscroll-behavior:contain;padding:12px 22px 18px;scrollbar-color:#547e8e var(--dark);scrollbar-width:thin}
 .note{font-size:13px;color:var(--muted);line-height:1.5}
 .grid{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:12px;margin:12px 0}
 .wide{grid-column:1/-1}
 .field{display:flex;flex-direction:column;gap:5px;justify-content:flex-end;min-width:0}
 .label{font-size:13px;color:#dfedf3;font-weight:650}
 .control{display:flex;align-items:center;gap:5px;border:1px solid #54788a;border-radius:10px;background:#081e2c;box-shadow:inset 0 2px 5px #0003}
 .control:focus-within{border-color:var(--ring);outline:1px solid var(--ring)}
 .control input,.control select{margin:0;background:transparent;border:none;outline:none;padding:9px 10px;min-height:43px;min-width:0;width:100%;border-radius:10px;font-size:16px;font-variant-numeric:tabular-nums}
 .control select{cursor:pointer}
 .control option{background:#102d3f;color:white}
 .unit{flex:none;font-size:12px;color:#acd1df;padding-right:10px}
 .hint{display:flex;flex-wrap:wrap;align-items:center;gap:6px 20px;background:#0a2332a1;border:1px solid #305669;padding:12px;border-radius:12px;font-size:13px;color:var(--muted)}
 .hint strong{color:var(--mint);font-variant-numeric:tabular-nums}
 .actions{padding:13px 22px 17px;display:flex;justify-content:space-between;align-items:stretch;gap:10px;border-top:1px solid #35566a;background:#0a2130}
 .actions button{text-align:center}
 .primary{color:#072e2b;background:linear-gradient(#9ef5dc,#5ec9ae);border:1px solid #a3f5df;padding-inline:24px;box-shadow:0 3px 0 #277c70,0 3px 16px #57dfb618}
 .warn{display:block;padding:10px 22px;background:#532e27;color:#ffdcc2;font-size:13px}
 .field.invalid .control{border-color:#ffa986}
 @media(max-width:620px){
   .entry{gap:8px;padding:8px 11px}
   .info{flex-direction:column}
   .action span,.action svg:last-child{display:none}
   .cap{padding:10px 14px;gap:8px}
   #showWarnings{font-size:12px}
   h2{font-size:18px}
   .nav{margin:0 12px 3px}
   .nav button{font-size:13px;padding:8px 3px}
   .grid{grid-template-columns:repeat(2,minmax(0,1fr));gap:10px}
   .body{padding:9px 14px 14px}
   .label{font-size:12.5px}
   .control input,.control select{padding:9px 6px}
   .unit{font-size:11px;padding-right:6px}
   .actions{padding:11px 14px 15px}
   .actions button{font-size:13px;padding:7px 9px}
   .primary{white-space:nowrap}
   .warn{padding:8px 14px}
 }
 @media(max-height:510px){
   .cap{padding:4px 12px}.cap .exit,.actions button,.nav button{min-height:34px;padding:5px 9px}
   .nav{margin:0 12px}.actions{padding:6px 12px 9px}
 }
 @media(max-width:340px){.grid{grid-template-columns:minmax(0,1fr)}.actions svg{display:none}}
 @media(prefers-reduced-motion:reduce){*{transition:none!important}}
 @media print{:host{display:none}}
 `;
 const extra = `
 .launchGroup{display:flex;align-items:stretch;gap:7px;min-width:0}
 .launchGroup .entry{flex:1 1 0;min-width:0;width:auto}
 #showBalance{background:linear-gradient(130deg,#1b6666,#134250);border-color:#62aca9;color:#edfffb;min-width:90px}
 #summary.alertLimit{color:#ffe0a2}
 .actions button,.section button,.nav button,.cap button,#showWarnings,.control input,.control select{min-height:44px;min-width:44px}
 .exit{width:44px;flex:none}
 .results{padding-bottom:22px}
 .brief p{padding:9px 12px;border-radius:9px;background:#102332;margin-top:9px}
 .brief p strong,#resultGrid td:last-child{color:var(--mint);font-weight:740}
 .brief p span,#resultGrid th span{display:block;color:#b9d1dc;font-size:12px;font-weight:450}
 .brief p span{margin-top:4px}
 .prompt{padding:12px 14px;border:1px solid #436579;background:#133544;border-radius:12px;margin:12px 0;line-height:1.45}
 .prompt strong{display:block;color:#9ff6de;margin-bottom:5px}
 #resultGrid{border-collapse:collapse;width:100%;font-size:14px;font-variant-numeric:tabular-nums;table-layout:fixed}
 #resultGrid td,#resultGrid th{padding:6px 9px;text-align:right;border-bottom:1px solid #28495b;overflow-wrap:anywhere}
 #resultGrid thead th{background:#204458;color:#fff}
 #resultGrid th:first-child{text-align:left;width:46%;font-weight:610}
 #resultGrid tbody tr:nth-child(even){background:#102c3c}
 @media(max-width:620px){
   #showBalance{min-width:77px;padding:6px;font-size:12.5px}
   .entry .action{display:none}
   .entry .info{align-items:flex-start}
   #resultGrid td,#resultGrid th{padding:6px 4px;font-size:13px}
   .cap>svg{display:none}
   .cap h2{font-size:16px}
   .nav button{padding-inline:2px}
   #summary{font-size:12px}
 }
 @media(max-height:510px){
   .nav button,.cap .exit,.actions button{min-height:44px}
   .nav,.cap,.actions{padding-block:1px}
   .body{padding-block:6px}
 }
 .section{display:flex;gap:10px;align-items:center;justify-content:space-between;flex-wrap:wrap;margin-bottom:9px}
 .section button{min-height:44px;font-size:12.5px;padding:7px 10px}
 .field.auto .label::after{content:'auto';margin-left:5px;color:var(--mint);font-size:11px;font-weight:650}
 input::placeholder{color:#a6c2d1;opacity:1}
 .advice{margin-top:10px;font-size:13px;line-height:1.45;color:#ffe1ac}
 .hint{margin-top:12px}
 .hint strong{font-size:15px;white-space:nowrap}
 .hint .title{font-weight:650;width:100%;font-size:13px;color:var(--fg)}
 .light{color:var(--mint)}
 #exercise .field.wide{grid-column:span 2}
 .help{font-size:12px;color:#bddae7;min-height:17px}
 @media(max-width:620px){.section{gap:6px}.hint{gap:4px 14px}.hint strong{font-size:14px}.body .note{font-size:12.5px}}
 @media(max-width:340px){#exercise .field.wide{grid-column:1/-1}}
 `;
 // O componente ocupa espaço na página e não intercepta os controles da simulação.
 function mount(){
   const api = window.EFPerfil;
   if(!api || document.querySelector('ef-perfil-ui'))return;
   const host=document.createElement('ef-perfil-ui');
   const root=host.attachShadow({mode:'open'});
   root.innerHTML='<style>'+styles+extra+'</style>'+
     '<div class="launchGroup"><a id="open" role="button" href="#perfil-fisiologico" aria-haspopup="dialog" aria-expanded="false" class="entry">'+person+
     '<span class="info"><strong>Perfil fisiológico</strong><span id="summary" aria-live="polite"></span></span>'+
     '<span class="action">'+tune+'<span>Configurar</span>'+arrow+'</span></a><button type="button" hidden id="showBalance" aria-haspopup="dialog">Comparar</button></div>';
   const header=document.querySelector('h1');
   const anchor=header?.closest('.topbar,.hero') || (header?.nextElementSibling?.matches('p.subtitle')?header.nextElementSibling:header);
   if(anchor)anchor.after(host);else document.body.prepend(host);
   const $=id=>root.getElementById(id);
   const launch=$('open');
   const fmt=(n,d=0)=>Number.isFinite(n)?Number(n.toFixed(d)).toLocaleString('pt-BR',{maximumFractionDigits:d}):'—';
   const fieldInfo={
     sex:['Sexo de referência',{ref:'Padrão do caderno',F:'Feminino',M:'Masculino'}],
     age:['Idade','anos'],mass:['Massa corporal','kg'],height:['Estatura','cm'],
     training:['Nível de treino',{base:'Sem treino',active:'Ativo',trained:'Treinado'}],
     sport:['Modalidade',{mixed:'Mista',endurance:'Endurance',strength:'Força'}],
     fat:['Gordura corporal','%'],hb:['Hemoglobina','g/dL'],blood:['Volume sanguíneo','L'],
     hrRest:['FC de repouso','bpm'],hrMax:['FC máxima','bpm'],vo2kg:['VO₂máx relativo','mL/kg/min'],
     svMax:['VS máximo','mL'],temp:['Temperatura','°C'],altitude:['Altitude','m'],hydration:['Perda hídrica','% da massa'],
     scenario:['Condição simulada',api.labels],
     mode:['O que manter constante',{relative:'Fração da reserva de VO₂',absolute:'Alvo de O₂ (mL/min)',external:'Potência no cicloergômetro (W)'}],
     watts:['Potência externa','W'],load:['Carga','% de 1RM'],reps:['Repetições','rep.'],seconds:['Tempo por repetição','s'],
     muscle:['Musculatura ativa','%'],interval:['Pausa entre séries','s'],
     contraction:['Contração',{dynamic:'Dinâmica',static:'Estática'}],
     valsalva:['Respiração',{false:'Livre',true:'Valsalva breve'}]
   };
   const basic=['sex','age','mass','height','training','sport'];
   const advanced=['fat','hb','blood','hrRest','hrMax','vo2kg','svMax','temp','altitude','hydration'];
   const effort=['contraction','load','reps','seconds','muscle','interval','valsalva'];
   const all=[...basic,...advanced,'scenario','mode','watts',...effort];
   const aerobic=['light','moderate','vigorous'];
   const optional=advanced.filter(k=>api.defaults()[k]===null);
   function field(k){
     const [name,opt]=fieldInfo[k];
     const list=typeof opt==='object';
     const isWide=['mode','scenario'].includes(k);
     const input=list?
       '<select id="'+k+'">'+Object.entries(opt).map(([v,title])=>'<option value="'+v+'">'+title+'</option>').join('')+'</select>':
       '<input id="'+k+'" type="text" inputmode="'+(api.limits[k][2]<1?'decimal':'numeric')+'" maxlength="7" spellcheck="false" aria-describedby="rangeHelp" autocomplete="off"><span id="unit-'+k+'" class="unit">'+opt+'</span>';
     return '<label class="field'+(isWide?' wide':'')+'" id="f-'+k+'"><span id="l-'+k+'" class="label">'+name+'</span><span class="control">'+input+'</span></label>';
   }
   const balance=$('showBalance');
   const title=p=>api.conditionLabel(p,p.scenario);
   const limited=m=>m.demand>m.vo2+.01;
   const reserve=(s,v)=>100*(v-s.vo2rest)/(s.vo2max-s.vo2rest);
   const percent=(s,v)=>fmt(reserve(s,v),1)+'%';
   const who=p=>[fieldInfo.sex[1][p.sex],p.age+' anos',p.mass+' kg',fieldInfo.training[1][p.training],
     p.training==='base'?'':fieldInfo.sport[1][p.sport],title(p)].filter(Boolean).join(' · ');
   function modeLine(m){
     if(m.resistance){
       const r=m.protocol;
       return (r.contraction==='static'?'Estática · '+r.load+'% CVM':'Dinâmica · '+r.load+'% de 1RM')+
         ' · '+r.reps+' × '+r.seconds+' s'+(r.valsalva?' · Valsalva breve':' · Respiração livre');
     }
     if(m.key==='rest')return 'Repouso';
     return 'Reserva de VO₂ usada · '+percent(m,m.vo2)+(limited(m)?' (alvo de '+percent(m,m.demand)+')':'');
   }
   const supports=[
     ['hemodinamica','A pressão média depende do fluxo e da resistência. Compare a PAM com a pressão atrial direita e divida essa diferença pelo débito.','Se o fluxo dobrar e a resistência cair à metade, o que acontece com o gradiente de pressão?'],
     ['retorno-venoso','Em equilíbrio, o retorno venoso médio iguala o débito cardíaco. É o gradiente entre a pressão sistêmica média de enchimento e o átrio direito que impulsiona o retorno.','Se a pressão atrial direita subir sem mudança na pressão de enchimento nem na resistência, o que ocorre com o retorno?'],
     ['loop-cardiaco','O volume ejetado a cada batimento é a diferença entre os volumes diastólico e sistólico finais. O débito depende também da frequência.','Se o enchimento cair, quanto a frequência precisa subir para manter o débito?'],
     ['ventilacao','A ventilação alveolar desconta o espaço morto. A PaCO₂ depende da relação entre produção de CO₂ e ventilação alveolar.','Mantendo a produção de CO₂ e o espaço morto por ciclo, por que respirar rápido e superficialmente pode mudar a PaCO₂ com a mesma ventilação por minuto?'],
     ['curva-dissociacao','A SaO₂ descreve a ocupação dos sítios disponíveis. Já o conteúdo arterial também depende da concentração de hemoglobina e do O₂ dissolvido.','Com SaO₂ semelhante, reduzir a hemoglobina preserva a oferta de O₂? Compare o conteúdo arterial.'],
     ['cardiopulmonar','A oferta depende do débito e do conteúdo de oxigênio no sangue arterial. O consumo resulta do fluxo e da diferença de conteúdo entre sangue arterial e venoso misto.','Ao passar do moderado para o intenso, o consumo aumentaria na mesma proporção se o débito ficasse fixo?'],
     ['fick-integrado','No princípio de Fick, multiplique o débito (L/min) pela diferença de conteúdo (mL/dL) e por 10 dL/L para obter o VO₂ em mL/min.','Com o mesmo consumo, se o débito diminuir, qual diferença arteriovenosa será necessária? A oferta permite esse ajuste?'],
     ['consumo-o2','O fluxo e a extração sustentam o consumo. Dividir o consumo absoluto pela massa corporal permite comparar o custo por quilograma.','Se duas pessoas atingirem 1.500 mL/min, qual terá o maior consumo por quilograma? E qual usará mais da própria reserva?']
   ];
   const [,reason,question]=supports.find(([slug])=>location.pathname.includes(slug))||supports[5];
   const metrics=[
     ['Demanda de O₂','demand','mL/min',0],['VO₂ atingido','vo2','mL/min',0],['VO₂máx do perfil','vo2max','mL/min',0],
     ['VO₂ relativo','relativeO2','mL/kg/min',1],['FC','hr','bpm',0],['Volume sistólico','sv','mL/bat.',1],['Débito cardíaco','q','L/min',2],
     ['Pressão arterial','bp','mmHg',0],['PAM estimada','pam','mmHg',1],['P. atrial direita','rap','mmHg',1],['Resistência periférica','rpt','mmHg·min/L',2],
     ['Hemoglobina','hb','g/dL',1],['SaO₂','saO2','%',1],['SvO₂','svO2','%',1],['Conteúdo arterial','caO2','mL/dL',2],['Diferença a–v de O₂','dav','mL/dL',2],
     ['Oferta de O₂','delivery','mL/min',0],['Extração de O₂','ex','%',1],['Ventilação por minuto','ve','L/min',1],['Ventilação alveolar','va','L/min',1],['PaCO₂','paCO2','mmHg',1]
   ];
   function values(p){
     const m=api.state(null,p);
     return {...m,relativeO2:m.vo2/m.mass,bp:fmt(m.pas)+'/'+fmt(m.pad),delivery:10*m.q*m.caO2,ex:100*m.dav/m.caO2,rpt:(m.pam-m.rap)/m.q};
   }
   let last=api.raw(),previous=null;
   function update(profile){
     const p=profile||api.raw();
     const changed=JSON.stringify(last)!==JSON.stringify(p);
     if(!p.custom)previous=null;
     else if(changed)previous=last.custom?last:null;
     last={...p};
     balance.hidden=!p.custom;
     const m=api.state(null,p);
     $('summary').textContent=p.custom?who(p)+(limited(m)?' · VO₂ limitado a '+fmt(m.vo2)+' mL/min':''):'Caderno · 70 kg · Atleta de 72 kg';
     balance.textContent=previous?'Comparar':'Ver balanço';
     $('summary').classList.toggle('alertLimit',p.custom&&limited(m));
   }
   function openBalance(){
     const m=values(last),prev=previous&&values(previous);
     const page=document.createElement('dialog');
     page.id='resultSheet';
     page.setAttribute('aria-labelledby','resultTitle');
     page.innerHTML='<div class="cap">'+person+'<h2 id="resultTitle">Balanço dos perfis</h2><button id="backToSim" class="exit" aria-label="Voltar ao simulador" autofocus>'+close+'</button></div>'+
       '<div class="body results"><p class="note">Condições aplicadas pelo painel nesta aba. Ajustes feitos nos controles locais ficam fora deste balanço.</p>'+
       '<div class="brief" id="profiles"></div><p id="flags" class="advice"></p>'+
       '<div class="prompt"><strong>Antes de comparar</strong><p id="question"></p></div>'+
       '<table id="resultGrid"><thead><tr><th scope="col">Medida</th><th id="was" scope="col">Anterior</th><th scope="col">Atual</th></tr></thead><tbody></tbody></table>'+
       '<div class="prompt"><strong>Como explicar a resposta?</strong><p id="explanation"></p></div>'+
       '<p class="note">Experimente alterar apenas uma variável e aplicar o perfil de novo. A comparação guarda a última troca nesta página até recarregar ou restaurar o perfil do caderno.</p></div>';
     root.appendChild(page);
     function add(whoLabel,p,s){
       const a=document.createElement('p'),b=document.createElement('strong');
       b.textContent=whoLabel+' · ';a.append(b,p.custom?who(p):'Caderno · Repouso · 70 kg');
       const small=document.createElement('span');
       small.textContent=modeLine(s)+' · '+s.height+' cm · '+s.altitude+' m de altitude · perda hídrica de '+fmt(s.hydration,1)+'%';
       a.append(small);$('profiles').append(a);
     }
     if(prev)add('Anterior',previous,prev);
     add('Atual',last,m);
     const advice=[...(prev?.warnings?.length?['Anterior · '+prev.warnings.join(' ')]:[]),...(m.warnings.length?['Atual · '+m.warnings.join(' ')]:[])];
     $('flags').textContent=advice.join(' ');$('flags').hidden=!advice.length;
     $('question').textContent=question;
     $('was').hidden=!prev;
     const tb=$('resultGrid').tBodies[0];
     for(const [name,k,u,d] of metrics){
       const row=tb.insertRow(),cell=document.createElement('th'),unit=document.createElement('span');
       cell.scope='row';cell.textContent=name;unit.textContent=u;cell.append(unit);row.append(cell);
       for(const s of [prev,m])if(s)row.insertCell().textContent=typeof s[k]==='string'?s[k]:fmt(s[k],d);
     }
     let note=reason;
     if(m.resistance)note+=' A pressão é um pico de curta duração. O VO₂ representa a componente aeróbia da série e a ventilação corresponde aos ciclos fora da pausa.';
     else if(m.mode==='absolute'&&aerobic.includes(m.key))note+=' Um mesmo alvo em mL/min pode exigir frações diferentes da reserva de VO₂.';
     if(limited(m))note+=' A demanda foi maior que o consumo atingido. Confira o aviso antes de interpretar os valores.';
     if(prev&&prev.hb!==m.hb)note+=' O modelo permite isolar a alteração da Hb e não prevê as compensações circulatórias individuais.';
     $('explanation').textContent=note;
     $('backToSim').onclick=()=>page.close();
     page.addEventListener('close',()=>{page.remove();balance.focus({preventScroll:true})},{once:true});
     page.addEventListener('keydown',event=>event.stopPropagation());
     page.showModal();
   }
   balance.onclick=openBalance;
   update();
   let dialog=null;
   api.subscribe(p=>{
     if($('resultSheet')?.open)$('resultSheet').close();
     update(p);
     if(dialog?.open){
       $('syncNote').hidden=false;
       $('syncNote').textContent='O perfil compartilhado mudou. Feche e reabra para vê-lo ou aplique seus ajustes para substituir a seleção.';
     }
   });
   launch.addEventListener('keydown',e=>{if(e.key===' '){e.preventDefault();launch.click();}});
   launch.addEventListener('click',e=>{
     e.preventDefault();
     if(dialog)return;
     dialog=document.createElement('dialog');
     dialog.setAttribute('aria-labelledby','profileHeading');
     dialog.innerHTML=`
     <div class="cap">${person}<h2 id="profileHeading">Perfil fisiológico</h2><button type="button" id="showWarnings" aria-controls="warnings" hidden></button><button type="button" id="close" class="exit" aria-label="Fechar sem aplicar" autofocus>${close}</button></div>
     <div class="nav" role="group" aria-label="Seções do perfil">
       <button id="tab-basic" aria-controls="basic">Básico</button>
       <button id="tab-advanced" aria-controls="advanced">Avançado</button>
       <button id="tab-exercise" aria-controls="exercise">Exercício</button>
     </div>
     <div class="body" id="content">
       <div id="basic">
         <div class="section"><button id="example">Usar exemplo de atleta · 72 kg</button><button id="baseline">Partir do adulto de 70 kg</button></div>
         <p class="note">Use dados fictícios. O perfil fica salvo neste navegador e vale para os simuladores compatíveis. As estimativas servem para estudo, sem finalidade de diagnóstico ou prescrição.</p>
         <div class="grid">${basic.map(field).join('')}</div>
         <p class="note">Escolha <strong class="light">Feminino</strong> ou <strong class="light">Masculino</strong> para individualizar pressão, fluxo e ventilação. O padrão mantém as referências do caderno.</p>
       </div>
       <div id="advanced" hidden>
         <div class="section"><p class="note">Edite as estimativas ou apague um valor para voltar ao automático.</p><button id="auto">Voltar às estimativas</button></div>
         <div class="grid">${advanced.map(field).join('')}</div>
         <p class="note">A perda hídrica representa a fração da massa corporal perdida em água. A temperatura automática acompanha o esforço.</p>
       </div>
       <div id="exercise" hidden>
         <div class="grid">${['scenario','mode','watts',...effort].map(field).join('')}</div>
         <p id="effortNote" class="note"></p>
       </div>
       <p id="rangeHelp" class="help"></p>
       <div id="preview" class="hint" role="status" aria-live="polite"></div>
       <p class="advice" id="warnings" tabindex="-1" hidden></p>
       <p class="advice" id="syncNote" hidden></p>
     </div>
     <div class="warn" id="error" role="alert" hidden></div>
     <div class="actions"><button id="restore">${back}Restaurar perfil do caderno</button><button id="save" class="primary">Aplicar perfil</button></div>`;
     root.appendChild(dialog);
     launch.setAttribute('aria-expanded','true');
     $('showWarnings').onclick=()=>{$('warnings').focus();$('warnings').scrollIntoView({block:'nearest'});};
     const sections=['basic','advanced','exercise'];
     function go(key){
       for(const id of sections){
         $(id).hidden=id!==key;
         $('tab-'+id).setAttribute('aria-pressed',String(id===key));
       }
       $('content').scrollTop=0;
       $('rangeHelp').textContent='';
     }
     sections.forEach(k=>$('tab-'+k).onclick=()=>go(k));
     const exact=new Map();
     function showValues(p){
       exact.clear();
       for(const k of all){
         const v=p[k];
         const str=typeof v==='number'?String(Number(v.toFixed(2))).replace('.',','):String(v);
         $(k).value=v==null?'':str;
         // Os dois valores derivados do atleta são apresentados arredondados, mas salvos sem arredondamento.
         if(typeof v==='number')exact.set(k,{str,value:v});
       }
       preview();
     }
     function visibility(){
       const key=$('scenario').value;
       const cycle=$('mode').value==='external' && aerobic.includes(key);
       for(const opt of $('scenario').options){
         opt.hidden=cycle&&(opt.value==='light'||opt.value==='vigorous');
         if(aerobic.includes(opt.value))opt.textContent=cycle?'Cicloergômetro':api.conditionLabel({mode:$('mode').value},opt.value);
       }
       if(cycle)$('scenario').value='moderate';
       $('f-mode').hidden=!aerobic.includes(key);
       $('f-watts').hidden=!cycle;
       for(const id of effort)$('f-'+id).hidden=key!=='resCustom';
       const iso=$('contraction').value==='static';
       $('l-load').textContent=iso?'Força':'Carga';
       $('unit-load').textContent=iso?'% da CVM':'% de 1RM';
       $('l-seconds').textContent=iso?'Tempo de contração':'Tempo por repetição';
       let note='';
       if(key==='resCustom'){
         note=iso?'A força é expressa em percentual da contração voluntária máxima (CVM).':'A carga é expressa em percentual de uma repetição máxima (1RM).';
         note+=' A musculatura ativa é uma estimativa relativa. 80% representa um grande grupo muscular. A manobra de Valsalva, se selecionada, dura até 3 segundos no modelo.';
       }else if(/^res[A-Z]/.test(key)){
         const proto=window.EFResistido?.protocol?.(api.defaults(),key);
         note=proto?'Contração dinâmica a '+proto.load+'% de 1RM, '+proto.reps+' repetições de '+proto.seconds+' s, pausa de '+proto.interval+' s e musculatura ativa de '+proto.muscle+'%. Respiração livre. ':'';
         note+='Escolha o resistido personalizado para editar a série.';
       }else if(key==='marathon'||key==='athlete'){
         note=key==='marathon'?'A simulação de maratona usa 80% do VO₂máx do perfil em edição.':'Este teste máximo usa a capacidade do perfil em edição.';
         note+=' Para usar o exemplo de 72 kg, selecione o atleta em Básico e volte a escolher a condição.';
       }else if(aerobic.includes(key)){
         note=cycle?'A potência no cicloergômetro é a mesma ao comparar perfis. A massa e o treino aeróbio influenciam o custo estimado de O₂.':
          $('mode').value==='absolute'?'A demanda é fixa. A intensidade depende da reserva de VO₂. Compare o alvo e o consumo atingido.':
          'A fração da reserva de VO₂ é a mesma ao comparar perfis. A reserva é a diferença entre o consumo máximo e o de repouso.';
       }else note='Escolha uma intensidade aeróbia para comparar condições de esforço ou um exercício resistido para explorar uma série.';
       $('effortNote').textContent=note;
     }
     function range(k){
       const [min,max,step]=api.limits[k];
       return $('l-'+k).textContent+' de '+fmt(min,2)+' a '+fmt(max,2)+' '+$('unit-'+k).textContent+', em passos de '+fmt(step,2)+'.';
     }
     let invalid='';
     function read(){
       const d={...api.defaults(),custom:true};
       invalid='';
       for(const k of all){
         const el=$(k),group=$('f-'+k);
         group.classList.remove('invalid');
         el.removeAttribute('aria-invalid');
         if(group.hidden)continue;
         let v=el.value.trim();
         if(el.tagName==='SELECT'){d[k]=k==='valsalva'?v==='true':v;continue;}
         if(!v && optional.includes(k)){d[k]=null;continue;}
         const preset=exact.get(k);
         if(preset && v===preset.str){d[k]=preset.value;continue;}
         const n=Number(v.replace(',','.'));
         const [min,max,step]=api.limits[k];
         const steps=(n-min)/step;
         if(!/^\d+(?:[,.]\d+)?$/.test(v)||!Number.isFinite(n)||n<min||n>max||Math.abs(steps-Math.round(steps))>1e-6){
           el.setAttribute('aria-invalid','true');group.classList.add('invalid');
           if(!invalid)invalid=k;
         }else d[k]=n;
       }
       return d;
     }
     function preview(){
       visibility();
       const p=read();
       const error=$('error');
       const summary=$('preview');
       const warn=$('warnings');
       error.hidden=true;
       warn.hidden=true;
       $('showWarnings').hidden=true;
       if(invalid){
         summary.hidden=true;
         return null;
       }
       const person=api.resolve(p),m=api.state(null,p);
       for(const k of optional){
         const auto=p[k]===null;
         $('f-'+k).classList.toggle('auto',auto);
         $(k).placeholder=fmt(k==='temp'?m.temp:person[k],['fat','hb','blood','vo2kg','temp'].includes(k)?1:0);
       }
       const detail=title(p);
       const head=document.createElement('span');
       head.className='title';
       head.textContent='Prévia · '+detail+(m.key==='rest'?'':' · '+modeLine(m));
       const items=[['FC',m.hr,0,'bpm'],['DC',m.q,1,'L/min'],['VO₂',m.vo2/1000,2,'L/min'],['PA',fmt(m.pas)+'/'+fmt(m.pad),0,'mmHg'],['SaO₂',m.saO2,1,'%']];
       if(limited(m)||p.mode!=='relative'){
         items.push(['Demanda',m.demand,0,'mL/min'],['Atingido',m.vo2,0,'mL/min']);
       }
       const lines=items.map(([name,value,digits,unit])=>{
         const line=document.createElement('span'),strong=document.createElement('strong');
         strong.textContent=typeof value==='string'?value:fmt(value,digits);
         line.append(name+' ',strong,' '+unit);
         return line;
       });
       summary.replaceChildren(head,...lines);
       summary.hidden=false;
       if(m.warnings?.length){
         warn.textContent=m.warnings.join(' ');
         warn.hidden=false;
         $('showWarnings').textContent=m.warnings.length===1?'Ver aviso':'Ver '+m.warnings.length+' avisos';
         $('showWarnings').hidden=false;
       }
       return p;
     }
     function validate(){
       if(!invalid)return;
       $('error').textContent=range(invalid);
       $('error').hidden=false;
     }
     function commit(p){
       const saved=api.save(p);
       if(saved===false)$('summary').textContent+=' · Apenas nesta aba';
       dialog.close();
     }
     $('save').onclick=()=>{
       const p=preview();
       if(!p){
         const section=sections.find(id=>$(id).contains($(invalid)));
         go(section);
         $(invalid).focus();
         validate();
         return;
       }
       commit(p);
     };
     $('restore').onclick=()=>commit(api.defaults());
     $('example').onclick=()=>showValues(api.athlete());
     $('baseline').onclick=()=>showValues(api.defaults());
     $('auto').onclick=()=>{for(const id of optional)$(id).value='';preview();};
     $('close').onclick=()=>dialog.close();
     dialog.addEventListener('input',preview);
     dialog.addEventListener('change',()=>{preview();validate();});
     dialog.addEventListener('focusin',e=>{
       $('rangeHelp').textContent=e.target.tagName==='INPUT'?range(e.target.id):'';
     });
     dialog.addEventListener('keydown',e=>{
       e.stopPropagation();
       if(e.key==='Enter'&&e.target.tagName==='INPUT'){
         e.preventDefault();$('save').click();
       }
     });
     dialog.addEventListener('close',()=>{
       dialog.remove();dialog=null;
       launch.setAttribute('aria-expanded','false');
       launch.focus({preventScroll:true});
     },{once:true});
     go('basic');
     showValues(api.raw());
     dialog.showModal();
   });
 }
 if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',mount,{once:true});
 else mount();
})();
