// Verificação determinística da Viagem do O₂. Execute "node tests/fidelidade/estresse.mjs ." na raiz.
// Os limites são tolerâncias de cálculo. A grade não corresponde a uma coorte de seres humanos.
import { readFile } from "node:fs/promises";
import { resolve } from "node:path";
const pasta = process.argv[2];
if (!pasta) throw new Error("Indique a pasta da cópia a testar.");
async function lerModulo(nome) {
  const codigo = await readFile(resolve(pasta, "viagem-o2/js", nome));
  return import("data:text/javascript;base64," + codigo.toString("base64"));
}
const { compute } = await lerModulo("model.js");
const { REPOUSO, EXERCICIO } = await lerModulo("content/params-casos.js");
const grade = {
  patm: [380, 495, 760],
  fio2: [0.15, 0.21, 0.38, 0.6],
  vgain: [0.3, 0.4, 0.6, 0.85, 1, 1.3],
  aa: [2, 20, 60],
  hb: [6, 15, 20],
  vs: [30, 72, 115, 200],
  fm: [0.15, 0.5, 0.9],
};
const tolerancias = {
  fick_mL_min: 1e-6,
  demanda_mL_min: 1e-6,
  soma_fluxos_L_min: 1e-8,
  residuo_lactato_mmol_L: 0.1,
  residuo_PaCO2_mmHg: 0.1,
};
function resumo() {
  return {
    combinacoes: 0,
    resultados_nao_finitos: 0,
    SvO2_maior_que_SaO2_em_mais_de_0_01_pp: 0,
    acima_da_tolerancia: Object.fromEntries(
      Object.keys(tolerancias).map((k) => [k, 0]),
    ),
    maximo_absoluto: Object.fromEntries(
      Object.keys(tolerancias).map((k) => [k, 0]),
    ),
  };
}
const total = resumo(),
  por_perfil = { REPOUSO: resumo(), EXERCICIO: resumo() },
  piores = {};
function* combinar([chave, ...demais], cfg = {}) {
  if (!chave) {
    yield cfg;
    return;
  }
  for (const valor of grade[chave])
    yield* combinar(demais, { ...cfg, [chave]: valor });
}
for (const [perfil, base] of Object.entries({ REPOUSO, EXERCICIO })) {
  for (const entradas of combinar(Object.keys(grade))) {
    const p = { ...base, ...entradas },
      r = compute(p);
    // Aplicar as equações aos valores devolvidos, sem reutilizar o estado interno do resolvedor.
    const lactatoAlvo = p.lacbase + Math.min(14, r.deficit / 120);
    const paCO2Alvo =
      Math.max(
        18,
        40 -
          1.5 * (r.lactate - 1) -
          0.35 * Math.max(0, 70 - r.pao2) -
          0.8 * Math.max(0, r.tcore - 38.5),
      ) / p.vgain;
    const erro = {
      fick_mL_min: Math.abs(r.vo2 - r.dc * 10 * (r.cao2 - r.cvMix)),
      demanda_mL_min: Math.abs(r.deficit + r.vo2 - r.vo2dem),
      soma_fluxos_L_min: Math.abs(r.qm + r.qo - r.dc),
      residuo_lactato_mmol_L: Math.abs(r.lactate - lactatoAlvo),
      residuo_PaCO2_mmHg: Math.abs(r.paco2 - paCO2Alvo),
    };
    const invalido = [...Object.values(r), ...Object.values(erro)].some(
      (x) => typeof x === "number" && !Number.isFinite(x),
    );
    for (const x of [total, por_perfil[perfil]]) {
      x.combinacoes++;
      if (invalido) x.resultados_nao_finitos++;
      if (r.svo2 > r.sao2 + 0.0001) x.SvO2_maior_que_SaO2_em_mais_de_0_01_pp++;
      for (const [chave, valor] of Object.entries(erro)) {
        if (!Number.isFinite(valor)) continue;
        if (valor > tolerancias[chave]) x.acima_da_tolerancia[chave]++;
        if (valor > x.maximo_absoluto[chave]) {
          x.maximo_absoluto[chave] = valor;
          if (x === total && valor > tolerancias[chave])
            piores[chave] = { perfil, ...entradas };
        }
      }
    }
  }
}
console.log(
  JSON.stringify(
    { pasta, grade, tolerancias, total, por_perfil, piores },
    null,
    2,
  ),
);

if (
  total.resultados_nao_finitos ||
  total.SvO2_maior_que_SaO2_em_mais_de_0_01_pp ||
  Object.values(total.acima_da_tolerancia).some(Boolean)
)
  process.exitCode = 1;
