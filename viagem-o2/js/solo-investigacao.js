import { compute, fmtVar, VAR_META } from './model.js';
import { REPOUSO, EXERCICIO } from './content/params-casos.js';
import { esc } from './views/metro.js';

const repouso = compute(REPOUSO);
const exercicio = compute(EXERCICIO);
const previsoes = [
  'O consumo pode aumentar mesmo que a saturação quase não mude.',
  'O consumo pouco muda se a saturação ficar parecida.',
  'O consumo precisa de uma saturação arterial mais alta para aumentar.',
];
const pistas = {
  fluxo: { label: 'Débito cardíaco', variable: 'dc', station: 5 },
  extracao: { label: 'Diferença arteriovenosa de O₂', variable: 'avdiff', station: 7 },
  saturacao: { label: 'Saturação arterial de O₂', variable: 'sao2', station: 4 },
  inspirada: { label: 'PO₂ inspirada', variable: 'pio2', station: 0 },
};
const casos = {
  hb: {
    label: 'Menos hemoglobina',
    setup: 'No mesmo exercício, a hemoglobina cai de 15 para 11 g/dL. Mantenha o débito, a PaO₂ e a saturação arterial iguais aos do exercício de referência.',
    content: 1.34 * 11 * exercicio.sao2 + 0.003 * exercicio.pao2,
    flow: exercicio.dc,
    explanation: 'A porcentagem de hemoglobina ocupada pouco diz sobre quantos gramas de hemoglobina estão disponíveis. Com menos hemoglobina, diminui o conteúdo de O₂ por dL de sangue e cai a oferta.',
  },
  fluxo: {
    label: 'Menor débito cardíaco',
    setup: 'No mesmo exercício, reduza o débito cardíaco em 25%. Mantenha a hemoglobina, a PaO₂ e a saturação arterial iguais às do exercício de referência.',
    content: exercicio.cao2,
    flow: exercicio.dc * 0.75,
    explanation: 'O conteúdo de O₂ por dL permanece igual. Com menos sangue a cada minuto, cai a oferta de O₂.',
  },
};

const comparison = key => {
  const unit = VAR_META[key].unit;
  return `${fmtVar(key, repouso[key])} → ${fmtVar(key, exercicio[key])} ${unit}`.trim();
};
const option = (action, value, label, selected = false) =>
  `<button class="opt" data-a="${action}" data-val="${value}" data-key="${action}-${value}" aria-pressed="${selected}">${label}</button>`;
const heading = text => `<h2 data-solo-heading tabindex="-1">${text}</h2>`;
const show = (title, html) => `<section class="trip-activity solo-investigation">${heading(title)}${html}</section>`;
const button = (action, text, disabled = false) =>
  `<button class="btn block" data-a="${action}" ${disabled ? 'disabled' : ''}>${text}</button>`;
const hint = (good, text) =>
  `<p data-solo-feedback tabindex="-1" role="status" class="${good ? 'pill-ok' : 'pill-bad'}">${text}</p>`;

export function renderInvestigation(s, bag) {
  if (s.stage === 'prever') {
    return show('Como o músculo recebe e usa mais O₂ no exercício?', `
      <p>Do repouso ao exercício, a saturação arterial pode ficar quase igual. O que você prevê para o consumo de O₂? Depois, percorra as nove paradas e reúna duas evidências para explicar sua previsão.</p>
      ${previsoes.map((label, i) => option('solo-prever', i, label, s.forecast === i)).join('')}
      ${s.forecast === null ? '' : hint(true, 'Previsão registrada. Na viagem, compare os dados de repouso e exercício.')}
      ${button('solo-embarcar', 'Embarcar nas nove paradas', s.forecast === null)}`);
  }
  if (s.stage === 'explicar') {
    const hasPair = s.evidence.includes('fluxo') && s.evidence.includes('extracao');
    return show('Quais dados explicam o maior consumo?', `
      <p><b>Sua previsão:</b> ${previsoes[s.forecast]}</p>
      <p>Escolha as duas comparações que entram no cálculo do consumo de O₂ pelo princípio de Fick.</p>
      <div class="solo-evidence">${Object.entries(pistas).map(([id, p]) =>
        `<div>${option('solo-evidencia', id, `${p.label}<br><span class="mono">${comparison(p.variable)}</span>${bag.some(item => item.v === p.variable) ? '<br><small>Na mochila</small>' : ''}`, s.evidence.includes(id))}
        <button class="btn sec sm" data-a="solo-rever" data-val="${p.station}">Rever ${['vias aéreas', '', '', '', 'hemoglobina', 'coração', '', 'capilar muscular'][p.station]}</button></div>`).join('')}</div>
      ${s.explained ? hint(hasPair, hasPair
        ? 'As duas medidas explicam o aumento do consumo: mais sangue circula por minuto e mais O₂ é retirado de cada dL.'
        : 'Essa dupla ainda não explica o consumo. Procure uma medida de fluxo e outra da quantidade de O₂ retirada por volume de sangue.') : ''}
      ${s.explained && hasPair
        ? '<p>Agora teste um cenário em que somente um fator da oferta muda.</p>' + Object.entries(casos).map(([id, c]) => option('solo-caso', id, c.label)).join('')
        : button('solo-conferir', 'Conferir as duas evidências', s.evidence.length !== 2)}`);
  }
  const c = casos[s.caseId];
  const change = s.transfer === 'cai';
  const table = `<table class="vals solo-results"><caption>Resultado simulado · referência → novo caso</caption><tbody>
    <tr><th scope="row">Débito cardíaco</th><td>${fmtVar('dc', exercicio.dc)} → ${fmtVar('dc', c.flow)} L/min</td></tr>
    <tr><th scope="row">Conteúdo arterial de O₂</th><td>${fmtVar('cao2', exercicio.cao2)} → ${fmtVar('cao2', c.content)} mL/dL</td></tr>
    <tr><th scope="row">Oferta de O₂</th><td>${fmtVar('do2', exercicio.do2)} → ${fmtVar('do2', c.flow * c.content * 10)} mL/min</td></tr></tbody></table>`;
  return show(s.stage === 'final' ? 'Investigação concluída' : 'Teste sua explicação em outro cenário', `
    <p>${c.setup}</p><p><b>O que ocorre com a oferta de O₂?</b></p>
    ${s.stage === 'final'
      ? hint(change, `Sua resposta: ${esc(s.transfer)}. A oferta cai. ${c.explanation}`)
        + table + '<p>Oferta (DO₂) é o O₂ entregue pelo sangue por minuto. O consumo (VO₂) depende também do O₂ retirado pelos tecidos.</p>'
        + `<p><b>Previsão inicial:</b> ${previsoes[s.forecast]}</p><p><b>Evidências confirmadas:</b> débito cardíaco e diferença arteriovenosa de O₂.</p>
           <div class="row solo-actions"><button class="btn sec grow" data-a="solo-outro">Testar ${s.caseId === 'hb' ? 'menor débito' : 'menos hemoglobina'}</button><button class="btn sec grow" data-a="solo-resumo">Rever paradas e mochila</button></div>
           ${button('solo-reiniciar', 'Iniciar nova investigação')}`
      : ['sobe', 'cai', 'fica igual'].map(x => option('solo-transferir', x, x, s.transfer === x)).join('')
        + button('solo-calcular', 'Ver o resultado da simulação', s.transfer === null)}`);
}
