const procedures = {
  lobectomia: ['Lobectomia pulmonar', ['toracotomia', 'vats', 'rats']],
  segmentectomia: ['Segmentectomia pulmonar', ['toracotomia', 'vats', 'rats']],
  valvar: ['Reparo ou troca valvar', ['esternotomia', 'toracotomia', 'rats']],
  coronaria: ['Revascularização do miocárdio', ['esternotomia', 'toracotomia', 'rats']],
  costal: ['Retirada de cartilagem costal para rinoplastia', ['doador']],
  outra: ['Outro procedimento', ['esternotomia', 'toracotomia', 'vats', 'rats', 'doador', 'outra']]
};
const accesses = {
  esternotomia: ['Esternotomia mediana', ''],
  toracotomia: ['Toracotomia intercostal', 'Espaço intercostal'],
  vats: ['Videotoracoscopia (VATS)', 'Espaços intercostais dos acessos'],
  rats: ['Cirurgia assistida por robô', 'Espaços intercostais dos acessos'],
  doador: ['Incisão no sítio doador costal', 'Costela doadora'],
  outra: ['Outra via de acesso', 'Local do acesso']
};
const referencias = {
  pulmonar: 'https://www.nnuh.nhs.uk/publication/download/post-operative-physiotherapy-advice-after-thoracic-surgery-v3/',
  preparoPulmonar: 'https://hospital.nhsgoldenjubilee.co.uk/application/files/1117/7857/7861/Prehabilitation_-_prepare_for_your_lung_surgery_v5.pdf#page=3',
  cardiaca: 'https://www.providencehealthcare.org/sites/default/files/2025-04/Heart%20Surgery%20Manual.pdf#page=20',
  preparo: 'https://www.guysandstthomas.nhs.uk/health-information/physiotherapy-heart-surgery'
};
const etapasToracicas = {toracicaPre:'Pré-operatório', toracicaPos:'Pós-operatório'};
const situacoesToracicas = Object.entries(etapasToracicas).map(([id,etapa])=>[id,etapa+' torácico']);
const fontesPorSituacao = {
  toracicaPre:[
    ['NHS Golden Jubilee · Preparação para cirurgia pulmonar',referencias.preparoPulmonar],
    ['Guy’s and St Thomas’ NHS · Fisioterapia e cirurgia cardíaca',referencias.preparo]
  ],
  toracicaPos:[
    ['Norfolk and Norwich University Hospitals · Fisioterapia após cirurgia torácica',referencias.pulmonar],
    ['Providence Health Care · Manual de cirurgia cardíaca',referencias.cardiaca]
  ],
  condicao:[
    ['Asma · GINA: papel complementar dos exercícios respiratórios','https://ginasthma.org/wp-content/uploads/2026/05/GINA-2026-Strategy-Report-WMS.pdf#page=70'],
    ['Fibrose cística · Cystic Fibrosis Foundation: cuidado individualizado','https://www.cff.org/medical-professionals/cf-airway-clearance-therapies-clinical-care-guidelines']
  ]
};
const pulmonar = ['lobectomia','segmentectomia'], cardiaca = ['valvar','coronaria'];
const modelos = [
  {id:'pulmonar-pre', title:'Familiarização com pausa de 3 s', objective:'treino', stage:'Pré-operatório', procedures:pulmonar, cases:['toracotomia','vats','rats'], times:[4,3,6,0], reps:3},
  {id:'pulmonar-pos', title:'Expansão com pausa de 3 s', objective:'expansao', stage:'Pós-operatório', procedures:pulmonar, cases:['toracotomia','vats','rats'], times:[4,3,6,0], reps:3},
  {id:'cardiaca-pos', title:'Expansão com pausa de 2 s', objective:'expansao', stage:'Pós-operatório', procedures:cardiaca, cases:['esternotomia','toracotomia','rats'], times:[4,2,6,0], reps:5},
  {id:'cardiaca-pre', title:'Familiarização com pausa de 2 s', objective:'treino', stage:'Pré-operatório', procedures:cardiaca, cases:['esternotomia','toracotomia','rats'], times:[4,2,6,0], reps:3},
  {id:'tosse', title:'Tosse e expiração forçada', objective:'secrecoes', stage:'Pré ou pós-operatório', procedures:[...pulmonar,...cardiaca], consultation:true}
];
const nomeTempo = value => value.toLocaleString('pt-BR',{minimumFractionDigits:1});
const validPlan = p => p && Array.isArray(p.times) && p.times.length===4 &&
  p.times.every((n,i)=>Number.isInteger(n*2)&&n>=[2,0,2,0][i]&&n<=[8,8,10,5][i]) &&
  Number.isInteger(p.reps)&&p.reps>=1&&p.reps<=200 && Number.isInteger(p.sets)&&p.sets>=1&&p.sets<=20 &&
  Number.isInteger(p.rest*2)&&p.rest>=0&&p.rest<=600;

