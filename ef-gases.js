// Modelo didático para adultos. Unidades: L (VT, VD), L/min (Q, VA, VE),
// mL/min (VO₂, VCO₂), mmHg, g/dL (Hb), mL O₂/dL de sangue e % de saturação.
(function (root) {
  'use strict';
  const clamp = (x, lo, hi) => Math.min(hi, Math.max(lo, x));

  // Severinghaus (1979), PMID 35496. Aproximação da curva normal deslocada
  // pela P50. Os termos de HbF, 2,3-BPG e CO são ilustrações da afinidade.
  function p50Raw({ph=7.4, temp=37, pco2=40, bpg=1, fetal=false, cohb=0}={}) {
    const base = fetal ? 19 : 26.8;
    const shift = 10 ** (0.48 * (7.4 - ph) + 0.024 * (temp - 37));
    return (base * shift * bpg ** (fetal ? 0.09 : 0.30) + 0.04 * (pco2 - 40)) *
           (1 - clamp(cohb, 0, 1)) ** 0.8;
  }
  const p50 = (s) => clamp(p50Raw(s), 10, 60);
  function sat(po2, affinity=26.8) {
    const x = Math.max(0, po2) * 26.8 / affinity;
    const y = x * x * x + 150 * x;
    return 100 * y / (23400 + y);
  }
  function content(hb, saturation, po2) {
    return 1.34 * hb * clamp(saturation, 0, 100) / 100 + 0.003 * Math.max(0, po2);
  }
  function inverse(f, value, max) {
    if(value <= 0) return 0;
    if(value >= f(max)) return max;
    let lo = 0, hi = max;
    for(let i = 0; i < 42; i++) {
      const mid = (lo + hi) / 2;
      if(f(mid) < value) lo = mid;
      else hi = mid;
    }
    return (lo + hi) / 2;
  }
  const po2FromSat = (saturation, affinity=26.8, max=850) =>
    inverse(x => sat(x, affinity), saturation, max);
  const po2FromContent = (c, hb, affinity=26.8, max=850) =>
    inverse(x => content(hb, sat(x, affinity), x), c, max);

  // Peso corporal predito (ARDSNet, PMC5537119). O perfil neutro do
  // caderno preserva o ponto de referência de 70 kg aos 175 cm.
  function pbw({height=175, sex='ref'}={}) {
    if(sex === 'F' || sex === 'M')
      return (sex === 'F' ? 45.5 : 50) + 0.91 * (height - 152.4);
    return 70 + 0.91 * (height - 175);
  }
  // Estimativa para o pulmão saudável. O pequeno aumento de VD com a
  // inspiração profunda é uma interpolação, não uma medição individual.
  function deadSpace(s={}) {
    return 0.0022 * pbw(s) + 0.06 * Math.max(0, (s.vt ?? 0.5) - 0.5);
  }
  // Limites didáticos do controle ventilatório espontâneo no adulto saudável.
  // Não os aplicar ao alterar manualmente FR ou VT, nem nos quadros clínicos.
  const individual = s => s.custom && !s.resistance && (s.sex === 'F' || s.sex === 'M');
  function limits(s) {
    const vtMax = Math.min(3.4, (individual(s) ? 3.4 : 3) * ((s.height ?? 175) / 175) ** 2);
    const alveolarMax = vtMax - deadSpace({...s, vt:vtMax});
    const rest = s.key === 'rest';
    // Hipóxia aguda: aumento ventilatório aproximado, ajustado à perda média
    // de PaO₂ de ~12 mmHg/1.000 m em adultos saudáveis (PMID 37326993).
    // Trata-se de calibração indireta, não de uma regressão de PaCO₂.
    const pcMax = (rest ? 42 : 44) - 3.2 * (s.altitude ?? 0) / 1000;
    return {pcMax, pcMin:rest ? Math.min(pcMax,36) : 30, vtMax, alveolarMax};
  }
  function maxVO2ByVentilation(s) {
    const {pcMax, alveolarMax} = limits(s);
    return pcMax * 55 * alveolarMax / (0.863 * s.rq);
  }
  // Controle contínuo para o exercício aeróbio e o repouso personalizados.
  // Collins et al. (PMC9488533) e Stickland et al. (PMC8315793, fig. 6).
  // A PaCO₂ fica próxima ao repouso no submáximo e cai tipicamente para
  // 30–35 mmHg no máximo. A curva e seus coeficientes são aproximações.
  function spontaneous(s, production, pcMin, pcMax, vtMax, alveolarMax) {
    const a = clamp((s.vo2 - s.vo2rest) / Math.max(1, s.vo2max - s.vo2rest), 0, 1);
    const capacity = clamp((s.vo2kg - 40) / 40, 0, 1);
    const compensation = clamp((a - 0.55) / 0.45, 0, 1);
    const target = 40 - 1.7*a - (6 - 2.4*capacity)*compensation - 3.2*s.altitude/1000;
    const va = Math.min(production / clamp(target, pcMin, pcMax), 55 * alveolarMax);
    // Blackie et al. (PMID 1905613), 231 adultos em bicicleta. Distribuir
    // VA entre FR e VT com maior participação da frequência em esforço alto.
    // Ajustes suaves de porte e idade, sem medir a capacidade vital.
    const ref = s.sex === 'F' ? 1.92 * (s.height / 164)**1.4 : 2.70 * (s.height / 176)**1.4;
    const vtRef = ref * (1 - 0.003*Math.max(0, s.age - 40));
    const vaRef = 36.1 * (vtRef - deadSpace({...s, vt:vtRef}));
    const ratio = va / vaRef;
    const rate = 36.1 * ratio ** (0.38 + 0.22*Math.max(0, 1 - 1/ratio));
    const minBreath = 0.28 - deadSpace({...s, vt:0.28});
    const fr = clamp(Math.min(Math.max(12, rate, va / alveolarMax), va / minBreath), 7, 55);
    return breaths(s, va, fr, vtMax);
  }
  function breaths(s, va, fr, vtMax) {
    const volume = va / fr + 0.0022 * pbw(s);
    // Inversão de VA/FR = VT − VD(VT), incluindo a expansão das vias aéreas.
    const vt = clamp(volume > 0.5 ? (volume - 0.03) / 0.94 : volume, 0.28, vtMax);
    return {fr,vt};
  }
  function ventilate(s) {
    const {pcMin, pcMax, vtMax, alveolarMax} = limits(s);
    const va = s.fr * (s.vt - deadSpace(s));
    const production = 0.863 * s.vo2 * s.rq;
    if(individual(s)) return spontaneous(s, production, pcMin, pcMax, vtMax, alveolarMax);
    const pc = production / Math.max(0.01, va);
    if(pc >= pcMin && pc <= pcMax && s.vt <= vtMax && s.fr <= 55)
      return {fr:s.fr, vt:s.vt};
    // Recalcular VA após uma limitação do VO₂ pelo transporte de oxigênio.
    // Repartir o ajuste entre FR e volume, respeitando o limite de cada um.
    const targetVA = production / clamp(pc, pcMin, pcMax);
    const scaled = s.fr * (targetVA / Math.max(0.01, va)) ** 0.30;
    const fr = clamp(Math.max(scaled, targetVA / alveolarMax), 7, 55);
    return breaths(s, targetVA, fr, vtMax);
  }
  const pressure = (altitude=0) => 760 * (1 - 2.25577e-5 * altitude) ** 5.25588;
  function acidBase(s, paCO2) {
    const pc = clamp(paCO2, 8, 150);
    const hco3 = (s.hco3 ?? 24) + (s.chronic ? 0.35 : 0.10) * (pc - 40);
    const ph = 6.1 + Math.log10(hco3 / (0.030 * pc));
    return {hco3, ph, p50:p50({ph, temp:s.temp, pco2:pc})};
  }
  function gases(s={}) {
    const {vt=0.5, fr=12, vo2=250, rq=0.8, hb=15, q=5, age=30,
           vo2rest=250, vo2max=3500, fio2=0.21} = s;
    // Recalcular a partir do VT e da FR, mesmo ao receber um cenário já
    // calculado. Permite variar os controles locais sem reusar a VA anterior.
    const vd = s.vdOverride ?? deadSpace(s);
    const ve = vt * fr;
    const va = Math.max(0, vt - vd) * fr;
    const vco2 = vo2 * rq;
    const paCO2 = va > 0 ? Math.min(120, 0.863 * vco2 / va) : 120;
    const ab = acidBase(s, paCO2);
    const pb = pressure(s.altitude);
    const pAO2 = Math.max(0, fio2 * (pb - 47) - paCO2 * (fio2 + (1 - fio2) / rq));
    // Interpolação didática. Gradiente A–a de 5–8 mmHg no repouso
    // e ~23 mmHg no esforço máximo ao nível do mar (PMID 3111570,
    // PMC3934509). A correção etária e a atenuação em hipóxia são estimativas.
    const intensity = clamp((vo2 - vo2rest) / Math.max(1, vo2max - vo2rest), 0, 1);
    const aa = (6 + 0.10 * (age - 30) + 17.25 * intensity ** 2) * Math.min(1, pAO2 / 95);
    const paO2 = Math.max(0, pAO2 - aa);
    const saO2 = sat(paO2, ab.p50);
    const caO2 = content(hb, saO2, paO2);
    const cvO2 = Math.max(0, caO2 - vo2 / (10 * Math.max(0.01, q)));
    const pvO2 = po2FromContent(cvO2, hb, ab.p50, paO2);
    const svO2 = sat(pvO2, ab.p50);
    return {paO2, paCO2, saO2, caO2, svO2, pvO2, cvO2, p50:ab.p50, ph:ab.ph,
            va, ve, vd, pAO2, aa, pb, vco2, hco3Adjusted:ab.hco3};
  }
  root.EFGases = Object.freeze({p50Raw,p50,sat,content,po2FromSat,po2FromContent,
                                pbw,deadSpace,pressure,acidBase,gases,ventilate,maxVO2ByVentilation});
})(window);
