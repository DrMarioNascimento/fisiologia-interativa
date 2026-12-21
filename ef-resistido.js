/* Exercício resistido • Educação Física
 *
 * Pico representativo em janela curta em uma série após outra série semelhante. O VO₂ é
 * a demanda aeróbia equivalente, não o custo total de uma repetição. Esta
 * superfície didática não prevê a pressão de uma pessoa nem sua força máxima.
 *
 * Dados de referência e limites
 *  - de Sousa et al. doi:10.1177/2047487313497863 (PMID 23843476).
 *    Leg press 45°, 7 homens, 26 ± 3 anos, 82,7 ± 7,0 kg. Teste incremental
 *    de 20 repetições em 60 s por estágio, 120 s de pausa. No estágio de
 *    70% de 1RM, FC final 145 ± 20, PAS/PAD de pico 192,4 ± 20,0 e
 *    113,1 ± 15,4 mmHg (Finapres digital, blocos de 5 s). O modelo ancora
 *    os ganhos de FC, PAS e PAD nessa observação, tomando o ajuste de 80% como
 *    exemplo de grupo muscular grande, não como dado medido no estudo.
 *    Pico digital em blocos de 5 s não equivale a pico invasivo instantâneo.
 *  - doi:10.1186/s40798-021-00314-w (PMC8160070): resposta fásica, massa
 *    ativa, repetições e efeito do intervalo. PMID 8125893: enchimento
 *    durante esforço. PMID 7741618: elevação transitória na Valsalva.
 *    PMC7240596: comparar %CVM e %1RM requer cautela.
 *  - As demais inclinações, pesos e saturações são hipóteses pedagógicas
 *    limitadas. Não são coeficientes estimados de uma amostra ou prescrição.
 */