const respiratoryCases=[['asma','Asma'],['fibrose','Fibrose cística'],['outra','Outra condição respiratória']];
const surgeryGoals=[['treino','Familiarização'],['expansao','Expansão pulmonar'],['secrecoes','Manejo de secreções']];
const clinicalGoals=[['controle','Controle respiratório'],['relaxamento','Relaxamento'],['secrecoes','Manejo de secreções']];
const trainingGoals=[['controle','Controle respiratório'],['relaxamento','Relaxamento'],['treino','Familiarização com o ritmo']];
const scheduled=[['programada','Sessão programada'],['aguda','Crise ou piora aguda']];
const otherProcedures=[['abdominal','Cirurgia abdominal'],['ortopedica','Cirurgia ortopédica'],['outra','Outro procedimento']];
const contexts={
  condicao:{label:'Condição respiratória',choiceLabel:'Condição respiratória',choices:respiratoryCases,contextLabel:'Situação clínica',contexts:scheduled,goals:clinicalGoals},
  pre:{label:'Pré-operatório não torácico',choices:otherProcedures,contextLabel:'Etapa do atendimento',contexts:[['orientacao','Orientação pré-operatória'],['pratica','Prática supervisionada']],goals:trainingGoals},
  pos:{label:'Pós-operatório não torácico',choices:otherProcedures,contextLabel:'Etapa do atendimento',contexts:[['hospital','Internação'],['seguimento','Acompanhamento após a alta']],goals:trainingGoals},
  treino:{label:'Relaxamento ou treino respiratório',choiceLabel:'Tipo de sessão',choices:[['individual','Sessão individual'],['grupo','Sessão em grupo']],contextLabel:'Forma de prática',contexts:[['supervisionada','Supervisionada'],['orientada','Já orientada pelo profissional']],goals:trainingGoals}
};

export function montarReferencias(host){
  const situacao=host.querySelector('#torRefSituation'), painel=host.querySelector('#torRefList');
  const opcoes=[...situacoesToracicas,['condicao','Condição respiratória']];
  situacao.replaceChildren(new Option('Selecione',''),...opcoes.map(([id,label])=>new Option(label,id)));
  situacao.addEventListener('change',()=>{
    painel.replaceChildren();
    const fontes=fontesPorSituacao[situacao.value];
    if(!fontes)return;
    const lista=document.createElement('ul');
    for(const [titulo,url] of fontes){
      const item=document.createElement('li'), link=document.createElement('a');
      link.textContent=titulo;link.href=url;link.target='_blank';link.rel='noopener noreferrer';
      item.append(link);lista.append(item);
    }
    painel.append(lista);
    if(etapasToracicas[situacao.value]){
      const nota=document.createElement('p');
      nota.textContent='Nos modelos torácicos, a pausa e o número de ciclos se baseiam nas fontes. Os tempos de inspiração e expiração são ajustáveis.';
      painel.append(nota);
    }
  });
  host.hidden=false;
}

const menuMarkup=id=>`
  <select id="${id}" hidden></select>
  <details id="${id}Menu" class="tor-choice" name="tor-step-options">
    <summary id="${id}Toggle" aria-labelledby="${id}Title ${id}Value"><span id="${id}Value"></span></summary>
    <ul class="tor-choice-list" id="${id}Choices" aria-labelledby="${id}Title"></ul>
  </details>`;

