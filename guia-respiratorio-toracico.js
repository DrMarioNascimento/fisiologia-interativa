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
const pulmonar = ['lobectomia','segmentectomia'], cardiaca = ['valvar','coronaria'];
const modelos = [
  {id:'pulmonar-pre', title:'Familiarização com pausa de 3 s', objective:'treino', stage:'Pré-operatório', procedures:pulmonar, cases:['toracotomia','vats','rats'], source:'preparoPulmonar', times:[4,3,6,0], reps:3},
  {id:'pulmonar-pos', title:'Expansão com pausa de 3 s', objective:'expansao', stage:'Pós-operatório', procedures:pulmonar, cases:['toracotomia','vats','rats'], source:'pulmonar', times:[4,3,6,0], reps:3},
  {id:'cardiaca-pos', title:'Expansão com pausa de 2 s', objective:'expansao', stage:'Pós-operatório', procedures:cardiaca, cases:['esternotomia','toracotomia','rats'], source:'cardiaca', times:[4,2,6,0], reps:5},
  {id:'cardiaca-pre', title:'Familiarização com pausa de 2 s', objective:'treino', stage:'Pré-operatório', procedures:cardiaca, cases:['esternotomia','toracotomia','rats'], source:'preparo', times:[4,2,6,0], reps:3},
  {id:'tosse', title:'Tosse e expiração forçada', objective:'secrecoes', stage:'Pré ou pós-operatório', procedures:[...pulmonar,...cardiaca], consultation:true}
];
const nomeTempo = value => value.toLocaleString('pt-BR',{minimumFractionDigits:1});
const validPlan = p => p && Array.isArray(p.times) && p.times.length===4 &&
  p.times.every((n,i)=>Number.isInteger(n*2)&&n>=[2,0,2,0][i]&&n<=[8,8,10,5][i]) &&
  Number.isInteger(p.reps)&&p.reps>=1&&p.reps<=200 && Number.isInteger(p.sets)&&p.sets>=1&&p.sets<=20 &&
  Number.isInteger(p.rest*2)&&p.rest>=0&&p.rest<=600;

