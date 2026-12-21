/* Modelo compartilhado entre o loop e o integrado. Unidades de pressão em
 * mmHg, volume em mL, tempo em segundos e débito em L/min. */
(function(){
  'use strict';
  // ===== Motor: ventrículo esquerdo com elastância variável no tempo (Suga-Sagawa) =====
  // P_VE(t) = Ptorácica + e(t)·ESPVR(V) + [1 − e(t)]·A·(e^{k(V − Vd)/size} − 1)
  // e(t): ativação normalizada (duplo-Hill); aorta: Windkessel de 3 elementos (Zc, C, RPT);
  // enchimento: pressão do átrio esquerdo (PAE) acoplada ao retorno venoso: PAE = Pdrive·RV − Rrv·DC.
  const ENG = {
    V0: 10, Vd: 10, A: 0.33, k: 0.028,          // ESPVR (intercepto) e EDPVR normais
    V0rem: 20, Vdrem: 60,                        // remodelamento excêntrico: relações desviadas à direita
    Rmv: 0.005, Rav: 0.004, Zc: 0.04, C: 1.3,    // mmHg·s/mL e mL/mmHg
    Pdrive: 17.65, Rrv: 2.6,                      // retorno venoso (mmHg; mmHg por L/min)
    kick: 4, tA: 0.09,                           // contração atrial (onda a)
    Pk: 200, Pmax: 330,                          // ESPVR linear até 200 mmHg; satura acima (limite do sarcômero)
    dt: 0.0004
  };

  function espvr(ees, v, v0){
    const lin = ees*(v - v0);
    if(lin <= ENG.Pk) return lin;
    const span = ENG.Pmax - ENG.Pk;
    return ENG.Pk + span*Math.tanh((lin - ENG.Pk)/span);
  }
  function edpvr(v, vd, size=1){ return ENG.A*(Math.exp(ENG.k*(v - vd)/size) - 1); }

  function simulateBeat(p, lap, warm, record=true){
    const T = 60/p.fc, size = p.size || 1, thorax = p.thorax || 0;
    const S = Math.min(0.85, 0.30 + 0.47*T);                  // sístole encurta pouco com a FC
    const lus = Math.pow(2.6/(p.ees*size), 0.3);                     // relaxamento acompanha o estado inotrópico
    const a1 = 0.303*S, a2 = 0.508*S*lus, n1 = 1.32, n2 = 21.9;
    const n = Math.max(20, Math.round(T/ENG.dt)), dt = T/n;
    const act = new Float64Array(n);
    let emax = 0;
    for(let i=0;i<n;i++){
      const t = i*dt, h1 = Math.pow(t/a1, n1);
      act[i] = (h1/(1+h1))*(1/(1+Math.pow(t/a2, n2)));
      if(act[i] > emax) emax = act[i];
    }
    for(let i=0;i<n;i++) act[i] /= emax;
    const bow = 1 + 0.3*Math.max(0, Math.min(1, (p.fc-70)/110));  // efeito escada (Bowditch)
    const Ees = p.ees*bow;
    const V0 = p.remod ? ENG.V0rem : ENG.V0, Vd = p.remod ? ENG.Vdrem : ENG.Vd;
    // A RPT já inclui a impedância característica. A pressão de saída é a PVC.
    const Zc = Math.min(p.z ?? ENG.Zc,p.rpt*.65), R = p.rpt-Zc, C = p.c ?? ENG.C;
    const Rav = ENG.Rav/size, Rmv = ENG.Rmv/size;
    const tKick = T - 0.16;
    const laAt = t => { const ta = t - tKick; return lap + (ta > 0 && ta < ENG.tA ? ENG.kick*Math.sin(Math.PI*ta/ENG.tA) : 0); };
    let V = warm?.V ?? 120, Pc = warm?.Pc ?? 90;
    let prev = null, rec = null;
    // Extremos no passo do integrador. A amostragem de desenho não deve
    // alterar VS nem PA. O ajuste inverso dispensa armazenar os traçados.
    let edv, esv, pas, pad;
    const every = Math.max(1, Math.round(0.002/dt));
    for(let beat=0; beat<120; beat++){
      rec = record ? {t:[],V:[],Plv:[],Pao:[],Pla:[],Qmv:[],Qav:[],sumP:0} : {sumP:0};
      let vmax = -1e9, vmin = 1e9, pmin = 1e9, pmax = -1e9;
      for(let i=0;i<n;i++){
        const t = i*dt, e = act[i];
        const Plv = thorax + e*espvr(Ees, V, V0) + (1-e)*edpvr(V, Vd, size);
        const Pla = thorax + laAt(t);
        const Qmv = Pla > Plv ? (Pla-Plv)/Rmv : 0;
        const Qav = Plv > Pc ? (Plv-Pc)/(Rav+Zc) : 0;
        const Pao = Pc + Zc*Qav;
        rec.sumP += Pao;
        if(record && i % every === 0){
          rec.t.push(t); rec.V.push(V); rec.Plv.push(Plv); rec.Pao.push(Pao); rec.Pla.push(Pla); rec.Qmv.push(Qmv); rec.Qav.push(Qav);
        }
        if(V > vmax) vmax = V; if(V < vmin) vmin = V; if(Pao < pmin) pmin = Pao; if(Pao > pmax) pmax = Pao;
        V += (Qmv - Qav)*dt;
        Pc += (Qav - (Pc-(p.pvc ?? 3))/R)/C*dt;
        if(V < V0 + 1) V = V0 + 1;
      }
      edv = vmax; esv = vmin; pas = pmax; pad = pmin;
      if(prev && Math.abs(prev[0]-vmax) < 0.00001 && Math.abs(prev[1]-vmin) < 0.00001 && Math.abs(prev[2]-pmin) < 0.00001) break;
      prev = [vmax, vmin, pmin];
    }
    if(!record) return {ejected:edv-esv>1e-4, co:(edv-esv)*p.fc/1000,
                         pam:rec.sumP/n, pas,pad,warm:{V,Pc}};
    const N = rec.t.length;
    let iMC = 0; while(iMC < N && rec.Qmv[iMC] > 0) iMC++;
    let iAO = iMC; while(iAO < N && rec.Qav[iAO] <= 0) iAO++;
    let iAC = iAO; while(iAC < N && rec.Qav[iAC] > 0) iAC++;
    let iMO = iAC; while(iMO < N && rec.Qmv[iMO] <= 0) iMO++;
    const ejected = iAO < N;
    // reordena o ciclo para começar no fechamento da mitral (fim da diástole)
    const rot = a => a.slice(iMC).concat(a.slice(0, iMC));
    const cyc = {};
    for(const key of ['V','Plv','Pao','Pla','Qmv','Qav']) cyc[key] = rot(rec[key]);
    cyc.t = rec.t.map((_, i) => i*every*dt);
    const ix = {ao: iAO - iMC, ac: iAC - iMC, mo: iMO - iMC};
    if(!ejected) esv = edv;
    const sv = Math.max(0, edv - esv);
    const pes = ejected ? cyc.Plv[Math.min(ix.ac, N-1)] : 0;
    // Resolver os empates em meio mmHg na precisão do integrador.
    // As saídas da curva usam milésimos de mmHg, sem consultar alvos.
    // A PAM continua sendo a integral temporal da curva completa.
    const mmHg=x=>Math.round(x*1000)/1000;
    return {
      T, N, cyc, ix, ejected, Ees, V0, Vd, size, thorax, pam:Math.round((rec.sumP/n)*1e4)/1e4,
      edv, esv, sv, ef: edv > 0 ? sv/edv*100 : 0, co: sv*p.fc/1000,
      pas:mmHg(pas), pad:mmHg(pad), pdf: cyc.Plv[0], plvMax: Math.max(...cyc.Plv),
      pes, ea: sv > 0 ? pes/sv : NaN,
      tIVC: ejected ? cyc.t[ix.ao] : NaN, tEj: ejected ? cyc.t[ix.ac]-cyc.t[ix.ao] : 0,
      tIVR: ejected && ix.mo < N ? cyc.t[ix.mo]-cyc.t[ix.ac] : NaN,
      tSys: ejected ? cyc.t[ix.ac] : NaN,
      warm: {V,Pc}
    };
  }

  function solveState(p, warm){
    // encontra a PAE em que o débito do ventrículo iguala o retorno venoso
    const drive = (p.drive ?? ENG.Pdrive)*p.rv;
    let w = warm?.w;
    const f = lap => { const r = simulateBeat(p, lap, w); w = r.warm; r.lap = lap; return {r, g: lap - Math.max(0.5, drive - ENG.Rrv*r.co)}; };
    let x0 = warm?.lap ?? 5, f0 = f(x0);
    let x1 = Math.max(0.5, Math.min(45, drive - ENG.Rrv*f0.r.co)), f1 = f(x1);
    for(let i=0; i<10 && Math.abs(f1.g) > 0.00001; i++){
      const den = f1.g - f0.g;
      let x2 = Math.abs(den) > 1e-6 ? x1 - f1.g*(x1-x0)/den : x1 - f1.g*0.5;
      x2 = Math.max(0.5, Math.min(45, x2));
      x0 = x1; f0 = f1; x1 = x2; f1 = f(x1);
    }
    f1.r.w = w;
    return f1.r;
  }

  // Calibração inversa apenas ao carregar um cenário do perfil. Primeiro
  // fixa-se RPT pelo gradiente médio e pelo fluxo (1 mmHg·min/L = 0,06 mmHg·s/mL).
  // A cada batimento de teste, a pressão atrial esquerda transmural corrige
  // o fluxo. A complacência e a impedância corrigem a queda diastólica e o pico.
  // Estes coeficientes efetivos não são medidas individuais. O ciclo final e
  // todos os ajustes manuais são calculados por solveState, sem forçar saídas.
  function fitCirculation(s){
    const bound = (x,lo,hi) => Math.min(hi,Math.max(lo,x));
    const frac = bound((s.hr-s.hrRest)/(s.hrMax-s.hrRest),0,1);
    // Escala da relação diastólica e da elastância pelo VS máximo relativo ao perfil de referência.
    const size = s.svMax/109.5;
    const p = {
      fc:s.hr, thorax:s.thoracicLoad || 0, ees:(2.35+1.7*Math.sqrt(frac))/size, size,
      rpt:.06*(s.pam-s.rap)/s.q, pvc:s.rap, remod:false,
      c:1.75*s.sv/(s.pas-s.pad), z:.06*(s.pas-s.pad)/s.sv
    };
    let lap=6+6*frac, warm, r;
    for(let i=0;i<38;i++){
      r=simulateBeat(p,lap,warm,false);warm=r.warm;
      if(!r.ejected || !(r.pas>r.pam && r.pam>r.pad)){
        lap=bound(lap*1.5,.5,40);
        continue;
      }
      const qratio=s.q/r.co, peak=(r.pas-r.pam)*qratio, fall=(r.pam-r.pad)*qratio;
      if(Math.abs(r.co-s.q)<.000005 && Math.abs(r.pas-s.pas)<.0002 && Math.abs(r.pad-s.pad)<.0002)break;
      p.c = bound(p.c*bound((fall/(s.pam-s.pad))**1.15,.65,1.35),.35,6);
      p.z = bound(p.z*bound(((s.pas-s.pam)/peak)**1.05,.7,1.25),.005,.35);
      lap = bound(lap*Math.exp(bound(3.2*(s.q-r.co)/s.q,-.85,.85)),.5,40);
    }
    const drive=lap+s.q*ENG.Rrv;
    return {...p,rv:100,drive,lap,warm};
  }


  function referenceBeat(s){
    const p = fitCirculation(s);
    return solveState({...p,rv:1},{lap:p.lap,w:p.warm});
  }
  window.EFCiclo = Object.freeze({espvr,edpvr,solveState,fitCirculation,referenceBeat});
})();
