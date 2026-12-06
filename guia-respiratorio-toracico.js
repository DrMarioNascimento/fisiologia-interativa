(() => {
  'use strict';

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
  const models = [
    {id:'livre', objective:'treino', title:'Familiarização com o guia', stage:'Pré ou pós-operatório', description:'Estrutura livre de quatro fases para demonstrar o ritmo escolhido pelo fisioterapeuta.'},
    {id:'continua', objective:'expansao', title:'Inspiração contínua sem sustentação', stage:'Pré ou pós-operatório', description:'Organiza inspiração e expiração contínuas. O campo após inspirar começa em 0 s.', pause:'0'},
    {id:'sustentada', objective:'expansao', title:'Inspiração com sustentação', stage:'Pré ou pós-operatório', description:'Inclui uma pausa inspiratória definida pelo fisioterapeuta, seguida de expiração.', hold:true},
    {id:'tosse', objective:'secrecoes', title:'Orientação para tosse e expiração forçada', stage:'Pré ou pós-operatório', description:'Ficha de consulta para ensino e avaliação presencial da técnica pela equipe.', access:['esternotomia','toracotomia','vats','rats','outra']},
    {id:'doador', objective:'treino', title:'Revisão do sítio doador costal', stage:'Pré ou pós-operatório', description:'Ficha de consulta para registrar a localização do sítio doador e revisar a tolerância antes de preparar um exercício.', access:['doador']}
  ];
  const consultation = new Set(['tosse','doador']);
  const $ = id => document.getElementById(id);
  const procedure = $('procedure'), access = $('access'), objective = $('objective');
  const form = $('session'), dialog = $('setup');
  const timing = ['inspiracao','pausaCheia','expiracao','pausaVazia'];
  const parameters = [...timing,'reps','sets','rest'];
  let selectedModel;
  const savedModelButtons = new Map();

  function setOptions(select, label, entries) {
    select.replaceChildren(new Option(label,''));
    for (const [value, title] of entries) select.add(new Option(title,value));
  }
  setOptions(procedure,'Selecione um procedimento',Object.entries(procedures).map(([id,[title]])=>[id,title]));

  function updateDetails() {
    const siteLabel = accesses[access.value]?.[1] || '';
    $('sideField').hidden = !siteLabel;
    $('siteField').hidden = !siteLabel;
    $('siteLabel').textContent = siteLabel;
    $('detailsHint').hidden = Boolean(siteLabel);
    $('detailsHint').textContent = access.value ? 'Esta via não exige um detalhe anatômico adicional.' : 'Escolha uma via de acesso para ver os campos pertinentes.';
    $('side').value = '';
    $('site').value = '';
  }
  procedure.addEventListener('change',()=>{
    const available = procedures[procedure.value]?.[1] || [];
    setOptions(access,'Todas as vias',available.map(id=>[id,accesses[id][0]]));
    access.disabled = !available.length;
    $('accessDetails').open = false;
    updateDetails();
    render();
  });
  access.addEventListener('change',()=>{ updateDetails(); render(); });
  objective.addEventListener('change',render);

  function templateKey(model) {
    return 'guiaToracico.modelo.v1.' + [procedure.value,access.value,model.id].join('.');
  }
  function readSaved(model) {
    try { return JSON.parse(localStorage.getItem(templateKey(model))); }
    catch { return null; }
  }
  function render() {
    const ways = access.value ? [access.value] : procedures[procedure.value]?.[1] || [];
    const available = !procedure.value ? [] : models.filter(model=>
      (!objective.value || objective.value===model.objective) &&
      (!model.access || ways.some(way=>model.access.includes(way)))
    );
    $('quantity').textContent = !procedure.value ? 'Selecione o procedimento para abrir os modelos.' : available.length ? available.length + (available.length===1 ? ' modelo' : ' modelos') : 'Nenhum modelo para estes filtros.';
    savedModelButtons.clear();
    $('models').replaceChildren(...available.map(model=>{
      const article = document.createElement('article');
      article.className = 'model';
      const heading = document.createElement('h3'), stage = document.createElement('small'), description = document.createElement('p');
      heading.textContent = model.title;
      stage.textContent = model.stage;
      description.textContent = model.description;
      article.append(heading,stage,description);
      if (!consultation.has(model.id)) {
        const button = document.createElement('button');
        button.type = 'button';
        button.textContent = readSaved(model) ? 'Abrir modelo salvo' : 'Usar este modelo';
        button.addEventListener('click',()=>openModel(model,button));
        savedModelButtons.set(model.id,button);
        article.append(button);
      }
      return article;
    }));
  }
  function updateRest() {
    const multiple = form.elements.sets.valueAsNumber > 1;
    $('restField').hidden = !multiple;
    form.elements.rest.required = multiple;
    form.elements.rest.disabled = !multiple;
  }
  function openModel(model, opener) {
    selectedModel = model;
    form.reset();
    $('status').textContent = '';
    const context = [procedures[procedure.value][0], accesses[access.value]?.[0], $('side').value, $('site').value.trim()].filter(Boolean);
    $('setupTitle').textContent = model.title;
    $('setupContext').textContent = context.join(' · ');
    form.elements.pausaCheia.min = model.hold ? '0.5' : '0';
    form.elements.pausaCheia.max = model.pause==='0' ? '0' : '8';
    form.elements.pausaCheia.value = model.pause ?? '';
    form.elements.sets.value = '1';
    const saved = readSaved(model);
    if (saved) {
      for (const key of parameters) form.elements[key].value = saved[key] ?? '';
      $('stage').value = saved.stage;
    }
    updateRest();
    dialog.addEventListener('close',()=>{ if (opener.isConnected) opener.focus(); },{once:true});
    dialog.showModal();
  }
  function values() {
    return Object.fromEntries([...parameters.map(key=>[key,form.elements[key].disabled ? 0 : form.elements[key].valueAsNumber]),['stage',$('stage').value]]);
  }
  form.elements.sets.addEventListener('input',updateRest);
  $('closeSetup').addEventListener('click',()=>dialog.close());
  $('saveModel').addEventListener('click',()=>{
    if (!form.reportValidity()) return;
    try {
      localStorage.setItem(templateKey(selectedModel),JSON.stringify(values()));
      $('status').textContent = 'Modelo guardado neste aparelho, sem dados do paciente.';
      const opener = savedModelButtons.get(selectedModel.id);
      if (opener) opener.textContent = 'Abrir modelo salvo';
    } catch {
      $('status').textContent = 'O navegador não permitiu guardar o modelo.';
    }
  });
  form.addEventListener('submit',event=>{
    event.preventDefault();
    const plan = values();
    const url = new URL('biofeedback-respiratorio-smartphone.html',location.href);
    url.searchParams.set('percurso','fisioterapia');
    url.hash = new URLSearchParams({
      guiaToracico:'1', times:timing.map(key=>plan[key]).join(','),
      reps:plan.reps, sets:plan.sets, rest:plan.rest
    });
    window.open(url.href,'_blank','noopener');
  });
})();
