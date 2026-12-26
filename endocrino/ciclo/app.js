import {reservaTexto} from '../reserva-texto.js';
import {renderTissues} from './tissues.js?v=20261222-fidelidade';
import {HORMONES,CYCLE_HORMONES,PREGNANCY_HORMONES,snapshotAt,buildSeries,totalDays,formatHormone,formatTime,TERM_DAY} from './model.js?v=20261222-fidelidade';
import {describePhase,segments} from './phases.js?v=20261222-fidelidade';
import {applyExercise,EXERCISE} from './exercise.js?v=20261222-fidelidade';
const $=id=>document.getElementById(id),esc=s=>String(s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
let settings={mode:new URLSearchParams(location.search).get('modo')==='gestacao'?'gestacao':'ciclo',cycleLength:28,breastfeeding:true},day=0,playing=false,exercise='',series=[],hidden=new Set();
const colors=['#87d29e','#c4a2f6','#70bcff','#f4e76a','#e9a8d4','#ffab73','#80c5af','#ffa1a1'];
const ids=()=>settings.mode==='ciclo'?CYCLE_HORMONES:PREGNANCY_HORMONES;
const feedbackHTML=(phase)=>phase.feedback.map(f=>`<p class="${f.type==='positiva'?'positive':''}"><strong>${esc(f.type)}:</strong> ${esc(f.text)}</p>`).join('');
const explanationHTML=(phase)=>phase.text.map(t=>`<p>${esc(t)}</p>`).join('');
const originAt=(day)=>settings.mode==='gestacao'&&day>=49&&day<TERM_DAY?(day<63?'Corpo lúteo e placenta':'Placenta / unidade feto-placentária'):'Ovário';
const tissueText=(snap)=>snap.endometrium===null?'Gestação contada desde a última menstruação. Puerpério ilustrado até 12 semanas.':`Endométrio: ${snap.endometrium.toFixed(1)} mm · temperatura basal: ${snap.temperature.toFixed(2)} °C (valores ilustrativos).`;

// As frases de cada fase são conhecidas. Dimensione os blocos uma vez
// por configuração e largura, sem medir a cada avanço da animação.
const reserveCycle = reservaTexto(() => {
 const {mode,cycleLength,breastfeeding}=settings;
 const days=Array.from({length:totalDays(settings)},(_,i)=>i);
 const phases=days.map(d=>describePhase(mode,d,cycleLength,breastfeeding));
 const variants={
  '#phase-title':phases.map(p=>esc(p.title)),
  '#period':phases.map(p=>esc(p.period)),
  '#flow [data-gland="ovario"] h3':days.map(d=>'<span class="stage-number">3</span>'+esc(originAt(d))),
  '#flow [data-gland="ovario"] p':phases.map(p=>esc(p.ovary+' · '+p.gonadSubtitle)),
  '#feedback':phases.map(feedbackHTML),
  '#explanation':phases.map(explanationHTML),
  '#tissue':[tissueText({endometrium:null}),tissueText({endometrium:12,temperature:37})]
 };
 if(mode==='ciclo'){
  const box=document.createElement('div');
  for(const d of [0,5,cycleLength-14,cycleLength-12,cycleLength-2]){
   renderTissues(box,mode,d,cycleLength,snapshotAt(d,settings));
   for(const index of [1,2]) for(const part of ['h3','p:last-child']){
    const selector='.tissue-card:nth-child('+index+') '+part;
    (variants['#tissues '+selector]??=[]).push(box.querySelector(selector).innerHTML);
   }
  }
 }
 return variants;
});
function rebuild(){series=buildSeries(settings);$('day').max=totalDays(settings)-.001;$('day').step=settings.mode==='ciclo'?.25:1;$('length-wrap').hidden=settings.mode!=='ciclo';$('breast-wrap').hidden=settings.mode!=='gestacao';for(const mode of ['ciclo','gestacao'])$(mode).setAttribute('aria-pressed',settings.mode===mode);$('timeline').innerHTML=segments(settings.mode,settings.cycleLength).map(s=>`<button data-day="${s.start}">${esc(s.label)}</button>`).join('');$('legend').innerHTML=ids().map(id=>`<button data-hormone="${id}" style="--c:${colors[PREGNANCY_HORMONES.indexOf(id)]}" aria-pressed="${!hidden.has(id)}">${esc(HORMONES[id].short)}</button>`).join('');render();reserveCycle();}
function render(){const rest=snapshotAt(day,settings),snap=exercise?applyExercise(rest,exercise):rest,phase=describePhase(settings.mode,day,settings.cycleLength,settings.breastfeeding);$('clock').textContent=formatTime(settings.mode,day,settings.cycleLength);$('day').value=day;$('play').disabled=playing;$('pause').disabled=!playing;$('phase-title').textContent=phase.title;$('period').textContent=phase.period;
 const origin=originAt(day);
 $('flow').innerHTML=[['hipotalamo','Hipotálamo','GnRH — pulsos que regulam a adeno-hipófise'],['adeno','Adeno-hipófise','FSH e LH → ovários · prolactina → mama'],['ovario',origin,phase.ovary+' · '+phase.gonadSubtitle],['neuro','Hipotálamo → neuro-hipófise','Ocitocina: sintetizada no hipotálamo, transportada e liberada pela neuro-hipófise; atua no útero e na ejeção do leite.']].map(([g,t,s],i)=>`<div class="stage" data-gland="${g}"><h3><span class="stage-number">${i+1}</span>${esc(t)}</h3><p>${esc(s)}</p></div>`).join('');
 renderTissues($('tissues'),settings.mode,day,settings.cycleLength,snap);
 $('feedback').innerHTML=feedbackHTML(phase);
 $('labs').innerHTML=ids().map(id=>`<div class="lab"><small>${esc(HORMONES[id].name)}</small><b style="color:${colors[PREGNANCY_HORMONES.indexOf(id)]}">${formatHormone(id,snap[id])}</b><small>${esc(HORMONES[id].unit)}${exercise?' · repouso: '+formatHormone(id,rest[id]):''}</small></div>`).join('');
 $('tissue').textContent=tissueText(snap);
 $('explanation').innerHTML=explanationHTML(phase);$('exercise-note').textContent=exercise?EXERCISE[exercise].summary+' A variação representada não modifica a data da ovulação nem o curso da gestação.':'';
 const segs=segments(settings.mode,settings.cycleLength);[...$('timeline').children].forEach((b,i)=>b.setAttribute('aria-current',day>=segs[i].start&&day<segs[i].end));draw();}
function draw(){const chart=$('chart'),width=Math.max(240,Math.min(1100,chart.clientWidth||900)),left=48,right=width-22,total=totalDays(settings),x=t=>left+t/total*(right-left),y=v=>260-v*220;chart.setAttribute('viewBox',`0 0 ${width} 300`);let svg='';for(let i=0;i<=4;i++)svg+=`<line x1="${left}" x2="${right}" y1="${y(i/4)}" y2="${y(i/4)}" stroke="#385466"/><text x="${left-7}" text-anchor="end" y="${y(i/4)+4}">${i*25}%</text>`;const divisions=width<330?2:4;for(let i=0;i<=divisions;i++)svg+=`<text x="${x(total*i/divisions)}" y="287" text-anchor="${i===divisions?'end':i===0?'start':'middle'}">${Math.round(total*i/divisions)} d</text>`;for(const id of ids()){if(hidden.has(id))continue;const max=Math.max(...series.map(s=>s[id]),.001);svg+=`<path fill="none" stroke="${colors[PREGNANCY_HORMONES.indexOf(id)]}" stroke-width="2.5" d="${series.map((s,i)=>(i?'L':'M')+x(s.t).toFixed(2)+','+y(s[id]/max).toFixed(2)).join(' ')}"/>`;}svg+=`<line class="cursor" x1="${x(day)}" x2="${x(day)}" y1="25" y2="260"/>`;$('chart').innerHTML=svg;}
function pause(){playing=false;render();}function advance(){day+=settings.mode==='ciclo'?.25:1;const end=totalDays(settings)-.001;if(day>=end){if($('loop').checked)day=0;else{day=end;playing=false;}}render();}
for(const mode of ['ciclo','gestacao'])$(mode).onclick=()=>{playing=false;settings.mode=mode;day=0;const url=new URL(location.href);url.searchParams.set('modo',mode);history.replaceState(null,'',url);rebuild();};
 $('play').onclick=()=>{if(day>=totalDays(settings)-.001)day=0;playing=true;render();};$('pause').onclick=pause;$('step').onclick=()=>{playing=false;advance();};$('reset').onclick=()=>{playing=false;day=0;render();};$('day').oninput=e=>{playing=false;day=+e.target.value;render();};$('length').oninput=e=>{playing=false;settings.cycleLength=+e.target.value;day=Math.min(day,settings.cycleLength-.001);$('length-value').textContent=settings.cycleLength+' dias';rebuild();};$('breast').onchange=e=>{settings.breastfeeding=e.target.checked;rebuild();};$('exercise').onchange=e=>{exercise=e.target.value;render();};$('restore').onclick=()=>{playing=false;settings.cycleLength=28;settings.breastfeeding=true;exercise='';day=0;$('length').value=28;$('length-value').textContent='28 dias';$('breast').checked=true;$('exercise').value='';$('speed').value='1';$('loop').checked=false;hidden.clear();rebuild();};$('timeline').onclick=e=>{const b=e.target.closest('[data-day]');if(b){playing=false;day=+b.dataset.day;render();}};$('legend').onclick=e=>{const b=e.target.closest('[data-hormone]');if(b){const id=b.dataset.hormone;hidden.has(id)?hidden.delete(id):hidden.add(id);b.setAttribute('aria-pressed',!hidden.has(id));draw();}};
 $('export').onclick=()=>{const lines=[['dia',...ids().map(id=>HORMONES[id].name+' ('+HORMONES[id].unit+')')],...series.map(p=>{const s=exercise?applyExercise(p,exercise):p;return[p.t,...ids().map(id=>s[id])];})];const blob=new Blob(['\ufeff'+lines.map(r=>r.map(v=>'"'+String(v).replaceAll('"','""')+'"').join(';')).join('\r\n')],{type:'text/csv;charset=utf-8'});const url=URL.createObjectURL(blob),a=document.createElement('a');a.href=url;a.download=settings.mode+'-'+(exercise||'repouso')+'.csv';a.click();setTimeout(()=>URL.revokeObjectURL(url),1000);};
setInterval(()=>{if(playing)for(let i=0;i<+$('speed').value&&playing;i++)advance();},250);rebuild();
if(window.ResizeObserver)new ResizeObserver(draw).observe($('chart'));
