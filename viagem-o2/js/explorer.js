import { estadoInicial, reduzir, CORES_GRUPO } from './engine.js?v=desfecho-20261111';
import { renderAluno, acaoAluno, novoLocal } from './views/aluno.js?v=solo-20261211';
import { montar } from './ui.js?v=desfecho-20261111';
import { renderInvestigation } from './solo-investigacao.js?v=solo-20261211';
import { PARADAS } from './content/viagem.js';
import { VAR_META } from './model.js';
import { linkDaViagem } from './navegacao.js';

const id = 'explorador';
const storageKey = 'viagem-o2-solo-v1';
const freshJourney = () => ({
  ...reduzir(estadoInicial('B1'), { t: 'entrar', id, nome: 'Explorador' }),
  fase: 'viagem',
});
const freshInvestigation = () => ({
  stage: 'prever', forecast: null, evidence: [], explained: false, caseId: 'hb', transfer: null, back: null,
});

let st = freshJourney();
let loc = novoLocal();
let investigation = freshInvestigation();
const root = document.getElementById('explorer');
const colors = document.getElementById('cabinColor');
colors.innerHTML = CORES_GRUPO.map((c, i) => `<option value="${i}">${c.nome}</option>`).join('');
const stages = ['prever', 'viagem', 'explicar', 'transferir', 'final'];
const directions = ['sobe', 'cai', 'fica igual'];
const options = ['fluxo', 'extracao', 'saturacao', 'inspirada'];
const trip = () => st.resp[id].viagem;
const allAnswered = () => PARADAS.every(p => trip().r[p.id] != null);

function restore() {
  try {
    const state = JSON.parse(sessionStorage.getItem(storageKey));
    if (!state || !stages.includes(state.step?.stage)) return;
    const { step, trip: saved } = state;
    const forecast = [0, 1, 2].includes(step.forecast) ? step.forecast : null;
    if (step.stage !== 'prever' && forecast === null) return;
    if (!Array.isArray(step.evidence) || !Array.isArray(saved?.mochila)) return;
    const evidence = [...new Set(step.evidence.filter(x => options.includes(x)))].slice(0, 2);
    const transfer = directions.includes(step.transfer) ? step.transfer : null;
    const responses = Object.fromEntries(PARADAS.flatMap(p => {
      const value = saved.r?.[p.id];
      return [0, 1, 2].includes(value) ? [[p.id, value]] : [];
    }));
    const mochila = saved.mochila.filter(x => typeof x?.v === 'string' && Object.hasOwn(VAR_META, x.v) && typeof x.valor === 'string').slice(0, 3);
    st.resp[id].viagem = { r: responses, mochila };
    Object.assign(investigation, { forecast, evidence, transfer,
      stage: ['explicar', 'transferir', 'final'].includes(step.stage) && !allAnswered() ? 'viagem' : step.stage,
      explained: Boolean(step.explained), caseId: step.caseId === 'fluxo' ? 'fluxo' : 'hb',
      back: ['explicar', 'final'].includes(step.back) ? step.back : null });
    if (investigation.stage === 'final' && transfer === null) investigation.stage = 'transferir';
    loc.parada = Number.isInteger(state.stop) ? Math.max(0, Math.min(state.stop, PARADAS.length - 1)) : 0;
    loc.resumoViagem = !!state.summary;
    if (Object.hasOwn(CORES_GRUPO, state.color) && /^\d$/.test(state.color)) colors.value = state.color;
  } catch { /* If storage is unavailable, the active visit still works. */ }
}

function save() {
  try {
    sessionStorage.setItem(storageKey, JSON.stringify({ step: investigation, trip: trip(), stop: loc.parada, summary: !!loc.resumoViagem, color: colors.value }));
  } catch { /* Storage may be disabled by the browser. */ }
}

function updateColor() {
  root.style.setProperty('--team', CORES_GRUPO[Number(colors.value)].hex);
}
restore();
updateColor();
colors.onchange = () => { updateColor(); save(); };

function takeAction(action, value) {
  const s = investigation;
  switch (action) {
    case 'solo-prever': s.forecast = Number(value); break;
    case 'solo-embarcar': s.stage = 'viagem'; break;
    case 'solo-explicar': s.stage = 'explicar'; s.back = null; break;
    case 'solo-evidencia':
      if (s.evidence.includes(value)) s.evidence = s.evidence.filter(x => x !== value);
      else s.evidence = [...s.evidence.slice(-1), value];
      s.explained = false;
      break;
    case 'solo-conferir': s.explained = true; break;
    case 'solo-caso': s.caseId = value; s.stage = 'transferir'; s.transfer = null; break;
    case 'solo-transferir': s.transfer = value; break;
    case 'solo-calcular': s.stage = 'final'; break;
    case 'solo-outro': s.caseId = s.caseId === 'hb' ? 'fluxo' : 'hb'; s.transfer = null; s.stage = 'transferir'; break;
    case 'solo-rever':
      s.back = s.stage; s.stage = 'viagem'; loc.parada = Number(value); loc.resumoViagem = false;
      break;
    case 'solo-resumo': s.back = s.stage; s.stage = 'viagem'; loc.resumoViagem = true; break;
    case 'solo-voltar': s.stage = s.back; s.back = null; loc.resumoViagem = false; break;
    case 'reiniciarViagem':
    case 'solo-reiniciar':
      st = freshJourney(); loc = novoLocal(); investigation = freshInvestigation();
      break;
    default: return false;
  }
  return true;
}

const dispatch = action => { st = reduzir(st, action); };
const stageActions = new Set(['solo-embarcar', 'solo-explicar', 'solo-caso', 'solo-calcular', 'solo-outro', 'solo-rever', 'solo-resumo', 'solo-voltar', 'solo-reiniciar', 'parada', 'resumoViagem', 'reverParada', 'reiniciarViagem']);
const view = montar(root, () => investigation.stage === 'viagem'
  ? renderAluno(st, id, loc, { individual: true, investigationBack: investigation.back, activityHref: linkDaViagem() })
  : renderInvestigation(investigation, trip().mochila),
(action, el) => {
  if (!takeAction(action, el.dataset.val) && !acaoAluno(action, el, { st, id, loc, dispatch })) return false;
  save();
  if (stageActions.has(action)) {
    requestAnimationFrame(() => root.querySelector('[data-solo-heading], .trip-summary-title, .trip-title h2')?.focus());
  } else if (action === 'viagemResp' || action === 'solo-conferir') {
    requestAnimationFrame(() => root.querySelector('[data-solo-feedback]')?.focus({ preventScroll: true }));
  }
  return true;
}, () => {});
view.draw();