(function () {
  'use strict';
  const clip = (x,min,max) => Math.max(min,Math.min(max,x));
  // Referência de repouso para os perfis M/F. Medianas de PA subjacente
  // (NHANES, 1999–2018, doi:10.1093/aje/kwae363, tabela 7). Interpolação
  // entre 30, 50 e 70 anos, mantendo a primeira âncora abaixo de 30.
  function baseline(p) {
    if(p.sex!=='M' && p.sex!=='F') return {pas:125,pad:80};
    const x=clip((p.age-30)/20,0,2), u=Math.min(1,x), v=x-u;
    const ageMean=(a,b,c)=>a+(b-a)*u+(c-b)*v;
    const female=p.sex==='F';
    // Ordem de grandeza em normotensos, PMID 23525435. O IC da PAS
    // inclui zero. A graduação pela fração de treino aeróbio é didática.
    const aerobic=p.aerobic??0;
    return {
      pas:(female?ageMean(107,114,134):ageMean(115,120,131))-.75*aerobic,
      pad:(female?ageMean(67,71,71):ageMean(69,74,73))-1.10*aerobic
    };
  }
  // Regressão de Hedman et al. (doi:10.1177/2047487320909667, tab. 2).
  // Uma potência equivalente estimada pelo custo de pedalada substitui o
  // W máximo medido no protocolo original. Limitação em média ± 3 DP
  // (tab. 1) para reduzir a extrapolação em perfis extremos.
  function peakPressure(p,rest) {
    const y=p.age, w=(p.vo2max-7*p.mass)/10.8;
    return p.sex==='F' ?
      55.2+.0208*y*y-.000215*y**3+.76*rest+.07*clip(w,61,235) :
      102.3-2.33*y+.0689*y*y-.000535*y**3+.69*rest+.11*clip(w,96,384);
  }
  function pressure(p,a,pas,pad,external) {
    if(p.sex!=='M' && p.sex!=='F') return {pas,pad};
    const rest=baseline(p);
    const peak=peakPressure(p,rest.pas);
    // Aproximação linear pela reserva até o pico. A mesma demanda
    // metabólica resulta na mesma PAS, inclusive se exceder a capacidade.
    const intensity=clip(a,0,1);
    // A PAD oscila pouco. No cicloergômetro, usar a variação do
    // protocolo reclinado. Nos demais exercícios, queda discreta.
    return {pas:rest.pas+intensity*(peak-rest.pas),
            pad:rest.pad+(external?pad-80:-3*intensity)};
  }
  const loads = {resLight:30, resMedium:50, resHeavy:70};
  function protocol(p,key) {
    const custom = key === 'resCustom';
    return {
      load:custom ? p.load : loads[key],
      reps:custom ? p.reps : 8,
      seconds:custom ? p.seconds : 2,
      muscle:custom ? p.muscle : 50,
      interval:custom ? p.interval : 120,
      contraction:custom ? p.contraction : 'dynamic',
      valsalva:custom && p.valsalva === true
    };
  }
  // Pontos do caderno em 30, 50 e 70%. Extremos de exploração em 20 e 90%.
  // FC em bpm, Q em L/min, O₂ em mL/min, pressões em mmHg, Vt em litros.
  const columns = ['load','hr','q','vo2','pas','pad','rap','fr','vt','thor'];
  const table = [
    [20, 83,6.5,360,138,85,3.5,14,.600,.5],
    [30, 96,7.5,450,149,90,4,16,.695,1],
    [50,118,8,700,167,100,8,20,.828,6],
    [70,140,8,900,184,110,13,22,.981,12],
    [90,151,7.8,1030,198,120,16,24,1.05,15]
  ];
  function interpolate(load) {
    const i=table.findIndex(row=>row[0]>=load);
    const a=table[Math.max(0,i-1)], b=table[i];
    const w=i===0 ? 0 : (load-a[0])/(b[0]-a[0]);
    return Object.fromEntries(columns.map((k,j)=>[k,a[j]+w*(b[j]-a[j])]));
  }
  function calculate(p,key,svRest) {
    const x=protocol(p,key);
    const r=interpolate(x.load);
    const warnings=[];
    const iso=x.contraction==='static';
    const tension=x.reps*x.seconds;
    // Ganhos suaves e limitados. Os três predefinidos têm índice zero.
    // A recuperação exponencial representa a carga residual da série anterior.
    const duration=clip(Math.log(tension/16)/Math.log(60/16),-1.6,1.35);
    const cycles=clip(Math.log(x.reps/8)/Math.log(20/8),-1.4,1);
    const muscle=Math.log(x.muscle/50)/Math.log(80/50);
    const residual=Math.exp(-x.interval/60)-Math.exp(-2);
    const exposure=.4*duration+.15*cycles+.45*muscle+.55*residual;
    // Interpolação da resposta do perfil de referência até a condição publicada.
    const hrGain=(145-140)/(140-70);
    const pressureGain=(192.4-184)/(184-125);
    // O componente estático reduz a ação da bomba. Não se presume superioridade
    // universal da pressão isométrica para a mesma porcentagem nominal.
    const staticLoad=iso ? x.load/100 : 0;
    const holdSeconds=x.valsalva ? Math.min(3,x.seconds) : 0;
    const strain=x.valsalva ? (x.load/70)*Math.min(1,.5+holdSeconds/6) : 0;
    const reserve=(r.hr-70)/120;
    // Na fase de força, Allison et al. (PMID 42841366) observaram PAM de
    // pico maior e FC menor com Valsalva a 90% de 1RM. Representar
    // somente o sentido e um efeito pequeno, sem simular todas as fases.
    const hr=clip(p.hrRest+(p.hrMax-p.hrRest)*reserve*
      (1+hrGain*exposure-.10*staticLoad-.025*strain),p.hrRest,p.hrMax);
    const filling=Math.sqrt(p.effectiveBlood/5)*Math.sqrt(p.svMax/109.5);
    // VS relativo ao repouso. A bomba muscular compensa parcialmente
    // a restrição ao enchimento nas cargas menores. O ramo de alta carga
    // aproxima a razão 77/94 descrita a 95% de 1RM (PMID 8125893).
    // A forma intermediária é didática. O caderno mantém a série original.
    const relativeSV=1.04+(77/94-1.04)*clip((x.load-30)/65,0,1)**1.4;
    const referenceSV=Number.isFinite(svRest) && (p.sex==='M'||p.sex==='F') ?
      svRest*relativeSV : 1000*r.q/r.hr*filling;
    const sv=clip(referenceSV*(1+.024*muscle-.08*staticLoad-.14*strain),25,p.svMax);
    const q=hr*sv/1000;
    const thoracicLoad=r.thor+18*strain;
    const rap=clip(r.rap+18*strain+2*staticLoad+(p.effectiveBlood-5),0,45);
    const rest=baseline(p);
    const pas=rest.pas+(r.pas-125)*(1+pressureGain*exposure)+38*strain;
    const pad=rest.pad+(r.pad-80)*(1+(113.1-110)/(110-80)*exposure+.075*staticLoad)+28*strain;
    // Composição corporal e recrutamento escalam apenas a porção acima do
    // repouso. O aumento de VO₂ é limitado no tempo, sem extrapolar até a falha.
    const ffm=p.mass*(1-p.fat/100);
    const demandScale=Math.pow(ffm/56,.75)*Math.pow(x.muscle/50,.55)*
      (1+.20*duration+.06*cycles+.12*residual)*(1-.25*staticLoad);
    const vo2=p.vo2rest+(r.vo2-250)*demandScale;
    const fraction=clip((vo2-p.vo2rest)/(p.vo2max-p.vo2rest),0,1);
    const rq=.80+.32*Math.pow(fraction,1.6);
    // FR e Vt representam ciclos ventilados da série e não o instante em apneia.
    const fr=clip(Math.round(r.fr*Math.pow(vo2/r.vo2,.33)),10,40);
    const refRq=.80+.32*Math.pow((r.vo2-250)/2850,1.6);
    // Ajustar a parcela alveolar à produção de CO₂, com o mesmo VD do
    // simulador pulmonar. VD varia com Vt, por isso iteramos Vt = VA/FR + VD.
    const deadSpace=window.EFGases?.deadSpace || (()=>.154);
    const alveolar=(r.vt-deadSpace({vt:r.vt}))*(r.fr/fr)*(vo2*rq)/(r.vo2*refRq);
    let vt=r.vt;
    for(let i=0;i<6;i++)
      vt=clip(alveolar+deadSpace({height:p.height,sex:p.sex,vt}),.25,3);
    if (iso) warnings.push('A carga estática usa % da contração voluntária máxima. Não há equivalência direta com % de 1RM.');
    if (x.valsalva) warnings.push('Valsalva breve na fase de força. A resposta da FC depende da fase. FR e volume corrente descrevem os ciclos ventilados da série, fora da pausa.');
    if (tension>60 || (x.load>70 && x.reps>10))
      warnings.push('Combinação além da faixa de calibração. O modelo não prevê se a série seria completada.');
    if (x.load===70 && x.reps===20 && x.seconds===3 && x.interval===120 &&
        x.muscle===80 && !iso && !x.valsalva)
      warnings.push('Referência de Sousa et al. (PMID 23843476), leg press com FC final média de 145 bpm e picos de 192/113 mmHg. Medição digital em blocos de 5 s. Referência para calibração, sem previsão individual.');
    return {hr,sv,q,vo2,pas,pad,rap,fr,vt,rq,hco3:24,temp:p.temp ?? 37+.9*fraction,
      warnings,valsalva:x.valsalva,holdSeconds,thoracicLoad,protocol:x};
  }
  window.EFResistido=Object.freeze({calculate,protocol,pressure});
})();