function criarMenuEtapa($,id,menus){
  const select=$(id), menu=$(id+'Menu'), toggle=$(id+'Toggle'), current=$(id+'Value'), list=$(id+'Choices');
  let placeholder='', buttons=[];
  const close=()=>{menu.open=false;};
  menu.addEventListener('toggle',()=>{
    if(!menu.open)return;
    if(select.disabled){close();return;}
    for(const other of menus.values())if(other.menu!==menu)other.close();
  });
  toggle.addEventListener('click',event=>{if(select.disabled)event.preventDefault();});
  menu.addEventListener('keydown',event=>{
    if(event.key!=='Escape'||!menu.open)return;
    event.preventDefault();
    close();
    toggle.focus();
  });
  function setOptions(empty,data){
    placeholder=empty;
    const emptyIsChoice=empty!=='Selecione';
    buttons=[...data,['',emptyIsChoice?empty:'Limpar seleção']].map(([value,label])=>{
      const li=document.createElement('li'), button=document.createElement('button');
      button.type='button';
      button.textContent=label;
      button.addEventListener('click',()=>{
        if(select.disabled)return;
        if(select.value!==value){
          select.value=value;
          select.dispatchEvent(new Event('change'));
        }
        close();
        toggle.focus();
      });
      li.append(button);
      return {value,label,li,button,emptyIsChoice};
    });
    list.replaceChildren(...buttons.map(({li})=>li));
    close();
    sync();
  }
  function sync(){
    const disabled=Boolean(select.disabled);
    toggle.setAttribute('aria-disabled',String(disabled));
    toggle.setAttribute('tabindex',disabled?'-1':'0');
    if(disabled)close();
    current.textContent=select.value?buttons.find(row=>row.value===select.value)?.label||placeholder:placeholder;
    for(const {value,li,button,emptyIsChoice} of buttons){
      if(value||emptyIsChoice)button.setAttribute('aria-pressed',String(value===select.value));
      else li.hidden=!select.value;
    }
  }
  return {menu,close,setOptions,sync};
}

