import {reservaTexto} from '../reserva-texto.js';
import {STAGES,HORMONES,stageById,referenceAt,createState,advance,effects,format} from './model.js?v=20261222-fidelidade';
import {endometriumSVG,tissueState} from '../ciclo/tissues.js?v=20261222-fidelidade';
const $=id=>document.getElementById(id),esc=s=>String(s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const LIMIT=240;let stageId='peri-inicial',state,expected,forcing={},running=false,history=[],reference=[];
function sample(){return {...state,expected:{...expected},forcing:{...forcing}};}
function resetTime(){state=advance(createState(stageId),stageId,0,forcing);expected=createState(stageId);history=[sample()];}
const experimentStatus=(fixed,state)=>(fixed.length?'Experimento com concentração fixada: '+fixed.map(k=>HORMONES[k].name).join(', ')+'. Os demais hormônios permanecem livres.':'Evolução fisiológica esperada — nenhum hormônio fixado.')+(state.t>=LIMIT-.001?($('loop').checked?' Janela concluída; repetição automática mantém as concentrações fixadas.':' Janela concluída; inicie novamente ou reinicie o tempo.'):'');
const inhibinText=(state,expected)=>'Inibina B do modelo: '+format(state.inhibin)+' pg/mL · referência: '+format(expected.inhibin)+' pg/mL. A redução da inibina diminui a inibição seletiva do FSH.';
const endometrialStage=(e)=>e.withdrawal?'retirada hormonal':e.secretory?'diferenciação secretora':e.lowEstrogen?'baixa estimulação estrogênica':'estímulo proliferativo';
const ovulationText=(r,e)=>r.cycle===null?'Sem ciclo ovulatório no modelo.':e.ovulation?'Ovulação ocorreu neste ciclo do experimento.':'Ovulação ainda não ocorreu neste ciclo do experimento.';

// Use as variações da própria trajetória, sem avançar o relógio visível.
const reserveMenopause=reservaTexto(()=>{
 const fixed=Object.keys(forcing),stage=stageById(stageId);
 const variants={
  '#experiment-status':[0,LIMIT].map(t=>experimentStatus(fixed,{t})),
  '#inhibin':[],
  '#organs .tissue-card:nth-child(2) h3':[],
  '#organs .tissue-card:first-child p:last-child':[],
  '#response .response-phrases':[],
  '#response .muted':[]
 };
 const box=document.createElement('div'),seen=new Set();
 function collect(q,ref){
  const r=referenceAt(stageId,q.ovarianTime),e=effects(q,stageId);
  variants['#inhibin'].push(inhibinText(q,ref));
  variants['#organs .tissue-card:nth-child(2) h3'].push('Endométrio · '+endometrialStage(e));
  variants['#organs .tissue-card:first-child p:last-child'].push('<strong>'+ovulationText(r,e)+'</strong>');
  const html=responseHTML(r,e,stage,q,ref);
  if(seen.has(html))return;
  seen.add(html);
  box.innerHTML=html;
  variants['#response .response-phrases'].push(box.firstElementChild.innerHTML);
  variants['#response .muted'].push(box.lastElementChild.innerHTML);
 }
 reference.forEach(q=>collect(q,q));
 if(fixed.length){
  let q=state;
  for(let d=Math.floor(q.t);d<=LIMIT;d++){
   collect(q,reference[d]);
   q=advance(q,stageId,1,forcing);
  }
 }
 return variants;
});
function init(){running=false;forcing={};$('loop').checked=false;resetTime();reference=[{...expected}];let q={...expected};for(let d=1;d<=LIMIT;d++){q=advance(q,stageId,1);reference.push({...q});}structure();render();reserveMenopause();}
function structure(){
 $('stages').innerHTML=STAGES.map(s=>`<button data-stage="${s.id}" aria-pressed="${stageId===s.id}"><small>${esc(s.short)}</small>${esc(s.name)}</button>`).join('');
 const s=stageById(stageId);$('stage-title').textContent=s.name;$('stage-description').textContent=s.description;
 $('stage-criterion').textContent=stageId==='reprodutiva'?'Comparação: ciclos regulares, com ovulação e fase lútea.':stageId==='peri-inicial'?'STRAW+10: variação persistente de pelo menos 7 dias entre ciclos consecutivos caracteriza a transição inicial.':stageId==='peri-tardia'?'STRAW+10: intervalos de amenorreia de 60 dias ou mais caracterizam a transição tardia.':stageId==='menopausa'?'Marco retrospectivo: 12 meses sem menstruar confirmam que a última menstruação ocorreu. O primeiro ano já pertence à pós-menopausa no STRAW+10.':'Após o marco: os níveis ovarianos permanecem baixos e as gonadotrofinas elevadas; a trajetória individual continua variável.';
 $('sliders').innerHTML=Object.entries(HORMONES).map(([id,h])=>`<div class="control"><label class="fix"><input id="fix-${id}" type="checkbox" data-fix="${id}">Fixar ${esc(h.name)}</label><label for="h-${id}">Concentração imposta (${esc(h.unit)})</label><input id="h-${id}" type="range" min="${h.min}" max="${h.max}" step="${h.step}" value="${Math.min(h.max,Math.max(h.min,state[id]))}" data-hormone="${id}" disabled><output id="v-${id}"></output><p id="r-${id}" class="natural"></p></div>`).join('');
}
function jump(days){if(state.t>=LIMIT-.001&&running&&$('loop').checked)resetTime();const dt=Math.min(days,LIMIT-state.t);if(dt<=0){running=false;render();return;}state=advance(state,stageId,dt,forcing);expected=advance(expected,stageId,dt);history.push(sample());if(state.t>=LIMIT-.001&&!(running&&$('loop').checked))running=false;render();}
function render(){
 const stage=stageById(stageId),r=referenceAt(stageId,state.ovarianTime),e=effects(state,stageId),fixed=Object.keys(forcing);
 $('clock').textContent='Dia do experimento '+format(state.t,1)+' / '+LIMIT;$('play').disabled=running;$('pause').disabled=!running;$('step').disabled=state.t>=LIMIT-.001;
 $('experiment-status').textContent=experimentStatus(fixed,state);
 $('labs').innerHTML=Object.entries(HORMONES).map(([id,h])=>`<div class="lab"><small>${esc(h.name)}</small><b style="color:${h.color}">${format(state[id],id==='p4'?2:1)}</b><small>${esc(h.unit)} · ${Object.hasOwn(forcing,id)?'fixado':'livre'}</small><small class="reference">Esperado no mesmo dia: ${format(expected[id],id==='p4'?2:1)} ${esc(h.unit)}</small></div>`).join('');
 $('inhibin').textContent=inhibinText(state,expected);
 for(const [id,h]of Object.entries(HORMONES)){$('v-'+id).textContent=format(Object.hasOwn(forcing,id)?forcing[id]:state[id],id==='p4'?2:1)+' '+h.unit+' · '+(Object.hasOwn(forcing,id)?'fixado':'livre');$('r-'+id).textContent='Esperado: '+format(expected[id],id==='p4'?2:1)+' '+h.unit;if(!Object.hasOwn(forcing,id))$('h-'+id).value=state[id];}
 draw();organs(r,e);response(r,e,stage);
}
function draw(){const grid=$('charts'),existing=grid.querySelector('.chart-card svg'),width=Math.max(240,Math.min(620,existing?.clientWidth||Math.min(420,grid.clientWidth-26)||420)),left=48,right=width-18,X=t=>left+t/LIMIT*(right-left),Y=(v,max)=>158-v/max*130;
 $('charts').innerHTML=Object.entries(HORMONES).map(([id,h])=>{const max=Math.max(10,...reference.map(p=>p[id]),...history.map(p=>p[id]),state[id])*1.12;let svg='';for(let i=0;i<4;i++){const y=Y(max*i/3,max);svg+=`<path d="M${left} ${y}H${right}" stroke="#385466"/><text x="${left-7}" y="${y+3}" text-anchor="end">${format(max*i/3,0)}</text>`;}const divisions=width<320?2:4;for(let i=0;i<=divisions;i++)svg+=`<text x="${X(i*LIMIT/divisions)}" y="179" text-anchor="${i===divisions?'end':i===0?'start':'middle'}">${i*LIMIT/divisions} d</text>`;const path=rows=>rows.map((p,i)=>(i?'L':'M')+X(p.t).toFixed(2)+','+Y(p[id],max).toFixed(2)).join(' ');svg+=`<path d="${path(reference)}" fill="none" stroke="${h.color}" stroke-width="2" stroke-dasharray="5 5" opacity=".6"/><path d="${path(history)}" fill="none" stroke="${h.color}" stroke-width="3"/><path d="M${X(state.t)} 22V158" stroke="#a8c4d1" stroke-dasharray="2 4"/><circle cx="${X(state.t)}" cy="${Y(state[id],max)}" r="3" fill="${h.color}"/>`;return `<article class="chart-card" style="--card-accent:${h.color}"><h3>${esc(h.name)} · ${esc(h.unit)}</h3><svg viewBox="0 0 ${width} 190" role="img" aria-label="${esc(h.name)}: esperado tracejado e experimento contínuo">${svg}</svg></article>`;}).join('');}
function organs(r,e){const stage=stageById(stageId),count=Math.round(stage.reserve*8);let follicles='';for(let i=0;i<count;i++){const x=105+(i*47)%183,y=83+(i*29)%105,rr=7+i%3*3;follicles+=`<circle cx="${x}" cy="${y}" r="${rr+3}" fill="#e1aac1"/><circle cx="${x}" cy="${y}" r="${rr}" fill="url(#meno-follicle)"/><circle cx="${x+2}" cy="${y+2}" r="3" fill="#ffe2bc"/>`;}
 const active=stage.reserve>0?(state.t-state.lastOvulation<15?`<ellipse cx="250" cy="145" rx="31" ry="26" fill="#e6ba59" stroke="#ffe5a0" stroke-width="4"/><path d="M231 144q15-23 31 0q-15 23-31 0" fill="#ad763b"/>`:`<circle cx="247" cy="142" r="${12+state.follicle*24}" fill="url(#meno-follicle)" stroke="#edbfd0" stroke-width="5"/><circle cx="257" cy="151" r="6" fill="#ffe2bc"/>`):"";
 const ovary=`<svg viewBox="0 0 440 310" role="img" aria-label="Esquema da reserva funcional ovariana da etapa"><defs><radialGradient id="meno-ovary" cx="30%" cy="20%"><stop stop-color="#e8c0c2"/><stop offset=".6" stop-color="#ac7797"/><stop offset="1" stop-color="#4e304f"/></radialGradient><radialGradient id="meno-follicle" cx="25%" cy="20%"><stop stop-color="#a4dae2"/><stop offset="1" stop-color="#244a6b"/></radialGradient></defs><ellipse cx="217" cy="177" rx="143" ry="78" fill="#39263d"/><ellipse cx="211" cy="158" rx="143" ry="78" fill="url(#meno-ovary)" stroke="#f2ccd2" stroke-width="4"/>${follicles}${active}<text x="220" y="279" text-anchor="middle">${count?'Atividade folicular remanescente':'Baixa atividade folicular ovariana'}</text></svg>`;
 const tissue=tissueState(r.cycleDay||0,r.period||28,state.endo);tissue.endometrial=e.withdrawal?'menstrual':e.secretory?'secretora':'proliferativa';let endo=endometriumSVG(tissue);
 if(e.lowEstrogen)endo=endo.replace('<title id="en-title">Fase proliferativa</title>','<title id="en-title">Baixa estimulação estrogênica</title>').replace('Glândulas alongadas e regeneração da camada funcional.','Baixa estimulação hormonal e endométrio fino no modelo.').replace('Glândulas alongadas · proliferação','Baixa estimulação estrogênica');
 $('organs').innerHTML=`<article class="tissue-card"><h3>Ovário · ${esc(stage.name)}</h3>${ovary}<p>Os folículos pequenos simbolizam a disponibilidade da etapa, sem equivaler a uma contagem real. O folículo maior acompanha a maturação; a estrutura dourada representa o corpo lúteo após ovulação. Fixar FSH não cria novos folículos.</p><p><strong>${ovulationText(r,e)}</strong></p></article><article class="tissue-card"><h3>Endométrio · ${endometrialStage(e)}</h3>${endo}<p>Espessura ilustrativa: <strong>${format(state.endo)} mm</strong> · esperado: ${format(expected.endo)} mm.</p><p>O estado do tecido acompanha a exposição hormonal e sua duração, não apenas a etapa selecionada.</p></article>`;
}
function response(r,e,stage){$('response').innerHTML=responseHTML(r,e,stage,state,expected);}
function responseHTML(r,e,stage,state,expected){const points=[];
 if(stage.reserve===0)points.push('A baixa atividade folicular limita a produção ovariana. FSH alto representa principalmente a perda da retroalimentação; elevar FSH isoladamente não restabelece a reserva nem cria um novo ciclo.');
 else points.push('FSH favorece o crescimento folicular; LH fornece substrato androgênico para a produção de estradiol. A maturação e a retroalimentação modificam o ritmo ovariano do experimento. As oportunidades de recrutamento ainda seguem uma trajetória ilustrativa da etapa.');
 if(Object.hasOwn(forcing,'e2'))points.push(format(state.e2)===format(expected.e2)?'O E2 imposto coincide com a referência na precisão exibida. Os demais hormônios podem refletir exposições anteriores.':state.e2>expected.e2?'O E2 imposto está acima da referência deste dia: fora da janela de retroalimentação positiva, tende a reduzir FSH/LH. A adaptação leva tempo.':'O E2 imposto está abaixo da referência deste dia: a redução da retroalimentação pode aumentar as gonadotrofinas livres.');
 if(Object.hasOwn(forcing,'p4'))points.push('A P4 imposta modifica a inibição central. Com estradiol suficiente, também favorece a diferenciação secretora do endométrio. Não é uma simulação de dose ou via de administração.');
 if(r.cycle!==null)points.push('Folículos em maturação, E2 sustentado e P4 baixa favorecem o pico endógeno de LH. A ovulação depende do estado folicular e do LH; a progesterona acompanha o tempo decorrido após a ovulação. Fixar LH alto contorna o controle central, mas não cria folículos. O modelo não prevê fertilidade.');
 if(e.unopposed)points.push('Há estímulo estrogênico sem oposição progesterônica no experimento. O modelo mostra tendência proliferativa; não calcula hiperplasia, câncer nem risco individual.');
 if(e.secretory)points.push('O preparo estrogênico anterior e a exposição à progesterona favoreceram diferenciação secretora com atraso temporal. A memória tecidual não desaparece ao reduzir o E2 instantaneamente. Isso não comprova receptividade nem capacidade de gestação.');
 if(e.withdrawal)points.push('A queda da P4 após preparo estrogênico e diferenciação secretora ativou a resposta de retirada no endométrio. O desenho representa descamação didática, não previsão de sangramento.');
 if(!e.secretory&&!e.withdrawal&&state.p4>3)points.push('A P4 está elevada, mas a resposta secretora requer preparo estrogênico e tempo de exposição: mover o slider não transforma imediatamente o tecido.');
 points.push('Sintomas vasomotores, sono, humor e desempenho não são determinados por um único valor hormonal; não há previsão individual desses desfechos.');
 return '<div class="response-phrases">'+points.map(p=>`<p>${esc(p)}</p>`).join('')+'</div>'+`<div class="response-indicators"><div><strong>Sinal estrogênico tecidual</strong><br>${e.lowEstrogen?'Baixo no modelo':'Preservado no modelo'} · adaptação com atraso de dias.</div><div><strong>Tendência de reabsorção óssea</strong><br>${esc(e.boneTrend)}. Sem estimativa numérica de reabsorção, densidade óssea ou fratura.</div></div><p class="muted">${r.cycle===null?'Tempo desde a última menstruação nesta trajetória: aproximadamente '+format(e.months,0)+' meses.':'Trajetória folicular ilustrativa do experimento: intervalo '+r.period+' dias · '+esc(r.phase)+'. O ritmo pode divergir da referência sem intervenção.'}</p>`;
}
 $('stages').onclick=e=>{const b=e.target.closest('[data-stage]');if(!b)return;stageId=b.dataset.stage;init();};
 $('sliders').onchange=e=>{const id=e.target.dataset.fix;if(!id)return;if(e.target.checked)forcing[id]=Math.min(HORMONES[id].max,Math.max(HORMONES[id].min,+$('h-'+id).value));else delete forcing[id];$('h-'+id).disabled=!e.target.checked;state=advance(state,stageId,0,forcing);history.push(sample());render();reserveMenopause();};
 $('sliders').oninput=e=>{const id=e.target.dataset.hormone;if(!id||!Object.hasOwn(forcing,id))return;const h=HORMONES[id],v=+e.target.value;if(!Number.isFinite(v))return;forcing[id]=Math.min(h.max,Math.max(h.min,v));state=advance(state,stageId,0,forcing);history.push(sample());render();reserveMenopause();};
 $('play').onclick=()=>{if(state.t>=LIMIT-.001)resetTime();running=true;render();};$('pause').onclick=()=>{running=false;render();};$('step').onclick=()=>{running=false;jump(7);};$('restore').onclick=init;$('reset').onclick=()=>{running=false;resetTime();render();};
 $('loop').onchange=()=>{render();reserveMenopause()};
 $('export').onclick=exportCSV;
 setInterval(()=>{if(running)jump(+$('speed').value*.25);},250);init();
window.addEventListener("resize",draw);

function exportCSV(){
 const keys=Object.keys(HORMONES),headers=['Etapa','Dia do experimento',...keys.flatMap(k=>[HORMONES[k].name+' esperado ('+HORMONES[k].unit+')',HORMONES[k].name+' experimento ('+HORMONES[k].unit+')',HORMONES[k].name+' fixado']),'Inibina B esperada (pg/mL)','Inibina B experimento (pg/mL)','Endométrio esperado (mm)','Endométrio experimento (mm)'];
 const rows=history.map(p=>[stageById(stageId).name,p.t,...keys.flatMap(k=>[p.expected[k],p[k],Object.hasOwn(p.forcing,k)?'sim':'não']),p.expected.inhibin,p.inhibin,p.expected.endo,p.endo]);
 const cell=v=>'"'+String(typeof v==='number'?v.toFixed(4).replace('.',','):v).replaceAll('"','""')+'"';
 const csv='\uFEFF'+[headers,...rows].map(row=>row.map(cell).join(';')).join('\r\n');
 const url=URL.createObjectURL(new Blob([csv],{type:'text/csv;charset=utf-8;'}));
 const link=document.createElement('a');link.href=url;link.download='transicao-menopausal-'+stageId+'.csv';document.body.append(link);link.click();link.remove();setTimeout(()=>URL.revokeObjectURL(url),1000);
}