export function montarProtocolos(host,{apply,state}){
  host.innerHTML = `
    <style>
      #toracicoProtocolos { display:grid; gap:12px; margin-bottom:14px; }
      #toracicoProtocolos[hidden], #toracicoProtocolos [hidden] { display:none!important; }
      #toracicoProtocolos :is(h3,p) { margin:0; overflow-wrap:anywhere; }
      #toracicoProtocolos a { color:var(--accent-light); }
      #toracicoProtocolos .tor-grid { display:grid; grid-template-columns:minmax(0,1fr); gap:8px; }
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
      #toracicoProtocolos .tor-tools { display:grid; gap:6px; margin-top:6px; }
      #toracicoProtocolos [role=status]:empty { display:none; }
    </style>
    <h3>Protocolos de cirurgia torácica</h3>
    <div class="tor-grid">
      <label class="tor-box"><span class="tor-num">1.</span> Procedimento
        <select id="torProcedure"></select>
      </label>
      <label class="tor-box"><span class="tor-num">2.</span> Via de acesso
        <select id="torAccess" disabled></select>
      </label>
      <details class="tor-box" id="torDetails">
        <summary><span class="tor-num">3.</span> Detalhes do acesso</summary>
        <p class="tor-secondary" id="torHint">Selecione a via para ver os campos pertinentes.</p>
        <label id="torSideField" hidden>Lado
          <select id="torSide"><option value="">Não informado</option><option>Direito</option><option>Esquerdo</option><option>Bilateral</option></select>
        </label>
        <label id="torSiteField" hidden><span id="torSiteName"></span>
          <input id="torSite" maxlength="36" placeholder="Não informado">
        </label>
      </details>
      <label class="tor-box"><span class="tor-num">4.</span> Objetivo
        <select id="torObjective"><option value="">Todos os objetivos</option><option value="treino">Familiarização</option><option value="expansao">Expansão pulmonar</option><option value="secrecoes">Manejo de secreções</option></select>
      </label>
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
  const {measureRespiratoryCycle,formatRate}=window.respiratoryRhythm;
  const $ = id=>host.querySelector('#'+id);
  const procedure=$('torProcedure'), access=$('torAccess'), objective=$('torObjective');
  const status=$('torStatus'), list=$('torModels'), adjustments=$('torAdjustments');
  const setOptions=(el,label,data)=>el.replaceChildren(new Option(label,''),...data.map(([value,title])=>new Option(title,value)));
  const key=()=>`guiaToracico.integrado.v1.${procedure.value}.${access.value}`;
  setOptions(procedure,'Selecione',Object.entries(procedures));
  setOptions(access,'Todas as vias',[]);

  function readLocal(){
    try{
      const raw=JSON.parse(localStorage.getItem(key()));
      if(validPlan(raw))return raw;
      for(const id of ['livre','continua','sustentada']){
        const previous=JSON.parse(localStorage.getItem(`guiaToracico.modelo.v1.${procedure.value}.${access.value}.${id}`));
        if(!previous)continue;
        const plan={...previous,times:['inspiracao','pausaCheia','expiracao','pausaVazia'].map(k=>previous[k])};
        if(validPlan(plan))return plan;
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
    if(model.source){
      const source=document.createElement('a');
      source.href=referencias[model.source];
      source.target='_blank';
      source.rel='noopener noreferrer';
      source.textContent='Referência clínica';
      const caption=document.createElement('p');
      caption.className='tor-secondary';
      caption.append('O guia reproduz o trecho de respiração ritmada. A pausa e os ciclos seguem a referência. Os tempos de entrada e saída do ar são ajustáveis. ',source);
      article.append(caption);
    }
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
    const available=modelos.filter(model=>model.procedures.includes(procedure.value)&&
      (!access.value||!model.cases||model.cases.includes(access.value))&&(!objective.value||model.objective===objective.value));
    for(const model of available)addModel(model);
    const local=readLocal();
    if(local&&(!objective.value||objective.value===local.objective))addModel({...local,title:'Modelo guardado'});
    if(!list.children.length){
      const message=document.createElement('p');
      message.className='tor-secondary';
      message.textContent='Os modelos disponíveis não cobrem esta combinação. Você pode definir o ritmo na Configuração da Respiração e guardá-lo para este procedimento.';
      list.append(message);
    }
    if(!local){
      const save=document.createElement('button');
      save.type='button';
      save.textContent='Guardar a configuração atual como modelo';
      save.addEventListener('click',()=>{
        if(state().busy){
          status.textContent='Encerre a sessão atual antes de guardar o modelo.';
          return;
        }
        const plan=state().plan;
        $('torReps').value=plan?.reps??'';
        $('torSets').value=plan?.sets??1;
        $('torRest').value=plan?.rest??0;
        adjustments.hidden=false;
        adjustments.open=true;
        $('torReps').focus();
      });
      list.append(save);
    }
  }
  function updateDetails(){
    const label=accesses[access.value]?.[1];
    $('torSideField').hidden=$('torSiteField').hidden=!label;
    $('torSiteName').textContent=label||'';
    $('torHint').hidden=Boolean(label);
    $('torHint').textContent=access.value?'O local pode ficar em branco para esta via.':'Selecione a via para ver os campos pertinentes.';
    $('torSide').value=$('torSite').value='';
  }
  procedure.addEventListener('change',()=>{
    setOptions(access,'Todas as vias',(procedures[procedure.value]?.[1]||[]).map(id=>[id,accesses[id][0]]));
    access.disabled=!procedure.value;
    $('torDetails').open=false;
    updateDetails();
    render();
  });
  access.addEventListener('change',()=>{updateDetails();render();});
  objective.addEventListener('change',render);

  function adjust(save){
    const current=state();
    if(!procedure.value||current.busy){
      status.textContent='Selecione um procedimento e encerre a sessão atual antes de fazer o ajuste.';
      return;
    }
    const fields=['torReps','torSets','torRest'].map($);
    if(!fields.every(field=>field.reportValidity()))return;
    const [reps,sets,rest]=fields.map(field=>field.valueAsNumber);
    const plan={name:current.plan?.name||'Ritmo personalizado',objective:objective.value||current.plan?.objective||'',times:current.times,reps,sets,rest:sets>1?rest:0};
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