const markupProtocolos = `
    <style>
      #toracicoProtocolos { display:grid; gap:12px; margin-bottom:14px; }
      #toracicoProtocolos[hidden], #toracicoProtocolos [hidden] { display:none!important; }
      #toracicoProtocolos :is(h3,p) { margin:0; overflow-wrap:anywhere; }
      #toracicoProtocolos .tor-grid { display:grid; grid-template-columns:minmax(0,1fr); gap:8px; }
      #toracicoProtocolos .tor-grid { align-items:start; }
      #toracicoProtocolos .tor-step-label { display:block; font-weight:650; line-height:1.5; }
      @media(min-width:640px){ #toracicoProtocolos .tor-grid { grid-template-columns:repeat(2,minmax(0,1fr)); } }
      #toracicoProtocolos .tor-box { min-width:0; padding:10px; border:1px solid #57778a; border-radius:10px; background:#112838; color:#eef8ff; }
      #toracicoProtocolos .tor-box :is(label,summary) { display:block; font-weight:650; line-height:1.5; }
      #toracicoProtocolos summary { cursor:pointer; min-height:44px; padding:8px 0; }
      #toracicoProtocolos :is(select,input,button) { font:inherit; color:inherit; border:1px solid #67899f; padding:8px; border-radius:8px; min-height:44px; width:100%; background:#091a28; }
      #toracicoProtocolos :is(select,input):disabled { opacity:.62; }
      #toracicoProtocolos :is(select,input,button,summary):focus-visible { outline:2px solid #a9f0e4; outline-offset:2px; }
      #toracicoProtocolos .tor-num { color:#b6ffec; padding-right:5px; }
      #toracicoProtocolos .tor-list { display:grid; gap:8px; }
      #toracicoProtocolos .tor-list article { display:grid; gap:7px; }
      #toracicoProtocolos .tor-list button { background:#1f4d57; text-align:left; font-weight:700; }
      #toracicoProtocolos .tor-secondary { color:#d0e2ec; font-size:.875rem; }
      #toracicoProtocolos #torSurgicalContext { margin:10px 0 6px; line-height:1.45; }
      #toracicoProtocolos .tor-tools { display:grid; gap:6px; margin-top:6px; }
      #toracicoProtocolos .tor-choice { margin:6px 0 0; min-width:0; }
      #toracicoProtocolos .tor-choice summary { display:flex; justify-content:space-between; align-items:center; gap:8px; min-height:48px; padding:9px 12px; font-weight:600; background:#153840; border:1px solid #69a9ab; border-radius:13px; list-style:none; }
      #toracicoProtocolos .tor-choice summary[aria-disabled="true"] { opacity:.62; cursor:default; }
      #toracicoProtocolos .tor-choice[open] summary { background:#194b51; border-color:#85d8c9; }
      #toracicoProtocolos .tor-choice summary::-webkit-details-marker { display:none; }
      #toracicoProtocolos .tor-choice summary::after { content:''; width:7px; height:7px; border:solid currentColor; border-width:0 2px 2px 0; transform:rotate(45deg); flex:none; margin:0 3px 4px 0; }
      #toracicoProtocolos .tor-choice[open] summary::after { transform:rotate(225deg); margin:4px 3px 0 0; }
      #toracicoProtocolos .tor-choice-list { margin:6px 0 0; padding:0; list-style:none; overflow:hidden; border:1px solid #5e9da0; border-radius:14px; background:#102e37; box-shadow:0 8px 20px #0004; }
      #toracicoProtocolos .tor-choice-list li+li { border-top:1px solid #365c63; }
      #toracicoProtocolos .tor-choice-list button { display:flex; gap:6px; align-items:center; justify-content:space-between; border:0; border-radius:0; min-height:48px; padding:9px 12px; text-align:left; background:transparent; }
      #toracicoProtocolos .tor-choice-list button[aria-pressed="true"] { color:#dbfff6; background:#24605f; }
      #toracicoProtocolos .tor-choice-list button[aria-pressed="true"]::after { content:''; width:6px; height:10px; border:solid currentColor; border-width:0 2px 2px 0; transform:rotate(45deg); flex:none; margin-right:3px; }
      #toracicoProtocolos .tor-choice-list button:focus-visible { outline-offset:-3px; }
      #toracicoProtocolos .tor-choice :is(summary,button) { hyphens:none; word-break:normal; overflow-wrap:normal; }
      @media(max-width:480px){ #toracicoProtocolos .tor-box { padding-inline:8px; } }
      #toracicoProtocolos [role=status]:empty { display:none; }
    </style>
    <h3>Planejar atendimento respiratório</h3>
    <div class="tor-grid">
      <div class="tor-box">
        <div class="tor-step-label" id="torSituationTitle"><span class="tor-num">1.</span> Situação do atendimento</div>
        ${menuMarkup('torSituation')}
      </div>
      <div class="tor-box" id="torProcedureBox" hidden>
        <div class="tor-step-label" id="torProcedureTitle"><span class="tor-num">2.</span> <span id="torProcedureLabel">Procedimento</span></div>
        ${menuMarkup('torProcedure')}
      </div>
      <div class="tor-box" id="torSurgicalBox" hidden>
        <div class="tor-step-label" id="torAccessTitle"><span class="tor-num">3.</span> Via de acesso</div>
        ${menuMarkup('torAccess')}
        <p class="tor-secondary" id="torSurgicalContext" hidden></p>
        <details id="torDetails">
          <summary>Detalhes do acesso</summary>
          <p class="tor-secondary" id="torHint">Selecione a via para ver os campos pertinentes.</p>
          <div id="torSideField" hidden>
            <div class="tor-step-label" id="torSideTitle">Lado</div>
            ${menuMarkup('torSide')}
          </div>
          <label id="torSiteField" hidden><span id="torSiteName"></span>
            <input id="torSite" maxlength="36" placeholder="Não informado">
          </label>
        </details>
      </div>
      <div class="tor-box" id="torContextBox" hidden>
        <div class="tor-step-label" id="torContextTitle"><span class="tor-num">3.</span> <span id="torContextLabel">Contexto</span></div>
        ${menuMarkup('torContext')}
      </div>
      <div class="tor-box" id="torObjectiveBox" hidden>
        <div class="tor-step-label" id="torObjectiveTitle"><span class="tor-num">4.</span> Objetivo</div>
        ${menuMarkup('torObjective')}
      </div>
    </div>
    <div id="torModels" class="tor-list"></div>
    <p id="torStatus" role="status"></p>
    <details id="torAdjustments" class="tor-box" hidden>
      <summary>Ajustar séries e guardar modelo</summary>
      <div class="tor-tools">
        <label>Ciclos por série<input id="torReps" type="number" min="1" max="200" step="1" required></label>
        <label>Séries<input id="torSets" type="number" min="1" max="20" step="1" required></label>
        <label>Descanso entre séries (s)<input id="torRest" type="number" min="0" max="600" step="0.5" required></label>
        <button type="button" id="torUpdate">Aplicar séries e descanso</button>
        <button type="button" id="torSave">Guardar modelo neste aparelho</button>
      </div>
    </details>
    <h3>Protocolos gerais</h3>
  `;

