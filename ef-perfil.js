/* Cenários de ensino de adultos. Sem identificação pessoal. 
 * Relações de referência, coeficientes didáticos e limites documentados em docs/perfil-fisiologico.md.
 * Unidades internas: mL/min de O2, L/min de sangue, mL/batimento, mmHg, g/dL, kg e cm. */
(() => {
 'use strict';
 const storageKey='ef.perfil.v1';
 const limits={age:[18,70,1],mass:[45,110,1],height:[150,200,1],fat:[8,45,1],hb:[11,18,0.1],
   blood:[3,8,0.1],hrRest:[45,90,1],hrMax:[145,210,1],vo2kg:[15,80,0.5],svMax:[45,205,1],
   temp:[36,39,0.1],altitude:[0,2500,50],hydration:[0,3,0.5],watts:[50,200,5],load:[20,90,5],
   reps:[1,20,1],seconds:[1,15,1],muscle:[10,80,5],interval:[30,240,15]};
 const labels={rest:'Repouso',light:'Aeróbio leve',moderate:'Aeróbio moderado',vigorous:'Aeróbio intenso',
   max:'Esforço máximo',marathon:'Ritmo de maratona (80% do VO₂máx)',athlete:'Teste máximo de endurance',
   resLight:'Resistido leve',resMedium:'Resistido moderado',resHeavy:'Resistido pesado',resCustom:'Resistido personalizado'};
 const keys=Object.keys(labels);
 const choices={sex:['ref','M','F'],training:['base','active','trained'],sport:['mixed','strength','endurance'],
   scenario:keys,mode:['relative','absolute','external'],contraction:['dynamic','static']};
 const defaults=()=>({custom:false,sex:'ref',age:30,mass:70,height:175,training:'base',sport:'mixed',
  fat:null,hb:null,blood:null,hrRest:null,hrMax:null,vo2kg:null,svMax:null,temp:null,altitude:0,hydration:0,
  scenario:'rest',mode:'relative',watts:100,load:60,reps:8,seconds:3,muscle:50,interval:90,contraction:'dynamic',valsalva:false});
 const athlete=()=>({...defaults(),custom:true,scenario:'athlete',training:'trained',sport:'endurance',
   mass:72,height:180,fat:12,hb:15,hrRest:50,hrMax:190,blood:6,vo2kg:5100/72,svMax:32000/190});
 const clamp=(x,min,max)=>Math.min(max,Math.max(min,x));
 function normalize(input){
   const p=defaults(),s=input||{};
   for(const [k,[lo,hi]] of Object.entries(limits)){
     if(typeof s[k]==='number'&&Number.isFinite(s[k]))p[k]=clamp(s[k],lo,hi);
   }
   for(const [k,choicesForKey] of Object.entries(choices)) if(choicesForKey.includes(s[k]))p[k]=s[k];
   p.custom=s.custom===true;p.valsalva=s.valsalva===true;
   return p;
 }
 // Linear interpolation within the range of the reference data, no end extrapolation.
 function interp(x,xs,ys){
   if(x<=xs[0])return ys[0];
   for(let i=1;i<xs.length;i++)if(x<=xs[i])return ys[i-1]+(ys[i]-ys[i-1])*(x-xs[i-1])/(xs[i]-xs[i-1]);
   return ys[ys.length-1];
 }
 function resolve(rawProfile){
   const p=normalize(rawProfile);
   const {mass:m,age,sex,height,training,sport}=p, h=height/100, ref=sex==='ref';
   const train={base:0,active:0.5,trained:1}[training];
   const aerobic=train*({mixed:0.72,endurance:1,strength:0.32}[sport]);
   const trained=training==='trained'&&sport!=='strength';
   // Volemia de Nadler em adultos. Perfil neutro = ponto didático independente.
   const v0=ref ? 5*Math.sqrt(m/70*height/175) :
     sex==='M'?0.3669*h**3+0.03219*m+0.6041:0.3561*h**3+0.03308*m+0.1833;
   const blood=p.blood??clamp(v0*(1+0.12*aerobic),3,8);
   const effectiveBlood=blood*(1-0.02*p.hydration);
   const fatAuto=clamp((sex==='F'?29:20)-8*train,8,45);
   const fat=p.fat??fatAuto;
   const ffm=m*(1-fat/100);
   const hb=p.hb??(sex==='F'?13.5:15);
   // Repouso escalado pela massa livre de gordura (razão de Cunningham), normalizado a 250 mL/min.
   const vo2rest=250*(500+22*ffm)/(500+22*56);
   // FRIEND, tabela 4. Médias de esteira por década, interpoladas nos centros.
   const population=interp(age,[24.5,34.5,44.5,54.5,64.5,74.5],
     sex==='F'?[37.6,30.9,27.9,24.2,20.7,18.3]:[47.6,43,38.8,33.8,29.4,25.8]);
   const reference=ref?population*(3100/70)/(47.6-4.6*0.55):population;
   // Perfis por sexo. A estimativa aeróbia e a reserva circulatória são
   // calibradas em paralelo. Editar VO₂máx, FC, VS, Hb ou volemia não
   // recalibra automaticamente as outras variáveis para forçar o resultado.
   const female=sex==='F',young=female?37.265:47.37;
   const ageRatio=Math.min(1,population/young);
   // Lolli et al., PMID 28058696. Escala pela massa livre de gordura
   // em relação aos 70 kg de referência de cada categoria.
   const lean70=70*(1-fatAuto/100),size=(ffm/lean70)**0.90;
   // Skattebo et al., DOI 10.1113/JP289218, tabela 3.
   // Valores por kg de massa magra dos atletas jovens. A atenuação
   // parcial da queda etária no perfil de endurance é didática.
   const ageTrain=1-.8*(1-ageRatio);
   const trainedMl=lean70*(female?63:73);
   const aerobicMl=((1-aerobic)*population*70+aerobic*trainedMl*ageTrain)*size;
   const vo2kg=p.vo2kg??clamp(ref?reference*(1+0.53*aerobic):aerobicMl/m,15,80);
   const vo2max=vo2kg*m;
   const hrRest=p.hrRest??Math.round(70-18*aerobic);
   const hrMax=p.hrMax??(ref&&age===30?190:Math.round(208-0.7*age));
   // Fick de referência no pico. Δa–vO₂ em torno de 13,5 mL/dL em
   // adultos (Pandey, tabela 3). A queda do DC com a idade envolve
   // tanto FC como VS. A volemia manual modula o enchimento.
   const qBase=young*70/(10*(female?12.8:14.2))*ageRatio**.9;
   const qTrained=lean70*(female ? 0.449 : 0.464)*ageTrain**.9;
   const qPeak=((1-aerobic)*qBase+aerobic*qTrained)*size;
   const volumeScale=Math.sqrt(blood/clamp(v0*(1+.12*aerobic),3,8));
   const svAuto=qPeak*1000/Math.round(208-.7*age)*volumeScale;
   const svMax=p.svMax??(ref?clamp(109.5*(blood/5)**0.70*(1+0.38*aerobic),80,190):clamp(svAuto,45,205));
   return {...p,fat,ffm,hb,blood,effectiveBlood,vo2kg,vo2rest,vo2max,hrRest,hrMax,svMax,trained,aerobic};
 }
 const anchors=[0,900/2850,1250/2850,2200/2850,1];
 const restToMax=[250,1150,1500,2450,3100];
 // O mesmo custo absoluto não representa a mesma intensidade entre perfis.
 function conditionLabel(p,key=p.scenario){
   const index=keys.indexOf(key);
   if(index>=1&&index<=3){
     if(p.mode==='absolute')return 'Alvo · '+restToMax[index].toLocaleString('pt-BR')+' mL/min';
     if(p.mode==='external')return 'Bicicleta · '+p.watts+' W';
   }
   if(key==='athlete'&&p.custom)return 'Máximo do perfil';
   if(key==='marathon'&&p.custom)return '80% do VO₂máx';
   return labels[key]||labels.rest;
 }
 // FC, VS, FR, Vt, PAS, PAD, pressão atrial, temperatura, R e bicarbonato.
 const base=[[70,105,120,165,190],[5000/70,10000/105,100,17500/165,20500/190],
   [12,20,22,32,40],[0.5,1.35,1.60,2.2,2.66],[125,149,159,177,179],[80,78,79,77,73],
   [3,4,5,5,5],[37,37.3,37.8,38.6,38.8],[0.80,0.85,0.886,1.017,1.12],[24,24,24,19,18]];
 function aerobic(p,key,warnings){
   const i=keys.indexOf(key), reserve=p.vo2max-p.vo2rest;
   const sub=i>=1&&i<=3, external=sub&&p.mode==='external';
   let demand=i===0?p.vo2rest:key==='marathon'?0.8*p.vo2max:p.vo2max;
   if(sub) demand=external?10.8*p.watts+7*p.mass:p.mode==='absolute'?restToMax[i]:p.vo2rest+reserve*anchors[i];
   // HERITAGE, tabela 7. Pequeno ganho de economia na bicicleta.
   // Atenuar a correção acima dos 50 W estudados, sem extrapolar o ganho absoluto.
   if(external&&p.sex!=='ref')demand-=34.8*p.aerobic*50/p.watts;
   const a=clamp((demand-p.vo2rest)/reserve,0,1);
   const point=base.map(ys=>interp(a,anchors,ys));
   let [hr,sv,fr,vt,pas,pad,rap,temp,rq,hco3]=point;
   const personal=p.sex!=='ref';
   const endurance=!personal&&p.trained&&p.sport==='endurance';
   if(personal)hco3-=1.5*clamp((a-anchors[3])/(1-anchors[3]),0,1);
   // Two exercise anchors for a trained endurance profile. The other conditions retain the same workload semantics.
   const marathon=key==='marathon',peak=i===4||key==='athlete';
   if(endurance&&(marathon||peak)){
     [hr,sv,fr,vt,pas,pad,rap,temp,rq,hco3]=marathon?
      [162,27200/162,36,2.83,193,74,2,38.2,0.94,23]:[190,32000/190,45,3,194,74,3,38.8,1.12,19];
     hr=p.hrRest+(p.hrMax-p.hrRest)*(hr-50)/140;
     sv*=p.svMax/(32000/190);
   }else if(!personal){
     hr=p.hrRest+(p.hrMax-p.hrRest)*(hr-70)/120;
     const basal=clamp(5000*(p.vo2rest/250)/p.hrRest,42,p.svMax*0.96);
     sv=basal+(p.svMax-basal)*(sv-5000/70)/(109.5-5000/70);
   }
   if(external){
     // Incremental reclining cycling, Steffensen et al. 2023. Use the observed changes in HR and blood pressure as references,
     // scaled by relative intensity. Pressure anchor for 150 W is not extrapolated to 200 W.
     const x=[0,50,100,150,200],w=p.watts;
     const refReserve=(10.8*w+7*70-250)/2850;
     const f=clamp(a/refReserve,0.35,1.6);
     if(!personal)hr=p.hrRest+(p.hrMax-p.hrRest)*interp(w,x,[0,32.2,54,75,98])/120*f;
     if(!personal)pas=125+interp(w,x,[0,25.2,48.8,62.4,62.4])*f;
     pad=80+interp(w,x,[0,-1.5,1.4,3.2,3.2])*f;
     if(w>150)warnings.push('Acima de 150 W, a curva de pressão é apenas uma aproximação.');
     if(a>0.8)warnings.push('O custo em watts é uma aproximação de exercício estável em bicicleta. Perto do máximo, interprete com cautela.');
   }
   if(personal){
     ({pas,pad}=window.EFResistido.pressure(p,a,pas,pad,external));
     // Interpolação contínua de DC entre repouso e pico. O acréscimo
     // inicial declina até o pico (Beck et al., PMID 16873603).
     // Envelhecimento e treinamento afetam a contribuição de FC e VS.
     const ageStep=clamp((p.age-35)/30,0,1);
     const q0=Math.min(p.hrRest*p.svMax/1000,p.vo2rest/(50+6*ageStep));
     const q1=p.hrMax*p.svMax/1000;
     const early=q0*.34*(1-.25*p.aerobic)*(1-Math.exp(-a/.10))*(1-a);
     const qTarget=Math.min(q1,q0+(q1-q0)*a+early);
     // Em potência externa, inclusive supramáxima, usar a mesma reserva
     // que no exercício aeróbio. Ao atingir o teto de VS, o ganho é de FC.
     hr=p.hrRest+(p.hrMax-p.hrRest)*a;
     hr=clamp(Math.max(hr,qTarget*1000/p.svMax),p.hrRest,p.hrMax);
     sv=qTarget*1000/hr;
   }
   const hydration=p.hydration;
   const bloodFactor=p.effectiveBlood/p.blood;
   sv=clamp(sv*bloodFactor,30,p.svMax);
   hr=clamp(hr/bloodFactor,40,p.hrMax);
   rap=Math.max(0,rap-hydration*0.55);
   temp=p.temp??temp;
   const vo2=Math.min(demand,p.vo2max);
   // Adapt ventilation to metabolic load, keeping Vt bounded for the profile.
   const refVO2=endurance&&(peak||marathon)?(peak?5100:4080):interp(a,anchors,restToMax);
   const scale=vo2/refVO2;
   const targetVE=fr*vt*scale;
   vt=clamp(vt*Math.pow(scale,0.70),0.28,Math.min(3.4,3*(p.height/175)**2));
   fr=clamp(targetVE/vt,7,55);
   return {hr,sv,q:hr*sv/1000,vo2,demand,fr,vt,pas,pad,rap,temp,rq,hco3,resistance:false,valsalva:false};
 }
 function state(key,input=raw()){
   const rawData=normalize(input);
   key=keys.includes(key)?key:rawData.scenario;
   const bookAthlete=!rawData.custom&&['athlete','marathon'].includes(key);
   const p=resolve(bookAthlete?athlete():rawData);
   const warnings=[];
   const r=key.startsWith('res')&&key!=='rest'?{resistance:true,...window.EFResistido.calculate(p,key,aerobic(p,'rest',[]).sv)}:aerobic(p,key,warnings);
   if(r.warnings)warnings.push(...r.warnings);
   const s={...p,...r,key,scenario:key,custom:rawData.custom,warnings,temp:p.temp??r.temp??37,
     pam:(r.pas+2*r.pad)/3,demand:r.demand??r.vo2};
   s.sv=s.q*1000/s.hr;
   if(s.demand>s.vo2max+0.01)warnings.push('A demanda ultrapassa o VO₂máx do perfil. O consumo aeróbio foi limitado.');
   s.vo2=Math.min(s.vo2,s.vo2max);
   if(p.age<20)warnings.push('Antes dos 20 anos, a estimativa aeróbia usa a primeira faixa adulta como aproximação.');
   if(p.altitude>0)warnings.push('Hipóxia aguda simulada, sem aclimatação. O VO₂máx informado é a referência de baixa altitude.');
   // Fick: the available oxygen limits consumption; no negative venous contents or impossible saturations.
   const gas=window.EFGases;
   const ventLimit=gas.maxVO2ByVentilation(s);
   if(s.vo2>ventLimit){
     s.vo2=ventLimit;
     warnings.push('A demanda supera a capacidade ventilatória estimada. O consumo foi limitado.');
   }
   // Transição gradual do limite de extração no treino. O teto é uma
   // salvaguarda didática. A extração efetiva vem do balanço de Fick.
   const ceiling=s.sex==='ref'?(s.trained?0.85:0.77):.77+.08*p.aerobic;
   s.extractionCeiling=ceiling;
   // A oxigenação arterial também depende do consumo via ventilação e
   // gradiente A–a. Reavaliar sempre a partir da FR e do VT originais.
   function trial(vo2){
     const t={...s,vo2};
     const breath=gas.ventilate(t);
     const g=gas.gases(Object.assign(t,breath));
     const floor=gas.content(s.hb,15,gas.po2FromSat(15,g.p50));
     const limit=Math.max(0,Math.min(ceiling*g.caO2,g.caO2-floor))*s.q*10;
     return {vo2,limit,breath,g};
   }
   let result=trial(s.vo2);
   if(result.vo2>result.limit+1e-6){
     warnings.push('A oferta de O₂ limita o consumo. Verifique o débito, a hemoglobina e a oxigenação.');
     // Bisseção no intervalo [0, demanda já limitada pela aptidão e ventilação].
     // Manter o maior valor viável junto dos gases do mesmo ponto.
     let lo=0,hi=s.vo2;
     for(let j=0;j<34;j++){
       const candidate=trial((lo+hi)/2);
       if(candidate.vo2<=candidate.limit){lo=candidate.vo2;result=candidate}
       else hi=candidate.vo2;
     }
     if(lo===0)result=trial(0);
   }
   s.vo2=result.vo2;
   Object.assign(s,result.breath,result.g);
   s.dav=s.vo2/(s.q*10);
   s.cvO2=s.caO2-s.dav;
   s.pvO2=gas.po2FromContent(s.cvO2,s.hb,s.p50,s.paO2);
   s.svO2=gas.sat(s.pvO2,s.p50);
   return s;
 }
 const callbacks=new Set(),observers=new Set();
 function read(){
   try{const r=JSON.parse(localStorage.getItem(storageKey));return r?.custom===true?normalize(r):defaults()}catch{return defaults()}
 }
 let memory=read();
 function raw(){return {...memory}}
 function notify(){
   const snapshot=state();
   for(const cb of callbacks)cb({...snapshot});
   for(const cb of observers)cb(raw());
 }
 function save(data){
   memory=data?.custom===true?normalize(data):defaults();
   let saved=true;
   try{if(memory.custom)localStorage.setItem(storageKey,JSON.stringify(memory));else localStorage.removeItem(storageKey)}
   catch{saved=false}
   notify();return saved;
 }
 function bind(fn){callbacks.add(fn);if(memory.custom)fn(state());return ()=>callbacks.delete(fn)}
 function subscribe(fn){observers.add(fn);return ()=>observers.delete(fn)}
 function refresh(){const fresh=read();if(JSON.stringify(fresh)!==JSON.stringify(memory)){memory=fresh;notify()}}
 window.addEventListener('storage',e=>{if(!e.key||e.key===storageKey)refresh()});
 window.addEventListener('pageshow',e=>{if(e.persisted)refresh()});
 window.EFPerfil={limits,labels,keys,conditionLabel,defaults,athlete,normalize,resolve,raw,current:()=>resolve(raw()),state,save,subscribe,bind};
})();