export function montarProtocolos(host,{apply,state,changeContext}){
  host.innerHTML=markupProtocolos;
  const {measureRespiratoryCycle,formatRate}=window.respiratoryRhythm;
  const $ = id=>host.querySelector('#'+id);
  const situation=$('torSituation'), procedure=$('torProcedure'), access=$('torAccess'), objective=$('torObjective');
  const context=$('torContext');
  const status=$('torStatus'), list=$('torModels'), adjustments=$('torAdjustments');
  const menus=new Map();
  const setOptions=(el,label,data,menuId)=>{
    el.replaceChildren(new Option(label,''),...data.map(([value,title])=>new Option(title,value)));
    menus.get(menuId)?.setOptions(label,data);
  };
  for(const id of ['torSituation','torProcedure','torAccess','torSide','torContext','torObjective']){
    menus.set(id,criarMenuEtapa($,id,menus));
  }
  function syncMenus(){for(const menu of menus.values())menu.sync();}
  const stage=()=>etapasToracicas[situation.value];
  const thoracic=()=>Boolean(stage());
  const acute=()=>!thoracic()&&context.value==='aguda';
  const ready=()=>Boolean(procedure.value&&(thoracic()||context.value&&!acute()&&objective.value));
  const key=()=>thoracic()
    ? `guiaToracico.integrado.v2.${situation.value}.${procedure.value}.${access.value}`
    : `guiaRespiratorio.profissional.v1.${situation.value}.${procedure.value}.${context.value}.${objective.value}`;
  setOptions(situation,'Selecione',[...situacoesToracicas,...Object.entries(contexts).map(([id,info])=>[id,info.label])],'torSituation');
  setOptions(access,'Todas as vias',[],'torAccess');
  setOptions($('torSide'),'Não informado',[['Direito','Direito'],['Esquerdo','Esquerdo'],['Bilateral','Bilateral']],'torSide');
  $('torSide').addEventListener('change',()=>menus.get('torSide').sync());

  function readLocal(){
    try{
      const raw=JSON.parse(localStorage.getItem(key()));
      if(validPlan(raw))return raw;
      if(!thoracic())return null;
      const anterior=JSON.parse(localStorage.getItem(`guiaToracico.integrado.v1.${procedure.value}.${access.value}`));
      if(validPlan(anterior)&&(!anterior.stage||anterior.stage===stage()))return {...anterior,legacy:!anterior.stage};
      for(const id of ['livre','continua','sustentada']){
        const previous=JSON.parse(localStorage.getItem(`guiaToracico.modelo.v1.${procedure.value}.${access.value}.${id}`));
        if(!previous)continue;
        const plan={...previous,times:['inspiracao','pausaCheia','expiracao','pausaVazia'].map(k=>previous[k])};
        if(validPlan(plan)&&(!plan.stage||plan.stage===stage()))return {...plan,legacy:!plan.stage};
      }
    }catch{}
    return null;
  }
  function addModel(model){
    const article=document.createElement('article');
    article.className='tor-box';
    const title=document.createElement(model.consultation?'strong':'button');
    title.textContent=model.consultation?model.title:'Carregar: '+model.title;
    article.append(title);
    const detail=document.createElement('p');
    detail.className='tor-secondary';
    detail.textContent=model.consultation
      ? 'Consulta profissional. A execução da técnica é orientada presencialmente.'
      : `${model.stage||'Modelo local'} · ${model.times.map(nomeTempo).join(' / ')} s · ${formatRate(measureRespiratoryCycle(model.times).fr)} irpm · ${model.reps} ciclos por série`;
    article.append(detail);
    if(!model.consultation){
      title.type='button';
      title.addEventListener('click',()=>loadModel(model));
    }
    list.append(article);
  }
  function loadModel(model){
    const plan={...model,name:model.title,sets:model.sets??1,rest:model.rest??0};
    if(!apply(plan)){
      status.textContent='Encerre ou reinicie a sessão atual antes de trocar o protocolo.';
      return;
    }
    $('torReps').value=plan.reps;
    $('torSets').value=plan.sets;
    $('torRest').value=plan.rest;
    adjustments.hidden=false;
    status.textContent=plan.name+' carregado. Use Iniciar no biofeedback ou ajuste os tempos em Configuração da Respiração.';
  }
  function render(){
    list.replaceChildren();
    if(!procedure.value)return;
    if(!thoracic()){
      if(acute()){
        const alert=document.createElement('p');
        alert.textContent='Este guia não é indicado para crise ou piora aguda. Siga o plano assistencial e a avaliação da equipe.';
        list.append(alert);
        return;
      }
      if(!ready())return;
      const info=document.createElement('p');
      info.className='tor-secondary';
      info.textContent='O profissional define os tempos. Esta seleção não prescreve um exercício nem substitui o plano de cuidado.';
      list.append(info);
    } else {
      const available=modelos.filter(model=>model.procedures.includes(procedure.value)&&
        (!access.value||!model.cases||model.cases.includes(access.value))&&(!objective.value||model.objective===objective.value)&&
        (model.consultation||model.stage===stage()));
      for(const model of available)addModel(model);
    }
    const local=readLocal();
    if(local&&(!objective.value||objective.value===local.objective))addModel({...local,title:local.legacy?'Modelo guardado (sem etapa definida)':'Modelo guardado'});
    if(thoracic()&&!list.children.length){
      const message=document.createElement('p');
      message.className='tor-secondary';
      message.textContent='Não há um modelo pronto para esta combinação. Para definir o ritmo manualmente, use a seção Configuração da Respiração mais abaixo.';
      list.append(message);
    }
  }
  function updateDetails(){
    const label=accesses[access.value]?.[1];
    $('torSideField').hidden=$('torSiteField').hidden=!label;
    $('torSiteName').textContent=label||'';
    $('torHint').hidden=Boolean(label);
    $('torHint').textContent=access.value?'O local pode ficar em branco para esta via.':'Selecione a via para ver os campos pertinentes.';
    $('torSide').value=$('torSite').value='';
    menus.get('torSide').close();
  }
  function changed(){
    changeContext?.({acute:acute()});
    adjustments.hidden=true;
    status.textContent='';
    syncMenus();
    render();
  }
  function updateProcedure(){
    const selected=Boolean(procedure.value), surgical=thoracic();
    $('torSurgicalBox').hidden=!selected||!surgical;
    const preparacao=$('torSurgicalContext');
    preparacao.hidden=!selected||stage()!=='Pré-operatório';
    preparacao.textContent=preparacao.hidden?'':'Preparação para os exercícios respiratórios do pós-operatório.';
    $('torContextBox').hidden=!selected||surgical;
    $('torObjectiveBox').hidden=!selected;
    context.value='';context.disabled=!selected||surgical;
    objective.value='';objective.disabled=!selected||!surgical;
    const paths=surgical?procedures[procedure.value]?.[1]||[]:[];
    setOptions(access,'Todas as vias',paths.map(id=>[id,accesses[id][0]]),'torAccess');
    access.disabled=!selected||!surgical;
    $('torDetails').open=false;
    updateDetails();
    changed();
  }
  function updateSituation(){
    const selected=situation.value, info=contexts[selected], surgical=thoracic();
    $('torProcedureBox').hidden=!selected;
    $('torProcedureLabel').textContent=info?.choiceLabel||'Procedimento';
    const choices=surgical?Object.entries(procedures).map(([id,[name]])=>[id,name]):info?.choices||[];
    setOptions(procedure,'Selecione',choices,'torProcedure');
    $('torContextLabel').textContent=info?.contextLabel||'Contexto';
    setOptions(context,'Selecione',info?.contexts||[],'torContext');
    setOptions(objective,surgical?'Todos os objetivos':'Selecione',surgical?surgeryGoals:info?.goals||[],'torObjective');
    updateProcedure();
  }
  situation.addEventListener('change',updateSituation);
  procedure.addEventListener('change',updateProcedure);
  access.addEventListener('change',()=>{updateDetails();changed();});
  objective.addEventListener('change',changed);
  context.addEventListener('change',()=>{
    objective.value='';
    objective.disabled=!context.value||context.value==='aguda';
    changed();
  });

  function adjust(save){
    const current=state();
    if(!ready()||current.busy){
      status.textContent='Conclua as escolhas do atendimento e encerre a sessão atual antes de ajustar.';
      return;
    }
    const fields=['torReps','torSets','torRest'].map($);
    if(!fields.every(field=>field.reportValidity()))return;
    const [reps,sets,rest]=fields.map(field=>field.valueAsNumber);
    const plan={name:(thoracic()?current.plan?.name:null)||'Ritmo personalizado',objective:objective.value||current.plan?.objective||'',times:current.times,reps,sets,rest:sets>1?rest:0};
    if(!validPlan(plan)||!apply(plan)){
      status.textContent='Confira os tempos e as repetições da sessão.';
      return;
    }
    if(!save){
      status.textContent='Séries e descanso atualizados no biofeedback.';
      return;
    }
    try{
      localStorage.setItem(key(),JSON.stringify(plan));
      status.textContent='Modelo guardado neste aparelho.';
      render();
    }catch{
      status.textContent='O navegador não permitiu guardar o modelo. A configuração está disponível nesta sessão.';
    }
  }
  $('torUpdate').addEventListener('click',()=>adjust(false));
  $('torSave').addEventListener('click',()=>adjust(true));
}
